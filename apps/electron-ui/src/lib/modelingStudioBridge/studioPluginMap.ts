/**
 * Maps Modeling Studio ribbon plugin IDs to kernel operation names.
 * Shared by Studio feature mode, MCP studio tools, and capability sync tests.
 * When adding a Features-tab command, update this map and featurePlugins.ts together.
 */
export interface StudioPluginOpMapping {
  op: string;
  boolean?: "add" | "cut";
  label: string;
}

export const STUDIO_PLUGIN_TO_OP: Record<string, StudioPluginOpMapping> = {
  "feature.extrude_boss": { op: "sketch_extrude", boolean: "add", label: "Extruded Boss/Base" },
  "feature.extrude_cut": { op: "sketch_extrude", boolean: "cut", label: "Extruded Cut" },
  "feature.revolve_boss": { op: "sketch_revolve", boolean: "add", label: "Revolved Boss/Base" },
  "feature.revolve_cut": { op: "sketch_revolve", boolean: "cut", label: "Revolved Cut" },
  "feature.sweep_boss": { op: "sketch_sweep", boolean: "add", label: "Swept Boss/Base" },
  "feature.sweep_cut": { op: "sketch_sweep", boolean: "cut", label: "Swept Cut" },
  "feature.loft_boss": { op: "loft", boolean: "add", label: "Lofted Boss/Base" },
  "feature.loft_cut": { op: "loft", boolean: "cut", label: "Lofted Cut" },
  "feature.boundary_boss": { op: "loft", boolean: "add", label: "Boundary Boss/Base" },
  "feature.fillet": { op: "fillet", label: "Fillet" },
  "feature.chamfer": { op: "chamfer", label: "Chamfer" },
  "feature.shell": { op: "shell", label: "Shell" },
  "feature.draft": { op: "draft", label: "Draft" },
  "feature.rib": { op: "rib", label: "Rib" },
  "feature.simple_hole": { op: "simple_hole", label: "Simple Hole" },
  "feature.hole_wizard": { op: "hole_wizard", label: "Hole Wizard" },
  "feature.wrap": { op: "wrap", label: "Wrap" },
  "feature.linear_pattern": { op: "linear_pattern", label: "Linear Pattern" },
  "feature.circular_pattern": { op: "circular_pattern_3d", label: "Circular Pattern" },
  "feature.mirror": { op: "mirror", label: "Mirror" },
  "feature.combine": { op: "boolean_union", label: "Combine" },
  "feature.split": { op: "split_bodies", label: "Split" },
  "feature.move_body": { op: "transform_body", label: "Move/Copy Bodies" },
  "feature.datum_plane": { op: "datum_plane", label: "Plane" },
  "feature.datum_axis": { op: "datum_axis", label: "Axis" },
  "feature.datum_point": { op: "datum_point", label: "Point" },
  "surface.extrude": { op: "surface_extrude", label: "Extruded Surface" },
  "surface.thicken": { op: "thicken", label: "Thicken" },
  "surface.knit": { op: "knit_surface", label: "Knit Surface" },
  "surface.cut_with": { op: "cut_with_surface", label: "Cut With Surface" },
  "direct.move_face": { op: "move_face", label: "Move Face" },
  "direct.delete_face": { op: "delete_face", label: "Delete Face" },
  "direct.replace_face": { op: "replace_face", label: "Replace Face" },
  "direct.scale": { op: "scale", label: "Scale" },
  "op.sketch_extrude": { op: "sketch_extrude", boolean: "add", label: "Extrude" },
  "op.sketch_revolve": { op: "sketch_revolve", boolean: "add", label: "Revolve" },
  "op.fillet": { op: "fillet", label: "Fillet" },
  "op.chamfer": { op: "chamfer", label: "Chamfer" },
  "op.shell": { op: "shell", label: "Shell" },
};

export function studioKernelOpsFromPlugins(): Set<string> {
  return new Set(Object.values(STUDIO_PLUGIN_TO_OP).map((entry) => entry.op));
}
