"""Generate cassette induction motor first design pass.

This deterministic public-safe calculator expands the cassette compressor's
4.16 kV radial-flux annular induction motor placeholder into a first
electrical, winding, magnetic-package, rotor, cooling, and packaging design
screen. It is not an electromagnetic FEA model, vendor motor design,
insulation coordination study, safety-class electrical design, or CAD release.
"""

from __future__ import annotations

import argparse
import math
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class MotorBasis:
    serial: str = "TF-CALC-000033"
    compressor_spec: str = "TF-SPEC-000009"
    source_train_power_mw: float = 86.7
    stage_count: int = 17
    shaft_speed_rpm: float = 6500.0
    line_voltage_kv: float = 4.16
    phases: int = 3
    poles: int = 2
    turns_per_phase: int = 6
    parallel_paths: int = 8
    power_factor: float = 0.95
    efficiency: float = 0.98
    nominal_slip: float = 0.012
    target_slip: float = 0.006
    loss_authority_report: str = "TF-CALC-000035"
    yoke_duct_count: int = 6
    yoke_duct_diameter_mm: float = 8.0
    insulation_build_mm: float = 0.30
    fill_factor: float = 0.36
    current_density_a_mm2: float = 6.0
    hub_outer_diameter_m: float = 0.675
    motor_od_limit_m: float = 0.605
    service_bore_m: float = 0.220
    axial_limit_m: float = 0.095
    stage_pitch_m: float = 0.110
    airgap_mm: float = 2.0
    can_gap_sleeve_mm: float = 12.0
    cooling_allowance_mm: float = 4.0
    lamination_stack_factor: float = 0.95
    target_gap_flux_t: float = 0.80
    copper_density_kg_m3: float = 8960.0

    @property
    def shaft_power_mw(self) -> float:
        return self.source_train_power_mw / self.stage_count

    @property
    def shaft_speed_rad_s(self) -> float:
        return 2.0 * math.pi * self.shaft_speed_rpm / 60.0

    @property
    def shaft_torque_n_m(self) -> float:
        return self.shaft_power_mw * 1.0e6 / self.shaft_speed_rad_s

    @property
    def electrical_frequency_hz(self) -> float:
        return self.shaft_speed_rpm * self.poles / (120.0 * (1.0 - self.nominal_slip))

    @property
    def synchronous_speed_rpm(self) -> float:
        return 120.0 * self.electrical_frequency_hz / self.poles

    @property
    def apparent_power_mva(self) -> float:
        return self.shaft_power_mw / (self.power_factor * self.efficiency)

    @property
    def line_current_a(self) -> float:
        return self.shaft_power_mw * 1.0e6 / (
            math.sqrt(3.0) * self.line_voltage_kv * 1.0e3 * self.power_factor * self.efficiency
        )

    @property
    def total_loss_kw(self) -> float:
        return self.shaft_power_mw * 1000.0 * (1.0 / self.efficiency - 1.0)


@dataclass(frozen=True)
class MotorDesign:
    basis: MotorBasis
    phase_voltage_v: float
    phase_current_a: float
    path_current_a: float
    volts_per_turn: float
    bare_conductor_area_mm2: float
    bare_conductor_diameter_mm: float
    insulated_conductor_diameter_mm: float
    total_insulated_conductor_area_mm2: float
    slot_window_area_mm2: float
    airgap_diameter_m: float
    mean_magnetic_diameter_m: float
    pole_pitch_mm: float
    slots: int
    slots_per_pole_per_phase: float
    tooth_pitch_mm: float
    stator_yoke_radial_mm: float
    tooth_liner_radial_mm: float
    winding_radial_mm: float
    rotor_backiron_radial_mm: float
    required_radial_build_mm: float
    required_axial_build_mm: float
    radial_margin_mm: float
    axial_margin_mm: float
    shear_stress_kpa: float
    rotor_airgap_power_kw: float
    rotor_i2r_loss_kw: float
    stator_other_loss_kw: float
    heat_flux_kw_m2: float
    target_stator_loss_kw: float
    duct_wetted_area_m2: float
    duct_heat_flux_kw_m2: float
    copper_mass_kg: float
    synchronous_surface_speed_m_s: float
    rotor_surface_speed_m_s: float
    notes: str


