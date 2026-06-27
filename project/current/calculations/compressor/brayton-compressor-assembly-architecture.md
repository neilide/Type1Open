# Brayton Compressor Assembly Architecture

> **Record status: superseded for go-forward design.** Option B / single-motor-per-train baseline (TF-SPEC-000007). Active authority: **TF-SPEC-000009** — **6 installed / 4 running / 2 standby**, **17 stage cassettes**, **one embedded motor per stage**.


Serial: `TF-CALC-000026`
Status: `ready-for-review`
Source artifacts: `TF-SPEC-000007`, `TF-CALC-000008`, `TF-CALC-000009`, `TF-CALC-000025`, `TF-CADREC-000003`

## Purpose

This artifact defines the first public-safe physical assembly architecture for the Option B `32` stage helium compressor. It answers how the compressor should be assembled, how torque reaches the rotor rows, how stator rows are supported, how rotor/stator spacing should be set, and how helium bypass through dead volume should be blocked.

This is not a build-ready compressor drawing, shaft stress report, seal design, rotor-dynamic approval, pressure-boundary approval, or manufacturing procedure.

## Current Basis

Use the revised Option B compressor basis:

| Quantity | Current Basis |
| --- | ---: |
| Working fluid | `helium` |
| Compressor speed | `6,500 RPM` |
| Nominal shaft torque | `84.9 kN-m` |
| Rotor rows | `32` |
| Stator rows | `32` |
| Active aerodynamic stack length | `3.47 m` |
| Rotor assembly envelope length | `4.62 m` |
| Compressor casing length | `5.62 m` |
| Central torque-path placeholder diameter | `0.25 m` |
| Rotor tip radius | `412.5 mm` |
| Casing bore placeholder | `830 mm` |
| Cold radial tip clearance placeholder | `2.5 mm` |
| Current CAD stage pitch | `108.3 mm` |
| Current CAD rotor-stator station offset | `54.15 mm` |

The older `10` stage rotor/casing placeholder artifacts are retained as public-safe calculation history, but the assembly architecture below uses the revised `32` stage Option B geometry.

## Selected Baseline Architecture

Use a horizontal split-casing or cartridge-style compressor as the first architecture baseline.

```text
Motor coupling
-> central torque-path shaft/drum
-> pre-balanced rotor drum/blisk modules
-> integrated blisk rotor rows
-> stator carrier rings with outer support and inner shrouds
-> split pressure casing with bearing, seal, and inspection interfaces
```

### Why Horizontal Assembly Is The Baseline

Horizontal assembly is preferred because the compressor is long, heavy, and rotor-dynamic alignment sensitive. The current rotor envelope is about `4.62 m`, with effective rotor mass placeholders in the multi-tonne range. A horizontal assembly lets the rotor be balanced and inspected as a rotor, then installed into lower casing/stator supports before closing the upper casing.

Vertical stacking remains a possible maintenance or factory fixture concept, but it is not the baseline because it adds difficult handling questions:

- holding a long rotor concentric while stacking stator rows;
- preventing accumulated axial tolerance error;
- protecting blade tips during repeated row installation;
- managing bearing and seal alignment after gravity orientation changes;
- removing individual stages without disturbing the rotor.

## Physical Assembly Sequence

Recommended first assembly sequence:

1. Manufacture or finish-machine rotor drum/blisk modules.
2. Inspect module pilots, faces, seal lands, and balance stock.
3. Balance each rotor module independently.
4. Join rotor modules on the central torque path using the selected pilot and face-coupling scheme.
5. Balance the full rotor assembly with coupling hardware installed.
6. Install bearing journals, thrust features, seal runners, speed targets, and probe targets.
7. Assemble stator vane carriers into lower casing or a removable cartridge.
8. Install inner stator shrouds and interstage seal segments.
9. Lower or slide the balanced rotor into the lower casing/cartridge support.
10. Verify radial and axial clearances stage by stage.
11. Close the upper casing half or insert the completed cartridge into the pressure casing.
12. Perform final runout, balance trim, seal clearance, probe gap, and borescope access checks.

