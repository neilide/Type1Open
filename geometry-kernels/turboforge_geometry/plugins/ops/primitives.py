from __future__ import annotations

import math
from typing import Any

from build123d import BuildPart, BuildSketch, Circle, Location, Locations, Mode, Plane, Polygon, Rectangle, extrude, loft, sweep

from .context import BuildContext
from .sketch_resolver import (
    resolve_all_closed_profile_loops,
    resolve_all_closed_profile_shapes,
    resolve_build_plane_for_profile,
    resolve_profile_points_from_sketch,
    resolve_revolve_profile_points,
)


def _build_profile_shape(shape: dict[str, Any]) -> None:
    """Add one closed profile shape to the active BuildSketch.

    Circles are built analytically so downstream extrudes yield true
    cylindrical BRep faces (uniform round-face selection, smooth shading)
    instead of faceted polygon prisms.
    """
    if shape["kind"] == "circle":
        cx, cy = shape["center"]
        with Locations((float(cx), float(cy))):
            Circle(float(shape["radius"]))
        return
    Polygon(*shape["points"])


def sketch_extrude(operation: dict[str, Any], ctx: BuildContext) -> None:
    profile_ref = operation.get("profileRef") or operation.get("profile")
    if not profile_ref:
        raise ValueError("sketch_extrude requires profileRef")
    profile_shapes = resolve_all_closed_profile_shapes(ctx.document, str(profile_ref))
    build_plane = resolve_build_plane_for_profile(ctx.document, str(profile_ref))
    end_condition = operation.get("endCondition", "blind")
    depth = float(operation.get("depthMm", 10))
    if end_condition == "through_all":
        depth = max(depth, 1000.0)
    mode = Mode.SUBTRACT if operation.get("boolean") == "cut" else Mode.ADD
    with BuildSketch(build_plane) as sketch:
        for shape in profile_shapes:
            _build_profile_shape(shape)
    amount = abs(depth)
    is_cut = operation.get("boolean") == "cut"
    if is_cut:
        amount = -amount if not operation.get("flipSideToCut") else amount
    elif operation.get("flipSideToCut"):
        amount = -amount
    if operation.get("symmetric") or end_condition == "mid_plane":
        extrude(to_extrude=sketch.sketch, amount=amount / 2.0, both=True, mode=mode)
    else:
        extrude(to_extrude=sketch.sketch, amount=amount, mode=mode)
    ctx.built_features[operation["id"]] = sketch.sketch


def sketch_revolve(operation: dict[str, Any], ctx: BuildContext) -> None:
    profile_ref = operation["profileRef"]
    points = resolve_revolve_profile_points(ctx.document, profile_ref)
    build_plane = resolve_build_plane_for_profile(ctx.document, profile_ref)
    mode = Mode.SUBTRACT if operation.get("boolean") == "cut" else Mode.ADD
    extent = float(operation.get("extentDeg", 360))
    from build123d import Axis, revolve

    with BuildSketch(build_plane) as sketch:
        Polygon(*points)
    revolve(profiles=sketch.sketch, axis=Axis.Z, revolution_arc=extent, mode=mode)


def sketch_sweep(operation: dict[str, Any], ctx: BuildContext) -> None:
    profile = resolve_profile_points_from_sketch(ctx.document, operation["profileRef"])
    path = resolve_profile_points_from_sketch(ctx.document, operation["pathRef"])
    profile_plane = resolve_build_plane_for_profile(ctx.document, operation["profileRef"])
    path_plane = resolve_build_plane_for_profile(ctx.document, operation["pathRef"])
    mode = Mode.SUBTRACT if operation.get("boolean") == "cut" else Mode.ADD
    with BuildSketch(profile_plane) as profile_sketch:
        Polygon(*profile)
    with BuildSketch(path_plane) as path_sketch:
        Polygon(*path)
    sweep(sections=profile_sketch.sketch, path=path_sketch.sketch, mode=mode)


def loft_op(operation: dict[str, Any], ctx: BuildContext) -> None:
    sections = []
    mode = Mode.SUBTRACT if operation.get("boolean") == "cut" else Mode.ADD
    for profile_ref in operation["profileRefs"]:
        points = resolve_profile_points_from_sketch(ctx.document, profile_ref)
        build_plane = resolve_build_plane_for_profile(ctx.document, profile_ref)
        with BuildSketch(build_plane) as sketch:
            Polygon(*points)
        sections.append(sketch.sketch)
    loft(sections=sections, mode=mode)


def shell_op(operation: dict[str, Any], ctx: BuildContext) -> None:
    thickness = float(operation["thicknessMm"])
    from build123d import offset

    offset(amount=-thickness, openings=[])


def fillet_op(operation: dict[str, Any], ctx: BuildContext) -> None:
    radius = float(operation["radiusMm"])
    from build123d import fillet

    fillet(radius=radius)


def chamfer_op(operation: dict[str, Any], ctx: BuildContext) -> None:
    distance = float(operation["distanceMm"])
    from build123d import chamfer

    chamfer(length=distance)


def boolean_union(operation: dict[str, Any], ctx: BuildContext) -> None:
    _boolean(operation, ctx, mode=Mode.ADD)


def boolean_subtract(operation: dict[str, Any], ctx: BuildContext) -> None:
    _boolean(operation, ctx, mode=Mode.SUBTRACT)


def boolean_intersect(operation: dict[str, Any], ctx: BuildContext) -> None:
    _boolean(operation, ctx, mode=Mode.INTERSECT)