def md_table(headers: list[str], rows: list[list[str]]) -> str:
    lines = [
        "| " + " | ".join(headers) + " |",
        "| " + " | ".join("---" for _ in headers) + " |",
    ]
    lines.extend("| " + " | ".join(row) + " |" for row in rows)
    return "\n".join(lines)


def motor_design(basis: MotorBasis) -> MotorDesign:
    phase_voltage = basis.line_voltage_kv * 1000.0 / math.sqrt(3.0)
    phase_current = basis.line_current_a
    path_current = phase_current / basis.parallel_paths
    volts_per_turn = phase_voltage / basis.turns_per_phase
    bare_area = path_current / basis.current_density_a_mm2
    bare_diameter = math.sqrt(4.0 * bare_area / math.pi)
    insulated_diameter = bare_diameter + 2.0 * basis.insulation_build_mm
    insulated_area = math.pi * (insulated_diameter / 2.0) ** 2
    total_insulated_area = basis.phases * basis.turns_per_phase * basis.parallel_paths * insulated_area
    slot_window_area = total_insulated_area / basis.fill_factor

    mean_magnetic_diameter = 0.5 * (basis.service_bore_m + basis.motor_od_limit_m)
    airgap_diameter = mean_magnetic_diameter - 0.020
    pole_pitch = math.pi * mean_magnetic_diameter * 1000.0 / basis.poles
    slots = 36
    slots_per_pole_per_phase = slots / (basis.poles * basis.phases)
    tooth_pitch = math.pi * mean_magnetic_diameter * 1000.0 / slots
    slot_open_fraction = 0.42
    winding_radial = slot_window_area / (slot_open_fraction * math.pi * mean_magnetic_diameter * 1000.0 * basis.axial_limit_m * 1000.0)
    stator_yoke_radial = max(18.0, 0.070 * pole_pitch)
    tooth_liner_radial = 18.0
    rotor_backiron_radial = max(14.0, 0.045 * pole_pitch)
    required_radial_build = (
        stator_yoke_radial
        + tooth_liner_radial
        + winding_radial
        + basis.cooling_allowance_mm
        + 2.0 * basis.insulation_build_mm
        + basis.can_gap_sleeve_mm
        + basis.airgap_mm
        + rotor_backiron_radial
    )
    required_axial_build = basis.axial_limit_m * 1000.0
    outer_diameter = basis.service_bore_m + 2.0 * required_radial_build / 1000.0
    radial_margin = (basis.motor_od_limit_m - outer_diameter) * 500.0
    axial_margin = basis.stage_pitch_m * 1000.0 - required_axial_build

    radius = airgap_diameter / 2.0
    shear_stress = basis.shaft_torque_n_m / (2.0 * math.pi * radius**2 * basis.axial_limit_m) / 1000.0
    rotor_airgap_power_kw = basis.shaft_power_mw * 1000.0 / (1.0 - basis.nominal_slip)
    rotor_i2r_loss_kw = rotor_airgap_power_kw * basis.nominal_slip
    stator_other_loss_kw = max(0.0, basis.total_loss_kw - rotor_i2r_loss_kw)
    target_rotor_loss_kw = basis.shaft_power_mw * 1000.0 * basis.target_slip / (1.0 - basis.target_slip)
    target_stator_loss_kw = max(0.0, basis.total_loss_kw - target_rotor_loss_kw)
    duct_wetted_area_m2 = (
        basis.yoke_duct_count
        * math.pi
        * (basis.yoke_duct_diameter_mm / 1000.0)
        * basis.axial_limit_m
        * basis.lamination_stack_factor
    )
    duct_heat_flux_kw_m2 = target_stator_loss_kw / max(duct_wetted_area_m2, 1.0e-9)
    cooling_area_m2 = math.pi * mean_magnetic_diameter * basis.axial_limit_m
    heat_flux = basis.total_loss_kw / cooling_area_m2
    conductor_length_m = basis.phases * basis.turns_per_phase * basis.parallel_paths * math.pi * mean_magnetic_diameter * 1.18
    copper_mass = conductor_length_m * bare_area * 1.0e-6 * basis.copper_density_kg_m3
    sync_surface_speed = math.pi * airgap_diameter * basis.synchronous_speed_rpm / 60.0
    rotor_surface_speed = math.pi * airgap_diameter * basis.shaft_speed_rpm / 60.0

    notes = [
        "slip-adjusted induction frequency",
        "2-pole low-frequency package",
        "squirrel-cage rotor placeholder",
        "inter-lamination yoke duct cooling placeholder (TF-CALC-000039)",
    ]
    return MotorDesign(
        basis=basis,
        phase_voltage_v=phase_voltage,
        phase_current_a=phase_current,
        path_current_a=path_current,
        volts_per_turn=volts_per_turn,
        bare_conductor_area_mm2=bare_area,
        bare_conductor_diameter_mm=bare_diameter,
        insulated_conductor_diameter_mm=insulated_diameter,
        total_insulated_conductor_area_mm2=total_insulated_area,
        slot_window_area_mm2=slot_window_area,
        airgap_diameter_m=airgap_diameter,
        mean_magnetic_diameter_m=mean_magnetic_diameter,
        pole_pitch_mm=pole_pitch,
        slots=slots,
        slots_per_pole_per_phase=slots_per_pole_per_phase,
        tooth_pitch_mm=tooth_pitch,
        stator_yoke_radial_mm=stator_yoke_radial,
        tooth_liner_radial_mm=tooth_liner_radial,
        winding_radial_mm=winding_radial,
        rotor_backiron_radial_mm=rotor_backiron_radial,
        required_radial_build_mm=required_radial_build,
        required_axial_build_mm=required_axial_build,
        radial_margin_mm=radial_margin,
        axial_margin_mm=axial_margin,
        shear_stress_kpa=shear_stress,
        rotor_airgap_power_kw=rotor_airgap_power_kw,
        rotor_i2r_loss_kw=rotor_i2r_loss_kw,
        stator_other_loss_kw=stator_other_loss_kw,
        heat_flux_kw_m2=heat_flux,
        target_stator_loss_kw=target_stator_loss_kw,
        duct_wetted_area_m2=duct_wetted_area_m2,
        duct_heat_flux_kw_m2=duct_heat_flux_kw_m2,
        copper_mass_kg=copper_mass,
        synchronous_surface_speed_m_s=sync_surface_speed,
        rotor_surface_speed_m_s=rotor_surface_speed,
        notes=", ".join(notes),
    )


