import type { SketchPointer } from "../controllers/sketchCommandController";
import type { SketchRecord } from "../controllers/sketchModeController";
import type { SketchHandleDef } from "./types";

export function handlesForEntity(entity: Record<string, unknown>): SketchHandleDef[] {
  const id = String(entity.id ?? "");
  const kind = String(entity.kind);
  const handles: SketchHandleDef[] = [];

  if (kind === "line" || kind === "centerline") {
    const from = entity.from as number[];
    const to = entity.to as number[];
    handles.push(
      { id: `${id}_from`, entityId: id, kind: "endpoint", x: from[0], y: from[1] },
      { id: `${id}_to`, entityId: id, kind: "endpoint", x: to[0], y: to[1] },
      { id: `${id}_mid`, entityId: id, kind: "midpoint", x: (from[0] + to[0]) / 2, y: (from[1] + to[1]) / 2 }
    );
    return handles;
  }

  if (kind === "rectangle") {
    const center = (entity.center as number[]) ?? [0, 0];
    const w = Number(entity.widthMm ?? 10);
    const h = Number(entity.heightMm ?? 10);
    const cx = center[0];
    const cy = center[1];
    const corners: Array<[number, number]> = [
      [cx - w / 2, cy - h / 2],
      [cx + w / 2, cy - h / 2],
      [cx + w / 2, cy + h / 2],
      [cx - w / 2, cy + h / 2],
    ];
    corners.forEach(([x, y], i) => {
      handles.push({ id: `${id}_c${i}`, entityId: id, kind: "corner", x, y });
    });
    handles.push({ id: `${id}_center`, entityId: id, kind: "center", x: cx, y: cy });
    return handles;
  }

  if (kind === "circle") {
    const center = (entity.center as number[]) ?? [0, 0];
    const r = Number(entity.radiusMm ?? 5);
    handles.push(
      { id: `${id}_center`, entityId: id, kind: "center", x: center[0], y: center[1] },
      { id: `${id}_radius`, entityId: id, kind: "radius", x: center[0] + r, y: center[1] }
    );
    return handles;
  }

  if (kind === "arc") {
    const start = entity.start as number[] | undefined;
    const end = entity.end as number[] | undefined;
    const center = entity.center as number[] | undefined;
    if (start) handles.push({ id: `${id}_start`, entityId: id, kind: "endpoint", x: start[0], y: start[1] });
    if (end) handles.push({ id: `${id}_end`, entityId: id, kind: "endpoint", x: end[0], y: end[1] });
    if (center) handles.push({ id: `${id}_center`, entityId: id, kind: "center", x: center[0], y: center[1] });
    return handles;
  }

  if (kind === "point" || kind === "text") {
    const pos = (entity.position as number[]) ?? [0, 0];
    handles.push({ id: `${id}_pos`, entityId: id, kind: "endpoint", x: pos[0], y: pos[1] });
    return handles;
  }

  if (kind === "polygon" || kind === "ellipse" || kind === "slot") {
    const center = (entity.center as number[]) ?? [0, 0];
    handles.push({ id: `${id}_center`, entityId: id, kind: "center", x: center[0], y: center[1] });
    if (kind === "polygon") {
      const r = Number(entity.radiusMm ?? 10);
      handles.push({ id: `${id}_radius`, entityId: id, kind: "radius", x: center[0], y: center[1] + r });
    }
    return handles;
  }

  if (kind === "spline") {
    const pts = (entity.controlPoints as number[][]) ?? [];
    pts.forEach((p, i) => {
      handles.push({ id: `${id}_cp${i}`, entityId: id, kind: "endpoint", x: p[0], y: p[1] });
    });
    return handles;
  }

  return handles;
}

export function allHandlesForSketch(sketch: SketchRecord | null, selectedIds: string[]): SketchHandleDef[] {
  if (!sketch || selectedIds.length === 0) return [];
  const selected = new Set(selectedIds);
  return sketch.entities
    .filter((e) => selected.has(String(e.id)))
    .flatMap((e) => handlesForEntity(e));
}

