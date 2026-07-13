from __future__ import annotations

import math
import warnings
from typing import Any

from build123d import Plane


def find_sketch_by_id(document: dict[str, Any], profile_ref: str) -> dict[str, Any] | None:
    for sketch in document.get("sketches") or []:
        if sketch.get("id") == profile_ref:
            return sketch
    return None


def _x_dir_from_normal(nx: float, ny: float, nz: float) -> tuple[float, float, float]:
    """In-plane X axis (matches studio frameFromNormalAndOrigin / cross(up, normal))."""
    if abs(nz) < 0.9:
        ax, ay, az = 0.0, 0.0, 1.0
    else:
        ax, ay, az = 0.0, 1.0, 0.0
    tx = ay * nz - az * ny
    ty = az * nx - ax * nz
    tz = ax * ny - ay * nx
    length = math.sqrt(tx * tx + ty * ty + tz * tz) or 1.0
    return (tx / length, ty / length, tz / length)


def _normalize_vec3(vec: tuple[float, float, float]) -> tuple[float, float, float]:
    length = math.sqrt(vec[0] * vec[0] + vec[1] * vec[1] + vec[2] * vec[2]) or 1.0
    return (vec[0] / length, vec[1] / length, vec[2] / length)


def _project_x_dir_onto_plane(
    x_dir: tuple[float, float, float],
    normal: tuple[float, float, float],
) -> tuple[float, float, float]:
    nx, ny, nz = normal
    xx, xy, xz = x_dir
    dot = xx * nx + xy * ny + xz * nz
    projected = (xx - dot * nx, xy - dot * ny, xz - dot * nz)
    length = math.sqrt(projected[0] ** 2 + projected[1] ** 2 + projected[2] ** 2)
    if length < 1e-9:
        return _x_dir_from_normal(nx, ny, nz)
    return (projected[0] / length, projected[1] / length, projected[2] / length)


def _plane_from_origin_normal(
    origin: tuple[float, float, float],
    normal: tuple[float, float, float],
    x_dir: tuple[float, float, float] | None = None,
) -> Plane:
    nx, ny, nz = _normalize_vec3(normal)
    resolved_x = _project_x_dir_onto_plane(_normalize_vec3(x_dir), (nx, ny, nz)) if x_dir else _x_dir_from_normal(nx, ny, nz)
    return Plane(origin=origin, x_dir=resolved_x, z_dir=(nx, ny, nz))


def resolve_sketch_build_plane(sketch: dict[str, Any] | None) -> Plane:
    """Map sketch.support plane metadata to a build123d Plane (Z-up studio convention)."""
    if not sketch:
        warnings.warn("resolve_sketch_build_plane: missing sketch; defaulting to Plane.XY", stacklevel=2)
        return Plane.XY

    support = sketch.get("support") or {}
    plane_id = support.get("planeId")
    plane_kind = (sketch.get("plane") or {}).get("kind")
    plane_data = sketch.get("plane") or {}
    origin = plane_data.get("origin")
    normal = plane_data.get("normal")
    x_axis = plane_data.get("xAxis")

    if (
        isinstance(origin, list)
        and isinstance(normal, list)
        and len(origin) == 3
        and len(normal) == 3
        and (support.get("kind") == "planar_face" or plane_kind == "custom")
    ):
        ox, oy, oz = float(origin[0]), float(origin[1]), float(origin[2])
        nx, ny, nz = float(normal[0]), float(normal[1]), float(normal[2])
        if math.sqrt(nx * nx + ny * ny + nz * nz) > 1e-6:
            parsed_x: tuple[float, float, float] | None = None
            if isinstance(x_axis, list) and len(x_axis) == 3:
                parsed_x = (float(x_axis[0]), float(x_axis[1]), float(x_axis[2]))
            return _plane_from_origin_normal((ox, oy, oz), (nx, ny, nz), parsed_x)

    if plane_id == "front_plane" or plane_kind == "front":
        return Plane.XZ
    if plane_id == "top_plane" or plane_kind == "top":
        return Plane.XY
    if plane_id == "right_plane" or plane_kind == "right":
        return Plane.YZ

    if support.get("kind") == "planar_face":
        warnings.warn(
            f"resolve_sketch_build_plane: face support '{support.get('faceId')}' missing plane origin/normal; defaulting to Plane.XY",
            stacklevel=2,
        )
    elif plane_id:
        warnings.warn(
            f"resolve_sketch_build_plane: unknown plane '{plane_id}'; defaulting to Plane.XY",
            stacklevel=2,
        )
    return Plane.XY


