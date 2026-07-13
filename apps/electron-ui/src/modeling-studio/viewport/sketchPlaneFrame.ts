import * as THREE from "three";
import type { SketchPlaneRef, SketchRecord } from "../controllers/sketchModeController";
import type { SketchPointer } from "../controllers/sketchCommandController";
import {
  REFERENCE_PLANE_DEFINITIONS,
  REFERENCE_PLANE_HALF_SIZE,
  type ReferencePlaneDefinition,
} from "./referenceGeometryIsland";
import type { DefaultPlaneId } from "../controllers/referenceGeometryController";
import { frameFromMeshPickHint, frameFromNormalAndOrigin, frameFromPartMeshFace } from "./meshFaceFrame";
import { snapToGrid } from "../sketch/sketchUnits";

export interface SketchPlaneFrame {
  planeId: string;
  origin: THREE.Vector3;
  tangentU: THREE.Vector3;
  tangentV: THREE.Vector3;
  normal: THREE.Vector3;
  halfSize: number;
}

export interface SketchPlaneFrameContext {
  sketch?: SketchRecord | null;
  topologyIndex?: Record<string, unknown> | null;
  partMeshRoot?: THREE.Object3D | null;
  facePickHint?: { meshUuid: string; faceIndex: number } | null;
}

const DEFAULT_PLANE_IDS = new Set(["front_plane", "top_plane", "right_plane"]);

export function isDefaultSketchPlaneId(planeId: string | null | undefined): boolean {
  return planeId != null && DEFAULT_PLANE_IDS.has(planeId);
}

export function resolvePlaneIdFromSketch(
  sketch: SketchRecord | null | undefined,
  activePlaneId: string | null | undefined
): string {
  if (activePlaneId) return activePlaneId;
  if (sketch?.support?.faceId) return sketch.support.faceId;
  const fromSupport = sketch?.support?.planeId;
  if (fromSupport && DEFAULT_PLANE_IDS.has(fromSupport)) return fromSupport;
  const kind = sketch?.plane?.kind;
  if (kind === "front") return "front_plane";
  if (kind === "top") return "top_plane";
  if (kind === "right") return "right_plane";
  if (fromSupport) return fromSupport;
  return "front_plane";
}

function faceRecordFromTopology(
  topologyIndex: Record<string, unknown> | null | undefined,
  faceId: string
): Record<string, unknown> | null {
  const faces = (topologyIndex?.faces as Array<Record<string, unknown>>) ?? [];
  return faces.find((face) => String(face.id) === faceId) ?? null;
}

function frameFromSketchPlaneRef(planeId: string, plane: SketchPlaneRef | undefined): SketchPlaneFrame | null {
  const origin = plane?.origin;
  const normal = plane?.normal;
  if (!origin || origin.length !== 3 || !normal || normal.length !== 3) return null;
  const originVec = new THREE.Vector3(origin[0], origin[1], origin[2]);
  const normalVec = new THREE.Vector3(normal[0], normal[1], normal[2]).normalize();
  if (plane?.xAxis && plane.xAxis.length === 3) {
    const tangentU = new THREE.Vector3(plane.xAxis[0], plane.xAxis[1], plane.xAxis[2]).normalize();
    tangentU.addScaledVector(normalVec, -tangentU.dot(normalVec)).normalize();
    const tangentV = new THREE.Vector3().crossVectors(normalVec, tangentU).normalize();
    return {
      planeId,
      origin: originVec,
      tangentU,
      tangentV,
      normal: normalVec,
      halfSize: REFERENCE_PLANE_HALF_SIZE,
    };
  }
  return frameFromNormalAndOrigin(planeId, normalVec, originVec);
}

export function sketchHasAnchoredPlane(sketch: SketchRecord | null | undefined): boolean {
  return Boolean(
    sketch?.plane?.origin?.length === 3 &&
      sketch?.plane?.normal?.length === 3 &&
      sketch.plane.normal.length === 3
  );
}

/** Topology JSON often ships face centroids at world origin; do not lock sketching to that anchor. */
export function isUntrustedFacePlaneAnchor(
  sketch: SketchRecord | null | undefined,
  planeId: string | null | undefined
): boolean {
  if (!planeId?.startsWith("face_")) return false;
  if (sketch?.support?.kind !== "planar_face") return false;
  if (!sketchHasAnchoredPlane(sketch)) return true;
  const origin = sketch.plane?.origin;
  if (!origin || origin.length !== 3) return true;
  const lenSq = origin[0] ** 2 + origin[1] ** 2 + origin[2] ** 2;
  return lenSq < 1e-6;
}

