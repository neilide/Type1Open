import { isDefaultPlaneId } from "./treeContextMenuController";
import { isRealTopologyFacePick, type TopologyPick } from "./topologyPickController";

import type { PendingDimensionTarget } from "../sketch/sketchConstrainRegistry";
import type { SketchPointer } from "./sketchCommandController";
import type { SnapTarget } from "../sketch/types";
import type { SketchPreviewSegment } from "../sketch/types";

export type SketchModeState = "idle" | "planePick" | "editing2d" | "editing3d";

export type DefaultPlaneId = "front_plane" | "top_plane" | "right_plane";

export interface SketchPlaneRef {
  kind: "front" | "top" | "right" | "custom" | "xy" | "yz" | "zx";
  origin?: [number, number, number];
  normal?: [number, number, number];
  /** In-plane X axis (local U). When set, locks sketch UV to world coordinates across rebuilds. */
  xAxis?: [number, number, number];
}

export interface SketchRecord {
  id: string;
  name?: string;
  semanticName?: string;
  sketchType: "2d" | "3d" | "3d_on_plane" | "layout" | "derived" | "block";
  support: { kind: string; planeId?: string; datumId?: string; faceId?: string };
  plane?: SketchPlaneRef;
  entities: Array<Record<string, unknown>>;
  relations?: Array<Record<string, unknown>>;
  dimensions?: Array<Record<string, unknown>>;
  constraints?: Array<Record<string, unknown>>;
  derivedFrom?: { sourceSketchId: string; transform?: Record<string, unknown> };
  blockDefinitions?: Array<Record<string, unknown>>;
  blockInstances?: Array<Record<string, unknown>>;
  sharedByFeatures?: string[];
  /**
   * History anchor: id of the last feature in operations[] when this sketch
   * was created (null = created before any feature). Keeps unconsumed
   * sketches at their chronological spot in the feature tree.
   */
  afterFeatureId?: string | null;
  visibility?: boolean;
  suppressed?: boolean;
  status?: "under_defined" | "fully_defined" | "over_defined" | "invalid";
  dofRemaining?: number;
}

export interface SketchModeContext {
  mode: SketchModeState;
  activeSketchId: string | null;
  activePlaneId: DefaultPlaneId | string | null;
  activeToolId: string | null;
  activeToolVariant: string | null;
  toolVariants: Record<string, string>;
  normalToLocked: boolean;
  gridEnabled: boolean;
  snapEnabled: boolean;
  active3dPlane: "xy" | "yz" | "zx";
  showConfirmationCorner: boolean;
  inferenceGlyph: string | null;
  sketchStatus: "under_defined" | "fully_defined" | "over_defined" | "invalid";
  dofRemaining: number;
  diagnostics: string[];
  draftPreview: SketchPointer[];
  cursorUv: SketchPointer | null;
  previewKind: string;
  previewGeometry: SketchPreviewSegment[];
  selectedEntityIds: string[];
  hoverEntityId: string | null;
  activeHandleId: string | null;
  snapCandidate: SnapTarget | null;
  pendingDimension: PendingDimensionTarget | null;
  pendingRelationKind: string | null;
  lastDimensionId: string | null;
}

export const INITIAL_SKETCH_CONTEXT: SketchModeContext = {
  mode: "idle",
  activeSketchId: null,
  activePlaneId: null,
  activeToolId: null,
  activeToolVariant: null,
  toolVariants: {},
  normalToLocked: false,
  gridEnabled: true,
  snapEnabled: true,
  active3dPlane: "xy",
  showConfirmationCorner: false,
  inferenceGlyph: null,
  sketchStatus: "under_defined",
  dofRemaining: 0,
  diagnostics: [],
  draftPreview: [],
  cursorUv: null,
  previewKind: "none",
  previewGeometry: [],
  selectedEntityIds: [],
  hoverEntityId: null,
  activeHandleId: null,
  snapCandidate: null,
  pendingDimension: null,
  pendingRelationKind: null,
  lastDimensionId: null,
};

export function planeIdToRef(planeId: DefaultPlaneId | string): SketchPlaneRef {
  if (planeId === "front_plane") return { kind: "front" };
  if (planeId === "top_plane") return { kind: "top" };
  if (planeId === "right_plane") return { kind: "right" };
  return { kind: "custom" };
}

export function nextSketchId(sketches: SketchRecord[]): string {
  const existing = new Set(sketches.map((s) => s.id));
  let index = sketches.length + 1;
  while (existing.has(`sketch_${index}`)) index += 1;
  return `sketch_${index}`;
}

