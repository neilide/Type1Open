import * as THREE from "three";
import type { TopologyPick } from "../controllers/topologyPickController";
import { getCachedEdgeLinesForMesh } from "./partEdgeLinesCache";
import { findMeshByUuid } from "./meshFaceFrame";
import { resolveLogicalEdgeCurve, resolveLogicalEdgeRegion, type LogicalEdgeCurve } from "./partEdgeRegionIsland";
import {
  analyticCapSegmentIndex,
  curvesToWorldSpace,
  getAnalyticCapCurvesForMesh,
  getEdgeSegmentCount,
  getSmoothEdgeCurvesForMesh,
  resolveEdgeCurveByIndex,
} from "./partSmoothEdgesIsland";
import { measureLogicalEdgeCurve } from "./topologySelectionMeasure";

/** Seed index for a hit curve: real tessellation segment, or synthetic index for analytic caps. */
function seedIndexForHitCurve(
  mesh: THREE.Mesh,
  curve: LogicalEdgeCurve,
  lines: THREE.LineSegments,
  segmentCount: number
): number {
  if (curve.capKey) {
    const caps = getAnalyticCapCurvesForMesh(mesh);
    const ordinal = caps.findIndex((cap) => cap.capKey === curve.capKey);
    if (ordinal >= 0) return analyticCapSegmentIndex(mesh, ordinal);
  }
  return Math.min(Math.max(parseSegmentIndexFromCurve(curve, mesh, lines) ?? 0, 0), Math.max(segmentCount - 1, 0));
}

export { invalidatePartEdgePickCache } from "./partEdgeLinesCache";

/** Screen-space tolerance when measuring edge distance from a mesh surface hit (broader, easier to grab). */
export const EDGE_SURFACE_PICK_PIXELS = 22;
/** Screen-space tolerance for silhouette / whitespace edge picks (tighter, fewer false positives). */
export const EDGE_RAY_PICK_PIXELS = 14;

export interface PartEdgeRaycastHit {
  pick: TopologyPick;
  meshUuid: string;
  segmentIndex: number;
  distance: number;
  missDistance: number;
  pickThreshold: number;
  facePointProximity: number;
  coplanarWithFace: boolean;
}

function edgePickThreshold(camera: THREE.Camera, anchor: THREE.Vector3, pixels: number): number {
  const distance = camera.position.distanceTo(anchor);
  if (camera instanceof THREE.PerspectiveCamera) {
    const worldPerPixel =
      (2 * Math.tan((camera.fov * Math.PI) / 360) * distance) / Math.max(camera.getFilmHeight(), 1);
    return worldPerPixel * pixels;
  }
  return Math.max(distance * 0.015, 0.5) * (pixels / EDGE_SURFACE_PICK_PIXELS);
}

export function edgeProximityAcceptsHit(
  proximity: number,
  pickThreshold: number,
  maxRatio: number
): boolean {
  if (pickThreshold <= 0) return false;
  return proximity / pickThreshold <= maxRatio;
}

function segmentCoplanarWithFace(
  a: THREE.Vector3,
  b: THREE.Vector3,
  facePoint: THREE.Vector3,
  faceNormal: THREE.Vector3,
  planeEps = 0.75
): boolean {
  const normal = faceNormal.clone().normalize();
  const offsetA = Math.abs(normal.dot(a.clone().sub(facePoint)));
  const offsetB = Math.abs(normal.dot(b.clone().sub(facePoint)));
  if (offsetA > planeEps || offsetB > planeEps) return false;
  const direction = b.clone().sub(a).normalize();
  return Math.abs(normal.dot(direction)) < 0.2;
}

