"""Generate first-pass public motor feasibility analysis for Brayton compressors.

This script screens compressor motor candidates using public motor ranges and
simple power/speed/current calculations. It is not a procurement document,
vendor selection, motor design, or safety-class electrical design.
"""

from __future__ import annotations

import math
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class Basis:
    total_compressor_power_mw: float = 346.8
    motor_efficiency: float = 0.98
    power_factor: float = 0.95
    target_tip_speed_m_s: float = 400.0


@dataclass(frozen=True)
class PublicMotorClass:
    name: str
    public_range: str
    public_url: str
    relevance: str


@dataclass(frozen=True)
class SpeedPath:
    name: str
    rpm: float
    role: str


def markdown_table(headers: list[str], rows: list[list[str]]) -> str:
    lines = [
        "| " + " | ".join(headers) + " |",
        "| " + " | ".join("---" for _ in headers) + " |",
    ]
    lines.extend("| " + " | ".join(row) + " |" for row in rows)
    return "\n".join(lines)


def current_ka(power_mw: float, voltage_kv: float, basis: Basis) -> float:
    return power_mw * 1e6 / (math.sqrt(3.0) * voltage_kv * 1e3 * basis.power_factor * basis.motor_efficiency) / 1e3


def torque_kn_m(power_mw: float, rpm: float) -> float:
    return power_mw * 1e6 / (2.0 * math.pi * rpm / 60.0) / 1e3


def tip_diameter_for_speed(rpm: float, basis: Basis) -> float:
    return basis.target_tip_speed_m_s * 60.0 / (math.pi * rpm)


def frequency_hz(rpm: float) -> float:
    return rpm / 60.0


def motor_pain_at_10900(power_mw: float) -> str:
    if power_mw > 50.0:
        return "severe: public high-power motors exist, but not at this high-speed overlap"
    if power_mw > 35.0:
        return "high: near/above public HS-modyn top power while much faster"
    if power_mw > 25.0:
        return "moderate-high: likely custom high-speed motor"
    if power_mw > 20.0:
        return "moderate: near public high-speed compressor motor class"
    return "not severe: inside roughly 20 MW public high-speed compressor motor class"


