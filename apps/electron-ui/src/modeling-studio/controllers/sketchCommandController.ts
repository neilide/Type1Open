import type { SketchRecord } from "./sketchModeController";
import { solveSketchTs } from "./sketchSolverIsland";
import { snapToGrid } from "../sketch/sketchUnits";

export type SketchToolId =
  | "sketch.line"
  | "sketch.centerline"
  | "sketch.rectangle"
  | "sketch.circle"
  | "sketch.arc"
  | "sketch.polygon"
  | "sketch.ellipse"
  | "sketch.slot"
  | "sketch.point"
  | "sketch.text"
  | "sketch.spline"
  | "sketch.smart_dimension"
  | "sketch.trim"
  | "sketch.extend"
  | "sketch.offset"
  | "sketch.mirror"
  | "sketch.pattern_linear"
  | "sketch.pattern_circular"
  | "sketch.move"
  | "sketch.fillet"
  | "sketch.construction"
  | "sketch.convert";

export interface SketchPointer {
  x: number;
  y: number;
}

export interface SketchPreview {
  kind: string;
  geometry: Record<string, unknown>;
}

let entityCounter = 0;

export function nextEntityId(prefix = "ent"): string {
  entityCounter += 1;
  return `${prefix}_${entityCounter}`;
}

export function snapPoint(point: SketchPointer, gridMm: number, enabled: boolean): SketchPointer {
  if (!enabled || gridMm <= 0) return point;
  return snapToGrid(point, gridMm);
}

export function inferRelation(from: SketchPointer, to: SketchPointer): string | null {
  const dx = Math.abs(to.x - from.x);
  const dy = Math.abs(to.y - from.y);
  if (dy < 0.5) return "horizontal";
  if (dx < 0.5) return "vertical";
  return null;
}

export function commitLine(
  sketch: SketchRecord,
  from: SketchPointer,
  to: SketchPointer,
  construction = false
): SketchRecord {
  const entity = {
    id: nextEntityId(),
    kind: construction ? "centerline" : "line",
    from: [from.x, from.y],
    to: [to.x, to.y],
    construction
  };
  const next = { ...sketch, entities: [...sketch.entities, entity] };
  return applySolver(next);
}

export function commitRectangle(
  sketch: SketchRecord,
  corner: SketchPointer,
  opposite: SketchPointer,
  variant = "corner"
): SketchRecord {
  const widthMm = Math.abs(opposite.x - corner.x);
  const heightMm = Math.abs(opposite.y - corner.y);
  const center: [number, number] = [
    (corner.x + opposite.x) / 2,
    (corner.y + opposite.y) / 2
  ];
  const entity = {
    id: nextEntityId(),
    kind: "rectangle",
    variant,
    center,
    widthMm: Math.max(widthMm, 0.1),
    heightMm: Math.max(heightMm, 0.1)
  };
  const next = { ...sketch, entities: [...sketch.entities, entity] };
  return applySolver(next);
}

export function commitRectangleCenter(sketch: SketchRecord, center: SketchPointer, corner: SketchPointer): SketchRecord {
  const widthMm = Math.abs(corner.x - center.x) * 2;
  const heightMm = Math.abs(corner.y - center.y) * 2;
  const entity = {
    id: nextEntityId(),
    kind: "rectangle",
    variant: "center",
    center: [center.x, center.y] as [number, number],
    widthMm: Math.max(widthMm, 0.1),
    heightMm: Math.max(heightMm, 0.1)
  };
  return applySolver({ ...sketch, entities: [...sketch.entities, entity] });
}

function threePointRectCorners(p1: SketchPointer, p2: SketchPointer, p3: SketchPointer): {
  center: [number, number];
  widthMm: number;
  heightMm: number;
} {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const len = Math.hypot(dx, dy) || 1;
  const vx = -dy / len;
  const vy = dx / len;
  const w = (p3.x - p1.x) * vx + (p3.y - p1.y) * vy;
  const c3x = p1.x + vx * w;
  const c3y = p1.y + vy * w;
  const c4x = p2.x + vx * w;
  const c4y = p2.y + vy * w;
  const xs = [p1.x, p2.x, c4x, c3x];
  const ys = [p1.y, p2.y, c4y, c3y];
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  return {
    center: [(minX + maxX) / 2, (minY + maxY) / 2],
    widthMm: Math.max(maxX - minX, 0.1),
    heightMm: Math.max(maxY - minY, 0.1)
  };
}

