import * as THREE from "three";

const PLANAR_NORMAL_DOT_EPS = 0.02;
const PLANE_DIST_EPS = 0.75;
const HORIZONTAL_NORMAL_MIN = 0.45;
const VERTICAL_WALL_NORMAL_MIN = 0.82;
const FACE_BAND_EPS = 4;
const CYL_NORMAL_AXIS_DOT_MAX = 0.12;
const CYL_RADIUS_REL_EPS = 0.06;
const CYL_RADIUS_ABS_EPS = 0.75;
const CYL_CURVED_NORMAL_DOT_MAX = 0.995;

interface PlanarRegion {
  normal: THREE.Vector3;
  offset: number;
}

interface CylindricalRegion {
  axisDir: THREE.Vector3;
  axisAnchor: THREE.Vector3;
  radius: number;
}

interface TriangleWorldData {
  normal: THREE.Vector3;
  centroid: THREE.Vector3;
}

const ADJACENCY_CACHE = new WeakMap<THREE.BufferGeometry, number[][]>();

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

export function triangleNormal(geometry: THREE.BufferGeometry, triangleIndex: number): THREE.Vector3 {
  const [i0, i1, i2] = triangleVertexIndices(geometry, triangleIndex);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  readVertex(geometry, i0, a);
  readVertex(geometry, i1, b);
  readVertex(geometry, i2, c);
  return new THREE.Vector3().crossVectors(b.sub(a), c.sub(a)).normalize();
}

export function triangleCentroid(geometry: THREE.BufferGeometry, triangleIndex: number): THREE.Vector3 {
  const [i0, i1, i2] = triangleVertexIndices(geometry, triangleIndex);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  readVertex(geometry, i0, a);
  readVertex(geometry, i1, b);
  readVertex(geometry, i2, c);
  return a.add(b).add(c).multiplyScalar(1 / 3);
}

export function triangleCount(geometry: THREE.BufferGeometry): number {
  if (geometry.index) return geometry.index.count / 3;
  return geometry.attributes.position.count / 3;
}

function edgeKey(a: number, b: number): string {
  return a < b ? `${a}_${b}` : `${b}_${a}`;
}

export function buildTriangleAdjacency(geometry: THREE.BufferGeometry): number[][] {
  const cached = ADJACENCY_CACHE.get(geometry);
  if (cached) return cached;

  const count = triangleCount(geometry);
  const edgeMap = new Map<string, number[]>();
  for (let tri = 0; tri < count; tri += 1) {
    const [i0, i1, i2] = triangleVertexIndices(geometry, tri);
    for (const [a, b] of [
      [i0, i1],
      [i1, i2],
      [i2, i0],
    ] as const) {
      const key = edgeKey(a, b);
      const bucket = edgeMap.get(key) ?? [];
      bucket.push(tri);
      edgeMap.set(key, bucket);
    }
  }

  const adjacency = Array.from({ length: count }, () => [] as number[]);
  for (const tris of edgeMap.values()) {
    if (tris.length < 2) continue;
    for (let i = 0; i < tris.length; i += 1) {
      for (let j = i + 1; j < tris.length; j += 1) {
        adjacency[tris[i]].push(tris[j]);
        adjacency[tris[j]].push(tris[i]);
      }
    }
  }

  ADJACENCY_CACHE.set(geometry, adjacency);
  return adjacency;
}

function triangleWorldData(mesh: THREE.Mesh, triangleIndex: number): TriangleWorldData {
  mesh.updateWorldMatrix(true, false);
  const matrix = mesh.matrixWorld;
  return {
    normal: triangleNormal(mesh.geometry, triangleIndex).transformDirection(matrix).normalize(),
    centroid: triangleCentroid(mesh.geometry, triangleIndex).applyMatrix4(matrix),
  };
}

function matchesPlanarRegion(data: TriangleWorldData, planar: PlanarRegion): boolean {
  if (data.normal.dot(planar.normal) < 1 - PLANAR_NORMAL_DOT_EPS) return false;
  return Math.abs(planar.normal.dot(data.centroid) - planar.offset) <= PLANE_DIST_EPS;
}

function cylindricalRadius(centroid: THREE.Vector3, axisDir: THREE.Vector3): number {
  const dir = axisDir.clone().normalize();
  const along = dir.clone().multiplyScalar(centroid.dot(dir));
  return centroid.clone().sub(along).length();
}

