import * as THREE from "three";
import type { SketchRecord } from "../controllers/sketchModeController";
import { frameSignature, resolveSketchPlaneFrameForSketch, type SketchPlaneFrame, type SketchPlaneFrameContext } from "./sketchPlaneFrame";
import { recordPerfPhase } from "../perf/studioPerf";

const PREVIEW_FILL = 0x4a90e2;
const PREVIEW_EDGE = 0x2563eb;
const PREVIEW_OPACITY = 0.58;
const PREVIEW_EDGE_OPACITY = 0.95;
const PREVIEW_RENDER_ORDER = 120;
/** Coplanar cap fills sit slightly in front of existing part faces. */
const PREVIEW_CAP_POLYGON_OFFSET = { factor: -3, units: -3 };

const sharedFillMaterial = new THREE.MeshBasicMaterial({
  color: PREVIEW_FILL,
  transparent: true,
  opacity: PREVIEW_OPACITY,
  side: THREE.DoubleSide,
  depthTest: true,
  depthWrite: false,
  toneMapped: false,
});

const sharedCapFillMaterial = new THREE.MeshBasicMaterial({
  color: PREVIEW_FILL,
  transparent: true,
  opacity: PREVIEW_OPACITY,
  side: THREE.DoubleSide,
  depthTest: true,
  depthWrite: false,
  toneMapped: false,
  polygonOffset: true,
  polygonOffsetFactor: PREVIEW_CAP_POLYGON_OFFSET.factor,
  polygonOffsetUnits: PREVIEW_CAP_POLYGON_OFFSET.units,
});

/** Sketch-plane cap shares depth with the existing part face — polygonOffset hides rim edges above it. */
const sharedSketchCapFillMaterial = new THREE.MeshBasicMaterial({
  color: PREVIEW_FILL,
  transparent: true,
  opacity: PREVIEW_OPACITY,
  side: THREE.DoubleSide,
  depthTest: true,
  depthWrite: false,
  toneMapped: false,
});

const sharedEdgeMaterial = new THREE.LineBasicMaterial({
  color: PREVIEW_EDGE,
  transparent: true,
  opacity: PREVIEW_EDGE_OPACITY,
  depthTest: true,
  depthWrite: false,
  toneMapped: false,
});

/** Slight cap-rim lift avoids z-fighting with coplanar preview caps (depthTest stays enabled). */
const PREVIEW_RIM_FREE_CAP_RADIAL_OFFSET_MM = 0.05;
const PREVIEW_RIM_FREE_CAP_AXIAL_OFFSET_MM = 0.05;
/** Sketch-plane cap rim must clear the existing part face depth buffer. */
const PREVIEW_RIM_SKETCH_CAP_RADIAL_OFFSET_MM = 0.08;
const PREVIEW_RIM_SKETCH_CAP_AXIAL_OFFSET_MM = 0.15;

export interface FeatureGeometryLayer {
  root: THREE.Group;
  previewGroup: THREE.Group;
}

export interface ExtrudePreviewParams {
  profileLoops: Array<Array<[number, number]>>;
  planeId: string;
  profileSketch?: SketchRecord | null;
  depthMm: number;
  symmetric?: boolean;
  endCondition?: string;
  boolean?: "add" | "cut";
  flipSideToCut?: boolean;
  frameContext?: SketchPlaneFrameContext;
}

interface CircleProfile {
  cx: number;
  cy: number;
  radius: number;
}

const SHARED_PREVIEW_MATERIALS = new Set<THREE.Material>([
  sharedFillMaterial,
  sharedCapFillMaterial,
  sharedSketchCapFillMaterial,
  sharedEdgeMaterial,
]);

function disposeObject(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      if (!SHARED_PREVIEW_MATERIALS.has(child.material as THREE.Material)) child.geometry.dispose();
    }
    if (child instanceof THREE.LineSegments || child instanceof THREE.LineLoop) {
      if (!SHARED_PREVIEW_MATERIALS.has(child.material as THREE.Material)) child.geometry.dispose();
    }
  });
}

function clearGroup(group: THREE.Group): void {
  for (const child of [...group.children]) {
    disposeObject(child);
    group.remove(child);
  }
}

