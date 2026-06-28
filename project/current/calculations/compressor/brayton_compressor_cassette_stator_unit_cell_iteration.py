"""Generate cassette stator unit-cell iteration report.

This deterministic public-safe calculator converts the cassette induction motor
geometry basis into a local stator review coupon: three teeth, two slots, tooth
shoes, slot liners, wedges, and solid winding-pack placeholders. It is not an
electromagnetic FEA model, vendor motor design, insulation release, thermal
network, or manufacturing release.
"""

from __future__ import annotations

import argparse
import math
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class UnitCellBasis:
    serial: str = "TF-CALC-000037"
    source_spec: str = "TF-SPEC-000009"
    source_geometry_report: str = "TF-CALC-000036"
    phases: int = 3
    poles: int = 2
    stator_slots: int = 36
    active_stack_length_mm: float = 95.0
    stator_inner_radius_mm: float = 110.0
    stator_yoke_outer_radius_mm: float = 188.0
    stator_outer_radius_mm: float = 250.0
    air_gap_mm: float = 2.0
    selected_gap_flux_density_t: float = 0.35
    stacking_factor: float = 0.95
    max_tooth_flux_density_t: float = 1.70
    max_yoke_flux_density_t: float = 1.60
    line_current_a: float = 760.0
    target_current_density_a_mm2: float = 6.0
    tooth_stem_width_mm: float = 17.0
    tooth_shoe_width_mm: float = 30.0
    tooth_shoe_depth_mm: float = 8.0
    slot_opening_width_mm: float = 9.5
    slot_liner_thickness_mm: float = 1.0
    slot_wedge_depth_mm: float = 5.0
    slot_wedge_width_mm: float = 8.0
    winding_pack_clearance_mm: float = 2.0
    lamination_witness_groove_count: int = 12
    lamination_witness_groove_depth_mm: float = 0.35

    @property
    def slot_pitch_mm(self) -> float:
        return 2.0 * math.pi * self.stator_outer_radius_mm / self.stator_slots

    @property
    def pole_pitch_m(self) -> float:
        return math.pi * ((self.stator_outer_radius_mm + self.air_gap_mm / 2.0) / 1000.0)

    @property
    def pole_flux_wb(self) -> float:
        return (
            2.0
            / math.pi
            * self.selected_gap_flux_density_t
            * self.pole_pitch_m
            * (self.active_stack_length_mm / 1000.0)
        )


@dataclass(frozen=True)
class UnitCellResult:
    slots_per_pole_per_phase: float
    coupon_tooth_count: int
    coupon_slot_count: int
    coupon_tangential_width_mm: float
    yoke_depth_mm: float
    slot_radial_depth_mm: float
    tooth_flux_density_t: float
    yoke_flux_density_t: float
    gross_slot_area_mm2: float
    slot_liner_area_mm2: float
    wedge_area_mm2: float
    winding_pack_area_per_slot_mm2: float
    copper_area_required_per_slot_mm2: float
    fill_proxy: float
    current_density_proxy_a_mm2: float
    slot_opening_after_liner_mm: float
    visual_gate_status: str
    numeric_gate_status: str


def md_table(headers: list[str], rows: list[list[str]]) -> str:
    lines = [
        "| " + " | ".join(headers) + " |",
        "| " + " | ".join("---" for _ in headers) + " |",
    ]
    lines.extend("| " + " | ".join(row) + " |" for row in rows)
    return "\n".join(lines)


