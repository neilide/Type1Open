# Brayton Compressor Motor Public Feasibility

> **Record status: superseded for go-forward design.** Option B / single-motor-per-train baseline (TF-SPEC-000007). Active authority: **TF-SPEC-000009** — **6 installed / 4 running / 2 standby**, **17 stage cassettes**, **one embedded motor per stage**.


Serial: `TF-CALC-000012`
Status: ready-for-review
Source artifacts: `TF-SPEC-000007`, `TF-CALC-000005`, `TF-CALC-000010`

## Table Of Contents

- [Purpose](#purpose)
- [Boundary](#boundary)
- [Public Motor Envelope](#public-motor-envelope)
- [Public Motor Reference Points](#public-motor-reference-points)
- [Train Count Required At Current Speed](#train-count-required-at-current-speed)
- [Speed Reduction Path](#speed-reduction-path)
- [Motor-First Design Implications](#motor-first-design-implications)
- [Public References Used](#public-references-used)
- [Finding](#finding)

## Purpose

This report extends the compressor electrical analysis from drives into the motors themselves. The question is:

```text
What compressor architecture fits public motor power/speed envelopes without severe motor pain?
```

## Boundary

This is a public-safe feasibility screen. It uses public vendor/application statements and first-pass calculations only.

This report is not:

- a vendor selection;
- a procurement specification;
- a motor design;
- a guarantee that any vendor can supply the exact motor;
- a safety-class electrical design.

## Public Motor Envelope

Public data shows a hard pattern:

```text
High-power compressor motors exist.
High-speed compressor motors exist.
The public high-power / high-speed overlap is the limiting region.
```

| Public Motor Class | Publicly Indicated Range | Relevance To This Compressor |
| --- | --- | --- |
| Innomotics HV HS-modyn | `2 MW at 16,000 RPM` to `42 MW at 4,800 RPM`, converter voltage up to `13.8 kV` | Strong public high-speed direct-drive compressor motor reference, but it does not publicly prove `40+ MW` at `10,900 RPM`. |
| Baker Hughes ICL integrated compressor | `1-20 MW`, up to `15,500 RPM` for larger high-speed integrated compressor class | Good public match for high-speed direct-drive compressor packages when per-train power is near or below `20 MW`. |
| GE Vernova high-speed synchronous motors | 2-pole turbo synchronous motors up to `100 MW`, `3,000-6,500 RPM`, voltage up to `13.2 kV`, frequency up to `108 Hz` | Good public match for high-power direct-drive motors if compressor speed is reduced to about `6,500 RPM` or lower. |
| GE Vernova high-speed induction motor reference | tested `80 MW`, `2,500-4,000 RPM`, `11 kV`; broader references up to `80 MW` and `18,000 RPM` but not a public proof of both at once | Strong high-power motor reference; speed/power overlap above `6,500-8,000 RPM` still requires vendor review. |
| ABB HV synchronous motors for LNG compressors | up to `75 MW`, up to `15 kV`, 4- and 6-pole compressor motors | Good public high-power compressor motor reference at conventional/lower speeds, not a high-speed `10,900 RPM` proof. |
| Freeport LNG electric motor reference | `75 MW`, `3,000 RPM`, 2-pole synchronous motor with LCI/VSD package | Excellent public proof that `75 MW` class compressor motors exist, but at `3,000 RPM`, not `10,900 RPM`. |
| O&G LCI/VSI operating-envelope paper | storage/recompression `8,000-18,000 RPM` at `15-20 MW`; LNG `3,000-3,600 RPM` at `10-80 MW` | Useful public envelope showing the high-speed/high-power overlap is the limiting region. |

Interpretation:

- `75-100 MW` compressor motors are public and credible at lower speeds such as `3,000-6,500 RPM`.
- `10,000-18,000 RPM` compressor motors are public and credible at lower powers, especially around `1-20 MW`.
- A public, non-severe `~43-87 MW` motor at `10,900 RPM` was not found.

## Public Motor Reference Points

| Reference Point | Power | Speed | 2-Pole Frequency | Shaft Torque | Use In This Study |
| --- | ---: | ---: | ---: | ---: | --- |
| Freeport LNG 2-pole synchronous | `75 MW` | `3000 RPM` | `50.0 Hz` | `238.7 kN-m` | Public high-power LNG compressor motor reference. |
| GE high-speed synchronous public range | `100 MW` | `6500 RPM` | `108.3 Hz` | `146.9 kN-m` | Best public high-power speed ceiling found. |
| GE high-speed induction example | `80 MW` | `4000 RPM` | `66.7 Hz` | `191.0 kN-m` | Public tested high-power induction example. |
| Innomotics HS-modyn high-power endpoint | `42 MW` | `4800 RPM` | `80.0 Hz` | `83.6 kN-m` | Public high-speed direct-drive compressor motor endpoint. |
| Baker Hughes ICL high-speed compressor | `20 MW` | `15500 RPM` | `258.3 Hz` | `12.3 kN-m` | Public high-speed integrated compressor power class. |
| O&G public storage/recompression envelope | `20 MW` | `18000 RPM` | `300.0 Hz` | `10.6 kN-m` | Public high-speed range upper bound, low power. |

## Train Count Required At Current Speed

This table keeps the current `10,900 RPM` compressor speed and divides the total compressor power across more running trains.

| Architecture | Installed Trains | Per-Train Power | Per-Train MVA | Current At `7.2 kV` | Current At `13.8 kV` | Torque At `10,900 RPM` | Motor Pain At `10,900 RPM` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| `4 running + 2 standby` | `6` | `86.7 MW` | `93.1 MVA` | `7.47 kA` | `3.90 kA` | `76.0 kN-m` | severe: public high-power motors exist, but not at this high-speed overlap |
| `5 running + 2 standby` | `7` | `69.4 MW` | `74.5 MVA` | `5.97 kA` | `3.12 kA` | `60.8 kN-m` | severe: public high-power motors exist, but not at this high-speed overlap |
| `6 running + 2 standby` | `8` | `57.8 MW` | `62.1 MVA` | `4.98 kA` | `2.60 kA` | `50.6 kN-m` | severe: public high-power motors exist, but not at this high-speed overlap |
| `7 running + 2 standby` | `9` | `49.5 MW` | `53.2 MVA` | `4.27 kA` | `2.23 kA` | `43.4 kN-m` | high: near/above public HS-modyn top power while much faster |
| `8 running + 2 standby` | `10` | `43.4 MW` | `46.6 MVA` | `3.73 kA` | `1.95 kA` | `38.0 kN-m` | high: near/above public HS-modyn top power while much faster |
| `9 running + 2 standby` | `11` | `38.5 MW` | `41.4 MVA` | `3.32 kA` | `1.73 kA` | `33.8 kN-m` | high: near/above public HS-modyn top power while much faster |
| `10 running + 2 standby` | `12` | `34.7 MW` | `37.3 MVA` | `2.99 kA` | `1.56 kA` | `30.4 kN-m` | moderate-high: likely custom high-speed motor |
| `11 running + 2 standby` | `13` | `31.5 MW` | `33.9 MVA` | `2.72 kA` | `1.42 kA` | `27.6 kN-m` | moderate-high: likely custom high-speed motor |
| `12 running + 2 standby` | `14` | `28.9 MW` | `31.0 MVA` | `2.49 kA` | `1.30 kA` | `25.3 kN-m` | moderate-high: likely custom high-speed motor |
| `13 running + 2 standby` | `15` | `26.7 MW` | `28.7 MVA` | `2.30 kA` | `1.20 kA` | `23.4 kN-m` | moderate-high: likely custom high-speed motor |
| `14 running + 2 standby` | `16` | `24.8 MW` | `26.6 MVA` | `2.13 kA` | `1.11 kA` | `21.7 kN-m` | moderate: near public high-speed compressor motor class |
| `15 running + 2 standby` | `17` | `23.1 MW` | `24.8 MVA` | `1.99 kA` | `1.04 kA` | `20.3 kN-m` | moderate: near public high-speed compressor motor class |
| `16 running + 2 standby` | `18` | `21.7 MW` | `23.3 MVA` | `1.87 kA` | `0.97 kA` | `19.0 kN-m` | moderate: near public high-speed compressor motor class |
| `17 running + 2 standby` | `19` | `20.4 MW` | `21.9 MVA` | `1.76 kA` | `0.92 kA` | `17.9 kN-m` | moderate: near public high-speed compressor motor class |
| `18 running + 2 standby` | `20` | `19.3 MW` | `20.7 MVA` | `1.66 kA` | `0.87 kA` | `16.9 kN-m` | not severe: inside roughly 20 MW public high-speed compressor motor class |
| `19 running + 2 standby` | `21` | `18.3 MW` | `19.6 MVA` | `1.57 kA` | `0.82 kA` | `16.0 kN-m` | not severe: inside roughly 20 MW public high-speed compressor motor class |
| `20 running + 2 standby` | `22` | `17.3 MW` | `18.6 MVA` | `1.49 kA` | `0.78 kA` | `15.2 kN-m` | not severe: inside roughly 20 MW public high-speed compressor motor class |
| `21 running + 2 standby` | `23` | `16.5 MW` | `17.7 MVA` | `1.42 kA` | `0.74 kA` | `14.5 kN-m` | not severe: inside roughly 20 MW public high-speed compressor motor class |
| `22 running + 2 standby` | `24` | `15.8 MW` | `16.9 MVA` | `1.36 kA` | `0.71 kA` | `13.8 kN-m` | not severe: inside roughly 20 MW public high-speed compressor motor class |
| `23 running + 2 standby` | `25` | `15.1 MW` | `16.2 MVA` | `1.30 kA` | `0.68 kA` | `13.2 kN-m` | not severe: inside roughly 20 MW public high-speed compressor motor class |
| `24 running + 2 standby` | `26` | `14.5 MW` | `15.5 MVA` | `1.24 kA` | `0.65 kA` | `12.7 kN-m` | not severe: inside roughly 20 MW public high-speed compressor motor class |

Interpretation:

- `8 running + 2 standby` reduces drive current pain, but the motor is still about `43 MW` at `10,900 RPM`, which is not publicly comfortable.
- `12 running + 2 standby` gives about `29 MW` per train, still likely a custom high-speed motor at `10,900 RPM`.
- `18 running + 2 standby` gives about `19.3 MW` per train, which finally enters the public `~20 MW` high-speed compressor motor class.

## Speed Reduction Path

This table keeps per-train power at the current `86.7 MW` but changes speed. The tip diameter is the diameter required to preserve approximately `400 m/s` tip speed.

| Speed Path | Motor Speed | 2-Pole Frequency | Tip Diameter For `400 m/s` | Torque At `86.7 MW` | Role |
| --- | ---: | ---: | ---: | ---: | --- |
| Current compact compressor | `10900 RPM` | `181.7 Hz` | `0.70 m` | `76.0 kN-m` | Smallest compressor, hardest public motor overlap. |
| High-speed compromise | `9000 RPM` | `150.0 Hz` | `0.85 m` | `92.0 kN-m` | Still high-speed, but easier than `10,900 RPM`. |
| Drive-frequency target | `7200 RPM` | `120.0 Hz` | `1.06 m` | `115.0 kN-m` | `120 Hz` 2-pole drive target; motor still custom but less extreme. |
| Public high-power motor target | `6500 RPM` | `108.3 Hz` | `1.18 m` | `127.4 kN-m` | Fits GE Vernova public high-speed synchronous motor upper speed range. |
| Innomotics high-power HS-modyn endpoint | `4800 RPM` | `80.0 Hz` | `1.59 m` | `172.5 kN-m` | Fits public `42 MW` high-speed direct-drive motor endpoint. |
| Freeport/LNG proven class | `3000 RPM` | `50.0 Hz` | `2.55 m` | `276.0 kN-m` | Fits public `75 MW` LNG motor reference, but compressor must be much larger or geared. |

Interpretation:

- If we keep `4 running + 2 standby`, the motor-first public path is to move toward `6,500 RPM` or below, not stay at `10,900 RPM`.
- At `6,500 RPM`, the compressor tip diameter must grow to about `1.18 m` to preserve `~400 m/s` tip speed.
- At `3,000 RPM`, the motor is public and comfortable, but the direct compressor diameter would be about `2.55 m`; that likely means a different compressor architecture or gearing.

## Motor-First Design Implications

There are two viable motor-first paths:

| Path | What Changes | Public Motor Pain | System Pain |
| --- | --- | --- | --- |
| Keep high speed, add many trains | Keep `10,900 RPM`, move toward `18 running + 2 standby` | Not severe; about `19 MW` per high-speed motor | Many compressors, valves, drives, controls, and maintenance points. |
| Keep fewer trains, lower speed | Keep `4-8` running trains, move speed toward `6,500-7,200 RPM` | Much better public high-power motor fit | Larger compressor diameter, higher torque, larger casing and rotor. |
| Keep `8 running + 2 standby` at `10,900 RPM` | `43 MW` per train at high speed | Still high; public data does not make this comfortable | Fewer trains than `18 running`, but motor remains a custom feasibility item. |
| Keep `4 running + 2 standby` at `10,900 RPM` | No change | Severe | Current selected compact compressor remains a hero motor/drive package. |

## Public References Used

| Reference | Public URL | Data Used |
| --- | --- | --- |
| Innomotics HV HS-modyn | https://www.innomotics.com/en/products/motors/high-voltage-motors/simotics-hv-series-hs-modyn.html | `2 MW at 16,000 RPM` to `42 MW at 4,800 RPM`, converter voltage up to `13.8 kV` |
| Baker Hughes ICL integrated compressor | https://bakerhughes.com/centrifugal-axial-compressors/icl | `1-20 MW`, up to `15,500 RPM` for larger high-speed integrated compressor class |
| GE Vernova high-speed synchronous motors | https://www.gevernova.com/power-conversion/product-solutions/synchronous-motors/High-speed-synchronous-motors | 2-pole turbo synchronous motors up to `100 MW`, `3,000-6,500 RPM`, voltage up to `13.2 kV`, frequency up to `108 Hz` |
| GE Vernova high-speed induction motor reference | https://www.gevernova.com/power-conversion/sites/default/files/2024-05/GEA33505A_O%26G_FS_High%20Speed%20Induction%20Motors%20up%20to%20100MW_EN_20240522%201.pdf | tested `80 MW`, `2,500-4,000 RPM`, `11 kV`; broader references up to `80 MW` and `18,000 RPM` but not a public proof of both at once |
| ABB HV synchronous motors for LNG compressors | https://library.e.abb.com/public/c8dbb134a6a640ee9b894b0aaa31a880/Application+note+HV+motors+for+LNG++9AAU00000000072_RevA_EN_lowres.pdf | up to `75 MW`, up to `15 kV`, 4- and 6-pole compressor motors |
| Freeport LNG electric motor reference | https://www.gevernova.com/power-conversion/sites/default/files/2022-09/GEA34891_OG_CS_Full-electrical-solution-for-LNG-plant-%5BFreeport%5D_EN_20220919_LR.pdf | `75 MW`, `3,000 RPM`, 2-pole synchronous motor with LCI/VSD package |
| O&G LCI/VSI operating-envelope paper | https://mdpi-res.com/d_attachment/energies/energies-14-03223/article_deploy/energies-14-03223-v2.pdf | storage/recompression `8,000-18,000 RPM` at `15-20 MW`; LNG `3,000-3,600 RPM` at `10-80 MW` |

## Finding

The selected `10,900 RPM` compressor speed cannot be considered motor-comfortable at `43-87 MW` per train based on public motor data.

If the design insists on direct-drive `10,900 RPM`, the first non-severe public motor region appears near:

```text
18 running + 2 standby
20 installed compressor trains
~19.3 MW per running compressor
~20.7 MVA per running motor package
~1.66 kA at 7.2 kV
~0.87 kA at 13.8 kV
```

If the design insists on fewer trains, then the motor-comfortable path is to lower compressor speed toward public high-power motor ranges:

```text
~6,500 RPM direct drive
~108 Hz on a 2-pole motor
~1.18 m tip diameter for ~400 m/s tip speed
~127 kN-m torque at 86.7 MW
```

Recommended next architecture decision:

```text
Do not treat 8 running + 2 standby as fully solved.
It helps drive current, but it still leaves a ~43 MW, 10,900 RPM high-speed motor problem.

For public-motor comfort, choose either:
1. about 18 running + 2 standby at the current 10,900 RPM speed, or
2. fewer larger compressors at about 6,500-7,200 RPM.
```
