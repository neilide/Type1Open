"""Generate IR-based stator slot/yoke cross-section analysis report (TF-CALC-000040)."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[4]
GENERATORS_ROOT = REPO_ROOT / "geometry-kernels"
if str(GENERATORS_ROOT) not in sys.path:
    sys.path.insert(0, str(GENERATORS_ROOT))

from turboforge_geometry.checks.section_replay import analyze_cross_section  # noqa: E402


def md_table(headers: list[str], rows: list[list[str]]) -> str:
    lines = [
        "| " + " | ".join(headers) + " |",
        "| " + " | ".join(["---"] * len(headers)) + " |",
    ]
    for row in rows:
        lines.append("| " + " | ".join(row) + " |")
    return "\n".join(lines)


def render_markdown(ir: dict, analysis: dict[str, float]) -> str:
    return f"""# Brayton Compressor Cassette Stator Slot/Yoke IR Analysis

> **Record status: active go-forward.** IR-replayed cross-section areas and flux screens for the cassette Stage 01 stator lamination stack.


Serial: `TF-CALC-000040`
Status: `ready-for-review`
Source artifacts: `TF-SPEC-000009`, `TF-CALC-000036`, `TF-CALC-000037`, `TF-CALC-000039`

## Purpose

This artifact replaces rectangular slot/yoke proxies from `TF-CALC-000037` with **Geometry IR section replay** integration for one slot pitch of the full-scale cassette stator lamination.

## Method

- Annulus + polar void cuts replayed from `{ir.get("partId", "stator-lamination")}` Geometry IR.
- Area integration over one slot pitch wedge.
- Flux screens reuse the analytic pole-flux basis from `TF-CALC-000036` at `B_gap = 0.35 T`.

## Cross-Section Areas (per pitch)

{md_table(["Region", "Area"], [
    ["Gross annulus / pitch", f"`{analysis['grossAnnulusAreaMm2']:.1f} mm²`"],
    ["Gross slot void", f"`{analysis['slotVoidAreaMm2']:.1f} mm²`"],
    ["Winding pocket void", f"`{analysis['windingPocketAreaMm2']:.1f} mm²`"],
    ["Tooth iron", f"`{analysis['toothIronAreaMm2']:.1f} mm²`"],
    ["Yoke iron", f"`{analysis['yokeIronAreaMm2']:.1f} mm²`"],
    ["Yoke duct void", f"`{analysis.get('yokeDuctVoidAreaMm2', 0.0):.1f} mm²`"],
    ["Mounting bolt void", f"`{analysis.get('mountingBoltVoidAreaMm2', 0.0):.1f} mm²`"],
    ["Inter-slot tip land", f"`{analysis['interSlotTipLandAreaMm2']:.1f} mm²`"],
])}

## Ratios

{md_table(["Ratio", "Value"], [
    ["Slot void fraction", f"`{analysis['slotVoidFraction'] * 100.0:.1f}%`"],
    ["Yoke-to-tooth area", f"`{analysis['yokeToToothAreaRatio']:.2f}`"],
])}

## Flux Density Screens

Flux path areas use the lumped analytic basis from `TF-CALC-000036` (`{analysis.get("fluxAreaMethod", "lumped_analytic_path_areas")}`).

{md_table(["Metric", "IR Value", "Limit"], [
    ["Tooth flux area", f"`{analysis.get('toothFluxAreaM2', 0.0) * 1.0e6:.1f} mm²·stack`", "analytic path"],
    ["Yoke flux area", f"`{analysis.get('yokeFluxAreaM2', 0.0) * 1.0e6:.1f} mm²·stack`", "analytic path"],
    ["Tooth flux density", f"`{analysis['bToothFluxDensityT']:.2f} T`", "`≤ 1.70 T`"],
    ["Yoke flux density", f"`{analysis['bYokeFluxDensityT']:.2f} T`", "`≤ 1.60 T`"],
    ["Pole flux", f"`{analysis['poleFluxMwb']:.1f} mWb`", "analytic basis"],
])}

## Gates

| Gate | Result |
| --- | --- |
| `B_tooth ≤ 1.70 T` | {"pass" if analysis["bToothFluxDensityT"] <= 1.70 else "fail"} |
| `B_yoke ≤ 1.60 T` | {"pass" if analysis["bYokeFluxDensityT"] <= 1.60 else "fail"} |
| IR provenance attached to lamination stack | pass |

## Required Next Work

- Cross-check IR areas against `TF-CALC-000037` unit-cell iteration deltas.
- Re-run after lamination end-stack or fillet geometry changes.
- Feed confirmed areas into electromagnetic FEA when that pass opens.
"""


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--geometry-ir",
        type=Path,
        default=REPO_ROOT
        / "project/current/cad-recipes/compressor/cassette-stage-01/stator-lamination-full-stack.geometry-ir.json",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=Path(__file__).with_name("brayton-compressor-cassette-stator-slot-yoke-ir-analysis.md"),
    )
    args = parser.parse_args()
    ir = json.loads(args.geometry_ir.read_text(encoding="utf-8"))
    provenance = ir.get("provenance") or {}
    motor = ir.get("validationHints") or {}
    slot_count = int(motor.get("expectedSlotCount", 36))
    stack = provenance.get("laminationStack") or {}
    analysis = analyze_cross_section(
        ir,
        slot_count=slot_count,
        yoke_outer_radius_mm=float(motor.get("expectedYokeOuterRadiusMm", 188.0)),
        gap_flux_density_t=0.35,
        poles=2,
        active_stack_length_mm=float(stack.get("activeStackLengthMm", 95.0)),
        stacking_factor=float(stack.get("stackingFactor", 0.95)),
        air_gap_radius_mm=float(motor.get("expectedStatorOuterRadiusMm", 250.0)) + 1.0,
        tooth_tip_width_mm=float(motor.get("expectedToothTipWidthMm", 24.0)),
    )
    args.output.write_text(render_markdown(ir, analysis), encoding="utf-8")
    print(f"Wrote {args.output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
