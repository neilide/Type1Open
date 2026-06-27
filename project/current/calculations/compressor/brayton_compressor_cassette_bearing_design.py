"""Generate cassette compressor bearing first design pass.

This deterministic public-safe calculator expands the cassette compressor's
active magnetic bearing and backup/touchdown bearing placeholders into a first
rotor support design screen. It is not a rotordynamic modal model, AMB
controller design, touchdown bearing approval, vendor selection, or CAD release.
"""

from __future__ import annotations

import argparse
import math
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class BearingBasis:
    serial: str = "TF-CALC-000034"
    compressor_spec: str = "TF-SPEC-000009"
    rotor_mass_kg: float = 10600.0
    stored_energy_mj: float = 217.0
    rotor_assembly_length_m: float = 2.77
    active_stack_length_m: float = 1.87
    operating_speed_rpm: float = 6500.0
    first_critical_target_rpm: float = 8450.0
    bearing_span_m: float = 2.37
    radial_station_count: int = 2
    radial_journal_diameter_m: float = 0.300
    radial_bearing_active_length_m: float = 0.120
    thrust_runner_mean_diameter_m: float = 0.420
    thrust_runner_width_m: float = 0.060
    thrust_review_load_mn: float = 0.80
    thrust_capacity_target_mn: float = 1.50
    equivalent_unbalance_eccentricity_um: float = 25.0
    force_margin: float = 2.0
    touchdown_load_factor: float = 1.5
    touchdown_energy_fraction: float = 0.03
    gravity_m_s2: float = 9.80665

    @property
    def operating_omega_rad_s(self) -> float:
        return 2.0 * math.pi * self.operating_speed_rpm / 60.0

    @property
    def critical_omega_rad_s(self) -> float:
        return 2.0 * math.pi * self.first_critical_target_rpm / 60.0

    @property
    def total_support_stiffness_n_m(self) -> float:
        return self.rotor_mass_kg * self.critical_omega_rad_s**2

    @property
    def stiffness_per_station_n_m(self) -> float:
        return self.total_support_stiffness_n_m / self.radial_station_count

    @property
    def static_weight_n(self) -> float:
        return self.rotor_mass_kg * self.gravity_m_s2

    @property
    def static_load_per_station_n(self) -> float:
        return self.static_weight_n / self.radial_station_count


@dataclass(frozen=True)
class BearingDesign:
    basis: BearingBasis
    unbalance_force_total_n: float
    unbalance_force_per_station_n: float
    radial_design_force_per_station_n: float
    radial_pressure_kpa: float
    radial_surface_speed_m_s: float
    damping_target_per_station_kn_s_m: float
    thrust_area_m2: float
    thrust_pressure_at_review_kpa: float
    thrust_pressure_at_target_kpa: float
    touchdown_static_load_n: float
    touchdown_design_load_n: float
    touchdown_dn_mm_rpm: float
    touchdown_energy_exposure_mj: float
    touchdown_power_if_60s_kw: float
    ride_through_power_kw_placeholder: float
    probe_target_count: int
    finding: str


def md_table(headers: list[str], rows: list[list[str]]) -> str:
    lines = [
        "| " + " | ".join(headers) + " |",
        "| " + " | ".join("---" for _ in headers) + " |",
    ]
    lines.extend("| " + " | ".join(row) + " |" for row in rows)
    return "\n".join(lines)


