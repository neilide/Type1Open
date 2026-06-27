# Brayton Helium Compressor Trade-Space Pain Chart

> **Record status: superseded for go-forward design.** Option B / single-motor-per-train baseline (TF-SPEC-000007). Active authority: **TF-SPEC-000009** — **6 installed / 4 running / 2 standby**, **17 stage cassettes**, **one embedded motor per stage**.


## Table Of Contents

- [Purpose](#purpose)
- [Source Artifacts](#source-artifacts)
- [Fixed Sizing Basis](#fixed-sizing-basis)
- [Trade Knobs](#trade-knobs)
- [Equations](#equations)
- [Pain Scoring Method](#pain-scoring-method)
- [Case Family A: Lower RPM With Same Tip Speed](#case-family-a-lower-rpm-with-same-tip-speed)
- [Case Family B: Lower RPM With Same Diameter](#case-family-b-lower-rpm-with-same-diameter)
- [Case Family C: More Parallel Running Compressors](#case-family-c-more-parallel-running-compressors)
- [Pain Score Summary](#pain-score-summary)
- [Parametric Sweep](#parametric-sweep)
- [0.70 Meter Stage Count Pain Chart](#070-meter-stage-count-pain-chart)
- [Rotor Stored Energy And Critical-Speed Placeholder](#rotor-stored-energy-and-critical-speed-placeholder)
- [Motor-Generator Placeholder](#motor-generator-placeholder)
- [Electrical Drive Industry Feasibility Update](#electrical-drive-industry-feasibility-update)
- [Public Motor Feasibility Update](#public-motor-feasibility-update)
- [Architecture A Vs B Recommendation Update](#architecture-a-vs-b-recommendation-update)
- [Option B Physical Geometry Update](#option-b-physical-geometry-update)
- [Option B Mean-Line And Blade-CAD Readiness Update](#option-b-mean-line-and-blade-cad-readiness-update)
- [Option B Revised Aero Geometry Update](#option-b-revised-aero-geometry-update)
- [Option B Conceptual CAD Bridge Update](#option-b-conceptual-cad-bridge-update)
- [Option B Assembly Architecture Update](#option-b-assembly-architecture-update)
- [Turbine-Driven Contingency Update](#turbine-driven-contingency-update)
- [Compressor Map Placeholder](#compressor-map-placeholder)
- [Running Compressor Architecture Comparison](#running-compressor-architecture-comparison)
- [Least-Painful Region](#least-painful-region)
- [Updated Recommendation](#updated-recommendation)
- [Completed Follow-On Artifacts](#completed-follow-on-artifacts)
- [Remaining Calculation Steps](#remaining-calculation-steps)

## Purpose

This report turns the first-pass Brayton helium compressor sizing into a trade-space "pain chart." The goal is to compare how the machine gets harder when rotating speed, diameter, stage count, torque, or parallel compressor count changes.

This is a public-safe conceptual engineering artifact. It is not a build-ready compressor design, pressure map, rotor design, blade design, bearing design, motor design, safety case, procurement package, or construction package.

## Source Artifacts

- `TF-CALC-000001`: `calculations/compressor/brayton-compressor-first-pass.md`
- `TF-SPEC-000006`: `systems/civilization-engine/specifications/brayton-loop-spec.md`
- `TF-SPEC-000003`: `systems/civilization-engine/specifications/safety-boundaries.md`
- `TF-SPEC-000004`: `systems/civilization-engine/specifications/legal-export-control-notes.md`
- `TF-CALC-000010`: `calculations/compressor/brayton-compressor-electric-drive-industry-feasibility.md`
- `TF-CALC-000012`: `calculations/compressor/brayton-compressor-motor-public-feasibility.md`
- `TF-CALC-000013`: `calculations/compressor/brayton-compressor-architecture-a-vs-b-recommendation.md`
- `TF-CALC-000019`: `calculations/compressor/brayton-compressor-option-b-physical-geometry.md`
- `TF-CALC-000022`: `calculations/compressor/brayton-compressor-option-b-meanline-velocity-triangles.md`
- `TF-CALC-000025`: `calculations/compressor/brayton-compressor-option-b-revised-aero-geometry.md`
- `TF-CALC-000026`: `calculations/compressor/brayton-compressor-assembly-architecture.md`
- `TF-CADREC-000001`: `cad-recipes/compressor/option-b-revised-aero.recipe.json`

## Fixed Sizing Basis

The trade chart starts from the first-pass full-loop compressor case:

| Quantity | Value |
| --- | ---: |
| Full heat-source interface | `2 GWth` |
| Working fluid | `helium` |
| Running compressors | `4` |
| Standby compressors | `2` |
| Total installed compressor trains | `6` |
| Compressor inlet pressure | `3.75 MPa` |
| Compressor inlet temperature | `325 K` |
| Pressure ratio | `2.0` |
| Compressor discharge pressure | `7.5 MPa` |
| Compressor discharge temperature estimate | `446 K` |
| Total loop helium mass flow | `550 kg/s` |
| Mass flow per running compressor | `138 kg/s` |
| Inlet helium density, ideal gas | `5.56 kg/m3` |
| Inlet volumetric flow per compressor | `24.8 m3/s` |
| Specific compressor work | `0.630 MJ/kg` |
| Power per running compressor | `86.7 MWe` |
| Power for four running compressors | `347 MWe` |

## Trade Knobs

The main compressor design knobs are coupled:

- Lower RPM reduces high-speed rotor and bearing pain, but increases torque for the same power.
- Larger diameter restores tip speed at lower RPM, but increases casing, rotor mass, pressure-boundary size, containment envelope, and packaging pain.
- More stages restore total pressure rise at lower tip speed, but increase length, leakage paths, losses, surge-control complexity, and maintenance pain.
- More parallel running compressors reduce per-machine mass flow and power, but increase valves, motors, controllers, isolation logic, footprint, and cost.
- Higher inlet density reduces volumetric flow and machine size, but changes pressure-boundary and cycle assumptions.

## Equations

Tip speed:

```text
U = pi * D_tip * RPM / 60
```

Stage work estimate:

```text
delta_h_stage = psi * U^2
```

Stage count estimate:

```text
N_stages = w_c / delta_h_stage
```

Annulus area:

```text
A = pi / 4 * (D_tip^2 - D_hub^2)
```

Axial velocity:

```text
V_axial = V_dot / A
```

Flow coefficient:

```text
phi = V_axial / U
```

Shaft torque:

```text
torque = power / omega
omega = 2 * pi * RPM / 60
```

## Pain Scoring Method

Pain scores are first-pass qualitative scores:

| Score | Meaning |
| ---: | --- |
| `1` | Low pain for this conceptual phase |
| `2` | Manageable pain |
| `3` | Moderate design attention required |
| `4` | High pain, likely a major design driver |
| `5` | Severe pain, likely unacceptable without a strong reason |

Scored dimensions:

- Rotor speed and bearing risk.
- Shaft torque and coupling/motor risk.
- Diameter and casing/package risk.
- Stage count and machine length risk.
- Aerodynamic risk from axial velocity and flow coefficient.
- Controls and surge complexity.
- Maintenance and manufacturability.

The numeric total is not a validated optimizer. It is a decision aid for comparing concepts and identifying where pain moves when one design variable changes.

## Case Family A: Lower RPM With Same Tip Speed

This family preserves `U = 400 m/s` so the stage count remains about `10`. Lower RPM is achieved by increasing tip diameter.

Assumptions:

```text
Tip speed U = 400 m/s
Hub-to-tip diameter ratio = 0.65
Stage loading coefficient psi = 0.40
```

| Case | RPM | Tip Diameter | Hub Diameter | Axial Velocity | Flow Coefficient | Stage Count | Shaft Torque |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A1 compact baseline | `10,900` | `0.70 m` | `0.456 m` | `111 m/s` | `0.28` | `10` | `75.9 kN-m` |
| A2 high-speed relaxed | `9,000` | `0.85 m` | `0.552 m` | `75.8 m/s` | `0.19` | `10` | `91.9 kN-m` |
| A3 medium-speed | `7,500` | `1.02 m` | `0.662 m` | `52.6 m/s` | `0.13` | `10` | `110 kN-m` |
| A4 low-speed large | `5,500` | `1.39 m` | `0.903 m` | `28.3 m/s` | `0.07` | `10` | `151 kN-m` |
| A5 very-low-speed large | `3,600` | `2.12 m` | `1.38 m` | `12.1 m/s` | `0.03` | `10` | `230 kN-m` |

Interpretation:

- The `9,000-10,900 RPM` range keeps diameter compact and stage count reasonable.
- The `7,500 RPM` case is still plausible, but diameter and torque are noticeably larger.
- The `5,500 RPM` and `3,600 RPM` cases avoid high RPM but create large-diameter, high-torque machines with low flow coefficient.

## Case Family B: Lower RPM With Same Diameter

This family keeps `D_tip = 0.70 m`. Lower RPM reduces tip speed, so each stage does less work and the stage count increases.

Assumptions:

```text
Tip diameter = 0.70 m
Hub-to-tip diameter ratio = 0.65
Stage loading coefficient psi = 0.40
```

| Case | RPM | Tip Speed | Axial Velocity | Flow Coefficient | Stage Count | Shaft Torque |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| B1 compact baseline | `10,900` | `400 m/s` | `111 m/s` | `0.28` | `10` | `75.9 kN-m` |
| B2 same diameter slower | `9,000` | `330 m/s` | `111 m/s` | `0.34` | `15` | `91.9 kN-m` |
| B3 same diameter medium | `7,500` | `275 m/s` | `111 m/s` | `0.41` | `21` | `110 kN-m` |
| B4 same diameter low | `5,500` | `202 m/s` | `111 m/s` | `0.55` | `39` | `151 kN-m` |
| B5 same diameter very low | `3,600` | `132 m/s` | `111 m/s` | `0.84` | `91` | `230 kN-m` |

Interpretation:

- Keeping the tight `0.70 m` envelope while lowering RPM quickly turns into a stage-count problem.
- `9,000 RPM` may still be reasonable at about `15` stages.
- `7,500 RPM` is possible as a long-machine concept, but starts to carry serious length, leakage, and control pain.
- `5,500 RPM` and below are poor fits for a single compact `0.70 m` axial compressor under this simplified model.

## Case Family C: More Parallel Running Compressors

This family keeps the compact `0.70 m`, `10,900 RPM`, `10-stage` basis, but splits the total `550 kg/s` loop flow across more running compressors.

| Running Compressors | Mass Flow Per Compressor | Power Per Compressor | Inlet Volumetric Flow | Axial Velocity | Flow Coefficient | Shaft Torque |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `4` | `138 kg/s` | `86.7 MWe` | `24.8 m3/s` | `111 m/s` | `0.28` | `75.9 kN-m` |
| `6` | `91.7 kg/s` | `57.8 MWe` | `16.5 m3/s` | `74.3 m/s` | `0.19` | `50.6 kN-m` |
| `8` | `68.8 kg/s` | `43.3 MWe` | `12.4 m3/s` | `55.7 m/s` | `0.14` | `38.0 kN-m` |

Interpretation:

- More running compressors reduce per-machine power, torque, and flow pain.
- The plant pays back that savings with more pressure-boundary penetrations, isolation valves, motors, controllers, control modes, maintenance points, and footprint.
- This option should be compared before locking compressor train count, because it may be the cleanest way to keep individual machines in a comfortable envelope.

## Pain Score Summary

### Same Tip Speed Family

| Case | Rotor/Bearing | Torque | Diameter/Package | Stage Length | Aero | Controls | Maintenance | Total Pain |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A1 `10,900 RPM`, `0.70 m`, `10` stages | `4` | `2` | `1` | `2` | `2` | `3` | `3` | `17` |
| A2 `9,000 RPM`, `0.85 m`, `10` stages | `3` | `2` | `2` | `2` | `2` | `3` | `3` | `17` |
| A3 `7,500 RPM`, `1.02 m`, `10` stages | `3` | `3` | `2` | `2` | `3` | `3` | `3` | `19` |
| A4 `5,500 RPM`, `1.39 m`, `10` stages | `2` | `4` | `4` | `2` | `4` | `3` | `4` | `23` |
| A5 `3,600 RPM`, `2.12 m`, `10` stages | `1` | `5` | `5` | `2` | `5` | `4` | `5` | `27` |

### Same Diameter Family

| Case | Rotor/Bearing | Torque | Diameter/Package | Stage Length | Aero | Controls | Maintenance | Total Pain |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| B1 `10,900 RPM`, `0.70 m`, `10` stages | `4` | `2` | `1` | `2` | `2` | `3` | `3` | `17` |
| B2 `9,000 RPM`, `0.70 m`, `15` stages | `3` | `2` | `1` | `3` | `3` | `3` | `3` | `18` |
| B3 `7,500 RPM`, `0.70 m`, `21` stages | `2` | `3` | `1` | `4` | `4` | `4` | `4` | `22` |
| B4 `5,500 RPM`, `0.70 m`, `39` stages | `2` | `4` | `1` | `5` | `5` | `5` | `5` | `27` |
| B5 `3,600 RPM`, `0.70 m`, `91` stages | `1` | `5` | `1` | `5` | `5` | `5` | `5` | `27` |

### Parallel Compressor Family

| Case | Rotor/Bearing | Torque | Diameter/Package | Stage Length | Aero | Controls | Maintenance | Total Pain |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| C1 `4` running compressors | `4` | `2` | `1` | `2` | `2` | `3` | `3` | `17` |
| C2 `6` running compressors | `4` | `1` | `1` | `2` | `2` | `4` | `4` | `18` |
| C3 `8` running compressors | `4` | `1` | `1` | `2` | `3` | `5` | `5` | `21` |

## Parametric Sweep

This sweep evaluates the next compressor sizing knobs: RPM, tip diameter, stage loading coefficient, hub-to-tip diameter ratio, and resulting stage count.

The sweep keeps the first-pass per-compressor basis constant:

```text
Mass flow: 138 kg/s
Inlet volumetric flow: 24.8 m3/s
Specific work: 0.630 MJ/kg
Power: 86.7 MWe
```

### Speed And Diameter Sweep

This table holds `psi = 0.40` and hub-to-tip ratio `0.65`.

| Case | RPM | Tip Diameter | Tip Speed | Annulus Area | Axial Velocity | Flow Coefficient | Stage Count | Shaft Torque |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| S1 compact baseline | `10,900` | `0.70 m` | `400 m/s` | `0.222 m2` | `111 m/s` | `0.28` | `10` | `75.9 kN-m` |
| S2 same diameter, slower | `9,000` | `0.70 m` | `330 m/s` | `0.222 m2` | `111 m/s` | `0.34` | `15` | `91.9 kN-m` |
| S3 larger diameter, slower | `9,000` | `0.85 m` | `401 m/s` | `0.328 m2` | `75.6 m/s` | `0.19` | `10` | `91.9 kN-m` |
| S4 medium speed, compact-ish | `7,500` | `0.85 m` | `334 m/s` | `0.328 m2` | `75.6 m/s` | `0.23` | `15` | `110 kN-m` |
| S5 medium speed, larger | `7,500` | `1.02 m` | `401 m/s` | `0.472 m2` | `52.5 m/s` | `0.13` | `10` | `110 kN-m` |
| S6 low speed, large | `5,500` | `1.39 m` | `400 m/s` | `0.876 m2` | `28.3 m/s` | `0.07` | `10` | `151 kN-m` |

Interpretation:

- `9,000 RPM` can be made reasonable in two different ways: keep `0.70 m` and accept about `15` stages, or grow to about `0.85 m` and keep about `10` stages.
- `7,500 RPM` starts to look like either a longer compact machine or a larger low-flow-coefficient machine.
- `5,500 RPM` is no longer a tight compressor; it is mainly a large-diameter, high-torque packaging problem.

### Stage Loading Sweep

This table holds tip speed near `400 m/s` and varies stage loading coefficient.

| Stage Loading `psi` | Stage Work | Estimated Stage Count | Interpretation |
| ---: | ---: | ---: | --- |
| `0.35` | `56.0 kJ/kg-stage` | `12` | Lower aerodynamic loading, longer machine. |
| `0.40` | `64.0 kJ/kg-stage` | `10` | Current balanced placeholder. |
| `0.45` | `72.0 kJ/kg-stage` | `9` | Shorter machine, higher aerodynamic loading risk. |

The preferred placeholder remains `psi = 0.40` until a compressor map and efficiency curve exist.

### Hub-To-Tip Ratio Sweep

This table holds `10,900 RPM`, `0.70 m` tip diameter, and `400 m/s` tip speed.

| Hub-To-Tip Ratio | Hub Diameter | Annulus Area | Axial Velocity | Flow Coefficient | Interpretation |
| ---: | ---: | ---: | ---: | ---: | --- |
| `0.60` | `0.420 m` | `0.246 m2` | `101 m/s` | `0.25` | More flow area, larger blade span. |
| `0.65` | `0.455 m` | `0.222 m2` | `111 m/s` | `0.28` | Current balanced placeholder. |
| `0.70` | `0.490 m` | `0.196 m2` | `126 m/s` | `0.32` | Shorter blade span, higher axial velocity. |

The preferred placeholder remains hub-to-tip ratio `0.65` until rotor dynamics, blade stress, and manufacturability are modeled.

## 0.70 Meter Stage Count Pain Chart

This section evaluates the user's requested fixed-envelope case:

```text
Tip diameter: 0.70 m
Hub-to-tip diameter ratio: 0.65
Annulus area: 0.222 m2
Axial inlet velocity: 111 m/s
Specific compressor work: 0.630 MJ/kg
Stage loading coefficient: 0.40
Power per compressor: 86.7 MWe
```

The stage count is varied from `10` to `15`. For each stage count, the required tip speed and RPM are calculated from:

```text
U = sqrt(w_c / (psi * N_stages))
RPM = 60 * U / (pi * D_tip)
```

### 10-15 Stage Fixed-Diameter Sweep

| Stage Count | Tip Speed | RPM | Shaft Torque | Flow Coefficient | Stage Pressure Ratio | Tip Mach Placeholder | Rotor/Stator Row Count | Relative Active Length |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `10` | `397 m/s` | `10,828` | `76.4 kN-m` | `0.28` | `1.072` | `0.37` | `20` | `1.00x` |
| `11` | `378 m/s` | `10,324` | `80.2 kN-m` | `0.29` | `1.065` | `0.36` | `22` | `1.10x` |
| `12` | `362 m/s` | `9,885` | `83.7 kN-m` | `0.31` | `1.059` | `0.34` | `24` | `1.20x` |
| `13` | `348 m/s` | `9,497` | `87.1 kN-m` | `0.32` | `1.055` | `0.33` | `26` | `1.30x` |
| `14` | `335 m/s` | `9,151` | `90.4 kN-m` | `0.33` | `1.051` | `0.32` | `28` | `1.40x` |
| `15` | `324 m/s` | `8,841` | `93.6 kN-m` | `0.34` | `1.047` | `0.31` | `30` | `1.50x` |

Interpretation:

- `10` stages gives the shortest machine but highest rotor speed.
- `12-13` stages are the first sweet spot at `0.70 m`: speed falls below `10,000 RPM` while the machine is only `20-30%` longer than the 10-stage baseline.
- `15` stages gets close to `8,800 RPM`, but torque and length both rise; this is acceptable as a same-envelope fallback, not the first-choice design point.
- Flow coefficient rises as RPM falls because the annulus area is fixed; the values remain plausible placeholders across `10-15` stages but need a compressor map before approval.

### 10-15 Stage Pain Scores

This pain chart only scores full-scale plant design factors. Scale-model difficulty is intentionally excluded.

| Stage Count | Rotor/Bearing | Torque | Diameter/Package | Stage Length | Aero | Controls | Maintenance | Total Pain |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `10` | `4` | `2` | `1` | `2` | `2` | `3` | `3` | `17` |
| `11` | `4` | `2` | `1` | `2` | `2` | `3` | `3` | `17` |
| `12` | `3` | `2` | `1` | `2` | `2` | `3` | `3` | `16` |
| `13` | `3` | `3` | `1` | `3` | `3` | `3` | `3` | `19` |
| `14` | `3` | `3` | `1` | `3` | `3` | `3` | `4` | `20` |
| `15` | `3` | `3` | `1` | `3` | `3` | `3` | `4` | `20` |

Stage-count trade finding:

```text
Lowest calculated same-envelope pain score: 12 stages, about 9,900 RPM
Selected same-envelope design point: 10 stages, about 10,900 RPM
Lowest-speed same-envelope fallback: 15 stages, about 8,840 RPM
```

The `12-stage`, `0.70 m` case remains useful trade-space context because it reduces speed without paying the full length penalty of `15` stages. The selected design point is the `10-stage`, `0.70 m`, `10,900 RPM` compact baseline because it keeps the compressor shortest and avoids adding stages before rotor dynamics, map shape, losses, and maintainability are modeled.

## Rotor Stored Energy And Critical-Speed Placeholder

Rotor stored energy needs a later rotor model, but the trade-space can carry a simple placeholder:

```text
I = m_rotor * r_g^2
E_rotor = 0.5 * I * omega^2
omega = 2 * pi * RPM / 60
```

Where:

- `m_rotor` is an effective rotating mass placeholder.
- `r_g` is an effective radius of gyration placeholder.
- The values below are not final shaft, disk, blade, coupling, or motor rotor designs.

| Case | RPM | Tip Diameter | Effective Rotor Mass | Radius Of Gyration | Effective Inertia | Stored Energy |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| R1 compact light placeholder | `10,900` | `0.70 m` | `3,000 kg` | `0.25 m` | `188 kg-m2` | `122 MJ` |
| R2 compact medium placeholder | `10,900` | `0.70 m` | `6,000 kg` | `0.25 m` | `375 kg-m2` | `244 MJ` |
| R3 compact heavy placeholder | `10,900` | `0.70 m` | `10,000 kg` | `0.25 m` | `625 kg-m2` | `407 MJ` |
| R4 relaxed speed larger diameter | `9,000` | `0.85 m` | `6,000 kg` | `0.30 m` | `540 kg-m2` | `240 MJ` |
| R5 medium speed larger diameter | `7,500` | `1.02 m` | `8,000 kg` | `0.36 m` | `1,037 kg-m2` | `320 MJ` |

Interpretation:

- Lower RPM does not automatically reduce stored-energy pain if the rotor becomes larger and heavier.
- The compact `10,900 RPM` case may have high speed but can remain competitive on stored energy if rotor mass and radius of gyration stay controlled.
- Stored energy is a design-driver flag for containment, touchdown bearings, overspeed protection, and safe shutdown logic.

Critical-speed placeholder:

```text
Operating speed must not be treated as acceptable until a rotor-dynamic model defines the first bending mode, bearing stiffness/damping, separation margins, and run-up/run-down transient behavior.
```

For the next design gate, require one of the following:

- A subcritical rotor with the first critical speed above the operating band by a defined margin.
- A supercritical rotor with controlled critical-speed crossings and documented damping margins.
- No critical speed inside the normal operating range or expected trip/coastdown dwell range without explicit review.

## Motor-Generator Placeholder

The compressor drive model needs torque, voltage, current, cooling, and power-electronics assumptions. This placeholder only estimates shaft torque and line current.

Assumptions:

```text
Power factor: 0.95
Motor efficiency: 0.98
Three-phase current = P / (sqrt(3) * V_line * PF * eta_motor)
```

### Per-Compressor Current Estimate

| Per-Compressor Power | Current At `13.8 kV` | Current At `34.5 kV` | Current At `69 kV` |
| ---: | ---: | ---: | ---: |
| `86.7 MWe` | `3.90 kA` | `1.56 kA` | `0.78 kA` |
| `57.8 MWe` | `2.60 kA` | `1.04 kA` | `0.52 kA` |
| `43.3 MWe` | `1.95 kA` | `0.78 kA` | `0.39 kA` |

Drive interpretation:

- `13.8 kV` is possible as a placeholder but produces high current at the `86.7 MWe` machine size.
- `34.5 kV` should be treated as plant bus / drive input voltage, not as the default motor terminal voltage.
- `69 kV` reduces current but increases insulation, switchgear, packaging, and safety-interface pain.
- Variable-speed drive or motor-generator topology must be defined before motor current is treated as a design value.

## Electrical Drive Industry Feasibility Update

`TF-CALC-000010` adds the electrical-drive industry feasibility screen that was missing from the original pain chart.

Updated electrical finding:

```text
The selected 0.70 m, 10-stage, 10,900 RPM compressor is not electrically impossible, but it is a high-risk custom drive point.
```

| Compressor Path | Electrical Drive Pain | Compressor Pain |
| --- | --- | --- |
| `0.70 m`, `10` stages, `10,900 RPM` | Requires about `181.7 Hz` at `~87 MW`; narrow high-power/high-frequency direct-drive lane. | Lowest diameter and shortest compressor. |
| `0.85 m`, `10` stages, `9,000 RPM` | Requires about `150 Hz`; easier than selected case but still engineered high-power territory. | Larger diameter and higher torque. |
| `~1.06 m`, `10` stages, `7,200 RPM` | Lands at `120 Hz`; broader high-power drive frequency target. | Larger casing and about `115 kN-m` torque. |
| `3,600 RPM` motor with gearbox | Electrically conventional. | Gearbox or very large direct compressor becomes critical mechanical risk. |
| More running trains | Reduces per-train MW/MVA and current. | More installed equipment, controls, valves, and standby logic. |

Design rule:

```text
Compressor speed, diameter, stage count, and running-train count shall be screened against drive MW/MVA, motor voltage, output frequency, current, topology, and vendor feasibility.
```

## Public Motor Feasibility Update

`TF-CALC-000012` extends the drive feasibility screen into the motor itself.

Updated motor finding:

```text
8 running + 2 standby helps drive current, but it does not fully solve the public motor problem at 10,900 RPM.
```

| Architecture / Path | Motor Pain | Why |
| --- | --- | --- |
| `4 running + 2 standby`, `10,900 RPM` | severe | `86.7 MW` at `10,900 RPM`; public non-severe motor match not found. |
| `8 running + 2 standby`, `10,900 RPM` | high | `43.4 MW` at `10,900 RPM`; still near/above public high-speed motor comfort. |
| `12 running + 2 standby`, `10,900 RPM` | moderate-high | `28.9 MW` at `10,900 RPM`; likely still custom. |
| `18 running + 2 standby`, `10,900 RPM` | not severe | `19.3 MW` per train; enters public high-speed compressor motor class. |
| Fewer trains near `6,500-7,200 RPM` | much better motor fit | Public high-power motors exist in this lower speed band; compressor gets larger. |

Motor-first design rule:

```text
Do not claim the architecture is electrically solved until both the drive and the motor fit public or vendor-confirmed envelopes.
```

## Architecture A Vs B Recommendation Update

`TF-CALC-000013` compares the two motor-first architecture paths directly.

| Path | Result | Reason |
| --- | --- | --- |
| Option A: many high-speed trains | Do not select as next baseline. | `18 running + 2 standby` makes each motor public-comfortable at about `19.3 MW`, but creates `20` installed compressors and drives the old `0.70 m` axial flow coefficient down to about `0.06`. |
| Option B: fewer lower-speed trains | Select for next baseline. | A `6 running + 2 standby`, `6,500 RPM`, `0.78-0.85 m` corridor keeps installed trains manageable and moves the motors into the public high-power, lower-speed range. |

Recommended next architecture corridor:

```text
6 running + 2 standby compressors
6,500 RPM
0.78-0.85 m tip diameter
19-23 stages
57.8 MW per running compressor
91.7 kg/s per running compressor
108.3 Hz on a 2-pole motor
```

This supersedes the earlier compact-mechanical preference for `10,900 RPM` as the next baseline. The compact `10,900 RPM`, `0.70 m`, `10` stage compressor remains a documented reference case, but not the recommended next electrical-first baseline.

## Option B Physical Geometry Update

`TF-CALC-000019` refines the `0.78-0.85 m`, `19-23` stage Option B corridor into a single physical geometry package.

| Field | Selected Option B Geometry |
| --- | ---: |
| Running + standby compressor architecture | `6 + 2` |
| Compressor speed | `6,500 RPM` |
| Tip diameter | `0.825 m` |
| Hub diameter | `0.536 m` |
| Mean diameter | `0.681 m` |
| Stage count | `20 axial stages` |
| Flow coefficient | `0.19` |
| Rotor blades per row | `56` |
| Stator vanes per row | `58` |
| Total aerodynamic airfoils | `2,280` |
| Active aerodynamic stack | `2.17 m` |
| Rotor assembly envelope | `3.25 m` |
| Casing bore | `0.828 m` |
| Casing OD | `1.16 m` |
| Casing length | `3.95 m` |

This now becomes the geometry-first baseline for blade, rotor-dynamic, casing, map, and motor-generator follow-on work. The old `0.70 m`, `10` stage compressor remains a compact reference case only.

## Option B Mean-Line And Blade-CAD Readiness Update

`TF-CALC-000022` closes the first mean-line and velocity-triangle layer that was missing before 3D blade design.

| Field | Result |
| --- | --- |
| Stage-by-stage annulus | Hub diameter must increase from about `0.536 m` at inlet to about `0.641 m` at exit if the current low axial velocity is retained. |
| Velocity triangles | Current `20` stage geometry has excessive turning and poor de Haller ratios. |
| Worst rotor de Haller | `0.30` |
| Worst stator de Haller | `0.34` |
| Mach screen | Comfortable; maximum screened Mach about `0.23`. |
| Forcing placeholder | `56` rotor blades and `58` stator vanes give about `6.07 kHz` and `6.28 kHz` blade/vane passing families. |
| Clearance placeholder | Cold radial tip clearance should move from `1.6 mm` to about `2.5 mm` for schematic CAD until a rotor/casing growth model exists. |
| CAD decision | Envelope and annulus skeleton CAD are allowed; real 3D blade CAD is not ready. |

Updated pain-chart rule:

```text
The motor-friendly Option B architecture remains preferred, but the 0.825 m / 20-stage aero package must be revised before real blade CAD.
```

Recommended next aero direction:

```text
Keep 6,500 RPM and 6 running + 2 standby.
Revise toward 30-35 stages.
Increase axial velocity toward 95-110 m/s.
Use a tighter inlet annulus, roughly 0.80-0.85 hub-to-tip ratio.
Do not generate real 3D blade solids until the revised mean-line passes the loading screen.
```

## Option B Revised Aero Geometry Update

`TF-CALC-000025` performs the requested detailed aero geometry pass in the `30-35` stage region while keeping the motor-friendly `6,500 RPM` architecture.

| Field | Revised Option B Aero Baseline |
| --- | ---: |
| Running + standby architecture | `6 + 2` |
| Compressor speed | `6,500 RPM` |
| Tip diameter | `0.825 m` |
| Stage count | `32` |
| Axial velocity | `110 m/s` |
| Inlet hub diameter | `0.700 m` |
| Exit hub diameter | `0.741 m` |
| Inlet hub-to-tip | `0.848` |
| Exit hub-to-tip | `0.899` |
| Rotor blades per row | `64` |
| Stator vanes per row | `66` |
| Total aerodynamic airfoils | `4,160` |
| Active aerodynamic stack | `3.47 m` |
| Rotor assembly envelope | `4.62 m` |
| Casing length | `5.62 m` |
| Worst rotor de Haller | `0.70` |
| Worst stator de Haller | `0.71` |
| Max screened Mach | `0.23` |

CAD gate update:

```text
Non-build conceptual 3D blade surface CAD may begin from the 32-stage aero baseline.
Build-ready blade CAD remains blocked pending map/CFD/FEA, rotor dynamics, casing clearance, and material/inspection work.
```

## Option B Conceptual CAD Bridge Update

`TF-CADREC-000001` creates the first public-domain conceptual CAD recipe for the revised Option B compressor package. It preserves the `32` stage aero basis from `TF-CALC-000025`, but uses the existing SolidWorks bridge only for what it currently supports: a representative axial-compressor rotor/blade assembly.

Representative bridge request:

| Field | Value |
| --- | ---: |
| Request path | `cad-recipes/compressor/option-b-stage-01-solidworks-request.json` |
| Stage index | `1` |
| Blade count | `64` |
| Hub radius | `350.0 mm` |
| Tip radius | `412.5 mm` |
| Root / tip chord | `50.0 / 43.0 mm` |
| Root / tip stagger | `53.3 / 58.2 deg` |
| Tip clearance | `2.5 mm` |

The recovered SolidWorks bridge run succeeded after restoring local .NET SDK `6.0.428` and rebuilding the driver. It generated a representative rotor part, blade part, rotor assembly, Parasolid, STL, design justification, driver result JSON, and `CAD_learning_notes.md`.

Bridge-derived values:

| Field | Value |
| --- | ---: |
| Blade pitch at mean radius | `37.429 mm` |
| Mean chord | `46.5 mm` |
| Solidity estimate | `1.242` |
| Twist | `4.9 deg` |

Warnings to carry into the next bridge pass:

- Blade root fillet was skipped because SolidWorks `FeatureFillet3` returned null.
- Parasolid export fell back from `Extension.SaveAs` to `SaveAs3` after a COM type mismatch.
- V1 bridge output is a representative rotor row, not a full `32` stage compressor, stator system, casing, seals, or train assembly.

Visual review of that first generated assembly found that the CAD run did not prove fit. The bridge did not mate blade roots into sockets, did not name components by stage / row / blade index, did not run interference detection, and used the full `108.3 mm` stage pitch as rotor hub thickness. That run is therefore treated as a bridge learning run, not clean CAD.

Round 2 created `cad-recipes/compressor/round-02/option-b-stage-01-rowfit-solidworks-request.json` with `45.0 mm` rotor-row thickness, deterministic component naming in the driver, and a generated placement validation report:

```text
calculation reports/TurboForge_Option_B_Compressor_Stage_01_RowFit_V2_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md
```

The analytical row-fit checks passed: socket opening / hub pitch `0.626`, blade dovetail base `20 mm` inside `21.5 mm` socket opening, row thickness / max airfoil axial envelope `1.369`, and cold radial tip clearance `2.5 mm`. However, SolidWorks could not create the lofted blade and the driver used simplified extruded blade fallback geometry. Round 2 is therefore `success-with-cad-quality-warnings`, not clean blade CAD.

Round 3 responds to the observed center-blade and blade-tightness problems. The driver now applies an explicit transform to every component, including blade `1`, and the validation report checks projected tangential blade envelope against pitch at root, mean, and tip. `cad-recipes/compressor/round-03/option-b-stage-01-pitchfit-solidworks-request.json` uses a placement-screen placeholder blade with smaller chord:

```text
Root / tip chord: 36 / 32 mm
Root / tip thickness: 5 / 3 mm
Rotor-row thickness: 35 mm
```

Round-3 pitch-fit results:

| Check | Value | Status |
| --- | ---: | --- |
| Root projected tangential envelope / hub pitch | `31.852 / 34.361 mm = 0.927` | `pass` |
| Mean projected tangential envelope / mean pitch | `30.355 / 37.429 mm = 0.811` | `pass` |
| Tip projected tangential envelope / tip pitch | `28.777 / 40.497 mm = 0.711` | `pass` |

Round 3 did not trigger blade loft fallback and is the current best placement-screen CAD run. It is still not true collision-cleared CAD because SolidWorks physical interference detection and blade-root mates are not implemented.

Round 3 is superseded as the current CAD path because it reduced blade chord to solve a manufacturability / assembly problem. The rule is now:

```text
Do not change compressor aero geometry to solve CAD manufacturability unless no construction method can solve it.
```

Round 31 uses integrated blisk construction instead of the separate dovetail blade / rotor interface, keeps the widened tip chord that closes the blade-tip helium reverse-leak line of sight, and adds a separate 1:10 printer-prep output:

| Field | Round-31 Integrated Blisk Value |
| --- | ---: |
| CAD request | `cad-recipes/compressor/round-31/option-b-stage-01-wide-tip-printprep-1-10-separate-prep-blisk-solidworks-request.json` |
| Blade count | `64` |
| Root / tip chord | `50.0 / 50.0 mm` |
| Mean chord | `50.0 mm` |
| Solidity estimate | `1.336` |
| Tip envelope / tip pitch | `44.339 / 40.497 mm = 1.095` |
| Construction | `temporary hub -> overbuilt blade loft -> root fillet attempt -> hub-removal cut -> major-radius circular OD trim -> copied blade bodies -> final hub boss in one part -> save full-scale aero part -> separate printer-prep copy -> 8 mm build-plate cut from +22.5 mm offset plane -> separate 1:10 printer part` |
| Dovetail blade/root interface | `removed` |
| Main aero saved-file check | `45 mm` Z width, no printer feature |
| Printer-prep surface-cut check | `39.901 mm` Z span after shaving the `45 mm` row from the offset surface |
| Printer-prep scale check | `82.618 mm` maximum body-box span after 1:10 scaling |

Round 31 generated the full-scale aero integrated blisk artifact, Parasolid, STL, design justification, CAD validation report, and a separate 1:10 3D-printer CAD/STL pair after an `8 mm` build-plate flat cut. Round 28 proved the 1:10 scaling path but placed the flat cut on Front Plane, which sliced the rotor row from the center. Round 30 moved the cut to an offset surface. Round 31 supersedes both by making the printer-prep cut only on a separate copied-body printer-prep document, leaving the saved main aero part uncut. Saved-file inspection showed the main part has one solid body, full `45 mm` Z width, and no printer feature; the printer output has a `3.99 mm` scaled Z span and `82.618 mm` max body-box span. It preserves the Round 24 improvement over Round 23: the prior `43 mm` tip chord left a visible triangular line-of-sight gap between blade tips, while the `50 mm` tip chord produces positive tip overlap in the projected tangential envelope. Manual SolidWorks reverse-engineering confirmed the ideal feature tree can use a true `CirPattern1`, but the COM creation path remained unreliable; copied bodies are accepted because the resulting conceptual geometry is equivalent for this stage. It remains conceptual / non-build until true SolidWorks interference detection, stator row, casing, interstage gaps, full `32` stage stack, dynamic growth, and solver-backed airfoil sections exist.

The remaining rotor-row CAD design is captured in `TF-CADREC-000002`, and the full conceptual rotor/stator stack is now built by `TF-CADREC-000003`. The stack request `cad-recipes/compressor/stack-assembly/option-b-32-stage-rotor-stator-stack-solidworks-request.json` produced `32` integrated-blisk rotor row parts, `32` lofted stator row parts, four 8-stage module subassemblies, and the top assembly `COMPRESSOR_OPTION_B_32_STAGE_ROTOR_STATOR_STACK.SLDASM`, with Parasolid and STL exports. The stators are no longer flat plates; each row uses a lofted seed vane with guide splines and copied-body circular generation.

The CAD architecture review added a stricter rollout policy. Integrated root fillets are `experimental` and excluded from full-stack rollout until edge-scoped and representative-stage validated. Stator support rings must be added after vane copies, not copied with the seed vane body. The compressor work is now packaged as draft reusable module `TF-MOD-000001` in `design-library/axial-compressor/`. This is still conceptual / non-build: no interference, CFD, FEA, rotor dynamics, casing growth, or manufacturing validation has been performed.

## Option B Assembly Architecture Update

`TF-CALC-000026` is the next real design pass after the conceptual stack build. It selects a horizontal split-casing or cartridge-style baseline and shifts the CAD target from visual rotor/stator stacking toward physical assembly functions.

First-pass assembly architecture:

| Topic | Selected Basis |
| --- | --- |
| Assembly orientation | horizontal split casing or removable cartridge |
| Rotor architecture | pre-balanced integrated blisk/drum modules on a central torque path |
| Torque path | `0.25 m` shaft/drum placeholder carrying `84.9 kN-m` nominal torque |
| Module interface | precision pilots plus bolted/curvic-style face coupling as the leading candidate |
| Stator architecture | outer carrier rings plus inner shrouds or diaphragms |
| Leakage control | rotor seal lands, interstage seal placeholders, casing/carrier bypass seals, and split-line seal strategy |
| Rotor/stator axial gap | calculated clearance stack-up, provisionally `15 mm` cold gap, not midpoint CAD placement |

Rejected or deferred directions:

- Do not default to a long spline shaft through many loose disks unless it beats piloted face-coupled modules on stress, fretting, service, balance, and axial positioning.
- Do not use keyed disks as the high-speed baseline.
- Do not treat outer stator rings alone as enough stator support; hub-side shrouds and seals are required to block helium bypass.
- Do not treat the current `54.15 mm` midpoint stator placement as an approved axial clearance rule.

This update makes the current SolidWorks stack explicitly incomplete for physical compressor architecture. The next CAD work should add torque-path bodies, rotor module pilots, stator carriers, inner shrouds, interstage seals, bearing/seal interfaces, casing split placeholders, and a row-by-row spacing table before cosmetic refinement.

The first representative physical CAD module now exists for stages `01-04`:

| Module Result | Value |
| --- | --- |
| Request | `cad-recipes/compressor/stack-assembly/option-b-stage-01-04-physical-module-solidworks-request.json` |
| Result | `cad-recipes/compressor/stack-assembly/option-b-stage-01-04-physical-module-build_result.json` |
| Native assembly | `CAD files/TurboForge_Option_B_Compressor_PhysicalModule_Stages01_04_V01/COMPRESSOR_OPTION_B_STAGE_01_04_PHYSICAL_ASSEMBLY_MODULE.SLDASM` |
| Rotor/stator row count | `4` rotor rows + `4` lofted stator rows |
| Physical placeholder part | `physical assembly/COMPRESSOR_OPTION_B_STAGE_01_04_PHYSICAL_ASSEMBLY_PLACEHOLDERS.SLDPRT` |
| Physical placeholders included | central torque path, module pilots, face-coupling placeholders, stator carrier sleeves, inner shrouds, rotor seal lands, stationary interstage seals |
| Axial spacing | `113.0 mm` pitch and `56.5 mm` rotor-stator offset, producing `15.0 mm` provisional cold gaps |
| Remaining CAD warning | optional high-radius casing/service marker ring extrusions were skipped after SolidWorks returned null |

This proves the driver can move beyond visual row stacking into representative physical assembly placeholders. It does not prove full-stack physical rollout, interference clearance, seal leakage, real curvic/Hirth coupling teeth, pressure casing, rotor dynamics, casing growth, CFD, FEA, or manufacturing readiness.

## Turbine-Driven Contingency Update

`TF-CALC-000024` reopens the high-RPM compressor question for turbine-driven architectures.

The Option B recommendation remains valid for the current commercial-electric compressor baseline because public motor and drive constraints make `57.8 MWe` at `6,500 RPM` easier than `43-87 MWe` at `10,900 RPM`. That logic does not mean lower RPM is better for the compressor itself.

| Architecture | First-Pass Result | Disposition |
| --- | --- | --- |
| Commercial-electric Option B | `6 running + 2 standby`, `6,500 RPM`, `57.8 MWe` per running compressor | Keep as the active baseline. |
| Turbine-electric compressor bus | About `354 MWe` compressor-bus load and about `359 MWe` dedicated turbine shaft power before margin | Explored and rejected; it still has motors, drives, bus faults, and turbine-generator trip burden. |
| Direct turbine-compressor drive | Compact `10,900 RPM`, `0.70 m`, `10` stage compressor can be reconsidered without the commercial high-speed motor as the gating item | Explored and rejected for the current path because the shaft-coupling, startup, bypass, overspeed, anti-surge, and trip-control burden is too large. |
| Startup / decay-flow compressors | `5-15%` minimum-flow placeholders screen at about `17-52 MWe` if scaled at full pressure-ratio work | Carry as a separate low-flow follow-on powered independently of the hot-side compressor turbine. |

Updated rule:

```text
Do not discard the compact 10,900 RPM compressor on compressor-aerodynamic grounds.
It was deprioritized for commercial electric-drive feasibility.
Turbine-driven compressor drive has now been explored and rejected for the current path.
```

## Compressor Map Placeholder

The next compressor map should use corrected speed, corrected flow, pressure ratio, and efficiency. Until then, use a normalized placeholder map.

Design point:

| Map Quantity | Placeholder |
| --- | ---: |
| Corrected speed | `100%` |
| Corrected mass flow | `100%` |
| Pressure ratio | `2.0` |
| Efficiency | `0.85` |
| Surge margin target | `>= 10-15%` |
| Choke boundary placeholder | `115-125%` corrected flow |
| Minimum controlled flow placeholder | `70%` corrected flow |

Operating-line placeholder:

| Operating Point | Corrected Speed | Corrected Flow | Pressure Ratio | Notes |
| --- | ---: | ---: | ---: | --- |
| Startup / low-flow protected | `50-70%` | `70-85%` | `1.2-1.5` | Requires bypass/anti-surge path. |
| Normal part load | `80-95%` | `85-100%` | `1.6-1.9` | Requires control schedule. |
| Full design | `100%` | `100%` | `2.0` | Current sizing basis. |
| Overspeed margin check | `105%` | `100-110%` | `2.0-2.1` | Not approved without rotor and map review. |

Required future map artifacts:

- Surge line.
- Choke line.
- Efficiency islands.
- Corrected speed lines.
- Operating line for startup, shutdown, part load, full load, and trip transients.
- Anti-surge valve and bypass sizing basis.

## Running Compressor Architecture Comparison

The original architecture uses `4` running compressors and `2` standby compressors. This comparison treats standby count as `+2` for each running-compressor architecture.

| Running Compressors | Installed Compressors With `+2` Standby | Mass Flow Per Running Compressor | Power Per Running Compressor | Axial Velocity At `0.70 m` | Flow Coefficient | Shaft Torque At `10,900 RPM` | Plant-Level Pain |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| `4` | `6` | `138 kg/s` | `86.7 MWe` | `111 m/s` | `0.28` | `75.9 kN-m` | Current baseline; fewer trains but larger machines. |
| `6` | `8` | `91.7 kg/s` | `57.8 MWe` | `74.3 m/s` | `0.19` | `50.6 kN-m` | Softer machines, more train-level complexity. |
| `8` | `10` | `68.8 kg/s` | `43.3 MWe` | `55.7 m/s` | `0.14` | `38.0 kN-m` | Comfortable machines, significant plant complexity. |

Interpretation:

- `4 running + 2 standby` was the selected compact-mechanical architecture before electrical and public motor feasibility were screened.
- `TF-CALC-000013` reopens train count because motor availability became a hard architecture constraint.
- `6 running + 2 standby` is now the recommended next architecture corridor for follow-on compressor geometry calculations.

## Least-Painful Region

The least-painful mechanical-only first-pass region was the compact high-speed axial compressor band:

```text
Preferred search band: 9,000-10,900 RPM
Tip diameter band: 0.70-0.85 m
Stage count band: 10-15 axial stages
Power per running compressor: about 86.7 MWe
Mass flow per running compressor: about 138 kg/s
```

Reasons:

- It avoids the very large casing and torque penalty of low-speed, same-tip-speed machines.
- It avoids the long-machine penalty of low-speed, same-diameter machines.
- It keeps the current `4 running + 2 standby` train count intact.
- It creates a tighter compressor package for the Brayton loop plant layout and pressure-boundary envelope.
- It keeps the next modeling step focused on real compressor concerns: rotor dynamics, bearing concept, motor-generator packaging, pressure map, surge margin, and cooling.

The current `10,900 RPM`, `0.70 m`, `10-stage` compressor remains a good compact mechanical reference case. After `TF-CALC-000010`, `TF-CALC-000012`, and `TF-CALC-000013`, it is no longer the recommended next electrical-first baseline.

## Updated Recommendation

Use this recommended candidate corridor in the next component specification pass:

| Candidate | RPM | Tip Diameter | Stage Count | Reason To Carry Forward |
| --- | ---: | ---: | ---: | --- |
| Recommended Option B aero baseline | `6,500` | `0.825 m` | `32` | First `30-35` stage revised aero point that passes the first de Haller screen while keeping motor-friendly speed. |
| Higher-margin Option B alternate | `6,500` | `0.825 m` | `35` | More loading margin, but longer active stack. |
| Superseded Option B physical baseline | `6,500` | `0.825 m` | `20` | Good package starting point, but failed the mean-line loading screen in `TF-CALC-000022`. |
| Compact mechanical reference | `10,900` | `0.70 m` | `10` | Shortest same-envelope machine, but severe at `~87 MW` per high-speed motor and only public-comfortable with about `18 running + 2 standby`. |

Retain these alternates only as trade-space context:

| Alternate | RPM | Tip Diameter | Stage Count | Use |
| --- | ---: | ---: | ---: | --- |
| Current train-count lower-speed alternate | `6,500` | `0.95 m` | `16` | Retains `4 running + 2 standby`, but keeps per-train current and torque high. |
| Shorter Option B alternate | `6,500` | `0.85 m` | `19` | Fewer stages than the `0.78 m` point, but lower flow coefficient. |
| 120 Hz drive-target alternate | `7,200` | `0.78 m` | `19` | Cleaner drive-frequency target, but less public motor comfort than `6,500 RPM`. |

The preferred search band remains:

```text
RPM: 6,500
Tip diameter: 0.825 m selected, 0.78-0.85 m corridor retained
Stage count: 32 selected, 35 retained as higher-margin alternate
Stage loading coefficient: 0.35-0.45
Inlet hub-to-tip diameter ratio: about 0.85
Motor terminal voltage target: 7.2-13.8 kV engineered package
Surge margin target: >= 10-15%
```

## Completed Follow-On Artifacts

The first follow-on artifacts from this trade-space are now:

| Serial | Artifact | Purpose |
| --- | --- | --- |
| `TF-SPEC-000007` | `systems/civilization-engine/specifications/electric-compressor-train-spec.md` | Component specification carrying forward compressor candidates. |
| `TF-CALC-000003` | `calculations/compressor/brayton-compressor-parametric-sweep-results.md` | Reproducible parametric sweep output generated from script. |
| `TF-CALC-000004` | `calculations/compressor/brayton-compressor-rotor-dynamic-placeholder.md` | Rotor stored-energy, critical-speed, bearing, and overspeed placeholders. |
| `TF-CALC-000005` | `calculations/compressor/brayton-compressor-motor-generator-placeholder.md` | Motor-generator voltage, current, topology, cooling, and trip placeholders. |
| `TF-CALC-000006` | `calculations/compressor/brayton-compressor-map-placeholder.md` | Normalized compressor-map, surge, choke, efficiency, and operating-line placeholders. |
| `TF-CALC-000010` | `calculations/compressor/brayton-compressor-electric-drive-industry-feasibility.md` | Electrical-drive industry feasibility screen. |
| `TF-CALC-000012` | `calculations/compressor/brayton-compressor-motor-public-feasibility.md` | Public motor feasibility screen. |
| `TF-CALC-000013` | `calculations/compressor/brayton-compressor-architecture-a-vs-b-recommendation.md` | A-vs-B architecture recommendation selecting the lower-speed Option B corridor. |
| `TF-CALC-000019` | `calculations/compressor/brayton-compressor-option-b-physical-geometry.md` | Option B physical geometry pass selecting the `0.825 m`, `20` stage compressor package. |
| `TF-CALC-000022` | `calculations/compressor/brayton-compressor-option-b-meanline-velocity-triangles.md` | Option B mean-line and velocity-triangle screen that blocks real blade CAD until the aero package is revised. |
| `TF-CALC-000024` | `calculations/compressor/brayton-compressor-turbine-electric-drive-contingency.md` | Rejected turbine-driven contingency screen comparing turbine-electric compressor power islands, direct turbine-compressor modules, and startup / decay-flow compressor placeholders. |
| `TF-CALC-000025` | `calculations/compressor/brayton-compressor-option-b-revised-aero-geometry.md` | Revised `32` stage Option B aero geometry passing the first loading screen and enabling non-build conceptual blade surface CAD. |
| `TF-CALC-000026` | `calculations/compressor/brayton-compressor-assembly-architecture.md` | First physical assembly architecture for torque path, rotor modules, stator carriers, axial gaps, seals, leakage control, and service sequence. |
| `TF-CADREC-000001` | `cad-recipes/compressor/option-b-revised-aero.recipe.json` | Conceptual SolidWorks bridge recipe for the public-domain Option B compressor representative rotor row. |
| `TF-CADREC-HIST-000001` | `cad-recipes/compressor/option-b-revised-aero.recipe.history/revision-a.md` | Recipe history and CAD boundary notes for the successful representative rotor-row bridge run. |

The sweep source script is `calculations/compressor/brayton_compressor_parametric_sweep.py`.

## Remaining Calculation Steps

The next safe baby steps after these artifacts are:

- Review and approve or revise `TF-SPEC-000007`.
- Replace placeholder rotor dynamics with a real rotor layout model.
- Replace normalized compressor-map placeholders with synthetic or vendor-cleared map data.
- Add a cycle-level efficiency update using the selected compressor candidate.
- Re-run compressor map, rotor-dynamic, casing clearance, and motor-generator artifacts for the revised `32` stage aero baseline.
- Review the stages `01-04` representative physical assembly module, fix the skipped casing/service marker placeholder path, then extend physical assembly features from `TF-CALC-000026` to a full `32` stage rollout only after representative clearance/body-role checks are accepted.
- Keep the compact `10,900 RPM`, `0.70 m`, `10` stage compressor as a mechanical reference only; the turbine-driven path is explored and rejected unless a new cycle or controls reason reopens it.
- Model startup, shutdown, trip, standby transition, and maintenance sequencing for the recommended `6 running + 2 standby` architecture.
