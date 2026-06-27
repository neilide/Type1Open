# COMP_STAGE_01_ROTOR Mathematical Design Justification

## Design Intent

This first-pass rotor is a deterministic SolidWorks construction from validated parameters. The agent may suggest values, but the CAD driver builds only from approved dimensions in millimeters and degrees.

## Coordinate System

- Shaft axis: SolidWorks Z axis.
- Radial plane: XY plane.
- Positive Z: downstream axial direction.
- Blade span: hub radius to tip radius minus tip clearance.
- Chord direction: axial/tangential plane, rotated by stagger angle.

## Input Parameters

- Blade count: 64
- Hub radius: 349.869 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 50 mm
- Root thickness: 6 mm
- Tip thickness: 3.5 mm
- Root stagger: 53.309 deg
- Tip stagger: 58.232 deg
- Sweep: 3 mm
- Lean: 0 deg
- Root fillet: 0 mm
- Tip clearance: 2.5 mm

## Derived First-Pass Values

- Blade height = tip_radius - hub_radius = 62.631 mm
- Mean radius = (tip_radius + hub_radius) / 2 = 381.185 mm
- Annulus area = pi * (tip_radius^2 - hub_radius^2) = 150004.555 mm^2
- Blade pitch at mean radius = 2 * pi * mean_radius / blade_count = 37.423 mm
- Mean chord = (root_chord + tip_chord) / 2 = 50 mm
- Solidity estimate = mean_chord / blade_pitch = 1.336
- Twist = tip_stagger - root_stagger = 4.923 deg

## Why The Blade Pitch Was Chosen

Blade pitch is controlled by circumference at mean radius divided by blade count. This is the first-order spacing relationship for an annular rotor row:

`pitch_mean = 2 * pi * mean_radius / blade_count`

For this rotor the pitch is 37.423 mm. The solidity estimate compares mean chord against that pitch. Values near 1.0 are useful for a first-pass compressor rotor because the blades are neither obviously sparse nor obviously overcrowded before higher-fidelity aerodynamic loading is known.

## Why The Blade Twist Was Chosen

The V1 blade uses linear stagger interpolation from root to tip. The twist value is:

`twist = tip_stagger - root_stagger`

The resulting twist is 4.923 degrees. This gives a simple radial change in blade orientation so the tip section can differ from the slower-moving root section without introducing CFD-grade airfoil complexity.

## Why The Chord And Thickness Taper Were Chosen

Root and tip chord are linearly interpolated through span sections. Separate-blade mode includes an inboard construction section for the blade root. Integrated blisk mode also uses construction overbuild at both ends: the blade extends `4%` of span inside the hub OD for root capture, and `4%` of span beyond the major rotor radius before a circular trim cut sets the true outer diameter. Thickness is interpolated the same way. This keeps the loft stable and editable while preserving the basic compressor-blade idea that root geometry can be stronger and thicker than tip geometry.

## Why The Hub And Bore Were Chosen

The hub disk is generated as an annular body. The validator requires positive dimensions, tip radius greater than hub radius, and shaft bore radius smaller than hub radius. Those constraints protect the SolidWorks driver from impossible geometry before COM automation starts.

## Why This Is Not A Final Aerodynamic Design

This rationale is a first-pass mathematical audit trail, not a full turbomachinery design report. It does not yet include velocity triangles, pressure ratio targets, incidence/deviation correlations, stress constraints, modal analysis, cooling, or manufacturability limits. Those belong in later design passes after the V1 rotor generation path is reliable.
