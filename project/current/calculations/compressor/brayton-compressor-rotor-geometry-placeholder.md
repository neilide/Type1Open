# Brayton Compressor Rotor Geometry First-Pass Model

> **Record status: superseded for go-forward design.** Option B / single-motor-per-train baseline (TF-SPEC-000007). Active authority: **TF-SPEC-000009** — **6 installed / 4 running / 2 standby**, **17 stage cassettes**, **one embedded motor per stage**.


Serial: `TF-CALC-000008`
Status: ready-for-review
Source artifacts: `TF-SPEC-000007`, `TF-CALC-000004`, `TF-CALC-000007`

## Table Of Contents

- [Purpose](#purpose)
- [Boundary](#boundary)
- [Selected Rotor Basis](#selected-rotor-basis)
- [Rotor Envelope](#rotor-envelope)
- [Stage Module Geometry](#stage-module-geometry)
- [Shaft And Drum Placeholder](#shaft-and-drum-placeholder)
- [Rotor Geometry Closeout Values](#rotor-geometry-closeout-values)
- [Additive-Manufactured Module Assumptions](#additive-manufactured-module-assumptions)
- [Interface Placeholders](#interface-placeholders)
- [Mass And Inertia Tie-In](#mass-and-inertia-tie-in)
- [Open Rotor Geometry Items](#open-rotor-geometry-items)
- [Finding](#finding)

## Purpose

This artifact closes the first public-safe conceptual rotor geometry calculation pass for the selected Brayton `ElectricCompressorTrain`.

It translates the selected compressor basis into rotor length, stage module, shaft/drum, and interface placeholders. It is not a final rotor layout, stress model, modal model, manufacturing drawing, or CAD recipe.

## Boundary

This artifact may define conceptual geometry envelopes and interface placeholders. It must not define build-ready rotor drawings, final blade root geometry, final shaft diameter, final bearing spans, final material allowables, or vendor-specific compressor construction.

## Selected Rotor Basis

| Quantity | Value |
| --- | ---: |
| Compressor type | `axial helium compressor` |
| Selected stage count | `10` |
| Rotor rows | `10` |
| Stator rows surrounding rotor | `10` |
| Tip diameter | `0.70 m` |
| Hub diameter | `0.455 m` |
| Mean diameter | `0.578 m` |
| Approximate speed | `10,900 RPM` |
| Approximate shaft torque | `76 kN-m` |
| Effective rotor mass placeholder | `5,000 kg` |
| Effective radius of gyration placeholder | `0.24 m` |
| Stored energy placeholder | `188 MJ` |

## Rotor Envelope

First-pass rotor envelope:

| Geometry Field | Placeholder |
| --- | ---: |
| Tip diameter envelope | `0.70 m` |
| Hub / drum flowpath diameter | `0.455 m` |
| Mean flowpath diameter | `0.578 m` |
| Blade span | `0.1225 m` |
| Active aerodynamic stack length | `~1.10 m` |
| Rotor mechanical body length | `~1.45 m` |
| Rotor assembly envelope length | `~1.80 m` |
| Coupling and instrumentation allowance | `~0.35 m` |

Definitions:

- Active aerodynamic stack length covers rotor rows, stator row spaces, and conceptual row gaps.
- Rotor mechanical body length covers the blisk/drum stack plus tie features and seal lands.
- Rotor assembly envelope length adds coupling, balance, instrumentation, and inspection allowance.

## Stage Module Geometry

Use a first-pass stage module pitch of `110 mm`.

| Stage Module Field | Placeholder |
| --- | ---: |
| Rotor mean chord | `45 mm` |
| Stator mean chord | `45 mm` |
| Rotor-stator gap | `10 mm` |
| Stator-next-rotor gap | `10 mm` |
| Stage axial pitch | `110 mm` |
| Ten-stage active stack length | `1.10 m` |

This pitch is a packaging placeholder. Real axial spacing must be revisited after compressor map, diffusion, blade stress, and modal constraints exist.

## Shaft And Drum Placeholder

The first rotor geometry assumes an additive-manufactured blisk/drum architecture with a conservative central torque path.

| Field | Placeholder |
| --- | ---: |
| Central shaft / drum outer diameter range | `0.18-0.28 m` |
| Bore / internal routing | `none selected for this pass` |
| Bearing journal locations | `front and rear, outside active stack, ~1.60 m span` |
| Coupling interface diameter | `0.30 m placeholder` |
| Seal land count | `2 primary seal lands plus interstage features` |
| Balance plane count | `2 minimum placeholder` |

The shaft/drum diameter range is not approved for stress. It is only an envelope reservation for later rotor dynamics and CAD layout.

## Rotor Geometry Closeout Values

The current conceptual pass closes the rotor envelope as:

| Field | First-Pass Value |
| --- | ---: |
| Active aerodynamic stack length | `1.10 m` |
| Rotor mechanical body length | `1.45 m` |
| Rotor assembly envelope length | `1.80 m` |
| Preliminary bearing span | `1.60 m` |
| Selected central shaft / torque-path diameter | `0.22 m` |
| Hub / drum flowpath diameter | `0.455 m` |
| Minimum radial room between torque path and hub OD | `117.5 mm` |
| Seal land count | `2 primary seal lands + interstage seal features` |
| Balance planes | `2` |
| Speed probe target | `1 toothed or slotted target placeholder` |
| Vibration probe target zones | `front and rear bearing-adjacent zones` |

Torque-path check, using `76 kN-m` nominal torque:

| Shaft / Drum Diameter | Torsional Shear | Twist Across `1.8 m` |
| ---: | ---: | ---: |
| `0.18 m` | `66 MPa` | `1.73 deg` |
| `0.22 m` | `36 MPa` | `0.77 deg` |
| `0.28 m` | `18 MPa` | `0.30 deg` |

Selected rotor construction for this pass:

```text
Five two-stage additive-manufactured blisk/drum modules on a 0.22 m minimum torque-path envelope.
```

This grouping reduces assembly count compared with ten independent stage modules while keeping module size modest enough for later inspection and replacement studies.

## Additive-Manufactured Module Assumptions

First-pass AM assumptions:

- Rotor stages may be represented as blisk modules rather than separate blades and disks.
- Internal ribs, pockets, or lattice-like structures may be used only where stress paths justify material removal.
- Blade root and disk rim regions remain conservative mass zones.
- Seal lands, coupling interfaces, bearing journals, and balance features remain conservative subtractive/finish-machined zones.
- Inspection, non-destructive evaluation, and surface finish allowances must be included before any final mass claim.

Conceptual module split:

| Module | Count | Notes |
| --- | ---: | --- |
| Front coupling / seal module | `1` | Includes inlet-side seal and coupling placeholders. |
| Additive blisk stage modules | `5` | Two rotor stages per module for the first-pass geometry closeout. |
| Interstage spacer / seal features | `9` | Placeholder features; some may merge into blisk modules. |
| Rear coupling / seal module | `1` | Includes outlet-side seal and drive interface placeholders. |

## Interface Placeholders

Rotor geometry shall reserve interfaces for:

- front and rear bearings;
- thrust control if needed;
- coupling to motor-generator or shaft extension;
- inlet seal;
- outlet seal;
- balance correction planes;
- speed probe target;
- vibration probe target;
- rotor position sensing;
- overspeed trip sensing.

## Mass And Inertia Tie-In

Use the selected additive-manufactured rotor mass basis:

| Quantity | Placeholder |
| --- | ---: |
| Effective rotor mass | `5,000 kg` |
| Radius of gyration | `0.24 m` |
| Effective inertia | `288 kg-m2` |
| Stored energy at `10,900 RPM` | `188 MJ` |

The rotor geometry shall not claim a final mass until the stage modules, shaft, couplings, seal lands, bearing journals, and balance stock are represented in a traceable model.

## Open Rotor Geometry Items

- Define coupling geometry.
- Define inspection allowances.
- Link geometry to a rotor-dynamic model.

## Finding

The first rotor geometry placeholder uses a `1.10 m` active aerodynamic stack, `~1.45 m` rotor mechanical body, and `~1.80 m` rotor assembly envelope for the selected `0.70 m`, `10` stage, `10,900 RPM` compressor. The geometry remains tied to the `5,000 kg` additive-manufactured effective rotor mass placeholder and must be replaced by a traceable rotor model before approval.
