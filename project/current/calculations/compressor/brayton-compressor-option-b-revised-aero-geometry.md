# Brayton Compressor Option B Revised Aero Geometry

> **Record status: superseded for go-forward design.** Option B / single-motor-per-train baseline (TF-SPEC-000007). Active authority: **TF-SPEC-000009** — **6 installed / 4 running / 2 standby**, **17 stage cassettes**, **one embedded motor per stage**.


Serial: `TF-CALC-000025`
Status: ready-for-review
Source artifacts: `TF-SPEC-000007`, `TF-CALC-000019`, `TF-CALC-000022`

## Table Of Contents

- [Purpose](#purpose)
- [Boundary](#boundary)
- [Problem From Prior Mean-Line](#problem-from-prior-mean-line)
- [Candidate Sweep](#candidate-sweep)
- [Selected Revised Aero Baseline](#selected-revised-aero-baseline)
- [Stage-By-Stage Annulus](#stage-by-stage-annulus)
- [Velocity Triangle Check](#velocity-triangle-check)
- [Blade Row And Section Geometry](#blade-row-and-section-geometry)
- [Package Geometry Update](#package-geometry-update)
- [Forcing Stress And Clearance Placeholders](#forcing-stress-and-clearance-placeholders)
- [CAD Readiness](#cad-readiness)
- [Open Items](#open-items)
- [Finding](#finding)

## Purpose

This report performs the detailed next compressor aero geometry pass requested after `TF-CALC-000022`.

It keeps the motor-friendly architecture:

```text
6,500 RPM
6 running + 2 standby compressors
0.825 m tip diameter class
```

and revises the compressor aero package into the `30-35` stage region.

## Boundary

This is a public-safe conceptual aero geometry calculation. It is not a CFD result, FEA result, vendor compressor map, manufacturing drawing, or build-ready CAD package.

## Problem From Prior Mean-Line

`TF-CALC-000022` found that the prior `20` stage, `0.65` inlet hub-to-tip package had comfortable Mach numbers but unacceptable loading:

| Prior Result | Value |
| --- | ---: |
| Prior stages | `20` |
| Prior axial velocity | `~53 m/s` |
| Prior inlet hub-to-tip | `0.65` |
| Worst rotor de Haller | `0.30` |
| Worst stator de Haller | `0.34` |
| CAD readiness | `not ready for real 3D blade CAD` |

## Candidate Sweep

| Candidate | Stages | Axial Velocity | Inlet H/T | Inlet Span | Exit H/T | Exit Span | Worst Rotor dH | Worst Stator dH | Max Mach | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 30-stage high-flow edge | `30` | `110 m/s` | `0.848` | `62.6 mm` | `0.899` | `41.8 mm` | `0.69` | `0.69` | `0.23` | borderline |
| 32-stage selected aero baseline | `32` | `110 m/s` | `0.848` | `62.6 mm` | `0.899` | `41.8 mm` | `0.70` | `0.71` | `0.23` | passes first loading screen |
| 35-stage lower-flow alternate | `35` | `105 m/s` | `0.840` | `65.9 mm` | `0.893` | `43.9 mm` | `0.71` | `0.71` | `0.23` | passes first loading screen |
| 35-stage high-margin alternate | `35` | `110 m/s` | `0.848` | `62.6 mm` | `0.899` | `41.8 mm` | `0.72` | `0.73` | `0.23` | passes first loading screen |

Interpretation:

- `30` stages at `110 m/s` is close, but still borderline.
- `32` stages at `110 m/s` is the first clear pass in this sweep.
- `35` stages gives more loading margin but lengthens the compressor.

## Selected Revised Aero Baseline

| Field | Selected Value |
| --- | --- |
| Architecture | `6 running + 2 standby` |
| Compressor speed | `6500 RPM` |
| Selected stage count | `32` |
| Selected axial velocity | `110 m/s` |
| Tip diameter | `0.825 m` |
| Inlet hub diameter | `0.700 m` |
| Exit hub diameter | `0.741 m` |
| Inlet hub-to-tip | `0.848` |
| Exit hub-to-tip | `0.899` |
| Inlet blade span | `62.6 mm` |
| Exit blade span | `41.8 mm` |
| Stage pressure ratio | `1.0219` |
| Stage temperature rise | `3.78 K` |
| Stage work | `19.6 kJ/kg` |
| Worst rotor de Haller | `0.70` |
| Worst stator de Haller | `0.71` |
| Max screened Mach | `0.23` |

Selection rule:

```text
Select 32 stages at 110 m/s axial velocity as the revised Option B aero baseline.
Retain 35 stages as the higher-margin alternate if map or CFD checks need more diffusion margin.
```

## Stage-By-Stage Annulus

The selected geometry uses a tighter annulus than `TF-CALC-000019`.

| Stage Boundary | Pressure | Temperature | Density | Area | Hub Diameter | Hub/Tip | Blade Span | Mean Phi |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `0` | `3.750 MPa` | `325.0 K` | `5.56 kg/m3` | `0.150 m2` | `0.700 m` | `0.848` | `62.6 mm` | `0.42` |
| `1` | `3.832 MPa` | `328.8 K` | `5.61 kg/m3` | `0.148 m2` | `0.701 m` | `0.850` | `61.9 mm` | `0.42` |
| `8` | `4.460 MPa` | `355.2 K` | `6.04 kg/m3` | `0.138 m2` | `0.711 m` | `0.861` | `57.2 mm` | `0.42` |
| `16` | `5.303 MPa` | `385.5 K` | `6.62 kg/m3` | `0.126 m2` | `0.721 m` | `0.874` | `51.8 mm` | `0.42` |
| `24` | `6.307 MPa` | `415.8 K` | `7.30 kg/m3` | `0.114 m2` | `0.732 m` | `0.887` | `46.7 mm` | `0.42` |
| `32` | `7.500 MPa` | `446.0 K` | `8.10 kg/m3` | `0.103 m2` | `0.741 m` | `0.899` | `41.8 mm` | `0.41` |

Annulus rule for schematic 3D CAD:

```text
Hold tip diameter at 0.825 m.
Use a rising hub line from about 0.700 m inlet to about 0.740 m exit.
Blade span tapers from about 62.6 mm inlet to about 41.8 mm exit.
```

## Velocity Triangle Check

| Stage | Span | U | Alpha1 | Alpha2 | Beta1 | Beta2 | Rotor Turn | Stator Turn | Rotor dH | Stator dH | Max Mach |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `1` | hub | `238 m/s` | `21.0 deg` | `48.6 deg` | `60.7 deg` | `45.9 deg` | `14.8 deg` | `27.6 deg` | `0.70` | `0.71` | `0.21` |
| `1` | mean | `259 m/s` | `25.7 deg` | `49.5 deg` | `62.0 deg` | `49.9 deg` | `12.0 deg` | `23.7 deg` | `0.73` | `0.72` | `0.22` |
| `1` | tip | `281 m/s` | `29.9 deg` | `50.5 deg` | `63.2 deg` | `53.3 deg` | `9.9 deg` | `20.5 deg` | `0.76` | `0.73` | `0.23` |
| `16` | hub | `245 m/s` | `22.6 deg` | `48.8 deg` | `61.1 deg` | `47.3 deg` | `13.8 deg` | `26.3 deg` | `0.71` | `0.71` | `0.20` |
| `16` | mean | `263 m/s` | `26.4 deg` | `49.6 deg` | `62.2 deg` | `50.5 deg` | `11.6 deg` | `23.2 deg` | `0.73` | `0.72` | `0.20` |
| `16` | tip | `281 m/s` | `29.9 deg` | `50.5 deg` | `63.2 deg` | `53.3 deg` | `9.9 deg` | `20.5 deg` | `0.76` | `0.73` | `0.21` |
| `32` | hub | `252 m/s` | `24.1 deg` | `49.1 deg` | `61.5 deg` | `48.6 deg` | `12.9 deg` | `25.0 deg` | `0.72` | `0.72` | `0.19` |
| `32` | mean | `266 m/s` | `27.1 deg` | `49.8 deg` | `62.4 deg` | `51.1 deg` | `11.3 deg` | `22.6 deg` | `0.74` | `0.73` | `0.19` |
| `32` | tip | `281 m/s` | `29.9 deg` | `50.5 deg` | `63.2 deg` | `53.3 deg` | `9.9 deg` | `20.5 deg` | `0.76` | `0.73` | `0.20` |

The selected geometry passes the first de Haller screen, but it remains a mean-line approximation. The next level must replace this with a compressor map or CFD/mean-line solver.

## Blade Row And Section Geometry

| Field | First-Pass Value |
| --- | --- |
| Rotor rows | `32` |
| Stator rows | `32` |
| Rotor blades per row | `64` |
| Stator vanes per row | `66` |
| Total rotor blades | `2,048` |
| Total stator vanes | `2,112` |
| Total aerodynamic airfoils | `4,160` |
| Inlet mean pitch | `37.4 mm` |
| Exit mean pitch | `38.4 mm` |
| Mean chord | `47.4 mm` |
| Axial chord | `42.7 mm` |
| Stage axial pitch | `108.3 mm` |
| Active aerodynamic stack | `3.47 m` |

Airfoil-section placeholders:

| Section Field | Placeholder |
| --- | --- |
| Rotor airfoil family | `controlled-diffusion-style compressor profile placeholder` |
| Stator airfoil family | `controlled-diffusion-style compressor profile placeholder` |
| Rotor root thickness/chord | `12%` |
| Rotor mean thickness/chord | `10%` |
| Rotor tip thickness/chord | `8%` |
| Stator thickness/chord | `10-12%` |
| Leading-edge radius | `1.0-1.5% chord` |
| Trailing-edge thickness | `0.6-0.9 mm` |
| Root fillet placeholder | `>= 6 mm before FEA` |

## Package Geometry Update

| Field | First-Pass Value |
| --- | --- |
| Rotor body length | `4.07 m` |
| Rotor assembly envelope | `4.62 m` |
| Casing bore | `0.830 m` |
| Casing OD | `1.16 m` |
| Casing length | `5.62 m` |
| Selected cold radial clearance placeholder | `2.5 mm` |
| Effective rotor mass placeholder | `14.0 t` |
| Effective rotor inertia placeholder | `1260 kg-m2` |
| Stored energy at 6,500 RPM | `292 MJ` |

This longer compressor supersedes the earlier `2.17 m` active stack only for the revised aero baseline. The older value remains a compact reference case.

## Forcing Stress And Clearance Placeholders

| Field | First-Pass Value |
| --- | --- |
| Shaft frequency | `108.3 Hz` |
| Rotor blade passing frequency | `6933 Hz` |
| Stator vane passing frequency | `7150 Hz` |
| Density-speed stress scale | `349 MPa` |
| Modal separation placeholder | `>= 15% from shaft orders and blade/vane passing families` |

Clearance rule:

```text
Use 2.5 mm cold radial clearance for schematic blade CAD.
Do not return to the older 1.6 mm placeholder without rotor/casing growth analysis.
```

## CAD Readiness

| CAD Level | Status | Reason |
| --- | --- | --- |
| Compressor envelope CAD | `ready for schematic update` | Diameter and casing envelope are defined. |
| Annulus skeleton CAD | `ready for schematic update` | Stage-by-stage hub and tip line are defined. |
| Conceptual 3D blade surface CAD | `ready for non-build conceptual surfaces` | Mean-line loading now passes first screen. |
| Build-ready blade CAD | `not allowed` | Requires reviewed map/CFD/FEA, material, rotor dynamics, clearance stack, and vendor or solver evidence. |

## Open Items

- Replace this first-pass mean-line method with a compressor map or solver-backed mean-line model.
- Decide whether `32` or `35` stages should be carried into the map artifact.
- Define row-by-row blade/vane counts after forcing and modal checks.
- Replace airfoil placeholders with actual section coordinates.
- Run rotor dynamics with the longer `4.6 m` class rotor envelope.
- Run casing and clearance growth around the tighter annulus and `2.5 mm` cold clearance.

## Finding

The revised motor-friendly compressor aero geometry is:

```text
6 running + 2 standby compressors
6,500 RPM
0.825 m tip diameter
32 axial stages
110 m/s axial velocity
0.700 m inlet hub diameter
0.741 m exit hub diameter
0.848 inlet hub-to-tip ratio
0.899 exit hub-to-tip ratio
64 rotor blades per row
66 stator vanes per row
2,048 rotor blades total
2,112 stator vanes total
4,160 aerodynamic airfoils total
3.47 m active aerodynamic stack
4.62 m rotor assembly envelope
5.62 m casing length
```

This closes the next compressor aero geometry pass enough to start non-build conceptual 3D blade surface CAD. It does not authorize build-ready blade CAD.
