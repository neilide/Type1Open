# Brayton Turbine Blade Detail Pre-CAD Boundary

Serial: `TF-CALC-000028`
Status: ready-for-review
Source artifacts: `TF-SPEC-000008`, `TF-CALC-000020`, `TF-CALC-000026`, `TF-CALC-000027`

## Purpose

This report closes the blade-detail pre-CAD boundary for the `12` stage turbine baseline by defining conceptual airfoil-section envelopes, twist-envelope limits, cooling placeholders, stress placeholders, and inspection geometry requirements.

The goal is to allow non-build conceptual internal turbine CAD while explicitly blocking detailed or manufacturing-ready blade geometry.

This report is not a build-ready blade design, airfoil-coordinate set, cooling-passage design, root-attachment design, stress certification, fatigue certification, inspection procedure, vendor specification, safety case, licensing basis, or operating procedure.

## Boundary

This report may define broad airfoil families, section-count intent, twist-envelope ranges, inspection-volume reservations, and unresolved analysis gates.

This report must not define exact metal angles, exact airfoil coordinates, camber-line coordinates, cooling-hole layouts, root forms, material allowables, stress limits, manufacturing drawings, vendor data, or regulated operating procedures.

## Conceptual Airfoil And Twist Envelope

| Stage Group | Stages | Chord | Solidity | Blade Height | Twist Envelope | CAD Section Placeholder |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `Front` | `1-3` | `80 mm` | `1.27` | `0.212-0.226 m` | `18-26 deg` | thick, high-turning conceptual section |
| `Front-mid` | `4-6` | `85 mm` | `1.45-1.46` | `0.233-0.247 m` | `16-24 deg` | moderate-thick conceptual section |
| `Rear-mid` | `7-9` | `90 mm` | `1.64-1.65` | `0.254-0.267 m` | `13-21 deg` | moderate conceptual section |
| `Rear` | `10-12` | `95 mm` | `1.83-1.85` | `0.274-0.287 m` | `10-18 deg` | lower-turning conceptual section |

CAD interpretation:

- Conceptual blade CAD may use `3` span stations: hub, mean, and tip.
- Each station may use a smooth generic turbine-airfoil silhouette without published coordinate tables.
- Twist must stay inside the group envelope above and must not be treated as final metal angle.
- Rotor and stator airfoils should remain visibly simplified to prevent accidental manufacturing interpretation.

## Cooling And Material Boundary

| Feature | Pre-CAD Placeholder | CAD Permission |
| --- | --- | --- |
| Hot gas temperature class | `1500-1700 K inlet band` | May label as high-temperature hot section. |
| Material family | `high-temperature turbine alloy / ceramic-composite placeholder` | May reserve material tag only; no allowables. |
| Cooling approach | `unresolved cooling allowance` | May reserve internal volume; do not model holes/passages. |
| Coating | `thermal/environmental coating placeholder` | May reserve surface tag only. |
| Root/platform | `generic root block placeholder` | May model simple nonfunctional blocks; no attachment geometry. |

## Stress, Creep, Fatigue, And Vibration Gates

| Gate | Current Screen | CAD Consequence |
| --- | --- | --- |
| Centrifugal stress | `not solved` | Detailed blade-root and real section CAD blocked. |
| Gas bending stress | `not solved` | Final airfoil thickness and platform CAD blocked. |
| Creep | `not solved for 1500-1700 K gas band` | Material and cooling CAD blocked. |
| Fatigue | `not solved` | Fillets, root detail, and inspection intervals blocked. |
| Blade vibration | `not solved` | Mode-tuned blades and shroud decisions blocked. |
| Overspeed | `bounded by TF-CALC-000029 placeholder only` | Containment and root-detail CAD blocked. |

## Inspection Geometry Reservations

- Conceptual casing CAD should reserve borescope/access zones near front, mid, and rear stage groups.
- Conceptual rotor CAD should reserve witness/inspection bands, but no real inspection procedure or acceptance limit is defined.
- Conceptual blade CAD should keep simplified platforms visible and avoid hidden functional root details.

## CAD Readiness Finding

Conceptual internal turbine CAD may proceed with simplified rotor/stator airfoil solids, generic hub/mean/tip sections, nonfunctional platform blocks, and inspection-volume reservations.

Detailed blade-detail CAD remains blocked for any build, procurement, solver claim, stress claim, cooling claim, manufacturing drawing, or operating-limit claim.

## Required Follow-On Work

- Add reviewed mean-line/aero loss model and reaction distribution.
- Add solver-backed or reviewed stress, creep, fatigue, vibration, and cooling checks.
- Add tip-clearance and casing thermal-growth checks from `TF-CALC-000030` to the CAD recipe gate.
- Keep airfoil geometry non-coordinate, generic, and clearly conceptual until those gates close.
