# Brayton Compressor Embedded Stage Motor Pole Sizing

> **Record status: active go-forward.** Supports **TF-SPEC-000009** cassette baseline: **6 installed / 4 running / 2 standby**, **17 stage cassettes**, **one embedded motor per stage**.


Serial: `TF-CALC-000032`
Status: `draft`
Source artifacts: `TF-CALC-000005`, `TF-CALC-000012`, `TF-CALC-000031`

## Purpose

This artifact screens compact pole, winding, voltage, insulation, and cooling layouts for the embedded per-stage motor concept attached to the `17` stage `6x4` compressor candidate.

It compares two conceptual topologies:

- radial-flux annular motor packaged inside the compressor hub envelope;
- axial-flux disk motor packaged inside the same stage cassette pitch.

## Boundary

This is a public-safe packaging calculator. It is not a motor electromagnetic design, winding design, insulation coordination study, thermal design, vendor selection, safety-class electrical design, or CAD release.

The calculations use geometric and electrical proxies to identify configurations worth deeper motor design. They do not prove torque density, magnetic loading, loss, vibration, manufacturability, or insulation life.

## Per-Stage Motor Basis

| Quantity | Value |
| --- | --- |
| Source train power | `86.7 MWe` |
| Compressor stages / stage motors | `17` |
| Per-stage motor power | `5.10 MWe` |
| Motor speed | `6500 RPM` |
| Per-stage motor torque | `7.49 kN-m` |
| Power factor | `0.95` |
| Motor efficiency | `0.98` |
| Per-stage heat rejection placeholder | `104 kWth` |
| Hub outer diameter basis | `0.675 m` |
| Motor OD limit after hub clearance | `0.605 m` |
| Minimum inner service bore | `0.220 m` |
| Stage pitch basis | `110 mm` |

Electrical current uses:

```text
I_line = P / (sqrt(3) * V_line * PF * eta)
```

Torque uses:

```text
T = P / omega
omega = 2 * pi * RPM / 60
```

## Sweep Inputs

| Input | Values |
| --- | --- |
| Topologies | `radial_flux_annular`, `axial_flux_disk` |
| Pole counts | `2`, `4`, `6`, `8`, `10`, `12`, `16`, `20`, `24`, `32` |
| Line voltages | `1.0`, `3.3`, `4.16`, `6.6`, `7.2`, `10.0`, `13.8 kV` |
| Turns per phase | `6`, `8`, `10`, `12`, `16`, `20`, `24`, `32` |
| Parallel paths | `2`, `4`, `6`, `8` |
| Insulation build per side | `0.30`, `0.50`, `0.80`, `1.20 mm` |
| Slot/window fill factors | `0.36`, `0.42`, `0.48` |
| Cooling allowance | `4`, `6`, `8`, `10 mm` |

## Packaging Models

Radial-flux annular model:

```text
radial build = stator yoke
             + tooth / liner allowance
             + winding radial height
             + cooling allowance
             + insulation build
             + can / airgap / rotor sleeve allowance
```

Axial-flux disk model:

```text
axial build = stator back iron
            + rotor disk allowance
            + can / gap allowance
            + cooling plates
            + estimated pancake coil stack
```

Both models include conductor insulation diameter, turns per phase, parallel paths, fill factor, cooling allowance, pole pitch, electrical frequency, and line voltage.

## Radial-Flux Top Candidates

