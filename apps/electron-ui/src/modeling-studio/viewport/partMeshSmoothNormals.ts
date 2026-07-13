import * as THREE from "three";
import type { FaceTriangleMap, FaceTriangleMapFace, FaceTriangleMapLogicalGroup } from "./partFaceStrictMap";

const _v0 = new THREE.Vector3();
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _axisDir = new THREE.Vector3();
const _axisAnchor = new THREE.Vector3();
const _radial = new THREE.Vector3();
const _along = new THREE.Vector3();

function vec3(values: number[] | undefined, target = new THREE.Vector3()): THREE.Vector3 {
  if (!values || values.length < 3) return target.set(0, 0, 1);
  return target.set(values[0], values[1], values[2]);
}

function axisDirFromFaceNormal(normal: THREE.Vector3): THREE.Vector3 {
  const ax = Math.abs(normal.x);
  const ay = Math.abs(normal.y);
  const az = Math.abs(normal.z);
  if (ax <= ay && ax <= az) return _axisDir.set(1, 0, 0);
  if (ay <= az) return _axisDir.set(0, 1, 0);
  return _axisDir.set(0, 0, 1);
}

function fitCylindricalAxis(faces: FaceTriangleMapFace[]): { axisDir: THREE.Vector3; axisAnchor: THREE.Vector3 } {
  const firstNormal = vec3(faces[0]?.normal).normalize();
  let axisDir = new THREE.Vector3();

  for (let index = 1; index < faces.length; index += 1) {
    const otherNormal = vec3(faces[index]?.normal).normalize();
    axisDir.crossVectors(firstNormal, otherNormal);
    if (axisDir.lengthSq() > 1e-8) {
      axisDir.normalize();
      break;
    }
  }
  if (axisDir.lengthSq() <= 1e-8) {
    axisDir.copy(axisDirFromFaceNormal(firstNormal));
  }

  const axisAnchor = new THREE.Vector3();
  let count = 0;
  for (const face of faces) {
    const centroid = vec3(face.centroid, _v0);
    const normal = vec3(face.normal, _v1).normalize();
    _along.copy(axisDir).multiplyScalar(centroid.dot(axisDir));
    _radial.copy(centroid).sub(_along);
    const radius = _radial.length();
    if (radius < 1e-6) continue;
    axisAnchor.add(_v2.copy(centroid).sub(normal.multiplyScalar(radius)));
    count += 1;
  }
  if (count > 0) {
    axisAnchor.multiplyScalar(1 / count);
  }

  return { axisDir, axisAnchor };
}

function cylindricalNormalAt(
  position: THREE.Vector3,
  axisDir: THREE.Vector3,
  axisAnchor: THREE.Vector3,
  target = new THREE.Vector3()
): THREE.Vector3 {
  _radial.copy(position).sub(axisAnchor);
  _along.copy(axisDir).multiplyScalar(_radial.dot(axisDir));
  _radial.sub(_along);
  if (_radial.lengthSq() < 1e-12) {
    return target.copy(axisDir);
  }
  return target.copy(_radial).normalize();
}

interface CylindricalFrame {
  axisDir: THREE.Vector3;
  axisAnchor: THREE.Vector3;
}

function cylindricalFrameFromFace(face: FaceTriangleMapFace): CylindricalFrame | null {
  if (face.axisOrigin && face.axisDir && face.axisOrigin.length === 3 && face.axisDir.length === 3) {
    return {
      axisAnchor: vec3(face.axisOrigin),
      axisDir: vec3(face.axisDir).normalize(),
    };
  }
  if (face.centroid && face.normal) {
    return fitCylindricalAxis([face]);
  }
  return null;
}

function buildCylindricalFrames(map: FaceTriangleMap): Map<number, CylindricalFrame> {
  const frames = new Map<number, CylindricalFrame>();

  for (const group of map.logicalGroups ?? []) {
    if (group.kind !== "cylindrical") continue;
    const faces = group.faceIndices
      .map((faceIndex) => map.faces[faceIndex])
      .filter((face): face is FaceTriangleMapFace => Boolean(face?.centroid && face.normal));
    if (faces.length === 0) continue;

    const analytic = faces.find((face) => face.axisOrigin && face.axisDir);
    const frame =
      analytic != null
        ? cylindricalFrameFromFace(analytic)
        : fitCylindricalAxis(faces);
    if (!frame) continue;
    for (const faceIndex of group.faceIndices) {
      frames.set(faceIndex, frame);
    }
  }

  for (let faceIndex = 0; faceIndex < map.faces.length; faceIndex += 1) {
    if (frames.has(faceIndex)) continue;
    const face = map.faces[faceIndex];
    if (face?.kind !== "cylindrical") continue;
    const frame = cylindricalFrameFromFace(face);
    if (frame) frames.set(faceIndex, frame);
  }

  return frames;
}

