import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import {
  validateAndNormalizeStudioHandoff,
  validateStudioHandoff,
  type HandoffMode,
  type PartTemplateId,
} from "../../lib/modelingStudioBridge/index.js";
import {
  createPartFromTemplate,
  prepareStudioPartBuild,
  readPartIr,
  savePartDocument,
  type PartBuildHost,
} from "./studioPartIO.js";
import { runGeometryKernelBuild } from "./geometryToolIsland.js";

export interface StudioBuildPartResult {
  success: boolean;
  partIrPath: string;
  outputDir: string;
  handoffMode: HandoffMode;
  handoffPassed?: boolean;
  handoffErrors?: string[];
  handoffWarnings?: string[];
  buildResultPath?: string;
  kernelBuildResultPath?: string;
  geometryCheckResultPath?: string;
  geometryChecksPassed?: boolean;
  geometryChecksBlockingPassed?: boolean;
  timingsMs?: Record<string, number>;
  studioUrl?: string;
  stdout: string;
  stderr: string;
  errors: string[];
  warnings: string[];
  artifactsTouched: string[];
}

export interface StudioBuildPartInput {
  partIrPath: string;
  outputDir: string;
  document?: Record<string, unknown>;
  handoffMode?: HandoffMode;
  skipHandoffValidation?: boolean;
}

export function buildPartStudioParity(host: PartBuildHost, input: StudioBuildPartInput): StudioBuildPartResult {
  const prepared = prepareStudioPartBuild(host, input);
  if (!prepared.success) {
    return {
      success: false,
      partIrPath: prepared.partIrPath,
      outputDir: prepared.outputDir,
      handoffMode: prepared.handoffMode,
      handoffPassed: prepared.handoffPassed,
      handoffErrors: prepared.handoffErrors,
      handoffWarnings: prepared.handoffWarnings,
      stdout: "",
      stderr: "",
      errors: prepared.errors,
      warnings: prepared.warnings,
      artifactsTouched: prepared.artifactsTouched,
    };
  }

  const kernelResult = runGeometryKernelBuild(
    {
      repositoryRoot: host.repositoryRoot,
      relativeToRepository: host.relativeToRepository,
      resolveGeometryKernelPython: host.resolvePythonExecutable,
    },
    {
      geometryIrPath: prepared.partIrPath,
      outputDir: prepared.outputDir,
    }
  );

  const resolvedOutput = path.resolve(
    prepared.outputDir.startsWith(".")
      ? path.join(host.repositoryRoot, prepared.outputDir)
      : prepared.outputDir
  );
  let timingsMs: Record<string, number> | undefined;
  const buildResultPath = path.join(resolvedOutput, "part_build_result.json");
  if (existsSync(buildResultPath)) {
    try {
      const payload = JSON.parse(readFileSync(buildResultPath, "utf8")) as { timings_ms?: Record<string, number> };
      timingsMs = payload.timings_ms;
    } catch {
      timingsMs = undefined;
    }
  }

  const errors = [...prepared.errors, ...kernelResult.errors];
  const warnings = [...prepared.warnings, ...kernelResult.warnings];
  const artifactsTouched = [...new Set([...prepared.artifactsTouched, ...kernelResult.artifactsTouched])];

  return {
    success: kernelResult.success,
    partIrPath: prepared.partIrPath,
    outputDir: host.relativeToRepository(resolvedOutput),
    handoffMode: prepared.handoffMode,
    handoffPassed: prepared.handoffPassed,
    handoffErrors: prepared.handoffErrors,
    handoffWarnings: prepared.handoffWarnings,
    buildResultPath: kernelResult.kernelBuildResultPath,
    kernelBuildResultPath: kernelResult.kernelBuildResultPath,
    geometryCheckResultPath: kernelResult.geometryCheckResultPath,
    geometryChecksPassed: kernelResult.geometryChecksPassed,
    geometryChecksBlockingPassed: kernelResult.geometryChecksBlockingPassed,
    timingsMs,
    studioUrl: `/studio/part?${new URLSearchParams({ artifactRoot: prepared.outputDir, ir: prepared.partIrPath }).toString()}`,
    stdout: kernelResult.stdout,
    stderr: kernelResult.stderr,
    errors,
    warnings,
    artifactsTouched,
  };
}

export {
  createPartFromTemplate,
  readPartIr,
  savePartDocument,
  validateAndNormalizeStudioHandoff,
  validateStudioHandoff,
};
export type { HandoffMode, PartTemplateId };
