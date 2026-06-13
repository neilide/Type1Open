"""Generate first-pass electrical-drive feasibility analysis for Brayton compressors.

This script captures public-safe electrical screening math for the selected
compressor candidates. It is not a vendor sizing tool, procurement document,
protection design, or safety-class electrical design.
"""

from __future__ import annotations

import math
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class CompressorDriveBasis:
    per_train_power_mw: float = 86.7
    plant_compressor_power_mw: float = 346.8
    motor_efficiency: float = 0.98
    power_factor: float = 0.95
    design_tip_speed_m_s: float = 400.0

    @property
    def apparent_power_mva(self) -> float:
        return self.per_train_power_mw / (self.motor_efficiency * self.power_factor)


@dataclass(frozen=True)
class SpeedCandidate:
    name: str
    rpm: float
    tip_diameter_m: float
    stage_count: int | str
    role: str


def line_current_ka(power_mw: float, voltage_kv: float, basis: CompressorDriveBasis) -> float:
    power_w = power_mw * 1e6
    voltage_v = voltage_kv * 1e3
    return power_w / (math.sqrt(3.0) * voltage_v * basis.power_factor * basis.motor_efficiency) / 1e3


def torque_kn_m(power_mw: float, rpm: float) -> float:
    return power_mw * 1e6 / (2.0 * math.pi * rpm / 60.0) / 1e3


def two_pole_hz(rpm: float) -> float:
    return rpm / 60.0


def four_pole_hz(rpm: float) -> float:
    return rpm / 30.0


def tip_speed_m_s(rpm: float, tip_diameter_m: float) -> float:
    return math.pi * tip_diameter_m * rpm / 60.0


def markdown_table(headers: list[str], rows: list[list[str]]) -> str:
    lines = [
        "| " + " | ".join(headers) + " |",
        "| " + " | ".join("---" for _ in headers) + " |",
    ]
    lines.extend("| " + " | ".join(row) + " |" for row in rows)
    return "\n".join(lines)