def resolve_build_plane_for_profile(document: dict[str, Any], profile_ref: str) -> Plane:
    return resolve_sketch_build_plane(find_sketch_by_id(document, profile_ref))


def rectangle_points(width: float, height: float, center: tuple[float, float] = (0.0, 0.0)) -> list[tuple[float, float]]:
    cx, cy = center
    half_w = width / 2.0
    half_h = height / 2.0
    return [
        (cx - half_w, cy - half_h),
        (cx + half_w, cy - half_h),
        (cx + half_w, cy + half_h),
        (cx - half_w, cy + half_h),
    ]


def circle_points(radius: float, center: tuple[float, float] = (0.0, 0.0), segments: int = 32) -> list[tuple[float, float]]:
    cx, cy = center
    return [
        (cx + radius * math.cos((index / segments) * math.tau), cy + radius * math.sin((index / segments) * math.tau))
        for index in range(segments)
    ]


def arc_points(
    center: tuple[float, float],
    radius: float,
    start_deg: float,
    end_deg: float,
    segments: int = 16,
) -> list[tuple[float, float]]:
    cx, cy = center
    points: list[tuple[float, float]] = []
    for index in range(segments + 1):
        t = index / segments
        angle = math.radians(start_deg + (end_deg - start_deg) * t)
        points.append((cx + radius * math.cos(angle), cy + radius * math.sin(angle)))
    return points


def polyline_points(vertices: list[tuple[float, float]]) -> list[tuple[float, float]]:
    return list(vertices)


def _dedupe_points(points: list[tuple[float, float]]) -> list[tuple[float, float]]:
    deduped: list[tuple[float, float]] = []
    for point in points:
        if deduped and abs(deduped[-1][0] - point[0]) < 1e-9 and abs(deduped[-1][1] - point[1]) < 1e-9:
            continue
        deduped.append(point)
    return deduped


def resolve_all_closed_profile_shapes(document: dict[str, Any], profile_ref: str) -> list[dict[str, Any]]:
    """Return every closed contour in a sketch as a typed shape.

    Circles stay analytic (``{"kind": "circle", "center", "radius"}``) so extrudes
    produce true cylindrical BRep faces instead of faceted polygon prisms.
    Everything else resolves to ``{"kind": "polygon", "points": [...]}``.
    """
    sketch = find_sketch_by_id(document, profile_ref)
    if not sketch:
        if profile_ref.startswith("rect:"):
            _, w, h = profile_ref.split(":")
            return [{"kind": "polygon", "points": rectangle_points(float(w), float(h))}]
        if profile_ref.startswith("circle:"):
            _, diameter = profile_ref.split(":")
            return [{"kind": "circle", "center": (0.0, 0.0), "radius": float(diameter) / 2.0}]
        raise ValueError(f"Sketch profile '{profile_ref}' could not be resolved.")

    shapes: list[dict[str, Any]] = []
    line_segments: list[tuple[tuple[float, float], tuple[float, float]]] = []

    for entity in sketch.get("entities") or []:
        kind = entity.get("kind")
        if kind == "line":
            line_segments.append(
                (
                    (float(entity["from"][0]), float(entity["from"][1])),
                    (float(entity["to"][0]), float(entity["to"][1])),
                )
            )
            continue
        if kind == "rectangle":
            center = entity.get("center", [0, 0])
            shapes.append(
                {
                    "kind": "polygon",
                    "points": rectangle_points(
                        float(entity.get("widthMm", 10)),
                        float(entity.get("heightMm", 10)),
                        (float(center[0]), float(center[1])),
                    ),
                }
            )
            continue
        if kind == "circle":
            center = entity.get("center", [0, 0])
            shapes.append(
                {
                    "kind": "circle",
                    "center": (float(center[0]), float(center[1])),
                    "radius": float(entity.get("radiusMm", 1)),
                }
            )
            continue
        if kind == "polygon":
            center = entity.get("center", [0, 0])
            sides = int(entity.get("sides", 6))
            radius = float(entity.get("radiusMm", 10))
            cx, cy = float(center[0]), float(center[1])
            shapes.append(
                {
                    "kind": "polygon",
                    "points": [
                        (
                            cx + radius * math.cos((index / sides) * math.tau - math.pi / 2),
                            cy + radius * math.sin((index / sides) * math.tau - math.pi / 2),
                        )
                        for index in range(sides)
                    ],
                }
            )

    for loop in _chain_line_segments_into_loops(line_segments):
        shapes.append({"kind": "polygon", "points": loop})

    if not shapes:
        raise ValueError(f"Sketch profile '{profile_ref}' could not be resolved.")
    return shapes


