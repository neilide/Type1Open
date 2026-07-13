import type { ReactNode } from "react";
import type { ModelingPlugin } from "../../lib/modelingPlugins";

export type RibbonSymbolId =
  | "extrude"
  | "revolve"
  | "sweep"
  | "loft"
  | "fillet"
  | "chamfer"
  | "shell"
  | "linear_pattern"
  | "circular_pattern"
  | "bolt_circle"
  | "helical"
  | "airfoil"
  | "envelope"
  | "import_part"
  | "annulus"
  | "base_flange"
  | "edge_flange"
  | "hem"
  | "bend"
  | "jog"
  | "unfold"
  | "fold_state"
  | "mate_concentric"
  | "mate_coincident"
  | "mate_distance"
  | "mate_fixed"
  | "rebuild"
  | "folded_view"
  | "flat_pattern"
  | "generic"
  | "cat_sketch_session"
  | "cat_sketch_entities"
  | "cat_sketch_constrain"
  | "cat_sketch_modify"
  | "cat_sketch_reuse"
  | "cat_sketch_display"
  | "cat_sketch_diagnose"
  | "cat_feature_boss"
  | "cat_feature_cut"
  | "cat_feature_modify"
  | "cat_feature_pattern"
  | "cat_feature_multibody"
  | "cat_feature_reference"
  | "cat_feature_turboforge";

const PLUGIN_SYMBOL: Record<string, RibbonSymbolId> = {
  "op.annulus_extrude": "annulus",
  "op.sketch_extrude": "extrude",
  "op.sketch_revolve": "revolve",
  "op.sketch_sweep": "sweep",
  "op.loft": "loft",
  "op.fillet": "fillet",
  "op.chamfer": "chamfer",
  "op.shell": "shell",
  "op.linear_pattern": "linear_pattern",
  "op.circular_pattern_3d": "circular_pattern",
  "op.bolt_circle_holes": "bolt_circle",
  "op.helical_groove": "helical",
  "op.airfoil_stack": "airfoil",
  "op.envelope_block": "envelope",
  "op.import_frozen_body": "import_part",
  "op.sheet_base_flange": "base_flange",
  "op.sheet_edge_flange": "edge_flange",
  "op.sheet_hem": "hem",
  "op.sheet_bend": "bend",
  "op.sheet_jog": "jog",
  "op.sheet_unfold": "unfold",
  "op.sheet_fold_state": "fold_state",
  "mate.concentric": "mate_concentric",
  "mate.coincident": "mate_coincident",
  "mate.distance": "mate_distance",
  "mate.fixed": "mate_fixed",
  "feature.extrude_boss": "extrude",
  "feature.extrude_cut": "extrude",
  "feature.revolve_boss": "revolve",
  "feature.revolve_cut": "revolve",
  "feature.sweep_boss": "sweep",
  "feature.sweep_cut": "sweep",
  "feature.loft_boss": "loft",
  "feature.loft_cut": "loft",
  "feature.boundary_boss": "loft",
  "feature.fillet": "fillet",
  "feature.chamfer": "chamfer",
  "feature.shell": "shell",
  "feature.linear_pattern": "linear_pattern",
  "feature.circular_pattern": "circular_pattern",
  "sketch.enter": "cat_sketch_session",
  "sketch.line": "cat_sketch_entities",
  "sketch.rectangle": "cat_sketch_entities",
  "sketch.smart_dimension": "cat_sketch_constrain"
};

export function symbolIdForPlugin(plugin: ModelingPlugin): RibbonSymbolId {
  return PLUGIN_SYMBOL[plugin.id] ?? "generic";
}

interface StudioSymbolProps {
  symbol: RibbonSymbolId;
  size?: number;
  className?: string;
  title?: string;
}

