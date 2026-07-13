import type { SketchRecord } from "../controllers/sketchModeController";

const EPS = 1e-6;

function eqPoint(a: [number, number], b: [number, number]): boolean {
  return Math.hypot(a[0] - b[0], a[1] - b[1]) < EPS;
}

function dedupePoints(points: Array<[number, number]>): Array<[number, number]> {
  const deduped: Array<[number, number]> = [];
  for (const point of points) {
    if (deduped.length && eqPoint(deduped[deduped.length - 1], point)) continue;
    deduped.push(point);
  }
  if (deduped.length > 2 && eqPoint(deduped[0], deduped[deduped.length - 1])) {
    deduped.pop();
  }
  return deduped;
}

function rectanglePoints(
  width: number,
  height: number,
  center: [number, number] = [0, 0]
): Array<[number, number]> {
  const [cx, cy] = center;
  const halfW = width / 2;
  const halfH = height / 2;
  return [
    [cx - halfW, cy - halfH],
    [cx + halfW, cy - halfH],
    [cx + halfW, cy + halfH],
    [cx - halfW, cy + halfH],
  ];
}

function circlePoints(center: [number, number], radius: number, segments = 32): Array<[number, number]> {
  const [cx, cy] = center;
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < segments; i += 1) {
    const angle = (i / segments) * Math.PI * 2;
    pts.push([cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)]);
  }
  return pts;
}

function chainLineSegments(
  segments: Array<{ from: [number, number]; to: [number, number] }>
): Array<[number, number]> | null {
  if (!segments.length) return null;
  const remaining = [...segments];
  const first = remaining.shift()!;
  const chain: Array<[number, number]> = [first.from, first.to];

  while (remaining.length) {
    const tail = chain[chain.length - 1];
    const head = chain[0];
    let found = false;
    for (let i = 0; i < remaining.length; i += 1) {
      const seg = remaining[i];
      if (eqPoint(seg.from, tail)) {
        chain.push(seg.to);
        remaining.splice(i, 1);
        found = true;
        break;
      }
      if (eqPoint(seg.to, tail)) {
        chain.push(seg.from);
        remaining.splice(i, 1);
        found = true;
        break;
      }
      if (eqPoint(seg.from, head)) {
        chain.unshift(seg.to);
        remaining.splice(i, 1);
        found = true;
        break;
      }
      if (eqPoint(seg.to, head)) {
        chain.unshift(seg.from);
        remaining.splice(i, 1);
        found = true;
        break;
      }
    }
    if (!found) break;
  }

  const loop = dedupePoints(chain);
  return loop.length >= 3 ? loop : null;
}

function segmentBelongsToLoop(
  seg: { from: [number, number]; to: [number, number] },
  loop: Array<[number, number]>
): boolean {
  for (let i = 0; i < loop.length; i += 1) {
    const a = loop[i];
    const b = loop[(i + 1) % loop.length];
    if (
      (eqPoint(seg.from, a) && eqPoint(seg.to, b)) ||
      (eqPoint(seg.from, b) && eqPoint(seg.to, a))
    ) {
      return true;
    }
  }
  return false;
}

function extractAllLineLoops(
  segments: Array<{ from: [number, number]; to: [number, number] }>
): Array<Array<[number, number]>> {
  const remaining = [...segments];
  const loops: Array<Array<[number, number]>> = [];
  while (remaining.length) {
    const loop = chainLineSegments(remaining);
    if (!loop) {
      remaining.shift();
      continue;
    }
    loops.push(loop);
    for (let i = remaining.length - 1; i >= 0; i -= 1) {
      if (segmentBelongsToLoop(remaining[i], loop)) {
        remaining.splice(i, 1);
      }
    }
  }
  return loops;
}

/** All closed profile loops in a sketch (every rectangle, circle, polygon, and chained line loop). */
export function resolveAllClosedProfileLoops(
  sketch: SketchRecord | null | undefined
): Array<Array<[number, number]>> {
  if (!sketch?.entities?.length) return [];

  const lineSegments: Array<{ from: [number, number]; to: [number, number] }> = [];
  const loops: Array<Array<[number, number]>> = [];

  for (const entity of sketch.entities) {
    const kind = String(entity.kind);
    if (kind === "line" || kind === "centerline") {
      const from = entity.from as number[];
      const to = entity.to as number[];
      lineSegments.push({
        from: [Number(from[0]), Number(from[1])],
        to: [Number(to[0]), Number(to[1])],
      });
      continue;
    }
    if (kind === "rectangle") {
      const center = (entity.center as number[]) ?? [0, 0];
      loops.push(
        rectanglePoints(
          Number(entity.widthMm ?? 10),
          Number(entity.heightMm ?? 10),
          [Number(center[0]), Number(center[1])]
        )
      );
      continue;
    }
    if (kind === "circle") {
      const center = (entity.center as number[]) ?? [0, 0];
      loops.push(circlePoints([Number(center[0]), Number(center[1])], Number(entity.radiusMm ?? 1)));
      continue;
    }
    if (kind === "polygon") {
      const center = (entity.center as number[]) ?? [0, 0];
      const sides = Number(entity.sides ?? 6);
      const radius = Number(entity.radiusMm ?? 10);
      const cx = Number(center[0]);
      const cy = Number(center[1]);
      const pts: Array<[number, number]> = [];
      for (let index = 0; index < sides; index += 1) {
        const angle = (index / sides) * Math.PI * 2 - Math.PI / 2;
        pts.push([cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)]);
      }
      loops.push(pts);
    }
  }

  if (lineSegments.length) {
    loops.push(...extractAllLineLoops(lineSegments));
  }

  return loops.filter((loop) => loop.length >= 3);
}

export function sketchHasUsableProfiles(sketch: SketchRecord | null | undefined): boolean {
  return resolveAllClosedProfileLoops(sketch).length > 0;
}

/** Resolve the largest closed profile loop (legacy single-profile consumers). */
export function resolveSketchProfilePoints(sketch: SketchRecord | null | undefined): Array<[number, number]> | null {
  const loops = resolveAllClosedProfileLoops(sketch);
  if (!loops.length) return null;
  return loops.reduce((best, loop) => (loop.length > best.length ? loop : best), loops[0]);
}
