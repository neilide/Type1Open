# Brayton Compressor 6x4 Motor-Rotor Sweet Spot

> **Record status: active go-forward.** Supports **TF-SPEC-000009** cassette baseline: **6 installed / 4 running / 2 standby**, **17 independent stage cassettes**, **one embedded motor per stage**. AMB scoring in this report is **historical selection-era** only; active bearing baseline is **per-cassette tilting-pad journal + thrust** on a short rotor stub.


Serial: `TF-CALC-000031`
Status: `ready-for-review`
Source artifacts: `TF-SPEC-000009`, `TF-CALC-000001`, `TF-CALC-000002`, `TF-CALC-000003`, `TF-CALC-000004`, `TF-CALC-000005`, `TF-CALC-000012`, `TF-CALC-000013`, `TF-CALC-000025`

## Purpose

This artifact reopens the `6` installed / `4` running helium compressor architecture and sizes the conventional axial `rotor + stator` compressor against motor, rotor, active magnetic bearing, and per-stage compression burden.

The goal is to identify a physical sweet spot between:

- electrical motor speed, power, current, and public availability;
- rotor speed, tip diameter, stored energy, and torsional burden;
- active magnetic bearing span, stiffness scale, and touchdown severity;
- stage count, stage pressure ratio, flow coefficient, and packaging length.

## Boundary

This is a public-safe conceptual sizing study. It is not a compressor map, CFD result, FEA result, motor design, active magnetic bearing design, pressure-vessel design, procurement specification, safety-class design, or build-ready CAD basis.

All motor, rotor, bearing, and casing values are first-pass placeholders. They are useful for ranking concepts and selecting the next calculation target only.

## Fixed 6x4 Basis

| Quantity | Value |
| --- | --- |
| Installed compressor trains | `6` |
| Running compressor trains | `4` |
| Standby compressor trains | `2` |
| Total helium mass flow | `550 kg/s` |
| Mass flow per running train | `137.5 kg/s` |
| Inlet pressure | `3.75 MPa` |
| Outlet pressure | `7.50 MPa` |
| Pressure ratio | `2.0` |
| Inlet temperature | `325 K` |
| Outlet temperature estimate | `446 K` |
| Specific compressor work | `0.628 MJ/kg` |
| Per-running-train power | `86.7 MWe` |
| Inlet volumetric flow per running train | `24.8 m3/s` |

The thermodynamic basis is intentionally held fixed so the study isolates physical compressor and drive architecture effects.

## Candidate Sweep

The sweep evaluates combinations of:

- rotor speeds: `6,500`, `7,200`, `8,000`, `9,000`, `10,000`, and `10,900 RPM`;
- tip diameters: `0.70-1.20 m`;
- hub-to-tip ratios: `0.65-0.90`;
- target stage loading coefficients: `0.35-0.50`.

Candidates are retained when they remain in the conceptual axial-compressor envelope:

```text
10 <= stage_count <= 35
240 m/s <= tip_speed <= 460 m/s
55 m/s <= axial_velocity <= 175 m/s
0.12 <= flow_coefficient <= 0.55
```

Stage count is derived from:

```text
stage_work = specific_work / stage_count
stage_loading = stage_work / U_tip^2
stage_pressure_ratio = total_pressure_ratio^(1 / stage_count)
```

## Representative Candidates

| Candidate | RPM | Tip Diameter | H/T | Hub Diameter | Stages | Stage PR | Tip Speed | Axial Velocity | Phi | Psi | Torque | Pain |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Compact high-speed reference | `10900` | `0.700 m` | `0.650` | `0.455 m` | `10` | `1.0718` | `400 m/s` | `111 m/s` | `0.28` | `0.39` | `76.0 kN-m` | `21` |
| Fat-hub compact high-speed | `10000` | `0.800 m` | `0.750` | `0.600 m` | `11` | `1.0650` | `419 m/s` | `113 m/s` | `0.27` | `0.33` | `82.8 kN-m` | `21` |
| Mid-speed 120 Hz candidate | `7200` | `0.900 m` | `0.750` | `0.675 m` | `14` | `1.0508` | `339 m/s` | `89 m/s` | `0.26` | `0.39` | `115.0 kN-m` | `14` |
| Public-motor compact sweet spot | `6500` | `0.900 m` | `0.750` | `0.675 m` | `17` | `1.0416` | `306 m/s` | `89 m/s` | `0.29` | `0.39` | `127.4 kN-m` | `12` |
| Large low-speed low-stage candidate | `6500` | `1.100 m` | `0.850` | `0.935 m` | `12` | `1.0595` | `374 m/s` | `94 m/s` | `0.25` | `0.37` | `127.4 kN-m` | `14` |
| Current Option B speed reference | `6500` | `0.825 m` | `0.848` | `0.700 m` | `20` | `1.0353` | `281 m/s` | `165 m/s` | `0.59` | `0.40` | `127.4 kN-m` | `16` |

