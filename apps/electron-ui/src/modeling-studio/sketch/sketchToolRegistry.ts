import type { SketchRecord } from "../controllers/sketchModeController";
import type { SketchPointer } from "../controllers/sketchCommandController";
import {
  commitArc3Point,
  commitArcCenterpoint,
  commitCircle,
  commitCircle3Point,
  commitCircleDiameter,
  commitEllipse,
  commitLine,
  commitPoint,
  commitPolygon,
  commitRectangle,
  commitRectangle3Point,
  commitRectangleCenter,
  commitSlot,
  commitSlotCenterpoint,
  commitSpline,
  commitText,
} from "../controllers/sketchCommandController";
import type { SketchToolDef, ToolCommitContext } from "./types";

export const SKETCH_TOOL_REGISTRY: Record<string, SketchToolDef> = {
  "sketch.line": {
    toolId: "sketch.line",
    previewKind: "line",
    variants: [{ id: "standard", label: "Line" }],
    defaultVariant: "standard",
    clickSteps: "chain",
  },
  "sketch.centerline": {
    toolId: "sketch.centerline",
    previewKind: "centerline",
    variants: [{ id: "standard", label: "Centerline" }],
    defaultVariant: "standard",
    clickSteps: "chain",
  },
  "sketch.rectangle": {
    toolId: "sketch.rectangle",
    previewKind: "rectangle",
    variants: [
      { id: "corner", label: "Corner Rectangle" },
      { id: "center", label: "Center Rectangle" },
      { id: "3_point_corner", label: "3 Point Corner" },
      { id: "3_point_center", label: "3 Point Center" },
    ],
    defaultVariant: "corner",
    clickSteps: 2,
    commitAt: 2,
  },
  "sketch.circle": {
    toolId: "sketch.circle",
    previewKind: "circle",
    variants: [
      { id: "center_radius", label: "Centerpoint Circle" },
      { id: "diameter", label: "Perimeter Circle" },
      { id: "3_point", label: "3 Point Circle" },
    ],
    defaultVariant: "center_radius",
    clickSteps: 2,
    commitAt: 2,
  },
  "sketch.arc": {
    toolId: "sketch.arc",
    previewKind: "arc",
    variants: [
      { id: "3_point", label: "3 Point Arc" },
      { id: "centerpoint", label: "Centerpoint Arc" },
      { id: "tangent", label: "Tangent Arc" },
    ],
    defaultVariant: "3_point",
    clickSteps: "multi",
    commitAt: 3,
  },
  "sketch.polygon": {
    toolId: "sketch.polygon",
    previewKind: "polygon",
    variants: [{ id: "inscribed", label: "Inscribed Polygon" }],
    defaultVariant: "inscribed",
    clickSteps: 2,
  },
  "sketch.ellipse": {
    toolId: "sketch.ellipse",
    previewKind: "ellipse",
    variants: [{ id: "center", label: "Ellipse" }],
    defaultVariant: "center",
    clickSteps: 2,
  },
  "sketch.slot": {
    toolId: "sketch.slot",
    previewKind: "slot",
    variants: [
      { id: "straight", label: "Straight Slot" },
      { id: "centerpoint", label: "Centerpoint Straight Slot" },
    ],
    defaultVariant: "straight",
    clickSteps: 2,
  },
  "sketch.point": {
    toolId: "sketch.point",
    previewKind: "point",
    variants: [{ id: "standard", label: "Point" }],
    defaultVariant: "standard",
    clickSteps: 1,
    isOneShot: true,
  },
  "sketch.text": {
    toolId: "sketch.text",
    previewKind: "text",
    variants: [{ id: "standard", label: "Text" }],
    defaultVariant: "standard",
    clickSteps: 1,
    isOneShot: true,
  },
  "sketch.spline": {
    toolId: "sketch.spline",
    previewKind: "spline",
    variants: [{ id: "standard", label: "Spline" }],
    defaultVariant: "standard",
    clickSteps: "multi",
  },
};

export function getToolDef(toolId: string | null | undefined): SketchToolDef | null {
  if (!toolId) return null;
  return SKETCH_TOOL_REGISTRY[toolId] ?? null;
}

