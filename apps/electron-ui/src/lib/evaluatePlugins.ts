import type { ModelingPlugin } from "./modelingPlugins";

export const evaluatePlugins: ModelingPlugin[] = [
  { id: "evaluate.measure", kind: "studio_panel", version: "1.0.0", label: "Measure", ribbonTab: "Evaluate", ribbonGroup: "Evaluate" },
  { id: "evaluate.mass_props", kind: "studio_panel", version: "1.0.0", label: "Mass Properties", ribbonTab: "Evaluate", ribbonGroup: "Evaluate" },
  { id: "evaluate.section_props", kind: "studio_panel", version: "1.0.0", label: "Section Properties", ribbonTab: "Evaluate", ribbonGroup: "Evaluate" },
  { id: "evaluate.section_view", kind: "studio_panel", version: "1.0.0", label: "Section View", ribbonTab: "Evaluate", ribbonGroup: "Evaluate" },
  { id: "evaluate.check", kind: "studio_panel", version: "1.0.0", label: "Check", ribbonTab: "Evaluate", ribbonGroup: "Evaluate" },
  { id: "evaluate.parent_child", kind: "studio_panel", version: "1.0.0", label: "Parent/Child", ribbonTab: "Evaluate", ribbonGroup: "Diagnostics" },
  { id: "evaluate.whats_wrong", kind: "studio_panel", version: "1.0.0", label: "What's Wrong", ribbonTab: "Evaluate", ribbonGroup: "Diagnostics" },
  { id: "evaluate.import_diag", kind: "studio_panel", version: "1.0.0", label: "Import Diagnostics", ribbonTab: "Evaluate", ribbonGroup: "Diagnostics" },
  { id: "evaluate.performance", kind: "studio_panel", version: "1.0.0", label: "Performance", ribbonTab: "Evaluate", ribbonGroup: "Diagnostics" },
];
