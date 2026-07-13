from __future__ import annotations

from pathlib import Path
from typing import Any

from ..polar import GeometryMetrics, polar_xy
from .connection_checks import (
    connection_diameter_range,
    connection_present,
    min_wall_thickness,
    no_self_intersection,
)
from .mesh_probe import SolidProbe
from .section_replay import SectionSolidProbe
from .models import CheckOutcome


class CheckContext:
    def __init__(
        self,
        *,
        ir: dict[str, Any],
        output_dir: Path,
        metrics: GeometryMetrics | None,
        metrics_payload: dict[str, Any] | None,
        step_path: Path | None,
        stl_path: Path | None,
        metrics_path: Path | None,
        preview_path: Path | None,
    ) -> None:
        self.ir = ir
        self.output_dir = output_dir
        self.metrics = metrics
        self.metrics_payload = metrics_payload or {}
        self.step_path = step_path
        self.stl_path = stl_path
        self.metrics_path = metrics_path
        self.preview_path = preview_path
        self._mesh_probe: SolidProbe | None = None
        self._section_probe: SectionSolidProbe | None = None

    def artifact_path(self, artifact: str) -> Path | None:
        if artifact == "step":
            return self.step_path
        if artifact == "stl":
            return self.stl_path
        if artifact == "metrics":
            return self.metrics_path
        if artifact == "preview":
            return self.preview_path
        return None

    def section_probe(self) -> SectionSolidProbe | None:
        if self._section_probe is not None:
            return self._section_probe
        try:
            self._section_probe = SectionSolidProbe(self.ir)
        except ValueError:
            return None
        return self._section_probe

    def mesh_probe(self) -> SolidProbe | None:
        if self._mesh_probe is not None:
            return self._mesh_probe
        if self.stl_path is None or not self.stl_path.exists():
            return None
        self._mesh_probe = SolidProbe(self.stl_path)
        return self._mesh_probe

    def probe_solid(self, x_mm: float, y_mm: float, z_mm: float) -> tuple[bool | None, dict[str, Any]]:
        section = self.section_probe()
        if section is not None:
            inside, _ = section.contains(x_mm, y_mm)
            return inside, {"probeMethod": section.method}

        mesh = self.mesh_probe()
        if mesh is None:
            return None, {
                "probeMethod": "none",
                "reason": "No IR section replay or STL mesh available for solid probing.",
            }

        inside, probe_error = mesh.contains(x_mm, y_mm, z_mm)
        details: dict[str, Any] = {"probeMethod": "stl_mesh", "watertight": mesh.watertight}
        if probe_error:
            return None, {**details, "reason": probe_error}
        return inside, details

    def default_z_mm(self, check: dict[str, Any]) -> float:
        if "zMm" in check:
            return float(check["zMm"])
        if self.metrics is not None:
            bbox = self.metrics.bounding_box_mm
            return (bbox.z_min + bbox.z_max) / 2.0
        bbox = self.metrics_payload.get("boundingBoxMm") or {}
        if bbox:
            return (float(bbox["zMin"]) + float(bbox["zMax"])) / 2.0
        return 0.0

    def metric_value(self, metric_name: str) -> Any:
        if metric_name == "massKg":
            if self.metrics is not None:
                return self.metrics.mass_kg
            return self.metrics_payload.get("massKg")
        if metric_name == "volumeMm3":
            if self.metrics is not None:
                return self.metrics.volume_mm3
            return self.metrics_payload.get("volumeMm3")
        if metric_name == "slotCount":
            if self.metrics is not None:
                return self.metrics.slot_count
            return self.metrics_payload.get("slotCount")
        provenance = self.ir.get("provenance") or {}
        analysis = provenance.get("crossSectionAnalysis") or {}
        if metric_name in analysis:
            return analysis[metric_name]
        if metric_name in provenance:
            return provenance[metric_name]
        return self.metrics_payload.get(metric_name)


