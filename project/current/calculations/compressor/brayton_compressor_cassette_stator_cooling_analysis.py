"""Generate cassette stator duct cooling lumped thermal network analysis (TF-CALC-000039).

Inverted-motor-correct network: inter-lamination yoke ducts + end-plate manifolds.
Must pass TF-INV-000001 and TF-INV-000002 before writing markdown.
"""

from __future__ import annotations

import argparse
import math
import sys
from dataclasses import dataclass
from pathlib import Path

from cassette_motor_topology import RadialMotorEnvelope, TopologyViolationError, assert_inverted_motor_topology


@dataclass(frozen=True)
class CoolingBasis:
    serial: str = "TF-CALC-000039"
    source_spec: str = "TF-SPEC-000009"
    source_motor_section: str = "TF-CALC-000035"
    source_flux_ir: str = "TF-CALC-000040"
    shaft_power_mw: float = 5.10
    efficiency: float = 0.98
    target_slip: float = 0.006
    previous_slip: float = 0.012
    line_current_a: float = 760.0
    line_voltage_kv: float = 4.16
    phases: int = 3
    stator_slots: int = 36
    poles: int = 2
    active_stack_length_mm: float = 95.0
    end_lamination_count_each_end: int = 5
    end_lamination_thickness_mm: float = 0.5
    stator_inner_radius_mm: float = 110.0
    stator_outer_radius_mm: float = 250.0
    rotor_inner_radius_mm: float = 252.0
    stator_yoke_outer_radius_mm: float = 188.0
    stacking_factor: float = 0.95
    stator_duct_header_allowance_kg: float = 12.0
    slot_copper_area_mm2: float = 420.0
    copper_resistivity_ohm_m: float = 1.72e-8
    slot_liner_thickness_mm: float = 1.0
    slot_liner_conductivity_w_mk: float = 0.25
    tooth_radial_depth_mm: float = 62.0
    lamination_conductivity_w_mk: float = 25.0
    yoke_radial_depth_mm: float = 78.0
    yoke_duct_count: int = 6
    yoke_duct_diameter_mm: float = 8.0
    duct_htc_w_m2k: float = 4200.0
    end_header_htc_w_m2k: float = 2800.0
    end_winding_axial_each_mm: float = 7.5
    coolant_density_kg_m3: float = 900.0
    coolant_cp_j_kgk: float = 2100.0
    coolant_conductivity_w_mk: float = 0.12
    coolant_viscosity_pa_s: float = 0.0028
    coolant_delta_t_screen_k: float = 12.5
    insulation_class_margin_k: float = 90.0
    per_cassette_bearing_heat_kw: float = 4.5
    coolant_path: str = "inter-lamination axial yoke ducts and end-plate manifolds"

    @property
    def total_loss_kw(self) -> float:
        return self.shaft_power_mw * 1000.0 * (1.0 / self.efficiency - 1.0)

    def rotor_loss_kw(self, slip: float) -> float:
        return self.shaft_power_mw * 1000.0 * slip / (1.0 - slip)

    @property
    def stator_loss_kw(self) -> float:
        return self.total_loss_kw - self.rotor_loss_kw(self.target_slip)

    @property
    def active_stack_length_m(self) -> float:
        return self.active_stack_length_mm / 1000.0

    @property
    def end_stack_length_m(self) -> float:
        return 2.0 * self.end_lamination_count_each_end * self.end_lamination_thickness_mm / 1000.0

    @property
    def yoke_duct_hydraulic_diameter_m(self) -> float:
        return self.yoke_duct_diameter_mm / 1000.0

    def turns_equivalent_length_m(self) -> float:
        turns_per_coil = 6.0
        mean_turn_radius_m = (self.stator_yoke_outer_radius_mm + 30.0) / 1000.0
        return turns_per_coil * 2.0 * math.pi * mean_turn_radius_m


