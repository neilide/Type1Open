import type { StudioDocument } from "../ModelingStudioApp";
import { getOperations } from "./featureModeController";

/** Feature ops that imply solid/surface design content (not reference-only). */
const GEOMETRY_BUILD_OPS = new Set([
  "sketch_extrude",
  "sketch_extrude_cut",
  "sketch_revolve",
  "sketch_revolve_cut",
  "sketch_sweep",
  "sketch_sweep_cut",
  "loft",
  "loft_cut",
  "fillet",
  "chamfer",
  "shell",
  "draft",
  "rib",
  "simple_hole",
  "hole_wizard",
  "wrap",
  "linear_pattern",
  "circular_pattern_3d",
  "mirror",
  "boolean_union",
  "boolean_subtract",
  "boolean_intersect",
  "split_bodies",
  "move_copy_body",
  "surface_extrude",
  "thicken",
  "knit_surface",
  "cut_with_surface",
  "move_face",
  "delete_face",
  "replace_face",
  "scale",
  "import_frozen_body",
]);

export interface UserDatumPlaneRecord {
  id: string;
  label: string;
  referencePlaneId: string;
  offsetMm: number;
}

export function partHasSketches(document: StudioDocument): boolean {
  return ((document?.sketches ?? []) as unknown[]).length > 0;
}

export function partHasGeometryFeatures(document: StudioDocument): boolean {
  return getOperations(document).some((op) => GEOMETRY_BUILD_OPS.has(String(op.op)));
}

/** Any non-reference operation (kernel or feature) means the part is not an empty home view. */
export function partHasPartContent(document: StudioDocument): boolean {
  return getOperations(document).some((op) => String(op.op) !== "datum_plane");
}

export function listUserDatumPlanes(document: StudioDocument): UserDatumPlaneRecord[] {
  return getOperations(document)
    .filter((op) => String(op.op) === "datum_plane")
    .map((op) => ({
      id: String(op.id),
      label: String(op.name ?? op.id),
      referencePlaneId: String(op.referencePlaneId ?? "front_plane"),
      offsetMm: Number(op.offsetMm ?? op.distanceMm ?? 0),
    }));
}

export function isUserDatumPlaneId(document: StudioDocument, nodeId: string | null): boolean {
  if (!nodeId) return false;
  return listUserDatumPlanes(document).some((plane) => plane.id === nodeId);
}

/**
 * Empty home view: no part mesh, sketches, or geometry features in the document.
 * Default root planes are all visible and pickable in the 3D window only in this state.
 */
export function isEmptyHomeViewport(options: {
  document: StudioDocument;
  hasLoadedPartMesh: boolean;
  isSketchEditing: boolean;
  expectsPartMesh?: boolean;
}): boolean {
  if (options.expectsPartMesh) return false;
  if (options.hasLoadedPartMesh) return false;
  if (options.isSketchEditing) return false;
  if (partHasSketches(options.document)) return false;
  if (partHasGeometryFeatures(options.document)) return false;
  if (partHasPartContent(options.document)) return false;
  return true;
}

export function defaultPlanesPickableInViewport(emptyHomeView: boolean): boolean {
  return emptyHomeView;
}