function normalForFaceVertex(
  position: THREE.Vector3,
  faceIndex: number,
  map: FaceTriangleMap,
  cylindricalFrames: Map<number, CylindricalFrame>,
  target = new THREE.Vector3()
): THREE.Vector3 {
  const face = map.faces[faceIndex];
  if (!face) return target.set(0, 0, 1);

  const cylindrical = cylindricalFrames.get(faceIndex);
  if (cylindrical) {
    return cylindricalNormalAt(position, cylindrical.axisDir, cylindrical.axisAnchor, target);
  }

  if (face.kind === "planar" && face.normal) {
    return vec3(face.normal, target).normalize();
  }

  return target.set(0, 0, 0);
}

export function applyFaceAwareSmoothNormals(
  geometry: THREE.BufferGeometry,
  map: FaceTriangleMap
): boolean {
  const positions = geometry.getAttribute("position") as THREE.BufferAttribute | undefined;
  const index = geometry.index;
  if (!positions || !index || map.triangleFaceIds.length === 0) {
    return false;
  }

  const cylindricalFrames = buildCylindricalFrames(map);
  const triCount = Math.min(index.count / 3, map.triangleFaceIds.length);
  const vertexNormals = new Float32Array(positions.count * 3);
  const vertexWeights = new Float32Array(positions.count);

  for (let tri = 0; tri < triCount; tri += 1) {
    const faceIndex = map.triangleFaceIds[tri];
    if (faceIndex == null || faceIndex < 0) continue;

    const ia = index.getX(tri * 3);
    const ib = index.getX(tri * 3 + 1);
    const ic = index.getX(tri * 3 + 2);

    for (const vertexIndex of [ia, ib, ic]) {
      _v0.fromBufferAttribute(positions, vertexIndex);
      normalForFaceVertex(_v0, faceIndex, map, cylindricalFrames, _v1);
      if (_v1.lengthSq() < 1e-12) continue;

      const base = vertexIndex * 3;
      vertexNormals[base] += _v1.x;
      vertexNormals[base + 1] += _v1.y;
      vertexNormals[base + 2] += _v1.z;
      vertexWeights[vertexIndex] += 1;
    }
  }

  for (let vertexIndex = 0; vertexIndex < positions.count; vertexIndex += 1) {
    const base = vertexIndex * 3;
    if (vertexWeights[vertexIndex] <= 0) continue;
    _v1.set(vertexNormals[base], vertexNormals[base + 1], vertexNormals[base + 2]).normalize();
    vertexNormals[base] = _v1.x;
    vertexNormals[base + 1] = _v1.y;
    vertexNormals[base + 2] = _v1.z;
  }

  geometry.setAttribute("normal", new THREE.BufferAttribute(vertexNormals, 3));
  geometry.getAttribute("normal").needsUpdate = true;
  return true;
}

export function applyPartMeshSmoothNormals(root: THREE.Object3D, map: FaceTriangleMap | null | undefined): boolean {
  if (!map || map.triangleFaceIds.length === 0) return false;

  let updated = false;
  root.traverse((child) => {
    if (!(child instanceof THREE.Mesh) || !child.geometry) return;
    if (applyFaceAwareSmoothNormals(child.geometry, map)) {
      updated = true;
    }
  });
  return updated;
}

export function ensureSmoothPartMaterials(root: THREE.Object3D): void {
  root.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    for (const material of materials) {
      if (material instanceof THREE.MeshStandardMaterial || material instanceof THREE.MeshPhysicalMaterial) {
        material.flatShading = false;
        material.roughness = Math.max(material.roughness, 0.68);
        material.metalness = Math.min(material.metalness, 0.08);
        material.needsUpdate = true;
      }
    }
  });
}