def run_check(context: CheckContext, check: dict[str, Any]) -> CheckOutcome:
    kind = str(check["kind"])
    check_id = str(check["id"])
    severity = str(check.get("severity", "error"))
    default_message = str(check.get("message") or f"Geometry check '{check_id}' failed.")

    handlers = {
        "artifact_present": _artifact_present,
        "metric_equals": _metric_equals,
        "metric_range": _metric_range,
        "bounding_box_within": _bounding_box_within,
        "mass_positive": _mass_positive,
        "golden_mass": _golden_mass,
        "polar_point_in_solid": _polar_point_in_solid,
        "polar_point_not_in_solid": _polar_point_not_in_solid,
        "connection_present": connection_present,
        "connection_diameter_range": connection_diameter_range,
        "no_self_intersection": no_self_intersection,
        "min_wall_thickness": min_wall_thickness,
    }
    handler = handlers.get(kind)
    if handler is None:
        return CheckOutcome(
            id=check_id,
            kind=kind,
            severity=severity,
            passed=False,
            message=f"Unsupported geometry check kind '{kind}'.",
        )
    return handler(context, check, check_id, severity, default_message)


def _artifact_present(
    context: CheckContext,
    check: dict[str, Any],
    check_id: str,
    severity: str,
    default_message: str,
) -> CheckOutcome:
    artifact = str(check["artifact"])
    path = context.artifact_path(artifact)
    passed = path is not None and path.exists()
    return CheckOutcome(
        id=check_id,
        kind="artifact_present",
        severity=severity,
        passed=passed,
        message=default_message if not passed else f"{artifact} artifact present.",
        details={"artifact": artifact, "path": str(path) if path else None},
    )


def _metric_equals(
    context: CheckContext,
    check: dict[str, Any],
    check_id: str,
    severity: str,
    default_message: str,
) -> CheckOutcome:
    metric = str(check["metric"])
    actual = context.metric_value(metric)
    expected = check["expected"]
    passed = actual == expected
    return CheckOutcome(
        id=check_id,
        kind="metric_equals",
        severity=severity,
        passed=passed,
        message=default_message
        if not passed
        else f"{metric} equals expected value {expected}.",
        details={"metric": metric, "actual": actual, "expected": expected},
    )


def _metric_range(
    context: CheckContext,
    check: dict[str, Any],
    check_id: str,
    severity: str,
    default_message: str,
) -> CheckOutcome:
    metric = str(check["metric"])
    actual = context.metric_value(metric)
    if actual is None or not isinstance(actual, (int, float)):
        return CheckOutcome(
            id=check_id,
            kind="metric_range",
            severity=severity,
            passed=False,
            message=f"Metric '{metric}' is missing or not numeric.",
            details={"metric": metric, "actual": actual},
        )
    minimum = check.get("min")
    maximum = check.get("max")
    passed = True
    if minimum is not None and actual < minimum:
        passed = False
    if maximum is not None and actual > maximum:
        passed = False
    return CheckOutcome(
        id=check_id,
        kind="metric_range",
        severity=severity,
        passed=passed,
        message=default_message if not passed else f"{metric} within configured range.",
        details={"metric": metric, "actual": actual, "min": minimum, "max": maximum},
    )


def _bounding_box_within(
    context: CheckContext,
    check: dict[str, Any],
    check_id: str,
    severity: str,
    default_message: str,
) -> CheckOutcome:
    expected = check.get("expectedBoundingBoxMm") or {}
    tolerance = float(check.get("toleranceMm", 1.0))
    if context.metrics is not None:
        actual = context.metrics.bounding_box_mm.as_dict()
    else:
        actual = context.metrics_payload.get("boundingBoxMm") or {}
    if not actual or not expected:
        return CheckOutcome(
            id=check_id,
            kind="bounding_box_within",
            severity=severity,
            passed=False,
            message="Bounding box data is missing for comparison.",
            details={"actual": actual, "expected": expected},
        )

    violations: list[str] = []
    for axis in ("xMin", "xMax", "yMin", "yMax", "zMin", "zMax"):
        actual_value = float(actual[axis])
        expected_value = float(expected[axis])
        if axis.endswith("Min") and actual_value < expected_value - tolerance:
            violations.append(f"{axis}: {actual_value:.3f} < {expected_value - tolerance:.3f}")
        if axis.endswith("Max") and actual_value > expected_value + tolerance:
            violations.append(f"{axis}: {actual_value:.3f} > {expected_value + tolerance:.3f}")

    passed = not violations
    return CheckOutcome(
        id=check_id,
        kind="bounding_box_within",
        severity=severity,
        passed=passed,
        message=default_message if not passed else "Bounding box within expected envelope.",
        details={"actual": actual, "expected": expected, "toleranceMm": tolerance, "violations": violations},
    )


