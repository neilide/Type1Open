"""Generate Option B compressor physical geometry first-pass report.

This report reworks compressor blade, rotor, and casing geometry around the
Option B motor-first architecture selected by TF-CALC-000013.

The calculations are public-safe conceptual envelope calculations only. They
are not build-ready turbomachinery design, pressure-vessel design, vendor data,
or safety-class analysis.
"""

from __future__ import annotations

import math
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class Basis:
    running_trains: int = 6
    standby_trains: int = 2
    total_mass_flow_kg_s: float = 550.0
    total_compressor_power_mw: float = 346.8
    pressure_ratio: float = 2.0
    inlet_pressure_mpa: float = 3.75
    outlet_pressure_mpa: float = 7.5
    inlet_temperature_k: float = 325.0
    outlet_temperature_k: float = 446.0
    helium_density_kg_m3: float = 5.56
    rpm: float = 6500.0
    hub_to_tip_ratio: float = 0.65
    specific_work_j_kg: float = 0.630e6
    stage_loading: float = 0.40
    target_mean_pitch_m: float = 0.038
    target_solidity: float = 1.20
    old_reference_tip_diameter_m: float = 0.70
    old_reference_active_length_m: float = 1.10
    old_reference_rotor_mass_kg: float = 5000.0


@dataclass(frozen=True)
class GeometryCandidate:
    label: str
    tip_diameter_m: float
    role: str


def nearest_even(value: float) -> int:
    lower = max(2, math.floor(value / 2.0) * 2)
    upper = max(2, math.ceil(value / 2.0) * 2)
    return lower if abs(value - lower) <= abs(upper - value) else upper


def round_up(value: float, increment: float) -> float:
    return math.ceil(value / increment) * increment


def annulus_area(tip_diameter_m: float, basis: Basis) -> float:
    return math.pi / 4.0 * tip_diameter_m**2 * (1.0 - basis.hub_to_tip_ratio**2)