@dataclass(frozen=True)
class CoolingResult:
    copper_loss_kw: float
    core_loss_kw: float
    stray_end_winding_kw: float
    stator_loss_kw: float
    rotor_loss_kw: float
    hot_spot_copper_delta_t_k: float
    hot_spot_tooth_delta_t_k: float
    hot_spot_yoke_delta_t_k: float
    duct_wetted_area_m2: float
    end_header_wetted_area_m2: float
    required_duct_wetted_area_m2: float
    coolant_mass_flow_kg_s: float
    coolant_volume_flow_l_s: float
    end_lamination_spreading_factor: float
    sensitivity_slip_12_stator_kw: float
    sensitivity_loss_plus_10_stator_kw: float


def md_table(headers: list[str], rows: list[list[str]]) -> str:
    lines = [
        "| " + " | ".join(headers) + " |",
        "| " + " | ".join(["---"] * len(headers)) + " |",
    ]
    for row in rows:
        lines.append("| " + " | ".join(row) + " |")
    return "\n".join(lines)


def radial_conduction_resistance_k_per_w(thickness_m: float, area_m2: float, conductivity: float) -> float:
    if area_m2 <= 0.0 or conductivity <= 0.0:
        return float("inf")
    return thickness_m / (conductivity * area_m2)


def duct_wetted_area_m2(basis: CoolingBasis) -> float:
    duct_perimeter_m = math.pi * basis.yoke_duct_hydraulic_diameter_m
    return basis.yoke_duct_count * duct_perimeter_m * basis.active_stack_length_m * basis.stacking_factor


def end_header_wetted_area_m2(basis: CoolingBasis) -> float:
    yoke_mean_radius_m = (basis.stator_inner_radius_mm + basis.yoke_radial_depth_mm / 2.0) / 1000.0
    annulus_width_m = basis.yoke_radial_depth_mm / 1000.0
    return 2.0 * math.pi * yoke_mean_radius_m * annulus_width_m


def validate_topology(basis: CoolingBasis) -> None:
    assert_inverted_motor_topology(
        RadialMotorEnvelope(
            stator_inner_radius_mm=basis.stator_inner_radius_mm,
            stator_outer_radius_mm=basis.stator_outer_radius_mm,
            rotor_inner_radius_mm=basis.rotor_inner_radius_mm,
            coolant_path=basis.coolant_path,
        )
    )


