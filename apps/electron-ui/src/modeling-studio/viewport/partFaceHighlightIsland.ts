import * as THREE from "three";
import type { TopologyPick } from "../controllers/topologyPickController";
import { SELECTED_SKETCH_COLOR } from "./sketchGeometryIsland";
import {
  buildHighlightGeometryFromTriangles,
  extractLogicalFaceGeometry,
  inferRegionKindFromSeed,
  isCylindricalTopologyFace,
  triangleCentroid,
  triangleCount,
  triangleNormal,
} from "./partFaceRegionIsland";
import {
  faceRecordFromMap,
  isStrictFaceMap,
  triangleIndicesForPickId,
  type FaceTriangleMap,
} from "./partFaceStrictMap";

export interface PartFaceHighlightLayer {
  root: THREE.Group;
}

export interface PartFacePickHint {
  meshUuid: string;
  faceIndex: number;
}

export type PartFaceHighlightMode = "strict" | "heuristic" | "none";

export interface PartFaceHighlightUpdateResult {
  triangleCount: number;
  mode: PartFaceHighlightMode;
}

export function createPartFaceHighlightLayer(): PartFaceHighlightLayer {
  const root = new THREE.Group();
  root.name = "part_face_highlight";
  return { root };
}

function findMeshByUuid(root: THREE.Object3D, uuid: string): THREE.Mesh | null {
  let found: THREE.Mesh | null = null;
  root.traverse((child) => {
    if (found) return;
    if (child instanceof THREE.Mesh && child.uuid === uuid) found = child;
  });
  return found;
}

function findFaceSeedTriangle(
  partMeshRoot: THREE.Object3D,
  faceRecord: Record<string, unknown> | null,
  targetNormal: THREE.Vector3,
  targetCentroid?: THREE.Vector3 | null
): { mesh: THREE.Mesh; faceIndex: number } | null {
  const cylindrical = isCylindricalTopologyFace(faceRecord);
  const normalized = targetNormal.clone().normalize();
  let result: { mesh: THREE.Mesh; faceIndex: number } | null = null;
  let bestScore = Number.NEGATIVE_INFINITY;

  partMeshRoot.traverse((child) => {
    if (!(child instanceof THREE.Mesh) || !child.geometry) return;
    const geometry = child.geometry;
    child.updateWorldMatrix(true, false);
    const count = triangleCount(geometry);
    for (let tri = 0; tri < count; tri += 1) {
      const normal = triangleNormal(geometry, tri).transformDirection(child.matrixWorld).normalize();
      const centroid = triangleCentroid(geometry, tri).applyMatrix4(child.matrixWorld);
      let score = Number.NEGATIVE_INFINITY;

      if (cylindrical) {
        if (Math.abs(normal.dot(normalized)) < 0.35) continue;
        score = Math.abs(normal.dot(normalized));
      } else {
        score = normal.dot(normalized);
        if (targetCentroid) {
          const dist = centroid.distanceTo(targetCentroid);
          score -= dist * 0.001;
        }
      }

      if (score > bestScore) {
        bestScore = score;
        result = { mesh: child, faceIndex: tri };
      }
    }
  });

  return result;
}

function faceRecordFromIndex(
  topologyIndex: Record<string, unknown> | null,
  faceId: string
): Record<string, unknown> | null {
  const faces = (topologyIndex?.faces as Array<Record<string, unknown>>) ?? [];
  return faces.find((face) => face.id === faceId) ?? null;
}

function resolveHighlightRegionKind(
  mesh: THREE.Mesh,
  faceIndex: number,
  faceRecord: Record<string, unknown> | null
): "planar" | "cylindrical" | "auto" {
  if (isCylindricalTopologyFace(faceRecord)) return "cylindrical";
  return inferRegionKindFromSeed(mesh, faceIndex);
}

function disposeHighlight(group: THREE.Group): void {
  for (const child of [...group.children]) {
    if (child instanceof THREE.Mesh) {
      child.geometry.dispose();
      if (child.material instanceof THREE.Material) child.material.dispose();
    }
    group.remove(child);
  }
}

function countHighlightTriangles(geometry: THREE.BufferGeometry | null): number {
  if (!geometry) return 0;
  return geometry.attributes.position.count / 3;
}

