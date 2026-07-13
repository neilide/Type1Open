import type { ModelingPlugin } from "./modelingPlugins";

export const directEditPlugins: ModelingPlugin[] = [
  { id: "direct.move_face", kind: "part_op", version: "1.0.0", label: "Move Face", ribbonTab: "Direct Editing", ribbonGroup: "Direct" },
  { id: "direct.delete_face", kind: "part_op", version: "1.0.0", label: "Delete Face", ribbonTab: "Direct Editing", ribbonGroup: "Direct" },
  { id: "direct.replace_face", kind: "part_op", version: "1.0.0", label: "Replace Face", ribbonTab: "Direct Editing", ribbonGroup: "Direct" },
  { id: "direct.scale", kind: "part_op", version: "1.0.0", label: "Scale", ribbonTab: "Direct Editing", ribbonGroup: "Direct" },
];
