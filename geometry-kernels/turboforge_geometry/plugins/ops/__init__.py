from __future__ import annotations

from typing import Any, Callable

from . import catalog, legacy, macros, primitives, sheet_metal_ops

HANDLERS: dict[str, Callable[[dict[str, Any], Any], None]] = {
    "annulus_extrude": legacy.annulus_extrude,
    "polar_profile_cut": lambda op, ctx: legacy.polar_profile_cut(op, ctx, count=1),
    "circular_pattern": legacy.circular_pattern,
    "helical_groove": macros.helical_groove,
    "airfoil_stack": macros.airfoil_stack,
    "bolt_circle_holes": macros.bolt_circle_holes,
    "sketch_extrude": primitives.sketch_extrude,
    "sketch_revolve": primitives.sketch_revolve,
    "sketch_sweep": primitives.sketch_sweep,
    "loft": primitives.loft_op,
    "shell": primitives.shell_op,
    "fillet": primitives.fillet_op,
    "chamfer": primitives.chamfer_op,
    "boolean_union": primitives.boolean_union,
    "boolean_subtract": primitives.boolean_subtract,
    "boolean_intersect": primitives.boolean_intersect,
    "mirror": primitives.mirror_op,
    "linear_pattern": primitives.linear_pattern,
    "circular_pattern_3d": primitives.circular_pattern_3d,
    "transform_body": primitives.transform_body,
    "draft": primitives.draft_op,
    "rib": primitives.rib_op,
    "simple_hole": primitives.simple_hole_op,
    "hole_wizard": primitives.hole_wizard_op,
    "wrap": primitives.wrap_op,
    "split_bodies": primitives.split_bodies_op,
    "surface_extrude": primitives.surface_extrude_op,
    "thicken": primitives.thicken_op,
    "knit_surface": primitives.knit_surface_op,
    "cut_with_surface": primitives.cut_with_surface_op,
    "move_face": primitives.move_face_op,
    "delete_face": primitives.delete_face_op,
    "replace_face": primitives.replace_face_op,
    "scale": primitives.scale_op,
    "datum_plane": primitives.datum_plane_op,
    "datum_axis": primitives.datum_axis_op,
    "datum_point": primitives.datum_point_op,
    "import_frozen_body": catalog.import_frozen_body,
    "envelope_block": catalog.envelope_block,
    "sheet_base_flange": sheet_metal_ops.sheet_base_flange,
    "sheet_edge_flange": sheet_metal_ops.sheet_edge_flange,
    "sheet_hem": sheet_metal_ops.sheet_hem,
    "sheet_bend": sheet_metal_ops.sheet_bend,
    "sheet_jog": sheet_metal_ops.sheet_jog,
    "sheet_unfold": sheet_metal_ops.sheet_unfold,
    "sheet_fold_state": sheet_metal_ops.sheet_fold_state,
}


def get_handler(op_name: str) -> Callable[[dict[str, Any], Any], None] | None:
    return HANDLERS.get(op_name)


def register_all_ops(registry: Any) -> None:
    from ...registry import ModelingPlugin

    for op_name, handler in HANDLERS.items():
        registry.register(
            ModelingPlugin(
                id=f"op.{op_name}",
                kind="part_op",
                version="1.0.0",
                handler=handler,
                label=op_name.replace("_", " ").title(),
            )
        )
