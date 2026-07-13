import * as THREE from "three";
import { getCachedEdgeLinesForMesh } from "./partEdgeLinesCache";
import type { FaceTriangleMap } from "./partFaceStrictMap";
import { extractAnalyticCylindricalCapEdges, mergeEdgeCurvesWithAnalyticCaps } from "./partAnalyticCapEdgesIsland";

const POSITION_EPS = 0.15;
const COLLINEAR_DOT_EPS = 0.996;
const CIRCLE_RADIUS_REL_EPS = 0.03;
const CIRCLE_RADIUS_ABS_EPS = 0.2;

export type LogicalEdgeKind = "line" | "circle";

export interface LogicalEdgeCurve {
  kind: LogicalEdgeKind;
  points: THREE.Vector3[];
  center?: THREE.Vector3;
  normal?: THREE.Vector3;
  radius?: number;
  /** Stable key for analytic cylindrical-cap circles that have no tessellation segment. */
  capKey?: string;
}

function positionKey(x: number, y: number, z: number): string {
  const scale = 1 / POSITION_EPS;
  return `${Math.round(x * scale)}_${Math.round(y * scale)}_${Math.round(z * scale)}`;
}

function buildEdgeSegmentAdjacency(positions: THREE.BufferAttribute, segmentCount: number): number[][] {
  const vertexToSegments = new Map<string, number[]>();
  const adjacency = Array.from({ length: segmentCount }, () => [] as number[]);

  for (let segment = 0; segment < segmentCount; segment += 1) {
    const base = segment * 2;
    for (const vertexIndex of [base, base + 1]) {
      const key = positionKey(
        positions.getX(vertexIndex),
        positions.getY(vertexIndex),
        positions.getZ(vertexIndex)
      );
      const bucket = vertexToSegments.get(key) ?? [];
      for (const other of bucket) {
        if (!adjacency[segment].includes(other)) adjacency[segment].push(other);
        if (!adjacency[other].includes(segment)) adjacency[other].push(segment);
      }
      bucket.push(segment);
      vertexToSegments.set(key, bucket);
    }
  }

  return adjacency;
}

function readSegmentEndpoints(
  positions: THREE.BufferAttribute,
  segmentIndex: number,
  matrix: THREE.Matrix4
): [THREE.Vector3, THREE.Vector3] {
  const base = segmentIndex * 2;
  const a = new THREE.Vector3(positions.getX(base), positions.getY(base), positions.getZ(base)).applyMatrix4(matrix);
  const b = new THREE.Vector3(
    positions.getX(base + 1),
    positions.getY(base + 1),
    positions.getZ(base + 1)
  ).applyMatrix4(matrix);
  return [a, b];
}

function segmentDirection(
  positions: THREE.BufferAttribute,
  segmentIndex: number,
  matrix: THREE.Matrix4
): THREE.Vector3 {
  const [a, b] = readSegmentEndpoints(positions, segmentIndex, matrix);
  return b.clone().sub(a).normalize();
}

function isCollinearNeighbor(
  positions: THREE.BufferAttribute,
  a: number,
  b: number,
  matrix: THREE.Matrix4
): boolean {
  const dirA = segmentDirection(positions, a, matrix);
  const dirB = segmentDirection(positions, b, matrix);
  return Math.abs(dirA.dot(dirB)) >= COLLINEAR_DOT_EPS;
}

function planeNormalFromPoints(points: THREE.Vector3[], centroid: THREE.Vector3): THREE.Vector3 | null {
  let varianceX = 0;
  let varianceY = 0;
  let varianceZ = 0;
  for (const point of points) {
    varianceX += (point.x - centroid.x) ** 2;
    varianceY += (point.y - centroid.y) ** 2;
    varianceZ += (point.z - centroid.z) ** 2;
  }

  if (varianceY <= varianceX && varianceY <= varianceZ) {
    return new THREE.Vector3(0, 1, 0);
  }
  if (varianceX <= varianceY && varianceX <= varianceZ) {
    return new THREE.Vector3(1, 0, 0);
  }
  if (varianceZ <= varianceX && varianceZ <= varianceY) {
    return new THREE.Vector3(0, 0, 1);
  }

  const covariance = new THREE.Matrix3();
  for (const point of points) {
    const delta = point.clone().sub(centroid);
    covariance.elements[0] += delta.x * delta.x;
    covariance.elements[1] += delta.x * delta.y;
    covariance.elements[2] += delta.x * delta.z;
    covariance.elements[3] += delta.y * delta.x;
    covariance.elements[4] += delta.y * delta.y;
    covariance.elements[5] += delta.y * delta.z;
    covariance.elements[6] += delta.z * delta.x;
    covariance.elements[7] += delta.z * delta.y;
    covariance.elements[8] += delta.z * delta.z;
  }

  const a = new THREE.Vector3(covariance.elements[0], covariance.elements[3], covariance.elements[6]);
  const b = new THREE.Vector3(covariance.elements[1], covariance.elements[4], covariance.elements[7]);
  const c = new THREE.Vector3(covariance.elements[2], covariance.elements[5], covariance.elements[8]);
  const normal = new THREE.Vector3().crossVectors(a, b);
  if (normal.lengthSq() < 1e-8) {
    normal.crossVectors(b, c);
  }
  if (normal.lengthSq() < 1e-8) return null;
  return normal.normalize();
}

