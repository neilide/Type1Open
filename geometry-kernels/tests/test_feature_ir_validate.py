"""Tests for TurboForge feature IR validation and graph."""

from __future__ import annotations

from turboforge_geometry.feature import build_feature_graph, export_topology_index, validate_feature, validate_operations_in_document


def test_validate_feature_requires_op():
    errors = validate_feature({"id": "f1"})
    assert any("missing op" in e for e in errors)


def test_build_feature_graph_parent_child():
    doc = {
        "operations": [
            {"id": "extrude_1", "op": "sketch_extrude", "profileRef": "sketch_1"},
            {"id": "fillet_1", "op": "fillet", "targetOpId": "extrude_1", "radiusMm": 2},
        ],
        "sketches": [{"id": "sketch_1", "entities": []}],
    }
    graph = build_feature_graph(doc)
    assert "sketch_1" in graph.parents_of("extrude_1")
    assert "extrude_1" in graph.parents_of("fillet_1")


def test_export_topology_index(tmp_path):
    doc = {"partId": "demo", "operations": [{"id": "e1", "op": "sketch_extrude"}]}
    payload = export_topology_index(doc, tmp_path)
    assert payload["faces"]
    assert (tmp_path / "topology_index.json").exists()


def test_validate_operations_in_document():
    doc = {"operations": [{"id": "e1", "op": "sketch_extrude", "profileRef": "s1"}], "sketches": []}
    errors = validate_operations_in_document(doc)
    assert errors == []
