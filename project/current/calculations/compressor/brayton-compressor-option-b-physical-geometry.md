# Brayton Compressor Option B Physical Geometry First Pass

> **Record status: superseded for go-forward design.** Option B / single-motor-per-train baseline (TF-SPEC-000007). Active authority: **TF-SPEC-000009** — **6 installed / 4 running / 2 standby**, **17 stage cassettes**, **one embedded motor per stage**.


Serial: `TF-CALC-000019`
Status: ready-for-review
Source artifacts: `TF-SPEC-000007`, `TF-CALC-000007`, `TF-CALC-000008`, `TF-CALC-000009`, `TF-CALC-000013`

## Table Of Contents

- [Purpose](#purpose)
- [Boundary](#boundary)
- [Option B Basis](#option-b-basis)
- [Diameter And Stage Count Sweep](#diameter-and-stage-count-sweep)
- [Selected Physical Geometry Baseline](#selected-physical-geometry-baseline)
- [Blade Geometry Closeout](#blade-geometry-closeout)
- [Stage Module And Compressor Length](#stage-module-and-compressor-length)
- [Rotor Geometry Closeout](#rotor-geometry-closeout)
- [Rotor Mass And Stored Energy](#rotor-mass-and-stored-energy)
- [Casing Geometry Closeout](#casing-geometry-closeout)
- [Overall Compressor Package Envelope](#overall-compressor-package-envelope)
- [Open Items](#open-items)
- [Finding](#finding)

## Purpose

This report reworks the compressor physical geometry calculations around Option B from `TF-CALC-000013`.

It answers the immediate geometry questions:

- stage count;
- diameter;
- blade and vane counts;
- blade pitch and chord;
- active compressor length;
- rotor envelope;
- casing bore, outer diameter, and casing length.

## Boundary

This is a public-safe conceptual geometry artifact. It is not build-ready blade geometry, vendor compressor data, a pressure-vessel design, a stress report, a rotor-dynamic approval, or a safety-class component design.

Final airfoils, blade angles, twist, camber, material allowables, clearances, thermal growth, stress, fatigue, modal behavior, and vendor map data remain unresolved.

## Option B Basis

| Quantity | Value |
| --- | ---: |
| Running compressors | `6` |
| Standby compressors | `2` |
| Installed compressors | `8` |
| Total loop mass flow | `550 kg/s` |
| Mass flow per running compressor | `91.7 kg/s` |
| Power per running compressor | `57.8 MW` |
| Compressor speed | `6500 RPM` |
| 2-pole electrical frequency | `108.3 Hz` |
| Pressure ratio | `2.0` |
| Inlet pressure | `3.75 MPa` |
| Outlet pressure | `7.50 MPa` |
| Inlet temperature | `325 K` |
| Outlet temperature estimate | `446 K` |
| Hub-to-tip diameter ratio | `0.65` |
| Stage loading coefficient | `0.40` |

## Diameter And Stage Count Sweep

| Candidate | Role | Tip Diameter | Stages | Tip Speed | Flow Coeff. | Active Length | Casing OD | Casing Length | Total Airfoils |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| B2 compact aero-friendly endpoint | Smallest Option B diameter; best flow coefficient; longest compressor. | `0.780 m` | `23` | `265 m/s` | `0.23` | `2.46 m` | `1.12 m` | `4.25 m` | `2530` |
| B2.5 balanced geometry baseline | Recommended first physical geometry baseline. | `0.825 m` | `20` | `281 m/s` | `0.19` | `2.17 m` | `1.16 m` | `3.95 m` | `2280` |
| B3 shorter-machine endpoint | Shorter compressor with fewer stages; lower flow coefficient. | `0.850 m` | `19` | `289 m/s` | `0.17` | `2.05 m` | `1.20 m` | `3.85 m` | `2242` |
| B1 current-train-count lower-speed reference | Reference only; supports 4-running architecture but not the Option B train count. | `0.950 m` | `16` | `323 m/s` | `0.12` | `1.75 m` | `1.34 m` | `3.50 m` | `2080` |

Interpretation:

- `0.780 m` is compact and aerodynamically comfortable, but it pushes the machine to about `23` stages.
- `0.850 m` shortens the machine to about `19` stages, but flow coefficient falls to about `0.17`.
- `0.825 m` lands between them: about `20` stages, flow coefficient about `0.19`, and a casing diameter still near the Option B corridor.

## Selected Physical Geometry Baseline

| Field | Selected Value |
| --- | --- |
| Architecture | `6 running + 2 standby` |
| Installed compressor trains | `8` |
| Per-running-train mass flow | `91.7 kg/s` |
| Per-running-train power | `57.8 MW` |
| Compressor speed | `6500 RPM` |
| 2-pole electrical frequency | `108.3 Hz` |
| Selected tip diameter | `0.825 m` |
| Hub-to-tip ratio | `0.65` |
| Hub diameter | `0.536 m` |
| Mean diameter | `0.681 m` |
| Blade span | `144.4 mm` |
| Annulus area | `0.309 m2` |
| Axial velocity | `53.4 m/s` |
| Tip speed | `280.8 m/s` |
| Flow coefficient | `0.19` |
| Estimated axial stages | `20` |
| Stage pressure ratio | `1.0353` |
| Nominal shaft torque | `84.9 kN-m` |

Geometry-first selection:

```text
Use 0.825 m tip diameter as the first Option B physical geometry baseline.
```

This is a refinement inside the previously recommended `0.78-0.85 m` corridor. It does not replace aerodynamic design; it gives the next blade, rotor, casing, and map calculations a single physical package to work from.

## Blade Geometry Closeout

| Field | First-Pass Value |
| --- | --- |
| Rotor rows | `20` |
| Stator rows | `20` |
| Rotor blades per row | `56` |
| Stator vanes per row | `58` |
| Total rotor blades | `1120` |
| Total stator vanes | `1160` |
| Total aerodynamic airfoils | `2280` |
| Hub pitch | `30.1 mm` |
| Mean pitch | `38.2 mm` |
| Tip pitch | `46.3 mm` |
| Selected mean chord | `45.8 mm` |
| Selected axial chord | `41.2 mm` |
| Mean solidity | `1.20` |
| Hub solidity | `1.52` |
| Tip solidity | `0.99` |

Blade-count rule for this pass:

```text
Use 56 rotor blades per row and 58 stator vanes per row.
Allow row-by-row counts to change after forcing, modal, wake, and aero checks.
```

The stator count is intentionally offset from the rotor count as a placeholder to avoid treating same-count rotor/stator forcing as selected.

## Stage Module And Compressor Length

| Field | First-Pass Value |
| --- | --- |
| Rotor axial chord | `41.2 mm` |
| Rotor-stator axial gap | `10.0 mm` |
| Stator axial chord | `41.2 mm` |
| Stator-next-rotor axial gap | `16.0 mm` |
| Stage axial pitch | `108.5 mm` |
| Active aerodynamic stack | `2.17 m` |

Selected stage module:

```text
rotor axial chord: 41.2 mm
rotor-stator gap: 10.0 mm
stator axial chord: 41.2 mm
stator-next-rotor gap: 16.0 mm
stage axial pitch: 108.5 mm
```

## Rotor Geometry Closeout

| Field | First-Pass Value |
| --- | --- |
| Rotor mechanical body length | `2.70 m` |
| Rotor assembly envelope length | `3.25 m` |
| Preliminary bearing span | `2.95 m` |
| Selected central torque-path diameter | `0.25 m` |
| Hub / drum flowpath diameter | `0.536 m` |
| Minimum radial room between torque path and hub OD | `143.1 mm` |
| AM module grouping | `five 4-stage blisk/drum modules` |
| Balance planes | `2 minimum + module trim allowance` |
| Seal land count | `2 primary seal lands + interstage seal features` |

Torque-path check, using `84.9 kN-m` nominal torque and `3.25 m` rotor assembly envelope:

| Shaft / Drum Diameter | Torsional Shear | Twist Across Rotor |
| --- | --- | --- |
| `0.22 m` | `41 MPa` | `0.86 deg` |
| `0.25 m` | `28 MPa` | `0.52 deg` |
| `0.28 m` | `20 MPa` | `0.33 deg` |
| `0.30 m` | `16 MPa` | `0.25 deg` |

Selected rotor construction for this pass:

```text
Five four-stage additive-manufactured blisk/drum modules on a 0.25 m minimum torque-path envelope.
```

## Rotor Mass And Stored Energy

| Field | First-Pass Value |
| --- | --- |
| Raw geometric scale from old `5,000 kg` basis | `13.7 t` |
| Selected first-pass effective rotor mass | `12.0 t` |
| Selected radius of gyration | `0.28 m` |
| Selected effective inertia | `941 kg-m2` |
| Stored energy at `6,500 RPM` | `218 MJ` |

The mass value is an effective rotor placeholder for rotor dynamics and containment energy screening. It must be replaced with a stage-by-stage mass model before approval.

## Casing Geometry Closeout

| Field | First-Pass Value |
| --- | --- |
| Selected radial tip clearance | `1.6 mm` |
| Selected casing bore | `0.828 m` |
| Selected casing outer diameter | `1.16 m` |
| Gross radial casing envelope | `165.8 mm` |
| Minimum radial structural allowance target | `165.7 mm` |
| Pressure design basis for envelope check | `7.5 MPa` |
| Hoop stress scale at `50 mm` wall | `62 MPa` |
| Hoop stress scale at `75 mm` wall | `41 MPa` |
| Selected casing length | `3.95 m` |

Selected casing pressure-envelope placeholder:

```text
Use 1.16 m OD and 0.828 m bore as the current Option B geometric envelope.
Reserve at least 50-75 mm radial structural pressure-wall allowance inside the gross envelope.
```

This is not an ASME or vendor casing design.

## Overall Compressor Package Envelope

First package envelope for the compressor casing only:

| Package Field | First-Pass Value |
| --- | ---: |
| Casing outer diameter | `1.16 m` |
| Casing bore | `0.828 m` |
| Casing length | `3.95 m` |
| Rotor assembly envelope length | `3.25 m` |
| Active aerodynamic stack length | `2.17 m` |
| Motor-generator package | `not included in this casing envelope` |
| External valves, ducts, coolers, skid, maintenance space | `not included in this casing envelope` |

## Open Items

- Replace constant-annulus geometry with stage-by-stage annulus geometry.
- Define blade angles, airfoil family, camber, twist, incidence, stagger, and diffusion limits.
- Re-run compressor map placeholders for `20` stages and the lower Option B speed.
- Re-run rotor dynamics for `12 t`, `0.25 m` torque path, `2.95 m` bearing span, and `218 MJ` stored energy.
- Re-run casing clearance for rotor growth, casing growth, bearing motion, rub strategy, and transient thermal behavior.
- Re-run motor-generator package for `57.8 MW`, `6,500 RPM`, `108.3 Hz`, and the larger compressor inertia.

## Finding

The Option B physical geometry pass selects the following first package:

```text
6 running + 2 standby compressors
6,500 RPM
0.825 m tip diameter
0.536 m hub diameter
0.681 m mean diameter
20 axial stages
56 rotor blades per row
58 stator vanes per row
1,120 rotor blades total
1,160 stator vanes total
2,280 aerodynamic airfoils total
2.17 m active aerodynamic stack
3.25 m rotor assembly envelope
1.16 m casing outer diameter
3.95 m casing length
```

This should replace the old `0.70 m`, `10` stage, `10,900 RPM` compact geometry as the next physical geometry baseline, while keeping the old geometry as a documented reference case.