function distancePointToPolyline(
  points: THREE.Vector3[],
  point: THREE.Vector3,
  closed: boolean,
  options?: {
    facePoint?: THREE.Vector3;
    faceNormal?: THREE.Vector3;
  }
): { distance: number; anchor: THREE.Vector3; coplanar: boolean } | null {
  if (points.length < 2) return null;
  const limit = closed ? points.length : points.length - 1;
  const closest = new THREE.Vector3();
  let bestDistance: number | null = null;
  let bestAnchor = points[0];
  let bestCoplanar = false;

  for (let i = 0; i < limit; i += 1) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    const coplanar =
      Boolean(options?.facePoint && options.faceNormal) &&
      segmentCoplanarWithFace(a, b, options!.facePoint!, options!.faceNormal!);
    const segment = new THREE.Line3(a, b);
    segment.closestPointToPoint(point, true, closest);
    const distance = closest.distanceTo(point);
    if (bestDistance == null || distance < bestDistance) {
      bestDistance = distance;
      bestAnchor = closest.clone();
      bestCoplanar = coplanar;
    }
  }

  if (bestDistance == null) return null;
  return { distance: bestDistance, anchor: bestAnchor, coplanar: bestCoplanar };
}

function worldToClientPixels(
  world: THREE.Vector3,
  camera: THREE.Camera,
  canvas: HTMLElement
): { x: number; y: number; depth: number } | null {
  const rect = canvas.getBoundingClientRect();
  const projected = world.clone().project(camera);
  if (projected.z < -1 || projected.z > 1) return null;
  return {
    x: rect.left + ((projected.x + 1) / 2) * rect.width,
    y: rect.top + ((-projected.y + 1) / 2) * rect.height,
    depth: projected.z,
  };
}

function screenDistancePointToSegmentPx(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lengthSq = dx * dx + dy * dy;
  if (lengthSq <= 1e-8) {
    return Math.hypot(px - ax, py - ay);
  }
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lengthSq));
  const closestX = ax + t * dx;
  const closestY = ay + t * dy;
  return Math.hypot(px - closestX, py - closestY);
}

function screenDistancePointToPolylinePx(
  points: THREE.Vector3[],
  closed: boolean,
  camera: THREE.Camera,
  canvas: HTMLElement,
  clientX: number,
  clientY: number
): { distancePx: number; anchor: THREE.Vector3; depth: number } | null {
  if (points.length < 2) return null;
  const limit = closed ? points.length : points.length - 1;
  let bestDistancePx: number | null = null;
  let bestAnchor = points[0];
  let bestDepth = Number.POSITIVE_INFINITY;

  for (let i = 0; i < limit; i += 1) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    const aScreen = worldToClientPixels(a, camera, canvas);
    const bScreen = worldToClientPixels(b, camera, canvas);
    if (!aScreen || !bScreen) continue;

    const distancePx = screenDistancePointToSegmentPx(
      clientX,
      clientY,
      aScreen.x,
      aScreen.y,
      bScreen.x,
      bScreen.y
    );
    const anchor = a.clone().add(b).multiplyScalar(0.5);
    const depth = (aScreen.depth + bScreen.depth) * 0.5;
    if (bestDistancePx == null || distancePx < bestDistancePx) {
      bestDistancePx = distancePx;
      bestAnchor = anchor;
      bestDepth = depth;
    }
  }

  if (bestDistancePx == null) return null;
  return { distancePx: bestDistancePx, anchor: bestAnchor, depth: bestDepth };
}

function parseSegmentIndexFromCurve(
  curve: { kind: string; points: THREE.Vector3[] },
  mesh: THREE.Mesh,
  lines: THREE.LineSegments
): number | null {
  if (!curve.points.length) return null;
  const midpoint =
    curve.kind === "circle"
      ? curve.points[0]
      : curve.points[0].clone().add(curve.points[curve.points.length - 1]).multiplyScalar(0.5);

  const positions = lines.geometry.attributes.position as THREE.BufferAttribute;
  const segmentCount = positions.count / 2;
  let bestSegment = 0;
  let bestDistance = Number.POSITIVE_INFINITY;
  mesh.updateWorldMatrix(true, false);

  for (let segment = 0; segment < segmentCount; segment += 1) {
    const base = segment * 2;
    const a = new THREE.Vector3(positions.getX(base), positions.getY(base), positions.getZ(base)).applyMatrix4(
      mesh.matrixWorld
    );
    const b = new THREE.Vector3(
      positions.getX(base + 1),
      positions.getY(base + 1),
      positions.getZ(base + 1)
    ).applyMatrix4(mesh.matrixWorld);
    const center = a.clone().add(b).multiplyScalar(0.5);
    const distance = center.distanceTo(midpoint);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestSegment = segment;
    }
  }

  return bestSegment;
}