def evaluate(candidate: GeometryCandidate, basis: Basis) -> dict[str, float | int | str]:
    per_train_mass_flow = basis.total_mass_flow_kg_s / basis.running_trains
    per_train_power = basis.total_compressor_power_mw / basis.running_trains
    volumetric_flow = per_train_mass_flow / basis.helium_density_kg_m3

    hub_diameter = candidate.tip_diameter_m * basis.hub_to_tip_ratio
    mean_diameter = 0.5 * (candidate.tip_diameter_m + hub_diameter)
    blade_span = 0.5 * (candidate.tip_diameter_m - hub_diameter)
    area = annulus_area(candidate.tip_diameter_m, basis)
    axial_velocity = volumetric_flow / area
    tip_speed = math.pi * candidate.tip_diameter_m * basis.rpm / 60.0
    flow_coefficient = axial_velocity / tip_speed
    stage_specific_work = basis.stage_loading * tip_speed**2
    stage_count = math.ceil(basis.specific_work_j_kg / stage_specific_work)
    stage_pr = basis.pressure_ratio ** (1.0 / stage_count)

    rotor_blades_per_row = nearest_even(math.pi * mean_diameter / basis.target_mean_pitch_m)
    stator_vanes_per_row = rotor_blades_per_row + 2
    mean_pitch = math.pi * mean_diameter / rotor_blades_per_row
    hub_pitch = math.pi * hub_diameter / rotor_blades_per_row
    tip_pitch = math.pi * candidate.tip_diameter_m / rotor_blades_per_row
    mean_chord = mean_pitch * basis.target_solidity
    axial_chord = mean_chord * 0.90
    rotor_stator_gap = 0.010
    stator_next_rotor_gap = 0.016
    stage_pitch = 2.0 * axial_chord + rotor_stator_gap + stator_next_rotor_gap
    active_length = stage_count * stage_pitch

    tip_clearance = max(0.0015, 0.0020 * candidate.tip_diameter_m)
    casing_bore = candidate.tip_diameter_m + 2.0 * tip_clearance
    radial_structural_allowance = max(0.165, 0.20 * casing_bore)
    casing_outer_diameter = round_up(casing_bore + 2.0 * radial_structural_allowance, 0.02)

    inlet_transition = 0.55
    exit_transition = 0.65
    seal_bearing_allowance = 0.55
    casing_length = round_up(active_length + inlet_transition + exit_transition + seal_bearing_allowance, 0.05)
    rotor_body_length = round_up(active_length + 0.50, 0.05)
    rotor_assembly_length = round_up(active_length + 1.05, 0.05)
    bearing_span = round_up(active_length + 0.75, 0.05)

    torque = per_train_power * 1e6 / (2.0 * math.pi * basis.rpm / 60.0) / 1e3
    electrical_frequency = basis.rpm / 60.0
    pressure_radius = casing_bore / 2.0
    hoop_stress_50_mm = basis.outlet_pressure_mpa * 1e6 * pressure_radius / 0.050 / 1e6
    hoop_stress_75_mm = basis.outlet_pressure_mpa * 1e6 * pressure_radius / 0.075 / 1e6

    total_rotor_blades = rotor_blades_per_row * stage_count
    total_stator_vanes = stator_vanes_per_row * stage_count
    total_airfoils = total_rotor_blades + total_stator_vanes

    return {
        "label": candidate.label,
        "role": candidate.role,
        "tip_diameter_m": candidate.tip_diameter_m,
        "hub_diameter_m": hub_diameter,
        "mean_diameter_m": mean_diameter,
        "blade_span_m": blade_span,
        "annulus_area_m2": area,
        "per_train_mass_flow_kg_s": per_train_mass_flow,
        "per_train_power_mw": per_train_power,
        "volumetric_flow_m3_s": volumetric_flow,
        "axial_velocity_m_s": axial_velocity,
        "tip_speed_m_s": tip_speed,
        "flow_coefficient": flow_coefficient,
        "stage_count": stage_count,
        "stage_pr": stage_pr,
        "rotor_blades_per_row": rotor_blades_per_row,
        "stator_vanes_per_row": stator_vanes_per_row,
        "mean_pitch_mm": mean_pitch * 1000.0,
        "hub_pitch_mm": hub_pitch * 1000.0,
        "tip_pitch_mm": tip_pitch * 1000.0,
        "mean_chord_mm": mean_chord * 1000.0,
        "axial_chord_mm": axial_chord * 1000.0,
        "mean_solidity": mean_chord / mean_pitch,
        "hub_solidity": mean_chord / hub_pitch,
        "tip_solidity": mean_chord / tip_pitch,
        "rotor_stator_gap_mm": rotor_stator_gap * 1000.0,
        "stator_next_rotor_gap_mm": stator_next_rotor_gap * 1000.0,
        "stage_pitch_mm": stage_pitch * 1000.0,
        "active_length_m": active_length,
        "tip_clearance_mm": tip_clearance * 1000.0,
        "casing_bore_m": casing_bore,
        "casing_outer_diameter_m": casing_outer_diameter,
        "radial_structural_allowance_mm": radial_structural_allowance * 1000.0,
        "casing_length_m": casing_length,
        "rotor_body_length_m": rotor_body_length,
        "rotor_assembly_length_m": rotor_assembly_length,
        "bearing_span_m": bearing_span,
        "torque_kn_m": torque,
        "electrical_frequency_hz": electrical_frequency,
        "hoop_stress_50_mm_mpa": hoop_stress_50_mm,
        "hoop_stress_75_mm_mpa": hoop_stress_75_mm,
        "total_rotor_blades": total_rotor_blades,
        "total_stator_vanes": total_stator_vanes,
        "total_airfoils": total_airfoils,
    }


