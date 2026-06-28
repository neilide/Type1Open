"""Generate cassette motor rotor/stator section first-pass design.

This deterministic public-safe calculator splits the embedded induction motor
into stationary stator-section hardware and rotating rotor-section hardware for
the cassette compressor. It uses simple annular geometry and mass proxies only;
it is not electromagnetic FEA, a vendor motor design, a thermal network,
insulation coordination, rotor stress approval, or CAD release.
"""

from __future__ import annotations

import argparse
import math
from dataclasses import dataclass
from pathlib import Path

from cassette_motor_topology import RadialMotorEnvelope, assert_inverted_motor_topology


@dataclass(frozen=True)
class SectionBasis:
    serial: str = "TF-CALC-000035"
    source_spec: str = "TF-SPEC-000009"
    source_motor_report: str = "TF-CALC-000033"
    stage_count: int = 17
    shaft_power_mw: float = 86.7 / 17.0
    shaft_speed_rpm: float = 6500.0
    line_voltage_kv: float = 4.16
    power_factor: float = 0.95
    efficiency: float = 0.98
    poles: int = 2
    target_slip: float = 0.006
    previous_slip: float = 0.012
    measured_blisk_mass_kg: float = 50.959
    hub_outer_radius_mm: float = 337.5
    motor_outer_limit_radius_mm: float = 302.5
    service_bore_radius_mm: float = 110.0
    stator_inner_radius_mm: float = 110.0
    stator_outer_radius_mm: float = 250.0
    stator_yoke_outer_radius_mm: float = 188.0
    rotor_inner_radius_mm: float = 252.0
    rotor_backiron_outer_radius_mm: float = 292.0
    retaining_sleeve_outer_radius_mm: float = 300.0
    active_stack_length_mm: float = 95.0
    stage_pitch_mm: float = 110.0
    end_ring_axial_each_mm: float = 10.0
    copper_mass_kg: float = 31.3
    electrical_steel_density_kg_m3: float = 7650.0
    copper_density_kg_m3: float = 8960.0
    titanium_density_kg_m3: float = 4430.0
    stator_lamination_fill: float = 0.58
    rotor_backiron_fill: float = 0.75
    rotor_cage_equivalent_fill: float = 0.18
    stator_duct_header_allowance_kg: float = 12.0
    stator_support_mass_kg: float = 18.0
    rotor_end_ring_fill: float = 0.45
    rotor_interface_allowance_kg: float = 18.0
    per_stage_seal_balance_allowance_kg: float = 22.0
    # Obsolete train-coupled tie drum — retained for historical traceability only (TF-SPEC-000009 modular Option A).
    shared_tie_drum_bearing_allowance_kg: float = 450.0

    @property
    def shaft_speed_rad_s(self) -> float:
        return 2.0 * math.pi * self.shaft_speed_rpm / 60.0

    @property
    def torque_kn_m(self) -> float:
        return self.shaft_power_mw * 1.0e6 / self.shaft_speed_rad_s / 1000.0

    @property
    def line_current_a(self) -> float:
        return self.shaft_power_mw * 1.0e6 / (
            math.sqrt(3.0) * self.line_voltage_kv * 1000.0 * self.power_factor * self.efficiency
        )

    @property
    def total_loss_kw(self) -> float:
        return self.shaft_power_mw * 1000.0 * (1.0 / self.efficiency - 1.0)

    def frequency_hz(self, slip: float) -> float:
        return self.shaft_speed_rpm * self.poles / (120.0 * (1.0 - slip))

    def rotor_loss_kw(self, slip: float) -> float:
        return self.shaft_power_mw * 1000.0 * slip / (1.0 - slip)


@dataclass(frozen=True)
class SectionResult:
    stator_lamination_mass_kg: float
    stator_total_mass_kg: float
    rotor_backiron_mass_kg: float
    rotor_cage_mass_kg: float
    rotor_sleeve_mass_kg: float
    rotor_end_ring_mass_kg: float
    motor_rotor_total_mass_kg: float
    rotating_mass_per_stage_kg: float
    rotor_stack_mass_kg: float
    full_rotating_package_nominal_kg: float
    full_rotating_package_heavy_kg: float
    per_cassette_rotating_nominal_kg: float
    per_cassette_rotating_heavy_kg: float
    train_coupled_rotating_obsolete_kg: float
    radial_air_gap_mm: float
    radial_margin_to_motor_limit_mm: float
    radial_margin_to_hub_od_mm: float
    axial_margin_mm: float
    target_frequency_hz: float
    target_rotor_loss_kw: float
    previous_rotor_loss_kw: float
    stator_loss_kw: float
    rotor_heat_fraction: float
    surface_speed_m_s: float


