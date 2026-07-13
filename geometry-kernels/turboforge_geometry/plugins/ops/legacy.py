from __future__ import annotations

import math
from typing import Any

from build123d import BuildSketch, Circle, Mode, Plane, Polygon, extrude

from ...polar import resolve_profile_points
from .context import BuildContext


def annulus_extrude(operation: dict[str, Any], ctx: BuildContext) -> None:
    inner_radius = float(operation["innerRadiusMm"])
    outer_radius = float(operation["outerRadiusMm"])
    thickness_mm = float(operation.get("thicknessMm", ctx.thickness_mm))
    if outer_radius <= inner_radius:
        raise ValueError("annulus_extrude outerRadiusMm must exceed innerRadiusMm.")
    with BuildSketch(Plane.XY) as sketch:
        Circle(outer_radius)
        Circle(inner_radius, mode=Mode.SUBTRACT)
    if operation.get("midPlane", True):
        extrude(to_extrude=sketch.sketch, amount=thickness_mm / 2.0, both=True)
    else:
        extrude(to_extrude=sketch.sketch, amount=thickness_mm)


def polar_profile_cut(operation: dict[str, Any], ctx: BuildContext, *, count: int, full_angle_deg: float = 360.0) -> None:
    arc_segments = int(operation.get("arcSegments", 8))
    profile = resolve_profile_points({**operation, "centerAngleDeg": 0.0}, arc_segments=arc_segments)
    base_angle_deg = float(operation.get("centerAngleDeg", 0.0))
    angle_step = full_angle_deg / count if count > 0 else 360.0
    thickness_mm = ctx.thickness_mm

    for index in range(count):
        rotation_deg = base_angle_deg + index * angle_step
        rotated = _rotate_points(profile, rotation_deg)
        with BuildSketch(Plane.XY) as sketch:
            Polygon(*rotated)
        if operation.get("throughAll", True):
            extrude(
                to_extrude=sketch.sketch,
                amount=thickness_mm * 1.05,
                both=True,
                mode=Mode.SUBTRACT,
            )
        else:
            extrude(to_extrude=sketch.sketch, amount=thickness_mm, mode=Mode.SUBTRACT)


def circular_pattern(operation: dict[str, Any], ctx: BuildContext) -> None:
    target = ctx.find_operation(operation["targetOpId"])
    if target["op"] != "polar_profile_cut":
        raise ValueError("circular_pattern target must be polar_profile_cut.")
    polar_profile_cut(
        target,
        ctx,
        count=int(operation["count"]),
        full_angle_deg=float(operation["fullAngleDeg"]),
    )


def _rotate_points(points: list[tuple[float, float]], angle_deg: float) -> list[tuple[float, float]]:
    angle_rad = math.radians(angle_deg)
    sin_a = math.sin(angle_rad)
    cos_a = math.cos(angle_rad)
    return [(x * cos_a - y * sin_a, x * sin_a + y * cos_a) for x, y in points]
