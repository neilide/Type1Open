from __future__ import annotations

import json
from pathlib import Path

from turboforge_geometry.validate import validate_ir


def test_validate_part_ir_with_sketch_entities():
    doc = {
        "schemaVersion": "1.0",
        "partId": "demo",
        "units": {"length": "mm", "angle": "deg"},
        "coordinateSystem": {
            "origin": "machine_center",
            "sketchPlane": "front_xy",
            "extrudeAxis": "z_axial",
        },
        "material": {"name": "Steel", "densityKgM3": 7850},
        "sketches": [
            {
                "id": "sketch_1",
                "sketchType": "2d",
                "support": {"kind": "default_plane", "planeId": "top_plane"},
                "plane": {"kind": "top"},
                "entities": [
                    {"id": "l1", "kind": "line", "from": [0, 0], "to": [10, 0]},
                    {"id": "l2", "kind": "line", "from": [10, 0], "to": [10, 10]},
                    {"id": "l3", "kind": "line", "from": [10, 10], "to": [0, 10]},
                    {"id": "l4", "kind": "line", "from": [0, 10], "to": [0, 0]},
                ],
            }
        ],
        "operations": [
            {
                "id": "extrude_1",
                "op": "sketch_extrude",
                "profileRef": "sketch_1",
                "depthMm": 10,
                "boolean": "add",
            }
        ],
    }
    errors = validate_ir(doc)
    assert errors == []


def test_validate_new_part_fixture_file():
    repo = Path(__file__).resolve().parents[2]
    part_path = repo / "project" / "current" / "parts" / "new_part.part-ir.json"
    if not part_path.exists():
        return
    doc = json.loads(part_path.read_text(encoding="utf-8"))
    errors = validate_ir(doc)
    assert errors == []
