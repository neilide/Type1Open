export type TopologyKind = "face" | "edge" | "vertex" | "body";

export interface TopologyPick {
  id: string;
  kind: TopologyKind;
  featureId?: string;
  bodyId?: string;
  label?: string;
  /** Mesh triangle pick hint for viewport face highlighting. */
  meshUuid?: string;
  faceIndex?: number;
  /** Precomputed status-bar dimension label (length, diameter, or area). */
  selectionMeasure?: string;
}

export type SelectionFilter = "all" | "faces" | "edges" | "vertices" | "bodies" | "features";

export interface TopologyPickContext {
  activePick: TopologyPick | null;
  filter: SelectionFilter;
  hoveredPick: TopologyPick | null;
  topologyLoaded: boolean;
}

export const INITIAL_TOPOLOGY_CONTEXT: TopologyPickContext = {
  activePick: null,
  filter: "all",
  hoveredPick: null,
  topologyLoaded: false,
};

export async function loadTopologyIndex(
  artifactRoot: string,
  meshRevision = 0
): Promise<Record<string, unknown> | null> {
  const normalized = artifactRoot.replace(/\\/g, "/").replace(/^\/+/, "").replace(/\/$/, "");
  const cacheBust = meshRevision > 0 ? `?v=${meshRevision}` : "";
  const url = `/tf-artifacts/${normalized}/topology_index.json${cacheBust}`;
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    return (await response.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export { loadFaceTriangleMap, type FaceTriangleMap } from "../viewport/partFaceStrictMap";

/** Viewport injects this when no topology exists; must not be used as sketch support. */
export function isSyntheticTopologyPick(pick: TopologyPick | null | undefined): boolean {
  if (!pick) return false;
  if (pick.id === "face_synthetic_pick" || pick.id.includes("synthetic")) return true;
  if (pick.featureId === "synthetic") return true;
  return false;
}

export function isRealTopologyFacePick(pick: TopologyPick | null | undefined): pick is TopologyPick {
  return pick?.kind === "face" && !isSyntheticTopologyPick(pick);
}

export function faceFromIndex(index: Record<string, unknown>, faceId: string): TopologyPick | null {
  const faces = (index.faces as Array<Record<string, unknown>>) ?? [];
  const face = faces.find((f) => f.id === faceId);
  if (!face) return null;
  return {
    id: String(face.id),
    kind: "face",
    featureId: face.featureId as string | undefined,
    bodyId: face.bodyId as string | undefined,
    label: String(face.id),
  };
}

export function cycleFilter(current: SelectionFilter): SelectionFilter {
  const order: SelectionFilter[] = ["all", "faces", "edges", "vertices", "bodies", "features"];
  const idx = order.indexOf(current);
  return order[(idx + 1) % order.length];
}
