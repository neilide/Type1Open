import { HANDOFF_CONTRACT_VERSION, KERNEL_PART_OPS, TIER_A_MACRO_OPS } from "../../lib/modelingStudioBridge/kernelPartOps.js";
import { STUDIO_PLUGIN_TO_OP, studioKernelOpsFromPlugins } from "../../lib/modelingStudioBridge/studioPluginMap.js";

export interface StudioCapabilityEntry {
  pluginId: string;
  kernelOp: string;
  label: string;
  handoffEditable: boolean;
  tier: "studio_ui" | "kernel_only" | "macro_recipe";
}

export interface StudioCapabilitiesManifest {
  contractVersion: string;
  generatedAt: string;
  handoffModes: Array<"strict" | "studio" | "kernel">;
  recommendedAgentBuildTool: string;
  recommendedHandoffMode: "strict" | "studio";
  studioPluginCount: number;
  kernelOpCount: number;
  entries: StudioCapabilityEntry[];
  kernelOpsWithoutStudioPlugin: string[];
  studioOpsWithoutKernel: string[];
}

function handoffEditableForOp(op: string): boolean {
  return !TIER_A_MACRO_OPS.has(op);
}

function tierForOp(op: string): StudioCapabilityEntry["tier"] {
  if (TIER_A_MACRO_OPS.has(op)) return "macro_recipe";
  if (Object.values(STUDIO_PLUGIN_TO_OP).some((mapping) => mapping.op === op)) return "studio_ui";
  return "kernel_only";
}

export function buildStudioCapabilitiesManifest(now: () => Date = () => new Date()): StudioCapabilitiesManifest {
  const entries: StudioCapabilityEntry[] = [];
  const seenOps = new Set<string>();

  for (const [pluginId, mapping] of Object.entries(STUDIO_PLUGIN_TO_OP)) {
    seenOps.add(mapping.op);
    entries.push({
      pluginId,
      kernelOp: mapping.op,
      label: mapping.label,
      handoffEditable: handoffEditableForOp(mapping.op),
      tier: tierForOp(mapping.op),
    });
  }

  for (const op of KERNEL_PART_OPS) {
    if (seenOps.has(op)) continue;
    seenOps.add(op);
    entries.push({
      pluginId: `op.${op}`,
      kernelOp: op,
      label: op.replace(/_/g, " "),
      handoffEditable: handoffEditableForOp(op),
      tier: tierForOp(op),
    });
  }

  entries.sort((a, b) => a.kernelOp.localeCompare(b.kernelOp) || a.pluginId.localeCompare(b.pluginId));

  const studioOps = studioKernelOpsFromPlugins();
  const kernelSet = new Set<string>(KERNEL_PART_OPS);

  return {
    contractVersion: HANDOFF_CONTRACT_VERSION,
    generatedAt: now().toISOString(),
    handoffModes: ["strict", "studio", "kernel"],
    recommendedAgentBuildTool: "turboforge.studio.build_part",
    recommendedHandoffMode: "studio",
    studioPluginCount: Object.keys(STUDIO_PLUGIN_TO_OP).length,
    kernelOpCount: KERNEL_PART_OPS.length,
    entries,
    kernelOpsWithoutStudioPlugin: [...kernelSet].filter((op) => !studioOps.has(op)).sort(),
    studioOpsWithoutKernel: [...studioOps].filter((op) => !kernelSet.has(op)).sort(),
  };
}
