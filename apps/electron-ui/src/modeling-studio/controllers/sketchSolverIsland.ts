import type { SketchRecord } from "./sketchModeController";

export interface SketchSolveResult {
  status: "under_defined" | "fully_defined" | "over_defined" | "invalid";
  dofRemaining: number;
  entities: Array<Record<string, unknown>>;
  warnings: string[];
  dofExplanation: Array<{ dimensionId: string; controls: string }>;
}

function entityDof(kind: string): number {
  const map: Record<string, number> = {
    line: 4,
    centerline: 4,
    rectangle: 4,
    circle: 3,
    arc: 5,
    point: 2,
    polygon: 4,
    ellipse: 5,
    slot: 5,
    spline: 6,
    text: 2,
  };
  return map[kind] ?? 2;
}

function relationDof(kind: string): number {
  const map: Record<string, number> = {
    horizontal: 1,
    vertical: 1,
    coincident: 2,
    parallel: 1,
    perpendicular: 1,
    tangent: 1,
    equal: 1,
    fix: 2,
    midpoint: 2,
    colinear: 1,
    concentric: 2,
    on_plane: 1,
    pierce: 1,
    symmetric: 2,
  };
  return map[kind] ?? 0;
}

function findEntity(entities: Array<Record<string, unknown>>, id: string): Record<string, unknown> | undefined {
  return entities.find((e) => String(e.id) === id);
}

function lineEndpoints(entity: Record<string, unknown>): { from: number[]; to: number[] } {
  const from = [...((entity.from as number[]) ?? [0, 0])];
  const to = [...((entity.to as number[]) ?? [0, 0])];
  return { from, to };
}

function setLineEndpoints(entity: Record<string, unknown>, from: number[], to: number[]): void {
  entity.from = from;
  entity.to = to;
}

function applyRelations(entities: Array<Record<string, unknown>>, relations: Array<Record<string, unknown>>): void {
  for (const relation of relations) {
    if (relation.driving === false) continue;
    const ids = (relation.entityIds as string[]) ?? [];
    const kind = String(relation.kind);

    if (kind === "fix" && ids[0]) {
      const entity = findEntity(entities, ids[0]);
      if (entity) entity.fixed = true;
      continue;
    }

    if (kind === "horizontal" && ids[0]) {
      const entity = findEntity(entities, ids[0]);
      if (!entity) continue;
      if (entity.kind === "line" || entity.kind === "centerline") {
        const { from, to } = lineEndpoints(entity);
        const avgY = (from[1] + to[1]) / 2;
        setLineEndpoints(entity, [from[0], avgY], [to[0], avgY]);
      }
      if (entity.kind === "rectangle") {
        entity.alignedHorizontal = true;
      }
      continue;
    }

    if (kind === "vertical" && ids[0]) {
      const entity = findEntity(entities, ids[0]);
      if (!entity) continue;
      if (entity.kind === "line" || entity.kind === "centerline") {
        const { from, to } = lineEndpoints(entity);
        const avgX = (from[0] + to[0]) / 2;
        setLineEndpoints(entity, [avgX, from[1]], [avgX, to[1]]);
      }
      if (entity.kind === "rectangle") {
        entity.alignedVertical = true;
      }
      continue;
    }

    if (kind === "coincident" && ids.length >= 2) {
      const a = findEntity(entities, ids[0]);
      const b = findEntity(entities, ids[1]);
      if (!a || !b) continue;
      const anchor = getEntityAnchor(a);
      const target = getEntityAnchor(b);
      if (anchor && target) {
        moveEntityBy(a, target.x - anchor.x, target.y - anchor.y);
      }
      continue;
    }

    if (kind === "equal" && ids.length >= 2) {
      const a = findEntity(entities, ids[0]);
      const b = findEntity(entities, ids[1]);
      if (!a || !b) continue;
      if (a.kind === "line" && b.kind === "line") {
        const lenA = lineLength(a);
        const lenB = lineLength(b) || 1;
        scaleLine(b, lenA / lenB);
      }
      if (a.kind === "circle" && b.kind === "circle") {
        b.radiusMm = Number(a.radiusMm ?? 5);
      }
      continue;
    }

    if (kind === "parallel" && ids.length >= 2) {
      const a = findEntity(entities, ids[0]);
      const b = findEntity(entities, ids[1]);
      if (!a || !b || a.kind !== "line" || b.kind !== "line") continue;
      const angleA = lineAngle(a);
      alignLineAngle(b, angleA);
      continue;
    }

    if (kind === "perpendicular" && ids.length >= 2) {
      const a = findEntity(entities, ids[0]);
      const b = findEntity(entities, ids[1]);
      if (!a || !b || a.kind !== "line" || b.kind !== "line") continue;
      const angleA = lineAngle(a);
      alignLineAngle(b, angleA + Math.PI / 2);
      continue;
    }

    if (kind === "concentric" && ids.length >= 2) {
      const a = findEntity(entities, ids[0]);
      const b = findEntity(entities, ids[1]);
      if (!a || !b) continue;
      const ca = (a.center as number[]) ?? [0, 0];
      if (b.kind === "circle" || b.kind === "arc") {
        b.center = [ca[0], ca[1]];
      }
      continue;
    }
  }
}

