from __future__ import annotations

import json
import os
import time
from pathlib import Path
from typing import Any

from .backends.build123d_backend import Build123dBackend
from .normalize import normalize_part_ir
from .polar import GeometryMetrics
from .checks import run_geometry_checks, write_geometry_check_result
from .connections.extract import extract_connections
from .result import write_metrics, write_part_build_result
from .validate import validate_ir
from .feature import export_topology_index, build_feature_graph


BACKENDS = {
    Build123dBackend.name: Build123dBackend(),
}


def _studio_profile() -> bool:
    return os.environ.get("TURBOFORGE_BUILD_PROFILE", "full") == "studio"


def apply_rollback(document: dict[str, Any]) -> dict[str, Any]:
    """Suppress operations after the rollback bar (`rollbackIndex` = index of
    the last active operation). Rolled-back features are excluded from the
    build, checks, topology index, and feature graph — SolidWorks rollback
    semantics."""
    rollback_index = document.get("rollbackIndex")
    if not isinstance(rollback_index, int):
        return document
    operations = document.get("operations") or document.get("features") or []
    if rollback_index >= len(operations) - 1:
        document.pop("rollbackIndex", None)
        return document
    if rollback_index < 0:
        active: list[Any] = []
    else:
        active = list(operations[: rollback_index + 1])
    document["operations"] = active
    document["features"] = active
    document.pop("rollbackIndex", None)
    return document


def run_geometry_ir(
    geometry_ir_path: Path,
    output_dir: Path,
    *,
    backend_name: str | None = None,
) -> dict[str, Any]:
    total_started = time.perf_counter()
    timings_ms: dict[str, float] = {}
    studio = _studio_profile()
    output_dir.mkdir(parents=True, exist_ok=True)

    document = normalize_part_ir(json.loads(geometry_ir_path.read_text(encoding="utf-8")))
    document = apply_rollback(document)
    errors = validate_ir(document)
    if errors:
        raise ValueError("Part IR validation failed:\n- " + "\n- ".join(errors))

    selected_backend = backend_name or document.get("backend", Build123dBackend.name)
    backend = BACKENDS.get(selected_backend)
    if backend is None:
        raise ValueError(f"Unsupported backend '{selected_backend}'.")

    build_started = time.perf_counter()
    build_output = backend.build(document, output_dir)
    timings_ms["backend_build"] = (time.perf_counter() - build_started) * 1000.0
    phase_timings_path = output_dir / "kernel_phase_timings.json"
    if phase_timings_path.exists():
        phase_timings = json.loads(phase_timings_path.read_text(encoding="utf-8"))
        if isinstance(phase_timings, dict):
            timings_ms.update({key: float(value) for key, value in phase_timings.items()})
    if len(build_output) == 4:
        solid, metrics, warnings, viewport_export = build_output
    elif len(build_output) == 3:
        solid, metrics, warnings = build_output
        viewport_export = None
    else:
        raise RuntimeError("Backend build returned unexpected payload.")

    metrics_path = output_dir / "metrics.json"
    write_metrics(metrics_path, metrics, document["partId"])

    step_path = output_dir / "part.step"
    stl_path = output_dir / "part.stl"
    gltf_path = output_dir / "part.gltf"
    preview_path = output_dir / "preview.png"
    connection_path = output_dir / "connection.json"
    if not studio and not connection_path.exists():
        extract_connections(document, output_dir)

    checks_started = time.perf_counter()
    if studio:
        from .checks.models import GeometryCheckReport

        check_report = GeometryCheckReport(
            part_id=str(document.get("partId", "part")),
            passed=True,
            blocking_passed=True,
            checks=(),
            warnings=(),
            errors=(),
        )
    else:
        check_report = run_geometry_checks(
            document,
            output_dir,
            geometry_ir_path=geometry_ir_path,
            metrics=metrics,
            metrics_path=metrics_path,
            step_path=step_path if step_path.exists() else None,
            stl_path=stl_path if stl_path.exists() else None,
            preview_path=preview_path if preview_path.exists() else None,
        )
    timings_ms["checks"] = (time.perf_counter() - checks_started) * 1000.0
    geometry_check_path = output_dir / "geometry_check_result.json"
    if not studio:
        write_geometry_check_result(geometry_check_path, check_report)

    topology_started = time.perf_counter()
    export_topology_index(
        document,
        output_dir,
        solid=None if studio or viewport_export is not None else solid,
        viewport_export=viewport_export,
        skip_edge_export=studio,
    )
    timings_ms["topology_export"] = (time.perf_counter() - topology_started) * 1000.0
    graph = build_feature_graph(document)
    (output_dir / "part_model_graph.json").write_text(
        json.dumps({"nodes": list(graph.nodes.keys()), "parents": graph.parents, "children": graph.children}, indent=2),
        encoding="utf-8",
    )

    combined_warnings = list(metrics.warnings) + list(check_report.warnings)
    combined_errors = list(check_report.errors)
    build_success = check_report.blocking_passed
    timings_ms["total"] = (time.perf_counter() - total_started) * 1000.0

    part_build_path = output_dir / "part_build_result.json"
    return write_part_build_result(
        part_build_path,
        success=build_success,
        part_id=document["partId"],
        part_ir_path=geometry_ir_path,
        output_dir=output_dir,
        step_path=step_path if step_path.exists() else None,
        stl_path=stl_path if stl_path.exists() else None,
        gltf_path=gltf_path if gltf_path.exists() else None,
        preview_path=preview_path if preview_path.exists() else None,
        metrics_path=metrics_path if metrics_path.exists() else None,
        connection_path=connection_path if connection_path.exists() else None,
        geometry_check_path=geometry_check_path if geometry_check_path.exists() else None,
        metrics=metrics,
        geometry_checks_passed=check_report.passed,
        geometry_checks_blocking_passed=check_report.blocking_passed,
        warnings=combined_warnings,
        errors=combined_errors,
        timings_ms=timings_ms,
    )
