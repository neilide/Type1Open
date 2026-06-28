# Brayton Compressor Cassette Bearing Design

> **Record status: superseded.** Cassette **AMB** pass (`TF-CALC-000034`) with **10.6 t** train-level rotor basis is obsolete. Active authority: **TF-SPEC-000009** — **per-cassette modular architecture** with **tilting-pad journal + thrust** on a short rotor stub per stage module.


Serial: `TF-CALC-000034`
Status: `draft`
Source artifacts: `TF-SPEC-000009`, `TF-CALC-000004`, `TF-CALC-000031`

## Purpose

This artifact creates the first detailed public-safe bearing design pass for the `CassetteCompressorTrain`.

It expands the active magnetic bearing and touchdown-bearing placeholders into radial support, thrust support, touchdown burden, backup power, and integration requirements.

## Boundary

This is a conceptual sizing artifact. It is not a rotor-dynamic modal model, AMB controller design, touchdown bearing approval, vendor selection, safety-class design, manufacturing drawing, or CAD release.

The stiffness values are scale checks only. They do not prove mode shapes, damping, stability, controller bandwidth, run-up behavior, or coastdown survivability.

## Rotor And Bearing Basis

| Quantity | Value |
| --- | --- |
| Source specification | `TF-SPEC-000009` |
| Rotor effective mass | `10.6 t` |
| Stored energy | `217 MJ` |
| Rotor assembly length | `2.77 m` |
| Active stack length | `1.87 m` |
| Operating speed | `6500 RPM` |
| First critical speed target | `8450 RPM` |
| Bearing span | `2.37 m` |
| Radial AMB stations | `2` |
| Radial journal diameter | `0.300 m` |
| Radial bearing active length | `0.120 m` |

## Radial AMB Screen

| Field | Value |
| --- | --- |
| Total equivalent support stiffness | `8.30 GN/m` |
| Equivalent stiffness per radial station | `4.15 GN/m` |
| Static rotor weight | `104.0 kN` |
| Static load per station | `52.0 kN` |
| Unbalance eccentricity placeholder | `25 um` |
| Total unbalance force | `122.8 kN` |
| Unbalance force per station | `61.4 kN` |
| Radial design force per station | `226.7 kN` |
| Radial pressure proxy | `2005 kPa` |
| Radial surface speed | `102.1 m/s` |
| Damping target per station | `9380 kN-s/m` |

The stiffness scale follows the existing placeholder method:

```text
K_equiv = m_rotor * omega_critical^2
```

This is intentionally conservative because it assumes full rotor mass participation. A real rotor-dynamic model must replace it with modal mass, shaft flexibility, bearing placement, and controller behavior.

## Thrust AMB Screen

| Field | Value |
| --- | --- |
| Thrust runner mean diameter | `0.420 m` |
| Thrust runner width | `0.060 m` |
| Thrust active area proxy | `0.079 m2` |
| Axial thrust review load | `0.80 MN` |
| Axial thrust capacity target | `1.50 MN` |
| Pressure at review load | `10105 kPa` |
| Pressure at target load | `18947 kPa` |

The thrust values are pressure-area scale checks only. Real thrust design must include aerodynamic axial load, pressure transients, start/stop events, magnetic actuator geometry, thermal growth, and emergency unloading behavior.

## Touchdown Bearing Screen

| Field | Value |
| --- | --- |
| Touchdown static load per station | `52.0 kN` |
| Touchdown design load per station | `170.0 kN` |
| Touchdown DN proxy | `1.95 million mm-rpm` |
| Touchdown energy fraction placeholder | `3.0%` |
| Touchdown energy exposure | `6.5 MJ` |
| Equivalent power if dissipated in 60 s | `108 kW` |
| AMB ride-through power placeholder | `75 kW` |
| Probe target count | `4` |

The touchdown bearing case is the major risk item. Even a small fraction of the rotor stored energy is severe, so this architecture must prioritize AMB ride-through, controlled coastdown, and avoiding touchdown except as an emergency event.

## Integration Requirements

- AMB radial stations need probe targets near each bearing station.
- The thrust station needs independent axial position sensing.
- The motor air gap and AMB control gap must share a rotor tolerance stack-up.
- Motor magnetic pull must be included in the unbalance and controller-load model.
- Bearing cooling must remain isolated from the Brayton helium inventory.
- Touchdown bearings require event counters, inspection criteria, and replacement rules.
- Backup power must support controls, sensors, bearing power electronics, and shutdown valves long enough for controlled coastdown or safe transfer.

## Finding

AMB support is plausible as a first architecture placeholder, but touchdown energy and DN are severe and require a vendor-grade rotor-dynamic and backup-bearing event model.

First-pass bearing basis to carry forward:

```text
radial AMB stations: 2
bearing span: 2.37 m
stiffness scale per station: 4.15 GN/m
radial design force per station: 226.7 kN
thrust capacity target: 1.50 MN
touchdown DN proxy: 1.95 million mm-rpm
touchdown energy exposure placeholder: 6.5 MJ
```
