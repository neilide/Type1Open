from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from turboforge_geometry.assembly_runner import run_assembly_ir


def main() -> int:
    parser = argparse.ArgumentParser(description="Build TurboForge assembly from Assembly IR.")
    parser.add_argument("assembly_ir", type=Path, help="Path to *.assembly-ir.json")
    parser.add_argument("output_dir", type=Path, help="Output directory")
    args = parser.parse_args()

    try:
        result = run_assembly_ir(args.assembly_ir, args.output_dir)
        print(json.dumps(result, indent=2))
        return 0 if result.get("success") else 1
    except Exception as exc:
        print(json.dumps({"success": False, "errors": [str(exc)]}, indent=2), file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
