# Brayton Compressor Cassette Stator Cooling Analysis

> **Record status: active go-forward.** Inverted-motor stator cooling via **inter-lamination yoke ducts** and **end-plate manifolds** — satisfies **TF-INV-000001** and **TF-INV-000002**.


Serial: `TF-CALC-000039`
Status: `ready-for-review`
Source artifacts: `TF-SPEC-000009`, `TF-CALC-000035`, `TF-CALC-000040`, `TF-CALC-000036`
Required invariants: `TF-INV-000001`, `TF-INV-000002`

## Purpose

This artifact closes the conceptual stator heat-rejection basis for each cassette embedded motor. It sizes an **internal dielectric-liquid duct loop** against the **~73 kWth** stationary loss target from `TF-CALC-000035` at **0.6% slip**, using a lumped radial + axial thermal network.

**There is no coolant jacket at stator OD.** Stator OD is the air-gap face.

## Boundary

- Stationary stator section only; **no helium coolant** through laminations, slots, or winding region (**TF-INV-000002**).
- Helium may exist outside the hub/flowpath wall but is **not** a stator heat sink.
- Lumped network only — not CFD, FEA, conjugate helium heat transfer, or vendor HX design.
- Per-cassette bearing oil heat (`~4.5 kW` placeholder) rejects to the cassette oil loop → HX → dielectric loop; not mixed into the lamination stack network.

## Loss Inputs

| Quantity | Value |
| --- | --- |
| Shaft output per stage | `5.10 MWe` |
| Motor efficiency | `0.98` |
| Total motor loss | `104.1 kWth` |
| Target slip | `0.6%` |
| Rotor I²R (target slip) | `30.8 kWth` |
| Stator-side loss target | `73.3 kWth` |
| Line current | `760 A` |

### Stator loss split (lumped placeholder)

| Component | Value |
| --- | --- |
| Slot copper I²R | `1.2 kWth` |
| Stator iron core (fundamental + harmonic placeholder) | `44.7 kWth` |
| Stray / end-winding bands | `27.4 kWth` |

## Thermal Network

Radial chain per slot pitch:

```text
copper → slot liner → tooth/yoke iron
  → radial conduction to yoke duct land
  → axial flow in inter-lamination yoke ducts
  → end-plate / clamp-ring manifolds
  → external loop + HX (placeholder)
```

Axial chain:

```text
active stack mid-plane → end laminations → end plate / clamp ring → duct manifolds
```

End-lamination spreading factor applied: `1.008` (`5` × `0.5 mm` each end).

## Duct Geometry (conceptual placeholder)

| Parameter | Value |
| --- | --- |
| Yoke duct count | `6` |
| Duct hydraulic diameter | `8.0 mm` |
| Duct HTC (forced convection screen) | `4200 W/(m²·K)` |
| End-header HTC | `2800 W/(m²·K)` |
| Modeled duct wetted area | `0.014 m²` |
| Required duct wetted area @ screen ΔT | `0.001 m²` |
| Duct area margin | `9.75×` |
| End-header wetted area (both ends) | `0.073 m²` |
| Duct/header mass allowance (`TF-CALC-000035`) | `12.0 kg` |

## Generic Dielectric Coolant Properties (fluid TBD)

| Property | Value |
| --- | --- |
| Density | `900 kg/m³` |
| Specific heat | `2100 J/(kg·K)` |
| Thermal conductivity | `0.120 W/(m·K)` |
| Dynamic viscosity | `2.80e-03 Pa·s` |
| Dielectric class | generic mineral/synthetic dielectric liquid (qualification TBD) |

## Coolant Flow Screens

| Coolant ΔT | Mass flow | Volume flow |
| --- | --- | --- |
| `10.0 K` | `3.49 kg/s` | `3.88 L/s` |
| `12.5 K` | `2.79 kg/s` | `3.10 L/s` |
| `15.0 K` | `2.33 kg/s` | `2.59 L/s` |

Leading screen at **ΔT = 12.5 K**:

- Mass flow: `2.79 kg/s`
- Volume flow: `3.10 L/s`

## Hot-Spot Screens (above coolant)

| Location | ΔT | Gate |
| --- | --- | --- |
| Slot copper hot spot | `2.6 K` | `< 90 K` insulation margin @ 4.16 kV` |
| Tooth iron | `16.6 K` | conceptual lamination limit |
| Yoke iron | `11.3 K` | conceptual lamination limit |

## Sensitivity

| Case | Stator loss |
| --- | --- |
| Baseline 0.6% slip | `73.3 kWth` |
| 1.2% slip (previous basis) | `42.1 kWth` |
| Loss split +10% | `80.6 kWth` |

## Gates

| Gate | Result |
| --- | --- |
| TF-INV-000001 topology preflight | pass |
| TF-INV-000002 zero helium through stator | pass (boundary stated) |
| Duct loop sized for ~73 kWth screen | pass |
| Hot-spot copper below insulation margin screen | pass |

## Explicit Exclusions

- CFD and FEA thermal models
- Helium conjugate heat transfer at hub/flowpath wall
- Bearing-oil HX detail (boundary condition only)
- Winding solid CAD, end plates, duct solid CAD (see Track 4 kernel follow-on)
- Dielectric fluid qualification and partial-discharge testing @ 4.16 kV

## Required Next Work

- Freeze duct count/diameter from this screen and cut yoke ducts in lamination Geometry IR.
- Replace lumped resistances with vendor lamination + liner data and FEA spot checks.
- Couple rotor `30.8 kWth` path through sleeve/hub conduction (separate network).