This is an architecture sequence only. It is not an approved shop procedure.

## Rotor Architecture

The leading rotor architecture is a small number of pre-balanced blisk/drum modules on a defined central torque path. The current CAD has `32` separate rotor row parts, but a real rotor should not be assembled as `32` loose blade disks sliding on a shaft.

Preferred first module concept:

| Module Concept | Baseline |
| --- | --- |
| Rotor row type | integrated blisk rows |
| Module grouping | `4` to `8` rotor/stator-span mechanical modules for architecture screening |
| Torque path | central shaft/drum with precision pilots |
| Module interface | piloted face coupling with bolted preload and curvic/Hirth-style anti-slip geometry as leading candidate |
| Balance | module balance first, then full rotor balance |
| Service concept | cartridge or split-casing access; individual module replacement is possible but not yet proven |

The CAD stack's four 8-stage module assemblies are useful for visualization and file handling, but they are not yet real mechanical rotor modules.

## Torque Path Screening

Nominal torque basis:

```text
T = 84.9 kN-m
d_placeholder = 0.25 m
tau_solid_shaft = 16 T / (pi d^3)
```

For a solid `0.25 m` circular torque path:

| Check | Value |
| --- | ---: |
| Nominal torque | `84.9 kN-m` |
| Placeholder diameter | `0.25 m` |
| Torsional shear scale | `27.7 MPa` |
| Twist over `4.62 m`, steel-like `G = 79 GPa` | `0.74 deg` |
| Twist over `4.62 m`, titanium-like `G = 44 GPa` | `1.33 deg` |

This says the `0.25 m` torque-path placeholder is plausible as an envelope, not approved. Real design still needs stress concentration, bore, key/spline/root features, fatigue, overspeed, shrink fits, thermal gradients, and rotor dynamics.

### Interface Comparison

| Interface | Screening Result | Disposition |
| --- | --- | --- |
| Long spline shaft through many disks | Transfers torque, but risks fretting, stress concentration, tolerance stack-up, difficult balance repeatability, and axial positioning complexity. | Do not use as default. Keep as fallback only if service/removal needs dominate and detailed stress checks pass. |
| Keyed shaft/disk interfaces | Simple conceptually, but poor for high-speed/high-power precision rotor modules because keys create stress concentration and balance issues. | Reject as baseline. |
| Bolted flange with precision pilot | Good inspection and service path; torque can be carried by friction/preload plus shear features if designed. Adds axial length and bolt stress work. | Carry forward. |
| Curvic/Hirth-style face coupling with pilot and bolt preload | Strong candidate for clocking, torque transfer, concentricity, repeatable assembly, and module replacement. Requires specialized face geometry and stress proof. | Leading baseline candidate. |
| Shrink/interference fit modules | Compact and strong when proven, but serviceability, thermal assembly, and inspection are harder. | Carry as alternate. |
| Integral one-piece drum/blisk stack | Best torque continuity and no module slip, but manufacturing, inspection, repair, and transport are hardest. | Carry as idealized low-interface option, not current baseline. |

Selected first-pass torque path:

```text
Central torque-path shaft/drum with precision pilots and bolted/curvic-style face-coupled rotor modules.
```

This explicitly avoids relying on blade/disk friction or loose spline-only torque transfer.

## Stator And Casing Architecture

The current CAD stator rows are blade geometry placeholders. A real stator row needs both outer and inner support.

Required stator architecture:

- outer stator carrier or ring captured by the casing;
- anti-rotation keys, pins, or slots between stator carrier and casing;
- inner shroud/platform or diaphragm at the hub side of each stator row;
- seal interface between rotating drum seal lands and stationary inner shroud;
- split-line compatible stator segments if the casing is horizontally split;
- borescope and clearance inspection access.

The stator should not be a free outer ring with vanes projecting into unsupported dead volume. The inner annulus wall is a functional flowpath and seal component, not optional cosmetic CAD.

## Rotor/Stator Axial Gap Basis

The current CAD places stators halfway between rotor stations:

```text
stage_pitch = 108.3 mm
rotor_stator_offset = 54.15 mm
```

