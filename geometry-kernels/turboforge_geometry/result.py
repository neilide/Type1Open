from __future__ import annotations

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
    path.write_text(__import__("json").dumps(payload, indent=2), encoding="utf-8")


def write_part_build_result(
    path: Path,
    *,
    success: bool,
    part_id: str,
    part_ir_path: Path,
    output_dir: Path,
    step_path: Path | None,
    stl_path: Path | None,
    gltf_path: Path | None,
    preview_path: Path | None,
    metrics_path: Path | None,
    connection_path: Path | None,
    geometry_check_path: Path | None,
    metrics: GeometryMetrics | None,
    geometry_checks_passed: bool | None,
    geometry_checks_blocking_passed: bool | None,
    warnings: list[str],
    errors: list[str],
    timings_ms: dict[str, float] | None = None,
) -> dict[str, Any]:
    artifacts: list[dict[str, str]] = []
    if step_path is not None:
        artifacts.append({"label": "STEP export", "path": str(step_path), "type": "step"})
    if stl_path is not None:
        artifacts.append({"label": "STL export", "path": str(stl_path), "type": "stl"})
    if gltf_path is not None:
        artifacts.append({"label": "glTF export", "path": str(gltf_path), "type": "gltf"})
    if preview_path is not None:
        artifacts.append({"label": "Preview image", "path": str(preview_path), "type": "preview"})
    if metrics_path is not None:
        artifacts.append({"label": "Geometry metrics", "path": str(metrics_path), "type": "metrics"})
    if connection_path is not None:
        artifacts.append({"label": "Connection IR", "path": str(connection_path), "type": "connection"})
    if geometry_check_path is not None:
        artifacts.append(
            {
                "label": "Geometry check result",
                "path": str(geometry_check_path),
                "type": "geometry_checks",
            }
        )

    payload: dict[str, Any] = {
        "schemaVersion": "1.0",
        "success": success,
        "part_id": part_id,
        "part_ir": str(part_ir_path.resolve()),
        "geometry_ir": str(part_ir_path.resolve()),
        "output_directory": str(output_dir.resolve()),
        "step": str(step_path.resolve()) if step_path else None,
        "stl": str(stl_path.resolve()) if stl_path else None,
        "gltf": str(gltf_path.resolve()) if gltf_path else None,
        "preview": str(preview_path.resolve()) if preview_path else None,
        "metrics": str(metrics_path.resolve()) if metrics_path else None,
        "connection": str(connection_path.resolve()) if connection_path else None,
        "geometry_checks": str(geometry_check_path.resolve()) if geometry_check_path else None,
        "geometry_checks_passed": geometry_checks_passed,
        "geometry_checks_blocking_passed": geometry_checks_blocking_passed,
        "mass_kg": metrics.mass_kg if metrics else None,
        "warnings": warnings,
        "errors": errors,
        "artifacts": artifacts,
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }
    if timings_ms:
        payload["timings_ms"] = {key: round(float(value), 3) for key, value in timings_ms.items()}
    path.write_text(__import__("json").dumps(payload, indent=2), encoding="utf-8")

    legacy_path = output_dir / "kernel_build_result.json"
    legacy_path.write_text(__import__("json").dumps(payload, indent=2), encoding="utf-8")
    return payload


def write_kernel_build_result(*args: Any, **kwargs: Any) -> dict[str, Any]:
    kwargs.setdefault("gltf_path", None)
    kwargs.setdefault("connection_path", None)
    if "geometry_ir_path" in kwargs:
        kwargs["part_ir_path"] = kwargs.pop("geometry_ir_path")
    path = args[0] if args else kwargs.get("path")
    if path is None:
        raise TypeError("write_kernel_build_result requires path")
    remaining = {k: v for k, v in kwargs.items() if k != "path"}
    return write_part_build_result(path, **remaining)
