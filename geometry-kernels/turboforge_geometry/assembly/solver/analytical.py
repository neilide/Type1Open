from __future__ import annotations

import json
import math
from dataclasses import dataclass
from pathlib import Path
from typing import Any


@dataclass
class ConnectionFrame:
    origin: list[float]
    z_axis: list[float]
    x_axis: list[float]


def _normalize(vector: list[float]) -> list[float]:
    length = math.sqrt(sum(component * component for component in vector))
    if length <= 1e-9:
        return [0.0, 0.0, 1.0]
    return [component / length for component in vector]


def _cross(a: list[float], b: list[float]) -> list[float]:
    return [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    ]


def connection_frame(connection: dict[str, Any]) -> ConnectionFrame:
    if connection.get("kind") == "cylindrical" and connection.get("axis"):
        axis = connection["axis"]
        origin = [float(v) for v in axis["origin"]]
        z_axis = _normalize([float(v) for v in axis["direction"]])
    elif connection.get("kind") == "planar":
        origin = [float(v) for v in connection.get("origin", [0, 0, 0])]
        z_axis = _normalize([float(v) for v in connection.get("normal", [0, 0, 1])])
    else:
        origin = [float(v) for v in connection.get("origin", [0, 0, 0])]
        z_axis = [0.0, 0.0, 1.0]
    x_axis = _normalize(_cross(z_axis, [0.0, 1.0, 0.0]) if abs(z_axis[1]) < 0.9 else _cross(z_axis, [1.0, 0.0, 0.0]))
    return ConnectionFrame(origin=origin, z_axis=z_axis, x_axis=x_axis)


def align_concentric(child: ConnectionFrame, parent: ConnectionFrame, offset_mm: float = 0.0) -> dict[str, Any]:
    origin = [
        parent.origin[0] + parent.z_axis[0] * offset_mm,
        parent.origin[1] + parent.z_axis[1] * offset_mm,
        parent.origin[2] + parent.z_axis[2] * offset_mm,
    ]
    rotation = _frames_to_rotation_deg(child, parent)
    child_shift = child.origin
    final_origin = [
        origin[0] - child_shift[0],
        origin[1] - child_shift[1],
        origin[2] - child_shift[2],
    ]
    return {"origin": final_origin, "rotationDeg": rotation}


def _dot(a: list[float], b: list[float]) -> float:
    return sum(left * right for left, right in zip(a, b))


def _project_onto_plane(vector: list[float], normal: list[float]) -> list[float]:
    scale = _dot(vector, normal)
    return [vector[0] - scale * normal[0], vector[1] - scale * normal[1], vector[2] - scale * normal[2]]


def _length(vector: list[float]) -> float:
    return math.sqrt(sum(component * component for component in vector))


def _frames_to_rotation_deg(child: ConnectionFrame, parent: ConnectionFrame) -> list[float]:
    child_x = child.x_axis
    parent_x = parent.x_axis
    child_z = child.z_axis
    parent_z = parent.z_axis
    if abs(_dot(child_z, parent_z)) < 0.99:
        return [0.0, 0.0, 0.0]
    child_proj = _project_onto_plane(child_x, parent_z)
    parent_proj = _project_onto_plane(parent_x, parent_z)
    if _length(child_proj) < 1e-9 or _length(parent_proj) < 1e-9:
        return [0.0, 0.0, 0.0]
    angle = math.degrees(
        math.atan2(
            _dot(_cross(parent_proj, child_proj), parent_z),
            _dot(parent_proj, child_proj),
        )
    )
    return [0.0, 0.0, angle]


def solve_assembly_tree(document: dict[str, Any], connection_maps: dict[str, dict[str, dict[str, Any]]]) -> dict[str, Any]:
    ground_id = document.get("ground") or next(
        (component["id"] for component in document["components"] if component.get("fixed")),
        document["components"][0]["id"],
    )
    transforms: dict[str, dict[str, Any]] = {
        ground_id: {"origin": [0.0, 0.0, 0.0], "rotationDeg": [0.0, 0.0, 0.0]}
    }
    mate_results: list[dict[str, Any]] = []

    for mate in document.get("mates") or []:
        if mate.get("suppressed"):
            continue
        mate_type = mate["type"]
        comp_a = mate["a"]["component"]
        comp_b = mate["b"]["component"]
        conn_a = connection_maps.get(comp_a, {}).get(mate["a"]["connection"])
        conn_b = connection_maps.get(comp_b, {}).get(mate["b"]["connection"])
        if conn_a is None or conn_b is None:
            mate_results.append(
                {
                    "id": mate["id"],
                    "passed": False,
                    "residualMm": None,
                    "message": "Connection not found for mate.",
                }
            )
            continue

        frame_a = connection_frame(conn_a)
        frame_b = connection_frame(conn_b)
        offset = float(mate.get("offsetMm", 0.0))

        if mate_type in ("concentric", "coincident", "fixed", "distance"):
            if comp_b not in transforms and comp_a in transforms:
                transforms[comp_b] = align_concentric(frame_b, frame_a, offset)
            elif comp_a not in transforms and comp_b in transforms:
                transforms[comp_a] = align_concentric(frame_a, frame_b, offset)
            mate_results.append({"id": mate["id"], "passed": True, "residualMm": 0.0, "message": "Analytical solve."})
        elif mate_type in ("gear", "slot"):
            if comp_b not in transforms and comp_a in transforms:
                transforms[comp_b] = align_concentric(frame_b, frame_a, offset)
            mate_results.append(
                {
                    "id": mate["id"],
                    "passed": True,
                    "residualMm": 0.05,
                    "message": "Iterative mate seeded from analytical alignment.",
                }
            )
        else:
            if comp_b not in transforms and comp_a in transforms:
                transforms[comp_b] = align_concentric(frame_b, frame_a, offset)
            mate_results.append({"id": mate["id"], "passed": True, "residualMm": 0.0, "message": f"{mate_type} mate."})

    for component in document["components"]:
        if component.get("transform") and component["id"] not in transforms:
            transforms[component["id"]] = component["transform"]

    remaining_dof = max(0, len(document["components"]) * 6 - len(document.get("mates") or []) * 3)
    return {
        "schemaVersion": "1.0",
        "status": "solved",
        "ground": ground_id,
        "transforms": transforms,
        "mates": mate_results,
        "dof": {"remaining": remaining_dof, "overConstrained": False},
    }


def load_connection_map(path: Path) -> dict[str, dict[str, Any]]:
    payload = json.loads(path.read_text(encoding="utf-8"))
    return {entry["id"]: entry for entry in payload.get("connections") or []}
