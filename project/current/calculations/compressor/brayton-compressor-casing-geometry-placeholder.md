# Brayton Compressor Casing Geometry First-Pass Model

> **Record status: superseded for go-forward design.** Option B / single-motor-per-train baseline (TF-SPEC-000007). Active authority: **TF-SPEC-000009** — **6 installed / 4 running / 2 standby**, **17 stage cassettes**, **one embedded motor per stage**.


Serial: `TF-CALC-000009`
Status: ready-for-review
Source artifacts: `TF-SPEC-000007`, `TF-CALC-000007`, `TF-CALC-000008`

## Table Of Contents

- [Purpose](#purpose)
- [Boundary](#boundary)
- [Selected Compressor Basis](#selected-compressor-basis)
- [Casing Bore And Clearance Placeholder](#casing-bore-and-clearance-placeholder)
- [Pressure Casing Envelope](#pressure-casing-envelope)
- [Casing Geometry Closeout Values](#casing-geometry-closeout-values)
- [Axial Casing Length Placeholder](#axial-casing-length-placeholder)
- [Plenum And Duct Placeholders](#plenum-and-duct-placeholders)
- [Access And Split-Line Placeholders](#access-and-split-line-placeholders)
- [Instrumentation And Control Interfaces](#instrumentation-and-control-interfaces)
- [Open Casing Geometry Items](#open-casing-geometry-items)
- [Finding](#finding)

## Purpose

This artifact closes the first public-safe conceptual casing geometry calculation pass for the selected Brayton helium compressor.

It captures casing bore, clearance, pressure casing, axial length, plenum, access, and interface placeholders. It is not a final pressure vessel design, ASME design, clearance approval, seal design, manufacturing drawing, or CAD recipe.

## Boundary

This artifact may define conceptual casing envelopes and interface placeholders. It must not define final pressure-boundary thickness, final material allowables, final thermal growth, final tip clearance, vendor casing design, or construction-ready drawings.

## Selected Compressor Basis

| Quantity | Value |
| --- | ---: |
| Compressor type | `axial helium compressor` |
| Selected stage count | `10` |
| Rotor tip diameter | `0.70 m` |
| Hub diameter | `0.455 m` |
| Active aerodynamic stack length | `~1.10 m` |
| Rotor assembly envelope length | `~1.80 m` |
| Compressor inlet pressure | `3.75 MPa` |
| Compressor outlet pressure | `7.5 MPa` |
| Compressor outlet temperature estimate | `446 K` |

## Casing Bore And Clearance Placeholder

First-pass tip clearance range:

```text
Conceptual radial tip clearance: 1.0-2.0 mm
Selected placeholder radial clearance: 1.5 mm
```

| Field | Placeholder |
| --- | ---: |
| Rotor tip diameter | `0.700 m` |
| Minimum conceptual casing bore | `0.702 m` |
| Selected conceptual casing bore | `0.703 m` |
| Maximum conceptual casing bore | `0.704 m` |
| Selected radial tip clearance | `1.5 mm` |

The tip clearance placeholder is not a final tolerance. It must be replaced after rotor growth, casing growth, bearing motion, transient thermal behavior, rub strategy, and manufacturing tolerance are modeled.

## Pressure Casing Envelope

Use an envelope allowance around the selected bore until a pressure-boundary calculation exists.

| Field | Placeholder |
| --- | ---: |
| Selected casing bore | `0.703 m` |
| Inner liner / shroud allowance | `25-50 mm radial` |
| Structural casing allowance | `75-150 mm radial` |
| First outer diameter range | `0.95-1.10 m` |
| Selected outer diameter placeholder | `1.00 m` |

This is not a pressure-vessel thickness calculation. Wall thickness, flanges, bolting, split-line design, nozzle reinforcement, material, code class, and inspection requirements remain unresolved.

## Casing Geometry Closeout Values

The current conceptual pass closes the casing envelope as:

| Field | First-Pass Value |
| --- | ---: |
| Rotor tip diameter | `0.700 m` |
| Selected radial tip clearance | `1.5 mm` |
| Selected casing bore | `0.703 m` |
| Tip clearance as blade-span fraction | `1.22%` |
| Selected casing outer diameter | `1.00 m` |
| Gross radial casing envelope | `148.5 mm` |
| Pressure casing material placeholder | `high-strength steel or nickel-alloy pressure casing, final alloy unresolved` |
| Pressure design basis for envelope check | `7.5 MPa` |
| Selected casing length | `2.40 m` |
| Inlet transition allowance | `0.45 m` |
| Active rotor/stator stack | `1.10 m` |
| Exit diffuser / transition allowance | `0.50 m` |
| Seal, bearing, instrumentation allowance | `0.35 m` |

Pressure-envelope scale check:

| Radial Wall / Envelope Thickness | Thin-Wall Hoop Stress Scale At `7.5 MPa` |
| ---: | ---: |
| `35 mm` | `75 MPa` |
| `50 mm` | `53 MPa` |
| `75 mm` | `35 MPa` |
| `148.5 mm gross envelope` | `18 MPa` |

Selected casing pressure-envelope placeholder:

```text
Use 1.00 m OD and 0.703 m bore as the current geometric envelope.
Reserve at least 50 mm radial structural pressure-wall allowance inside the gross envelope.
```

This closes the conceptual casing geometry for layout, but not for pressure-vessel approval.

## Axial Casing Length Placeholder

| Section | Axial Allowance |
| --- | ---: |
| Inlet transition / plenum | `0.35-0.50 m` |
| Active rotor/stator stack | `1.10 m` |
| Exit diffuser / transition | `0.35-0.60 m` |
| Seal, bearing, and instrumentation interfaces | `0.30-0.50 m` |
| Total casing length range | `2.10-2.70 m` |
| Selected casing length placeholder | `2.40 m` |

The casing length placeholder covers compressor casing only. Motor-generator, external piping, valves, skids, and maintenance envelope are separate package geometry items.

## Plenum And Duct Placeholders

Required casing-adjacent flow features:

- inlet plenum or transition from low-pressure-side helium duct;
- exit diffuser or transition to high-pressure-side helium duct;
- anti-surge or bypass connection placeholder;
- drain/vent/instrumentation bosses where applicable;
- thermal expansion interface placeholders.

First-pass plenum rule:

```text
Do not shrink inlet/outlet transitions below the active annulus envelope until pressure-loss and flow-distribution models exist.
```

## Access And Split-Line Placeholders

The casing model shall reserve:

- horizontal or vertical split-line decision placeholder;
- inspection port locations;
- boroscope access placeholder;
- lifting and alignment features;
- casing support feet or trunnion placeholders;
- seal cartridge access;
- bearing access;
- instrumentation replacement access.

No split-line geometry is selected yet.

## Instrumentation And Control Interfaces

Reserve casing interfaces for:

- inlet pressure;
- outlet pressure;
- inlet temperature;
- outlet temperature;
- casing metal temperature;
- vibration probes;
- rotor position probes;
- speed probe;
- surge/flow measurement;
- anti-surge valve connection;
- bypass valve connection;
- seal leakage monitoring.

## Open Casing Geometry Items

- Flange and bolting design.
- Thermal growth model.
- Rotor/casing clearance stack-up.
- Seal cartridge geometry.
- Bearing support geometry.
- Nozzle orientations.
- Maintenance envelope.

## Finding

The first casing geometry placeholder uses a `0.703 m` conceptual casing bore, `1.5 mm` selected radial tip clearance placeholder, `1.00 m` outer diameter placeholder, and `2.40 m` compressor casing length placeholder. These are envelope values only and must not be treated as approved pressure-boundary or clearance design.
