"""Per-face BRep tessellation for viewport glTF and triangle-to-face mapping."""

from __future__ import annotations

import json
import math
from dataclasses import dataclass, replace
from pathlib import Path
from typing import Any

import numpy as np
import trimesh
from build123d.build_enums import GeomType


@dataclass(frozen=True)
class ViewportFaceRecord:
    id: str
    kind: str
    normal: list[float]
    centroid: list[float]
    triangle_range: tuple[int, int]
    geom_type: str
    logical_group_id: str | None = None
    # Analytic axis frame for curved faces (cylinder/cone), when the BRep
    # surface exposes one. Enables exact radial normals + coaxial grouping.
    axis_origin: list[float] | None = None
    axis_dir: list[float] | None = None
    radius: float | None = None


@dataclass(frozen=True)
class ViewportLogicalGroup:
    id: str
    kind: str
    face_indices: tuple[int, ...]


@dataclass(frozen=True)
class ViewportMeshExport:
    vertices: list[list[float]]
    normals: list[list[float]]
    triangles: list[list[int]]
    triangle_count: int
    triangle_face_ids: list[int]
    faces: list[ViewportFaceRecord]
    logical_groups: list[ViewportLogicalGroup]


def _face_kind(geom_type: GeomType) -> str:
    if geom_type == GeomType.PLANE:
        return "planar"
    if geom_type in {GeomType.CYLINDER, GeomType.CONE, GeomType.SPHERE, GeomType.TORUS}:
        return "cylindrical"
    return "surface"


def _vector_xyz(vector: Any) -> list[float]:
    return [float(vector.X), float(vector.Y), float(vector.Z)]


def _face_axis_frame(face: Any) -> tuple[list[float] | None, list[float] | None, float | None]:
    """Return (axis_origin, axis_dir, radius) for cylinder/cone faces, else Nones."""
    try:
        from OCP.BRepAdaptor import BRepAdaptor_Surface
        from OCP.GeomAbs import GeomAbs_SurfaceType

        adaptor = BRepAdaptor_Surface(face.wrapped)
        surface_type = adaptor.GetType()
        if surface_type == GeomAbs_SurfaceType.GeomAbs_Cylinder:
            cylinder = adaptor.Cylinder()
            axis = cylinder.Axis()
            location = axis.Location()
            direction = axis.Direction()
            return (
                [float(location.X()), float(location.Y()), float(location.Z())],
                [float(direction.X()), float(direction.Y()), float(direction.Z())],
                float(cylinder.Radius()),
            )
        if surface_type == GeomAbs_SurfaceType.GeomAbs_Cone:
            cone = adaptor.Cone()
            axis = cone.Axis()
            location = axis.Location()
            direction = axis.Direction()
            return (
                [float(location.X()), float(location.Y()), float(location.Z())],
                [float(direction.X()), float(direction.Y()), float(direction.Z())],
                float(cone.RefRadius()),
            )
    except Exception:
        pass
    return (None, None, None)


def _is_coaxial(face_a: ViewportFaceRecord, face_b: ViewportFaceRecord) -> bool:
    """True when two curved faces lie on the same analytic cylinder."""
    if (
        face_a.axis_origin is None
        or face_b.axis_origin is None
        or face_a.axis_dir is None
        or face_b.axis_dir is None
        or face_a.radius is None
        or face_b.radius is None
    ):
        return False
    if abs(face_a.radius - face_b.radius) > 1e-4 * max(1.0, face_a.radius):
        return False
    dot = sum(a * b for a, b in zip(face_a.axis_dir, face_b.axis_dir))
    if abs(abs(dot) - 1.0) > 1e-6:
        return False
    # Axis lines must coincide: offset between origins must be parallel to axis.
    offset = [b - a for a, b in zip(face_a.axis_origin, face_b.axis_origin)]
    along = sum(o * d for o, d in zip(offset, face_a.axis_dir))
    perpendicular_sq = sum(o * o for o in offset) - along * along
    return perpendicular_sq <= 1e-6 * max(1.0, face_a.radius**2)


def _is_radial_outer_wall(face: ViewportFaceRecord, *, min_radius: float = 55.0) -> bool:
    """Legacy heuristic: group planar wall facets of faceted (polygonized) cylinders.

    Real cylindrical faces are grouped analytically via coaxial clustering instead.
    """
    if face.kind != "planar":
        return False
    cx, cy, _cz = face.centroid
    nx, ny, nz = face.normal
    radius = math.hypot(cx, cy)
    if radius < min_radius:
        return False
    if abs(nz) > 0.35:
        return False
    return math.hypot(nx, ny) > 0.85


