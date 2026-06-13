# COMP_STAGE_01_ROTOR CAD Placement Validation Report

## Scope

This report validates the V1 SolidWorks bridge request before treating the generated geometry as a useful conceptual rotor-row assembly.

Built row:

```text
Compressor stage index: 1
Row type: rotor row only
Blade count: 64
Rotor component name target: COMP_STAGE_01_ROTOR
Blade component name target: COMP_STAGE_01_ROTOR_BLADE_001 through COMP_STAGE_01_ROTOR_BLADE_064
```

This is not a full compressor stage. The V1 bridge output does not include the stator row, casing, interstage gaps, seals, bearing housings, or the full `32` stage compressor stack.

## Geometry Controls

Blade geometry is controlled by the request parameters below. The V1 blade model uses linear interpolation between root and tip values; it does not yet use real airfoil coordinates or solver-backed stage-specific sections.

| Field | Value |
| --- | ---: |
| Hub radius | `350 mm` |
| Tip radius | `412.5 mm` |
| Disk / rotor-row thickness | `35 mm` |
| Shaft bore radius | `125 mm` |
| Root / tip chord | `36 / 32 mm` |
| Root / tip thickness | `5 / 3 mm` |
| Root / tip stagger | `53.3 / 58.2 deg` |
| Sweep | `2 mm` |
| Lean | `0 deg` |
| Tip clearance | `2.5 mm` |

## Analytical Fit Checks

| Check | Value | Status |
| --- | ---: | --- |
| Hub pitch | `34.361 mm` | reference |
| Mean pitch | `37.429 mm` | reference |
| Tip pitch | `40.497 mm` | reference |
| Socket opening | `21.5 mm` | reference |
| Socket opening / hub pitch | `0.626` | `pass` |
| Blade dovetail base width <= socket opening | `20 <= 21.5 mm` | `pass` |
| Root axial chord projection | `21.515 mm` | reference |
| Tip axial chord projection | `16.863 mm` | reference |
| Max airfoil axial envelope with sweep | `23.515 mm` | reference |
| Row thickness / max airfoil axial envelope | `1.488` | `pass` |
| Root projected tangential envelope / hub pitch | `31.852 / 34.361 mm = 0.927` | `pass` |
| Mean projected tangential envelope / mean pitch | `30.355 / 37.429 mm = 0.811` | `pass` |
| Tip projected tangential envelope / tip pitch | `28.777 / 40.497 mm = 0.711` | `pass` |
| Positive cold radial tip clearance | `2.5 mm` | `pass` |

Overall analytical placement status: `analytical precheck pass`.

## Assembly Placement Assumptions

The V1 assembly places each blade component by rotating the same blade part around the SolidWorks Z axis:

```text
angle_i = 2 * pi * i / blade_count
i = 0 through blade_count - 1
```

The expected angular pitch is `5.625 deg`.

## Not Yet Verified

These items are still not proven by this report:

- SolidWorks physical interference detection between blade roots and rotor sockets.
- Mate constraints between each blade root and its socket.
- Casing radial clearance.
- Stator-row clearance.
- Interstage axial gap.
- Full `32` stage stack collision / clearance.
- Dynamic growth, rotor runout, modal clearance, and manufacturing tolerance stack-up.

The generated CAD remains conceptual / non-build until those checks exist and pass.