def annulus_volume_m3(inner_radius_mm: float, outer_radius_mm: float, length_mm: float) -> float:
    inner = inner_radius_mm / 1000.0
    outer = outer_radius_mm / 1000.0
    length = length_mm / 1000.0
    return math.pi * (outer**2 - inner**2) * length


def md_table(headers: list[str], rows: list[list[str]]) -> str:
    lines = [
        "| " + " | ".join(headers) + " |",
        "| " + " | ".join("---" for _ in headers) + " |",
    ]
    lines.extend("| " + " | ".join(row) + " |" for row in rows)
    return "\n".join(lines)


def calculate(basis: SectionBasis) -> SectionResult:
    stator_annulus = annulus_volume_m3(
        basis.stator_inner_radius_mm,
        basis.stator_outer_radius_mm,
        basis.active_stack_length_mm,
    )
    stator_lamination_mass = (
        stator_annulus
        * basis.electrical_steel_density_kg_m3
        * basis.stator_lamination_fill
    )
    stator_total = (
        stator_lamination_mass
        + basis.copper_mass_kg
        + basis.stator_duct_header_allowance_kg
        + basis.stator_support_mass_kg
    )

    rotor_backiron_volume = annulus_volume_m3(
        basis.rotor_inner_radius_mm,
        basis.rotor_backiron_outer_radius_mm,
        basis.active_stack_length_mm,
    )
    rotor_backiron_mass = (
        rotor_backiron_volume
        * basis.electrical_steel_density_kg_m3
        * basis.rotor_backiron_fill
    )
    rotor_cage_mass = (
        rotor_backiron_volume
        * basis.copper_density_kg_m3
        * basis.rotor_cage_equivalent_fill
    )
    rotor_sleeve_volume = annulus_volume_m3(
        basis.rotor_backiron_outer_radius_mm,
        basis.retaining_sleeve_outer_radius_mm,
        basis.active_stack_length_mm,
    )
    rotor_sleeve_mass = rotor_sleeve_volume * basis.titanium_density_kg_m3
    end_ring_volume = 2.0 * annulus_volume_m3(
        basis.rotor_inner_radius_mm,
        basis.rotor_backiron_outer_radius_mm,
        basis.end_ring_axial_each_mm,
    )
    rotor_end_ring_mass = end_ring_volume * basis.copper_density_kg_m3 * basis.rotor_end_ring_fill
    motor_rotor_total = (
        rotor_backiron_mass
        + rotor_cage_mass
        + rotor_sleeve_mass
        + rotor_end_ring_mass
        + basis.rotor_interface_allowance_kg
    )
    rotating_mass_per_stage = (
        basis.measured_blisk_mass_kg
        + motor_rotor_total
        + basis.per_stage_seal_balance_allowance_kg
    )
    rotor_stack_mass = rotating_mass_per_stage * basis.stage_count
    train_coupled_rotating_obsolete_kg = rotor_stack_mass + basis.shared_tie_drum_bearing_allowance_kg
    per_cassette_rotating_nominal_kg = rotating_mass_per_stage
    per_cassette_rotating_heavy_kg = rotating_mass_per_stage * 1.35

    assert_inverted_motor_topology(
        RadialMotorEnvelope(
            stator_inner_radius_mm=basis.stator_inner_radius_mm,
            stator_outer_radius_mm=basis.stator_outer_radius_mm,
            rotor_inner_radius_mm=basis.rotor_inner_radius_mm,
            rotor_outer_radius_mm=basis.retaining_sleeve_outer_radius_mm,
        )
    )
    radial_air_gap = basis.rotor_inner_radius_mm - basis.stator_outer_radius_mm
    radial_margin_to_motor_limit = basis.motor_outer_limit_radius_mm - basis.retaining_sleeve_outer_radius_mm
    radial_margin_to_hub = basis.hub_outer_radius_mm - basis.retaining_sleeve_outer_radius_mm
    axial_margin = basis.stage_pitch_mm - basis.active_stack_length_mm
    target_rotor_loss = basis.rotor_loss_kw(basis.target_slip)
    previous_rotor_loss = basis.rotor_loss_kw(basis.previous_slip)
    stator_loss = basis.total_loss_kw - target_rotor_loss
    rotor_heat_fraction = target_rotor_loss / basis.total_loss_kw
    surface_speed = (
        2.0
        * math.pi
        * (basis.rotor_inner_radius_mm / 1000.0)
        * basis.shaft_speed_rpm
        / 60.0
    )

    return SectionResult(
        stator_lamination_mass_kg=stator_lamination_mass,
        stator_total_mass_kg=stator_total,
        rotor_backiron_mass_kg=rotor_backiron_mass,
        rotor_cage_mass_kg=rotor_cage_mass,
        rotor_sleeve_mass_kg=rotor_sleeve_mass,
        rotor_end_ring_mass_kg=rotor_end_ring_mass,
        motor_rotor_total_mass_kg=motor_rotor_total,
        rotating_mass_per_stage_kg=rotating_mass_per_stage,
        rotor_stack_mass_kg=rotor_stack_mass,
        full_rotating_package_nominal_kg=per_cassette_rotating_nominal_kg,
        full_rotating_package_heavy_kg=per_cassette_rotating_heavy_kg,
        per_cassette_rotating_nominal_kg=per_cassette_rotating_nominal_kg,
        per_cassette_rotating_heavy_kg=per_cassette_rotating_heavy_kg,
        train_coupled_rotating_obsolete_kg=train_coupled_rotating_obsolete_kg,
        radial_air_gap_mm=radial_air_gap,
        radial_margin_to_motor_limit_mm=radial_margin_to_motor_limit,
        radial_margin_to_hub_od_mm=radial_margin_to_hub,
        axial_margin_mm=axial_margin,
        target_frequency_hz=basis.frequency_hz(basis.target_slip),
        target_rotor_loss_kw=target_rotor_loss,
        previous_rotor_loss_kw=previous_rotor_loss,
        stator_loss_kw=stator_loss,
        rotor_heat_fraction=rotor_heat_fraction,
        surface_speed_m_s=surface_speed,
    )


