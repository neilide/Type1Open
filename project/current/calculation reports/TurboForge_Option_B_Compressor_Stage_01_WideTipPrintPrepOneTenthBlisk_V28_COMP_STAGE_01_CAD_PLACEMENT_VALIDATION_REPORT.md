# COMP_STAGE_01_ROTOR CAD Placement Validation Report

## Scope

This report validates the V1 SolidWorks bridge request before treating the generated geometry as a useful conceptual rotor-row assembly.

Built row:

```text
Compressor stage index: 1
Row type: rotor row only
CAD construction mode: integrated_blisk
Blade count: 64
Rotor component name target: COMP_STAGE_01_ROTOR
Blade component name target: COMP_STAGE_01_ROTOR_BLADE_001 through COMP_STAGE_01_ROTOR_BLADE_064
```

This is not a full compressor stage. The V1 bridge output does not include the stator row, casing, interstage gaps, seals, bearing housings, or the full `32` stage compressor stack.

Integrated blisk mode removes the separate dovetail blade / rotor interface for this row. Blade-to-hub manufacturability is handled as one printed rotor/blade part, not by shrinking the aero blade count or chord.

## Geometry Controls

Blade geometry is controlled by the request parameters below. The V1 blade model uses linear interpolation between root and tip values; it does not yet use real airfoil coordinates or solver-backed stage-specific sections.

| Field | Value |
| --- | ---: |
| Hub radius | `350 mm` |
| Tip radius | `412.5 mm` |
| Disk / rotor-row thickness | `45 mm` |
| Shaft bore radius | `125 mm` |
| Root / tip chord | `50 / 50 mm` |
| Root / tip thickness | `6 / 3.5 mm` |
| Root / tip stagger | `53.3 / 58.2 deg` |
| Sweep | `3 mm` |
| Lean | `0 deg` |
| Tip clearance | `2.5 mm` |

## Analytical Fit Checks

| Check | Value | Status |
| --- | ---: | --- |
| Hub pitch | `34.361 mm` | reference |
| Mean pitch | `37.429 mm` | reference |
| Tip pitch | `40.497 mm` | reference |
| Socket opening | `0 mm` | reference |
| Socket opening / hub pitch | `0` | `not applicable` |
| Blade dovetail base width <= socket opening | `0 <= 0 mm` | `not applicable` |
| Root axial chord projection | `29.881 mm` | reference |
| Tip axial chord projection | `26.348 mm` | reference |
| Max airfoil axial envelope with sweep | `32.881 mm` | reference |
| Row thickness / max airfoil axial envelope | `1.369` | `pass` |
| Root projected tangential envelope / hub pitch | `43.675 / 34.361 mm = 1.271` | `integrated-blisk review` |
| Mean projected tangential envelope / mean pitch | `44.003 / 37.429 mm = 1.176` | `integrated-blisk review` |
| Tip projected tangential envelope / tip pitch | `44.339 / 40.497 mm = 1.095` | `integrated-blisk review` |
| Positive cold radial tip clearance | `2.5 mm` | `pass` |

Overall analytical placement status: `analytical precheck pass`.

## Construction Placement Assumptions

The V1 integrated blisk path creates one no-dovetail seed blade body in the same part, circular-patterns that seed body, then creates the final hub boss last.

The seed blade construction sequence is:

```text
temporary hub -> overbuilt blade loft -> root fillet attempt -> cut away temporary hub -> circular OD trim
```

The learned manual SolidWorks sequence uses a front-plane sketch line as the circular body-pattern axis, `BodyPattern=True`, `PatternElement=0`, `TotalInstances=64`, and the final hub boss after the pattern. The blade root is intentionally overbuilt inward by `4%` of blade span below the hub OD before the temporary-hub removal cut. The blade tip is intentionally overbuilt outward beyond the major rotor radius before the circular OD trim:

```text
angle_i = 2 * pi * i / blade_count
i = 0 through blade_count - 1
blade_count = 64
root_overlap_mm = 0.04 * (tip_radius_mm - hub_radius_mm)
tip_overbuild_mm = 0.04 * (tip_radius_mm - hub_radius_mm)
trim_radius_mm = tip_radius_mm
```

The deliverable native artifact is a single SolidWorks part, not an assembly-saved-as-part workaround.

The expected angular pitch is `5.625 deg`.

## Not Yet Verified

These items are still not proven by this report:

- SolidWorks physical interference detection between blade roots and rotor sockets.
- Mate constraints between each blade root and its socket. This is not applicable to integrated blisk mode, but remains unproven for separate-blade assemblies.
- Casing radial clearance.
- Stator-row clearance.
- Interstage axial gap.
- Full `32` stage stack collision / clearance.
- Dynamic growth, rotor runout, modal clearance, and manufacturing tolerance stack-up.

The generated CAD remains conceptual / non-build until those checks exist and pass.

For integrated blisk mode, high projected tangential envelope ratios are not used to shrink the aerodynamic blade definition. They are carried as geometry-review items until true body interference detection exists.
