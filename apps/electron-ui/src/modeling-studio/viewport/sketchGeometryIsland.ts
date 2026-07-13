import * as THREE from "three";
import { Line2 } from "three/examples/jsm/lines/Line2.js";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import type { SketchRecord } from "../controllers/sketchModeController";
import type { SketchPointer } from "../controllers/sketchCommandController";
import type { SketchHandleDef, SketchPreviewSegment, SnapTarget } from "../sketch/types";
import { allHandlesForSketch } from "../sketch/sketchSelectionController";
import { SKETCH_GRID_VISUAL_MM } from "../sketch/sketchUnits";
import { renderSketchDimensions } from "./sketchDimensionGraphics";
import { recordPerfPhase } from "../perf/studioPerf";
import {
  createSketchPickMesh,
  frameSignature,
  resolveSketchPlaneFrame,
  resolveSketchPlaneFrameForSketch,
  uvToWorld,
  type SketchPlaneFrame,
  type SketchPlaneFrameContext,
} from "./sketchPlaneFrame";

const ENTITY_COLOR = 0x1d4ed8;
/** Bright blue for tree-selected sketch profiles (idle, not actively editing). */
export const SELECTED_SKETCH_COLOR = 0x38bdf8;
const CONSTRUCTION_COLOR = 0x64748b;
const GRID_COLOR = 0xcbd5e1;
const PREVIEW_COLOR = 0x94a3b8;
const SELECTED_ENTITY_COLOR = 0xf59e0b;
const HANDLE_COLOR = 0xffffff;
const RELATION_GLYPH_COLOR = 0xa855f7;
const SNAP_GLYPH_COLOR = 0x38bdf8;
const HOVER_ENTITY_COLOR = 0x38bdf8;
const ORIGIN_AXIS_LENGTH = 30;
const GRID_SPACING = SKETCH_GRID_VISUAL_MM;
const GRID_EXTENT = 120;

const SKETCH_LINE_WIDTH = 3.5;
const SELECTED_SKETCH_LINE_WIDTH = 6;
const CONSTRUCTION_LINE_WIDTH = 2.5;
const PREVIEW_LINE_WIDTH = 3;

export interface SketchLineStyle {
  emphasis: SketchDisplayEmphasis;
  resolution: THREE.Vector2;
}

export interface SketchGeometryLayer {
  root: THREE.Group;
  pickMesh: THREE.Mesh;
  entitiesGroup: THREE.Group;
  gridGroup: THREE.Group;
  previewGroup: THREE.Group;
  handlesGroup: THREE.Group;
  snapGroup: THREE.Group;
  originGroup: THREE.Group;
  hoverGroup: THREE.Group;
  dimensionsGroup: THREE.Group;
  relationsGroup: THREE.Group;
}

export type SketchDisplayEmphasis = "default" | "selected";

function lineColor(construction: boolean, emphasis: SketchDisplayEmphasis, selected = false): number {
  if (selected && !construction) return SELECTED_ENTITY_COLOR;
  if (emphasis === "selected" && !construction) return SELECTED_SKETCH_COLOR;
  if (construction) return CONSTRUCTION_COLOR;
  return ENTITY_COLOR;
}

function lineWidth(construction: boolean, emphasis: SketchDisplayEmphasis): number {
  if (construction) return CONSTRUCTION_LINE_WIDTH;
  if (emphasis === "selected") return SELECTED_SKETCH_LINE_WIDTH;
  return SKETCH_LINE_WIDTH;
}

function createSketchLineMaterial(
  style: SketchLineStyle,
  construction: boolean,
  options?: { dashed?: boolean; color?: number; selected?: boolean }
): LineMaterial {
  return new LineMaterial({
    color: options?.color ?? lineColor(construction, style.emphasis, options?.selected),
    linewidth: options?.selected ? SELECTED_SKETCH_LINE_WIDTH : lineWidth(construction, style.emphasis),
    dashed: options?.dashed ?? false,
    dashSize: 4,
    gapSize: 2,
    resolution: style.resolution,
    depthTest: true,
    transparent: false,
  });
}

function worldPointsToLinePositions(points: THREE.Vector3[]): number[] {
  return points.flatMap((p) => [p.x, p.y, p.z]);
}

