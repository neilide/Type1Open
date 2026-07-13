import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { modelingPlugins } from "../lib/modelingPlugins.js";
import { KERNEL_PART_OPS } from "../lib/modelingStudioBridge/kernelPartOps.js";
import { STUDIO_PLUGIN_TO_OP } from "../lib/modelingStudioBridge/studioPluginMap.js";
import { buildStudioCapabilitiesManifest } from "../electron/turboforge/studioCapabilities.js";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");

function parsePythonKernelHandlers(): string[] {
  const initPath = path.join(repositoryRoot, "geometry-kernels", "turboforge_geometry", "plugins", "ops", "__init__.py");
  const content = readFileSync(initPath, "utf8");
  const block = content.match(/HANDLERS[^=]*=\s*\{([\s\S]*?)\n\}/);
  if (!block) {
    throw new Error("Could not parse HANDLERS from plugins/ops/__init__.py");
  }
  return [...block[1].matchAll(/"([a-z0-9_]+)":/g)].map((match) => match[1]).sort();
}

describe("Studio ↔ kernel capability sync", () => {
  it("KERNEL_PART_OPS includes every Python HANDLERS key plus lamination_axial_stack", () => {
    const pythonOps = parsePythonKernelHandlers();
    const tsOps = KERNEL_PART_OPS.filter((op) => op !== "lamination_axial_stack");
    expect(tsOps.sort()).toEqual(pythonOps);
  });

  it("every STUDIO_PLUGIN_TO_OP plugin id exists in modelingPlugins", () => {
    const pluginIds = new Set(modelingPlugins.map((plugin) => plugin.id));
    for (const pluginId of Object.keys(STUDIO_PLUGIN_TO_OP)) {
      expect(pluginIds.has(pluginId), `missing modelingPlugins entry for ${pluginId}`).toBe(true);
    }
  });

  it("every STUDIO_PLUGIN_TO_OP kernel op is registered in KERNEL_PART_OPS", () => {
    const kernelSet = new Set<string>(KERNEL_PART_OPS);
    for (const mapping of Object.values(STUDIO_PLUGIN_TO_OP)) {
      expect(kernelSet.has(mapping.op), `kernel missing op ${mapping.op}`).toBe(true);
    }
  });

  it("capabilities manifest reports no studio ops missing from kernel registry", () => {
    const manifest = buildStudioCapabilitiesManifest();
    expect(manifest.studioOpsWithoutKernel).toEqual([]);
  });
});
