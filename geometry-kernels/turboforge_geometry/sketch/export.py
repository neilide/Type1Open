from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from .model import SketchDocument
from .solver.planar import solve_planar_sketch


def export_sketch_solve_result(sketch: dict[str, Any], output_dir: Path) -> dict[str, Any]:
    doc = SketchDocument.from_dict(sketch)
    result = solve_planar_sketch(doc)
    payload = {
        "sketchId": sketch.get("id"),
        "status": result.get("status", "under_defined"),
        "dofRemaining": result.get("dofRemaining", 0),
        "entities": result.get("entities", []),
        "warnings": result.get("warnings", []),
    }
    output_dir.mkdir(parents=True, exist_ok=True)
    path = output_dir / f"sketch_solve_{sketch.get('id', 'unknown')}.json"
    path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return payload