def basis_rows(basis: SectionBasis) -> list[list[str]]:
    return [
        ["Source specification", f"`{basis.source_spec}`"],
        ["Source motor report", f"`{basis.source_motor_report}`"],
        ["Shaft output per stage", f"`{basis.shaft_power_mw:.2f} MWe`"],
        ["Shaft speed", f"`{basis.shaft_speed_rpm:.0f} RPM`"],
        ["Torque", f"`{basis.torque_kn_m:.2f} kN-m`"],
        ["Line voltage", f"`{basis.line_voltage_kv:.2f} kV`"],
        ["Line current", f"`{basis.line_current_a:.0f} A`"],
        ["Measured cassette Stage 01 blisk mass", f"`{basis.measured_blisk_mass_kg:.3f} kg`"],
    ]


def geometry_rows(basis: SectionBasis, result: SectionResult) -> list[list[str]]:
    return [
        ["Hub outer radius", f"`{basis.hub_outer_radius_mm:.1f} mm`"],
        ["Motor outer limit radius", f"`{basis.motor_outer_limit_radius_mm:.1f} mm`"],
        ["Stationary service bore radius", f"`{basis.service_bore_radius_mm:.1f} mm`"],
        ["Stator inner radius", f"`{basis.stator_inner_radius_mm:.1f} mm`"],
        ["Stator yoke outer radius", f"`{basis.stator_yoke_outer_radius_mm:.1f} mm`"],
        ["Stator outer radius (air-gap face)", f"`{basis.stator_outer_radius_mm:.1f} mm`"],
        ["Rotor inner radius", f"`{basis.rotor_inner_radius_mm:.1f} mm`"],
        ["Rotor back-iron outer radius", f"`{basis.rotor_backiron_outer_radius_mm:.1f} mm`"],
        ["Retaining sleeve outer radius", f"`{basis.retaining_sleeve_outer_radius_mm:.1f} mm`"],
        ["Radial air gap", f"`{result.radial_air_gap_mm:.1f} mm`"],
        ["Radial margin to motor limit", f"`{result.radial_margin_to_motor_limit_mm:.1f} mm`"],
        ["Radial margin to hub OD", f"`{result.radial_margin_to_hub_od_mm:.1f} mm`"],
        ["Active stack length", f"`{basis.active_stack_length_mm:.1f} mm`"],
        ["Stage pitch", f"`{basis.stage_pitch_mm:.1f} mm`"],
        ["Axial margin", f"`{result.axial_margin_mm:.1f} mm`"],
        ["Rotor active surface speed", f"`{result.surface_speed_m_s:.1f} m/s`"],
    ]


