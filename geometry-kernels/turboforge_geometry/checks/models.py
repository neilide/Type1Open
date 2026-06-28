from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any


@dataclass(frozen=True)
class CheckOutcome:
    id: str
    kind: str
    severity: str
    passed: bool
    message: str
    skipped: bool = False
    details: dict[str, Any] = field(default_factory=dict)

    def as_dict(self) -> dict[str, Any]:
        payload: dict[str, Any] = {
            "id": self.id,
            "kind": self.kind,
            "severity": self.severity,
            "passed": self.passed,
            "message": self.message,
        }
        if self.skipped:
            payload["skipped"] = True
        if self.details:
            payload["details"] = self.details
        return payload


@dataclass(frozen=True)
class GeometryCheckReport:
    part_id: str
    passed: bool
    blocking_passed: bool
    checks: tuple[CheckOutcome, ...]
    errors: tuple[str, ...]
    warnings: tuple[str, ...]
    geometry_ir_path: str | None = None
    output_directory: str | None = None

    @property
    def summary(self) -> dict[str, int]:
        passed = sum(1 for check in self.checks if check.passed and not check.skipped)
        failed = sum(
            1 for check in self.checks if not check.passed and not check.skipped and check.severity == "error"
        )
        warnings = sum(
            1 for check in self.checks if not check.passed and not check.skipped and check.severity == "warning"
        )
        skipped = sum(1 for check in self.checks if check.skipped)
        return {
            "total": len(self.checks),
            "passed": passed,
            "failed": failed,
            "warnings": warnings,
            "skipped": skipped,
        }

    def as_dict(self) -> dict[str, Any]:
        return {
            "partId": self.part_id,
            "passed": self.passed,
            "blockingPassed": self.blocking_passed,
            "summary": self.summary,
            "checks": [check.as_dict() for check in self.checks],
            "errors": list(self.errors),
            "warnings": list(self.warnings),
            "geometryIr": self.geometry_ir_path,
            "outputDirectory": self.output_directory,
        }
