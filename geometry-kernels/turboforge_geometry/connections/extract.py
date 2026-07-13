from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


def extract_connections(document: dict[str, Any], output_dir: Path) -> Path:
    part_id = document["partId"]
    connections: list[dict[str, Any]] = []

    for declaration in document.get("connectionDeclarations") or []:
        entry: dict[str, Any] = {
            "id": declaration["id"],
            "kind": declaration["kind"],
            "confidence": 1.0,
            "derivedFrom": {"method": "declared", **(declaration.get("derivedFrom") or {})},
            "evidence": ["part_ir.connectionDeclarations"],
        }
        if declaration.get("role"):
            entry["role"] = declaration["role"]
        if declaration.get("diameterMm"):
            entry["diameterMm"] = declaration["diameterMm"]
        if declaration.get("axis"):
            entry["axis"] = declaration["axis"]
        if declaration.get("origin"):
            entry["origin"] = declaration["origin"]
        if declaration.get("normal"):
            entry["normal"] = declaration["normal"]
        connections.append(entry)

    for operation in document.get("operations") or []:
        if operation.get("op") == "annulus_extrude":
            inner_r = float(operation["innerRadiusMm"])
            outer_r = float(operation["outerRadiusMm"])
            connections.append(
                {
                    "id": f"{operation['id']}_inner_bore",
                    "kind": "cylindrical",
                    "role": "inner_bore",
                    "axis": {"origin": [0, 0, 0], "direction": [0, 0, 1]},
                    "diameterMm": inner_r * 2.0,
                    "confidence": 0.9,
                    "derivedFrom": {"feature": operation["id"], "method": "op_infer"},
                    "evidence": ["annulus_extrude.innerRadiusMm"],
                }
            )
            connections.append(
                {
                    "id": f"{operation['id']}_outer_cyl",
                    "kind": "cylindrical",
                    "role": "outer_surface",
                    "axis": {"origin": [0, 0, 0], "direction": [0, 0, 1]},
                    "diameterMm": outer_r * 2.0,
                    "confidence": 0.9,
                    "derivedFrom": {"feature": operation["id"], "method": "op_infer"},
                    "evidence": ["annulus_extrude.outerRadiusMm"],
                }
            )
        if operation.get("op") == "sketch_revolve":
            for entity in _find_sketch_entities(document, operation.get("profileRef", "")):
                if entity.get("kind") == "rectangle" and entity.get("role") == "bearing_journal":
                    width = float(entity.get("widthMm", 0))
                    center_z = float(entity.get("center", [0, 0])[1])
                    connections.append(
                        {
                            "id": f"{operation['id']}_journal",
                            "kind": "cylindrical",
                            "role": "bearing_journal",
                            "axis": {"origin": [0, center_z, 0], "direction": [0, 1, 0]},
                            "diameterMm": width,
                            "confidence": 0.85,
                            "derivedFrom": {"feature": operation["id"], "method": "sketch_infer"},
                            "evidence": ["sketch.entity.role"],
                        }
                    )

    payload = {
        "schemaVersion": "1.0",
        "partRef": part_id,
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "connections": connections,
    }
    path = output_dir / "connection.json"
    path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return path


def _find_sketch_entities(document: dict[str, Any], profile_ref: str) -> list[dict[str, Any]]:
    for sketch in document.get("sketches") or []:
        if sketch.get("id") == profile_ref:
            return list(sketch.get("entities") or [])
    return []
