"""Generate revised Option B compressor aero geometry report.

The prior mean-line screen (TF-CALC-000022) showed that the 20-stage,
0.65 inlet hub-to-tip geometry was not ready for real 3D blade CAD. This
script evaluates the requested 30-35 stage region while preserving the
motor-friendly 6,500 RPM architecture.

The output is a public-safe conceptual calculation artifact. It is not CFD,
FEA, vendor data, a manufacturing drawing, or build-ready CAD geometry.
"""

from __future__ import annotations

import math
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class Basis:
    running_trains: int = 6
    standby_trains: int = 2
    rpm: float = 6500.0
    tip_diameter_m: float = 0.825
    mass_flow_kg_s: float = 550.0 / 6.0
    power_mw: float = 346.8 / 6.0
    inlet_pressure_pa: float = 3.75e6
    outlet_pressure_pa: float = 7.50e6
    inlet_temperature_k: float = 325.0
    outlet_temperature_k: float = 446.0
    gamma: float = 1.667
    helium_r_j_kg_k: float = 2077.0
    reaction: float = 0.65
    target_mean_pitch_m: float = 0.038
    target_solidity: float = 1.25
    rotor_stator_gap_m: float = 0.009
    stator_next_rotor_gap_m: float = 0.014
    titanium_density_kg_m3: float = 4430.0
    titanium_modulus_pa: float = 113e9
    titanium_alpha_per_k: float = 8.6e-6
    steel_alpha_per_k: float = 12.0e-6


@dataclass(frozen=True)
class Candidate:
    label: str
    stages: int
    axial_velocity_m_s: float
    role: str


def md_table(headers: list[str], rows: list[list[str]]) -> str:
    lines = [
        "| " + " | ".join(headers) + " |",
        "| " + " | ".join("---" for _ in headers) + " |",
    ]
    lines.extend("| " + " | ".join(row) + " |" for row in rows)
    return "\n".join(lines)


def fmt(value: float, digits: int = 2) -> str:
    return f"{value:.{digits}f}"


def cp(basis: Basis) -> float:
    return basis.gamma * basis.helium_r_j_kg_k / (basis.gamma - 1.0)


def speed_of_sound(basis: Basis, temperature_k: float) -> float:
    return math.sqrt(basis.gamma * basis.helium_r_j_kg_k * temperature_k)


def nearest_even(value: float) -> int:
    lower = max(2, math.floor(value / 2.0) * 2)
    upper = max(2, math.ceil(value / 2.0) * 2)
    return lower if abs(value - lower) <= abs(upper - value) else upper


def hub_for_area(tip_diameter_m: float, area_m2: float) -> float:
    return math.sqrt(max(0.0, tip_diameter_m**2 - 4.0 * area_m2 / math.pi))


def state_at_boundary(stage_boundary: int, candidate: Candidate, basis: Basis) -> dict[str, float]:
    pressure_ratio_stage = (basis.outlet_pressure_pa / basis.inlet_pressure_pa) ** (1.0 / candidate.stages)
    pressure_pa = basis.inlet_pressure_pa * pressure_ratio_stage**stage_boundary
    temperature_k = basis.inlet_temperature_k + (
        basis.outlet_temperature_k - basis.inlet_temperature_k
    ) * stage_boundary / candidate.stages
    density = pressure_pa / (basis.helium_r_j_kg_k * temperature_k)
    area = basis.mass_flow_kg_s / (density * candidate.axial_velocity_m_s)
    hub_diameter = hub_for_area(basis.tip_diameter_m, area)
    mean_diameter = 0.5 * (basis.tip_diameter_m + hub_diameter)
    span = 0.5 * (basis.tip_diameter_m - hub_diameter)
    mean_speed = math.pi * mean_diameter * basis.rpm / 60.0
    tip_speed = math.pi * basis.tip_diameter_m * basis.rpm / 60.0
    return {
        "pressure_mpa": pressure_pa / 1e6,
        "temperature_k": temperature_k,
        "density_kg_m3": density,
        "area_m2": area,
        "hub_diameter_m": hub_diameter,
        "hub_to_tip": hub_diameter / basis.tip_diameter_m,
        "mean_diameter_m": mean_diameter,
        "span_m": span,
        "mean_speed_m_s": mean_speed,
        "tip_speed_m_s": tip_speed,
        "mean_phi": candidate.axial_velocity_m_s / mean_speed,
    }


