from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from .flat_pattern_export import export_flat_pattern_dxf, export_flat_pattern_json, export_flat_pattern_svg
from .unfold_engine import unfold_flat_pattern


def maybe_export_sheet_metal_artifacts(document: dict[str, Any], output_dir: Path) -> dict[str, str] | None:
    if not document.get("sheetMetal"):
        return None
    has_sheet_ops = any(
        str(operation.get("op", "")).startswith("sheet_")
        for operation in document.get("operations") or document.get("features") or []
    )
    if not has_sheet_ops:
        return None

    pattern = unfold_flat_pattern(document)
    artifacts = {
        "flat_pattern.json": str(export_flat_pattern_json(pattern, output_dir)),
        "flat_pattern.dxf": str(export_flat_pattern_dxf(pattern, output_dir)),
        "flat_pattern.svg": str(export_flat_pattern_svg(pattern, output_dir)),
    }
    metrics = {
        "schemaVersion": "1.0",
        "bendCount": len(pattern.get("bendLines") or []),
        "developedLengthMm": pattern.get("developedLengthMm"),
        "minFlangeMm": float(document.get("sheetMetal", {}).get("thicknessMm", 1.5)) * 3.0,
    }
    metrics_path = output_dir / "sheet_metal_metrics.json"
    metrics_path.write_text(json.dumps(metrics, indent=2), encoding="utf-8")
    artifacts["sheet_metal_metrics.json"] = str(metrics_path)
    return artifacts
