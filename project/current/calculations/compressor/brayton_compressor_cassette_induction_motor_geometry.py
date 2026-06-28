"""Generate cassette induction motor geometry sizing report.

This deterministic public-safe calculator sizes the visible stator and
squirrel-cage rotor geometry for the cassette compressor induction motor. It
uses first-pass magnetic loading, tooth/yoke saturation, slot window, rotor bar,
and package-fit proxies. It is not electromagnetic FEA, a vendor motor design,
an insulation coordination study, a thermal network, or CAD release.
"""

from __future__ import annotations

import argparse
import json
import math
from dataclasses import dataclass
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[4]
DEFAULT_GEOMETRY_IR = (
    REPO_ROOT
    / "project/current/cad-recipes/compressor/cassette-stage-01/stator-lamination-full-stack.geometry-ir.json"
)


@dataclass(frozen=True)
class MotorGeometryBasis:
    serial: str = "TF-CALC-000036"
    source_spec: str = "TF-SPEC-000009"
    source_section_report: str = "TF-CALC-000035"
    phases: int = 3
    poles: int = 2
    power_mw: float = 86.7 / 17.0
    rpm: float = 6500.0
    voltage_kv: float = 4.16
    power_factor: float = 0.95
    efficiency: float = 0.98
    target_slip: float = 0.006
    active_stack_length_mm: float = 95.0
    stage_pitch_mm: float = 110.0
    hub_outer_radius_mm: float = 337.5
    motor_outer_limit_radius_mm: float = 302.5
    stator_inner_radius_mm: float = 110.0
    stator_outer_radius_mm: float = 250.0
    air_gap_mm: float = 2.0
    stator_yoke_outer_radius_mm: float = 188.0
    stator_tooth_tip_width_mm: float = 24.0
    winding_inner_radius_mm: float = 194.0
    winding_outer_radius_mm: float = 244.0
    rotor_inner_radius_mm: float = 252.0
    rotor_bar_outer_radius_mm: float = 278.0
    rotor_backiron_outer_radius_mm: float = 292.0
    retaining_sleeve_outer_radius_mm: float = 300.0
    rotor_bar_width_mm: float = 8.0
    end_ring_axial_each_mm: float = 10.0
    end_ring_inner_radius_mm: float = 254.0
    end_ring_outer_radius_mm: float = 278.0
    stacking_factor: float = 0.95
    selected_gap_flux_density_t: float = 0.35
    winding_factor_proxy: float = 0.93
    target_current_density_a_mm2: float = 6.0
    max_tooth_flux_density_t: float = 1.70
    max_yoke_flux_density_t: float = 1.60
    max_rotor_backiron_flux_density_t: float = 1.65
    copper_density_kg_m3: float = 8960.0
    electrical_steel_density_kg_m3: float = 7650.0
    titanium_density_kg_m3: float = 4430.0

    @property
    def omega_rad_s(self) -> float:
        return 2.0 * math.pi * self.rpm / 60.0

    @property
    def torque_n_m(self) -> float:
        return self.power_mw * 1.0e6 / self.omega_rad_s

    @property
    def line_current_a(self) -> float:
        return self.power_mw * 1.0e6 / (
            math.sqrt(3.0) * self.voltage_kv * 1000.0 * self.power_factor * self.efficiency
        )

    @property
    def phase_voltage_v(self) -> float:
        return self.voltage_kv * 1000.0 / math.sqrt(3.0)

    @property
    def frequency_hz(self) -> float:
        return self.rpm * self.poles / (120.0 * (1.0 - self.target_slip))

    @property
    def total_loss_kw(self) -> float:
        return self.power_mw * 1000.0 * (1.0 / self.efficiency - 1.0)

    @property
    def rotor_loss_kw(self) -> float:
        return self.power_mw * 1000.0 * self.target_slip / (1.0 - self.target_slip)


