import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const [, , requestPath, resultPath] = process.argv;
const startedAt = new Date().toISOString();

try {
  if (!requestPath || !resultPath) {
    throw new Error("Usage: mock-runner.mjs <request.json> <result.json>");
  }

  const request = JSON.parse(await readFile(requestPath, "utf8"));
  if (request.domain !== "cfd") {
    throw new Error(`CFD runner received ${request.domain} request.`);
  }

  const jobDir = path.dirname(resultPath);
  const artifactsDir = path.join(jobDir, "artifacts");
  const caseDir = path.join(artifactsDir, "openfoam_case_scaffold");
  await mkdir(path.join(caseDir, "0"), { recursive: true });
  await mkdir(path.join(caseDir, "constant"), { recursive: true });
  await mkdir(path.join(caseDir, "system"), { recursive: true });

  const controlDictPath = path.join(caseDir, "system", "controlDict");
  const summaryPath = path.join(artifactsDir, "cfd_summary.json");
  const targetCellSize = request.config.mesh.targetCellSizeMm;
  const estimatedCells = Math.max(1, Math.round(750000 / targetCellSize));

  await writeFile(
    controlDictPath,
    [
      "/* TurboForge CFD scaffold */",
      "application     simpleFoam;",
      "startFrom       startTime;",
      "startTime       0;",
      "stopAt          endTime;",
      "endTime         500;",
      "writeInterval   100;",
      "// Mesh, boundaries, and solver dictionaries are placeholders in scaffold mode."
    ].join("\n"),
    "utf8"
  );

  await writeFile(
    summaryPath,
    JSON.stringify(
      {
        solver: "OpenFOAM or SU2",
        scaffold: true,
        fluid: request.config.fluid,
        boundaries: request.config.boundaries,
        mesh: request.config.mesh,
        solverSettings: request.config.solver,
        hardware: request.hardware
      },
      null,
      2
    ),
    "utf8"
  );

  const result = {
    jobId: request.id,
    pluginId: request.pluginId,
    domain: request.domain,
    success: true,
    status: "succeeded",
    warnings: [
      "CFD scaffold generated a case skeleton only; no meshing or OpenFOAM/SU2 solve was executed.",
      "A real CFD run needs a watertight fluid domain and validated boundary patches."
    ],
    errors: [],
    logs: {},
    artifacts: [
      { label: "OpenFOAM case scaffold", path: caseDir, type: "case" },
      { label: "CFD scaffold summary", path: summaryPath, type: "summary" }
    ],
    metrics: {
      scaffold: true,
      estimatedCells,
      targetCellSizeMm: targetCellSize,
      hardwareMode: request.hardware.mode
    },
    startedAt,
    finishedAt: new Date().toISOString()
  };

  await writeFile(resultPath, JSON.stringify(result, null, 2), "utf8");
  console.log(`CFD scaffold job ${request.id} wrote ${resultPath}`);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  if (resultPath) {
    await mkdir(path.dirname(resultPath), { recursive: true });
    await writeFile(
      resultPath,
      JSON.stringify(
        {
          jobId: "unknown",
          pluginId: "cfd-openfoam-scaffold",
          domain: "cfd",
          success: false,
          status: "failed",
          warnings: [],
          errors: [message],
          logs: {},
          artifacts: [],
          metrics: {},
          startedAt,
          finishedAt: new Date().toISOString()
        },
        null,
        2
      ),
      "utf8"
    );
  }

  console.error(message);
  process.exitCode = 1;
}
