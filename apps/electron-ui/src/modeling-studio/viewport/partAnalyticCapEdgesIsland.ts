import * as THREE from "three";
import type { FaceTriangleMap } from "./partFaceStrictMap";
import type { LogicalEdgeCurve } from "./partEdgeRegionIsland";

const CIRCLE_CENTER_EPS = 0.2;
const CIRCLE_RADIUS_EPS = 0.2;

function sampleCirclePoints(
  center: THREE.Vector3,
  normal: THREE.Vector3,
  radius: number,
  divisions = 64
): THREE.Vector3[] {
  const samples: THREE.Vector3[] = [];
  const tangent = Math.abs(normal.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const axisU = new THREE.Vector3().crossVectors(tangent, normal).normalize();
  const axisV = new THREE.Vector3().crossVectors(normal, axisU).normalize();
  for (let i = 0; i <= divisions; i += 1) {
    const angle = (i / divisions) * Math.PI * 2;
    samples.push(
      center
        .clone()
        .add(axisU.clone().multiplyScalar(Math.cos(angle) * radius))
        .add(axisV.clone().multiplyScalar(Math.sin(angle) * radius))
    );
  }
  return samples;
}

function collectTriangleIndicesForFaces(map: FaceTriangleMap, faceIndices: number[]): number[] {
  const faceSet = new Set(faceIndices);
  const triangles: number[] = [];
  for (let tri = 0; tri < map.triangleFaceIds.length; tri += 1) {
    if (faceSet.has(map.triangleFaceIds[tri])) triangles.push(tri);
  }
  return triangles;
}

function triangleVertexPositions(mesh: THREE.Mesh, triangleIndex: number): THREE.Vector3[] {
  const geometry = mesh.geometry;
  const positions = geometry.getAttribute("position") as THREE.BufferAttribute | undefined;
  const index = geometry.getIndex();
  if (!positions || !index) return [];

  const corners: THREE.Vector3[] = [];
  for (let corner = 0; corner < 3; corner += 1) {
    const vertexIndex = index.getX(triangleIndex * 3 + corner);
    corners.push(new THREE.Vector3(positions.getX(vertexIndex), positions.getY(vertexIndex), positions.getZ(vertexIndex)));
  }
  return corners;
}

function extentAlongAxis(
  mesh: THREE.Mesh,
  triangleIndices: number[],
  origin: THREE.Vector3,
  axisDir: THREE.Vector3
): { tMin: number; tMax: number } | null {
  let tMin = Number.POSITIVE_INFINITY;
  let tMax = Number.NEGATIVE_INFINITY;
  for (const triangleIndex of triangleIndices) {
    for (const vertex of triangleVertexPositions(mesh, triangleIndex)) {
      const t = vertex.clone().sub(origin).dot(axisDir);
      tMin = Math.min(tMin, t);
      tMax = Math.max(tMax, t);
    }
  }
  if (!Number.isFinite(tMin) || !Number.isFinite(tMax) || Math.abs(tMax - tMin) < 1e-4) return null;
  return { tMin, tMax };
}

function circlesEquivalent(a: LogicalEdgeCurve, b: LogicalEdgeCurve): boolean {
  if (a.kind !== "circle" || b.kind !== "circle") return false;
  if (!a.center || !b.center || a.radius == null || b.radius == null) return false;
  return (
    a.center.distanceTo(b.center) <= CIRCLE_CENTER_EPS &&
    Math.abs(a.radius - b.radius) <= CIRCLE_RADIUS_EPS
  );
}

function buildCapCircle(
  origin: THREE.Vector3,
  axisDir: THREE.Vector3,
  radius: number,
  t: number,
  outwardSign: 1 | -1,
  capKey: string
): LogicalEdgeCurve {
  const center = origin.clone().add(axisDir.clone().multiplyScalar(t));
  const normal = axisDir.clone().multiplyScalar(outwardSign);
  return {
    kind: "circle",
    center,
    normal,
    radius,
    points: sampleCirclePoints(center, normal, radius),
    capKey,
  };
}

function capEdgesForCylindricalFace(
  mesh: THREE.Mesh,
  map: FaceTriangleMap,
  groupKey: string,
  faceIndices: number[],
  axisOrigin: number[],
  axisDir: number[],
  radius: number
): LogicalEdgeCurve[] {
  const origin = new THREE.Vector3(axisOrigin[0], axisOrigin[1], axisOrigin[2]);
  const dir = new THREE.Vector3(axisDir[0], axisDir[1], axisDir[2]).normalize();
  const triangles = collectTriangleIndicesForFaces(map, faceIndices);
  const extent = extentAlongAxis(mesh, triangles, origin, dir);
  if (!extent) return [];

  return [
    buildCapCircle(origin, dir, radius, extent.tMin, -1, `${groupKey}:min`),
    buildCapCircle(origin, dir, radius, extent.tMax, 1, `${groupKey}:max`),
  ];
}

export function extractAnalyticCylindricalCapEdges(
  mesh: THREE.Mesh,
  map: FaceTriangleMap | null | undefined
): LogicalEdgeCurve[] {
  if (!map) return [];

  const curves: LogicalEdgeCurve[] = [];
  const processed = new Set<string>();

  const addGroup = (key: string, faceIndices: number[], axisOrigin: number[], axisDir: number[], radius: number) => {
    if (processed.has(key)) return;
    processed.add(key);
    curves.push(...capEdgesForCylindricalFace(mesh, map, key, faceIndices, axisOrigin, axisDir, radius));
  };

  for (const group of map.logicalGroups ?? []) {
    if (group.kind !== "cylindrical") continue;
    const analyticFace = group.faceIndices
      .map((faceIndex) => map.faces[faceIndex])
      .find((face) => face?.axisOrigin && face.axisDir && face.radius != null);
    if (!analyticFace?.axisOrigin || !analyticFace.axisDir || analyticFace.radius == null) continue;
    addGroup(group.id, group.faceIndices, analyticFace.axisOrigin, analyticFace.axisDir, analyticFace.radius);
  }

  map.faces.forEach((face, faceIndex) => {
    if (face.kind !== "cylindrical") return;
    if (face.logicalGroupId && processed.has(face.logicalGroupId)) return;
    if (!face.axisOrigin || !face.axisDir || face.radius == null) return;
    addGroup(face.id, [faceIndex], face.axisOrigin, face.axisDir, face.radius);
  });

  return curves;
}

export function mergeEdgeCurvesWithAnalyticCaps(
  tessellationCurves: LogicalEdgeCurve[],
  analyticCapCurves: LogicalEdgeCurve[]
): LogicalEdgeCurve[] {
  const merged = [...tessellationCurves];
  for (const analytic of analyticCapCurves) {
    if (analytic.kind !== "circle") continue;
    const duplicate = merged.some((curve) => circlesEquivalent(curve, analytic));
    if (!duplicate) merged.push(analytic);
  }
  return merged;
}