export function resolveToolVariant(toolId: string, stored: Record<string, string>): string {
  const def = getToolDef(toolId);
  if (!def) return "standard";
  return stored[toolId] ?? def.defaultVariant;
}

export function clicksToCommit(toolId: string, variant: string): number {
  const def = getToolDef(toolId);
  if (!def) return 2;
  if (def.isOneShot) return 1;
  if (variant.startsWith("3_point")) return 3;
  if (variant === "centerpoint" && toolId === "sketch.arc") return 3;
  if (def.commitAt) return def.commitAt;
  if (def.clickSteps === "chain" || def.clickSteps === "multi") return 2;
  return typeof def.clickSteps === "number" ? def.clickSteps : 2;
}

export function shouldChainAfterCommit(toolId: string): boolean {
  const def = getToolDef(toolId);
  return def?.clickSteps === "chain";
}

export interface ToolCommitContextWithId extends ToolCommitContext {
  toolId: string;
}

export function commitSketchToolById(ctx: ToolCommitContextWithId): SketchRecord {
  const { sketch, points, variant, toolId } = ctx;
  const p = points;

  if (toolId === "sketch.line") return commitLine(sketch, p[0], p[1], false);
  if (toolId === "sketch.centerline") return commitLine(sketch, p[0], p[1], true);
  if (toolId === "sketch.rectangle") {
    if (variant === "center") return commitRectangleCenter(sketch, p[0], p[1]);
    if (variant.startsWith("3_point") && p.length >= 3) return commitRectangle3Point(sketch, p[0], p[1], p[2], variant);
    return commitRectangle(sketch, p[0], p[1], variant);
  }
  if (toolId === "sketch.circle") {
    if (variant === "diameter") return commitCircleDiameter(sketch, p[0], p[1]);
    if (variant === "3_point" && p.length >= 3) return commitCircle3Point(sketch, p[0], p[1], p[2]);
    return commitCircle(sketch, p[0], p[1], variant);
  }
  if (toolId === "sketch.arc") {
    if (variant === "centerpoint" && p.length >= 3) return commitArcCenterpoint(sketch, p[0], p[1], p[2]);
    if (p.length >= 3) return commitArc3Point(sketch, p[0], p[1], p[2], variant);
    return sketch;
  }
  if (toolId === "sketch.polygon") {
    const radius = Math.hypot(p[1].x - p[0].x, p[1].y - p[0].y);
    return commitPolygon(sketch, p[0], radius);
  }
  if (toolId === "sketch.ellipse") return commitEllipse(sketch, p[0], p[1]);
  if (toolId === "sketch.slot") {
    if (variant === "centerpoint") return commitSlotCenterpoint(sketch, p[0], p[1]);
    return commitSlot(sketch, p[0], p[1], variant);
  }
  if (toolId === "sketch.point") return commitPoint(sketch, p[0]);
  if (toolId === "sketch.text") return commitText(sketch, p[0], "A");
  if (toolId === "sketch.spline") return commitSpline(sketch, p);
  return sketch;
}

export function entityUvPoints(entity: Record<string, unknown>): Array<[number, number]> {
  const kind = String(entity.kind);
  if (kind === "line" || kind === "centerline") {
    const from = entity.from as number[];
    const to = entity.to as number[];
    return [
      [from[0], from[1]],
      [to[0], to[1]],
    ];
  }
  if (kind === "rectangle" || kind === "circle" || kind === "polygon" || kind === "ellipse" || kind === "slot") {
    const center = (entity.center as number[]) ?? [0, 0];
    return [[center[0], center[1]]];
  }
  if (kind === "arc") {
    const start = entity.start as number[] | undefined;
    const end = entity.end as number[] | undefined;
    const center = entity.center as number[] | undefined;
    const pts: Array<[number, number]> = [];
    if (start) pts.push([start[0], start[1]]);
    if (end) pts.push([end[0], end[1]]);
    if (center) pts.push([center[0], center[1]]);
    return pts;
  }
  if (kind === "point" || kind === "text") {
    const pos = (entity.position as number[]) ?? [0, 0];
    return [[pos[0], pos[1]]];
  }
  if (kind === "spline") {
    return ((entity.controlPoints as number[][]) ?? []).map((p) => [p[0], p[1]] as [number, number]);
  }
  return [];
}
