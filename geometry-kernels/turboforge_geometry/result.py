from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from .polar import GeometryMetrics


def write_metrics(path: Path, metrics: GeometryMetrics, part_id: str) -> None:
    payload = {
        "schemaVersion": "1.0",
        "partId": part_id,
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        **metrics.as_dict(),
    }
    path.write_text(json.dumps(payload, indent=2), encoding="utf-8")


def write_kernel_build_result(
    path: Path,
    *,
    success: bool,
    part_id: str,
    geometry_ir_path: Path,
    output_dir: Path,
    step_path: Path | None,
    stl_path: Path | None,
    preview_path: Path | None,
    metrics_path: Path | None,
    geometry_check_path: Path | None,
    metrics: GeometryMetrics | None,
    geometry_checks_passed: bool | None,
    geometry_checks_blocking_passed: bool | None,
    warnings: list[str],
    errors: list[str],
) -> dict[str, Any]:
    artifacts: list[dict[str, str]] = []
    if step_path is not None:
        artifacts.append({"label": "STEP export", "path": str(step_path), "type": "step"})
    if stl_path is not None:
        artifacts.append({"label": "STL export", "path": str(stl_path), "type": "stl"})
    if preview_path is not None:
        artifacts.append({"label": "Preview image", "path": str(preview_path), "type": "preview"})
    if metrics_path is not None:
        artifacts.append({"label": "Geometry metrics", "path": str(metrics_path), "type": "metrics"})
    if geometry_check_path is not None:
        artifacts.append(
            {
                "label": "Geometry check result",
                "path": str(geometry_check_path),
                "type": "geometry_checks",
            }
        )

    payload: dict[str, Any] = {
        "success": success,
        "part_id": part_id,
        "geometry_ir": str(geometry_ir_path.resolve()),
        "output_directory": str(output_dir.resolve()),
        "step": str(step_path.resolve()) if step_path else None,
        "stl": str(stl_path.resolve()) if stl_path else None,
        "preview": str(preview_path.resolve()) if preview_path else None,
        "metrics": str(metrics_path.resolve()) if metrics_path else None,
        "geometry_checks": str(geometry_check_path.resolve()) if geometry_check_path else None,
        "geometry_checks_passed": geometry_checks_passed,
        "geometry_checks_blocking_passed": geometry_checks_blocking_passed,
        "mass_kg": metrics.mass_kg if metrics else None,
        "warnings": warnings,
        "errors": errors,
        "artifacts": artifacts,
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }
    path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return payload
