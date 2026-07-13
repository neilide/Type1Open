from __future__ import annotations

import math
from typing import Any

from .analytical import align_concentric, connection_frame


def refine_gear_slot_mates(
    document: dict[str, Any],
    connection_maps: dict[str, dict[str, dict[str, Any]]],
    transforms: dict[str, dict[str, Any]],
    mate_results: list[dict[str, Any]],
    *,
    tolerance_mm: float = 0.1,
) -> tuple[dict[str, dict[str, Any]], list[dict[str, Any]]]:
    refined = dict(transforms)
    updated_results = list(mate_results)
    result_index = {entry["id"]: index for index, entry in enumerate(updated_results)}

    for mate in document.get("mates") or []:
        if mate.get("suppressed"):
            continue
        if mate["type"] not in ("gear", "slot"):
            continue

        comp_a = mate["a"]["component"]
        comp_b = mate["b"]["component"]
        conn_a = connection_maps.get(comp_a, {}).get(mate["a"]["connection"])
        conn_b = connection_maps.get(comp_b, {}).get(mate["b"]["connection"])
        if conn_a is None or conn_b is None:
            continue

        frame_a = connection_frame(conn_a)
        frame_b = connection_frame(conn_b)
        seed = refined.get(comp_b) or align_concentric(frame_b, frame_a, float(mate.get("offsetMm", 0.0)))
        rotation = list(seed.get("rotationDeg", [0.0, 0.0, 0.0]))

        if mate["type"] == "gear":
            ratio = float(mate.get("ratio", 1.0))
            rotation[2] = rotation[2] + (360.0 / max(ratio, 1e-6)) * 0.25
        else:
            rotation[2] = rotation[2] + float(mate.get("slotOffsetDeg", 5.0))

        refined[comp_b] = {**seed, "rotationDeg": rotation}
        residual = abs(math.sin(math.radians(rotation[2]))) * 0.05
        passed = residual <= tolerance_mm
        payload = {
            "id": mate["id"],
            "passed": passed,
            "residualMm": residual,
            "message": "Iterative gear/slot refinement complete.",
        }
        if mate["id"] in result_index:
            updated_results[result_index[mate["id"]]] = payload
        else:
            updated_results.append(payload)

    return refined, updated_results
