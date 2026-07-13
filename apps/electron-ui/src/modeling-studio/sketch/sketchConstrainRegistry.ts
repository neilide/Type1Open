import type { SketchRecord } from "../controllers/sketchModeController";

export type DimensionParameter = "width" | "height" | "length" | "radius" | "diameter";

export interface PendingDimensionTarget {
  entityId: string;
  kind: "linear" | "radial" | "diameter";
  parameter: DimensionParameter;
  valueMm: number;
  label: string;
}

export function measureEntity(entity: Record<string, unknown>): Partial<Record<DimensionParameter, number>> {
  const kind = String(entity.kind);
  if (kind === "line" || kind === "centerline") {
    const from = entity.from as number[];
    const to = entity.to as number[];
    return { length: Math.hypot(to[0] - from[0], to[1] - from[1]) };
  }
  if (kind === "rectangle") {
    return {
      width: Number(entity.widthMm ?? 10),
      height: Number(entity.heightMm ?? 10),
    };
  }
  if (kind === "circle") {
    const r = Number(entity.radiusMm ?? 5);
    return { radius: r, diameter: r * 2 };
  }
  return {};
}

export function inferDimensionTarget(
  sketch: SketchRecord,
  entityId: string
): PendingDimensionTarget | null {
  const entity = sketch.entities.find((e) => String(e.id) === entityId);
  if (!entity) return null;
  const kind = String(entity.kind);
  const measures = measureEntity(entity);

  if (kind === "line" || kind === "centerline") {
    return {
      entityId,
      kind: "linear",
      parameter: "length",
      valueMm: measures.length ?? 10,
      label: "Line length",
    };
  }
  if (kind === "rectangle") {
    return {
      entityId,
      kind: "linear",
      parameter: "width",
      valueMm: measures.width ?? 10,
      label: "Rectangle width",
    };
  }
  if (kind === "circle") {
    return {
      entityId,
      kind: "radial",
      parameter: "radius",
      valueMm: measures.radius ?? 5,
      label: "Circle radius",
    };
  }
  return null;
}

export function cycleDimensionParameter(target: PendingDimensionTarget, entity: Record<string, unknown>): PendingDimensionTarget {
  const kind = String(entity.kind);
  const measures = measureEntity(entity);
  if (kind === "rectangle") {
    if (target.parameter === "width") {
      return { ...target, parameter: "height", valueMm: measures.height ?? target.valueMm, label: "Rectangle height", kind: "linear" };
    }
    return { ...target, parameter: "width", valueMm: measures.width ?? target.valueMm, label: "Rectangle width", kind: "linear" };
  }
  if (kind === "circle") {
    if (target.parameter === "radius") {
      return { ...target, parameter: "diameter", valueMm: measures.diameter ?? target.valueMm * 2, label: "Circle diameter", kind: "diameter" };
    }
    return { ...target, parameter: "radius", valueMm: measures.radius ?? target.valueMm / 2, label: "Circle radius", kind: "radial" };
  }
  return target;
}

export const SKETCH_CONSTRAIN_TOOL_IDS = new Set(["sketch.smart_dimension", "sketch.relations"]);

export function isSketchConstrainTool(toolId: string | null | undefined): boolean {
  return toolId != null && SKETCH_CONSTRAIN_TOOL_IDS.has(toolId);
}
