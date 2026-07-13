import { describe, expect, it } from "vitest";
import {
  INITIAL_FEATURE_CONTEXT,
  rollbackIndexForFeatureEdit,
} from "../modeling-studio/controllers/featureModeController";
import { INITIAL_SKETCH_CONTEXT } from "../modeling-studio/controllers/sketchModeController";
import { computeViewportDisplayState } from "../modeling-studio/viewport/viewportDisplayState";

describe("rollbackIndexForFeatureEdit", () => {
  const document = {
    operations: [
      { id: "extrude_1", op: "sketch_extrude", profileRef: "sketch_1" },
      { id: "extrude_2", op: "sketch_extrude", profileRef: "sketch_2" },
    ],
    sketches: [
      { id: "sketch_1", name: "Sketch1" },
      { id: "sketch_2", name: "Sketch2" },
    ],
  };

  it("rolls back to the operation before the edited feature", () => {
    expect(rollbackIndexForFeatureEdit(document, "extrude_2")).toBe(0);
    expect(rollbackIndexForFeatureEdit(document, "extrude_1")).toBe(-1);
  });

  it("returns null for unknown feature ids", () => {
    expect(rollbackIndexForFeatureEdit(document, "missing")).toBeNull();
  });
});

describe("computeViewportDisplayState feature edit sketch overlay", () => {
  const document = {
    operations: [{ id: "extrude_1", op: "sketch_extrude", profileRef: "sketch_1", depthMm: 10 }],
    sketches: [
      {
        id: "sketch_1",
        name: "Sketch1",
        sketchType: "2d",
        entities: [{ id: "c1", kind: "circle", center: [0, 0], radiusMm: 15 }],
        constraints: [],
        support: { kind: "default_plane", planeId: "front_plane" },
      },
    ],
  };

  const baseOptions = {
    document,
    mode: "part" as const,
    hasLoadedPartMesh: true,
    shouldLoadPartMesh: true,
    sketchContext: INITIAL_SKETCH_CONTEXT,
    activeSketch: null,
    topologyContext: undefined,
    selectedNodeId: "extrude_1",
    offsetDragActive: false,
    datumPlaneActive: false,
    hiddenReferenceIds: new Set<string>(),
  };

  it("does not keep profile sketch highlighted when only the feature is tree-selected", () => {
    const idle = computeViewportDisplayState({
      ...baseOptions,
      featureContext: INITIAL_FEATURE_CONTEXT,
    });
    expect(idle.showSketchOverlay).toBe(false);
    expect(idle.sketchDisplayEmphasis).toBe("default");
  });

  it("shows profile sketch overlay only while a feature command is active", () => {
    const editing = computeViewportDisplayState({
      ...baseOptions,
      featureContext: {
        ...INITIAL_FEATURE_CONTEXT,
        mode: "commandActive",
        isEditingExistingFeature: true,
        draft: {
          id: "extrude_1",
          name: "Boss-Extrude1",
          op: "sketch_extrude",
          profileRef: "sketch_1",
          depthMm: 10,
          boolean: "add",
        },
        previewReady: true,
      },
    });
    expect(editing.showSketchOverlay).toBe(true);
    expect(editing.sketchDisplayEmphasis).toBe("selected");
  });
});
