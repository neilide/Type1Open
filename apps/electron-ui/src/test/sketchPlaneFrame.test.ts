import { describe, expect, it } from "vitest";
import * as THREE from "three";
import type { SketchRecord } from "../modeling-studio/controllers/sketchModeController";
import {
  isUntrustedFacePlaneAnchor,
  resolveSketchPlaneFrame,
  sketchHasAnchoredPlane,
} from "../modeling-studio/viewport/sketchPlaneFrame";

describe("sketch plane coordinate discipline", () => {
  const anchoredSketch: SketchRecord = {
    id: "sketch_face_1",
    sketchType: "2d",
    support: { kind: "planar_face", faceId: "face_picked_abc_12" },
    plane: {
      kind: "custom",
      origin: [40, 0, 20],
      normal: [0, 1, 0],
      xAxis: [-1, 0, 0],
    },
    entities: [],
  };

  it("detects anchored sketch planes", () => {
    expect(sketchHasAnchoredPlane(anchoredSketch)).toBe(true);
    expect(sketchHasAnchoredPlane({ ...anchoredSketch, plane: { kind: "custom" } })).toBe(false);
  });

  it("flags world-origin face anchors as untrusted", () => {
    const atOrigin: SketchRecord = {
      ...anchoredSketch,
      plane: { kind: "custom", origin: [0, 0, 0], normal: [0, 0, 1], xAxis: [1, 0, 0] },
    };
    expect(isUntrustedFacePlaneAnchor(atOrigin, "face_picked_abc_12")).toBe(true);
    expect(isUntrustedFacePlaneAnchor(anchoredSketch, "face_picked_abc_12")).toBe(false);
  });

  it("prefers stored plane over volatile mesh hints when anchor is trusted", () => {
    const frame = resolveSketchPlaneFrame("face_picked_abc_12", {
      sketch: anchoredSketch,
      partMeshRoot: new THREE.Group(),
      facePickHint: { meshUuid: "mesh", faceIndex: 99 },
    });
    expect(frame.origin.x).toBeCloseTo(40, 4);
    expect(frame.origin.y).toBeCloseTo(0, 4);
    expect(frame.origin.z).toBeCloseTo(20, 4);
    expect(frame.tangentU.x).toBeCloseTo(-1, 4);
  });

  it("accepts world-origin plane anchors when no mesh override exists", () => {
    const atOrigin: SketchRecord = {
      ...anchoredSketch,
      plane: { kind: "custom", origin: [0, 0, 0], normal: [0, 0, 1], xAxis: [1, 0, 0] },
    };
    const frame = resolveSketchPlaneFrame("face_picked_abc_12", { sketch: atOrigin });
    expect(frame.origin.x).toBe(0);
    expect(frame.origin.y).toBe(0);
    expect(frame.origin.z).toBe(0);
  });
});
