import * as THREE from "three";
import { getCachedEdgeLinesForMesh } from "./partEdgeLinesCache";
import {
  extractAllLogicalEdgeCurves,
  filterSpuriousEdgeCurves,
  resolveLogicalEdgeCurve,
  type LogicalEdgeCurve,
} from "./partEdgeRegionIsland";
import type { FaceTriangleMap } from "./partFaceStrictMap";
import {
  extractAnalyticCylindricalCapEdges,
  mergeEdgeCurvesWithAnalyticCaps,
} from "./partAnalyticCapEdgesIsland";

const CURVE_CACHE = new WeakMap<THREE.BufferGeometry, LogicalEdgeCurve[]>();
const CURVE_CACHE_MAP_REVISION = new WeakMap<THREE.BufferGeometry, number>();
const ANALYTIC_CAP_CACHE = new WeakMap<THREE.BufferGeometry, LogicalEdgeCurve[]>();
const ANALYTIC_CAP_MAP_REVISION = new WeakMap<THREE.BufferGeometry, number>();

export function invalidateSmoothEdgeCurveCache(root: THREE.Object3D): void {
  root.traverse((child) => {
    if (child instanceof THREE.Mesh && child.geometry) {
      CURVE_CACHE.delete(child.geometry);
      CURVE_CACHE_MAP_REVISION.delete(child.geometry);
      ANALYTIC_CAP_CACHE.delete(child.geometry);
      ANALYTIC_CAP_MAP_REVISION.delete(child.geometry);
    }
  });
}

/** Face map may be threaded explicitly or stashed on the mesh so pick/highlight can resolve caps. */
export function resolveMeshFaceMap(
  mesh: THREE.Mesh,
  explicit?: FaceTriangleMap | null
): FaceTriangleMap | null {
  if (explicit) return explicit;
  const stashed = mesh.userData?.faceTriangleMap as FaceTriangleMap | undefined | null;
  return stashed ?? null;
}

export function getAnalyticCapCurvesForMesh(
  mesh: THREE.Mesh,
  faceTriangleMap?: FaceTriangleMap | null
): LogicalEdgeCurve[] {
  const map = resolveMeshFaceMap(mesh, faceTriangleMap);
  const mapRevision = map?.triangleCount ?? 0;
  const cached = ANALYTIC_CAP_CACHE.get(mesh.geometry);
  const cachedRevision = ANALYTIC_CAP_MAP_REVISION.get(mesh.geometry);
  if (cached && cachedRevision === mapRevision) return cached;

  const caps = extractAnalyticCylindricalCapEdges(mesh, map);
  ANALYTIC_CAP_CACHE.set(mesh.geometry, caps);
  ANALYTIC_CAP_MAP_REVISION.set(mesh.geometry, mapRevision);
  return caps;
}

export function getEdgeSegmentCount(mesh: THREE.Mesh): number {
  const lines = getCachedEdgeLinesForMesh(mesh);
  return lines.geometry.attributes.position.count / 2;
}

/**
 * Resolve a pickable edge curve by index. Indices below the tessellation segment count map to
 * tessellation-derived curves; indices at or above it map to analytic cylindrical-cap circles.
 * Returned points are in world space (matching resolveLogicalEdgeCurve behavior for our meshes).
 */
export function resolveEdgeCurveByIndex(
  mesh: THREE.Mesh,
  index: number,
  faceTriangleMap?: FaceTriangleMap | null
): LogicalEdgeCurve | null {
  const segmentCount = getEdgeSegmentCount(mesh);
  if (index >= segmentCount) {
    const caps = getAnalyticCapCurvesForMesh(mesh, faceTriangleMap);
    const cap = caps[index - segmentCount];
    if (!cap) return null;
    mesh.updateWorldMatrix(true, false);
    return curvesToWorldSpace([cap], mesh.matrixWorld)[0];
  }
  return resolveLogicalEdgeCurve(mesh, index);
}

/** Synthetic index for an analytic cap so it can share the integer edge-id scheme. */
export function analyticCapSegmentIndex(mesh: THREE.Mesh, capOrdinal: number): number {
  return getEdgeSegmentCount(mesh) + capOrdinal;
}

