from __future__ import annotations

from typing import Any


def validate_feature(feature: dict[str, Any]) -> list[str]:
    errors: list[str] = []
    if not feature.get("id"):
        errors.append("feature missing id")
    if not feature.get("op"):
        errors.append(f"feature {feature.get('id', '?')} missing op")
    op = str(feature.get("op", ""))
    if op in ("sketch_extrude", "sketch_revolve", "sketch_sweep") and not feature.get("profileRef"):
        errors.append(f"feature {feature.get('id')} missing profileRef")
    if op == "sketch_sweep" and not feature.get("pathRef"):
        errors.append(f"feature {feature.get('id')} missing pathRef")
    if op == "loft" and not (feature.get("profileRefs") or []):
        errors.append(f"feature {feature.get('id')} missing profileRefs")
    return errors


def validate_operations_in_document(document: dict[str, Any]) -> list[str]:
    errors: list[str] = []
    ids: set[str] = set()
    for op in (document.get("operations") or document.get("features") or []):
        errors.extend(validate_feature(op))
        oid = op.get("id")
        if oid in ids:
            errors.append(f"duplicate feature id {oid}")
        if oid:
            ids.add(str(oid))
    return errors
