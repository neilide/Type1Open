import { existsSync, readFileSync } from "node:fs";
import { appendFile, mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { spawnSync } from "node:child_process";
import {
  phaseOneApprovalGates,
  type ApprovalGate,
  type ArtifactStatus,
  type GeneratedProjectArtifact,
  type ProjectManifest,
  type ProjectManifestEntry
} from "../../lib/projectArtifacts.js";
import { buildCivilizationEngineArtifacts } from "./civilizationEngineArtifacts.js";

export const rootSpecificationId = "root-spec";
export const auditFileName = "turboforge-tool-audit.jsonl";

export interface TurboForgeToolServiceOptions {
  repositoryRoot?: string;
  projectRoot?: string;
  actor?: string;
  auditEnabled?: boolean;
  now?: () => Date;
}

export interface ProjectStatusResult extends AuditableToolResult {
  repositoryRoot: string;
  projectRoot: string;
  structurePreserved: true;
  dormantFrontend: {
    path: string;
    status: "preserved-dormant-experimental";
  };
  files: Record<string, boolean>;
  project: {
    manifestPresent: boolean;
    manifestEntries: number;
    logsDirectory: string;
  };
  tools: {
    cli: string;
    mcp: string;
  };
}

export interface SpecificationListItem {
  id: string;
  serial?: string;
  title: string;
  path: string;
  source: "repository" | "project-manifest";
  status: ArtifactStatus | "authoritative" | "missing";
  description?: string;
}

export interface SpecificationListResult extends AuditableToolResult {
  projectRoot: string;
  specifications: SpecificationListItem[];
}

export interface SpecificationGetResult extends AuditableToolResult {
  id: string;
  path: string;
  source: "repository" | "project-manifest";
  status: ArtifactStatus | "authoritative";
  content: string;
}

export interface GateListItem {
  gate: ApprovalGate;
  label: string;
  requiredArtifactSerials: string[];
  approvalPath: string;
  approvalExists: boolean;
}

export interface GateListResult extends AuditableToolResult {
  projectRoot: string;
  gates: GateListItem[];
}

export interface GateCheckResult extends AuditableToolResult {
  gate: ApprovalGate;
  label: string;
  passed: boolean;
  status: "passed" | "blocked";
  requiredArtifactSerials: string[];
  artifactChecks: Array<{
    serial: string;
    present: boolean;
    path?: string;
    status?: ArtifactStatus;
  }>;
  approvalPath: string;
  approvalStatus?: ArtifactStatus;
  errors: string[];
  warnings: string[];
}

export interface AuditAppendInput {
  tool: string;
  command?: string;
  inputSummary: string;
  outputSummary: string;
  status: "ok" | "warning" | "error";
  artifactsTouched?: string[];
  errors?: string[];
}

export interface AuditAppendResult extends AuditableToolResult {
  auditPath: string;
}

export interface GeometryBuildInput {
  geometryIrPath: string;
  outputDir: string;
}

export interface GeometryBuildResult extends AuditableToolResult {
  success: boolean;
  geometryIrPath: string;
  outputDir: string;
  kernelBuildResultPath?: string;
  geometryCheckResultPath?: string;
  geometryChecksPassed?: boolean;
  geometryChecksBlockingPassed?: boolean;
  stdout: string;
  stderr: string;
  errors: string[];
  warnings: string[];
}

export interface GeometryCheckInput {
  outputDir: string;
  geometryIrPath?: string;
}

export interface GeometryCheckResult extends AuditableToolResult {
  success: boolean;
  outputDir: string;
  geometryIrPath?: string;
  geometryCheckResultPath?: string;
  geometryChecksPassed?: boolean;
  geometryChecksBlockingPassed?: boolean;
  stdout: string;
  stderr: string;
  errors: string[];
  warnings: string[];
}

export interface InitializeCivilizationEngineInput {
  overwrite?: boolean;
}

export interface InitializeCivilizationEngineResult extends AuditableToolResult {
  projectRoot: string;
  repositoryRoot: string;
  projectFilesWritten: string[];
  repositoryFilesWritten: string[];
  printModelRoot: string;
  warnings: string[];
}

interface AuditableToolResult {
  artifactsTouched: string[];
}

interface AuditRecord {
  schemaVersion: "0.1";
  timestamp: string;
  actor: string;
  tool: string;
  command?: string;
  inputSummary: string;
  outputSummary: string;
  status: "ok" | "warning" | "error";
  artifactsTouched: string[];
  errors: string[];
}

interface ApprovalFile {
  status?: ArtifactStatus;
  approvedAt?: string | null;
  artifactSerials?: string[];
  notes?: string;
}

export class TurboForgeToolService {
  readonly repositoryRoot: string;
  readonly projectRoot: string;

  private readonly actor: string;
  private readonly auditEnabled: boolean;
  private readonly now: () => Date;

  constructor(options: TurboForgeToolServiceOptions = {}) {
    this.repositoryRoot = options.repositoryRoot ?? findRepositoryRoot();
    this.projectRoot = options.projectRoot ?? path.join(this.repositoryRoot, "project", "current");
    this.actor = options.actor ?? "turboforge-tool";
    this.auditEnabled = options.auditEnabled ?? true;
    this.now = options.now ?? (() => new Date());
  }

  async projectStatus(): Promise<ProjectStatusResult> {
    return this.runAudited("turboforge.project.status", {}, () => this.readProjectStatus());
  }

  async listSpecifications(): Promise<SpecificationListResult> {
    return this.runAudited("turboforge.spec.list", {}, () => this.readSpecificationList());
  }

  async getSpecification(id: string): Promise<SpecificationGetResult> {
    return this.runAudited("turboforge.spec.get", { id }, () => this.readSpecification(id));
  }

  async listGates(): Promise<GateListResult> {
    return this.runAudited("turboforge.gate.list", {}, () => this.readGateList());
  }

  async checkGate(gate: string): Promise<GateCheckResult> {
    return this.runAudited("turboforge.gate.check", { gate }, () => this.readGateCheck(gate));
  }

  async appendAudit(input: AuditAppendInput): Promise<AuditAppendResult> {
    const auditPath = await this.writeAudit({
      tool: input.tool,
      command: input.command,
      inputSummary: input.inputSummary,
      outputSummary: input.outputSummary,
      status: input.status,
      artifactsTouched: input.artifactsTouched ?? [],
      errors: input.errors ?? []
    });

    return {
      auditPath,
      artifactsTouched: [this.relativeToRepository(auditPath)]
    };
  }

  async buildGeometry(input: GeometryBuildInput): Promise<GeometryBuildResult> {
    return this.runAudited("turboforge.geometry.build", { ...input }, async () => this.runGeometryKernelBuild(input));
  }

  async checkGeometry(input: GeometryCheckInput): Promise<GeometryCheckResult> {
    return this.runAudited("turboforge.geometry.check", { ...input }, async () => this.runGeometryKernelCheck(input));
  }

  async initializeCivilizationEngine(input: InitializeCivilizationEngineInput = {}): Promise<InitializeCivilizationEngineResult> {
    return this.runAudited("turboforge.project.init_civilization_engine", { overwrite: input.overwrite ?? false }, () =>
      this.writeCivilizationEngineWorkspace(input)
    );
  }

  private async readProjectStatus(): Promise<ProjectStatusResult> {
    const manifest = await this.loadManifest();
    const logsDirectory = path.join(this.projectRoot, "logs");

    return {
      repositoryRoot: this.repositoryRoot,
      projectRoot: this.projectRoot,
      structurePreserved: true,
      dormantFrontend: {
        path: this.relativeToRepository(path.join(this.repositoryRoot, "apps", "electron-ui")),
        status: "preserved-dormant-experimental"
      },
      files: {
        spec: existsSync(path.join(this.repositoryRoot, "SPEC.md")),
        projectLog: existsSync(path.join(this.repositoryRoot, "PROJECT_LOG.md")),
        structureMap: existsSync(path.join(this.repositoryRoot, "docs", "TURBOFORGE_EXISTING_STRUCTURE_MAP.md")),
        agents: existsSync(path.join(this.repositoryRoot, "AGENTS.md")),
        cursorRule: existsSync(path.join(this.repositoryRoot, ".cursor", "rules", "turboforge.mdc")),
        codex: existsSync(path.join(this.repositoryRoot, "codex.md")),
        electronPackage: existsSync(path.join(this.repositoryRoot, "apps", "electron-ui", "package.json")),
        solidWorksDriver: existsSync(
          path.join(this.repositoryRoot, "solidworks-driver", "src", "HEERO.SolidWorksDriver", "Program.cs")
        )
      },
      project: {
        manifestPresent: manifest !== null,
        manifestEntries: manifest?.entries.length ?? 0,
        logsDirectory: this.relativeToRepository(logsDirectory)
      },
      tools: {
        cli: "dist-electron/src/electron/turboforge/cli.js",
        mcp: "dist-electron/src/electron/turboforge/mcpServer.js"
      },
      artifactsTouched: [
        "SPEC.md",
        "PROJECT_LOG.md",
        "docs/TURBOFORGE_EXISTING_STRUCTURE_MAP.md",
        this.relativeToRepository(logsDirectory)
      ]
    };
  }

  private async readSpecificationList(): Promise<SpecificationListResult> {
    const specifications: SpecificationListItem[] = [];
    const rootSpecPath = path.join(this.repositoryRoot, "SPEC.md");

    specifications.push({
      id: rootSpecificationId,
      title: "TurboForge Living Specification",
      path: this.relativeToRepository(rootSpecPath),
      source: "repository",
      status: existsSync(rootSpecPath) ? "authoritative" : "missing",
      description: "Root product, engineering, and architecture specification."
    });

    const manifest = await this.loadManifest();
    for (const entry of manifest?.entries ?? []) {
      if (entry.type !== "specification") {
        continue;
      }

      specifications.push({
        id: entry.serial,
        serial: entry.serial,
        title: entry.description ?? entry.path,
        path: entry.path,
        source: "project-manifest",
        status: entry.status,
        description: entry.description
      });
    }

    return {
      projectRoot: this.projectRoot,
      specifications,
      artifactsTouched: specifications.map((specification) => specification.path)
    };
  }

  private async readSpecification(id: string): Promise<SpecificationGetResult> {
    if (id === rootSpecificationId || id === "SPEC.md") {
      const specPath = path.join(this.repositoryRoot, "SPEC.md");
      return {
        id: rootSpecificationId,
        path: this.relativeToRepository(specPath),
        source: "repository",
        status: "authoritative",
        content: await readFile(specPath, "utf8"),
        artifactsTouched: [this.relativeToRepository(specPath)]
      };
    }

    const manifest = await this.requireManifest();
    const entry = manifest.entries.find((candidate) => candidate.type === "specification" && matchesManifestEntry(candidate, id));
    if (!entry) {
      throw new Error(`Specification not found: ${id}`);
    }

    const specificationPath = this.resolveProjectFile(entry.path);
    return {
      id: entry.serial,
      path: entry.path,
      source: "project-manifest",
      status: entry.status,
      content: await readFile(specificationPath, "utf8"),
      artifactsTouched: [entry.path]
    };
  }

  private async readGateList(): Promise<GateListResult> {
    const gates = phaseOneApprovalGates.map((gate) => {
      const approvalPath = this.approvalPath(gate.gate);
      return {
        gate: gate.gate,
        label: gate.label,
        requiredArtifactSerials: gate.artifactSerials,
        approvalPath: this.relativeToProject(approvalPath),
        approvalExists: existsSync(approvalPath)
      };
    });

    return {
      projectRoot: this.projectRoot,
      gates,
      artifactsTouched: gates.map((gate) => gate.approvalPath)
    };
  }

  private async readGateCheck(gateName: string): Promise<GateCheckResult> {
    const gate = phaseOneApprovalGates.find((candidate) => candidate.gate === gateName);
    if (!gate) {
      throw new Error(`Unknown gate: ${gateName}`);
    }

    const errors: string[] = [];
    const warnings: string[] = [];
    const manifest = await this.loadManifest();
    if (!manifest) {
      errors.push("Project manifest is missing. Initialize or select a project workspace before checking gates.");
    }

    const artifactChecks = gate.artifactSerials.map((serial) => {
      const entry = manifest?.entries.find((candidate) => candidate.serial === serial);
      if (!entry) {
        errors.push(`Required artifact is missing from manifest: ${serial}.`);
      }

      return {
        serial,
        present: Boolean(entry),
        path: entry?.path,
        status: entry?.status
      };
    });

    const approvalPath = this.approvalPath(gate.gate);
    const approval = await this.readApproval(approvalPath);
    if (!approval) {
      errors.push(`Approval record is missing: ${this.relativeToProject(approvalPath)}.`);
    }

    const approvalStatus = approval?.status;
    const hasApprovedStatus = approvalStatus === "approved" || approvalStatus === "approved-with-notes";
    if (approval && !hasApprovedStatus) {
      errors.push(`Approval record exists but is not approved. Current status: ${approvalStatus ?? "unknown"}.`);
    }

    const passed = errors.length === 0 && hasApprovedStatus;
    return {
      gate: gate.gate,
      label: gate.label,
      passed,
      status: passed ? "passed" : "blocked",
      requiredArtifactSerials: gate.artifactSerials,
      artifactChecks,
      approvalPath: this.relativeToProject(approvalPath),
      approvalStatus,
      errors,
      warnings,
      artifactsTouched: [
        "manifest.json",
        this.relativeToProject(approvalPath),
        ...artifactChecks.flatMap((check) => (check.path ? [check.path] : []))
      ]
    };
  }

  private async writeCivilizationEngineWorkspace(
    input: InitializeCivilizationEngineInput
  ): Promise<InitializeCivilizationEngineResult> {
    const artifacts = buildCivilizationEngineArtifacts(this.now().toISOString());
    const overwrite = input.overwrite ?? false;
    const projectTargets = artifacts.projectArtifacts.map((artifact) => ({
      artifact,
      targetPath: this.resolveProjectFile(artifact.relativePath),
      displayPath: artifact.relativePath
    }));
    const repositoryTargets = artifacts.repositoryArtifacts.map((artifact) => ({
      artifact,
      targetPath: this.resolveRepositoryFile(artifact.relativePath),
      displayPath: artifact.relativePath
    }));
    const existingTargets = [...projectTargets, ...repositoryTargets].filter((target) => existsSync(target.targetPath));

    if (existingTargets.length > 0 && !overwrite) {
      throw new Error(
        [
          "Civilization Engine workspace files already exist. Re-run with overwrite enabled to replace them.",
          ...existingTargets.map((target) => `- ${target.displayPath}`)
        ].join("\n")
      );
    }

    const projectFilesWritten = await this.writeArtifacts(projectTargets);
    const repositoryFilesWritten = await this.writeArtifacts(repositoryTargets);

    return {
      projectRoot: this.projectRoot,
      repositoryRoot: this.repositoryRoot,
      projectFilesWritten,
      repositoryFilesWritten,
      printModelRoot: "print-models/g-gauge-1-22-5",
      warnings: [
        "Approval records are ready-for-review, not approved.",
        "Reactor internals, reprocessing process details, and restricted nuclear modeling remain excluded.",
        "Binary CAD/STL print-model outputs remain ignored or review-gated until confirmed public-safe."
      ],
      artifactsTouched: [
        ...projectFilesWritten.map((filePath) => path.relative(this.projectRoot, filePath).replace(/\\/g, "/")),
        ...repositoryFilesWritten.map((filePath) => this.relativeToRepository(filePath))
      ]
    };
  }

  private async writeArtifacts(
    targets: Array<{ artifact: GeneratedProjectArtifact; targetPath: string }>
  ): Promise<string[]> {
    const filesWritten: string[] = [];

    for (const target of targets) {
      await mkdir(path.dirname(target.targetPath), { recursive: true });
      await writeFile(target.targetPath, target.artifact.content, "utf8");
      filesWritten.push(target.targetPath);
    }

    return filesWritten;
  }

  private async runAudited<T extends AuditableToolResult>(
    tool: string,
    input: Record<string, unknown>,
    operation: () => Promise<T>
  ): Promise<T> {
    try {
      const result = await operation();
      await this.writeAudit({
        tool,
        inputSummary: summarizeJson(input),
        outputSummary: summarizeJson(result),
        status: "ok",
        artifactsTouched: result.artifactsTouched,
        errors: []
      });
      return result;
    } catch (error) {
      await this.writeAudit({
        tool,
        inputSummary: summarizeJson(input),
        outputSummary: "Tool call failed.",
        status: "error",
        artifactsTouched: [],
        errors: [error instanceof Error ? error.message : String(error)]
      });
      throw error;
    }
  }

  private async loadManifest(): Promise<ProjectManifest | null> {
    const manifestPath = path.join(this.projectRoot, "manifest.json");
    if (!existsSync(manifestPath)) {
      return null;
    }

    return JSON.parse(await readFile(manifestPath, "utf8")) as ProjectManifest;
  }

  private async requireManifest(): Promise<ProjectManifest> {
    const manifest = await this.loadManifest();
    if (!manifest) {
      throw new Error(`Project manifest not found: ${path.join(this.projectRoot, "manifest.json")}`);
    }

    return manifest;
  }

  private resolveProjectFile(relativePath: string): string {
    const resolved = path.resolve(this.projectRoot, relativePath);
    const projectRootWithSeparator = `${path.resolve(this.projectRoot)}${path.sep}`;
    if (resolved !== path.resolve(this.projectRoot) && !resolved.startsWith(projectRootWithSeparator)) {
      throw new Error(`Unsafe project path: ${relativePath}`);
    }

    return resolved;
  }

  private resolveRepositoryFile(relativePath: string): string {
    const resolved = path.resolve(this.repositoryRoot, relativePath);
    const repositoryRootWithSeparator = `${path.resolve(this.repositoryRoot)}${path.sep}`;
    if (resolved !== path.resolve(this.repositoryRoot) && !resolved.startsWith(repositoryRootWithSeparator)) {
      throw new Error(`Unsafe repository path: ${relativePath}`);
    }

    return resolved;
  }

  private approvalPath(gate: ApprovalGate): string {
    const candidates = [
      path.join(this.projectRoot, "systems", "general-design", "approvals", `${gate}.json`),
      path.join(this.projectRoot, "systems", "civilization-engine", "approvals", `${gate}.json`)
    ];

    return candidates.find((candidate) => existsSync(candidate)) ?? candidates[1];
  }

  private async readApproval(approvalPath: string): Promise<ApprovalFile | null> {
    if (!existsSync(approvalPath)) {
      return null;
    }

    return JSON.parse(await readFile(approvalPath, "utf8")) as ApprovalFile;
  }

  private async writeAudit(input: Omit<AuditRecord, "schemaVersion" | "timestamp" | "actor">): Promise<string> {
    const auditPath = path.join(this.projectRoot, "logs", auditFileName);
    if (!this.auditEnabled) {
      return auditPath;
    }

    const record: AuditRecord = {
      schemaVersion: "0.1",
      timestamp: this.now().toISOString(),
      actor: this.actor,
      ...input
    };

    await mkdir(path.dirname(auditPath), { recursive: true });
    await appendFile(auditPath, `${JSON.stringify(record)}\n`, "utf8");
    return auditPath;
  }

  private relativeToProject(filePath: string): string {
    return path.relative(this.projectRoot, filePath).replace(/\\/g, "/") || ".";
  }

  private async runGeometryKernelBuild(input: GeometryBuildInput): Promise<GeometryBuildResult> {
    const geometryIrPath = path.resolve(input.geometryIrPath.startsWith(".") ? path.join(this.repositoryRoot, input.geometryIrPath) : input.geometryIrPath);
    const outputDir = path.resolve(input.outputDir.startsWith(".") ? path.join(this.repositoryRoot, input.outputDir) : input.outputDir);
    const runScript = path.join(this.repositoryRoot, "geometry-kernels", "run.py");
    const pythonExecutable = this.resolveGeometryKernelPython();

    if (!existsSync(geometryIrPath)) {
      return {
        success: false,
        geometryIrPath: this.relativeToRepository(geometryIrPath),
        outputDir: this.relativeToRepository(outputDir),
        stdout: "",
        stderr: "",
        errors: [`Geometry IR file was not found: ${geometryIrPath}`],
        warnings: [],
        artifactsTouched: []
      };
    }

    if (!existsSync(runScript)) {
      return {
        success: false,
        geometryIrPath: this.relativeToRepository(geometryIrPath),
        outputDir: this.relativeToRepository(outputDir),
        stdout: "",
        stderr: "",
        errors: [`Geometry kernel runner was not found: ${runScript}`],
        warnings: [],
        artifactsTouched: []
      };
    }

    const result = spawnSync(pythonExecutable, [runScript, geometryIrPath, outputDir], {
      cwd: path.join(this.repositoryRoot, "geometry-kernels"),
      encoding: "utf8"
    });

    const stdout = result.stdout ?? "";
    const stderr = result.stderr ?? "";
    const errors: string[] = [];
    const warnings: string[] = [];

    if (result.error) {
      errors.push(result.error.message);
    }
    if (result.status !== 0) {
      errors.push(stderr.trim() || stdout.trim() || `Geometry kernel exited with code ${result.status ?? "unknown"}.`);
    }

    let kernelBuildResultPath: string | undefined;
    let geometryCheckResultPath: string | undefined;
    let geometryChecksPassed: boolean | undefined;
    let geometryChecksBlockingPassed: boolean | undefined;
    const artifactsTouched: string[] = [this.relativeToRepository(geometryIrPath)];
    const candidate = path.join(outputDir, "kernel_build_result.json");
    if (existsSync(candidate)) {
      kernelBuildResultPath = this.relativeToRepository(candidate);
      artifactsTouched.push(kernelBuildResultPath);
      try {
        const payload = JSON.parse(readFileSync(candidate, "utf8")) as {
          warnings?: string[];
          errors?: string[];
          success?: boolean;
          geometry_checks?: string;
          geometry_checks_passed?: boolean;
          geometry_checks_blocking_passed?: boolean;
        };
        warnings.push(...(payload.warnings ?? []));
        geometryChecksPassed = payload.geometry_checks_passed;
        geometryChecksBlockingPassed = payload.geometry_checks_blocking_passed;
        if (payload.geometry_checks) {
          geometryCheckResultPath = this.relativeToRepository(payload.geometry_checks);
          artifactsTouched.push(geometryCheckResultPath);
        }
        if (payload.success === false) {
          errors.push(...(payload.errors ?? ["Kernel build result reported success=false."]));
        }
        if (payload.geometry_checks_blocking_passed === false) {
          errors.push("Geometry checks failed. Review geometry_check_result.json before claiming CAD success.");
        }
      } catch {
        warnings.push("kernel_build_result.json could not be parsed for warnings.");
      }
    } else if (result.status === 0) {
      warnings.push("Kernel run succeeded but kernel_build_result.json was not found.");
    }

    const checkCandidate = path.join(outputDir, "geometry_check_result.json");
    if (!geometryCheckResultPath && existsSync(checkCandidate)) {
      geometryCheckResultPath = this.relativeToRepository(checkCandidate);
      artifactsTouched.push(geometryCheckResultPath);
    }

    return {
      success: errors.length === 0,
      geometryIrPath: this.relativeToRepository(geometryIrPath),
      outputDir: this.relativeToRepository(outputDir),
      kernelBuildResultPath,
      geometryCheckResultPath,
      geometryChecksPassed,
      geometryChecksBlockingPassed,
      stdout,
      stderr,
      errors,
      warnings,
      artifactsTouched
    };
  }

  private async runGeometryKernelCheck(input: GeometryCheckInput): Promise<GeometryCheckResult> {
    const outputDir = path.resolve(input.outputDir.startsWith(".") ? path.join(this.repositoryRoot, input.outputDir) : input.outputDir);
    const checkScript = path.join(this.repositoryRoot, "geometry-kernels", "check.py");
    const pythonExecutable = this.resolveGeometryKernelPython();
    const args = [checkScript, outputDir];
    if (input.geometryIrPath) {
      const geometryIrPath = path.resolve(
        input.geometryIrPath.startsWith(".") ? path.join(this.repositoryRoot, input.geometryIrPath) : input.geometryIrPath
      );
      args.push(geometryIrPath);
    }

    if (!existsSync(checkScript)) {
      return {
        success: false,
        outputDir: this.relativeToRepository(outputDir),
        geometryIrPath: input.geometryIrPath ? this.relativeToRepository(args[2] ?? input.geometryIrPath) : undefined,
        stdout: "",
        stderr: "",
        errors: [`Geometry check runner was not found: ${checkScript}`],
        warnings: [],
        artifactsTouched: []
      };
    }

    const result = spawnSync(pythonExecutable, args, {
      cwd: path.join(this.repositoryRoot, "geometry-kernels"),
      encoding: "utf8"
    });

    const stdout = result.stdout ?? "";
    const stderr = result.stderr ?? "";
    const errors: string[] = [];
    const warnings: string[] = [];
    const artifactsTouched: string[] = [this.relativeToRepository(outputDir)];

    if (result.error) {
      errors.push(result.error.message);
    }
    if (result.status !== 0) {
      errors.push(stderr.trim() || stdout.trim() || `Geometry check exited with code ${result.status ?? "unknown"}.`);
    }

    let geometryCheckResultPath: string | undefined;
    let geometryChecksPassed: boolean | undefined;
    let geometryChecksBlockingPassed: boolean | undefined;
    const checkCandidate = path.join(outputDir, "geometry_check_result.json");
    if (existsSync(checkCandidate)) {
      geometryCheckResultPath = this.relativeToRepository(checkCandidate);
      artifactsTouched.push(geometryCheckResultPath);
      try {
        const payload = JSON.parse(readFileSync(checkCandidate, "utf8")) as {
          passed?: boolean;
          blockingPassed?: boolean;
          errors?: string[];
          warnings?: string[];
        };
        geometryChecksPassed = payload.passed;
        geometryChecksBlockingPassed = payload.blockingPassed;
        warnings.push(...(payload.warnings ?? []));
        if (payload.blockingPassed === false) {
          errors.push(...(payload.errors ?? ["Geometry checks reported blockingPassed=false."]));
        }
      } catch {
        warnings.push("geometry_check_result.json could not be parsed.");
      }
    }

    return {
      success: errors.length === 0,
      outputDir: this.relativeToRepository(outputDir),
      geometryIrPath: input.geometryIrPath,
      geometryCheckResultPath,
      geometryChecksPassed,
      geometryChecksBlockingPassed,
      stdout,
      stderr,
      errors,
      warnings,
      artifactsTouched
    };
  }

  private resolveGeometryKernelPython(): string {
    const windowsVenv = path.join(this.repositoryRoot, "geometry-kernels", ".venv", "Scripts", "python.exe");
    const unixVenv = path.join(this.repositoryRoot, "geometry-kernels", ".venv", "bin", "python");
    if (existsSync(windowsVenv)) {
      return windowsVenv;
    }
    if (existsSync(unixVenv)) {
      return unixVenv;
    }
    return process.platform === "win32" ? "python" : "python3";
  }

  private relativeToRepository(filePath: string): string {
    return path.relative(this.repositoryRoot, filePath).replace(/\\/g, "/") || ".";
  }
}

export function findRepositoryRoot(startDirectory = process.cwd()): string {
  let current = path.resolve(startDirectory);

  while (true) {
    if (existsSync(path.join(current, "SPEC.md")) && existsSync(path.join(current, "apps", "electron-ui", "package.json"))) {
      return current;
    }

    const parent = path.dirname(current);
    if (parent === current) {
      return path.resolve(startDirectory);
    }

    current = parent;
  }
}

function matchesManifestEntry(entry: ProjectManifestEntry, id: string): boolean {
  return entry.serial === id || entry.path === id || path.basename(entry.path) === id;
}

function summarizeJson(value: unknown): string {
  const json = JSON.stringify(value);
  if (!json) {
    return "";
  }

  return json.length > 1000 ? `${json.slice(0, 1000)}...` : json;
}

export async function pathExists(filePath: string): Promise<boolean> {
  try {
    await stat(filePath);
    return true;
  } catch {
    return false;
  }
}