def slip_rows(basis: MotorBasis) -> list[list[str]]:
    rows: list[list[str]] = []
    for slip in [0.005, 0.006, 0.010, 0.012, 0.015, 0.020]:
        candidate = MotorBasis(nominal_slip=slip)
        design = motor_design(candidate)
        rows.append(
            [
                f"`{slip * 100.0:.1f}%`",
                f"`{candidate.electrical_frequency_hz:.2f} Hz`",
                f"`{candidate.synchronous_speed_rpm:.0f} RPM`",
                f"`{design.rotor_airgap_power_kw:.0f} kW`",
                f"`{design.rotor_i2r_loss_kw:.1f} kW`",
                f"`{design.stator_other_loss_kw:.1f} kW`",
            ]
        )
    return rows


def basis_rows(basis: MotorBasis) -> list[list[str]]:
    return [
        ["Source specification", f"`{basis.compressor_spec}`"],
        ["Motor type", "`radial-flux annular induction motor`"],
        ["Shaft output per stage", f"`{basis.shaft_power_mw:.2f} MWe`"],
        ["Shaft speed", f"`{basis.shaft_speed_rpm:.0f} RPM`"],
        ["Shaft torque", f"`{basis.shaft_torque_n_m / 1000.0:.2f} kN-m`"],
        ["Line voltage", f"`{basis.line_voltage_kv:.2f} kV`"],
        ["Poles", f"`{basis.poles}`"],
        ["Nominal slip", f"`{basis.nominal_slip * 100.0:.1f}%`"],
        ["Electrical frequency", f"`{basis.electrical_frequency_hz:.2f} Hz`"],
        ["Synchronous speed", f"`{basis.synchronous_speed_rpm:.0f} RPM`"],
        ["Power factor", f"`{basis.power_factor:.2f}`"],
        ["Efficiency", f"`{basis.efficiency:.2f}`"],
        ["Apparent power", f"`{basis.apparent_power_mva:.2f} MVA`"],
        ["Line current", f"`{basis.line_current_a:.0f} A`"],
    ]


