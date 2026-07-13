from __future__ import annotations

import math
from typing import Any

from .bend_graph import BendGraph, build_bend_graph
from .bend_table import bend_allowance_mm


def unfold_flat_pattern(document: dict[str, Any]) -> dict[str, Any]:
    sheet = document.get("sheetMetal") or {}
    thickness = float(sheet.get("thicknessMm", 1.5))
    k_factor = float(sheet.get("kFactor", 0.44))
    graph = build_bend_graph(document)

    width = 120.0
    height = 80.0
    for operation in document.get("operations") or []:
        if operation.get("op") == "sheet_base_flange":
            width = float(operation.get("widthMm", width))
            height = float(operation.get("heightMm", height))

    developed = width
    bend_lines: list[dict[str, Any]] = []
    for node in graph.nodes.values():
        if node.angle_deg <= 0:
            continue
        allowance = bend_allowance_mm(node.angle_deg, node.radius_mm, thickness, k_factor)
        developed += allowance
        bend_lines.append(
            {
                "id": node.id,
                "angleDeg": node.angle_deg,
                "allowanceMm": allowance,
                "direction": node.direction,
            }
        )

    outline = [
        [0.0, 0.0],
        [developed, 0.0],
        [developed, height],
        [0.0, height],
        [0.0, 0.0],
    ]
    return {
        "schemaVersion": "1.0",
        "units": "mm",
        "developedLengthMm": developed,
        "outline": outline,
        "bendLines": bend_lines,
        "grainDirection": sheet.get("grainDirection", "x"),
        "thicknessMm": thickness,
    }
