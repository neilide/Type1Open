export type PartTemplateId = "blank" | "sketch_demo" | "extrude_demo";

export interface PartTemplate {
  id: PartTemplateId;
  label: string;
  description: string;
}

export const PART_TEMPLATES: PartTemplate[] = [
  { id: "blank", label: "Blank Part", description: "Empty part with default planes and origin" },
  { id: "sketch_demo", label: "Sketch Profile Demo", description: "Rectangle + circle sketch ready to extrude" },
  { id: "extrude_demo", label: "Extrude Boss Demo", description: "Sketched profile with boss-extrude feature" },
];

export function safePartId(partId: string): string {
  return partId.toLowerCase().replace(/[^a-z0-9_-]+/g, "_").replace(/^_+|_+$/g, "") || "new_part";
}

export function blankPartDocument(partId: string): Record<string, unknown> {
  return {
    schemaVersion: "1.0",
    partId,
    backend: "build123d",
    units: { length: "mm", angle: "deg" },
    coordinateSystem: {
      origin: "machine_center",
      sketchPlane: "front_xy",
      extrudeAxis: "z_axial",
    },
    material: { name: "Steel", densityKgM3: 7850 },
    sketches: [],
    bodies: [],
    operations: [],
  };
}

export function defaultNewPartPaths(partId: string): { irPath: string; artifactRoot: string } {
  const safe = safePartId(partId);
  return {
    irPath: `project/current/parts/${safe}.part-ir.json`,
    artifactRoot: `project/current/parts/${safe}-output`,
  };
}

export function studioUrlForPart(irPath: string, artifactRoot: string): string {
  const params = new URLSearchParams({ artifactRoot, ir: irPath });
  return `/studio/part?${params.toString()}`;
}

/** Default dev / smoke-test part (user's multi-feature test part). */
export const DEFAULT_STUDIO_PART_IR = "project/current/parts/new_part.part-ir.json";
export const DEFAULT_STUDIO_PART_ARTIFACT_ROOT = "project/current/parts/new_part-output";

export function defaultStudioPartUrl(): string {
  return studioUrlForPart(DEFAULT_STUDIO_PART_IR, DEFAULT_STUDIO_PART_ARTIFACT_ROOT);
}