function nearestEdgeOnMeshAtScreen(
  mesh: THREE.Mesh,
  camera: THREE.Camera,
  canvas: HTMLElement,
  clientX: number,
  clientY: number,
  maxPixels: number,
  options?: {
    facePoint?: THREE.Vector3;
    faceNormal?: THREE.Vector3;
  }
): {
  segmentIndex: number;
  facePointProximity: number;
  missDistance: number;
  pickThreshold: number;
  coplanarWithFace: boolean;
  depth: number;
} | null {
  mesh.updateWorldMatrix(true, false);
  const curves = curvesToWorldSpace(getSmoothEdgeCurvesForMesh(mesh), mesh.matrixWorld);
  const lines = getCachedEdgeLinesForMesh(mesh);
  const segmentCount = lines.geometry.attributes.position.count / 2;

  let bestProximityPx: number | null = null;
  let bestSegmentIndex = 0;
  let bestMissDistance = Number.POSITIVE_INFINITY;
  let bestPickThreshold = maxPixels;
  let bestCoplanar = false;
  let bestDepth = Number.POSITIVE_INFINITY;

  for (const curve of curves) {
    const hit = screenDistancePointToPolylinePx(
      curve.points,
      curve.kind === "circle",
      camera,
      canvas,
      clientX,
      clientY
    );
    if (hit == null || hit.distancePx > maxPixels) continue;

    const coplanar =
      Boolean(options?.facePoint && options.faceNormal) &&
      segmentCoplanarWithFace(
        curve.points[0],
        curve.points[Math.min(1, curve.points.length - 1)],
        options!.facePoint!,
        options!.faceNormal!
      );

    if (bestProximityPx != null) {
      if (hit.distancePx > bestProximityPx) continue;
      if (hit.distancePx === bestProximityPx && hit.depth >= bestDepth) continue;
    }

    const seedSegmentIndex = seedIndexForHitCurve(mesh, curve, lines, segmentCount);
    bestProximityPx = hit.distancePx;
    bestMissDistance = hit.distancePx;
    bestSegmentIndex = seedSegmentIndex;
    bestPickThreshold = maxPixels;
    bestCoplanar = coplanar;
    bestDepth = hit.depth;
  }

  if (bestProximityPx == null) return null;
  return {
    segmentIndex: bestSegmentIndex,
    facePointProximity: bestProximityPx,
    missDistance: bestMissDistance,
    pickThreshold: bestPickThreshold,
    coplanarWithFace: bestCoplanar,
    depth: bestDepth,
  };
}

function buildEdgeHit(
  mesh: THREE.Mesh,
  smoothHit: {
    segmentIndex: number;
    facePointProximity: number;
    missDistance: number;
    pickThreshold: number;
    coplanarWithFace?: boolean;
    distance?: number;
  }
): PartEdgeRaycastHit {
  const isAnalyticCap = smoothHit.segmentIndex >= getEdgeSegmentCount(mesh);
  const resolved = isAnalyticCap ? null : resolveLogicalEdgeRegion(mesh, smoothHit.segmentIndex);
  const segmentIndex = resolved?.segments[0] ?? smoothHit.segmentIndex;
  const resolvedCurve = isAnalyticCap
    ? resolveEdgeCurveByIndex(mesh, smoothHit.segmentIndex)
    : resolved?.curve ?? null;
  const selectionMeasure = resolvedCurve ? measureLogicalEdgeCurve(resolvedCurve) ?? undefined : undefined;
  const pick: TopologyPick = {
    id: `edge_picked_${mesh.uuid}_${segmentIndex}`,
    kind: "edge",
    label: resolvedCurve?.kind === "circle" ? "Circular Edge" : `Edge ${segmentIndex + 1}`,
    meshUuid: mesh.uuid,
    selectionMeasure,
  };
  return {
    pick,
    meshUuid: mesh.uuid,
    segmentIndex,
    distance: smoothHit.distance ?? smoothHit.missDistance,
    missDistance: smoothHit.missDistance,
    pickThreshold: smoothHit.pickThreshold,
    facePointProximity: smoothHit.facePointProximity,
    coplanarWithFace: smoothHit.coplanarWithFace ?? false,
  };
}

