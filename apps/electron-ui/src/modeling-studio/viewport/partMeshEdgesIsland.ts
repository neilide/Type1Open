import * as THREE from "three";
import type { ViewportShadingMode } from "../controllers/viewportController";
import { PART_EDGE_THRESHOLD_DEG } from "./partEdgeConstants";
import type { FaceTriangleMap } from "./partFaceStrictMap";
import { getSmoothEdgeCurvesForMesh, invalidateSmoothEdgeCurveCache, attachSmoothEdgesToMesh } from "./partSmoothEdgesIsland";

const EDGE_COLOR = 0x111111;

export interface PartMeshEdgesLayer {
  root: THREE.Group;
}

const SILHOUETTE_MATERIAL = new THREE.LineBasicMaterial({
  color: EDGE_COLOR,
  transparent: true,
  opacity: 0.95,
  depthTest: true,
});

const SOFT_EDGE_MATERIAL = new THREE.LineBasicMaterial({
  color: EDGE_COLOR,
  transparent: true,
  opacity: 0.28,
  depthTest: true,
});

function disposeDisplayObjects(group: THREE.Group): void {
  for (const child of [...group.children]) {
    child.traverse((node) => {
      if (node instanceof THREE.Line || node instanceof THREE.LineLoop || node instanceof THREE.LineSegments) {
        node.geometry.dispose();
      }
    });
    group.remove(child);
  }
}

export function createPartMeshEdgesLayer(): PartMeshEdgesLayer {
  const root = new THREE.Group();
  root.name = "part_mesh_edges";
  root.renderOrder = 6;
  return { root };
}

export function invalidatePartMeshEdgeCache(root: THREE.Object3D): void {
  invalidateSmoothEdgeCurveCache(root);
}

export function updatePartMeshEdgesLayer(
  layer: PartMeshEdgesLayer,
  options: {
    visible: boolean;
    partMeshRoot: THREE.Object3D | null;
    shadingMode: ViewportShadingMode;
    faceTriangleMap?: FaceTriangleMap | null;
  }
): void {
  disposeDisplayObjects(layer.root);

  const showEdges =
    options.visible &&
    options.partMeshRoot &&
    (options.shadingMode === "shaded_with_edges" ||
      options.shadingMode === "wireframe" ||
      options.shadingMode === "hidden_lines_visible" ||
      options.shadingMode === "wireframe_only");

  if (!showEdges || !options.partMeshRoot) {
    layer.root.visible = false;
    return;
  }

  const includeSoftEdges = options.shadingMode === "hidden_lines_visible";
  options.partMeshRoot.traverse((child) => {
    if (!(child instanceof THREE.Mesh) || !child.geometry || !child.visible) return;

    if (includeSoftEdges) {
      const edges = new THREE.EdgesGeometry(child.geometry, 1);
      const lines = new THREE.LineSegments(edges, SOFT_EDGE_MATERIAL);
      lines.renderOrder = 6;
      const wrapper = new THREE.Group();
      wrapper.matrixAutoUpdate = false;
      child.updateWorldMatrix(true, false);
      wrapper.matrix.copy(child.matrixWorld);
      wrapper.add(lines);
      layer.root.add(wrapper);
      return;
    }

    const overlay = attachSmoothEdgesToMesh(child, SILHOUETTE_MATERIAL, 8, options.faceTriangleMap);
    layer.root.add(overlay);
  });

  layer.root.visible = layer.root.children.length > 0;
}

export function applyViewportShadingMode(partMeshRoot: THREE.Object3D, mode: ViewportShadingMode): void {
  partMeshRoot.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    for (const material of materials) {
      if (!(material instanceof THREE.MeshStandardMaterial || material instanceof THREE.MeshPhysicalMaterial)) {
        if (material instanceof THREE.MeshBasicMaterial) {
          material.transparent = mode === "hidden_lines_visible";
          material.opacity = mode === "hidden_lines_visible" ? 0.72 : 1;
          material.wireframe = mode === "wireframe_only";
          material.visible = mode !== "wireframe_only";
        }
        continue;
      }
      material.wireframe = mode === "wireframe_only";
      material.transparent = mode === "hidden_lines_visible";
      material.opacity = mode === "hidden_lines_visible" ? 0.72 : 1;
      material.visible = mode !== "wireframe_only";
    }
  });
}

export { PART_EDGE_THRESHOLD_DEG };
