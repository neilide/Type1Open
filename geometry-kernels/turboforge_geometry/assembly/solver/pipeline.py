from __future__ import annotations

from typing import Any

from .analytical import solve_assembly_tree
from .iterative import refine_gear_slot_mates


def detect_mate_cycles(document: dict[str, Any]) -> set[str]:
    """Mark mates participating in component cycles as soft constraints."""
    parent: dict[str, str] = {}
    cyclic: set[str] = set()
    for mate in document.get("mates") or []:
        comp_a = mate["a"]["component"]
        comp_b = mate["b"]["component"]
        if comp_a in parent and comp_b in parent:
            cyclic.add(mate["id"])
        parent[comp_b] = comp_a
    return cyclic


def solve_assembly_pipeline(
    document: dict[str, Any],
    connection_maps: dict[str, dict[str, dict[str, Any]]],
    *,
    tolerance_mm: float = 0.1,
) -> dict[str, Any]:
    analytical = solve_assembly_tree(document, connection_maps)
    cyclic = detect_mate_cycles(document)

    mate_results = list(analytical.get("mates") or [])
    for entry in mate_results:
        if entry["id"] in cyclic:
            entry["message"] = f"{entry.get('message', '')} (soft: cycle detected)".strip()
            entry["residualMm"] = max(float(entry.get("residualMm") or 0.0), 0.01)

    transforms, mate_results = refine_gear_slot_mates(
        document,
        connection_maps,
        analytical.get("transforms") or {},
        mate_results,
        tolerance_mm=tolerance_mm,
    )

    blocking = all(entry.get("passed", False) for entry in mate_results) if mate_results else True
    return {
        "schemaVersion": "1.0",
        "status": "solved" if blocking else "underconstrained",
        "ground": analytical.get("ground"),
        "transforms": transforms,
        "mates": mate_results,
        "dof": analytical.get("dof"),
        "solver": {"analytical": True, "iterative": True, "softCycles": sorted(cyclic)},
    }
