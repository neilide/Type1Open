# Brayton Compressor Option B Stator Row Design

> **Record status: superseded for go-forward design.** Option B / single-motor-per-train baseline (TF-SPEC-000007). Active authority: **TF-SPEC-000009** — **6 installed / 4 running / 2 standby**, **17 stage cassettes**, **one embedded motor per stage**.


Serial: `TF-CADREC-000003`
Status: `ready-for-review`
Source artifacts: `TF-CALC-000025`, `TF-CADREC-000002`

## Purpose

This artifact defines conceptual stator rows for each stage of the selected `32` stage Option B compressor and connects them to the SolidWorks stack assembly request.

## Boundary

These stators are conceptual CAD placeholders. They are not CFD-derived controlled-diffusion vane sections, not interference-cleared, and not build-ready manufacturing geometry.

## CAD Rule

```text
Use 66 stationary vanes per stage.
Use one conceptual stator part per stage with blade-only lofted stator vane copies plus an outer support ring added after vane patterning.
Place each stator halfway between adjacent rotor stations in the stack assembly.
Use stage mean alpha midpoint as the first-pass stator stagger.
Loft each stator vane from the inner annulus hub radius to the 415.0 mm casing inner radius; hold casing outer radius at 455.0 mm for schematic CAD.
Do not pattern the support ring with the seed vane body.
```

## Stage Table

| Stage | Rotor Z | Stator Z | Hub Radius | Span | Rotor Root Stagger | Rotor Tip Stagger | Stator Stagger | Root Rotor dH | Mean Stator dH |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `01` | `0.0 mm` | `54.1 mm` | `349.9 mm` | `62.6 mm` | `53.3 deg` | `58.2 deg` | `37.6 deg` | `0.70` | `0.72` |
| `02` | `108.3 mm` | `162.4 mm` | `350.6 mm` | `61.9 mm` | `53.4 deg` | `58.2 deg` | `37.6 deg` | `0.70` | `0.72` |
| `03` | `216.6 mm` | `270.8 mm` | `351.2 mm` | `61.3 mm` | `53.4 deg` | `58.2 deg` | `37.7 deg` | `0.70` | `0.72` |
| `04` | `324.9 mm` | `379.0 mm` | `351.9 mm` | `60.6 mm` | `53.5 deg` | `58.2 deg` | `37.7 deg` | `0.71` | `0.72` |
| `05` | `433.2 mm` | `487.3 mm` | `352.6 mm` | `59.9 mm` | `53.6 deg` | `58.2 deg` | `37.7 deg` | `0.71` | `0.72` |
| `06` | `541.5 mm` | `595.6 mm` | `353.3 mm` | `59.2 mm` | `53.6 deg` | `58.2 deg` | `37.7 deg` | `0.71` | `0.72` |
| `07` | `649.8 mm` | `703.9 mm` | `354.0 mm` | `58.5 mm` | `53.7 deg` | `58.2 deg` | `37.8 deg` | `0.71` | `0.72` |
| `08` | `758.1 mm` | `812.2 mm` | `354.7 mm` | `57.8 mm` | `53.7 deg` | `58.2 deg` | `37.8 deg` | `0.71` | `0.72` |
| `09` | `866.4 mm` | `920.5 mm` | `355.3 mm` | `57.2 mm` | `53.8 deg` | `58.2 deg` | `37.8 deg` | `0.71` | `0.72` |
| `10` | `974.7 mm` | `1028.8 mm` | `356.0 mm` | `56.5 mm` | `53.9 deg` | `58.2 deg` | `37.9 deg` | `0.71` | `0.72` |
| `11` | `1083.0 mm` | `1137.2 mm` | `356.7 mm` | `55.8 mm` | `53.9 deg` | `58.2 deg` | `37.9 deg` | `0.71` | `0.72` |
| `12` | `1191.3 mm` | `1245.5 mm` | `357.4 mm` | `55.1 mm` | `54.0 deg` | `58.2 deg` | `37.9 deg` | `0.71` | `0.72` |
| `13` | `1299.6 mm` | `1353.8 mm` | `358.0 mm` | `54.5 mm` | `54.0 deg` | `58.2 deg` | `37.9 deg` | `0.71` | `0.72` |
| `14` | `1407.9 mm` | `1462.0 mm` | `358.7 mm` | `53.8 mm` | `54.1 deg` | `58.2 deg` | `38.0 deg` | `0.71` | `0.72` |
| `15` | `1516.2 mm` | `1570.4 mm` | `359.4 mm` | `53.1 mm` | `54.2 deg` | `58.2 deg` | `38.0 deg` | `0.71` | `0.72` |
| `16` | `1624.5 mm` | `1678.7 mm` | `360.0 mm` | `52.5 mm` | `54.2 deg` | `58.2 deg` | `38.0 deg` | `0.71` | `0.72` |
| `17` | `1732.8 mm` | `1787.0 mm` | `360.7 mm` | `51.8 mm` | `54.3 deg` | `58.2 deg` | `38.1 deg` | `0.71` | `0.72` |
| `18` | `1841.1 mm` | `1895.2 mm` | `361.4 mm` | `51.1 mm` | `54.3 deg` | `58.2 deg` | `38.1 deg` | `0.71` | `0.72` |
| `19` | `1949.4 mm` | `2003.5 mm` | `362.0 mm` | `50.5 mm` | `54.4 deg` | `58.2 deg` | `38.1 deg` | `0.71` | `0.72` |
| `20` | `2057.7 mm` | `2111.8 mm` | `362.7 mm` | `49.8 mm` | `54.4 deg` | `58.2 deg` | `38.1 deg` | `0.71` | `0.72` |
| `21` | `2166.0 mm` | `2220.2 mm` | `363.3 mm` | `49.2 mm` | `54.5 deg` | `58.2 deg` | `38.2 deg` | `0.72` | `0.72` |
| `22` | `2274.3 mm` | `2328.4 mm` | `363.9 mm` | `48.6 mm` | `54.5 deg` | `58.2 deg` | `38.2 deg` | `0.72` | `0.72` |
| `23` | `2382.6 mm` | `2436.8 mm` | `364.6 mm` | `47.9 mm` | `54.6 deg` | `58.2 deg` | `38.2 deg` | `0.72` | `0.72` |
| `24` | `2490.9 mm` | `2545.1 mm` | `365.2 mm` | `47.3 mm` | `54.7 deg` | `58.2 deg` | `38.3 deg` | `0.72` | `0.72` |
| `25` | `2599.2 mm` | `2653.3 mm` | `365.8 mm` | `46.7 mm` | `54.7 deg` | `58.2 deg` | `38.3 deg` | `0.72` | `0.72` |
| `26` | `2707.5 mm` | `2761.7 mm` | `366.5 mm` | `46.0 mm` | `54.8 deg` | `58.2 deg` | `38.3 deg` | `0.72` | `0.72` |
| `27` | `2815.8 mm` | `2869.9 mm` | `367.1 mm` | `45.4 mm` | `54.8 deg` | `58.2 deg` | `38.3 deg` | `0.72` | `0.72` |
| `28` | `2924.1 mm` | `2978.2 mm` | `367.7 mm` | `44.8 mm` | `54.9 deg` | `58.2 deg` | `38.4 deg` | `0.72` | `0.73` |
| `29` | `3032.4 mm` | `3086.6 mm` | `368.3 mm` | `44.2 mm` | `54.9 deg` | `58.2 deg` | `38.4 deg` | `0.72` | `0.73` |
| `30` | `3140.7 mm` | `3194.8 mm` | `368.9 mm` | `43.6 mm` | `55.0 deg` | `58.2 deg` | `38.4 deg` | `0.72` | `0.73` |
| `31` | `3249.0 mm` | `3303.2 mm` | `369.5 mm` | `43.0 mm` | `55.0 deg` | `58.2 deg` | `38.4 deg` | `0.72` | `0.73` |
| `32` | `3357.3 mm` | `3411.4 mm` | `370.1 mm` | `42.4 mm` | `55.1 deg` | `58.2 deg` | `38.5 deg` | `0.72` | `0.73` |