export function commitRectangle3Point(
  sketch: SketchRecord,
  p1: SketchPointer,
  p2: SketchPointer,
  p3: SketchPointer,
  variant = "3_point_corner"
): SketchRecord {
  const { center, widthMm, heightMm } = threePointRectCorners(p1, p2, p3);
  const entity = {
    id: nextEntityId(),
    kind: "rectangle",
    variant,
    center,
    widthMm,
    heightMm
  };
  return applySolver({ ...sketch, entities: [...sketch.entities, entity] });
}

export function commitCircle(
  sketch: SketchRecord,
  center: SketchPointer,
  edge: SketchPointer,
  variant = "center_radius"
): SketchRecord {
  const radiusMm = Math.max(Math.hypot(edge.x - center.x, edge.y - center.y), 0.1);
  const entity = {
    id: nextEntityId(),
    kind: "circle",
    variant,
    center: [center.x, center.y],
    radiusMm
  };
  const next = { ...sketch, entities: [...sketch.entities, entity] };
  return applySolver(next);
}

export function commitCircleDiameter(sketch: SketchRecord, a: SketchPointer, b: SketchPointer): SketchRecord {
  const radiusMm = Math.max(Math.hypot(b.x - a.x, b.y - a.y) / 2, 0.1);
  const entity = {
    id: nextEntityId(),
    kind: "circle",
    variant: "diameter",
    center: [(a.x + b.x) / 2, (a.y + b.y) / 2],
    radiusMm
  };
  return applySolver({ ...sketch, entities: [...sketch.entities, entity] });
}

function circleFromThreePoints(a: SketchPointer, b: SketchPointer, c: SketchPointer): {
  center: [number, number];
  radiusMm: number;
} | null {
  const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
  if (Math.abs(d) < 1e-6) return null;
  const a2 = a.x * a.x + a.y * a.y;
  const b2 = b.x * b.x + b.y * b.y;
  const c2 = c.x * c.x + c.y * c.y;
  const ux = (a2 * (b.y - c.y) + b2 * (c.y - a.y) + c2 * (a.y - b.y)) / d;
  const uy = (a2 * (c.x - b.x) + b2 * (a.x - c.x) + c2 * (b.x - a.x)) / d;
  return { center: [ux, uy], radiusMm: Math.max(Math.hypot(a.x - ux, a.y - uy), 0.1) };
}

export function commitCircle3Point(sketch: SketchRecord, a: SketchPointer, b: SketchPointer, c: SketchPointer): SketchRecord {
  const circle = circleFromThreePoints(a, b, c);
  if (!circle) return sketch;
  const entity = {
    id: nextEntityId(),
    kind: "circle",
    variant: "3_point",
    center: circle.center,
    radiusMm: circle.radiusMm
  };
  return applySolver({ ...sketch, entities: [...sketch.entities, entity] });
}

export function commitArc3Point(
  sketch: SketchRecord,
  start: SketchPointer,
  mid: SketchPointer,
  end: SketchPointer,
  variant = "3_point"
): SketchRecord {
  const entity = {
    id: nextEntityId(),
    kind: "arc",
    variant,
    start: [start.x, start.y],
    mid: [mid.x, mid.y],
    end: [end.x, end.y]
  };
  return { ...sketch, entities: [...sketch.entities, entity] };
}

export function commitArcCenterpoint(
  sketch: SketchRecord,
  center: SketchPointer,
  start: SketchPointer,
  end: SketchPointer
): SketchRecord {
  const radiusMm = Math.max(Math.hypot(start.x - center.x, start.y - center.y), 0.1);
  const startDeg = (Math.atan2(start.y - center.y, start.x - center.x) * 180) / Math.PI;
  const endDeg = (Math.atan2(end.y - center.y, end.x - center.x) * 180) / Math.PI;
  const entity = {
    id: nextEntityId(),
    kind: "arc",
    variant: "centerpoint",
    center: [center.x, center.y],
    radiusMm,
    startDeg,
    endDeg
  };
  return { ...sketch, entities: [...sketch.entities, entity] };
}

export function commitPolygon(sketch: SketchRecord, center: SketchPointer, radius: number, sides = 6): SketchRecord {
  const entity = {
    id: nextEntityId(),
    kind: "polygon",
    center: [center.x, center.y],
    sides,
    radiusMm: Math.max(radius, 0.1)
  };
  return { ...sketch, entities: [...sketch.entities, entity] };
}

