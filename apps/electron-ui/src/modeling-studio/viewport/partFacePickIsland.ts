import * as THREE from "three";
import type { TopologyPick } from "../controllers/topologyPickController";
import { faceFromIndex } from "../controllers/topologyPickController";
import { looksCylindricalAtTriangle, triangleNormal } from "./partFaceRegionIsland";
import { isStrictFaceMap, pickFromStrictMap, type FaceTriangleMap } from "./partFaceStrictMap";
import { measureFacePick } from "./topologySelectionMeasure";

export interface PartFaceRaycastHit {
  pick: TopologyPick;
  meshUuid: string;
  faceIndex: number;
  distance: number;
  point: THREE.Vector3;
  faceNormal: THREE.Vector3;
}

function triangleNormalFromGeometry(geometry: THREE.BufferGeometry, triangleIndex: number): THREE.Vector3 {
  return triangleNormal(geometry, triangleIndex);
}

function matchTopologyFaceId(
  topologyIndex: Record<string, unknown> | null,
  worldNormal: THREE.Vector3,
  mesh: THREE.Mesh,
  faceIndex: number
): TopologyPick | null {
  const faces = (topologyIndex?.faces as Array<Record<string, unknown>>) ?? [];
  if (!faces.length) return null;

  const planarFaces = faces.filter((face) => face.kind !== "cylindrical");
  const cylindricalFaces = faces.filter((face) => face.kind === "cylindrical");

  let bestPlanar: { face: Record<string, unknown>; score: number } | null = null;
  for (const face of planarFaces) {
    const normal = face.normal as number[] | undefined;
    if (!normal || normal.length !== 3) continue;
    const faceNormal = new THREE.Vector3(normal[0], normal[1], normal[2]).normalize();
    const score = worldNormal.dot(faceNormal);
    if (!bestPlanar || score > bestPlanar.score) bestPlanar = { face, score };
  }
  if (bestPlanar && bestPlanar.score > 0.85) {
    return faceFromIndex(topologyIndex!, String(bestPlanar.face.id));
  }

  if (bestPlanar && Math.abs(worldNormal.z) > 0.45 && bestPlanar.score > 0.65) {
    return faceFromIndex(topologyIndex!, String(bestPlanar.face.id));
  }

  const curvedHit = looksCylindricalAtTriangle(mesh, faceIndex);
  if (curvedHit && cylindricalFaces.length && Math.abs(worldNormal.z) < 0.45) {
    let bestCyl: { face: Record<string, unknown>; score: number } | null = null;
    for (const face of cylindricalFaces) {
      const normal = face.normal as number[] | undefined;
      if (!normal || normal.length !== 3) continue;
      const faceNormal = new THREE.Vector3(normal[0], normal[1], normal[2]).normalize();
      const score = Math.abs(worldNormal.dot(faceNormal));
      if (!bestCyl || score > bestCyl.score) bestCyl = { face, score };
    }
    if (bestCyl && bestCyl.score > 0.2) {
      return faceFromIndex(topologyIndex!, String(bestCyl.face.id));
    }
  }

  if (bestPlanar && bestPlanar.score > 0.75) {
    return faceFromIndex(topologyIndex!, String(bestPlanar.face.id));
  }

  return null;
}

export interface PartMeshRaycastHit {
  distance: number;
  point: THREE.Vector3;
  faceNormal: THREE.Vector3;
}

export function raycastPartMesh(
  partMeshRoot: THREE.Object3D,
  camera: THREE.Camera,
  clientX: number,
  clientY: number,
  canvas: HTMLElement
): PartMeshRaycastHit | null {
  const meshes: THREE.Mesh[] = [];
  partMeshRoot.traverse((child) => {
    if (child instanceof THREE.Mesh && child.geometry && child.visible) meshes.push(child);
  });
  if (!meshes.length) return null;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  const hits = raycaster.intersectObjects(meshes, false);
  if (!hits.length || hits[0].faceIndex == null || !(hits[0].object instanceof THREE.Mesh)) return null;

  const mesh = hits[0].object;
  const faceIndex = hits[0].faceIndex;
  mesh.updateWorldMatrix(true, false);
  const localNormal = triangleNormalFromGeometry(mesh.geometry, faceIndex);
  const faceNormal = localNormal.transformDirection(mesh.matrixWorld).normalize();

  return {
    distance: hits[0].distance,
    point: hits[0].point.clone(),
    faceNormal,
  };
}

export function raycastPartFace(
  partMeshRoot: THREE.Object3D,
  camera: THREE.Camera,
  clientX: number,
  clientY: number,
  canvas: HTMLElement,
  topologyIndex: Record<string, unknown> | null,
  faceTriangleMap: FaceTriangleMap | null = null
): PartFaceRaycastHit | null {
  const meshes: THREE.Mesh[] = [];
  partMeshRoot.traverse((child) => {
    if (child instanceof THREE.Mesh && child.geometry && child.visible) meshes.push(child);
  });
  if (!meshes.length) return null;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  const hits = raycaster.intersectObjects(meshes, false);
  if (!hits.length || hits[0].faceIndex == null || !(hits[0].object instanceof THREE.Mesh)) return null;

  const mesh = hits[0].object;
  const faceIndex = hits[0].faceIndex;
  mesh.updateWorldMatrix(true, false);
  const localNormal = triangleNormalFromGeometry(mesh.geometry, faceIndex);
  const worldNormal = localNormal.transformDirection(mesh.matrixWorld).normalize();

  const strictPick = isStrictFaceMap(faceTriangleMap)
    ? pickFromStrictMap(faceTriangleMap!, faceIndex, mesh.uuid)
    : null;

  const pick =
    strictPick ??
    matchTopologyFaceId(topologyIndex, worldNormal, mesh, faceIndex) ??
    ({
      id: `face_picked_${faceIndex}`,
      kind: "face",
      label: `Face ${faceIndex}`,
    } satisfies TopologyPick);

  const selectionMeasure = measureFacePick(mesh, pick, faceTriangleMap) ?? undefined;

  return {
    pick: { ...pick, selectionMeasure },
    meshUuid: mesh.uuid,
    faceIndex,
    distance: hits[0].distance,
    point: hits[0].point.clone(),
    faceNormal: worldNormal,
  };
}