function addThickLine(
  group: THREE.Group,
  points: THREE.Vector3[],
  style: SketchLineStyle,
  construction = false,
  entityId?: string,
  closed = false,
  materialOptions?: { dashed?: boolean; color?: number; selected?: boolean }
): void {
  if (points.length < 2) return;
  const path = closed ? [...points, points[0]] : points;
  const geometry = new LineGeometry();
  geometry.setPositions(worldPointsToLinePositions(path));
  const material = createSketchLineMaterial(style, construction, materialOptions);
  const line = new Line2(geometry, material);
  line.computeLineDistances();
  if (entityId) line.userData.entityId = entityId;
  group.add(line);
}

function uvPointsToWorld(frame: SketchPlaneFrame, points: Array<[number, number]>): THREE.Vector3[] {
  return points.map(([u, v]) => uvToWorld(frame, u, v));
}

function disposeObject(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    if (child instanceof Line2) {
      child.geometry.dispose();
      if (child.material instanceof LineMaterial) child.material.dispose();
    }
    if (child instanceof THREE.Line || child instanceof THREE.LineLoop || child instanceof THREE.LineSegments) {
      child.geometry.dispose();
      if (child.material instanceof THREE.Material) child.material.dispose();
    }
    if (child instanceof THREE.Mesh) {
      child.geometry.dispose();
      if (child.material instanceof THREE.Material) child.material.dispose();
    }
  });
}

function clearGroup(group: THREE.Group): void {
  for (const child of [...group.children]) {
    disposeObject(child);
    group.remove(child);
  }
}

function addLineLoop(
  group: THREE.Group,
  frame: SketchPlaneFrame,
  points: Array<[number, number]>,
  construction = false,
  entityId?: string,
  style?: SketchLineStyle,
  selected = false
): void {
  if (points.length < 2 || !style) return;
  const world = uvPointsToWorld(frame, points);
  addThickLine(group, world, style, construction, entityId, points.length > 2, selected ? { selected: true } : undefined);
}

function circlePoints(center: [number, number], radius: number, segments = 48): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < segments; i += 1) {
    const angle = (i / segments) * Math.PI * 2;
    pts.push([center[0] + radius * Math.cos(angle), center[1] + radius * Math.sin(angle)]);
  }
  return pts;
}