export function getSmoothEdgeCurvesForMesh(
  mesh: THREE.Mesh,
  faceTriangleMap?: FaceTriangleMap | null
): LogicalEdgeCurve[] {
  const map = resolveMeshFaceMap(mesh, faceTriangleMap);
  const mapRevision = map?.triangleCount ?? 0;
  const cached = CURVE_CACHE.get(mesh.geometry);
  const cachedRevision = CURVE_CACHE_MAP_REVISION.get(mesh.geometry);
  if (cached && cachedRevision === mapRevision) return cached;

  const lines = getCachedEdgeLinesForMesh(mesh);
  const savedMatrix = lines.matrix.clone();
  lines.matrix.identity();
  lines.updateMatrixWorld(true);
  const tessellation = extractAllLogicalEdgeCurves(mesh);
  const analyticCaps = getAnalyticCapCurvesForMesh(mesh, map);
  const curves = filterSpuriousEdgeCurves(mergeEdgeCurvesWithAnalyticCaps(tessellation, analyticCaps));
  lines.matrix.copy(savedMatrix);
  lines.updateMatrixWorld(true);
  CURVE_CACHE.set(mesh.geometry, curves);
  CURVE_CACHE_MAP_REVISION.set(mesh.geometry, mapRevision);
  return curves;
}

/** Expand circle edges slightly in-plane so rim lines stay visible on coplanar cap faces. */
const CIRCLE_EDGE_RADIAL_OFFSET_MM = 0.08;

export function expandCirclePointsRadially(
  points: THREE.Vector3[],
  center: THREE.Vector3,
  radialOffset: number
): THREE.Vector3[] {
  return points.map((point) => {
    const offset = point.clone().sub(center);
    const length = offset.length();
    if (length < 1e-8) return point.clone();
    return center.clone().add(offset.multiplyScalar((length + radialOffset) / length));
  });
}

function liftCirclePoints(curve: LogicalEdgeCurve): THREE.Vector3[] {
  if (curve.center != null) {
    return expandCirclePointsRadially(curve.points, curve.center, CIRCLE_EDGE_RADIAL_OFFSET_MM);
  }
  return curve.points;
}

export function createSmoothEdgeLineObjects(
  curves: LogicalEdgeCurve[],
  material: THREE.LineBasicMaterial,
  renderOrder = 8
): THREE.Group {
  const group = new THREE.Group();
  group.name = "part_smooth_edge_lines";
  for (const curve of curves) {
    if (curve.points.length < 2) continue;
    if (curve.kind === "circle") {
      const geometry = new THREE.BufferGeometry().setFromPoints(liftCirclePoints(curve));
      const loop = new THREE.LineLoop(geometry, material);
      loop.renderOrder = renderOrder + 1;
      loop.userData.isAnalyticCapEdge = Boolean(curve.normal);
      group.add(loop);
      continue;
    }
    const geometry = new THREE.BufferGeometry().setFromPoints(curve.points);
    const line = new THREE.Line(geometry, material);
    line.renderOrder = renderOrder;
    group.add(line);
  }
  return group;
}

export function attachSmoothEdgesToMesh(
  mesh: THREE.Mesh,
  material: THREE.LineBasicMaterial,
  renderOrder = 8,
  faceTriangleMap?: FaceTriangleMap | null
): THREE.Group {
  const curves = getSmoothEdgeCurvesForMesh(mesh, faceTriangleMap);
  const lines = createSmoothEdgeLineObjects(curves, material, renderOrder);
  const wrapper = new THREE.Group();
  wrapper.name = "part_mesh_edge_overlay";
  wrapper.add(lines);
  wrapper.matrixAutoUpdate = false;
  mesh.updateWorldMatrix(true, false);
  wrapper.matrix.copy(mesh.matrixWorld);
  return wrapper;
}

export function curvesToWorldSpace(curves: LogicalEdgeCurve[], matrixWorld: THREE.Matrix4): LogicalEdgeCurve[] {
  return curves.map((curve) => ({
    ...curve,
    points: curve.points.map((point) => point.clone().applyMatrix4(matrixWorld)),
    center: curve.center?.clone().applyMatrix4(matrixWorld),
    normal: curve.normal?.clone().transformDirection(matrixWorld).normalize(),
  }));
}