function getEntityAnchor(entity: Record<string, unknown>): { x: number; y: number } | null {
  const kind = String(entity.kind);
  if (kind === "line" || kind === "centerline") {
    const { from } = lineEndpoints(entity);
    return { x: from[0], y: from[1] };
  }
  if (kind === "rectangle" || kind === "circle" || kind === "arc" || kind === "polygon" || kind === "ellipse" || kind === "slot") {
    const center = (entity.center as number[]) ?? [0, 0];
    return { x: center[0], y: center[1] };
  }
  if (kind === "point" || kind === "text") {
    const pos = (entity.position as number[]) ?? [0, 0];
    return { x: pos[0], y: pos[1] };
  }
  return null;
}

function moveEntityBy(entity: Record<string, unknown>, dx: number, dy: number): void {
  const kind = String(entity.kind);
  if (kind === "line" || kind === "centerline") {
    const { from, to } = lineEndpoints(entity);
    setLineEndpoints(entity, [from[0] + dx, from[1] + dy], [to[0] + dx, to[1] + dy]);
    return;
  }
  if (kind === "rectangle" || kind === "circle" || kind === "arc" || kind === "polygon" || kind === "ellipse" || kind === "slot") {
    const center = (entity.center as number[]) ?? [0, 0];
    entity.center = [center[0] + dx, center[1] + dy];
    return;
  }
  if (kind === "point" || kind === "text") {
    const pos = (entity.position as number[]) ?? [0, 0];
    entity.position = [pos[0] + dx, pos[1] + dy];
  }
}

function lineLength(entity: Record<string, unknown>): number {
  const { from, to } = lineEndpoints(entity);
  return Math.hypot(to[0] - from[0], to[1] - from[1]);
}

function lineAngle(entity: Record<string, unknown>): number {
  const { from, to } = lineEndpoints(entity);
  return Math.atan2(to[1] - from[1], to[0] - from[0]);
}

function scaleLine(entity: Record<string, unknown>, scale: number): void {
  const { from, to } = lineEndpoints(entity);
  setLineEndpoints(entity, from, [from[0] + (to[0] - from[0]) * scale, from[1] + (to[1] - from[1]) * scale]);
}

function alignLineAngle(entity: Record<string, unknown>, angle: number): void {
  const { from, to } = lineEndpoints(entity);
  const len = lineLength(entity) || 1;
  setLineEndpoints(entity, from, [from[0] + Math.cos(angle) * len, from[1] + Math.sin(angle) * len]);
}

function resolveRectangleParameter(
  dimension: Record<string, unknown>,
  refs: string[]
): "width" | "height" {
  const param = dimension.parameter as string | undefined;
  if (param === "width" || param === "height") return param;
  return refs.length > 1 ? "height" : "width";
}

function applyDimensions(entities: Array<Record<string, unknown>>, dimensions: Array<Record<string, unknown>>): void {
  for (const dimension of dimensions) {
    if (dimension.driving === false) continue;
    const refs = (dimension.entityIds as string[]) ?? [];
    const valueMm = Number(dimension.valueMm ?? 0);
    const entity = findEntity(entities, refs[0] ?? "");
    if (!entity) continue;

    if (dimension.kind === "linear" && entity.kind === "line") {
      scaleLine(entity, valueMm / (lineLength(entity) || 1));
    }
    if ((dimension.kind === "radial" || dimension.kind === "diameter") && entity.kind === "circle") {
      entity.radiusMm = dimension.kind === "radial" ? valueMm : valueMm / 2;
    }
    if (dimension.kind === "linear" && entity.kind === "rectangle") {
      const param = resolveRectangleParameter(dimension, refs);
      if (param === "height") entity.heightMm = valueMm;
      else entity.widthMm = valueMm;
    }
  }
}

export function solveSketchTs(sketch: SketchRecord): SketchSolveResult {
  const entities = structuredClone(sketch.entities);
  const relations = sketch.relations ?? sketch.constraints ?? [];
  const dimensions = sketch.dimensions ?? [];

  applyRelations(entities, relations);
  applyDimensions(entities, dimensions);

  let totalDof = entities.reduce((sum, e) => sum + entityDof(String(e.kind)), 0);
  let removed = 0;
  for (const relation of relations) {
    if (relation.driving !== false) removed += relationDof(String(relation.kind));
  }
  for (const dimension of dimensions) {
    if (dimension.driving !== false) removed += 1;
  }
  for (const entity of entities) {
    if (entity.fixed) removed += entityDof(String(entity.kind));
  }

  const dofRemaining = Math.max(0, totalDof - removed);
  let status: SketchSolveResult["status"] = "under_defined";
  if (removed > totalDof) status = "over_defined";
  else if (dofRemaining === 0) status = "fully_defined";

  const warnings: string[] = [];
  if (status === "over_defined") warnings.push("Sketch is over-defined.");

  const dofExplanation = dimensions.map((d) => ({
    dimensionId: String(d.id),
    controls: `${String(d.kind)} (${String(d.parameter ?? "default")}) on ${((d.entityIds as string[]) ?? []).join(", ")}`,
  }));

  return { status, dofRemaining, entities, warnings, dofExplanation };
}
