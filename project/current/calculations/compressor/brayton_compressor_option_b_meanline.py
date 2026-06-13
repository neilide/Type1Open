"""Generate Option B compressor mean-line and blade-CAD readiness report.

This is a public-safe first-pass compressor mean-line screen. It does not
produce build-ready airfoils, CAD geometry, vendor-equivalent data, or safety
class analysis. It exists to decide whether the current Option B physical
geometry is ready for 3D blade CAD or whether the aero geometry must be revised.
"""

from __future__ import annotations

import math
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class Basis:
    stages: int = 20
    rpm: float = 6500.0
    tip_diameter_m: float = 0.825
    inlet_hub_to_tip: float = 0.65
    mass_flow_kg_s: float = 550.0 / 6.0
    inlet_pressure_pa: float = 3.75e6
    outlet_pressure_pa: float = 7.50e6
    inlet_temperature_k: float = 325.0
    outlet_temperature_k: float = 446.0
    gamma: float = 1.667
    helium_r_j_kg_k: float = 2077.0
    reaction: float = 0.65
    rotor_blades: int = 56
    stator_vanes: int = 58
    mean_chord_m: float = 0.0458
    axial_chord_m: float = 0.0412
    titanium_density_kg_m3: float = 4430.0
    titanium_modulus_pa: float = 113e9
    titanium_alpha_per_k: float = 8.6e-6
    steel_alpha_per_k: float = 12.0e-6


def md_table(headers: list[str], rows: list[list[str]]) -> str:
    lines = [
        "| " + " | ".join(headers) + " |",
        "| " + " | ".join("---" for _ in headers) + " |",
    ]
    lines.extend("| " + " | ".join(row) + " |" for row in rows)
    return "\n".join(lines)


def fmt(value: float, digits: int = 2) -> str:
    return f"{value:.{digits}f}"


def speed_of_sound(gamma: float, gas_constant: float, temperature: float) -> float:
    return math.sqrt(gamma * gas_constant * temperature)


def annulus_area(tip_diameter: float, hub_diameter: float) -> float:
    return math.pi / 4.0 * (tip_diameter**2 - hub_diameter**2)


def hub_for_area(tip_diameter: float, area: float) -> float:
    hub_squared = tip_diameter**2 - 4.0 * area / math.pi
    return math.sqrt(max(0.0, hub_squared))


def stage_state(stage_index: int, basis: Basis, axial_velocity_target: float) -> dict[str, float]:
    stage_pr = (basis.outlet_pressure_pa / basis.inlet_pressure_pa) ** (1.0 / basis.stages)
    pressure = basis.inlet_pressure_pa * stage_pr**stage_index
    temperature = basis.inlet_temperature_k + (basis.outlet_temperature_k - basis.inlet_temperature_k) * stage_index / basis.stages
    density = pressure / (basis.helium_r_j_kg_k * temperature)
    area = basis.mass_flow_kg_s / (density * axial_velocity_target)
    hub_diameter = hub_for_area(basis.tip_diameter_m, area)
    mean_diameter = 0.5 * (basis.tip_diameter_m + hub_diameter)
    span = 0.5 * (basis.tip_diameter_m - hub_diameter)
    mean_u = math.pi * mean_diameter * basis.rpm / 60.0
    tip_u = math.pi * basis.tip_diameter_m * basis.rpm / 60.0
    return {
        "stage_index": stage_index,
        "pressure_mpa": pressure / 1e6,
        "temperature_k": temperature,
        "density": density,
        "area": area,
        "hub_diameter": hub_diameter,
        "hub_to_tip": hub_diameter / basis.tip_diameter_m,
        "mean_diameter": mean_diameter,
        "span": span,
        "mean_u": mean_u,
        "tip_u": tip_u,
        "phi_mean": axial_velocity_target / mean_u,
        "mach_axial": axial_velocity_target / speed_of_sound(basis.gamma, basis.helium_r_j_kg_k, temperature),
    }


