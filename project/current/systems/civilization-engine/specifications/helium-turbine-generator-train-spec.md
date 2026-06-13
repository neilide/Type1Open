# HeliumTurbineGeneratorTrain Component Specification

Serial: `TF-SPEC-000008`
Status: ready-for-review
Source artifacts: `TF-SPEC-000006`, `TF-CALC-000011`, `TF-CALC-000014`, `TF-CALC-000015`, `TF-CALC-000016`, `TF-CALC-000017`, `TF-CALC-000018`, `TF-CALC-000020`, `TF-CALC-000021`, `TF-CALC-000026`, `TF-CALC-000027`, `TF-CALC-000028`, `TF-CALC-000029`, `TF-CALC-000030`

## Table Of Contents

- [Purpose](#purpose)
- [Safety And Publication Boundary](#safety-and-publication-boundary)
- [Source Basis](#source-basis)
- [Component Role](#component-role)
- [Selected First-Pass Architecture](#selected-first-pass-architecture)
- [Operating Basis](#operating-basis)
- [Exhaust Temperature Basis](#exhaust-temperature-basis)
- [First-Pass Stage Geometry](#first-pass-stage-geometry)
- [Rotor And Casing Basis](#rotor-and-casing-basis)
- [Pre-CAD Boundary](#pre-cad-boundary)
- [Generator Interface](#generator-interface)
- [Required Follow-On Artifacts](#required-follow-on-artifacts)
- [Acceptance Criteria](#acceptance-criteria)
- [Open Items](#open-items)

## Purpose

This component specification defines the first public-safe `HeliumTurbineGeneratorTrain` concept for the Civilization Engine closed helium Brayton loop.

The purpose is to carry the turbine count and mechanical sizing work out of trade-space notes and into a component boundary that can drive follow-on turbine map, rotor dynamics, casing, generator interface, recuperator, heat rejection, manifold, bypass, and future CAD-envelope work.

This specification is not a build-ready turbine design, airfoil design, blade stress model, rotor design, casing pressure-boundary design, generator procurement specification, nuclear safety case, licensing basis, or construction package.

## Safety And Publication Boundary

The `HeliumTurbineGeneratorTrain` is specified only as public-safe balance-of-plant turbomachinery architecture. It must not include restricted reactor-core geometry, fuel details, classified or export-controlled nuclear design information, vendor proprietary data, safeguards-sensitive layouts, or regulated operating procedures.

Any real turbine vendor data, regulated plant information, controlled material data, or proprietary design output must stay outside this repository unless reviewed and cleared through the applicable compliance process.

## Source Basis

- `TF-SPEC-000006`: Closed helium Brayton loop specification.
- `TF-CALC-000011`: Turbine-generator train count trade-space.
- `TF-CALC-000014`: Turbine-generator mechanical first pass.
- `TF-CALC-000015`: Turbine exhaust temperature first-pass calculation.
- `TF-CALC-000016`: Turbine blade and stator geometry placeholder.
- `TF-CALC-000017`: Turbine rotor geometry placeholder.
- `TF-CALC-000018`: Turbine casing geometry placeholder.
- `TF-CALC-000020`: Velocity triangle and airfoil-section placeholder.
- `TF-CALC-000021`: Stage count, annulus, and higher-speed variant comparison.
- `TF-CALC-000026`: Active `12` stage turbine geometry baseline rerun.
- `TF-CALC-000027`: Turbine map placeholder.
- `TF-CALC-000028`: Blade-detail pre-CAD boundary.
- `TF-CALC-000029`: Rotor dynamics and overspeed placeholder.
- `TF-CALC-000030`: Casing thermal-growth and tip-clearance placeholder.
- `TF-SPEC-000003`: Safety and publication boundaries.
- `TF-SPEC-000004`: Legal and export-control notes.

## Component Role

The `HeliumTurbineGeneratorTrain` expands hot helium from the Brayton loop high-pressure side to the low-pressure side and converts extracted work into generator shaft power.

Primary responsibilities:

- Accept hot helium from the reactor outlet / turbine inlet manifold.
- Expand helium across the current first-pass `2:1` turbine pressure ratio.
- Drive a utility-class generator.
- Discharge hot helium to the recuperator hot-side inlet.
- Coordinate with turbine bypass, generator protection, helium inventory, compressor flow control, heat rejection, and plant trip logic.
- Remain mechanically decoupled from the electric compressor trains.

## Selected First-Pass Architecture

The selected turbine package for the current concept pass is:

```text
Turbine-generator trains: 3 normally online
Turbine type: multi-stage axial helium turbine
Generator coupling: direct generator-speed baseline
Selected shaft speed: 3600 RPM
Generator basis: 60 Hz two-pole synchronous generator placeholder
Selected stage count: 12 axial turbine stages
Gearbox: not selected
High-speed generator: not selected
```

Reasons:

- The `3` train architecture is the preferred next whole-plant candidate from `TF-CALC-000011`.
- Direct `3600 RPM` generator speed avoids introducing a gearbox or nonstandard high-speed generator before rotor dynamics and generator integration are modeled.
- The large turbine diameter is acceptable as a first plant-scale placeholder.
- The `12` stage / `0.85x` annulus corridor from `TF-CALC-000026` improves loading and flow coefficient without introducing higher-speed drivetrain risk.

## Operating Basis

| Quantity | First-Pass Value |
| --- | ---: |
| Working fluid | `helium` |
| Train count basis | `3 normally online` |
| Total loop mass flow | `550 kg/s` |
| Mass flow per turbine train | `183 kg/s` |
| Turbine inlet pressure | `7.5 MPa` |
| Turbine exhaust pressure | `3.75 MPa` |
| Pressure ratio | `2.0` |
| Nominal turbine inlet temperature | `1600 K` |
| Turbine inlet range carried for sensitivity | `1500-1700 K` |
| Nominal gross output per train | `~330 MWe` |
| Gross output range across inlet-temperature band | `310-351 MWe` |
| Generator apparent power placeholder | `350-390 MVA` |
| Generator terminal voltage placeholder | `18-24 kV class` |

## Exhaust Temperature Basis

`TF-CALC-000015` replaces the older broad turbine exhaust placeholder for the current pressure architecture.

| Case | Turbine Inlet | Turbine Exhaust | Gross Power Per Train |
| --- | ---: | ---: | ---: |
| Lower inlet placeholder | `1500 K` | `1175 K` | `310 MWe` |
| Nominal | `1600 K` | `1253 K` | `330 MWe` |
| Stretch inlet placeholder | `1700 K` | `1331 K` | `351 MWe` |

Active exhaust basis for downstream heat-rejection and recuperator work:

```text
Nominal turbine exhaust temperature: about 1250 K
First-pass exhaust range: 1175-1331 K
```

The older `950-1,100 K` placeholder remains historical context only unless a later cycle model proves a cooler exhaust state.

## First-Pass Stage Geometry

Selected first-pass stage package:

| Field | First-Pass Value |
| --- | ---: |
| Axial stages | `12` |
| Rotor rows | `12` |
| Stator / nozzle rows | `12` |
| Inlet tip diameter | `2.05 m` |
| Exhaust tip diameter | `2.20 m` |
| Hub diameter class | `~1.63 m` |
| Inlet blade height | `0.21 m` |
| Exhaust blade height | `0.29 m` |
| Annulus area range | `1.22-1.73 m2` |
| Approximate rotor blade count per row | `92-116` |
| Approximate stator vane count per row | `92-116` |
| Active aerodynamic stack length | `~3.00 m` |
| Average flow coefficient | `~0.20` |
| Average loading coefficient | `~1.20` |

The blade and vane geometry is a row-count and envelope placeholder only. It does not define airfoil profiles, twist, camber, cooling passages, root attachment, coating, stress, fatigue, or inspection limits.

`TF-CALC-000020` adds the first velocity-triangle and airfoil-section screen. It flags the current `9` stage, direct `3600 RPM` envelope as low-flow-coefficient and high-turning, so future turbine map work should compare the current envelope against `10-12` stage, tighter-annulus, and higher-speed alternates before airfoil geometry is treated as selected.

`TF-CALC-000021` performs that comparison and recommends the next geometry corridor as `12` axial stages, direct `3600 RPM`, and about `0.85x` the current annulus area. `TF-CALC-000026` reruns the blade/stator, rotor, and casing envelope around that corridor and is now the active conceptual geometry baseline.

## Rotor And Casing Basis

| Field | First-Pass Value |
| --- | ---: |
| Shaft speed | `3600 RPM` |
| Nominal shaft torque at `330 MWe` | `~875 kN-m` |
| Effective rotating mass placeholder | `82,000 kg` |
| Effective radius of gyration placeholder | `0.70 m` |
| Effective inertia placeholder | `40,180 kg-m2` |
| Stored energy at `3600 RPM` | `~2.86 GJ` |
| Rotor assembly envelope | `5.25-6.25 m` |
| Casing bore class | `~2.25 m` |
| Casing outer diameter class | `3.0-3.5 m` |
| Turbine casing length class | `5.75-6.75 m` |

Stored energy, casing containment, critical speed, bearing span, seal design, overspeed protection, and pressure-boundary details remain unresolved.

## Pre-CAD Boundary

The turbine package now has enough public-safe pre-CAD definition for conceptual internal turbine CAD, but only inside the following restrictions:

| Area | Conceptual CAD Permission | Still Blocked |
| --- | --- | --- |
| Turbine map | Normalized map and operating-line placeholders from `TF-CALC-000027`. | Solver-backed performance, vendor map, control law, and operating limits. |
| Blade/stator geometry | Simplified generic rotor/stator airfoil solids using `TF-CALC-000028` chord, solidity, stage group, and broad twist-envelope limits. | Exact airfoil coordinates, exact metal angles, cooling holes, blade-root forms, stress-certified geometry, and manufacturing drawings. |
| Rotor | Simplified rotor drum, stage station planes, bearing envelope blocks, coupling placeholder, and overspeed volume reservation from `TF-CALC-000029`. | Shaft, disk, bearing, containment, coupling, and overspeed hardware detail. |
| Casing and seals | Casing envelope, visible clearance bands, seal-volume reservations, and front/mid/rear inspection access from `TF-CALC-000030`. | Pressure-boundary detail, seal tooth geometry, flange/bolt patterns, thermal shield detail, and inspection procedures. |

Conceptual internal CAD may proceed after these reports, provided the CAD recipe remains non-build, visibly simplified, and traceable back to the placeholders above.

Detailed blade-detail CAD remains blocked for any build, procurement, solver claim, stress claim, cooling claim, manufacturing drawing, or operating-limit claim.

## Generator Interface

The generator is carried as a conventional utility-class synchronous generator placeholder:

| Field | First-Pass Placeholder |
| --- | ---: |
| Generator type | `two-pole synchronous generator` |
| Frequency | `60 Hz` |
| Speed | `3600 RPM` |
| Gross output range | `310-351 MWe` |
| Apparent power range at `0.95 PF` | `326-369 MVA` |
| Preferred terminal voltage search band | `18-24 kV` |
| Step-up transformer | `required` |

The generator interface is not a procurement specification or electrical protection design.

## Required Follow-On Artifacts

The first turbine component package now includes:

| Serial | Artifact | Review Purpose |
| --- | --- | --- |
| `TF-CALC-000011` | `calculations/turbine/brayton-turbine-generator-train-count-trade-space.md` | Selects `3` normally online trains as the preferred next whole-plant candidate. |
| `TF-CALC-000014` | `calculations/turbine/brayton-turbine-generator-mechanical-first-pass.md` | Starts the `3600 RPM`, `9` stage axial turbine mechanical package. |
| `TF-CALC-000015` | `calculations/turbine/brayton-turbine-exhaust-temperature-first-pass.md` | Sharpens turbine exhaust temperature for recuperator and heat-rejection modeling. |
| `TF-CALC-000016` | `calculations/turbine/brayton-turbine-blade-stator-geometry-placeholder.md` | Defines first-pass blade row, vane row, annulus, pitch, chord, solidity, and unresolved airfoil boundary. |
| `TF-CALC-000017` | `calculations/turbine/brayton-turbine-rotor-geometry-placeholder.md` | Defines rotor stack, shaft, stored energy, speed, torque, bearing span, and interface placeholders. |
| `TF-CALC-000018` | `calculations/turbine/brayton-turbine-casing-geometry-placeholder.md` | Defines casing bore, casing envelope, inlet/exhaust duct interfaces, access, insulation, and instrumentation placeholders. |
| `TF-CALC-000020` | `calculations/turbine/brayton-turbine-velocity-triangle-airfoil-placeholder.md` | Defines first velocity-triangle, flow-coefficient, loading, airfoil-section, twist, and tip-clearance placeholders. |
| `TF-CALC-000021` | `calculations/turbine/brayton-turbine-stage-annulus-speed-variant-comparison.md` | Compares `9-12` stage, tighter-annulus, and higher-speed variants and recommends a `12` stage direct-speed corridor. |
| `TF-CALC-000026` | `calculations/turbine/brayton-turbine-12-stage-geometry-baseline.md` | Reruns blade/stator, rotor, and casing envelope around the `12` stage / `0.85x` annulus corridor. |
| `TF-CALC-000027` | `calculations/turbine/brayton-turbine-map-placeholder.md` | Defines normalized turbine map and operating-line placeholders for conceptual CAD. |
| `TF-CALC-000028` | `calculations/turbine/brayton-turbine-blade-detail-pre-cad-boundary.md` | Defines conceptual airfoil/twist, cooling, stress, vibration, and inspection boundaries before internal CAD. |
| `TF-CALC-000029` | `calculations/turbine/brayton-turbine-rotor-dynamics-overspeed-placeholder.md` | Defines rotor-dynamic reservations, bearing span, and overspeed-energy placeholders. |
| `TF-CALC-000030` | `calculations/turbine/brayton-turbine-casing-clearance-thermal-growth-placeholder.md` | Defines casing thermal-growth, clearance, seal, and inspection-access reservations. |

Remaining required follow-on work:

- conceptual internal turbine CAD recipe using `TF-CALC-000027` through `TF-CALC-000030` boundaries;
- reviewed rotor-dynamic model;
- overspeed and trip transient model;
- material and cooling model;
- turbine bypass valve duty model;
- generator electrical interface calculation;
- recuperator and heat-rejection model using the `1250 K` nominal turbine exhaust basis.

## Acceptance Criteria

This component specification is ready for review when:

- the turbine count, exhaust temperature, stage geometry, rotor, and casing artifacts are registered in `project/current/manifest.json`;
- the selected values are clearly marked conceptual;
- no build-ready blade geometry, restricted reactor detail, or controlled vendor data is included;
- heat-rejection and recuperator work uses the updated exhaust temperature basis;
- open items remain visible before any CAD or approval gate claims.

## Open Items

- Replace constant-property helium calculations with reviewed property data.
- Reconcile recuperator effectiveness, reactor inlet target, turbine exhaust temperature, and pressure losses.
- Build a conceptual internal turbine CAD recipe inside the `TF-CALC-000027` through `TF-CALC-000030` pre-CAD boundaries.
- Replace the `TF-CALC-000027` map placeholder with reviewed mean-line or solver-backed data before any performance claim.
- Replace `TF-CALC-000028` through `TF-CALC-000030` placeholders with reviewed material/cooling, stress, creep, fatigue, vibration, rotor-dynamic, casing thermal-growth, tip-clearance, and inspection models before detailed blade CAD.
- Compare the direct `3600 RPM` architecture against `6000-7200 RPM` drivetrain alternates before locking generator coupling.