| Topology | Poles | Voltage | Freq. | Turns | Paths | Fill | Cool | Line Current | Path Current | Volts/Turn | Ins. Dia. | Radial Build | Axial Build | Radial Margin | Axial Margin | Pole Pitch | Pain | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| radial_flux_annular | `2` | `4.16 kV` | `108 Hz` | `6` | `8` | `0.36` | `4 mm` | `760 A` | `95 A` | `400 V/turn` | `5.1 mm` | `68.4 mm` | `95.0 mm` | `124.1 mm` | `15.0 mm` | `648.0 mm` | `10` | embedded-voltage sweet zone, low frequency, manageable path current |
| radial_flux_annular | `2` | `4.16 kV` | `108 Hz` | `6` | `8` | `0.36` | `6 mm` | `760 A` | `95 A` | `400 V/turn` | `5.1 mm` | `70.4 mm` | `95.0 mm` | `122.1 mm` | `15.0 mm` | `648.0 mm` | `10` | embedded-voltage sweet zone, low frequency, manageable path current |
| radial_flux_annular | `2` | `4.16 kV` | `108 Hz` | `6` | `8` | `0.36` | `8 mm` | `760 A` | `95 A` | `400 V/turn` | `5.1 mm` | `72.4 mm` | `95.0 mm` | `120.1 mm` | `15.0 mm` | `648.0 mm` | `10` | embedded-voltage sweet zone, low frequency, manageable path current |
| radial_flux_annular | `2` | `4.16 kV` | `108 Hz` | `6` | `8` | `0.36` | `10 mm` | `760 A` | `95 A` | `400 V/turn` | `5.1 mm` | `74.4 mm` | `95.0 mm` | `118.1 mm` | `15.0 mm` | `648.0 mm` | `10` | embedded-voltage sweet zone, low frequency, manageable path current |
| radial_flux_annular | `2` | `4.16 kV` | `108 Hz` | `6` | `8` | `0.42` | `4 mm` | `760 A` | `95 A` | `400 V/turn` | `5.1 mm` | `68.4 mm` | `95.0 mm` | `124.1 mm` | `15.0 mm` | `648.0 mm` | `10` | embedded-voltage sweet zone, low frequency, manageable path current |
| radial_flux_annular | `2` | `4.16 kV` | `108 Hz` | `6` | `8` | `0.42` | `6 mm` | `760 A` | `95 A` | `400 V/turn` | `5.1 mm` | `70.4 mm` | `95.0 mm` | `122.1 mm` | `15.0 mm` | `648.0 mm` | `10` | embedded-voltage sweet zone, low frequency, manageable path current |
| radial_flux_annular | `2` | `4.16 kV` | `108 Hz` | `6` | `8` | `0.42` | `8 mm` | `760 A` | `95 A` | `400 V/turn` | `5.1 mm` | `72.4 mm` | `95.0 mm` | `120.1 mm` | `15.0 mm` | `648.0 mm` | `10` | embedded-voltage sweet zone, low frequency, manageable path current |
| radial_flux_annular | `2` | `4.16 kV` | `108 Hz` | `6` | `8` | `0.42` | `10 mm` | `760 A` | `95 A` | `400 V/turn` | `5.1 mm` | `74.4 mm` | `95.0 mm` | `118.1 mm` | `15.0 mm` | `648.0 mm` | `10` | embedded-voltage sweet zone, low frequency, manageable path current |
| radial_flux_annular | `2` | `4.16 kV` | `108 Hz` | `6` | `8` | `0.48` | `4 mm` | `760 A` | `95 A` | `400 V/turn` | `5.1 mm` | `68.4 mm` | `95.0 mm` | `124.1 mm` | `15.0 mm` | `648.0 mm` | `10` | embedded-voltage sweet zone, low frequency, manageable path current |
| radial_flux_annular | `2` | `4.16 kV` | `108 Hz` | `6` | `8` | `0.48` | `6 mm` | `760 A` | `95 A` | `400 V/turn` | `5.1 mm` | `70.4 mm` | `95.0 mm` | `122.1 mm` | `15.0 mm` | `648.0 mm` | `10` | embedded-voltage sweet zone, low frequency, manageable path current |

## Axial-Flux Top Candidates

