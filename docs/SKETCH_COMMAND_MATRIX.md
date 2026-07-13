# Sketch Command Matrix (§33)

Audit of SOLIDWORKS minimum sketch command inventory vs TurboForge Modeling Studio ribbon.

| Command | Plugin ID | Status |
|---------|-----------|--------|
| Sketch | sketch.enter | implemented |
| 3D Sketch | sketch.3d | implemented |
| Plane in 3D Sketch | sketch.plane_3d | implemented |
| Line | sketch.line | implemented |
| Centerline | sketch.centerline | implemented |
| Rectangle | sketch.rectangle | implemented |
| Circle | sketch.circle | implemented |
| Arc | sketch.arc | implemented |
| Polygon | sketch.polygon | implemented |
| Ellipse | sketch.ellipse | implemented |
| Slot | sketch.slot | implemented |
| Spline | sketch.spline | implemented |
| Point | sketch.point | implemented |
| Sketch Text | sketch.text | implemented |
| Smart Dimension | sketch.smart_dimension | implemented (auto-place on entity pick + PM value update) |
| Add Relations | sketch.relations | implemented (validity panel + solver apply) |
| Fully Define Sketch | sketch.fully_define | implemented (lines/rectangles/circles) |
| Trim Entities | sketch.trim | implemented |
| Extend Entities | sketch.extend | implemented |
| Offset Entities | sketch.offset | implemented |
| Mirror Entities | sketch.mirror | implemented |
| Linear Sketch Pattern | sketch.pattern_linear | implemented |
| Circular Sketch Pattern | sketch.pattern_circular | implemented |
| Move Entities | sketch.move | implemented |
| Sketch Fillet | sketch.fillet | stub |
| Construction Geometry | sketch.construction | implemented |
| Convert Entities | sketch.convert | stub |
| Derived Sketch | sketch.derived | implemented |
| Make Block | sketch.make_block | implemented |
| Insert Block | sketch.insert_block | implemented |
| Repair Sketch | sketch.repair | stub |
| Check Sketch | sketch.check | stub |
| Normal To | sketch.normal_to | implemented |
| Grid / Snap | sketch.grid, sketch.snap | implemented (0.0001 mm snap step for mm docs) |
| Rectangle/Circle/Arc/Slot variants | sketch.rectangle, sketch.circle, sketch.arc, sketch.slot | implemented (ribbon + PropertyManager) |
| Ghost previews | all entity tools | implemented (sketchPreviewBuilder) |
| In-sketch selection + handles | selection mode | implemented |
| Geometric snaps | endpoint/midpoint/center/origin/grid | implemented |
| Sketch Picture | — | deferred |
| Offset on Surface | — | deferred (3D) |
| Intersection Curve | — | deferred |
| Drawing sketch mode | — | deferred per plan |

See [SKETCH_UI_SPECIFICATION.md](SKETCH_UI_SPECIFICATION.md) for full parity spec.