That midpoint placement is a CAD placeholder. A real gap must be based on aero spacing and mechanical clearance stack-up.

Use this formula for each rotor-stator and stator-next-rotor axial gap:

```text
gap_required >= aero_spacing
              + rotor_axial_growth
              + stator_casing_growth_delta
              + rotor_axial_float
              + dynamic_deflection
              + manufacturing_tolerance
              + inspection_margin
```

First placeholder values:

| Term | Placeholder |
| --- | ---: |
| Aero spacing minimum | `10.0 mm` |
| Rotor axial thermal/growth allowance | `0.5 mm` |
| Stator/casing growth differential | `0.5 mm` |
| Rotor axial float / thrust system tolerance | `1.0 mm` |
| Dynamic deflection / transient allowance | `0.5 mm` |
| Manufacturing and stack tolerance | `1.0 mm` |
| Inspection/rub margin | `1.5 mm` |
| Provisional required cold axial gap | `15.0 mm` |

Current CAD gap implication:

```text
approx_gap = 54.15 - (45.0 / 2) - (42.7 / 2)
approx_gap = 10.3 mm
```

The current CAD midpoint layout is useful visually, but it is below the provisional `15 mm` architecture gap. The next CAD pass should either increase stage pitch, reduce row axial envelopes, or create a more detailed row-by-row spacing table.

## Helium Leakage And Dead-Volume Control

The current conceptual CAD does not yet prevent helium from bypassing around stator rows through hub-side dead volume.

Required leakage-control architecture:

| Region | Required Feature |
| --- | --- |
| Rotor hub / drum | continuous rotating inner flowpath wall and seal lands |
| Stator inner radius | inner shroud, platform, or diaphragm |
| Rotor-to-stator inner gap | interstage labyrinth, brush, honeycomb, or abradable seal placeholder |
| Stator outer radius | carrier-to-casing seal or controlled fit |
| Casing split line | split-line seal strategy |
| End regions | inlet and outlet shaft/end seals |

The flowpath must become a controlled annulus:

```text
outer casing/shroud wall
-> stator vanes
-> inner stator shroud/seal
-> rotating drum seal land
-> next rotor/stator passage
```

Without inner stator shrouds and rotor seal lands, helium can jump around the stator row instead of doing controlled diffusion through the vane passage. The current CAD stack must therefore be marked incomplete for leakage control.

## Rejected Or Deferred Alternatives

| Alternative | Reason |
| --- | --- |
| Vertical rotor/stator stacking | Not rejected forever, but not the baseline for a long multi-tonne rotor until alignment, handling, and service tooling are justified. |
| Separate loose bladed disks on spline shaft | Conflicts with integrated blisk direction and creates fretting/stress/tolerance concerns. |
| Keyed disks | Poor high-speed rotor stress and balance behavior. |
| Outer stator ring only | Leaves hub-side dead volume and bypass leakage uncontrolled. |
| Midpoint rotor/stator spacing as final design | No mathematical clearance basis. |

## CAD Implications

The next CAD pass should add:

- central torque-path shaft/drum body;
- rotor module pilots and face-coupling placeholders;
- bearing journals, seal runners, and balance planes;
- stator outer carrier rings split by casing strategy;
- stator inner shrouds or diaphragms;
- rotor seal lands opposite stator inner shrouds;
- interstage seal placeholders;
- revised rotor/stator spacing table;
- assembly metadata distinguishing rotor module, stator carrier, casing, seal, bearing, and coupling bodies.

Until those features exist, the current stack CAD is an aerodynamic concept assembly, not a physical compressor assembly.

## Finding

The recommended next compressor architecture is a horizontal split-casing or cartridge machine with pre-balanced rotor drum/blisk modules on a central torque path, piloted bolted/curvic-style module interfaces, stator carrier rings with both outer support and inner shrouds, and interstage seals between stator inner shrouds and rotor drum seal lands.

The current CAD stack should not be advanced cosmetically until this assembly architecture is reflected in CAD requests and geometry checks. The most important missing functions are torque-path definition, stator inner shrouds, interstage seals, casing split/support strategy, and a calculated rotor/stator gap.
