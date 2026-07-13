from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from jsonschema import Draft202012Validator
from referencing import Registry, Resource

from .normalize import normalize_part_ir


def repo_root() -> Path:
    return Path(__file__).resolve().parents[2]


def schema_path(name: str = "part-ir.schema.json") -> Path:
    return repo_root() / "schemas" / name


def load_schema(name: str = "part-ir.schema.json") -> dict[str, Any]:
    return json.loads(schema_path(name).read_text(encoding="utf-8"))


def load_ir(path: Path) -> dict[str, Any]:
    return json.loads(path.read_text(encoding="utf-8"))


def _schema_registry() -> Registry:
    """Load all repo schemas so part-ir $ref siblings (e.g. sketch-ir) resolve."""
    registry = Registry()
    schemas_dir = repo_root() / "schemas"
    for path in sorted(schemas_dir.glob("*.schema.json")):
        contents = json.loads(path.read_text(encoding="utf-8"))
        schema_id = contents.get("$id")
        resources: list[tuple[str, dict[str, Any]]] = []
        if isinstance(schema_id, str) and schema_id:
            resources.append((schema_id, contents))
        resources.append((f"https://turboforge.local/schemas/{path.name}", contents))
        for uri, schema in resources:
            registry = registry.with_resource(uri, Resource.from_contents(schema))
    return registry


def validate_ir(document: dict[str, Any], *, schema_name: str = "part-ir.schema.json") -> list[str]:
    normalized = normalize_part_ir(document)
    operations = normalized.get("operations") or []
    if not operations:
        return ["(root): Part IR must include at least one operation or feature."]

    try:
        schema = load_schema(schema_name)
        validator = Draft202012Validator(schema, registry=_schema_registry())
        errors: list[str] = []
        for error in sorted(validator.iter_errors(normalized), key=lambda item: list(item.path)):
            location = "/".join(str(part) for part in error.path) or "(root)"
            errors.append(f"{location}: {error.message}")
        if errors:
            return errors
    except FileNotFoundError:
        schema = load_schema("geometry-ir.schema.json")
        validator = Draft202012Validator(schema, registry=_schema_registry())
        errors = []
        for error in sorted(validator.iter_errors(normalized), key=lambda item: list(item.path)):
            location = "/".join(str(part) for part in error.path) or "(root)"
            errors.append(f"{location}: {error.message}")
        return errors

    return []


def normalize_and_validate(path: Path) -> tuple[dict[str, Any], list[str]]:
    document = load_ir(path)
    normalized = normalize_part_ir(document)
    return normalized, validate_ir(normalized)
