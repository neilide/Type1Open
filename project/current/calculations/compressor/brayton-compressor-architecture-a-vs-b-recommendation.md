# Brayton Compressor Architecture A Vs B Recommendation

> **Record status: superseded for go-forward design.** Option B / single-motor-per-train baseline (TF-SPEC-000007). Active authority: **TF-SPEC-000009** — **6 installed / 4 running / 2 standby**, **17 stage cassettes**, **one embedded motor per stage**.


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
| A1 many high-speed trains | A | `18 + 2` | `20` | `10900` | `0.70 m` | `19.3 MW` | `30.6 kg/s` | `181.7 Hz` | `1.66 kA` | `0.87 kA` | `400 m/s` | `0.06` | `10` | `16.9 kN-m` | `19` |
| A2 more high-speed trains | A | `20 + 2` | `22` | `10900` | `0.70 m` | `17.3 MW` | `27.5 kg/s` | `181.7 Hz` | `1.49 kA` | `0.78 kA` | `400 m/s` | `0.06` | `10` | `15.2 kN-m` | `19` |
| B1 current train count, lower speed | B | `4 + 2` | `6` | `6500` | `0.95 m` | `86.7 MW` | `137.5 kg/s` | `108.3 Hz` | `7.47 kA` | `3.90 kA` | `323 m/s` | `0.19` | `16` | `127.4 kN-m` | `10` |
| B2 balanced lower-speed architecture | B | `6 + 2` | `8` | `6500` | `0.78 m` | `57.8 MW` | `91.7 kg/s` | `108.3 Hz` | `4.98 kA` | `2.60 kA` | `265 m/s` | `0.23` | `23` | `84.9 kN-m` | `10` |
| B3 shorter lower-speed compressor | B | `6 + 2` | `8` | `6500` | `0.85 m` | `57.8 MW` | `91.7 kg/s` | `108.3 Hz` | `4.98 kA` | `2.60 kA` | `289 m/s` | `0.17` | `19` | `84.9 kN-m` | `12` |
| B4 more lower-speed trains | B | `8 + 2` | `10` | `6500` | `0.70 m` | `43.4 MW` | `68.8 kg/s` | `108.3 Hz` | `3.73 kA` | `1.95 kA` | `238 m/s` | `0.23` | `28` | `63.7 kN-m` | `12` |
| B5 120 Hz drive target | B | `6 + 2` | `8` | `7200` | `0.78 m` | `57.8 MW` | `91.7 kg/s` | `120.0 Hz` | `4.98 kA` | `2.60 kA` | `294 m/s` | `0.20` | `19` | `76.7 kN-m` | `12` |

Pain score is a relative first-pass ranking. Lower is better. It weights public motor fit and aerodynamic flow coefficient heavily because those were the current blockers.

## Pain Score Summary

| Candidate | Pain Score | Pain Breakdown | Notes |
| --- | ---: | --- | --- |
| B1 current train count, lower speed | `10` | motor 1, aero 1, trains 1, stages 2, torque 3 | Keeps 6 installed trains; public high-power motor fit; high per-train current and torque. |
| B2 balanced lower-speed architecture | `10` | motor 1, aero 1, trains 1, stages 3, torque 2 | Balances public motor fit, train count, current, flow coefficient, and diameter. |
| B3 shorter lower-speed compressor | `12` | motor 1, aero 2, trains 1, stages 3, torque 2 | Fewer stages than B2, but lower flow coefficient. |
| B4 more lower-speed trains | `12` | motor 1, aero 1, trains 2, stages 5, torque 1 | Lower motor power, but many trains and more stages. |
| B5 120 Hz drive target | `12` | motor 2, aero 1, trains 1, stages 3, torque 2 | Good drive frequency target; motor public fit is less clean than 6,500 RPM. |
| A1 many high-speed trains | `19` | motor 1, aero 5, trains 5, stages 1, torque 1 | Public high-speed motor comfort by reducing each motor to ~20 MW. |
| A2 more high-speed trains | `19` | motor 1, aero 5, trains 5, stages 1, torque 1 | Slightly more motor margin than A1, but more installed trains. |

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
| Per-running-train power | `57.8 MW` |
| Per-running-train mass flow | `91.7 kg/s` |
| 2-pole electrical frequency | `108.3 Hz` |
| Current at `7.2 kV` | `4.98 kA` |
| Current at `13.8 kV` | `2.60 kA` |
| Shaft torque | `84.9 kN-m` |
| Flow coefficient at `0.78 m` | `0.23` |
| Stage count at `0.78 m` | `23` |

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