## Top Sweep Results

| Candidate | RPM | Tip Diameter | H/T | Hub Diameter | Stages | Stage PR | Tip Speed | Axial Velocity | Phi | Psi | Torque | Pain |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 6500 RPM / 0.90 m / H-T 0.75 / psi 0.45 | `6500` | `0.900 m` | `0.750` | `0.675 m` | `15` | `1.0473` | `306 m/s` | `89 m/s` | `0.29` | `0.45` | `127.4 kN-m` | `12` |
| 6500 RPM / 0.90 m / H-T 0.75 / psi 0.40 | `6500` | `0.900 m` | `0.750` | `0.675 m` | `17` | `1.0416` | `306 m/s` | `89 m/s` | `0.29` | `0.39` | `127.4 kN-m` | `12` |
| 6500 RPM / 0.90 m / H-T 0.75 / psi 0.50 | `6500` | `0.900 m` | `0.750` | `0.675 m` | `14` | `1.0508` | `306 m/s` | `89 m/s` | `0.29` | `0.48` | `127.4 kN-m` | `12` |
| 6500 RPM / 1.00 m / H-T 0.80 / psi 0.40 | `6500` | `1.000 m` | `0.800` | `0.800 m` | `14` | `1.0508` | `340 m/s` | `88 m/s` | `0.26` | `0.39` | `127.4 kN-m` | `12` |
| 6500 RPM / 1.00 m / H-T 0.85 / psi 0.40 | `6500` | `1.000 m` | `0.850` | `0.850 m` | `14` | `1.0508` | `340 m/s` | `114 m/s` | `0.33` | `0.39` | `127.4 kN-m` | `12` |
| 6500 RPM / 1.00 m / H-T 0.80 / psi 0.45 | `6500` | `1.000 m` | `0.800` | `0.800 m` | `13` | `1.0548` | `340 m/s` | `88 m/s` | `0.26` | `0.42` | `127.4 kN-m` | `12` |
| 6500 RPM / 1.00 m / H-T 0.85 / psi 0.45 | `6500` | `1.000 m` | `0.850` | `0.850 m` | `13` | `1.0548` | `340 m/s` | `114 m/s` | `0.33` | `0.42` | `127.4 kN-m` | `12` |
| 6500 RPM / 0.80 m / H-T 0.65 / psi 0.45 | `6500` | `0.800 m` | `0.650` | `0.520 m` | `19` | `1.0372` | `272 m/s` | `85 m/s` | `0.31` | `0.45` | `127.4 kN-m` | `12` |
| 6500 RPM / 0.80 m / H-T 0.65 / psi 0.40 | `6500` | `0.800 m` | `0.650` | `0.520 m` | `22` | `1.0320` | `272 m/s` | `85 m/s` | `0.31` | `0.39` | `127.4 kN-m` | `12` |
| 6500 RPM / 0.80 m / H-T 0.75 / psi 0.50 | `6500` | `0.800 m` | `0.750` | `0.600 m` | `17` | `1.0416` | `272 m/s` | `113 m/s` | `0.41` | `0.50` | `127.4 kN-m` | `13` |
| 6500 RPM / 0.80 m / H-T 0.80 / psi 0.50 | `6500` | `0.800 m` | `0.800` | `0.640 m` | `17` | `1.0416` | `272 m/s` | `137 m/s` | `0.50` | `0.50` | `127.4 kN-m` | `13` |
| 6500 RPM / 1.00 m / H-T 0.70 / psi 0.35 | `6500` | `1.000 m` | `0.700` | `0.700 m` | `16` | `1.0443` | `340 m/s` | `62 m/s` | `0.18` | `0.34` | `127.4 kN-m` | `14` |

The lowest numerical score is not a final optimizer result. It is a screening guide that helps identify where the physical trade stops being dominated by one subsystem.

## Motor Screen

| Candidate | Power | MVA | 2-Pole Frequency | Current At 7.2 kV | Current At 13.8 kV | Torque | Motor Loss | Motor Pain |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Compact high-speed reference | `86.7 MW` | `93.1 MVA` | `181.7 Hz` | `7.47 kA` | `3.90 kA` | `76.0 kN-m` | `1.77 MWth` | `5` |
| Fat-hub compact high-speed | `86.7 MW` | `93.1 MVA` | `166.7 Hz` | `7.47 kA` | `3.90 kA` | `82.8 kN-m` | `1.77 MWth` | `5` |
| Mid-speed 120 Hz candidate | `86.7 MW` | `93.1 MVA` | `120.0 Hz` | `7.47 kA` | `3.90 kA` | `115.0 kN-m` | `1.77 MWth` | `2` |
| Public-motor compact sweet spot | `86.7 MW` | `93.1 MVA` | `108.3 Hz` | `7.47 kA` | `3.90 kA` | `127.4 kN-m` | `1.77 MWth` | `1` |
| Large low-speed low-stage candidate | `86.7 MW` | `93.1 MVA` | `108.3 Hz` | `7.47 kA` | `3.90 kA` | `127.4 kN-m` | `1.77 MWth` | `1` |
| Current Option B speed reference | `86.7 MW` | `93.1 MVA` | `108.3 Hz` | `7.47 kA` | `3.90 kA` | `127.4 kN-m` | `1.77 MWth` | `1` |