def _assign_logical_groups(faces: list[ViewportFaceRecord]) -> tuple[list[ViewportFaceRecord], list[ViewportLogicalGroup]]:
    groups: list[ViewportLogicalGroup] = []
    face_group_ids: dict[int, str] = {}

    outer_wall_indices = tuple(i for i, face in enumerate(faces) if _is_radial_outer_wall(face))
    if len(outer_wall_indices) >= 3:
        group_id = "face_group_outer_wall"
        groups.append(ViewportLogicalGroup(group_id, "cylindrical", outer_wall_indices))
        for index in outer_wall_indices:
            face_group_ids[index] = group_id

    # Cluster remaining curved faces per analytic cylinder (coaxial + equal
    # radius). Each distinct cylinder — base wall, boss wall, hole wall — gets
    # its own logical group so uniform round-face selection applies per shape.
    cylindrical_indices = [
        i
        for i, face in enumerate(faces)
        if i not in face_group_ids and (face.kind == "cylindrical" or "CYLINDER" in face.geom_type)
    ]
    clusters: list[list[int]] = []
    for index in cylindrical_indices:
        placed = False
        for cluster in clusters:
            if _is_coaxial(faces[cluster[0]], faces[index]):
                cluster.append(index)
                placed = True
                break
        if not placed:
            clusters.append([index])
    for cluster in clusters:
        group_id = f"face_group_{cluster[0]}"
        groups.append(ViewportLogicalGroup(group_id, "cylindrical", tuple(cluster)))
        for index in cluster:
            face_group_ids[index] = group_id

    updated_faces = [
        replace(face, logical_group_id=face_group_ids.get(index))
        for index, face in enumerate(faces)
    ]
    return updated_faces, groups


def tessellate_solid_for_viewport(
    solid: Any,
    *,
    linear_deflection: float = 0.25,
    angular_deflection: float = 0.12,
) -> ViewportMeshExport:
    """Tessellate each BRep face and merge into one indexed triangle soup.

    Vertex normals are evaluated on the BRep surface (`face.normal_at`) so curved
    faces shade smoothly across tessellation facets instead of looking flat-shaded.
    """
    brep_faces = list(solid.faces())
    all_vertices: list[list[float]] = []
    all_normals: list[list[float]] = []
    all_triangles: list[list[int]] = []
    triangle_face_ids: list[int] = []
    face_records: list[ViewportFaceRecord] = []

    vertex_offset = 0
    for face_index, face in enumerate(brep_faces):
        vertices, triangles = face.tessellate(linear_deflection, angular_deflection)
        if not triangles:
            continue

        for vertex in vertices:
            all_vertices.append(_vector_xyz(vertex))
            # Surface normal at the tessellated point — enables Phong-style smooth shading.
            all_normals.append(_vector_xyz(face.normal_at(vertex)))

        triangle_start = len(all_triangles)
        for tri in triangles:
            all_triangles.append(
                [int(tri[0]) + vertex_offset, int(tri[1]) + vertex_offset, int(tri[2]) + vertex_offset]
            )
            triangle_face_ids.append(face_index)

        triangle_end = len(all_triangles)
        center = face.center()
        normal = face.normal_at(center)
        axis_origin, axis_dir, radius = _face_axis_frame(face)
        face_records.append(
            ViewportFaceRecord(
                id=f"face_{face_index}",
                kind=_face_kind(face.geom_type),
                normal=_vector_xyz(normal),
                centroid=_vector_xyz(center),
                triangle_range=(triangle_start, triangle_end),
                geom_type=str(face.geom_type),
                axis_origin=axis_origin,
                axis_dir=axis_dir,
                radius=radius,
            )
        )
        vertex_offset += len(vertices)

    faces, logical_groups = _assign_logical_groups(face_records)

    return ViewportMeshExport(
        vertices=all_vertices,
        normals=all_normals,
        triangles=all_triangles,
        triangle_count=len(all_triangles),
        triangle_face_ids=triangle_face_ids,
        faces=faces,
        logical_groups=logical_groups,
    )


def export_viewport_gltf(
    solid: Any,
    gltf_path: Path,
    *,
    linear_deflection: float = 0.25,
    angular_deflection: float = 0.12,
) -> ViewportMeshExport:
    export = tessellate_solid_for_viewport(
        solid,
        linear_deflection=linear_deflection,
        angular_deflection=angular_deflection,
    )
    if export.triangle_count == 0:
        raise RuntimeError("BRep tessellation produced no triangles.")

    vertex_array = np.array(export.vertices, dtype=np.float64)
    normal_array = np.array(export.normals, dtype=np.float64)
    face_array = np.array(export.triangles, dtype=np.int64)
    mesh = trimesh.Trimesh(
        vertices=vertex_array,
        faces=face_array,
        vertex_normals=normal_array,
        process=False,
    )
    gltf_path.parent.mkdir(parents=True, exist_ok=True)
    mesh.export(gltf_path)
    return export


def write_face_triangle_map(output_dir: Path, export: ViewportMeshExport, *, part_id: str) -> Path:
    output_dir.mkdir(parents=True, exist_ok=True)
    path = output_dir / "face_triangle_map.json"
    payload = {
        "schemaVersion": "2.0",
        "partId": part_id,
        "triangleCount": export.triangle_count,
        "triangleFaceIds": export.triangle_face_ids,
        "logicalGroups": [
            {
                "id": group.id,
                "kind": group.kind,
                "faceIndices": list(group.face_indices),
            }
            for group in export.logical_groups
        ],
        "faces": [
            {
                "id": face.id,
                "kind": face.kind,
                "geomType": face.geom_type,
                "normal": face.normal,
                "centroid": face.centroid,
                "triangleRange": [face.triangle_range[0], face.triangle_range[1]],
                "logicalGroupId": face.logical_group_id,
                "axisOrigin": face.axis_origin,
                "axisDir": face.axis_dir,
                "radius": face.radius,
            }
            for face in export.faces
        ],
    }
    path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return path
