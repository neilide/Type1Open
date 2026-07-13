import type { StudioDocument } from "../ModelingStudioApp";
import { getOperations } from "./featureModeController";

/**
 * Chronological feature-manager history (SolidWorks-style):
 * - operations[] order is the build history, including datum planes
 * - sketches consumed by a feature (absorbedSketchId / profileRef / pathRef /
 *   profileRefs) nest under the first feature that consumes them
 * - unconsumed sketches stay top-level, anchored after the feature that was
 *   last in history when they were created (`afterFeatureId`)
 */

export interface HistorySketchNode {
  id: string;
  label: string;
  kind: "sketch" | "sketch_3d" | "derived_sketch";
  badge?: "pass" | "warn" | "fail";
}

export interface HistoryEntry {
  type: "feature" | "sketch";
  id: string;
  label: string;
  kind: string;
  /** Index into document.operations[] (features only). */
  opIndex?: number;
  rolledBack: boolean;
  childSketches: HistorySketchNode[];
  badge?: "pass" | "warn" | "fail";
}

function sketchNode(sketch: Record<string, unknown>): HistorySketchNode {
  return {
    id: String(sketch.id),
    label: String(sketch.name ?? sketch.id),
    kind:
      sketch.sketchType === "derived"
        ? "derived_sketch"
        : sketch.sketchType === "3d"
          ? "sketch_3d"
          : "sketch",
    badge:
      sketch.status === "fully_defined"
        ? "pass"
        : sketch.status === "over_defined"
          ? "fail"
          : "warn",
  };
}

/** Sketch ids consumed by one operation, in reference order. */
export function consumedSketchIds(operation: Record<string, unknown>): string[] {
  const ids: string[] = [];
  const push = (value: unknown): void => {
    if (typeof value === "string" && value.length > 0 && !ids.includes(value)) ids.push(value);
  };
  push(operation.absorbedSketchId);
  push(operation.profileRef);
  if (Array.isArray(operation.profileRefs)) operation.profileRefs.forEach(push);
  push(operation.pathRef);
  return ids;
}

export function getRollbackIndex(document: StudioDocument): number | null {
  const value = (document as Record<string, unknown> | null)?.rollbackIndex;
  return typeof value === "number" && Number.isInteger(value) ? value : null;
}

export function isOpIndexRolledBack(rollbackIndex: number | null, opIndex: number): boolean {
  return rollbackIndex != null && opIndex > rollbackIndex;
}

/** Operation ids suppressed by the current rollback bar position. */
export function rolledBackOperationIds(document: StudioDocument): Set<string> {
  const rollbackIndex = getRollbackIndex(document);
  const ids = new Set<string>();
  if (rollbackIndex == null) return ids;
  getOperations(document).forEach((op, index) => {
    if (index > rollbackIndex) ids.add(String(op.id));
  });
  return ids;
}

export function buildHistoryEntries(document: StudioDocument): HistoryEntry[] {
  const operations = getOperations(document);
  const sketches = ((document?.sketches ?? []) as Array<Record<string, unknown>>).filter(Boolean);
  const rollbackIndex = getRollbackIndex(document);

  const sketchById = new Map(sketches.map((sketch) => [String(sketch.id), sketch]));
  const claimed = new Set<string>();

  const featureEntries = operations.map((operation, opIndex): HistoryEntry => {
    const children: HistorySketchNode[] = [];
    for (const sketchId of consumedSketchIds(operation)) {
      const sketch = sketchById.get(sketchId);
      if (!sketch || claimed.has(sketchId)) continue;
      claimed.add(sketchId);
      children.push(sketchNode(sketch));
    }
    const opKind = String(operation.op);
    return {
      type: "feature",
      id: String(operation.id),
      label: `${String(operation.name ?? operation.id)} (${opKind})`,
      kind: opKind === "datum_plane" ? "user_datum_plane" : "feature",
      opIndex,
      rolledBack: isOpIndexRolledBack(rollbackIndex, opIndex),
      childSketches: children,
    };
  });

  // Unconsumed sketches anchored by afterFeatureId:
  //   null  -> before the first feature (created on an empty part)
  //   id    -> right after that feature
  //   missing/unknown id -> end of history
  const leadingSketches: HistoryEntry[] = [];
  const trailingSketches: HistoryEntry[] = [];
  const afterFeature = new Map<string, HistoryEntry[]>();
  const opIds = new Set(operations.map((op) => String(op.id)));

  for (const sketch of sketches) {
    const sketchId = String(sketch.id);
    if (claimed.has(sketchId)) continue;
    const node = sketchNode(sketch);
    const entry: HistoryEntry = {
      type: "sketch",
      id: node.id,
      label: node.label,
      kind: node.kind,
      rolledBack: false,
      childSketches: [],
      badge: node.badge,
    };
    const anchor = (sketch as Record<string, unknown>).afterFeatureId;
    if (anchor === null) {
      leadingSketches.push(entry);
    } else if (typeof anchor === "string" && opIds.has(anchor)) {
      const bucket = afterFeature.get(anchor) ?? [];
      bucket.push(entry);
      afterFeature.set(anchor, bucket);
    } else {
      trailingSketches.push(entry);
    }
  }

  const history: HistoryEntry[] = [...leadingSketches];
  for (const feature of featureEntries) {
    history.push(feature);
    const anchored = afterFeature.get(feature.id);
    if (anchored) history.push(...anchored);
  }
  history.push(...trailingSketches);
  return history;
}

/** Id of the last operation currently in history (anchor for new sketches). */
export function lastFeatureAnchorId(document: StudioDocument): string | null {
  const operations = getOperations(document);
  if (!operations.length) return null;
  return String(operations[operations.length - 1].id);
}

const ROOT_DATUM_NODE_IDS = new Set(["origin", "front_plane", "top_plane", "right_plane"]);

/** Resolve feature-manager node kind for keyboard/context actions. */
export function resolveTreeNodeKind(document: StudioDocument, nodeId: string): string | null {
  if (!nodeId) return null;
  if (ROOT_DATUM_NODE_IDS.has(nodeId)) return "datum";
  if (!document) return null;

  for (const entry of buildHistoryEntries(document)) {
    if (entry.id === nodeId) return entry.kind;
    for (const child of entry.childSketches) {
      if (child.id === nodeId) return child.kind;
    }
  }

  const materialName = String((document.material as Record<string, unknown> | undefined)?.name ?? "").trim();
  if (nodeId === "material" || (materialName && nodeId === `material_${materialName}`)) return "material";

  return null;
}
