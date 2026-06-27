# Brayton Helium Compressor First-Pass Calculations

> **Record status: shared thermodynamic basis.** Loop-level values remain useful; Option B per-train closeouts in later artifacts are superseded by **TF-CALC-000031** / **TF-SPEC-000009**.


## Table Of Contents

- [Purpose](#purpose)
- [Source Specifications](#source-specifications)
- [Known Inputs](#known-inputs)
- [Assumptions](#assumptions)
- [Equations](#equations)
- [Single-Compressor Pressure And Temperature Result](#single-compressor-pressure-and-temperature-result)
- [Mass Flow Implied By Compressor Power Range](#mass-flow-implied-by-compressor-power-range)
- [Mass Flow Implied By Reactor Heat-Source Interface](#mass-flow-implied-by-reactor-heat-source-interface)
- [Consistency Check](#consistency-check)
- [Single-Compressor Conceptual Sizing Case](#single-compressor-conceptual-sizing-case)
- [Open Items For ElectricCompressorTrain Spec](#open-items-for-electriccompressortrain-spec)
- [Conclusion](#conclusion)

## Purpose

This report starts the public-safe Brayton cycle compressor calculations for the Civilization Engine closed helium Brayton loop.

The calculation is a first-pass thermodynamic sanity check for one electric helium compressor train and the four-running-compressor package. It is not a detailed compressor design, pressure map, rotor design, blade design, bearing design, motor design, safety case, or construction package.

## Source Specifications

- `TF-SPEC-000006`: `systems/civilization-engine/specifications/brayton-loop-spec.md`
- `TF-SPEC-000003`: `systems/civilization-engine/specifications/safety-boundaries.md`
- `TF-SPEC-000004`: `systems/civilization-engine/specifications/legal-export-control-notes.md`

## Known Inputs

From `TF-SPEC-000006`:

- Working fluid: helium.
- Compressor inlet pressure: about `3.75 MPa`.
- Compressor discharge pressure: about `7.5 MPa`.
- Pressure ratio: `2.0`.
- Compressor inlet temperature: `300-350 K`.
- First-pass nominal compressor inlet temperature: `325 K`.
- Compressor discharge temperature range from spec: `450-550 K`.
- Total compressors: `6`.
- Normal running compressors: `4`.
- Standby compressors: `2`.
- Total compressor electric load placeholder: `80-150 MWe`.
- Per running compressor electric load placeholder: `20-40 MWe`.
- Reactor heat-source interface: `2 GWth`.
- Reactor inlet temperature placeholder: `900 K`.
- Turbine inlet temperature placeholder: `1600 K`.

## Assumptions

These assumptions are for a first-pass ideal-gas calculation only.

| Symbol | Meaning | Value |
| --- | --- | ---: |
| `gamma` | Helium heat capacity ratio | `1.66` |
| `R` | Helium gas constant | `2077 J/kg-K` |
| `cp` | Helium constant-pressure heat capacity | `5193 J/kg-K` |
| `eta_c` | Compressor isentropic efficiency | `0.85` |
| `T1` | Compressor inlet temperature | `325 K` |
| `P1` | Compressor inlet pressure | `3.75 MPa` |
| `P2` | Compressor discharge pressure | `7.5 MPa` |
| `PR` | Compressor pressure ratio | `2.0` |

## Equations

Isentropic outlet temperature:

```text
T2s = T1 * PR^((gamma - 1) / gamma)
```

Actual outlet temperature using compressor efficiency:

```text
T2 = T1 + (T2s - T1) / eta_c
```

Specific compressor work:

```text
w_c = cp * (T2 - T1)
```

Mass flow from compressor shaft/electric power:

```text
mdot = P_compressor / w_c
```

Mass flow required for heat addition across the reactor heat-source interface:

```text
mdot_heat = Q_reactor / (cp * (T_turbine_inlet - T_reactor_inlet))
```

## Single-Compressor Pressure And Temperature Result

Using `T1 = 325 K`, `PR = 2.0`, `gamma = 1.66`, and `eta_c = 0.85`:

```text
T2s = 325 * 2^((1.66 - 1) / 1.66)
T2s = 428 K

T2 = 325 + (428 - 325) / 0.85
T2 = 446 K

w_c = 5193 * (446 - 325)
w_c = 629,000 J/kg
w_c = 0.629 MJ/kg
```

First-pass result:

| Quantity | Result |
| --- | ---: |
| Isentropic discharge temperature | `428 K` |
| Actual discharge temperature at `eta_c = 0.85` | `446 K` |
| Specific compressor work | `0.629 MJ/kg` |

This result is compatible with the current spec's broad compressor discharge range of `450-550 K`, allowing for rounding, efficiency uncertainty, and inlet temperature variation.

## Mass Flow Implied By Compressor Power Range

Using `w_c = 0.629 MJ/kg`:

| Per Running Compressor Electric Load | Implied Mass Flow Per Compressor |
| ---: | ---: |
| `20 MWe` | `31.8 kg/s` |
| `40 MWe` | `63.6 kg/s` |

With four compressors running:

| Four-Running-Compressor Electric Load | Implied Total Running Mass Flow |
| ---: | ---: |
| `80 MWe` | `127 kg/s` |
| `150 MWe` | `238 kg/s` |

## Mass Flow Implied By Reactor Heat-Source Interface

Using the current public-safe heat-source placeholders:

```text
Q_reactor = 2,000 MWth
T_reactor_inlet = 900 K
T_turbine_inlet = 1600 K
delta_T_reactor = 700 K

mdot_heat = 2,000,000,000 / (5193 * 700)
mdot_heat = 550 kg/s
```

If that flow is shared evenly by four running compressors:

```text
mdot_per_running_compressor = 550 / 4
mdot_per_running_compressor = 138 kg/s
```

Compressor power implied by that flow:

```text
P_per_compressor = 138 * 0.629 MJ/kg
P_per_compressor = 86.8 MWe

P_four_running = 4 * 86.8
P_four_running = 347 MWe
```

## Consistency Check

The current placeholder compressor power range and the 2 GWth heat-source interface do not reconcile under this simple ideal-gas model.

| Basis | Per Running Compressor | Four Running Compressors |
| --- | ---: | ---: |
| Current placeholder compressor power range | `20-40 MWe` | `80-150 MWe` |
| Power implied by 2 GWth and 900 K to 1600 K heat addition | `~87 MWe` | `~347 MWe` |

This does not mean the architecture is invalid. It means at least one placeholder needs refinement before the compressor package can be treated as internally consistent.

Candidate resolution paths:

- Revisit total compressor power placeholder.
- Revisit pressure ratio.
- Revisit compressor inlet temperature.
- Add intercooling or staged compression assumptions.
- Revisit turbine inlet and reactor inlet placeholders.
- Add real helium property tables instead of constant `cp`.
- Add recuperator and pressure-loss model.
- Define whether one Brayton loop represents the full `2 GWth` module or a sub-loop in a parallel loop bundle.

## Single-Compressor Conceptual Sizing Case

This section starts the single-compressor sizing from the inlet state and `2:1` pressure ratio. It assumes the full `2 GWth` Brayton heat-source interface is served by four running compressors.

### Sizing Basis

| Quantity | Value |
| --- | ---: |
| Full-loop thermal interface | `2 GWth` |
| Reactor heat-addition placeholder | `900 K -> 1600 K` |
| Total loop helium mass flow implied by heat addition | `550 kg/s` |
| Running compressors | `4` |
| Mass flow per running compressor | `138 kg/s` |
| Compressor inlet pressure | `3.75 MPa` |
| Compressor inlet temperature | `325 K` |
| Inlet helium density, ideal gas | `5.56 kg/m3` |
| Volumetric inlet flow per compressor | `24.8 m3/s` |
| Pressure ratio | `2.0` |
| Compressor discharge pressure | `7.5 MPa` |
| Compressor discharge temperature estimate | `446 K` |
| Specific compressor work | `0.630 MJ/kg` |
| Estimated power per running compressor | `86.7 MWe` |
| Estimated power for four running compressors | `347 MWe` |

### Preliminary Architecture Choice

Use a multi-stage axial helium compressor as the first model basis.

Reasons:

- The flow rate is large enough that an axial machine is a reasonable first conceptual fit.
- Helium has high sound speed, allowing high blade speed while keeping tip Mach moderate.
- Multi-stage axial compression gives a path to distribute the `2:1` pressure ratio without extreme stage loading.
- The machine remains a public-safe turbomachinery placeholder; this is not blade geometry or a build-ready compressor design.

### Stage Count Estimate

Assume:

```text
Tip speed U: 400 m/s
Stage loading coefficient psi: 0.40
Specific work per stage: psi * U^2
Specific work per stage: 0.40 * 400^2 = 64,000 J/kg
Total compressor work: 630,000 J/kg
```

Estimated stages:

```text
N_stages = 630,000 / 64,000
N_stages = 9.8
```

First-pass selected stage count:

```text
Compressor stage count: 10 axial stages
```

This is a concept value for simulation and packaging. It should be revisited after pressure-map, blade-speed, efficiency, surge-margin, and mechanical constraints are defined.

### Diameter And RPM Estimate

Select a first-pass tip diameter that keeps axial velocity and tip speed in a plausible conceptual range.

Assume:

```text
Tip diameter: 0.70 m
Hub-to-tip diameter ratio: 0.65
Hub diameter: 0.455 m
Annulus area: 0.222 m2
Inlet volumetric flow: 24.8 m3/s
```

Axial velocity:

```text
V_axial = 24.8 / 0.222
V_axial = 111 m/s
```

Flow coefficient:

```text
phi = V_axial / U
phi = 111 / 400
phi = 0.28
```

RPM from tip speed:

```text
RPM = 60 * U / (pi * D_tip)
RPM = 60 * 400 / (pi * 0.70)
RPM = 10,900
```

First-pass selected geometry:

| Quantity | First-Pass Value |
| --- | ---: |
| Tip diameter | `0.70 m` |
| Hub diameter | `0.455 m` |
| Mean diameter | `0.578 m` |
| Annulus area | `0.222 m2` |
| Axial inlet velocity | `111 m/s` |
| Flow coefficient | `0.28` |
| Tip speed | `400 m/s` |
| Approximate RPM | `10,900 RPM` |
| Stage count | `10` |

### Blade Pitch Estimate

Blade pitch depends on blade count and aerodynamic design. This report does not define final blade geometry. For a first placeholder, use `48 rotor blades per row`.

At `48` blades per row:

| Radius Basis | Pitch |
| --- | ---: |
| Hub diameter `0.455 m` | `29.8 mm` |
| Mean diameter `0.578 m` | `37.8 mm` |
| Tip diameter `0.70 m` | `45.8 mm` |

This pitch is only a spacing placeholder for layout, CAD envelope planning, and 1:10 print-model simplification. It is not an airfoil definition.

### Single-Compressor First-Pass Summary

| Parameter | First-Pass Single-Compressor Value |
| --- | ---: |
| Working fluid | `helium` |
| Inlet pressure | `3.75 MPa` |
| Inlet temperature | `325 K` |
| Pressure ratio | `2.0` |
| Discharge pressure | `7.5 MPa` |
| Discharge temperature | `446 K` |
| Mass flow | `138 kg/s` |
| Volumetric inlet flow | `24.8 m3/s` |
| Specific work | `0.630 MJ/kg` |
| Electric/shaft power placeholder | `86.7 MWe` |
| Stage count | `10 axial stages` |
| Tip diameter | `0.70 m` |
| Hub diameter | `0.455 m` |
| Mean diameter | `0.578 m` |
| RPM | `10,900 RPM` |
| Placeholder blade count per row | `48` |
| Mean blade pitch | `37.8 mm` |

### Four-Running-Compressor Package Summary

At full `2 GWth` reactor heat-source interface output:

| Parameter | Four-Running-Compressor Value |
| --- | ---: |
| Running compressors | `4` |
| Total helium mass flow | `550 kg/s` |
| Total compressor power | `347 MWe` |
| Standby compressors | `2` |
| Installed compressor train count | `6` |

## Open Items For ElectricCompressorTrain Spec

The next component-level specification should define or explicitly bound:

- mass flow per compressor;
- diameter / length;
- RPM;
- compressor stage count;
- blade geometry placeholder policy;
- pressure map;
- efficiency curve;
- material selection;
- bearing sizing;
- motor voltage/current;
- cooling method details;
- seal and helium inventory control assumptions;
- anti-surge and bypass valve sizing assumptions;
- FDM-printable 1:10 envelope simplification rules.

## Conclusion

The first-pass compressor thermodynamics produce a plausible discharge temperature near `446 K` for a `2:1` pressure ratio and `325 K` inlet helium.

The major finding is a power and mass-flow consistency gap: the current placeholder `20-40 MWe` per running compressor implies only `32-64 kg/s` per compressor, while the `2 GWth` heat-source placeholder with a `900 K` to `1600 K` heat addition implies roughly `138 kg/s` per running compressor and about `87 MWe` per compressor.

The next safe baby step is to create an `ElectricCompressorTrain` component specification and decide whether the compressor package model should update the power range, split the Brayton loop into parallel sub-loops, or introduce staged/intercooled compression assumptions.
