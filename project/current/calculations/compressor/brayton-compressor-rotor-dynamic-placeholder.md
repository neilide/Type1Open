# Brayton Compressor Rotor-Dynamic First-Pass Model

> **Record status: superseded for go-forward design.** Option B / single-motor-per-train baseline (TF-SPEC-000007). Active authority: **TF-SPEC-000009** — **6 installed / 4 running / 2 standby**, **17 stage cassettes**, **one embedded motor per stage**.


Serial: `TF-CALC-000004`
Status: ready-for-review
Source artifacts: `TF-SPEC-000007`, `TF-CALC-000002`, `TF-CALC-000003`

## Table Of Contents

- [Purpose](#purpose)
- [Boundary](#boundary)
- [Candidate Basis](#candidate-basis)
- [Placeholder Equations](#placeholder-equations)
- [Selected Rotor Material And Effective Mass Placeholder](#selected-rotor-material-and-effective-mass-placeholder)
- [Additive Manufacturing Rotor Mass Estimate](#additive-manufacturing-rotor-mass-estimate)
- [Rotor Energy Cases](#rotor-energy-cases)
- [Shaft And Bearing Closeout Values](#shaft-and-bearing-closeout-values)
- [Critical-Speed Placeholder](#critical-speed-placeholder)
- [Bearing Placeholder](#bearing-placeholder)
- [Overspeed Placeholder](#overspeed-placeholder)
- [Required Next Data](#required-next-data)
- [Finding](#finding)

## Purpose

This report closes the first rotor-dynamic calculation pass for the Brayton `ElectricCompressorTrain`.

It is a public-safe conceptual artifact. It does not approve rotor geometry, bearing sizing, blade design, material selection, overspeed protection, or a real compressor train.

## Boundary

The placeholder model may define:

- candidate operating speeds;
- effective rotor mass ranges;
- effective radius of gyration ranges;
- stored energy estimates;
- qualitative critical-speed rules;
- bearing stiffness and damping fields that must be defined later.

The placeholder model must not define build-ready rotor drawings, proprietary bearing data, controlled vendor data, or nuclear safety-class equipment details.

## Candidate Basis

| Candidate | Tip Diameter | Stage Count | Approximate RPM | Approximate Torque |
| --- | ---: | ---: | ---: | ---: |
| Selected compact baseline | `0.70 m` | `10` | `10,900 RPM` | `76 kN-m` |
| Same-envelope lower-speed alternate | `0.70 m` | `12` | `9,900 RPM` | `84 kN-m` |
| Relaxed-speed alternate | `0.85 m` | `10` | `9,000 RPM` | `92 kN-m` |
| Same-envelope fallback | `0.70 m` | `15` | `8,840 RPM` | `94 kN-m` |

## Placeholder Equations

Effective inertia:

```text
I = m_rotor * r_g^2
```

Rotor stored energy:

```text
E = 0.5 * I * omega^2
omega = 2 * pi * RPM / 60
```

Overspeed check placeholder:

```text
RPM_overspeed = RPM_operating * overspeed_factor
```

## Selected Rotor Material And Effective Mass Placeholder

The selected first-pass rotor placeholder for the active compressor design point is:

| Field | Selected Placeholder |
| --- | ---: |
| Compressor candidate | `0.70 m`, `10` stages, `10,900 RPM` |
| Primary rotating hardware material placeholder | `Ti-6Al-4V-equivalent titanium alloy` |
| Manufacturing placeholder | `additive-manufactured blisks/stages with internal ribs or lattice where structurally justified` |
| Effective rotor mass | `5,000 kg` |
| Effective radius of gyration | `0.24 m` |
| Effective inertia | `288 kg-m2` |
| Stored energy at operating speed | `188 MJ` |
| Stored energy at `105%` overspeed checkpoint | `207 MJ` |
| Stored energy at `110%` overspeed checkpoint | `227 MJ` |

The titanium-alloy placeholder is selected for this conceptual pass because the compressor temperature range is modest for turbomachinery and the lower density reduces rotating stress compared with a nickel-superalloy placeholder. A simple density-times-tip-speed-squared check gives an order-of-magnitude rotating stress indicator of about `709 MPa` for titanium alloy at `400 m/s`, compared with about `1,310 MPa` for a nickel-superalloy-density placeholder at the same tip speed.

This is not a final material selection. The material placeholder must be replaced or confirmed after stress, fatigue, fracture, helium compatibility, manufacturing, inspection, and vendor review.

## Additive Manufacturing Rotor Mass Estimate

Additive manufacturing changes the rotor mass estimate because the rotating stages do not need to be treated as solid-equivalent material. Blisks, blade roots, disk webs, and interstage features can use ribs, pockets, hollow sections, or lattice-like internal structure where stress paths justify it.

This does not make the rotor "light by default." The shaft, torque path, blade roots, disk rims, seals, couplings, balance features, inspection allowances, and overspeed margin still require conservative material.

First-pass mass breakdown:

| Rotor Portion | Conventional Placeholder | Additive-Manufactured Placeholder | Notes |
| --- | ---: | ---: | --- |
| Central shaft / drum / torque path | `2,200 kg` | `1,800 kg` | Limited reduction; torque and critical-speed behavior dominate. |
| Ten rotor stage blisks and blade rows | `2,500 kg` | `1,700 kg` | Main additive-manufacturing reduction opportunity. |
| Spacers, seal lands, tie features, balance stock | `800 kg` | `900 kg` | Some mass returns for interfaces and inspection margin. |
| Coupling, instrumentation, assembly margin | `500 kg` | `600 kg` | Kept conservative until package layout exists. |
| Total effective rotor mass | `6,000 kg` | `5,000 kg` | Selected additive-manufactured placeholder. |

Stored-energy comparison at `10,900 RPM`:

| Case | Effective Rotor Mass | Radius Of Gyration | Effective Inertia | Stored Energy | `105%` Overspeed Energy | `110%` Overspeed Energy |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Conservative solid/forged-style upper bound | `6,000 kg` | `0.25 m` | `375 kg-m2` | `244 MJ` | `269 MJ` | `296 MJ` |
| Selected additive-manufactured placeholder | `5,000 kg` | `0.24 m` | `288 kg-m2` | `188 MJ` | `207 MJ` | `227 MJ` |
| Aggressive future additive target | `4,500 kg` | `0.235 m` | `248 kg-m2` | `162 MJ` | `179 MJ` | `196 MJ` |

Selected mass estimate:

```text
Effective rotor mass: 5,000 kg
Effective radius of gyration: 0.24 m
Stored energy at 10,900 RPM: 188 MJ
```

The `4,500 kg` case is retained only as a future target. It should not be used as the active rotor placeholder until detailed stress, fatigue, inspection, and manufacturability constraints exist.

## Rotor Energy Cases

These values are placeholders only. The selected active placeholder is the compact baseline additive-manufactured case (`R2A`). The next pass must replace effective rotor mass and radius of gyration with a traceable rotor model.

| Case | Candidate | RPM | Effective Rotor Mass | Radius Of Gyration | Effective Inertia | Stored Energy |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| R1 | Compact baseline, light | `10,900` | `3,000 kg` | `0.25 m` | `188 kg-m2` | `122 MJ` |
| R2A | Compact baseline, additive-manufactured selected | `10,900` | `5,000 kg` | `0.24 m` | `288 kg-m2` | `188 MJ` |
| R2B | Compact baseline, solid/forged-style upper bound | `10,900` | `6,000 kg` | `0.25 m` | `375 kg-m2` | `244 MJ` |
| R3 | Compact baseline, heavy upper bound | `10,900` | `10,000 kg` | `0.25 m` | `625 kg-m2` | `407 MJ` |
| R4 | Same-envelope lower-speed alternate | `9,900` | `6,000 kg` | `0.25 m` | `375 kg-m2` | `202 MJ` |
| R5 | Relaxed-speed alternate | `9,000` | `6,000 kg` | `0.30 m` | `540 kg-m2` | `240 MJ` |
| R6 | Same-envelope fallback | `8,840` | `7,000 kg` | `0.25 m` | `438 kg-m2` | `188 MJ` |

## Shaft And Bearing Closeout Values

The current conceptual pass selects active magnetic bearings as the first bearing architecture for the closed helium compressor train.

Selected values:

| Field | First-Pass Value |
| --- | ---: |
| Bearing type | `active magnetic radial bearings with backup/touchdown bearings` |
| Thrust control | `active magnetic thrust bearing placeholder` |
| Bearing support count | `2 radial support stations + 1 thrust control station` |
| Preliminary bearing span | `1.60 m` |
| Selected central shaft / torque-path diameter | `0.22 m` |
| Selected rotor effective mass | `5,000 kg` |
| Selected radius of gyration | `0.24 m` |
| Selected inertia | `288 kg-m2` |
| Nominal operating speed | `10,900 RPM` |
| Nominal shaft torque | `76 kN-m` |

Simple solid circular shaft torsion check for the selected torque path:

| Shaft Diameter | Torsional Shear At `76 kN-m` | Twist Across `1.8 m` With `G = 44 GPa` |
| ---: | ---: | ---: |
| `0.18 m` | `66 MPa` | `1.73 deg` |
| `0.22 m` | `36 MPa` | `0.77 deg` |
| `0.28 m` | `18 MPa` | `0.30 deg` |

Selected shaft/drum placeholder:

```text
Central shaft / torque-path diameter: 0.22 m
Reason: keeps first-pass torsional shear and twist modest while preserving room inside the 0.455 m hub diameter.
```

Critical-speed target for the next rotor-dynamic model:

| Target Separation | Target First Critical Speed | Total Equivalent Support Stiffness If Full Rotor Mass Participates |
| ---: | ---: | ---: |
| `1.25x` operating speed | `13,625 RPM` | `10.2 GN/m` |
| `1.30x` operating speed | `14,170 RPM` | `11.0 GN/m` |
| `1.50x` operating speed | `16,350 RPM` | `14.7 GN/m` |

The stiffness values above are not bearing selections; they are a scale check showing that real modal mass, shaft flexibility, bearing placement, and controller behavior must be modeled. For this pass, the target is:

```text
First critical speed target: >= 1.30x operating speed
Target first critical speed: >= 14,170 RPM
```

## Critical-Speed Placeholder

The rotor shall not be treated as acceptable until a rotor-dynamic model confirms:

- shaft span;
- bearing locations;
- bearing stiffness;
- bearing damping;
- disk and blade mass distribution;
- first critical speed;
- second critical speed if relevant;
- run-up and coastdown crossing behavior;
- separation margin from continuous operating speed.

First-pass rule:

```text
No continuous operation at or near a critical speed is permitted.
First critical speed target for the next model: >= 14,170 RPM.
```

Acceptable future rotor strategy must be one of:

- subcritical rotor with first critical speed above the operating band by a documented margin;
- supercritical rotor with controlled critical-speed crossings and damping evidence;
- explicitly reviewed hybrid strategy for large high-speed motor-compressor equipment.

## Bearing Placeholder

The bearing architecture for the current conceptual pass is:

| Field | First-Pass Value |
| --- | --- |
| Bearing type | `active magnetic radial bearings` |
| Thrust bearing type | `active magnetic thrust bearing placeholder` |
| Backup/touchdown bearing | `required for all AMB stations` |
| Radial stiffness | `controller-defined; target derived from >= 1.30x first critical speed goal` |
| Radial damping | `controller-defined; quantify in rotor-dynamic model` |
| Axial thrust review load | `0.8 MN first-pass pressure-area scale check` |
| Axial thrust capacity target | `>= 1.5 MN conceptual placeholder` |
| Cooling method | `helium-isolated bearing/motor cooling loop placeholder` |
| Fault ride-through behavior | `trip to touchdown/coastdown case required` |

The bearing type is now selected for this conceptual pass. Stiffness, damping, thrust capacity, and touchdown energy still require a real rotor-dynamic model.

## Overspeed Placeholder

Initial overspeed factors to evaluate:

| Candidate | Operating RPM | `105%` Overspeed | `110%` Overspeed |
| --- | ---: | ---: | ---: |
| Compact baseline | `10,900` | `11,445 RPM` | `11,990 RPM` |
| Same-envelope lower-speed alternate | `9,900` | `10,395 RPM` | `10,890 RPM` |
| Relaxed-speed alternate | `9,000` | `9,450 RPM` | `9,900 RPM` |
| Same-envelope fallback | `8,840` | `9,282 RPM` | `9,724 RPM` |

Overspeed values are not approved limits. They are checkpoints for the next rotor, motor, controls, and trip model.

Selected operating-speed energy checkpoints for the active `5,000 kg` additive-manufactured rotor:

| Speed Case | RPM | Stored Energy |
| --- | ---: | ---: |
| Operating speed | `10,900 RPM` | `188 MJ` |
| `105%` overspeed checkpoint | `11,445 RPM` | `207 MJ` |
| `110%` overspeed checkpoint | `11,990 RPM` | `227 MJ` |

## Required Next Data

- shaft span;
- rotor mass breakdown;
- disk and blade count placeholder;
- detailed bearing stiffness and damping;
- thrust load placeholder;
- casing containment assumption;
- trip and coastdown timing placeholder.

## Finding

The selected first rotor-dynamic model case is the `0.70 m`, `10` stage compact baseline at about `10,900 RPM`, using a Ti-6Al-4V-equivalent additive-manufactured rotating hardware placeholder and `5,000 kg` effective rotor mass. This gives an effective inertia placeholder of `288 kg-m2` and stored energy of about `188 MJ` at operating speed. The previous `6,000 kg` case remains a conservative upper-bound reference. The `0.70 m`, `12` stage same-envelope alternate remains useful context if rotor-speed pain later dominates, but it is no longer the selected design point.
