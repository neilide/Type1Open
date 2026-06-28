# Brayton Compressor Cassette Stator Lamination Mounting Bolt Analysis

> **Record status: active go-forward.** Through-bolt pattern and lamination hole screen for clamping the stationary stator stack to the support spine / carrier.


Serial: `TF-CALC-000041`
Status: `ready-for-review`
Source artifacts: `TF-SPEC-000009`, `TF-CALC-000035`, `TF-CALC-000039`, `TF-CALC-000040`
Required invariants: `TF-INV-000001`, `TF-INV-000002`

## Purpose

This artifact closes the first conceptual basis for **mounting bolts passing through the laminated yoke region** of the cassette Stage 01 stator. The bolts clamp the lamination stack between end plates against the stationary support spine / stator carrier.

**Bolts remain in the yoke annulus only** (`110`–`188 mm` radius). No through-holes are placed in the tooth/slot band or at the air-gap face (`TF-INV-000001`).

## Boundary

- Conceptual mechanical screen only — not FEA, not ASME/API bolting design, not lamination punch tooling release.
- Assumes clearance holes in every lamination sheet, with load carried through steel end plates and insulating bushings/washers at `4.16 kV`.
- Does not size the support spine, carrier ring, or curvic/cassette flange bolting (separate module-interface work).

## Mounting Concept

```text
stationary support spine / stator carrier (inner bore side)
  ↔ [end plate] ↔ laminated yoke stack (clearance holes) ↔ [end plate]
  ↔ through-bolts (6 × M12) with insulating bushings
  ↔ nuts / jack-screws on carrier side
```

Axial extent:

```text
total laminated stack: 100.0 mm
  = 5 end sheets @ 0.5 mm
  + active sheets (~271 @ 0.35 mm)
  + 5 end sheets
```

## Geometry Basis

| Quantity | Value |
| --- | --- |
| Service bore / stator inner radius | `110.0 mm` |
| Yoke outer radius | `188.0 mm` |
| Stator OD (air-gap face) | `250.0 mm` |
| Yoke cooling ducts | `6` × `Ø8.0 mm` @ `149.0 mm` |
| Winding inner radius | `194.0 mm` |
| Stator lamination mass | `66.7 kg` |
| Stator section total mass | `128.0 kg` |

## Selected Bolt Pattern

Leading concept: **`6` through-bolts** on **`R = 135.0 mm` PCD**, angularly staggered **`30°`** from the `6` yoke duct centers so bolt holes do not intersect duct voids.

| Parameter | Value |
| --- | --- |
| Bolt size | `M12` (`8.8`) |
| Lamination clearance hole | `Ø13.5 mm` |
| End-plate clearance hole | `Ø13.5 mm` |
| Target preload / bolt | `2.5 kN` |
| Minimum edge to duct | `6.0 mm` required |
| Minimum edge to bore | `12.0 mm` required |
| Minimum edge to yoke outer | `10.0 mm` required |
| Minimum creepage to winding | `25.0 mm` required |

### Per-bolt placement screen

| Bolt | Angle | PCD radius | Nearest duct | Edge→duct | Edge→bore | Edge→yoke OD | Creepage→winding |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `B1` | `30°` | `135.0 mm` | `0°` | `64.0 mm` | `18.2 mm` | `46.2 mm` | `52.2 mm` |
| `B2` | `90°` | `135.0 mm` | `120°` | `64.0 mm` | `18.2 mm` | `46.2 mm` | `52.2 mm` |
| `B3` | `150°` | `135.0 mm` | `180°` | `64.0 mm` | `18.2 mm` | `46.2 mm` | `52.2 mm` |
| `B4` | `210°` | `135.0 mm` | `240°` | `64.0 mm` | `18.2 mm` | `46.2 mm` | `52.2 mm` |
| `B5` | `270°` | `135.0 mm` | `240°` | `64.0 mm` | `18.2 mm` | `46.2 mm` | `52.2 mm` |
| `B6` | `330°` | `135.0 mm` | `300°` | `64.0 mm` | `18.2 mm` | `46.2 mm` | `52.2 mm` |

## Load Screen

| Case | Value |
| --- | --- |
| Stator section weight | `1.26 kN` |
| Handling case (`×3.0`) | `3.77 kN` |
| Total clamp preload | `15.0 kN` |
| Service tension / bolt (preload + handling × vibration) | `3.44 kN` |
| Lamination bearing stress (nominal dia × stacked iron length) | `3.0 MPa` |
| Yoke annulus clamp pressure from preload | `0.21 MPa` |
| Bolt tensile utilization vs M12 proof | `6%` |

Preload band target on yoke iron annulus: **`0.05–0.35 MPa`** average pressure to keep laminations seated without over-compressing duct lands.

## Electrical / Isolation Screen

- Through-bolts must use **insulating bushings and washers** so steel hardware does not short laminations or provide a `4.16 kV` flash path to the support spine.
- Minimum metal-to-metal creepage from hole edge to winding pack inner radius: **`52.2 mm`** (limit `25.0 mm` placeholder).
- **No helium path** through bolt clearance gaps — sealant or sealed end-plate joints required at stack ends (`TF-INV-000002`).

## Gates

| Gate | Result |
| --- | --- |
| Bolt pattern clears yoke ducts, bore, and yoke OD | pass |
| Lamination bearing + bolt tensile + preload band | pass |
| Creepage / isolation placeholder | pass |
| No holes in tooth/slot / air-gap band | pass (by placement rule) |

## Explicit Exclusions

- Lamination punch / laser nest and burr control
- End-plate solid CAD and jack-screw detail
- Thread engagement in carrier material
- Torque–tension procedure and thermal preload loss
- FEA of duct-land stress concentration at hole edge

## Required Next Work

- Add `mountingBolts` provenance and aligned clearance holes to lamination Geometry IR (yoke region only). **Done** — see `stator_mounting_bolt_hole` in full-stack Geometry IR.
- Release end-plate / clamp-ring solids tying into `TF-CALC-000039` duct manifolds.
- FEA spot check on yoke ligament between bolt hole and nearest duct.
- Couple to stator carrier / support spine CAD when that module opens.