def compute_result(basis: CoolingBasis) -> CoolingResult:
    stator_loss = basis.stator_loss_kw
    rotor_loss = basis.rotor_loss_kw(basis.target_slip)

    slot_pitch_m = 2.0 * math.pi * basis.stator_yoke_outer_radius_mm / 1000.0 / basis.stator_slots
    slot_active_area_m2 = slot_pitch_m * basis.active_stack_length_m * basis.stacking_factor
    copper_area_m2 = basis.slot_copper_area_mm2 * 1.0e-6
    copper_length_factor = 2.0 * basis.turns_equivalent_length_m()
    copper_resistance_ohm = basis.copper_resistivity_ohm_m * copper_length_factor / max(copper_area_m2, 1.0e-9)
    copper_loss_per_slot_kw = 3.0 * basis.line_current_a**2 * copper_resistance_ohm / basis.stator_slots / 1000.0
    copper_loss_kw = min(stator_loss * 0.55, copper_loss_per_slot_kw * basis.stator_slots)
    remaining = max(0.0, stator_loss - copper_loss_kw)
    core_loss_kw = remaining * 0.62
    stray_end_winding_kw = remaining - core_loss_kw

    liner_thickness_m = basis.slot_liner_thickness_mm / 1000.0
    tooth_thickness_m = basis.tooth_radial_depth_mm / 1000.0
    yoke_land_thickness_m = max(1.0, basis.yoke_radial_depth_mm - basis.yoke_duct_diameter_mm) / 1000.0
    slot_liner_area_m2 = slot_pitch_m * basis.active_stack_length_m
    tooth_area_m2 = slot_pitch_m * basis.active_stack_length_m * basis.stacking_factor
    yoke_span_m = math.pi * (basis.stator_inner_radius_mm + basis.yoke_radial_depth_mm / 2.0) / 1000.0 / basis.poles
    yoke_area_m2 = yoke_span_m * basis.active_stack_length_m * basis.stacking_factor

    r_liner = radial_conduction_resistance_k_per_w(
        liner_thickness_m, slot_liner_area_m2, basis.slot_liner_conductivity_w_mk
    )
    r_tooth = radial_conduction_resistance_k_per_w(tooth_thickness_m, tooth_area_m2, basis.lamination_conductivity_w_mk)
    r_yoke_land = radial_conduction_resistance_k_per_w(
        yoke_land_thickness_m, yoke_area_m2, basis.lamination_conductivity_w_mk
    )

    duct_area = duct_wetted_area_m2(basis)
    r_duct = 1.0 / (basis.duct_htc_w_m2k * duct_area)
    end_header_area = end_header_wetted_area_m2(basis)
    r_end_header = 1.0 / (basis.end_header_htc_w_m2k * end_header_area)

    end_spreading_factor = 1.0 + 0.15 * (basis.end_stack_length_m / basis.active_stack_length_m)
    r_total = (r_liner + r_tooth + r_yoke_land + r_duct + r_end_header) / end_spreading_factor

    hot_spot_copper = copper_loss_kw * r_total
    hot_spot_tooth = (copper_loss_kw + core_loss_kw * 0.35) * (r_tooth + r_yoke_land + r_duct + r_end_header) / end_spreading_factor
    hot_spot_yoke = stator_loss * (r_yoke_land + r_duct + r_end_header) / end_spreading_factor

    required_duct_area = stator_loss / (basis.duct_htc_w_m2k * basis.coolant_delta_t_screen_k)
    coolant_mass_flow = stator_loss * 1000.0 / (basis.coolant_cp_j_kgk * basis.coolant_delta_t_screen_k)
    coolant_volume_flow = coolant_mass_flow / basis.coolant_density_kg_m3 * 1000.0

    return CoolingResult(
        copper_loss_kw=copper_loss_kw,
        core_loss_kw=core_loss_kw,
        stray_end_winding_kw=stray_end_winding_kw,
        stator_loss_kw=stator_loss,
        rotor_loss_kw=rotor_loss,
        hot_spot_copper_delta_t_k=hot_spot_copper,
        hot_spot_tooth_delta_t_k=hot_spot_tooth,
        hot_spot_yoke_delta_t_k=hot_spot_yoke,
        duct_wetted_area_m2=duct_area,
        end_header_wetted_area_m2=end_header_area,
        required_duct_wetted_area_m2=required_duct_area,
        coolant_mass_flow_kg_s=coolant_mass_flow,
        coolant_volume_flow_l_s=coolant_volume_flow,
        end_lamination_spreading_factor=end_spreading_factor,
        sensitivity_slip_12_stator_kw=basis.total_loss_kw - basis.rotor_loss_kw(basis.previous_slip),
        sensitivity_loss_plus_10_stator_kw=stator_loss * 1.10,
    )


