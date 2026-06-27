# Brayton Compressor Blade Geometry First-Pass Model

> **Record status: superseded for go-forward design.** Option B / single-motor-per-train baseline (TF-SPEC-000007). Active authority: **TF-SPEC-000009** — **6 installed / 4 running / 2 standby**, **17 stage cassettes**, **one embedded motor per stage**.


Serial: `TF-CALC-000007`
Status: ready-for-review
Source artifacts: `TF-SPEC-000007`, `TF-CALC-000002`, `TF-CALC-000003`

## Table Of Contents

- [Purpose](#purpose)
- [Boundary](#boundary)
- [Selected Compressor Basis](#selected-compressor-basis)
- [Annulus Geometry](#annulus-geometry)
- [Blade Row Count](#blade-row-count)
- [Blade Pitch Placeholder](#blade-pitch-placeholder)
- [Chord And Solidity Placeholder](#chord-and-solidity-placeholder)
- [Blade Geometry Closeout Values](#blade-geometry-closeout-values)
- [Airfoil Geometry Boundary](#airfoil-geometry-boundary)
- [Additive Manufacturing Notes](#additive-manufacturing-notes)
- [Open Geometry Items](#open-geometry-items)
- [Finding](#finding)

## Purpose

This artifact closes the first public-safe conceptual blade geometry calculation pass for the selected Brayton helium compressor.

It captures row count, annulus geometry, blade count, pitch, and chord/solidity placeholders. It does not define a final airfoil, blade twist, blade stress, manufacturing drawing, inspection plan, or vendor-equivalent compressor design.

## Boundary

This artifact may define:

- conceptual annulus dimensions;
- rotor and stator row counts;
- placeholder blade counts;
- pitch and chord ranges;
- unresolved aerodynamic geometry fields.

This artifact must not be used as build-ready blade geometry. Final blade shape, twist, camber, incidence, stagger, root attachment, stress, fatigue, and manufacturability remain unresolved.

## Selected Compressor Basis

| Quantity | Value |
| --- | ---: |
| Compressor type | `multi-stage axial helium compressor` |
| Selected stage count | `10 axial stages` |
| Rotor rows | `10` |
| Stator rows | `10` |
| Tip diameter | `0.70 m` |
| Hub-to-tip diameter ratio | `0.65` |
| Hub diameter | `0.455 m` |
| Mean diameter | `0.578 m` |
| Approximate speed | `10,900 RPM` |
| Tip speed | `~400 m/s` |
| Axial inlet velocity | `~111 m/s` |
| Flow coefficient | `~0.28` |

## Annulus Geometry

| Annulus Quantity | Placeholder |
| --- | ---: |
| Tip radius | `0.350 m` |
| Hub radius | `0.228 m` |
| Mean radius | `0.289 m` |
| Radial blade span | `0.1225 m` |
| Annulus area | `0.222 m2` |
| Tip circumference | `2.199 m` |
| Mean circumference | `1.814 m` |
| Hub circumference | `1.429 m` |

The annulus is treated as constant through this first placeholder. Real compressor design may require changing annulus area, hub line, tip line, or stage-by-stage geometry after pressure ratio, density rise, map shape, and diffusion limits are modeled.

## Blade Row Count

| Row Type | Count | Notes |
| --- | ---: | --- |
| Rotor rows | `10` | One rotor row per stage. |
| Stator rows | `10` | One stator row per stage for first-pass packaging. |
| Total aerodynamic rows | `20` | Excludes inlet guide vanes, exit guide vanes, seals, and structural features. |

Optional future rows:

- inlet guide vane row;
- exit guide vane row;
- variable stator row placeholders if part-load control requires them.

## Blade Pitch Placeholder

Use `48` rotor blades per row as the first layout placeholder. Stator count may start at `48` vanes per row for symmetry, then change after acoustic, wake, and forcing checks.

| Radius Basis | Diameter | Circumference | Pitch At `48` Blades |
| --- | ---: | ---: | ---: |
| Hub | `0.455 m` | `1.429 m` | `29.8 mm` |
| Mean | `0.578 m` | `1.814 m` | `37.8 mm` |
| Tip | `0.70 m` | `2.199 m` | `45.8 mm` |

The selected first-pass blade count is:

```text
Rotor blades per row: 48
Stator vanes per row: 48 placeholder
```

The actual blade/vane counts may diverge by row after forcing, modal, and aerodynamic checks.

## Chord And Solidity Placeholder

Use mean pitch as the initial chord basis:

```text
mean pitch = 37.8 mm
conceptual solidity range = 1.1-1.4
mean chord range = 41.6-52.9 mm
selected mean chord placeholder = 45 mm
```

| Quantity | Placeholder |
| --- | ---: |
| Mean pitch | `37.8 mm` |
| Solidity range | `1.1-1.4` |
| Mean chord range | `42-53 mm` |
| Selected mean chord placeholder | `45 mm` |
| Axial chord placeholder | `35-45 mm` |
| Rotor-stator axial gap placeholder | `8-12 mm` |

These values are packaging placeholders only. They are not validated diffusion, incidence, turning, Mach, or stress values.

## Blade Geometry Closeout Values

The current conceptual pass closes the blade-row package with the following numeric geometry values:

| Field | First-Pass Value |
| --- | ---: |
| Rotor blade count per row | `48` |
| Stator vane count per row | `48` |
| Total rotor blades | `480` |
| Total stator vanes | `480` |
| Total aerodynamic airfoils | `960` |
| Mean pitch | `37.8 mm` |
| Selected mean chord | `45 mm` |
| Mean solidity | `1.19` |
| Hub solidity | `1.51` |
| Tip solidity | `0.98` |
| Blade span | `122.5 mm` |
| Span-to-chord ratio | `2.72` |
| Selected axial chord | `40 mm` |
| Rotor-stator axial gap | `10 mm` |
| Stator-next-rotor axial gap | `10 mm` |
| Stage axial pitch | `110 mm` |
| Ten-stage active aerodynamic length | `1.10 m` |

Selected stage module:

```text
rotor axial chord: 40 mm
rotor-stator gap: 10 mm
stator axial chord: 40 mm
stator-next-rotor gap: 20 mm
stage axial pitch: 110 mm
```

The mean solidity of `1.19` is the active blade-packaging value for the selected `48` blade row. The higher hub solidity and lower tip solidity are expected from constant blade count across radius and must be revisited when twist, diffusion, and stress are modeled.

## Airfoil Geometry Boundary

The following remain unresolved after this geometry closeout:

- airfoil family;
- camber;
- thickness distribution;
- leading-edge radius;
- trailing-edge thickness;
- stagger angle;
- inlet and outlet metal angles;
- twist distribution from hub to tip;
- root and tip section geometry;
- fillets and root stress features;
- surface finish;
- cooling or hollow-wall details;
- row-by-row variation.

## Additive Manufacturing Notes

Additive manufacturing may help reduce blade/disk mass by allowing internal ribs, pockets, hollow sections, or lattice-like structure where stress paths justify them.

Additive manufacturing does not remove the need for:

- overspeed margin;
- fatigue margin;
- inspection access;
- surface finish control;
- balance correction;
- defect acceptance criteria;
- stress and modal review.

## Open Geometry Items

- Decide whether to include inlet guide vanes.
- Decide whether any stator rows are variable.
- Replace constant-annulus geometry with stage-by-stage annulus geometry if needed.
- Define real airfoil geometry.
- Define stress and modal constraints.
- Define tip clearance interaction with casing growth.

## Finding

The first blade geometry placeholder is a `10` stage axial compressor with `10` rotor rows, `10` stator rows, `0.70 m` tip diameter, `0.455 m` hub diameter, `0.1225 m` blade span, and `48` placeholder blades/vanes per row. The first selected mean chord placeholder is `45 mm`, with final airfoil geometry explicitly unresolved.
