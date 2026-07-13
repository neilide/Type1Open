# Part Feature Command Matrix (§70)

Audit of SOLIDWORKS solid-part minimum command inventory vs TurboForge Modeling Studio ribbon.

## Features tab

| Command | Plugin ID | Kernel op | Status |
|---------|-----------|-----------|--------|
| Extruded Boss/Base | feature.extrude_boss | sketch_extrude | implemented |
| Revolved Boss/Base | feature.revolve_boss | sketch_revolve | implemented |
| Swept Boss/Base | feature.sweep_boss | sketch_sweep | PropertyManager + stub kernel |
| Lofted Boss/Base | feature.loft_boss | loft | PropertyManager + stub kernel |
| Boundary Boss/Base | feature.boundary_boss | loft | ribbon |
| Extruded Cut | feature.extrude_cut | sketch_extrude | implemented |
| Revolved Cut | feature.revolve_cut | sketch_revolve | implemented |
| Swept Cut | feature.sweep_cut | sketch_sweep | PropertyManager + stub kernel |
| Lofted Cut | feature.loft_cut | loft | PropertyManager + stub kernel |
| Hole | feature.simple_hole | simple_hole | PropertyManager + stub kernel |
| Hole Wizard | feature.hole_wizard | hole_wizard | ribbon |
| Fillet | feature.fillet | fillet | PropertyManager |
| Chamfer | feature.chamfer | chamfer | PropertyManager |
| Shell | feature.shell | shell | PropertyManager |
| Draft | feature.draft | draft | stub kernel |
| Rib | feature.rib | rib | stub kernel |
| Wrap | feature.wrap | wrap | stub kernel |
| Linear Pattern | feature.linear_pattern | linear_pattern | PropertyManager + stub |
| Circular Pattern | feature.circular_pattern | circular_pattern_3d | ribbon |
| Mirror | feature.mirror | mirror | ribbon |
| Combine | feature.combine | boolean_union | ribbon |
| Split | feature.split | split_bodies | stub kernel |
| Move Body | feature.move_body | transform_body | ribbon |
| Plane | feature.datum_plane | datum_plane | PropertyManager + stub |
| Axis | feature.datum_axis | datum_axis | ribbon |
| Point | feature.datum_point | datum_point | ribbon |

## Surfaces tab

| Command | Plugin ID | Kernel op | Status |
|---------|-----------|-----------|--------|
| Extruded Surface | surface.extrude | surface_extrude | stub |
| Revolved Surface | surface.revolve | — | ribbon only |
| Swept Surface | surface.sweep | — | ribbon only |
| Lofted Surface | surface.loft | — | ribbon only |
| Filled Surface | surface.fill | — | ribbon only |
| Thicken | surface.thicken | thicken | PropertyManager + stub |
| Knit Surface | surface.knit | knit_surface | stub |
| Cut With Surface | surface.cut_with | cut_with_surface | stub |

## Direct Editing tab

| Command | Plugin ID | Kernel op | Status |
|---------|-----------|-----------|--------|
| Move Face | direct.move_face | move_face | PropertyManager + stub |
| Delete Face | direct.delete_face | delete_face | stub |
| Replace Face | direct.replace_face | replace_face | stub |
| Scale | direct.scale | scale | ribbon |

## Evaluate tab

| Command | Plugin ID | Status |
|---------|-----------|--------|
| Measure | evaluate.measure | ribbon (diagnostics) |
| Mass Properties | evaluate.mass_props | ribbon |
| Section Properties | evaluate.section_props | ribbon |
| Section View | evaluate.section_view | ribbon |
| Check | evaluate.check | ribbon |
| Parent/Child | evaluate.parent_child | ribbon |
| What's Wrong | evaluate.whats_wrong | ribbon |
| Import Diagnostics | evaluate.import_diag | ribbon |
| Performance | evaluate.performance | ribbon |

## Studio infrastructure

| Capability | Status |
|------------|--------|
| Feature PropertyManager Accept/Cancel | implemented |
| Solid Bodies / Surface Bodies folders | implemented |
| Rollback bar | implemented |
| Topology pick panel | MVP (synthetic / index-backed) |
| Viewport HUD (fit, views, shaded, filter) | implemented |
| `topology_index.json` export on build | implemented |
| `part_model_graph.json` export on build | implemented |

See [SOLID_PART_MODELING_SPECIFICATION.md](SOLID_PART_MODELING_SPECIFICATION.md) for full parity spec.
