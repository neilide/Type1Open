from __future__ import annotations

from pathlib import Path
from typing import Any

from .backends.build123d_backend import Build123dBackend
from .polar import GeometryMetrics
from .checks import run_geometry_checks, write_geometry_check_result
from .result import write_kernel_build_result, write_metrics
from .validate import validate_ir


BACKENDS = {
    Build123dBackend.name: Build123dBackend(),
}


def run_geometry_ir(
    geometry_ir_path: Path,
    output_dir: Path,
    *,
    backend_name: str | None = None,
) -> dict[str, Any]:
    output_dir.mkdir(parents=True, exist_ok=True)
    document = geometry_ir_path.read_text(encoding="utf-8")
    import json

    ir = json.loads(document)
    errors = validate_ir(ir)
    if errors:
        raise ValueError("Geometry IR validation failed:\n- " + "\n- ".join(errors))

    selected_backend = backend_name or ir.get("backend", Build123dBackend.name)
    backend = BACKENDS.get(selected_backend)
    if backend is None:
        raise ValueError(f"Unsupported backend '{selected_backend}'.")

    build_output = backend.build(ir, output_dir)
    if len(build_output) == 3:
        _, metrics, warnings = build_output
    else:
        raise RuntimeError("Backend build returned unexpected payload.")

    metrics_path = output_dir / "metrics.json"
    write_metrics(metrics_path, metrics, ir["partId"])

    step_path = output_dir / "part.step"
    stl_path = output_dir / "part.stl"
    preview_path = output_dir / "preview.png"

    check_report = run_geometry_checks(
        ir,
        output_dir,
        geometry_ir_path=geometry_ir_path,
        metrics=metrics,
        metrics_path=metrics_path,
        step_path=step_path if step_path.exists() else None,
        stl_path=stl_path if stl_path.exists() else None,
        preview_path=preview_path if preview_path.exists() else None,
    )
    geometry_check_path = output_dir / "geometry_check_result.json"
    write_geometry_check_result(geometry_check_path, check_report)

    combined_warnings = list(metrics.warnings) + list(check_report.warnings)
    combined_errors = list(check_report.errors)
    build_success = check_report.blocking_passed

    return write_kernel_build_result(
        output_dir / "kernel_build_result.json",
        success=build_success,
        part_id=ir["partId"],
        geometry_ir_path=geometry_ir_path,
        output_dir=output_dir,
        step_path=step_path if step_path.exists() else None,
        stl_path=stl_path if stl_path.exists() else None,
        preview_path=preview_path if preview_path.exists() else None,
        metrics_path=metrics_path if metrics_path.exists() else None,
        geometry_check_path=geometry_check_path if geometry_check_path.exists() else None,
        metrics=metrics,
        geometry_checks_passed=check_report.passed,
        geometry_checks_blocking_passed=check_report.blocking_passed,
        warnings=combined_warnings,
        errors=combined_errors,
    )
