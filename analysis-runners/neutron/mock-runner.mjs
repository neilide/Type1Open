import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const [, , requestPath, resultPath] = process.argv;
const startedAt = new Date().toISOString();

try {
  if (!requestPath || !resultPath) {
    throw new Error("Usage: mock-runner.mjs <request.json> <result.json>");
  }

  const request = JSON.parse(await readFile(requestPath, "utf8"));
  if (request.domain !== "neutron") {
    throw new Error(`Neutron runner received ${request.domain} request.`);
  }

  const jobDir = path.dirname(resultPath);
  const artifactsDir = path.join(jobDir, "artifacts");
  await mkdir(artifactsDir, { recursive: true });

  const modelPath = path.join(artifactsDir, "openmc_model_scaffold.py");
  const summaryPath = path.join(artifactsDir, "neutron_summary.json");
  const particleCount = request.config.source.particles;

  await writeFile(
    modelPath,
    [
      "\"\"\"TurboForge OpenMC scaffold model.",
      "This file records intended materials, source, and tallies only.",
      "It is not a validated nuclear model.",
      "\"\"\"",
      "",
      `GEOMETRY_SOURCE = ${JSON.stringify(request.geometry.parasolid ?? request.geometry.nativePart)}`,
      `MATERIALS = ${JSON.stringify(request.config.materials, null, 2)}`,
      `SOURCE = ${JSON.stringify(request.config.source, null, 2)}`,
      `TALLIES = ${JSON.stringify(request.config.tallies, null, 2)}`
    ].join("\n"),
    "utf8"
  );

  await writeFile(
    summaryPath,
    JSON.stringify(
      {
        solver: "OpenMC",
        scaffold: true,
        materials: request.config.materials,
        source: request.config.source,
        tallies: request.config.tallies,
        geometrySimplification: request.config.geometrySimplification,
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
      "Neutron transport scaffold generated model artifacts only; no OpenMC transport solve was executed.",
      "Neutron models require material, source, tally, and geometry validation before engineering or safety use."
    ],
    errors: [],
    logs: {},
    artifacts: [
      { label: "OpenMC model scaffold", path: modelPath, type: "input" },
      { label: "Neutron scaffold summary", path: summaryPath, type: "summary" }
    ],
    metrics: {
      scaffold: true,
      requestedParticles: particleCount,
      tallyCount: request.config.tallies.length,
      hardwareMode: request.hardware.mode
    },
    startedAt,
    finishedAt: new Date().toISOString()
  };

  await writeFile(resultPath, JSON.stringify(result, null, 2), "utf8");
  console.log(`Neutron scaffold job ${request.id} wrote ${resultPath}`);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  if (resultPath) {
    await mkdir(path.dirname(resultPath), { recursive: true });
    await writeFile(
      resultPath,
      JSON.stringify(
        {
          jobId: "unknown",
          pluginId: "neutron-openmc-scaffold",
          domain: "neutron",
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
