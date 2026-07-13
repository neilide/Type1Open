from __future__ import annotations

import pytest
from build123d import BuildPart, BuildSketch, Mode, Plane, Polygon, extrude

from turboforge_geometry.plugins.ops.sketch_resolver import resolve_sketch_build_plane


def test_resolve_sketch_build_plane_default_planes() -> None:
    assert resolve_sketch_build_plane({"support": {"planeId": "front_plane"}}) == Plane.XZ
    assert resolve_sketch_build_plane({"support": {"planeId": "top_plane"}}) == Plane.XY
    assert resolve_sketch_build_plane({"support": {"planeId": "right_plane"}}) == Plane.YZ
    assert resolve_sketch_build_plane({"plane": {"kind": "front"}}) == Plane.XZ


def test_extrude_depth_axis_follows_sketch_plane() -> None:
    profile = [(0, 0), (20, 0), (20, 10), (0, 10)]
    depth = 5.0

    with BuildPart() as top_part:
        with BuildSketch(Plane.XY) as sketch:
            Polygon(*profile)
        extrude(to_extrude=sketch.sketch, amount=depth, mode=Mode.ADD)

    with BuildPart() as front_part:
        with BuildSketch(Plane.XZ) as sketch:
            Polygon(*profile)
        extrude(to_extrude=sketch.sketch, amount=depth, mode=Mode.ADD)

    top_bb = top_part.part.bounding_box()
    front_bb = front_part.part.bounding_box()

    assert abs(top_bb.size.Z - depth) < 0.25
    assert abs(front_bb.size.Y - depth) < 0.25
    assert abs(top_bb.size.Y - depth) > 0.5
    assert abs(front_bb.size.Z - depth) > 0.5


def test_resolve_sketch_build_plane_planar_face_with_origin_normal() -> None:
    sketch = {
        "support": {"kind": "planar_face", "faceId": "face_front"},
        "plane": {
            "kind": "custom",
            "origin": [0.0, 25.0, 50.0],
            "normal": [0.0, 1.0, 0.0],
        },
    }
    plane = resolve_sketch_build_plane(sketch)
    assert abs(plane.origin.Y - 25.0) < 0.01
    assert abs(plane.z_dir.Y - 1.0) < 0.01
    assert abs(plane.x_dir.X + 1.0) < 0.01


def test_resolve_sketch_build_plane_uses_locked_x_axis() -> None:
    sketch = {
        "support": {"kind": "planar_face", "faceId": "face_front"},
        "plane": {
            "kind": "custom",
            "origin": [10.0, 0.0, 0.0],
            "normal": [0.0, 0.0, 1.0],
            "xAxis": [0.0, 1.0, 0.0],
        },
    }
    plane = resolve_sketch_build_plane(sketch)
    assert abs(plane.x_dir.Y - 1.0) < 0.01
    assert abs(plane.z_dir.Z - 1.0) < 0.01


def test_x_dir_from_normal_matches_studio_convention() -> None:
    from turboforge_geometry.plugins.ops.sketch_resolver import _x_dir_from_normal

    # Studio frameFromNormalAndOrigin for normal (0, 1, 0): tangentU = (-1, 0, 0)
    x_dir = _x_dir_from_normal(0.0, 1.0, 0.0)
    assert abs(x_dir[0] + 1.0) < 0.01
    assert abs(x_dir[1]) < 0.01
    assert abs(x_dir[2]) < 0.01


@pytest.mark.parametrize(
    "sketch,expected",
    [
        ({"support": {"planeId": "top_plane"}}, Plane.XY),
        ({"support": {"planeId": "front_plane"}}, Plane.XZ),
        ({"support": {"kind": "planar_face", "faceId": "face_1"}}, Plane.XY),
    ],
)
def test_resolve_sketch_build_plane_param(sketch: dict, expected: Plane) -> None:
    assert resolve_sketch_build_plane(sketch) == expected
