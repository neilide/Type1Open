# Brayton Compressor Option B Stages 02-32 CAD Design

> **Record status: superseded for go-forward design.** Option B / single-motor-per-train baseline (TF-SPEC-000007). Active authority: **TF-SPEC-000009** — **6 installed / 4 running / 2 standby**, **17 stage cassettes**, **one embedded motor per stage**.


Serial: `TF-CADREC-000002`
Status: `ready-for-review`
Source artifacts: `TF-CALC-000025`, `TF-CADREC-000001`, Round 31 Stage 01 SolidWorks bridge result

## Purpose

This artifact designs the remaining `31` rotor-row CAD request files for the selected `32` stage Option B helium compressor baseline.

The accepted Stage 01 integrated blisk remains the construction reference. These rows vary only the stage index, annulus hub radius, and rotor root stagger needed to follow the rising hub line from the revised aero calculation.

## Boundary

- Public-safe conceptual compressor geometry only.
- No reactor internals, fuel geometry, neutronics-sensitive geometry, safeguards-sensitive layout, or controlled vendor geometry.
- Not build-ready: no CFD, FEA, rotor dynamics, casing clearance stack, stator geometry, or SolidWorks interference evidence has been produced for the full stack.

## Construction Rule

```text
Stage 01 remains the validated representative row.
Stages 02-32 reuse the accepted integrated-blisk blade family.
Hub radius follows the Option B 32-stage annulus at each rotor-row inlet boundary.
Tip radius remains 412.5 mm.
Root/tip chord remains 50.0 / 50.0 mm to preserve the closed tip-line-of-sight geometry.
Root stagger follows local hub velocity-triangle midpoint; tip stagger remains effectively constant.
Each stage request builds one conceptual rotor row at the origin; full axial stack assembly remains a later bridge feature.
```

## Stage Design Table