function entityToThreeObject(
  entity: Record<string, unknown>,
  frame: SketchPlaneFrame,
  style: SketchLineStyle,
  selected = false
): THREE.Object3D | null {
  const construction = Boolean(entity.construction);
  const kind = String(entity.kind);
  const entityId = String(entity.id ?? "");
  const group = new THREE.Group();
  group.userData.entityId = entityId;

  if (kind === "line" || kind === "centerline") {
    const from = entity.from as number[];
    const to = entity.to as number[];
    addLineLoop(
      group,
      frame,
      [
        [from[0], from[1]],
        [to[0], to[1]],
      ],
      kind === "centerline" || construction,
      entityId,
      style,
      selected
    );
    return group;
  }

  if (kind === "rectangle") {
    const center = (entity.center as number[]) ?? [0, 0];
    const w = Number(entity.widthMm ?? 10);
    const h = Number(entity.heightMm ?? 10);
    const cx = center[0];
    const cy = center[1];
    addLineLoop(
      group,
      frame,
      [
        [cx - w / 2, cy - h / 2],
        [cx + w / 2, cy - h / 2],
        [cx + w / 2, cy + h / 2],
        [cx - w / 2, cy + h / 2],
      ],
      construction,
      entityId,
      style
    );
    return group;
  }

  if (kind === "circle") {
    const center = (entity.center as number[]) ?? [0, 0];
    const r = Number(entity.radiusMm ?? 5);
    addLineLoop(group, frame, circlePoints([center[0], center[1]], r), construction, entityId, style);
    return group;
  }

  if (kind === "arc") {
    const start = entity.start as number[] | undefined;
    const end = entity.end as number[] | undefined;
    const mid = entity.mid as number[] | undefined;
    if (start && end && mid) {
      addLineLoop(
        group,
        frame,
        [
          [start[0], start[1]],
          [mid[0], mid[1]],
          [end[0], end[1]],
        ],
        construction,
        entityId
      );
      return group;
    }
    const center = (entity.center as number[]) ?? [0, 0];
    const r = Number(entity.radiusMm ?? 5);
    const startDeg = Number(entity.startDeg ?? 0);
    const endDeg = Number(entity.endDeg ?? 90);
    const segments = 24;
    const pts: Array<[number, number]> = [];
    for (let i = 0; i <= segments; i += 1) {
      const t = i / segments;
      const angle = ((startDeg + (endDeg - startDeg) * t) * Math.PI) / 180;
      pts.push([center[0] + r * Math.cos(angle), center[1] + r * Math.sin(angle)]);
    }
    addLineLoop(group, frame, pts, construction, entityId, style);
    return group;
  }

  if (kind === "polygon") {
    const center = (entity.center as number[]) ?? [0, 0];
    const sides = Number(entity.sides ?? 6);
    const radius = Number(entity.radiusMm ?? 10);
    const pts: Array<[number, number]> = [];
    for (let i = 0; i < sides; i += 1) {
      const angle = (i / sides) * Math.PI * 2 - Math.PI / 2;
      pts.push([center[0] + radius * Math.cos(angle), center[1] + radius * Math.sin(angle)]);
    }
    addLineLoop(group, frame, pts, construction, entityId, style);
    return group;
  }

  if (kind === "ellipse") {
    const center = (entity.center as number[]) ?? [0, 0];
    const rx = Number(entity.majorRadiusMm ?? 10);
    const ry = Number(entity.minorRadiusMm ?? 6);
    const pts: Array<[number, number]> = [];
    for (let i = 0; i < 48; i += 1) {
      const angle = (i / 48) * Math.PI * 2;
      pts.push([center[0] + rx * Math.cos(angle), center[1] + ry * Math.sin(angle)]);
    }
    addLineLoop(group, frame, pts, construction, entityId, style);
    return group;
  }

  if (kind === "slot") {
    const center = (entity.center as number[]) ?? [0, 0];
    const length = Number(entity.lengthMm ?? 20);
    const width = Number(entity.widthMm ?? 6);
    const cx = center[0];
    const cy = center[1];
    addLineLoop(
      group,
      frame,
      [
        [cx - length / 2, cy - width / 2],
        [cx + length / 2, cy - width / 2],
        [cx + length / 2, cy + width / 2],
        [cx - length / 2, cy + width / 2],
      ],
      construction,
      entityId,
      style
    );
    return group;
  }

  if (kind === "point") {
    const pos = entity.position as number[];
    const world = uvToWorld(frame, pos[0], pos[1]);
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(1.2, 8, 8),
      new THREE.MeshBasicMaterial({
        color: style.emphasis === "selected" ? SELECTED_SKETCH_COLOR : ENTITY_COLOR,
      })
    );
    dot.position.copy(world);
    group.add(dot);
    return group;
  }

  if (kind === "spline") {
    const pts = (entity.controlPoints as number[][]) ?? [];
    if (pts.length < 2) return null;
    addLineLoop(
      group,
      frame,
      pts.map((p) => [p[0], p[1]] as [number, number]),
      construction,
      entityId,
      style
    );
    return group;
  }

  return null;
}

function buildGrid(frame: SketchPlaneFrame): THREE.Group {
  const group = new THREE.Group();
  group.name = "sketch_grid";
  const material = new THREE.LineBasicMaterial({ color: GRID_COLOR, transparent: true, opacity: 0.55 });

  for (let u = -GRID_EXTENT; u <= GRID_EXTENT; u += GRID_SPACING) {
    const a = uvToWorld(frame, u, -GRID_EXTENT);
    const b = uvToWorld(frame, u, GRID_EXTENT);
    group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), material));
  }
  for (let v = -GRID_EXTENT; v <= GRID_EXTENT; v += GRID_SPACING) {
    const a = uvToWorld(frame, -GRID_EXTENT, v);
    const b = uvToWorld(frame, GRID_EXTENT, v);
    group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), material));
  }

  const axisMat = new THREE.LineBasicMaterial({ color: 0x64748b, opacity: 0.8, transparent: true });
  group.add(
    new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([uvToWorld(frame, -GRID_EXTENT, 0), uvToWorld(frame, GRID_EXTENT, 0)]),
      axisMat
    )
  );
  group.add(
    new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([uvToWorld(frame, 0, -GRID_EXTENT), uvToWorld(frame, 0, GRID_EXTENT)]),
      axisMat
    )
  );
  return group;
}