def _mass_positive(
    context: CheckContext,
    check: dict[str, Any],
    check_id: str,
    severity: str,
    default_message: str,
) -> CheckOutcome:
    mass = context.metric_value("massKg")
    passed = isinstance(mass, (int, float)) and mass > 0
    return CheckOutcome(
        id=check_id,
        kind="mass_positive",
        severity=severity,
        passed=passed,
        message=default_message if not passed else "Mass is positive.",
        details={"massKg": mass},
    )


def _golden_mass(
    context: CheckContext,
    check: dict[str, Any],
    check_id: str,
    severity: str,
    default_message: str,
) -> CheckOutcome:
    hints = context.ir.get("validationHints") or {}
    if hints.get("referenceDemoScale"):
        return CheckOutcome(
            id=check_id,
            kind="golden_mass",
            severity=severity,
            passed=True,
            skipped=True,
            message=(
                "Golden mass check skipped because validationHints.referenceDemoScale indicates "
                "a non-production reference part."
            ),
            details={"referenceDemoScale": hints.get("referenceDemoScale")},
        )

    actual = context.metric_value("massKg")
    expected = float(check["expected"])
    tolerance_fraction = float(check.get("toleranceFraction", 0.05))
    if not isinstance(actual, (int, float)):
        return CheckOutcome(
            id=check_id,
            kind="golden_mass",
            severity=severity,
            passed=False,
            message="Mass metric is missing for golden mass comparison.",
            details={"actual": actual, "expected": expected},
        )
    delta_fraction = abs(actual - expected) / expected
    passed = delta_fraction <= tolerance_fraction
    return CheckOutcome(
        id=check_id,
        kind="golden_mass",
        severity=severity,
        passed=passed,
        message=default_message if not passed else "Mass within golden tolerance.",
        details={
            "actual": actual,
            "expected": expected,
            "deltaFraction": delta_fraction,
            "toleranceFraction": tolerance_fraction,
        },
    )


def _polar_point_in_solid(
    context: CheckContext,
    check: dict[str, Any],
    check_id: str,
    severity: str,
    default_message: str,
) -> CheckOutcome:
    return _polar_point_probe(context, check, check_id, severity, default_message, expect_solid=True)


def _polar_point_not_in_solid(
    context: CheckContext,
    check: dict[str, Any],
    check_id: str,
    severity: str,
    default_message: str,
) -> CheckOutcome:
    return _polar_point_probe(context, check, check_id, severity, default_message, expect_solid=False)


def _polar_point_probe(
    context: CheckContext,
    check: dict[str, Any],
    check_id: str,
    severity: str,
    default_message: str,
    *,
    expect_solid: bool,
) -> CheckOutcome:
    center_angle = float(check["centerAngleDeg"])
    angle = float(check["angleDeg"])
    radius = float(check["radiusMm"])
    z_mm = context.default_z_mm(check)
    x_mm, y_mm = polar_xy(center_angle + angle, radius)

    inside, probe_details = context.probe_solid(x_mm, y_mm, z_mm)
    if inside is None:
        return CheckOutcome(
            id=check_id,
            kind=str(check["kind"]),
            severity=severity,
            passed=False,
            message=str(probe_details.get("reason") or "Solid probe could not be evaluated."),
            details={
                "centerAngleDeg": center_angle,
                "angleDeg": angle,
                "absoluteAngleDeg": center_angle + angle,
                "radiusMm": radius,
                "xMm": x_mm,
                "yMm": y_mm,
                "zMm": z_mm,
                **probe_details,
            },
        )

    passed = inside if expect_solid else not inside
    angle_label = center_angle + angle
    expectation = "solid" if expect_solid else "void"
    actual = "solid" if inside else "void"
    message = (
        default_message
        if not passed
        else f"Polar probe at angle {angle_label:.3f} deg, R={radius:.3f} mm is {actual} as expected."
    )
    return CheckOutcome(
        id=check_id,
        kind=str(check["kind"]),
        severity=severity,
        passed=passed,
        message=message,
        details={
            "centerAngleDeg": center_angle,
            "angleDeg": angle,
            "absoluteAngleDeg": angle_label,
            "radiusMm": radius,
            "xMm": x_mm,
            "yMm": y_mm,
            "zMm": z_mm,
            "insideSolid": inside,
            "expected": expectation,
            "actual": actual,
            **probe_details,
        },
    )
