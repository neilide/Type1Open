import type { ReactNode } from "react";

export function entityToSvgElements(entity: Record<string, unknown>): ReactNode {
  const construction = Boolean(entity.construction);
  const className = construction ? "sketch-entity sketch-entity--construction" : "sketch-entity";
  const kind = String(entity.kind);

  if (kind === "line" || kind === "centerline") {
    const from = entity.from as number[];
    const to = entity.to as number[];
    return (
      <line
        x1={from[0]}
        y1={from[1]}
        x2={to[0]}
        y2={to[1]}
        className={kind === "centerline" ? "sketch-entity sketch-entity--centerline" : className}
      />
    );
  }

  if (kind === "rectangle") {
    const center = (entity.center as number[]) ?? [0, 0];
    const w = Number(entity.widthMm ?? 10);
    const h = Number(entity.heightMm ?? 10);
    return (
      <rect
        x={center[0] - w / 2}
        y={center[1] - h / 2}
        width={w}
        height={h}
        className={className}
      />
    );
  }

  if (kind === "circle") {
    const center = (entity.center as number[]) ?? [0, 0];
    const r = Number(entity.radiusMm ?? 5);
    return <circle cx={center[0]} cy={center[1]} r={r} className={className} />;
  }

  if (kind === "arc") {
    const start = entity.start as number[] | undefined;
    const end = entity.end as number[] | undefined;
    if (start && end) {
      const mid = entity.mid as number[] | undefined;
      if (mid) {
        return <path d={`M ${start[0]} ${start[1]} Q ${mid[0]} ${mid[1]} ${end[0]} ${end[1]}`} className={className} fill="none" />;
      }
    }
    const center = (entity.center as number[]) ?? [0, 0];
    const r = Number(entity.radiusMm ?? 5);
    const startDeg = Number(entity.startDeg ?? 0);
    const endDeg = Number(entity.endDeg ?? 90);
    const rad = (d: number) => (d * Math.PI) / 180;
    const x1 = center[0] + r * Math.cos(rad(startDeg));
    const y1 = center[1] + r * Math.sin(rad(startDeg));
    const x2 = center[0] + r * Math.cos(rad(endDeg));
    const y2 = center[1] + r * Math.sin(rad(endDeg));
    const large = endDeg - startDeg > 180 ? 1 : 0;
    return (
      <path
        d={`M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`}
        className={className}
        fill="none"
      />
    );
  }

  if (kind === "polygon") {
    const center = (entity.center as number[]) ?? [0, 0];
    const sides = Number(entity.sides ?? 6);
    const radius = Number(entity.radiusMm ?? 10);
    const points: string[] = [];
    for (let i = 0; i < sides; i += 1) {
      const angle = (i / sides) * Math.PI * 2 - Math.PI / 2;
      points.push(`${center[0] + radius * Math.cos(angle)},${center[1] + radius * Math.sin(angle)}`);
    }
    return <polygon points={points.join(" ")} className={className} fill="none" />;
  }

  if (kind === "ellipse") {
    const center = (entity.center as number[]) ?? [0, 0];
    return (
      <ellipse
        cx={center[0]}
        cy={center[1]}
        rx={Number(entity.majorRadiusMm ?? 10)}
        ry={Number(entity.minorRadiusMm ?? 6)}
        className={className}
        fill="none"
      />
    );
  }

  if (kind === "slot") {
    const center = (entity.center as number[]) ?? [0, 0];
    const length = Number(entity.lengthMm ?? 20);
    const width = Number(entity.widthMm ?? 6);
    return (
      <rect
        x={center[0] - length / 2}
        y={center[1] - width / 2}
        width={length}
        height={width}
        rx={width / 2}
        className={className}
      />
    );
  }

  if (kind === "point") {
    const pos = entity.position as number[];
    return <circle cx={pos[0]} cy={pos[1]} r={1.5} className="sketch-entity sketch-entity--point" />;
  }

  if (kind === "text") {
    const pos = entity.position as number[];
    return (
      <text x={pos[0]} y={pos[1]} className="sketch-entity sketch-entity--text" fontSize={Number(entity.heightMm ?? 3)}>
        {String(entity.content ?? "")}
      </text>
    );
  }

  if (kind === "spline") {
    const pts = (entity.controlPoints as number[][]) ?? [];
    if (pts.length < 2) return null;
    const d = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`).join(" ");
    return <path d={d} className={className} fill="none" />;
  }

  return null;
}