export function nearestPartEdgeAtFacePoint(
  partMeshRoot: THREE.Object3D,
  camera: THREE.Camera,
  point: THREE.Vector3,
  faceNormal?: THREE.Vector3,
  clientX?: number,
  clientY?: number,
  canvas?: HTMLElement
): PartEdgeRaycastHit | null {
  const meshes: THREE.Mesh[] = [];
  partMeshRoot.traverse((child) => {
    if (child instanceof THREE.Mesh && child.geometry && child.visible) meshes.push(child);
  });
  if (!meshes.length) return null;

  let bestHit: PartEdgeRaycastHit | null = null;
  let bestDepth = Number.POSITIVE_INFINITY;
  for (const mesh of meshes) {
    const smoothHit =
      clientX != null && clientY != null && canvas
        ? nearestEdgeOnMeshAtScreen(mesh, camera, canvas, clientX, clientY, EDGE_SURFACE_PICK_PIXELS, {
            facePoint: point,
            faceNormal,
          })
        : nearestEdgeOnMeshAtWorldPoint(mesh, camera, point, faceNormal);
    if (!smoothHit) continue;
    if (
      bestHit &&
      (smoothHit.facePointProximity > bestHit.facePointProximity ||
        (smoothHit.facePointProximity === bestHit.facePointProximity && smoothHit.depth >= bestDepth))
    ) {
      continue;
    }
    bestDepth = smoothHit.depth;
    bestHit = buildEdgeHit(mesh, smoothHit);
  }
  return bestHit;
}

function nearestEdgeOnMeshAtWorldPoint(
  mesh: THREE.Mesh,
  camera: THREE.Camera,
  point: THREE.Vector3,
  faceNormal?: THREE.Vector3
): {
  segmentIndex: number;
  facePointProximity: number;
  missDistance: number;
  pickThreshold: number;
  coplanarWithFace: boolean;
  depth: number;
} | null {
  mesh.updateWorldMatrix(true, false);
  const curves = curvesToWorldSpace(getSmoothEdgeCurvesForMesh(mesh), mesh.matrixWorld);
  const lines = getCachedEdgeLinesForMesh(mesh);
  const segmentCount = lines.geometry.attributes.position.count / 2;

  let bestProximity: number | null = null;
  let bestSegmentIndex = 0;
  let bestMissDistance = Number.POSITIVE_INFINITY;
  let bestPickThreshold = 0;
  let bestCoplanar = false;

  for (const curve of curves) {
    const hit = distancePointToPolyline(curve.points, point, curve.kind === "circle", {
      facePoint: point,
      faceNormal,
    });
    if (hit == null) continue;
    const threshold = edgePickThreshold(camera, hit.anchor, EDGE_SURFACE_PICK_PIXELS);
    if (hit.distance > threshold) continue;
    if (bestProximity != null && hit.distance >= bestProximity) continue;

    const seedSegmentIndex = seedIndexForHitCurve(mesh, curve, lines, segmentCount);
    bestProximity = hit.distance;
    bestMissDistance = hit.distance;
    bestSegmentIndex = seedSegmentIndex;
    bestPickThreshold = threshold;
    bestCoplanar = hit.coplanar;
  }

  if (bestProximity == null) return null;
  return {
    segmentIndex: bestSegmentIndex,
    facePointProximity: bestProximity,
    missDistance: bestMissDistance,
    pickThreshold: bestPickThreshold,
    coplanarWithFace: bestCoplanar,
    depth: 0,
  };
}

