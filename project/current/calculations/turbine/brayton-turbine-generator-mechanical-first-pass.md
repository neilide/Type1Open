# Brayton Turbine-Generator Mechanical First Pass

Serial: `TF-CALC-000014`
Status: ready-for-review
Source artifacts: `TF-SPEC-000006`, `TF-SPEC-000003`, `TF-SPEC-000004`, `TF-CALC-000001`, `TF-CALC-000011`

## Table Of Contents

- [Purpose](#purpose)
- [Boundary](#boundary)
- [Source Basis](#source-basis)
- [Cycle Consistency Flag](#cycle-consistency-flag)
- [Mechanical Architecture Choice](#mechanical-architecture-choice)
- [First-Pass Thermodynamic Check](#first-pass-thermodynamic-check)
- [Stage Count Estimate](#stage-count-estimate)
- [Selected First-Pass Stage Geometry](#selected-first-pass-stage-geometry)
- [Rotor And Casing Envelope](#rotor-and-casing-envelope)
- [Alternates To Retain](#alternates-to-retain)
- [Finding](#finding)
- [Required Follow-On Work](#required-follow-on-work)

## Purpose

This report creates the first public-safe mechanical sizing placeholder for one turbine-generator train in the preferred `3` train Brayton architecture.

The goal is to answer the first mechanical questions:

- how many turbine stages should the first model carry;
- how large the stage annulus should be;
- whether a direct-generator-speed turbine package is plausible enough for the next model pass;
- what geometry should be treated as placeholder input for future turbine map, rotor, casing, manifold, generator, and CAD-envelope work.

This report is not a build-ready turbine design, airfoil design, blade stress model, disk design, pressure-boundary design, generator procurement specification, safety case, licensing basis, or operating procedure.

## Boundary

The turbine-generator train is modeled as public-safe balance-of-plant power-conversion equipment connected to the closed helium Brayton loop.

This report may define conceptual public-safe placeholders for:

- turbine stage count;
- annulus size;
- rotor speed;
- broad blade-height envelope;
- broad casing envelope;
- generator-coupled mechanical architecture;
- unresolved follow-on calculation needs.

This report must not define restricted reactor internals, fuel details, neutronics, criticality, burnup, reactor operations, safeguards-sensitive layouts, or controlled vendor-proprietary turbine geometry.

## Source Basis

Current first-pass basis:

| Quantity | Value |
| --- | ---: |
| Preferred turbine-generator architecture candidate | `3 normally online trains` |
| Heat-source interface | `2 GWth` |
| Working fluid | `helium` |
| Total loop helium mass flow | `550 kg/s` |
| Helium mass flow per `3` train turbine | `183 kg/s` |
| Turbine inlet pressure | `7.5 MPa` |
| Turbine exhaust pressure | `3.75 MPa` |
| Turbine pressure ratio placeholder | `2.0` |
| Initial turbine inlet temperature | `1,500-1,600 K` |
| Stretch turbine inlet temperature | `1,700 K` |
| Gross output per `3` train turbine target from train-count report | `333-367 MWe` |
| Compressor package from current basis | `6 installed`, `4 running`, `2 standby` |
| Total running compressor load from current basis | `347 MWe` |

Thermophysical assumptions for this first pass:

| Symbol | Meaning | Value |
| --- | --- | ---: |
| `gamma` | Helium heat capacity ratio | `1.66` |
| `R` | Helium gas constant | `2077 J/kg-K` |
| `cp` | Helium constant-pressure heat capacity | `5193 J/kg-K` |
| `eta_t` | Turbine isentropic efficiency placeholder | `0.90` |

## Cycle Consistency Flag

The current Brayton specification carries a turbine exhaust placeholder of `950-1,100 K`. Under the current `2:1` turbine pressure ratio, ideal-gas helium, and `eta_t = 0.90`, the first-pass turbine exhaust is hotter:

```text
T_out at 1600 K turbine inlet and 2:1 pressure ratio: about 1253 K
```

This does not invalidate the mechanical stage placeholder. It means the turbine package, recuperator duty, pressure ratio, and cycle efficiency must be reconciled in a follow-on cycle model before the turbine exhaust placeholder is treated as closed.

Possible resolution paths:

- revise the turbine exhaust temperature placeholder upward;
- increase the effective turbine expansion ratio after pressure-loss accounting;
- add a more complete recuperated cycle model;
- replace constant helium properties with a reviewed property model;
- define whether the current Brayton loop is one full loop or one sub-loop in a larger parallel bundle.

## Mechanical Architecture Choice

Use a direct generator-speed turbine as the first mechanical placeholder:

```text
Selected first-pass turbine speed: 3600 RPM
Generator basis: 60 Hz two-pole synchronous generator placeholder
Gearbox: not selected in first pass
Power electronics between turbine and generator: not selected in first pass
```

Reasons:

- A `333-367 MWe` generator package is large but conventional enough to screen as a utility-class machine.
- Direct generator speed avoids adding a very high-power gearbox before turbine rotor dynamics and generator integration exist.
- Direct generator speed avoids assuming a high-speed `333+ MWe` generator or power-conversion package.
- The larger turbine diameter is acceptable for a first plant-scale placeholder and reduces the need to force high rotor speed.

The main penalty is physical scale. A `3600 RPM` helium turbine needs a larger tip diameter to reach useful turbine blade speed than a `6000-7200 RPM` machine.

## First-Pass Thermodynamic Check

Equations:

```text
T_out_s = T_in * (P_out / P_in)^((gamma - 1) / gamma)
T_out = T_in - eta_t * (T_in - T_out_s)
w_t = cp * (T_in - T_out)
P_train = mdot_train * w_t
rho = P / (R * T)
```

Results for one of three turbine-generator trains:

| Turbine Inlet Temperature | Exhaust Temperature At `PR = 2` | Specific Turbine Work | Gross Power Per Train | Inlet Volumetric Flow | Exhaust Volumetric Flow |
| ---: | ---: | ---: | ---: | ---: | ---: |
| `1500 K` | `1175 K` | `1.689 MJ/kg` | `310 MWe` | `76.2 m3/s` | `119 m3/s` |
| `1600 K` | `1253 K` | `1.801 MJ/kg` | `330 MWe` | `81.2 m3/s` | `127 m3/s` |
| `1700 K` | `1331 K` | `1.914 MJ/kg` | `351 MWe` | `86.3 m3/s` | `135 m3/s` |

Interpretation:

- The `1600-1700 K` cases support the `333-367 MWe` per-train class from `TF-CALC-000011`.
- The lower `1500 K` case falls closer to `310 MWe` per train under the current `2:1` pressure ratio.
- The exhaust temperature is hotter than the older broad placeholder, so recuperator and heat-rejection calculations must be updated.

## Stage Count Estimate

Use a first-pass axial turbine stage work relationship:

```text
delta_h_stage = psi_t * U^2
N_stages = w_t / delta_h_stage
```

Where:

- `psi_t` is a conceptual turbine stage loading coefficient;
- `U` is representative rotor blade speed;
- `N_stages` is the estimated number of turbine stages.

Selected placeholder:

| Quantity | Selected Value |
| --- | ---: |
| Turbine speed | `3600 RPM` |
| Representative tip speed | `386-415 m/s` |
| Stage loading coefficient placeholder | `1.35-1.50` |
| Stage work range | `200-255 kJ/kg-stage` |
| Specific work at nominal `1600 K` inlet | `1.801 MJ/kg` |
| Estimated stage count | `8-9 stages` |
| Selected first-pass stage count | `9 axial turbine stages` |

Stage pressure ratio placeholder:

```text
Per-stage pressure ratio = 2.0^(1 / 9)
Per-stage pressure ratio = about 1.08
```

The selected `9` stage count is deliberately conservative. It avoids forcing very high per-stage loading while keeping the active turbine stack short enough for a first plant-scale model.

## Selected First-Pass Stage Geometry

Selected first-pass geometry for one `3` train turbine-generator package:

| Field | First-Pass Placeholder |
| --- | ---: |
| Turbine type | `multi-stage axial helium turbine` |
| Stage count | `9 axial stages` |
| Rotor rows | `9` |
| Stator / nozzle rows | `9` |
| Shaft speed | `3600 RPM` |
| Inlet tip diameter | `2.05 m` |
| Mid-stack tip diameter | `2.12 m` |
| Exhaust tip diameter | `2.20 m` |
| Inlet hub diameter | `1.54 m` |
| Mid-stack hub diameter | `1.53 m` |
| Exhaust hub diameter | `1.50 m` |
| Inlet blade height | `0.25 m` |
| Mid-stack blade height | `0.30 m` |
| Exhaust blade height | `0.35 m` |
| Approximate inlet annulus area | `1.44 m2` |
| Approximate mid-stack annulus area | `1.69 m2` |
| Approximate exhaust annulus area | `2.03 m2` |
| Approximate axial velocity at nominal inlet | `56 m/s` |
| Approximate axial velocity at nominal exhaust | `63 m/s` |
| Approximate stage axial pitch | `0.25 m` |
| Active aerodynamic stack length | `~2.25 m` |

Geometry interpretation:

- The stage diameters are large because the selected first-pass architecture is direct `3600 RPM` generator speed.
- Blade height increases through the turbine because helium density falls during expansion and the annulus must accommodate growing volumetric flow.
- The selected annulus is intentionally generous; it keeps axial velocities moderate for the first model rather than forcing a compact high-velocity turbine before a map exists.
- Airfoil shape, camber, twist, reaction, cooling, clearance, stress, root attachment, and disk geometry remain unresolved.

## Rotor And Casing Envelope

First-pass physical envelope for plant layout only:

| Field | First-Pass Placeholder |
| --- | ---: |
| Active turbine stack length | `~2.25 m` |
| Rotor assembly envelope including end regions | `~4.5-5.5 m` |
| Turbine casing bore class | `~2.25 m` |
| Turbine casing outer diameter class | `~3.0-3.5 m` |
| Turbine-generator train gross output class | `333-367 MWe` |
| Generator terminal voltage placeholder | `18-24 kV class` |
| Generator apparent power placeholder | `350-390 MVA` |

The casing envelope is a layout placeholder, not a pressure-boundary calculation. It must not be treated as a flange, wall-thickness, bolting, containment, or code design.

## Alternates To Retain

Retain these alternates for future checks:

| Alternate | Speed | Representative Tip Diameter For `~390 m/s` | Main Advantage | Main Penalty |
| --- | ---: | ---: | --- | --- |
| Direct generator baseline | `3600 RPM` | `~2.07 m` | Avoids gearbox and high-speed generator assumption. | Large turbine diameter and casing. |
| Medium-speed turbine | `6000 RPM` | `~1.24 m` | Smaller turbine diameter and casing. | Requires gearbox, high-speed generator, or power-electronic architecture. |
| Higher-speed turbine | `7200 RPM` | `~1.03 m` | Compact turbine. | More rotor dynamics, bearing, generator, and drivetrain risk. |

Do not select the medium or higher-speed alternates until generator coupling, drivetrain loss, rotor dynamics, and trip behavior are compared.

## Finding

Use this as the first mechanical turbine placeholder for the preferred `3` train architecture:

```text
Turbine-generator trains: 3 normally online
Per-train gross output class: 333-367 MWe
Selected turbine speed: 3600 RPM
Selected stage count: 9 axial turbine stages
Tip diameter: about 2.05 m at inlet, growing to about 2.20 m at exhaust
Blade height: about 0.25 m at inlet, growing to about 0.35 m at exhaust
Active turbine aerodynamic stack length: about 2.25 m
Rotor assembly envelope: about 4.5-5.5 m
Casing outer diameter class: about 3.0-3.5 m
```

The mechanical answer is therefore: start with `9` axial turbine stages per turbine-generator train, with stages in the `2.0-2.2 m` tip-diameter class and blade heights growing from about `0.25 m` to `0.35 m`.

## Required Follow-On Work

Required before this mechanical placeholder can become a selected component specification:

- reconcile turbine exhaust temperature with the Brayton cycle model;
- create a high-level turbine map placeholder;
- compare `3600 RPM` direct-generator and `6000-7200 RPM` drivetrain alternates;
- define rotor stored-energy, overspeed, and critical-speed placeholders;
- define disk, shaft, blade-root, and casing stress placeholders;
- define blade/vane material and cooling boundary assumptions;
- define seal, bearing, and helium leakage placeholders;
- define turbine inlet and exhaust manifold interface geometry;
- define bypass valve duty and one-train trip flow redistribution;
- define generator rotor coupling, terminal voltage, current, and transformer interface;
- create a maintainability and inspection envelope for the hot section.

Open items:

- Decide whether the direct `3600 RPM` architecture remains preferred after rotor-dynamic and generator coupling checks.
- Decide whether the `9` stage count should move to `8` or `10` after a turbine map exists.
- Decide whether the annulus should be tightened after axial velocity, losses, and casing size are traded.
- Do not create detailed airfoils or build-ready geometry until a reviewed turbine aerodynamic and mechanical model exists.