@dataclass(frozen=True)
class GeometryCandidate:
    stator_slots: int
    rotor_bars: int
    gap_flux_density_t: float
    slots_per_pole_per_phase: float
    slot_pitch_outer_mm: float
    tooth_tip_width_mm: float
    slot_opening_outer_mm: float
    pole_pitch_mm: float
    air_gap_shear_kpa: float
    electric_loading_ka_m: float
    pole_flux_mwb: float
    tooth_flux_density_t: float
    stator_yoke_flux_density_t: float
    rotor_backiron_flux_density_t: float
    winding_window_area_mm2: float
    conductor_area_per_turn_mm2: float
    estimated_series_turns_per_phase: int
    volts_per_turn: float
    rotor_bar_area_mm2: float
    rotor_bar_current_proxy_a: float
    rotor_end_ring_area_mm2: float
    slot_bar_beat: int
    saturation_pain: int
    current_loading_pain: int
    winding_pain: int
    rotor_bar_pain: int
    harmonic_pain: int
    total_pain: int
    tooth_flux_area_m2: float
    yoke_flux_area_m2: float
    flux_area_authority: str


def load_ir_cross_section(path: Path = DEFAULT_GEOMETRY_IR) -> dict[str, float] | None:
    if not path.is_file():
        return None
    ir = json.loads(path.read_text(encoding="utf-8"))
    provenance = ir.get("provenance") or {}
    analysis = provenance.get("crossSectionAnalysis")
    return analysis if isinstance(analysis, dict) else None


def lumped_flux_path_areas(
    basis: MotorGeometryBasis,
    *,
    stator_slots: int,
    gap_flux_density_t: float,
) -> tuple[float, float, float]:
    """Pole flux and axial path areas aligned with TF-CALC-000040 / section_replay."""
    active_length_m = basis.active_stack_length_mm / 1000.0
    air_gap_radius_m = (basis.stator_outer_radius_mm + basis.air_gap_mm / 2.0) / 1000.0
    pole_pitch_m = math.pi * air_gap_radius_m
    pole_flux_wb = (2.0 / math.pi) * gap_flux_density_t * pole_pitch_m * active_length_m
    teeth_per_pole = stator_slots / basis.poles
    tooth_flux_area_m2 = (
        teeth_per_pole
        * (basis.stator_tooth_tip_width_mm / 1000.0)
        * active_length_m
        * basis.stacking_factor
    )
    yoke_depth_m = (basis.stator_yoke_outer_radius_mm - basis.stator_inner_radius_mm) / 1000.0
    yoke_flux_area_m2 = yoke_depth_m * active_length_m * basis.stacking_factor
    return pole_flux_wb, tooth_flux_area_m2, yoke_flux_area_m2


def md_table(headers: list[str], rows: list[list[str]]) -> str:
    lines = [
        "| " + " | ".join(headers) + " |",
        "| " + " | ".join("---" for _ in headers) + " |",
    ]
    lines.extend("| " + " | ".join(row) + " |" for row in rows)
    return "\n".join(lines)


def annulus_area_mm2(inner_radius_mm: float, outer_radius_mm: float) -> float:
    return math.pi * (outer_radius_mm**2 - inner_radius_mm**2)


def clamp_pain(value: int) -> int:
    return max(1, min(5, value))


def pain_from_thresholds(value: float, thresholds: list[float]) -> int:
    for index, threshold in enumerate(thresholds, start=1):
        if value <= threshold:
            return index
    return 5


