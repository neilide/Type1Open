# Brayton Compressor Cassette Motor Rotor/Stator Section Design

> **Record status: active go-forward.** Supports **TF-SPEC-000009** cassette baseline: **6 installed / 4 running / 2 standby**, **17 stage cassettes**, **one embedded motor per stage**.


Serial: `TF-CALC-000035`
Status: `draft`
Source artifacts: `TF-SPEC-000009`, `TF-CALC-000031`, `TF-CALC-000032`, `TF-CALC-000033`

## Purpose

This artifact creates the first public-safe design pass for the embedded induction motor rotor/stator section inside each cassette compressor stage.

It separates stationary stator-section hardware from rotating motor-rotor hardware so the cassette mass model can stop treating the whole motor as one vague hub allowance.

## Boundary

This is a conceptual sizing artifact. It is not electromagnetic FEA, a winding release, a rotor stress report, an insulation coordination study, a thermal network, a vendor motor design, or CAD release.

## Basis

| Quantity | Value |
| --- | --- |
| Source specification | `TF-SPEC-000009` |
| Source motor report | `TF-CALC-000033` |
| Shaft output per stage | `5.10 MWe` |
| Shaft speed | `6500 RPM` |
| Torque | `7.49 kN-m` |
| Line voltage | `4.16 kV` |
| Line current | `760 A` |
| Measured cassette Stage 01 blisk mass | `50.959 kg` |

The motor remains a `3` phase, `2` pole, radial-flux annular induction motor. The stator is stationary inside the rotating cassette hub. The induction rotor cage/back-iron/sleeve rotates with the compressor blisk and hub structure.

## Radial And Axial Section Stack

| Field | Value |
| --- | --- |
| Hub outer radius | `337.5 mm` |
| Motor outer limit radius | `302.5 mm` |
| Stationary service bore radius | `110.0 mm` |
| Stator inner radius | `110.0 mm` |
| Stator outer radius | `195.0 mm` |
| Rotor inner radius | `197.0 mm` |
| Rotor back-iron outer radius | `226.0 mm` |
| Retaining sleeve outer radius | `236.0 mm` |
| Radial air gap | `2.0 mm` |
| Radial margin to motor limit | `66.5 mm` |
| Radial margin to hub OD | `101.5 mm` |
| Active stack length | `95.0 mm` |
| Stage pitch | `110.0 mm` |
| Axial margin | `15.0 mm` |
| Rotor active surface speed | `134.1 m/s` |

First-pass radial order from inside to outside:

```text
stationary service bore / support spine
-> stationary laminated stator yoke, teeth, windings, and cooling jacket
-> radial air gap
-> rotating cage / conductive sleeve
-> rotating rotor back iron
-> retaining sleeve and hub interface
-> cassette blisk hub / helium flowpath boundary
```

This keeps the motor hardware inside the `0.675 m` compressor hub diameter while preserving radial room for structure, seals, coolant routing, and assembly pilots.

## Stationary And Rotating Mass Split

| Item | Mass |
| --- | --- |
| Stationary stator laminations | `34.3 kg` |
| Stationary stator copper | `31.3 kg` |
| Stationary cooling jacket allowance | `14.0 kg` |
| Stationary support allowance | `18.0 kg` |
| Stationary stator section total | `97.6 kg` |
| Rotating motor back iron | `21.0 kg` |
| Rotating cage equivalent | `5.9 kg` |
| Rotating retaining sleeve | `6.1 kg` |
| Rotating end rings | `3.1 kg` |
| Rotating motor interfaces | `18.0 kg` |
| Motor rotor section total | `54.1 kg` |
| Blisk + motor rotor + seal/balance per stage | `127.1 kg` |
| 17-stage rotating row stack | `2.16 t` |
| Nominal full rotating package | `2.61 t` |
| Heavy full rotating package | `3.52 t` |

The `17` stage aero blisk stack from the measured SolidWorks mass is:

```text
50.959 kg/stage * 17 stages = 866 kg
```

The motor rotor section materially raises the rotating mass, but the combined package is still far below the superseded `10.6 t` placeholder.

## Rotor Heat And Slip Target

| Field | Value |
| --- | --- |
| Previous nominal slip | `1.2%` |
| Previous frequency | `109.65 Hz` |
| Previous rotor I2R loss | `61.9 kW` |
| Previous stator/other loss | `42.1 kW` |
| Rotor-section thermal target slip | `0.6%` |
| Target frequency | `108.99 Hz` |
| Target rotor I2R loss | `30.8 kW` |
| Target stator/other loss | `73.3 kW` |
| Rotor share of total motor loss | `30%` |
| Total motor loss placeholder | `104.1 kW` |

The previous `1.2%` slip basis is acceptable for electrical frequency screening, but it puts too much heat into the rotating induction rotor for this cassette topology. The motor rotor/stator section should therefore target low-slip rotor behavior, nominally `0.6%` for this conceptual pass.

That design direction shifts more of the loss burden into the stationary stator package, where sealed liquid cooling is easier to manage. The rotating cage and end rings still need a real heat path through the sleeve/hub and must be checked with electromagnetic and thermal models.

## First-Pass Section Selection

Carry forward this cassette motor section basis:

```text
stator: stationary laminated 3-phase annular stator inside the rotating hub
rotor: squirrel-cage / conductive-sleeve induction rotor attached to the blisk hub
air gap: 2.0 mm radial placeholder
active stack length: 95.0 mm
target slip: 0.6%
target frequency: 108.99 Hz
motor rotor section mass: 54.1 kg/stage
stationary stator section mass: 97.6 kg/stage
rotating mass per powered stage before shared drum allowance: 127.1 kg
nominal full rotating package: 2.61 t
```

## Required Next Work

- Replace the annular mass proxies with CAD sections for the stator package, rotor cage/sleeve, end rings, and assembly pilots.
- Replace the low-slip target with an electromagnetic model for magnetizing current, bar current, harmonics, saturation, end-ring loss, and starting behavior.
- Replace the heat split with a thermal network for stator coolant, rotor heat rejection, hub conduction, bearing oil coupling, and fault transients.
- Confirm rotor sleeve stress, cage retention, end-ring stress, and thermal growth before any build-ready CAD.
