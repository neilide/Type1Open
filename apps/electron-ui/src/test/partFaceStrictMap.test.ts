import { describe, expect, it } from "vitest";
import * as fs from "node:fs";
import * as path from "node:path";
import * as THREE from "three";
import { buildHighlightGeometryFromTriangles, triangleCount } from "../modeling-studio/viewport/partFaceRegionIsland";
import {
  faceIdForTriangle,
  isStrictFaceMap,
  loadFaceTriangleMap,
  strictPickIdForTriangle,
  triangleIndicesForPickId,
  type FaceTriangleMap,
} from "../modeling-studio/viewport/partFaceStrictMap";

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

describe("partFaceStrictMap", () => {
  it("loads strict map from new_part-output", () => {
    const map = loadNewPartFaceMap();
    expect(isStrictFaceMap(map)).toBe(true);
    expect(map.triangleFaceIds.length).toBe(map.triangleCount);
  });

  it("maps rim and center top-face seeds to the same face id and triangle count", () => {
    const map = loadNewPartFaceMap();
    const mesh = loadNewPartMesh();
    const geometry = mesh.geometry;
    const count = triangleCount(geometry);

    const topFace = [...map.faces]
      .filter((face) => face.normal?.[2] != null && face.normal[2] > 0.9)
      .sort((a, b) => {
        const aCount = (a.triangleRange?.[1] ?? 0) - (a.triangleRange?.[0] ?? 0);
        const bCount = (b.triangleRange?.[1] ?? 0) - (b.triangleRange?.[0] ?? 0);
        return bCount - aCount;
      })[0];
    expect(topFace?.id).toBeTruthy();

    let topSeed = -1;
    let rimSeed = -1;
    for (let tri = 0; tri < count; tri += 1) {
      if (faceIdForTriangle(map, tri) !== topFace!.id) continue;
      if (topSeed < 0) topSeed = tri;
      const index = geometry.index!;
      const position = geometry.attributes.position as THREE.BufferAttribute;
      const cx =
        (position.getX(index.getX(tri * 3)) +
          position.getX(index.getX(tri * 3 + 1)) +
          position.getX(index.getX(tri * 3 + 2))) /
        3;
      if (cx > 40) {
        rimSeed = tri;
        break;
      }
    }

    expect(topSeed).toBeGreaterThanOrEqual(0);
    expect(rimSeed).toBeGreaterThanOrEqual(0);

    const topFaceId = faceIdForTriangle(map, topSeed);
    const rimFaceId = faceIdForTriangle(map, rimSeed);
    expect(topFaceId).toBe(topFace!.id);
    expect(topFaceId).toBe(rimFaceId);

    const topHighlight = buildHighlightGeometryFromTriangles(mesh, triangleIndicesForPickId(map, topFaceId!));
    const rimHighlight = buildHighlightGeometryFromTriangles(mesh, triangleIndicesForPickId(map, rimFaceId!));
    expect(topHighlight?.attributes.position.count).toBe(rimHighlight?.attributes.position.count);
    expect((topHighlight?.attributes.position.count ?? 0) / 3).toBeGreaterThan(40);
  });

  it("groups outer wall faces into one logical pick id", () => {
    const map = loadNewPartFaceMap();
    const outerGroup = map.logicalGroups?.find((group) => group.id === "face_group_0");
    expect(outerGroup?.faceIndices.length ?? 0).toBeGreaterThanOrEqual(1);

    const mesh = loadNewPartMesh();
    const count = triangleCount(mesh.geometry);
    let wallSeed = -1;
    for (let tri = 0; tri < count; tri += 1) {
      const pickId = strictPickIdForTriangle(map, tri);
      if (pickId === "face_group_0") {
        wallSeed = tri;
        break;
      }
    }
    expect(wallSeed).toBeGreaterThanOrEqual(0);
    const wallTriangles = triangleIndicesForPickId(map, "face_group_0");
    expect(wallTriangles.length).toBeGreaterThanOrEqual(32);
  });
});
