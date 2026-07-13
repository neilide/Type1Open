from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import Path
from typing import Any


@dataclass
class BuildContext:
    document: dict[str, Any]
    thickness_mm: float
    output_dir: Path | None = None
    pattern_targets: set[str] = field(default_factory=set)
    suppressed_ops: set[str] = field(default_factory=set)
    built_features: dict[str, Any] = field(default_factory=dict)

    @property
    def operations(self) -> list[dict[str, Any]]:
        return self.document.get("operations") or self.document.get("features") or []

    def find_operation(self, op_id: str) -> dict[str, Any]:
        for operation in self.operations:
            if operation.get("id") == op_id:
                return operation
        raise ValueError(f"Operation id '{op_id}' was not found.")
