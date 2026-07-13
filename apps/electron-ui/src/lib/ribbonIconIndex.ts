import manifest from "../../public/modeling-icons/manifest.json";

/** Plugin id → icon slug (codex index names). */
export const PLUGIN_ICON_SLUG: Record<string, string> = {
  "sketch.enter": "sketch-enter",
  "sketch.exit": "sketch-exit",
  "sketch.3d": "sketch-3d",
  "sketch.line": "sketch-line",
  "sketch.centerline": "sketch-centerline",
  "sketch.rectangle": "sketch-rectangle",
  "sketch.circle": "sketch-circle",
  "sketch.arc": "sketch-arc",
  "sketch.polygon": "sketch-polygon",
  "sketch.ellipse": "sketch-ellipse",
  "sketch.slot": "sketch-slot",
  "sketch.point": "sketch-point",
  "sketch.text": "sketch-text",
  "sketch.spline": "sketch-spline",
  "sketch.smart_dimension": "sketch-smart-dimension",
  "sketch.relations": "sketch-relations",
  "sketch.fully_define": "sketch-fully-define",
  "sketch.trim": "sketch-trim",
  "sketch.extend": "sketch-extend",
  "sketch.offset": "sketch-offset",
  "sketch.mirror": "sketch-mirror",
  "sketch.pattern_linear": "sketch-pattern-linear",
  "sketch.pattern_circular": "sketch-pattern-circular",
  "sketch.move": "sketch-move",
  "sketch.fillet": "sketch-fillet",
  "sketch.construction": "sketch-construction",
  "sketch.convert": "sketch-convert",
  "sketch.derived": "sketch-derived",
  "sketch.make_block": "sketch-make-block",
  "sketch.insert_block": "sketch-insert-block",
  "sketch.normal_to": "sketch-normal-to",
  "sketch.grid": "sketch-grid",
  "sketch.snap": "sketch-snap",
  "sketch.hide": "sketch-hide",
  "sketch.plane_3d": "sketch-plane-3d",
  "sketch.repair": "sketch-repair",
  "sketch.check": "sketch-check",
  "feature.extrude_boss": "feature-extrude-boss",
  "feature.revolve_boss": "feature-revolve-boss",
  "feature.sweep_boss": "feature-sweep-boss",
  "feature.loft_boss": "feature-loft-boss",
  "feature.boundary_boss": "feature-boundary-boss",
  "feature.extrude_cut": "feature-extrude-cut",
  "feature.revolve_cut": "feature-revolve-cut",
  "feature.sweep_cut": "feature-sweep-cut",
  "feature.loft_cut": "feature-loft-cut",
  "feature.simple_hole": "feature-simple-hole",
  "feature.hole_wizard": "feature-hole-wizard",
  "feature.fillet": "feature-fillet",
  "feature.chamfer": "feature-chamfer",
  "feature.shell": "feature-shell",
  "feature.draft": "feature-draft",
  "feature.rib": "feature-rib",
  "feature.wrap": "feature-wrap",
  "feature.linear_pattern": "feature-linear-pattern",
  "feature.circular_pattern": "feature-circular-pattern",
  "feature.mirror": "feature-mirror",
  "feature.combine": "feature-combine",
  "feature.split": "feature-split",
  "feature.move_body": "feature-move-body",
  "feature.datum_plane": "feature-datum-plane",
  "feature.datum_axis": "feature-datum-axis",
  "feature.datum_point": "feature-datum-point",
  "op.annulus_extrude": "op-annulus-extrude",
  "op.bolt_circle_holes": "op-bolt-circle-holes",
  "op.helical_groove": "op-helical-groove",
  "op.airfoil_stack": "op-airfoil-stack",
  "op.envelope_block": "op-envelope-block",
  "op.import_frozen_body": "op-import-frozen-body",
};

/** Ribbon group slug → category icon slug. */
export const CATEGORY_ICON_SLUG: Record<string, string> = {
  "sketch-session": "cat-sketch-session",
  "sketch-entities": "cat-sketch-entities",
  "sketch-constrain": "cat-sketch-constrain",
  "sketch-modify": "cat-sketch-modify",
  "sketch-reuse": "cat-sketch-reuse",
  "sketch-display": "cat-sketch-display",
  "sketch-diagnose": "cat-sketch-diagnose",
  "feature-boss": "cat-feature-boss",
  "feature-cut": "cat-feature-cut",
  "feature-modify": "cat-feature-modify",
  "feature-pattern": "cat-feature-pattern",
  "feature-multibody": "cat-feature-multibody",
  "feature-reference": "cat-feature-reference",
  "feature-turboforge": "cat-feature-turboforge",
};

const ICON_PATHS = manifest as Record<string, string>;

export function iconUrlForSlug(slug: string): string {
  return ICON_PATHS[slug] ?? ICON_PATHS["sketch-enter"] ?? "/modeling-icons/ribbon-08-sketch-enter.png";
}

export function iconUrlForPlugin(pluginId: string): string {
  return iconUrlForSlug(PLUGIN_ICON_SLUG[pluginId] ?? "sketch-enter");
}

export function iconUrlForCategory(groupSlug: string): string {
  return iconUrlForSlug(CATEGORY_ICON_SLUG[groupSlug] ?? "cat-sketch-session");
}
