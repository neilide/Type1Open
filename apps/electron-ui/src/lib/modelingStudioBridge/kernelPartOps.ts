/**
 * Kernel-registered part operation names.
 * Keep in sync with geometry-kernels/turboforge_geometry/plugins/ops/__init__.py HANDLERS.
 * studioCapabilitiesSync.test.ts fails when this diverges from the Python registry export.
 */
export const KERNEL_PART_OPS = [
  "annulus_extrude",
  "polar_profile_cut",
  "circular_pattern",
  "helical_groove",
  "airfoil_stack",
  "bolt_circle_holes",
  "sketch_extrude",
  "sketch_revolve",
  "sketch_sweep",
  "loft",
  "shell",
  "fillet",
  "chamfer",
  "boolean_union",
  "boolean_subtract",
  "boolean_intersect",
  "mirror",
  "linear_pattern",
  "circular_pattern_3d",
  "transform_body",
  "draft",
  "rib",
  "simple_hole",
  "hole_wizard",
  "wrap",
  "split_bodies",
  "surface_extrude",
  "thicken",
  "knit_surface",
  "cut_with_surface",
  "move_face",
  "delete_face",
  "replace_face",
  "scale",
  "datum_plane",
  "datum_axis",
  "datum_point",
  "import_frozen_body",
  "envelope_block",
  "sheet_base_flange",
  "sheet_edge_flange",
  "sheet_hem",
  "sheet_bend",
  "sheet_jog",
  "sheet_unfold",
  "sheet_fold_state",
  /** Handled specially in build123d_backend, not in HANDLERS map */
  "lamination_axial_stack",
] as const;

export type KernelPartOp = (typeof KERNEL_PART_OPS)[number];

/** Tier A domain macros — buildable but not Studio PropertyManager–editable today. */
export const TIER_A_MACRO_OPS = new Set<string>([
  "annulus_extrude",
  "polar_profile_cut",
  "circular_pattern",
  "lamination_axial_stack",
  "helical_groove",
  "airfoil_stack",
  "bolt_circle_holes",
]);

/** Sketch-linked ops that Modeling Studio creates and edits interactively. */
export const PROFILE_SKETCH_OPS = new Set<string>(["sketch_extrude", "sketch_revolve", "sketch_sweep"]);

export const HANDOFF_CONTRACT_VERSION = "1.0";