def _shape_to_points(shape: dict[str, Any]) -> list[tuple[float, float]]:
    if shape["kind"] == "circle":
        return circle_points(float(shape["radius"]), tuple(shape["center"]))
    return list(shape["points"])


def _chain_line_segments_into_loops(
    line_segments: list[tuple[tuple[float, float], tuple[float, float]]]
) -> list[list[tuple[float, float]]]:
    loops: list[list[tuple[float, float]]] = []
    if not line_segments:
        return loops
    remaining = list(line_segments)
    while remaining:
        chain = [remaining[0][0], remaining[0][1]]
        used = [0]
        grew = True
        while grew:
            grew = False
            for index, (start, end) in enumerate(remaining):
                if index in used:
                    continue
                tail = chain[-1]
                head = chain[0]
                if abs(start[0] - tail[0]) < 1e-6 and abs(start[1] - tail[1]) < 1e-6:
                    chain.append(end)
                    used.append(index)
                    grew = True
                elif abs(end[0] - tail[0]) < 1e-6 and abs(end[1] - tail[1]) < 1e-6:
                    chain.append(start)
                    used.append(index)
                    grew = True
                elif abs(start[0] - head[0]) < 1e-6 and abs(start[1] - head[1]) < 1e-6:
                    chain.insert(0, end)
                    used.append(index)
                    grew = True
                elif abs(end[0] - head[0]) < 1e-6 and abs(end[1] - head[1]) < 1e-6:
                    chain.insert(0, start)
                    used.append(index)
                    grew = True
        loop = _dedupe_points(chain)
        if len(loop) >= 3:
            loops.append(loop)
        remaining = [segment for index, segment in enumerate(remaining) if index not in used]
    return loops


def resolve_all_closed_profile_loops(document: dict[str, Any], profile_ref: str) -> list[list[tuple[float, float]]]:
    """Return every closed contour in a sketch (rectangles, circles, polygons, chained lines)."""
    return [_shape_to_points(shape) for shape in resolve_all_closed_profile_shapes(document, profile_ref)]


def resolve_profile_points_from_sketch(document: dict[str, Any], profile_ref: str) -> list[tuple[float, float]]:
    loops = resolve_all_closed_profile_loops(document, profile_ref)
    return max(loops, key=len)


def resolve_revolve_profile_points(document: dict[str, Any], profile_ref: str) -> list[tuple[float, float]]:
    """Return XZ profile points (x=radius, y=axial) for revolve ops."""
    raw = resolve_profile_points_from_sketch(document, profile_ref)
    if all(abs(point[0]) < 1e-9 for point in raw):
        return [(abs(point[1]), point[0]) for point in raw]
    return raw
