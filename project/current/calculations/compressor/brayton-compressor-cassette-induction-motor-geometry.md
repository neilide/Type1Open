# Brayton Compressor Cassette Induction Motor Geometry

Serial: `TF-CALC-000036`
Status: `ready-for-review`
Source artifacts: `TF-SPEC-000009`, `TF-CALC-000033`, `TF-CALC-000035`, `TF-CALC-000040`
Required invariants: `TF-INV-000001` (inverted radial-flux motor; stator OD = air-gap face)

## Purpose

This artifact replaces the smooth-annulus motor placeholder with a calculation-led geometry basis for a `3` phase, `2` pole, inverted radial-flux induction motor.

The goal is to size the stator teeth, slots, winding-pack solids, yoke, squirrel-cage rotor bars, end rings, rotor back iron, and retaining sleeve before generating another CAD request.

Flux saturation screens use **lumped axial path areas** from `TF-CALC-000040` (tip-width × stack; full yoke depth × stack). Historical rectangular slot-opening proxies are retained only for winding-window fallback when IR is unavailable.

## Boundary

This is not an electromagnetic FEA model, motor vendor design, winding release, insulation coordination study, thermal network, or rotor stress approval.

The CAD seeded by this artifact may show teeth, slots, winding-pack solids, rotor bars, end rings, and retaining sleeve. It must not model individual coil turns, strand insulation, or individual laminations.

## Candidate Sweep

| Slots | Bars | B_gap | q | B_tooth | B_yoke | B_rotor | A | Turns/Phase | Pain |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `36` | `46` | `0.40 T` | `6.0` | `0.49 T` | `1.35 T` | `7.55 T` | `498 kA/m` | `371` | `30` |
| `36` | `46` | `0.45 T` | `6.0` | `0.55 T` | `1.52 T` | `8.49 T` | `443 kA/m` | `330` | `30` |
| `36` | `50` | `0.40 T` | `6.0` | `0.49 T` | `1.35 T` | `7.55 T` | `498 kA/m` | `371` | `30` |
| `36` | `50` | `0.45 T` | `6.0` | `0.55 T` | `1.52 T` | `8.49 T` | `443 kA/m` | `330` | `30` |
| `36` | `58` | `0.40 T` | `6.0` | `0.49 T` | `1.35 T` | `7.55 T` | `498 kA/m` | `371` | `30` |
| `36` | `58` | `0.45 T` | `6.0` | `0.55 T` | `1.52 T` | `8.49 T` | `443 kA/m` | `330` | `30` |
| `30` | `46` | `0.40 T` | `5.0` | `0.59 T` | `1.35 T` | `7.55 T` | `498 kA/m` | `371` | `30` |
| `30` | `46` | `0.45 T` | `5.0` | `0.66 T` | `1.52 T` | `8.49 T` | `443 kA/m` | `330` | `30` |

The compact `95 mm` active stack is electrically aggressive. The sweep therefore treats current loading as a pain item instead of hiding it. The selected CAD seed is a geometry basis for the next pass, not proof that the motor is fully closed electromagnetically.

## Selected Geometry Seed

| Field | Value |
| --- | --- |
| Stator slots | `36` |
| Rotor bars | `46` |
| Slots per pole per phase | `6.0` |
| Air-gap flux density proxy | `0.35 T` |
| Air-gap shear stress | `199 kPa` |
| Electrical loading proxy | `569 kA/m` |
| Stator inner / yoke / outer radii | `110.0 / 188.0 / 250.0 mm` |
| Rotor inner / bar outer / back-iron / sleeve radii | `252.0 / 278.0 / 292.0 / 300.0 mm` |
| Slot pitch / tooth width / slot opening | `43.6 / 24.0 / 19.6 mm` |
| Rotor bar area | `208 mm2` |
| End-ring area | `40112 mm2` |
| Estimated turns per phase | `424` |
| Volts per turn | `5.7 V/turn` |

The selected `36` slot / `46` bar combination keeps an integer-slot `3` phase, `2` pole winding basis with `q = 6` slots per pole per phase while avoiding a large common divisor between stator slots and rotor bars.

## Saturation Screen

| Region | Calculated | First Limit / Authority |
| --- | --- | --- |
| Tooth flux density | `0.43 T` | `1.70 T` |
| Stator yoke flux density | `1.19 T` | `1.60 T` |
| Rotor back-iron flux density | `6.61 T` | `1.65 T` |
| Tooth flux path area | `38988.0 mm²·stack` | `TF-CALC-000040 IR cross-section` |
| Yoke flux path area | `7039.5 mm²·stack` | `TF-CALC-000040 IR cross-section` |

Flux area authority for selected seed: `TF-CALC-000040 IR cross-section`.

The low air-gap flux density target is deliberate. A higher `B_gap` would reduce electrical loading but would push the compact stator yoke and rotor back iron toward saturation. The next pass must decide whether to accept more axial length, more radial iron, higher cooling/current loading, or a grouped motor architecture.

## CAD Request Fields

| Field | Value |
| --- | --- |
| stator_slot_count | `36` |
| rotor_bar_count | `46` |
| stator_yoke_outer_radius_mm | `188.0` |
| stator_tooth_tip_width_mm | `24.0` |
| winding_inner_radius_mm | `194.0` |
| winding_outer_radius_mm | `244.0` |
| rotor_bar_outer_radius_mm | `278.0` |
| rotor_bar_width_mm | `8.0` |
| end_ring_inner_radius_mm | `254.0` |
| end_ring_outer_radius_mm | `278.0` |

## Finding

Carry forward this geometry for the next simplified CAD pass:

```text
3 phase / 2 pole induction motor
stator slots: 36
rotor bars: 46
stator inner radius: 110.0 mm
stator yoke outer radius: 188.0 mm
stator outer radius: 250.0 mm
rotor inner radius: 252.0 mm
rotor bar outer radius: 278.0 mm
rotor back-iron outer radius: 292.0 mm
retaining sleeve outer radius: 300.0 mm
air gap: 2.0 mm
active length: 95.0 mm
```

The major remaining risk is not CAD complexity. It is the electrical loading required to make `5.10 MWe` in a `95 mm` active stack. The next electromagnetic model must either prove this with aggressive cooling/current loading or relax the cassette axial allocation.