def winding_rows(design: MotorDesign) -> list[list[str]]:
    b = design.basis
    return [
        ["Phases", f"`{b.phases}`"],
        ["Slots", f"`{design.slots}`"],
        ["Slots per pole per phase", f"`{design.slots_per_pole_per_phase:.1f}`"],
        ["Turns per phase", f"`{b.turns_per_phase}`"],
        ["Parallel paths", f"`{b.parallel_paths}`"],
        ["Phase voltage", f"`{design.phase_voltage_v:.0f} V`"],
        ["Phase current", f"`{design.phase_current_a:.0f} A`"],
        ["Current per path", f"`{design.path_current_a:.0f} A`"],
        ["Volts per turn", f"`{design.volts_per_turn:.0f} V/turn`"],
        ["Bare conductor area", f"`{design.bare_conductor_area_mm2:.1f} mm2`"],
        ["Bare conductor diameter equivalent", f"`{design.bare_conductor_diameter_mm:.1f} mm`"],
        ["Insulated conductor diameter equivalent", f"`{design.insulated_conductor_diameter_mm:.1f} mm`"],
        ["Slot/window area after fill factor", f"`{design.slot_window_area_mm2:.0f} mm2`"],
    ]


def package_rows(design: MotorDesign) -> list[list[str]]:
    return [
        ["Mean magnetic diameter", f"`{design.mean_magnetic_diameter_m:.3f} m`"],
        ["Air-gap diameter placeholder", f"`{design.airgap_diameter_m:.3f} m`"],
        ["Pole pitch", f"`{design.pole_pitch_mm:.1f} mm`"],
        ["Tooth pitch", f"`{design.tooth_pitch_mm:.1f} mm`"],
        ["Stator yoke radial allowance", f"`{design.stator_yoke_radial_mm:.1f} mm`"],
        ["Tooth/liner radial allowance", f"`{design.tooth_liner_radial_mm:.1f} mm`"],
        ["Winding radial allowance", f"`{design.winding_radial_mm:.1f} mm`"],
        ["Rotor back-iron radial allowance", f"`{design.rotor_backiron_radial_mm:.1f} mm`"],
        ["Required radial build", f"`{design.required_radial_build_mm:.1f} mm`"],
        ["Required axial build", f"`{design.required_axial_build_mm:.1f} mm`"],
        ["Radial margin", f"`{design.radial_margin_mm:.1f} mm`"],
        ["Axial margin", f"`{design.axial_margin_mm:.1f} mm`"],
        ["Air-gap shear stress proxy", f"`{design.shear_stress_kpa:.0f} kPa`"],
        ["Rotor surface speed", f"`{design.rotor_surface_speed_m_s:.1f} m/s`"],
        ["Synchronous surface speed", f"`{design.synchronous_surface_speed_m_s:.1f} m/s`"],
    ]


def loss_rows(design: MotorDesign) -> list[list[str]]:
    b = design.basis
    return [
        ["Total motor loss placeholder", f"`{b.total_loss_kw:.1f} kW`"],
        ["Air-gap power placeholder", f"`{design.rotor_airgap_power_kw:.1f} kW`"],
        ["Rotor I2R loss placeholder", f"`{design.rotor_i2r_loss_kw:.1f} kW`"],
        ["Stator and other loss placeholder (@ nominal slip)", f"`{design.stator_other_loss_kw:.1f} kW`"],
        [f"Stator loss @ {design.basis.target_slip * 100:.1f}% slip (`{design.basis.loss_authority_report}`)", f"`{design.target_stator_loss_kw:.1f} kW`"],
        ["Legacy OD surface heat flux proxy (superseded)", f"`{design.heat_flux_kw_m2:.0f} kW/m2`"],
        ["Duct wetted area (`TF-CALC-000039` basis)", f"`{design.duct_wetted_area_m2:.3f} m²`"],
        ["Duct heat flux @ target stator loss", f"`{design.duct_heat_flux_kw_m2:.0f} kW/m2`"],
        ["Copper mass placeholder", f"`{design.copper_mass_kg:.1f} kg`"],
    ]