def render_markdown() -> str:
    basis = Basis()

    public_classes = [
        PublicMotorClass(
            "Innomotics HV HS-modyn",
            "`2 MW at 16,000 RPM` to `42 MW at 4,800 RPM`, converter voltage up to `13.8 kV`",
            "https://www.innomotics.com/en/products/motors/high-voltage-motors/simotics-hv-series-hs-modyn.html",
            "Strong public high-speed direct-drive compressor motor reference, but it does not publicly prove `40+ MW` at `10,900 RPM`.",
        ),
        PublicMotorClass(
            "Baker Hughes ICL integrated compressor",
            "`1-20 MW`, up to `15,500 RPM` for larger high-speed integrated compressor class",
            "https://bakerhughes.com/centrifugal-axial-compressors/icl",
            "Good public match for high-speed direct-drive compressor packages when per-train power is near or below `20 MW`.",
        ),
        PublicMotorClass(
            "GE Vernova high-speed synchronous motors",
            "2-pole turbo synchronous motors up to `100 MW`, `3,000-6,500 RPM`, voltage up to `13.2 kV`, frequency up to `108 Hz`",
            "https://www.gevernova.com/power-conversion/product-solutions/synchronous-motors/High-speed-synchronous-motors",
            "Good public match for high-power direct-drive motors if compressor speed is reduced to about `6,500 RPM` or lower.",
        ),
        PublicMotorClass(
            "GE Vernova high-speed induction motor reference",
            "tested `80 MW`, `2,500-4,000 RPM`, `11 kV`; broader references up to `80 MW` and `18,000 RPM` but not a public proof of both at once",
            "https://www.gevernova.com/power-conversion/sites/default/files/2024-05/GEA33505A_O%26G_FS_High%20Speed%20Induction%20Motors%20up%20to%20100MW_EN_20240522%201.pdf",
            "Strong high-power motor reference; speed/power overlap above `6,500-8,000 RPM` still requires vendor review.",
        ),
        PublicMotorClass(
            "ABB HV synchronous motors for LNG compressors",
            "up to `75 MW`, up to `15 kV`, 4- and 6-pole compressor motors",
            "https://library.e.abb.com/public/c8dbb134a6a640ee9b894b0aaa31a880/Application+note+HV+motors+for+LNG++9AAU00000000072_RevA_EN_lowres.pdf",
            "Good public high-power compressor motor reference at conventional/lower speeds, not a high-speed `10,900 RPM` proof.",
        ),
        PublicMotorClass(
            "Freeport LNG electric motor reference",
            "`75 MW`, `3,000 RPM`, 2-pole synchronous motor with LCI/VSD package",
            "https://www.gevernova.com/power-conversion/sites/default/files/2022-09/GEA34891_OG_CS_Full-electrical-solution-for-LNG-plant-%5BFreeport%5D_EN_20220919_LR.pdf",
            "Excellent public proof that `75 MW` class compressor motors exist, but at `3,000 RPM`, not `10,900 RPM`.",
        ),
        PublicMotorClass(
            "O&G LCI/VSI operating-envelope paper",
            "storage/recompression `8,000-18,000 RPM` at `15-20 MW`; LNG `3,000-3,600 RPM` at `10-80 MW`",
            "https://mdpi-res.com/d_attachment/energies/energies-14-03223/article_deploy/energies-14-03223-v2.pdf",
            "Useful public envelope showing the high-speed/high-power overlap is the limiting region.",
        ),
    ]

    public_rows = [
        [item.name, item.public_range, item.relevance]
        for item in public_classes
    ]

    train_rows: list[list[str]] = []
    for running in range(4, 25):
        power = basis.total_compressor_power_mw / running
        train_rows.append(
            [
                f"`{running} running + 2 standby`",
                f"`{running + 2}`",
                f"`{power:.1f} MW`",
                f"`{power / (basis.power_factor * basis.motor_efficiency):.1f} MVA`",
                f"`{current_ka(power, 7.2, basis):.2f} kA`",
                f"`{current_ka(power, 13.8, basis):.2f} kA`",
                f"`{torque_kn_m(power, 10900):.1f} kN-m`",
                motor_pain_at_10900(power),
            ]
        )

    speed_paths = [
        SpeedPath("Current compact compressor", 10900, "Smallest compressor, hardest public motor overlap."),
        SpeedPath("High-speed compromise", 9000, "Still high-speed, but easier than `10,900 RPM`."),
        SpeedPath("Drive-frequency target", 7200, "`120 Hz` 2-pole drive target; motor still custom but less extreme."),
        SpeedPath("Public high-power motor target", 6500, "Fits GE Vernova public high-speed synchronous motor upper speed range."),
        SpeedPath("Innomotics high-power HS-modyn endpoint", 4800, "Fits public `42 MW` high-speed direct-drive motor endpoint."),
        SpeedPath("Freeport/LNG proven class", 3000, "Fits public `75 MW` LNG motor reference, but compressor must be much larger or geared."),
    ]

    speed_rows: list[list[str]] = []
    for path in speed_paths:
        speed_rows.append(
            [
                path.name,
                f"`{path.rpm:.0f} RPM`",
                f"`{frequency_hz(path.rpm):.1f} Hz`",
                f"`{tip_diameter_for_speed(path.rpm, basis):.2f} m`",
                f"`{torque_kn_m(86.7, path.rpm):.1f} kN-m`",
                path.role,
            ]
        )

    examples = [
        ("Freeport LNG 2-pole synchronous", 75.0, 3000.0, "Public high-power LNG compressor motor reference."),
        ("GE high-speed synchronous public range", 100.0, 6500.0, "Best public high-power speed ceiling found."),
        ("GE high-speed induction example", 80.0, 4000.0, "Public tested high-power induction example."),
        ("Innomotics HS-modyn high-power endpoint", 42.0, 4800.0, "Public high-speed direct-drive compressor motor endpoint."),
        ("Baker Hughes ICL high-speed compressor", 20.0, 15500.0, "Public high-speed integrated compressor power class."),
        ("O&G public storage/recompression envelope", 20.0, 18000.0, "Public high-speed range upper bound, low power."),
    ]
    example_rows = [
        [
            name,
            f"`{mw:.0f} MW`",
            f"`{rpm:.0f} RPM`",
            f"`{frequency_hz(rpm):.1f} Hz`",
            f"`{torque_kn_m(mw, rpm):.1f} kN-m`",
            note,
        ]
        for name, mw, rpm, note in examples
    ]

    return f"""# Brayton Compressor Motor Public Feasibility

Serial: `TF-CALC-000012`
Status: ready-for-review
Source artifacts: `TF-SPEC-000007`, `TF-CALC-000005`, `TF-CALC-000010`

## Table Of Contents

- [Purpose](#purpose)
- [Boundary](#boundary)
- [Public Motor Envelope](#public-motor-envelope)
- [Public Motor Reference Points](#public-motor-reference-points)
- [Train Count Required At Current Speed](#train-count-required-at-current-speed)
- [Speed Reduction Path](#speed-reduction-path)
- [Motor-First Design Implications](#motor-first-design-implications)
- [Public References Used](#public-references-used)
- [Finding](#finding)

## Purpose

This report extends the compressor electrical analysis from drives into the motors themselves. The question is:

```text
What compressor architecture fits public motor power/speed envelopes without severe motor pain?
```

## Boundary

This is a public-safe feasibility screen. It uses public vendor/application statements and first-pass calculations only.

This report is not:

- a vendor selection;
- a procurement specification;
- a motor design;
- a guarantee that any vendor can supply the exact motor;
- a safety-class electrical design.

## Public Motor Envelope

Public data shows a hard pattern:

```text
High-power compressor motors exist.
High-speed compressor motors exist.
The public high-power / high-speed overlap is the limiting region.
```

| Public Motor Class | Publicly Indicated Range | Relevance To This Compressor |
| --- | --- | --- |
{markdown_table(["Public Motor Class", "Publicly Indicated Range", "Relevance To This Compressor"], public_rows).split(chr(10), 2)[2]}

Interpretation:

- `75-100 MW` compressor motors are public and credible at lower speeds such as `3,000-6,500 RPM`.
- `10,000-18,000 RPM` compressor motors are public and credible at lower powers, especially around `1-20 MW`.
- A public, non-severe `~43-87 MW` motor at `10,900 RPM` was not found.

## Public Motor Reference Points

| Reference Point | Power | Speed | 2-Pole Frequency | Shaft Torque | Use In This Study |
| --- | ---: | ---: | ---: | ---: | --- |
{markdown_table(["Reference Point", "Power", "Speed", "2-Pole Frequency", "Shaft Torque", "Use In This Study"], example_rows).split(chr(10), 2)[2]}

## Train Count Required At Current Speed

This table keeps the current `10,900 RPM` compressor speed and divides the total compressor power across more running trains.

| Architecture | Installed Trains | Per-Train Power | Per-Train MVA | Current At `7.2 kV` | Current At `13.8 kV` | Torque At `10,900 RPM` | Motor Pain At `10,900 RPM` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
{markdown_table(["Architecture", "Installed Trains", "Per-Train Power", "Per-Train MVA", "Current At `7.2 kV`", "Current At `13.8 kV`", "Torque At `10,900 RPM`", "Motor Pain At `10,900 RPM`"], train_rows).split(chr(10), 2)[2]}

Interpretation:

- `8 running + 2 standby` reduces drive current pain, but the motor is still about `43 MW` at `10,900 RPM`, which is not publicly comfortable.
- `12 running + 2 standby` gives about `29 MW` per train, still likely a custom high-speed motor at `10,900 RPM`.
- `18 running + 2 standby` gives about `19.3 MW` per train, which finally enters the public `~20 MW` high-speed compressor motor class.

## Speed Reduction Path

This table keeps per-train power at the current `86.7 MW` but changes speed. The tip diameter is the diameter required to preserve approximately `400 m/s` tip speed.

| Speed Path | Motor Speed | 2-Pole Frequency | Tip Diameter For `400 m/s` | Torque At `86.7 MW` | Role |
| --- | ---: | ---: | ---: | ---: | --- |
{markdown_table(["Speed Path", "Motor Speed", "2-Pole Frequency", "Tip Diameter For `400 m/s`", "Torque At `86.7 MW`", "Role"], speed_rows).split(chr(10), 2)[2]}

Interpretation:

- If we keep `4 running + 2 standby`, the motor-first public path is to move toward `6,500 RPM` or below, not stay at `10,900 RPM`.
- At `6,500 RPM`, the compressor tip diameter must grow to about `1.18 m` to preserve `~400 m/s` tip speed.
- At `3,000 RPM`, the motor is public and comfortable, but the direct compressor diameter would be about `2.55 m`; that likely means a different compressor architecture or gearing.

## Motor-First Design Implications

There are two viable motor-first paths:

| Path | What Changes | Public Motor Pain | System Pain |
| --- | --- | --- | --- |
| Keep high speed, add many trains | Keep `10,900 RPM`, move toward `18 running + 2 standby` | Not severe; about `19 MW` per high-speed motor | Many compressors, valves, drives, controls, and maintenance points. |
| Keep fewer trains, lower speed | Keep `4-8` running trains, move speed toward `6,500-7,200 RPM` | Much better public high-power motor fit | Larger compressor diameter, higher torque, larger casing and rotor. |
| Keep `8 running + 2 standby` at `10,900 RPM` | `43 MW` per train at high speed | Still high; public data does not make this comfortable | Fewer trains than `18 running`, but motor remains a custom feasibility item. |
| Keep `4 running + 2 standby` at `10,900 RPM` | No change | Severe | Current selected compact compressor remains a hero motor/drive package. |

## Public References Used

| Reference | Public URL | Data Used |
| --- | --- | --- |
{markdown_table(["Reference", "Public URL", "Data Used"], [[item.name, item.public_url, item.public_range] for item in public_classes]).split(chr(10), 2)[2]}

## Finding

The selected `10,900 RPM` compressor speed cannot be considered motor-comfortable at `43-87 MW` per train based on public motor data.

If the design insists on direct-drive `10,900 RPM`, the first non-severe public motor region appears near:

```text
18 running + 2 standby
20 installed compressor trains
~19.3 MW per running compressor
~20.7 MVA per running motor package
~1.66 kA at 7.2 kV
~0.87 kA at 13.8 kV
```

If the design insists on fewer trains, then the motor-comfortable path is to lower compressor speed toward public high-power motor ranges:

```text
~6,500 RPM direct drive
~108 Hz on a 2-pole motor
~1.18 m tip diameter for ~400 m/s tip speed
~127 kN-m torque at 86.7 MW
```

Recommended next architecture decision:

```text
Do not treat 8 running + 2 standby as fully solved.
It helps drive current, but it still leaves a ~43 MW, 10,900 RPM high-speed motor problem.

For public-motor comfort, choose either:
1. about 18 running + 2 standby at the current 10,900 RPM speed, or
2. fewer larger compressors at about 6,500-7,200 RPM.
```
"""


def main() -> None:
    output_path = Path(__file__).with_name("brayton-compressor-motor-public-feasibility.md")
    output_path.write_text(render_markdown(), encoding="utf-8")


if __name__ == "__main__":
    main()
