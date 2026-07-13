import { HANDOFF_CONTRACT_VERSION, PROFILE_SKETCH_OPS, TIER_A_MACRO_OPS } from "./kernelPartOps.js";

export type HandoffMode = "strict" | "studio" | "kernel";

export interface HandoffValidationResult {
  passed: boolean;
  mode: HandoffMode;
  contractVersion: string;
  errors: string[];
  warnings: string[];
  normalized: boolean;
}

export function getOperations(document: Record<string, unknown>): Array<Record<string, unknown>> {
  return ((document.operations ?? document.features) as Array<Record<string, unknown>>) ?? [];
}

export function getSketches(document: Record<string, unknown>): Array<Record<string, unknown>> {
  return (document.sketches as Array<Record<string, unknown>>) ?? [];
}

function consumedSketchIds(operation: Record<string, unknown>): string[] {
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

function sketchHasEntities(sketch: Record<string, unknown>): boolean {
  const entities = sketch.entities as unknown[] | undefined;
  return Array.isArray(entities) && entities.length > 0;
}

/**
 * Apply Studio accept semantics to agent-authored Part IR so tree nesting,
 * kernel profile resolution, and PropertyManager edit paths stay aligned.
 */
export function normalizeStudioHandoff(document: Record<string, unknown>): Record<string, unknown> {
  const next = structuredClone(document) as Record<string, unknown>;
  const operations = getOperations(next);
  next.operations = operations;
  next.features = operations;

  for (const operation of operations) {
    const op = String(operation.op ?? "");
    if (!PROFILE_SKETCH_OPS.has(op)) continue;

    const profileRef = operation.profileRef ?? operation.profile;
    const absorbed = operation.absorbedSketchId;
    if (typeof profileRef === "string" && profileRef.length > 0) {
      if (!absorbed) operation.absorbedSketchId = profileRef;
      if (!operation.profileRef) operation.profileRef = profileRef;
    } else if (typeof absorbed === "string" && absorbed.length > 0) {
      operation.profileRef = absorbed;
    }
  }

  return next;
}

export function validateStudioHandoff(
  document: Record<string, unknown>,
  mode: HandoffMode = "studio",
  options: { requireOperations?: boolean } = {}
): HandoffValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const requireOperations = options.requireOperations ?? true;

  if (!document || typeof document !== "object" || Array.isArray(document)) {
    return {
      passed: false,
      mode,
      contractVersion: HANDOFF_CONTRACT_VERSION,
      errors: ["Document must be a Part IR object."],
      warnings: [],
      normalized: false,
    };
  }

  if (!document.schemaVersion) errors.push("Missing schemaVersion.");
  if (!document.partId) errors.push("Missing partId.");

  const operations = getOperations(document);
  const sketches = getSketches(document);
  const sketchById = new Map(sketches.map((sketch) => [String(sketch.id), sketch]));

  if (requireOperations && operations.length === 0) {
    errors.push("Part IR must include at least one operation or feature for kernel build.");
  }

  for (const operation of operations) {
    const op = String(operation.op ?? "");
    const opId = String(operation.id ?? "(unknown)");

    if (!op) {
      errors.push(`Operation ${opId}: missing op.`);
      continue;
    }

    if (mode === "strict" && TIER_A_MACRO_OPS.has(op)) {
      errors.push(
        `Operation ${opId} (${op}): Tier A domain macro — not Studio handoff–editable. Use sketch_extrude/sketch_revolve with sketches[] instead.`
      );
    }

    if (mode !== "kernel" && PROFILE_SKETCH_OPS.has(op)) {
      const profileRef = operation.profileRef ?? operation.profile;
      if (typeof profileRef !== "string" || profileRef.length === 0) {
        errors.push(`Operation ${opId} (${op}): profileRef is required for Studio handoff.`);
      } else {
        const sketch = sketchById.get(profileRef);
        if (!sketch) {
          errors.push(`Operation ${opId}: profileRef "${profileRef}" does not match any sketch.id.`);
        } else if (!sketchHasEntities(sketch)) {
          errors.push(`Operation ${opId}: sketch "${profileRef}" has no entities.`);
        }
        const absorbed = operation.absorbedSketchId;
        if (absorbed && absorbed !== profileRef) {
          warnings.push(`Operation ${opId}: absorbedSketchId "${absorbed}" differs from profileRef "${profileRef}".`);
        }
        if (!absorbed) {
          warnings.push(`Operation ${opId}: absorbedSketchId missing — will be set on normalize.`);
        }
      }
      if (op === "sketch_sweep" && !operation.pathRef) {
        errors.push(`Operation ${opId} (sketch_sweep): pathRef is required.`);
      }
    }

    if (mode === "strict" && TIER_A_MACRO_OPS.has(op)) {
      continue;
    }
  }

  for (const sketch of sketches) {
    const sketchId = String(sketch.id ?? "");
    if (!sketchId) {
      errors.push("Sketch entry missing id.");
      continue;
    }
    if (!sketch.support) {
      warnings.push(`Sketch ${sketchId}: missing support — Studio may default plane incorrectly.`);
    }
    const consumedBy = operations.filter((operation) => consumedSketchIds(operation).includes(sketchId));
    if (consumedBy.length === 0 && sketchHasEntities(sketch)) {
      warnings.push(`Sketch ${sketchId}: not referenced by any feature (unconsumed).`);
    }
  }

  return {
    passed: errors.length === 0,
    mode,
    contractVersion: HANDOFF_CONTRACT_VERSION,
    errors,
    warnings,
    normalized: false,
  };
}

export function validateAndNormalizeStudioHandoff(
  document: Record<string, unknown>,
  mode: HandoffMode = "studio",
  options: { requireOperations?: boolean } = {}
): { document: Record<string, unknown>; result: HandoffValidationResult } {
  const normalized = normalizeStudioHandoff(document);
  const result = validateStudioHandoff(normalized, mode, options);
  return { document: normalized, result: { ...result, normalized: true } };
}