export function commitEllipse(sketch: SketchRecord, center: SketchPointer, major: SketchPointer): SketchRecord {
  const majorRadiusMm = Math.max(Math.hypot(major.x - center.x, major.y - center.y), 0.1);
  const entity = {
    id: nextEntityId(),
    kind: "ellipse",
    center: [center.x, center.y],
    majorRadiusMm,
    minorRadiusMm: majorRadiusMm * 0.6
  };
  return { ...sketch, entities: [...sketch.entities, entity] };
}

export function commitSlot(
  sketch: SketchRecord,
  center: SketchPointer,
  end: SketchPointer,
  variant = "straight"
): SketchRecord {
  const lengthMm = Math.max(Math.hypot(end.x - center.x, end.y - center.y) * 2, 0.1);
  const entity = {
    id: nextEntityId(),
    kind: "slot",
    variant,
    center: [center.x, center.y],
    lengthMm,
    widthMm: lengthMm * 0.3
  };
  return { ...sketch, entities: [...sketch.entities, entity] };
}

export function commitSlotCenterpoint(sketch: SketchRecord, center: SketchPointer, edge: SketchPointer): SketchRecord {
  const halfLen = Math.max(Math.hypot(edge.x - center.x, edge.y - center.y), 0.1);
  const lengthMm = halfLen * 2;
  const entity = {
    id: nextEntityId(),
    kind: "slot",
    variant: "centerpoint",
    center: [center.x, center.y],
    lengthMm,
    widthMm: lengthMm * 0.3
  };
  return { ...sketch, entities: [...sketch.entities, entity] };
}

export function commitPoint(sketch: SketchRecord, position: SketchPointer): SketchRecord {
  const entity = { id: nextEntityId(), kind: "point", position: [position.x, position.y] };
  return { ...sketch, entities: [...sketch.entities, entity] };
}

export function commitText(sketch: SketchRecord, position: SketchPointer, content: string): SketchRecord {
  const entity = {
    id: nextEntityId(),
    kind: "text",
    position: [position.x, position.y],
    content,
    heightMm: 3
  };
  return { ...sketch, entities: [...sketch.entities, entity] };
}

export function commitSpline(sketch: SketchRecord, points: SketchPointer[]): SketchRecord {
  const entity = {
    id: nextEntityId(),
    kind: "spline",
    controlPoints: points.map((p) => [p.x, p.y])
  };
  return { ...sketch, entities: [...sketch.entities, entity] };
}

export function commit3dLine(sketch: SketchRecord, from: SketchPointer, to: SketchPointer, z = 0): SketchRecord {
  const entity = {
    id: nextEntityId(),
    kind: "line",
    from: [from.x, from.y, z],
    to: [to.x, to.y, z]
  };
  return { ...sketch, entities: [...sketch.entities, entity] };
}

export function findSketchDimension(
  sketch: SketchRecord,
  entityId: string,
  parameter?: string
): Record<string, unknown> | undefined {
  return (sketch.dimensions ?? []).find((d) => {
    const refs = (d.entityIds as string[]) ?? [];
    if (!refs.includes(entityId)) return false;
    if (parameter && String(d.parameter ?? "") !== parameter) return false;
    return true;
  });
}

export function addSmartDimension(
  sketch: SketchRecord,
  entityId: string,
  valueMm: number,
  kind: "linear" | "radial" | "diameter" = "linear",
  parameter?: "width" | "height" | "length" | "radius" | "diameter"
): SketchRecord {
  const dimension: Record<string, unknown> = {
    id: nextEntityId("dim"),
    kind,
    entityIds: [entityId],
    valueMm,
    driving: true,
  };
  if (parameter) dimension.parameter = parameter;
  const next = {
    ...sketch,
    dimensions: [...(sketch.dimensions ?? []), dimension],
  };
  return applySolver(next);
}

export function upsertSmartDimension(
  sketch: SketchRecord,
  entityId: string,
  valueMm: number,
  kind: "linear" | "radial" | "diameter" = "linear",
  parameter?: "width" | "height" | "length" | "radius" | "diameter"
): SketchRecord {
  const existing = findSketchDimension(sketch, entityId, parameter);
  if (existing) {
    const dimensions = (sketch.dimensions ?? []).map((d) =>
      String(d.id) === String(existing.id) ? { ...d, valueMm, kind, parameter } : d
    );
    return applySolver({ ...sketch, dimensions });
  }
  return addSmartDimension(sketch, entityId, valueMm, kind, parameter);
}

