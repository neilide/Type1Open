# ElectricCompressorTrain Component Specification

Serial: `TF-SPEC-000007`
Status: **superseded**
Superseded for active design by: **`TF-SPEC-000009` (`CassetteCompressorTrain`)**
Source artifacts: `TF-SPEC-000006`, `TF-CALC-000001`, `TF-CALC-000002`, `TF-CALC-000003`, `TF-CALC-000004`, `TF-CALC-000005`, `TF-CALC-000006`, `TF-CALC-000007`, `TF-CALC-000008`, `TF-CALC-000009`, `TF-CALC-000010`, `TF-CALC-000012`, `TF-CALC-000013`, `TF-CALC-000019`, `TF-CALC-000022`, `TF-CALC-000024`, `TF-CALC-000025`, `TF-CALC-000026`, `TF-CADREC-000001`, `TF-CADREC-HIST-000001`

## Design Authority Notice

> **Do not use this specification for current compressor or motor design decisions.**

The Civilization Engine compressor path is settled on the **cassette architecture**: **`17` powered stages per running train**, **`one embedded induction motor per stage cassette`**, **`6` installed / `4` running / `2` standby trains**, and **`4.16 kV`** stage motors per **`TF-SPEC-000009`**.

This document remains in the repository as a **historical reference** for the earlier **Option B** baseline:

- one **external** electric motor per **whole compressor train** (not per stage);
- **`20`–`32` stage** Option B aero geometry and trade-space work;
- **`32` stage** stack CAD, physical-module placeholders, and integrated-blisk development under `project/current/cad-recipes/compressor/option-b-*` and `stack-assembly/`.

Use **`TF-SPEC-000009`** for thermodynamic train counts, stage count, motor count, electrical architecture, bearing baseline, and follow-on cassette motor/stator CAD. Use this file only when tracing why an older calculation, CAD recipe, or report still cites Option B or `ElectricCompressorTrain`.

## Table Of Contents

