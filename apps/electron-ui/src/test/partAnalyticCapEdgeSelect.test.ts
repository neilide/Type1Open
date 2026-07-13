import { describe, expect, it } from "vitest";
import * as fs from "node:fs";
import * as path from "node:path";
import * as THREE from "three";
import type { FaceTriangleMap } from "../modeling-studio/viewport/partFaceStrictMap";
import {
  analyticCapSegmentIndex,
  getAnalyticCapCurvesForMesh,
  getEdgeSegmentCount,
  resolveEdgeCurveByIndex,
} from "../modeling-studio/viewport/partSmoothEdgesIsland";

function loadNewPartMesh(): THREE.Mesh {
  const root = path.resolve(__dirname, "../../../../project/current/parts/new_part-output");
  const positionsBin = fs.readFileSync(path.join(root, "gltf_buffer_1.bin"));
  const indicesBin = fs.readFileSync(path.join(root, "gltf_buffer_0.bin"));
  const positions = new Float32Array(
    positionsBin.buffer,
    positionsBin.byteOffset,
    positionsBin.byteLength / Float32Array.BYTES_PER_ELEMENT
  );
  const indices = new Uint32Array(
    indicesBin.buffer,
    indicesBin.byteOffset,
    indicesBin.byteLength / Uint32Array.BYTES_PER_ELEMENT
  );
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  return new THREE.Mesh(geometry, new THREE.MeshStandardMaterial());
}

function loadNewPartFaceMap(): FaceTriangleMap {
  const root = path.resolve(__dirname, "../../../../project/current/parts/new_part-output");
  return JSON.parse(fs.readFileSync(path.join(root, "face_triangle_map.json"), "utf8")) as FaceTriangleMap;
}

describe("partAnalyticCapEdgeSelect", () => {
  it("resolves analytic cap circles by synthetic index for pick + highlight", () => {
    const mesh = loadNewPartMesh();
    mesh.userData.faceTriangleMap = loadNewPartFaceMap();
    mesh.updateWorldMatrix(true, true);

    const caps = getAnalyticCapCurvesForMesh(mesh);
    expect(caps.length).toBeGreaterThan(0);
    expect(caps.every((cap) => cap.kind === "circle" && Boolean(cap.capKey))).toBe(true);

    const segmentCount = getEdgeSegmentCount(mesh);
    caps.forEach((cap, ordinal) => {
      const index = analyticCapSegmentIndex(mesh, ordinal);
      expect(index).toBe(segmentCount + ordinal);
      const resolved = resolveEdgeCurveByIndex(mesh, index);
      expect(resolved).not.toBeNull();
      expect(resolved!.kind).toBe("circle");
      expect(resolved!.capKey).toBe(cap.capKey);
      expect(resolved!.points.length).toBeGreaterThan(8);
    });
  });

  it("returns tessellation curves for indices below the segment count", () => {
    const mesh = loadNewPartMesh();
    mesh.userData.faceTriangleMap = loadNewPartFaceMap();
    mesh.updateWorldMatrix(true, true);

    const resolved = resolveEdgeCurveByIndex(mesh, 0);
    expect(resolved).not.toBeNull();
    expect(resolved!.capKey).toBeUndefined();
  });
});