def render_markdown() -> str:
    basis = CompressorDriveBasis()
    candidates = [
        SpeedCandidate("Selected compact baseline", 10900, 0.70, 10, "Active compressor baseline; narrowest electrical lane."),
        SpeedCandidate("Same-diameter 12-stage alternate", 9900, 0.70, 12, "Moderately lower electrical frequency; same diameter."),
        SpeedCandidate("Same-diameter 15-stage fallback", 8840, 0.70, 15, "Lower electrical frequency; longer compressor."),
        SpeedCandidate("0.85 m 10-stage alternate", 9000, 0.85, 10, "Lower frequency while preserving 10 stages."),
        SpeedCandidate("120 Hz direct-drive target", 7200, 1.06, 10, "Broad high-power drive frequency target; larger compressor."),
        SpeedCandidate("60 Hz motor / geared target", 3600, 2.12, "10 or gearbox", "Conventional electrical speed; severe compressor or gearbox pain."),
    ]

    voltage_rows = []
    for voltage in [6.6, 7.2, 10.0, 11.0, 13.8, 34.5]:
        voltage_rows.append(
            [
                f"`{voltage:.1f} kV`",
                f"`{line_current_ka(86.7, voltage, basis):.2f} kA`",
                f"`{line_current_ka(57.8, voltage, basis):.2f} kA`",
                f"`{line_current_ka(43.3, voltage, basis):.2f} kA`",
            ]
        )

    speed_rows = []
    for candidate in candidates:
        speed_rows.append(
            [
                candidate.name,
                f"`{candidate.rpm:.0f}`",
                f"`{candidate.tip_diameter_m:.2f} m`",
                f"`{candidate.stage_count}`",
                f"`{two_pole_hz(candidate.rpm):.1f} Hz`",
                f"`{four_pole_hz(candidate.rpm):.1f} Hz`",
                f"`{tip_speed_m_s(candidate.rpm, candidate.tip_diameter_m):.0f} m/s`",
                f"`{torque_kn_m(basis.per_train_power_mw, candidate.rpm):.0f} kN-m`",
                candidate.role,
            ]
        )

    architecture_rows = []
    for running in [4, 5, 6, 8, 10]:
        power_mw = basis.plant_compressor_power_mw / running
        architecture_rows.append(
            [
                f"`{running} running + 2 standby`",
                f"`{power_mw:.1f} MW`",
                f"`{power_mw / (basis.power_factor * basis.motor_efficiency):.1f} MVA`",
                f"`{line_current_ka(power_mw, 7.2, basis):.2f} kA`",
                f"`{line_current_ka(power_mw, 13.8, basis):.2f} kA`",
                "Current architecture" if running == 4 else "Architecture fallback only",
            ]
        )

    return f"""# Brayton Compressor Electrical Drive Industry Feasibility

Serial: `TF-CALC-000010`
Status: ready-for-review
Source artifacts: `TF-SPEC-000007`, `TF-CALC-000002`, `TF-CALC-000005`

## Table Of Contents

- [Purpose](#purpose)
- [Boundary](#boundary)
- [Current Compressor Electrical Basis](#current-compressor-electrical-basis)
- [Public Industry Limit Basis](#public-industry-limit-basis)
- [Public References Used](#public-references-used)
- [Voltage And Current Screening](#voltage-and-current-screening)
- [Speed And Frequency Screening](#speed-and-frequency-screening)
- [Running Train Count Sensitivity](#running-train-count-sensitivity)
- [Drive Topology Screening](#drive-topology-screening)
- [Practical Compressor Design Implications](#practical-compressor-design-implications)
- [Expanded Electrical Trip And Protection List](#expanded-electrical-trip-and-protection-list)
- [Vendor Feasibility Questions](#vendor-feasibility-questions)
- [Finding](#finding)

## Purpose

This report checks whether the current Brayton compressor candidates can be driven by industry-available or industry-plausible electric drive systems.

The main question is whether the selected `86.7 MWe`, `10,900 RPM` compressor train is inside a credible large-drive envelope. If not, the compressor geometry, speed, diameter, stage count, train count, or drivetrain architecture must change.

## Boundary

This is a public-safe balance-of-plant electrical feasibility screen. It uses public vendor-range information and first-pass calculations only.

This report is not:

- a vendor selection;
- a procurement specification;
- a protection relay design;
- an electrical one-line;
- a nuclear safety-class design;
- a claim that any named vendor can or will supply the exact equipment.

## Current Compressor Electrical Basis

| Quantity | Current Value |
| --- | ---: |
| Compressor architecture | `4 running + 2 standby` |
| Per-running-train shaft/electric power | `{basis.per_train_power_mw:.1f} MWe` |
| Total running compressor power | `{basis.plant_compressor_power_mw:.1f} MWe` |
| Apparent power basis at `0.95 PF`, `0.98 eta` | `{basis.apparent_power_mva:.1f} MVA` |
| Selected compressor speed | `10,900 RPM` |
| Selected compressor tip diameter | `0.70 m` |
| Selected compressor stage count | `10` |
| Selected shaft torque | `{torque_kn_m(basis.per_train_power_mw, 10900):.0f} kN-m` |

The prior `34.5 kV` value should be treated as a plant distribution or drive input voltage class, not as the preferred drive output or motor terminal voltage.

## Public Industry Limit Basis

Public vendor and industry references indicate the following approximate envelope:

| Public Source Class | Publicly Indicated Range | Relevance To This Compressor |
| --- | --- | --- |
| ABB `MEGADRIVE-LCI` | `2-150 MW`, synchronous motors, output frequency `60 Hz`, optional `120 Hz`, output voltage up to multi-winding high-voltage arrangements | Strong high-power basis, but direct `10,900 RPM` on a 2-pole motor needs `181.7 Hz`, above the public `120 Hz` optional frequency. |
| ABB `ACS5000` class | `2-36 MW`, output `6.0-13.8 kV`, output frequency `66 Hz`, optional `250 Hz` | Frequency can fit, but single-drive power is far below `86.7 MW`; would require different architecture or special multi-drive arrangement. |
| TMEIC `TMdrive-XL85` class | parallel banks up to `100 MW`, `7.2 kV` class output, maximum frequency `200 Hz` | Best public match for `86.7 MW` and `181.7 Hz`, but implies narrow vendor/configuration lane and high motor current around `7.5 kA`. |
| Innomotics medium-voltage drives | motor voltages up to `13.8 kV`, high-power drive portfolio to roughly `85-100 MW`; high-speed motor families exist but published high-speed/high-power overlap is limited | Plausible engineered path, but `87 MW` at `10,900 RPM` should be treated as custom/vendor-review. |
| Nidec `Silcovert TH` class | output `2.4-13.8 kV`, power up to `100 MW` | Plausible high-power VSI path; output frequency and exact high-speed compressor fit require vendor confirmation. |
| GE Vernova `SD7000` / VSDS class | LCI/VSI compressor systems up to about `100 MW`; examples use `33 kV` grid, transformers, medium-voltage converter, and medium-voltage motors | Supports the architecture pattern: high-voltage plant bus to transformer/converter/motor package, not a bare `34.5 kV` VFD output assumption. |
| Large compressor motor packages | synchronous motor systems around `20-100 MW`, voltages up to about `15 kV` per winding | Supports large motor feasibility, but speed/power combination remains the hard point. |

Industry-pattern finding:

```text
High power exists.
High frequency exists.
High power plus high frequency exists only in a narrower engineered compressor-drive lane.
34.5 kV is credible as plant bus/input, not as the default motor-drive output.
```

## Public References Used

These public references were used only to bound approximate industry availability. They are not endorsements and do not prove vendor acceptance of the current compressor design.

| Reference | Public URL | Data Used |
| --- | --- | --- |
| ABB `MEGADRIVE-LCI` technical data | https://new.abb.com/drives/medium-voltage-ac-drives/megadrive-lci/megadrive-lci-technical-data | High-power LCI range, synchronous motor fit, output voltage and frequency limits. |
| ABB `ACS5000` technical data | https://new.abb.com/drives/medium-voltage-ac-drives/acs5000/acs5000-technical-data | VSI voltage range, power range, optional high-frequency output. |
| TMEIC `TMdrive-XL85` application guide / data sheet | https://tmeic.com/wp-content/uploads/2025/05/D-0012-XL85-Product-App-Guide-Rev-Sep-2021-web.pdf | Multi-bank `100 MW`, `7.2 kV`, `200 Hz` high-power compressor-drive class. |
| Innomotics medium-voltage drives and high-voltage motors | https://www.innomotics.com/hub/portfolio/products/medium-voltage-drives | Large-drive and motor portfolio ranges. |
| Nidec `Silcovert TH` | https://www.nidec-conversion.com/products/medium-high-voltage-drives/silcovert-th/ | `2.4-13.8 kV`, up to `100 MW` high-power VSI class. |
| GE Vernova `SD7000` / VSDS references | https://www.gevernova.com/power-conversion/product-solutions/medium-voltage-drives/sd-7000 | LCI/VSI compressor-drive architecture and `~100 MW` class statements. |
| Baker Hughes synchronous motor package reference | https://www.bakerhughes.com/generators-synchronous-condensers-and-motors/synchronous-motors | Compressor motor package range of `20-100 MW` and up to `15 kV` per winding. |
| O&G LCI/VSI operating-envelope paper | https://mdpi-res.com/d_attachment/energies/energies-14-03223/article_deploy/energies-14-03223-v2.pdf | Industry pattern that very high speed and very high power are often separate operating envelopes. |

## Voltage And Current Screening

Three-phase line current:

```text
I = P / (sqrt(3) * V_line * PF * eta_motor)
```

| Motor / Drive Output Voltage | Current At `86.7 MW` | Current At `57.8 MW` | Current At `43.3 MW` |
| --- | ---: | ---: | ---: |
{chr(10).join(voltage_rows[0]) if False else markdown_table(["Motor / Drive Output Voltage", "Current At `86.7 MW`", "Current At `57.8 MW`", "Current At `43.3 MW`"], voltage_rows).split(chr(10), 2)[2]}

Interpretation:

- `34.5 kV` gives attractive current, but it is better treated as plant bus/input voltage.
- `13.8 kV` output gives about `3.9 kA` per current `86.7 MW` train, which is high but more aligned with large custom motors.
- `7.2 kV` output gives about `7.5 kA`, which points toward parallel banks, output reactors, and a specialized high-power compressor-drive package.

## Speed And Frequency Screening

Synchronous speed relation:

```text
RPM = 120 * f / poles
f_2pole = RPM / 60
```

| Candidate | RPM | Tip Diameter | Stage Count | 2-Pole Electrical Frequency | 4-Pole Electrical Frequency | Tip Speed | Torque At `86.7 MW` | Role |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
{chr(10).join(speed_rows[0]) if False else markdown_table(["Candidate", "RPM", "Tip Diameter", "Stage Count", "2-Pole Electrical Frequency", "4-Pole Electrical Frequency", "Tip Speed", "Torque At `86.7 MW`", "Role"], speed_rows).split(chr(10), 2)[2]}

Interpretation:

- The selected `10,900 RPM` direct-drive case requires `181.7 Hz` on a 2-pole motor.
- The `9,000 RPM` alternate requires `150 Hz`, which is materially easier but still not broad commodity territory at `86.7 MW`.
- A `7,200 RPM` direct-drive target lands at `120 Hz`, which aligns with a broader high-power LCI/VSI frequency envelope, but the compressor must become larger or longer.
- A `3,600 RPM` motor is electrically comfortable, but a direct compressor would become very large unless a gearbox or integrally geared compressor architecture is introduced.

## Running Train Count Sensitivity

The selected architecture remains `4 running + 2 standby`, but electrical feasibility may force a contingency review.

| Architecture | Per-Running-Train Power | Apparent Power | Current At `7.2 kV` | Current At `13.8 kV` | Status |
| --- | ---: | ---: | ---: | ---: | --- |
{chr(10).join(architecture_rows[0]) if False else markdown_table(["Architecture", "Per-Running-Train Power", "Apparent Power", "Current At `7.2 kV`", "Current At `13.8 kV`", "Status"], architecture_rows).split(chr(10), 2)[2]}

Interpretation:

- `4 running + 2 standby` keeps plant complexity lower but makes each electrical train a very large custom package.
- `6 running + 2 standby` drops each train to about `57.8 MW`, which lands in a more common large-drive range.
- `8 running + 2 standby` drops each train to about `43.4 MW`, which is significantly more comfortable electrically.
- Reopening train count should be treated as a contingency only, because it changes plant architecture and control complexity.

## Drive Topology Screening

| Topology | Fit For `86.7 MW`, `10,900 RPM` | Advantages | Pain / Risk |
| --- | --- | --- | --- |
| Multi-bank VSI, high-speed direct drive | Plausible but narrow; public examples support up to `~100 MW` and up to `~200 Hz` in some drive classes | Best control flexibility, lower torque ripple, induction or synchronous motor options depending package | Large parallel-bank system, high output current, vendor-specific feasibility, cooling and harmonics. |
| LCI direct drive | High-power fit is strong; `181.7 Hz` direct speed is the issue against public `120 Hz` class data | Proven high-power synchronous compressor technology, high efficiency, soft-start capability | Requires synchronous motor and excitation, commutation behavior, reactive power/harmonic management, frequency may force lower compressor speed or gearbox. |
| `34.5 kV` bus to lower-voltage drive and motor | Strong architecture pattern | Matches public examples with network transformer, converter, machine transformer/output equipment, and MV motor | More equipment, transformers, footprint, protection coordination. |
| 60 Hz or 120 Hz motor with gearbox | Electrically comfortable | Uses broader motor/drive envelope | Gearbox becomes a critical `~87 MW` high-speed mechanical risk item. |
| More compressor trains at lower power | Electrically comfortable fallback | More vendors and lower current per train | Violates current `4 running + 2 standby` preference unless architecture is reopened. |

## Practical Compressor Design Implications

The compressor should now carry electrical drive constraints as primary design limits:

| Path | Compressor Direction | Electrical Practicality | Compressor Pain |
| --- | --- | --- | --- |
| Keep selected compact compressor | `0.70 m`, `10` stages, `10,900 RPM` | Possible only through narrow engineered high-power/high-frequency direct-drive path | Lowest compressor size and stage count. |
| Lower to `9,000 RPM` | `0.85 m`, `10` stages, or similar | Better; `150 Hz` is easier than `181.7 Hz` | Larger diameter and higher torque. |
| Lower to `7,200 RPM` | about `1.06 m` tip diameter if retaining `~400 m/s` tip speed | Much better; `120 Hz` is a broader high-power drive target | Larger casing and roughly `115 kN-m` torque. |
| Use `3,600 RPM` electrical machine | direct diameter about `2.12 m`, or gearbox | Very comfortable electrically | Direct compressor becomes huge; gearbox adds major mechanical risk. |
| Increase running compressor count | `6` or `8` running trains | Strong electrical relief | More trains, valves, controls, standby logic, and maintenance scope. |

Design rule for the next compressor pass:

```text
Do not optimize compressor diameter, stage count, or RPM without screening:
1. per-train MW/MVA,
2. motor terminal voltage,
3. output frequency,
4. motor current,
5. drive topology,
6. vendor feasibility class.
```

## Expanded Electrical Trip And Protection List

The drive package must eventually distinguish alarm, controlled unload, fast trip, and hard trip. For this pass, these events must be carried as required protection categories.

Grid and input system:

- input undervoltage;
- input overvoltage;
- phase loss or severe voltage imbalance;
- frequency excursion;
- transformer overtemperature;
- transformer differential or restricted earth fault;
- harmonic filter fault if filters are used;
- input breaker failure;
- upstream breaker failure;
- arc-flash detection;
- grid ride-through failure.

Drive converter:

- inverter overcurrent;
- inverter overvoltage;
- DC link overvoltage or undervoltage for VSI;
- DC reactor/current fault for LCI or current-source systems;
- commutation failure for LCI;
- thyristor, GCT, IGCT, or IGBT device fault;
- gate-drive power fault;
- power-cell fault;
- rectifier fault;
- precharge failure;
- control CPU or communication fault;
- cooling fan abnormal;
- water-cooling unit alarm;
- cooling water high temperature;
- cooling water low flow;
- cooling water high conductivity or leak indication;
- drive cabinet overtemperature;
- ground fault / earth fault.

Motor and excitation:

- motor ground fault;
- stator differential if used;
- stator winding temperature high;
- bearing temperature high;
- motor overload;
- stalled rotor;
- speed feedback mismatch;
- overspeed;
- loss of field;
- exciter fault;
- pole slip / out-of-step;
- over-flux;
- shaft current or insulation monitor alarm;
- torsional vibration alarm/trip.

Compressor and plant integration:

- surge approach;
- surge event;
- anti-surge valve failed to open;
- bypass valve failed to open;
- high discharge pressure;
- high discharge temperature;
- low suction pressure;
- low corrected flow;
- active magnetic bearing fault;
- touchdown bearing event;
- seal leakage high;
- helium inventory/control fault;
- standby train failed to start;
- compressor train sequencing fault.

## Vendor Feasibility Questions

Before treating the selected compressor speed as viable, a vendor feasibility request must answer:

- Can a continuous-duty `~87 MW`, `~93 MVA` compressor drive operate at `~182 Hz` output?
- What motor terminal voltage is recommended: `7.2 kV`, `10 kV`, `11 kV`, `13.8 kV`, or multi-winding?
- Is the recommended topology LCI, VSI, multi-bank VSI, or another engineered drive family?
- Is a direct-drive `10,900 RPM` motor credible at this power, or should the compressor speed be capped at `9,000 RPM`, `7,200 RPM`, or another value?
- What derating applies above `100 Hz`, `120 Hz`, `150 Hz`, and `180 Hz`?
- What are the required input transformer, output reactor, output transformer, harmonic filter, and cooling packages?
- What current, cable, bus, switchgear, and protection limits dominate at the selected motor voltage?
- What redundancy is available: `N+1` power cells, parallel bank isolation, redundant cooling, redundant controls?
- What ride-through is available for voltage dips and loss of auxiliaries?
- What torsional vibration study is required for the motor-drive-compressor string?
- What trips must be hardwired rather than software-only?
- What is the minimum safe coastdown support for active magnetic bearings and controls?

## Finding

The selected `0.70 m`, `10` stage, `10,900 RPM`, `86.7 MWe` compressor is not electrically impossible, but it is a high-risk custom drive point. It requires about `181.7 Hz` on a 2-pole motor and about `93.1 MVA` per running train.

The strongest public fit is an engineered high-power, high-frequency, multi-bank direct-drive system in the `7.2-13.8 kV` motor voltage class, with `34.5 kV` treated as plant bus/input voltage. This is a narrow vendor feasibility lane, not a generic VFD assumption.

The next compressor design pass should treat electrical drive availability as a hard design constraint. If vendor review cannot support `~87 MW` at `~182 Hz`, the preferred fallback paths are:

1. move toward `~9,000 RPM` and about `0.85 m` tip diameter;
2. move toward `~7,200 RPM` and about `1.06 m` tip diameter for a broader `120 Hz` high-power drive envelope;
3. reopen train count as a contingency, with `6` or `8` running trains reducing per-train drive size;
4. consider a gearbox or integrally geared compressor only if direct-drive vendor feasibility fails and the mechanical risk is acceptable.
"""


def main() -> None:
    output_path = Path(__file__).with_name("brayton-compressor-electric-drive-industry-feasibility.md")
    output_path.write_text(render_markdown(), encoding="utf-8")


if __name__ == "__main__":
    main()