export function shouldLockSketchPlaneToStoredAnchor(
  sketch: SketchRecord | null | undefined,
  planeId: string | null | undefined
): boolean {
  if (!sketchHasAnchoredPlane(sketch)) return false;
  return !isUntrustedFacePlaneAnchor(sketch, planeId);
}

function targetNormalFromFaceContext(
  planeId: string,
  context: SketchPlaneFrameContext
): THREE.Vector3 | null {
  const face = faceRecordFromTopology(context.topologyIndex, planeId);
  const topoNormal = face?.normal as number[] | undefined;
  if (topoNormal?.length === 3) {
    return new THREE.Vector3(topoNormal[0], topoNormal[1], topoNormal[2]).normalize();
  }
  const sketchNormal = context.sketch?.plane?.normal;
  if (sketchNormal?.length === 3) {
    return new THREE.Vector3(sketchNormal[0], sketchNormal[1], sketchNormal[2]).normalize();
  }
  return null;
}

function targetCentroidFromFaceContext(
  planeId: string,
  context: SketchPlaneFrameContext
): THREE.Vector3 | null {
  const face = faceRecordFromTopology(context.topologyIndex, planeId);
  const topoCentroid = face?.centroid as number[] | undefined;
  if (topoCentroid?.length === 3) {
    const centroid = new THREE.Vector3(topoCentroid[0], topoCentroid[1], topoCentroid[2]);
    if (centroid.lengthSq() > 1e-6) return centroid;
  }
  const sketchOrigin = context.sketch?.plane?.origin;
  if (sketchOrigin?.length === 3) {
    const origin = new THREE.Vector3(sketchOrigin[0], sketchOrigin[1], sketchOrigin[2]);
    if (origin.lengthSq() > 1e-6) return origin;
  }
  return null;
}

function resolveFaceSketchPlaneFrame(planeId: string, context: SketchPlaneFrameContext): SketchPlaneFrame | null {
  const fromSketchPlane = frameFromSketchPlaneRef(planeId, context.sketch?.plane);
  const trustStoredPlane =
    fromSketchPlane && !isUntrustedFacePlaneAnchor(context.sketch, planeId);

  const { partMeshRoot, facePickHint } = context;

  if (facePickHint && partMeshRoot) {
    const fromPick = frameFromMeshPickHint(partMeshRoot, planeId, facePickHint);
    if (fromPick) return fromPick;
  }

  const targetNormal = targetNormalFromFaceContext(planeId, context);
  const targetCentroid = targetCentroidFromFaceContext(planeId, context);
  if (partMeshRoot && targetNormal) {
    const fromMesh = frameFromPartMeshFace(partMeshRoot, planeId, targetNormal, targetCentroid);
    if (fromMesh) return fromMesh;
  }

  if (trustStoredPlane) return fromSketchPlane;

  const fromTopology = frameFromTopologyFace(planeId, context.topologyIndex ?? null);
  if (fromTopology && fromTopology.origin.lengthSq() > 1e-6) return fromTopology;

  if (partMeshRoot && targetNormal) {
    const fromMesh = frameFromPartMeshFace(partMeshRoot, planeId, targetNormal, null);
    if (fromMesh) return fromMesh;
  }

  return fromSketchPlane;
}

function frameFromTopologyFace(
  planeId: string,
  topologyIndex: Record<string, unknown> | null | undefined
): SketchPlaneFrame | null {
  const face = faceRecordFromTopology(topologyIndex, planeId);
  const normal = face?.normal as number[] | undefined;
  const centroid = face?.centroid as number[] | undefined;
  if (!normal || normal.length !== 3) return null;
  const origin =
    centroid?.length === 3 ? new THREE.Vector3(centroid[0], centroid[1], centroid[2]) : new THREE.Vector3(0, 0, 0);
  return frameFromNormalAndOrigin(planeId, new THREE.Vector3(normal[0], normal[1], normal[2]), origin);
}

export function resolveSketchPlaneFrame(planeId: string, context: SketchPlaneFrameContext = {}): SketchPlaneFrame {
  if (DEFAULT_PLANE_IDS.has(planeId)) {
    const def: ReferencePlaneDefinition = REFERENCE_PLANE_DEFINITIONS[planeId as DefaultPlaneId];
    return {
      planeId: def.id,
      origin: new THREE.Vector3(0, 0, 0),
      tangentU: def.tangentU.clone(),
      tangentV: def.tangentV.clone(),
      normal: def.normal.clone(),
      halfSize: REFERENCE_PLANE_HALF_SIZE,
    };
  }

  const faceFrame = resolveFaceSketchPlaneFrame(planeId, context);
  if (faceFrame) return faceFrame;

  return resolveSketchPlaneFrame("front_plane");
}

