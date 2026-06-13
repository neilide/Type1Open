# Brayton Turbine 12-Stage Geometry Baseline

Serial: `TF-CALC-000026`
Status: ready-for-review
Source artifacts: `TF-SPEC-000008`, `TF-CALC-000014`, `TF-CALC-000016`, `TF-CALC-000020`, `TF-CALC-000021`

## Table Of Contents

- [Purpose](#purpose)
- [Boundary](#boundary)
- [Selected Corridor](#selected-corridor)
- [Annulus And Blade Geometry](#annulus-and-blade-geometry)
- [Velocity Triangle Check](#velocity-triangle-check)
- [Blade And Vane Counts](#blade-and-vane-counts)
- [Rotor And Casing Envelope Update](#rotor-and-casing-envelope-update)
- [Comparison To Previous 9-Stage Placeholder](#comparison-to-previous-9-stage-placeholder)
- [Finding](#finding)
- [Required Follow-On Work](#required-follow-on-work)

## Purpose

This report reruns the turbine blade/stator, rotor, and casing geometry around the `12` stage / `0.85x` annulus corridor recommended by `TF-CALC-000021`.

The goal is to convert the variant recommendation into the active conceptual geometry baseline for the next turbine map, airfoil, rotor-dynamic, casing, and CAD-envelope passes.

This report is not a build-ready turbine design, airfoil design, blade stress model, rotor design, casing pressure-boundary design, generator design, safety case, licensing basis, or operating procedure.

## Boundary

This report may define public-safe conceptual placeholders for annulus geometry, row counts, pitch, chord, solidity, flow coefficient, loading, rotor envelope, casing envelope, and follow-on geometry requirements.

This report must not define detailed airfoil coordinates, exact metal angles, cooling passages, root attachments, material allowables, stress limits, manufacturing drawings, controlled vendor data, or regulated operating procedures.

## Selected Corridor

| Field | Selected 12-Stage Baseline |
| --- | ---: |
| Turbine-generator train count | `3 normally online` |
| Turbine speed | `3600 RPM` |
| Generator coupling | `direct 60 Hz two-pole generator placeholder` |
| Stage count | `12 axial stages` |
| Annulus scale | `0.85x` relative to previous generous 9-stage annulus |
| Tip diameter range | `2.05-2.20 m` |
| Active aerodynamic stack length | `3.00 m` |
| Nominal gross power per train | `~330 MWe` |
| Nominal turbine exhaust basis | `~1250 K` |

The rerun preserves the direct-speed generator architecture and tip-diameter class while raising hub diameter to tighten the flowpath.

## Annulus And Blade Geometry

| Stage | Tip Diameter | Hub Diameter | Blade Height | Annulus Area | Axial Velocity | Blade Count | Vane Count | Chord | Solidity |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `1` | `2.050 m` | `1.626 m` | `0.212 m` | `1.22 m2` | `66 m/s` | `92` | `92` | `80 mm` | `1.27` |
| `2` | `2.064 m` | `1.625 m` | `0.219 m` | `1.27 m2` | `67 m/s` | `92` | `92` | `80 mm` | `1.27` |
| `3` | `2.077 m` | `1.625 m` | `0.226 m` | `1.32 m2` | `68 m/s` | `92` | `92` | `80 mm` | `1.27` |
| `4` | `2.091 m` | `1.625 m` | `0.233 m` | `1.36 m2` | `69 m/s` | `100` | `100` | `85 mm` | `1.46` |
| `5` | `2.105 m` | `1.624 m` | `0.240 m` | `1.41 m2` | `70 m/s` | `100` | `100` | `85 mm` | `1.45` |
| `6` | `2.118 m` | `1.624 m` | `0.247 m` | `1.45 m2` | `70 m/s` | `100` | `100` | `85 mm` | `1.45` |
| `7` | `2.132 m` | `1.624 m` | `0.254 m` | `1.50 m2` | `71 m/s` | `108` | `108` | `90 mm` | `1.65` |
| `8` | `2.145 m` | `1.624 m` | `0.261 m` | `1.54 m2` | `72 m/s` | `108` | `108` | `90 mm` | `1.64` |
| `9` | `2.159 m` | `1.624 m` | `0.267 m` | `1.59 m2` | `72 m/s` | `108` | `108` | `90 mm` | `1.64` |
| `10` | `2.173 m` | `1.625 m` | `0.274 m` | `1.63 m2` | `73 m/s` | `116` | `116` | `95 mm` | `1.85` |
| `11` | `2.186 m` | `1.625 m` | `0.281 m` | `1.68 m2` | `73 m/s` | `116` | `116` | `95 mm` | `1.84` |
| `12` | `2.200 m` | `1.626 m` | `0.287 m` | `1.73 m2` | `74 m/s` | `116` | `116` | `95 mm` | `1.83` |

Geometry interpretation:

- The hub line rises to about `1.63 m`, reducing blade height relative to the previous generous annulus.
- Blade height grows from about `0.21 m` to about `0.29 m`, compared with the previous `0.255-0.350 m` placeholder.
- Axial velocity rises into the `66-74 m/s` class, close to the `~70 m/s` target from `TF-CALC-000021`.
- The active stack grows from `2.25 m` to `3.00 m`.

## Velocity Triangle Check

| Stage | Mean Speed | Flow Coefficient | Loading | Swirl Change | Turning Proxy |
| ---: | ---: | ---: | ---: | ---: | ---: |
| `1` | `346 m/s` | `0.19` | `1.25` | `433 m/s` | `73 deg` |
| `2` | `348 m/s` | `0.19` | `1.24` | `432 m/s` | `73 deg` |
| `3` | `349 m/s` | `0.20` | `1.23` | `430 m/s` | `72 deg` |
| `4` | `350 m/s` | `0.20` | `1.22` | `429 m/s` | `72 deg` |
| `5` | `351 m/s` | `0.20` | `1.22` | `427 m/s` | `72 deg` |
| `6` | `353 m/s` | `0.20` | `1.21` | `426 m/s` | `72 deg` |
| `7` | `354 m/s` | `0.20` | `1.20` | `424 m/s` | `71 deg` |
| `8` | `355 m/s` | `0.20` | `1.19` | `422 m/s` | `71 deg` |
| `9` | `357 m/s` | `0.20` | `1.18` | `421 m/s` | `71 deg` |
| `10` | `358 m/s` | `0.20` | `1.17` | `419 m/s` | `71 deg` |
| `11` | `359 m/s` | `0.20` | `1.16` | `418 m/s` | `71 deg` |
| `12` | `361 m/s` | `0.20` | `1.15` | `416 m/s` | `70 deg` |

Meanline summary:

```text
Average flow coefficient: 0.20
Average loading coefficient: 1.20
Average turning proxy: 72 deg
```

The `12` stage / `0.85x` annulus rerun does not produce final metal angles, but it relaxes the previous high-turning warning enough to justify a turbine map placeholder.

## Blade And Vane Counts

| Stage Group | Stages | Rotor Blades Per Row | Stator Vanes Per Row | Chord |
| --- | --- | ---: | ---: | ---: |
| Front | `1-3` | `92` | `92` | `80 mm` |
| Front-mid | `4-6` | `100` | `100` | `85 mm` |
| Rear-mid | `7-9` | `108` | `108` | `90 mm` |
| Rear | `10-12` | `116` | `116` | `95 mm` |

| Quantity | First-Pass Value |
| --- | ---: |
| Rotor rows | `12` |
| Stator rows | `12` |
| Rotor blades per turbine | `1248` |
| Stator vanes per turbine | `1248` |
| Total airfoil elements per turbine placeholder | `2496` |

These counts are still pitch and packaging placeholders. They are not selected airfoil counts for manufacturing.

## Rotor And Casing Envelope Update

| Field | 12-Stage Baseline Placeholder |
| --- | ---: |
| Active aerodynamic stack length | `3.00 m` |
| Rotor assembly envelope | `5.25-6.25 m` |
| Turbine casing bore class | `~2.25 m` |
| Turbine casing outer diameter class | `3.0-3.5 m` |
| Turbine casing length class | `5.75-6.75 m` |
| Nominal shaft torque at `330 MWe` | `~875 kN-m` |
| Effective rotating mass placeholder | `82,000 kg` |
| Effective radius of gyration placeholder | `0.70 m` |
| Effective inertia placeholder | `40,180 kg-m2` |
| Stored energy at `3600 RPM` | `~2.86 GJ` |

The casing diameter class stays near the previous direct-speed turbine placeholder because maximum tip diameter is unchanged. The casing length and rotor assembly envelope grow with the active stack.

## Comparison To Previous 9-Stage Placeholder

| Metric | Previous 9-Stage Placeholder | 12-Stage 0.85x Baseline |
| --- | ---: | ---: |
| Stage count | `9` | `12` |
| Annulus area range | `1.44-2.03 m2` | `1.22-1.73 m2` |
| Blade height range | `0.255-0.350 m` | `0.212-0.287 m` |
| Active stack length | `2.25 m` | `3.00 m` |
| Average flow coefficient | `0.17-0.18` | `0.20` |
| Meanline loading | `1.6-1.7` | `1.20` |
| Turning proxy | `~78 deg` | `~72 deg` |
| Rotor blades per turbine | `864` | `1248` |
| Stator vanes per turbine | `864` | `1248` |

## Finding

Use this as the active conceptual turbine geometry baseline for the next turbine map pass:

```text
Turbine geometry baseline: 12 axial stages, direct 3600 RPM
Annulus: 0.85x previous generous 9-stage annulus
Tip diameter range: 2.05-2.20 m
Hub diameter range: 1.63-1.63 m
Blade height range: 0.212-0.287 m
Annulus area range: 1.22-1.73 m2
Average flow coefficient: 0.20
Average loading coefficient: 1.20
Active aerodynamic stack length: 3.00 m
```

This rerun supersedes the `9` stage blade/stator geometry as the active conceptual geometry baseline. The older `9` stage report remains useful as traceable design history and comparison context.

Pre-CAD follow-on completed: `TF-CALC-000027` through `TF-CALC-000030` add the turbine map placeholder, blade-detail pre-CAD boundary, rotor-dynamics/overspeed placeholder, and casing thermal-growth/tip-clearance placeholder needed before conceptual internal turbine CAD.

## Required Follow-On Work

- Build a conceptual internal turbine CAD recipe inside the non-build boundaries from `TF-CALC-000027` through `TF-CALC-000030`.
- Replace the map, blade, rotor-dynamic, casing, clearance, material, cooling, stress, creep, fatigue, vibration, and overspeed placeholders with reviewed models before detailed blade CAD.
- Do not generate build-ready airfoil surfaces, cooling passages, root details, manufacturing drawings, procurement geometry, or operating-limit CAD from this placeholder geometry.
