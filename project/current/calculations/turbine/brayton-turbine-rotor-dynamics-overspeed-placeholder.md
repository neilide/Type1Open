# Brayton Turbine Rotor Dynamics And Overspeed Placeholder

Serial: `TF-CALC-000029`
Status: ready-for-review
Source artifacts: `TF-SPEC-000008`, `TF-CALC-000017`, `TF-CALC-000026`, `TF-CALC-000028`

## Purpose

This report creates the first rotor-dynamic, bearing-span, critical-speed, and overspeed-energy placeholder for the `12` stage direct-speed turbine baseline.

The goal is to identify whether conceptual internal turbine CAD needs rotor-dynamic reservations before detailed blade or rotor solids are modeled.

This report is not a rotordynamic analysis, finite-element model, bearing design, shaft design, overspeed protection design, containment design, safety case, licensing basis, or operating procedure.

## Boundary

This report may define public-safe placeholder rotor mass, inertia, speed separation targets, bearing-span concerns, and overspeed-energy scaling.

This report must not define final shaft dimensions, bearing specifications, containment design, material allowables, critical-speed certification, vendor data, or regulated operating procedures.

## Rotor Basis

| Field | Placeholder |
| --- | ---: |
| Shaft speed | `3600 RPM` |
| Active aerodynamic stack | `3.00 m` |
| Rotor assembly envelope | `5.25-6.25 m` |
| Nominal shaft torque | `~875 kN-m` |
| Effective rotating mass | `82,000 kg` |
| Effective inertia | `40,180 kg-m2` |
| Stored energy at 100% speed | `~2.86 GJ` |

## Overspeed Energy Scaling

| Speed Case | Rotor Speed | Stored Energy |
| --- | ---: | ---: |
| `100%` | `3600 RPM` | `2.86 GJ` |
| `110%` | `3960 RPM` | `3.45 GJ` |
| `120%` | `4320 RPM` | `4.11 GJ` |

Stored energy scales with speed squared. Any overspeed placeholder above nominal materially increases containment and trip-system burden.

## Rotor-Dynamic Reservation Targets

| Topic | Placeholder Target | CAD Consequence |
| --- | --- | --- |
| Bearing span | `6.5-7.5 m preliminary reservation` | Casing and foundation CAD should leave bearing/service volume. |
| First lateral critical | `outside 0.75-1.25x running speed` | No rotor CAD lock until reviewed model exists. |
| Torsional modes | `separated from grid, generator, and trip excitations` | Generator coupling CAD remains placeholder. |
| Thrust balance | `unresolved axial load placeholder` | Thrust bearing and balance-piston CAD blocked. |
| Overspeed protection | `required, not designed` | Trip hardware and containment CAD stay envelope-only. |

## CAD Readiness Finding

Conceptual CAD may include a simplified rotor drum, stage station planes, bearing envelope blocks, generator coupling placeholder, and overspeed-protection volume reservation.

Detailed rotor, shaft, disk, blade-root, bearing, coupling, containment, and overspeed hardware CAD remains blocked until a reviewed rotor-dynamic model exists.

## Required Follow-On Work

- Build a real rotor finite-element or equivalent beam model.
- Assign preliminary shaft/drum stiffness, bearing stiffness/damping, seal cross-coupling, and generator-coupling inertia.
- Check lateral, torsional, and axial modes against running speed, grid frequency, trips, and blade passing frequency.
- Revisit stored-energy containment after material and rotor geometry are no longer placeholders.
