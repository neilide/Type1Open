import { describe, expect, it } from "vitest";
import { resolveTreeNodeKind } from "../modeling-studio/controllers/historyTreeController";

describe("resolveTreeNodeKind", () => {
  const document = {
    sketches: [{ id: "sketch_1", name: "Sketch1", sketchType: "2d" }],
    operations: [{ id: "feature_1", op: "extrude", name: "Boss-Extrude1" }],
  };

  it("resolves datum and history nodes", () => {
    expect(resolveTreeNodeKind(document, "front_plane")).toBe("datum");
    expect(resolveTreeNodeKind(document, "sketch_1")).toBe("sketch");
    expect(resolveTreeNodeKind(document, "feature_1")).toBe("feature");
  });

  it("returns null for unknown ids", () => {
    expect(resolveTreeNodeKind(document, "missing")).toBeNull();
  });
});
