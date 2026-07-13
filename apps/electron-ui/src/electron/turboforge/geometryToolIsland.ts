import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

export interface GeometryBuildInput {
  geometryIrPath: string;
  outputDir: string;
}

export interface GeometryBuildResult {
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
  artifactsTouched: string[];
}

export interface AssemblyBuildInput {
  assemblyIrPath: string;
  outputDir: string;
}

export interface AssemblyBuildResult {
  success: boolean;
  assemblyIrPath: string;
  outputDir: string;
  assemblyBuildResultPath?: string;
  mateSolveResultPath?: string;
  assemblyCheckResultPath?: string;
  stdout: string;
  stderr: string;
  errors: string[];
  warnings: string[];
  artifactsTouched: string[];
}

export interface GeometryKernelHost {
  repositoryRoot: string;
  relativeToRepository(filePath: string): string;
  resolveGeometryKernelPython(): string;
}

export function runGeometryKernelBuild(host: GeometryKernelHost, input: GeometryBuildInput): GeometryBuildResult {
  const geometryIrPath = path.resolve(
    input.geometryIrPath.startsWith(".") ? path.join(host.repositoryRoot, input.geometryIrPath) : input.geometryIrPath
  );
  const outputDir = path.resolve(input.outputDir.startsWith(".") ? path.join(host.repositoryRoot, input.outputDir) : input.outputDir);
  const runScript = path.join(host.repositoryRoot, "geometry-kernels", "run.py");
  const pythonExecutable = host.resolveGeometryKernelPython();

  if (!existsSync(geometryIrPath)) {
    return {
      success: false,
      geometryIrPath: host.relativeToRepository(geometryIrPath),
      outputDir: host.relativeToRepository(outputDir),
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
      geometryIrPath: host.relativeToRepository(geometryIrPath),
      outputDir: host.relativeToRepository(outputDir),
      stdout: "",
      stderr: "",
      errors: [`Geometry kernel runner was not found: ${runScript}`],
      warnings: [],
      artifactsTouched: []
    };
  }

  const result = spawnSync(pythonExecutable, [runScript, geometryIrPath, outputDir], {
    cwd: path.join(host.repositoryRoot, "geometry-kernels"),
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
  const artifactsTouched: string[] = [host.relativeToRepository(geometryIrPath)];
  const candidate = path.join(outputDir, "part_build_result.json");
  const legacyCandidate = path.join(outputDir, "kernel_build_result.json");
  const buildResultPath = existsSync(candidate) ? candidate : legacyCandidate;
  if (existsSync(buildResultPath)) {
    kernelBuildResultPath = host.relativeToRepository(buildResultPath);
    artifactsTouched.push(kernelBuildResultPath);
    try {
      const payload = JSON.parse(readFileSync(buildResultPath, "utf8")) as {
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
        geometryCheckResultPath = host.relativeToRepository(payload.geometry_checks);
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
    geometryCheckResultPath = host.relativeToRepository(checkCandidate);
    artifactsTouched.push(geometryCheckResultPath);
  }

  return {
    success: errors.length === 0,
    geometryIrPath: host.relativeToRepository(geometryIrPath),
    outputDir: host.relativeToRepository(outputDir),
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