export function raycastPartEdgeAtSurfacePoint(
  partMeshRoot: THREE.Object3D,
  camera: THREE.Camera,
  point: THREE.Vector3,
  faceNormal: THREE.Vector3 | undefined,
  clientX: number,
  clientY: number,
  canvas: HTMLElement,
  maxProximityRatio = 1
): PartEdgeRaycastHit | null {
  const hit = nearestPartEdgeAtFacePoint(partMeshRoot, camera, point, faceNormal, clientX, clientY, canvas);
  if (!hit) return null;
  if (!edgeProximityAcceptsHit(hit.facePointProximity, hit.pickThreshold, maxProximityRatio)) return null;
  return hit;
}

export function raycastPartEdge(
  partMeshRoot: THREE.Object3D,
  camera: THREE.Camera,
  clientX: number,
  clientY: number,
  canvas: HTMLElement
): PartEdgeRaycastHit | null {
  const meshes: THREE.Mesh[] = [];
  partMeshRoot.traverse((child) => {
    if (child instanceof THREE.Mesh && child.geometry && child.visible) meshes.push(child);
  });
  if (!meshes.length) return null;

  let bestHit: PartEdgeRaycastHit | null = null;
  let bestDepth = Number.POSITIVE_INFINITY;

  for (const mesh of meshes) {
    const smoothHit = nearestEdgeOnMeshAtScreen(
      mesh,
      camera,
      canvas,
      clientX,
      clientY,
      EDGE_RAY_PICK_PIXELS
    );
    if (!smoothHit) continue;
    if (
      bestHit &&
      (smoothHit.facePointProximity > bestHit.facePointProximity ||
        (smoothHit.facePointProximity === bestHit.facePointProximity && smoothHit.depth >= bestDepth))
    ) {
      continue;
    }
    bestDepth = smoothHit.depth;
    bestHit = buildEdgeHit(mesh, {
      segmentIndex: smoothHit.segmentIndex,
      facePointProximity: smoothHit.missDistance,
      missDistance: smoothHit.missDistance,
      pickThreshold: smoothHit.pickThreshold,
      coplanarWithFace: false,
      distance: smoothHit.missDistance,
    });
  }

  return bestHit;
}

/** Screen-space edge pick for silhouette clicks that miss the solid mesh. */
export function raycastPartEdgeSilhouette(
  partMeshRoot: THREE.Object3D,
  camera: THREE.Camera,
  clientX: number,
  clientY: number,
  canvas: HTMLElement,
  maxProximityRatio = 1
): PartEdgeRaycastHit | null {
  const hit = raycastPartEdge(partMeshRoot, camera, clientX, clientY, canvas);
  if (!hit) return null;
  if (!edgeProximityAcceptsHit(hit.missDistance, hit.pickThreshold, maxProximityRatio)) return null;
  return hit;
}

/** World-space proximity from a mesh hit to the screen-selected edge (same curve the user is aiming at). */
export function measureScreenEdgeAtFacePoint(
  partMeshRoot: THREE.Object3D,
  screenEdge: PartEdgeRaycastHit,
  facePoint: THREE.Vector3,
  faceNormal: THREE.Vector3,
  camera: THREE.Camera
): {
  worldProximity: number;
  pickThreshold: number;
  coplanarWithFace: boolean;
} | null {
  const mesh = findMeshByUuid(partMeshRoot, screenEdge.meshUuid);
  if (!mesh) return null;
  mesh.updateWorldMatrix(true, false);
  const isAnalyticCap = screenEdge.segmentIndex >= getEdgeSegmentCount(mesh);
  const localCurve = isAnalyticCap ? null : resolveLogicalEdgeCurve(mesh, screenEdge.segmentIndex);
  const worldCurve = isAnalyticCap
    ? resolveEdgeCurveByIndex(mesh, screenEdge.segmentIndex)
    : localCurve
      ? curvesToWorldSpace([localCurve], mesh.matrixWorld)[0]
      : null;
  if (!worldCurve || worldCurve.points.length < 2) return null;

  const hit = distancePointToPolyline(worldCurve.points, facePoint, worldCurve.kind === "circle", {
    facePoint,
    faceNormal,
  });
  if (!hit) return null;

  return {
    worldProximity: hit.distance,
    pickThreshold: edgePickThreshold(camera, hit.anchor, EDGE_SURFACE_PICK_PIXELS),
    coplanarWithFace: hit.coplanar,
  };
}
