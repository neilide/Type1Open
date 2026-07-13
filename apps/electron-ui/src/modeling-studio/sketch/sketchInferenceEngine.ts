import type { SketchPointer } from "../controllers/sketchCommandController";
import type { SketchRecord } from "../controllers/sketchModeController";
import { entityUvPoints } from "./sketchToolRegistry";
import type { SnapKind, SnapTarget } from "./types";

const SNAP_PRIORITY: Record<SnapKind, number> = {
  endpoint: 100,
  midpoint: 90,
  center: 85,
  quadrant: 80,
  intersection: 75,
  origin: 70,
  grid: 50,
};

export { SKETCH_GRID_VISUAL_MM } from "./sketchUnits";

export function collectSnapTargets(
  sketch: SketchRecord | null,
  options: { snapEnabled: boolean; includeGrid?: boolean }
): SnapTarget[] {
  const targets: SnapTarget[] = [{ kind: "origin", x: 0, y: 0, label: "Origin" }];

  for (const entity of sketch?.entities ?? []) {
    const id = String(entity.id ?? "");
    const kind = String(entity.kind);

    if (kind === "line" || kind === "centerline") {
      const from = entity.from as number[];
      const to = entity.to as number[];
      targets.push(
        { kind: "endpoint", x: from[0], y: from[1], entityId: id },
        { kind: "endpoint", x: to[0], y: to[1], entityId: id },
        { kind: "midpoint", x: (from[0] + to[0]) / 2, y: (from[1] + to[1]) / 2, entityId: id }
      );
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
      for (const [x, y] of corners) {
        targets.push({ kind: "endpoint", x, y, entityId: id });
      }
      targets.push({ kind: "center", x: cx, y: cy, entityId: id });
      targets.push(
        { kind: "midpoint", x: cx, y: cy - h / 2, entityId: id },
        { kind: "midpoint", x: cx + w / 2, y: cy, entityId: id },
        { kind: "midpoint", x: cx, y: cy + h / 2, entityId: id },
        { kind: "midpoint", x: cx - w / 2, y: cy, entityId: id }
      );
    }

    if (kind === "circle") {
      const center = (entity.center as number[]) ?? [0, 0];
      const r = Number(entity.radiusMm ?? 5);
      targets.push({ kind: "center", x: center[0], y: center[1], entityId: id });
      for (const angle of [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2]) {
        targets.push({
          kind: "quadrant",
          x: center[0] + r * Math.cos(angle),
          y: center[1] + r * Math.sin(angle),
          entityId: id,
        });
      }
    }

    if (kind === "arc") {
      const start = entity.start as number[] | undefined;
      const end = entity.end as number[] | undefined;
      const center = entity.center as number[] | undefined;
      if (start) targets.push({ kind: "endpoint", x: start[0], y: start[1], entityId: id });
      if (end) targets.push({ kind: "endpoint", x: end[0], y: end[1], entityId: id });
      if (center) targets.push({ kind: "center", x: center[0], y: center[1], entityId: id });
    }

    if (kind === "point") {
      const pos = (entity.position as number[]) ?? [0, 0];
      targets.push({ kind: "endpoint", x: pos[0], y: pos[1], entityId: id });
    }

    for (const [x, y] of entityUvPoints(entity)) {
      if (!targets.some((t) => t.x === x && t.y === y && t.entityId === id)) {
        targets.push({ kind: "endpoint", x, y, entityId: id });
      }
    }
  }

  if (options.snapEnabled && options.includeGrid !== false) {
    // Grid snap targets are computed on demand in snapPointerToTargets
  }

  return targets;
}

export function snapPointerToTargets(
  point: SketchPointer,
  targets: SnapTarget[],
  options: { snapEnabled: boolean; toleranceMm?: number; gridSnapMm?: number }
): { point: SketchPointer; snap: SnapTarget | null } {
  if (!options.snapEnabled) return { point, snap: null };

  const gridSnapMm = options.gridSnapMm ?? 0.0001;
  const tol = options.toleranceMm ?? Math.max(gridSnapMm * 2, 0.05);
  let best: SnapTarget | null = null;
  let bestDist = tol;

  for (const target of targets) {
    const dist = Math.hypot(point.x - target.x, point.y - target.y);
    if (dist <= bestDist) {
      const priority = SNAP_PRIORITY[target.kind] ?? 0;
      const bestPriority = best ? SNAP_PRIORITY[best.kind] ?? 0 : -1;
      if (dist < bestDist - 0.01 || priority > bestPriority) {
        best = target;
        bestDist = dist;
      }
    }
  }

  if (best) {
    return { point: { x: best.x, y: best.y }, snap: best };
  }

  const gridX = Math.round(point.x / gridSnapMm) * gridSnapMm;
  const gridY = Math.round(point.y / gridSnapMm) * gridSnapMm;
  if (Math.hypot(point.x - gridX, point.y - gridY) <= tol) {
    const gridSnap: SnapTarget = { kind: "grid", x: gridX, y: gridY };
    return { point: { x: gridX, y: gridY }, snap: gridSnap };
  }

  return { point, snap: null };
}

export function inferHorizontalVertical(
  from: SketchPointer,
  to: SketchPointer,
  toleranceMm = 1
): string | null {
  const dx = Math.abs(to.x - from.x);
  const dy = Math.abs(to.y - from.y);
  if (dy < toleranceMm) return "horizontal";
  if (dx < toleranceMm) return "vertical";
  return null;
}