def calculate(basis: UnitCellBasis) -> UnitCellResult:
    slots_per_pole_per_phase = basis.stator_slots / (basis.poles * basis.phases)
    coupon_tooth_count = 3
    coupon_slot_count = 2
    slot_body_width = basis.slot_pitch_mm - basis.tooth_stem_width_mm
    coupon_width = coupon_tooth_count * basis.tooth_stem_width_mm + coupon_slot_count * slot_body_width
    yoke_depth = basis.stator_yoke_outer_radius_mm - basis.stator_inner_radius_mm
    slot_depth = basis.stator_outer_radius_mm - basis.stator_yoke_outer_radius_mm
    tooth_flux = basis.pole_flux_wb / (
        (basis.stator_slots / basis.poles)
        * (basis.tooth_stem_width_mm / 1000.0)
        * (basis.active_stack_length_mm / 1000.0)
        * basis.stacking_factor
    )
    yoke_flux = 0.5 * basis.pole_flux_wb / (
        (yoke_depth / 1000.0)
        * (basis.active_stack_length_mm / 1000.0)
        * basis.stacking_factor
    )

    slot_body_width = max(0.0, slot_body_width)
    gross_slot_area = slot_body_width * (slot_depth - basis.tooth_shoe_depth_mm)
    liner_area = 2.0 * basis.slot_liner_thickness_mm * (slot_depth - basis.tooth_shoe_depth_mm)
    wedge_area = basis.slot_wedge_width_mm * basis.slot_wedge_depth_mm
    winding_width = max(
        0.0,
        slot_body_width - 2.0 * basis.slot_liner_thickness_mm - 2.0 * basis.winding_pack_clearance_mm,
    )
    winding_depth = max(
        0.0,
        slot_depth
        - basis.tooth_shoe_depth_mm
        - basis.slot_wedge_depth_mm
        - 2.0 * basis.slot_liner_thickness_mm
        - basis.winding_pack_clearance_mm,
    )
    winding_pack_area = winding_width * winding_depth
    copper_area_required = basis.line_current_a / basis.target_current_density_a_mm2
    fill_proxy = copper_area_required / winding_pack_area if winding_pack_area > 0.0 else math.inf
    current_density = basis.line_current_a / winding_pack_area if winding_pack_area > 0.0 else math.inf
    slot_opening_after_liner = basis.slot_opening_width_mm - 2.0 * basis.slot_liner_thickness_mm
    numeric_gate_status = (
        "pass"
        if tooth_flux <= basis.max_tooth_flux_density_t
        and yoke_flux <= basis.max_yoke_flux_density_t
        and fill_proxy <= 0.55
        and current_density <= 8.0
        and slot_opening_after_liner >= 4.0
        else "review-required"
    )
    visual_gate_status = (
        "ready-for-coupon-cad"
        if basis.tooth_shoe_width_mm > basis.tooth_stem_width_mm
        and basis.slot_opening_width_mm < slot_body_width
        and winding_pack_area > 0.0
        else "revise-before-cad"
    )

    return UnitCellResult(
        slots_per_pole_per_phase=slots_per_pole_per_phase,
        coupon_tooth_count=coupon_tooth_count,
        coupon_slot_count=coupon_slot_count,
        coupon_tangential_width_mm=coupon_width,
        yoke_depth_mm=yoke_depth,
        slot_radial_depth_mm=slot_depth,
        tooth_flux_density_t=tooth_flux,
        yoke_flux_density_t=yoke_flux,
        gross_slot_area_mm2=gross_slot_area,
        slot_liner_area_mm2=liner_area,
        wedge_area_mm2=wedge_area,
        winding_pack_area_per_slot_mm2=winding_pack_area,
        copper_area_required_per_slot_mm2=copper_area_required,
        fill_proxy=fill_proxy,
        current_density_proxy_a_mm2=current_density,
        slot_opening_after_liner_mm=slot_opening_after_liner,
        visual_gate_status=visual_gate_status,
        numeric_gate_status=numeric_gate_status,
    )


def basis_rows(basis: UnitCellBasis) -> list[list[str]]:
    return [
        ["Source specification", f"`{basis.source_spec}`"],
        ["Source geometry report", f"`{basis.source_geometry_report}`"],
        ["Motor topology", "`3-phase, 2-pole, inverted radial-flux induction`"],
        ["Stator slots", f"`{basis.stator_slots}`"],
        ["Active stack length", f"`{basis.active_stack_length_mm:.1f} mm`"],
        ["Air-gap flux density screen", f"`{basis.selected_gap_flux_density_t:.2f} T`"],
    ]


def geometry_rows(basis: UnitCellBasis, result: UnitCellResult) -> list[list[str]]:
    return [
        ["Coupon layout", f"`{result.coupon_tooth_count} teeth / {result.coupon_slot_count} slots`"],
        ["Coupon section plane", "`tangential-axial sketch, radial build-out`"],
        ["Lamination grain / stack direction", "`axial (motor stack length)`"],
        ["Lamination sheet plane", "`tangential-radial`"],
        ["Lamination iron profile", "`single connected yoke + tooth cut outline per sheet`"],
        ["Slots per pole per phase", f"`{result.slots_per_pole_per_phase:.1f}`"],
        ["Slot pitch at air-gap face", f"`{basis.slot_pitch_mm:.1f} mm`"],
        ["Coupon tangential width", f"`{result.coupon_tangential_width_mm:.1f} mm`"],
        ["Yoke depth", f"`{result.yoke_depth_mm:.1f} mm`"],
        ["Slot radial depth", f"`{result.slot_radial_depth_mm:.1f} mm`"],
        ["Tooth stem width", f"`{basis.tooth_stem_width_mm:.1f} mm`"],
        ["Tooth shoe width", f"`{basis.tooth_shoe_width_mm:.1f} mm`"],
        ["Tooth shoe depth", f"`{basis.tooth_shoe_depth_mm:.1f} mm`"],
        ["Slot opening after liner", f"`{result.slot_opening_after_liner_mm:.1f} mm`"],
    ]


def winding_rows(basis: UnitCellBasis, result: UnitCellResult) -> list[list[str]]:
    return [
        ["Gross slot area", f"`{result.gross_slot_area_mm2:.0f} mm2`"],
        ["Slot liner area proxy", f"`{result.slot_liner_area_mm2:.0f} mm2`"],
        ["Slot wedge area proxy", f"`{result.wedge_area_mm2:.0f} mm2`"],
        ["Winding-pack area per slot", f"`{result.winding_pack_area_per_slot_mm2:.0f} mm2`"],
        ["Copper area required per slot proxy", f"`{result.copper_area_required_per_slot_mm2:.0f} mm2`"],
        ["Fill proxy", f"`{result.fill_proxy:.2f}`"],
        ["Current density proxy", f"`{result.current_density_proxy_a_mm2:.1f} A/mm2`"],
        ["Lamination witness grooves", f"`{basis.lamination_witness_groove_count}`"],
    ]


