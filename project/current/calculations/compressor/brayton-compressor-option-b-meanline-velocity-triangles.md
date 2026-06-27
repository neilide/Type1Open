# Brayton Compressor Option B Mean-Line And Blade-CAD Readiness

> **Record status: superseded for go-forward design.** Option B / single-motor-per-train baseline (TF-SPEC-000007). Active authority: **TF-SPEC-000009** — **6 installed / 4 running / 2 standby**, **17 stage cassettes**, **one embedded motor per stage**.


Serial: `TF-CALC-000022`
Status: ready-for-review
Source artifacts: `TF-SPEC-000007`, `TF-CALC-000006`, `TF-CALC-000007`, `TF-CALC-000019`

## Table Of Contents

- [Purpose](#purpose)
- [Boundary](#boundary)
- [Basis](#basis)
- [Stage-By-Stage Annulus](#stage-by-stage-annulus)
- [Velocity Triangle Screen](#velocity-triangle-screen)
- [Aerodynamic Loading Result](#aerodynamic-loading-result)
- [Airfoil Section Placeholder](#airfoil-section-placeholder)
- [Blade Count And Forcing Check](#blade-count-and-forcing-check)
- [Root Stress And Modal Placeholder](#root-stress-and-modal-placeholder)
- [Tip Clearance And Growth Screen](#tip-clearance-and-growth-screen)
- [Mitigation Sweep](#mitigation-sweep)
- [CAD Readiness Decision](#cad-readiness-decision)
- [Finding](#finding)

## Purpose

This report closes the first missing calculation layer between the Option B compressor package and 3D blade CAD.

It computes:

- stage-by-stage annulus change from helium density rise;
- first mean-line velocity triangles;
- loading checks;
- provisional airfoil-section parameters;
- blade-count forcing frequencies;
- rough root stress and modal placeholders;
- first tip-clearance growth screen.

## Boundary

This is not build-ready blade geometry, vendor data, CFD, FEA, a manufacturing drawing, or a CAD release. It is a first-pass screen to decide whether the current compressor geometry can responsibly move into 3D blade CAD.

## Basis

| Quantity | Value |
| --- | ---: |
| Architecture | `6 running + 2 standby` |
| Compressor speed | `6500 RPM` |
| Tip diameter | `0.825 m` |
| Initial hub-to-tip ratio | `0.65` |
| Stages | `20` |
| Mass flow per running compressor | `91.7 kg/s` |
| Inlet pressure | `3.75 MPa` |
| Outlet pressure | `7.50 MPa` |
| Inlet temperature | `325 K` |
| Outlet temperature | `446 K` |
| Stage pressure ratio | `1.0353` |
| Stage temperature rise | `6.05 K` |
| Stage work | `31.4 kJ/kg` |
| Selected inlet axial velocity from `TF-CALC-000019` | `53.5 m/s` |
| Reaction placeholder | `0.65` |

## Stage-By-Stage Annulus

The first correction is that the annulus should not stay constant. As pressure and density rise, the flow area must shrink if axial velocity is held near the current inlet value.

| Stage Boundary | Pressure | Temperature | Density | Area | Hub Diameter | Hub/Tip | Blade Span | Mean Phi |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `0` | `3.750 MPa` | `325.0 K` | `5.56 kg/m3` | `0.309 m2` | `0.536 m` | `0.650` | `144.4 mm` | `0.23` |
| `1` | `3.882 MPa` | `331.1 K` | `5.65 kg/m3` | `0.304 m2` | `0.542 m` | `0.657` | `141.4 mm` | `0.23` |
| `5` | `4.460 MPa` | `355.2 K` | `6.04 kg/m3` | `0.284 m2` | `0.565 m` | `0.685` | `130.0 mm` | `0.23` |
| `10` | `5.303 MPa` | `385.5 K` | `6.62 kg/m3` | `0.259 m2` | `0.592 m` | `0.718` | `116.3 mm` | `0.22` |
| `15` | `6.307 MPa` | `415.8 K` | `7.30 kg/m3` | `0.235 m2` | `0.618 m` | `0.749` | `103.6 mm` | `0.22` |
| `20` | `7.500 MPa` | `446.0 K` | `8.10 kg/m3` | `0.212 m2` | `0.641 m` | `0.777` | `92.0 mm` | `0.21` |

First-pass annulus rule:

```text
Hold 0.825 m tip diameter.
Increase hub diameter from about 0.536 m at inlet to about 0.641 m at exit.
Blade span tapers from about 144 mm to about 92 mm.
```

## Velocity Triangle Screen

The first velocity-triangle screen uses the current `20` stage package and `0.65` reaction placeholder.

| Stage | Span | U | Alpha1 | Alpha2 | Beta1 | Beta2 | Rotor Turn | Stator Turn | Rotor de Haller | Stator de Haller | Max Mach |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `1` | hub | `183 m/s` | `-22.5 deg` | `70.4 deg` | `75.4 deg` | `31.4 deg` | `44.0 deg` | `92.9 deg` | `0.30` | `0.36` | `0.20` |
| `1` | mean | `232 m/s` | `14.0 deg` | `70.2 deg` | `76.2 deg` | `57.2 deg` | `19.1 deg` | `56.3 deg` | `0.44` | `0.35` | `0.21` |
| `1` | tip | `281 m/s` | `38.4 deg` | `70.9 deg` | `77.4 deg` | `67.1 deg` | `10.3 deg` | `32.5 deg` | `0.56` | `0.42` | `0.23` |
| `10` | hub | `200 m/s` | `-9.2 deg` | `70.2 deg` | `75.6 deg` | `43.8 deg` | `31.8 deg` | `79.4 deg` | `0.34` | `0.34` | `0.19` |
| `10` | mean | `240 m/s` | `19.3 deg` | `70.3 deg` | `76.4 deg` | `59.5 deg` | `16.9 deg` | `51.0 deg` | `0.46` | `0.36` | `0.20` |
| `10` | tip | `281 m/s` | `38.4 deg` | `70.9 deg` | `77.4 deg` | `67.1 deg` | `10.3 deg` | `32.5 deg` | `0.56` | `0.42` | `0.21` |
| `20` | hub | `217 m/s` | `3.6 deg` | `70.2 deg` | `75.9 deg` | `52.0 deg` | `24.0 deg` | `66.6 deg` | `0.39` | `0.34` | `0.18` |
| `20` | mean | `249 m/s` | `24.1 deg` | `70.4 deg` | `76.6 deg` | `61.5 deg` | `15.1 deg` | `46.3 deg` | `0.49` | `0.37` | `0.19` |
| `20` | tip | `281 m/s` | `38.4 deg` | `70.9 deg` | `77.4 deg` | `67.1 deg` | `10.3 deg` | `32.5 deg` | `0.56` | `0.42` | `0.20` |

## Aerodynamic Loading Result

Screening limits used here:

| Check | First-Pass Limit |
| --- | ---: |
| Rotor de Haller | `>= 0.70 preferred` |
| Stator de Haller | `>= 0.70 preferred` |
| Maximum relative/absolute Mach | `< 0.70 preferred for this first pass` |
| Rotor or stator turning | `< 45 deg preferred before detailed diffusion model` |

Current result:

| Result | Value |
| --- | ---: |
| Worst rotor de Haller | `0.30` |
| Worst stator de Haller | `0.34` |
| Maximum Mach in screen | `0.23` |

The Mach number is comfortable, but the loading is not. The current `20` stage, generous-annulus geometry produces excessive turning and poor de Haller ratios.

## Airfoil Section Placeholder

These are the first airfoil-section placeholders for CAD sketches only. They are not approved airfoils.

| Field | First-Pass Placeholder |
| --- | --- |
| Rotor airfoil family | `controlled-diffusion-style placeholder` |
| Stator airfoil family | `controlled-diffusion-style placeholder` |
| Rotor root thickness/chord | `12%` |
| Rotor mean thickness/chord | `10%` |
| Rotor tip thickness/chord | `8%` |
| Stator thickness/chord | `10-12% placeholder` |
| Leading-edge radius | `1.0-1.5% chord` |
| Trailing-edge thickness | `0.6-0.9 mm placeholder` |
| Metal-angle rule | `set from flow angle with +/- 2-4 deg incidence/deviation placeholder` |
| Root fillet minimum | `>= 6 mm placeholder before stress review` |

CAD airfoil rule:

```text
Do not generate final 3D blade solids from these airfoils.
Use them only for schematic section studies until the velocity-triangle loading issue is resolved.
```

## Blade Count And Forcing Check

The current row counts are retained for forcing placeholders:

| Field | Value |
| --- | ---: |
| Rotor blades per row | `56` |
| Stator vanes per row | `58` |
| Shaft frequency | `108.3 Hz` |
| Rotor blade passing frequency | `6067 Hz` |
| Stator vane passing frequency | `6283 Hz` |

The `56/58` count split is acceptable as a first forcing placeholder, but row-by-row counts remain unresolved until the mean-line loading and modal model are improved.

## Root Stress And Modal Placeholder

| Field | First-Pass Value |
| --- | --- |
| Shaft speed | `108.3 Hz` |
| Rotor blade passing frequency | `6067 Hz` |
| Stator vane passing frequency | `6283 Hz` |
| Crude density-speed stress scale | `349 MPa` |
| Modal separation placeholder | `>= 15% from shaft orders and blade/vane passing families` |
| CAD root status | `placeholder only until FEA/modal model exists` |

This is a density-speed stress scale, not a real blade-root stress calculation.

## Tip Clearance And Growth Screen

| Field | First-Pass Value |
| --- | --- |
| Prior cold radial clearance | `1.6 mm` |
| Estimated rotor centrifugal radial growth scale | `1.3 mm` |
| Estimated rotor thermal radial growth scale | `0.5 mm` |
| Estimated casing thermal radial growth scale | `0.8 mm` |
| Recommended CAD cold radial clearance placeholder | `2.5 mm` |
| Clearance status | `1.6 mm is not retained for blade CAD; use larger placeholder until rotor/casing model exists` |

The old `1.6 mm` radial clearance is too tight for CAD if used literally. Use the larger cold-clearance placeholder in schematic CAD until a coupled rotor/casing thermal and centrifugal growth model exists.

## Mitigation Sweep

The current issue is not motor speed; it is the combination of low axial velocity, low mean-line flow coefficient, and too much stage work per row. This sweep shows which directions help.

| Stages | Axial Velocity | Inlet Hub/Tip | Inlet Span | Mean Rotor de Haller | Mean Stator de Haller | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `20` | `55 m/s` | `0.66` | `139 mm` | `0.45` | `0.36` | fails loading screen |
| `20` | `75 m/s` | `0.77` | `96 mm` | `0.52` | `0.47` | fails loading screen |
| `20` | `95 m/s` | `0.82` | `74 mm` | `0.57` | `0.56` | fails loading screen |
| `20` | `110 m/s` | `0.85` | `63 mm` | `0.61` | `0.61` | fails loading screen |
| `25` | `55 m/s` | `0.66` | `139 mm` | `0.53` | `0.42` | fails loading screen |
| `25` | `75 m/s` | `0.77` | `96 mm` | `0.59` | `0.53` | fails loading screen |
| `25` | `95 m/s` | `0.82` | `74 mm` | `0.64` | `0.61` | fails loading screen |
| `25` | `110 m/s` | `0.85` | `63 mm` | `0.67` | `0.66` | fails loading screen |
| `30` | `55 m/s` | `0.66` | `139 mm` | `0.59` | `0.48` | fails loading screen |
| `30` | `75 m/s` | `0.77` | `96 mm` | `0.65` | `0.58` | fails loading screen |
| `30` | `95 m/s` | `0.82` | `74 mm` | `0.69` | `0.66` | fails loading screen |
| `30` | `110 m/s` | `0.85` | `63 mm` | `0.72` | `0.71` | pass-ish |
| `35` | `55 m/s` | `0.66` | `139 mm` | `0.64` | `0.53` | fails loading screen |
| `35` | `75 m/s` | `0.77` | `96 mm` | `0.69` | `0.63` | fails loading screen |
| `35` | `95 m/s` | `0.82` | `74 mm` | `0.73` | `0.70` | borderline |
| `35` | `110 m/s` | `0.85` | `63 mm` | `0.75` | `0.74` | pass-ish |

Interpretation:

- More stages help.
- Higher axial velocity helps.
- Higher axial velocity requires a tighter annulus and higher hub-to-tip ratio.
- The current `20` stage, `0.65` hub-to-tip inlet geometry is not a final blade-CAD basis.

## CAD Readiness Decision

| CAD Level | Status | Reason |
| --- | --- | --- |
| Overall compressor envelope CAD | `ready for schematic CAD` | Diameter, casing length, rotor envelope, and train count exist. |
| Annulus / hub-tip skeleton CAD | `ready for revised schematic CAD` | Stage-by-stage hub line is now defined as a first pass. |
| Generic blade placeholder CAD | `allowed only as visual placeholder` | Airfoil sections can be sketched, but loading is not acceptable. |
| Real 3D blade geometry CAD | `not ready` | Velocity triangles fail de Haller / turning screens. |
| Build-ready blade CAD | `not allowed` | Requires reviewed mean-line, map, CFD/FEA or vendor-cleared data, rotor dynamics, and clearance model. |

## Finding

The missing blade-CAD prerequisite calculations are now closed for first pass, and they reveal a blocker:

```text
The current Option B 0.825 m, 20-stage compressor is not ready for real 3D blade CAD.
```

The next geometry revision should keep the motor-friendly `6,500 RPM` architecture but revise the aero package toward:

```text
more stages: about 30-35 rather than 20
higher axial velocity: about 95-110 m/s rather than 53 m/s
tighter inlet annulus: hub-to-tip ratio about 0.80-0.85 rather than 0.65
larger cold radial tip clearance placeholder: about 2.5 mm rather than 1.6 mm
```

Only after that revised mean-line passes the loading screen should real 3D blade CAD begin.