function pointOnAxisFromSurface(centroid: THREE.Vector3, normal: THREE.Vector3, radius: number): THREE.Vector3 {
  return centroid.clone().sub(normal.clone().multiplyScalar(radius));
}

function initCylindricalRegion(
  seed: TriangleWorldData,
  neighbor: TriangleWorldData
): CylindricalRegion | null {
  const axisDir = new THREE.Vector3().crossVectors(seed.normal, neighbor.normal);
  if (axisDir.lengthSq() < 1e-8) return null;
  axisDir.normalize();

  const seedRadius = cylindricalRadius(seed.centroid, axisDir);
  const neighborRadius = cylindricalRadius(neighbor.centroid, axisDir);
  const radius = (seedRadius + neighborRadius) / 2;
  if (radius < 1e-4) return null;

  const axisAnchor = pointOnAxisFromSurface(seed.centroid, seed.normal, radius);
  return { axisDir, axisAnchor, radius };
}

function radiusTolerance(radius: number): number {
  return Math.max(CYL_RADIUS_ABS_EPS, radius * CYL_RADIUS_REL_EPS);
}

function matchesCylindricalRegion(data: TriangleWorldData, cylindrical: CylindricalRegion): boolean {
  if (Math.abs(data.normal.dot(cylindrical.axisDir)) > CYL_NORMAL_AXIS_DOT_MAX) return false;
  const radius = cylindricalRadius(data.centroid, cylindrical.axisDir);
  return Math.abs(radius - cylindrical.radius) <= radiusTolerance(cylindrical.radius);
}

function canStartCylindricalRegion(seed: TriangleWorldData, neighbor: TriangleWorldData): boolean {
  return seed.normal.dot(neighbor.normal) < CYL_CURVED_NORMAL_DOT_MAX;
}

function initCylindricalRegionFromSeed(mesh: THREE.Mesh, seedFaceIndex: number): CylindricalRegion | null {
  const adjacency = buildTriangleAdjacency(mesh.geometry);
  const seed = triangleWorldData(mesh, seedFaceIndex);
  for (const neighbor of adjacency[seedFaceIndex] ?? []) {
    const neighborData = triangleWorldData(mesh, neighbor);
    if (!canStartCylindricalRegion(seed, neighborData)) continue;
    const candidate = initCylindricalRegion(seed, neighborData);
    if (
      candidate &&
      matchesCylindricalRegion(seed, candidate) &&
      matchesCylindricalRegion(neighborData, candidate)
    ) {
      return candidate;
    }
  }
  return null;
}

function triangleExtremeAlongAxis(
  mesh: THREE.Mesh,
  triangleIndex: number,
  axis: "x" | "y" | "z",
  which: "min" | "max"
): number {
  const geometry = mesh.geometry;
  const [i0, i1, i2] = triangleVertexIndices(geometry, triangleIndex);
  mesh.updateWorldMatrix(true, false);
  const values = [i0, i1, i2].map((vi) => {
    const vertex = readVertex(geometry, vi, new THREE.Vector3()).applyMatrix4(mesh.matrixWorld);
    return vertex[axis];
  });
  return which === "max" ? Math.max(...values) : Math.min(...values);
}

function collectHorizontalFaceBand(mesh: THREE.Mesh, seedFaceIndex: number, facingUp: boolean): number[] {
  const geometry = mesh.geometry;
  if (!geometry?.attributes?.position) return [seedFaceIndex];

  const extreme = facingUp ? "max" : "min";
  const seedExtreme = triangleExtremeAlongAxis(mesh, seedFaceIndex, "z", extreme);
  const region: number[] = [];
  const count = triangleCount(geometry);

  for (let tri = 0; tri < count; tri += 1) {
    const data = triangleWorldData(mesh, tri);
    if (facingUp) {
      if (data.normal.z < HORIZONTAL_NORMAL_MIN) continue;
      if (triangleExtremeAlongAxis(mesh, tri, "z", "max") < seedExtreme - FACE_BAND_EPS) continue;
    } else {
      if (data.normal.z > -HORIZONTAL_NORMAL_MIN) continue;
      if (triangleExtremeAlongAxis(mesh, tri, "z", "min") > seedExtreme + FACE_BAND_EPS) continue;
    }
    region.push(tri);
  }

  return region.length ? region : [seedFaceIndex];
}