def bearing_design(basis: BearingBasis) -> BearingDesign:
    ecc_m = basis.equivalent_unbalance_eccentricity_um * 1.0e-6
    unbalance_total = basis.rotor_mass_kg * ecc_m * basis.operating_omega_rad_s**2
    unbalance_per_station = unbalance_total / basis.radial_station_count
    radial_design_force = basis.force_margin * (basis.static_load_per_station_n + unbalance_per_station)
    radial_area = math.pi * basis.radial_journal_diameter_m * basis.radial_bearing_active_length_m
    radial_pressure = radial_design_force / radial_area / 1000.0
    radial_surface_speed = math.pi * basis.radial_journal_diameter_m * basis.operating_speed_rpm / 60.0
    damping_target = 2.0 * math.sqrt(basis.stiffness_per_station_n_m * (basis.rotor_mass_kg / basis.radial_station_count))
    thrust_area = math.pi * basis.thrust_runner_mean_diameter_m * basis.thrust_runner_width_m
    thrust_pressure_review = basis.thrust_review_load_mn * 1.0e6 / thrust_area / 1000.0
    thrust_pressure_target = basis.thrust_capacity_target_mn * 1.0e6 / thrust_area / 1000.0
    touchdown_static = basis.static_load_per_station_n
    touchdown_design = basis.touchdown_load_factor * (basis.static_load_per_station_n + unbalance_per_station)
    touchdown_dn = basis.radial_journal_diameter_m * 1000.0 * basis.operating_speed_rpm
    touchdown_energy = basis.stored_energy_mj * basis.touchdown_energy_fraction
    touchdown_power_60s = touchdown_energy * 1000.0 / 60.0
    ride_through_power = 75.0
    finding = (
        "AMB support is plausible as a first architecture placeholder, but touchdown "
        "energy and DN are severe and require a vendor-grade rotor-dynamic and "
        "backup-bearing event model."
    )
    return BearingDesign(
        basis=basis,
        unbalance_force_total_n=unbalance_total,
        unbalance_force_per_station_n=unbalance_per_station,
        radial_design_force_per_station_n=radial_design_force,
        radial_pressure_kpa=radial_pressure,
        radial_surface_speed_m_s=radial_surface_speed,
        damping_target_per_station_kn_s_m=damping_target / 1000.0,
        thrust_area_m2=thrust_area,
        thrust_pressure_at_review_kpa=thrust_pressure_review,
        thrust_pressure_at_target_kpa=thrust_pressure_target,
        touchdown_static_load_n=touchdown_static,
        touchdown_design_load_n=touchdown_design,
        touchdown_dn_mm_rpm=touchdown_dn,
        touchdown_energy_exposure_mj=touchdown_energy,
        touchdown_power_if_60s_kw=touchdown_power_60s,
        ride_through_power_kw_placeholder=ride_through_power,
        probe_target_count=4,
        finding=finding,
    )


def basis_rows(basis: BearingBasis) -> list[list[str]]:
    return [
        ["Source specification", f"`{basis.compressor_spec}`"],
        ["Rotor effective mass", f"`{basis.rotor_mass_kg / 1000.0:.1f} t`"],
        ["Stored energy", f"`{basis.stored_energy_mj:.0f} MJ`"],
        ["Rotor assembly length", f"`{basis.rotor_assembly_length_m:.2f} m`"],
        ["Active stack length", f"`{basis.active_stack_length_m:.2f} m`"],
        ["Operating speed", f"`{basis.operating_speed_rpm:.0f} RPM`"],
        ["First critical speed target", f"`{basis.first_critical_target_rpm:.0f} RPM`"],
        ["Bearing span", f"`{basis.bearing_span_m:.2f} m`"],
        ["Radial AMB stations", f"`{basis.radial_station_count}`"],
        ["Radial journal diameter", f"`{basis.radial_journal_diameter_m:.3f} m`"],
        ["Radial bearing active length", f"`{basis.radial_bearing_active_length_m:.3f} m`"],
    ]


def radial_rows(design: BearingDesign) -> list[list[str]]:
    b = design.basis
    return [
        ["Total equivalent support stiffness", f"`{b.total_support_stiffness_n_m / 1.0e9:.2f} GN/m`"],
        ["Equivalent stiffness per radial station", f"`{b.stiffness_per_station_n_m / 1.0e9:.2f} GN/m`"],
        ["Static rotor weight", f"`{b.static_weight_n / 1000.0:.1f} kN`"],
        ["Static load per station", f"`{b.static_load_per_station_n / 1000.0:.1f} kN`"],
        ["Unbalance eccentricity placeholder", f"`{b.equivalent_unbalance_eccentricity_um:.0f} um`"],
        ["Total unbalance force", f"`{design.unbalance_force_total_n / 1000.0:.1f} kN`"],
        ["Unbalance force per station", f"`{design.unbalance_force_per_station_n / 1000.0:.1f} kN`"],
        ["Radial design force per station", f"`{design.radial_design_force_per_station_n / 1000.0:.1f} kN`"],
        ["Radial pressure proxy", f"`{design.radial_pressure_kpa:.0f} kPa`"],
        ["Radial surface speed", f"`{design.radial_surface_speed_m_s:.1f} m/s`"],
        ["Damping target per station", f"`{design.damping_target_per_station_kn_s_m:.0f} kN-s/m`"],
    ]


def thrust_rows(design: BearingDesign) -> list[list[str]]:
    b = design.basis
    return [
        ["Thrust runner mean diameter", f"`{b.thrust_runner_mean_diameter_m:.3f} m`"],
        ["Thrust runner width", f"`{b.thrust_runner_width_m:.3f} m`"],
        ["Thrust active area proxy", f"`{design.thrust_area_m2:.3f} m2`"],
        ["Axial thrust review load", f"`{b.thrust_review_load_mn:.2f} MN`"],
        ["Axial thrust capacity target", f"`{b.thrust_capacity_target_mn:.2f} MN`"],
        ["Pressure at review load", f"`{design.thrust_pressure_at_review_kpa:.0f} kPa`"],
        ["Pressure at target load", f"`{design.thrust_pressure_at_target_kpa:.0f} kPa`"],
    ]


