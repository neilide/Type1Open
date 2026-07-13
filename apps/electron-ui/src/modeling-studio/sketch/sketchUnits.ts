import type { StudioDocument } from "../ModelingStudioApp";

/** Major grid line spacing in the viewport (display only). */
export const SKETCH_GRID_VISUAL_MM = 20;

/** Default grid snap step for mm documents. */
export const SKETCH_GRID_SNAP_MM_DEFAULT = 0.0001;

export function getDocumentLengthUnit(document: StudioDocument | null | undefined): string {
  const units = document?.units as { length?: string } | undefined;
  return units?.length ?? "mm";
}

export function getSketchGridSnapMm(document: StudioDocument | null | undefined): number {
  const unit = getDocumentLengthUnit(document);
  if (unit === "mm") return SKETCH_GRID_SNAP_MM_DEFAULT;
  // Inch documents: 0.000004 in ≈ 0.0001 mm (stub for future inch support)
  if (unit === "in") return 0.000004;
  return SKETCH_GRID_SNAP_MM_DEFAULT;
}

/** Snap search radius: large enough for geometric picks, scales with grid step. */
export function getSnapToleranceMm(snapStepMm: number): number {
  return Math.max(snapStepMm * 2, 0.05);
}

export function snapToGrid(point: { x: number; y: number }, snapStepMm: number): { x: number; y: number } {
  if (snapStepMm <= 0) return point;
  return {
    x: Math.round(point.x / snapStepMm) * snapStepMm,
    y: Math.round(point.y / snapStepMm) * snapStepMm,
  };
}
