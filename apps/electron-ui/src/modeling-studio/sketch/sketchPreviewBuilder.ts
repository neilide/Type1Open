import type { SketchPointer } from "../controllers/sketchCommandController";
import type { PreviewBuildInput, SketchPreviewKind, SketchPreviewSegment } from "./types";

function rectCorners(a: SketchPointer, b: SketchPointer): Array<[number, number]> {
  const minX = Math.min(a.x, b.x);
  const maxX = Math.max(a.x, b.x);
  const minY = Math.min(a.y, b.y);
  const maxY = Math.max(a.y, b.y);
  return [
    [minX, minY],
    [maxX, minY],
    [maxX, maxY],
    [minX, maxY],
  ];
}

function centerRect(center: SketchPointer, corner: SketchPointer): Array<[number, number]> {
  const halfW = Math.abs(corner.x - center.x);
  const halfH = Math.abs(corner.y - center.y);
  return [
    [center.x - halfW, center.y - halfH],
    [center.x + halfW, center.y - halfH],
    [center.x + halfW, center.y + halfH],
    [center.x - halfW, center.y + halfH],
  ];
}

function threePointRect(p1: SketchPointer, p2: SketchPointer, p3: SketchPointer): Array<[number, number]> {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const vx = -uy;
  const vy = ux;
  const w = (p3.x - p1.x) * vx + (p3.y - p1.y) * vy;
  const c3: [number, number] = [p1.x + vx * w, p1.y + vy * w];
  const c4: [number, number] = [p2.x + vx * w, p2.y + vy * w];
  return [
    [p1.x, p1.y],
    [p2.x, p2.y],
    [c4[0], c4[1]],
    [c3[0], c3[1]],
  ];
}

function slotCapsule(
  a: SketchPointer,
  b: SketchPointer,
  width: number
): Array<[number, number]> {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.max(Math.hypot(dx, dy), 0.1);
  const nx = (-dy / len) * (width / 2);
  const ny = (dx / len) * (width / 2);
  return [
    [a.x + nx, a.y + ny],
    [b.x + nx, b.y + ny],
    [b.x - nx, b.y - ny],
    [a.x - nx, a.y - ny],
  ];
}

function arcThroughThreePoints(
  start: SketchPointer,
  mid: SketchPointer,
  end: SketchPointer
): { center: [number, number]; radius: number; startAngle: number; endAngle: number } | null {
  const ax = start.x;
  const ay = start.y;
  const bx = mid.x;
  const by = mid.y;
  const cx = end.x;
  const cy = end.y;
  const d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by));
  if (Math.abs(d) < 1e-6) return null;
  const ax2 = ax * ax + ay * ay;
  const bx2 = bx * bx + by * by;
  const cx2 = cx * cx + cy * cy;
  const ux = (ax2 * (by - cy) + bx2 * (cy - ay) + cx2 * (ay - by)) / d;
  const uy = (ax2 * (cx - bx) + bx2 * (ax - cx) + cx2 * (bx - ax)) / d;
  const radius = Math.hypot(ax - ux, ay - uy);
  const startAngle = Math.atan2(ay - uy, ax - ux);
  let endAngle = Math.atan2(cy - uy, cx - ux);
  const midAngle = Math.atan2(by - uy, bx - ux);
  let sweep = endAngle - startAngle;
  if (Math.sin(midAngle - startAngle) * Math.sin(endAngle - midAngle) < 0) {
    if (sweep > 0) endAngle -= Math.PI * 2;
    else endAngle += Math.PI * 2;
  }
  return { center: [ux, uy], radius, startAngle, endAngle };
}

