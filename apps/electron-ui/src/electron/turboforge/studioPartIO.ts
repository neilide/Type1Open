import fs from "node:fs";
import path from "node:path";
import type { PartTemplateId } from "../../lib/modelingStudioBridge/partDocumentTemplates.js";
import {
  blankPartDocument,
  defaultNewPartPaths,
  safePartId,
  studioUrlForPart,
} from "../../lib/modelingStudioBridge/partDocumentTemplates.js";
import {
  normalizeStudioHandoff,
  validateAndNormalizeStudioHandoff,
  validateStudioHandoff,
  type HandoffMode,
} from "../../lib/modelingStudioBridge/handoffContract.js";

export interface PartBuildHost {
  repositoryRoot: string;
  relativeToRepository(filePath: string): string;
  resolvePythonExecutable(): string;
}

export interface SavePartResult {
  success: boolean;
  partIrPath?: string;
  errors?: string[];
  artifactsTouched: string[];
}

export interface NewPartResult {
  success: boolean;
  partIrPath?: string;
  artifactRoot?: string;
  irUrl?: string;
  studioUrl?: string;
  document?: Record<string, unknown>;
  errors?: string[];
  artifactsTouched: string[];
}

export interface StudioBuildPartInput {
  partIrPath: string;
  outputDir: string;
  document?: Record<string, unknown>;
  handoffMode?: HandoffMode;
  skipHandoffValidation?: boolean;
}

export interface StudioBuildPartPrepared {
  success: boolean;
  partIrPath: string;
  outputDir: string;
  handoffMode: HandoffMode;
  document: Record<string, unknown>;
  handoffPassed?: boolean;
  handoffErrors?: string[];
  handoffWarnings?: string[];
  errors: string[];
  warnings: string[];
  artifactsTouched: string[];
}

function loadTemplateDocument(
  repositoryRoot: string,
  templateId: PartTemplateId,
  partId: string
): Record<string, unknown> {
  if (templateId === "blank") {
    return blankPartDocument(partId);
  }
  const catalogRoot = path.join(repositoryRoot, "geometry-kernels", "turboforge_geometry", "examples", "catalog");
  const templateFile =
    templateId === "sketch_demo"
      ? path.join(catalogRoot, "sketch_profile_demo.part-ir.json")
      : path.join(catalogRoot, "extrude_boss_demo.part-ir.json");
  const payload = JSON.parse(fs.readFileSync(templateFile, "utf8")) as Record<string, unknown>;
  return { ...payload, partId };
}

export function resolvePartIrPath(repositoryRoot: string, partIrPath: string): string {
  const resolved = path.isAbsolute(partIrPath)
    ? path.resolve(partIrPath)
    : path.resolve(repositoryRoot, partIrPath);
  const rootWithSep = `${path.resolve(repositoryRoot)}${path.sep}`;
  if (resolved !== path.resolve(repositoryRoot) && !resolved.startsWith(rootWithSep)) {
    throw new Error(`Unsafe partIrPath: ${partIrPath}`);
  }
  return resolved;
}

export function writePartIr(repositoryRoot: string, partIrPath: string, document: Record<string, unknown>): string {
  const resolvedIr = resolvePartIrPath(repositoryRoot, partIrPath);
  fs.mkdirSync(path.dirname(resolvedIr), { recursive: true });
  fs.writeFileSync(resolvedIr, `${JSON.stringify(document, null, 2)}\n`, "utf8");
  return path.relative(repositoryRoot, resolvedIr).replace(/\\/g, "/");
}

export function readPartIr(repositoryRoot: string, partIrPath: string): Record<string, unknown> {
  const resolvedIr = resolvePartIrPath(repositoryRoot, partIrPath);
  if (!fs.existsSync(resolvedIr)) {
    throw new Error(`Part IR file was not found: ${partIrPath}`);
  }
  return JSON.parse(fs.readFileSync(resolvedIr, "utf8")) as Record<string, unknown>;
}

