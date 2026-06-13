# Brayton Turbine Casing Geometry Placeholder

Serial: `TF-CALC-000018`
Status: ready-for-review
Source artifacts: `TF-SPEC-000008`, `TF-CALC-000014`, `TF-CALC-000016`, `TF-CALC-000017`

## Table Of Contents

- [Purpose](#purpose)
- [Boundary](#boundary)
- [Source Basis](#source-basis)
- [Casing Envelope](#casing-envelope)
- [Inlet And Exhaust Interfaces](#inlet-and-exhaust-interfaces)
- [Access And Maintenance Envelope](#access-and-maintenance-envelope)
- [Instrumentation And Protection Interfaces](#instrumentation-and-protection-interfaces)
- [Finding](#finding)
- [Required Follow-On Work](#required-follow-on-work)

## Purpose

This report defines the first public-safe turbine casing geometry placeholder for one direct-speed `HeliumTurbineGeneratorTrain` in the preferred `3` train Brayton architecture.

The goal is to provide casing, duct, access, insulation, and instrumentation envelope values for plant layout, recuperator interface planning, bypass planning, and future CAD-envelope work.

This report is not a pressure-vessel design, wall-thickness calculation, bolting design, flange design, containment design, construction package, code calculation, or safety case.

## Boundary

This report may define conceptual public-safe placeholders for casing bore, casing outer envelope, casing length, inlet duct class, exhaust duct class, maintenance access, insulation allowance, and instrumentation interfaces.

This report must not define final pressure-boundary thickness, code allowables, weld details, bolt patterns, flange details, rupture analysis, controlled vendor data, or regulated operating procedures.

## Source Basis

| Quantity | Value |
| --- | ---: |
| Turbine-generator architecture | `3 normally online trains` |
| Turbine type | `multi-stage axial helium turbine` |
| Shaft speed | `3600 RPM` |
| Stage count | `9 axial stages` |
| Tip diameter range | `2.05-2.20 m` |
| Hub diameter range | `1.54-1.50 m` |
| Annulus area range | `1.44-2.03 m2` |
| Nominal turbine inlet pressure | `7.5 MPa` |
| Nominal turbine exhaust pressure | `3.75 MPa` |
| Nominal turbine inlet temperature | `1600 K` |
| Nominal turbine exhaust temperature | `1253 K` |
| Nominal inlet volumetric flow per train | `81 m3/s` |
| Nominal exhaust volumetric flow per train | `127 m3/s` |

## Casing Envelope

First-pass casing geometry:

| Field | First-Pass Placeholder |
| --- | ---: |
| Casing bore class | `2.25 m` |
| Casing outer diameter class | `3.0-3.5 m` |
| Active aerodynamic stack length | `2.25 m` |
| Front inlet / seal / transition allowance | `1.0-1.3 m` |
| Rear exhaust / diffuser / seal allowance | `1.5-2.0 m` |
| Turbine casing length class | `5.0-6.0 m` |
| Insulation and thermal shield allowance | `0.20-0.35 m radial` |
| Maintenance clearance around casing | `>= 1.0 m conceptual access band` |

The casing bore class covers the `2.20 m` exhaust tip diameter plus conceptual clearance, thermal growth, seals, and measurement margin. It is not a pressure-boundary wall-thickness selection.

## Inlet And Exhaust Interfaces

The turbine casing must interface with the hot inlet manifold and the turbine exhaust / recuperator inlet manifold.

First-pass duct sizing placeholders:

| Interface | Flow Basis | Velocity Target Class | Equivalent Circular ID Class | Notes |
| --- | ---: | ---: | ---: | --- |
| Turbine inlet duct per train | `81 m3/s` | `70-90 m/s` | `1.1-1.2 m` | Hot `7.5 MPa`, `1600 K` helium branch from turbine inlet manifold. |
| Turbine exhaust duct per train | `127 m3/s` | `70-90 m/s` | `1.4-1.5 m` | Hot `3.75 MPa`, `1250 K` helium branch to recuperator hot side. |
| Turbine bypass branch | `not sized` | `trip-dependent` | `open item` | Must be sized with one-train trip and heat-rejection model. |

Interface requirements:

- allow thermal growth from high-temperature operation;
- provide isolation and trip-valve interfaces without claiming valve design;
- support pressure and temperature instrumentation;
- support bypass coordination with compressor speed control;
- route exhaust flow into the recuperator hot side without excessive maldistribution;
- preserve inspection access for hot-section maintenance.

## Access And Maintenance Envelope

First-pass maintenance placeholders:

| Feature | Placeholder |
| --- | --- |
| Casing split line | `horizontal split or modular casing concept; not selected` |
| Hot-section access | `required; access method unresolved` |
| Rotor removal direction | `axial or vertical lift path to be selected during layout` |
| Insulation removal zone | `required around casing and hot ducts` |
| Valve access | `required for inlet isolation, bypass, and exhaust isolation hardware` |
| Bearing access | `outboard bearing and seal service envelope required` |
| Inspection ports | `placeholder ports for temperature, pressure, vibration, and borescope access` |

The casing must be maintainable as one of three normally online turbine-generator trains, but this report does not define maintenance procedures.

## Instrumentation And Protection Interfaces

Instrumentation and protection placeholders:

| Interface | Purpose |
| --- | --- |
| Inlet pressure and temperature | Turbine map, thermal state, and trip logic placeholder. |
| Exhaust pressure and temperature | Recuperator and heat-rejection model input. |
| Rotor vibration probes | Rotor-dynamic monitoring placeholder. |
| Shaft speed / overspeed sensing | Generator coupling and trip logic placeholder. |
| Casing temperature points | Thermal growth and insulation model placeholder. |
| Seal leakage monitoring | Helium inventory and seal-health placeholder. |
| Differential pressure across stages | Future map and fouling / damage placeholder. |

No sensor locations, trip setpoints, wiring, or safety-class functions are approved by this report.

## Finding

Use the following casing and duct envelope for the next plant-layout and heat-rejection model:

```text
Casing bore class: about 2.25 m
Casing outer diameter class: 3.0-3.5 m
Turbine casing length class: 5.0-6.0 m
Inlet duct ID class per train: 1.1-1.2 m
Exhaust duct ID class per train: 1.4-1.5 m
Nominal exhaust temperature into recuperator hot side: about 1250 K
```

The direct `3600 RPM` turbine is a large-casing architecture, but it keeps the generator coupling simple and avoids a high-power gearbox or high-speed generator assumption in the first model.

## Required Follow-On Work

- Add pressure-boundary code-basis placeholder without selecting wall thickness.
- Define casing material and insulation boundary assumptions.
- Model thermal growth and support points.
- Add inlet, exhaust, and bypass valve envelope placeholders.
- Connect exhaust duct sizing to recuperator hot-side pressure-drop and maldistribution model.
- Add rotor burst / containment philosophy placeholder.
- Add casing split, access, and maintainability review.
- Add instrumentation interface list to future control and trip logic model.