export function previewKindForTool(toolId: string): SketchPreviewKind {
  if (toolId === "sketch.line") return "line";
  if (toolId === "sketch.centerline") return "centerline";
  if (toolId === "sketch.rectangle") return "rectangle";
  if (toolId === "sketch.circle") return "circle";
  if (toolId === "sketch.arc") return "arc";
  if (toolId === "sketch.polygon") return "polygon";
  if (toolId === "sketch.ellipse") return "ellipse";
  if (toolId === "sketch.slot") return "slot";
  if (toolId === "sketch.spline") return "spline";
  if (toolId === "sketch.point") return "point";
  if (toolId === "sketch.text") return "text";
  return "none";
}

export function buildSketchPreview(input: PreviewBuildInput): {
  kind: SketchPreviewKind;
  segments: SketchPreviewSegment[];
} {
  const { toolId, variant, draft, cursor } = input;
  const kind = previewKindForTool(toolId);
  if (!cursor || draft.length === 0) {
    if ((kind === "point" || kind === "text") && cursor) {
      return {
        kind,
        segments: [{ kind: kind === "text" ? "crosshair" : "point", points: [[cursor.x, cursor.y]] }],
      };
    }
    return { kind: "none", segments: [] };
  }

  const segments: SketchPreviewSegment[] = [];

  if (kind === "line" || kind === "centerline") {
    if (draft.length >= 1) {
      segments.push({
        kind: "line",
        points: draft.slice(1).flatMap((p, i) => [
          [draft[i].x, draft[i].y] as [number, number],
          [p.x, p.y] as [number, number],
        ]),
      });
      const last = draft[draft.length - 1];
      segments.push({ kind: "line", points: [[last.x, last.y], [cursor.x, cursor.y]] });
    }
    return { kind, segments };
  }

  if (kind === "rectangle") {
    const a = draft[0];
    if (variant === "center" && draft.length === 1) {
      segments.push({ kind: "loop", points: centerRect(a, cursor), closed: true });
      segments.push({ kind: "crosshair", points: [[a.x, a.y]] });
    } else if (variant.startsWith("3_point")) {
      if (draft.length === 1) {
        segments.push({ kind: "line", points: [[a.x, a.y], [cursor.x, cursor.y]] });
      } else if (draft.length === 2) {
        segments.push({ kind: "loop", points: threePointRect(draft[0], draft[1], cursor), closed: true });
      }
    } else {
      segments.push({ kind: "loop", points: rectCorners(a, cursor), closed: true });
    }
    return { kind, segments };
  }

  if (kind === "circle") {
    const a = draft[0];
    if (variant === "diameter" && draft.length === 1) {
      segments.push({ kind: "line", points: [[a.x, a.y], [cursor.x, cursor.y]] });
      const r = Math.hypot(cursor.x - a.x, cursor.y - a.y) / 2;
      const cx = (a.x + cursor.x) / 2;
      const cy = (a.y + cursor.y) / 2;
      segments.push({ kind: "circle", points: [], center: [cx, cy], radius: r });
    } else if (variant === "3_point" && draft.length >= 1) {
      if (draft.length === 1) {
        segments.push({ kind: "line", points: [[a.x, a.y], [cursor.x, cursor.y]] });
      } else {
        const arc = arcThroughThreePoints(draft[0], draft[1], cursor);
        if (arc) {
          segments.push({
            kind: "circle",
            points: [],
            center: arc.center,
            radius: arc.radius,
            startAngle: arc.startAngle,
            endAngle: arc.endAngle,
          });
        }
      }
    } else {
      const r = Math.max(Math.hypot(cursor.x - a.x, cursor.y - a.y), 0.1);
      segments.push({ kind: "circle", points: [], center: [a.x, a.y], radius: r });
    }
    return { kind, segments };
  }

  if (kind === "arc") {
    if (variant === "centerpoint" && draft.length >= 1) {
      const center = draft[0];
      if (draft.length === 1) {
        segments.push({ kind: "line", points: [[center.x, center.y], [cursor.x, cursor.y]] });
      } else {
        const start = draft[1];
        const r = Math.hypot(start.x - center.x, start.y - center.y);
        const sa = Math.atan2(start.y - center.y, start.x - center.x);
        const ea = Math.atan2(cursor.y - center.y, cursor.x - center.x);
        segments.push({
          kind: "arc",
          points: [],
          center: [center.x, center.y],
          radius: r,
          startAngle: sa,
          endAngle: ea,
        });
      }
    } else if (draft.length === 1) {
      segments.push({ kind: "line", points: [[draft[0].x, draft[0].y], [cursor.x, cursor.y]] });
    } else if (draft.length === 2) {
      const arc = arcThroughThreePoints(draft[0], draft[1], cursor);
      if (arc) {
        segments.push({
          kind: "arc",
          points: [],
          center: arc.center,
          radius: arc.radius,
          startAngle: arc.startAngle,
          endAngle: arc.endAngle,
        });
      }
    }
    return { kind, segments };
  }

  if (kind === "polygon") {
    const center = draft[0];
    const r = Math.max(Math.hypot(cursor.x - center.x, cursor.y - center.y), 0.1);
    segments.push({ kind: "circle", points: [], center: [center.x, center.y], radius: r });
    const sides = 6;
    for (let i = 0; i < sides; i += 1) {
      const angle = (i / sides) * Math.PI * 2 - Math.PI / 2;
      const px = center.x + r * Math.cos(angle);
      const py = center.y + r * Math.sin(angle);
      segments.push({ kind: "line", points: [[center.x, center.y], [px, py]] });
    }
    const pts: Array<[number, number]> = [];
    for (let i = 0; i < sides; i += 1) {
      const angle = (i / sides) * Math.PI * 2 - Math.PI / 2;
      pts.push([center.x + r * Math.cos(angle), center.y + r * Math.sin(angle)]);
    }
    segments.push({ kind: "loop", points: pts, closed: true });
    return { kind, segments };
  }

  if (kind === "ellipse") {
    const center = draft[0];
    const rx = Math.max(Math.abs(cursor.x - center.x), 0.1);
    const ry = Math.max(Math.abs(cursor.y - center.y), 0.1);
    const pts: Array<[number, number]> = [];
    for (let i = 0; i < 48; i += 1) {
      const angle = (i / 48) * Math.PI * 2;
      pts.push([center.x + rx * Math.cos(angle), center.y + ry * Math.sin(angle)]);
    }
    segments.push({ kind: "loop", points: pts, closed: true });
    return { kind, segments };
  }

  if (kind === "slot") {
    const a = draft[0];
    if (variant === "centerpoint") {
      const halfLen = Math.hypot(cursor.x - a.x, cursor.y - a.y);
      const angle = Math.atan2(cursor.y - a.y, cursor.x - a.x);
      const dx = Math.cos(angle) * halfLen;
      const dy = Math.sin(angle) * halfLen;
      const p1 = { x: a.x - dx, y: a.y - dy };
      const p2 = { x: a.x + dx, y: a.y + dy };
      const w = halfLen * 0.3;
      segments.push({ kind: "loop", points: slotCapsule(p1, p2, w), closed: true });
    } else {
      const w = Math.max(Math.hypot(cursor.x - a.x, cursor.y - a.y) * 0.3, 2);
      segments.push({ kind: "loop", points: slotCapsule(a, cursor, w), closed: true });
    }
    return { kind, segments };
  }

  if (kind === "spline") {
    const pts = [...draft, cursor];
    for (let i = 0; i < pts.length - 1; i += 1) {
      segments.push({
        kind: "line",
        points: [[pts[i].x, pts[i].y], [pts[i + 1].x, pts[i + 1].y]],
      });
    }
    return { kind, segments };
  }

  if (kind === "point" || kind === "text") {
    return {
      kind,
      segments: [{ kind: kind === "text" ? "crosshair" : "point", points: [[cursor.x, cursor.y]] }],
    };
  }

  return { kind: "none", segments: [] };
}
