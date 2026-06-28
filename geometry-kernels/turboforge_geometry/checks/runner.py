from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from ..polar import GeometryMetrics
from .expand import merge_geometry_checks
from .handlers import CheckContext, run_check
from .models import CheckOutcome, GeometryCheckReport


def run_geometry_checks(
    ir: dict[str, Any],
    output_dir: Path,
    *,
    geometry_ir_path: Path | None = None,
    metrics: GeometryMetrics | None = None,
    metrics_path: Path | None = None,
    step_path: Path | None = None,
    stl_path: Path | None = None,
    preview_path: Path | None = None,
) -> GeometryCheckReport:
    output_dir = output_dir.resolve()
    resolved_step = step_path or (output_dir / "part.step")
    resolved_stl = stl_path or (output_dir / "part.stl")
    resolved_metrics = metrics_path or (output_dir / "metrics.json")
    resolved_preview = preview_path or (output_dir / "preview.png")

    metrics_payload: dict[str, Any] | None = None
    if metrics is None and resolved_metrics.exists():
        metrics_payload = json.loads(resolved_metrics.read_text(encoding="utf-8"))

    context = CheckContext(
        ir=ir,
        output_dir=output_dir,
        metrics=metrics,
        metrics_payload=metrics_payload,
        step_path=resolved_step if resolved_step.exists() else None,
        stl_path=resolved_stl if resolved_stl.exists() else None,
        metrics_path=resolved_metrics if resolved_metrics.exists() else None,
        preview_path=resolved_preview if resolved_preview.exists() else None,
    )

    outcomes: list[CheckOutcome] = []
    for check in merge_geometry_checks(ir):
        outcomes.append(run_check(context, check))

    errors: list[str] = []
    warnings: list[str] = []
    for outcome in outcomes:
        if outcome.skipped:
            warnings.append(outcome.message)
            continue
        if outcome.passed:
            continue
        if outcome.severity == "error":
            errors.append(f"{outcome.id}: {outcome.message}")
        else:
            warnings.append(f"{outcome.id}: {outcome.message}")

    blocking_passed = not any(
        not outcome.passed and not outcome.skipped and outcome.severity == "error" for outcome in outcomes
    )
    passed = not any(not outcome.passed and not outcome.skipped for outcome in outcomes)

    return GeometryCheckReport(
        part_id=str(ir.get("partId", output_dir.name)),
        passed=passed,
        blocking_passed=blocking_passed,
        checks=tuple(outcomes),
        errors=tuple(errors),
        warnings=tuple(warnings),
        geometry_ir_path=str(geometry_ir_path.resolve()) if geometry_ir_path else None,
        output_directory=str(output_dir),
    )


def load_geometry_ir_for_checks(
    geometry_ir_path: Path | None,
    output_dir: Path,
) -> tuple[dict[str, Any], Path | None]:
    if geometry_ir_path is not None:
        resolved = geometry_ir_path.resolve()
        return json.loads(resolved.read_text(encoding="utf-8")), resolved

    kernel_result_path = output_dir / "kernel_build_result.json"
    if kernel_result_path.exists():
        payload = json.loads(kernel_result_path.read_text(encoding="utf-8"))
        recorded_ir = payload.get("geometry_ir")
        if recorded_ir:
            resolved = Path(recorded_ir).resolve()
            return json.loads(resolved.read_text(encoding="utf-8")), resolved

    raise FileNotFoundError(
        "Geometry IR was not provided and could not be resolved from kernel_build_result.json."
    )