def gate_rows(basis: UnitCellBasis, result: UnitCellResult) -> list[list[str]]:
    return [
        ["Tooth flux density", f"`{result.tooth_flux_density_t:.2f} T`", f"`{basis.max_tooth_flux_density_t:.2f} T`"],
        ["Yoke flux density", f"`{result.yoke_flux_density_t:.2f} T`", f"`{basis.max_yoke_flux_density_t:.2f} T`"],
        ["Fill proxy", f"`{result.fill_proxy:.2f}`", "`<= 0.55`"],
        ["Current density proxy", f"`{result.current_density_proxy_a_mm2:.1f} A/mm2`", "`<= 8.0 A/mm2`"],
        ["Visual gate", f"`{result.visual_gate_status}`", "`ready-for-coupon-cad`"],
        ["Numeric gate", f"`{result.numeric_gate_status}`", "`pass`"],
    ]


def request_rows(basis: UnitCellBasis) -> list[list[str]]:
    return [
        ["motor_section.build_scope", "`stator_unit_cell`"],
        ["motor_section.stator_tooth_stem_width_mm", f"`{basis.tooth_stem_width_mm:.1f}`"],
        ["motor_section.stator_tooth_shoe_width_mm", f"`{basis.tooth_shoe_width_mm:.1f}`"],
        ["motor_section.stator_tooth_shoe_depth_mm", f"`{basis.tooth_shoe_depth_mm:.1f}`"],
        ["motor_section.stator_slot_opening_width_mm", f"`{basis.slot_opening_width_mm:.1f}`"],
        ["motor_section.slot_liner_thickness_mm", f"`{basis.slot_liner_thickness_mm:.1f}`"],
        ["motor_section.slot_wedge_depth_mm", f"`{basis.slot_wedge_depth_mm:.1f}`"],
        ["motor_section.slot_wedge_width_mm", f"`{basis.slot_wedge_width_mm:.1f}`"],
        ["motor_section.winding_pack_clearance_mm", f"`{basis.winding_pack_clearance_mm:.1f}`"],
        ["motor_section.lamination_witness_groove_count", f"`{basis.lamination_witness_groove_count}`"],
    ]


def render_markdown() -> str:
    basis = UnitCellBasis()
    result = calculate(basis)
    return f"""# Brayton Compressor Cassette Stator Unit-Cell Iteration

Serial: `{basis.serial}`
Status: `coupon-visual-gate-only`
Source artifacts: `TF-SPEC-000009`, `TF-CALC-000036`, `TF-CALC-000040`

> **Flux authority:** tooth/yoke flux numbers in this coupon use rectangular proxies. **Use `TF-CALC-000040` (Geometry IR section replay)** for go-forward flux area authority.

## Purpose

This artifact creates the first stator geometry feedback loop for the cassette induction motor. It defines a `2` slot / `3` tooth review coupon before the full annular stator is regenerated.

The coupon is intended to answer a visual and numerical question: does the local stator section look like a windable laminated motor core with tooth shoes, slot liners, wedges, and coil-side copper packs?

The CAD coupon must **not** stack laminations radially like a top-loaded sandwich. Lamination sheets lie in the tangential-radial plane and stack along the axial direction. The yoke, tooth stems, and tooth shoes are one connected cut profile from each sheet, not separate iron blocks. Solid copper winding packs sit in the slots beside the tooth stems, not on top of the iron stack.

## Basis

{md_table(["Field", "Value"], basis_rows(basis))}

## Unit-Cell Geometry

{md_table(["Field", "Value"], geometry_rows(basis, result))}

## Slot And Winding Pack

{md_table(["Field", "Value"], winding_rows(basis, result))}

## Gates

{md_table(["Check", "Calculated", "Gate"], gate_rows(basis, result))}

The geometry passes the first coupon gate if it has a visibly distinct yoke, tooth stem, tooth shoe, narrowed slot opening, removable wedge region, slot liner, and copper-pack volume while keeping the first fill/current proxies within review limits.

## CAD Request Snapshot

{md_table(["Field", "Value"], request_rows(basis))}

## Feedback Loop

```text
TF-CALC-000036 full motor basis
-> TF-CALC-000037 stator unit-cell dimensions
-> stator_unit_cell SolidWorks request
-> oversized review coupon CAD
-> visual/numeric review
-> parameter update
-> regenerate coupon before full annular stator
```

## Finding

Use this unit-cell as the next CAD review seed. Do not treat the full annular stator as accepted until this coupon has been visually reviewed and the tooth/slot/coil proportions are accepted.
"""


def write_report(output_path: Path) -> None:
    output_path.write_text(render_markdown(), encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--output",
        type=Path,
        default=Path(__file__).with_name("brayton-compressor-cassette-stator-unit-cell-iteration.md"),
        help="Markdown report path to write.",
    )
    args = parser.parse_args()
    write_report(args.output)
    print(f"Wrote {args.output}")


if __name__ == "__main__":
    main()