function effectiveExtrudeDepth(params: ExtrudePreviewParams): number {
  const magnitude = Math.abs(Number(params.depthMm) || 0);
  if (params.endCondition === "through_all") return Math.max(magnitude, 1000);
  return Math.max(magnitude, 0.01);
}

function signedArea2d(points: Array<[number, number]>): number {
  let area = 0;
  for (let i = 0; i < points.length; i += 1) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[(i + 1) % points.length];
    area += x1 * y2 - x2 * y1;
  }
  return area / 2;
}

function circleProfilesFromSketch(sketch: SketchRecord | null | undefined): CircleProfile[] {
  const circles: CircleProfile[] = [];
  for (const entity of sketch?.entities ?? []) {
    if (String(entity.kind) !== "circle") continue;
    const center = (entity.center as number[]) ?? [0, 0];
    circles.push({
      cx: Number(center[0]),
      cy: Number(center[1]),
      radius: Number(entity.radiusMm ?? 1),
    });
  }
  return circles;
}

function matchCircleProfile(loop: Array<[number, number]>, circles: CircleProfile[]): CircleProfile | null {
  if (loop.length < 8) return null;
  let cx = 0;
  let cy = 0;
  for (const [x, y] of loop) {
    cx += x;
    cy += y;
  }
  cx /= loop.length;
  cy /= loop.length;
  const radii = loop.map(([x, y]) => Math.hypot(x - cx, y - cy));
  const avg = radii.reduce((sum, r) => sum + r, 0) / radii.length;
  const variance = radii.reduce((sum, r) => sum + (r - avg) ** 2, 0) / radii.length;
  if (variance > Math.max(avg * 0.02, 0.05) ** 2) return null;
  for (const circle of circles) {
    if (
      Math.hypot(cx - circle.cx, cy - circle.cy) < Math.max(circle.radius * 0.05, 0.2) &&
      Math.abs(avg - circle.radius) < Math.max(circle.radius * 0.05, 0.2)
    ) {
      return circle;
    }
  }
  return { cx, cy, radius: avg };
}

function buildProfileShape(profile: Array<[number, number]>, circle: CircleProfile | null): THREE.Shape {
  if (circle) {
    const shape = new THREE.Shape();
    shape.absarc(circle.cx, circle.cy, circle.radius, 0, Math.PI * 2, false);
    return shape;
  }
  const wound = signedArea2d(profile) < 0 ? [...profile].reverse() : profile;
  const shape = new THREE.Shape();
  shape.moveTo(wound[0][0], wound[0][1]);
  for (let i = 1; i < wound.length; i += 1) {
    shape.lineTo(wound[i][0], wound[i][1]);
  }
  shape.closePath();
  return shape;
}

function sampleCircleLoopPoints(
  circle: CircleProfile,
  z: number,
  options?: { radialOffset?: number; axialOffset?: number },
  segments = 64
): THREE.Vector3[] {
  const radius = circle.radius + (options?.radialOffset ?? 0);
  const zPos = z + (options?.axialOffset ?? 0);
  const points: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i += 1) {
    const angle = (i / segments) * Math.PI * 2;
    points.push(
      new THREE.Vector3(
        circle.cx + radius * Math.cos(angle),
        circle.cy + radius * Math.sin(angle),
        zPos
      )
    );
  }
  return points;
}

function buildCircleWallGeometry(circle: CircleProfile, zBottom: number, zTop: number): THREE.BufferGeometry {
  const height = Math.max(Math.abs(zTop - zBottom), 0.01);
  const geometry = new THREE.CylinderGeometry(circle.radius, circle.radius, height, 48, 1, true);
  geometry.rotateX(Math.PI / 2);
  geometry.translate(circle.cx, circle.cy, (zBottom + zTop) / 2);
  geometry.computeVertexNormals();
  return geometry;
}

function resolveSketchAttachmentCapZ(zBottom: number, zTop: number, extrudeStart: number): number {
  if (Math.abs(extrudeStart) < 1e-4) return zBottom;
  if (Math.abs(zTop) < 1e-4) return zTop;
  return zBottom;
}

