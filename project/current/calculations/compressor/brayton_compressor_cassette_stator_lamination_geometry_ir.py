"""Generate full-scale cassette stator lamination Geometry IR from motor section inputs."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[4]
GENERATORS_ROOT = REPO_ROOT / "geometry-kernels"
if str(GENERATORS_ROOT) not in sys.path:
    sys.path.insert(0, str(GENERATORS_ROOT))

from turboforge_geometry.generators.stator_lamination_full_scale import (  # noqa: E402
    build_geometry_ir,
    load_motor_section_request,
    write_geometry_ir,
)


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate cassette stator lamination Geometry IR.")
    parser.add_argument(
        "--request",
        type=Path,
        default=REPO_ROOT
        / "project/current/cad-recipes/compressor/cassette-stage-01/cassette-stage-01-stator-full-ring-lamination-sheet-solidworks-request.json",
        help="SolidWorks motor-section request JSON or motor_section object.",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=REPO_ROOT
        / "project/current/cad-recipes/compressor/cassette-stage-01/stator-lamination-full-scale.geometry-ir.json",
        help="Output Geometry IR path.",
    )
    parser.add_argument(
        "--profile",
        choices=("full_winding_pocket", "full_scale_t_slot", "body_only"),
        default="full_winding_pocket",
        help="Slot cut profile variant.",
    )
    parser.add_argument(
        "--stack",
        choices=("single_sheet", "full_active_stack"),
        default="full_active_stack",
        help="Build one lamination sheet or the full active-stack height.",
    )
    args = parser.parse_args()

    output_path = args.output.resolve()
    if args.stack == "full_active_stack" and output_path.name == "stator-lamination-full-scale.geometry-ir.json":
        output_path = (
            REPO_ROOT
            / "project/current/cad-recipes/compressor/cassette-stage-01/stator-lamination-full-stack.geometry-ir.json"
        )

    section = load_motor_section_request(args.request.resolve())
    document = build_geometry_ir(section, profile=args.profile, stack_mode=args.stack)
    output_path = write_geometry_ir(document, output_path)
    print(json.dumps({"success": True, "output": str(output_path), "partId": document["partId"]}, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
