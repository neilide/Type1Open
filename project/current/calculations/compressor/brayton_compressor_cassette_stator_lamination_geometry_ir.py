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
        choices=("full_scale_t_slot", "body_only"),
        default="full_scale_t_slot",
        help="Slot cut profile variant.",
    )
    args = parser.parse_args()

    section = load_motor_section_request(args.request.resolve())
    document = build_geometry_ir(section, profile=args.profile)
    output_path = write_geometry_ir(document, args.output.resolve())
    print(json.dumps({"success": True, "output": str(output_path), "partId": document["partId"]}, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