function angularSpanRadians(points: THREE.Vector3[], axis: "x" | "y" | "z"): number {
  const angles = points.map((point) => {
    if (axis === "y") return Math.atan2(point.z, point.x);
    if (axis === "x") return Math.atan2(point.z, point.y);
    return Math.atan2(point.y, point.x);
  });
  angles.sort((a, b) => a - b);
  let maxGap = 0;
  for (let i = 0; i < angles.length; i += 1) {
    const next = angles[(i + 1) % angles.length];
    const current = angles[i];
    const gap = i + 1 < angles.length ? next - current : Math.PI * 2 - (angles[angles.length - 1] - angles[0]);
    maxGap = Math.max(maxGap, gap);
  }
  return Math.PI * 2 - maxGap;
}

function tryAxisAlignedCircle(
  points: THREE.Vector3[],
  centroid: THREE.Vector3
): { center: THREE.Vector3; normal: THREE.Vector3; radius: number } | null {
  let minX = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  let minZ = Number.POSITIVE_INFINITY;
  let maxZ = Number.NEGATIVE_INFINITY;
  for (const point of points) {
    minX = Math.min(minX, point.x);
    maxX = Math.max(maxX, point.x);
    minY = Math.min(minY, point.y);
    maxY = Math.max(maxY, point.y);
    minZ = Math.min(minZ, point.z);
    maxZ = Math.max(maxZ, point.z);
  }

  const spanX = maxX - minX;
  const spanY = maxY - minY;
  const spanZ = maxZ - minZ;

  if (spanY <= spanX && spanY <= spanZ && spanY <= POSITION_EPS) {
    if (Math.max(spanX, spanZ) <= POSITION_EPS) return null;
    if (angularSpanRadians(points, "y") < 0.05) return null;
    const centerX = (minX + maxX) * 0.5;
    const centerZ = (minZ + maxZ) * 0.5;
    const radii = points.map((point) => Math.hypot(point.x - centerX, point.z - centerZ));
    const avg = radii.reduce((sum, value) => sum + value, 0) / radii.length;
    const variance = radii.reduce((sum, value) => sum + (value - avg) ** 2, 0) / radii.length;
    if (variance > Math.max(CIRCLE_RADIUS_ABS_EPS ** 2, (avg * CIRCLE_RADIUS_REL_EPS) ** 2)) return null;
    return {
      center: new THREE.Vector3(centerX, (minY + maxY) * 0.5, centerZ),
      normal: new THREE.Vector3(0, 1, 0),
      radius: avg,
    };
  }

  if (spanX <= spanY && spanX <= spanZ && spanX <= POSITION_EPS) {
    if (Math.max(spanY, spanZ) <= POSITION_EPS) return null;
    if (angularSpanRadians(points, "x") < 0.05) return null;
    const centerY = (minY + maxY) * 0.5;
    const centerZ = (minZ + maxZ) * 0.5;
    const radii = points.map((point) => Math.hypot(point.y - centerY, point.z - centerZ));
    const avg = radii.reduce((sum, value) => sum + value, 0) / radii.length;
    const variance = radii.reduce((sum, value) => sum + (value - avg) ** 2, 0) / radii.length;
    if (variance > Math.max(CIRCLE_RADIUS_ABS_EPS ** 2, (avg * CIRCLE_RADIUS_REL_EPS) ** 2)) return null;
    return {
      center: new THREE.Vector3((minX + maxX) * 0.5, centerY, centerZ),
      normal: new THREE.Vector3(1, 0, 0),
      radius: avg,
    };
  }

  if (spanZ <= spanX && spanZ <= spanY && spanZ <= POSITION_EPS) {
    if (Math.max(spanX, spanY) <= POSITION_EPS) return null;
    if (angularSpanRadians(points, "z") < 0.05) return null;
    const centerX = (minX + maxX) * 0.5;
    const centerY = (minY + maxY) * 0.5;
    const radii = points.map((point) => Math.hypot(point.x - centerX, point.y - centerY));
    const avg = radii.reduce((sum, value) => sum + value, 0) / radii.length;
    const variance = radii.reduce((sum, value) => sum + (value - avg) ** 2, 0) / radii.length;
    if (variance > Math.max(CIRCLE_RADIUS_ABS_EPS ** 2, (avg * CIRCLE_RADIUS_REL_EPS) ** 2)) return null;
    return {
      center: new THREE.Vector3(centerX, centerY, (minZ + maxZ) * 0.5),
      normal: new THREE.Vector3(0, 0, 1),
      radius: avg,
    };
  }

  return null;
}

