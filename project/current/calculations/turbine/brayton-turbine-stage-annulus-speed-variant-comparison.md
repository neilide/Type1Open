# Brayton Turbine Stage Annulus Speed Variant Comparison

Serial: `TF-CALC-000021`
Status: ready-for-review
Source artifacts: `TF-SPEC-000008`, `TF-CALC-000014`, `TF-CALC-000016`, `TF-CALC-000020`

## Table Of Contents

- [Purpose](#purpose)
- [Boundary](#boundary)
- [Source Basis](#source-basis)
- [Comparison Method](#comparison-method)
- [Stage Count Variants](#stage-count-variants)
- [Tighter Annulus Variants](#tighter-annulus-variants)
- [Higher-Speed Drivetrain Variants](#higher-speed-drivetrain-variants)
- [Combined Variant Matrix](#combined-variant-matrix)
- [Pain Score Summary](#pain-score-summary)
- [Recommendation](#recommendation)
- [Required Follow-On Work](#required-follow-on-work)

## Purpose

This report compares the current `9` stage direct-speed helium turbine envelope against the next geometry-relief options identified in `TF-CALC-000020`:

- more stages, especially `10-12` stages;
- tighter annulus variants that increase axial velocity;
- possible higher-speed drivetrain variants.

The goal is to decide which turbine blade geometry corridor should be carried into the next turbine map and airfoil placeholder pass.

This report is not a build-ready turbine design, airfoil design, blade stress model, rotor design, casing pressure-boundary design, gearbox selection, generator procurement specification, safety case, licensing basis, or operating procedure.

## Boundary

This report may compare public-safe conceptual geometry variants using stage count, annulus scale, blade speed, axial velocity, flow coefficient, loading coefficient, active stack length, and qualitative plant-integration penalties.

This report must not define detailed airfoil coordinates, exact metal angles, cooling passages, root attachments, stress allowables, material allowables, manufacturing drawings, controlled vendor data, or regulated operating procedures.

## Source Basis

Current turbine package:

| Quantity | Current Placeholder |
| --- | ---: |
| Turbine-generator trains | `3 normally online` |
| Shaft speed | `3600 RPM` |
| Current stage count | `9 axial stages` |
| Nominal specific turbine work | `1.801 MJ/kg` |
| Current active stack length | `2.25 m` |
| Current tip diameter range | `2.05-2.20 m` |
| Current annulus area range | `1.44-2.03 m2` |
| Current representative mean blade speed | `~343 m/s` |
| Current representative axial velocity | `~60 m/s` |
| Current meanline flow coefficient | `0.17-0.18` |
| Current meanline loading | `1.6-1.7` |

`TF-CALC-000020` found that the current envelope is usable as a first layout basis, but its generous annulus creates low flow coefficient and high turning demand. This report tests the most direct ways to relieve that geometry tension.

## Comparison Method

The simplified comparison uses the same meanline indicators from `TF-CALC-000020`:

```text
delta_h_stage = total_specific_work / stage_count
delta_Vtheta = delta_h_stage / U_mean
phi = Vx / U_mean
psi = delta_h_stage / U_mean^2
turning_angle_proxy = atan((delta_Vtheta / 2) / Vx)
```

Where:

- `U_mean` is representative mean blade speed;
- `Vx` is representative axial velocity;
- `phi` is flow coefficient;
- `psi` is meanline loading coefficient;
- `turning_angle_proxy` is a warning metric, not selected blade metal angle.

Scoring priorities:

- reduce meanline loading;
- raise flow coefficient toward a healthier first-pass region;
- reduce high-turning warning;
- avoid excessive rotor length;
- avoid unnecessary drivetrain complexity;
- preserve compatibility with the direct utility generator package if possible.

## Stage Count Variants

This family holds the current direct-speed annulus and `U_mean ~343 m/s`, then changes stage count.

| Stage Count | Work Per Stage | Flow Coefficient | Meanline Loading | Required Swirl Change | Turning Proxy | Active Stack Length |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `9` | `200 kJ/kg` | `0.17` | `1.70` | `583 m/s` | `78 deg` | `2.25 m` |
| `10` | `180 kJ/kg` | `0.17` | `1.53` | `525 m/s` | `77 deg` | `2.50 m` |
| `11` | `164 kJ/kg` | `0.17` | `1.39` | `477 m/s` | `76 deg` | `2.75 m` |
| `12` | `150 kJ/kg` | `0.17` | `1.28` | `438 m/s` | `75 deg` | `3.00 m` |

Interpretation:

- `12` stages materially reduces stage loading compared with `9` stages.
- Stage count alone does not fix low flow coefficient because axial velocity and annulus are unchanged.
- The `12` stage case is the best same-annulus stage-count variant, but it should be paired with annulus tuning before airfoil geometry is selected.

## Tighter Annulus Variants

This family holds the current `9` stage count and direct-speed mean blade speed, then reduces annulus area enough to increase axial velocity.

| Annulus Scale | Representative Axial Velocity | Flow Coefficient | Meanline Loading | Turning Proxy | Main Benefit | Main Cost |
| ---: | ---: | ---: | ---: | ---: | --- | --- |
| `1.00x` | `60 m/s` | `0.17` | `1.70` | `78 deg` | Current casing continuity. | Low flow coefficient, high turning. |
| `0.85x` | `71 m/s` | `0.21` | `1.70` | `76 deg` | Better flow coefficient with moderate casing change. | Smaller passages and tighter clearance sensitivity. |
| `0.75x` | `80 m/s` | `0.23` | `1.70` | `75 deg` | Best annulus-only flow coefficient. | Higher axial velocity, pressure-loss risk, tighter hot-section geometry. |

Interpretation:

- Tighter annulus helps flow coefficient more than adding stages does.
- Annulus tightening alone does not reduce work per stage or loading.
- The `0.85x` annulus scale is the best first tightening step because it improves `phi` without an aggressive casing/clearance change.

## Higher-Speed Drivetrain Variants

This family increases representative blade speed to show aerodynamic relief. It assumes a higher-speed turbine can keep useful blade speed or exceed the direct-speed meanline speed through a gearbox, high-speed generator, or power-electronic architecture.

| Representative Mean Blade Speed | Speed Interpretation | Flow Coefficient At Current Axial Velocity | Meanline Loading | Required Swirl Change | Turning Proxy | Main Penalty |
| ---: | --- | ---: | ---: | ---: | ---: | --- |
| `343 m/s` | Current direct `3600 RPM` baseline | `0.17` | `1.70` | `583 m/s` | `78 deg` | High turning. |
| `390 m/s` | Mild blade-speed increase | `0.15` | `1.31` | `513 m/s` | `77 deg` | Drivetrain complexity or higher tip speed. |
| `450 m/s` | Aggressive blade-speed increase | `0.13` | `0.99` | `444 m/s` | `75 deg` | Rotor dynamics, stress, generator/drivetrain complexity. |
| `520 m/s` | Very aggressive blade-speed increase | `0.12` | `0.74` | `385 m/s` | `73 deg` | Likely severe high-speed hot-rotor risk. |

Interpretation:

- Higher blade speed reduces loading strongly.
- If axial velocity is not also increased, flow coefficient falls as blade speed rises.
- A compact `6000-7200 RPM` turbine that only preserves similar blade speed by shrinking diameter mainly reduces casing size; it does not automatically solve velocity triangles.
- A high-speed turbine that also increases blade speed can improve loading, but it introduces drivetrain, rotor-dynamic, generator, bearing, seal, and overspeed penalties.

## Combined Variant Matrix

Combined variants show the most useful design directions.

| Case | Stages | Annulus Scale | Mean Blade Speed | Work Per Stage | Axial Velocity | Flow Coefficient | Loading | Turning Proxy | Stack Length |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Current baseline | `9` | `1.00x` | `343 m/s` | `200 kJ/kg` | `60 m/s` | `0.17` | `1.70` | `78 deg` | `2.25 m` |
| `12` stage only | `12` | `1.00x` | `343 m/s` | `150 kJ/kg` | `60 m/s` | `0.17` | `1.28` | `75 deg` | `3.00 m` |
| `9` stage, `0.85x` annulus | `9` | `0.85x` | `343 m/s` | `200 kJ/kg` | `71 m/s` | `0.21` | `1.70` | `76 deg` | `2.25 m` |
| `12` stage, `0.85x` annulus | `12` | `0.85x` | `343 m/s` | `150 kJ/kg` | `71 m/s` | `0.21` | `1.28` | `72 deg` | `3.00 m` |
| `12` stage, `0.75x` annulus | `12` | `0.75x` | `343 m/s` | `150 kJ/kg` | `80 m/s` | `0.23` | `1.28` | `70 deg` | `3.00 m` |
| `9` stage, high-speed loading relief | `9` | `1.00x` | `450 m/s` | `200 kJ/kg` | `60 m/s` | `0.13` | `0.99` | `75 deg` | `2.25 m` |
| `12` stage, high-speed loading relief | `12` | `1.00x` | `450 m/s` | `150 kJ/kg` | `60 m/s` | `0.13` | `0.74` | `70 deg` | `3.00 m` |
| `12` stage, `0.85x`, high-speed | `12` | `0.85x` | `450 m/s` | `150 kJ/kg` | `71 m/s` | `0.16` | `0.74` | `67 deg` | `3.00 m` |

Interpretation:

- The best low-disruption aerodynamic improvement is `12` stages with a `0.85x` annulus.
- The `0.75x` annulus case improves flow coefficient further, but it is more aggressive for pressure loss, clearance, casing, and thermal-growth margin.
- Higher-speed drivetrain cases improve loading, but their drivetrain and rotor-dynamic penalties are large enough that they should remain alternates, not the next baseline.

## Pain Score Summary

Qualitative pain scores use `1` as low pain and `5` as severe pain.

| Case | Aero Loading | Flow Coefficient | Turning | Rotor Length | Casing / Annulus Change | Drivetrain Complexity | Maintenance / Validation | Total Pain |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Current `9` stage baseline | `4` | `4` | `5` | `2` | `1` | `1` | `2` | `19` |
| `12` stage only | `3` | `4` | `4` | `3` | `1` | `1` | `3` | `19` |
| `9` stage, `0.85x` annulus | `4` | `3` | `4` | `2` | `2` | `1` | `3` | `19` |
| `12` stage, `0.85x` annulus | `3` | `3` | `3` | `3` | `2` | `1` | `3` | `18` |
| `12` stage, `0.75x` annulus | `3` | `2` | `3` | `3` | `4` | `1` | `4` | `20` |
| `9` stage, high-speed loading relief | `2` | `5` | `4` | `2` | `2` | `5` | `4` | `24` |
| `12` stage, high-speed loading relief | `1` | `5` | `3` | `3` | `2` | `5` | `5` | `24` |

Scoring finding:

```text
Lowest first-pass pain score: 12 stages with 0.85x annulus
Best direct-speed next baseline: 12 stages with 0.85x annulus
Best same-stage minimal change: 9 stages with 0.85x annulus
Best pure loading relief: higher-speed drivetrain, but not preferred due drivetrain risk
```

## Recommendation

Carry forward a `12` stage direct-speed turbine with a moderately tighter annulus as the next geometry corridor:

```text
Recommended next turbine geometry corridor:
Stages: 12 axial stages
Shaft speed: 3600 RPM direct generator-speed baseline
Annulus scale: about 0.85x relative to the current generous annulus
Expected representative axial velocity: about 70 m/s
Expected flow coefficient: about 0.21
Expected meanline loading: about 1.28
Active stack length: about 3.0 m
```

Why:

- It reduces stage loading from about `1.70` to about `1.28`.
- It improves flow coefficient from about `0.17` to about `0.21`.
- It lowers the turning proxy from about `78 deg` to about `72 deg`.
- It keeps the direct `3600 RPM` generator-speed architecture and avoids introducing gearbox or high-speed generator risk.
- It is less aggressive than the `0.75x` annulus case, preserving more thermal-growth, clearance, and casing margin.

Do not treat this as final turbine geometry. It is the best next corridor for a turbine map and updated blade/stator geometry pass.

Geometry rerun completed: `TF-CALC-000026` carries this recommendation into an active `12` stage / `0.85x` annulus conceptual geometry baseline. Use `TF-CALC-000026` for the next turbine map, rotor-dynamic, casing thermal-growth, and tip-clearance checks.

## Required Follow-On Work

- Build a turbine map placeholder for the `TF-CALC-000026` `12` stage direct-speed corridor.
- Re-check tip clearance, seal leakage, and casing thermal growth with tighter annulus.
- Re-check rotor stored energy, bearing span, and critical speed with the longer stack.
- Keep higher-speed drivetrain variants as alternates until generator coupling, rotor dynamics, bearing, seal, and overspeed risks are screened.
