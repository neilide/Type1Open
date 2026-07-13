import * as THREE from "three";
import { PART_EDGE_THRESHOLD_DEG } from "./partEdgeConstants";

const EDGE_PICK_CACHE = new WeakMap<THREE.Mesh, THREE.LineSegments>();

export function getCachedEdgeLinesForMesh(mesh: THREE.Mesh): THREE.LineSegments {
  const cached = EDGE_PICK_CACHE.get(mesh);
  if (cached) {
    cached.matrix.copy(mesh.matrixWorld);
    cached.matrixAutoUpdate = false;
    return cached;
  }

  const edges = new THREE.EdgesGeometry(mesh.geometry, PART_EDGE_THRESHOLD_DEG);
  const lines = new THREE.LineSegments(
    edges,
    new THREE.LineBasicMaterial({ visible: false, depthTest: true })
  );
  lines.matrixAutoUpdate = false;
  lines.userData.sourceMeshUuid = mesh.uuid;
  EDGE_PICK_CACHE.set(mesh, lines);
  mesh.updateWorldMatrix(true, false);
  lines.matrix.copy(mesh.matrixWorld);
  return lines;
}

export function invalidatePartEdgePickCache(root: THREE.Object3D): void {
  root.traverse((child) => {
    if (child instanceof THREE.Mesh) EDGE_PICK_CACHE.delete(child);
  });
}
