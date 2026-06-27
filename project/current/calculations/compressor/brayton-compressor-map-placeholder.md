# Brayton Compressor Map First-Pass Model

> **Record status: superseded for go-forward design.** Option B / single-motor-per-train baseline (TF-SPEC-000007). Active authority: **TF-SPEC-000009** — **6 installed / 4 running / 2 standby**, **17 stage cassettes**, **one embedded motor per stage**.


Serial: `TF-CALC-000006`
Status: ready-for-review
Source artifacts: `TF-SPEC-000007`, `TF-CALC-000002`, `TF-CALC-000003`

## Table Of Contents

- [Purpose](#purpose)
- [Boundary](#boundary)
- [Map Coordinate System](#map-coordinate-system)
- [Design Point](#design-point)
- [Operating Line Placeholder](#operating-line-placeholder)
- [Synthetic First-Pass Map Points](#synthetic-first-pass-map-points)
- [Surge And Choke Placeholders](#surge-and-choke-placeholders)
- [Efficiency Island Placeholder](#efficiency-island-placeholder)
- [Candidate Map Implications](#candidate-map-implications)
- [Control Interfaces](#control-interfaces)
- [Required Next Data](#required-next-data)
- [Finding](#finding)

## Purpose

This report closes the first normalized compressor-map calculation pass for the Brayton `ElectricCompressorTrain`.

It is a conceptual control and calculation artifact. It is not a vendor compressor map, validated aerodynamic map, blade design, surge-control design, or operational procedure.

## Boundary

The map may define normalized corrected speed, corrected flow, pressure ratio, efficiency, surge margin, choke boundary, and operating-line placeholders.

It must not include proprietary vendor maps, build-ready blade geometry, restricted plant operating procedures, or controlled safety-class control settings.

## Map Coordinate System

Use normalized axes until a real compressor map exists:

| Coordinate | Placeholder Definition |
| --- | --- |
| Corrected speed | `N_corr / N_design` |
| Corrected mass flow | `mdot_corr / mdot_design` |
| Pressure ratio | `P_out / P_in` |
| Efficiency | compressor isentropic efficiency placeholder |

Design point normalization:

```text
Corrected speed = 100%
Corrected mass flow = 100%
Pressure ratio = 2.0
Efficiency = 0.85
```

## Design Point

| Quantity | Value |
| --- | ---: |
| Design inlet pressure | `3.75 MPa` |
| Design inlet temperature | `325 K` |
| Design pressure ratio | `2.0` |
| Design outlet pressure | `7.5 MPa` |
| Design outlet temperature | `446 K` |
| Design mass flow per train | `138 kg/s` |
| Design power per train | `86.7 MWe` |
| Selected compressor candidate | `0.70 m`, `10` stages, `~10,900 RPM` |

## Operating Line Placeholder

| Operating Point | Corrected Speed | Corrected Flow | Pressure Ratio | Notes |
| --- | ---: | ---: | ---: | --- |
| Startup protected | `50-70%` | `70-85%` | `1.2-1.5` | Requires bypass or anti-surge path. |
| Low part load | `70-85%` | `80-90%` | `1.4-1.7` | Must remain right of surge line. |
| Normal part load | `80-95%` | `85-100%` | `1.6-1.9` | Requires control schedule. |
| Full design | `100%` | `100%` | `2.0` | Current design point. |
| Overspeed check | `105%` | `100-110%` | `2.0-2.1` | Not approved without rotor and map review. |

## Synthetic First-Pass Map Points

The current pass closes the normalized map with synthetic public-safe points for control and packaging calculations only.

| Point | Corrected Speed | Corrected Flow | Pressure Ratio | Efficiency | Notes |
| --- | ---: | ---: | ---: | ---: | --- |
| Startup protected | `0.60` | `0.80` | `1.35` | `0.72` | Bypass or anti-surge path required. |
| Low part load | `0.78` | `0.86` | `1.60` | `0.80` | Right-of-surge operating region. |
| Normal part load | `0.90` | `0.94` | `1.82` | `0.83` | Normal controlled ramp region. |
| Full design | `1.00` | `1.00` | `2.00` | `0.85` | Selected design point. |
| Overspeed check | `1.05` | `1.06` | `2.06` | `0.84` | Analysis point only; not an approved operating limit. |

Synthetic boundary values:

| Boundary | First-Pass Value |
| --- | ---: |
| Normal minimum corrected flow | `0.80` |
| Protected minimum corrected flow with bypass | `0.70` |
| Nominal design corrected flow | `1.00` |
| Choke review start | `1.15` |
| Choke boundary placeholder | `1.25` |
| Minimum normal surge margin target | `15%` |

These points close the placeholder map for the current conceptual pass. They must be replaced by aerodynamic analysis or vendor map data before cycle performance, surge-control, startup, or trip claims are made.

## Surge And Choke Placeholders

First-pass map boundaries:

| Boundary | Placeholder |
| --- | ---: |
| Surge margin target | `>= 10-15%` |
| Minimum controlled flow | `70% corrected flow` |
| Choke boundary | `115-125% corrected flow` |
| Maximum corrected speed for check | `105%` |
| Overspeed review point | `110% mechanical check` |

The surge margin target means the normal operating line must stay far enough from the eventual surge line that transient uncertainty, measurement uncertainty, and control response are not ignored. For this conceptual pass, the normal operating region is constrained to `>= 0.80` corrected flow unless bypass/anti-surge protection is active.

## Efficiency Island Placeholder

Until a real compressor map exists, use these qualitative efficiency zones:

| Zone | Corrected Flow | Corrected Speed | Efficiency Placeholder |
| --- | ---: | ---: | ---: |
| Near design island | `95-105%` | `95-105%` | `0.85` |
| Normal operating island | `85-110%` | `80-105%` | `0.80-0.85` |
| Startup / transient region | `70-90%` | `50-80%` | `0.65-0.80` |
| Avoid / review required | `<70%` or `>125%` | any | not authorized by this model |

These are placeholders only. They must not be used for final cycle efficiency or thermal balance claims.

## Candidate Map Implications

| Candidate | Map Implication |
| --- | --- |
| `0.70 m`, `10` stages, `10,900 RPM` | Selected compact baseline; higher speed line, shortest active compressor. |
| `0.70 m`, `12` stages, `9,900 RPM` | Same-envelope lower-speed alternate; retained as map context. |
| `0.85 m`, `10` stages, `9,000 RPM` | Larger annulus; lower axial velocity and lower flow coefficient. |
| `0.70 m`, `15` stages, `8,840 RPM` | Same diameter fallback; lower speed but longer compressor and higher torque. |

## Control Interfaces

The compressor map shall eventually connect to:

- variable-speed drive schedule;
- inlet guide vane placeholder if used;
- bypass valve;
- anti-surge valve;
- compressor train start sequence;
- compressor train shutdown sequence;
- standby train transition logic;
- high-pressure and low-pressure loop inventory controls.

## Required Next Data

- validated corrected flow definition;
- aerodynamic or vendor surge line;
- aerodynamic or vendor choke line;
- validated efficiency islands;
- pressure-loss model;
- startup and shutdown path;
- trip transient path;
- anti-surge valve sizing basis;
- control law placeholder.

## Finding

The selected `0.70 m`, `10` stage compact baseline should become the design point for the first normalized compressor map. The map must stay normalized and explicitly provisional until a real aerodynamic model exists.