export function updateDimensionValue(
  sketch: SketchRecord,
  dimensionId: string,
  valueMm: number
): SketchRecord {
  const dimensions = (sketch.dimensions ?? []).map((d) =>
    String(d.id) === dimensionId ? { ...d, valueMm } : d
  );
  return applySolver({ ...sketch, dimensions });
}

export function removeDimension(sketch: SketchRecord, dimensionId: string): SketchRecord {
  return applySolver({
    ...sketch,
    dimensions: (sketch.dimensions ?? []).filter((d) => String(d.id) !== dimensionId),
  });
}

export function removeRelation(sketch: SketchRecord, relationId: string): SketchRecord {
  return applySolver({
    ...sketch,
    relations: (sketch.relations ?? []).filter((r) => String(r.id) !== relationId),
  });
}

export function addRelation(
  sketch: SketchRecord,
  kind: string,
  entityIds: string[]
): SketchRecord {
  const relation = { id: nextEntityId("rel"), kind, entityIds, driving: true };
  const next = {
    ...sketch,
    relations: [...(sketch.relations ?? []), relation]
  };
  return applySolver(next);
}

export function updateEntityHandle(
  sketch: SketchRecord,
  entityId: string,
  handleKind: string,
  handleId: string,
  point: SketchPointer
): SketchRecord {
  const entities = sketch.entities.map((entity) => {
    if (String(entity.id) !== entityId) return entity;
    const kind = String(entity.kind);
    const copy = { ...entity };

    if (kind === "line" || kind === "centerline") {
      const from = [...((entity.from as number[]) ?? [0, 0])];
      const to = [...((entity.to as number[]) ?? [0, 0])];
      if (handleId.endsWith("_from")) copy.from = [point.x, point.y];
      else if (handleId.endsWith("_to")) copy.to = [point.x, point.y];
      else if (handleId.endsWith("_mid")) {
        const dx = point.x - (from[0] + to[0]) / 2;
        const dy = point.y - (from[1] + to[1]) / 2;
        copy.from = [from[0] + dx, from[1] + dy];
        copy.to = [to[0] + dx, to[1] + dy];
      }
      return copy;
    }

    if (kind === "rectangle") {
      const center = (entity.center as number[]) ?? [0, 0];
      if (handleId.endsWith("_center")) {
        copy.center = [point.x, point.y];
      } else if (handleKind === "corner") {
        const w = Number(entity.widthMm ?? 10);
        const h = Number(entity.heightMm ?? 10);
        const halfW = Math.abs(point.x - center[0]);
        const halfH = Math.abs(point.y - center[1]);
        copy.widthMm = Math.max(halfW * 2, 0.1);
        copy.heightMm = Math.max(halfH * 2, 0.1);
      }
      return copy;
    }

    if (kind === "circle") {
      const center = (entity.center as number[]) ?? [0, 0];
      if (handleId.endsWith("_center")) {
        copy.center = [point.x, point.y];
      } else if (handleKind === "radius") {
        copy.radiusMm = Math.max(Math.hypot(point.x - center[0], point.y - center[1]), 0.1);
      }
      return copy;
    }

    if (kind === "point" || kind === "text") {
      copy.position = [point.x, point.y];
      return copy;
    }

    if (kind === "polygon") {
      if (handleId.endsWith("_center")) copy.center = [point.x, point.y];
      else if (handleKind === "radius") {
        const center = (entity.center as number[]) ?? [0, 0];
        copy.radiusMm = Math.max(Math.hypot(point.x - center[0], point.y - center[1]), 0.1);
      }
      return copy;
    }

    return entity;
  });
  return applySolver({ ...sketch, entities });
}

export function extendEntityAt(sketch: SketchRecord, entityId: string, to: SketchPointer): SketchRecord {
  const entities = sketch.entities.map((entity) => {
    if (String(entity.id) !== entityId || entity.kind !== "line") return entity;
    return { ...entity, to: [to.x, to.y] };
  });
  return applySolver({ ...sketch, entities });
}