def triangle(local_u: float, axial_velocity: float, stage_work_j_kg: float, reaction: float) -> dict[str, float]:
    delta_c_theta = stage_work_j_kg / local_u
    c_theta_sum = 2.0 * local_u * (1.0 - reaction)
    c_theta_1 = 0.5 * (c_theta_sum - delta_c_theta)
    c_theta_2 = 0.5 * (c_theta_sum + delta_c_theta)
    c1 = math.hypot(axial_velocity, c_theta_1)
    c2 = math.hypot(axial_velocity, c_theta_2)
    w1 = math.hypot(axial_velocity, local_u - c_theta_1)
    w2 = math.hypot(axial_velocity, local_u - c_theta_2)
    alpha_1 = math.degrees(math.atan2(c_theta_1, axial_velocity))
    alpha_2 = math.degrees(math.atan2(c_theta_2, axial_velocity))
    beta_1 = math.degrees(math.atan2(local_u - c_theta_1, axial_velocity))
    beta_2 = math.degrees(math.atan2(local_u - c_theta_2, axial_velocity))
    return {
        "alpha_1": alpha_1,
        "alpha_2": alpha_2,
        "beta_1": beta_1,
        "beta_2": beta_2,
        "rotor_turning_deg": abs(beta_1 - beta_2),
        "stator_turning_deg": abs(alpha_2 - alpha_1),
        "rotor_de_haller": w2 / w1,
        "stator_de_haller": c1 / c2,
        "max_speed_m_s": max(c1, c2, w1, w2),
    }


