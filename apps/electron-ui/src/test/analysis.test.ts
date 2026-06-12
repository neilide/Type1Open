import { execFile } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { analysisPlugins, createAnalysisRequest } from "../lib/analysis";
import { validateAnalysisRequest } from "../lib/validation";
import type { AnalysisResult, GeometryManifest } from "../lib/types";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const workspaceRoot = path.resolve(__dirname, "../../../..");

const geometry: GeometryManifest = {
  projectName: "HEERO_Test_Rotor",
  units: {
    length: "mm",
    angle: "deg"
  },
  parasolid: "C:/HEERO_TurboForge/output/HEERO_Test_Rotor/COMP_STAGE_01_ROTOR.x_t",
  sourceBuildResultPath: "project/current/build_result.json",
  generatedAt: new Date("2026-01-01T00:00:00.000Z").toISOString()
};

describe("analysis plugins", () => {
  it("defines one scaffold plugin for each modeling domain", () => {
    expect(analysisPlugins.map((plugin) => plugin.domain).sort()).toEqual(["cfd", "fea", "neutron"]);
  });

  it("validates default requests for all scaffold plugins", () => {
    for (const plugin of analysisPlugins) {
      const request = createAnalysisRequest(plugin, geometry, {
        id: `${plugin.domain}_validation_test`
      });

      const validation = validateAnalysisRequest(request);

      expect(validation.valid).toBe(true);
      expect(validation.errors).toEqual([]);
    }
  });

  it("rejects analysis requests without exported geometry", () => {
    const plugin = analysisPlugins[0];
    const request = createAnalysisRequest(plugin, { ...geometry, parasolid: undefined });
    const validation = validateAnalysisRequest(request);

    expect(validation.valid).toBe(false);
    expect(validation.errors).toContain("Analysis requires a geometry manifest with a Parasolid or native SolidWorks part path.");
  });

  it("runs every scaffold adapter and writes a result artifact list", async () => {
    const tempDir = await mkdtemp(path.join(tmpdir(), "turboforge-analysis-"));

    try {
      for (const plugin of analysisPlugins) {
        const jobDir = path.join(tempDir, plugin.domain);
        const requestPath = path.join(jobDir, "request.json");
        const resultPath = path.join(jobDir, "result.json");
        const request = createAnalysisRequest(plugin, geometry, {
          id: `${plugin.domain}_runner_test`
        });

        await mkdir(jobDir, { recursive: true });
        await writeFile(requestPath, JSON.stringify(request, null, 2), "utf8");
        await runNode(path.join(workspaceRoot, plugin.runnerScript), requestPath, resultPath);

        const result = JSON.parse(await readFile(resultPath, "utf8")) as AnalysisResult;
        expect(result.success).toBe(true);
        expect(result.status).toBe("succeeded");
        expect(result.artifacts.length).toBeGreaterThan(0);
      }
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });
});

function runNode(scriptPath: string, requestPath: string, resultPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    execFile(process.execPath, [scriptPath, requestPath, resultPath], (error, stdout, stderr) => {
      if (error) {
        reject(new Error(`${error.message}\n${stdout}\n${stderr}`));
        return;
      }

      resolve();
    });
  });
}
