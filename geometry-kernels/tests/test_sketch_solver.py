"""Tests for TurboForge sketch IR validation and solver."""

from __future__ import annotations

from turboforge_geometry.sketch import validate_sketch, validate_sketches_in_document
from turboforge_geometry.sketch.model import SketchDocument
from turboforge_geometry.sketch.solver.planar import solve_planar_sketch


def test_validate_sketch_requires_id():
    errors = validate_sketch({"entities": []})
    assert any("missing id" in e for e in errors)


def test_validate_sketch_empty_entities_ok():
    errors = validate_sketch({"id": "s1", "entities": []})
    assert errors == []


def test_solver_fully_defined_rectangle():
    sketch = SketchDocument.from_dict(
        {
            "id": "s1",
            "sketchType": "2d",
            "support": {"kind": "default_plane", "planeId": "front_plane"},
            "entities": [
                {"id": "r1", "kind": "rectangle", "center": [0, 0], "widthMm": 10, "heightMm": 5}
            ],
            "relations": [
                {"id": "rel1", "kind": "horizontal", "entityIds": ["r1"]},
                {"id": "rel2", "kind": "vertical", "entityIds": ["r1"]},
            ],
            "dimensions": [
                {"id": "d1", "kind": "linear", "entityIds": ["r1"], "valueMm": 10},
                {"id": "d2", "kind": "linear", "entityIds": ["r1", "r1"], "valueMm": 5},
            ],
        }
    )
    result = solve_planar_sketch(sketch)
    assert result["status"] == "fully_defined"
    assert result["dofRemaining"] == 0


def test_validate_document_with_sketches():
    doc = {
        "sketches": [
            {
                "id": "profile_main",
                "sketchType": "2d",
                "support": {"kind": "default_plane", "planeId": "front_plane"},
                "entities": [{"id": "c1", "kind": "circle", "center": [0, 0], "radiusMm": 5}],
            }
        ]
    }
    errors = validate_sketches_in_document(doc)
    assert errors == []