| Stage | Axial Station | Hub Radius | Span | H/T | Root Stagger | Tip Stagger | Mean Solidity | Tip Envelope/Pitch | Request |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| `02` | `108.3 mm` | `350.6 mm` | `61.9 mm` | `0.850` | `53.4 deg` | `58.2 deg` | `1.33` | `1.095` | `cad-recipes/compressor/stages-02-32/option-b-stage-02-integrated-blisk-solidworks-request.json` |
| `03` | `216.6 mm` | `351.2 mm` | `61.3 mm` | `0.851` | `53.4 deg` | `58.2 deg` | `1.33` | `1.095` | `cad-recipes/compressor/stages-02-32/option-b-stage-03-integrated-blisk-solidworks-request.json` |
| `04` | `324.9 mm` | `351.9 mm` | `60.6 mm` | `0.853` | `53.5 deg` | `58.2 deg` | `1.33` | `1.095` | `cad-recipes/compressor/stages-02-32/option-b-stage-04-integrated-blisk-solidworks-request.json` |
| `05` | `433.2 mm` | `352.6 mm` | `59.9 mm` | `0.855` | `53.6 deg` | `58.2 deg` | `1.33` | `1.095` | `cad-recipes/compressor/stages-02-32/option-b-stage-05-integrated-blisk-solidworks-request.json` |
| `06` | `541.5 mm` | `353.3 mm` | `59.2 mm` | `0.856` | `53.6 deg` | `58.2 deg` | `1.33` | `1.095` | `cad-recipes/compressor/stages-02-32/option-b-stage-06-integrated-blisk-solidworks-request.json` |
| `07` | `649.8 mm` | `354.0 mm` | `58.5 mm` | `0.858` | `53.7 deg` | `58.2 deg` | `1.33` | `1.095` | `cad-recipes/compressor/stages-02-32/option-b-stage-07-integrated-blisk-solidworks-request.json` |
| `08` | `758.1 mm` | `354.7 mm` | `57.8 mm` | `0.860` | `53.7 deg` | `58.2 deg` | `1.33` | `1.095` | `cad-recipes/compressor/stages-02-32/option-b-stage-08-integrated-blisk-solidworks-request.json` |
| `09` | `866.4 mm` | `355.3 mm` | `57.2 mm` | `0.861` | `53.8 deg` | `58.2 deg` | `1.33` | `1.095` | `cad-recipes/compressor/stages-02-32/option-b-stage-09-integrated-blisk-solidworks-request.json` |
| `10` | `974.7 mm` | `356.0 mm` | `56.5 mm` | `0.863` | `53.9 deg` | `58.2 deg` | `1.33` | `1.095` | `cad-recipes/compressor/stages-02-32/option-b-stage-10-integrated-blisk-solidworks-request.json` |
| `11` | `1083.0 mm` | `356.7 mm` | `55.8 mm` | `0.865` | `53.9 deg` | `58.2 deg` | `1.32` | `1.095` | `cad-recipes/compressor/stages-02-32/option-b-stage-11-integrated-blisk-solidworks-request.json` |
| `12` | `1191.3 mm` | `357.4 mm` | `55.1 mm` | `0.866` | `54.0 deg` | `58.2 deg` | `1.32` | `1.095` | `cad-recipes/compressor/stages-02-32/option-b-stage-12-integrated-blisk-solidworks-request.json` |
| `13` | `1299.6 mm` | `358.0 mm` | `54.5 mm` | `0.868` | `54.0 deg` | `58.2 deg` | `1.32` | `1.095` | `cad-recipes/compressor/stages-02-32/option-b-stage-13-integrated-blisk-solidworks-request.json` |
| `14` | `1407.9 mm` | `358.7 mm` | `53.8 mm` | `0.870` | `54.1 deg` | `58.2 deg` | `1.32` | `1.095` | `cad-recipes/compressor/stages-02-32/option-b-stage-14-integrated-blisk-solidworks-request.json` |
| `15` | `1516.2 mm` | `359.4 mm` | `53.1 mm` | `0.871` | `54.2 deg` | `58.2 deg` | `1.32` | `1.095` | `cad-recipes/compressor/stages-02-32/option-b-stage-15-integrated-blisk-solidworks-request.json` |
| `16` | `1624.5 mm` | `360.0 mm` | `52.5 mm` | `0.873` | `54.2 deg` | `58.2 deg` | `1.32` | `1.095` | `cad-recipes/compressor/stages-02-32/option-b-stage-16-integrated-blisk-solidworks-request.json` |
| `17` | `1732.8 mm` | `360.7 mm` | `51.8 mm` | `0.874` | `54.3 deg` | `58.2 deg` | `1.32` | `1.095` | `cad-recipes/compressor/stages-02-32/option-b-stage-17-integrated-blisk-solidworks-request.json` |
| `18` | `1841.1 mm` | `361.4 mm` | `51.1 mm` | `0.876` | `54.3 deg` | `58.2 deg` | `1.32` | `1.095` | `cad-recipes/compressor/stages-02-32/option-b-stage-18-integrated-blisk-solidworks-request.json` |
| `19` | `1949.4 mm` | `362.0 mm` | `50.5 mm` | `0.878` | `54.4 deg` | `58.2 deg` | `1.32` | `1.095` | `cad-recipes/compressor/stages-02-32/option-b-stage-19-integrated-blisk-solidworks-request.json` |
| `20` | `2057.7 mm` | `362.7 mm` | `49.8 mm` | `0.879` | `54.4 deg` | `58.2 deg` | `1.31` | `1.095` | `cad-recipes/compressor/stages-02-32/option-b-stage-20-integrated-blisk-solidworks-request.json` |
| `21` | `2166.0 mm` | `363.3 mm` | `49.2 mm` | `0.881` | `54.5 deg` | `58.2 deg` | `1.31` | `1.095` | `cad-recipes/compressor/stages-02-32/option-b-stage-21-integrated-blisk-solidworks-request.json` |
| `22` | `2274.3 mm` | `363.9 mm` | `48.6 mm` | `0.882` | `54.5 deg` | `58.2 deg` | `1.31` | `1.095` | `cad-recipes/compressor/stages-02-32/option-b-stage-22-integrated-blisk-solidworks-request.json` |
| `23` | `2382.6 mm` | `364.6 mm` | `47.9 mm` | `0.884` | `54.6 deg` | `58.2 deg` | `1.31` | `1.095` | `cad-recipes/compressor/stages-02-32/option-b-stage-23-integrated-blisk-solidworks-request.json` |
| `24` | `2490.9 mm` | `365.2 mm` | `47.3 mm` | `0.885` | `54.7 deg` | `58.2 deg` | `1.31` | `1.095` | `cad-recipes/compressor/stages-02-32/option-b-stage-24-integrated-blisk-solidworks-request.json` |
| `25` | `2599.2 mm` | `365.8 mm` | `46.7 mm` | `0.887` | `54.7 deg` | `58.2 deg` | `1.31` | `1.095` | `cad-recipes/compressor/stages-02-32/option-b-stage-25-integrated-blisk-solidworks-request.json` |
| `26` | `2707.5 mm` | `366.5 mm` | `46.0 mm` | `0.888` | `54.8 deg` | `58.2 deg` | `1.31` | `1.095` | `cad-recipes/compressor/stages-02-32/option-b-stage-26-integrated-blisk-solidworks-request.json` |
| `27` | `2815.8 mm` | `367.1 mm` | `45.4 mm` | `0.890` | `54.8 deg` | `58.2 deg` | `1.31` | `1.095` | `cad-recipes/compressor/stages-02-32/option-b-stage-27-integrated-blisk-solidworks-request.json` |
| `28` | `2924.1 mm` | `367.7 mm` | `44.8 mm` | `0.891` | `54.9 deg` | `58.2 deg` | `1.31` | `1.095` | `cad-recipes/compressor/stages-02-32/option-b-stage-28-integrated-blisk-solidworks-request.json` |
| `29` | `3032.4 mm` | `368.3 mm` | `44.2 mm` | `0.893` | `54.9 deg` | `58.2 deg` | `1.30` | `1.095` | `cad-recipes/compressor/stages-02-32/option-b-stage-29-integrated-blisk-solidworks-request.json` |
| `30` | `3140.7 mm` | `368.9 mm` | `43.6 mm` | `0.894` | `55.0 deg` | `58.2 deg` | `1.30` | `1.095` | `cad-recipes/compressor/stages-02-32/option-b-stage-30-integrated-blisk-solidworks-request.json` |
| `31` | `3249.0 mm` | `369.5 mm` | `43.0 mm` | `0.896` | `55.0 deg` | `58.2 deg` | `1.30` | `1.095` | `cad-recipes/compressor/stages-02-32/option-b-stage-31-integrated-blisk-solidworks-request.json` |
| `32` | `3357.3 mm` | `370.1 mm` | `42.4 mm` | `0.897` | `55.1 deg` | `58.2 deg` | `1.30` | `1.095` | `cad-recipes/compressor/stages-02-32/option-b-stage-32-integrated-blisk-solidworks-request.json` |

## Checks

- Stage count covered: `31` generated request files for stages `02-32`.
- Hub radius range: `350.6 mm` to `370.1 mm`.
- Blade span range: `61.9 mm` to `42.4 mm`.
- Root stagger range: `53.4 deg` to `55.1 deg`.
- Tip envelope/pitch remains `1.095` because tip radius, blade count, and tip chord are held constant.
- Mean solidity remains above the first-pass target because the accepted 50 mm wide-tip blisk family is intentionally conservative for visual tip closure.

## Next CAD Step

Run stages `02-32` through the SolidWorks bridge in small batches only after reviewing Stage 01 and confirming that copied-body single-row runtime remains acceptable. A full 32-stage stack assembly should be a separate bridge feature that places these row artifacts by axial station and adds stator/casing placeholders.
