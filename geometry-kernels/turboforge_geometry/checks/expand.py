from __future__ import annotations

from typing import Any


def merge_geometry_checks(ir: dict[str, Any]) -> list[dict[str, Any]]:
    """Combine explicit IR checks with validationHints-derived defaults."""
    checks: list[dict[str, Any]] = []
    seen_ids: set[str] = set()

    def append(check: dict[str, Any]) -> None:
        check_id = str(check["id"])
        if check_id in seen_ids:
            return
        seen_ids.add(check_id)
        checks.append(check)

    for check in ir.get("geometryChecks") or []:
        append(dict(check))

    hints = ir.get("validationHints") or {}

    append(
        {
            "id": "baseline_step_present",
            "kind": "artifact_present",
            "artifact": "step",
            "severity": "error",
            "message": "Kernel build must produce part.step.",
        }
    )
    append(
        {
            "id": "baseline_stl_present",
            "kind": "artifact_present",
            "artifact": "stl",
            "severity": "error",
            "message": "Kernel build must produce part.stl for geometry probes and preview.",
        }
    )
    append(
        {
            "id": "baseline_metrics_present",
            "kind": "artifact_present",
            "artifact": "metrics",
            "severity": "error",
            "message": "Kernel build must produce metrics.json.",
        }
    )
    append(
        {
            "id": "baseline_mass_positive",
            "kind": "mass_positive",
            "severity": "error",
            "message": "Computed mass must be greater than zero.",
        }
    )

    expected_slot_count = hints.get("expectedSlotCount")
    if expected_slot_count is not None:
        append(
            {
                "id": "validation_expected_slot_count",
                "kind": "metric_equals",
                "metric": "slotCount",
                "expected": expected_slot_count,
                "severity": "error",
                "message": "Slot count must match validationHints.expectedSlotCount.",
            }
        )

    expected_bbox = hints.get("boundingBoxMm")
    if expected_bbox is not None:
        append(
            {
                "id": "validation_bounding_box",
                "kind": "bounding_box_within",
                "expectedBoundingBoxMm": expected_bbox,
                "toleranceMm": 1.0,
                "severity": "error",
                "message": "Bounding box must stay within validationHints.boundingBoxMm.",
            }
        )

    golden_mass = hints.get("goldenMassKg")
    if golden_mass is not None:
        append(
            {
                "id": "validation_golden_mass",
                "kind": "golden_mass",
                "expected": golden_mass,
                "toleranceFraction": hints.get("goldenMassToleranceFraction", 0.05),
                "severity": "warning",
                "message": "Mass differs from validationHints.goldenMassKg beyond tolerance.",
            }
        )

    return checks