def mass_rows(basis: SectionBasis, result: SectionResult) -> list[list[str]]:
    return [
        ["Stationary stator laminations", f"`{result.stator_lamination_mass_kg:.1f} kg`"],
        ["Stationary stator copper", f"`{basis.copper_mass_kg:.1f} kg`"],
        ["Stationary duct/header/end-plate allowance", f"`{basis.stator_duct_header_allowance_kg:.1f} kg`"],
        ["Stationary support allowance", f"`{basis.stator_support_mass_kg:.1f} kg`"],
        ["Stationary stator section total", f"`{result.stator_total_mass_kg:.1f} kg`"],
        ["Rotating motor back iron", f"`{result.rotor_backiron_mass_kg:.1f} kg`"],
        ["Rotating cage equivalent", f"`{result.rotor_cage_mass_kg:.1f} kg`"],
        ["Rotating retaining sleeve", f"`{result.rotor_sleeve_mass_kg:.1f} kg`"],
        ["Rotating end rings", f"`{result.rotor_end_ring_mass_kg:.1f} kg`"],
        ["Rotating motor interfaces", f"`{basis.rotor_interface_allowance_kg:.1f} kg`"],
        ["Motor rotor section total", f"`{result.motor_rotor_total_mass_kg:.1f} kg`"],
        ["Blisk + motor rotor + seal/balance per stage", f"`{result.rotating_mass_per_stage_kg:.1f} kg`"],
        ["17-stage rotating row stack", f"`{result.rotor_stack_mass_kg / 1000.0:.2f} t`"],
        ["Per-cassette rotating package (nominal)", f"`{result.per_cassette_rotating_nominal_kg:.1f} kg`"],
        ["Per-cassette rotating package (heavy)", f"`{result.per_cassette_rotating_heavy_kg:.1f} kg`"],
        ["Train-coupled rotating package (obsolete)", f"`{result.train_coupled_rotating_obsolete_kg / 1000.0:.2f} t`"],
    ]


def thermal_rows(basis: SectionBasis, result: SectionResult) -> list[list[str]]:
    previous_frequency = basis.frequency_hz(basis.previous_slip)
    previous_stator_loss = basis.total_loss_kw - result.previous_rotor_loss_kw
    return [
        ["Previous nominal slip", f"`{basis.previous_slip * 100.0:.1f}%`"],
        ["Previous frequency", f"`{previous_frequency:.2f} Hz`"],
        ["Previous rotor I2R loss", f"`{result.previous_rotor_loss_kw:.1f} kW`"],
        ["Previous stator/other loss", f"`{previous_stator_loss:.1f} kW`"],
        ["Rotor-section thermal target slip", f"`{basis.target_slip * 100.0:.1f}%`"],
        ["Target frequency", f"`{result.target_frequency_hz:.2f} Hz`"],
        ["Target rotor I2R loss", f"`{result.target_rotor_loss_kw:.1f} kW`"],
        ["Target stator/other loss", f"`{result.stator_loss_kw:.1f} kW`"],
        ["Rotor share of total motor loss", f"`{result.rotor_heat_fraction * 100.0:.0f}%`"],
        ["Total motor loss placeholder", f"`{basis.total_loss_kw:.1f} kW`"],
    ]


