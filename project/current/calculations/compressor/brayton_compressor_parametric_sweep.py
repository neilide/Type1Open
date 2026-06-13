"""Generate first-pass Brayton helium compressor parametric sweep tables.

This script is intentionally small and deterministic. It reproduces the public-safe
conceptual compressor trade-space values used by the Markdown calculation reports.
It is not a compressor design solver or vendor sizing tool.
"""

from __future__ import annotations

import argparse
import math
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class CompressorBasis:
    gamma: float = 1.66
    helium_r: float = 2077.0
    cp: float = 5193.0
    inlet_temperature_k: float = 325.0
    inlet_pressure_pa: float = 3.75e6
    pressure_ratio: float = 2.0
    compressor_efficiency: float = 0.85
    heat_source_w: float = 2.0e9
    heat_source_inlet_k: float = 900.0
    turbine_inlet_k: float = 1600.0
    running_compressors: int = 4
    power_per_compressor_w: float = 86.6591642789883e6
    tip_diameter_m: float = 0.70
    hub_to_tip_ratio: float = 0.65
    stage_loading: float = 0.40

    @property
    def outlet_temperature_k(self) -> float:
        t2s = self.inlet_temperature_k * self.pressure_ratio ** ((self.gamma - 1.0) / self.gamma)
        return self.inlet_temperature_k + (t2s - self.inlet_temperature_k) / self.compressor_efficiency

    @property
    def specific_work_j_per_kg(self) -> float:
        return self.cp * (self.outlet_temperature_k - self.inlet_temperature_k)

    @property
    def total_mass_flow_kg_s(self) -> float:
        delta_t = self.turbine_inlet_k - self.heat_source_inlet_k
        return self.heat_source_w / (self.cp * delta_t)

    @property
    def mass_flow_per_compressor_kg_s(self) -> float:
        return self.total_mass_flow_kg_s / self.running_compressors

    @property
    def inlet_density_kg_m3(self) -> float:
        return self.inlet_pressure_pa / (self.helium_r * self.inlet_temperature_k)

    @property
    def volumetric_flow_m3_s(self) -> float:
        return self.mass_flow_per_compressor_kg_s / self.inlet_density_kg_m3

    @property
    def inlet_speed_of_sound_m_s(self) -> float:
        return math.sqrt(self.gamma * self.helium_r * self.inlet_temperature_k)


def annulus_area(tip_diameter_m: float, hub_to_tip_ratio: float) -> float:
    hub_diameter_m = tip_diameter_m * hub_to_tip_ratio
    return math.pi / 4.0 * (tip_diameter_m**2 - hub_diameter_m**2)


def rpm_from_tip_speed(tip_speed_m_s: float, tip_diameter_m: float) -> float:
    return 60.0 * tip_speed_m_s / (math.pi * tip_diameter_m)


def torque_kn_m(power_w: float, rpm: float) -> float:
    omega = 2.0 * math.pi * rpm / 60.0
    return power_w / omega / 1000.0


def stage_count_from_speed(basis: CompressorBasis, tip_speed_m_s: float) -> int:
    stage_work = basis.stage_loading * tip_speed_m_s**2
    return math.ceil(basis.specific_work_j_per_kg / stage_work)


def fixed_diameter_stage_rows(basis: CompressorBasis) -> list[dict[str, float]]:
    rows: list[dict[str, float]] = []
    area = annulus_area(basis.tip_diameter_m, basis.hub_to_tip_ratio)
    axial_velocity = basis.volumetric_flow_m3_s / area
    for stage_count in range(10, 16):
        tip_speed = math.sqrt(basis.specific_work_j_per_kg / (basis.stage_loading * stage_count))
        rpm = rpm_from_tip_speed(tip_speed, basis.tip_diameter_m)
        rows.append(
            {
                "stage_count": stage_count,
                "tip_speed_m_s": tip_speed,
                "rpm": rpm,
                "torque_kn_m": torque_kn_m(basis.power_per_compressor_w, rpm),
                "flow_coefficient": axial_velocity / tip_speed,
                "stage_pressure_ratio": basis.pressure_ratio ** (1.0 / stage_count),
                "tip_mach": tip_speed / basis.inlet_speed_of_sound_m_s,
                "row_count": 2 * stage_count,
                "relative_active_length": stage_count / 10.0,
            }
        )
    return rows


def speed_diameter_rows(basis: CompressorBasis) -> list[dict[str, float]]:
    cases = [
        ("compact baseline", 10900.0, 0.70),
        ("same diameter slower", 9000.0, 0.70),
        ("larger diameter slower", 9000.0, 0.85),
        ("medium speed compact-ish", 7500.0, 0.85),
        ("medium speed larger", 7500.0, 1.02),
        ("low speed large", 5500.0, 1.39),
    ]
    rows: list[dict[str, float]] = []
    for label, rpm, tip_diameter in cases:
        tip_speed = math.pi * tip_diameter * rpm / 60.0
        area = annulus_area(tip_diameter, basis.hub_to_tip_ratio)
        axial_velocity = basis.volumetric_flow_m3_s / area
        rows.append(
            {
                "label": label,
                "rpm": rpm,
                "tip_diameter_m": tip_diameter,
                "tip_speed_m_s": tip_speed,
                "annulus_area_m2": area,
                "axial_velocity_m_s": axial_velocity,
                "flow_coefficient": axial_velocity / tip_speed,
                "stage_count": stage_count_from_speed(basis, tip_speed),
                "torque_kn_m": torque_kn_m(basis.power_per_compressor_w, rpm),
            }
        )
    return rows