def candidate_for(
    basis: MotorGeometryBasis,
    stator_slots: int,
    rotor_bars: int,
    gap_flux_density_t: float,
) -> GeometryCandidate:
    air_gap_radius_m = (basis.stator_outer_radius_mm + basis.air_gap_mm / 2.0) / 1000.0
    active_length_m = basis.active_stack_length_mm / 1000.0
    pole_pitch_mm = math.pi * (basis.stator_outer_radius_mm + basis.air_gap_mm / 2.0) / basis.poles * 2.0
    slot_pitch_outer_mm = 2.0 * math.pi * basis.stator_outer_radius_mm / stator_slots
    slot_opening_outer_mm = max(1.0, slot_pitch_outer_mm - basis.stator_tooth_tip_width_mm)
    slots_per_pole_per_phase = stator_slots / (basis.poles * basis.phases)

    air_gap_shear_pa = basis.torque_n_m / (2.0 * math.pi * air_gap_radius_m**2 * active_length_m)
    electric_loading_a_m = air_gap_shear_pa / gap_flux_density_t
    pole_flux_wb, tooth_flux_area_m2, yoke_flux_area_m2 = lumped_flux_path_areas(
        basis,
        stator_slots=stator_slots,
        gap_flux_density_t=gap_flux_density_t,
    )
    tooth_flux_density = pole_flux_wb / tooth_flux_area_m2
    stator_yoke_flux_density = 0.5 * pole_flux_wb / yoke_flux_area_m2
    rotor_backiron_depth_m = (
        basis.rotor_backiron_outer_radius_mm - basis.rotor_bar_outer_radius_mm
    ) / 1000.0
    rotor_backiron_area_m2 = rotor_backiron_depth_m * active_length_m * basis.stacking_factor
    rotor_backiron_flux_density = 0.5 * pole_flux_wb / rotor_backiron_area_m2

    slot_depth_mm = basis.stator_outer_radius_mm - basis.stator_yoke_outer_radius_mm
    rectangular_slot_area_mm2 = max(
        0.0,
        (slot_opening_outer_mm * 0.72) * (slot_depth_mm - 8.0),
    )
    ir_cross = load_ir_cross_section()
    if ir_cross is not None:
        slot_area_mm2 = max(
            ir_cross.get("windingPocketAreaMm2", 0.0) + ir_cross.get("slotVoidAreaMm2", 0.0),
            rectangular_slot_area_mm2,
        )
        flux_area_authority = "TF-CALC-000040 IR cross-section"
    else:
        slot_area_mm2 = rectangular_slot_area_mm2
        flux_area_authority = "lumped analytic path (TF-CALC-000040 method)"
    total_winding_window_mm2 = slot_area_mm2 * stator_slots
    conductor_area_per_turn_mm2 = basis.line_current_a / basis.target_current_density_a_mm2
    estimated_turns = max(
        1,
        math.ceil(electric_loading_a_m * 2.0 * math.pi * air_gap_radius_m / (3.0 * basis.line_current_a * basis.winding_factor_proxy)),
    )
    volts_per_turn = basis.phase_voltage_v / estimated_turns

    rotor_bar_radial_depth_mm = basis.rotor_bar_outer_radius_mm - basis.rotor_inner_radius_mm
    rotor_bar_area_mm2 = basis.rotor_bar_width_mm * rotor_bar_radial_depth_mm
    rotor_bar_current_proxy = basis.rotor_loss_kw * 1000.0 / max(1.0, rotor_bars) / 12.0
    end_ring_area_mm2 = annulus_area_mm2(basis.end_ring_inner_radius_mm, basis.end_ring_outer_radius_mm)
    slot_bar_beat = math.gcd(stator_slots, rotor_bars)

    saturation_ratio = max(
        tooth_flux_density / basis.max_tooth_flux_density_t,
        stator_yoke_flux_density / basis.max_yoke_flux_density_t,
        rotor_backiron_flux_density / basis.max_rotor_backiron_flux_density_t,
    )
    saturation_pain = pain_from_thresholds(saturation_ratio, [0.70, 0.85, 1.00, 1.15])
    current_loading_pain = pain_from_thresholds(electric_loading_a_m / 1000.0, [175.0, 250.0, 350.0, 500.0])
    required_copper_area = estimated_turns * conductor_area_per_turn_mm2 * 2.0
    fill_proxy = required_copper_area / max(1.0, total_winding_window_mm2)
    winding_pain = pain_from_thresholds(fill_proxy, [0.35, 0.50, 0.70, 0.95])
    rotor_bar_pain = pain_from_thresholds(rotor_bar_current_proxy / max(1.0, rotor_bar_area_mm2), [12.0, 20.0, 35.0, 55.0])
    harmonic_pain = 4 if slot_bar_beat > 2 else 2 if abs(rotor_bars - stator_slots) < 6 else 1
    total_pain = (
        2 * saturation_pain
        + 2 * current_loading_pain
        + 2 * winding_pain
        + rotor_bar_pain
        + harmonic_pain
    )

    return GeometryCandidate(
        stator_slots=stator_slots,
        rotor_bars=rotor_bars,
        gap_flux_density_t=gap_flux_density_t,
        slots_per_pole_per_phase=slots_per_pole_per_phase,
        slot_pitch_outer_mm=slot_pitch_outer_mm,
        tooth_tip_width_mm=basis.stator_tooth_tip_width_mm,
        slot_opening_outer_mm=slot_opening_outer_mm,
        pole_pitch_mm=pole_pitch_mm,
        air_gap_shear_kpa=air_gap_shear_pa / 1000.0,
        electric_loading_ka_m=electric_loading_a_m / 1000.0,
        pole_flux_mwb=pole_flux_wb * 1000.0,
        tooth_flux_density_t=tooth_flux_density,
        stator_yoke_flux_density_t=stator_yoke_flux_density,
        rotor_backiron_flux_density_t=rotor_backiron_flux_density,
        winding_window_area_mm2=total_winding_window_mm2,
        conductor_area_per_turn_mm2=conductor_area_per_turn_mm2,
        estimated_series_turns_per_phase=estimated_turns,
        volts_per_turn=volts_per_turn,
        rotor_bar_area_mm2=rotor_bar_area_mm2,
        rotor_bar_current_proxy_a=rotor_bar_current_proxy,
        rotor_end_ring_area_mm2=end_ring_area_mm2,
        slot_bar_beat=slot_bar_beat,
        saturation_pain=saturation_pain,
        current_loading_pain=current_loading_pain,
        winding_pain=winding_pain,
        rotor_bar_pain=rotor_bar_pain,
        harmonic_pain=harmonic_pain,
        total_pain=total_pain,
        tooth_flux_area_m2=tooth_flux_area_m2,
        yoke_flux_area_m2=yoke_flux_area_m2,
        flux_area_authority=flux_area_authority,
    )


