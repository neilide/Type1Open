import {
  cameraPresetForPlane,
  REFERENCE_PLANE_DEFINITIONS,
  type ReferencePlaneDefinition,
} from "../viewport/referenceGeometryIsland";

export type DefaultPlaneId = "front_plane" | "top_plane" | "right_plane";

export { cameraPresetForPlane, REFERENCE_PLANE_DEFINITIONS };

export function planeLayoutForId(planeId: string): Pick<ReferencePlaneDefinition, "id" | "label" | "camera"> | null {
  if (planeId in REFERENCE_PLANE_DEFINITIONS) {
    const def = REFERENCE_PLANE_DEFINITIONS[planeId as DefaultPlaneId];
    return { id: def.id, label: def.label, camera: { ...def.camera } };
  }
  return null;
}

export function isDefaultPlaneId(id: string): id is DefaultPlaneId {
  return id === "front_plane" || id === "top_plane" || id === "right_plane";
}