def render_markdown() -> str:
    basis = MotorBasis()
    design = motor_design(basis)
    return f"""# Brayton Compressor Cassette Induction Motor Design

Serial: `{basis.serial}`
Status: `draft`
Source artifacts: `TF-SPEC-000009`, `TF-CALC-000005`, `TF-CALC-000012`, `TF-CALC-000031`, `TF-CALC-000032`

## Purpose

This artifact creates the first detailed public-safe design pass for the embedded induction motor used in each powered cassette of the `CassetteCompressorTrain`.

It expands the pole-packaging screen into a first induction-specific motor model that includes slip-adjusted frequency, winding package, magnetic package, rotor loss, cooling, and hub-envelope checks.

## Boundary

This is a conceptual sizing artifact. It is not an electromagnetic FEA model, detailed winding design, insulation coordination study, vendor motor design, thermal network, safety-class electrical design, manufacturing drawing, or CAD release.

## Selected Motor Basis

{md_table(["Quantity", "Value"], basis_rows(basis))}

Because this is an induction motor, the drive frequency must include slip:

```text
n_sync = 120 * f / poles
n_rotor = n_sync * (1 - slip)
f = n_rotor * poles / (120 * (1 - slip))
```

## Slip Screen

{md_table(["Slip", "Drive Frequency", "Synchronous Speed", "Air-Gap Power", "Rotor I2R Loss", "Stator/Other Loss"], slip_rows(basis))}

The selected nominal slip is `1.2%` for frequency screening. **Loss authority for thermal work is `0.6%` slip** per `{design.basis.loss_authority_report}` (~`{design.target_stator_loss_kw:.0f} kWth` stator-side).

## Winding And Slot Package

{md_table(["Field", "Value"], winding_rows(design))}

The winding values are packaging placeholders. A real motor design must replace these with a winding layout, end-turn model, insulation coordination, partial-discharge screen, and harmonic analysis.

## Magnetic And Mechanical Package

{md_table(["Field", "Value"], package_rows(design))}

The air-gap shear stress proxy is calculated from:

```text
tau = T / (2 * pi * r_gap^2 * L_active)
```

It is a torque-density scale check only. It does not prove flux density, saturation margin, rotor-bar stress, or tooth heating.

## Loss And Cooling Screen

{md_table(["Field", "Value"], loss_rows(design))}

Stator cooling is via **inter-lamination yoke ducts and end-plate manifolds** (`TF-CALC-000039`, `TF-INV-000001`). There is **no OD coolant jacket** at the air-gap face. Dielectric fluid selection remains TBD; the duct heat-flux screen uses internal wetted duct area, not `π × D_mean × L` alone.

## Selected Rotor Concept

Use a squirrel-cage induction rotor placeholder for the first detailed pass:

- conductive rotor bars or equivalent cage features contained inside the rotating hub motor sleeve;
- end-ring or equivalent current-return feature outside the helium gas path;
- nonmagnetic retaining/can allowance included in the packaging build;
- no permanent magnets;
- no wound rotor excitation.

The rotor cage and sleeve geometry are not approved until stress, thermal, harmonic loss, manufacturability, and rotor-dynamic effects are modeled.

## Finding

The `4.16 kV`, `2` pole radial-flux annular induction motor remains physically plausible as a first cassette motor basis:

```text
shaft output: {basis.shaft_power_mw:.2f} MWe
shaft speed: {basis.shaft_speed_rpm:.0f} RPM
torque: {basis.shaft_torque_n_m / 1000.0:.2f} kN-m
line current: {basis.line_current_a:.0f} A
nominal slip: {basis.nominal_slip * 100.0:.1f}%
drive frequency: {basis.electrical_frequency_hz:.2f} Hz
radial build: {design.required_radial_build_mm:.1f} mm
axial build: {design.required_axial_build_mm:.1f} mm
radial margin: {design.radial_margin_mm:.1f} mm
axial margin: {design.axial_margin_mm:.1f} mm
```

The next motor step is an electromagnetic model for tooth/yoke saturation, air-gap flux, rotor cage current, harmonics, losses, starting behavior, and insulation stress.
"""


def write_report(output_path: Path) -> None:
    output_path.write_text(render_markdown(), encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--output",
        type=Path,
        default=Path(__file__).with_name("brayton-compressor-cassette-induction-motor-design.md"),
        help="Markdown report path to write.",
    )
    args = parser.parse_args()
    write_report(args.output)
    print(f"Wrote {args.output}")


if __name__ == "__main__":
    main()
