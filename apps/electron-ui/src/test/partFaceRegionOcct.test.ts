import { describe, expect, it } from "vitest";
import * as fs from "node:fs";
import * as path from "node:path";
import * as THREE from "three";
import {
  extractLogicalFaceGeometry,
  inferRegionKindFromSeed,
  triangleCount,
  triangleNormal,
} from "../modeling-studio/viewport/partFaceRegionIsland";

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

function triangleMaxZ(mesh: THREE.Mesh, tri: number): number {
  const geometry = mesh.geometry;
  const index = geometry.index!;
  const position = geometry.attributes.position as THREE.BufferAttribute;
  const base = tri * 3;
  let maxZ = Number.NEGATIVE_INFINITY;
  for (let k = 0; k < 3; k += 1) {
    const vi = index.getX(base + k);
    maxZ = Math.max(maxZ, position.getZ(vi));
  }
  return maxZ;
}

describe("OCCT part face grouping", () => {
  it("highlights the full top face from a rim triangle", () => {
    const mesh = loadNewPartMesh();
    const geometry = mesh.geometry;
    const count = triangleCount(geometry);

    let topSeed = -1;
    let topMaxZ = Number.NEGATIVE_INFINITY;
    for (let tri = 0; tri < count; tri += 1) {
      const maxZ = triangleMaxZ(mesh, tri);
      const normal = triangleNormal(geometry, tri);
      if (normal.z > 0.45 && maxZ > topMaxZ) {
        topMaxZ = maxZ;
        topSeed = tri;
      }
    }
    expect(topSeed).toBeGreaterThanOrEqual(0);

    expect(inferRegionKindFromSeed(mesh, topSeed)).toBe("planar");
    const highlight = extractLogicalFaceGeometry(mesh, topSeed, { regionKind: "auto" });
    expect(highlight).not.toBeNull();
    expect(highlight!.attributes.position.count).toBeGreaterThan(60);
  });

  it("highlights the full outer wall from a side triangle", () => {
    const mesh = loadNewPartMesh();
    const geometry = mesh.geometry;
    const count = triangleCount(geometry);

    let sideSeed = -1;
    for (let tri = 0; tri < count; tri += 1) {
      const normal = triangleNormal(geometry, tri);
      if (Math.abs(normal.z) < 0.2 && Math.hypot(normal.x, normal.y) > 0.9) {
        sideSeed = tri;
        break;
      }
    }
    expect(sideSeed).toBeGreaterThanOrEqual(0);

    expect(inferRegionKindFromSeed(mesh, sideSeed)).toBe("cylindrical");
    const highlight = extractLogicalFaceGeometry(mesh, sideSeed, { regionKind: "auto" });
    expect(highlight).not.toBeNull();
    expect(highlight!.attributes.position.count).toBeGreaterThan(60);
  });
});
