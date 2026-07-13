import type { StudioDocument, StudioMode } from "../ModelingStudioApp";
import { partHasGeometryFeatures } from "./referenceGeometryPolicy";

export type ViewportShadingMode =
  | "shaded_with_edges"
  | "shaded"
  | "wireframe"
  | "hidden_lines_visible"
  | "wireframe_only";

export const VIEWPORT_SHADING_MODES: Array<{ id: ViewportShadingMode; label: string; shortLabel: string }> = [
  { id: "shaded_with_edges", label: "Shaded with Edges", shortLabel: "Shaded+Edges" },
  { id: "shaded", label: "Shaded", shortLabel: "Shaded" },
  { id: "wireframe", label: "Hidden Lines Removed", shortLabel: "HLR" },
  { id: "hidden_lines_visible", label: "Hidden Lines Visible", shortLabel: "HLV" },
  { id: "wireframe_only", label: "Wireframe", shortLabel: "Wire" },
];

export function cycleViewportShadingMode(current: ViewportShadingMode): ViewportShadingMode {
  const order = VIEWPORT_SHADING_MODES.map((mode) => mode.id);
  const index = order.indexOf(current);
  return order[(index + 1) % order.length];
}

export type ViewportDisplayMode = "folded" | "flat";

export const PREVIEW_MESH_UNAVAILABLE_MESSAGE =
  "No preview mesh yet. Rebuild the part to update the viewport.";

export function shouldAttemptPreviewMesh(mode: StudioMode, document: StudioDocument | null | undefined): boolean {
  if (mode === "assembly") {
    return ((document?.components ?? []) as unknown[]).length > 0;
  }
  return document != null && partHasGeometryFeatures(document);
}

export function resolveArtifactUrl(artifactRoot: string, fileName: string): string {
  const normalized = artifactRoot.replace(/\\/g, "/").replace(/^\/+/, "").replace(/\/$/, "");
  return `/tf-artifacts/${normalized}/${fileName}`;
}

export function resolveMeshUrl(artifactRoot: string, displayMode: ViewportDisplayMode): { primary: string; fallback: string } {
  if (displayMode === "flat") {
    return {
      primary: resolveArtifactUrl(artifactRoot, "flat_pattern.svg"),
      fallback: resolveArtifactUrl(artifactRoot, "part.stl")
    };
  }
  return {
    primary: resolveArtifactUrl(artifactRoot, "part.gltf"),
    fallback: resolveArtifactUrl(artifactRoot, "part.stl")
  };
}
