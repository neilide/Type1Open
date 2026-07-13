from __future__ import annotations

from copy import deepcopy
from typing import Any


def normalize_part_ir(document: dict[str, Any]) -> dict[str, Any]:
    """Normalize Part IR / legacy Geometry IR into a unified build document."""
    normalized = deepcopy(document)

    if "features" in normalized and "operations" not in normalized:
        normalized["operations"] = normalized["features"]
    elif "operations" in normalized and "features" not in normalized:
        normalized["features"] = normalized["operations"]

    operations = normalized.get("operations") or normalized.get("features")
    if not operations:
        raise ValueError("Part IR must include operations[] or features[].")

    normalized["operations"] = list(operations)
    normalized["features"] = list(operations)

    if "parameters" not in normalized:
        normalized["parameters"] = {}

    return normalized


def resolve_parameter_value(parameters: dict[str, Any], key: str, default: float | None = None) -> float:
    entry = parameters.get(key)
    if entry is None:
        if default is not None:
            return float(default)
        raise KeyError(f"Parameter '{key}' was not found.")
    if isinstance(entry, (int, float)):
        return float(entry)
    if isinstance(entry, dict):
        if "value" in entry and entry["value"] is not None:
            return float(entry["value"])
        if "expr" in entry:
            return float(_eval_expr(str(entry["expr"]), parameters))
    raise ValueError(f"Parameter '{key}' could not be resolved.")


def _eval_expr(expr: str, parameters: dict[str, Any]) -> float:
    cleaned = expr.strip()
    if cleaned.startswith("$"):
        cleaned = cleaned[1:]
    if cleaned in parameters:
        return resolve_parameter_value(parameters, cleaned)
    allowed = set("0123456789.+-*/() ")
    if not all(ch in allowed for ch in cleaned):
        raise ValueError(f"Unsupported parameter expression: {expr}")
    return float(eval(cleaned, {"__builtins__": {}}, {}))
