# Brayton Turbine Blade And Stator Geometry Placeholder

Serial: `TF-CALC-000016`
Status: ready-for-review
Source artifacts: `TF-SPEC-000008`, `TF-CALC-000014`, `TF-CALC-000015`

## Table Of Contents

- [Purpose](#purpose)
- [Boundary](#boundary)
- [Source Basis](#source-basis)
- [Annulus Progression](#annulus-progression)
- [Blade And Vane Row Counts](#blade-and-vane-row-counts)
- [Stage Pitch And Chord Placeholder](#stage-pitch-and-chord-placeholder)
- [Individual Blade Envelope](#individual-blade-envelope)
- [Finding](#finding)
- [Required Follow-On Work](#required-follow-on-work)

## Purpose

This report defines the first public-safe blade and stator row geometry placeholder for one `HeliumTurbineGeneratorTrain` in the preferred `3` train Brayton architecture.

The goal is to turn the `9` stage turbine mechanical placeholder into auditable row counts, annulus areas, pitch, chord, solidity, and blade-height envelopes that can drive future turbine map, rotor, casing, and layout work.

This report is not a build-ready blade design, airfoil design, cooling-passage design, coating design, root attachment design, stress model, fatigue model, inspection plan, or vendor specification.

## Boundary

This report may define:

- rotor and stator row counts;
- conceptual blade/vane counts per row;
- annulus diameter and area placeholders;
- pitch, chord, and solidity placeholders;
- broad individual blade envelope ranges.

This report must not define detailed airfoil surfaces, twist distributions, camber lines, cooling passages, film-cooling holes, root forms, material allowables, stress limits, manufacturing drawings, or controlled vendor geometry.

## Source Basis

| Quantity | Value |
| --- | ---: |
| Turbine-generator trains | `3 normally online` |
| Turbine type | `multi-stage axial helium turbine` |
| Shaft speed | `3600 RPM` |
| Stage count | `9 axial stages` |
| Rotor rows | `9` |
| Stator / nozzle rows | `9` |
| Nominal turbine inlet temperature | `1600 K` |
| Nominal turbine exhaust temperature | `1253 K` |
| Mass flow per train | `183 kg/s` |
| Nominal gross output per train | `~330 MWe` |

## Annulus Progression

The annulus grows through the turbine because helium density falls during expansion. The selected direct-generator-speed turbine uses a large annulus to keep axial velocities moderate in the first model.

| Stage | Tip Diameter | Hub Diameter | Blade Height | Annulus Area |
| ---: | ---: | ---: | ---: | ---: |
| `1` | `2.050 m` | `1.540 m` | `0.255 m` | `1.44 m2` |
| `2` | `2.070 m` | `1.535 m` | `0.267 m` | `1.51 m2` |
| `3` | `2.090 m` | `1.530 m` | `0.280 m` | `1.59 m2` |
| `4` | `2.110 m` | `1.525 m` | `0.292 m` | `1.67 m2` |
| `5` | `2.120 m` | `1.520 m` | `0.300 m` | `1.72 m2` |
| `6` | `2.140 m` | `1.515 m` | `0.313 m` | `1.79 m2` |
| `7` | `2.160 m` | `1.510 m` | `0.325 m` | `1.87 m2` |
| `8` | `2.180 m` | `1.505 m` | `0.338 m` | `1.95 m2` |
| `9` | `2.200 m` | `1.500 m` | `0.350 m` | `2.03 m2` |

Approximate axial velocities using nominal `1600 K` inlet and `1253 K` exhaust basis:

| Location | Volumetric Flow | Annulus Area | Approximate Axial Velocity |
| --- | ---: | ---: | ---: |
| Turbine inlet | `81 m3/s` | `1.44 m2` | `56 m/s` |
| Turbine exhaust | `127 m3/s` | `2.03 m2` | `63 m/s` |

## Blade And Vane Row Counts

First-pass row count placeholders:

| Stage Group | Stages | Rotor Blades Per Row | Stator Vanes Per Row | Reason |
| --- | --- | ---: | ---: | --- |
| Front | `1-3` | `88` | `88` | Larger pitch accepted while blade height is lower. |
| Middle | `4-6` | `96` | `96` | Moderate pitch as annulus grows. |
| Rear | `7-9` | `104` | `104` | More blades/vanes keep pitch controlled as diameter and height grow. |

Total row counts:

| Quantity | First-Pass Value |
| --- | ---: |
| Rotor rows | `9` |
| Stator rows | `9` |
| Rotor blades per turbine | `864` |
| Stator vanes per turbine | `864` |
| Total airfoil elements per turbine placeholder | `1728` |

These counts are placeholders for pitch and packaging only. They are not selected airfoil counts.

## Stage Pitch And Chord Placeholder

| Stage | Rotor / Stator Count | Mean Pitch | Axial Chord Placeholder | Solidity Placeholder |
| ---: | ---: | ---: | ---: | ---: |
| `1` | `88` | `64.1 mm` | `85 mm` | `1.33` |
| `2` | `88` | `64.3 mm` | `85 mm` | `1.32` |
| `3` | `88` | `64.6 mm` | `85 mm` | `1.32` |
| `4` | `96` | `59.5 mm` | `90 mm` | `1.51` |
| `5` | `96` | `59.6 mm` | `90 mm` | `1.51` |
| `6` | `96` | `59.8 mm` | `90 mm` | `1.50` |
| `7` | `104` | `55.4 mm` | `95 mm` | `1.71` |
| `8` | `104` | `55.7 mm` | `95 mm` | `1.71` |
| `9` | `104` | `55.9 mm` | `95 mm` | `1.70` |

Stage axial pitch placeholder:

```text
One turbine stage module: about 0.25 m axial pitch
Active aerodynamic stack: 9 stages * 0.25 m = 2.25 m
```

The chord and solidity values are only map-building placeholders. A real turbine design would require reaction selection, incidence, deviation, loss model, cooling model, stress, vibration, tip clearance, secondary-flow losses, and manufacturability review.

`TF-CALC-000020` adds the first velocity-triangle screen for these row-count and annulus placeholders. It shows that the current generous annulus gives low meanline flow coefficient and high turning demand, so this geometry should be optimized against stage count, annulus area, and turbine speed before airfoil geometry is treated as selected.

## Individual Blade Envelope

Individual blade envelope ranges:

| Field | Front Stage Placeholder | Rear Stage Placeholder |
| --- | ---: | ---: |
| Blade height | `0.255-0.280 m` | `0.325-0.350 m` |
| Axial chord | `85 mm` | `95 mm` |
| Mean pitch | `64 mm` | `56 mm` |
| Solidity | `1.3` | `1.7` |
| Tip radius | `1.025-1.045 m` | `1.080-1.100 m` |
| Tip speed at `3600 RPM` | `386-394 m/s` | `407-415 m/s` |

Unresolved blade and vane features:

- airfoil profile;
- camber and stagger;
- twist;
- stage reaction and velocity-triangle closure;
- root platform and attachment;
- tip clearance;
- tip shroud or unshrouded decision;
- cooling passages or film-cooling holes;
- coatings;
- material selection;
- stress, creep, fatigue, and vibration limits.

## Finding

Use the following as the first blade/stator geometry placeholder:

```text
Stages: 9 axial turbine stages
Rotor rows: 9
Stator rows: 9
Rotor blades per turbine: 864
Stator vanes per turbine: 864
Tip diameter range: 2.05-2.20 m
Blade height range: 0.255-0.350 m
Stage axial pitch: about 0.25 m
Active aerodynamic stack length: about 2.25 m
```

This is sufficient for the next public-safe turbine map and casing-envelope pass. It is not enough for blade stress, cooling, manufacturability, or CAD release.

Supersession note: `TF-CALC-000026` reruns this `9` stage placeholder around the recommended `12` stage / `0.85x` annulus corridor. Use `TF-CALC-000026` as the active conceptual blade/stator geometry baseline; keep this report as design-history context.

## Required Follow-On Work

- Create a turbine map placeholder with stage loading, flow coefficient, pressure ratio, and efficiency points.
- Use `TF-CALC-000026` as the active geometry basis for the next turbine map placeholder.
- Define tip clearance and seal leakage placeholder.
- Define material and cooling boundary assumptions.
- Define rotor disk and blade-root interface placeholders.
- Add creep, fatigue, vibration, and overspeed review before any detailed blade geometry.
