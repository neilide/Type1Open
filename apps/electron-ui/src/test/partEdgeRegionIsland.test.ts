import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { getCachedEdgeLinesForMesh } from "../modeling-studio/viewport/partEdgeLinesCache";
import { resolveLogicalEdgeCurve } from "../modeling-studio/viewport/partEdgeRegionIsland";
import { getSmoothEdgeCurvesForMesh } from "../modeling-studio/viewport/partSmoothEdgesIsland";

function buildCylinderMesh(radius = 20, height = 40, radialSegments = 24): THREE.Mesh {
  const geometry = new THREE.CylinderGeometry(radius, radius, height, radialSegments, 1, false);
  return new THREE.Mesh(geometry, new THREE.MeshStandardMaterial());
}

function findHorizontalRimSegment(mesh: THREE.Mesh): number {
  const lines = getCachedEdgeLinesForMesh(mesh);
  const positions = lines.geometry.attributes.position as THREE.BufferAttribute;
  const segmentCount = positions.count / 2;
  let bestSegment = 0;
  let bestScore = -1;

  for (let segment = 0; segment < segmentCount; segment += 1) {
    const base = segment * 2;
    const a = new THREE.Vector3(positions.getX(base), positions.getY(base), positions.getZ(base));
    const b = new THREE.Vector3(
      positions.getX(base + 1),
      positions.getY(base + 1),
      positions.getZ(base + 1)
    );
    if (Math.abs(a.y - b.y) > 0.05) continue;
    const midpoint = a.clone().add(b).multiplyScalar(0.5);
    const radius = Math.hypot(midpoint.x, midpoint.z);
    const heightScore = Math.abs(midpoint.y);
    const score = radius * 10 + heightScore;
    if (radius > 18 && score > bestScore) {
      bestScore = score;
      bestSegment = segment;
    }
  }

  return bestSegment;
}

describe("partEdgeRegionIsland", () => {
  it("resolves a cylindrical rim edge as a full circle", () => {
    const mesh = buildCylinderMesh();
    mesh.updateWorldMatrix(true, true);
    const segmentIndex = findHorizontalRimSegment(mesh);

    const curve = resolveLogicalEdgeCurve(mesh, segmentIndex);
    expect(curve).not.toBeNull();
    expect(curve!.kind).toBe("circle");
    expect(curve!.radius).toBeGreaterThan(18);
    expect(curve!.radius).toBeLessThan(22);
    expect(curve!.points.length).toBeGreaterThan(32);
  });

  it("extracts smooth circular edges from a coarse tessellated cylinder", () => {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(65, 65, 47, 32, 1, false),
      new THREE.MeshStandardMaterial()
    );
    mesh.updateWorldMatrix(true, true);

    const curves = getSmoothEdgeCurvesForMesh(mesh);
    const circles = curves.filter((curve) => curve.kind === "circle");
    expect(circles.length).toBeGreaterThanOrEqual(2);
    for (const circle of circles) {
      expect(circle.points.length).toBeGreaterThan(48);
      expect(circle.radius).toBeGreaterThan(60);
    }
  });

  it("does not emit phantom origin-centered hoops for an off-center boss cylinder", () => {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(14, 14, 10, 32, 1, false),
      new THREE.MeshStandardMaterial()
    );
    mesh.position.set(2, 40, 52);
    mesh.updateWorldMatrix(true, true);

    const curves = getSmoothEdgeCurvesForMesh(mesh);
    const circles = curves.filter((curve) => curve.kind === "circle");
    expect(circles.length).toBeLessThanOrEqual(4);
    for (const circle of circles) {
      expect(circle.radius ?? 0).toBeLessThan(20);
    }
  });

  it("resolves a box edge as a straight line", () => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(30, 40, 20), new THREE.MeshStandardMaterial());
    mesh.updateWorldMatrix(true, true);
    const lines = getCachedEdgeLinesForMesh(mesh);
    const positions = lines.geometry.attributes.position as THREE.BufferAttribute;
    const segmentCount = positions.count / 2;

    let longestSegment = 0;
    let longestSpan = 0;
    for (let segment = 0; segment < segmentCount; segment += 1) {
      const base = segment * 2;
      const a = new THREE.Vector3(positions.getX(base), positions.getY(base), positions.getZ(base));
      const b = new THREE.Vector3(
        positions.getX(base + 1),
        positions.getY(base + 1),
        positions.getZ(base + 1)
      );
      const span = a.distanceTo(b);
      if (span > longestSpan) {
        longestSpan = span;
        longestSegment = segment;
      }
    }

    const curve = resolveLogicalEdgeCurve(mesh, longestSegment);
    expect(curve).not.toBeNull();
    expect(curve!.kind).toBe("line");
    expect(curve!.points).toHaveLength(2);
    expect(curve!.points[0].distanceTo(curve!.points[1])).toBeGreaterThan(35);
  });
});
