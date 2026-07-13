import * as THREE from "three";
import type { SketchRecord } from "../controllers/sketchModeController";
import { uvToWorld, type SketchPlaneFrame } from "./sketchPlaneFrame";

const DIM_LINE_COLOR = 0x1f2937;
const DIM_TEXT_COLOR = "#111827";
const DIM_BG_COLOR = "#fef9c3";
const DIM_OFFSET_MM = 10;
const ARROW_LEN_MM = 2.5;
const ARROW_HALF_MM = 1.1;
const TEXT_WIDTH_MM = 16;

export interface SketchDimensionStyle {
  resolution: THREE.Vector2;
}

function unitNormalOutward(
  from: [number, number],
  to: [number, number],
  awayFrom: [number, number]
): { ux: number; uy: number; nx: number; ny: number } {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const len = Math.hypot(dx, dy);
  if (len < 1e-6) return { ux: 1, uy: 0, nx: 0, ny: -1 };
  const ux = dx / len;
  const uy = dy / len;
  let nx = -uy;
  let ny = ux;
  const midX = (from[0] + to[0]) / 2;
  const midY = (from[1] + to[1]) / 2;
  const toRefX = awayFrom[0] - midX;
  const toRefY = awayFrom[1] - midY;
  if (nx * toRefX + ny * toRefY > 0) {
    nx = -nx;
    ny = -ny;
  }
  return { ux, uy, nx, ny };
}

function addDimLine(
  group: THREE.Group,
  frame: SketchPlaneFrame,
  a: [number, number],
  b: [number, number],
  dimensionId: string
): void {
  const geometry = new THREE.BufferGeometry().setFromPoints([
    uvToWorld(frame, a[0], a[1]),
    uvToWorld(frame, b[0], b[1]),
  ]);
  const line = new THREE.Line(
    geometry,
    new THREE.LineBasicMaterial({ color: DIM_LINE_COLOR, depthTest: true })
  );
  line.userData.dimensionId = dimensionId;
  group.add(line);
}

function addFilledArrowhead(
  group: THREE.Group,
  frame: SketchPlaneFrame,
  tip: [number, number],
  dirX: number,
  dirY: number,
  dimensionId: string
): void {
  const len = Math.hypot(dirX, dirY) || 1;
  const ux = dirX / len;
  const uy = dirY / len;
  const px = -uy;
  const py = ux;
  const base: [number, number] = [tip[0] - ux * ARROW_LEN_MM, tip[1] - uy * ARROW_LEN_MM];
  const left: [number, number] = [base[0] + px * ARROW_HALF_MM, base[1] + py * ARROW_HALF_MM];
  const right: [number, number] = [base[0] - px * ARROW_HALF_MM, base[1] - py * ARROW_HALF_MM];
  const wTip = uvToWorld(frame, tip[0], tip[1]);
  const wLeft = uvToWorld(frame, left[0], left[1]);
  const wRight = uvToWorld(frame, right[0], right[1]);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      [wTip.x, wTip.y, wTip.z, wLeft.x, wLeft.y, wLeft.z, wRight.x, wRight.y, wRight.z],
      3
    )
  );
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshBasicMaterial({ color: DIM_LINE_COLOR, side: THREE.DoubleSide, depthTest: true })
  );
  mesh.userData.dimensionId = dimensionId;
  group.add(mesh);
}

function formatDimensionValue(valueMm: number): string {
  if (valueMm < 1) return valueMm.toFixed(4);
  if (valueMm < 100) return valueMm.toFixed(2);
  return valueMm.toFixed(1);
}

function formatDimensionText(dimKind: string, parameter: string, valueMm: number): string {
  const value = formatDimensionValue(valueMm);
  if (dimKind === "diameter" || parameter === "diameter") return `\u00D8${value}`;
  if (dimKind === "radial" || parameter === "radius") return `R${value}`;
  return value;
}

function renderDimensionText(
  group: THREE.Group,
  frame: SketchPlaneFrame,
  x: number,
  y: number,
  text: string,
  dimensionId: string
): void {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 72;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.font = "600 32px Segoe UI, sans-serif";
  const metrics = ctx.measureText(text);
  const padX = 10;
  const boxW = metrics.width + padX * 2;
  const boxH = 36;
  const bx = (canvas.width - boxW) / 2;
  const by = (canvas.height - boxH) / 2;
  ctx.fillStyle = DIM_BG_COLOR;
  ctx.strokeStyle = "#ca8a04";
  ctx.lineWidth = 1.5;
  ctx.fillRect(bx, by, boxW, boxH);
  ctx.strokeRect(bx, by, boxW, boxH);
  ctx.fillStyle = DIM_TEXT_COLOR;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(material);
  const aspect = boxH / boxW;
  sprite.scale.set(TEXT_WIDTH_MM, TEXT_WIDTH_MM * aspect, 1);
  sprite.position.copy(uvToWorld(frame, x, y));
  sprite.userData.dimensionId = dimensionId;
  group.add(sprite);
}