## Stack Assembly Request

- Request: `cad-recipes/compressor/stack-assembly/option-b-32-stage-rotor-stator-stack-solidworks-request.json`
- Rotor rows: `32`
- Stator rows: `32`
- Final rotor station: `3357.3 mm`
- Final stator station: `3411.4 mm`

## SolidWorks Build Result

- Result: `success`
- Result file: `cad-recipes/compressor/stack-assembly/build_result.json`
- Top assembly: `CAD files/TurboForge_Option_B_Compressor_32StageRotorStatorStack_V01/COMPRESSOR_OPTION_B_32_STAGE_ROTOR_STATOR_STACK.SLDASM`
- Parasolid: `CAD files/TurboForge_Option_B_Compressor_32StageRotorStatorStack_V01/COMPRESSOR_OPTION_B_32_STAGE_ROTOR_STATOR_STACK.x_t`
- STL: `STL files/TurboForge_Option_B_Compressor_32StageRotorStatorStack_V01/COMPRESSOR_OPTION_B_32_STAGE_ROTOR_STATOR_STACK.stl`
- Rotor row parts: `32`
- Lofted stator row parts: `32`
- Stage module subassemblies: `4`

## Finding

The full conceptual stack can now be built by the SolidWorks bridge as separate rotor-row and lofted stator-row part files, grouped into four 8-stage subassemblies and inserted into one top-level assembly. The next validation remains geometric: inspect component placement, exported assembly health, and whether the lofted stator vanes visually clear the rotor blisks before investing in solver-backed vane profiles.

The current driver policy now creates vane bodies first, copies only the vane body role, and adds the support ring later. This report remains conceptual until visual inspection and interference checks confirm stator vane radial and axial envelopes are inside the support structure.