def sweep_candidates(basis: MotorGeometryBasis) -> list[GeometryCandidate]:
    rows: list[GeometryCandidate] = []
    for stator_slots in [24, 30, 36, 42, 48]:
        if stator_slots % (basis.phases * basis.poles) != 0:
            continue
        for rotor_bars in [34, 38, 40, 44, 46, 50, 52, 58]:
            for gap_flux in [0.25, 0.30, 0.35, 0.40, 0.45]:
                rows.append(candidate_for(basis, stator_slots, rotor_bars, gap_flux))
    return sorted(
        rows,
        key=lambda item: (
            item.total_pain,
            item.saturation_pain,
            item.harmonic_pain,
            abs(item.stator_slots - 36),
            abs(item.rotor_bars - 46),
        ),
    )


def selected_candidate(basis: MotorGeometryBasis) -> GeometryCandidate:
    # Explicitly select the lowest-risk geometry that keeps a familiar 36-slot
    # 3-phase, 2-pole stator and avoids a simple stator-slot/rotor-bar common
    # divisor. This is the CAD seed, not a released electromagnetic design.
    return candidate_for(basis, stator_slots=36, rotor_bars=46, gap_flux_density_t=0.35)


def candidate_rows(candidates: list[GeometryCandidate], limit: int = 8) -> list[list[str]]:
    return [
        [
            f"`{item.stator_slots}`",
            f"`{item.rotor_bars}`",
            f"`{item.gap_flux_density_t:.2f} T`",
            f"`{item.slots_per_pole_per_phase:.1f}`",
            f"`{item.tooth_flux_density_t:.2f} T`",
            f"`{item.stator_yoke_flux_density_t:.2f} T`",
            f"`{item.rotor_backiron_flux_density_t:.2f} T`",
            f"`{item.electric_loading_ka_m:.0f} kA/m`",
            f"`{item.estimated_series_turns_per_phase}`",
            f"`{item.total_pain}`",
        ]
        for item in candidates[:limit]
    ]