/** Inline SVG symbol paths — 24×24 viewBox, stroke-based CAD iconography. */
const SYMBOL_PATHS: Record<RibbonSymbolId, ReactNode> = {
  extrude: (
    <>
      <rect x="5" y="11" width="14" height="8" rx="1" />
      <path d="M12 4v5M9 7l3-3 3 3" />
    </>
  ),
  revolve: (
    <>
      <path d="M8 18v-8a4 4 0 0 1 8 0v8" />
      <ellipse cx="12" cy="10" rx="4" ry="1.5" />
      <path d="M12 3v2" />
    </>
  ),
  sweep: (
    <>
      <circle cx="8" cy="8" r="3" />
      <path d="M11 8c4 0 6 3 6 8" />
      <path d="M15 16h3" />
    </>
  ),
  loft: (
    <>
      <rect x="5" y="14" width="14" height="4" rx="0.5" />
      <rect x="7" y="9" width="10" height="3" rx="0.5" />
      <rect x="9" y="4" width="6" height="3" rx="0.5" />
    </>
  ),
  fillet: (
    <>
      <path d="M6 18V10a2 2 0 0 1 2-2h6" />
      <path d="M14 8a2 2 0 0 1 2 2v8" />
    </>
  ),
  chamfer: (
    <>
      <path d="M6 18V8h8l4 4v6H6z" />
      <path d="M14 8l4 4" strokeDasharray="2 2" />
    </>
  ),
  shell: (
    <>
      <rect x="6" y="6" width="12" height="12" rx="1" />
      <rect x="9" y="9" width="6" height="6" rx="0.5" />
    </>
  ),
  linear_pattern: (
    <>
      <rect x="4" y="10" width="5" height="5" rx="0.5" />
      <rect x="10" y="10" width="5" height="5" rx="0.5" />
      <rect x="16" y="10" width="5" height="5" rx="0.5" />
      <path d="M3 18h18" />
    </>
  ),
  circular_pattern: (
    <>
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="5" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="18" cy="15" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="6" cy="15" r="1.5" fill="currentColor" stroke="none" />
    </>
  ),
  bolt_circle: (
    <>
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="6" r="1" fill="currentColor" stroke="none" />
      <circle cx="17" cy="15" r="1" fill="currentColor" stroke="none" />
      <circle cx="7" cy="15" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  helical: (
    <>
      <path d="M6 12c0-4 2.5-6 6-6s6 2 6 6-2.5 6-6 6" />
      <path d="M8 14c2 1 4 1 6 0" />
    </>
  ),
  airfoil: (
    <>
      <path d="M4 14c4-6 12-6 16 0" />
      <path d="M4 14c4 2 12 2 16 0" />
      <path d="M8 10v8M16 10v8" />
    </>
  ),
  envelope: (
    <>
      <path d="M5 9l7-4 7 4v10H5V9z" />
      <path d="M5 9h14" />
    </>
  ),
  import_part: (
    <>
      <path d="M12 4v10" />
      <path d="M8 10l4 4 4-4" />
      <path d="M5 18h14" />
    </>
  ),
  annulus: (
    <>
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  base_flange: (
    <>
      <rect x="4" y="13" width="16" height="4" rx="0.5" />
      <path d="M4 13h16" strokeWidth="2" />
    </>
  ),
  edge_flange: (
    <>
      <path d="M4 16h12V8h4v8" />
      <path d="M16 8v5" />
    </>
  ),
  hem: (
    <>
      <path d="M4 16h14" />
      <path d="M18 16V10a2 2 0 0 0-2-2H8" />
    </>
  ),
  bend: (
    <>
      <path d="M4 16h8" />
      <path d="M12 16V10a3 3 0 0 1 3-3h5" />
    </>
  ),
  jog: (
    <>
      <path d="M4 14h6v-4h6v4h4" />
    </>
  ),
  unfold: (
    <>
      <rect x="4" y="10" width="16" height="8" rx="0.5" />
      <path d="M8 10V6M12 10V5M16 10V6" />
    </>
  ),
  fold_state: (
    <>
      <path d="M6 16l6-8 6 8H6z" />
      <path d="M9 13h6" />
    </>
  ),
  mate_concentric: (
    <>
      <circle cx="9" cy="12" r="4" />
      <circle cx="15" cy="12" r="2" />
    </>
  ),
  mate_coincident: (
    <>
      <path d="M6 12h12" />
      <path d="M12 6v12" />
      <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
    </>
  ),
  mate_distance: (
    <>
      <path d="M5 12h6" />
      <path d="M13 12h6" />
      <path d="M11 9v6M13 9v6" />
    </>
  ),
  mate_fixed: (
    <>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
      <rect x="9" y="9" width="6" height="6" rx="0.5" />
    </>
  ),
  rebuild: (
    <>
      <path d="M18 10a6 6 0 0 0-10-4" />
      <path d="M6 14a6 6 0 0 0 10 4" />
      <path d="M16 4v4h-4M8 20v-4h4" />
    </>
  ),
  folded_view: (
    <>
      <path d="M6 14l6-6 6 6" />
      <path d="M8 16h8" />
    </>
  ),
  flat_pattern: (
    <>
      <rect x="5" y="7" width="14" height="10" rx="0.5" />
      <path d="M5 12h14M9 7v10M15 7v10" />
    </>
  ),
  generic: (
    <>
      <rect x="6" y="6" width="12" height="12" rx="2" />
      <path d="M9 12h6M12 9v6" />
    </>
  ),
  cat_sketch_session: (
    <>
      <rect x="4" y="6" width="16" height="12" rx="1" />
      <path d="M8 10h8M8 14h5" />
    </>
  ),
  cat_sketch_entities: (
    <>
      <rect x="6" y="8" width="10" height="8" rx="0.5" />
      <circle cx="17" cy="9" r="3" />
    </>
  ),
  cat_sketch_constrain: (
    <>
      <path d="M6 16h12" />
      <path d="M12 6v10" />
      <path d="M9 9l6 6M15 9l-6 6" />
    </>
  ),
  cat_sketch_modify: (
    <>
      <path d="M5 12h14" />
      <path d="M12 5v14" />
      <path d="M8 8l8 8" />
    </>
  ),
  cat_sketch_reuse: (
    <>
      <rect x="5" y="5" width="8" height="8" rx="1" />
      <rect x="11" y="11" width="8" height="8" rx="1" />
    </>
  ),
  cat_sketch_display: (
    <>
      <path d="M4 12h16" />
      <path d="M12 4v16" />
      <circle cx="12" cy="12" r="2" />
    </>
  ),
  cat_sketch_diagnose: (
    <>
      <circle cx="12" cy="12" r="7" />
      <path d="M12 8v5M12 16h.01" />
    </>
  ),
  cat_feature_boss: (
    <>
      <rect x="6" y="12" width="12" height="6" rx="0.5" />
      <path d="M12 6v6" />
      <path d="M9 8h6" />
    </>
  ),
  cat_feature_cut: (
    <>
      <rect x="6" y="8" width="12" height="10" rx="0.5" />
      <path d="M9 11h6M9 15h6" />
    </>
  ),
  cat_feature_modify: (
    <>
      <path d="M6 18h12" />
      <path d="M8 14c2-4 6-4 8 0" />
    </>
  ),
  cat_feature_pattern: (
    <>
      <rect x="5" y="10" width="4" height="4" />
      <rect x="10" y="10" width="4" height="4" />
      <rect x="15" y="10" width="4" height="4" />
    </>
  ),
  cat_feature_multibody: (
    <>
      <rect x="5" y="7" width="7" height="10" rx="0.5" />
      <rect x="12" y="7" width="7" height="10" rx="0.5" />
    </>
  ),
  cat_feature_reference: (
    <>
      <path d="M12 4v16M4 12h16" />
      <circle cx="12" cy="12" r="2" />
    </>
  ),
  cat_feature_turboforge: (
    <>
      <path d="M12 4l2 6h6l-5 4 2 6-5-4-5 4 2-6-5-4h6z" />
    </>
  )
};

export function StudioSymbol({ symbol, size = 24, className, title }: StudioSymbolProps): React.JSX.Element {
  return (
    <svg
      className={className ?? "studio-symbol"}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={title ? undefined : true}
      role={title ? "img" : "presentation"}
    >
      {title ? <title>{title}</title> : null}
      {SYMBOL_PATHS[symbol]}
    </svg>
  );
}

export function PluginSymbol({ plugin, size = 24 }: { plugin: ModelingPlugin; size?: number }): React.JSX.Element {
  return <StudioSymbol symbol={symbolIdForPlugin(plugin)} size={size} title={plugin.label} />;
}
