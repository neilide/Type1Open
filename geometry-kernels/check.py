#!/usr/bin/env python3
"""Run TurboForge geometry checks against existing kernel artifacts."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from turboforge_geometry.checks import run_geometry_checks, write_geometry_check_result
from turboforge_geometry.checks.runner import load_geometry_ir_for_checks
from turboforge_geometry.result import write_kernel_build_result


def main() -> int:
    parser = argparse.ArgumentParser(description="Run geometry checks for kernel artifacts.")
    parser.add_argument("output_dir", type=Path, help="Kernel output directory")
    parser.add_argument("geometry_ir", type=Path, nargs="?", help="Optional Geometry IR path")
    args = parser.parse_args()

    try:
        ir, geometry_ir_path = load_geometry_ir_for_checks(args.geometry_ir, args.output_dir)
        report = run_geometry_checks(
            ir,
            args.output_dir,
            geometry_ir_path=geometry_ir_path,
        )
        check_path = args.output_dir / "geometry_check_result.json"
        payload = write_geometry_check_result(check_path, report)

        kernel_result_path = args.output_dir / "kernel_build_result.json"
        if kernel_result_path.exists():
            existing = json.loads(kernel_result_path.read_text(encoding="utf-8"))
            write_kernel_build_result(
                kernel_result_path,
                success=bool(report.blocking_passed and existing.get("step")),
                part_id=str(existing.get("part_id") or ir.get("partId")),
                geometry_ir_path=geometry_ir_path or Path(str(existing.get("geometry_ir", args.geometry_ir or ""))),
                output_dir=args.output_dir,
                step_path=Path(existing["step"]) if existing.get("step") else None,
                stl_path=Path(existing["stl"]) if existing.get("stl") else None,
                preview_path=Path(existing["preview"]) if existing.get("preview") else None,
                metrics_path=Path(existing["metrics"]) if existing.get("metrics") else None,
                geometry_check_path=check_path,
                metrics=None,
                geometry_checks_passed=report.passed,
                geometry_checks_blocking_passed=report.blocking_passed,
                warnings=list(existing.get("warnings") or []) + list(report.warnings),
                errors=list(report.errors),
            )

        print(json.dumps(payload, indent=2))
        return 0 if report.blocking_passed else 1
    except Exception as exc:
        print(str(exc), file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