function renderPreviewSegment(
  group: THREE.Group,
  frame: SketchPlaneFrame,
  segment: SketchPreviewSegment,
  style: SketchLineStyle
): void {
  if (segment.kind === "line" && segment.points.length >= 2) {
    addLineLoopPreview(group, frame, segment.points, style, false);
    return;
  }
  if (segment.kind === "loop" && segment.points.length >= 2) {
    addLineLoopPreview(group, frame, segment.points, style, segment.closed ?? true);
    return;
  }
  if (segment.kind === "circle" && segment.center && segment.radius != null) {
    if (segment.startAngle != null && segment.endAngle != null) {
      const pts: Array<[number, number]> = [];
      const segments = 32;
      let sa = segment.startAngle;
      let ea = segment.endAngle;
      if (ea < sa) ea += Math.PI * 2;
      for (let i = 0; i <= segments; i += 1) {
        const t = sa + ((ea - sa) * i) / segments;
        pts.push([
          segment.center[0] + segment.radius * Math.cos(t),
          segment.center[1] + segment.radius * Math.sin(t),
        ]);
      }
      addLineLoopPreview(group, frame, pts, style, false);
    } else {
      addLineLoopPreview(group, frame, circlePoints(segment.center, segment.radius), style, true);
    }
    return;
  }
  if (segment.kind === "arc" && segment.center && segment.radius != null && segment.startAngle != null && segment.endAngle != null) {
    const pts: Array<[number, number]> = [];
    const segments = 32;
    let sa = segment.startAngle;
    let ea = segment.endAngle;
    for (let i = 0; i <= segments; i += 1) {
      const t = sa + ((ea - sa) * i) / segments;
      pts.push([
        segment.center[0] + segment.radius * Math.cos(t),
        segment.center[1] + segment.radius * Math.sin(t),
      ]);
    }
    addLineLoopPreview(group, frame, pts, style, false);
    return;
  }
  if (segment.kind === "point" || segment.kind === "crosshair") {
    for (const [u, v] of segment.points) {
      const world = uvToWorld(frame, u, v);
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(1.5, 8, 8),
        new THREE.MeshBasicMaterial({ color: PREVIEW_COLOR })
      );
      dot.position.copy(world);
      group.add(dot);
    }
  }
}

function addLineLoopPreview(
  group: THREE.Group,
  frame: SketchPlaneFrame,
  points: Array<[number, number]>,
  style: SketchLineStyle,
  closed: boolean
): void {
  const world = uvPointsToWorld(frame, points);
  const path = closed ? [...world, world[0]] : world;
  const geometry = new LineGeometry();
  geometry.setPositions(worldPointsToLinePositions(path));
  const material = new LineMaterial({
    color: PREVIEW_COLOR,
    linewidth: PREVIEW_LINE_WIDTH,
    dashed: true,
    dashSize: 4,
    gapSize: 2,
    resolution: style.resolution,
  });
  const line = new Line2(geometry, material);
  line.computeLineDistances();
  group.add(line);
}

function renderHandle(group: THREE.Group, frame: SketchPlaneFrame, handle: SketchHandleDef): void {
  const world = uvToWorld(frame, handle.x, handle.y);
  const size = handle.kind === "midpoint" ? 2.2 : 2.8;
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(size, size, size),
    new THREE.MeshBasicMaterial({ color: HANDLE_COLOR })
  );
  mesh.position.copy(world);
  mesh.userData.handleId = handle.id;
  mesh.userData.entityId = handle.entityId;
  group.add(mesh);
}

function renderRelationGlyphLabel(
  group: THREE.Group,
  frame: SketchPlaneFrame,
  x: number,
  y: number,
  text: string,
  relationId: string
): void {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 64;
  const ctx2d = canvas.getContext("2d");
  if (!ctx2d) return;
  ctx2d.fillStyle = "#0ea5e9";
  ctx2d.font = "bold 28px sans-serif";
  ctx2d.fillText(text, 8, 40);
  const texture = new THREE.CanvasTexture(canvas);
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(12, 3, 1);
  const world = uvToWorld(frame, x, y);
  sprite.position.copy(world);
  sprite.userData.relationId = relationId;
  group.add(sprite);
}