def screen_candidate(candidate: Candidate, basis: Basis) -> dict[str, float | str]:
    stage_work = cp(basis) * (basis.outlet_temperature_k - basis.inlet_temperature_k) / candidate.stages
    worst_rotor_de_haller = 1.0
    worst_stator_de_haller = 1.0
    max_mach = 0.0
    max_turning = 0.0
    for stage_boundary in [0, max(0, candidate.stages // 2), candidate.stages - 1]:
        state = state_at_boundary(stage_boundary, candidate, basis)
        for diameter in [state["hub_diameter_m"], state["mean_diameter_m"], basis.tip_diameter_m]:
            local_u = math.pi * diameter * basis.rpm / 60.0
            tri = triangle(local_u, candidate.axial_velocity_m_s, stage_work, basis.reaction)
            mach = tri["max_speed_m_s"] / speed_of_sound(basis, state["temperature_k"])
            worst_rotor_de_haller = min(worst_rotor_de_haller, tri["rotor_de_haller"])
            worst_stator_de_haller = min(worst_stator_de_haller, tri["stator_de_haller"])
            max_mach = max(max_mach, mach)
            max_turning = max(max_turning, tri["rotor_turning_deg"], tri["stator_turning_deg"])
    inlet = state_at_boundary(0, candidate, basis)
    exit_state = state_at_boundary(candidate.stages, candidate, basis)
    min_de_haller = min(worst_rotor_de_haller, worst_stator_de_haller)
    if min_de_haller >= 0.70 and max_turning <= 55.0:
        status = "passes first loading screen"
    elif min_de_haller >= 0.68:
        status = "borderline"
    else:
        status = "fails loading screen"
    return {
        "label": candidate.label,
        "stages": candidate.stages,
        "axial_velocity": candidate.axial_velocity_m_s,
        "inlet_htr": inlet["hub_to_tip"],
        "inlet_span_mm": inlet["span_m"] * 1000.0,
        "exit_htr": exit_state["hub_to_tip"],
        "exit_span_mm": exit_state["span_m"] * 1000.0,
        "worst_rotor_de_haller": worst_rotor_de_haller,
        "worst_stator_de_haller": worst_stator_de_haller,
        "max_mach": max_mach,
        "max_turning": max_turning,
        "status": status,
    }


def geometry_for(candidate: Candidate, basis: Basis) -> dict[str, float | int]:
    inlet = state_at_boundary(0, candidate, basis)
    exit_state = state_at_boundary(candidate.stages, candidate, basis)
    avg_mean_diameter = 0.5 * (inlet["mean_diameter_m"] + exit_state["mean_diameter_m"])
    rotor_blades = nearest_even(math.pi * avg_mean_diameter / basis.target_mean_pitch_m)
    stator_vanes = rotor_blades + 2
    inlet_mean_pitch = math.pi * inlet["mean_diameter_m"] / rotor_blades
    exit_mean_pitch = math.pi * exit_state["mean_diameter_m"] / rotor_blades
    mean_pitch = 0.5 * (inlet_mean_pitch + exit_mean_pitch)
    mean_chord = mean_pitch * basis.target_solidity
    axial_chord = mean_chord * 0.90
    stage_pitch = 2.0 * axial_chord + basis.rotor_stator_gap_m + basis.stator_next_rotor_gap_m
    active_length = stage_pitch * candidate.stages
    rotor_body_length = active_length + 0.60
    rotor_assembly_length = active_length + 1.15
    casing_length = active_length + 0.70 + 0.80 + 0.65
    tip_clearance = 0.0025
    casing_bore = basis.tip_diameter_m + 2.0 * tip_clearance
    casing_od = 1.16
    return {
        "inlet_hub_m": inlet["hub_diameter_m"],
        "exit_hub_m": exit_state["hub_diameter_m"],
        "inlet_htr": inlet["hub_to_tip"],
        "exit_htr": exit_state["hub_to_tip"],
        "inlet_span_mm": inlet["span_m"] * 1000.0,
        "exit_span_mm": exit_state["span_m"] * 1000.0,
        "avg_mean_diameter_m": avg_mean_diameter,
        "rotor_blades": rotor_blades,
        "stator_vanes": stator_vanes,
        "inlet_mean_pitch_mm": inlet_mean_pitch * 1000.0,
        "exit_mean_pitch_mm": exit_mean_pitch * 1000.0,
        "mean_chord_mm": mean_chord * 1000.0,
        "axial_chord_mm": axial_chord * 1000.0,
        "stage_pitch_mm": stage_pitch * 1000.0,
        "active_length_m": active_length,
        "rotor_body_length_m": rotor_body_length,
        "rotor_assembly_length_m": rotor_assembly_length,
        "casing_length_m": casing_length,
        "tip_clearance_mm": tip_clearance * 1000.0,
        "casing_bore_m": casing_bore,
        "casing_od_m": casing_od,
        "total_rotor_blades": rotor_blades * candidate.stages,
        "total_stator_vanes": stator_vanes * candidate.stages,
        "total_airfoils": (rotor_blades + stator_vanes) * candidate.stages,
    }


def candidate_rows(candidates: list[Candidate], basis: Basis) -> list[list[str]]:
    rows = []
    for candidate in candidates:
        screen = screen_candidate(candidate, basis)
        rows.append(
            [
                candidate.label,
                f"`{candidate.stages}`",
                f"`{fmt(candidate.axial_velocity_m_s, 0)} m/s`",
                f"`{fmt(screen['inlet_htr'], 3)}`",
                f"`{fmt(screen['inlet_span_mm'], 1)} mm`",
                f"`{fmt(screen['exit_htr'], 3)}`",
                f"`{fmt(screen['exit_span_mm'], 1)} mm`",
                f"`{fmt(screen['worst_rotor_de_haller'], 2)}`",
                f"`{fmt(screen['worst_stator_de_haller'], 2)}`",
                f"`{fmt(screen['max_mach'], 2)}`",
                str(screen["status"]),
            ]
        )
    return rows


def annulus_rows(candidate: Candidate, basis: Basis) -> list[list[str]]:
    rows = []
    for boundary in [0, 1, 8, 16, 24, candidate.stages]:
        state = state_at_boundary(boundary, candidate, basis)
        rows.append(
            [
                f"`{boundary}`",
                f"`{fmt(state['pressure_mpa'], 3)} MPa`",
                f"`{fmt(state['temperature_k'], 1)} K`",
                f"`{fmt(state['density_kg_m3'], 2)} kg/m3`",
                f"`{fmt(state['area_m2'], 3)} m2`",
                f"`{fmt(state['hub_diameter_m'], 3)} m`",
                f"`{fmt(state['hub_to_tip'], 3)}`",
                f"`{fmt(state['span_m'] * 1000.0, 1)} mm`",
                f"`{fmt(state['mean_phi'], 2)}`",
            ]
        )
    return rows


def triangle_rows(candidate: Candidate, basis: Basis) -> list[list[str]]:
    rows = []
    stage_work = cp(basis) * (basis.outlet_temperature_k - basis.inlet_temperature_k) / candidate.stages
    for stage_number in [1, 16, 32]:
        state = state_at_boundary(stage_number - 1, candidate, basis)
        stations = [
            ("hub", state["hub_diameter_m"]),
            ("mean", state["mean_diameter_m"]),
            ("tip", basis.tip_diameter_m),
        ]
        for span_name, diameter in stations:
            local_u = math.pi * diameter * basis.rpm / 60.0
            tri = triangle(local_u, candidate.axial_velocity_m_s, stage_work, basis.reaction)
            mach = tri["max_speed_m_s"] / speed_of_sound(basis, state["temperature_k"])
            rows.append(
                [
                    f"`{stage_number}`",
                    span_name,
                    f"`{fmt(local_u, 0)} m/s`",
                    f"`{fmt(tri['alpha_1'], 1)} deg`",
                    f"`{fmt(tri['alpha_2'], 1)} deg`",
                    f"`{fmt(tri['beta_1'], 1)} deg`",
                    f"`{fmt(tri['beta_2'], 1)} deg`",
                    f"`{fmt(tri['rotor_turning_deg'], 1)} deg`",
                    f"`{fmt(tri['stator_turning_deg'], 1)} deg`",
                    f"`{fmt(tri['rotor_de_haller'], 2)}`",
                    f"`{fmt(tri['stator_de_haller'], 2)}`",
                    f"`{fmt(mach, 2)}`",
                ]
            )
    return rows


def render_markdown() -> str:
    basis = Basis()
    candidates = [
        Candidate("30-stage high-flow edge", 30, 110.0, "Shorter alternate; borderline loading."),
        Candidate("32-stage selected aero baseline", 32, 110.0, "First clear pass while keeping stage count below 35."),
        Candidate("35-stage lower-flow alternate", 35, 105.0, "More stages and lower axial velocity; passes with more length."),
        Candidate("35-stage high-margin alternate", 35, 110.0, "Highest first-pass loading margin; longest active stack."),
    ]
    selected = candidates[1]
    selected_screen = screen_candidate(selected, basis)
    selected_geometry = geometry_for(selected, basis)
    shaft_hz = basis.rpm / 60.0
    bpf_hz = shaft_hz * int(selected_geometry["rotor_blades"])
    vpf_hz = shaft_hz * int(selected_geometry["stator_vanes"])
    stage_pr = (basis.outlet_pressure_pa / basis.inlet_pressure_pa) ** (1.0 / selected.stages)
    stage_temp = (basis.outlet_temperature_k - basis.inlet_temperature_k) / selected.stages
    stage_work = cp(basis) * stage_temp
    tip_speed = math.pi * basis.tip_diameter_m * basis.rpm / 60.0
    density_stress_mpa = basis.titanium_density_kg_m3 * tip_speed**2 / 1e6
    rotor_mass_placeholder_t = 14.0
    radius_gyration_m = 0.30
    inertia = rotor_mass_placeholder_t * 1000.0 * radius_gyration_m**2
    omega = 2.0 * math.pi * basis.rpm / 60.0
    stored_energy_mj = 0.5 * inertia * omega**2 / 1e6

    geometry_rows = [
        ["Architecture", "`6 running + 2 standby`"],
        ["Compressor speed", f"`{fmt(basis.rpm, 0)} RPM`"],
        ["Selected stage count", f"`{selected.stages}`"],
        ["Selected axial velocity", f"`{fmt(selected.axial_velocity_m_s, 0)} m/s`"],
        ["Tip diameter", f"`{fmt(basis.tip_diameter_m, 3)} m`"],
        ["Inlet hub diameter", f"`{fmt(selected_geometry['inlet_hub_m'], 3)} m`"],
        ["Exit hub diameter", f"`{fmt(selected_geometry['exit_hub_m'], 3)} m`"],
        ["Inlet hub-to-tip", f"`{fmt(selected_geometry['inlet_htr'], 3)}`"],
        ["Exit hub-to-tip", f"`{fmt(selected_geometry['exit_htr'], 3)}`"],
        ["Inlet blade span", f"`{fmt(selected_geometry['inlet_span_mm'], 1)} mm`"],
        ["Exit blade span", f"`{fmt(selected_geometry['exit_span_mm'], 1)} mm`"],
        ["Stage pressure ratio", f"`{fmt(stage_pr, 4)}`"],
        ["Stage temperature rise", f"`{fmt(stage_temp, 2)} K`"],
        ["Stage work", f"`{fmt(stage_work / 1000.0, 1)} kJ/kg`"],
        ["Worst rotor de Haller", f"`{fmt(selected_screen['worst_rotor_de_haller'], 2)}`"],
        ["Worst stator de Haller", f"`{fmt(selected_screen['worst_stator_de_haller'], 2)}`"],
        ["Max screened Mach", f"`{fmt(selected_screen['max_mach'], 2)}`"],
    ]
    blade_rows = [
        ["Rotor rows", f"`{selected.stages}`"],
        ["Stator rows", f"`{selected.stages}`"],
        ["Rotor blades per row", f"`{int(selected_geometry['rotor_blades'])}`"],
        ["Stator vanes per row", f"`{int(selected_geometry['stator_vanes'])}`"],
        ["Total rotor blades", f"`{int(selected_geometry['total_rotor_blades']):,}`"],
        ["Total stator vanes", f"`{int(selected_geometry['total_stator_vanes']):,}`"],
        ["Total aerodynamic airfoils", f"`{int(selected_geometry['total_airfoils']):,}`"],
        ["Inlet mean pitch", f"`{fmt(selected_geometry['inlet_mean_pitch_mm'], 1)} mm`"],
        ["Exit mean pitch", f"`{fmt(selected_geometry['exit_mean_pitch_mm'], 1)} mm`"],
        ["Mean chord", f"`{fmt(selected_geometry['mean_chord_mm'], 1)} mm`"],
        ["Axial chord", f"`{fmt(selected_geometry['axial_chord_mm'], 1)} mm`"],
        ["Stage axial pitch", f"`{fmt(selected_geometry['stage_pitch_mm'], 1)} mm`"],
        ["Active aerodynamic stack", f"`{fmt(selected_geometry['active_length_m'], 2)} m`"],
    ]
    package_rows = [
        ["Rotor body length", f"`{fmt(selected_geometry['rotor_body_length_m'], 2)} m`"],
        ["Rotor assembly envelope", f"`{fmt(selected_geometry['rotor_assembly_length_m'], 2)} m`"],
        ["Casing bore", f"`{fmt(selected_geometry['casing_bore_m'], 3)} m`"],
        ["Casing OD", f"`{fmt(selected_geometry['casing_od_m'], 2)} m`"],
        ["Casing length", f"`{fmt(selected_geometry['casing_length_m'], 2)} m`"],
        ["Selected cold radial clearance placeholder", f"`{fmt(selected_geometry['tip_clearance_mm'], 1)} mm`"],
        ["Effective rotor mass placeholder", f"`{fmt(rotor_mass_placeholder_t, 1)} t`"],
        ["Effective rotor inertia placeholder", f"`{fmt(inertia, 0)} kg-m2`"],
        ["Stored energy at 6,500 RPM", f"`{fmt(stored_energy_mj, 0)} MJ`"],
    ]
    forcing_rows = [
        ["Shaft frequency", f"`{fmt(shaft_hz, 1)} Hz`"],
        ["Rotor blade passing frequency", f"`{fmt(bpf_hz, 0)} Hz`"],
        ["Stator vane passing frequency", f"`{fmt(vpf_hz, 0)} Hz`"],
        ["Density-speed stress scale", f"`{fmt(density_stress_mpa, 0)} MPa`"],
        ["Modal separation placeholder", "`>= 15% from shaft orders and blade/vane passing families`"],
    ]

    return f"""# Brayton Compressor Option B Revised Aero Geometry

Serial: `TF-CALC-000025`
Status: ready-for-review
Source artifacts: `TF-SPEC-000007`, `TF-CALC-000019`, `TF-CALC-000022`

## Table Of Contents

- [Purpose](#purpose)
- [Boundary](#boundary)
- [Problem From Prior Mean-Line](#problem-from-prior-mean-line)
- [Candidate Sweep](#candidate-sweep)
- [Selected Revised Aero Baseline](#selected-revised-aero-baseline)
- [Stage-By-Stage Annulus](#stage-by-stage-annulus)
- [Velocity Triangle Check](#velocity-triangle-check)
- [Blade Row And Section Geometry](#blade-row-and-section-geometry)
- [Package Geometry Update](#package-geometry-update)
- [Forcing Stress And Clearance Placeholders](#forcing-stress-and-clearance-placeholders)
- [CAD Readiness](#cad-readiness)
- [Open Items](#open-items)
- [Finding](#finding)

## Purpose

This report performs the detailed next compressor aero geometry pass requested after `TF-CALC-000022`.

It keeps the motor-friendly architecture:

```text
6,500 RPM
6 running + 2 standby compressors
0.825 m tip diameter class
```

and revises the compressor aero package into the `30-35` stage region.

## Boundary

This is a public-safe conceptual aero geometry calculation. It is not a CFD result, FEA result, vendor compressor map, manufacturing drawing, or build-ready CAD package.

## Problem From Prior Mean-Line

`TF-CALC-000022` found that the prior `20` stage, `0.65` inlet hub-to-tip package had comfortable Mach numbers but unacceptable loading:

| Prior Result | Value |
| --- | ---: |
| Prior stages | `20` |
| Prior axial velocity | `~53 m/s` |
| Prior inlet hub-to-tip | `0.65` |
| Worst rotor de Haller | `0.30` |
| Worst stator de Haller | `0.34` |
| CAD readiness | `not ready for real 3D blade CAD` |

## Candidate Sweep

{md_table(["Candidate", "Stages", "Axial Velocity", "Inlet H/T", "Inlet Span", "Exit H/T", "Exit Span", "Worst Rotor dH", "Worst Stator dH", "Max Mach", "Status"], candidate_rows(candidates, basis))}

Interpretation:

- `30` stages at `110 m/s` is close, but still borderline.
- `32` stages at `110 m/s` is the first clear pass in this sweep.
- `35` stages gives more loading margin but lengthens the compressor.

## Selected Revised Aero Baseline

{md_table(["Field", "Selected Value"], geometry_rows)}

Selection rule:

```text
Select 32 stages at 110 m/s axial velocity as the revised Option B aero baseline.
Retain 35 stages as the higher-margin alternate if map or CFD checks need more diffusion margin.
```

## Stage-By-Stage Annulus

The selected geometry uses a tighter annulus than `TF-CALC-000019`.

{md_table(["Stage Boundary", "Pressure", "Temperature", "Density", "Area", "Hub Diameter", "Hub/Tip", "Blade Span", "Mean Phi"], annulus_rows(selected, basis))}

Annulus rule for schematic 3D CAD:

```text
Hold tip diameter at 0.825 m.
Use a rising hub line from about 0.700 m inlet to about 0.740 m exit.
Blade span tapers from about {fmt(selected_geometry['inlet_span_mm'], 1)} mm inlet to about {fmt(selected_geometry['exit_span_mm'], 1)} mm exit.
```

## Velocity Triangle Check

{md_table(["Stage", "Span", "U", "Alpha1", "Alpha2", "Beta1", "Beta2", "Rotor Turn", "Stator Turn", "Rotor dH", "Stator dH", "Max Mach"], triangle_rows(selected, basis))}

The selected geometry passes the first de Haller screen, but it remains a mean-line approximation. The next level must replace this with a compressor map or CFD/mean-line solver.

## Blade Row And Section Geometry

{md_table(["Field", "First-Pass Value"], blade_rows)}

Airfoil-section placeholders:

| Section Field | Placeholder |
| --- | --- |
| Rotor airfoil family | `controlled-diffusion-style compressor profile placeholder` |
| Stator airfoil family | `controlled-diffusion-style compressor profile placeholder` |
| Rotor root thickness/chord | `12%` |
| Rotor mean thickness/chord | `10%` |
| Rotor tip thickness/chord | `8%` |
| Stator thickness/chord | `10-12%` |
| Leading-edge radius | `1.0-1.5% chord` |
| Trailing-edge thickness | `0.6-0.9 mm` |
| Root fillet placeholder | `>= 6 mm before FEA` |

## Package Geometry Update

{md_table(["Field", "First-Pass Value"], package_rows)}

This longer compressor supersedes the earlier `2.17 m` active stack only for the revised aero baseline. The older value remains a compact reference case.

## Forcing Stress And Clearance Placeholders

{md_table(["Field", "First-Pass Value"], forcing_rows)}

Clearance rule:

```text
Use 2.5 mm cold radial clearance for schematic blade CAD.
Do not return to the older 1.6 mm placeholder without rotor/casing growth analysis.
```

## CAD Readiness

| CAD Level | Status | Reason |
| --- | --- | --- |
| Compressor envelope CAD | `ready for schematic update` | Diameter and casing envelope are defined. |
| Annulus skeleton CAD | `ready for schematic update` | Stage-by-stage hub and tip line are defined. |
| Conceptual 3D blade surface CAD | `ready for non-build conceptual surfaces` | Mean-line loading now passes first screen. |
| Build-ready blade CAD | `not allowed` | Requires reviewed map/CFD/FEA, material, rotor dynamics, clearance stack, and vendor or solver evidence. |

## Open Items

- Replace this first-pass mean-line method with a compressor map or solver-backed mean-line model.
- Decide whether `32` or `35` stages should be carried into the map artifact.
- Define row-by-row blade/vane counts after forcing and modal checks.
- Replace airfoil placeholders with actual section coordinates.
- Run rotor dynamics with the longer `4.6 m` class rotor envelope.
- Run casing and clearance growth around the tighter annulus and `2.5 mm` cold clearance.

## Finding

The revised motor-friendly compressor aero geometry is:

```text
6 running + 2 standby compressors
6,500 RPM
0.825 m tip diameter
{selected.stages} axial stages
{fmt(selected.axial_velocity_m_s, 0)} m/s axial velocity
{fmt(selected_geometry['inlet_hub_m'], 3)} m inlet hub diameter
{fmt(selected_geometry['exit_hub_m'], 3)} m exit hub diameter
{fmt(selected_geometry['inlet_htr'], 3)} inlet hub-to-tip ratio
{fmt(selected_geometry['exit_htr'], 3)} exit hub-to-tip ratio
{int(selected_geometry['rotor_blades'])} rotor blades per row
{int(selected_geometry['stator_vanes'])} stator vanes per row
{int(selected_geometry['total_rotor_blades']):,} rotor blades total
{int(selected_geometry['total_stator_vanes']):,} stator vanes total
{int(selected_geometry['total_airfoils']):,} aerodynamic airfoils total
{fmt(selected_geometry['active_length_m'], 2)} m active aerodynamic stack
{fmt(selected_geometry['rotor_assembly_length_m'], 2)} m rotor assembly envelope
{fmt(selected_geometry['casing_length_m'], 2)} m casing length
```

This closes the next compressor aero geometry pass enough to start non-build conceptual 3D blade surface CAD. It does not authorize build-ready blade CAD.
"""


def main() -> None:
    output_path = Path(__file__).with_name("brayton-compressor-option-b-revised-aero-geometry.md")
    output_path.write_text(render_markdown(), encoding="utf-8")


if __name__ == "__main__":
    main()