export function savePartDocument(host: PartBuildHost, partIrPath: string, document: Record<string, unknown>): SavePartResult {
  try {
    const savedPath = writePartIr(host.repositoryRoot, partIrPath, document);
    return { success: true, partIrPath: savedPath, artifactsTouched: [savedPath] };
  } catch (error) {
    return {
      success: false,
      errors: [error instanceof Error ? error.message : String(error)],
      artifactsTouched: [],
    };
  }
}

export function createPartFromTemplate(
  host: PartBuildHost,
  partId: string,
  templateId: PartTemplateId
): NewPartResult {
  try {
    const safeId = safePartId(partId);
    const document = loadTemplateDocument(host.repositoryRoot, templateId, safeId);
    const { irPath, artifactRoot } = defaultNewPartPaths(safeId);
    const savedPath = writePartIr(host.repositoryRoot, irPath, document);
    fs.mkdirSync(path.resolve(host.repositoryRoot, artifactRoot), { recursive: true });
    return {
      success: true,
      partIrPath: savedPath,
      artifactRoot,
      irUrl: `/tf-artifacts/${savedPath}`,
      studioUrl: studioUrlForPart(savedPath, artifactRoot),
      document,
      artifactsTouched: [savedPath, artifactRoot],
    };
  } catch (error) {
    return {
      success: false,
      errors: [error instanceof Error ? error.message : String(error)],
      artifactsTouched: [],
    };
  }
}

export function prepareStudioPartBuild(host: PartBuildHost, input: StudioBuildPartInput): StudioBuildPartPrepared {
  const handoffMode = input.handoffMode ?? "studio";
  const partIrPath = input.partIrPath;
  const outputDir = input.outputDir;
  const artifactsTouched: string[] = [];
  const warnings: string[] = [];
  const errors: string[] = [];

  let document: Record<string, unknown>;
  try {
    document = input.document ?? readPartIr(host.repositoryRoot, partIrPath);
  } catch (error) {
    return {
      success: false,
      partIrPath,
      outputDir,
      handoffMode,
      document: blankPartDocument("unknown"),
      errors: [error instanceof Error ? error.message : String(error)],
      warnings: [],
      artifactsTouched: [],
    };
  }

  let handoffPassed: boolean | undefined;
  let handoffErrors: string[] | undefined;
  let handoffWarnings: string[] | undefined;

  if (!input.skipHandoffValidation && handoffMode !== "kernel") {
    const { document: normalized, result } = validateAndNormalizeStudioHandoff(document, handoffMode, {
      requireOperations: true,
    });
    document = normalized;
    handoffPassed = result.passed;
    handoffErrors = result.errors;
    handoffWarnings = result.warnings;
    warnings.push(...result.warnings);
    if (!result.passed) {
      return {
        success: false,
        partIrPath,
        outputDir,
        handoffMode,
        document,
        handoffPassed,
        handoffErrors,
        handoffWarnings,
        errors: [...result.errors],
        warnings,
        artifactsTouched: [],
      };
    }
  } else {
    document = normalizeStudioHandoff(document);
    if (handoffMode === "kernel") {
      const kernelCheck = validateStudioHandoff(document, "kernel", { requireOperations: true });
      handoffPassed = kernelCheck.passed;
      handoffErrors = kernelCheck.errors;
      handoffWarnings = kernelCheck.warnings;
      warnings.push(...kernelCheck.warnings);
      if (!kernelCheck.passed) {
        return {
          success: false,
          partIrPath,
          outputDir,
          handoffMode,
          document,
          handoffPassed,
          handoffErrors,
          handoffWarnings,
          errors: [...kernelCheck.errors],
          warnings,
          artifactsTouched: [],
        };
      }
    }
  }

  const savedPath = writePartIr(host.repositoryRoot, partIrPath, document);
  artifactsTouched.push(savedPath);

  return {
    success: true,
    partIrPath: savedPath,
    outputDir,
    handoffMode,
    document,
    handoffPassed,
    handoffErrors,
    handoffWarnings,
    errors,
    warnings,
    artifactsTouched,
  };
}
