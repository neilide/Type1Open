"""Generate A-vs-B compressor architecture recommendation.

Option A keeps the current 10,900 RPM compressor speed and uses many more
running compressor trains to reduce motor size.

Option B uses fewer, larger, lower-speed compressor trains to fit public
high-power motor envelopes more naturally.

This is a public-safe first-pass trade study. It is not a compressor design
solver, vendor selection, procurement specification, or safety-class design.
"""

from __future__ import annotations

import math
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class Basis:
    total_mass_flow_kg_s: float = 550.0
    total_compressor_power_mw: float = 346.8
    helium_density_kg_m3: float = 5.56
    specific_work_j_kg: float = 0.630e6
    stage_loading: float = 0.40
    hub_to_tip_ratio: float = 0.65
    motor_efficiency: float = 0.98
    power_factor: float = 0.95


@dataclass(frozen=True)
class Candidate:
    option: str
    label: str
    running_trains: int
    standby_trains: int
    rpm: float
    tip_diameter_m: float
    notes: str


def markdown_table(headers: list[str], rows: list[list[str]]) -> str:
    lines = [
        "| " + " | ".join(headers) + " |",
        "| " + " | ".join("---" for _ in headers) + " |",
    ]
    lines.extend("| " + " | ".join(row) + " |" for row in rows)
    return "\n".join(lines)


def annulus_area(tip_diameter_m: float, basis: Basis) -> float:
    hub_diameter = tip_diameter_m * basis.hub_to_tip_ratio
    return math.pi / 4.0 * (tip_diameter_m**2 - hub_diameter**2)


def candidate_values(candidate: Candidate, basis: Basis) -> dict[str, float]:
    power_mw = basis.total_compressor_power_mw / candidate.running_trains
    mass_flow = basis.total_mass_flow_kg_s / candidate.running_trains
    q = mass_flow / basis.helium_density_kg_m3
    area = annulus_area(candidate.tip_diameter_m, basis)
    axial_velocity = q / area
    tip_speed = math.pi * candidate.tip_diameter_m * candidate.rpm / 60.0
    flow_coeff = axial_velocity / tip_speed
    stages = math.ceil(basis.specific_work_j_kg / (basis.stage_loading * tip_speed**2))
    torque = power_mw * 1e6 / (2.0 * math.pi * candidate.rpm / 60.0) / 1e3
    current_72 = power_mw * 1e6 / (math.sqrt(3.0) * 7200.0 * basis.power_factor * basis.motor_efficiency) / 1e3
    current_138 = power_mw * 1e6 / (math.sqrt(3.0) * 13800.0 * basis.power_factor * basis.motor_efficiency) / 1e3
    return {
        "installed": candidate.running_trains + candidate.standby_trains,
        "power_mw": power_mw,
        "mva": power_mw / (basis.power_factor * basis.motor_efficiency),
        "mass_flow": mass_flow,
        "vol_flow": q,
        "tip_speed": tip_speed,
        "axial_velocity": axial_velocity,
        "flow_coeff": flow_coeff,
        "stages": stages,
        "torque": torque,
        "frequency": candidate.rpm / 60.0,
        "current_72": current_72,
        "current_138": current_138,
    }


def pain_score(candidate: Candidate, values: dict[str, float]) -> tuple[int, str]:
    if candidate.option == "A" and values["power_mw"] <= 20.0:
        motor_pain = 1
    elif candidate.rpm <= 6500.0 and values["power_mw"] <= 100.0:
        motor_pain = 1
    elif candidate.rpm <= 7200.0 and values["power_mw"] <= 60.0:
        motor_pain = 2
    else:
        motor_pain = 4

    installed = values["installed"]
    if installed <= 8:
        train_pain = 1
    elif installed <= 12:
        train_pain = 2
    elif installed <= 16:
        train_pain = 3
    else:
        train_pain = 5

    phi = values["flow_coeff"]
    if 0.18 <= phi <= 0.35:
        aero_pain = 1
    elif 0.12 <= phi < 0.18 or 0.35 < phi <= 0.45:
        aero_pain = 2
    elif 0.08 <= phi < 0.12 or 0.45 < phi <= 0.55:
        aero_pain = 3
    else:
        aero_pain = 5

    stages = values["stages"]
    if stages <= 12:
        stage_pain = 1
    elif stages <= 18:
        stage_pain = 2
    elif stages <= 24:
        stage_pain = 3
    else:
        stage_pain = 5

    torque = values["torque"]
    if torque < 70:
        torque_pain = 1
    elif torque < 110:
        torque_pain = 2
    elif torque < 150:
        torque_pain = 3
    else:
        torque_pain = 5

    score = 2 * motor_pain + 2 * aero_pain + train_pain + stage_pain + torque_pain
    breakdown = f"motor {motor_pain}, aero {aero_pain}, trains {train_pain}, stages {stage_pain}, torque {torque_pain}"
    return score, breakdown