- [Purpose](#purpose)
- [Safety And Publication Boundary](#safety-and-publication-boundary)
- [Source Basis](#source-basis)
- [Component Role](#component-role)
- [Fixed First-Pass Operating Basis](#fixed-first-pass-operating-basis)
- [Compressor Candidates](#compressor-candidates)
- [Preferred Candidate](#preferred-candidate)
- [Resolved First-Pass Geometry](#resolved-first-pass-geometry)
- [First-Pass Rotor Material And Mass](#first-pass-rotor-material-and-mass)
- [First-Pass Geometry Artifacts](#first-pass-geometry-artifacts)
- [First-Pass Assembly Architecture](#first-pass-assembly-architecture)
- [Conceptual 3D CAD Bridge Attempt](#conceptual-3d-cad-bridge-attempt)
- [First-Pass Mechanical Closeout](#first-pass-mechanical-closeout)
- [First-Pass Electrical Drive Closeout](#first-pass-electrical-drive-closeout)
- [Turbine-Driven Contingency Screen](#turbine-driven-contingency-screen)
- [First-Pass Control And Map Closeout](#first-pass-control-and-map-closeout)
- [First-Pass Cooling And Seal Closeout](#first-pass-cooling-and-seal-closeout)
- [Required Follow-On Artifacts](#required-follow-on-artifacts)
- [Acceptance Criteria](#acceptance-criteria)
- [Open Items](#open-items)

## Purpose

This component specification defines the first public-safe `ElectricCompressorTrain` concept for the Civilization Engine closed helium Brayton loop.

The purpose is to carry the compressor sizing work out of general trade-space notes and into a component boundary that can drive follow-on calculations, controls placeholders, motor-generator placeholders, and future CAD envelope work.

This specification is not a build-ready compressor design, pressure map, blade design, rotor design, motor design, bearing design, procurement specification, nuclear safety case, or construction package.

## Safety And Publication Boundary

The `ElectricCompressorTrain` is specified only as public-safe balance-of-plant turbomachinery architecture. It must not include restricted reactor-core geometry, fuel details, classified or export-controlled nuclear design information, vendor proprietary data, or operational security-sensitive information.

Any real compressor vendor data, regulated plant information, or controlled analysis output must stay outside this repository unless reviewed and cleared through the applicable compliance process.

## Source Basis

- `TF-SPEC-000006`: Closed helium Brayton loop specification.
- `TF-CALC-000001`: Brayton helium compressor first-pass thermodynamic and conceptual sizing check.
- `TF-CALC-000002`: Brayton helium compressor full-scale trade-space pain chart.
- `TF-CALC-000003`: Reproducible parametric sweep and selected candidate closeout.
- `TF-CALC-000004`: Rotor-dynamic first-pass model.
- `TF-CALC-000005`: Motor-generator package first-pass model.
- `TF-CALC-000006`: Normalized compressor map first-pass model.
- `TF-CALC-000007`: Blade geometry first-pass model.
- `TF-CALC-000008`: Rotor geometry first-pass model.
- `TF-CALC-000009`: Casing geometry first-pass model.
- `TF-CALC-000010`: Electrical-drive industry feasibility screen.
- `TF-CALC-000012`: Public motor feasibility screen.
- `TF-CALC-000013`: Compressor architecture A-vs-B recommendation.
- `TF-CALC-000019`: Option B physical geometry first pass.
- `TF-CALC-000022`: Option B mean-line and blade-CAD readiness screen.
- `TF-CALC-000024`: Turbine-electric and direct turbine-compressor contingency screen.
- `TF-CALC-000025`: Option B revised 30-35 stage compressor aero geometry.
- `TF-CALC-000026`: Option B compressor assembly architecture.
- `TF-CADREC-000001`: Option B revised aero conceptual CAD recipe.
- `TF-CADREC-HIST-000001`: Option B revised aero CAD recipe history.
- `TF-SPEC-000003`: Safety and publication boundaries.
- `TF-SPEC-000004`: Legal and export-control notes.

## Component Role

The `ElectricCompressorTrain` compresses helium from the low-pressure side of the Brayton loop to the high-pressure side.

Primary responsibilities:

- Accept helium near the current compressor inlet state.
- Provide approximately `2:1` pressure ratio across the compressor train.
- Support full-loop operation with multiple running compressor trains.
- Integrate with electric motor-generator drive equipment.
- Maintain controllability during startup, shutdown, part load, full load, and trip transients.
- Provide placeholders for bearings, seals, cooling, surge protection, and bypass control.

## Fixed First-Pass Operating Basis

| Quantity | Value |
| --- | ---: |
| Working fluid | `helium` |
| Compressor inlet pressure | `3.75 MPa` |
| Compressor inlet temperature | `325 K` |
| Compressor pressure ratio | `2.0` |
| Compressor discharge pressure | `7.5 MPa` |
| Compressor discharge temperature estimate | `446 K` |
| Full heat-source interface | `2 GWth` |
| Total helium mass flow | `550 kg/s` |
| Running compressor trains | `6` |
| Standby compressor trains | `2` |
| Mass flow per running train | `91.7 kg/s` |
| Power per running train | `57.8 MWe` |
| Total running compressor power | `347 MWe` |

## Compressor Candidates

Carry these candidates forward into the next calculation pass:

| Candidate | Tip Diameter | Stage Count | Approximate RPM | Approximate Torque | Reason |
| --- | ---: | ---: | ---: | ---: | --- |
| Option B physical baseline | `0.825 m` | `20` | `6,500 RPM` | `84.9 kN-m` | Selected geometry-first point inside the lower-speed motor-first corridor. |
| Option B compact endpoint | `0.780 m` | `23` | `6,500 RPM` | `84.9 kN-m` | Smaller casing, better flow coefficient, but longest stage stack. |
| Option B shorter-machine endpoint | `0.850 m` | `19` | `6,500 RPM` | `84.9 kN-m` | Shorter compressor, but lower flow coefficient. |
| Compact mechanical reference | `0.70 m` | `10` | `10,900 RPM` | `76 kN-m` | Retained as reference only; not the current electrical-first baseline. |

## Preferred Candidate

> **Historical — superseded.** The active compressor selection is **`TF-SPEC-000009`**: `17` cassette stages with one embedded motor per stage. The Option B candidate below is retained for traceability only.

The preferred candidate for the next component design pass is:

```text
Candidate: Option B physical baseline
Tip diameter: 0.825 m
Stage count: 20 axial stages
Approximate speed: 6,500 RPM
Approximate shaft torque: 84.9 kN-m
Hub-to-tip diameter ratio: 0.65
Stage loading coefficient: 0.40
```

Reasons:

- Moves the motor/drive point to about `57.8 MW` and `108.3 Hz` per running compressor.
- Keeps installed compressor count to `8`, avoiding the `20` installed trains required by high-speed Option A.
- Preserves a usable first-pass flow coefficient near `0.19`.
- Reduces the Option B stage count from the `0.780 m` endpoint's `23` stages to `20` stages.
- Keeps the casing diameter below the `0.850 m` endpoint while avoiding the old `10,900 RPM` electrical pain.

## Resolved First-Pass Geometry

The following compressor geometry and speed values are resolved for the current conceptual design pass:

| Item | Resolved Value |
| --- | ---: |
| Installed compressor train count | `8` |
| Running compressor train count | `6` |
| Standby compressor train count | `2` |
| Selected tip diameter | `0.825 m` |
| Selected stage count | `20 axial stages` |
| Selected approximate speed | `6,500 RPM` |
| Selected approximate shaft torque | `84.9 kN-m` |
| Selected hub-to-tip diameter ratio | `0.65` |
| Selected stage loading coefficient | `0.40` |

The old `0.70 m`, `10` stage, `10,900 RPM` compact compressor remains an analyzed reference case, not the active electrical-first geometry selection.

## First-Pass Rotor Material And Mass

The first-pass rotor material placeholder is:

```text
Primary rotating hardware material placeholder: Ti-6Al-4V-equivalent titanium alloy
Manufacturing placeholder: five four-stage additive-manufactured blisk/drum modules with internal ribs or lattice where structurally justified
Effective rotor mass placeholder: 12,000 kg
Effective radius of gyration placeholder: 0.28 m
Effective inertia placeholder: 941 kg-m2
Stored energy at 6,500 RPM: 218 MJ
```

This material placeholder is selected for the next rotor-dynamic estimate because the current compressor outlet temperature is modest for turbomachinery (`~446 K`) and titanium alloy reduces density-driven rotating stress compared with a nickel-superalloy placeholder.

The previous `5,000-6,000 kg` mass placeholders remain compact-reference values for the old `0.70 m`, `10` stage rotor. The Option B rotor is longer and larger; `12,000 kg` is the selected effective mass placeholder until a stage-by-stage mass model exists.

Nickel superalloy or steel hardware may still be required for shafts, couplings, local hot/stress features, fasteners, or vendor-specific details. No final material is approved until stress, fatigue, fracture, corrosion/helium compatibility, manufacturing, and vendor review exist.

## First-Pass Geometry Artifacts

The original compact-reference geometry package is split into blade, rotor, and casing artifacts, and the Option B geometry is now consolidated in `TF-CALC-000019`:

| Serial | Artifact | Geometry Scope |
| --- | --- | --- |
| `TF-CALC-000007` | `calculations/compressor/brayton-compressor-blade-geometry-placeholder.md` | Blade row count, annulus, pitch, chord/solidity, stage pitch, and remaining airfoil boundary. |
| `TF-CALC-000008` | `calculations/compressor/brayton-compressor-rotor-geometry-placeholder.md` | Rotor active stack length, stage module pitch, shaft/drum diameter, AM module grouping, and interfaces. |
| `TF-CALC-000009` | `calculations/compressor/brayton-compressor-casing-geometry-placeholder.md` | Casing bore, clearance, pressure-casing envelope scale check, casing length, plenums, access, and instrumentation interfaces. |
| `TF-CALC-000019` | `calculations/compressor/brayton-compressor-option-b-physical-geometry.md` | Option B stage count, diameter, blade count, rotor envelope, casing envelope, and overall compressor size. |
| `TF-CALC-000022` | `calculations/compressor/brayton-compressor-option-b-meanline-velocity-triangles.md` | Stage-by-stage annulus, velocity triangles, loading screen, provisional airfoil sections, forcing, stress, clearance, and blade-CAD readiness. |
| `TF-CADREC-000001` | `cad-recipes/compressor/option-b-revised-aero.recipe.json` | Public-domain conceptual CAD recipe for the Option B revised aero compressor package and representative rotor-row bridge request. |
| `TF-CADREC-HIST-000001` | `cad-recipes/compressor/option-b-revised-aero.recipe.history/revision-a.md` | Revision history and CAD boundary notes for the conceptual compressor CAD recipe. |
| `TF-CALC-000026` | `calculations/compressor/brayton-compressor-assembly-architecture.md` | First physical assembly architecture for torque path, rotor modules, stator carriers, axial gaps, seals, leakage control, and service sequence. |

Selected geometry highlights:

| Field | First-Pass Value |
| --- | ---: |
| Rotor rows | `32` |
| Stator rows | `32` |
| Blades per rotor row | `64` |
| Vanes per stator row | `66` |
| Mean blade pitch | `37-38 mm` |
| Selected mean chord | `47.4 mm` |
| Selected axial chord | `42.7 mm` |
| Stage axial pitch | `108.3 mm` |
| Active aerodynamic stack length | `3.47 m` |
| Rotor assembly envelope length | `4.62 m` |
| Central shaft / torque-path diameter | `0.25 m` |
| Casing bore | `0.830 m` |
| Selected radial tip clearance | `2.5 mm` |
| Casing outer diameter | `1.16 m` |
| Compressor casing length | `5.62 m` |

These are conceptual first-pass geometry values. They do not approve build-ready airfoil geometry, stress, tip clearance, pressure casing, manufacturing drawings, or CAD release.

`TF-CALC-000022` adds the first mean-line and velocity-triangle screen for the Option B geometry. It finds that the `0.825 m`, `20` stage, `0.65` inlet hub-to-tip geometry is acceptable for schematic compressor envelope CAD but not for real 3D blade CAD. The next blade-design pass should revise the aero package toward `30-35` stages, `95-110 m/s` axial velocity, about `0.80-0.85` inlet hub-to-tip ratio, and about `2.5 mm` cold radial tip-clearance placeholder before generating real blade solids.

`TF-CALC-000025` performs that revised aero pass and selects `32` stages at `110 m/s` axial velocity. It tightens the inlet annulus to about `0.848` hub-to-tip ratio, raises total aerodynamic airfoil count to `4,160`, and passes the first de Haller loading screen. This allows non-build conceptual 3D blade surface CAD to begin. Build-ready blade CAD remains blocked until compressor map, CFD/FEA or equivalent solver evidence, rotor dynamics, and clearance stack-up are complete.

## First-Pass Assembly Architecture

`TF-CALC-000026` selects the first physical assembly architecture for the current `32` stage Option B compressor:

| Assembly Field | First-Pass Architecture |
| --- | --- |
| Orientation | horizontal split-casing or cartridge-style machine |
| Rotor stack | pre-balanced drum/blisk modules on a central torque path |
| Torque transfer | precision pilots plus bolted/curvic-style face coupling as the leading candidate |
| Torque-path placeholder | `0.25 m` central shaft/drum envelope carrying `84.9 kN-m` nominal torque |
| Stator support | outer stator carrier rings plus inner shrouds or diaphragms |
| Leakage control | rotor seal lands, stator inner shrouds, interstage seal placeholders, and casing/carrier bypass seals required |
| Axial gap basis | calculated clearance stack-up, not midpoint CAD placement |
| Provisional cold axial rotor/stator gap | `15 mm` until aero spacing, growth, tolerance, float, and deflection models replace placeholders |

The current SolidWorks stack remains an aerodynamic concept assembly. It does not yet represent build-ready module interfaces, casing split geometry, bearing supports, seal cartridges, inner shrouds, interstage leakage blockers, or approved interference clearances.

The first representative physical CAD module has now been built for stages `01-04` only:

| Physical Module Field | Result |
| --- | --- |
| Request | `cad-recipes/compressor/stack-assembly/option-b-stage-01-04-physical-module-solidworks-request.json` |
| Result | `cad-recipes/compressor/stack-assembly/option-b-stage-01-04-physical-module-build_result.json` |
| Native assembly | `CAD files/TurboForge_Option_B_Compressor_PhysicalModule_Stages01_04_V01/COMPRESSOR_OPTION_B_STAGE_01_04_PHYSICAL_ASSEMBLY_MODULE.SLDASM` |
| Physical placeholder part | `CAD files/TurboForge_Option_B_Compressor_PhysicalModule_Stages01_04_V01/physical assembly/COMPRESSOR_OPTION_B_STAGE_01_04_PHYSICAL_ASSEMBLY_PLACEHOLDERS.SLDPRT` |
| Rotor/stator rows | `4` rotor rows and `4` lofted stator rows |
| Physical placeholders | central torque path, module pilots, face-coupling placeholders, stator carriers, inner shrouds, rotor seal lands, stationary interstage seals |
| Axial gap rule | `15.0 mm` provisional cold rotor/stator gaps from `113.0 mm` stage pitch and `56.5 mm` rotor-stator offset |
| Status | conceptual representative module, not full `32` stage physical rollout |

The representative run succeeded, but optional high-radius casing/service marker rings were skipped after SolidWorks returned null for their extrusions. The physical module still lacks real curvic/Hirth teeth, split-casing geometry, seal teeth, brush/honeycomb details, pressure-boundary design, interference checks, rotor dynamics, casing growth, and manufacturing validation.

## Conceptual 3D CAD Bridge Attempt

`TF-CADREC-000001` creates the first public-domain conceptual CAD recipe for the revised Option B compressor aero baseline. It carries the full `32` stage geometry basis, but the current SolidWorks bridge V1 can only build a representative axial-compressor rotor/blade assembly. The bridge request therefore targets stage `1` as a reproducible representative rotor row:

| Field | Bridge Request Value |
| --- | ---: |
| Request path | `cad-recipes/compressor/option-b-stage-01-solidworks-request.json` |
| Blade count | `64` |
| Hub radius | `350.0 mm` |
| Tip radius | `412.5 mm` |
| Disk thickness | `108.3 mm` |
| Shaft bore radius | `125.0 mm` |
| Root / tip chord | `50.0 / 43.0 mm` |
| Root / tip thickness | `6.0 / 3.5 mm` |
| Root / tip stagger | `53.3 / 58.2 deg` |
| Cold radial tip clearance | `2.5 mm` |

The bridge interaction is logged in `logs/solidworks-bridge-compressor-option-b-2026-06-13.md`. The first attempt was blocked because the local environment had no .NET SDK and no prebuilt driver output. The toolchain was then recovered with a local .NET SDK `6.0.428`, a small driver compile fix was applied in `solidworks-driver/src/HEERO.SolidWorksDriver/Program.cs`, and the representative stage-1 compressor rotor-row request succeeded through SolidWorks.

Generated outputs from the successful bridge run:

| Output | Path |
| --- | --- |
| Driver result | `cad-recipes/compressor/build_result.json` |
| CAD learning notes | `specifications/CAD_learning_notes.md` |
| Rotor part | `CAD files/TurboForge_Option_B_Revised_Aero_Compressor_Stage_01/COMP_STAGE_01_ROTOR.SLDPRT` |
| Blade part | `CAD files/TurboForge_Option_B_Revised_Aero_Compressor_Stage_01/COMP_STAGE_01_BLADE.SLDPRT` |
| Assembly | `CAD files/TurboForge_Option_B_Revised_Aero_Compressor_Stage_01/COMP_STAGE_01_ROTOR_ASSEMBLY.SLDASM` |
| Parasolid | `CAD files/TurboForge_Option_B_Revised_Aero_Compressor_Stage_01/COMP_STAGE_01_ROTOR_ASSEMBLY.x_t` |
| STL | `STL files/TurboForge_Option_B_Revised_Aero_Compressor_Stage_01/COMP_STAGE_01_ROTOR_ASSEMBLY.stl` |
| Design justification | `calculation reports/TurboForge_Option_B_Revised_Aero_Compressor_Stage_01_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md` |

Driver-derived geometry values:

| Field | Value |
| --- | ---: |
| Blade height | `62.5 mm` |
| Mean radius | `381.25 mm` |
| Annulus area | `149,716.525 mm2` |
| Blade pitch at mean radius | `37.429 mm` |
| Mean chord | `46.5 mm` |
| Solidity estimate | `1.242` |
| Twist | `4.9 deg` |

The successful run returned no driver errors. It did return warnings: the root fillet was skipped because SolidWorks `FeatureFillet3` returned null, and Parasolid export fell back from `Extension.SaveAs` to `SaveAs3` after a COM type mismatch. Next CAD action: improve the fillet call, preserve the Parasolid fallback, and extend the bridge beyond a representative rotor row toward stators, casing envelope, stage stack, and full multistage assembly support.

After visual review, the first generated assembly was downgraded as insufficient CAD validation. The next bridge pass is `cad-recipes/compressor/round-02/option-b-stage-01-rowfit-solidworks-request.json`. It corrects rotor-row thickness from the full `108.3 mm` stage pitch to `45.0 mm`, adds deterministic component naming in the driver, and emits `calculation reports/TurboForge_Option_B_Compressor_Stage_01_RowFit_V2_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`.

Round-2 row-fit checks:

| Check | Value | Status |
| --- | ---: | --- |
| Socket opening / hub pitch | `0.626` | `pass` |
| Blade dovetail base width <= socket opening | `20 <= 21.5 mm` | `pass` |
| Row thickness / max airfoil axial envelope | `1.369` | `pass` |
| Cold radial tip clearance | `2.5 mm` | `pass` |

Round 2 still returned CAD-quality warnings. SolidWorks could not create the lofted blade and the bridge used simplified extruded blade fallback geometry. The report is an analytical placement / fit report, not true SolidWorks physical interference detection. Therefore the CAD remains conceptual / non-build and not accepted as clean blade or assembly CAD.

Round 3 is `cad-recipes/compressor/round-03/option-b-stage-01-pitchfit-solidworks-request.json`. It addresses the observed center-blade placement defect by applying explicit transforms to every assembly component, including blade `1`, and adds projected tangential envelope checks to screen blade tightness against pitch. The request uses a placement-screen placeholder blade, not the final aero chord definition.

Round-3 pitch-fit checks:

| Check | Value | Status |
| --- | ---: | --- |
| Root projected tangential envelope / hub pitch | `31.852 / 34.361 mm = 0.927` | `pass` |
| Mean projected tangential envelope / mean pitch | `30.355 / 37.429 mm = 0.811` | `pass` |
| Tip projected tangential envelope / tip pitch | `28.777 / 40.497 mm = 0.711` | `pass` |
| Row thickness / max airfoil axial envelope | `1.488` | `pass` |

Round 3 returned no blade loft fallback warning. The remaining warning is the known Parasolid `Extension.SaveAs` fallback to `SaveAs3`. It is still not true collision-cleared CAD because SolidWorks physical interference detection and blade-root mates are not implemented yet.

Round 3 is superseded as the current geometry path because it reduced blade chord to solve a CAD manufacturability issue. The compressor aero geometry must not be changed unless the problem cannot be solved by construction method.

Round 31 is `cad-recipes/compressor/round-31/option-b-stage-01-wide-tip-printprep-1-10-separate-prep-blisk-solidworks-request.json`. It keeps the accepted `64` blade count and `50.0 / 50.0 mm` root/tip chord geometry from Round 24, then extends the procedure so the bridge saves the full-scale aero blisk first and creates a separate 1:10 3D-printer-prepped part.

```text
CAD construction mode: integrated_blisk
Separate dovetail blade/root interface: removed
Construction sequence: temporary hub -> overbuilt blade loft -> root fillet attempt -> hub-removal cut -> major-radius circular OD trim -> copied blade bodies with widened tips -> final hub boss in one SolidWorks part -> save full-scale aero part -> copy aero bodies into separate printer-prep document -> add 8 mm build-plate flat cut from a plane offset 22.5 mm from Front Plane -> create separate 1:10 printer part from scaled copied bodies
```

Round-31 generated outputs:

| Output | Path |
| --- | --- |
| Driver result | `cad-recipes/compressor/round-31/build_result.json` |
| Full-scale aero blisk part | `CAD files/TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthSeparatePrepBlisk_V31/COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT` |
| Full-scale Parasolid | `CAD files/TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthSeparatePrepBlisk_V31/COMP_STAGE_01_INTEGRATED_BLISK.x_t` |
| Full-scale STL | `STL files/TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthSeparatePrepBlisk_V31/COMP_STAGE_01_INTEGRATED_BLISK.stl` |
| 1:10 printer part | `3D printer CAD files/TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthSeparatePrepBlisk_V31/COMP_STAGE_01_INTEGRATED_BLISK_1_10_PRINT.SLDPRT` |
| 1:10 printer STL | `3D printer CAD files/TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthSeparatePrepBlisk_V31/COMP_STAGE_01_INTEGRATED_BLISK_1_10_PRINT.stl` |
| Design justification | `calculation reports/TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthSeparatePrepBlisk_V31_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md` |
| CAD validation report | `calculation reports/TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthSeparatePrepBlisk_V31_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md` |

Round 31 is the current best Stage 01 conceptual CAD path. It preserves the Round 24 widened-tip geometry, whose tip projected tangential envelope is `44.339 mm` against `40.497 mm` tip pitch, or `1.095` pitch, removing the direct tip line-of-sight gap seen in Round 23. The printer-prep pass copies the full-scale aero solid body into a separate printer-prep document, adds an `8 mm` build-plate flat cut at `422.03 mm` radius from a plane offset `22.5 mm` from Front Plane before scaling, then creates a separate 1:10 printer part. The saved main aero part was inspected with one solid body, full `45 mm` Z width, and no printer feature. The prepared printer body box is `826.18 x 826.18 x 39.901 mm`, with Z range `-22.5` to `17.401 mm`, confirming the cut shaves the surface instead of splitting the row at the center plane. The saved printer part has a verified maximum body-box span of `82.618 mm`. Manual SolidWorks reverse-engineering showed that a true `CirPattern1` feature can represent the body-pattern blisk, but SolidWorks 2019 did not reliably expose the same creation path through COM automation. The bridge therefore accepts deterministic copied blade bodies as the current construction method because the conceptual geometry result is equivalent for this stage. The Round 31 output is still not build-ready or full-compressor CAD: it lacks stator row, casing, interstage gaps, full `32` stage stack, true SolidWorks interference detection, dynamic growth checks, and solver-backed airfoil sections.

The full conceptual stack is now built in SolidWorks by `TF-CADREC-000003`. The stack request is `cad-recipes/compressor/stack-assembly/option-b-32-stage-rotor-stator-stack-solidworks-request.json`, with the stator-row design report at `calculations/compressor/brayton-compressor-option-b-stator-row-design.md` and result at `cad-recipes/compressor/stack-assembly/build_result.json`. It saved `32` integrated-blisk rotor row parts, `32` lofted stator row parts, four 8-stage module subassemblies, and the top-level `COMPRESSOR_OPTION_B_32_STAGE_ROTOR_STATOR_STACK.SLDASM`, plus Parasolid and STL exports. Stator rows now use lofted seed vanes with guide splines and copied-body circular generation rather than flat extruded plates.

Current CAD development policy supersedes the raw stack result: integrated root fillets are marked `experimental` and must be skipped in full-stack rollout until edge-scoped and validated across representative stages. Stator rows must copy only vane bodies first, then add the support ring as a separate later body role. The axial-compressor work is now scaffolded as reusable module `TF-MOD-000001` under `design-library/axial-compressor/`. This remains conceptual: the stack is not interference checked or solver validated.

## First-Pass Mechanical Closeout

The current mechanical calculation pass closes these conceptual values:

| Quantity | First-Pass Value |
| --- | ---: |
| Effective rotor mass | `14,000 kg` |
| Radius of gyration | `0.30 m` |
| Effective inertia | `1,260 kg-m2` |
| Stored energy at `6,500 RPM` | `292 MJ` |
| Stored energy at `105%` overspeed | `322 MJ` |
| Stored energy at `110%` overspeed | `353 MJ` |
| Central shaft / torque-path diameter | `0.25 m` |
| Preliminary bearing span | `to be rerun for 4.6 m rotor envelope` |
| Bearing type | `active magnetic bearings with backup/touchdown bearings` |
| First critical speed target | `>= 8,450 RPM` |
| Axial thrust capacity target | `>= 1.5 MN conceptual placeholder` |

No candidate is approved until rotor-dynamic separation margins and safe run-up/run-down behavior are explicitly modeled.

## First-Pass Electrical Drive Closeout

The first drive package calculation is:

| Quantity | First-Pass Value |
| --- | ---: |
| Per-train compressor power | `57.8 MWe` |
| Plant bus / drive input class | `34.5 kV` |
| Motor terminal voltage target | `7.2-13.8 kV engineered package` |
| Power factor | `0.95` |
| Motor efficiency | `0.98` |
| Estimated current at `13.8 kV` motor terminal | `2.60 kA` |
| Estimated current at `7.2 kV` motor terminal | `4.98 kA` |
| Apparent power basis | `62.1 MVA` |
| Estimated motor/drive loss | `1.18 MWth` |
| Drive type | `engineered high-power LCI or multi-bank VSI package` |
| Required 2-pole output frequency at `6,500 RPM` | `108.3 Hz` |
| Nominal torque | `84.9 kN-m` |

This is not a procurement motor design or power-electronics design. The selected Option B compressor is electrically easier than the compact reference because it moves from approximately `87 MW`, `93 MVA`, and `182 Hz` to approximately `58 MW`, `62 MVA`, and `108 Hz` per running compressor. Vendor review is still required before locking the motor and drive package.

Public motor feasibility adds a stricter limit: the public, non-severe motor envelope at `10,900 RPM` appears closer to `~20 MW` per train than `43-87 MW` per train. If the compressor speed remains `10,900 RPM`, the first public-motor-comfort architecture is about `18 running + 2 standby`. If train count must stay lower, compressor speed should move toward `6,500-7,200 RPM` with a larger tip diameter.

`TF-CALC-000013` compares those paths directly. It recommends Option B for the next compressor baseline: `6 running + 2 standby`, `6,500 RPM`, `0.78-0.85 m` tip diameter, and about `19-23` stages. `TF-CALC-000019` refines that into the first physical geometry package: `0.825 m`, `20` stages, `56` rotor blades per row, `58` stator vanes per row, `1.16 m` casing OD, and `3.95 m` casing length.

## Turbine-Driven Contingency Screen

`TF-CALC-000024` screens two turbine-driven compressor contingencies:

| Contingency | First-Pass Result |
| --- | --- |
| Turbine-electric compressor bus | Explored and rejected; it still carries electric motors, drives, compressor-bus faults, and a large turbine-generator trip surface. |
| Direct turbine-compressor drive | Explored and rejected for the current path; it removes the commercial high-speed motor limit, but adds too much shaft-coupling, startup, bypass, overspeed, anti-surge, and trip-control burden. |
| Startup / decay-flow compressors | Carry forward as a separate low-flow placeholder powered independently of the hot-side compressor turbine. |

The active baseline remains the `6 running + 2 standby`, `6,500 RPM` commercial-electric Option B package. Do not reopen turbine-driven compressor work unless a new cycle or controls reason justifies the added map-matching, rotor-dynamic, startup, bypass, anti-surge, and trip-transient burden.

## First-Pass Control And Map Closeout

The normalized compressor map is closed for this conceptual pass with synthetic points:

| Point | Corrected Speed | Corrected Flow | Pressure Ratio | Efficiency |
| --- | ---: | ---: | ---: | ---: |
| Startup protected | `0.60` | `0.80` | `1.35` | `0.72` |
| Low part load | `0.78` | `0.86` | `1.60` | `0.80` |
| Normal part load | `0.90` | `0.94` | `1.82` | `0.83` |
| Full design | `1.00` | `1.00` | `2.00` | `0.85` |
| Overspeed check | `1.05` | `1.06` | `2.06` | `0.84` |

First-pass map boundaries:

| Quantity | First-Pass Value |
| --- | ---: |
| Surge margin target | `15%` |
| Normal minimum corrected flow | `0.80` |
| Protected minimum corrected flow with bypass | `0.70` |
| Choke review start | `1.15` |
| Choke boundary placeholder | `1.25` |

The map remains synthetic and must be replaced with aerodynamic analysis or vendor map data before operational claims are made.

## First-Pass Cooling And Seal Closeout

The current component model uses:

| Field | First-Pass Value |
| --- | --- |
| Motor stator cooling | `closed water/glycol cooling loop placeholder` |
| Motor rotor cooling | `sealed internal gas/helium-compatible cooling placeholder` |
| Bearing cooling | `separate clean cooling circuit for AMB hardware and touchdown bearings` |
| Power-electronics cooling | `closed liquid cooling loop placeholder` |
| Heat rejection basis | `>= 1.18 MWth per running train plus margin` |
| Helium contamination boundary | `cooling circuits isolated from Brayton helium inventory` |
| Seal leakage | `tracked by future seal model; no leakage rate approved in this pass` |

## Required Follow-On Artifacts

The following follow-on artifacts have been created for review before the compressor train can move beyond conceptual readiness:

| Serial | Artifact | Review Purpose |
| --- | --- | --- |
| `TF-CALC-000003` | `calculations/compressor/brayton-compressor-parametric-sweep-results.md` | Confirms reproducible sweep results and selected compact baseline values. |
| `TF-CALC-000004` | `calculations/compressor/brayton-compressor-rotor-dynamic-placeholder.md` | Closes first-pass shaft, bearing, stored-energy, critical-speed target, thrust, and overspeed values. |
| `TF-CALC-000005` | `calculations/compressor/brayton-compressor-motor-generator-placeholder.md` | Closes first-pass voltage class, current, topology, cooling, heat rejection, and trip behavior values. |
| `TF-CALC-000006` | `calculations/compressor/brayton-compressor-map-placeholder.md` | Closes first-pass normalized map, operating line, surge, choke, and efficiency points. |
| `TF-CALC-000007` | `calculations/compressor/brayton-compressor-blade-geometry-placeholder.md` | Closes first-pass blade row, pitch, chord, solidity, and stage axial pitch values. |
| `TF-CALC-000008` | `calculations/compressor/brayton-compressor-rotor-geometry-placeholder.md` | Closes first-pass rotor stack, shaft/drum, AM module grouping, and interface geometry values. |
| `TF-CALC-000009` | `calculations/compressor/brayton-compressor-casing-geometry-placeholder.md` | Closes first-pass casing bore, clearance, pressure-envelope scale check, plenum, access, and instrumentation values. |
| `TF-CALC-000010` | `calculations/compressor/brayton-compressor-electric-drive-industry-feasibility.md` | Screens industry drive limits, motor voltage, output frequency, topology, trips, and compressor-speed implications. |
| `TF-CALC-000012` | `calculations/compressor/brayton-compressor-motor-public-feasibility.md` | Screens public motor power/speed envelopes and train count needed to avoid severe motor pain. |
| `TF-CALC-000013` | `calculations/compressor/brayton-compressor-architecture-a-vs-b-recommendation.md` | Compares many high-speed trains against fewer lower-speed trains and recommends the next lower-speed architecture corridor. |
| `TF-CALC-000019` | `calculations/compressor/brayton-compressor-option-b-physical-geometry.md` | Reworks physical geometry for the selected Option B corridor, including stages, blade counts, rotor envelope, casing envelope, and overall compressor size. |
| `TF-CALC-000022` | `calculations/compressor/brayton-compressor-option-b-meanline-velocity-triangles.md` | Screens the Option B stage-by-stage annulus, velocity triangles, airfoil placeholders, forcing, clearance, and CAD readiness. |
| `TF-CALC-000024` | `calculations/compressor/brayton-compressor-turbine-electric-drive-contingency.md` | Screens turbine-electric compressor power islands, direct turbine-compressor drive, and startup / decay-flow compressor placeholders. |
| `TF-CALC-000025` | `calculations/compressor/brayton-compressor-option-b-revised-aero-geometry.md` | Revises the motor-friendly compressor aero geometry to `32` stages, tighter annulus, and first-pass CAD-ready conceptual blade surfaces. |
| `TF-CALC-000026` | `calculations/compressor/brayton-compressor-assembly-architecture.md` | Defines the first physical assembly architecture for torque path, rotor/stator spacing, stator carriers, inner shrouds, seals, leakage control, and service sequence. |
| `TF-CADREC-000001` | `cad-recipes/compressor/option-b-revised-aero.recipe.json` | Defines the public-domain conceptual SolidWorks bridge recipe for the revised Option B compressor. |
| `TF-CADREC-HIST-000001` | `cad-recipes/compressor/option-b-revised-aero.recipe.history/revision-a.md` | Captures recipe revision history, bridge scope, public boundary, and non-build CAD boundary. |

Remaining required follow-on work:

- updated Brayton loop component interface table;
- calculation approval gate review;
- vendor feasibility review for `~58 MW`, `~62 MVA`, `~108 Hz` continuous-duty compressor drive;
- compressor map or solver-backed mean-line artifact for the `32` stage revised aero baseline;
- rotor-dynamic, casing-clearance, and motor-generator artifacts rerun for the longer `32` stage compressor package;
- SolidWorks bridge full-stack physical rollout after the stages `01-04` representative module is reviewed; the next CAD pass must resolve casing/service marker creation, real casing split placeholders, bearing/seal interfaces, and row-by-row spacing for all `32` stages;
- no direct-drive turbine-compressor follow-on work unless a new cycle or controls reason justifies reopening the rejected concept;
- replacement of first-pass conceptual models with reviewed engineering models when appropriate.

## Acceptance Criteria

> **Historical — superseded.** Acceptance criteria here applied to the Option B `ElectricCompressorTrain` path only. Active compressor acceptance follows **`TF-SPEC-000009`**.

This component specification is ready for review when:

- the preferred and alternate compressor candidates are traceable to calculation artifacts;
- all first-pass mechanical, electrical, control, cooling, and seal assumptions are explicit;
- no build-ready blade geometry, restricted reactor details, or controlled vendor data are included;
- follow-on artifacts are registered in `project/current/manifest.json`;
- the compressor train remains marked as conceptual until calculation and specification gates are reviewed.

## Open Items

> **Historical — superseded.** Open items below are frozen with the Option B baseline. Do not execute them as current compressor work unless explicitly mining historical CAD/aero patterns.

- Replace `TF-CALC-000025` placeholder blade sections with real section coordinates before final blade airfoils, twist, camber, stagger, and incidence are treated as build-ready.
- Rerun `TF-CADREC-000001` through the SolidWorks bridge after the .NET SDK / prebuilt driver blocker is resolved.
- Confirm or revise selected compressor speed after Option B vendor drive review.
- Confirm or revise running compressor count after Option B plant controls review.
- Keep the compact high-RPM compressor as a mechanical reference only; turbine-driven compressor drive is explored and rejected for the current path.
- Replace synthetic map with aerodynamic or vendor map data.
- Replace first-pass rotor dynamics with a reviewed rotor-dynamic model.
- Define final rotor shaft/drum stress, bearing controller stiffness/damping, coupling geometry, and inspection allowances.
- Define final casing split-line, bolting, pressure-boundary code basis, stator carrier architecture, inner shroud/seal geometry, and clearance stack-up.
- Replace midpoint CAD rotor/stator placement with a row-by-row axial gap table before claiming assembly fit.
- Model operational sequencing for the selected `6 running + 2 standby` architecture.

## Historical Artifact Index

These repository paths remain useful for traceability but are **not** the active compressor design baseline:

| Category | Path or serial | Notes |
| --- | --- | --- |
| Component spec | `TF-SPEC-000007` (this file) | Superseded by `TF-SPEC-000009` |
| Option B aero calc | `TF-CALC-000025`, `TF-CALC-000026` | 32-stage / assembly architecture |
| Stack CAD recipes | `project/current/cad-recipes/compressor/stack-assembly/` | 32-stage Option B stack |
| Stage CAD rounds | `project/current/cad-recipes/compressor/round-*`, `option-b-revised-aero.recipe.json` | Integrated-blisk and row-fit history |
| CAD recipe serial | `TF-CADREC-000001` | Option B revised aero conceptual recipe |