function renderLinearDimension(
  group: THREE.Group,
  frame: SketchPlaneFrame,
  from: [number, number],
  to: [number, number],
  valueMm: number,
  dimKind: string,
  parameter: string,
  dimensionId: string,
  awayFrom: [number, number]
): void {
  const { ux, uy, nx, ny } = unitNormalOutward(from, to, awayFrom);
  const dimA: [number, number] = [from[0] + nx * DIM_OFFSET_MM, from[1] + ny * DIM_OFFSET_MM];
  const dimB: [number, number] = [to[0] + nx * DIM_OFFSET_MM, to[1] + ny * DIM_OFFSET_MM];

  addDimLine(group, frame, from, dimA, dimensionId);
  addDimLine(group, frame, to, dimB, dimensionId);
  addDimLine(group, frame, dimA, dimB, dimensionId);
  addFilledArrowhead(group, frame, dimA, ux, uy, dimensionId);
  addFilledArrowhead(group, frame, dimB, -ux, -uy, dimensionId);

  const label = formatDimensionText(dimKind, parameter, valueMm);
  renderDimensionText(
    group,
    frame,
    (dimA[0] + dimB[0]) / 2 + nx * 3,
    (dimA[1] + dimB[1]) / 2 + ny * 3,
    label,
    dimensionId
  );
}

function renderRadialDimension(
  group: THREE.Group,
  frame: SketchPlaneFrame,
  center: [number, number],
  radiusMm: number,
  valueMm: number,
  parameter: string,
  dimensionId: string,
  angleRad = 0
): void {
  const edge: [number, number] = [
    center[0] + radiusMm * Math.cos(angleRad),
    center[1] + radiusMm * Math.sin(angleRad),
  ];
  addDimLine(group, frame, center, edge, dimensionId);
  addFilledArrowhead(
    group,
    frame,
    edge,
    Math.cos(angleRad),
    Math.sin(angleRad),
    dimensionId
  );
  const label = formatDimensionText("radial", parameter, valueMm);
  renderDimensionText(
    group,
    frame,
    center[0] + radiusMm * 0.5 * Math.cos(angleRad),
    center[1] + radiusMm * 0.5 * Math.sin(angleRad) + 3,
    label,
    dimensionId
  );
}

function renderDiameterDimension(
  group: THREE.Group,
  frame: SketchPlaneFrame,
  center: [number, number],
  radiusMm: number,
  valueMm: number,
  dimensionId: string,
  angleRad = 0
): void {
  const ux = Math.cos(angleRad);
  const uy = Math.sin(angleRad);
  const nx = -uy;
  const ny = ux;
  const p0: [number, number] = [center[0] - radiusMm * ux, center[1] - radiusMm * uy];
  const p1: [number, number] = [center[0] + radiusMm * ux, center[1] + radiusMm * uy];
  const dimA: [number, number] = [p0[0] + nx * DIM_OFFSET_MM * 0.4, p0[1] + ny * DIM_OFFSET_MM * 0.4];
  const dimB: [number, number] = [p1[0] + nx * DIM_OFFSET_MM * 0.4, p1[1] + ny * DIM_OFFSET_MM * 0.4];

  addDimLine(group, frame, p0, dimA, dimensionId);
  addDimLine(group, frame, p1, dimB, dimensionId);
  addDimLine(group, frame, dimA, dimB, dimensionId);
  addFilledArrowhead(group, frame, dimA, ux, uy, dimensionId);
  addFilledArrowhead(group, frame, dimB, -ux, -uy, dimensionId);

  const label = formatDimensionText("diameter", "diameter", valueMm);
  renderDimensionText(
    group,
    frame,
    center[0] + nx * (DIM_OFFSET_MM * 0.4 + 6),
    center[1] + ny * (DIM_OFFSET_MM * 0.4 + 6),
    label,
    dimensionId
  );
}

export function renderSketchDimensions(
  group: THREE.Group,
  frame: SketchPlaneFrame,
  sketch: SketchRecord | null,
  _style: SketchDimensionStyle
): void {
  for (const dimension of sketch?.dimensions ?? []) {
    const id = String(dimension.id ?? "");
    const refs = (dimension.entityIds as string[]) ?? [];
    const entity = sketch?.entities.find((e) => String(e.id) === refs[0]);
    if (!entity) continue;
    const valueMm = Number(dimension.valueMm ?? 0);
    const dimKind = String(dimension.kind ?? "linear");
    const parameter = String(dimension.parameter ?? "");
    const kind = String(entity.kind);

    if (kind === "line" || kind === "centerline") {
      const from = entity.from as number[];
      const to = entity.to as number[];
      const mid: [number, number] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
      renderLinearDimension(
        group,
        frame,
        [from[0], from[1]],
        [to[0], to[1]],
        valueMm,
        dimKind,
        parameter || "length",
        id,
        mid
      );
      continue;
    }

    if (kind === "rectangle") {
      const center = (entity.center as number[]) ?? [0, 0];
      const w = Number(entity.widthMm ?? 10);
      const h = Number(entity.heightMm ?? 10);
      const cx = center[0];
      const cy = center[1];
      if (parameter === "height") {
        renderLinearDimension(
          group,
          frame,
          [cx + w / 2, cy - h / 2],
          [cx + w / 2, cy + h / 2],
          valueMm,
          dimKind,
          "height",
          id,
          [cx, cy]
        );
      } else {
        renderLinearDimension(
          group,
          frame,
          [cx - w / 2, cy + h / 2],
          [cx + w / 2, cy + h / 2],
          valueMm,
          dimKind,
          parameter || "width",
          id,
          [cx, cy]
        );
      }
      continue;
    }

    if (kind === "circle") {
      const center = (entity.center as number[]) ?? [0, 0];
      const r = Number(entity.radiusMm ?? 5);
      if (dimKind === "diameter" || parameter === "diameter") {
        renderDiameterDimension(group, frame, [center[0], center[1]], r, valueMm, id, 0);
      } else {
        renderRadialDimension(
          group,
          frame,
          [center[0], center[1]],
          r,
          valueMm,
          parameter || "radius",
          id,
          0
        );
      }
    }
  }
}
