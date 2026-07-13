from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from build123d import Box, Location, add, import_step

from .context import BuildContext


def import_frozen_body(operation: dict[str, Any], ctx: BuildContext) -> None:
    catalog_ref = operation["catalogRef"]
    repo_root = Path(__file__).resolve().parents[4]
    catalog_path = repo_root / "project" / "current" / "catalog" / catalog_ref / "catalog-entry.json"
    if not catalog_path.exists():
        raise FileNotFoundError(f"Catalog entry not found: {catalog_ref}")
    entry = json.loads(catalog_path.read_text(encoding="utf-8"))
    step_path = repo_root / entry["step"]
    if not step_path.exists():
        raise FileNotFoundError(f"Catalog STEP not found: {step_path}")
    body = import_step(str(step_path))
    ctx.built_features[operation["id"]] = body


def envelope_block(operation: dict[str, Any], ctx: BuildContext) -> None:
    size = operation["sizeMm"]
    origin = operation.get("origin", [-float(size[0]) / 2, -float(size[1]) / 2, -float(size[2]) / 2])
    block = Box(float(size[0]), float(size[1]), float(size[2]))
    located = block.locate(Location((float(origin[0]), float(origin[1]), float(origin[2]))))
    add(located)
    ctx.built_features[operation["id"]] = located