export function moveEntities(sketch: SketchRecord, entityIds: string[], delta: SketchPointer): SketchRecord {
  const ids = new Set(entityIds);
  const entities = sketch.entities.map((entity) => {
    if (!ids.has(String(entity.id))) return entity;
    const copy = structuredClone(entity);
    const kind = String(entity.kind);
    if (kind === "line" || kind === "centerline") {
      const from = entity.from as number[];
      const to = entity.to as number[];
      copy.from = [from[0] + delta.x, from[1] + delta.y];
      copy.to = [to[0] + delta.x, to[1] + delta.y];
    } else if (kind === "rectangle" || kind === "circle" || kind === "polygon" || kind === "ellipse" || kind === "slot") {
      const center = (entity.center as number[]) ?? [0, 0];
      copy.center = [center[0] + delta.x, center[1] + delta.y];
    } else if (kind === "point" || kind === "text") {
      const pos = (entity.position as number[]) ?? [0, 0];
      copy.position = [pos[0] + delta.x, pos[1] + delta.y];
    } else if (kind === "arc") {
      if (entity.start) copy.start = [(entity.start as number[])[0] + delta.x, (entity.start as number[])[1] + delta.y];
      if (entity.end) copy.end = [(entity.end as number[])[0] + delta.x, (entity.end as number[])[1] + delta.y];
      if (entity.center) copy.center = [(entity.center as number[])[0] + delta.x, (entity.center as number[])[1] + delta.y];
    } else if (kind === "spline") {
      copy.controlPoints = ((entity.controlPoints as number[][]) ?? []).map((p) => [p[0] + delta.x, p[1] + delta.y]);
    }
    return copy;
  });
  return applySolver({ ...sketch, entities });
}

export function trimEntityAt(sketch: SketchRecord, entityId: string, at: SketchPointer): SketchRecord {
  const entities = sketch.entities.map((entity) => {
    if (entity.id !== entityId || entity.kind !== "line") return entity;
    return { ...entity, to: [at.x, at.y] };
  });
  return applySolver({ ...sketch, entities });
}

export function offsetRectangle(sketch: SketchRecord, entityId: string, distanceMm: number): SketchRecord {
  const source = sketch.entities.find((e) => e.id === entityId);
  if (!source || source.kind !== "rectangle") return sketch;
  const widthMm = Number(source.widthMm ?? 10) + distanceMm * 2;
  const heightMm = Number(source.heightMm ?? 10) + distanceMm * 2;
  const entity = {
    id: nextEntityId(),
    kind: "rectangle",
    variant: "center",
    center: source.center ?? [0, 0],
    widthMm,
    heightMm
  };
  return applySolver({ ...sketch, entities: [...sketch.entities, entity] });
}

export function mirrorEntities(sketch: SketchRecord, entityIds: string[], axis: "x" | "y"): SketchRecord {
  const mirrored = sketch.entities
    .filter((e) => entityIds.includes(String(e.id)))
    .map((entity) => {
      const copy = structuredClone(entity);
      copy.id = nextEntityId();
      if (entity.kind === "line") {
        const from = entity.from as number[];
        const to = entity.to as number[];
        if (axis === "y") {
          copy.from = [-from[0], from[1]];
          copy.to = [-to[0], to[1]];
        } else {
          copy.from = [from[0], -from[1]];
          copy.to = [to[0], -to[1]];
        }
      }
      return copy;
    });
  return applySolver({ ...sketch, entities: [...sketch.entities, ...mirrored] });
}

export function linearPatternEntities(sketch: SketchRecord, entityIds: string[], count: number, spacingMm: number): SketchRecord {
  const copies: Array<Record<string, unknown>> = [];
  const sources = sketch.entities.filter((e) => entityIds.includes(String(e.id)));
  for (let i = 1; i < count; i += 1) {
    for (const entity of sources) {
      const copy = structuredClone(entity);
      copy.id = nextEntityId();
      if (entity.kind === "line") {
        const from = entity.from as number[];
        const to = entity.to as number[];
        copy.from = [from[0] + spacingMm * i, from[1]];
        copy.to = [to[0] + spacingMm * i, to[1]];
      }
      copies.push(copy);
    }
  }
  return applySolver({ ...sketch, entities: [...sketch.entities, ...copies] });
}