function renderRelationGlyphs(
  group: THREE.Group,
  frame: SketchPlaneFrame,
  sketch: SketchRecord | null
): void {
  for (const relation of sketch?.relations ?? []) {
    const ids = (relation.entityIds as string[]) ?? [];
    const entity = sketch?.entities.find((e) => String(e.id) === ids[0]);
    if (!entity) continue;
    const kind = String(relation.kind);
    let x = 0;
    let y = 0;
    const ek = String(entity.kind);
    if (ek === "line" || ek === "centerline") {
      const from = entity.from as number[];
      const to = entity.to as number[];
      x = (from[0] + to[0]) / 2;
      y = (from[1] + to[1]) / 2;
    } else if (ek === "rectangle" || ek === "circle") {
      const center = (entity.center as number[]) ?? [0, 0];
      x = center[0];
      y = center[1];
    } else if (ek === "point") {
      const pos = (entity.position as number[]) ?? [0, 0];
      x = pos[0];
      y = pos[1];
    }
    const glyph = kind === "horizontal" ? "H" : kind === "vertical" ? "V" : kind.slice(0, 2).toUpperCase();
    renderRelationGlyphLabel(group, frame, x - 2, y - 2, glyph, String(relation.id ?? ""));
    const world = uvToWorld(frame, x, y);
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(1.5, 8, 8),
      new THREE.MeshBasicMaterial({ color: RELATION_GLYPH_COLOR })
    );
    dot.position.copy(world);
    group.add(dot);
  }
}

function renderSnapGlyph(group: THREE.Group, frame: SketchPlaneFrame, snap: SnapTarget): void {
  const world = uvToWorld(frame, snap.x, snap.y);
  const dot = new THREE.Mesh(
    new THREE.CircleGeometry(2.8, 24),
    new THREE.MeshBasicMaterial({
      color: SNAP_GLYPH_COLOR,
      side: THREE.DoubleSide,
      depthTest: false,
      transparent: true,
      opacity: 0.95,
    })
  );
  dot.position.copy(world);
  dot.renderOrder = 40;
  dot.lookAt(world.clone().add(frame.normal));
  group.add(dot);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(3.6, 4.6, 24),
    new THREE.MeshBasicMaterial({
      color: SNAP_GLYPH_COLOR,
      side: THREE.DoubleSide,
      depthTest: false,
      transparent: true,
      opacity: 0.55,
    })
  );
  ring.position.copy(world);
  ring.renderOrder = 39;
  ring.lookAt(world.clone().add(frame.normal));
  group.add(ring);
}

function renderSketchOriginGizmo(
  group: THREE.Group,
  frame: SketchPlaneFrame,
  options: { planeId: string; sketchType?: string }
): void {
  const axes: Array<{ dir: THREE.Vector3; color: number }> = [];
  const is3d = options.sketchType === "3d";
  if (is3d) {
    axes.push(
      { dir: new THREE.Vector3(1, 0, 0), color: 0xef4444 },
      { dir: new THREE.Vector3(0, 1, 0), color: 0x22c55e },
      { dir: new THREE.Vector3(0, 0, 1), color: 0x3b82f6 }
    );
  } else {
    axes.push(
      { dir: frame.tangentU.clone().normalize(), color: 0xef4444 },
      { dir: frame.tangentV.clone().normalize(), color: options.planeId === "front_plane" ? 0x3b82f6 : 0x22c55e }
    );
  }

  for (const axis of axes) {
    const end = frame.origin.clone().add(axis.dir.multiplyScalar(ORIGIN_AXIS_LENGTH));
    const geometry = new THREE.BufferGeometry().setFromPoints([frame.origin.clone(), end]);
    const line = new THREE.Line(geometry, new THREE.LineBasicMaterial({ color: axis.color, depthTest: false }));
    line.renderOrder = 35;
    group.add(line);
  }

  const dot = new THREE.Mesh(
    new THREE.SphereGeometry(2.2, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false })
  );
  dot.position.copy(frame.origin);
  dot.renderOrder = 36;
  group.add(dot);
}

