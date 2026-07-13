#!/usr/bin/env python3
"""Validate sketch IR in a Part IR document."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
sys.path.insert(0, str(ROOT / "geometry-kernels"))

from turboforge_geometry.sketch.validate import validate_sketch, validate_sketches_in_document


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate TurboForge sketch IR")
    parser.add_argument("path", type=Path, help="Part IR JSON or sketch JSON path")
    args = parser.parse_args()
    payload = json.loads(args.path.read_text(encoding="utf-8"))
    if "sketches" in payload:
        errors = validate_sketches_in_document(payload)
    else:
        errors = validate_sketch(payload)
    if errors:
        for error in errors:
            print(error, file=sys.stderr)
        return 1
    print("OK")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
