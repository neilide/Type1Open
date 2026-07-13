from __future__ import annotations

from typing import Any

from build123d import BuildPart, BuildSketch, Mode, Plane, Rectangle, extrude

from ..plugins.ops.sketch_resolver import resolve_profile_points_from_sketch


def build_folded_solid(document: dict[str, Any]) -> None:
    sheet = document.get("sheetMetal") or {}
    thickness = float(sheet.get("thicknessMm", 1.5))
    for operation in document.get("operations") or []:
        op = operation.get("op")
        if op == "sheet_base_flange":
            if "profileRef" in operation:
                points = resolve_profile_points_from_sketch(document, operation["profileRef"])
                xs = [point[0] for point in points]
                ys = [point[1] for point in points]
                width = max(xs) - min(xs) or float(operation.get("widthMm", 120))
                height = max(ys) - min(ys) or float(operation.get("heightMm", 80))
            else:
                width = float(operation.get("widthMm", 120))
                height = float(operation.get("heightMm", 80))
            with BuildSketch(Plane.XY) as sketch:
                Rectangle(width, height)
            extrude(amount=thickness, mode=Mode.ADD)
        elif op == "sheet_edge_flange":
            length = float(operation.get("lengthMm", 20))
            with BuildSketch(Plane.XY.offset(thickness)) as sketch:
                Rectangle(length, thickness)
            extrude(amount=length, mode=Mode.ADD)