export function updateSketchHoverHighlight(
  layer: SketchGeometryLayer,
  frame: SketchPlaneFrame,
  sketch: SketchRecord | null,
  hoverEntityId: string | null,
  lineStyle: SketchLineStyle
): void {
  clearGroup(layer.hoverGroup);
  if (!hoverEntityId || !sketch) return;
  const entity = sketch.entities.find((entry) => String(entry.id) === hoverEntityId);
  if (!entity) return;
  const obj = entityToThreeObject(entity, frame, lineStyle, false);
  if (!obj) return;
  obj.traverse((child) => {
    if (child instanceof Line2 && child.material instanceof LineMaterial) {
      child.material = child.material.clone();
      child.material.color.setHex(HOVER_ENTITY_COLOR);
      child.material.linewidth = SELECTED_SKETCH_LINE_WIDTH;
    }
  });
  layer.hoverGroup.add(obj);
}

export function createSketchGeometryLayer(): SketchGeometryLayer {
  const root = new THREE.Group();
  root.name = "sketch_geometry";

  const entitiesGroup = new THREE.Group();
  entitiesGroup.name = "sketch_entities";

  const gridGroup = new THREE.Group();
  gridGroup.name = "sketch_grid_group";

  const previewGroup = new THREE.Group();
  previewGroup.name = "sketch_preview";

  const handlesGroup = new THREE.Group();
  handlesGroup.name = "sketch_handles";

  const snapGroup = new THREE.Group();
  snapGroup.name = "sketch_snap";

  const originGroup = new THREE.Group();
  originGroup.name = "sketch_origin";

  const hoverGroup = new THREE.Group();
  hoverGroup.name = "sketch_hover";

  const frame = resolveSketchPlaneFrame("front_plane");
  const pickMesh = createSketchPickMesh(frame);
  pickMesh.name = "sketch-pick-plane";
  pickMesh.userData.framePlaneId = frame.planeId;

  const dimensionsGroup = new THREE.Group();
  dimensionsGroup.name = "sketch_dimensions";

  const relationsGroup = new THREE.Group();
  relationsGroup.name = "sketch_relations";

  root.add(gridGroup, entitiesGroup, previewGroup, handlesGroup, snapGroup, originGroup, hoverGroup, dimensionsGroup, relationsGroup, pickMesh);

  return { root, pickMesh, entitiesGroup, gridGroup, previewGroup, handlesGroup, snapGroup, originGroup, hoverGroup, dimensionsGroup, relationsGroup };
}

export interface SketchGeometryUpdateOptions {
  visible: boolean;
  sketch: SketchRecord | null;
  planeId: string;
  gridEnabled: boolean;
  draftPreview: SketchPointer[];
  cursorUv: SketchPointer | null;
  previewGeometry?: SketchPreviewSegment[];
  selectedEntityIds?: string[];
  handles?: SketchHandleDef[];
  snapCandidate?: SnapTarget | null;
  hoverEntityId?: string | null;
  showOriginGizmo?: boolean;
  sketchType?: string;
  emphasis?: SketchDisplayEmphasis;
  lineResolution?: { width: number; height: number };
  frameContext?: SketchPlaneFrameContext;
}

function updatePickMeshGeometry(mesh: THREE.Mesh, frame: SketchPlaneFrame): void {
  const half = frame.halfSize;
  const corners = [
    uvToWorld(frame, -half, -half),
    uvToWorld(frame, half, -half),
    uvToWorld(frame, half, half),
    uvToWorld(frame, -half, half),
  ];
  mesh.geometry.dispose();
  const positions = new Float32Array(corners.flatMap((c) => [c.x, c.y, c.z]));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  mesh.geometry = geometry;
  mesh.userData.planeId = frame.planeId;
  mesh.userData.framePlaneId = frame.planeId;
}

function fullLayerSignature(options: SketchGeometryUpdateOptions, frameSignatureValue: string): string {
  const entityIds = (options.sketch?.entities ?? []).map((entity) => String(entity.id ?? ""));
  return JSON.stringify({
    frameSignatureValue,
    entityIds,
    planeId: options.planeId,
    gridEnabled: options.gridEnabled,
    selectedEntityIds: options.selectedEntityIds ?? [],
    handles: options.handles ?? [],
    showOriginGizmo: options.showOriginGizmo ?? false,
    emphasis: options.emphasis ?? "default",
    lineResolution: options.lineResolution,
    visible: options.visible,
  });
}