export function updatePartFaceHighlightLayer(
  layer: PartFaceHighlightLayer,
  options: {
    visible: boolean;
    partMeshRoot: THREE.Object3D | null;
    facePick: TopologyPick | null;
    topologyIndex: Record<string, unknown> | null;
    faceTriangleMap?: FaceTriangleMap | null;
    pickHint?: PartFacePickHint | null;
  }
): PartFaceHighlightUpdateResult {
  disposeHighlight(layer.root);
  if (!options.visible || !options.partMeshRoot || !options.facePick || options.facePick.kind !== "face") {
    layer.root.visible = false;
    return { triangleCount: 0, mode: "none" };
  }

  const strictMap = isStrictFaceMap(options.faceTriangleMap) ? options.faceTriangleMap! : null;
  let highlightGeometry: THREE.BufferGeometry | null = null;
  let mode: PartFaceHighlightMode = "heuristic";

  if (strictMap) {
    const mesh =
      (options.pickHint ? findMeshByUuid(options.partMeshRoot, options.pickHint.meshUuid) : null) ??
      (() => {
        let first: THREE.Mesh | null = null;
        options.partMeshRoot?.traverse((child) => {
          if (!first && child instanceof THREE.Mesh && child.geometry) first = child;
        });
        return first;
      })();
    if (mesh) {
      const triangleIndices = triangleIndicesForPickId(strictMap, options.facePick.id);
      highlightGeometry = buildHighlightGeometryFromTriangles(mesh, triangleIndices);
      if (highlightGeometry) mode = "strict";
    }
  }

  const faceRecord = faceRecordFromIndex(options.topologyIndex, options.facePick.id);
  const isSyntheticPick = options.facePick.id.startsWith("face_picked_");

  if (!highlightGeometry && options.pickHint) {
    const mesh = findMeshByUuid(options.partMeshRoot, options.pickHint.meshUuid);
    if (mesh) {
      const regionKind = isSyntheticPick
        ? inferRegionKindFromSeed(mesh, options.pickHint.faceIndex)
        : resolveHighlightRegionKind(mesh, options.pickHint.faceIndex, faceRecord);
      highlightGeometry = extractLogicalFaceGeometry(mesh, options.pickHint.faceIndex, { regionKind });
    }
  }

  if (!highlightGeometry) {
    const mapFace = strictMap ? faceRecordFromMap(strictMap, options.facePick.id) : null;
    const normalComponents = (mapFace?.normal ?? faceRecord?.normal) as number[] | undefined;
    const centroidComponents = (mapFace?.centroid ?? faceRecord?.centroid) as number[] | undefined;
    if (normalComponents?.length === 3) {
      const targetNormal = new THREE.Vector3(normalComponents[0], normalComponents[1], normalComponents[2]);
      const targetCentroid =
        centroidComponents?.length === 3
          ? new THREE.Vector3(centroidComponents[0], centroidComponents[1], centroidComponents[2])
          : null;
      const match = findFaceSeedTriangle(options.partMeshRoot, faceRecord, targetNormal, targetCentroid);
      if (match) {
        const regionKind = resolveHighlightRegionKind(match.mesh, match.faceIndex, faceRecord);
        highlightGeometry = extractLogicalFaceGeometry(match.mesh, match.faceIndex, { regionKind });
      }
    }
  }

  if (!highlightGeometry && options.pickHint) {
    const mesh = findMeshByUuid(options.partMeshRoot, options.pickHint.meshUuid);
    if (mesh) {
      highlightGeometry = extractLogicalFaceGeometry(mesh, options.pickHint.faceIndex, {
        regionKind: inferRegionKindFromSeed(mesh, options.pickHint.faceIndex),
      });
    }
  }

  if (!highlightGeometry) {
    layer.root.visible = false;
    return { triangleCount: 0, mode: "none" };
  }

  const material = new THREE.MeshBasicMaterial({
    color: SELECTED_SKETCH_COLOR,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    depthTest: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const mesh = new THREE.Mesh(highlightGeometry, material);
  mesh.name = "part_face_highlight_mesh";
  mesh.renderOrder = 20;
  mesh.userData.testId = "part-face-highlight";
  layer.root.add(mesh);
  layer.root.visible = true;
  return {
    triangleCount: countHighlightTriangles(highlightGeometry),
    mode,
  };
}
