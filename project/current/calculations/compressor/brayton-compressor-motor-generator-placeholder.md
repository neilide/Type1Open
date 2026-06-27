# Brayton Compressor Motor-Generator Package First-Pass Model

> **Record status: superseded for go-forward design.** Option B / single-motor-per-train baseline (TF-SPEC-000007). Active authority: **TF-SPEC-000009** — **6 installed / 4 running / 2 standby**, **17 stage cassettes**, **one embedded motor per stage**.


Serial: `TF-CALC-000005`
Status: ready-for-review
Source artifacts: `TF-SPEC-000007`, `TF-CALC-000002`, `TF-CALC-000004`, `TF-CALC-000010`, `TF-CALC-000012`

## Table Of Contents

- [Purpose](#purpose)
- [Boundary](#boundary)
- [Drive Basis](#drive-basis)
- [Voltage And Current Placeholder](#voltage-and-current-placeholder)
- [Candidate Torque Basis](#candidate-torque-basis)
- [Drive Topology Placeholders](#drive-topology-placeholders)
- [Selected Drive Package Closeout](#selected-drive-package-closeout)
- [Industry Availability Review](#industry-availability-review)
- [Public Motor Availability Review](#public-motor-availability-review)
- [Cooling Placeholder](#cooling-placeholder)
- [Trip Behavior Placeholder](#trip-behavior-placeholder)
- [Required Next Data](#required-next-data)
- [Finding](#finding)

## Purpose

This report closes the first motor-generator package calculation pass for the Brayton `ElectricCompressorTrain`.

It is a conceptual balance-of-plant electrical/mechanical interface model. It is not a motor design, power-electronics design, protection design, procurement specification, or safety-class electrical design.

## Boundary

This artifact may define public-safe placeholders for:

- voltage class;
- current estimate;
- torque range;
- drive topology options;
- cooling method fields;
- trip behavior fields.

It must not include proprietary vendor motor designs, controlled plant protection data, classified information, or build-ready electrical drawings.

## Drive Basis

| Quantity | Value |
| --- | ---: |
| Working fluid compressor train | `ElectricCompressorTrain` |
| Per-train compressor power | `86.7 MWe` |
| Running compressor trains | `4` |
| Total running compressor power | `347 MWe` |
| First-pass motor efficiency | `0.98` |
| First-pass power factor | `0.95` |
| Preferred first-pass plant bus / drive input class | `34.5 kV` |
| First-pass motor terminal voltage range | `7.2-13.8 kV engineered package` |

## Voltage And Current Placeholder

Three-phase line current estimate:

```text
I = P / (sqrt(3) * V_line * PF * eta_motor)
```

| Per-Train Power | Current At `13.8 kV` | Current At `34.5 kV` | Current At `69 kV` |
| ---: | ---: | ---: | ---: |
| `86.7 MWe` | `3.90 kA` | `1.56 kA` | `0.78 kA` |
| `57.8 MWe` | `2.60 kA` | `1.04 kA` | `0.52 kA` |
| `43.3 MWe` | `1.95 kA` | `0.78 kA` | `0.39 kA` |

Interpretation:

- `13.8 kV` carries high current for the baseline `86.7 MWe` train, but it is closer to published large motor terminal voltage ranges.
- `34.5 kV` is retained as the plant distribution or drive input class, not as the default motor-drive output voltage.
- `69 kV` remains a future alternate if current or cable/switchgear pain dominates.

## Candidate Torque Basis

| Candidate | Approximate RPM | Approximate Shaft Torque |
| --- | ---: | ---: |
| Selected compact baseline, `0.70 m`, `10` stages | `10,900 RPM` | `76 kN-m` |
| Same-envelope lower-speed alternate, `0.70 m`, `12` stages | `9,900 RPM` | `84 kN-m` |
| Relaxed-speed alternate, `0.85 m`, `10` stages | `9,000 RPM` | `92 kN-m` |
| Same-envelope fallback, `0.70 m`, `15` stages | `8,840 RPM` | `94 kN-m` |

The drive package shall be sized against the preferred and fallback torque range until a final compressor candidate is selected.

## Drive Topology Placeholders

| Topology | Placeholder Status | Notes |
| --- | --- | --- |
| Direct-drive variable-speed motor | `candidate` | Simplest mechanical train, large high-speed motor challenge. |
| Motor-generator with power electronics | `candidate` | Best control flexibility, power-electronics cooling and protection required. |
| Geared motor drive | `not preferred` | Adds gearbox loss, maintenance, and helium-loop integration complexity. |
| Turbine-coupled mechanical shaft | `deferred` | Not part of the current electric compressor train concept. |

Preferred first-pass topology:

```text
Direct or near-direct variable-speed electric drive, 34.5 kV class placeholder.
```

## Selected Drive Package Closeout

The current conceptual pass closes the drive package as:

| Field | Selected First-Pass Value |
| --- | ---: |
| Drive topology | `engineered high-power direct-drive package; LCI or multi-bank VSI to be vendor screened` |
| Plant bus / drive input class | `34.5 kV` |
| Motor terminal voltage target | `7.2-13.8 kV engineered package` |
| Per-train shaft/electric power | `86.7 MWe` |
| Apparent power basis | `93.1 MVA` |
| Power factor | `0.95` |
| Motor efficiency | `0.98` |
| Estimated current at `13.8 kV` motor terminal | `3.90 kA` |
| Estimated current at `7.2 kV` motor terminal | `7.47 kA` |
| Estimated motor/drive loss | `1.77 MWth` |
| Nominal speed | `10,900 RPM` |
| Required 2-pole drive output frequency | `181.7 Hz` |
| Nominal torque | `76 kN-m` |
| Overspeed review point | `11,990 RPM` |

Selected topology:

```text
34.5 kV plant bus feeding an engineered medium-voltage high-power drive package, with motor terminal voltage in the 7.2-13.8 kV class and active magnetic bearing integration.
```

The drive package remains conceptual and must not be treated as a vendor motor design.

## Industry Availability Review

`TF-CALC-000010` adds an industry-limit feasibility screen for the selected compressor drive.

First-pass conclusion:

```text
The selected 86.7 MWe, 10,900 RPM compressor is not electrically impossible, but it is a high-risk custom drive point.
```

Key electrical constraints:

| Constraint | Value | Implication |
| --- | ---: | --- |
| Per-train apparent power | `93.1 MVA` | Large engineered compressor-drive package. |
| Required 2-pole frequency at `10,900 RPM` | `181.7 Hz` | Near the upper edge of public high-power drive frequency examples. |
| Current at `7.2 kV` motor terminal | `7.47 kA` | Points toward parallel banks, reactors, and specialized bus/cable design. |
| Current at `13.8 kV` motor terminal | `3.90 kA` | Lower current, but still a custom large motor-drive package. |
| Broad high-power `120 Hz` target speed | `7,200 RPM` | Would likely require about `1.06 m` tip diameter to preserve `~400 m/s` tip speed. |

Updated drive rule:

```text
Do not treat 34.5 kV as the default VFD output.
Use 34.5 kV as plant bus / drive input class.
Screen compressor RPM against vendor-supported MW, MVA, motor voltage, and output-frequency limits.
```

## Public Motor Availability Review

`TF-CALC-000012` extends the analysis from VFD availability into the motor itself.

Motor-specific conclusion:

```text
Drive current can be improved with more trains, but the motor remains a high-speed/high-power feasibility problem until per-train power or compressor speed is reduced.
```

Public motor envelope summary:

| Public Motor Region | Approximate Public Range | Implication |
| --- | --- | --- |
| High-power compressor motors | `75-100 MW` at about `3,000-6,500 RPM` | Supports fewer large compressors if compressor speed drops and diameter grows. |
| High-speed compressor motors | about `1-20 MW` at `10,000-18,000 RPM` | Supports current `10,900 RPM` only if many more running trains are used. |
| Current selected baseline | `86.7 MW` at `10,900 RPM` | Severe motor pain; public non-severe motor match not found. |
| `8 running + 2 standby` at current speed | `43.4 MW` at `10,900 RPM` | Drive current is much better, but motor remains high/custom. |
| Public-motor comfort at current speed | about `18 running + 2 standby` | About `19.3 MW` per motor; enters public high-speed compressor motor class. |
| Fewer-train motor-comfort path | about `6,500-7,200 RPM` | Larger `~1.06-1.18 m` compressor tip diameter and higher torque. |

Updated motor rule:

```text
Do not treat 8 running + 2 standby as fully solved.
It helps VFD current, but not public motor availability at 10,900 RPM.
```

## Cooling Placeholder

Selected first-pass cooling architecture:

| Cooling Field | First-Pass Value |
| --- | --- |
| Motor stator cooling | `closed water/glycol cooling loop placeholder` |
| Motor rotor cooling | `sealed internal gas/helium-compatible cooling placeholder` |
| Bearing cooling | `separate clean cooling circuit for AMB hardware and touchdown bearings` |
| Power-electronics cooling | `closed liquid cooling loop placeholder` |
| Heat rejection basis | `>= 1.77 MWth per running train plus margin` |
| Helium contamination boundary | `cooling circuits isolated from Brayton helium inventory` |

Cooling is closed for conceptual layout only. Heat exchangers, pumps, redundancy, and thermal transients remain future work.

## Trip Behavior Placeholder

The drive model shall define behavior for:

- normal startup;
- normal shutdown;
- fast trip;
- loss of power;
- overspeed;
- surge-control intervention;
- bearing fault;
- cooling fault;
- bypass valve opening;
- transition to standby compressor train.

Trip behavior is not approved until linked to the compressor map, rotor stored-energy model, and plant control strategy.

First-pass trip behavior selected for analysis:

| Trip Case | First-Pass Behavior |
| --- | --- |
| Normal startup | ramp variable-speed drive along protected map path with bypass/anti-surge available |
| Normal shutdown | controlled ramp-down with bypass/anti-surge available |
| Fast trip | remove drive torque, open anti-surge/bypass as required, coast down under AMB control |
| Loss of power | transition to safe coastdown using backup power for controls/bearings if available |
| Overspeed | trip at reviewed overspeed threshold; `110%` is analysis checkpoint, not approved limit |
| Bearing fault | controlled shutdown if AMB remains available; touchdown/coastdown case required |
| Cooling fault | unload and ramp down before motor/bearing limits are exceeded |
| Standby transition | bring standby train online before or during unloading when plant state allows |

## Required Next Data

- cable/switchgear placeholder;
- motor mass and inertia placeholder;
- startup torque curve;
- trip and coastdown timing;
- protection and isolation assumptions;
- integration with anti-surge controls.
- vendor feasibility review for `~87 MW`, `~93 MVA`, `~182 Hz` continuous duty.
- motor feasibility review for `43-87 MW` at `10,900 RPM`, or architecture change toward `~20 MW` high-speed motors or `~6,500-7,200 RPM` high-power motors.

## Finding

Use `34.5 kV` as the plant bus / drive input placeholder, not as the default motor terminal voltage. The selected `0.70 m`, `10` stage compressor candidate implies about `76 kN-m` torque near `10,900 RPM` and requires about `181.7 Hz` on a 2-pole motor. That is a narrow high-power direct-drive vendor feasibility lane. Public motor data makes the motor itself the gating item: `8 running + 2 standby` helps current but still leaves a `~43 MW`, `10,900 RPM` motor problem. Public-motor-comfort paths are either about `18 running + 2 standby` at current speed, or fewer larger compressors near `6,500-7,200 RPM`.