function collectVerticalAxisAlignedFaceBand(
  mesh: THREE.Mesh,
  seedFaceIndex: number,
  axis: "x" | "y",
  positive: boolean
): number[] {
  const geometry = mesh.geometry;
  if (!geometry?.attributes?.position) return [seedFaceIndex];

  const extreme = positive ? "max" : "min";
  const seedExtreme = triangleExtremeAlongAxis(mesh, seedFaceIndex, axis, extreme);
  const region: number[] = [];
  const count = triangleCount(geometry);

  for (let tri = 0; tri < count; tri += 1) {
    const data = triangleWorldData(mesh, tri);
    const axisNormal = axis === "x" ? data.normal.x : data.normal.y;
    if (positive) {
      if (axisNormal < VERTICAL_WALL_NORMAL_MIN) continue;
      if (triangleExtremeAlongAxis(mesh, tri, axis, "max") < seedExtreme - FACE_BAND_EPS) continue;
    } else {
      if (axisNormal > -VERTICAL_WALL_NORMAL_MIN) continue;
      if (triangleExtremeAlongAxis(mesh, tri, axis, "min") > seedExtreme + FACE_BAND_EPS) continue;
    }
    region.push(tri);
  }

  return region.length ? region : [seedFaceIndex];
}

function collectPlanarFaceRegion(mesh: THREE.Mesh, seedFaceIndex: number): number[] {
  const seed = triangleWorldData(mesh, seedFaceIndex);
  const ax = Math.abs(seed.normal.x);
  const ay = Math.abs(seed.normal.y);
  const az = Math.abs(seed.normal.z);

  if (az >= ax && az >= ay && az > HORIZONTAL_NORMAL_MIN) {
    return collectHorizontalFaceBand(mesh, seedFaceIndex, seed.normal.z > 0);
  }
  if (ax >= ay && ax > VERTICAL_WALL_NORMAL_MIN) {
    return collectVerticalAxisAlignedFaceBand(mesh, seedFaceIndex, "x", seed.normal.x > 0);
  }
  if (ay > VERTICAL_WALL_NORMAL_MIN) {
    return collectVerticalAxisAlignedFaceBand(mesh, seedFaceIndex, "y", seed.normal.y > 0);
  }

  return collectAllPlanarCoplanarTriangles(mesh, seedFaceIndex);
}

function collectAllPlanarCoplanarTriangles(mesh: THREE.Mesh, seedFaceIndex: number): number[] {
  const seed = triangleWorldData(mesh, seedFaceIndex);
  const planar: PlanarRegion = {
    normal: seed.normal.clone(),
    offset: seed.normal.dot(seed.centroid),
  };
  const geometry = mesh.geometry;
  if (!geometry?.attributes?.position) return [seedFaceIndex];

  const region: number[] = [];
  const count = triangleCount(geometry);
  for (let tri = 0; tri < count; tri += 1) {
    const data = triangleWorldData(mesh, tri);
    if (matchesPlanarRegion(data, planar)) region.push(tri);
  }
  return region.length ? region : [seedFaceIndex];
}

function collectAllCylindricalTriangles(mesh: THREE.Mesh, cylindrical: CylindricalRegion): number[] {
  const geometry = mesh.geometry;
  if (!geometry?.attributes?.position) return [];

  const region: number[] = [];
  const count = triangleCount(geometry);
  for (let tri = 0; tri < count; tri += 1) {
    const data = triangleWorldData(mesh, tri);
    if (matchesCylindricalRegion(data, cylindrical)) region.push(tri);
  }
  return region;
}

function isAxisAlignedNormal(normal: THREE.Vector3, eps = 0.04): boolean {
  const ax = Math.abs(normal.x);
  const ay = Math.abs(normal.y);
  const az = Math.abs(normal.z);
  return ax > 1 - eps || ay > 1 - eps || az > 1 - eps;
}