def triangle_for_u(u: float, axial_velocity: float, delta_h: float, reaction: float) -> dict[str, float]:
    delta_c_theta = delta_h / u
    ctheta_sum = 2.0 * u * (1.0 - reaction)
    ctheta_1 = 0.5 * (ctheta_sum - delta_c_theta)
    ctheta_2 = 0.5 * (ctheta_sum + delta_c_theta)
    alpha_1 = math.degrees(math.atan2(ctheta_1, axial_velocity))
    alpha_2 = math.degrees(math.atan2(ctheta_2, axial_velocity))
    beta_1 = math.degrees(math.atan2(u - ctheta_1, axial_velocity))
    beta_2 = math.degrees(math.atan2(u - ctheta_2, axial_velocity))
    c1 = math.hypot(axial_velocity, ctheta_1)
    c2 = math.hypot(axial_velocity, ctheta_2)
    w1 = math.hypot(axial_velocity, u - ctheta_1)
    w2 = math.hypot(axial_velocity, u - ctheta_2)
    return {
        "u": u,
        "delta_c_theta": delta_c_theta,
        "ctheta_1": ctheta_1,
        "ctheta_2": ctheta_2,
        "alpha_1": alpha_1,
        "alpha_2": alpha_2,
        "beta_1": beta_1,
        "beta_2": beta_2,
        "rotor_turning": abs(beta_1 - beta_2),
        "stator_turning": abs(alpha_2 - alpha_1),
        "rotor_de_haller": w2 / w1,
        "stator_de_haller": c1 / c2,
        "max_speed": max(c1, c2, w1, w2),
    }


def stage_rows(basis: Basis, axial_velocity_target: float) -> list[list[str]]:
    rows = []
    for stage_index in [0, 1, 5, 10, 15, 20]:
        state = stage_state(stage_index, basis, axial_velocity_target)
        rows.append(
            [
                f"`{stage_index}`",
                f"`{fmt(state['pressure_mpa'], 3)} MPa`",
                f"`{fmt(state['temperature_k'], 1)} K`",
                f"`{fmt(state['density'], 2)} kg/m3`",
                f"`{fmt(state['area'], 3)} m2`",
                f"`{fmt(state['hub_diameter'], 3)} m`",
                f"`{fmt(state['hub_to_tip'], 3)}`",
                f"`{fmt(state['span'] * 1000.0, 1)} mm`",
                f"`{fmt(state['phi_mean'], 2)}`",
            ]
        )
    return rows


def triangle_rows(basis: Basis, axial_velocity_target: float) -> tuple[list[list[str]], dict[str, float]]:
    delta_h = (basis.outlet_temperature_k - basis.inlet_temperature_k) * basis.gamma * basis.helium_r_j_kg_k / (basis.gamma - 1.0) / basis.stages
    rows = []
    worst = {"rotor_de_haller": 1.0, "stator_de_haller": 1.0, "max_mach": 0.0}
    for stage_index in [1, 10, 20]:
        state = stage_state(stage_index - 1, basis, axial_velocity_target)
        hub_u = math.pi * state["hub_diameter"] * basis.rpm / 60.0
        stations = [("hub", hub_u), ("mean", state["mean_u"]), ("tip", state["tip_u"])]
        for station_name, local_u in stations:
            tri = triangle_for_u(local_u, axial_velocity_target, delta_h, basis.reaction)
            mach = tri["max_speed"] / speed_of_sound(basis.gamma, basis.helium_r_j_kg_k, state["temperature_k"])
            worst["rotor_de_haller"] = min(worst["rotor_de_haller"], tri["rotor_de_haller"])
            worst["stator_de_haller"] = min(worst["stator_de_haller"], tri["stator_de_haller"])
            worst["max_mach"] = max(worst["max_mach"], mach)
            rows.append(
                [
                    f"`{stage_index}`",
                    station_name,
                    f"`{fmt(local_u, 0)} m/s`",
                    f"`{fmt(tri['alpha_1'], 1)} deg`",
                    f"`{fmt(tri['alpha_2'], 1)} deg`",
                    f"`{fmt(tri['beta_1'], 1)} deg`",
                    f"`{fmt(tri['beta_2'], 1)} deg`",
                    f"`{fmt(tri['rotor_turning'], 1)} deg`",
                    f"`{fmt(tri['stator_turning'], 1)} deg`",
                    f"`{fmt(tri['rotor_de_haller'], 2)}`",
                    f"`{fmt(tri['stator_de_haller'], 2)}`",
                    f"`{fmt(mach, 2)}`",
                ]
            )
    return rows, worst


