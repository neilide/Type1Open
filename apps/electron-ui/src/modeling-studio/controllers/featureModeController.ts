export type FeatureModeState = "idle" | "pendingSketch" | "commandActive" | "preview" | "rollback";

export type FeatureOpKind =
  | "sketch_extrude"
  | "sketch_extrude_cut"
  | "sketch_revolve"
  | "sketch_revolve_cut"
  | "sketch_sweep"
  | "sketch_sweep_cut"
  | "loft"
  | "loft_cut"
  | "fillet"
  | "chamfer"
  | "shell"
  | "draft"
  | "rib"
  | "simple_hole"
  | "hole_wizard"
  | "wrap"
  | "linear_pattern"
  | "circular_pattern_3d"
  | "mirror"
  | "boolean_union"
  | "boolean_subtract"
  | "boolean_intersect"
  | "split_bodies"
  | "move_copy_body"
  | "datum_plane"
  | "datum_axis"
  | "datum_point"
  | "surface_extrude"
  | "thicken"
  | "knit_surface"
  | "cut_with_surface"
  | "move_face"
  | "delete_face"
  | "replace_face"
  | "scale"
  | "import_frozen_body";

export type EndCondition = "blind" | "through_all" | "up_to_vertex" | "up_to_surface" | "up_to_body" | "mid_plane";

export interface FeatureDraft {
  id: string;
  name: string;
  op: string;
  profileRef?: string;
  pathRef?: string;
  profileRefs?: string[];
  depthMm?: number;
  extentDeg?: number;
  radiusMm?: number;
  distanceMm?: number;
  thicknessMm?: number;
  boolean?: "add" | "cut";
  symmetric?: boolean;
  flipSideToCut?: boolean;
  endCondition?: EndCondition;
  mergeBodies?: boolean;
  bodyScope?: string[];
  absorbedSketchId?: string;
  faceRef?: string;
  edgeRef?: string;
  targetOpId?: string;
  referencePlaneId?: string;
  offsetMm?: number;
  count?: number;
  spacingMm?: number;
  draftAngleDeg?: number;
  status?: "ok" | "warning" | "error";
}

export interface FeatureModeContext {
  mode: FeatureModeState;
  activeToolId: string | null;
  activeFeatureId: string | null;
  draft: FeatureDraft | null;
  /** Profile feature deferred until the user exits sketch edit (SKETCH_UI_SPEC §4.1.D). */
  pendingToolId: string | null;
  pendingFaceRef: string | null;
  rollbackIndex: number | null;
  /** Rollback position saved before entering edit-feature (restored on cancel). */
  preEditRollbackIndex: number | null;
  /** True when editing an existing history row (solid should regress to preview-only). */
  isEditingExistingFeature: boolean;
  showConfirmationCorner: boolean;
  diagnostics: string[];
  previewReady: boolean;
}

export const INITIAL_FEATURE_CONTEXT: FeatureModeContext = {
  mode: "idle",
  activeToolId: null,
  activeFeatureId: null,
  draft: null,
  pendingToolId: null,
  pendingFaceRef: null,
  rollbackIndex: null,
  preEditRollbackIndex: null,
  isEditingExistingFeature: false,
  showConfirmationCorner: false,
  diagnostics: [],
  previewReady: false,
};

import { STUDIO_PLUGIN_TO_OP } from "../../lib/modelingStudioBridge/studioPluginMap.js";

/** @deprecated Import STUDIO_PLUGIN_TO_OP from modelingStudioBridge for MCP sync. */
export const PLUGIN_TO_OP: Record<string, { op: string; boolean?: "add" | "cut"; label: string }> =
  STUDIO_PLUGIN_TO_OP;

export function nextFeatureId(operations: Array<Record<string, unknown>>): string {
  const existing = new Set(operations.map((o) => String(o.id)));
  let i = operations.length + 1;
  while (existing.has(`feature_${i}`)) i += 1;
  return `feature_${i}`;
}

export function getOperations(document: Record<string, unknown> | null): Array<Record<string, unknown>> {
  if (!document) return [];
  return ((document.operations ?? document.features) as Array<Record<string, unknown>>) ?? [];
}

export function upsertOperation(document: Record<string, unknown>, op: Record<string, unknown>): Record<string, unknown> {
  const next = structuredClone(document);
  const ops = getOperations(next);
  const idx = ops.findIndex((o) => o.id === op.id);
  if (idx >= 0) ops[idx] = op;
  else ops.push(op);
  next.operations = ops;
  next.features = ops;
  return next;
}

export function removeOperation(document: Record<string, unknown>, opId: string): Record<string, unknown> {
  const next = structuredClone(document);
  const ops = getOperations(next).filter((o) => o.id !== opId);
  next.operations = ops;
  next.features = ops;
  return next;
}

/**
 * Persist the rollback bar position in the document (SolidWorks-style: part of
 * the saved model state). `null` clears it (bar fully forward). The geometry
 * kernel suppresses every operation after this index during rebuild.
 */
export function applyRollbackIndex(
  document: Record<string, unknown>,
  rollbackIndex: number | null
): Record<string, unknown> {
  const next = structuredClone(document);
  if (rollbackIndex == null) delete next.rollbackIndex;
  else next.rollbackIndex = rollbackIndex;
  return next;
}