def render_markdown(basis: CoolingBasis | None = None, result: CoolingResult | None = None) -> str:
    basis = basis or CoolingBasis()
    result = result or compute_result(basis)
    delta_t_rows = []
    for delta_t in (10.0, 12.5, 15.0):
        mass_flow = basis.stator_loss_kw * 1000.0 / (basis.coolant_cp_j_kgk * delta_t)
        volume_flow = mass_flow / basis.coolant_density_kg_m3 * 1000.0
        delta_t_rows.append([f"`{delta_t:.1f} K`", f"`{mass_flow:.2f} kg/s`", f"`{volume_flow:.2f} L/s`"])

    duct_area_margin = result.duct_wetted_area_m2 / max(result.required_duct_wetted_area_m2, 1.0e-9)

    return f"""# Brayton Compressor Cassette Stator Cooling Analysis

> **Record status: active go-forward.** Inverted-motor stator cooling via **inter-lamination yoke ducts** and **end-plate manifolds** — satisfies **TF-INV-000001** and **TF-INV-000002**.


Serial: `{basis.serial}`
Status: `ready-for-review`
Source artifacts: `{basis.source_spec}`, `{basis.source_motor_section}`, `{basis.source_flux_ir}`, `TF-CALC-000036`
Required invariants: `TF-INV-000001`, `TF-INV-000002`

## Purpose

This artifact closes the conceptual stator heat-rejection basis for each cassette embedded motor. It sizes an **internal dielectric-liquid duct loop** against the **~{result.stator_loss_kw:.0f} kWth** stationary loss target from `TF-CALC-000035` at **0.6% slip**, using a lumped radial + axial thermal network.

**There is no coolant jacket at stator OD.** Stator OD is the air-gap face.

## Boundary

- Stationary stator section only; **no helium coolant** through laminations, slots, or winding region (**TF-INV-000002**).
- Helium may exist outside the hub/flowpath wall but is **not** a stator heat sink.
- Lumped network only — not CFD, FEA, conjugate helium heat transfer, or vendor HX design.
- Per-cassette bearing oil heat (`~{basis.per_cassette_bearing_heat_kw:.1f} kW` placeholder) rejects to the cassette oil loop → HX → dielectric loop; not mixed into the lamination stack network.

## Loss Inputs

| Quantity | Value |
| --- | --- |
| Shaft output per stage | `{basis.shaft_power_mw:.2f} MWe` |
| Motor efficiency | `{basis.efficiency:.2f}` |
| Total motor loss | `{basis.total_loss_kw:.1f} kWth` |
| Target slip | `{basis.target_slip * 100:.1f}%` |
| Rotor I²R (target slip) | `{result.rotor_loss_kw:.1f} kWth` |
| Stator-side loss target | `{result.stator_loss_kw:.1f} kWth` |
| Line current | `{basis.line_current_a:.0f} A` |

### Stator loss split (lumped placeholder)

{md_table(["Component", "Value"], [
    ["Slot copper I²R", f"`{result.copper_loss_kw:.1f} kWth`"],
    ["Stator iron core (fundamental + harmonic placeholder)", f"`{result.core_loss_kw:.1f} kWth`"],
    ["Stray / end-winding bands", f"`{result.stray_end_winding_kw:.1f} kWth`"],
])}

## Thermal Network

Radial chain per slot pitch:

```text
copper → slot liner → tooth/yoke iron
  → radial conduction to yoke duct land
  → axial flow in inter-lamination yoke ducts
  → end-plate / clamp-ring manifolds
  → external loop + HX (placeholder)
```

Axial chain:

```text
active stack mid-plane → end laminations → end plate / clamp ring → duct manifolds
```

End-lamination spreading factor applied: `{result.end_lamination_spreading_factor:.3f}` (`{basis.end_lamination_count_each_end}` × `{basis.end_lamination_thickness_mm:.1f} mm` each end).

## Duct Geometry (conceptual placeholder)

{md_table(["Parameter", "Value"], [
    ["Yoke duct count", f"`{basis.yoke_duct_count}`"],
    ["Duct hydraulic diameter", f"`{basis.yoke_duct_diameter_mm:.1f} mm`"],
    ["Duct HTC (forced convection screen)", f"`{basis.duct_htc_w_m2k:.0f} W/(m²·K)`"],
    ["End-header HTC", f"`{basis.end_header_htc_w_m2k:.0f} W/(m²·K)`"],
    ["Modeled duct wetted area", f"`{result.duct_wetted_area_m2:.3f} m²`"],
    ["Required duct wetted area @ screen ΔT", f"`{result.required_duct_wetted_area_m2:.3f} m²`"],
    ["Duct area margin", f"`{duct_area_margin:.2f}×`"],
    ["End-header wetted area (both ends)", f"`{result.end_header_wetted_area_m2:.3f} m²`"],
    ["Duct/header mass allowance (`TF-CALC-000035`)", f"`{basis.stator_duct_header_allowance_kg:.1f} kg`"],
])}

## Generic Dielectric Coolant Properties (fluid TBD)

| Property | Value |
| --- | --- |
| Density | `{basis.coolant_density_kg_m3:.0f} kg/m³` |
| Specific heat | `{basis.coolant_cp_j_kgk:.0f} J/(kg·K)` |
| Thermal conductivity | `{basis.coolant_conductivity_w_mk:.3f} W/(m·K)` |
| Dynamic viscosity | `{basis.coolant_viscosity_pa_s:.2e} Pa·s` |
| Dielectric class | generic mineral/synthetic dielectric liquid (qualification TBD) |

## Coolant Flow Screens

{md_table(["Coolant ΔT", "Mass flow", "Volume flow"], delta_t_rows)}

Leading screen at **ΔT = {basis.coolant_delta_t_screen_k:.1f} K**:

- Mass flow: `{result.coolant_mass_flow_kg_s:.2f} kg/s`
- Volume flow: `{result.coolant_volume_flow_l_s:.2f} L/s`

## Hot-Spot Screens (above coolant)

{md_table(["Location", "ΔT", "Gate"], [
    ["Slot copper hot spot", f"`{result.hot_spot_copper_delta_t_k:.1f} K`", f"`< {basis.insulation_class_margin_k:.0f} K` insulation margin @ {basis.line_voltage_kv:.2f} kV`"],
    ["Tooth iron", f"`{result.hot_spot_tooth_delta_t_k:.1f} K`", "conceptual lamination limit"],
    ["Yoke iron", f"`{result.hot_spot_yoke_delta_t_k:.1f} K`", "conceptual lamination limit"],
])}

## Sensitivity

{md_table(["Case", "Stator loss"], [
    ["Baseline 0.6% slip", f"`{result.stator_loss_kw:.1f} kWth`"],
    ["1.2% slip (previous basis)", f"`{result.sensitivity_slip_12_stator_kw:.1f} kWth`"],
    ["Loss split +10%", f"`{result.sensitivity_loss_plus_10_stator_kw:.1f} kWth`"],
])}

## Gates

| Gate | Result |
| --- | --- |
| TF-INV-000001 topology preflight | pass |
| TF-INV-000002 zero helium through stator | pass (boundary stated) |
| Duct loop sized for ~73 kWth screen | {"pass" if duct_area_margin >= 1.0 else "review"} |
| Hot-spot copper below insulation margin screen | {"pass" if result.hot_spot_copper_delta_t_k < basis.insulation_class_margin_k else "review"} |

## Explicit Exclusions

- CFD and FEA thermal models
- Helium conjugate heat transfer at hub/flowpath wall
- Bearing-oil HX detail (boundary condition only)
- Winding solid CAD, end plates, duct solid CAD (see Track 4 kernel follow-on)
- Dielectric fluid qualification and partial-discharge testing @ 4.16 kV

## Required Next Work

- Freeze duct count/diameter from this screen and cut yoke ducts in lamination Geometry IR.
- Replace lumped resistances with vendor lamination + liner data and FEA spot checks.
- Couple rotor `{result.rotor_loss_kw:.1f} kWth` path through sleeve/hub conduction (separate network).
"""


def write_report(output_path: Path) -> None:
    output_path.write_text(render_markdown(), encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--output",
        type=Path,
        default=Path(__file__).with_name("brayton-compressor-cassette-stator-cooling-analysis.md"),
        help="Markdown report path to write.",
    )
    args = parser.parse_args()
    basis = CoolingBasis()
    try:
        validate_topology(basis)
    except TopologyViolationError as exc:
        print(f"TF-CALC-000039 topology gate failed (TF-INV-000001):\n{exc}", file=sys.stderr)
        raise SystemExit(2) from exc
    write_report(args.output)
    print(f"Wrote {args.output}")


if __name__ == "__main__":
    main()
