import * as THREE from "three";
import { REFERENCE_PLANE_HALF_SIZE } from "./referenceGeometryIsland";
import type { SketchPlaneFrame } from "./sketchPlaneFrame";

function triangleVertexIndices(geometry: THREE.BufferGeometry, triangleIndex: number): [number, number, number] {
  const index = geometry.index;
  if (index) {
    const base = triangleIndex * 3;
    return [index.getX(base), index.getX(base + 1), index.getX(base + 2)];
  }
  const base = triangleIndex * 3;
  return [base, base + 1, base + 2];
}

function readVertex(geometry: THREE.BufferGeometry, vertexIndex: number, target: THREE.Vector3): THREE.Vector3 {
  const position = geometry.attributes.position as THREE.BufferAttribute;
  return target.set(position.getX(vertexIndex), position.getY(vertexIndex), position.getZ(vertexIndex));
}

function triangleNormal(geometry: THREE.BufferGeometry, triangleIndex: number): THREE.Vector3 {
  const [i0, i1, i2] = triangleVertexIndices(geometry, triangleIndex);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  readVertex(geometry, i0, a);
  readVertex(geometry, i1, b);
  readVertex(geometry, i2, c);
  return new THREE.Vector3().crossVectors(b.sub(a), c.sub(a)).normalize();
}

function triangleCentroid(geometry: THREE.BufferGeometry, triangleIndex: number): THREE.Vector3 {
  const [i0, i1, i2] = triangleVertexIndices(geometry, triangleIndex);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  readVertex(geometry, i0, a);
  readVertex(geometry, i1, b);
  readVertex(geometry, i2, c);
  return a.add(b).add(c).multiplyScalar(1 / 3);
}

export function findMeshByUuid(root: THREE.Object3D, uuid: string): THREE.Mesh | null {
  let found: THREE.Mesh | null = null;
  root.traverse((child) => {
    if (found) return;
    if (child instanceof THREE.Mesh && child.uuid === uuid) found = child;
  });
  return found;
}

export function frameFromNormalAndOrigin(
  planeId: string,
  normal: THREE.Vector3,
  origin: THREE.Vector3,
  halfSize = REFERENCE_PLANE_HALF_SIZE
): SketchPlaneFrame {
  const n = normal.clone().normalize();
  const up = Math.abs(n.z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0);
  const tangentU = new THREE.Vector3().crossVectors(up, n).normalize();
  const tangentV = new THREE.Vector3().crossVectors(n, tangentU).normalize();
  return {
    planeId,
    origin: origin.clone(),
    tangentU,
    tangentV,
    normal: n,
    halfSize,
  };
}

export function frameFromMeshTriangle(
  mesh: THREE.Mesh,
  triangleIndex: number,
  planeId: string
): SketchPlaneFrame | null {
  const geometry = mesh.geometry;
  if (!geometry?.attributes?.position) return null;
  mesh.updateWorldMatrix(true, false);
  const localNormal = triangleNormal(geometry, triangleIndex);
  const localCentroid = triangleCentroid(geometry, triangleIndex);
  const worldNormal = localNormal.transformDirection(mesh.matrixWorld).normalize();
  const worldOrigin = localCentroid.applyMatrix4(mesh.matrixWorld);
  return frameFromNormalAndOrigin(planeId, worldNormal, worldOrigin);
}

export function frameFromMeshPickHint(
  partMeshRoot: THREE.Object3D,
  planeId: string,
  hint: { meshUuid: string; faceIndex: number }
): SketchPlaneFrame | null {
  const mesh = findMeshByUuid(partMeshRoot, hint.meshUuid);
  if (!mesh) return null;
  return frameFromMeshTriangle(mesh, hint.faceIndex, planeId);
}

function triangleCount(geometry: THREE.BufferGeometry): number {
  if (geometry.index) return geometry.index.count / 3;
  return geometry.attributes.position.count / 3;
}

const NORMAL_DOT_EPS = 0.02;

export function findMeshFaceByNormal(
  partMeshRoot: THREE.Object3D,
  targetNormal: THREE.Vector3,
  targetCentroid?: THREE.Vector3 | null
): { mesh: THREE.Mesh; faceIndex: number } | null {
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
      const dot = normal.dot(normalized);
      if (dot < 1 - NORMAL_DOT_EPS) continue;
      let score = dot;
      if (targetCentroid) {
        const centroid = triangleCentroid(geometry, tri).applyMatrix4(child.matrixWorld);
        score -= centroid.distanceTo(targetCentroid) * 0.001;
      }
      if (score > bestScore) {
        bestScore = score;
        result = { mesh: child, faceIndex: tri };
      }
    }
  });

  return result;
}

export function frameFromPartMeshFace(
  partMeshRoot: THREE.Object3D,
  planeId: string,
  targetNormal: THREE.Vector3,
  targetCentroid?: THREE.Vector3 | null
): SketchPlaneFrame | null {
  const match = findMeshFaceByNormal(partMeshRoot, targetNormal, targetCentroid);
  if (!match) return null;
  return frameFromMeshTriangle(match.mesh, match.faceIndex, planeId);
}