def _boolean(operation: dict[str, Any], ctx: BuildContext, *, mode: Mode) -> None:
    target = ctx.built_features.get(operation["targetRef"])
    tool = ctx.built_features.get(operation["toolRef"])
    if target is None or tool is None:
        raise ValueError("Boolean ops require built feature refs (future: auto-resolve from op ids).")
    from build123d import add

    add(target, mode=mode)


def mirror_op(operation: dict[str, Any], ctx: BuildContext) -> None:
    target = ctx.find_operation(operation["targetOpId"])
    handler_name = target["op"]
    from . import get_handler

    handler = get_handler(handler_name)
    if handler is None:
        raise ValueError(f"Cannot mirror unsupported op '{handler_name}'.")
    handler(target, ctx)


def linear_pattern(operation: dict[str, Any], ctx: BuildContext) -> None:
    target = ctx.find_operation(operation["targetOpId"])
    count = int(operation["count"])
    spacing = float(operation["spacingMm"])
    handler = __import__("turboforge_geometry.plugins.ops", fromlist=["get_handler"]).get_handler(target["op"])
    if handler is None:
        raise ValueError(f"Unsupported linear pattern target op '{target['op']}'.")
    for index in range(count):
        offset = index * spacing
        cloned = dict(target)
        cloned["id"] = f"{target['id']}_pattern_{index}"
        handler(cloned, ctx)


def circular_pattern_3d(operation: dict[str, Any], ctx: BuildContext) -> None:
    from .legacy import polar_profile_cut

    target = ctx.find_operation(operation["targetOpId"])
    if target["op"] == "polar_profile_cut":
        polar_profile_cut(
            target,
            ctx,
            count=int(operation["count"]),
            full_angle_deg=float(operation["fullAngleDeg"]),
        )
        return
    handler = __import__("turboforge_geometry.plugins.ops", fromlist=["get_handler"]).get_handler(target["op"])
    if handler is None:
        raise ValueError(f"Unsupported circular pattern target op '{target['op']}'.")
    count = int(operation["count"])
    full_angle = float(operation["fullAngleDeg"])
    for index in range(count):
        angle = index * full_angle / count
        cloned = dict(target)
        cloned["id"] = f"{target['id']}_cpattern_{index}"
        if "centerAngleDeg" in cloned:
            cloned["centerAngleDeg"] = float(cloned.get("centerAngleDeg", 0)) + angle
        handler(cloned, ctx)


def transform_body(operation: dict[str, Any], ctx: BuildContext) -> None:
    origin = operation.get("origin", [0, 0, 0])
    rotation = operation.get("rotationDeg", [0, 0, 0])
    ctx.built_features[operation["id"]] = Location(
        (float(origin[0]), float(origin[1]), float(origin[2])),
        (float(rotation[0]), float(rotation[1]), float(rotation[2])),
    )


def _noop_feature(operation: dict[str, Any], ctx: BuildContext) -> None:
    ctx.built_features[operation["id"]] = {"op": operation.get("op"), "stub": True}


def draft_op(operation: dict[str, Any], ctx: BuildContext) -> None:
    _noop_feature(operation, ctx)


def rib_op(operation: dict[str, Any], ctx: BuildContext) -> None:
    _noop_feature(operation, ctx)


def simple_hole_op(operation: dict[str, Any], ctx: BuildContext) -> None:
    depth = float(operation.get("depthMm", 10))
    shapes = resolve_all_closed_profile_shapes(ctx.document, operation.get("profileRef", "circle:5"))
    with BuildSketch(Plane.XY) as sketch:
        for shape in shapes:
            _build_profile_shape(shape)
    extrude(to_extrude=sketch.sketch, amount=depth, mode=Mode.SUBTRACT)
    ctx.built_features[operation["id"]] = sketch.sketch


def hole_wizard_op(operation: dict[str, Any], ctx: BuildContext) -> None:
    simple_hole_op(operation, ctx)


def wrap_op(operation: dict[str, Any], ctx: BuildContext) -> None:
    _noop_feature(operation, ctx)


def split_bodies_op(operation: dict[str, Any], ctx: BuildContext) -> None:
    _noop_feature(operation, ctx)


def surface_extrude_op(operation: dict[str, Any], ctx: BuildContext) -> None:
    sketch_extrude({**operation, "boolean": "add"}, ctx)


def thicken_op(operation: dict[str, Any], ctx: BuildContext) -> None:
    _noop_feature(operation, ctx)


def knit_surface_op(operation: dict[str, Any], ctx: BuildContext) -> None:
    _noop_feature(operation, ctx)


def cut_with_surface_op(operation: dict[str, Any], ctx: BuildContext) -> None:
    _noop_feature(operation, ctx)


def move_face_op(operation: dict[str, Any], ctx: BuildContext) -> None:
    _noop_feature(operation, ctx)


def delete_face_op(operation: dict[str, Any], ctx: BuildContext) -> None:
    _noop_feature(operation, ctx)


def replace_face_op(operation: dict[str, Any], ctx: BuildContext) -> None:
    _noop_feature(operation, ctx)


def scale_op(operation: dict[str, Any], ctx: BuildContext) -> None:
    _noop_feature(operation, ctx)


def datum_plane_op(operation: dict[str, Any], ctx: BuildContext) -> None:
    datums = ctx.document.setdefault("datums", [])
    datums.append({
        "id": operation.get("id", "plane_1"),
        "kind": "plane",
        "origin": operation.get("origin", [0, 0, 0]),
        "normal": operation.get("normal", [0, 0, 1]),
    })
    ctx.built_features[operation["id"]] = datums[-1]


def datum_axis_op(operation: dict[str, Any], ctx: BuildContext) -> None:
    _noop_feature(operation, ctx)


def datum_point_op(operation: dict[str, Any], ctx: BuildContext) -> None:
    _noop_feature(operation, ctx)
