import { describe, expect, it } from "vitest";
import * as THREE from "three";
import type { SketchRecord } from "../modeling-studio/controllers/sketchModeController";
import {
  createFeatureGeometryLayer,
  updateFeaturePreviewLayer,
} from "../modeling-studio/viewport/featureGeometryIsland";

function circleSketch(): SketchRecord {
  return {
    id: "sketch_circle",
    sketchType: "2d",
    support: { kind: "default_plane", planeId: "front_plane" },
    entities: [{ id: "c1", kind: "circle", center: [0, 0], radiusMm: 15 }],
  };
}

function countPreviewCaps(root: THREE.Object3D): number {
  let caps = 0;
  root.traverse((node) => {
    if (node.userData.isFeaturePreviewCap) caps += 1;
  });
  return caps;
}

function countPreviewRimLoops(root: THREE.Object3D): number {
  let loops = 0;
  root.traverse((node) => {
    if (node.userData.isFeaturePreviewRim) loops += 1;
  });
  return loops;
}

describe("featureExtrudePreview", () => {
  it("adds explicit cap fills and rim overlays for circular extrude preview", () => {
    const layer = createFeatureGeometryLayer();
    const sketch = circleSketch();
    updateFeaturePreviewLayer(layer, {
      visible: true,
      extrude: {
        profileLoops: [
          Array.from({ length: 32 }, (_, i) => {
            const angle = (i / 32) * Math.PI * 2;
            return [15 * Math.cos(angle), 15 * Math.sin(angle)] as [number, number];
          }),
        ],
        planeId: "front_plane",
        profileSketch: sketch,
        depthMm: 20,
        boolean: "add",
      },
    });

    expect(layer.previewGroup.children).toHaveLength(1);
    const preview = layer.previewGroup.children[0];
    expect(preview.userData.previewCapCount).toBe(2);
    expect(preview.userData.previewRimLoopCount).toBe(2);
    expect(countPreviewCaps(preview)).toBe(2);
    expect(countPreviewRimLoops(preview)).toBe(2);
  });
});
