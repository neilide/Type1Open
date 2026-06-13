# Brayton Turbine Velocity Triangle And Airfoil Placeholder

Serial: `TF-CALC-000020`
Status: ready-for-review
Source artifacts: `TF-SPEC-000008`, `TF-CALC-000014`, `TF-CALC-000016`

## Table Of Contents

- [Purpose](#purpose)
- [Boundary](#boundary)
- [Source Basis](#source-basis)
- [Meanline Stage Work](#meanline-stage-work)
- [Velocity Triangle Placeholder](#velocity-triangle-placeholder)
- [Flow Coefficient And Loading Finding](#flow-coefficient-and-loading-finding)
- [Airfoil Section Envelope](#airfoil-section-envelope)
- [Twist And Spanwise Variation](#twist-and-spanwise-variation)
- [Tip Clearance And Leakage Geometry](#tip-clearance-and-leakage-geometry)
- [Design Implication](#design-implication)
- [Finding](#finding)
- [Required Follow-On Work](#required-follow-on-work)

## Purpose

This report adds the first public-safe velocity-triangle and airfoil-section placeholder for the `9` stage direct-speed helium turbine package.

The current blade/stator report defines annulus, row counts, pitch, chord, solidity, and blade-height envelopes. This report adds the next layer of geometry needed for a turbine map placeholder:

- stage work split;
- meanline blade speed;
- flow coefficient;
- loading coefficient;
- conceptual swirl / turning demand;
- root, midspan, and tip section envelopes;
- twist, clearance, and leakage geometry placeholders.

This report is not a build-ready airfoil design, blade design, cooling-passage design, stress model, fatigue model, manufacturing drawing, vendor specification, safety case, or operational procedure.

## Boundary

This report may define conceptual public-safe placeholders for velocity-triangle quantities, flow angles, section envelopes, twist bands, clearance bands, and map-building assumptions.

This report must not define detailed airfoil coordinates, exact camber lines, detailed twist distributions, film-cooling holes, internal cooling passages, root attachments, material allowables, stress limits, vibration acceptance, manufacturing drawings, or controlled vendor geometry.

## Source Basis

| Quantity | Value |
| --- | ---: |
| Turbine-generator architecture | `3 normally online trains` |
| Turbine type | `multi-stage axial helium turbine` |
| Shaft speed | `3600 RPM` |
| Stages | `9 axial stages` |
| Nominal turbine inlet temperature | `1600 K` |
| Nominal turbine exhaust temperature | `1253 K` |
| Specific turbine work at nominal point | `1.801 MJ/kg` |
| Nominal gross output per train | `~330 MWe` |
| Tip diameter range | `2.05-2.20 m` |
| Hub diameter range | `1.54-1.50 m` |
| Blade height range | `0.255-0.350 m` |
| Annulus area range | `1.44-2.03 m2` |

## Meanline Stage Work

The nominal `1600 K` turbine inlet case gives:

```text
Total specific turbine work: 1.801 MJ/kg
Selected turbine stages: 9
Average work per stage: 200 kJ/kg-stage
```

Use a mild front-to-rear work split:

| Stage Group | Stages | Work Per Stage Placeholder | Group Purpose |
| --- | --- | ---: | --- |
| Front | `1-3` | `190 kJ/kg-stage` | Reduce first hot-stage aerodynamic loading slightly. |
| Middle | `4-6` | `200 kJ/kg-stage` | Nominal stage work. |
| Rear | `7-9` | `210 kJ/kg-stage` | Accept modestly higher rear-stage work as annulus grows. |

This split sums to about `1.800 MJ/kg`, matching the nominal turbine work within rounding.

## Velocity Triangle Placeholder

Representative group values:

| Stage Group | Mean Diameter | Mean Blade Speed | Axial Velocity | Work Per Stage | Required Swirl Change |
| --- | ---: | ---: | ---: | ---: | ---: |
| Front | `1.80 m` | `340 m/s` | `58 m/s` | `190 kJ/kg` | `559 m/s` |
| Middle | `1.82 m` | `343 m/s` | `60 m/s` | `200 kJ/kg` | `583 m/s` |
| Rear | `1.84 m` | `347 m/s` | `63 m/s` | `210 kJ/kg` | `605 m/s` |

Equation:

```text
delta_h_stage = U_mean * delta_Vtheta
delta_Vtheta = delta_h_stage / U_mean
```

A symmetric swirl placeholder splits the required swirl change approximately half before and half after the rotor:

| Stage Group | Half-Swirl Basis | Approximate Absolute Flow Angle Magnitude | Approximate Relative Rotor Exit Angle Magnitude |
| --- | ---: | ---: | ---: |
| Front | `280 m/s` | `78 deg` | `85 deg` |
| Middle | `292 m/s` | `78 deg` | `85 deg` |
| Rear | `303 m/s` | `78 deg` | `85 deg` |

Interpretation:

- The current annulus gives low axial velocity relative to required stage work.
- Low axial velocity pushes the conceptual velocity triangles toward high swirl and high turning.
- These are map-building warning values, not selected blade metal angles.
- A real turbine design would probably redistribute work, change reaction, tighten annulus, add stages, increase speed, or use a more advanced stage architecture before approving airfoil geometry.

## Flow Coefficient And Loading Finding

Dimensionless first-pass indicators:

| Stage Group | Flow Coefficient `phi = Vx / U_mean` | Meanline Loading `psi = delta_h / U_mean^2` | Tip-Speed Loading Approximation |
| --- | ---: | ---: | ---: |
| Front | `0.17` | `1.64` | `~1.25` |
| Middle | `0.18` | `1.70` | `~1.25` |
| Rear | `0.18` | `1.74` | `~1.25` |

Finding:

```text
The direct 3600 RPM, 9-stage turbine remains usable as a first envelope.
However, the current annulus is generous enough that flow coefficient is low and meanline loading is high.
The blade geometry should not be treated as closed until velocity triangles are relaxed.
```

Likely relaxation paths:

- add stages, for example from `9` toward `10-12`;
- reduce annulus area to increase axial velocity;
- increase turbine speed with a drivetrain or high-speed generator alternate;
- change stage reaction and work split;
- revise pressure ratio or cycle target after recuperator modeling.

## Airfoil Section Envelope

Use three conceptual section stations for each blade and vane:

| Section | Span Location | Purpose |
| --- | ---: | --- |
| Root | `0-15% span` | Structural and platform-dominated section. |
| Midspan | `45-55% span` | Aerodynamic reference section. |
| Tip | `85-100% span` | Clearance, leakage, and high-speed section. |

First-pass section envelope:

| Stage Group | Section | Axial Chord | Thickness-To-Chord Placeholder | Leading Edge Radius Class | Trailing Edge Radius Class |
| --- | --- | ---: | ---: | ---: | ---: |
| Front | Root | `85 mm` | `12-14%` | `2-3 mm` | `0.8-1.2 mm` |
| Front | Midspan | `85 mm` | `9-11%` | `1.5-2.5 mm` | `0.7-1.0 mm` |
| Front | Tip | `85 mm` | `7-9%` | `1-2 mm` | `0.6-0.9 mm` |
| Middle | Root | `90 mm` | `12-14%` | `2-3 mm` | `0.8-1.2 mm` |
| Middle | Midspan | `90 mm` | `9-11%` | `1.5-2.5 mm` | `0.7-1.0 mm` |
| Middle | Tip | `90 mm` | `7-9%` | `1-2 mm` | `0.6-0.9 mm` |
| Rear | Root | `95 mm` | `12-14%` | `2-3 mm` | `0.8-1.2 mm` |
| Rear | Midspan | `95 mm` | `9-11%` | `1.5-2.5 mm` | `0.7-1.0 mm` |
| Rear | Tip | `95 mm` | `7-9%` | `1-2 mm` | `0.6-0.9 mm` |

The airfoil envelope intentionally does not define exact profiles. It only reserves geometric room for future airfoil, cooling, coating, stress, and manufacturability work.

## Twist And Spanwise Variation

First-pass twist placeholders:

| Stage Group | Blade Height | Conceptual Twist Allowance | Reason |
| --- | ---: | ---: | --- |
| Front | `0.255-0.280 m` | `15-25 deg root-to-tip` | Lower span, high temperature, high turning. |
| Middle | `0.292-0.313 m` | `18-28 deg root-to-tip` | Growing annulus and moderate work. |
| Rear | `0.325-0.350 m` | `20-32 deg root-to-tip` | Highest span and larger radial speed variation. |

The twist allowance is a packaging and future-map placeholder. It is not a selected metal-angle distribution.

## Tip Clearance And Leakage Geometry

First-pass clearance placeholders:

| Field | Placeholder |
| --- | ---: |
| Cold radial tip clearance | `2.0-3.0 mm` |
| Hot running radial clearance target | `1.0-2.0 mm` |
| Clearance as fraction of blade height | `0.3-1.2%` depending on stage and state |
| Tip concept | `unshrouded baseline with shroud retained as alternate` |
| Tip seal / casing treatment | `open item` |

The tip clearance values are not approved. They only establish that thermal growth and casing/rotor clearance stack-up must be analyzed before efficiency or rub risk is claimed.

## Design Implication

The current turbine package is physically plausible, but the velocity-triangle placeholder exposes an important geometry tension:

```text
Large direct-speed annulus -> moderate axial velocity
Moderate axial velocity + 9 stages -> high swirl and high turning
High turning -> airfoil, loss, cooling, stress, and vibration risk
```

The next turbine geometry decision should choose between:

| Option | Effect | Cost |
| --- | --- | --- |
| Keep `9` stages and tighten annulus | Raises axial velocity and relaxes angles. | Smaller passages, higher pressure-loss and casing sensitivity. |
| Move to `10-12` stages | Lowers work per stage and turning. | Longer rotor, more blades/vanes, more maintenance and leakage paths. |
| Increase speed to `6000-7200 RPM` | Raises blade speed and lowers loading for same stage count. | Requires gearbox, high-speed generator, or power electronics; raises rotor-dynamic risk. |
| Keep current envelope | Simple continuity with `TF-CALC-000014`. | Leaves high-turning airfoil risk unresolved. |

## Finding

Use this report as a warning and setup artifact for the next turbine map pass:

```text
Selected current envelope: 9 stages, 3600 RPM, 2.05-2.20 m tip diameter
Meanline flow coefficient: about 0.17-0.18
Meanline stage loading: about 1.6-1.7
Tip-speed loading approximation: about 1.25
Velocity triangle concern: high swirl / high turning
Preferred next geometry check: compare 9-stage current envelope against 10-12 stage and tighter-annulus alternates
```

The current blade count, chord, and annulus package should remain a placeholder. It is not yet an airfoil design.

Follow-on comparison completed: `TF-CALC-000021` compares the `9` stage baseline against `10-12` stage, tighter-annulus, and higher-speed drivetrain variants. It recommends carrying forward a `12` stage direct-speed corridor with about `0.85x` the current annulus area before treating blade geometry as selected.

Geometry rerun completed: `TF-CALC-000026` converts the recommended corridor into the active `12` stage conceptual geometry baseline. Use `TF-CALC-000026` for the next turbine map pass.

## Required Follow-On Work

- Build a turbine map placeholder using corrected flow, pressure ratio, efficiency, and stage loading.
- Use `TF-CALC-000026` as the geometry basis for the turbine map placeholder.
- Add cooling boundary assumptions before selecting thickness-to-chord ratios.
- Add blade stress, creep, fatigue, and vibration placeholders.
- Add rotor-disk and blade-root envelope placeholders.
- Add tip clearance stack-up with rotor and casing thermal growth.
