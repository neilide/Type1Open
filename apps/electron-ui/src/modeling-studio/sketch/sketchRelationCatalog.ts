import type { SketchRecord } from "../controllers/sketchModeController";

export interface RelationOption {
  kind: string;
  label: string;
}

function entityKind(sketch: SketchRecord, entityId: string): string | null {
  const entity = sketch.entities.find((e) => String(e.id) === entityId);
  return entity ? String(entity.kind) : null;
}

export function allowedRelationsForSelection(sketch: SketchRecord, entityIds: string[]): RelationOption[] {
  if (entityIds.length < 1) return [];
  const kinds = entityIds.map((id) => entityKind(sketch, id)).filter(Boolean) as string[];

  if (entityIds.length === 1) {
    const k = kinds[0];
    if (k === "line" || k === "centerline") {
      return [
        { kind: "horizontal", label: "Horizontal" },
        { kind: "vertical", label: "Vertical" },
        { kind: "fix", label: "Fix" },
      ];
    }
    if (k === "rectangle") {
      return [
        { kind: "horizontal", label: "Horizontal" },
        { kind: "vertical", label: "Vertical" },
        { kind: "fix", label: "Fix" },
      ];
    }
    if (k === "circle") {
      return [{ kind: "fix", label: "Fix" }];
    }
    if (k === "point") {
      return [{ kind: "fix", label: "Fix" }];
    }
    return [{ kind: "fix", label: "Fix" }];
  }

  if (entityIds.length >= 2) {
    const [a, b] = kinds;
    if (a === "line" && b === "line") {
      return [
        { kind: "coincident", label: "Coincident" },
        { kind: "parallel", label: "Parallel" },
        { kind: "perpendicular", label: "Perpendicular" },
        { kind: "equal", label: "Equal" },
        { kind: "colinear", label: "Colinear" },
      ];
    }
    if ((a === "circle" && b === "circle") || (a === "arc" && b === "arc")) {
      return [
        { kind: "concentric", label: "Concentric" },
        { kind: "equal", label: "Equal" },
        { kind: "coincident", label: "Coincident" },
      ];
    }
    if ((a === "line" && b === "point") || (a === "point" && b === "line")) {
      return [
        { kind: "coincident", label: "Coincident" },
        { kind: "midpoint", label: "Midpoint" },
      ];
    }
    return [{ kind: "coincident", label: "Coincident" }];
  }

  return [];
}

export function relationLabel(kind: string): string {
  return kind.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}