def markdown_table(headers: list[str], rows: list[list[str]]) -> str:
    lines = [
        "| " + " | ".join(headers) + " |",
        "| " + " | ".join("---" for _ in headers) + " |",
    ]
    lines.extend("| " + " | ".join(row) + " |" for row in rows)
    return "\n".join(lines)


def render_markdown(basis: CompressorBasis) -> str:
    stage_rows = fixed_diameter_stage_rows(basis)
    speed_rows = speed_diameter_rows(basis)

    stage_table = markdown_table(
        [
            "Stage Count",
            "Tip Speed",
            "RPM",
            "Torque",
            "Flow Coefficient",
            "Stage PR",
            "Tip Mach",
            "Rows",
            "Rel. Length",
        ],
        [
            [
                f"`{row['stage_count']:.0f}`",
                f"`{row['tip_speed_m_s']:.0f} m/s`",
                f"`{row['rpm']:.0f}`",
                f"`{row['torque_kn_m']:.1f} kN-m`",
                f"`{row['flow_coefficient']:.2f}`",
                f"`{row['stage_pressure_ratio']:.3f}`",
                f"`{row['tip_mach']:.2f}`",
                f"`{row['row_count']:.0f}`",
                f"`{row['relative_active_length']:.2f}x`",
            ]
            for row in stage_rows
        ],
    )

    speed_table = markdown_table(
        [
            "Case",
            "RPM",
            "Tip Diameter",
            "Tip Speed",
            "Annulus Area",
            "Axial Velocity",
            "Flow Coeff.",
            "Stages",
            "Torque",
        ],
        [
            [
                row["label"],
                f"`{row['rpm']:.0f}`",
                f"`{row['tip_diameter_m']:.2f} m`",
                f"`{row['tip_speed_m_s']:.0f} m/s`",
                f"`{row['annulus_area_m2']:.3f} m2`",
                f"`{row['axial_velocity_m_s']:.1f} m/s`",
                f"`{row['flow_coefficient']:.2f}`",
                f"`{row['stage_count']:.0f}`",
                f"`{row['torque_kn_m']:.1f} kN-m`",
            ]
            for row in speed_rows
        ],
    )

    return f"""# Brayton Compressor Parametric Sweep Results

Generated by: `brayton_compressor_parametric_sweep.py`

## Table Of Contents

- [Purpose](#purpose)
- [Fixed Basis](#fixed-basis)
- [Fixed-Diameter Stage Sweep](#fixed-diameter-stage-sweep)
- [Speed And Diameter Sweep](#speed-and-diameter-sweep)
- [Selected Candidate Closeout](#selected-candidate-closeout)
- [Script Finding](#script-finding)

## Purpose

This generated report makes the compressor sweep reproducible. It is a deterministic first-pass calculation artifact, not a compressor design solver.

## Fixed Basis

| Quantity | Value |
| --- | ---: |
| Inlet pressure | `{basis.inlet_pressure_pa / 1e6:.2f} MPa` |
| Inlet temperature | `{basis.inlet_temperature_k:.0f} K` |
| Pressure ratio | `{basis.pressure_ratio:.1f}` |
| Outlet temperature | `{basis.outlet_temperature_k:.0f} K` |
| Specific work | `{basis.specific_work_j_per_kg / 1e6:.3f} MJ/kg` |
| Mass flow per running compressor | `{basis.mass_flow_per_compressor_kg_s:.1f} kg/s` |
| Inlet volumetric flow | `{basis.volumetric_flow_m3_s:.1f} m3/s` |
| Power per running compressor | `{basis.power_per_compressor_w / 1e6:.1f} MWe` |

## Fixed-Diameter Stage Sweep

{stage_table}

## Speed And Diameter Sweep

{speed_table}

## Selected Candidate Closeout

The selected compressor design point for the current conceptual pass is closed as:

| Quantity | Selected Value |
| --- | ---: |
| Tip diameter | `{basis.tip_diameter_m:.2f} m` |
| Hub-to-tip ratio | `{basis.hub_to_tip_ratio:.2f}` |
| Hub diameter | `{basis.tip_diameter_m * basis.hub_to_tip_ratio:.3f} m` |
| Mean diameter | `0.578 m` |
| Stage count | `10` |
| Rotor rows | `10` |
| Stator rows | `10` |
| Approximate RPM | `10,900 RPM` |
| Tip speed | `~400 m/s` |
| Flow coefficient | `0.28` |
| Stage pressure ratio | `{basis.pressure_ratio ** (1.0 / 10.0):.3f}` |
| Shaft torque | `~76 kN-m` |
| Power per running compressor | `{basis.power_per_compressor_w / 1e6:.1f} MWe` |

The `12` stage, `15` stage, and `0.85 m` diameter cases remain trade-space alternates only. They are not active design points for the current compressor geometry package.

## Script Finding

The reproducible sweep shows the same trade-space documented in `TF-CALC-000002`: at fixed `0.70 m` tip diameter, the `12` stage case lowers speed to about `9,900 RPM`, while the `10` stage case is the shortest active compressor near `10,900 RPM`. The selected design point is the `0.70 m`, `10` stage compact baseline; the `12` stage case and the `0.85 m`, `9,000 RPM`, `10` stage case remain alternates.
"""


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, help="Optional Markdown output path.")
    args = parser.parse_args()

    content = render_markdown(CompressorBasis())
    if args.output:
        args.output.write_text(content, encoding="utf-8")
    else:
        print(content)


if __name__ == "__main__":
    main()