| Topology | Poles | Voltage | Freq. | Turns | Paths | Fill | Cool | Line Current | Path Current | Volts/Turn | Ins. Dia. | Radial Build | Axial Build | Radial Margin | Axial Margin | Pole Pitch | Pain | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| axial_flux_disk | `4` | `6.6 kV` | `217 Hz` | `6` | `6` | `0.48` | `4 mm` | `479 A` | `80 A` | `635 V/turn` | `4.7 mm` | `192.5 mm` | `62.6 mm` | `0.0 mm` | `42.4 mm` | `324.0 mm` | `10` | embedded-voltage sweet zone, low frequency |
| axial_flux_disk | `4` | `6.6 kV` | `217 Hz` | `6` | `4` | `0.36` | `4 mm` | `479 A` | `120 A` | `635 V/turn` | `5.6 mm` | `192.5 mm` | `64.6 mm` | `0.0 mm` | `40.4 mm` | `324.0 mm` | `10` | embedded-voltage sweet zone, low frequency |
| axial_flux_disk | `4` | `6.6 kV` | `217 Hz` | `6` | `4` | `0.42` | `4 mm` | `479 A` | `120 A` | `635 V/turn` | `5.6 mm` | `192.5 mm` | `64.6 mm` | `0.0 mm` | `40.4 mm` | `324.0 mm` | `10` | embedded-voltage sweet zone, low frequency |
| axial_flux_disk | `4` | `6.6 kV` | `217 Hz` | `6` | `4` | `0.48` | `4 mm` | `479 A` | `120 A` | `635 V/turn` | `5.6 mm` | `192.5 mm` | `64.6 mm` | `0.0 mm` | `40.4 mm` | `324.0 mm` | `10` | embedded-voltage sweet zone, low frequency |
| axial_flux_disk | `4` | `6.6 kV` | `217 Hz` | `8` | `4` | `0.48` | `4 mm` | `479 A` | `120 A` | `476 V/turn` | `5.6 mm` | `192.5 mm` | `64.6 mm` | `0.0 mm` | `40.4 mm` | `324.0 mm` | `10` | embedded-voltage sweet zone, low frequency |
| axial_flux_disk | `8` | `3.3 kV` | `433 Hz` | `6` | `8` | `0.36` | `4 mm` | `958 A` | `120 A` | `318 V/turn` | `5.6 mm` | `192.5 mm` | `64.6 mm` | `0.0 mm` | `40.4 mm` | `162.0 mm` | `10` | embedded-voltage sweet zone |
| axial_flux_disk | `8` | `3.3 kV` | `433 Hz` | `6` | `8` | `0.42` | `4 mm` | `958 A` | `120 A` | `318 V/turn` | `5.6 mm` | `192.5 mm` | `64.6 mm` | `0.0 mm` | `40.4 mm` | `162.0 mm` | `10` | embedded-voltage sweet zone |
| axial_flux_disk | `8` | `3.3 kV` | `433 Hz` | `6` | `8` | `0.48` | `4 mm` | `958 A` | `120 A` | `318 V/turn` | `5.6 mm` | `192.5 mm` | `64.6 mm` | `0.0 mm` | `40.4 mm` | `162.0 mm` | `10` | embedded-voltage sweet zone |
| axial_flux_disk | `8` | `3.3 kV` | `433 Hz` | `8` | `8` | `0.48` | `4 mm` | `958 A` | `120 A` | `238 V/turn` | `5.6 mm` | `192.5 mm` | `64.6 mm` | `0.0 mm` | `40.4 mm` | `162.0 mm` | `10` | embedded-voltage sweet zone |
| axial_flux_disk | `10` | `3.3 kV` | `542 Hz` | `6` | `8` | `0.36` | `4 mm` | `958 A` | `120 A` | `318 V/turn` | `5.6 mm` | `192.5 mm` | `64.6 mm` | `0.0 mm` | `40.4 mm` | `129.6 mm` | `10` | embedded-voltage sweet zone |

## Cross-Topology Comparison

| Topology | Total Pain | Electrical | Insulation | Cooling | Packaging | Mechanical | Fit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| radial_flux_annular | `10` | `1` | `1` | `3` | `1` | `2` | fits |
| axial_flux_disk | `10` | `1` | `2` | `1` | `1` | `3` | fits |

The radial-flux candidates tend to integrate more naturally with the annular hub volume because they spend radial build and preserve most of the stage axial pitch. The axial-flux candidates can use large disk face area, but they spend axial stack thickness inside a `110 mm` stage pitch and become sensitive to coil-layer count.

