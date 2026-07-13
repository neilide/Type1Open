from __future__ import annotations

from typing import Any

from .model import SketchDocument
from .solver.planar import solve_planar_sketch


def validate_sketch(sketch: dict[str, Any]) -> list[str]:
    errors: list[str] = []
    if not sketch.get("id"):
        errors.append("sketch missing id")
    entity_ids: set[str] = set()
    for entity in sketch.get("entities") or []:
        eid = entity.get("id")
        if not eid:
            errors.append("entity missing id")
            continue
        if eid in entity_ids:
            errors.append(f"duplicate entity id {eid}")
        entity_ids.add(str(eid))
        if not entity.get("kind"):
            errors.append(f"entity {eid} missing kind")
    for relation in (sketch.get("relations") or []) + (sketch.get("constraints") or []):
        for ref in relation.get("entityIds") or []:
            if str(ref) not in entity_ids:
                errors.append(f"relation {relation.get('id')} references unknown entity {ref}")
    for dimension in sketch.get("dimensions") or []:
        for ref in dimension.get("entityIds") or []:
            if str(ref) not in entity_ids:
                errors.append(f"dimension {dimension.get('id')} references unknown entity {ref}")
    return errors


def validate_sketches_in_document(document: dict[str, Any]) -> list[str]:
    errors: list[str] = []
    for sketch in document.get("sketches") or []:
        errors.extend(validate_sketch(sketch))
        doc = SketchDocument.from_dict(sketch)
        if doc.entities:
            solved = solve_planar_sketch(doc)
            if solved.get("invalid"):
                errors.append(f"sketch {sketch.get('id')} solver: {solved.get('message', 'invalid')}")
    return errors