def selected_rows(selected: GeometryCandidate, basis: MotorGeometryBasis) -> list[list[str]]:
    return [
        ["Stator slots", f"`{selected.stator_slots}`"],
        ["Rotor bars", f"`{selected.rotor_bars}`"],
        ["Slots per pole per phase", f"`{selected.slots_per_pole_per_phase:.1f}`"],
        ["Air-gap flux density proxy", f"`{selected.gap_flux_density_t:.2f} T`"],
        ["Air-gap shear stress", f"`{selected.air_gap_shear_kpa:.0f} kPa`"],
        ["Electrical loading proxy", f"`{selected.electric_loading_ka_m:.0f} kA/m`"],
        ["Stator inner / yoke / outer radii", f"`{basis.stator_inner_radius_mm:.1f} / {basis.stator_yoke_outer_radius_mm:.1f} / {basis.stator_outer_radius_mm:.1f} mm`"],
        ["Rotor inner / bar outer / back-iron / sleeve radii", f"`{basis.rotor_inner_radius_mm:.1f} / {basis.rotor_bar_outer_radius_mm:.1f} / {basis.rotor_backiron_outer_radius_mm:.1f} / {basis.retaining_sleeve_outer_radius_mm:.1f} mm`"],
        ["Slot pitch / tooth width / slot opening", f"`{selected.slot_pitch_outer_mm:.1f} / {selected.tooth_tip_width_mm:.1f} / {selected.slot_opening_outer_mm:.1f} mm`"],
        ["Rotor bar area", f"`{selected.rotor_bar_area_mm2:.0f} mm2`"],
        ["End-ring area", f"`{selected.rotor_end_ring_area_mm2:.0f} mm2`"],
        ["Estimated turns per phase", f"`{selected.estimated_series_turns_per_phase}`"],
        ["Volts per turn", f"`{selected.volts_per_turn:.1f} V/turn`"],
    ]


def saturation_rows(selected: GeometryCandidate, basis: MotorGeometryBasis) -> list[list[str]]:
    return [
        ["Tooth flux density", f"`{selected.tooth_flux_density_t:.2f} T`", f"`{basis.max_tooth_flux_density_t:.2f} T`"],
        ["Stator yoke flux density", f"`{selected.stator_yoke_flux_density_t:.2f} T`", f"`{basis.max_yoke_flux_density_t:.2f} T`"],
        ["Rotor back-iron flux density", f"`{selected.rotor_backiron_flux_density_t:.2f} T`", f"`{basis.max_rotor_backiron_flux_density_t:.2f} T`"],
        ["Tooth flux path area", f"`{selected.tooth_flux_area_m2 * 1.0e6:.1f} mm²·stack`", f"`{selected.flux_area_authority}`"],
        ["Yoke flux path area", f"`{selected.yoke_flux_area_m2 * 1.0e6:.1f} mm²·stack`", f"`{selected.flux_area_authority}`"],
    ]


def request_snapshot_rows(selected: GeometryCandidate, basis: MotorGeometryBasis) -> list[list[str]]:
    return [
        ["stator_slot_count", f"`{selected.stator_slots}`"],
        ["rotor_bar_count", f"`{selected.rotor_bars}`"],
        ["stator_yoke_outer_radius_mm", f"`{basis.stator_yoke_outer_radius_mm:.1f}`"],
        ["stator_tooth_tip_width_mm", f"`{basis.stator_tooth_tip_width_mm:.1f}`"],
        ["winding_inner_radius_mm", f"`{basis.winding_inner_radius_mm:.1f}`"],
        ["winding_outer_radius_mm", f"`{basis.winding_outer_radius_mm:.1f}`"],
        ["rotor_bar_outer_radius_mm", f"`{basis.rotor_bar_outer_radius_mm:.1f}`"],
        ["rotor_bar_width_mm", f"`{basis.rotor_bar_width_mm:.1f}`"],
        ["end_ring_inner_radius_mm", f"`{basis.end_ring_inner_radius_mm:.1f}`"],
        ["end_ring_outer_radius_mm", f"`{basis.end_ring_outer_radius_mm:.1f}`"],
    ]


