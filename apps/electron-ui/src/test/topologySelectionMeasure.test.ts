import { describe, expect, it } from "vitest";
import * as THREE from "three";
import {
  formatMeasureMm,
  measureFaceAreaMm,
  measureLogicalEdgeCurve,
  resolveSelectionMeasureLabel,
} from "../modeling-studio/viewport/topologySelectionMeasure";

describe("topologySelectionMeasure", () => {
  it("formats millimeter values without trailing zeros", () => {
    expect(formatMeasureMm(12)).toBe("12");
    expect(formatMeasureMm(12.5)).toBe("12.5");
    expect(formatMeasureMm(100.04)).toBe("100");
  });

  it("reports line edge length", () => {
    const label = measureLogicalEdgeCurve({
      kind: "line",
      points: [new THREE.Vector3(0, 0, 0), new THREE.Vector3(30, 0, 0)],
    });
    expect(label).toBe("Length: 30 mm");
  });

  it("reports circle edge diameter", () => {
    const label = measureLogicalEdgeCurve({
      kind: "circle",
      points: [],
      radius: 25,
    });
    expect(label).toBe("Diameter: 50 mm");
  });

  it("sums triangle areas for face measurement", () => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute([0, 0, 0, 10, 0, 0, 0, 10, 0], 3)
    );
    const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial());
    expect(measureFaceAreaMm(mesh, [0])).toBeCloseTo(50, 4);
  });

  it("reads edge length from topology index when pick has no cached measure", () => {
    const label = resolveSelectionMeasureLabel(
      { id: "edge_0", kind: "edge" },
      { edges: [{ id: "edge_0", lengthMm: 42 }] }
    );
    expect(label).toBe("Length: 42 mm");
  });
});