def render_markdown() -> str:
    basis = SectionBasis()
    result = calculate(basis)
    return f"""# Brayton Compressor Cassette Motor Rotor/Stator Section Design

Serial: `{basis.serial}`
Status: `ready-for-review`
Source artifacts: `TF-SPEC-000009`, `TF-CALC-000031`, `TF-CALC-000032`, `TF-CALC-000033`
Geometry authority: full-scale Stage 01 lamination request (`stator_outer_radius_mm = 250`, `rotor_inner_radius_mm = 252`)

## Purpose

This artifact creates the first public-safe design pass for the embedded induction motor rotor/stator section inside each cassette compressor stage.

It separates stationary stator-section hardware from rotating motor-rotor hardware so the cassette mass model can stop treating the whole motor as one vague hub allowance.

## Boundary

This is a conceptual sizing artifact. It is not electromagnetic FEA, a winding release, a rotor stress report, an insulation coordination study, a thermal network, a vendor motor design, or CAD release.

## Inverted Radial Topology (TF-INV-000001)

The cassette motor is **inverted radial-flux**: the stationary stator sits inside the hub bore; the induction rotor rotates outside the stator OD. **Stator OD is the air-gap face** — there is no external coolant jacket at the gap.

## Basis

{md_table(["Quantity", "Value"], basis_rows(basis))}

The motor remains a `3` phase, `2` pole, radial-flux annular induction motor. The stator is stationary inside the rotating cassette hub. The induction rotor cage/back-iron/sleeve rotates with the compressor blisk and hub structure.

## Radial And Axial Section Stack

{md_table(["Field", "Value"], geometry_rows(basis, result))}

First-pass radial order from inside to outside:

```text
stationary service bore / support spine
-> stationary laminated stator yoke, teeth, and windings
-> inter-lamination yoke ducts and end-plate manifolds (see TF-CALC-000039)
-> radial air gap (stator OD faces rotor ID)
-> rotating cage / conductive sleeve
-> rotating rotor back iron
-> retaining sleeve and hub interface
-> cassette blisk hub / helium flowpath boundary
```

This keeps the motor hardware inside the `0.675 m` compressor hub diameter while preserving radial room for structure, seals, coolant routing, and assembly pilots.

## Stationary And Rotating Mass Split

{md_table(["Item", "Mass"], mass_rows(basis, result))}

The `17` stage aero blisk stack from the measured SolidWorks mass is:

```text
50.959 kg/stage * 17 stages = {basis.measured_blisk_mass_kg * basis.stage_count:.0f} kg
```

The motor rotor section materially raises the rotating mass, but the combined package is still far below the superseded `10.6 t` placeholder.

## Rotor Heat And Slip Target

{md_table(["Field", "Value"], thermal_rows(basis, result))}

The previous `1.2%` slip basis is acceptable for electrical frequency screening, but it puts too much heat into the rotating induction rotor for this cassette topology. The motor rotor/stator section should therefore target low-slip rotor behavior, nominally `0.6%` for this conceptual pass.

That design direction shifts more of the loss burden into the stationary stator package, where inter-lamination duct cooling and end-header manifolds are easier to manage than rotor-side rejection. The rotating cage and end rings still need a real heat path through the sleeve/hub and must be checked with electromagnetic and thermal models.

## First-Pass Section Selection

Carry forward this cassette motor section basis:

```text
stator: stationary laminated 3-phase annular stator inside the rotating hub
rotor: squirrel-cage / conductive-sleeve induction rotor attached to the blisk hub
air gap: {result.radial_air_gap_mm:.1f} mm radial placeholder
active stack length: {basis.active_stack_length_mm:.1f} mm
target slip: {basis.target_slip * 100.0:.1f}%
target frequency: {result.target_frequency_hz:.2f} Hz
motor rotor section mass: {result.motor_rotor_total_mass_kg:.1f} kg/stage
stationary stator section mass: {result.stator_total_mass_kg:.1f} kg/stage
rotating mass per powered stage: {result.rotating_mass_per_stage_kg:.1f} kg
per-cassette rotating package (nominal): {result.per_cassette_rotating_nominal_kg:.1f} kg
```

## Required Next Work

- Replace the annular mass proxies with CAD sections for the stator package, rotor cage/sleeve, end rings, and assembly pilots.
- Replace the low-slip target with an electromagnetic model for magnetizing current, bar current, harmonics, saturation, end-ring loss, and starting behavior.
- Replace the heat split with a thermal network for stator coolant, rotor heat rejection, hub conduction, bearing oil coupling, and fault transients.
- Confirm rotor sleeve stress, cage retention, end-ring stress, and thermal growth before any build-ready CAD.
"""


def write_report(output_path: Path) -> None:
    output_path.write_text(render_markdown(), encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--output",
        type=Path,
        default=Path(__file__).with_name("brayton-compressor-cassette-motor-section-design.md"),
        help="Markdown report path to write.",
    )
    args = parser.parse_args()
    write_report(args.output)
    print(f"Wrote {args.output}")


if __name__ == "__main__":
    main()