/** Classify mesh face region from seed triangle geometry (robust for OCCT tessellation). */
export function inferRegionKindFromSeed(mesh: THREE.Mesh, seedFaceIndex: number): "planar" | "cylindrical" {
  const seed = triangleWorldData(mesh, seedFaceIndex);
  const ax = Math.abs(seed.normal.x);
  const ay = Math.abs(seed.normal.y);
  const az = Math.abs(seed.normal.z);

  if (az > HORIZONTAL_NORMAL_MIN) return "planar";
  if (ax < 0.75 && ay < 0.75) return "cylindrical";

  const planarCount =
    ax >= ay
      ? collectVerticalAxisAlignedFaceBand(mesh, seedFaceIndex, "x", seed.normal.x > 0).length
      : collectVerticalAxisAlignedFaceBand(mesh, seedFaceIndex, "y", seed.normal.y > 0).length;
  const cylindricalCount = collectVerticalCylinderWallFromSeed(mesh, seedFaceIndex).length;
  return cylindricalCount > planarCount ? "cylindrical" : "planar";
}

function collectVerticalCylinderWallFromSeed(mesh: THREE.Mesh, seedFaceIndex: number): number[] {
  const seed = triangleWorldData(mesh, seedFaceIndex);
  const axisDir = new THREE.Vector3(0, 0, 1);
  const seedRadius = cylindricalRadius(seed.centroid, axisDir);
  if (seedRadius < 1e-3) return [seedFaceIndex];

  const cylindrical: CylindricalRegion = {
    axisDir,
    axisAnchor: new THREE.Vector3(0, 0, seed.centroid.z),
    radius: seedRadius,
  };
  const region = collectAllCylindricalTriangles(mesh, cylindrical);
  return region.length ? region : [seedFaceIndex];
}

function collectConnectedRegion(
  mesh: THREE.Mesh,
  seedFaceIndex: number,
  regionKind: "planar" | "cylindrical" | "auto"
): number[] {
  const resolvedKind = regionKind === "auto" ? inferRegionKindFromSeed(mesh, seedFaceIndex) : regionKind;

  if (resolvedKind === "planar") {
    return collectPlanarFaceRegion(mesh, seedFaceIndex);
  }

  const cylindrical = initCylindricalRegionFromSeed(mesh, seedFaceIndex);
  if (cylindrical) {
    const region = collectAllCylindricalTriangles(mesh, cylindrical);
    if (region.length) return region;
  }

  return collectVerticalCylinderWallFromSeed(mesh, seedFaceIndex);
}

export function buildHighlightGeometryFromTriangles(mesh: THREE.Mesh, triangleIndices: number[]): THREE.BufferGeometry | null {
  if (!triangleIndices.length) return null;
  mesh.updateWorldMatrix(true, false);
  const matrix = mesh.matrixWorld;
  const geometry = mesh.geometry;
  const positions: number[] = [];

  for (const tri of triangleIndices) {
    const [i0, i1, i2] = triangleVertexIndices(geometry, tri);
    for (const vi of [i0, i1, i2]) {
      const vertex = readVertex(geometry, vi, new THREE.Vector3()).applyMatrix4(matrix);
      positions.push(vertex.x, vertex.y, vertex.z);
    }
  }

  if (positions.length < 9) return null;
  const highlight = new THREE.BufferGeometry();
  highlight.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  highlight.computeVertexNormals();
  return highlight;
}

export function looksCylindricalAtTriangle(mesh: THREE.Mesh, faceIndex: number): boolean {
  const geometry = mesh.geometry;
  const adjacency = buildTriangleAdjacency(geometry);
  const seed = triangleNormal(geometry, faceIndex).normalize();
  for (const neighbor of adjacency[faceIndex] ?? []) {
    const neighborNormal = triangleNormal(geometry, neighbor).normalize();
    if (seed.dot(neighborNormal) < CYL_CURVED_NORMAL_DOT_MAX) return true;
  }
  return false;
}

export function extractLogicalFaceGeometry(
  mesh: THREE.Mesh,
  seedFaceIndex: number,
  options: { preferCylindrical?: boolean; regionKind?: "planar" | "cylindrical" | "auto" } = {}
): THREE.BufferGeometry | null {
  const regionKind =
    options.regionKind ??
    (options.preferCylindrical ? "cylindrical" : "auto");
  const region = collectConnectedRegion(mesh, seedFaceIndex, regionKind);
  return buildHighlightGeometryFromTriangles(mesh, region);
}

export function isCylindricalTopologyFace(faceRecord: Record<string, unknown> | null | undefined): boolean {
  return faceRecord?.kind === "cylindrical";
}