def mitigation_rows(basis: Basis) -> list[list[str]]:
    rows = []
    for stages in [20, 25, 30, 35]:
        for vx in [55.0, 75.0, 95.0, 110.0]:
            adjusted = Basis(stages=stages)
            state = stage_state(0, adjusted, vx)
            delta_h = (adjusted.outlet_temperature_k - adjusted.inlet_temperature_k) * adjusted.gamma * adjusted.helium_r_j_kg_k / (adjusted.gamma - 1.0) / adjusted.stages
            tri = triangle_for_u(state["mean_u"], vx, delta_h, adjusted.reaction)
            min_de_haller = min(tri["rotor_de_haller"], tri["stator_de_haller"])
            status = "pass-ish" if min_de_haller >= 0.70 else ("borderline" if min_de_haller >= 0.68 else "fails loading screen")
            rows.append(
                [
                    f"`{stages}`",
                    f"`{fmt(vx, 0)} m/s`",
                    f"`{fmt(state['hub_to_tip'], 2)}`",
                    f"`{fmt(state['span'] * 1000.0, 0)} mm`",
                    f"`{fmt(tri['rotor_de_haller'], 2)}`",
                    f"`{fmt(tri['stator_de_haller'], 2)}`",
                    status,
                ]
            )
    return rows