function previewLayerSignature(options: SketchGeometryUpdateOptions): string {
  return JSON.stringify({
    previewGeometry: options.previewGeometry ?? [],
    snapCandidate: options.snapCandidate ?? null,
    hoverEntityId: options.hoverEntityId ?? null,
    draftPreview: options.draftPreview ?? [],
    cursorUv: options.cursorUv ?? null,
  });
}

export function updateSketchGeometryLayer(layer: SketchGeometryLayer, options: SketchGeometryUpdateOptions): void {
  const t0 = performance.now();
  const {
    visible,
    sketch,
    planeId,
    gridEnabled,
    previewGeometry = [],
    selectedEntityIds = [],
    handles = [],
    snapCandidate = null,
    hoverEntityId = null,
    showOriginGizmo = false,
    sketchType = "2d",
    emphasis = "default",
    lineResolution = { width: 1280, height: 720 },
    frameContext = {},
  } = options;
  const lineStyle: SketchLineStyle = {
    emphasis,
    resolution: new THREE.Vector2(Math.max(lineResolution.width, 1), Math.max(lineResolution.height, 1)),
  };
  layer.root.visible = visible;

  if (!visible) return;

  const frame = resolveSketchPlaneFrameForSketch(sketch, planeId, frameContext);
  const signature = frameSignature(frame);
  if (layer.pickMesh.userData.frameSignature !== signature) {
    updatePickMeshGeometry(layer.pickMesh, frame);
    layer.pickMesh.userData.frameSignature = signature;
  }

  const fullSig = fullLayerSignature(options, signature);
  const previewSig = previewLayerSignature(options);
  const canPreviewOnly =
    layer.root.userData.lastFullSignature === fullSig && layer.root.userData.lastPreviewSignature !== previewSig;

  if (canPreviewOnly) {
    clearGroup(layer.previewGroup);
    clearGroup(layer.snapGroup);
    clearGroup(layer.hoverGroup);
    for (const segment of previewGeometry) {
      renderPreviewSegment(layer.previewGroup, frame, segment, lineStyle);
    }
    if (snapCandidate) {
      renderSnapGlyph(layer.snapGroup, frame, snapCandidate);
    }
    updateSketchHoverHighlight(layer, frame, sketch, hoverEntityId, lineStyle);
    layer.root.userData.lastPreviewSignature = previewSig;
    recordPerfPhase("sketchLayer", performance.now() - t0);
    return;
  }

  layer.root.userData.lastFullSignature = fullSig;
  layer.root.userData.lastPreviewSignature = previewSig;

  clearGroup(layer.entitiesGroup);
  clearGroup(layer.gridGroup);
  clearGroup(layer.previewGroup);
  clearGroup(layer.handlesGroup);
  clearGroup(layer.snapGroup);
  clearGroup(layer.originGroup);
  clearGroup(layer.hoverGroup);
  clearGroup(layer.dimensionsGroup);
  clearGroup(layer.relationsGroup);

  if (gridEnabled) {
    layer.gridGroup.add(buildGrid(frame));
  }

  const selected = new Set(selectedEntityIds);
  for (const entity of sketch?.entities ?? []) {
    const entityId = String(entity.id ?? "");
    const obj = entityToThreeObject(entity, frame, lineStyle, selected.has(entityId));
    if (obj) layer.entitiesGroup.add(obj);
  }

  for (const segment of previewGeometry) {
    renderPreviewSegment(layer.previewGroup, frame, segment, lineStyle);
  }

  for (const handle of handles) {
    renderHandle(layer.handlesGroup, frame, handle);
  }

  if (showOriginGizmo) {
    renderSketchOriginGizmo(layer.originGroup, frame, { planeId, sketchType });
  }

  if (snapCandidate) {
    renderSnapGlyph(layer.snapGroup, frame, snapCandidate);
  }

  updateSketchHoverHighlight(layer, frame, sketch, hoverEntityId, lineStyle);

  renderSketchDimensions(layer.dimensionsGroup, frame, sketch, { resolution: lineStyle.resolution });
  renderRelationGlyphs(layer.relationsGroup, frame, sketch);
  recordPerfPhase("sketchLayer", performance.now() - t0);
}
