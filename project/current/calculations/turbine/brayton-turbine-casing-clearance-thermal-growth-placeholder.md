# Brayton Turbine Casing Thermal Growth And Tip Clearance Placeholder

Serial: `TF-CALC-000030`
Status: ready-for-review
Source artifacts: `TF-SPEC-000008`, `TF-CALC-000018`, `TF-CALC-000026`, `TF-CALC-000028`, `TF-CALC-000029`

## Purpose

This report creates a first casing thermal-growth, seal, and tip-clearance placeholder for the `12` stage / `0.85x` annulus turbine baseline.

The goal is to define conceptual CAD clearance reservations before any internal turbine CAD is generated.

This report is not a pressure-boundary design, casing stress analysis, thermal finite-element model, seal design, tip-clearance certification, inspection procedure, safety case, licensing basis, or operating procedure.

## Boundary

This report may define public-safe thermal-growth estimates, clearance-reservation bands, access zones, and unresolved casing/seal gates.

This report must not define pressure-boundary thicknesses, stress allowables, seal manufacturing geometry, detailed regulated plant layout, vendor data, or regulated operating procedures.

## Thermal Growth Proxy

| Location | Rotor Radial Growth Proxy | Casing Radial Growth Proxy | Differential Proxy |
| --- | ---: | ---: | ---: |
| Front stages | `9.3 mm` | `6.4 mm` | `2.9 mm` |
| Rear stages | `10.0 mm` | `6.9 mm` | `3.1 mm` |

The proxy uses broad placeholder expansion coefficients and temperature deltas. It is useful only for CAD reservation, not clearance certification.

## Clearance And Seal Reservation

| Feature | Conceptual Reservation | CAD Consequence |
| --- | ---: | --- |
| Cold radial tip clearance band | `8-12 mm` | CAD may show visible radial clearance gap. |
| Hot running clearance target | `4-8 mm placeholder` | Requires thermal model before narrowing. |
| Front/rear differential growth allowance | `~2-3 mm proxy` | Stage groups need separate clearance notes. |
| Shaft end seals | `envelope reservation only` | No seal tooth/labyrinth geometry. |
| Borescope/access ports | `front, mid, rear zones` | May reserve service bosses without procedure detail. |
| Casing split/access | `conceptual maintenance split` | No flange bolt pattern or pressure-boundary detail. |

## CAD Readiness Finding

Conceptual internal CAD may proceed if the turbine casing keeps clearance bands visible, reserves seal volumes, reserves front/mid/rear inspection access, and avoids pressure-boundary or seal manufacturing detail.

Detailed casing, tip seal, labyrinth, pressure-boundary, flange, bolt, thermal shield, and inspection-procedure CAD remains blocked until thermal and stress models exist.

## Required Follow-On Work

- Replace thermal-growth proxy with coupled rotor/casing thermal model.
- Add pressure-boundary and casing stress placeholders before casing detail CAD.
- Add leakage and seal-loss placeholder to turbine map work.
- Couple casing growth to rotor dynamics, bearing supports, startup/shutdown transients, and trip cases.