def render_markdown() -> str:
    basis = Basis()
    candidates = [
        Candidate("A", "A1 many high-speed trains", 18, 2, 10900, 0.70, "Public high-speed motor comfort by reducing each motor to ~20 MW."),
        Candidate("A", "A2 more high-speed trains", 20, 2, 10900, 0.70, "Slightly more motor margin than A1, but more installed trains."),
        Candidate("B", "B1 current train count, lower speed", 4, 2, 6500, 0.95, "Keeps 6 installed trains; public high-power motor fit; high per-train current and torque."),
        Candidate("B", "B2 balanced lower-speed architecture", 6, 2, 6500, 0.78, "Balances public motor fit, train count, current, flow coefficient, and diameter."),
        Candidate("B", "B3 shorter lower-speed compressor", 6, 2, 6500, 0.85, "Fewer stages than B2, but lower flow coefficient."),
        Candidate("B", "B4 more lower-speed trains", 8, 2, 6500, 0.70, "Lower motor power, but many trains and more stages."),
        Candidate("B", "B5 120 Hz drive target", 6, 2, 7200, 0.78, "Good drive frequency target; motor public fit is less clean than 6,500 RPM."),
    ]

    rows: list[list[str]] = []
    scored: list[tuple[int, Candidate, dict[str, float], str]] = []
    for candidate in candidates:
        values = candidate_values(candidate, basis)
        score, breakdown = pain_score(candidate, values)
        scored.append((score, candidate, values, breakdown))
        rows.append(
            [
                candidate.label,
                candidate.option,
                f"`{candidate.running_trains} + {candidate.standby_trains}`",
                f"`{values['installed']:.0f}`",
                f"`{candidate.rpm:.0f}`",
                f"`{candidate.tip_diameter_m:.2f} m`",
                f"`{values['power_mw']:.1f} MW`",
                f"`{values['mass_flow']:.1f} kg/s`",
                f"`{values['frequency']:.1f} Hz`",
                f"`{values['current_72']:.2f} kA`",
                f"`{values['current_138']:.2f} kA`",
                f"`{values['tip_speed']:.0f} m/s`",
                f"`{values['flow_coeff']:.2f}`",
                f"`{values['stages']:.0f}`",
                f"`{values['torque']:.1f} kN-m`",
                f"`{score}`",
            ]
        )

    scored.sort(key=lambda item: item[0])
    score_rows = [
        [
            candidate.label,
            f"`{score}`",
            breakdown,
            candidate.notes,
        ]
        for score, candidate, _values, breakdown in scored
    ]

    selected = next(item for item in scored if item[1].label == "B2 balanced lower-speed architecture")
    _score, selected_candidate, selected_values, selected_breakdown = selected

    return f"""# Brayton Compressor Architecture A Vs B Recommendation

Serial: `TF-CALC-000013`
Status: ready-for-review
Source artifacts: `TF-SPEC-000007`, `TF-CALC-000010`, `TF-CALC-000012`

## Table Of Contents

- [Purpose](#purpose)
- [Boundary](#boundary)
- [Option Definitions](#option-definitions)
- [Quantitative Comparison](#quantitative-comparison)
- [Pain Score Summary](#pain-score-summary)
- [Option A Evaluation](#option-a-evaluation)
- [Option B Evaluation](#option-b-evaluation)
- [Recommendation](#recommendation)
- [Required Next Checks](#required-next-checks)
- [Finding](#finding)

## Purpose

This report compares the two motor-feasible compressor architecture paths:

- Option A: keep `10,900 RPM` and add many more high-speed compressor trains.
- Option B: keep a smaller train count and reduce compressor speed into a more public high-power motor range.

The goal is to choose the next compressor baseline that avoids both extreme electrical pain and excessive plant architecture complexity.

## Boundary

This is a first-pass public-safe architecture recommendation. It is not a vendor selection, compressor aerodynamic design, motor design, procurement package, or safety-class design.

## Option Definitions

Option A:

```text
Keep 10,900 RPM.
Use about 18 running + 2 standby trains so each high-speed motor is near 20 MW.
```

Option B:

```text
Move compressor speed toward 6,500-7,200 RPM.
Use fewer larger compressor trains so each motor fits public high-power motor ranges.
```

## Quantitative Comparison

| Candidate | Option | Running + Standby | Installed | RPM | Tip Diameter | Per-Train Power | Per-Train Flow | 2-Pole Frequency | Current At `7.2 kV` | Current At `13.8 kV` | Tip Speed | Flow Coeff. | Stages | Torque | Pain Score |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
{markdown_table(["Candidate", "Option", "Running + Standby", "Installed", "RPM", "Tip Diameter", "Per-Train Power", "Per-Train Flow", "2-Pole Frequency", "Current At `7.2 kV`", "Current At `13.8 kV`", "Tip Speed", "Flow Coeff.", "Stages", "Torque", "Pain Score"], rows).split(chr(10), 2)[2]}

Pain score is a relative first-pass ranking. Lower is better. It weights public motor fit and aerodynamic flow coefficient heavily because those were the current blockers.

## Pain Score Summary

| Candidate | Pain Score | Pain Breakdown | Notes |
| --- | ---: | --- | --- |
{markdown_table(["Candidate", "Pain Score", "Pain Breakdown", "Notes"], score_rows).split(chr(10), 2)[2]}

## Option A Evaluation

Option A is electrically attractive only after the system grows to about `18 running + 2 standby`.

Benefits:

- Per-train motor power drops to about `19.3 MW`.
- High-speed motor availability becomes much more credible.
- Per-train current drops to about `1.66 kA` at `7.2 kV`.
- Per-train torque drops to about `16.9 kN-m`.

Problems:

- Installed compressor count rises to `20` trains.
- Controls, isolation valves, bypass paths, anti-surge logic, maintenance count, and failure states multiply.
- Keeping the old `0.70 m` flowpath at much lower per-train flow drives flow coefficient to about `0.06`, which is poor for the current axial-compressor concept.
- Fixing the low-flow-coefficient problem would require a new flowpath, much higher hub-to-tip ratio, different compressor type, or a separate small-compressor aerodynamic design.

Option A solves motor size by creating a plant complexity problem and a new compressor-aero problem.

## Option B Evaluation

Option B moves the compressor into a lower-speed public high-power motor region.

Best candidates:

- `B1`: `4 running + 2 standby`, `6,500 RPM`, `0.95 m` tip diameter, about `16` stages.
- `B2`: `6 running + 2 standby`, `6,500 RPM`, `0.78 m` tip diameter, about `23` stages.
- `B3`: `6 running + 2 standby`, `6,500 RPM`, `0.85 m` tip diameter, about `19` stages.

Option B benefits:

- Avoids the `10,900 RPM`, `~43-87 MW` public motor mismatch.
- Keeps installed compressor count to `6-8` instead of `20`.
- Moves 2-pole electrical frequency to about `108 Hz`, near the public high-power motor speed envelope.
- Keeps motor power in public high-power territory.
- Preserves manageable train count and plant operations compared with Option A.

Option B problems:

- Larger or longer compressor.
- Higher torque than the compact `10,900 RPM` baseline.
- More stages if diameter is held near `0.78 m`.
- Needs a new blade/rotor/casing pass because the current `10` stage, `0.70 m`, `10,900 RPM` geometry is no longer the preferred architecture.

## Recommendation

Recommend Option B.

Selected recommendation for the next compressor baseline:

| Field | Recommended Value |
| --- | ---: |
| Architecture | `6 running + 2 standby` |
| Installed compressor trains | `8` |
| Compressor speed | `6,500 RPM` |
| Tip diameter starting point | `0.78-0.85 m` |
| Initial preferred point | `0.78 m`, `~23 stages` |
| Shorter alternate | `0.85 m`, `~19 stages` |
| Per-running-train power | `{selected_values['power_mw']:.1f} MW` |
| Per-running-train mass flow | `{selected_values['mass_flow']:.1f} kg/s` |
| 2-pole electrical frequency | `{selected_values['frequency']:.1f} Hz` |
| Current at `7.2 kV` | `{selected_values['current_72']:.2f} kA` |
| Current at `13.8 kV` | `{selected_values['current_138']:.2f} kA` |
| Shaft torque | `{selected_values['torque']:.1f} kN-m` |
| Flow coefficient at `0.78 m` | `{selected_values['flow_coeff']:.2f}` |
| Stage count at `0.78 m` | `{selected_values['stages']:.0f}` |

Reason:

```text
B2 is the best balance of public motor feasibility, train count, current, compressor aero, and plant complexity.
```

Use `B3` as the packaging alternate if `23` stages is too long. B3 reduces stage count to about `19` by moving to `0.85 m`, but its flow coefficient drops to about `0.17`, so it needs aerodynamic review.

## Required Next Checks

- Re-run blade geometry for `6,500 RPM`, `0.78-0.85 m`, and `19-23` stages.
- Re-run rotor dynamics for lower speed but higher torque and longer compressor.
- Re-run casing geometry for the larger diameter and longer active stack.
- Re-run compressor map assumptions because flow coefficient and stage count changed.
- Re-run motor-generator package around `57.8 MW`, `6,500 RPM`, `108 Hz`, and `7.2-13.8 kV`.
- Update the Brayton loop compressor architecture from `4 running + 2 standby` only after the revised component artifacts are reviewed.

## Finding

Option A should not be selected as the next baseline. It makes the motor public-feasible by exploding the compressor count to about `20` installed machines and creating a low-flow-coefficient compressor problem.

Option B should be selected. The recommended next baseline is:

```text
6 running + 2 standby compressors
6,500 RPM
0.78 m initial tip diameter
~23 stages
57.8 MW per running train
91.7 kg/s per running train
108.3 Hz on a 2-pole motor
```

The `0.85 m`, `~19` stage variant should remain the shorter-machine alternate.
"""


def main() -> None:
    output_path = Path(__file__).with_name("brayton-compressor-architecture-a-vs-b-recommendation.md")
    output_path.write_text(render_markdown(), encoding="utf-8")


if __name__ == "__main__":
    main()