Motor pain is scored from public motor-envelope fit:

- `1`: `86.7 MW` class at or below about `6,500 RPM`.
- `2`: near `120 Hz` 2-pole region, still a custom package.
- `3-4`: high-speed/high-power overlap needing a narrow custom lane.
- `5`: severe public high-speed/high-power overlap near the old compact reference.

## Rotor Screen

| Candidate | Active Length | Rotor Assembly | Casing Length | Casing OD | Rotor Mass | r_g | Stored Energy | 110% Energy | Tip Stress Indicator | Torque-Path Shear | Twist |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Compact high-speed reference | `1.10 m` | `1.90 m` | `2.45 m` | `1.00 m` | `5.2 t` | `0.240 m` | `195 MJ` | `236 MJ` | `707 MPa` | `36 MPa` | `0.82 deg` |
| Fat-hub compact high-speed | `1.21 m` | `2.02 m` | `2.59 m` | `1.10 m` | `6.9 t` | `0.269 m` | `272 MJ` | `329 MJ` | `777 MPa` | `31 MPa` | `0.69 deg` |
| Mid-speed 120 Hz candidate | `1.54 m` | `2.40 m` | `3.03 m` | `1.20 m` | `9.5 t` | `0.297 m` | `239 MJ` | `289 MJ` | `510 MPa` | `35 MPa` | `0.85 deg` |
| Public-motor compact sweet spot | `1.87 m` | `2.77 m` | `3.47 m` | `1.20 m` | `10.6 t` | `0.297 m` | `217 MJ` | `262 MJ` | `416 MPa` | `39 MPa` | `1.09 deg` |
| Large low-speed low-stage candidate | `1.32 m` | `2.15 m` | `2.74 m` | `1.41 m` | `12.3 t` | `0.352 m` | `354 MJ` | `429 MJ` | `621 MPa` | `26 MPa` | `0.50 deg` |
| Current Option B speed reference | `2.20 m` | `3.15 m` | `3.90 m` | `1.12 m` | `10.1 t` | `0.276 m` | `177 MJ` | `215 MJ` | `349 MPa` | `45 MPa` | `1.54 deg` |

Rotor mass is a scaling placeholder anchored to the existing `0.70 m`, `10` stage, `10,900 RPM`, `5,000 kg` compact-reference rotor and moderated toward the longer Option B mass range. It is not a structural mass model.

## Active Magnetic Bearing Screen

| Candidate | Bearing Span | First Critical Target | Support Stiffness Scale | Touchdown Energy | 110% Energy | AMB Pain |
| --- | --- | --- | --- | --- | --- | --- |
| Compact high-speed reference | `1.60 m` | `14170 RPM` | `11.5 GN/m` | `195 MJ` | `236 MJ` | `2` |
| Fat-hub compact high-speed | `1.71 m` | `13000 RPM` | `12.7 GN/m` | `272 MJ` | `329 MJ` | `2` |
| Mid-speed 120 Hz candidate | `2.04 m` | `9360 RPM` | `9.1 GN/m` | `239 MJ` | `289 MJ` | `2` |
| Public-motor compact sweet spot | `2.37 m` | `8450 RPM` | `8.3 GN/m` | `217 MJ` | `262 MJ` | `2` |
| Large low-speed low-stage candidate | `1.82 m` | `8450 RPM` | `9.6 GN/m` | `354 MJ` | `429 MJ` | `2` |
| Current Option B speed reference | `2.70 m` | `8450 RPM` | `7.9 GN/m` | `177 MJ` | `215 MJ` | `2` |

The support stiffness scale uses the same placeholder relation as the earlier rotor-dynamic artifact:

```text
first_critical_target = 1.30 * operating_rpm
K_equiv = m_rotor * omega_critical^2
```

These values are not AMB selections. They are scale checks for rotor-dynamic difficulty.

## Pain Score Summary

