import type { ReactNode } from "react";

export type TreeSymbolId =
  | "folder"
  | "feature"
  | "connection"
  | "mate"
  | "component"
  | "datum"
  | "material"
  | "history"
  | "sensor"
  | "annotation"
  | "sketch"
  | "sketch_3d"
  | "derived_sketch";

const TREE_PATHS: Record<TreeSymbolId, ReactNode> = {
  folder: <path d="M4 7h6l2 2h8v9H4V7z" />,
  feature: (
    <>
      <rect x="6" y="8" width="12" height="10" rx="1" />
      <path d="M12 5v3" />
    </>
  ),
  connection: (
    <>
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
    </>
  ),
  mate: (
    <>
      <circle cx="9" cy="12" r="3" />
      <circle cx="15" cy="12" r="2" />
    </>
  ),
  component: <rect x="6" y="6" width="12" height="12" rx="1.5" />,
  datum: <path d="M12 4v16M4 12h16" />,
  material: (
    <>
      <circle cx="8" cy="10" r="2" />
      <circle cx="16" cy="10" r="2" />
      <circle cx="12" cy="16" r="2" />
    </>
  ),
  history: <path d="M12 6v6l4 2M6 12a6 6 0 1 0 6-6" />,
  sensor: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2" />
    </>
  ),
  annotation: (
    <>
      <path d="M6 6h12v10H10l-2 2v-2H6V6z" />
    </>
  ),
  sketch: (
    <>
      <path d="M5 17l4-9 4 6 3-5 3 8H5z" />
    </>
  ),
  sketch_3d: (
    <>
      <path d="M12 4l7 4v8l-7 4-7-4V8l7-4z" />
      <path d="M12 8v8M5 8l7 4 7-4" />
    </>
  ),
  derived_sketch: (
    <>
      <path d="M5 17l4-9 4 6 3-5 3 8H5z" />
      <path d="M16 4h3v3" />
    </>
  )
};

export function treeSymbolForKind(kind: string): TreeSymbolId {
  switch (kind) {
    case "folder":
      return "folder";
    case "connection":
      return "connection";
    case "mate":
      return "mate";
    case "component":
      return "component";
    case "datum":
    case "user_datum_plane":
      return "datum";
    case "material":
      return "material";
    case "history":
      return "history";
    case "sensor":
      return "sensor";
    case "annotation":
      return "annotation";
    case "sketch":
      return "sketch";
    case "sketch_3d":
      return "sketch_3d";
    case "derived_sketch":
      return "derived_sketch";
    default:
      return "feature";
  }
}

interface TreeSymbolProps {
  kind: TreeSymbolId;
  className?: string;
}

export function TreeSymbol({ kind, className }: TreeSymbolProps): React.JSX.Element {
  return (
    <svg
      className={className ?? "studio-tree-symbol"}
      width={14}
      height={14}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {TREE_PATHS[kind]}
    </svg>
  );
}
