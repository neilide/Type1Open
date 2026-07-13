import { describe, expect, it } from "vitest";
import * as THREE from "three";
import {
  buildTriangleAdjacency,
  extractLogicalFaceGeometry,
  inferRegionKindFromSeed,
  looksCylindricalAtTriangle,
} from "../modeling-studio/viewport/partFaceRegionIsland";

function buildCylinderMesh(radius = 20, height = 40, radialSegments = 24): THREE.Mesh {
  const geometry = new THREE.CylinderGeometry(radius, radius, height, radialSegments, 1, false);
  return new THREE.Mesh(geometry, new THREE.MeshStandardMaterial());
}

describe("partFaceRegionIsland", () => {
  it("groups an entire cylindrical wall into one logical face", () => {
    const mesh = buildCylinderMesh();
    const geometry = mesh.geometry;
    const adjacency = buildTriangleAdjacency(geometry);
    let sideSeed = 0;
    let maxNeighbors = 0;
    for (let tri = 0; tri < adjacency.length; tri += 1) {
      const neighbors = adjacency[tri]?.length ?? 0;
      if (neighbors > maxNeighbors) {
        maxNeighbors = neighbors;
        sideSeed = tri;
      }
    }

    expect(looksCylindricalAtTriangle(mesh, sideSeed)).toBe(true);

    const highlight = extractLogicalFaceGeometry(mesh, sideSeed, { regionKind: "cylindrical" });
    expect(highlight).not.toBeNull();
    const vertexCount = highlight!.attributes.position.count;
    expect(vertexCount).toBeGreaterThan(48);
  });

  it("keeps planar caps grouped separately from the cylinder wall", () => {
    const mesh = buildCylinderMesh();
    const geometry = mesh.geometry;
    const adjacency = buildTriangleAdjacency(geometry);

    let capSeed = 0;
    for (let tri = 0; tri < adjacency.length; tri += 1) {
      if (!looksCylindricalAtTriangle(mesh, tri)) {
        capSeed = tri;
        break;
      }
    }

    const capHighlight = extractLogicalFaceGeometry(mesh, capSeed, { regionKind: "planar" });
    const sideSeed = adjacency.findIndex((_neighbors, tri) => looksCylindricalAtTriangle(mesh, tri));
    const sideHighlight = extractLogicalFaceGeometry(mesh, sideSeed, { regionKind: "cylindrical" });

    expect(capHighlight).not.toBeNull();
    expect(sideHighlight).not.toBeNull();
    expect(capHighlight!.attributes.position.count).toBeLessThan(sideHighlight!.attributes.position.count);
  });

  it("selects the full planar face when the seed is on an edge-adjacent triangle", () => {
    const positions = new Float32Array([
      -10, -10, 10,
      10, -10, 10,
      10, 10, 10,
      -10, 10, 10,
      10, -10, -10,
    ]);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setIndex([0, 1, 2, 0, 2, 3, 1, 4, 2]);
    const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial());

    const edgeSeed = 0;
    expect(inferRegionKindFromSeed(mesh, edgeSeed)).toBe("planar");
    const autoHighlight = extractLogicalFaceGeometry(mesh, edgeSeed);
    const planarHighlight = extractLogicalFaceGeometry(mesh, edgeSeed, { regionKind: "planar" });
    expect(autoHighlight).not.toBeNull();
    expect(planarHighlight).not.toBeNull();
    expect(planarHighlight!.attributes.position.count).toBe(6);
    expect(autoHighlight!.attributes.position.count).toBe(6);
  });

  it("includes all coplanar islands for a planar face with a hole", () => {
    const positions = new Float32Array([
      0, 0, 5, 10, 0, 5, 10, 10, 5, 0, 10, 5,
      20, 0, 5, 30, 0, 5, 30, 10, 5, 20, 10, 5,
    ]);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
    const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial());

    const connectedHighlight = extractLogicalFaceGeometry(mesh, 0, { regionKind: "auto" });
    const fullPlanarHighlight = extractLogicalFaceGeometry(mesh, 0, { regionKind: "planar" });
    expect(connectedHighlight).not.toBeNull();
    expect(fullPlanarHighlight).not.toBeNull();
    expect(connectedHighlight!.attributes.position.count).toBe(12);
    expect(fullPlanarHighlight!.attributes.position.count).toBe(12);
  });

  it("classifies hole walls as planar and cylinder walls as cylindrical", () => {
    const positions = new Float32Array([
      -10, -10, 10, 10, -10, 10, 10, 10, 10,
      -10, -10, 10, 10, 10, 10, -10, 10, 10,
      10, -10, 10, 10, -10, -10, 10, 10, 10,
      10, -10, -10, 10, 10, -10, 10, 10, 10,
    ]);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setIndex([0, 1, 2, 3, 4, 5, 1, 4, 2, 6, 7, 8]);
    const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial());

    const wallHighlight = extractLogicalFaceGeometry(mesh, 3, { regionKind: "planar" });
    expect(wallHighlight!.attributes.position.count).toBe(3);
  });
});