def torsion_rows(length_m: float, torque_kn_m: float) -> list[list[str]]:
    rows: list[list[str]] = []
    shear_modulus_pa = 80.0e9
    torque_n_m = torque_kn_m * 1000.0
    for diameter_m in [0.22, 0.25, 0.28, 0.30]:
        polar_m4 = math.pi * diameter_m**4 / 32.0
        tau_mpa = 16.0 * torque_n_m / (math.pi * diameter_m**3) / 1e6
        twist_deg = torque_n_m * length_m / (polar_m4 * shear_modulus_pa) * 180.0 / math.pi
        rows.append([f"`{diameter_m:.2f} m`", f"`{tau_mpa:.0f} MPa`", f"`{twist_deg:.2f} deg`"])
    return rows


def markdown_table(headers: list[str], rows: list[list[str]]) -> str:
    lines = [
        "| " + " | ".join(headers) + " |",
        "| " + " | ".join("---" for _ in headers) + " |",
    ]
    lines.extend("| " + " | ".join(row) + " |" for row in rows)
    return "\n".join(lines)


def fmt(value: float, digits: int = 2) -> str:
    return f"{value:.{digits}f}"


def render_markdown() -> str:
    basis = Basis()
    candidates = [
        GeometryCandidate("B2 compact aero-friendly endpoint", 0.780, "Smallest Option B diameter; best flow coefficient; longest compressor."),
        GeometryCandidate("B2.5 balanced geometry baseline", 0.825, "Recommended first physical geometry baseline."),
        GeometryCandidate("B3 shorter-machine endpoint", 0.850, "Shorter compressor with fewer stages; lower flow coefficient."),
        GeometryCandidate("B1 current-train-count lower-speed reference", 0.950, "Reference only; supports 4-running architecture but not the Option B train count."),
    ]
    values = [evaluate(candidate, basis) for candidate in candidates]
    selected = values[1]

    comparison_rows = [
        [
            str(item["label"]),
            str(item["role"]),
            f"`{fmt(float(item['tip_diameter_m']), 3)} m`",
            f"`{int(item['stage_count'])}`",
            f"`{fmt(float(item['tip_speed_m_s']), 0)} m/s`",
            f"`{fmt(float(item['flow_coefficient']), 2)}`",
            f"`{fmt(float(item['active_length_m']), 2)} m`",
            f"`{fmt(float(item['casing_outer_diameter_m']), 2)} m`",
            f"`{fmt(float(item['casing_length_m']), 2)} m`",
            f"`{int(item['total_airfoils'])}`",
        ]
        for item in values
    ]

    selected_rows = [
        ["Architecture", "`6 running + 2 standby`"],
        ["Installed compressor trains", "`8`"],
        ["Per-running-train mass flow", f"`{fmt(float(selected['per_train_mass_flow_kg_s']), 1)} kg/s`"],
        ["Per-running-train power", f"`{fmt(float(selected['per_train_power_mw']), 1)} MW`"],
        ["Compressor speed", f"`{fmt(basis.rpm, 0)} RPM`"],
        ["2-pole electrical frequency", f"`{fmt(float(selected['electrical_frequency_hz']), 1)} Hz`"],
        ["Selected tip diameter", f"`{fmt(float(selected['tip_diameter_m']), 3)} m`"],
        ["Hub-to-tip ratio", f"`{fmt(basis.hub_to_tip_ratio, 2)}`"],
        ["Hub diameter", f"`{fmt(float(selected['hub_diameter_m']), 3)} m`"],
        ["Mean diameter", f"`{fmt(float(selected['mean_diameter_m']), 3)} m`"],
        ["Blade span", f"`{fmt(float(selected['blade_span_m']) * 1000.0, 1)} mm`"],
        ["Annulus area", f"`{fmt(float(selected['annulus_area_m2']), 3)} m2`"],
        ["Axial velocity", f"`{fmt(float(selected['axial_velocity_m_s']), 1)} m/s`"],
        ["Tip speed", f"`{fmt(float(selected['tip_speed_m_s']), 1)} m/s`"],
        ["Flow coefficient", f"`{fmt(float(selected['flow_coefficient']), 2)}`"],
        ["Estimated axial stages", f"`{int(selected['stage_count'])}`"],
        ["Stage pressure ratio", f"`{fmt(float(selected['stage_pr']), 4)}`"],
        ["Nominal shaft torque", f"`{fmt(float(selected['torque_kn_m']), 1)} kN-m`"],
    ]

    blade_rows = [
        ["Rotor rows", f"`{int(selected['stage_count'])}`"],
        ["Stator rows", f"`{int(selected['stage_count'])}`"],
        ["Rotor blades per row", f"`{int(selected['rotor_blades_per_row'])}`"],
        ["Stator vanes per row", f"`{int(selected['stator_vanes_per_row'])}`"],
        ["Total rotor blades", f"`{int(selected['total_rotor_blades'])}`"],
        ["Total stator vanes", f"`{int(selected['total_stator_vanes'])}`"],
        ["Total aerodynamic airfoils", f"`{int(selected['total_airfoils'])}`"],
        ["Hub pitch", f"`{fmt(float(selected['hub_pitch_mm']), 1)} mm`"],
        ["Mean pitch", f"`{fmt(float(selected['mean_pitch_mm']), 1)} mm`"],
        ["Tip pitch", f"`{fmt(float(selected['tip_pitch_mm']), 1)} mm`"],
        ["Selected mean chord", f"`{fmt(float(selected['mean_chord_mm']), 1)} mm`"],
        ["Selected axial chord", f"`{fmt(float(selected['axial_chord_mm']), 1)} mm`"],
        ["Mean solidity", f"`{fmt(float(selected['mean_solidity']), 2)}`"],
        ["Hub solidity", f"`{fmt(float(selected['hub_solidity']), 2)}`"],
        ["Tip solidity", f"`{fmt(float(selected['tip_solidity']), 2)}`"],
    ]

    stage_module_rows = [
        ["Rotor axial chord", f"`{fmt(float(selected['axial_chord_mm']), 1)} mm`"],
        ["Rotor-stator axial gap", f"`{fmt(float(selected['rotor_stator_gap_mm']), 1)} mm`"],
        ["Stator axial chord", f"`{fmt(float(selected['axial_chord_mm']), 1)} mm`"],
        ["Stator-next-rotor axial gap", f"`{fmt(float(selected['stator_next_rotor_gap_mm']), 1)} mm`"],
        ["Stage axial pitch", f"`{fmt(float(selected['stage_pitch_mm']), 1)} mm`"],
        ["Active aerodynamic stack", f"`{fmt(float(selected['active_length_m']), 2)} m`"],
    ]

    rotor_rows = [
        ["Rotor mechanical body length", f"`{fmt(float(selected['rotor_body_length_m']), 2)} m`"],
        ["Rotor assembly envelope length", f"`{fmt(float(selected['rotor_assembly_length_m']), 2)} m`"],
        ["Preliminary bearing span", f"`{fmt(float(selected['bearing_span_m']), 2)} m`"],
        ["Selected central torque-path diameter", "`0.25 m`"],
        ["Hub / drum flowpath diameter", f"`{fmt(float(selected['hub_diameter_m']), 3)} m`"],
        ["Minimum radial room between torque path and hub OD", f"`{fmt((float(selected['hub_diameter_m']) - 0.25) / 2.0 * 1000.0, 1)} mm`"],
        ["AM module grouping", "`five 4-stage blisk/drum modules`"],
        ["Balance planes", "`2 minimum + module trim allowance`"],
        ["Seal land count", "`2 primary seal lands + interstage seal features`"],
    ]

    scaled_mass = basis.old_reference_rotor_mass_kg * (
        float(selected["tip_diameter_m"]) ** 2 * float(selected["active_length_m"])
    ) / (basis.old_reference_tip_diameter_m**2 * basis.old_reference_active_length_m)
    selected_mass = 12000.0
    radius_of_gyration = 0.28
    inertia = selected_mass * radius_of_gyration**2
    omega = 2.0 * math.pi * basis.rpm / 60.0
    stored_energy_mj = 0.5 * inertia * omega**2 / 1e6
    mass_rows = [
        ["Raw geometric scale from old `5,000 kg` basis", f"`{fmt(scaled_mass / 1000.0, 1)} t`"],
        ["Selected first-pass effective rotor mass", "`12.0 t`"],
        ["Selected radius of gyration", f"`{fmt(radius_of_gyration, 2)} m`"],
        ["Selected effective inertia", f"`{fmt(inertia, 0)} kg-m2`"],
        ["Stored energy at `6,500 RPM`", f"`{fmt(stored_energy_mj, 0)} MJ`"],
    ]

    casing_rows = [
        ["Selected radial tip clearance", f"`{fmt(float(selected['tip_clearance_mm']), 1)} mm`"],
        ["Selected casing bore", f"`{fmt(float(selected['casing_bore_m']), 3)} m`"],
        ["Selected casing outer diameter", f"`{fmt(float(selected['casing_outer_diameter_m']), 2)} m`"],
        ["Gross radial casing envelope", f"`{fmt((float(selected['casing_outer_diameter_m']) - float(selected['casing_bore_m'])) / 2.0 * 1000.0, 1)} mm`"],
        ["Minimum radial structural allowance target", f"`{fmt(float(selected['radial_structural_allowance_mm']), 1)} mm`"],
        ["Pressure design basis for envelope check", f"`{fmt(basis.outlet_pressure_mpa, 1)} MPa`"],
        ["Hoop stress scale at `50 mm` wall", f"`{fmt(float(selected['hoop_stress_50_mm_mpa']), 0)} MPa`"],
        ["Hoop stress scale at `75 mm` wall", f"`{fmt(float(selected['hoop_stress_75_mm_mpa']), 0)} MPa`"],
        ["Selected casing length", f"`{fmt(float(selected['casing_length_m']), 2)} m`"],
    ]

    return f"""# Brayton Compressor Option B Physical Geometry First Pass

Serial: `TF-CALC-000019`
Status: ready-for-review
Source artifacts: `TF-SPEC-000007`, `TF-CALC-000007`, `TF-CALC-000008`, `TF-CALC-000009`, `TF-CALC-000013`

## Table Of Contents

- [Purpose](#purpose)
- [Boundary](#boundary)
- [Option B Basis](#option-b-basis)
- [Diameter And Stage Count Sweep](#diameter-and-stage-count-sweep)
- [Selected Physical Geometry Baseline](#selected-physical-geometry-baseline)
- [Blade Geometry Closeout](#blade-geometry-closeout)
- [Stage Module And Compressor Length](#stage-module-and-compressor-length)
- [Rotor Geometry Closeout](#rotor-geometry-closeout)
- [Rotor Mass And Stored Energy](#rotor-mass-and-stored-energy)
- [Casing Geometry Closeout](#casing-geometry-closeout)
- [Overall Compressor Package Envelope](#overall-compressor-package-envelope)
- [Open Items](#open-items)
- [Finding](#finding)

## Purpose

This report reworks the compressor physical geometry calculations around Option B from `TF-CALC-000013`.

It answers the immediate geometry questions:

- stage count;
- diameter;
- blade and vane counts;
- blade pitch and chord;
- active compressor length;
- rotor envelope;
- casing bore, outer diameter, and casing length.

## Boundary

This is a public-safe conceptual geometry artifact. It is not build-ready blade geometry, vendor compressor data, a pressure-vessel design, a stress report, a rotor-dynamic approval, or a safety-class component design.

Final airfoils, blade angles, twist, camber, material allowables, clearances, thermal growth, stress, fatigue, modal behavior, and vendor map data remain unresolved.

## Option B Basis

| Quantity | Value |
| --- | ---: |
| Running compressors | `{basis.running_trains}` |
| Standby compressors | `{basis.standby_trains}` |
| Installed compressors | `{basis.running_trains + basis.standby_trains}` |
| Total loop mass flow | `{fmt(basis.total_mass_flow_kg_s, 0)} kg/s` |
| Mass flow per running compressor | `{fmt(basis.total_mass_flow_kg_s / basis.running_trains, 1)} kg/s` |
| Power per running compressor | `{fmt(basis.total_compressor_power_mw / basis.running_trains, 1)} MW` |
| Compressor speed | `{fmt(basis.rpm, 0)} RPM` |
| 2-pole electrical frequency | `{fmt(basis.rpm / 60.0, 1)} Hz` |
| Pressure ratio | `{fmt(basis.pressure_ratio, 1)}` |
| Inlet pressure | `{fmt(basis.inlet_pressure_mpa, 2)} MPa` |
| Outlet pressure | `{fmt(basis.outlet_pressure_mpa, 2)} MPa` |
| Inlet temperature | `{fmt(basis.inlet_temperature_k, 0)} K` |
| Outlet temperature estimate | `{fmt(basis.outlet_temperature_k, 0)} K` |
| Hub-to-tip diameter ratio | `{fmt(basis.hub_to_tip_ratio, 2)}` |
| Stage loading coefficient | `{fmt(basis.stage_loading, 2)}` |

## Diameter And Stage Count Sweep

{markdown_table(["Candidate", "Role", "Tip Diameter", "Stages", "Tip Speed", "Flow Coeff.", "Active Length", "Casing OD", "Casing Length", "Total Airfoils"], comparison_rows)}

Interpretation:

- `0.780 m` is compact and aerodynamically comfortable, but it pushes the machine to about `23` stages.
- `0.850 m` shortens the machine to about `19` stages, but flow coefficient falls to about `0.17`.
- `0.825 m` lands between them: about `20` stages, flow coefficient about `0.19`, and a casing diameter still near the Option B corridor.

## Selected Physical Geometry Baseline

{markdown_table(["Field", "Selected Value"], selected_rows)}

Geometry-first selection:

```text
Use 0.825 m tip diameter as the first Option B physical geometry baseline.
```

This is a refinement inside the previously recommended `0.78-0.85 m` corridor. It does not replace aerodynamic design; it gives the next blade, rotor, casing, and map calculations a single physical package to work from.

## Blade Geometry Closeout

{markdown_table(["Field", "First-Pass Value"], blade_rows)}

Blade-count rule for this pass:

```text
Use {int(selected['rotor_blades_per_row'])} rotor blades per row and {int(selected['stator_vanes_per_row'])} stator vanes per row.
Allow row-by-row counts to change after forcing, modal, wake, and aero checks.
```

The stator count is intentionally offset from the rotor count as a placeholder to avoid treating same-count rotor/stator forcing as selected.

## Stage Module And Compressor Length

{markdown_table(["Field", "First-Pass Value"], stage_module_rows)}

Selected stage module:

```text
rotor axial chord: {fmt(float(selected['axial_chord_mm']), 1)} mm
rotor-stator gap: {fmt(float(selected['rotor_stator_gap_mm']), 1)} mm
stator axial chord: {fmt(float(selected['axial_chord_mm']), 1)} mm
stator-next-rotor gap: {fmt(float(selected['stator_next_rotor_gap_mm']), 1)} mm
stage axial pitch: {fmt(float(selected['stage_pitch_mm']), 1)} mm
```

## Rotor Geometry Closeout

{markdown_table(["Field", "First-Pass Value"], rotor_rows)}

Torque-path check, using `{fmt(float(selected['torque_kn_m']), 1)} kN-m` nominal torque and `{fmt(float(selected['rotor_assembly_length_m']), 2)} m` rotor assembly envelope:

{markdown_table(["Shaft / Drum Diameter", "Torsional Shear", "Twist Across Rotor"], torsion_rows(float(selected["rotor_assembly_length_m"]), float(selected["torque_kn_m"])))}

Selected rotor construction for this pass:

```text
Five four-stage additive-manufactured blisk/drum modules on a 0.25 m minimum torque-path envelope.
```

## Rotor Mass And Stored Energy

{markdown_table(["Field", "First-Pass Value"], mass_rows)}

The mass value is an effective rotor placeholder for rotor dynamics and containment energy screening. It must be replaced with a stage-by-stage mass model before approval.

## Casing Geometry Closeout

{markdown_table(["Field", "First-Pass Value"], casing_rows)}

Selected casing pressure-envelope placeholder:

```text
Use {fmt(float(selected['casing_outer_diameter_m']), 2)} m OD and {fmt(float(selected['casing_bore_m']), 3)} m bore as the current Option B geometric envelope.
Reserve at least 50-75 mm radial structural pressure-wall allowance inside the gross envelope.
```

This is not an ASME or vendor casing design.

## Overall Compressor Package Envelope

First package envelope for the compressor casing only:

| Package Field | First-Pass Value |
| --- | ---: |
| Casing outer diameter | `{fmt(float(selected['casing_outer_diameter_m']), 2)} m` |
| Casing bore | `{fmt(float(selected['casing_bore_m']), 3)} m` |
| Casing length | `{fmt(float(selected['casing_length_m']), 2)} m` |
| Rotor assembly envelope length | `{fmt(float(selected['rotor_assembly_length_m']), 2)} m` |
| Active aerodynamic stack length | `{fmt(float(selected['active_length_m']), 2)} m` |
| Motor-generator package | `not included in this casing envelope` |
| External valves, ducts, coolers, skid, maintenance space | `not included in this casing envelope` |

## Open Items

- Replace constant-annulus geometry with stage-by-stage annulus geometry.
- Define blade angles, airfoil family, camber, twist, incidence, stagger, and diffusion limits.
- Re-run compressor map placeholders for `20` stages and the lower Option B speed.
- Re-run rotor dynamics for `12 t`, `0.25 m` torque path, `2.95 m` bearing span, and `218 MJ` stored energy.
- Re-run casing clearance for rotor growth, casing growth, bearing motion, rub strategy, and transient thermal behavior.
- Re-run motor-generator package for `57.8 MW`, `6,500 RPM`, `108.3 Hz`, and the larger compressor inertia.

## Finding

The Option B physical geometry pass selects the following first package:

```text
6 running + 2 standby compressors
6,500 RPM
0.825 m tip diameter
{fmt(float(selected['hub_diameter_m']), 3)} m hub diameter
{fmt(float(selected['mean_diameter_m']), 3)} m mean diameter
{int(selected['stage_count'])} axial stages
{int(selected['rotor_blades_per_row'])} rotor blades per row
{int(selected['stator_vanes_per_row'])} stator vanes per row
{int(selected['total_rotor_blades']):,} rotor blades total
{int(selected['total_stator_vanes']):,} stator vanes total
{int(selected['total_airfoils']):,} aerodynamic airfoils total
{fmt(float(selected['active_length_m']), 2)} m active aerodynamic stack
{fmt(float(selected['rotor_assembly_length_m']), 2)} m rotor assembly envelope
{fmt(float(selected['casing_outer_diameter_m']), 2)} m casing outer diameter
{fmt(float(selected['casing_length_m']), 2)} m casing length
```

This should replace the old `0.70 m`, `10` stage, `10,900 RPM` compact geometry as the next physical geometry baseline, while keeping the old geometry as a documented reference case.
"""


def main() -> None:
    output_path = Path(__file__).with_name("brayton-compressor-option-b-physical-geometry.md")
    output_path.write_text(render_markdown(), encoding="utf-8")


if __name__ == "__main__":
    main()