def touchdown_rows(design: BearingDesign) -> list[list[str]]:
    b = design.basis
    return [
        ["Touchdown static load per station", f"`{design.touchdown_static_load_n / 1000.0:.1f} kN`"],
        ["Touchdown design load per station", f"`{design.touchdown_design_load_n / 1000.0:.1f} kN`"],
        ["Touchdown DN proxy", f"`{design.touchdown_dn_mm_rpm / 1.0e6:.2f} million mm-rpm`"],
        ["Touchdown energy fraction placeholder", f"`{b.touchdown_energy_fraction * 100.0:.1f}%`"],
        ["Touchdown energy exposure", f"`{design.touchdown_energy_exposure_mj:.1f} MJ`"],
        ["Equivalent power if dissipated in 60 s", f"`{design.touchdown_power_if_60s_kw:.0f} kW`"],
        ["AMB ride-through power placeholder", f"`{design.ride_through_power_kw_placeholder:.0f} kW`"],
        ["Probe target count", f"`{design.probe_target_count}`"],
    ]


def render_markdown() -> str:
    basis = BearingBasis()
    design = bearing_design(basis)
    return f"""# Brayton Compressor Cassette Bearing Design

Serial: `{basis.serial}`
Status: `draft`
Source artifacts: `TF-SPEC-000009`, `TF-CALC-000004`, `TF-CALC-000031`

## Purpose

This artifact creates the first detailed public-safe bearing design pass for the `CassetteCompressorTrain`.

It expands the active magnetic bearing and touchdown-bearing placeholders into radial support, thrust support, touchdown burden, backup power, and integration requirements.

## Boundary

This is a conceptual sizing artifact. It is not a rotor-dynamic modal model, AMB controller design, touchdown bearing approval, vendor selection, safety-class design, manufacturing drawing, or CAD release.

The stiffness values are scale checks only. They do not prove mode shapes, damping, stability, controller bandwidth, run-up behavior, or coastdown survivability.

## Rotor And Bearing Basis

{md_table(["Quantity", "Value"], basis_rows(basis))}

## Radial AMB Screen

{md_table(["Field", "Value"], radial_rows(design))}

The stiffness scale follows the existing placeholder method:

```text
K_equiv = m_rotor * omega_critical^2
```

This is intentionally conservative because it assumes full rotor mass participation. A real rotor-dynamic model must replace it with modal mass, shaft flexibility, bearing placement, and controller behavior.

## Thrust AMB Screen

{md_table(["Field", "Value"], thrust_rows(design))}

The thrust values are pressure-area scale checks only. Real thrust design must include aerodynamic axial load, pressure transients, start/stop events, magnetic actuator geometry, thermal growth, and emergency unloading behavior.

## Touchdown Bearing Screen

{md_table(["Field", "Value"], touchdown_rows(design))}

The touchdown bearing case is the major risk item. Even a small fraction of the rotor stored energy is severe, so this architecture must prioritize AMB ride-through, controlled coastdown, and avoiding touchdown except as an emergency event.

## Integration Requirements

- AMB radial stations need probe targets near each bearing station.
- The thrust station needs independent axial position sensing.
- The motor air gap and AMB control gap must share a rotor tolerance stack-up.
- Motor magnetic pull must be included in the unbalance and controller-load model.
- Bearing cooling must remain isolated from the Brayton helium inventory.
- Touchdown bearings require event counters, inspection criteria, and replacement rules.
- Backup power must support controls, sensors, bearing power electronics, and shutdown valves long enough for controlled coastdown or safe transfer.

## Finding

{design.finding}

First-pass bearing basis to carry forward:

```text
radial AMB stations: {basis.radial_station_count}
bearing span: {basis.bearing_span_m:.2f} m
stiffness scale per station: {basis.stiffness_per_station_n_m / 1.0e9:.2f} GN/m
radial design force per station: {design.radial_design_force_per_station_n / 1000.0:.1f} kN
thrust capacity target: {basis.thrust_capacity_target_mn:.2f} MN
touchdown DN proxy: {design.touchdown_dn_mm_rpm / 1.0e6:.2f} million mm-rpm
touchdown energy exposure placeholder: {design.touchdown_energy_exposure_mj:.1f} MJ
```
"""


def write_report(output_path: Path) -> None:
    output_path.write_text(render_markdown(), encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--output",
        type=Path,
        default=Path(__file__).with_name("brayton-compressor-cassette-bearing-design.md"),
        help="Markdown report path to write.",
    )
    args = parser.parse_args()
    write_report(args.output)
    print(f"Wrote {args.output}")


if __name__ == "__main__":
    main()
