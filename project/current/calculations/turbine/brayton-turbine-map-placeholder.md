# Brayton Turbine Map Placeholder

Serial: `TF-CALC-000027`
Status: ready-for-review
Source artifacts: `TF-SPEC-000008`, `TF-CALC-000015`, `TF-CALC-000020`, `TF-CALC-000026`

## Purpose

This report creates the first public-safe turbine map placeholder for the `12` stage / `0.85x` annulus turbine geometry baseline in `TF-CALC-000026`.

The goal is to provide normalized map points, operating-line placeholders, and CAD-readiness limits for conceptual internal turbine CAD.

This report is not a validated turbine map, CFD result, test map, vendor map, performance guarantee, control law, safety case, licensing basis, or operating procedure.

## Boundary

This report may define normalized pressure ratio, corrected-flow, efficiency, and operating-line placeholders for public-safe concept work.

This report must not define proprietary vendor data, detailed blade coordinates, controlled material allowables, regulated operating procedures, or claims of solver-backed performance.

## Source Geometry Basis

| Quantity | Value |
| --- | ---: |
| Turbine geometry baseline | `12 axial stages, direct 3600 RPM` |
| Annulus basis | `0.85x previous generous annulus` |
| Average flow coefficient | `0.20` |
| Average loading coefficient | `1.20` |
| Nominal pressure ratio | `2.0` |
| Nominal gross power per train | `~330 MWe` |
| Nominal turbine exhaust basis | `~1250 K` |

## Normalized Map Points

| Point | Speed Line | Corrected Flow Ratio | Pressure Ratio | Efficiency Placeholder | Gross Output | Use |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| `Warm checkout` | `70%` | `0.70` | `1.40` | `0.72` | `160 MWe` | Keep below blade-detail CAD basis. |
| `Part load` | `85%` | `0.84` | `1.68` | `0.82` | `235 MWe` | Useful for preliminary controls and bypass logic. |
| `Nominal` | `100%` | `1.00` | `2.00` | `0.90` | `330 MWe` | Primary geometry and generator interface point. |
| `High-flow margin` | `100%` | `1.08` | `2.04` | `0.88` | `340 MWe` | Pressure-loss and exhaust-temperature sensitivity point. |
| `Choke-side placeholder` | `100%` | `1.15` | `1.96` | `0.83` | `320 MWe` | Boundary marker only, not a validated choke line. |
| `Stretch inlet` | `105%` | `1.02` | `2.02` | `0.89` | `351 MWe` | Temperature-band upper placeholder from exhaust calculation. |

The `0.90` nominal efficiency value is a placeholder chosen to keep continuity with the current exhaust-temperature calculation. It is not a measured or solver-backed efficiency.

## Operating Line Placeholder

| Mode | Speed / Load Class | Corrected Flow Ratio | Pressure Ratio | Constraint |
| --- | ---: | ---: | ---: | --- |
| `Startup / roll` | `20-40%` | `not mapped` | `not mapped` | External startup and bypass logic required. |
| `Low load hold` | `70%` | `0.70` | `1.40` | Use only for controls placeholder; efficiency not validated. |
| `Part load generation` | `85%` | `0.84` | `1.68` | Candidate partial-load point. |
| `Nominal generation` | `100%` | `1.00` | `2.00` | Design reference point. |
| `Short-duration stretch` | `105%` | `1.02` | `2.02` | Not accepted until material/cooling checks exist. |

## CAD Readiness Finding

The turbine map placeholder is sufficient for conceptual internal CAD that shows stage planes, flowpath envelope, simplified airfoil solids, casing volume, rotor drum, and interface envelopes.

It is not sufficient for final airfoil surfaces, actual metal angles, cooling-passage CAD, blade-root CAD, stress release, manufacturing, procurement, or plant operating limits.

## Required Follow-On Work

- Replace normalized map points with solver-backed or reviewed mean-line map data.
- Add loss, incidence, deviation, reaction, and Reynolds/Mach correction placeholders before detailed airfoil CAD.
- Couple turbine map behavior to bypass, generator trip, compressor response, recuperator, and heat rejection placeholders.
- Keep all blade surfaces non-build conceptual until stress, cooling, and rotor-dynamic checks are reviewed.
