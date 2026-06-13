# Brayton Turbine Rotor Geometry Placeholder

Serial: `TF-CALC-000017`
Status: ready-for-review
Source artifacts: `TF-SPEC-000008`, `TF-CALC-000014`, `TF-CALC-000016`

## Table Of Contents

- [Purpose](#purpose)
- [Boundary](#boundary)
- [Source Basis](#source-basis)
- [Rotor Speed And Torque](#rotor-speed-and-torque)
- [Rotor Stack Geometry](#rotor-stack-geometry)
- [Stored Energy Placeholder](#stored-energy-placeholder)
- [Bearing And Seal Interfaces](#bearing-and-seal-interfaces)
- [Finding](#finding)
- [Required Follow-On Work](#required-follow-on-work)

## Purpose

This report defines the first public-safe rotor geometry placeholder for one direct-speed `HeliumTurbineGeneratorTrain` in the preferred `3` train Brayton architecture.

The goal is to carry the turbine stage package into a rotor-envelope basis for future rotor dynamics, bearing, seal, coupling, overspeed, casing, and layout work.

This report is not a build-ready rotor design, disk design, blade-root design, shaft stress model, bearing design, overspeed containment design, procurement specification, or safety case.

## Boundary

This report may define conceptual public-safe placeholders for rotor speed, torque, rotor stack length, shaft envelope, effective inertia, stored energy, bearing span, and interface zones.

This report must not define final disk geometry, blade attachments, stress allowables, fracture mechanics, material allowables, manufacturing drawings, or controlled vendor-proprietary rotor geometry.

## Source Basis

| Quantity | Value |
| --- | ---: |
| Turbine-generator architecture | `3 normally online trains` |
| Turbine speed | `3600 RPM` |
| Stage count | `9 axial turbine stages` |
| Nominal gross output per train | `330 MWe` |
| Gross output range across current temperature band | `310-351 MWe` |
| Tip diameter range | `2.05-2.20 m` |
| Hub diameter range | `1.54-1.50 m` |
| Active aerodynamic stack length | `~2.25 m` |

## Rotor Speed And Torque

Rotor angular speed:

```text
omega = 2 * pi * RPM / 60
omega = 2 * pi * 3600 / 60
omega = 377 rad/s
```

Torque range:

| Gross Output | Shaft Torque |
| ---: | ---: |
| `310 MWe` | `822 kN-m` |
| `330 MWe` | `875 kN-m` |
| `351 MWe` | `931 kN-m` |

The nominal torque placeholder for the direct-speed turbine-generator shaft is:

```text
Nominal shaft torque: about 875 kN-m
```

This is a high-torque utility turbine shafting problem, not a small high-speed turbomachine problem.

## Rotor Stack Geometry

First-pass rotor envelope:

| Field | First-Pass Placeholder |
| --- | ---: |
| Rotor rows | `9` |
| Rotor blade count | `864` |
| Active aerodynamic stack length | `2.25 m` |
| Front end-seal / inlet transition allowance | `0.45-0.60 m` |
| Rear end-seal / exhaust transition allowance | `0.60-0.80 m` |
| Coupling and instrumentation allowance | `0.80-1.20 m` |
| Rotor assembly envelope | `4.5-5.5 m` |
| Torque-path / shaft diameter class | `0.65 m` |
| Preliminary bearing span class | `4.0-5.0 m` |

Stage disk / drum placeholders:

| Stage Group | Stages | Tip Diameter Range | Hub Diameter Range | Rotor Module Interpretation |
| --- | --- | ---: | ---: | --- |
| Front | `1-3` | `2.05-2.09 m` | `1.54-1.53 m` | Lower blade height, first hot-section module. |
| Middle | `4-6` | `2.11-2.14 m` | `1.525-1.515 m` | Mid turbine module, rising annulus. |
| Rear | `7-9` | `2.16-2.20 m` | `1.51-1.50 m` | Highest blade height, exhaust module. |

The rotor may later become a welded rotor, shrunk-disk rotor, drum rotor, blisk-like module stack, or vendor-specific architecture. No construction form is selected in this placeholder.

## Stored Energy Placeholder

Effective rotor inertia estimate:

```text
I = m_effective * r_g^2
E = 0.5 * I * omega^2
```

First-pass placeholders:

| Quantity | Value |
| --- | ---: |
| Effective rotating mass | `75,000 kg` |
| Effective radius of gyration | `0.72 m` |
| Effective inertia | `38,900 kg-m2` |
| Stored energy at `3600 RPM` | `2.76 GJ` |
| Stored energy at `105%` overspeed | `3.05 GJ` |
| Stored energy at `110%` overspeed | `3.34 GJ` |

Interpretation:

- The direct-speed turbine avoids high RPM, but the large diameter and utility-scale output still create gigajoule-class stored energy.
- Overspeed protection, trip valves, generator load rejection, casing containment philosophy, and safe rundown behavior are major follow-on design drivers.
- Stored energy values are placeholders until rotor mass distribution, generator rotor inertia, coupling inertia, and blade/disk geometry are modeled.

## Bearing And Seal Interfaces

First-pass interface placeholders:

| Interface | Placeholder |
| --- | --- |
| Bearing type | `tilting-pad hydrodynamic bearings or reviewed utility-turbine bearing architecture` |
| Thrust bearing | `required; capacity not selected` |
| Bearing location | `outside primary hot helium flowpath where practical` |
| Seal type | `helium-compatible shaft seal / buffer seal placeholder` |
| Turning gear | `required for warm rotor management; details not selected` |
| Overspeed protection | `required; setpoints and trip hardware not selected` |
| Rotor cooling | `unresolved; must be reviewed with material and disk temperature model` |

The bearing and seal system must prevent support-system contamination of the helium loop and must remain maintainable without treating this report as an operational procedure.

## Finding

Use the following rotor basis for the next public-safe turbine package pass:

```text
Rotor speed: 3600 RPM
Nominal torque: about 875 kN-m
Rotor rows: 9
Active aerodynamic stack length: about 2.25 m
Rotor assembly envelope: 4.5-5.5 m
Torque-path / shaft diameter class: about 0.65 m
Effective rotating mass placeholder: 75,000 kg
Stored energy at 3600 RPM: about 2.76 GJ
Stored energy at 110% overspeed: about 3.34 GJ
```

The rotor is mechanically plausible as a first utility-scale placeholder, but rotor dynamics, overspeed containment, bearing span, generator coupling, and hot-section material modeling are now required design drivers.

## Required Follow-On Work

- Build a rotor-dynamic model with critical speeds and bearing stiffness/damping.
- Add generator rotor and coupling inertia to stored-energy estimates.
- Define shaft, disk, and blade-root stress placeholders.
- Define material, cooling, creep, fatigue, and inspection assumptions.
- Define overspeed trip and safe rundown placeholders.
- Define seal leakage, buffer gas, and bearing support-system boundaries.
- Compare the direct `3600 RPM` rotor with `6000-7200 RPM` drivetrain alternates before locking the architecture.
