import { describe, expect, it } from "vitest";
import * as fs from "node:fs";
import * as path from "node:path";
import * as THREE from "three";
import {
  EDGE_RAY_PICK_PIXELS,
  EDGE_SURFACE_PICK_PIXELS,
  edgeProximityAcceptsHit,
  raycastPartEdge,
  raycastPartEdgeSilhouette,
} from "../modeling-studio/viewport/partEdgePickIsland";

function makeCanvasRect(width = 800, height = 600): HTMLElement {
  return {
    getBoundingClientRect: () => ({
      left: 0,
      top: 0,
      width,
      height,
      right: width,
      bottom: height,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }),
  } as HTMLElement;
}

describe("partEdgePickIsland", () => {
  it("returns null when click is far from part edges", () => {
    const root = new THREE.Group();
    const geometry = new THREE.BufferGeometry();
    const radius = 50;
    const segments = 64;
    const positions: number[] = [];
    for (let i = 0; i <= segments; i += 1) {
      const theta = (i / segments) * Math.PI * 2;
      positions.push(Math.cos(theta) * radius, Math.sin(theta) * radius, 0);
      positions.push(Math.cos(theta) * radius, Math.sin(theta) * radius, 40);
    }
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    const lines = new THREE.LineSegments(geometry, new THREE.LineBasicMaterial());
    lines.name = "part_mesh_edges";
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, 40, 64),
      new THREE.MeshStandardMaterial()
    );
    root.add(mesh);
    root.add(lines);

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 5000);
    camera.position.set(0, -300, 120);
    camera.lookAt(0, 0, 20);

    const hit = raycastPartEdgeSilhouette(root, camera, 20, 20, makeCanvasRect());
    expect(hit).toBeNull();
  });

  it("uses a broader surface threshold than ray threshold", () => {
    expect(EDGE_SURFACE_PICK_PIXELS).toBeGreaterThan(EDGE_RAY_PICK_PIXELS);
  });

  it("rejects ray edge hits outside the silhouette ratio band", () => {
    expect(edgeProximityAcceptsHit(15, 14, 1)).toBe(false);
    expect(edgeProximityAcceptsHit(13, 14, 1)).toBe(true);
  });
});