/** Roll back to just before `featureId` so its solid is suppressed during edit preview. */
export function rollbackIndexForFeatureEdit(
  document: Record<string, unknown>,
  featureId: string
): number | null {
  const opIndex = getOperations(document).findIndex((operation) => String(operation.id) === featureId);
  if (opIndex < 0) return null;
  return opIndex - 1;
}

const PROFILE_SKETCH_OPS = new Set(["sketch_extrude", "sketch_revolve", "sketch_sweep"]);

export function featureOpNeedsProfileSketch(op: string): boolean {
  return PROFILE_SKETCH_OPS.has(op);
}

export function featurePluginNeedsProfileSketch(pluginId: string): boolean {
  const mapping = PLUGIN_TO_OP[pluginId];
  return mapping != null && featureOpNeedsProfileSketch(mapping.op);
}

/** Prefer the sketch being edited, then a sketch selected in the FeatureManager tree. */
export function resolveProfileSketchId(
  document: Record<string, unknown> | null,
  activeSketchId: string | null,
  selectedNodeId: string | null
): string | null {
  if (activeSketchId) return activeSketchId;
  if (!document || !selectedNodeId) return null;
  const sketches = (document.sketches as Array<{ id: string }>) ?? [];
  return sketches.some((sketch) => sketch.id === selectedNodeId) ? selectedNodeId : null;
}

export function operationReferencesSketch(operation: Record<string, unknown>, sketchId: string): boolean {
  if (String(operation.profileRef ?? "") === sketchId) return true;
  if (String(operation.absorbedSketchId ?? "") === sketchId) return true;
  if (String(operation.pathRef ?? "") === sketchId) return true;
  const profileRefs = operation.profileRefs as string[] | undefined;
  return Array.isArray(profileRefs) && profileRefs.includes(sketchId);
}

/** Remove a sketch and any features that consume it. */
export function removeSketchAndDependentOperations(
  document: Record<string, unknown>,
  sketchId: string
): Record<string, unknown> {
  const sketches = ((document.sketches as Array<Record<string, unknown>>) ?? []).filter(
    (sketch) => String(sketch.id) !== sketchId
  );
  const operations = getOperations(document).filter(
    (operation) => !operationReferencesSketch(operation, sketchId)
  );
  return { ...document, sketches, operations, features: operations };
}

export function defaultDraftForPlugin(pluginId: string, operations: Array<Record<string, unknown>>): FeatureDraft | null {
  const mapping = PLUGIN_TO_OP[pluginId];
  if (!mapping) return null;
  const id = nextFeatureId(operations);
  return {
    id,
    name: `${mapping.label} ${id.split("_").pop()}`,
    op: mapping.op,
    boolean: mapping.boolean ?? "add",
    depthMm: 10,
    extentDeg: 360,
    radiusMm: 2,
    distanceMm: 2,
    thicknessMm: 2,
    endCondition: "blind",
    mergeBodies: true,
    symmetric: false,
    flipSideToCut: false,
    count: 2,
    spacingMm: 20,
    draftAngleDeg: 3,
    status: "ok",
  };
}

/**
 * Draft fields serialized per op kind. Drafts carry defaults for every command
 * (depthMm, extentDeg, …); writing them all breaks strict Part IR validation,
 * so only the fields that belong to the op are persisted. Ops missing here
 * keep the permissive legacy serialization.
 */
const OP_SERIALIZED_FIELDS: Record<string, ReadonlyArray<keyof FeatureDraft>> = {
  sketch_extrude: ["profileRef", "depthMm", "boolean", "symmetric", "endCondition", "mergeBodies", "flipSideToCut", "absorbedSketchId", "faceRef"],
  sketch_revolve: ["profileRef", "extentDeg", "boolean", "absorbedSketchId"],
  sketch_sweep: ["profileRef", "pathRef", "boolean", "absorbedSketchId"],
  loft: ["profileRefs", "boolean"],
  shell: ["thicknessMm"],
  fillet: ["radiusMm", "edgeRef"],
  chamfer: ["distanceMm", "edgeRef"],
  linear_pattern: ["targetOpId", "spacingMm", "count"],
  circular_pattern_3d: ["targetOpId", "count"],
  mirror: ["targetOpId"],
  datum_plane: ["referencePlaneId", "offsetMm", "distanceMm"],
};

export function draftToOperation(draft: FeatureDraft): Record<string, unknown> {
  const op: Record<string, unknown> = {
    id: draft.id,
    name: draft.name,
    op: draft.op,
  };
  const allowedKeys = OP_SERIALIZED_FIELDS[draft.op];
  const setIfPresent = (key: keyof FeatureDraft): void => {
    const value = draft[key];
    if (value == null) return;
    if (typeof value === "string" && value.length === 0) return;
    op[key] = value;
  };
  if (allowedKeys) {
    allowedKeys.forEach(setIfPresent);
    return op;
  }
  ([
    "profileRef",
    "pathRef",
    "profileRefs",
    "depthMm",
    "extentDeg",
    "radiusMm",
    "distanceMm",
    "thicknessMm",
    "boolean",
    "symmetric",
    "flipSideToCut",
    "endCondition",
    "mergeBodies",
    "bodyScope",
    "absorbedSketchId",
    "faceRef",
    "edgeRef",
    "targetOpId",
    "referencePlaneId",
    "offsetMm",
    "count",
    "spacingMm",
    "draftAngleDeg",
  ] as const).forEach(setIfPresent);
  return op;
}
