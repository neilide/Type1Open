import type { SketchPointer } from "../controllers/sketchCommandController";
import type { SketchRecord } from "../controllers/sketchModeController";

export type SketchPreviewKind =
  | "none"
  | "line"
  | "centerline"
  | "rectangle"
  | "circle"
  | "arc"
  | "polygon"
  | "ellipse"
  | "slot"
  | "spline"
  | "point"
  | "text";

export type SketchPreviewSegmentKind = "line" | "loop" | "circle" | "arc" | "crosshair" | "point";

export interface SketchPreviewSegment {
  kind: SketchPreviewSegmentKind;
  points: Array<[number, number]>;
  center?: [number, number];
  radius?: number;
  startAngle?: number;
  endAngle?: number;
  closed?: boolean;
}

export type SnapKind =
  | "origin"
  | "grid"
  | "endpoint"
  | "midpoint"
  | "center"
  | "quadrant"
  | "intersection";

export interface SnapTarget {
  kind: SnapKind;
  x: number;
  y: number;
  entityId?: string;
  label?: string;
}

export type HandleKind = "endpoint" | "midpoint" | "center" | "radius" | "corner";

export interface SketchHandleDef {
  id: string;
  entityId: string;
  kind: HandleKind;
  x: number;
  y: number;
}

export interface ToolVariantDef {
  id: string;
  label: string;
}

export interface SketchToolDef {
  toolId: string;
  previewKind: SketchPreviewKind;
  variants: ToolVariantDef[];
  defaultVariant: string;
  /** Number of clicks to commit (Infinity = chain until Esc/dblclick). */
  clickSteps: number | "chain" | "multi";
  /** For multi-click tools, how many points before commit. */
  commitAt?: number;
  isOneShot?: boolean;
}

export interface ToolCommitContext {
  sketch: SketchRecord;
  points: SketchPointer[];
  variant: string;
  construction?: boolean;
}

export interface PreviewBuildInput {
  toolId: string;
  variant: string;
  draft: SketchPointer[];
  cursor: SketchPointer | null;
  construction?: boolean;
}