export function pickEntityAtPoint(
  sketch: SketchRecord | null,
  point: SketchPointer,
  toleranceMm = 8
): string | null {
  if (!sketch) return null;
  let bestId: string | null = null;
  let bestDist = toleranceMm;

  for (const entity of sketch.entities) {
    const id = String(entity.id ?? "");
    const kind = String(entity.kind);

    if (kind === "line" || kind === "centerline") {
      const from = entity.from as number[];
      const to = entity.to as number[];
      const dist = distanceToSegment(point, { x: from[0], y: from[1] }, { x: to[0], y: to[1] });
      if (dist < bestDist) {
        bestDist = dist;
        bestId = id;
      }
    } else if (kind === "rectangle") {
      const center = (entity.center as number[]) ?? [0, 0];
      const w = Number(entity.widthMm ?? 10);
      const h = Number(entity.heightMm ?? 10);
      const inside =
        point.x >= center[0] - w / 2 - toleranceMm &&
        point.x <= center[0] + w / 2 + toleranceMm &&
        point.y >= center[1] - h / 2 - toleranceMm &&
        point.y <= center[1] + h / 2 + toleranceMm;
      if (inside) {
        bestId = id;
        bestDist = 0;
      }
    } else if (kind === "circle") {
      const center = (entity.center as number[]) ?? [0, 0];
      const r = Number(entity.radiusMm ?? 5);
      const dist = Math.abs(Math.hypot(point.x - center[0], point.y - center[1]) - r);
      if (dist < bestDist) {
        bestDist = dist;
        bestId = id;
      }
    } else if (kind === "point" || kind === "text") {
      const pos = (entity.position as number[]) ?? [0, 0];
      const dist = Math.hypot(point.x - pos[0], point.y - pos[1]);
      if (dist < bestDist) {
        bestDist = dist;
        bestId = id;
      }
    }
  }

  return bestId;
}

export function pickHandleAtPoint(
  handles: SketchHandleDef[],
  point: SketchPointer,
  toleranceMm = 5
): SketchHandleDef | null {
  let best: SketchHandleDef | null = null;
  let bestDist = toleranceMm;
  for (const handle of handles) {
    const dist = Math.hypot(point.x - handle.x, point.y - handle.y);
    if (dist <= bestDist) {
      best = handle;
      bestDist = dist;
    }
  }
  return best;
}

function distanceToSegment(p: SketchPointer, a: SketchPointer, b: SketchPointer): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-6) return Math.hypot(p.x - a.x, p.y - a.y);
  let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const projX = a.x + t * dx;
  const projY = a.y + t * dy;
  return Math.hypot(p.x - projX, p.y - projY);
}

export function entitiesInBox(
  sketch: SketchRecord | null,
  minX: number,
  minY: number,
  maxX: number,
  maxY: number,
  crossing: boolean
): string[] {
  if (!sketch) return [];
  const ids: string[] = [];
  for (const entity of sketch.entities) {
    const id = String(entity.id ?? "");
    const kind = String(entity.kind);
    let contained = false;
    let intersects = false;

    if (kind === "line" || kind === "centerline") {
      const from = entity.from as number[];
      const to = entity.to as number[];
      const inBox = (x: number, y: number) => x >= minX && x <= maxX && y >= minY && y <= maxY;
      contained = inBox(from[0], from[1]) && inBox(to[0], to[1]);
      intersects = !contained && segmentIntersectsBox(from[0], from[1], to[0], to[1], minX, minY, maxX, maxY);
    } else if (kind === "rectangle") {
      const center = (entity.center as number[]) ?? [0, 0];
      const w = Number(entity.widthMm ?? 10);
      const h = Number(entity.heightMm ?? 10);
      const ex0 = center[0] - w / 2;
      const ex1 = center[0] + w / 2;
      const ey0 = center[1] - h / 2;
      const ey1 = center[1] + h / 2;
      contained = ex0 >= minX && ex1 <= maxX && ey0 >= minY && ey1 <= maxY;
      intersects = !contained && boxesOverlap(ex0, ey0, ex1, ey1, minX, minY, maxX, maxY);
    } else if (kind === "circle") {
      const center = (entity.center as number[]) ?? [0, 0];
      const r = Number(entity.radiusMm ?? 5);
      contained = center[0] - r >= minX && center[0] + r <= maxX && center[1] - r >= minY && center[1] + r <= maxY;
      intersects = !contained && center[0] + r >= minX && center[0] - r <= maxX && center[1] + r >= minY && center[1] - r <= maxY;
    } else if (kind === "point" || kind === "text") {
      const pos = (entity.position as number[]) ?? [0, 0];
      contained = pos[0] >= minX && pos[0] <= maxX && pos[1] >= minY && pos[1] <= maxY;
      intersects = contained;
    }

    if ((crossing && (contained || intersects)) || (!crossing && contained)) {
      ids.push(id);
    }
  }
  return ids;
}

function boxesOverlap(
  ax0: number,
  ay0: number,
  ax1: number,
  ay1: number,
  bx0: number,
  by0: number,
  bx1: number,
  by1: number
): boolean {
  return ax0 <= bx1 && ax1 >= bx0 && ay0 <= by1 && ay1 >= by0;
}

function segmentIntersectsBox(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  minX: number,
  minY: number,
  maxX: number,
  maxY: number
): boolean {
  return boxesOverlap(Math.min(x0, x1), Math.min(y0, y1), Math.max(x0, x1), Math.max(y0, y1), minX, minY, maxX, maxY);
}
