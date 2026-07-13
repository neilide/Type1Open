"""Tests for BRep topology export and face triangle mapping."""

from __future__ import annotations

import json
from pathlib import Path

from build123d import BuildPart, BuildSketch, Circle, extrude

from turboforge_geometry.brep_viewport_mesh import export_viewport_gltf, tessellate_solid_for_viewport
from turboforge_geometry.feature import export_topology_index


def test_tessellate_cylinder_faces():
    with BuildPart() as part:
        with BuildSketch():
            Circle(10)
        extrude(amount=5)
    solid = part.part
    export = tessellate_solid_for_viewport(solid)
    assert export.triangle_count > 0
    assert len(export.triangle_face_ids) == export.triangle_count
    assert len(export.faces) == 3
    assert all(face.triangle_range[1] > face.triangle_range[0] for face in export.faces)


def test_tessellate_cylinder_logical_group():
    with BuildPart() as part:
        with BuildSketch():
            Circle(10)
        extrude(amount=5)
    solid = part.part
    export = tessellate_solid_for_viewport(solid)
    cylindrical = [face for face in export.faces if face.kind == "cylindrical"]
    assert len(cylindrical) == 1
    cyl_index = export.faces.index(cylindrical[0])
    assert cylindrical[0].logical_group_id is not None
    assert export.logical_groups
    assert export.logical_groups[0].face_indices == (cyl_index,)


def test_export_topology_index_brep(tmp_path: Path):
    with BuildPart() as part:
        with BuildSketch():
            Circle(10)
        extrude(amount=5)
    solid = part.part
    document = {"partId": "demo", "operations": [{"id": "e1", "op": "sketch_extrude"}]}
    payload = export_topology_index(document, tmp_path, solid=solid)
    assert payload["schemaVersion"] == "2.0"
    assert len(payload["faces"]) == 3
    map_path = tmp_path / "face_triangle_map.json"
    assert map_path.exists()
    face_map = json.loads(map_path.read_text(encoding="utf-8"))
    assert face_map["triangleCount"] == payload["triangleCount"]
    assert len(face_map["triangleFaceIds"]) == face_map["triangleCount"]


def test_export_viewport_gltf_matches_map(tmp_path: Path):
    with BuildPart() as part:
        with BuildSketch():
            Circle(10)
        extrude(amount=5)
    solid = part.part
    gltf_path = tmp_path / "part.gltf"
    export = export_viewport_gltf(solid, gltf_path)
    assert gltf_path.exists()
    assert export.triangle_count > 0
    assert len(export.normals) == len(export.vertices)
    gltf = json.loads(gltf_path.read_text(encoding="utf-8"))
    attrs = gltf["meshes"][0]["primitives"][0]["attributes"]
    assert "POSITION" in attrs
    assert "NORMAL" in attrs, "glTF must include vertex normals for smooth curved shading"


def test_sketch_extrude_analytic_circles_produce_distinct_cylindrical_groups(tmp_path: Path):
    """Circle profiles must extrude to true cylinders with per-shape logical groups."""
    from build123d import BuildSketch, Locations, Mode, Plane

    from turboforge_geometry.plugins.ops.primitives import sketch_extrude
    from turboforge_geometry.plugins.ops.context import BuildContext

    document = {
        "partId": "multi_cyl",
        "sketches": [
            {
                "id": "sk_base",
                "support": {"kind": "default_plane", "planeId": "top_plane"},
                "plane": {"kind": "top"},
                "entities": [{"kind": "circle", "center": [0, 0], "radiusMm": 50}],
            },
            {
                "id": "sk_boss",
                "support": {"kind": "planar_face", "faceId": "face_top"},
                "plane": {
                    "kind": "custom",
                    "origin": [0, 0, 20],
                    "normal": [0, 0, 1],
                    "xAxis": [1, 0, 0],
                },
                "entities": [{"kind": "circle", "center": [20, 30], "radiusMm": 12}],
            },
        ],
        "operations": [
            {
                "id": "feature_1",
                "op": "sketch_extrude",
                "profileRef": "sk_base",
                "depthMm": 20,
                "boolean": "add",
            },
            {
                "id": "feature_2",
                "op": "sketch_extrude",
                "profileRef": "sk_boss",
                "depthMm": 10,
                "boolean": "add",
            },
        ],
    }

    with BuildPart() as part:
        ctx = BuildContext(document=document, thickness_mm=20, output_dir=tmp_path, pattern_targets=set())
        sketch_extrude(document["operations"][0], ctx)
        sketch_extrude(document["operations"][1], ctx)
        solid = part.part

    export = tessellate_solid_for_viewport(solid)
    cylindrical = [face for face in export.faces if face.kind == "cylindrical"]
    assert len(cylindrical) == 2
    group_ids = {face.logical_group_id for face in cylindrical}
    assert len(group_ids) == 2
    assert all(face.radius is not None and face.radius > 0 for face in cylindrical)
    assert all(face.axis_origin is not None for face in cylindrical)

    payload = export_topology_index(document, tmp_path, viewport_export=export)
    face_map = json.loads((tmp_path / "face_triangle_map.json").read_text(encoding="utf-8"))
    assert face_map["triangleCount"] == payload["triangleCount"]
    cyl_groups = [group for group in face_map["logicalGroups"] if group["kind"] == "cylindrical"]
    assert len(cyl_groups) == 2
