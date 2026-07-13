import { describe, expect, it } from "vitest";
import type { TopologyPick } from "../modeling-studio/controllers/topologyPickController";
import {
  EDGE_COPLANAR_MAX_WORLD,
  EDGE_SCREEN_NON_COPLANAR_MAX_PX,
  preferFaceClickOverEdge,
  resolveFaceEdgeCompetition,
  resolveTopologyHighlightPicks,
  shouldPreferEdgeAtFacePoint,
  shouldPreferEdgeOverFaceOnClick,
} from "../modeling-studio/viewport/topologyHighlightPolicy";

const edgePick: TopologyPick = { id: "edge_1", kind: "edge" };
const facePick: TopologyPick = { id: "face_1", kind: "face" };

describe("topologyHighlightPolicy", () => {
  it("highlights the active edge pick", () => {
    const result = resolveTopologyHighlightPicks(edgePick);
    expect(result.edgePick).toEqual(edgePick);
    expect(result.facePick).toBeNull();
  });

  it("highlights the active face pick", () => {
    const result = resolveTopologyHighlightPicks(facePick);
    expect(result.facePick).toEqual(facePick);
    expect(result.edgePick).toBeNull();
  });

  it("uses hybrid screen/world rules for face-edge clicks", () => {
    expect(
      shouldPreferEdgeOverFaceOnClick({
        screenEdge: { facePointProximity: 0.5 },
        meshEdge: {
          worldProximity: 0.4,
          pickThreshold: 40,
          coplanarWithFace: true,
        },
      })
    ).toBe(true);

    expect(
      shouldPreferEdgeOverFaceOnClick({
        screenEdge: { facePointProximity: 5 },
        meshEdge: {
          worldProximity: 0.4,
          pickThreshold: 40,
          coplanarWithFace: true,
        },
      })
    ).toBe(false);

    expect(
      shouldPreferEdgeOverFaceOnClick({
        screenEdge: { facePointProximity: 3 },
        meshEdge: {
          worldProximity: 0.2,
          pickThreshold: 40,
          coplanarWithFace: false,
        },
      })
    ).toBe(true);

    expect(
      shouldPreferEdgeOverFaceOnClick({
        screenEdge: { facePointProximity: 5 },
        meshEdge: {
          worldProximity: 20,
          pickThreshold: 40,
          coplanarWithFace: false,
        },
      })
    ).toBe(false);
  });

  it("uses surface proximity bands for near-edge intent", () => {
    expect(shouldPreferEdgeAtFacePoint(0.4, 40, true)).toBe(true);
    expect(shouldPreferEdgeAtFacePoint(0.8, 40, true)).toBe(false);
    expect(EDGE_COPLANAR_MAX_WORLD).toBe(0.5);
  });

  it("resolves competition from surface-point proximity", () => {
    expect(
      resolveFaceEdgeCompetition({
        facePointProximity: 0.4,
        edgePickThreshold: 40,
        coplanarWithFace: true,
      })
    ).toBe("edge");
    expect(
      resolveFaceEdgeCompetition({
        facePointProximity: 10,
        edgePickThreshold: 18,
        coplanarWithFace: true,
      })
    ).toBe("face");
  });

  it("prefers face click unless the edge is much closer", () => {
    expect(preferFaceClickOverEdge(10, 2)).toBe(false);
    expect(preferFaceClickOverEdge(10, 5)).toBe(true);
  });
});
