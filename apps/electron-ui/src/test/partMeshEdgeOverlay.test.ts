import { describe, expect, it } from "vitest";
import * as fs from "node:fs";
import * as path from "node:path";
import * as THREE from "three";
import {
  auditPartMeshEdgeOverlay,
  extractAllLogicalEdgeCurves,
  isDiameterOrChordOfCircle,
} from "../modeling-studio/viewport/partEdgeRegionIsland";
import type { FaceTriangleMap } from "../modeling-studio/viewport/partFaceStrictMap";
import { getSmoothEdgeCurvesForMesh } from "../modeling-studio/viewport/partSmoothEdgesIsland";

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

describe("partMeshEdgeOverlay", () => {
  it("renders analytic boss cap circles when tessellation misses a rim", () => {
    const mesh = loadNewPartMesh();
    const faceMap = loadNewPartFaceMap();
    mesh.updateWorldMatrix(true, true);

    const tessellationOnly = extractAllLogicalEdgeCurves(mesh);
    const tessBossTop = tessellationOnly.find(
      (circle) =>
        circle.kind === "circle" &&
        circle.radius != null &&
        circle.radius > 10 &&
        circle.radius < 20 &&
        Math.abs((circle.center?.z ?? 0) - 57) < 2
    );

    const merged = getSmoothEdgeCurvesForMesh(mesh, faceMap);
    const bossTopCircle = merged.find(
      (circle) =>
        circle.kind === "circle" &&
        circle.radius != null &&
        circle.radius > 10 &&
        circle.radius < 20 &&
        Math.abs((circle.center?.z ?? 0) - 57) < 2
    );

    expect(tessBossTop).toBeUndefined();
    expect(bossTopCircle).toBeDefined();

    const audit = auditPartMeshEdgeOverlay(mesh, faceMap);
    expect(audit.displayedDiskChordLineCount).toBe(0);
    expect(audit.displayedRadialSpokeLineCount).toBe(0);
    expect(audit.circleCount).toBeGreaterThanOrEqual(3);

    for (const curve of merged) {
      if (curve.kind !== "line" || !bossTopCircle) continue;
      expect(isDiameterOrChordOfCircle(curve, bossTopCircle)).toBe(false);
    }
  });
});