def render_markdown() -> str:
    basis = MotorGeometryBasis()
    selected = selected_candidate(basis)
    ranked = sweep_candidates(basis)
    return f"""# Brayton Compressor Cassette Induction Motor Geometry

Serial: `{basis.serial}`
Status: `ready-for-review`
Source artifacts: `TF-SPEC-000009`, `TF-CALC-000033`, `TF-CALC-000035`, `TF-CALC-000040`
Required invariants: `TF-INV-000001` (inverted radial-flux motor; stator OD = air-gap face)

## Purpose

This artifact replaces the smooth-annulus motor placeholder with a calculation-led geometry basis for a `3` phase, `2` pole, inverted radial-flux induction motor.

The goal is to size the stator teeth, slots, winding-pack solids, yoke, squirrel-cage rotor bars, end rings, rotor back iron, and retaining sleeve before generating another CAD request.

Flux saturation screens use **lumped axial path areas** from `TF-CALC-000040` (tip-width × stack; full yoke depth × stack). Historical rectangular slot-opening proxies are retained only for winding-window fallback when IR is unavailable.

## Boundary

This is not an electromagnetic FEA model, motor vendor design, winding release, insulation coordination study, thermal network, or rotor stress approval.

The CAD seeded by this artifact may show teeth, slots, winding-pack solids, rotor bars, end rings, and retaining sleeve. It must not model individual coil turns, strand insulation, or individual laminations.

## Candidate Sweep

{md_table(["Slots", "Bars", "B_gap", "q", "B_tooth", "B_yoke", "B_rotor", "A", "Turns/Phase", "Pain"], candidate_rows(ranked))}

The compact `95 mm` active stack is electrically aggressive. The sweep therefore treats current loading as a pain item instead of hiding it. The selected CAD seed is a geometry basis for the next pass, not proof that the motor is fully closed electromagnetically.

## Selected Geometry Seed

{md_table(["Field", "Value"], selected_rows(selected, basis))}

The selected `36` slot / `46` bar combination keeps an integer-slot `3` phase, `2` pole winding basis with `q = 6` slots per pole per phase while avoiding a large common divisor between stator slots and rotor bars.

## Saturation Screen

{md_table(["Region", "Calculated", "First Limit / Authority"], saturation_rows(selected, basis))}

Flux area authority for selected seed: `{selected.flux_area_authority}`.

The low air-gap flux density target is deliberate. A higher `B_gap` would reduce electrical loading but would push the compact stator yoke and rotor back iron toward saturation. The next pass must decide whether to accept more axial length, more radial iron, higher cooling/current loading, or a grouped motor architecture.

## CAD Request Fields

{md_table(["Field", "Value"], request_snapshot_rows(selected, basis))}

## Finding

Carry forward this geometry for the next simplified CAD pass:

```text
3 phase / 2 pole induction motor
stator slots: {selected.stator_slots}
rotor bars: {selected.rotor_bars}
stator inner radius: {basis.stator_inner_radius_mm:.1f} mm
stator yoke outer radius: {basis.stator_yoke_outer_radius_mm:.1f} mm
stator outer radius: {basis.stator_outer_radius_mm:.1f} mm
rotor inner radius: {basis.rotor_inner_radius_mm:.1f} mm
rotor bar outer radius: {basis.rotor_bar_outer_radius_mm:.1f} mm
rotor back-iron outer radius: {basis.rotor_backiron_outer_radius_mm:.1f} mm
retaining sleeve outer radius: {basis.retaining_sleeve_outer_radius_mm:.1f} mm
air gap: {basis.air_gap_mm:.1f} mm
active length: {basis.active_stack_length_mm:.1f} mm
```

The major remaining risk is not CAD complexity. It is the electrical loading required to make `5.10 MWe` in a `95 mm` active stack. The next electromagnetic model must either prove this with aggressive cooling/current loading or relax the cassette axial allocation.
"""


def write_report(output_path: Path) -> None:
    output_path.write_text(render_markdown(), encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--output",
        type=Path,
        default=Path(__file__).with_name("brayton-compressor-cassette-induction-motor-geometry.md"),
        help="Markdown report path to write.",
    )
    args = parser.parse_args()
    write_report(args.output)
    print(f"Wrote {args.output}")


if __name__ == "__main__":
    main()
