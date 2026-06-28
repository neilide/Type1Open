#!/usr/bin/env python3
"""TurboForge geometry kernel CLI."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from turboforge_geometry.runner import run_geometry_ir
from turboforge_geometry.result import write_kernel_build_result


def main() -> int:
    parser = argparse.ArgumentParser(description="Build TurboForge geometry from Geometry IR.")
    parser.add_argument("geometry_ir", type=Path, help="Path to *.geometry-ir.json")
    parser.add_argument("output_dir", type=Path, help="Directory for kernel outputs")
    parser.add_argument("--backend", default=None, help="Override backend name")
    args = parser.parse_args()

    try:
        result = run_geometry_ir(args.geometry_ir, args.output_dir, backend_name=args.backend)
        print(json.dumps(result, indent=2))
        return 0 if result.get("success") else 1
    except Exception as exc:
        args.output_dir.mkdir(parents=True, exist_ok=True)
        write_kernel_build_result(
            args.output_dir / "kernel_build_result.json",
            success=False,
            part_id=args.geometry_ir.stem,
            geometry_ir_path=args.geometry_ir,
            output_dir=args.output_dir,
            step_path=None,
            stl_path=None,
            preview_path=None,
            metrics_path=None,
            geometry_check_path=None,
            metrics=None,
            geometry_checks_passed=False,
            geometry_checks_blocking_passed=False,
            warnings=[],
            errors=[str(exc)],
        )
        print(str(exc), file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
