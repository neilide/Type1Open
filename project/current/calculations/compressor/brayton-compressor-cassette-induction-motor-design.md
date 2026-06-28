# Brayton Compressor Cassette Induction Motor Design

Serial: `TF-CALC-000033`
Status: `draft`
Source artifacts: `TF-SPEC-000009`, `TF-CALC-000005`, `TF-CALC-000012`, `TF-CALC-000031`, `TF-CALC-000032`

## Purpose

This artifact creates the first detailed public-safe design pass for the embedded induction motor used in each powered cassette of the `CassetteCompressorTrain`.

It expands the pole-packaging screen into a first induction-specific motor model that includes slip-adjusted frequency, winding package, magnetic package, rotor loss, cooling, and hub-envelope checks.

## Boundary

This is a conceptual sizing artifact. It is not an electromagnetic FEA model, detailed winding design, insulation coordination study, vendor motor design, thermal network, safety-class electrical design, manufacturing drawing, or CAD release.

## Selected Motor Basis

| Quantity | Value |
| --- | --- |
| Source specification | `TF-SPEC-000009` |
| Motor type | `radial-flux annular induction motor` |
| Shaft output per stage | `5.10 MWe` |
| Shaft speed | `6500 RPM` |
| Shaft torque | `7.49 kN-m` |
| Line voltage | `4.16 kV` |
| Poles | `2` |
| Nominal slip | `1.2%` |
| Electrical frequency | `109.65 Hz` |
| Synchronous speed | `6579 RPM` |
| Power factor | `0.95` |
| Efficiency | `0.98` |
| Apparent power | `5.48 MVA` |
| Line current | `760 A` |

Because this is an induction motor, the drive frequency must include slip:

```text
n_sync = 120 * f / poles
n_rotor = n_sync * (1 - slip)
f = n_rotor * poles / (120 * (1 - slip))
```

## Slip Screen

| Slip | Drive Frequency | Synchronous Speed | Air-Gap Power | Rotor I2R Loss | Stator/Other Loss |
| --- | --- | --- | --- | --- | --- |
| `0.5%` | `108.88 Hz` | `6533 RPM` | `5126 kW` | `25.6 kW` | `78.5 kW` |
| `0.6%` | `108.99 Hz` | `6539 RPM` | `5131 kW` | `30.8 kW` | `73.3 kW` |
| `1.0%` | `109.43 Hz` | `6566 RPM` | `5152 kW` | `51.5 kW` | `52.6 kW` |
| `1.2%` | `109.65 Hz` | `6579 RPM` | `5162 kW` | `61.9 kW` | `42.1 kW` |
| `1.5%` | `109.98 Hz` | `6599 RPM` | `5178 kW` | `77.7 kW` | `26.4 kW` |
| `2.0%` | `110.54 Hz` | `6633 RPM` | `5204 kW` | `104.1 kW` | `0.0 kW` |

The selected nominal slip is `1.2%` for frequency screening. **Loss authority for thermal work is `0.6%` slip** per `TF-CALC-000035` (~`73 kWth` stator-side).

## Winding And Slot Package

| Field | Value |
| --- | --- |
| Phases | `3` |
| Slots | `36` |
| Slots per pole per phase | `6.0` |
| Turns per phase | `6` |
| Parallel paths | `8` |
| Phase voltage | `2402 V` |
| Phase current | `760 A` |
| Current per path | `95 A` |
| Volts per turn | `400 V/turn` |
| Bare conductor area | `15.8 mm2` |
| Bare conductor diameter equivalent | `4.5 mm` |
| Insulated conductor diameter equivalent | `5.1 mm` |
| Slot/window area after fill factor | `8142 mm2` |

The winding values are packaging placeholders. A real motor design must replace these with a winding layout, end-turn model, insulation coordination, partial-discharge screen, and harmonic analysis.

## Magnetic And Mechanical Package

| Field | Value |
| --- | --- |
| Mean magnetic diameter | `0.412 m` |
| Air-gap diameter placeholder | `0.392 m` |
| Pole pitch | `648.0 mm` |
| Tooth pitch | `36.0 mm` |
| Stator yoke radial allowance | `45.4 mm` |
| Tooth/liner radial allowance | `18.0 mm` |
| Winding radial allowance | `0.2 mm` |
| Rotor back-iron radial allowance | `29.2 mm` |
| Required radial build | `111.3 mm` |
| Required axial build | `95.0 mm` |
| Radial margin | `81.2 mm` |
| Axial margin | `15.0 mm` |
| Air-gap shear stress proxy | `326 kPa` |
| Rotor surface speed | `133.6 m/s` |
| Synchronous surface speed | `135.2 m/s` |

The air-gap shear stress proxy is calculated from:

```text
tau = T / (2 * pi * r_gap^2 * L_active)
```

It is a torque-density scale check only. It does not prove flux density, saturation margin, rotor-bar stress, or tooth heating.

## Loss And Cooling Screen

| Field | Value |
| --- | --- |
| Total motor loss placeholder | `104.1 kW` |
| Air-gap power placeholder | `5161.9 kW` |
| Rotor I2R loss placeholder | `61.9 kW` |
| Stator and other loss placeholder (@ nominal slip) | `42.1 kW` |
| Stator loss @ 0.6% slip (`TF-CALC-000035`) | `73.3 kW` |
| Legacy OD surface heat flux proxy (superseded) | `845 kW/m2` |
| Duct wetted area (`TF-CALC-000039` basis) | `0.014 m²` |
| Duct heat flux @ target stator loss | `5386 kW/m2` |
| Copper mass placeholder | `31.3 kg` |

Stator cooling is via **inter-lamination yoke ducts and end-plate manifolds** (`TF-CALC-000039`, `TF-INV-000001`). There is **no OD coolant jacket** at the air-gap face. Dielectric fluid selection remains TBD; the duct heat-flux screen uses internal wetted duct area, not `π × D_mean × L` alone.

## Selected Rotor Concept

Use a squirrel-cage induction rotor placeholder for the first detailed pass:

- conductive rotor bars or equivalent cage features contained inside the rotating hub motor sleeve;
- end-ring or equivalent current-return feature outside the helium gas path;
- nonmagnetic retaining/can allowance included in the packaging build;
- no permanent magnets;
- no wound rotor excitation.

The rotor cage and sleeve geometry are not approved until stress, thermal, harmonic loss, manufacturability, and rotor-dynamic effects are modeled.

## Finding

The `4.16 kV`, `2` pole radial-flux annular induction motor remains physically plausible as a first cassette motor basis:

```text
shaft output: 5.10 MWe
shaft speed: 6500 RPM
torque: 7.49 kN-m
line current: 760 A
nominal slip: 1.2%
drive frequency: 109.65 Hz
radial build: 111.3 mm
axial build: 95.0 mm
radial margin: 81.2 mm
axial margin: 15.0 mm
```

The next motor step is an electromagnetic model for tooth/yoke saturation, air-gap flux, rotor cage current, harmonics, losses, starting behavior, and insulation stress.
