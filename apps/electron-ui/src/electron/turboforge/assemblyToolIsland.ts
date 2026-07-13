import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import type { AssemblyBuildInput, AssemblyBuildResult, GeometryKernelHost } from "./geometryToolIsland.js";

export function runAssemblyBuild(host: GeometryKernelHost, input: AssemblyBuildInput): AssemblyBuildResult {
  const assemblyIrPath = path.resolve(
    input.assemblyIrPath.startsWith(".") ? path.join(host.repositoryRoot, input.assemblyIrPath) : input.assemblyIrPath
  );
  const outputDir = path.resolve(input.outputDir.startsWith(".") ? path.join(host.repositoryRoot, input.outputDir) : input.outputDir);
  const runScript = path.join(host.repositoryRoot, "geometry-kernels", "run_assembly.py");
  const pythonExecutable = host.resolveGeometryKernelPython();
  const errors: string[] = [];
  const warnings: string[] = [];
  const artifactsTouched: string[] = [];

  if (!existsSync(assemblyIrPath)) {
    return {
      success: false,
      assemblyIrPath: host.relativeToRepository(assemblyIrPath),
      outputDir: host.relativeToRepository(outputDir),
      stdout: "",
      stderr: "",
      errors: [`Assembly IR file was not found: ${assemblyIrPath}`],
      warnings: [],
      artifactsTouched: []
    };
  }

  const result = spawnSync(pythonExecutable, [runScript, assemblyIrPath, outputDir], {
    cwd: path.join(host.repositoryRoot, "geometry-kernels"),
    encoding: "utf8"
  });

  const stdout = result.stdout ?? "";
  const stderr = result.stderr ?? "";
  if (result.error) {
    errors.push(result.error.message);
  }
  if (result.status !== 0) {
    errors.push(stderr.trim() || stdout.trim() || `Assembly runner exited with code ${result.status ?? "unknown"}.`);
  }

  let assemblyBuildResultPath: string | undefined;
  let mateSolveResultPath: string | undefined;
  let assemblyCheckResultPath: string | undefined;
  const buildCandidate = path.join(outputDir, "assembly_build_result.json");
  if (existsSync(buildCandidate)) {
    assemblyBuildResultPath = host.relativeToRepository(buildCandidate);
    artifactsTouched.push(assemblyBuildResultPath);
    try {
      const payload = JSON.parse(readFileSync(buildCandidate, "utf8")) as {
        success?: boolean;
        mate_solve_result?: string;
        assembly_checks?: string;
      };
      if (payload.success === false) {
        errors.push("Assembly build result reported success=false.");
      }
      if (payload.mate_solve_result) {
        mateSolveResultPath = host.relativeToRepository(payload.mate_solve_result);
        artifactsTouched.push(mateSolveResultPath);
      }
      if (payload.assembly_checks) {
        assemblyCheckResultPath = host.relativeToRepository(payload.assembly_checks);
        artifactsTouched.push(assemblyCheckResultPath);
      }
    } catch {
      warnings.push("assembly_build_result.json could not be parsed.");
    }
  }

  return {
    success: errors.length === 0,
    assemblyIrPath: host.relativeToRepository(assemblyIrPath),
    outputDir: host.relativeToRepository(outputDir),
    assemblyBuildResultPath,
    mateSolveResultPath,
    assemblyCheckResultPath,
    stdout,
    stderr,
    errors,
    warnings,
    artifactsTouched
  };
}
