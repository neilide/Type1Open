import { describe, expect, it } from "vitest";
import * as fs from "node:fs";
import * as path from "node:path";
import * as THREE from "three";
import { nearestPartEdgeAtFacePoint } from "../modeling-studio/viewport/partEdgePickIsland";
import { triangleCentroid, triangleCount, triangleNormal } from "../modeling-studio/viewport/partFaceRegionIsland";
import { faceIdForTriangle, type FaceTriangleMap } from "../modeling-studio/viewport/partFaceStrictMap";
import { resolveFaceEdgeCompetition } from "../modeling-studio/viewport/topologyHighlightPolicy";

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

describe("face edge competition diagnostics", () => {
  it("top annulus center prefers face over nearby edges", () => {
    const map = loadNewPartFaceMap();
    const mesh = loadNewPartMesh();
    const root = new THREE.Group();
    root.add(mesh);

    const topFace = map.faces.find((face) => face.id === "face_4");
    expect(topFace).toBeTruthy();

    let seed = -1;
    for (let tri = 0; tri < map.triangleCount; tri += 1) {
      if (faceIdForTriangle(map, tri) === "face_4") {
        seed = tri;
        break;
      }
    }
    expect(seed).toBeGreaterThanOrEqual(0);

    const point = triangleCentroid(mesh.geometry, seed);
    const normal = triangleNormal(mesh.geometry, seed);
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 5000);
    camera.position.set(120, -120, 220);
    camera.lookAt(0, 0, 40);

    const edgeNear = nearestPartEdgeAtFacePoint(root, camera, point, normal);
    expect(edgeNear).toBeTruthy();
    const winner = resolveFaceEdgeCompetition({
      facePointProximity: edgeNear!.facePointProximity,
      edgePickThreshold: edgeNear!.pickThreshold,
      coplanarWithFace: edgeNear!.coplanarWithFace,
    });
    expect(winner).toBe("face");
  });
});
