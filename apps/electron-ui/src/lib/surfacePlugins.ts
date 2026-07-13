import type { ModelingPlugin } from "./modelingPlugins";

export const surfacePlugins: ModelingPlugin[] = [
  { id: "surface.extrude", kind: "part_op", version: "1.0.0", label: "Extruded Surface", ribbonTab: "Surfaces", ribbonGroup: "Surface" },
  { id: "surface.revolve", kind: "part_op", version: "1.0.0", label: "Revolved Surface", ribbonTab: "Surfaces", ribbonGroup: "Surface" },
  { id: "surface.sweep", kind: "part_op", version: "1.0.0", label: "Swept Surface", ribbonTab: "Surfaces", ribbonGroup: "Surface" },
  { id: "surface.loft", kind: "part_op", version: "1.0.0", label: "Lofted Surface", ribbonTab: "Surfaces", ribbonGroup: "Surface" },
  { id: "surface.fill", kind: "part_op", version: "1.0.0", label: "Filled Surface", ribbonTab: "Surfaces", ribbonGroup: "Surface" },
  { id: "surface.thicken", kind: "part_op", version: "1.0.0", label: "Thicken", ribbonTab: "Surfaces", ribbonGroup: "Solid" },
  { id: "surface.knit", kind: "part_op", version: "1.0.0", label: "Knit Surface", ribbonTab: "Surfaces", ribbonGroup: "Surface" },
  { id: "surface.cut_with", kind: "part_op", version: "1.0.0", label: "Cut With Surface", ribbonTab: "Surfaces", ribbonGroup: "Cut" },
];