export function frameSignature(frame: SketchPlaneFrame): string {
  return `${frame.planeId}:${frame.origin.x.toFixed(2)},${frame.origin.y.toFixed(2)},${frame.origin.z.toFixed(2)}:${frame.normal.x.toFixed(3)},${frame.normal.y.toFixed(3)},${frame.normal.z.toFixed(3)}`;
}

export function cameraPresetForSketchFrame(
  frame: SketchPlaneFrame,
  distance = 300
): { x: number; y: number; z: number; targetX: number; targetY: number; targetZ: number; upX: number; upY: number; upZ: number } {
  return {
    x: frame.origin.x + frame.normal.x * distance,
    y: frame.origin.y + frame.normal.y * distance,
    z: frame.origin.z + frame.normal.z * distance,
    targetX: frame.origin.x,
    targetY: frame.origin.y,
    targetZ: frame.origin.z,
    upX: frame.tangentV.x,
    upY: frame.tangentV.y,
    upZ: frame.tangentV.z,
  };
}

export function uvToWorld(frame: SketchPlaneFrame, u: number, v: number): THREE.Vector3 {
  return frame.origin
    .clone()
    .add(frame.tangentU.clone().multiplyScalar(u))
    .add(frame.tangentV.clone().multiplyScalar(v));
}

export function worldToUv(frame: SketchPlaneFrame, point: THREE.Vector3): SketchPointer {
  const local = point.clone().sub(frame.origin);
  return {
    x: local.dot(frame.tangentU),
    y: local.dot(frame.tangentV),
  };
}

export function snapSketchPointer(
  point: SketchPointer,
  snapEnabled: boolean,
  gridMm = 0.0001
): SketchPointer {
  if (!snapEnabled) return point;
  return snapToGrid(point, gridMm);
}

export function createSketchPickMesh(frame: SketchPlaneFrame): THREE.Mesh {
  const half = frame.halfSize;
  const corners = [
    uvToWorld(frame, -half, -half),
    uvToWorld(frame, half, -half),
    uvToWorld(frame, half, half),
    uvToWorld(frame, -half, half),
  ];
  const positions = new Float32Array(corners.flatMap((c) => [c.x, c.y, c.z]));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);

  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshBasicMaterial({
      visible: false,
      side: THREE.DoubleSide,
    })
  );
  mesh.name = "sketch_pick_plane";
  mesh.userData.isSketchPickPlane = true;
  mesh.userData.planeId = frame.planeId;
  return mesh;
}

export function raycastSketchPlaneUv(
  camera: THREE.Camera,
  clientX: number,
  clientY: number,
  canvas: HTMLElement,
  pickMesh: THREE.Object3D,
  frame: SketchPlaneFrame
): SketchPointer | null {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObject(pickMesh, false);
  if (!hits.length) return null;
  return worldToUv(frame, hits[0].point);
}

export function resolveSketchPlaneFrameForSketch(
  sketch: SketchRecord | null | undefined,
  activePlaneId: string | null | undefined,
  context: Omit<SketchPlaneFrameContext, "sketch"> = {}
): SketchPlaneFrame {
  const planeId = resolvePlaneIdFromSketch(sketch, activePlaneId);
  return resolveSketchPlaneFrame(planeId, { ...context, sketch });
}

export function facePickHintForPlane(
  planeId: string,
  activePick: { id: string; kind: string; meshUuid?: string; faceIndex?: number } | null | undefined
): { meshUuid: string; faceIndex: number } | null {
  if (!activePick || activePick.kind !== "face") return null;
  if (activePick.meshUuid == null || activePick.faceIndex == null) return null;
  if (activePick.id === planeId) {
    return { meshUuid: activePick.meshUuid, faceIndex: activePick.faceIndex };
  }
  if (planeId.startsWith("face_") || planeId.startsWith("face_picked_")) {
    return { meshUuid: activePick.meshUuid, faceIndex: activePick.faceIndex };
  }
  return null;
}

export function applyTopologyFaceToSketchPlane(
  sketch: SketchRecord,
  faceId: string,
  topologyIndex: Record<string, unknown> | null,
  partMeshRoot?: THREE.Object3D | null,
  facePickHint?: { meshUuid: string; faceIndex: number } | null
): SketchRecord {
  const frame =
    resolveFaceSketchPlaneFrame(faceId, { sketch, topologyIndex, partMeshRoot, facePickHint }) ??
    frameFromTopologyFace(faceId, topologyIndex);
  if (!frame) return sketch;
  return {
    ...sketch,
    plane: {
      kind: "custom",
      origin: [frame.origin.x, frame.origin.y, frame.origin.z],
      normal: [frame.normal.x, frame.normal.y, frame.normal.z],
      xAxis: [frame.tangentU.x, frame.tangentU.y, frame.tangentU.z],
    },
  };
}