def render_markdown() -> str:
    basis = Basis()
    inlet_area = annulus_area(basis.tip_diameter_m, basis.tip_diameter_m * basis.inlet_hub_to_tip)
    inlet_density = basis.inlet_pressure_pa / (basis.helium_r_j_kg_k * basis.inlet_temperature_k)
    selected_vx = basis.mass_flow_kg_s / (inlet_density * inlet_area)
    cp = basis.gamma * basis.helium_r_j_kg_k / (basis.gamma - 1.0)
    delta_t_stage = (basis.outlet_temperature_k - basis.inlet_temperature_k) / basis.stages
    delta_h_stage = cp * delta_t_stage
    stage_pr = (basis.outlet_pressure_pa / basis.inlet_pressure_pa) ** (1.0 / basis.stages)

    triangles, worst = triangle_rows(basis, selected_vx)

    bpf_hz = basis.rpm / 60.0 * basis.rotor_blades
    vane_pass_hz = basis.rpm / 60.0 * basis.stator_vanes
    tip_radius = basis.tip_diameter_m / 2.0
    omega = 2.0 * math.pi * basis.rpm / 60.0
    tip_u = math.pi * basis.tip_diameter_m * basis.rpm / 60.0
    crude_blade_stress_mpa = basis.titanium_density_kg_m3 * tip_u**2 / 1e6
    rotor_cent_growth_mm = basis.titanium_density_kg_m3 * omega**2 * tip_radius**3 / basis.titanium_modulus_pa * 1000.0
    rotor_thermal_growth_mm = basis.titanium_alpha_per_k * (basis.outlet_temperature_k - 293.0) * tip_radius * 1000.0
    casing_thermal_growth_mm = basis.steel_alpha_per_k * (basis.outlet_temperature_k - 293.0) * tip_radius * 1000.0
    recommended_cold_clearance_mm = math.ceil((rotor_cent_growth_mm + rotor_thermal_growth_mm - casing_thermal_growth_mm + 1.0) * 2.0) / 2.0

    airfoil_rows = [
        ["Rotor airfoil family", "`controlled-diffusion-style placeholder`"],
        ["Stator airfoil family", "`controlled-diffusion-style placeholder`"],
        ["Rotor root thickness/chord", "`12%`"],
        ["Rotor mean thickness/chord", "`10%`"],
        ["Rotor tip thickness/chord", "`8%`"],
        ["Stator thickness/chord", "`10-12% placeholder`"],
        ["Leading-edge radius", "`1.0-1.5% chord`"],
        ["Trailing-edge thickness", "`0.6-0.9 mm placeholder`"],
        ["Metal-angle rule", "`set from flow angle with +/- 2-4 deg incidence/deviation placeholder`"],
        ["Root fillet minimum", "`>= 6 mm placeholder before stress review`"],
    ]

    structural_rows = [
        ["Shaft speed", f"`{fmt(basis.rpm / 60.0, 1)} Hz`"],
        ["Rotor blade passing frequency", f"`{fmt(bpf_hz, 0)} Hz`"],
        ["Stator vane passing frequency", f"`{fmt(vane_pass_hz, 0)} Hz`"],
        ["Crude density-speed stress scale", f"`{fmt(crude_blade_stress_mpa, 0)} MPa`"],
        ["Modal separation placeholder", "`>= 15% from shaft orders and blade/vane passing families`"],
        ["CAD root status", "`placeholder only until FEA/modal model exists`"],
    ]

    clearance_rows = [
        ["Prior cold radial clearance", "`1.6 mm`"],
        ["Estimated rotor centrifugal radial growth scale", f"`{fmt(rotor_cent_growth_mm, 1)} mm`"],
        ["Estimated rotor thermal radial growth scale", f"`{fmt(rotor_thermal_growth_mm, 1)} mm`"],
        ["Estimated casing thermal radial growth scale", f"`{fmt(casing_thermal_growth_mm, 1)} mm`"],
        ["Recommended CAD cold radial clearance placeholder", f"`{fmt(recommended_cold_clearance_mm, 1)} mm`"],
        ["Clearance status", "`1.6 mm is not retained for blade CAD; use larger placeholder until rotor/casing model exists`"],
    ]

    return f"""# Brayton Compressor Option B Mean-Line And Blade-CAD Readiness

Serial: `TF-CALC-000022`
Status: ready-for-review
Source artifacts: `TF-SPEC-000007`, `TF-CALC-000006`, `TF-CALC-000007`, `TF-CALC-000019`

## Table Of Contents

- [Purpose](#purpose)
- [Boundary](#boundary)
- [Basis](#basis)
- [Stage-By-Stage Annulus](#stage-by-stage-annulus)
- [Velocity Triangle Screen](#velocity-triangle-screen)
- [Aerodynamic Loading Result](#aerodynamic-loading-result)
- [Airfoil Section Placeholder](#airfoil-section-placeholder)
- [Blade Count And Forcing Check](#blade-count-and-forcing-check)
- [Root Stress And Modal Placeholder](#root-stress-and-modal-placeholder)
- [Tip Clearance And Growth Screen](#tip-clearance-and-growth-screen)
- [Mitigation Sweep](#mitigation-sweep)
- [CAD Readiness Decision](#cad-readiness-decision)
- [Finding](#finding)

## Purpose

This report closes the first missing calculation layer between the Option B compressor package and 3D blade CAD.

It computes:

- stage-by-stage annulus change from helium density rise;
- first mean-line velocity triangles;
- loading checks;
- provisional airfoil-section parameters;
- blade-count forcing frequencies;
- rough root stress and modal placeholders;
- first tip-clearance growth screen.

## Boundary

This is not build-ready blade geometry, vendor data, CFD, FEA, a manufacturing drawing, or a CAD release. It is a first-pass screen to decide whether the current compressor geometry can responsibly move into 3D blade CAD.

## Basis

| Quantity | Value |
| --- | ---: |
| Architecture | `6 running + 2 standby` |
| Compressor speed | `{fmt(basis.rpm, 0)} RPM` |
| Tip diameter | `{fmt(basis.tip_diameter_m, 3)} m` |
| Initial hub-to-tip ratio | `{fmt(basis.inlet_hub_to_tip, 2)}` |
| Stages | `{basis.stages}` |
| Mass flow per running compressor | `{fmt(basis.mass_flow_kg_s, 1)} kg/s` |
| Inlet pressure | `{fmt(basis.inlet_pressure_pa / 1e6, 2)} MPa` |
| Outlet pressure | `{fmt(basis.outlet_pressure_pa / 1e6, 2)} MPa` |
| Inlet temperature | `{fmt(basis.inlet_temperature_k, 0)} K` |
| Outlet temperature | `{fmt(basis.outlet_temperature_k, 0)} K` |
| Stage pressure ratio | `{fmt(stage_pr, 4)}` |
| Stage temperature rise | `{fmt(delta_t_stage, 2)} K` |
| Stage work | `{fmt(delta_h_stage / 1000.0, 1)} kJ/kg` |
| Selected inlet axial velocity from `TF-CALC-000019` | `{fmt(selected_vx, 1)} m/s` |
| Reaction placeholder | `{fmt(basis.reaction, 2)}` |

## Stage-By-Stage Annulus

The first correction is that the annulus should not stay constant. As pressure and density rise, the flow area must shrink if axial velocity is held near the current inlet value.

{md_table(["Stage Boundary", "Pressure", "Temperature", "Density", "Area", "Hub Diameter", "Hub/Tip", "Blade Span", "Mean Phi"], stage_rows(basis, selected_vx))}

First-pass annulus rule:

```text
Hold 0.825 m tip diameter.
Increase hub diameter from about 0.536 m at inlet to about 0.641 m at exit.
Blade span tapers from about 144 mm to about 92 mm.
```

## Velocity Triangle Screen

The first velocity-triangle screen uses the current `20` stage package and `0.65` reaction placeholder.

{md_table(["Stage", "Span", "U", "Alpha1", "Alpha2", "Beta1", "Beta2", "Rotor Turn", "Stator Turn", "Rotor de Haller", "Stator de Haller", "Max Mach"], triangles)}

## Aerodynamic Loading Result

Screening limits used here:

| Check | First-Pass Limit |
| --- | ---: |
| Rotor de Haller | `>= 0.70 preferred` |
| Stator de Haller | `>= 0.70 preferred` |
| Maximum relative/absolute Mach | `< 0.70 preferred for this first pass` |
| Rotor or stator turning | `< 45 deg preferred before detailed diffusion model` |

Current result:

| Result | Value |
| --- | ---: |
| Worst rotor de Haller | `{fmt(worst['rotor_de_haller'], 2)}` |
| Worst stator de Haller | `{fmt(worst['stator_de_haller'], 2)}` |
| Maximum Mach in screen | `{fmt(worst['max_mach'], 2)}` |

The Mach number is comfortable, but the loading is not. The current `20` stage, generous-annulus geometry produces excessive turning and poor de Haller ratios.

## Airfoil Section Placeholder

These are the first airfoil-section placeholders for CAD sketches only. They are not approved airfoils.

{md_table(["Field", "First-Pass Placeholder"], airfoil_rows)}

CAD airfoil rule:

```text
Do not generate final 3D blade solids from these airfoils.
Use them only for schematic section studies until the velocity-triangle loading issue is resolved.
```

## Blade Count And Forcing Check

The current row counts are retained for forcing placeholders:

| Field | Value |
| --- | ---: |
| Rotor blades per row | `{basis.rotor_blades}` |
| Stator vanes per row | `{basis.stator_vanes}` |
| Shaft frequency | `{fmt(basis.rpm / 60.0, 1)} Hz` |
| Rotor blade passing frequency | `{fmt(bpf_hz, 0)} Hz` |
| Stator vane passing frequency | `{fmt(vane_pass_hz, 0)} Hz` |

The `56/58` count split is acceptable as a first forcing placeholder, but row-by-row counts remain unresolved until the mean-line loading and modal model are improved.

## Root Stress And Modal Placeholder

{md_table(["Field", "First-Pass Value"], structural_rows)}

This is a density-speed stress scale, not a real blade-root stress calculation.

## Tip Clearance And Growth Screen

{md_table(["Field", "First-Pass Value"], clearance_rows)}

The old `1.6 mm` radial clearance is too tight for CAD if used literally. Use the larger cold-clearance placeholder in schematic CAD until a coupled rotor/casing thermal and centrifugal growth model exists.

## Mitigation Sweep

The current issue is not motor speed; it is the combination of low axial velocity, low mean-line flow coefficient, and too much stage work per row. This sweep shows which directions help.

{md_table(["Stages", "Axial Velocity", "Inlet Hub/Tip", "Inlet Span", "Mean Rotor de Haller", "Mean Stator de Haller", "Status"], mitigation_rows(basis))}

Interpretation:

- More stages help.
- Higher axial velocity helps.
- Higher axial velocity requires a tighter annulus and higher hub-to-tip ratio.
- The current `20` stage, `0.65` hub-to-tip inlet geometry is not a final blade-CAD basis.

## CAD Readiness Decision

| CAD Level | Status | Reason |
| --- | --- | --- |
| Overall compressor envelope CAD | `ready for schematic CAD` | Diameter, casing length, rotor envelope, and train count exist. |
| Annulus / hub-tip skeleton CAD | `ready for revised schematic CAD` | Stage-by-stage hub line is now defined as a first pass. |
| Generic blade placeholder CAD | `allowed only as visual placeholder` | Airfoil sections can be sketched, but loading is not acceptable. |
| Real 3D blade geometry CAD | `not ready` | Velocity triangles fail de Haller / turning screens. |
| Build-ready blade CAD | `not allowed` | Requires reviewed mean-line, map, CFD/FEA or vendor-cleared data, rotor dynamics, and clearance model. |

## Finding

The missing blade-CAD prerequisite calculations are now closed for first pass, and they reveal a blocker:

```text
The current Option B 0.825 m, 20-stage compressor is not ready for real 3D blade CAD.
```

The next geometry revision should keep the motor-friendly `6,500 RPM` architecture but revise the aero package toward:

```text
more stages: about 30-35 rather than 20
higher axial velocity: about 95-110 m/s rather than 53 m/s
tighter inlet annulus: hub-to-tip ratio about 0.80-0.85 rather than 0.65
larger cold radial tip clearance placeholder: about {fmt(recommended_cold_clearance_mm, 1)} mm rather than 1.6 mm
```

Only after that revised mean-line passes the loading screen should real 3D blade CAD begin.
"""


def main() -> None:
    output_path = Path(__file__).with_name("brayton-compressor-option-b-meanline-velocity-triangles.md")
    output_path.write_text(render_markdown(), encoding="utf-8")


if __name__ == "__main__":
    main()