function addCapFillMeshes(
  group: THREE.Group,
  shape: THREE.Shape,
  circle: CircleProfile | null,
  zBottom: number,
  zTop: number,
  sketchCapZ: number
): number {
  let capCount = 0;
  for (const z of [zBottom, zTop]) {
    const geometry = circle
      ? new THREE.CircleGeometry(circle.radius, 48)
      : new THREE.ShapeGeometry(shape);
    if (circle) {
      geometry.translate(circle.cx, circle.cy, z);
    } else {
      geometry.translate(0, 0, z);
    }
    geometry.computeVertexNormals();
    const isSketchCap = Math.abs(z - sketchCapZ) < 1e-4;
    const cap = new THREE.Mesh(
      geometry,
      isSketchCap ? sharedSketchCapFillMaterial : sharedCapFillMaterial
    );
    cap.name = isSketchCap ? "feature_extrude_preview_sketch_cap" : "feature_extrude_preview_cap";
    cap.userData.isFeaturePreviewCap = true;
    cap.userData.isSketchAttachmentCap = isSketchCap;
    cap.renderOrder = PREVIEW_RENDER_ORDER + 1;
    group.add(cap);
    capCount += 1;
  }
  return capCount;
}

function addCircleSilhouetteEdges(
  group: THREE.Group,
  circle: CircleProfile,
  zBottom: number,
  zTop: number,
  sketchCapZ: number
): number {
  const extrudeSign = Math.sign(zTop - zBottom) || 1;
  const rimOptions = [
    { z: zBottom, isSketchCap: Math.abs(zBottom - sketchCapZ) < 1e-4 },
    { z: zTop, isSketchCap: Math.abs(zTop - sketchCapZ) < 1e-4 },
  ];
  let loopCount = 0;
  for (const rim of rimOptions) {
    const radialOffset = rim.isSketchCap
      ? PREVIEW_RIM_SKETCH_CAP_RADIAL_OFFSET_MM
      : PREVIEW_RIM_FREE_CAP_RADIAL_OFFSET_MM;
    const axialMagnitude = rim.isSketchCap
      ? PREVIEW_RIM_SKETCH_CAP_AXIAL_OFFSET_MM
      : PREVIEW_RIM_FREE_CAP_AXIAL_OFFSET_MM;
    const axialOffset = rim.isSketchCap
      ? extrudeSign * axialMagnitude
      : -extrudeSign * axialMagnitude;
    const points = sampleCircleLoopPoints(circle, rim.z, {
      radialOffset,
      axialOffset,
    });
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const loop = new THREE.LineLoop(geometry, sharedEdgeMaterial);
    loop.name = rim.isSketchCap ? "feature_extrude_preview_sketch_rim" : "feature_extrude_preview_rim";
    loop.userData.isFeaturePreviewRim = true;
    loop.userData.isSketchAttachmentRim = rim.isSketchCap;
    loop.renderOrder = rim.isSketchCap ? PREVIEW_RENDER_ORDER + 5 : PREVIEW_RENDER_ORDER + 2;
    group.add(loop);
    loopCount += 1;
  }
  return loopCount;
}

function addSharpEdges(group: THREE.Group, geometry: THREE.BufferGeometry): void {
  const edges = new THREE.EdgesGeometry(geometry, 40);
  const edgeLines = new THREE.LineSegments(edges, sharedEdgeMaterial);
  edgeLines.renderOrder = PREVIEW_RENDER_ORDER + 1;
  group.add(edgeLines);
}

