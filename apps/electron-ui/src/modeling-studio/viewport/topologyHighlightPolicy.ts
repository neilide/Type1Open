import type { TopologyPick } from "../controllers/topologyPickController";

/** Show at most one topology highlight; only clicked (active) picks highlight — hover never does. */
export function resolveTopologyHighlightPicks(
  active: TopologyPick | null
): { facePick: TopologyPick | null; edgePick: TopologyPick | null } {
  if (active?.kind === "edge") {
    return { facePick: null, edgePick: active };
  }

  if (active?.kind === "face") {
    return { facePick: active, edgePick: null };
  }

  return { facePick: null, edgePick: null };
}

export function preferFaceClickOverEdge(
  faceDistance: number,
  edgeDistance: number
): boolean {
  return edgeDistance >= faceDistance * 0.35;
}

export function edgeProximityRatio(proximity: number, pickThreshold: number): number {
  if (pickThreshold <= 0) return Number.POSITIVE_INFINITY;
  return proximity / pickThreshold;
}

/** Max screen pixels from cursor to a non-coplanar edge before it wins over a face pick. */
export const EDGE_SCREEN_NON_COPLANAR_MAX_PX = 4;
/** Max world-space distance (model units) from mesh hit to a coplanar face-boundary edge. */
export const EDGE_COPLANAR_MAX_WORLD = 0.5;

export function shouldPreferEdgeOverFaceOnClick(options: {
  screenEdge: { facePointProximity: number } | null;
  meshEdge: { worldProximity: number; pickThreshold: number; coplanarWithFace: boolean } | null;
}): boolean {
  const { screenEdge, meshEdge } = options;
  if (!screenEdge || !meshEdge) return false;

  if (meshEdge.coplanarWithFace) {
    return (
      meshEdge.worldProximity <= EDGE_COPLANAR_MAX_WORLD &&
      screenEdge.facePointProximity <= 4
    );
  }

  if (meshEdge.pickThreshold <= 0) return false;
  const closeInWorld =
    meshEdge.worldProximity <= 0.25 &&
    edgeProximityRatio(meshEdge.worldProximity, meshEdge.pickThreshold) <= 0.05;
  return closeInWorld && screenEdge.facePointProximity <= EDGE_SCREEN_NON_COPLANAR_MAX_PX;
}

/** Prefer edge when the click lands near an edge on the same face (surface distance, not ray distance). */
export function shouldPreferEdgeAtFacePoint(
  facePointProximity: number,
  edgePickThreshold: number,
  coplanarWithFace: boolean
): boolean {
  const ratio = edgeProximityRatio(facePointProximity, edgePickThreshold);
  // Coplanar seams (e.g. hole loops) use a tight band so face interiors still win.
  const factor = coplanarWithFace ? EDGE_COPLANAR_MAX_WORLD : 0.38;
  if (coplanarWithFace) {
    return facePointProximity <= factor;
  }
  return ratio <= factor;
}

export function resolveFaceEdgeCompetition(options: {
  facePointProximity: number;
  edgePickThreshold: number;
  coplanarWithFace: boolean;
}): "face" | "edge" {
  const { facePointProximity, edgePickThreshold, coplanarWithFace } = options;

  if (shouldPreferEdgeAtFacePoint(facePointProximity, edgePickThreshold, coplanarWithFace)) {
    return "edge";
  }

  return "face";
}

/** @deprecated Use resolveFaceEdgeCompetition with face-point proximity. */
export function shouldApplyFacePickOverEdge(
  faceDistance: number,
  edgeDistance: number,
  options: { strictTopology?: boolean } = {}
): boolean {
  void options;
  return preferFaceClickOverEdge(faceDistance, edgeDistance);
}
