export interface TreeNodeRef {
  id: string;
  label: string;
  kind: string;
}

export type TreeContextActionId =
  | "sketch"
  | "edit_sketch"
  | "edit_feature"
  | "normal_to"
  | "offset_plane"
  | "hide"
  | "show"
  | "zoom_to_selection"
  | "rollback_to_here"
  | "delete"
  | "properties";

export interface TreeContextMenuItem {
  id: TreeContextActionId;
  label: string;
  disabled?: boolean;
  separatorBefore?: boolean;
}

const DEFAULT_PLANE_IDS = new Set(["front_plane", "top_plane", "right_plane"]);

export function isDefaultPlaneId(id: string): boolean {
  return DEFAULT_PLANE_IDS.has(id);
}

export function treeContextMenuItems(node: TreeNodeRef): TreeContextMenuItem[] {
  switch (node.kind) {
    case "datum":
      if (node.id === "origin") {
        return [
          { id: "zoom_to_selection", label: "Zoom To Selection" },
          { id: "hide", label: "Hide" },
          { id: "properties", label: "Properties" },
        ];
      }
      return [
        { id: "sketch", label: "Sketch" },
        { id: "normal_to", label: "Normal To" },
        { id: "offset_plane", label: "Offset Plane…" },
        { id: "zoom_to_selection", label: "Zoom To Selection", separatorBefore: true },
        { id: "hide", label: "Hide" },
        { id: "properties", label: "Properties" },
      ];
    case "user_datum_plane":
      return [
        { id: "edit_feature", label: "Edit Plane" },
        { id: "normal_to", label: "Normal To" },
        { id: "zoom_to_selection", label: "Zoom To Selection", separatorBefore: true },
        { id: "hide", label: "Hide" },
        { id: "delete", label: "Delete" },
        { id: "properties", label: "Properties" },
      ];
    case "sketch":
    case "sketch_3d":
    case "derived_sketch":
      return [
        { id: "edit_sketch", label: "Edit Sketch" },
        { id: "hide", label: "Hide" },
        { id: "delete", label: "Delete", separatorBefore: true },
        { id: "properties", label: "Properties" },
      ];
    case "feature":
      return [
        { id: "edit_feature", label: "Edit Feature" },
        { id: "hide", label: "Hide" },
        { id: "rollback_to_here", label: "Rollback To Here", separatorBefore: true },
        { id: "delete", label: "Delete" },
        { id: "properties", label: "Properties" },
      ];
    case "body":
    case "surface_body":
      return [
        { id: "hide", label: "Hide" },
        { id: "show", label: "Show" },
        { id: "properties", label: "Properties", separatorBefore: true },
      ];
    case "material":
      return [{ id: "properties", label: "Edit Material" }];
    case "connection":
    case "mate":
    case "component":
      return [
        { id: "properties", label: "Properties" },
        { id: "delete", label: "Delete", separatorBefore: true },
      ];
    case "sensor":
      return [{ id: "properties", label: "Properties" }];
    default:
      return [];
  }
}

export function treeNodeSupportsViewportHighlight(node: TreeNodeRef): boolean {
  return node.kind === "datum" && (node.id === "origin" || isDefaultPlaneId(node.id));
}