| Candidate | Total Pain | Motor | Aero | Rotor | AMB | Packaging | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Compact high-speed reference | `21` | `5` | `2` | `2` | `2` | `1` | high but compact stage PR, severe high-speed motor overlap |
| Fat-hub compact high-speed | `21` | `5` | `2` | `2` | `2` | `1` | high but compact stage PR, fat hub room, severe high-speed motor overlap |
| Mid-speed 120 Hz candidate | `14` | `2` | `1` | `2` | `2` | `2` | gentle stage PR, fat hub room, public-motor-speed corridor |
| Public-motor compact sweet spot | `12` | `1` | `1` | `2` | `2` | `2` | gentle stage PR, fat hub room, public-motor-speed corridor |
| Large low-speed low-stage candidate | `14` | `1` | `2` | `2` | `2` | `2` | high but compact stage PR, fat hub room, public-motor-speed corridor |
| Current Option B speed reference | `16` | `1` | `3` | `2` | `2` | `2` | gentle stage PR, fat hub room, public-motor-speed corridor |

Scoring weights motor, aero, and magnetic-bearing behavior more heavily than packaging because those are the present architecture blockers:

```text
total = 2*motor + 2*aero + 2*AMB + rotor + packaging
```

## Recommended Sweet Spot

Carry this candidate forward as the first `6x4` physical sizing target:

| Field | Selected Value |
| --- | --- |
| Architecture | `6 installed / 4 running / 2 standby` |
| Compressor model | `standard axial rotor + stator` |
| Selected candidate | `Public-motor compact sweet spot` |
| Speed | `6500 RPM` |
| Tip diameter | `0.90 m` |
| Hub-to-tip ratio | `0.75` |
| Hub diameter | `0.675 m` |
| Stage count | `17` |
| Stage pressure ratio | `1.0416` |
| Tip speed | `306 m/s` |
| Axial velocity | `89 m/s` |
| Flow coefficient | `0.29` |
| Nominal motor power | `86.7 MWe` |
| Nominal motor torque | `127.4 kN-m` |
| 2-pole electrical frequency | `108.3 Hz` |
| Rotor assembly length | `2.77 m` |
| Casing length | `3.47 m` |
| Casing OD placeholder | `1.20 m` |
| Effective rotor mass placeholder | `10.6 t` |
| Stored energy | `217 MJ` |
| First critical target | `8450 RPM` |
| Equivalent support stiffness scale | `8.3 GN/m` |

This candidate is attractive because it moves the original compact compressor out of the severe `10,900 RPM` motor overlap while avoiding the very long `32` stage Option B compressor. It also keeps stage pressure ratio lower than the old 10-stage compact reference and keeps the active magnetic bearing stiffness scale below the original high-speed compact case.

The result is not saying `6,500 RPM / 0.90 m / 17 stages` is final. It says this is the first place in the `6x4` conventional rotor-stator sweep where electrical motor feasibility, rotor stored energy, AMB stiffness scale, compressor stage loading, and casing length all look simultaneously tolerable.

## Interpretation

The old compact reference remains mechanically compact, but it is dominated by the motor problem: about `86.7 MW` at `10,900 RPM` and `181.7 Hz`.

The large low-speed candidate is motor-friendly, but it spends too much diameter, hub ratio, and rotor mass to reduce stage count. It is useful as a lower-speed boundary, not the first sweet spot.

The mid-speed `7,200 RPM` candidate is a credible alternate if the project wants to target a broader `120 Hz` drive conversation, but it still sits above the cleanest public high-power motor speed corridor.

The selected `6,500 RPM`, `0.90 m`, `17` stage candidate is the best first compromise in this screen.

## Required Follow-On Artifacts

- Replace the simple stage-loading screen with a row-by-row mean-line model for the selected `6x4` candidate.
- Build a rotor mass and inertia model from explicit rotor, drum, seal, balance, and coupling geometry.
- Run a real rotor-dynamic model with bearing station placement, controller stiffness/damping, mode shapes, and coastdown behavior.
- Screen motor package feasibility with vendor-style voltage, winding, cooling, and drive topology assumptions.
- Rework casing, stator support, seal, and clearance architecture for the selected diameter and stage count.
- Generate CAD only after the row-by-row mean-line and physical assembly assumptions are updated.

## Finding

For the `6` installed / `4` running conventional rotor-stator compressor architecture, the first-pass sweet spot is not the original `0.70 m`, `10` stage, `10,900 RPM` compact machine and not the current long `32` stage lower-flow Option B package.

The recommended next study point is:

```text
6 installed / 4 running / 2 standby
standard axial rotor + stator compressor
86.7 MWe per running train
6,500 RPM
0.90 m tip diameter
0.75 hub-to-tip ratio
0.675 m hub diameter
17 axial stages
stage pressure ratio about 1.0416
```

This point is motor-friendlier, AMB-friendlier, and stage-loading-friendlier than the compact reference while staying much shorter than the 32-stage Option B package.
