import { sketchPlugins } from "./sketchPlugins";
import { featurePlugins } from "./featurePlugins";
import { surfacePlugins } from "./surfacePlugins";
import { directEditPlugins } from "./directEditPlugins";
import { evaluatePlugins } from "./evaluatePlugins";
import { RIBBON_HIDDEN_PLUGIN_IDS } from "./ribbonLayout";

export type ModelingPluginKind =
  | "backend"
  | "part_op"
  | "connection_extractor"
  | "assembly_mate"
  | "assembly_check"
  | "geometry_check"
  | "exporter"
  | "generator"
  | "studio_panel"
  | "vendor_connector";

export interface ModelingPluginVariant {
  id: string;
  label: string;
}

export interface ModelingPlugin {
  id: string;
  kind: ModelingPluginKind;
  version: string;
  label: string;
  description?: string;
  schemaRef?: string;
  ribbonTab?: string;
  ribbonGroup?: string;
  /** When true, kept in registry but omitted from ribbon (see ribbonLayout RIBBON_HIDDEN_PLUGIN_IDS). */
  ribbonHidden?: boolean;
  /** Sub-creation modes shown in ribbon flyout and PropertyManager. */
  variants?: ModelingPluginVariant[];
  defaultVariant?: string;
}

export const partOpPlugins: ModelingPlugin[] = [
  { id: "op.annulus_extrude", kind: "part_op", version: "1.0.0", label: "Annulus Extrude", ribbonTab: "Features", ribbonGroup: "TurboForge" },
  { id: "op.sketch_extrude", kind: "part_op", version: "1.0.0", label: "Extrude", ribbonTab: "Features", ribbonGroup: "Boss/Base", ribbonHidden: true },
  { id: "op.sketch_revolve", kind: "part_op", version: "1.0.0", label: "Revolve", ribbonTab: "Features", ribbonGroup: "Boss/Base", ribbonHidden: true },
  { id: "op.sketch_sweep", kind: "part_op", version: "1.0.0", label: "Sweep", ribbonTab: "Features", ribbonGroup: "Boss/Base", ribbonHidden: true },
  { id: "op.loft", kind: "part_op", version: "1.0.0", label: "Loft", ribbonTab: "Features", ribbonGroup: "Boss/Base", ribbonHidden: true },
  { id: "op.fillet", kind: "part_op", version: "1.0.0", label: "Fillet", ribbonTab: "Features", ribbonGroup: "Modify", ribbonHidden: true },
  { id: "op.chamfer", kind: "part_op", version: "1.0.0", label: "Chamfer", ribbonTab: "Features", ribbonGroup: "Modify", ribbonHidden: true },
  { id: "op.shell", kind: "part_op", version: "1.0.0", label: "Shell", ribbonTab: "Features", ribbonGroup: "Modify", ribbonHidden: true },
  { id: "op.linear_pattern", kind: "part_op", version: "1.0.0", label: "Linear Pattern", ribbonTab: "Features", ribbonGroup: "Pattern", ribbonHidden: true },
  { id: "op.circular_pattern_3d", kind: "part_op", version: "1.0.0", label: "Circular Pattern", ribbonTab: "Features", ribbonGroup: "Pattern", ribbonHidden: true },
  { id: "op.bolt_circle_holes", kind: "part_op", version: "1.0.0", label: "Bolt Circle", ribbonTab: "Features", ribbonGroup: "TurboForge" },
  { id: "op.helical_groove", kind: "part_op", version: "1.0.0", label: "Helical Groove", ribbonTab: "Features", ribbonGroup: "TurboForge" },
  { id: "op.airfoil_stack", kind: "part_op", version: "1.0.0", label: "Airfoil Stack", ribbonTab: "Features", ribbonGroup: "TurboForge" },
  { id: "op.envelope_block", kind: "part_op", version: "1.0.0", label: "Envelope Block", ribbonTab: "Features", ribbonGroup: "TurboForge" },
  { id: "op.import_frozen_body", kind: "part_op", version: "1.0.0", label: "Import Catalog Part", ribbonTab: "Features", ribbonGroup: "TurboForge" }
];

