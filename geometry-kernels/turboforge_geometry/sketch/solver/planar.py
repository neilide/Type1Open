from __future__ import annotations

import copy
import math
from typing import Any

from ..model import SketchDocument


def _entity_dof(kind: str) -> int:
    if kind in ("line", "centerline"):
        return 4
    if kind == "rectangle":
        return 4
    if kind == "circle":
        return 3
    if kind == "arc":
        return 5
    if kind == "point":
        return 2
    if kind == "polygon":
        return 4
    if kind == "ellipse":
        return 5
    if kind == "slot":
        return 5
    if kind == "spline":
        return 6
    if kind == "text":
        return 2
    return 2


def _relation_dof_removed(kind: str) -> int:
    mapping = {
        "horizontal": 1,
        "vertical": 1,
        "coincident": 2,
        "parallel": 1,
        "perpendicular": 1,
        "tangent": 1,
        "equal": 1,
        "fix": 2,
        "midpoint": 2,
        "colinear": 1,
        "concentric": 2,
        "on_plane": 1,
        "pierce": 1,
        "symmetric": 2,
    }
    return mapping.get(kind, 0)


def _dimension_dof_removed(kind: str) -> int:
    if kind in ("linear", "radial", "diameter"):
        return 1
    if kind == "angular":
        return 1
    return 1


def _resolve_rectangle_parameter(dimension: dict[str, Any], refs: list[str]) -> str:
    param = dimension.get("parameter")
    if param in ("width", "height"):
        return str(param)
    return "height" if len(refs) > 1 else "width"


def _apply_relations(entities: list[dict[str, Any]], relations: list[dict[str, Any]]) -> None:
    for relation in relations:
        if not relation.get("driving", True):
            continue
        ids = relation.get("entityIds") or []
        kind = str(relation.get("kind", ""))

        if kind == "fix" and ids:
            entity = next((e for e in entities if e.get("id") == ids[0]), None)
            if entity:
                entity["fixed"] = True
            continue

        if kind == "horizontal" and ids:
            entity = next((e for e in entities if e.get("id") == ids[0]), None)
            if entity and entity.get("kind") in ("line", "centerline"):
                fx, fy = entity["from"][:2]
                tx, ty = entity["to"][:2]
                avg_y = (fy + ty) / 2.0
                entity["to"] = [tx, avg_y]
                entity["from"] = [fx, avg_y]
            continue

        if kind == "vertical" and ids:
            entity = next((e for e in entities if e.get("id") == ids[0]), None)
            if entity and entity.get("kind") in ("line", "centerline"):
                fx, fy = entity["from"][:2]
                tx, ty = entity["to"][:2]
                avg_x = (fx + tx) / 2.0
                entity["to"] = [avg_x, ty]
                entity["from"] = [avg_x, fy]
            continue

        if kind == "equal" and len(ids) >= 2:
            a = next((e for e in entities if e.get("id") == ids[0]), None)
            b = next((e for e in entities if e.get("id") == ids[1]), None)
            if a and b and a.get("kind") == "circle" and b.get("kind") == "circle":
                b["radiusMm"] = a.get("radiusMm", 5)
            continue

        if kind == "concentric" and len(ids) >= 2:
            a = next((e for e in entities if e.get("id") == ids[0]), None)
            b = next((e for e in entities if e.get("id") == ids[1]), None)
            if a and b:
                ca = a.get("center") or [0, 0]
                if b.get("kind") in ("circle", "arc"):
                    b["center"] = [ca[0], ca[1]]


def _apply_dimensions(entities: list[dict[str, Any]], dimensions: list[dict[str, Any]]) -> None:
    for dimension in dimensions:
        if not dimension.get("driving", True):
            continue
        refs = dimension.get("entityIds") or []
        value = float(dimension.get("valueMm", 0))
        kind = dimension.get("kind")
        if not refs:
            continue
        entity = next((e for e in entities if e.get("id") == refs[0]), None)
        if not entity:
            continue
        if kind == "linear" and entity.get("kind") == "line":
            fx, fy = entity["from"][:2]
            tx, ty = entity["to"][:2]
            length = math.hypot(tx - fx, ty - fy) or 1.0
            scale = value / length
            entity["to"] = [fx + (tx - fx) * scale, fy + (ty - fy) * scale]
        elif kind in ("radial", "diameter") and entity.get("kind") == "circle":
            entity["radiusMm"] = value if kind == "radial" else value / 2.0
        elif kind == "linear" and entity.get("kind") == "rectangle":
            param = _resolve_rectangle_parameter(dimension, refs)
            if param == "height":
                entity["heightMm"] = value
            else:
                entity["widthMm"] = value


def solve_planar_sketch(doc: SketchDocument) -> dict[str, Any]:
    entities = copy.deepcopy([e.data for e in doc.entities])
    relations = [
        {"id": r.id, "kind": r.kind, "entityIds": r.entity_ids, "driving": r.driving}
        for r in doc.relations
    ]
    dimensions = [
        {
            "id": d.id,
            "kind": d.kind,
            "entityIds": d.entity_ids,
            "valueMm": d.value_mm,
            "driving": d.driving,
            "parameter": getattr(d, "parameter", None),
        }
        for d in doc.dimensions
    ]

    _apply_relations(entities, relations)
    _apply_dimensions(entities, dimensions)

    total_dof = sum(_entity_dof(str(e.get("kind", ""))) for e in entities)
    removed = 0
    for relation in relations:
        if relation.get("driving", True):
            removed += _relation_dof_removed(str(relation.get("kind", "")))
    for dimension in dimensions:
        if dimension.get("driving", True):
            removed += _dimension_dof_removed(str(dimension.get("kind", "")))
    for entity in entities:
        if entity.get("fixed"):
            removed += _entity_dof(str(entity.get("kind", "")))

    dof_remaining = max(0, total_dof - removed)
    if removed > total_dof:
        status = "over_defined"
    elif dof_remaining == 0:
        status = "fully_defined"
    else:
        status = "under_defined"

    warnings: list[str] = []
    if status == "over_defined":
        warnings.append("Sketch is over-defined.")

    return {
        "status": status,
        "dofRemaining": dof_remaining,
        "entities": entities,
        "warnings": warnings,
        "invalid": False,
    }
