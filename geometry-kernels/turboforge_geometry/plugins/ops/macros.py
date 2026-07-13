from __future__ import annotations

import math
from typing import Any

from build123d import BuildSketch, Circle, Mode, Plane, Polygon, extrude

from .context import BuildContext
from .sketch_resolver import rectangle_points


def helical_groove(operation: dict[str, Any], ctx: BuildContext) -> None:
    pitch = float(operation["pitchMm"])
    depth = float(operation["depthMm"])
    diameter = float(operation["diameterMm"])
    length = float(operation["lengthMm"])
    turns = max(1, int(length / pitch))
    radius = diameter / 2.0
    for index in range(turns):
        angle = index * 360.0 / turns
        z = -length / 2.0 + index * pitch
        x = radius * math.cos(math.radians(angle))
        y = radius * math.sin(math.radians(angle))
        with BuildSketch(Plane(origin=(x, y, z), z_dir=(0, 0, 1))) as sketch:
            Circle(depth / 2.0)
        extrude(to_extrude=sketch.sketch, amount=depth, mode=Mode.SUBTRACT)


def airfoil_stack(operation: dict[str, Any], ctx: BuildContext) -> None:
    sections = operation["sections"]
    profiles: list[list[tuple[float, float]]] = []
    for section in sections:
        chord = float(section["chordMm"])
        thickness = float(section["thicknessMm"])
        profiles.append(
            [
                (0.0, 0.0),
                (chord * 0.25, thickness / 2.0),
                (chord * 0.75, thickness / 2.0),
                (chord, 0.0),
                (chord * 0.75, -thickness / 2.0),
                (chord * 0.25, -thickness / 2.0),
            ]
        )
    from build123d import BuildPart, loft

    with BuildPart() as part:
        loft_sections = []
        for index, profile in enumerate(profiles):
            z = float(sections[index]["zMm"])
            with BuildSketch(Plane.XY.offset(z)) as sketch:
                Polygon(*profile)
            loft_sections.append(sketch.sketch)
        loft(sections=loft_sections)


def bolt_circle_holes(operation: dict[str, Any], ctx: BuildContext) -> None:
    pcd = float(operation["pcdRadiusMm"])
    hole_d = float(operation["holeDiameterMm"])
    count = int(operation["count"])
    full_angle = float(operation.get("fullAngleDeg", 360.0))
    depth = float(operation.get("depthMm", ctx.thickness_mm * 1.05))
    through_all = bool(operation.get("throughAll", True))
    for index in range(count):
        angle = index * full_angle / count
        x = pcd * math.cos(math.radians(angle))
        y = pcd * math.sin(math.radians(angle))
        with BuildSketch(Plane(origin=(x, y, 0), z_dir=(0, 0, 1))) as sketch:
            Circle(hole_d / 2.0)
        if through_all:
            extrude(to_extrude=sketch.sketch, amount=depth, both=True, mode=Mode.SUBTRACT)
        else:
            extrude(to_extrude=sketch.sketch, amount=depth, mode=Mode.SUBTRACT)
