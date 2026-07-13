import { describe, expect, it } from "vitest";
import {
  resolveAllClosedProfileLoops,
  resolveSketchProfilePoints,
  sketchHasUsableProfiles,
} from "../modeling-studio/viewport/featurePreviewProfile";
import type { SketchRecord } from "../modeling-studio/controllers/sketchModeController";

describe("resolveSketchProfilePoints", () => {
  it("chains four line segments into a closed square", () => {
    const sketch: SketchRecord = {
      id: "sketch_1",
      sketchType: "2d",
      support: { kind: "default_plane", planeId: "front_plane" },
      entities: [
        { id: "l1", kind: "line", from: [0, 0], to: [10, 0] },
        { id: "l2", kind: "line", from: [10, 0], to: [10, 10] },
        { id: "l3", kind: "line", from: [10, 10], to: [0, 10] },
        { id: "l4", kind: "line", from: [0, 10], to: [0, 0] },
      ],
    };
    const profile = resolveSketchProfilePoints(sketch);
    expect(profile).not.toBeNull();
    expect(profile!.length).toBe(4);
  });

  it("resolves rectangle entity profile", () => {
    const sketch: SketchRecord = {
      id: "sketch_1",
      sketchType: "2d",
      support: { kind: "default_plane", planeId: "top_plane" },
      entities: [{ id: "r1", kind: "rectangle", center: [0, 0], widthMm: 20, heightMm: 10 }],
    };
    const profile = resolveSketchProfilePoints(sketch);
    expect(profile?.length).toBe(4);
  });

  it("returns every closed contour in a sketch", () => {
    const sketch: SketchRecord = {
      id: "sketch_multi",
      sketchType: "2d",
      support: { kind: "default_plane", planeId: "front_plane" },
      entities: [
        { id: "r1", kind: "rectangle", center: [-10, 0], widthMm: 20, heightMm: 20 },
        { id: "c1", kind: "circle", center: [20, 0], radiusMm: 10 },
      ],
    };
    const loops = resolveAllClosedProfileLoops(sketch);
    expect(loops).toHaveLength(2);
    expect(sketchHasUsableProfiles(sketch)).toBe(true);
  });

  it("rejects blank sketches", () => {
    const sketch: SketchRecord = {
      id: "sketch_blank",
      sketchType: "2d",
      support: { kind: "default_plane", planeId: "front_plane" },
      entities: [],
    };
    expect(resolveAllClosedProfileLoops(sketch)).toHaveLength(0);
    expect(sketchHasUsableProfiles(sketch)).toBe(false);
  });
});