export const assemblyMatePlugins: ModelingPlugin[] = [
  { id: "mate.concentric", kind: "assembly_mate", version: "1.0.0", label: "Concentric", ribbonTab: "Assembly", ribbonGroup: "Mate" },
  { id: "mate.coincident", kind: "assembly_mate", version: "1.0.0", label: "Coincident", ribbonTab: "Assembly", ribbonGroup: "Mate" },
  { id: "mate.distance", kind: "assembly_mate", version: "1.0.0", label: "Distance", ribbonTab: "Assembly", ribbonGroup: "Mate" },
  { id: "mate.fixed", kind: "assembly_mate", version: "1.0.0", label: "Fix", ribbonTab: "Assembly", ribbonGroup: "Mate" }
];

export const sheetMetalOpPlugins: ModelingPlugin[] = [
  { id: "op.sheet_base_flange", kind: "part_op", version: "1.0.0", label: "Base Flange", ribbonTab: "Sheet Metal", ribbonGroup: "Sheet" },
  { id: "op.sheet_edge_flange", kind: "part_op", version: "1.0.0", label: "Edge Flange", ribbonTab: "Sheet Metal", ribbonGroup: "Sheet" },
  { id: "op.sheet_hem", kind: "part_op", version: "1.0.0", label: "Hem", ribbonTab: "Sheet Metal", ribbonGroup: "Sheet" },
  { id: "op.sheet_bend", kind: "part_op", version: "1.0.0", label: "Bend", ribbonTab: "Sheet Metal", ribbonGroup: "Sheet" },
  { id: "op.sheet_jog", kind: "part_op", version: "1.0.0", label: "Jog", ribbonTab: "Sheet Metal", ribbonGroup: "Sheet" },
  { id: "op.sheet_unfold", kind: "part_op", version: "1.0.0", label: "Unfold", ribbonTab: "Sheet Metal", ribbonGroup: "Flat" },
  { id: "op.sheet_fold_state", kind: "part_op", version: "1.0.0", label: "Fold State", ribbonTab: "Sheet Metal", ribbonGroup: "Flat" }
];

// Studio panel dock disabled pending design-library integration with the larger application shell.
export const studioPanelPlugins: ModelingPlugin[] = [
  // { id: "panel.design_library", kind: "studio_panel", version: "1.0.0", label: "Design Library" },
  // { id: "panel.file_explorer", kind: "studio_panel", version: "1.0.0", label: "File Explorer" },
  // { id: "panel.custom_properties", kind: "studio_panel", version: "1.0.0", label: "Custom Properties" },
  // { id: "panel.checks", kind: "studio_panel", version: "1.0.0", label: "Checks" },
  // { id: "panel.flat_pattern", kind: "studio_panel", version: "1.0.0", label: "Flat Pattern" },
  // { id: "panel.agent", kind: "studio_panel", version: "1.0.0", label: "Agent" }
];

export const modelingPlugins: ModelingPlugin[] = [
  ...featurePlugins,
  ...partOpPlugins,
  ...sheetMetalOpPlugins,
  ...surfacePlugins,
  ...directEditPlugins,
  ...evaluatePlugins,
  ...assemblyMatePlugins,
  ...sketchPlugins
  // ...studioPanelPlugins
];

export function pluginsByTab(tab: string): ModelingPlugin[] {
  return modelingPlugins.filter((plugin) => plugin.ribbonTab === tab && !plugin.ribbonHidden && !RIBBON_HIDDEN_PLUGIN_IDS.has(plugin.id));
}

export function pluginsByKind(kind: ModelingPluginKind): ModelingPlugin[] {
  return modelingPlugins.filter((plugin) => plugin.kind === kind);
}
