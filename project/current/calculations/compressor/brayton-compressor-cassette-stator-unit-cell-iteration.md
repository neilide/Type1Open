# Brayton Compressor Cassette Stator Unit-Cell Iteration

Serial: `TF-CALC-000037`
Status: `coupon-visual-gate-only`
Source artifacts: `TF-SPEC-000009`, `TF-CALC-000036`, `TF-CALC-000040`

> **Flux authority:** tooth/yoke flux numbers in this coupon use rectangular proxies. **Use `TF-CALC-000040` (Geometry IR section replay)** for go-forward flux area authority.

## Purpose

This artifact creates the first stator geometry feedback loop for the cassette induction motor. It defines a `2` slot / `3` tooth review coupon before the full annular stator is regenerated.

The coupon is intended to answer a visual and numerical question: does the local stator section look like a windable laminated motor core with tooth shoes, slot liners, wedges, and coil-side copper packs?

The CAD coupon must **not** stack laminations radially like a top-loaded sandwich. Lamination sheets lie in the tangential-radial plane and stack along the axial direction. The yoke, tooth stems, and tooth shoes are one connected cut profile from each sheet, not separate iron blocks. Solid copper winding packs sit in the slots beside the tooth stems, not on top of the iron stack.

## Basis

| Field | Value |
| --- | --- |
| Source specification | `TF-SPEC-000009` |
| Source geometry report | `TF-CALC-000036` |
| Motor topology | `3-phase, 2-pole, inverted radial-flux induction` |
| Stator slots | `36` |
| Active stack length | `95.0 mm` |
| Air-gap flux density screen | `0.35 T` |

## Unit-Cell Geometry

| Field | Value |
| --- | --- |
| Coupon layout | `3 teeth / 2 slots` |
| Coupon section plane | `tangential-axial sketch, radial build-out` |
| Lamination grain / stack direction | `axial (motor stack length)` |
| Lamination sheet plane | `tangential-radial` |
| Lamination iron profile | `single connected yoke + tooth cut outline per sheet` |
| Slots per pole per phase | `6.0` |
| Slot pitch at air-gap face | `43.6 mm` |
| Coupon tangential width | `104.3 mm` |
| Yoke depth | `78.0 mm` |
| Slot radial depth | `62.0 mm` |
| Tooth stem width | `17.0 mm` |
| Tooth shoe width | `30.0 mm` |
| Tooth shoe depth | `8.0 mm` |
| Slot opening after liner | `7.5 mm` |

## Slot And Winding Pack

| Field | Value |
| --- | --- |
| Gross slot area | `1438 mm2` |
| Slot liner area proxy | `108 mm2` |
| Slot wedge area proxy | `40 mm2` |
| Winding-pack area per slot | `928 mm2` |
| Copper area required per slot proxy | `127 mm2` |
| Fill proxy | `0.14` |
| Current density proxy | `0.8 A/mm2` |
| Lamination witness grooves | `12` |

## Gates

| Check | Calculated | Gate |
| --- | --- | --- |
| Tooth flux density | `0.60 T` | `1.70 T` |
| Yoke flux density | `1.19 T` | `1.60 T` |
| Fill proxy | `0.14` | `<= 0.55` |
| Current density proxy | `0.8 A/mm2` | `<= 8.0 A/mm2` |
| Visual gate | `ready-for-coupon-cad` | `ready-for-coupon-cad` |
| Numeric gate | `pass` | `pass` |

The geometry passes the first coupon gate if it has a visibly distinct yoke, tooth stem, tooth shoe, narrowed slot opening, removable wedge region, slot liner, and copper-pack volume while keeping the first fill/current proxies within review limits.

## CAD Request Snapshot

| Field | Value |
| --- | --- |
| motor_section.build_scope | `stator_unit_cell` |
| motor_section.stator_tooth_stem_width_mm | `17.0` |
| motor_section.stator_tooth_shoe_width_mm | `30.0` |
| motor_section.stator_tooth_shoe_depth_mm | `8.0` |
| motor_section.stator_slot_opening_width_mm | `9.5` |
| motor_section.slot_liner_thickness_mm | `1.0` |
| motor_section.slot_wedge_depth_mm | `5.0` |
| motor_section.slot_wedge_width_mm | `8.0` |
| motor_section.winding_pack_clearance_mm | `2.0` |
| motor_section.lamination_witness_groove_count | `12` |

## Feedback Loop

```text
TF-CALC-000036 full motor basis
-> TF-CALC-000037 stator unit-cell dimensions
-> stator_unit_cell SolidWorks request
-> oversized review coupon CAD
-> visual/numeric review
-> parameter update
-> regenerate coupon before full annular stator
```

## Finding

Use this unit-cell as the next CAD review seed. Do not treat the full annular stator as accepted until this coupon has been visually reviewed and the tooth/slot/coil proportions are accepted.