export function resolveSketchSupportPlane(
  selectedNodeId: string | null,
  activePick: TopologyPick | null
): string | null {
  if (isRealTopologyFacePick(activePick)) {
    return activePick.id;
  }
  if (selectedNodeId && isDefaultPlaneId(selectedNodeId)) {
    return selectedNodeId;
  }
  return null;
}

export function formatSketchPlaneLabel(planeId: string | null | undefined): string | null {
  if (!planeId) return null;
  if (planeId === "front_plane") return "Front Plane";
  if (planeId === "top_plane") return "Top Plane";
  if (planeId === "right_plane") return "Right Plane";
  if (planeId.startsWith("face_")) return "Face";
  return planeId.replace(/_/g, " ");
}

const SKETCH_POINTER_TOOL_IDS = new Set([
  "sketch.line",
  "sketch.centerline",
  "sketch.rectangle",
  "sketch.circle",
  "sketch.arc",
  "sketch.polygon",
  "sketch.ellipse",
  "sketch.slot",
  "sketch.point",
  "sketch.text",
  "sketch.spline",
  "sketch.trim",
  "sketch.extend",
  "sketch.offset",
  "sketch.mirror",
  "sketch.fillet",
  "sketch.move",
]);

export function isSketchConstrainTool(toolId: string | null | undefined): boolean {
  return toolId === "sketch.smart_dimension" || toolId === "sketch.relations";
}

export function isSketchPointerTool(toolId: string | null | undefined): boolean {
  return toolId != null && SKETCH_POINTER_TOOL_IDS.has(toolId);
}

export function isSketchEditingMode(mode: SketchModeState): boolean {
  return mode === "editing2d" || mode === "editing3d";
}

export function createEmptySketch(planeId: DefaultPlaneId | string, sketchType: SketchRecord["sketchType"] = "2d"): SketchRecord {
  const id = `sketch_${Date.now()}`;
  const onDefaultPlane = isDefaultPlaneId(planeId);
  return {
    id,
    name: `Sketch${id.split("_").pop()}`,
    sketchType,
    support: onDefaultPlane ? { kind: "default_plane", planeId } : { kind: "planar_face", faceId: planeId },
    plane: onDefaultPlane ? planeIdToRef(planeId as DefaultPlaneId) : { kind: "custom" },
    entities: [],
    relations: [],
    dimensions: [],
    visibility: true,
    suppressed: false,
    status: "under_defined",
    dofRemaining: 0
  };
}

export function getSketchesFromDocument(document: Record<string, unknown> | null): SketchRecord[] {
  if (!document) return [];
  return ((document.sketches as SketchRecord[]) ?? []).map((s) => ({
    ...s,
    entities: s.entities ?? [],
    relations: s.relations ?? s.constraints ?? [],
    dimensions: s.dimensions ?? []
  }));
}

export function upsertSketchInDocument(
  document: Record<string, unknown>,
  sketch: SketchRecord
): Record<string, unknown> {
  const next = structuredClone(document);
  const sketches = (next.sketches as SketchRecord[]) ?? [];
  const index = sketches.findIndex((s) => s.id === sketch.id);
  if (index >= 0) sketches[index] = sketch;
  else sketches.push(sketch);
  next.sketches = sketches;
  return next;
}

export function removeSketchFromDocument(document: Record<string, unknown>, sketchId: string): Record<string, unknown> {
  const next = structuredClone(document);
  next.sketches = ((next.sketches as SketchRecord[]) ?? []).filter((s) => s.id !== sketchId);
  return next;
}

export function deriveSketchFromSource(
  document: Record<string, unknown>,
  sourceSketchId: string,
  targetPlaneId: string
): SketchRecord | null {
  const source = getSketchesFromDocument(document).find((s) => s.id === sourceSketchId);
  if (!source) return null;
  const derived: SketchRecord = {
    ...structuredClone(source),
    id: `derived_${Date.now()}`,
    name: `${source.name ?? source.id} Derived`,
    sketchType: "derived",
    derivedFrom: { sourceSketchId },
    support: { kind: "default_plane", planeId: targetPlaneId },
    plane: planeIdToRef(targetPlaneId as DefaultPlaneId)
  };
  return derived;
}

export function cycle3dPlane(current: "xy" | "yz" | "zx"): "xy" | "yz" | "zx" {
  if (current === "xy") return "yz";
  if (current === "yz") return "zx";
  return "xy";
}
