import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { applyFaceAwareSmoothNormals } from "../modeling-studio/viewport/partMeshSmoothNormals";
import type { FaceTriangleMap } from "../modeling-studio/viewport/partFaceStrictMap";

function buildCoarseCylinderMap(segments: number, radius: number, z: number): FaceTriangleMap {
  const faces = Array.from({ length: segments }, (_, index) => {
    const angle = (index / segments) * Math.PI * 2;
    const nx = Math.cos(angle);
    const ny = Math.sin(angle);
    return {
      id: `face_${index}`,
      kind: "planar",
      normal: [nx, ny, 0],
      centroid: [nx * radius, ny * radius, z],
      triangleRange: [index * 2, index * 2 + 2] as [number, number],
    };
  });

  const triangleFaceIds = Array.from({ length: segments * 2 }, (_, tri) => Math.floor(tri / 2));

  return {
    schemaVersion: "2.0",
    partId: "coarse-cylinder",
    triangleCount: segments * 2,
    triangleFaceIds,
    faces,
    logicalGroups: [
      {
        id: "face_group_outer_wall",
        kind: "cylindrical",
        faceIndices: faces.map((_, index) => index),
      },
    ],
  };
}

function buildCylinderGeometry(segments: number, radius: number, z: number): THREE.BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];

  for (let index = 0; index < segments; index += 1) {
    const a0 = (index / segments) * Math.PI * 2;
    const a1 = ((index + 1) / segments) * Math.PI * 2;
    const v0 = [Math.cos(a0) * radius, Math.sin(a0) * radius, z - 1];
    const v1 = [Math.cos(a1) * radius, Math.sin(a1) * radius, z - 1];
    const v2 = [Math.cos(a0) * radius, Math.sin(a0) * radius, z + 1];
    const v3 = [Math.cos(a1) * radius, Math.sin(a1) * radius, z + 1];
    const base = positions.length / 3;
    positions.push(...v0, ...v1, ...v2, ...v3);
    indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  return geometry;
}

describe("applyFaceAwareSmoothNormals", () => {
  it("smooths a coarse multi-planar outer wall into radial normals", () => {
    const segments = 32;
    const radius = 64;
    const geometry = buildCylinderGeometry(segments, radius, 23.5);
    const map = buildCoarseCylinderMap(segments, radius, 23.5);

    expect(applyFaceAwareSmoothNormals(geometry, map)).toBe(true);

    const normals = geometry.getAttribute("normal") as THREE.BufferAttribute;
    const position = geometry.getAttribute("position") as THREE.BufferAttribute;
    let minIntraTriSpread = Number.POSITIVE_INFINITY;
    let maxIntraTriSpread = 0;

    for (let tri = 0; tri < map.triangleCount; tri += 1) {
      const ia = geometry.index!.getX(tri * 3);
      const ib = geometry.index!.getX(tri * 3 + 1);
      const ic = geometry.index!.getX(tri * 3 + 2);
      const n0 = new THREE.Vector3(normals.getX(ia), normals.getY(ia), normals.getZ(ia));
      const n1 = new THREE.Vector3(normals.getX(ib), normals.getY(ib), normals.getZ(ib));
      const n2 = new THREE.Vector3(normals.getX(ic), normals.getY(ic), normals.getZ(ic));
      const spread = Math.max(n0.angleTo(n1), n0.angleTo(n2), n1.angleTo(n2));
      minIntraTriSpread = Math.min(minIntraTriSpread, spread);
      maxIntraTriSpread = Math.max(maxIntraTriSpread, spread);
    }

    expect(maxIntraTriSpread).toBeGreaterThan(0.05);
    expect(minIntraTriSpread).toBeGreaterThan(0.01);

    const sample = new THREE.Vector3(position.getX(0), position.getY(0), position.getZ(0));
    const sampleNormal = new THREE.Vector3(normals.getX(0), normals.getY(0), normals.getZ(0));
    const expected = new THREE.Vector3(sample.x, sample.y, 0).normalize();
    expect(sampleNormal.angleTo(expected)).toBeLessThan(0.05);
  });
});