function fitCircleFromPoints(points: THREE.Vector3[]): { center: THREE.Vector3; normal: THREE.Vector3; radius: number } | null {
  if (points.length < 3) return null;

  const centroid = new THREE.Vector3();
  for (const point of points) centroid.add(point);
  centroid.multiplyScalar(1 / points.length);

  const axisAligned = tryAxisAlignedCircle(points, centroid);
  if (axisAligned) {
    const centroidDist = Math.hypot(
      axisAligned.center.x - centroid.x,
      axisAligned.center.y - centroid.y,
      axisAligned.center.z - centroid.z
    );
    if (centroidDist <= axisAligned.radius * 0.65) return axisAligned;
  }

  const normal = planeNormalFromPoints(points, centroid);
  if (!normal) return null;

  const tangent = Math.abs(normal.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const axisU = new THREE.Vector3().crossVectors(tangent, normal).normalize();
  const axisV = new THREE.Vector3().crossVectors(normal, axisU).normalize();

  const coords2d = points.map((point) => {
    const delta = point.clone().sub(centroid);
    return [delta.dot(axisU), delta.dot(axisV)] as const;
  });

  const center2d = coords2d.reduce(
    (sum, coord) => [sum[0] + coord[0], sum[1] + coord[1]],
    [0, 0]
  ).map((value) => value / coords2d.length) as [number, number];

  const radii = coords2d.map(([x, y]) => Math.hypot(x - center2d[0], y - center2d[1]));
  const avg = radii.reduce((sum, value) => sum + value, 0) / radii.length;
  const variance = radii.reduce((sum, value) => sum + (value - avg) ** 2, 0) / radii.length;
  if (variance > Math.max(CIRCLE_RADIUS_ABS_EPS ** 2, (avg * CIRCLE_RADIUS_REL_EPS) ** 2)) return null;

  const worldCenter = centroid
    .clone()
    .add(axisU.clone().multiplyScalar(center2d[0]))
    .add(axisV.clone().multiplyScalar(center2d[1]));

  return { center: worldCenter, normal, radius: avg };
}

function measureCollinearSpan(
  mesh: THREE.Mesh,
  region: number[],
  lines: THREE.LineSegments,
  positions: THREE.BufferAttribute
): number {
  const points: THREE.Vector3[] = [];
  for (const segment of region) {
    const [a, b] = readSegmentEndpoints(positions, segment, lines.matrixWorld);
    points.push(a, b);
  }
  const endpoints = lineEndpointsFromPoints(uniquePoints(points));
  if (endpoints.length < 2) return 0;
  return endpoints[0].distanceTo(endpoints[1]);
}

function collectLogicalEdgeSegments(mesh: THREE.Mesh, seedSegmentIndex: number): number[] {
  const lines = getCachedEdgeLinesForMesh(mesh);
  const positions = lines.geometry.attributes.position as THREE.BufferAttribute;
  const segmentCount = positions.count / 2;
  if (seedSegmentIndex < 0 || seedSegmentIndex >= segmentCount) return [];

  const adjacency = buildEdgeSegmentAdjacency(positions, segmentCount);
  const visited = new Set<number>();
  const queue = [seedSegmentIndex];
  const region: number[] = [];
  const maxCollinearSpanMm = 75;

  while (queue.length) {
    const segment = queue.pop();
    if (segment == null || visited.has(segment)) continue;
    visited.add(segment);
    region.push(segment);

    for (const neighbor of adjacency[segment] ?? []) {
      if (visited.has(neighbor)) continue;
      if (!isCollinearNeighbor(positions, segment, neighbor, lines.matrixWorld)) continue;
      const candidate = [...region, neighbor];
      if (measureCollinearSpan(mesh, candidate, lines, positions) > maxCollinearSpanMm) continue;
      queue.push(neighbor);
    }
  }

  return region.length ? region : [seedSegmentIndex];
}

function uniquePoints(points: THREE.Vector3[]): THREE.Vector3[] {
  const seen = new Set<string>();
  const unique: THREE.Vector3[] = [];
  for (const point of points) {
    const key = positionKey(point.x, point.y, point.z);
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(point);
  }
  return unique;
}

function isNearlyCollinear(points: THREE.Vector3[]): boolean {
  if (points.length < 3) return true;
  const [start, end] = lineEndpointsFromPoints(points);
  const direction = end.clone().sub(start);
  const length = direction.length();
  if (length < POSITION_EPS) return true;
  direction.normalize();
  let maxDistance = 0;
  for (const point of points) {
    const along = start.clone().add(direction.clone().multiplyScalar(point.clone().sub(start).dot(direction)));
    maxDistance = Math.max(maxDistance, point.distanceTo(along));
  }
  return maxDistance <= POSITION_EPS;
}

function isCircleTangentNeighbor(
  positions: THREE.BufferAttribute,
  a: number,
  b: number,
  matrix: THREE.Matrix4
): boolean {
  const dirA = segmentDirection(positions, a, matrix);
  const dirB = segmentDirection(positions, b, matrix);
  return Math.abs(dirA.dot(dirB)) >= 0.65;
}

function collectCircularEdgeSegments(mesh: THREE.Mesh, seedSegmentIndex: number): number[] {
  const lines = getCachedEdgeLinesForMesh(mesh);
  const positions = lines.geometry.attributes.position as THREE.BufferAttribute;
  const segmentCount = positions.count / 2;
  if (seedSegmentIndex < 0 || seedSegmentIndex >= segmentCount) return [];

  const adjacency = buildEdgeSegmentAdjacency(positions, segmentCount);
  const visited = new Set<number>([seedSegmentIndex]);
  const region = [seedSegmentIndex];

  const gatherPoints = (segments: number[]): THREE.Vector3[] => {
    const pts: THREE.Vector3[] = [];
    for (const segment of segments) {
      const [a, b] = readSegmentEndpoints(positions, segment, lines.matrixWorld);
      pts.push(a, b);
    }
    return uniquePoints(pts);
  };

  let changed = true;
  while (changed) {
    changed = false;
    for (const segment of [...region]) {
      for (const neighbor of adjacency[segment] ?? []) {
        if (visited.has(neighbor)) continue;
        if (!isCircleTangentNeighbor(positions, segment, neighbor, lines.matrixWorld)) continue;
        visited.add(neighbor);
        region.push(neighbor);
        changed = true;
      }
    }
  }

  const gathered = gatherPoints(region);
  if (region.length < 1 || isNearlyCollinear(gathered) || !fitCircleFromPoints(uniquePoints(gathered))) return [];
  return region;
}

function lineEndpointsFromPoints(points: THREE.Vector3[]): THREE.Vector3[] {
  if (points.length < 2) return points;
  const origin = points[0];
  const direction = points[1].clone().sub(origin).normalize();
  let minT = Number.POSITIVE_INFINITY;
  let maxT = Number.NEGATIVE_INFINITY;
  let minPoint = points[0];
  let maxPoint = points[0];
  for (const point of points) {
    const t = point.clone().sub(origin).dot(direction);
    if (t < minT) {
      minT = t;
      minPoint = point;
    }
    if (t > maxT) {
      maxT = t;
      maxPoint = point;
    }
  }
  return [minPoint, maxPoint];
}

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

function buildCircleCurve(
  mesh: THREE.Mesh,
  segments: number[]
): { curve: LogicalEdgeCurve; segments: number[] } | null {
  const lines = getCachedEdgeLinesForMesh(mesh);
  const positions = lines.geometry.attributes.position as THREE.BufferAttribute;
  const circlePoints: THREE.Vector3[] = [];
  for (const segment of segments) {
    const [a, b] = readSegmentEndpoints(positions, segment, lines.matrixWorld);
    circlePoints.push(a, b);
  }
  const circle = fitCircleFromPoints(uniquePoints(circlePoints));
  if (!circle) return null;
  return {
    segments,
    curve: {
      kind: "circle",
      points: sampleCirclePoints(circle.center, circle.normal, circle.radius),
      center: circle.center,
      normal: circle.normal,
      radius: circle.radius,
    },
  };
}

function buildLineCurve(
  mesh: THREE.Mesh,
  segments: number[]
): { curve: LogicalEdgeCurve; segments: number[] } | null {
  const lines = getCachedEdgeLinesForMesh(mesh);
  const positions = lines.geometry.attributes.position as THREE.BufferAttribute;
  const points: THREE.Vector3[] = [];
  for (const segment of segments) {
    const [a, b] = readSegmentEndpoints(positions, segment, lines.matrixWorld);
    points.push(a, b);
  }
  const endpoints = lineEndpointsFromPoints(uniquePoints(points));
  if (endpoints.length < 2) return null;
  return {
    segments,
    curve: { kind: "line", points: endpoints },
  };
}

function isCoplanarWithCircle(line: LogicalEdgeCurve, circle: LogicalEdgeCurve): boolean {
  if (!circle.normal || !circle.center || line.points.length < 2) return false;
  const normal = circle.normal;
  const planeOffset = normal.dot(circle.center);
  for (const point of line.points) {
    if (Math.abs(normal.dot(point) - planeOffset) > 0.35) return false;
  }
  return true;
}

/** True when a line is a diameter/chord of a fitted circle (BRep disk seam, not a boundary edge). */
export function isDiameterOrChordOfCircle(line: LogicalEdgeCurve, circle: LogicalEdgeCurve): boolean {
  if (line.kind !== "line" || circle.kind !== "circle") return false;
  if (!circle.center || !circle.radius || line.points.length < 2) return false;
  if (!isCoplanarWithCircle(line, circle)) return false;

  const [a, b] = line.points;
  const length = a.distanceTo(b);
  const radius = circle.radius;
  if (length < radius * 0.35 || length > radius * 2.15) return false;

  const midpoint = a.clone().add(b).multiplyScalar(0.5);
  if (midpoint.distanceTo(circle.center) > Math.max(CIRCLE_RADIUS_ABS_EPS, radius * 0.25)) {
    return false;
  }

  const radialTol = Math.max(CIRCLE_RADIUS_ABS_EPS, radius * CIRCLE_RADIUS_REL_EPS);
  const distA = a.distanceTo(circle.center);
  const distB = b.distanceTo(circle.center);
  const onRim = Math.abs(distA - radius) <= radialTol && Math.abs(distB - radius) <= radialTol;
  const isSpoke = distA <= radialTol || distB <= radialTol;
  return onRim || isSpoke;
}

/** Radial seam from a disk center to rim (single spoke), not a perimeter edge. */
function isRadialDiskSpoke(line: LogicalEdgeCurve): boolean {
  if (line.kind !== "line" || line.points.length < 2) return false;
  const [a, b] = line.points;
  if (Math.abs(a.z - b.z) > 0.25) return false;
  const length = a.distanceTo(b);
  if (length < 2 || length > 80) return false;
  const midpoint = a.clone().add(b).multiplyScalar(0.5);
  const minArm = Math.min(a.distanceTo(midpoint), b.distanceTo(midpoint));
  return minArm < Math.max(0.35, length * 0.1);
}

export function filterSpuriousEdgeCurves(curves: LogicalEdgeCurve[]): LogicalEdgeCurve[] {
  const circles = curves.filter((curve) => curve.kind === "circle");
  return curves.filter((curve) => {
    if (curve.kind !== "line") return true;
    if (isRadialDiskSpoke(curve)) return false;
    for (const circle of circles) {
      if (isDiameterOrChordOfCircle(curve, circle)) return false;
    }
    return true;
  });
}

export function resolveLogicalEdgeRegion(
  mesh: THREE.Mesh,
  seedSegmentIndex: number
): { curve: LogicalEdgeCurve; segments: number[] } | null {
  const lines = getCachedEdgeLinesForMesh(mesh);
  const positions = lines.geometry.attributes.position as THREE.BufferAttribute;
  const segmentCount = positions.count / 2;
  if (seedSegmentIndex < 0 || seedSegmentIndex >= segmentCount) return null;

  const collinearRegion = collectLogicalEdgeSegments(mesh, seedSegmentIndex);
  const lineCandidate = buildLineCurve(mesh, collinearRegion);

  const circularRegion = collectCircularEdgeSegments(mesh, seedSegmentIndex);
  const circleCandidate =
    circularRegion.length >= 2 ? buildCircleCurve(mesh, circularRegion) : null;

  if (circleCandidate && lineCandidate) {
    if (isDiameterOrChordOfCircle(lineCandidate.curve, circleCandidate.curve)) {
      return circleCandidate;
    }
    const lineLength = lineCandidate.curve.points[0].distanceTo(lineCandidate.curve.points[1]);
    const circleRadius = circleCandidate.curve.radius ?? 0;
    if (lineLength > circleRadius * 2.5) return lineCandidate;
    return circleCandidate;
  }

  if (circleCandidate) return circleCandidate;
  if (lineCandidate && isRadialDiskSpoke(lineCandidate.curve)) return null;
  return lineCandidate;
}

export function extractAllLogicalEdgeCurves(
  mesh: THREE.Mesh,
  options?: { applyFilter?: boolean }
): LogicalEdgeCurve[] {
  const lines = getCachedEdgeLinesForMesh(mesh);
  const positions = lines.geometry.attributes.position as THREE.BufferAttribute;
  const segmentCount = positions.count / 2;
  const visited = new Set<number>();
  const curves: LogicalEdgeCurve[] = [];

  for (let seed = 0; seed < segmentCount; seed += 1) {
    if (visited.has(seed)) continue;
    const resolved = resolveLogicalEdgeRegion(mesh, seed);
    if (!resolved) {
      visited.add(seed);
      continue;
    }
    for (const segment of resolved.segments) visited.add(segment);
    curves.push(resolved.curve);
  }

  if (options?.applyFilter === false) return curves;
  return filterSpuriousEdgeCurves(curves);
}

export interface PartMeshEdgeOverlayAudit {
  lineCount: number;
  circleCount: number;
  diskChordLineCount: number;
  radialSpokeLineCount: number;
  displayedDiskChordLineCount: number;
  displayedRadialSpokeLineCount: number;
}

function countDiskChordAndSpokeLines(
  curves: LogicalEdgeCurve[]
): { diskChordLineCount: number; radialSpokeLineCount: number } {
  const circles = curves.filter((curve) => curve.kind === "circle");
  let diskChordLineCount = 0;
  let radialSpokeLineCount = 0;
  for (const curve of curves) {
    if (curve.kind !== "line") continue;
    if (isRadialDiskSpoke(curve)) radialSpokeLineCount += 1;
    for (const circle of circles) {
      if (isDiameterOrChordOfCircle(curve, circle)) {
        diskChordLineCount += 1;
        break;
      }
    }
  }
  return { diskChordLineCount, radialSpokeLineCount };
}

export function auditPartMeshEdgeOverlay(
  mesh: THREE.Mesh,
  faceTriangleMap?: FaceTriangleMap | null
): PartMeshEdgeOverlayAudit {
  const raw = extractAllLogicalEdgeCurves(mesh, { applyFilter: false });
  const displayed = filterSpuriousEdgeCurves(raw);
  const analyticCaps = extractAnalyticCylindricalCapEdges(mesh, faceTriangleMap);
  const mergedDisplay = filterSpuriousEdgeCurves(mergeEdgeCurvesWithAnalyticCaps(displayed, analyticCaps));
  const rawCounts = countDiskChordAndSpokeLines(raw);
  const displayedCounts = countDiskChordAndSpokeLines(mergedDisplay);
  return {
    lineCount: mergedDisplay.filter((curve) => curve.kind === "line").length,
    circleCount: mergedDisplay.filter((curve) => curve.kind === "circle").length,
    diskChordLineCount: rawCounts.diskChordLineCount,
    radialSpokeLineCount: rawCounts.radialSpokeLineCount,
    displayedDiskChordLineCount: displayedCounts.diskChordLineCount,
    displayedRadialSpokeLineCount: displayedCounts.radialSpokeLineCount,
  };
}

export function resolveLogicalEdgeCurve(mesh: THREE.Mesh, seedSegmentIndex: number): LogicalEdgeCurve | null {
  return resolveLogicalEdgeRegion(mesh, seedSegmentIndex)?.curve ?? null;
}
