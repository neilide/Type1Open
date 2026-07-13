import type { ReactNode } from "react";

/** SolidWorks-style schematic stroke for sketch tool icons. */
const STROKE = "#2b7cd3";
const POINT = "#ea580c";
const MUTED = "#64748b";

interface SketchEntityVectorProps {
  size?: number;
  className?: string;
  title?: string;
}

function SvgWrap({
  size = 40,
  className,
  title,
  children,
}: SketchEntityVectorProps & { children: ReactNode }): React.JSX.Element {
  return (
    <svg
      className={className ?? "sketch-entity-vector"}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
    >
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}

function ClickPoint({ cx, cy, n }: { cx: number; cy: number; n?: number }): React.JSX.Element {
  return (
    <>
      <circle cx={cx} cy={cy} r={3.2} fill={POINT} />
      {n != null ? (
        <text x={cx} y={cy + 1} textAnchor="middle" dominantBaseline="middle" fontSize="5" fill="#fff" fontWeight="700">
          {n}
        </text>
      ) : null}
    </>
  );
}

const TOOL_VECTORS: Record<string, ReactNode> = {
  "sketch.line": (
    <>
      <line x1="10" y1="36" x2="38" y2="12" stroke={STROKE} strokeWidth="2.5" strokeLinecap="round" />
      <ClickPoint cx={10} cy={36} n={1} />
      <ClickPoint cx={38} cy={12} n={2} />
    </>
  ),
  "sketch.centerline": (
    <>
      <line x1="10" y1="36" x2="38" y2="12" stroke={MUTED} strokeWidth="2" strokeDasharray="4 3" />
      <line x1="8" y1="24" x2="40" y2="24" stroke={STROKE} strokeWidth="2" />
      <ClickPoint cx={10} cy={36} n={1} />
      <ClickPoint cx={38} cy={12} n={2} />
    </>
  ),
  "sketch.spline": (
    <>
      <path d="M8 34 C14 10, 22 40, 30 16 S42 30, 40 12" fill="none" stroke={STROKE} strokeWidth="2.5" />
      <ClickPoint cx={8} cy={34} n={1} />
      <ClickPoint cx={30} cy={16} />
      <ClickPoint cx={40} cy={12} />
    </>
  ),
  "sketch.point": (
    <>
      <ClickPoint cx={24} cy={24} n={1} />
    </>
  ),
  "sketch.text": (
    <>
      <text x="24" y="30" textAnchor="middle" fontSize="22" fill={STROKE} fontWeight="700" fontFamily="Segoe UI, sans-serif">
        A
      </text>
    </>
  ),
  "sketch.polygon": (
    <>
      <polygon points="24,10 38,20 34,38 14,38 10,20" fill="none" stroke={STROKE} strokeWidth="2.5" />
      <ClickPoint cx={24} cy={24} n={1} />
      <ClickPoint cx={34} cy={18} n={2} />
    </>
  ),
  "sketch.ellipse": (
    <>
      <ellipse cx="24" cy="24" rx="16" ry="10" fill="none" stroke={STROKE} strokeWidth="2.5" />
      <ClickPoint cx={24} cy={24} n={1} />
      <ClickPoint cx={38} cy={24} n={2} />
    </>
  ),
};

const VARIANT_VECTORS: Record<string, Record<string, ReactNode>> = {
  "sketch.rectangle": {
    corner: (
      <>
        <rect x="12" y="14" width="24" height="20" fill="none" stroke={STROKE} strokeWidth="2.5" />
        <ClickPoint cx={12} cy={14} n={1} />
        <ClickPoint cx={36} cy={34} n={2} />
      </>
    ),
    center: (
      <>
        <rect x="12" y="14" width="24" height="20" fill="none" stroke={STROKE} strokeWidth="2.5" />
        <line x1="24" y1="10" x2="24" y2="38" stroke={MUTED} strokeWidth="1.5" strokeDasharray="3 2" />
        <line x1="8" y1="24" x2="40" y2="24" stroke={MUTED} strokeWidth="1.5" strokeDasharray="3 2" />
        <ClickPoint cx={24} cy={24} n={1} />
        <ClickPoint cx={36} cy={34} n={2} />
      </>
    ),
    "3_point_corner": (
      <>
        <path d="M12 34 L36 34 L24 12 Z" fill="none" stroke={STROKE} strokeWidth="2.5" />
        <ClickPoint cx={12} cy={34} n={1} />
        <ClickPoint cx={36} cy={34} n={2} />
        <ClickPoint cx={24} cy={12} n={3} />
      </>
    ),
    "3_point_center": (
      <>
        <path d="M12 34 L36 34 L24 12 Z" fill="none" stroke={STROKE} strokeWidth="2.5" />
        <ClickPoint cx={24} cy={24} n={1} />
        <ClickPoint cx={36} cy={34} n={2} />
        <ClickPoint cx={24} cy={12} n={3} />
      </>
    ),
  },
  "sketch.circle": {
    center_radius: (
      <>
        <circle cx="24" cy="24" r="14" fill="none" stroke={STROKE} strokeWidth="2.5" />
        <ClickPoint cx={24} cy={24} n={1} />
        <ClickPoint cx={36} cy={24} n={2} />
      </>
    ),
    diameter: (
      <>
        <circle cx="24" cy="24" r="14" fill="none" stroke={STROKE} strokeWidth="2.5" />
        <ClickPoint cx={12} cy={24} n={1} />
        <ClickPoint cx={36} cy={24} n={2} />
      </>
    ),
    "3_point": (
      <>
        <circle cx="24" cy="24" r="14" fill="none" stroke={STROKE} strokeWidth="2.5" />
        <ClickPoint cx={16} cy={16} n={1} />
        <ClickPoint cx={34} cy={18} n={2} />
        <ClickPoint cx={18} cy={34} n={3} />
      </>
    ),
  },
  "sketch.arc": {
    "3_point": (
      <>
        <path d="M10 32 A18 18 0 0 1 38 20" fill="none" stroke={STROKE} strokeWidth="2.5" />
        <ClickPoint cx={10} cy={32} n={1} />
        <ClickPoint cx={38} cy={20} n={2} />
        <ClickPoint cx={30} cy={36} n={3} />
      </>
    ),
    centerpoint: (
      <>
        <path d="M14 34 A16 16 0 0 1 36 18" fill="none" stroke={STROKE} strokeWidth="2.5" />
        <ClickPoint cx={24} cy={28} n={1} />
        <ClickPoint cx={14} cy={34} n={2} />
        <ClickPoint cx={36} cy={18} n={3} />
      </>
    ),
    tangent: (
      <>
        <line x1="8" y1="36" x2="32" y2="36" stroke={STROKE} strokeWidth="2" />
        <path d="M32 36 A14 14 0 0 1 40 18" fill="none" stroke={STROKE} strokeWidth="2.5" />
        <ClickPoint cx={32} cy={36} n={1} />
        <ClickPoint cx={40} cy={18} n={2} />
      </>
    ),
  },
  "sketch.slot": {
    straight: (
      <>
        <path
          d="M12 24 H36 M12 24 A6 6 0 0 1 12 36 H36 A6 6 0 0 1 36 24"
          fill="none"
          stroke={STROKE}
          strokeWidth="2.5"
        />
        <ClickPoint cx={12} cy={30} n={1} />
        <ClickPoint cx={36} cy={30} n={2} />
      </>
    ),
    centerpoint: (
      <>
        <path
          d="M12 24 H36 M12 24 A6 6 0 0 1 12 36 H36 A6 6 0 0 1 36 24"
          fill="none"
          stroke={STROKE}
          strokeWidth="2.5"
        />
        <ClickPoint cx={24} cy={30} n={1} />
        <ClickPoint cx={36} cy={30} n={2} />
      </>
    ),
  },
};

export function resolveSketchVector(toolId: string, variantId?: string | null): ReactNode | null {
  if (variantId && VARIANT_VECTORS[toolId]?.[variantId]) {
    return VARIANT_VECTORS[toolId][variantId];
  }
  const variants = VARIANT_VECTORS[toolId];
  if (variants) {
    const first = Object.values(variants)[0];
    if (first) return first;
  }
  return TOOL_VECTORS[toolId] ?? null;
}

export function SketchEntityVector({
  toolId,
  variantId,
  size = 40,
  className,
  title,
}: SketchEntityVectorProps & { toolId: string; variantId?: string | null }): React.JSX.Element {
  const content = resolveSketchVector(toolId, variantId);
  return (
    <SvgWrap size={size} className={className} title={title}>
      {content ?? (
        <rect x="10" y="10" width="28" height="28" rx="4" fill="none" stroke={MUTED} strokeWidth="2" />
      )}
    </SvgWrap>
  );
}

export function sketchVariantLabel(toolId: string, variantId: string): string {
  const labels: Record<string, Record<string, string>> = {
    "sketch.rectangle": {
      corner: "Corner Rectangle",
      center: "Center Rectangle",
      "3_point_corner": "3 Point Corner",
      "3_point_center": "3 Point Center",
    },
    "sketch.circle": {
      center_radius: "Centerpoint Circle",
      diameter: "Perimeter Circle",
      "3_point": "3 Point Circle",
    },
    "sketch.arc": {
      "3_point": "3 Point Arc",
      centerpoint: "Centerpoint Arc",
      tangent: "Tangent Arc",
    },
    "sketch.slot": {
      straight: "Straight Slot",
      centerpoint: "Centerpoint Straight Slot",
    },
  };
  return labels[toolId]?.[variantId] ?? variantId;
}