function buildExtrudePreviewMesh(frame: SketchPlaneFrame, params: ExtrudePreviewParams): THREE.Object3D | null {
  const profiles = params.profileLoops.filter((loop) => loop.length >= 3);
  if (!profiles.length) return null;

  const circles = circleProfilesFromSketch(params.profileSketch);
  const depth = effectiveExtrudeDepth(params);
  const symmetric = Boolean(params.symmetric) || params.endCondition === "mid_plane";
  const isCut = params.boolean === "cut";
  const defaultSign = isCut ? -1 : 1;
  const signedDepth = (params.flipSideToCut ? -defaultSign : defaultSign) * depth;
  const extrudeAmount = symmetric ? Math.abs(signedDepth) / 2 : Math.abs(signedDepth);
  const extrudeStart = symmetric ? -extrudeAmount : signedDepth < 0 ? -extrudeAmount : 0;

  const group = new THREE.Group();
  group.name = "feature_extrude_preview_group";
  let capCount = 0;
  let rimLoopCount = 0;

  const basis = new THREE.Matrix4().makeBasis(
    frame.tangentU.clone().normalize(),
    frame.tangentV.clone().normalize(),
    frame.normal.clone().normalize()
  );
  basis.setPosition(frame.origin);
  group.applyMatrix4(basis);

  for (const profile of profiles) {
    const circle = matchCircleProfile(profile, circles);
    const shape = buildProfileShape(profile, circle);
    const zBottom = extrudeStart;
    const zTop = extrudeStart + extrudeAmount;
    const sketchCapZ = resolveSketchAttachmentCapZ(zBottom, zTop, extrudeStart);

    const geometry = circle
      ? buildCircleWallGeometry(circle, zBottom, zTop)
      : (() => {
          const extrudeGeometry = new THREE.ExtrudeGeometry(shape, {
            depth: extrudeAmount,
            bevelEnabled: false,
            steps: 1,
            curveSegments: 8,
          });
          extrudeGeometry.translate(0, 0, extrudeStart);
          extrudeGeometry.computeVertexNormals();
          return extrudeGeometry;
        })();

    const mesh = new THREE.Mesh(geometry, sharedFillMaterial);
    mesh.name = "feature_extrude_preview";
    mesh.userData.isFeaturePreview = true;
    mesh.renderOrder = PREVIEW_RENDER_ORDER;
    group.add(mesh);

    capCount += addCapFillMeshes(group, shape, circle, zBottom, zTop, sketchCapZ);

    if (circle) {
      rimLoopCount += addCircleSilhouetteEdges(group, circle, zBottom, zTop, sketchCapZ);
    } else {
      addSharpEdges(group, geometry);
    }
  }

  group.userData.previewCapCount = capCount;
  group.userData.previewRimLoopCount = rimLoopCount;
  return group;
}

function previewSignature(frame: SketchPlaneFrame, params: ExtrudePreviewParams): string {
  return JSON.stringify({
    frame: frameSignature(frame),
    loops: params.profileLoops,
    depth: params.depthMm,
    symmetric: params.symmetric,
    endCondition: params.endCondition,
    boolean: params.boolean,
    flipSideToCut: params.flipSideToCut,
    sketchId: params.profileSketch?.id ?? null,
    entityCount: params.profileSketch?.entities?.length ?? 0,
  });
}

export function createFeatureGeometryLayer(): FeatureGeometryLayer {
  const root = new THREE.Group();
  root.name = "feature_geometry";
  root.renderOrder = PREVIEW_RENDER_ORDER;
  const previewGroup = new THREE.Group();
  previewGroup.name = "feature_preview";
  previewGroup.renderOrder = PREVIEW_RENDER_ORDER;
  root.add(previewGroup);
  return { root, previewGroup };
}

export function updateFeaturePreviewLayer(
  layer: FeatureGeometryLayer,
  options: {
    visible: boolean;
    extrude: ExtrudePreviewParams | null;
  }
): { rendered: boolean } {
  const t0 = performance.now();
  if (!options.visible || !options.extrude) {
    if (layer.previewGroup.children.length) clearGroup(layer.previewGroup);
    layer.previewGroup.userData.previewSignature = "";
    recordPerfPhase("featurePreview", performance.now() - t0);
    return { rendered: false };
  }

  const frame = resolveSketchPlaneFrameForSketch(
    options.extrude.profileSketch ?? null,
    options.extrude.planeId,
    options.extrude.frameContext ?? {}
  );
  const signature = previewSignature(frame, options.extrude);
  if (layer.previewGroup.userData.previewSignature === signature && layer.previewGroup.children.length > 0) {
    recordPerfPhase("featurePreview", performance.now() - t0);
    return { rendered: true };
  }

  clearGroup(layer.previewGroup);
  const preview = buildExtrudePreviewMesh(frame, options.extrude);
  if (!preview) {
    recordPerfPhase("featurePreview", performance.now() - t0);
    return { rendered: false };
  }
  preview.userData.testId = "feature-extrude-preview";
  layer.previewGroup.add(preview);
  layer.previewGroup.userData.previewSignature = signature;
  recordPerfPhase("featurePreview", performance.now() - t0);
  return { rendered: true };
}