export function toggleConstruction(sketch: SketchRecord, entityId: string): SketchRecord {
  const entities = sketch.entities.map((e) =>
    e.id === entityId ? { ...e, construction: !e.construction } : e
  );
  return { ...sketch, entities };
}

export function fullyDefineRectangle(sketch: SketchRecord, entityId: string): SketchRecord {
  const entity = sketch.entities.find((e) => e.id === entityId);
  if (!entity || entity.kind !== "rectangle") return sketch;
  let next = sketch;
  next = addRelation(next, "horizontal", [entityId]);
  next = addRelation(next, "vertical", [entityId]);
  if (entity.widthMm) next = addSmartDimension(next, entityId, Number(entity.widthMm), "linear", "width");
  if (entity.heightMm) next = addSmartDimension(next, entityId, Number(entity.heightMm), "linear", "height");
  return applySolver(next);
}

export function fullyDefineSketch(sketch: SketchRecord): SketchRecord {
  let next = sketch;

  for (const entity of next.entities) {
    const id = String(entity.id);
    const kind = String(entity.kind);

    if (kind === "rectangle") {
      next = addRelation(next, "horizontal", [id]);
      next = addRelation(next, "vertical", [id]);
      if (entity.widthMm) next = addSmartDimension(next, id, Number(entity.widthMm), "linear", "width");
      if (entity.heightMm) next = addSmartDimension(next, id, Number(entity.heightMm), "linear", "height");
      continue;
    }

    if (kind === "line" || kind === "centerline") {
      const from = entity.from as number[];
      const to = entity.to as number[];
      const dx = Math.abs(to[0] - from[0]);
      const dy = Math.abs(to[1] - from[1]);
      if (dy < dx * 0.1) next = addRelation(next, "horizontal", [id]);
      else if (dx < dy * 0.1) next = addRelation(next, "vertical", [id]);
      const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
      if (len > 0) next = addSmartDimension(next, id, len, "linear", "length");
      next = addRelation(next, "fix", [id]);
      continue;
    }

    if (kind === "circle") {
      const r = Number(entity.radiusMm ?? 5);
      next = addSmartDimension(next, id, r * 2, "diameter", "diameter");
      next = addRelation(next, "fix", [id]);
      continue;
    }

    if (kind === "point") {
      const pos = (entity.position as number[]) ?? [0, 0];
      if (Math.hypot(pos[0], pos[1]) < 0.05) {
        next = addRelation(next, "fix", [id]);
      }
    }
  }

  const solved = solveSketchTs(next);
  if (solved.dofRemaining > 0 && next.entities.length > 0) {
    const firstId = String(next.entities[0].id);
    if (String(next.entities[0].kind) === "point") {
      next = addRelation(next, "fix", [firstId]);
    } else {
      next = addRelation(next, "horizontal", [firstId]);
    }
  }

  return applySolver(next);
}

export function makeBlockFromSelection(sketch: SketchRecord, entityIds: string[], blockName: string): SketchRecord {
  const entities = sketch.entities.filter((e) => entityIds.includes(String(e.id)));
  const blockId = nextEntityId("block");
  const blockDefinitions = [
    ...(sketch.blockDefinitions ?? []),
    { id: blockId, name: blockName, entities }
  ];
  const blockInstances = [
    ...(sketch.blockInstances ?? []),
    { id: nextEntityId("inst"), blockDefinitionId: blockId, insertion: [0, 0], linked: true }
  ];
  return { ...sketch, blockDefinitions, blockInstances };
}

export function propagateDerivedSketches(document: Record<string, unknown>): Record<string, unknown> {
  const sketches = (document.sketches as SketchRecord[]) ?? [];
  const byId = new Map(sketches.map((s) => [s.id, s]));
  const nextSketches = sketches.map((sketch) => {
    if (!sketch.derivedFrom?.sourceSketchId) return sketch;
    const source = byId.get(sketch.derivedFrom.sourceSketchId);
    if (!source) return sketch;
    return {
      ...sketch,
      entities: structuredClone(source.entities),
      dimensions: structuredClone(source.dimensions ?? []),
      relations: structuredClone(source.relations ?? [])
    };
  });
  return { ...document, sketches: nextSketches };
}

function applySolver(sketch: SketchRecord): SketchRecord {
  const solved = solveSketchTs(sketch);
  return {
    ...sketch,
    entities: solved.entities,
    status: solved.status,
    dofRemaining: solved.dofRemaining
  };
}