## Recommended Compact Configuration

Carry the best radial-flux annular configuration as the first embedded stage motor packaging target:

| Field | Selected Value |
| --- | --- |
| Topology | `radial_flux_annular` |
| Pole count | `2` |
| Line voltage | `4.16 kV` |
| Electrical frequency | `108 Hz` |
| Turns per phase | `6` |
| Parallel paths | `8` |
| Line current | `760 A` |
| Current per path | `95 A` |
| Volts per turn | `400 V/turn` |
| Insulation build per side | `0.30 mm` |
| Insulated conductor diameter | `5.1 mm` |
| Cooling allowance | `4.0 mm` |
| Fill factor | `0.36` |
| Required radial build | `68.4 mm` |
| Required axial build | `95.0 mm` |
| Radial margin | `124.1 mm` |
| Axial margin | `15.0 mm` |
| Pole pitch | `648.0 mm` |
| Cooling heat flux proxy | `845 kW/m2` |
| Copper mass placeholder | `31.3 kg` |
| Total pain score | `10` |

This result supports the earlier intuition that `3.3-6.6 kV` is the useful embedded motor voltage range. It keeps line current far below the low-voltage case without forcing `10-13.8 kV` insulation into every cassette.

The selected pole count is also intentionally low. At `6,500 RPM`, electrical frequency rises quickly with pole count:

```text
f_e = RPM * poles / 120
```

High pole counts improve pole-pitch granularity but drive frequency, switching, loss, and slot-pitch pain upward. This first screen therefore favors a low-pole, medium-voltage, multi-parallel-path winding.

## Axial-Flux Alternate

The best axial-flux result is:

| Field | Selected Value |
| --- | --- |
| Topology | `axial_flux_disk` |
| Pole count | `4` |
| Line voltage | `6.6 kV` |
| Electrical frequency | `217 Hz` |
| Turns per phase | `6` |
| Parallel paths | `6` |
| Line current | `479 A` |
| Current per path | `80 A` |
| Volts per turn | `635 V/turn` |
| Insulation build per side | `0.30 mm` |
| Insulated conductor diameter | `4.7 mm` |
| Cooling allowance | `4.0 mm` |
| Fill factor | `0.48` |
| Required radial build | `192.5 mm` |
| Required axial build | `62.6 mm` |
| Radial margin | `0.0 mm` |
| Axial margin | `42.4 mm` |
| Pole pitch | `324.0 mm` |
| Cooling heat flux proxy | `209 kW/m2` |
| Copper mass placeholder | `22.5 kg` |
| Total pain score | `10` |

Carry axial flux as an alternate if later mechanical packaging strongly favors shorter radial build or if the stage cassette can allocate more axial thickness to the motor. It should not replace radial flux as the first hub-integrated baseline until a real electromagnetic and thermal model proves the axial stack can fit without stealing compressor row spacing.

## Follow-On Requirements

- Replace the packing proxy with an electromagnetic sizing model for air-gap flux density, shear stress, tooth/yoke saturation, and torque density.
- Replace the insulation proxy with a reviewed medium-voltage insulation system and partial-discharge screen.
- Replace the cooling proxy with a fluorocarbon-oil thermal network, heat exchanger, pump, and fault model.
- Couple motor rotor/stator mass and airgap tolerances back into the rotor-dynamic model.
- Add CAD envelope placeholders only after radial and axial stack dimensions are reviewed.

## Finding

For the `17` stage embedded stage motor concept, the first compact manageable configuration is a radial-flux annular stage motor in the `3.3-6.6 kV` class with low pole count and multiple parallel paths.

The first candidate to carry forward is:

```text
topology: radial_flux_annular
power: 5.10 MWe per stage
speed: 6500 RPM
torque: 7.49 kN-m per stage
voltage: 4.16 kV
poles: 2
electrical frequency: 108 Hz
line current: 760 A
path current: 95 A
required radial build: 68.4 mm
required axial build: 95.0 mm
```
