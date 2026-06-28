# CAD Learning Notes

Cumulative notes from TurboForge SolidWorks driver runs. These entries are deterministic run records for the agent to learn from later.

## 2026-06-14 - CAD Development Rule - Feature Rollout Maturity

- Do not roll an undeveloped CAD feature across a series of highly similar parts just because it looked acceptable on one representative part.
- Optional geometry features, especially fillets, blends, trims, shelling, patterned bodies, support rings, and finish cuts, must carry a maturity state before series use: `experimental`, `single_part_proven`, `series_proven`, or `production_ready`.
- A feature marked `experimental` or `single_part_proven` is not allowed in full-stage rollout unless the request explicitly opts into experimental features and records that override.
- A family rollout must check representative early, middle, transition, and late members before building the full set. For the current compressor stack, representative stages are `1`, `16`, `20`, `24`, and `32`.
- A finish cut such as rotor OD trim is not a substitute for correct upstream feature scoping. If a root fillet reaches the blade tip or OD trim destroys the feature, the fillet is invalid for that rollout.
- Body copying must use explicit body roles. For stator rows, copy only `seed_vane` / `vane_copy` bodies, then add the `support_ring` after the vane pattern. Do not pattern the support ring with the vane body.
- Every generated row should report expected body roles and simple geometry envelopes before the build result is treated as a successful CAD artifact.

## 2026-06-13 14:25:25 -05:00 - TurboForge_Option_B_Revised_Aero_Compressor_Stage_01 - Succeeded

- Result: success
- Total elapsed: 45846.352 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 5.963 ms
- Parse build request: 20.332 ms
- Validate request: 3.173 ms
- Connect to SolidWorks: 14.702 ms
- Resolve output paths: 1.383 ms
- Create rotor part document: 375.052 ms
- Build rotor part: 27766.35 ms
- Save rotor part: 232.877 ms
- Create blade part document: 398.71 ms
- Build blade part: 6171.817 ms
- Save blade part: 300.732 ms
- Close part documents: 251.016 ms
- Create assembly document: 360.086 ms
- Build rotor assembly: 8231.645 ms
- Save rotor assembly: 692.941 ms
- Export Parasolid: 50.341 ms
- Export STL: 965.493 ms
- Write design justification: 1.972 ms

### Warnings

- Solidity estimate is 1.24. Looks reasonable for first-pass geometry.
- Blade root fillet skipped: SolidWorks COM member 'FeatureFillet3' returned null.
- SolidWorks Extension.SaveAs Parasolid export failed; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))

### Errors

- No CAD errors were returned.

### Output Paths

- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Revised_Aero_Compressor_Stage_01\COMP_STAGE_01_ROTOR.SLDPRT`
- Blade part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Revised_Aero_Compressor_Stage_01\COMP_STAGE_01_BLADE.SLDPRT`
- Assembly: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Revised_Aero_Compressor_Stage_01\COMP_STAGE_01_ROTOR_ASSEMBLY.SLDASM`
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Revised_Aero_Compressor_Stage_01\COMP_STAGE_01_ROTOR_ASSEMBLY.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Revised_Aero_Compressor_Stage_01\COMP_STAGE_01_ROTOR_ASSEMBLY.stl`
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Revised_Aero_Compressor_Stage_01_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`

### Request Snapshot

- Machine type: axial_compressor
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 108.3 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 43 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 14:38:04 -05:00 - TurboForge_Option_B_Compressor_Stage_01_RowFit_V2 - Succeeded

- Result: success
- Total elapsed: 44845.172 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-02\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.002 ms
- Parse build request: 20.613 ms
- Validate request: 3.186 ms
- Connect to SolidWorks: 72.384 ms
- Resolve output paths: 2.65 ms
- Create rotor part document: 549.035 ms
- Build rotor part: 26031.238 ms
- Save rotor part: 248.915 ms
- Create blade part document: 458.625 ms
- Build blade part: 7046.26 ms
- Save blade part: 295.736 ms
- Close part documents: 764.626 ms
- Create assembly document: 353.447 ms
- Build rotor assembly: 8021.94 ms
- Save rotor assembly: 829.225 ms
- Export Parasolid: 50.684 ms
- Export STL: 84.939 ms
- Write design justification: 2.029 ms
- Write CAD validation report: 1.802 ms

### Warnings

- Solidity estimate is 1.24. Looks reasonable for first-pass geometry.
- Blade loft failed: macro defaults: SolidWorks COM member 'InsertProtrusionBlend2' returned null.; default constraints: SolidWorks COM member 'InsertProtrusionBlend2' returned null.; default constraints global guide: SolidWorks COM member 'InsertProtrusionBlend2' returned null.
- Blade loft returned no feature; using simplified extruded blade fallback.
- SolidWorks Extension.SaveAs Parasolid export failed; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))

### Errors

- No CAD errors were returned.

### Output Paths

- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_RowFit_V2\COMP_STAGE_01_ROTOR.SLDPRT`
- Blade part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_RowFit_V2\COMP_STAGE_01_BLADE.SLDPRT`
- Assembly: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_RowFit_V2\COMP_STAGE_01_ROTOR_ASSEMBLY.SLDASM`
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_RowFit_V2\COMP_STAGE_01_ROTOR_ASSEMBLY.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Compressor_Stage_01_RowFit_V2\COMP_STAGE_01_ROTOR_ASSEMBLY.stl`
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_RowFit_V2_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_RowFit_V2_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 43 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 14:44:52 -05:00 - TurboForge_Option_B_Compressor_Stage_01_PitchFit_V3 - Succeeded

- Result: success
- Total elapsed: 44926.501 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-03\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.415 ms
- Parse build request: 20.442 ms
- Validate request: 3.093 ms
- Connect to SolidWorks: 68.133 ms
- Resolve output paths: 1.003 ms
- Create rotor part document: 577.94 ms
- Build rotor part: 25943.046 ms
- Save rotor part: 248.297 ms
- Create blade part document: 443.072 ms
- Build blade part: 5871.71 ms
- Save blade part: 305.67 ms
- Close part documents: 1143.254 ms
- Create assembly document: 351.536 ms
- Build rotor assembly: 8235.567 ms
- Save rotor assembly: 696.191 ms
- Export Parasolid: 51.276 ms
- Export STL: 953.989 ms
- Write design justification: 1.885 ms
- Write CAD validation report: 2.058 ms

### Warnings

- Solidity estimate is 0.91. Looks reasonable for first-pass geometry.
- SolidWorks Extension.SaveAs Parasolid export failed; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))

### Errors

- No CAD errors were returned.

### Output Paths

- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_PitchFit_V3\COMP_STAGE_01_ROTOR.SLDPRT`
- Blade part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_PitchFit_V3\COMP_STAGE_01_BLADE.SLDPRT`
- Assembly: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_PitchFit_V3\COMP_STAGE_01_ROTOR_ASSEMBLY.SLDASM`
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_PitchFit_V3\COMP_STAGE_01_ROTOR_ASSEMBLY.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Compressor_Stage_01_PitchFit_V3\COMP_STAGE_01_ROTOR_ASSEMBLY.stl`
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_PitchFit_V3_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_PitchFit_V3_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 35 mm
- Shaft bore radius: 125 mm
- Root chord: 36 mm
- Tip chord: 32 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 14:54:25 -05:00 - TurboForge_Option_B_Compressor_Stage_01_IntegratedBlisk_V4 - Succeeded

- Result: success
- Total elapsed: 14705.109 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-04\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 5.899 ms
- Parse build request: 20.611 ms
- Validate request: 3.033 ms
- Connect to SolidWorks: 65.804 ms
- Resolve output paths: 0.981 ms
- Create rotor part document: 512.906 ms
- Build integrated blisk rotor part: 13744.195 ms
- Save integrated blisk rotor part: 250.811 ms
- Export Parasolid: 39.185 ms
- Export STL: 56.193 ms
- Write design justification: 1.905 ms
- Write CAD validation report: 1.848 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.24. Looks reasonable for first-pass geometry.
- SolidWorks Extension.SaveAs Parasolid export failed; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))

### Errors

- No CAD errors were returned.

### Output Paths

- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_IntegratedBlisk_V4\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Blade part: not generated
- Assembly: not generated
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_IntegratedBlisk_V4\COMP_STAGE_01_INTEGRATED_BLISK.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Compressor_Stage_01_IntegratedBlisk_V4\COMP_STAGE_01_INTEGRATED_BLISK.stl`
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_IntegratedBlisk_V4_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_IntegratedBlisk_V4_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 43 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 14:56:05 -05:00 - TurboForge_Option_B_Compressor_Stage_01_IntegratedBlisk_V4 - Succeeded

- Result: success
- Total elapsed: 14839.39 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-04\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.008 ms
- Parse build request: 20.777 ms
- Validate request: 3.081 ms
- Connect to SolidWorks: 78.722 ms
- Resolve output paths: 0.557 ms
- Create rotor part document: 510.349 ms
- Build integrated blisk rotor part: 13842.528 ms
- Save integrated blisk rotor part: 301.063 ms
- Export Parasolid: 12.232 ms
- Export STL: 57.544 ms
- Write design justification: 2.338 ms
- Write CAD validation report: 2.513 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.24. Looks reasonable for first-pass geometry.
- SolidWorks Extension.SaveAs Parasolid export failed; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))

### Errors

- No CAD errors were returned.

### Output Paths

- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_IntegratedBlisk_V4\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Blade part: not generated
- Assembly: not generated
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_IntegratedBlisk_V4\COMP_STAGE_01_INTEGRATED_BLISK.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Compressor_Stage_01_IntegratedBlisk_V4\COMP_STAGE_01_INTEGRATED_BLISK.stl`
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_IntegratedBlisk_V4_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_IntegratedBlisk_V4_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 43 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 15:06:22 -05:00 - TurboForge_Option_B_Compressor_Stage_01_BodyFirstBlisk_V5 - Failed

- Result: failure
- Total elapsed: 483681.453 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-05\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 5.971 ms
- Parse build request: 20.517 ms
- Validate request: 3.072 ms
- Connect to SolidWorks: 80.89 ms
- Resolve output paths: 0.945 ms
- Create rotor part document: 515.648 ms
- Build integrated blisk rotor part: 483052.976 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.24. Looks reasonable for first-pass geometry.
- Captured whole guide sketch 'Blisk_Blade_036_Blade_Guide_Trailing_Pressure' because its spline segment name was not resolved.

### Errors

- The object invoked has disconnected from its clients. (0x80010108 (RPC_E_DISCONNECTED))

### Output Paths

- Rotor part: not generated
- Blade part: not generated
- Assembly: not generated
- Parasolid: not generated
- STL: not generated
- Design justification: not generated
- CAD validation report: not generated

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 43 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 15:07:45 -05:00 - TurboForge_Option_B_Compressor_Stage_01_SingleBladePatternBlisk_V6 - Succeeded

- Result: success
- Total elapsed: 12750.043 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-06\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.156 ms
- Parse build request: 20.517 ms
- Validate request: 3.034 ms
- Connect to SolidWorks: 27.515 ms
- Resolve output paths: 1.342 ms
- Create rotor part document: 449.446 ms
- Build integrated blisk rotor part: 11877.984 ms
- Save integrated blisk rotor part: 266.342 ms
- Export Parasolid: 20.243 ms
- Export STL: 71.799 ms
- Write design justification: 1.923 ms
- Write CAD validation report: 2.075 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.24. Looks reasonable for first-pass geometry.
- SolidWorks Extension.SaveAs Parasolid export failed; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))

### Errors

- No CAD errors were returned.

### Output Paths

- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_SingleBladePatternBlisk_V6\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Blade part: not generated
- Assembly: not generated
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_SingleBladePatternBlisk_V6\COMP_STAGE_01_INTEGRATED_BLISK.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Compressor_Stage_01_SingleBladePatternBlisk_V6\COMP_STAGE_01_INTEGRATED_BLISK.stl`
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_SingleBladePatternBlisk_V6_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_SingleBladePatternBlisk_V6_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 43 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 15:16:24 -05:00 - TurboForge_Option_B_Compressor_Stage_01_SketchAxisBodyPatternBlisk_V7 - Succeeded

- Result: success
- Total elapsed: 5766.288 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-07\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 5.88 ms
- Parse build request: 20.756 ms
- Validate request: 3.075 ms
- Connect to SolidWorks: 34.903 ms
- Resolve output paths: 1.002 ms
- Create rotor part document: 445.198 ms
- Build integrated blisk rotor part: 4937.197 ms
- Save integrated blisk rotor part: 261.1 ms
- Export Parasolid: 10.958 ms
- Export STL: 39.848 ms
- Write design justification: 1.901 ms
- Write CAD validation report: 2.682 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.24. Looks reasonable for first-pass geometry.
- Blade circular pattern failed while creating circular pattern feature; the seed blade was left in the model: No SolidWorks circular pattern API variant succeeded. FeatureCircularPattern4: SolidWorks returned null.; FeatureCircularPattern3: SolidWorks returned null.; FeatureCircularPattern2: SolidWorks returned null.; FeatureCircularPattern: SolidWorks returned null.; FeatureCircularPattern5: SolidWorks returned null.
- SolidWorks Extension.SaveAs Parasolid export failed; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))

### Errors

- No CAD errors were returned.

### Output Paths

- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_SketchAxisBodyPatternBlisk_V7\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Blade part: not generated
- Assembly: not generated
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_SketchAxisBodyPatternBlisk_V7\COMP_STAGE_01_INTEGRATED_BLISK.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Compressor_Stage_01_SketchAxisBodyPatternBlisk_V7\COMP_STAGE_01_INTEGRATED_BLISK.stl`
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_SketchAxisBodyPatternBlisk_V7_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_SketchAxisBodyPatternBlisk_V7_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 43 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 15:17:57 -05:00 - TurboForge_Option_B_Compressor_Stage_01_ReselectedSketchAxisBodyPatternBlisk_V8 - Succeeded

- Result: success
- Total elapsed: 6207.142 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-08\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 5.938 ms
- Parse build request: 21.94 ms
- Validate request: 3.168 ms
- Connect to SolidWorks: 37.534 ms
- Resolve output paths: 1.05 ms
- Create rotor part document: 483.577 ms
- Build integrated blisk rotor part: 5292.238 ms
- Save integrated blisk rotor part: 268.041 ms
- Export Parasolid: 15.315 ms
- Export STL: 72.825 ms
- Write design justification: 1.824 ms
- Write CAD validation report: 1.917 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.24. Looks reasonable for first-pass geometry.
- Blade circular pattern failed while creating circular pattern feature; the seed blade was left in the model: No SolidWorks circular pattern API variant succeeded. FeatureCircularPattern4: SolidWorks returned null.; FeatureCircularPattern3: SolidWorks returned null.; FeatureCircularPattern2: SolidWorks returned null.; FeatureCircularPattern: SolidWorks returned null.; FeatureCircularPattern5: SolidWorks returned null.
- SolidWorks Extension.SaveAs Parasolid export failed; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))

### Errors

- No CAD errors were returned.

### Output Paths

- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_ReselectedSketchAxisBodyPatternBlisk_V8\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Blade part: not generated
- Assembly: not generated
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_ReselectedSketchAxisBodyPatternBlisk_V8\COMP_STAGE_01_INTEGRATED_BLISK.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Compressor_Stage_01_ReselectedSketchAxisBodyPatternBlisk_V8\COMP_STAGE_01_INTEGRATED_BLISK.stl`
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_ReselectedSketchAxisBodyPatternBlisk_V8_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_ReselectedSketchAxisBodyPatternBlisk_V8_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 43 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 15:20:02 -05:00 - TurboForge_Option_B_Compressor_Stage_01_FeatureDataBodyPatternBlisk_V9 - Succeeded

- Result: success
- Total elapsed: 5989.37 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-09\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 5.9 ms
- Parse build request: 21.014 ms
- Validate request: 3.152 ms
- Connect to SolidWorks: 38.362 ms
- Resolve output paths: 0.973 ms
- Create rotor part document: 511.545 ms
- Build integrated blisk rotor part: 5087.097 ms
- Save integrated blisk rotor part: 264.843 ms
- Export Parasolid: 8.833 ms
- Export STL: 41.79 ms
- Write design justification: 1.839 ms
- Write CAD validation report: 2.198 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.24. Looks reasonable for first-pass geometry.
- Circular body pattern via feature-data API failed; falling back to legacy circular-pattern calls: Unknown name. (0x80020006 (DISP_E_UNKNOWNNAME))
- Blade circular pattern failed while creating circular pattern feature; the seed blade was left in the model: No SolidWorks circular pattern API variant succeeded. FeatureCircularPattern4: SolidWorks returned null.; FeatureCircularPattern3: SolidWorks returned null.; FeatureCircularPattern2: SolidWorks returned null.; FeatureCircularPattern: SolidWorks returned null.; FeatureCircularPattern5: SolidWorks returned null.
- SolidWorks Extension.SaveAs Parasolid export failed; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))

### Errors

- No CAD errors were returned.

### Output Paths

- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_FeatureDataBodyPatternBlisk_V9\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Blade part: not generated
- Assembly: not generated
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_FeatureDataBodyPatternBlisk_V9\COMP_STAGE_01_INTEGRATED_BLISK.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Compressor_Stage_01_FeatureDataBodyPatternBlisk_V9\COMP_STAGE_01_INTEGRATED_BLISK.stl`
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_FeatureDataBodyPatternBlisk_V9_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_FeatureDataBodyPatternBlisk_V9_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 43 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 15:21:16 -05:00 - TurboForge_Option_B_Compressor_Stage_01_FeatureDataAxisBodyPatternBlisk_V10 - Succeeded

- Result: success
- Total elapsed: 6088.407 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-10\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 5.891 ms
- Parse build request: 21.479 ms
- Validate request: 4.184 ms
- Connect to SolidWorks: 41.557 ms
- Resolve output paths: 1.032 ms
- Create rotor part document: 529.192 ms
- Build integrated blisk rotor part: 5163.146 ms
- Save integrated blisk rotor part: 266.116 ms
- Export Parasolid: 10.694 ms
- Export STL: 39.174 ms
- Write design justification: 1.83 ms
- Write CAD validation report: 2.384 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.24. Looks reasonable for first-pass geometry.
- Circular body pattern via feature-data API failed; falling back to legacy circular-pattern calls: SolidWorks COM member 'CreateFeature' returned null.
- Blade circular pattern failed while creating circular pattern feature; the seed blade was left in the model: No SolidWorks circular pattern API variant succeeded. FeatureCircularPattern4: SolidWorks returned null.; FeatureCircularPattern3: SolidWorks returned null.; FeatureCircularPattern2: SolidWorks returned null.; FeatureCircularPattern: SolidWorks returned null.; FeatureCircularPattern5: SolidWorks returned null.
- SolidWorks Extension.SaveAs Parasolid export failed; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))

### Errors

- No CAD errors were returned.

### Output Paths

- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_FeatureDataAxisBodyPatternBlisk_V10\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Blade part: not generated
- Assembly: not generated
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_FeatureDataAxisBodyPatternBlisk_V10\COMP_STAGE_01_INTEGRATED_BLISK.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Compressor_Stage_01_FeatureDataAxisBodyPatternBlisk_V10\COMP_STAGE_01_INTEGRATED_BLISK.stl`
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_FeatureDataAxisBodyPatternBlisk_V10_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_FeatureDataAxisBodyPatternBlisk_V10_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 43 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 15:24:48 -05:00 - TurboForge_Option_B_Compressor_Stage_01_PatternElementBodyPatternBlisk_V11 - Succeeded

- Result: success
- Total elapsed: 6136.753 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-11\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 5.956 ms
- Parse build request: 20.731 ms
- Validate request: 3.091 ms
- Connect to SolidWorks: 44.166 ms
- Resolve output paths: 1 ms
- Create rotor part document: 526.499 ms
- Build integrated blisk rotor part: 5144.739 ms
- Save integrated blisk rotor part: 293.14 ms
- Export Parasolid: 14.583 ms
- Export STL: 77.326 ms
- Write design justification: 1.837 ms
- Write CAD validation report: 1.943 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.24. Looks reasonable for first-pass geometry.
- Circular body pattern via feature-data API failed; falling back to legacy circular-pattern calls: SolidWorks COM member 'CreateFeature' returned null.
- Blade circular pattern failed while creating circular pattern feature; the seed blade was left in the model: No SolidWorks circular pattern API variant succeeded. FeatureCircularPattern4: SolidWorks returned null.; FeatureCircularPattern3: SolidWorks returned null.; FeatureCircularPattern2: SolidWorks returned null.; FeatureCircularPattern: SolidWorks returned null.; FeatureCircularPattern5: SolidWorks returned null.
- SolidWorks Extension.SaveAs Parasolid export failed; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))

### Errors

- No CAD errors were returned.

### Output Paths

- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_PatternElementBodyPatternBlisk_V11\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Blade part: not generated
- Assembly: not generated
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_PatternElementBodyPatternBlisk_V11\COMP_STAGE_01_INTEGRATED_BLISK.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Compressor_Stage_01_PatternElementBodyPatternBlisk_V11\COMP_STAGE_01_INTEGRATED_BLISK.stl`
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_PatternElementBodyPatternBlisk_V11_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_PatternElementBodyPatternBlisk_V11_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 43 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 15:31:34 -05:00 - TurboForge_Option_B_Compressor_Stage_01_BodyPatternDiagnosticsBlisk_V12 - Succeeded

- Result: success
- Total elapsed: 6254.326 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-12\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 5.94 ms
- Parse build request: 20.455 ms
- Validate request: 3.08 ms
- Connect to SolidWorks: 46.676 ms
- Resolve output paths: 1.001 ms
- Create rotor part document: 568.524 ms
- Build integrated blisk rotor part: 5232.505 ms
- Save integrated blisk rotor part: 278.862 ms
- Export Parasolid: 10.523 ms
- Export STL: 81.167 ms
- Write design justification: 1.955 ms
- Write CAD validation report: 1.972 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.24. Looks reasonable for first-pass geometry.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Blade circular pattern failed while creating circular pattern feature; the seed blade was left in the model: No SolidWorks circular pattern API variant succeeded. FeatureCircularPattern4: SolidWorks returned null.; FeatureCircularPattern3: SolidWorks returned null.; FeatureCircularPattern2: SolidWorks returned null.; FeatureCircularPattern: SolidWorks returned null.; FeatureCircularPattern5: SolidWorks returned null.
- SolidWorks Extension.SaveAs Parasolid export failed; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))

### Errors

- No CAD errors were returned.

### Output Paths

- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_BodyPatternDiagnosticsBlisk_V12\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Blade part: not generated
- Assembly: not generated
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_BodyPatternDiagnosticsBlisk_V12\COMP_STAGE_01_INTEGRATED_BLISK.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Compressor_Stage_01_BodyPatternDiagnosticsBlisk_V12\COMP_STAGE_01_INTEGRATED_BLISK.stl`
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_BodyPatternDiagnosticsBlisk_V12_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_BodyPatternDiagnosticsBlisk_V12_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 43 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 15:32:57 -05:00 - TurboForge_Option_B_Compressor_Stage_01_RebuiltBodyCaptureBlisk_V13 - Succeeded

- Result: success
- Total elapsed: 5336.104 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-13\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 5.954 ms
- Parse build request: 20.878 ms
- Validate request: 3.111 ms
- Connect to SolidWorks: 5.999 ms
- Resolve output paths: 2.431 ms
- Create rotor part document: 511.378 ms
- Build integrated blisk rotor part: 4443.989 ms
- Save integrated blisk rotor part: 263.227 ms
- Export Parasolid: 12.691 ms
- Export STL: 60.86 ms
- Write design justification: 2.064 ms
- Write CAD validation report: 1.848 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.24. Looks reasonable for first-pass geometry.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Blade circular pattern failed while creating circular pattern feature; the seed blade was left in the model: No SolidWorks circular pattern API variant succeeded. FeatureCircularPattern4: SolidWorks returned null.; FeatureCircularPattern3: SolidWorks returned null.; FeatureCircularPattern2: SolidWorks returned null.; FeatureCircularPattern: SolidWorks returned null.; FeatureCircularPattern5: SolidWorks returned null.
- SolidWorks Extension.SaveAs Parasolid export failed; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))

### Errors

- No CAD errors were returned.

### Output Paths

- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_RebuiltBodyCaptureBlisk_V13\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Blade part: not generated
- Assembly: not generated
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_RebuiltBodyCaptureBlisk_V13\COMP_STAGE_01_INTEGRATED_BLISK.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Compressor_Stage_01_RebuiltBodyCaptureBlisk_V13\COMP_STAGE_01_INTEGRATED_BLISK.stl`
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_RebuiltBodyCaptureBlisk_V13_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_RebuiltBodyCaptureBlisk_V13_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 43 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 15:34:12 -05:00 - TurboForge_Option_B_Compressor_Stage_01_PutRefBodyPatternBlisk_V14 - Succeeded

- Result: success
- Total elapsed: 5974.022 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-14\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 5.993 ms
- Parse build request: 21.049 ms
- Validate request: 3.153 ms
- Connect to SolidWorks: 34.731 ms
- Resolve output paths: 1.065 ms
- Create rotor part document: 452.056 ms
- Build integrated blisk rotor part: 5093.869 ms
- Save integrated blisk rotor part: 267.477 ms
- Export Parasolid: 14.083 ms
- Export STL: 74.585 ms
- Write design justification: 1.888 ms
- Write CAD validation report: 2.266 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.24. Looks reasonable for first-pass geometry.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Blade circular pattern failed while creating circular pattern feature; the seed blade was left in the model: No SolidWorks circular pattern API variant succeeded. FeatureCircularPattern4: SolidWorks returned null.; FeatureCircularPattern3: SolidWorks returned null.; FeatureCircularPattern2: SolidWorks returned null.; FeatureCircularPattern: SolidWorks returned null.; FeatureCircularPattern5: SolidWorks returned null.
- SolidWorks Extension.SaveAs Parasolid export failed; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))

### Errors

- No CAD errors were returned.

### Output Paths

- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_PutRefBodyPatternBlisk_V14\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Blade part: not generated
- Assembly: not generated
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_PutRefBodyPatternBlisk_V14\COMP_STAGE_01_INTEGRATED_BLISK.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Compressor_Stage_01_PutRefBodyPatternBlisk_V14\COMP_STAGE_01_INTEGRATED_BLISK.stl`
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_PutRefBodyPatternBlisk_V14_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_PutRefBodyPatternBlisk_V14_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 43 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 15:36:36 -05:00 - TurboForge_Option_B_Compressor_Stage_01_SelectionBodyPatternBlisk_V15 - Succeeded

- Result: success
- Total elapsed: 6208.586 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-15\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 5.973 ms
- Parse build request: 23.294 ms
- Validate request: 3.795 ms
- Connect to SolidWorks: 38.803 ms
- Resolve output paths: 1.497 ms
- Create rotor part document: 483.638 ms
- Build integrated blisk rotor part: 5264.329 ms
- Save integrated blisk rotor part: 292.038 ms
- Export Parasolid: 14.962 ms
- Export STL: 73.555 ms
- Write design justification: 2.298 ms
- Write CAD validation report: 2.527 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.24. Looks reasonable for first-pass geometry.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Blade circular pattern failed while creating circular pattern feature; the seed blade was left in the model: No SolidWorks circular pattern API variant succeeded. FeatureCircularPattern4: SolidWorks returned null.; FeatureCircularPattern3: SolidWorks returned null.; FeatureCircularPattern2: SolidWorks returned null.; FeatureCircularPattern: SolidWorks returned null.; FeatureCircularPattern5: SolidWorks returned null.
- SolidWorks Extension.SaveAs Parasolid export failed; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))

### Errors

- No CAD errors were returned.

### Output Paths

- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_SelectionBodyPatternBlisk_V15\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Blade part: not generated
- Assembly: not generated
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_SelectionBodyPatternBlisk_V15\COMP_STAGE_01_INTEGRATED_BLISK.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Compressor_Stage_01_SelectionBodyPatternBlisk_V15\COMP_STAGE_01_INTEGRATED_BLISK.stl`
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_SelectionBodyPatternBlisk_V15_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_SelectionBodyPatternBlisk_V15_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 43 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 15:37:47 -05:00 - TurboForge_Option_B_Compressor_Stage_01_AccessSelectionsBodyPatternBlisk_V16 - Succeeded

- Result: success
- Total elapsed: 13076.082 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-16\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 5.997 ms
- Parse build request: 20.773 ms
- Validate request: 3.238 ms
- Connect to SolidWorks: 40.247 ms
- Resolve output paths: 1.066 ms
- Create rotor part document: 489.648 ms
- Build integrated blisk rotor part: 12170.221 ms
- Save integrated blisk rotor part: 261.167 ms
- Export Parasolid: 12.29 ms
- Export STL: 65.603 ms
- Write design justification: 2.091 ms
- Write CAD validation report: 2.07 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.24. Looks reasonable for first-pass geometry.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Blade circular pattern failed while creating circular pattern feature; the seed blade was left in the model: No SolidWorks circular pattern API variant succeeded. FeatureCircularPattern4: SolidWorks returned null.; FeatureCircularPattern3: SolidWorks returned null.; FeatureCircularPattern2: SolidWorks returned null.; FeatureCircularPattern: SolidWorks returned null.; FeatureCircularPattern5: SolidWorks returned null.
- SolidWorks Extension.SaveAs Parasolid export failed; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))

### Errors

- No CAD errors were returned.

### Output Paths

- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_AccessSelectionsBodyPatternBlisk_V16\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Blade part: not generated
- Assembly: not generated
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_AccessSelectionsBodyPatternBlisk_V16\COMP_STAGE_01_INTEGRATED_BLISK.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Compressor_Stage_01_AccessSelectionsBodyPatternBlisk_V16\COMP_STAGE_01_INTEGRATED_BLISK.stl`
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_AccessSelectionsBodyPatternBlisk_V16_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_AccessSelectionsBodyPatternBlisk_V16_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 43 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 15:47:41 -05:00 - TurboForge_Option_B_Compressor_Stage_01_AssemblySavedPartBlisk_V18 - Succeeded

- Result: success
- Total elapsed: 17083.768 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-18\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.39 ms
- Parse build request: 22.255 ms
- Validate request: 3.085 ms
- Connect to SolidWorks: 46.725 ms
- Resolve output paths: 1.037 ms
- Create rotor part document: 535.036 ms
- Build integrated blisk hub part: 1504.723 ms
- Save integrated blisk hub part: 171.669 ms
- Create integrated blisk seed blade part document: 506.607 ms
- Build integrated blisk seed blade part: 4207.339 ms
- Save integrated blisk seed blade part: 288.787 ms
- Close integrated blisk part documents: 489.147 ms
- Create integrated blisk build assembly document: 373.143 ms
- Build integrated blisk assembly: 7865.654 ms
- Save integrated blisk build assembly: 555.157 ms
- Save integrated blisk assembly as single part: 7.316 ms
- Export Parasolid: 16.88 ms
- Export STL: 477.077 ms
- Write design justification: 1.868 ms
- Write CAD validation report: 2.066 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.24. Looks reasonable for first-pass geometry.
- SolidWorks Extension.SaveAs Parasolid export failed; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_AssemblySavedPartBlisk_V18\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_AssemblySavedPartBlisk_V18\COMP_STAGE_01_BLISK_HUB.SLDPRT`
- Blade part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_AssemblySavedPartBlisk_V18\COMP_STAGE_01_BLISK_SEED_BLADE.SLDPRT`
- Assembly: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_AssemblySavedPartBlisk_V18\COMP_STAGE_01_BLISK_BUILD_ASSEMBLY.SLDASM`
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_AssemblySavedPartBlisk_V18\COMP_STAGE_01_INTEGRATED_BLISK.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Compressor_Stage_01_AssemblySavedPartBlisk_V18\COMP_STAGE_01_INTEGRATED_BLISK.stl`
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_AssemblySavedPartBlisk_V18_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_AssemblySavedPartBlisk_V18_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 43 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 15:52:09 -05:00 - TurboForge_Option_B_Compressor_Stage_01_AssemblySavedPartBlisk_V18 - Failed

- Result: failure
- Total elapsed: 16562.329 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-18\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.137 ms
- Parse build request: 21.034 ms
- Validate request: 3.13 ms
- Connect to SolidWorks: 38.003 ms
- Resolve output paths: 0.577 ms
- Create rotor part document: 498.488 ms
- Build integrated blisk hub part: 1571.187 ms
- Save integrated blisk hub part: 65.053 ms
- Create integrated blisk seed blade part document: 461.813 ms
- Build integrated blisk seed blade part: 4205.163 ms
- Save integrated blisk seed blade part: 61.074 ms
- Close integrated blisk part documents: 811.961 ms
- Create integrated blisk build assembly document: 372.359 ms
- Build integrated blisk assembly: 7826.442 ms
- Save integrated blisk build assembly: 609.73 ms
- Save integrated blisk assembly as single part: 8.585 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.24. Looks reasonable for first-pass geometry.

### Errors

- Failed to save integrated blisk single part 'C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_AssemblySavedPartBlisk_V18\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT': SolidWorks reported completion for integrated blisk single part, but no file exists at 'C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_AssemblySavedPartBlisk_V18\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT'.

### Output Paths

- Native part: not generated
- Rotor part: not generated
- Blade part: not generated
- Assembly: not generated
- Parasolid: not generated
- STL: not generated
- Design justification: not generated
- CAD validation report: not generated

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 43 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 15:53:34 -05:00 - TurboForge_Option_B_Compressor_Stage_01_AssemblySavedPartBlisk_V18 - Failed

- Result: failure
- Total elapsed: 16855.814 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-18\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 5.879 ms
- Parse build request: 20.577 ms
- Validate request: 4.205 ms
- Connect to SolidWorks: 46.879 ms
- Resolve output paths: 0.564 ms
- Create rotor part document: 489.902 ms
- Build integrated blisk hub part: 1614.97 ms
- Save integrated blisk hub part: 57.147 ms
- Create integrated blisk seed blade part document: 489.813 ms
- Build integrated blisk seed blade part: 4249.495 ms
- Save integrated blisk seed blade part: 59.939 ms
- Close integrated blisk part documents: 879.613 ms
- Create integrated blisk build assembly document: 366.341 ms
- Build integrated blisk assembly: 7932.163 ms
- Save integrated blisk build assembly: 625.941 ms
- Save integrated blisk assembly as single part: 10.814 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.24. Looks reasonable for first-pass geometry.
- SolidWorks Extension.SaveAs failed for integrated blisk assembly-as-part; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))

### Errors

- Failed to save integrated blisk assembly as part 'C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_AssemblySavedPartBlisk_V18\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT': SolidWorks reported completion for integrated blisk assembly-as-part, but no file exists at 'C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_AssemblySavedPartBlisk_V18\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT'.

### Output Paths

- Native part: not generated
- Rotor part: not generated
- Blade part: not generated
- Assembly: not generated
- Parasolid: not generated
- STL: not generated
- Design justification: not generated
- CAD validation report: not generated

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 43 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 15:55:29 -05:00 - TurboForge_Option_B_Compressor_Stage_01_AssemblySavedPartBlisk_V18 - Failed

- Result: failure
- Total elapsed: 16291.33 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-18\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 5.884 ms
- Parse build request: 20.318 ms
- Validate request: 3.084 ms
- Connect to SolidWorks: 40.423 ms
- Resolve output paths: 0.546 ms
- Create rotor part document: 504.44 ms
- Build integrated blisk hub part: 1515.572 ms
- Save integrated blisk hub part: 55.029 ms
- Create integrated blisk seed blade part document: 462.595 ms
- Build integrated blisk seed blade part: 4110.672 ms
- Save integrated blisk seed blade part: 60.427 ms
- Close integrated blisk part documents: 689.645 ms
- Create integrated blisk build assembly document: 353.484 ms
- Build integrated blisk assembly: 7732.827 ms
- Save integrated blisk build assembly: 639.975 ms
- Export integrated blisk assembly Parasolid: 19.201 ms
- Open integrated blisk Parasolid as part: 75.521 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.24. Looks reasonable for first-pass geometry.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))

### Errors

- SolidWorks COM member 'OpenDoc6' returned null.

### Output Paths

- Native part: not generated
- Rotor part: not generated
- Blade part: not generated
- Assembly: not generated
- Parasolid: not generated
- STL: not generated
- Design justification: not generated
- CAD validation report: not generated

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 43 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 15:58:07 -05:00 - TurboForge_Option_B_Compressor_Stage_01_OverbuiltRootAssemblyBlisk_V19 - Failed

- Result: failure
- Total elapsed: 17521.992 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-19\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.018 ms
- Parse build request: 21.47 ms
- Validate request: 3.029 ms
- Connect to SolidWorks: 45.271 ms
- Resolve output paths: 1.027 ms
- Create rotor part document: 552.863 ms
- Build integrated blisk hub part: 1550.809 ms
- Save integrated blisk hub part: 185.786 ms
- Create integrated blisk seed blade part document: 472.461 ms
- Build integrated blisk seed blade part: 4604.737 ms
- Save integrated blisk seed blade part: 336.462 ms
- Close integrated blisk part documents: 673.283 ms
- Create integrated blisk build assembly document: 381.303 ms
- Build integrated blisk assembly: 7918.526 ms
- Save integrated blisk build assembly: 669.331 ms
- Export integrated blisk assembly Parasolid: 20.72 ms
- Open integrated blisk Parasolid as part: 77.232 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.24. Looks reasonable for first-pass geometry.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))

### Errors

- SolidWorks COM member 'OpenDoc6' returned null.

### Output Paths

- Native part: not generated
- Rotor part: not generated
- Blade part: not generated
- Assembly: not generated
- Parasolid: not generated
- STL: not generated
- Design justification: not generated
- CAD validation report: not generated

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 43 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 16:04:43 -05:00 - TurboForge_Option_B_Compressor_Stage_01_OverbuiltRootAssemblyBlisk_V19 - Failed

- Result: failure
- Total elapsed: 21097.348 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-19\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.138 ms
- Parse build request: 20.513 ms
- Validate request: 3.054 ms
- Connect to SolidWorks: 38.967 ms
- Resolve output paths: 0.56 ms
- Create rotor part document: 483.58 ms
- Build integrated blisk hub part: 1512.077 ms
- Save integrated blisk hub part: 54.157 ms
- Create integrated blisk seed blade part document: 463.096 ms
- Build integrated blisk seed blade part: 8507.24 ms
- Save integrated blisk seed blade part: 60.334 ms
- Close integrated blisk part documents: 857.769 ms
- Create integrated blisk build assembly document: 362.571 ms
- Build integrated blisk assembly: 7954.972 ms
- Save integrated blisk build assembly: 669.396 ms
- Export integrated blisk assembly Parasolid: 20.266 ms
- Open integrated blisk Parasolid as part: 81.063 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.24. Looks reasonable for first-pass geometry.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=350 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true cold OD radius=410 mm.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))

### Errors

- SolidWorks COM member 'OpenDoc6' returned null.

### Output Paths

- Native part: not generated
- Rotor part: not generated
- Blade part: not generated
- Assembly: not generated
- Parasolid: not generated
- STL: not generated
- Design justification: not generated
- CAD validation report: not generated

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 43 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 16:06:03 -05:00 - TurboForge_Option_B_Compressor_Stage_01_OverbuiltRootAssemblyBlisk_V19 - Succeeded

- Result: success
- Total elapsed: 25082.198 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-19\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 5.978 ms
- Parse build request: 21.034 ms
- Validate request: 3.183 ms
- Connect to SolidWorks: 47.711 ms
- Resolve output paths: 0.559 ms
- Create rotor part document: 523.291 ms
- Build integrated blisk hub part: 1570.523 ms
- Save integrated blisk hub part: 56.5 ms
- Create integrated blisk seed blade part document: 496.782 ms
- Build integrated blisk seed blade part: 8546.531 ms
- Save integrated blisk seed blade part: 67.187 ms
- Close integrated blisk part documents: 708.822 ms
- Create integrated blisk build assembly document: 379.871 ms
- Build integrated blisk assembly: 7906.261 ms
- Save integrated blisk build assembly: 664.1 ms
- Export integrated blisk assembly Parasolid: 17.598 ms
- Open integrated blisk Parasolid as part: 669.972 ms
- Save integrated blisk imported part: 2071.822 ms
- Export STL: 1316.905 ms
- Write design justification: 1.825 ms
- Write CAD validation report: 3.74 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.24. Looks reasonable for first-pass geometry.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=350 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true cold OD radius=410 mm.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_OverbuiltRootAssemblyBlisk_V19\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_OverbuiltRootAssemblyBlisk_V19\COMP_STAGE_01_BLISK_HUB.SLDPRT`
- Blade part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_OverbuiltRootAssemblyBlisk_V19\COMP_STAGE_01_BLISK_SEED_BLADE.SLDPRT`
- Assembly: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_OverbuiltRootAssemblyBlisk_V19\COMP_STAGE_01_BLISK_BUILD_ASSEMBLY.SLDASM`
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_OverbuiltRootAssemblyBlisk_V19\COMP_STAGE_01_INTEGRATED_BLISK.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Compressor_Stage_01_OverbuiltRootAssemblyBlisk_V19\COMP_STAGE_01_INTEGRATED_BLISK.stl`
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_OverbuiltRootAssemblyBlisk_V19_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_OverbuiltRootAssemblyBlisk_V19_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 43 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 16:32:47 -05:00 - TurboForge_Option_B_Compressor_Stage_01_MajorRadiusRoundedTipBlade_V20 - Succeeded

- Result: success
- Total elapsed: 28249.79 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-20\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.143 ms
- Parse build request: 21.181 ms
- Validate request: 3.129 ms
- Connect to SolidWorks: 15.654 ms
- Resolve output paths: 0.973 ms
- Create rotor part document: 479.638 ms
- Build integrated blisk hub part: 1618.911 ms
- Save integrated blisk hub part: 185.794 ms
- Create integrated blisk seed blade part document: 520.205 ms
- Build integrated blisk seed blade part: 9145.117 ms
- Save integrated blisk seed blade part: 333.34 ms
- Close integrated blisk part documents: 129.496 ms
- Create integrated blisk build assembly document: 645.988 ms
- Build integrated blisk assembly: 9322.084 ms
- Save integrated blisk build assembly: 706.536 ms
- Export integrated blisk assembly Parasolid: 22.076 ms
- Open integrated blisk Parasolid as part: 760.41 ms
- Save integrated blisk imported part: 2482.534 ms
- Export STL: 1844.561 ms
- Write design justification: 2.041 ms
- Write CAD validation report: 2.179 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.24. Looks reasonable for first-pass geometry.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=350 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_MajorRadiusRoundedTipBlade_V20\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_MajorRadiusRoundedTipBlade_V20\COMP_STAGE_01_BLISK_HUB.SLDPRT`
- Blade part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_MajorRadiusRoundedTipBlade_V20\COMP_STAGE_01_BLISK_SEED_BLADE.SLDPRT`
- Assembly: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_MajorRadiusRoundedTipBlade_V20\COMP_STAGE_01_BLISK_BUILD_ASSEMBLY.SLDASM`
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_MajorRadiusRoundedTipBlade_V20\COMP_STAGE_01_INTEGRATED_BLISK.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Compressor_Stage_01_MajorRadiusRoundedTipBlade_V20\COMP_STAGE_01_INTEGRATED_BLISK.stl`
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_MajorRadiusRoundedTipBlade_V20_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_MajorRadiusRoundedTipBlade_V20_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 43 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 16:47:51 -05:00 - TurboForge_Option_B_Compressor_Stage_01_LearnedSinglePartBodyPatternBlisk_V21 - Succeeded

- Result: success
- Total elapsed: 43846.488 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-21\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.125 ms
- Parse build request: 21.287 ms
- Validate request: 3.22 ms
- Connect to SolidWorks: 18.162 ms
- Resolve output paths: 2.529 ms
- Create rotor part document: 539.9 ms
- Build integrated blisk single part: 40491.857 ms
- Save integrated blisk single part: 1577.155 ms
- Export Parasolid: 51.654 ms
- Export STL: 1128.919 ms
- Write design justification: 1.878 ms
- Write CAD validation report: 2.051 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.24. Looks reasonable for first-pass geometry.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=350 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_LearnedSinglePartBodyPatternBlisk_V21\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_LearnedSinglePartBodyPatternBlisk_V21\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Blade part: not generated
- Assembly: not generated
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_LearnedSinglePartBodyPatternBlisk_V21\COMP_STAGE_01_INTEGRATED_BLISK.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Compressor_Stage_01_LearnedSinglePartBodyPatternBlisk_V21\COMP_STAGE_01_INTEGRATED_BLISK.stl`
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_LearnedSinglePartBodyPatternBlisk_V21_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_LearnedSinglePartBodyPatternBlisk_V21_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 43 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 16:51:29 -05:00 - TurboForge_Option_B_Compressor_Stage_01_FeatureManagerBodyPatternProbe_V22 - Succeeded

- Result: success
- Total elapsed: 37535.367 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-22\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.021 ms
- Parse build request: 21.321 ms
- Validate request: 3.255 ms
- Connect to SolidWorks: 37.831 ms
- Resolve output paths: 2.49 ms
- Create rotor part document: 589.808 ms
- Build integrated blisk single part: 34103.831 ms
- Save integrated blisk single part: 1581.563 ms
- Export Parasolid: 53.038 ms
- Export STL: 1129.232 ms
- Write design justification: 1.779 ms
- Write CAD validation report: 3.519 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.24. Looks reasonable for first-pass geometry.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=350 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual axis name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_FeatureManagerBodyPatternProbe_V22\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_FeatureManagerBodyPatternProbe_V22\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Blade part: not generated
- Assembly: not generated
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_FeatureManagerBodyPatternProbe_V22\COMP_STAGE_01_INTEGRATED_BLISK.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Compressor_Stage_01_FeatureManagerBodyPatternProbe_V22\COMP_STAGE_01_INTEGRATED_BLISK.stl`
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_FeatureManagerBodyPatternProbe_V22_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_FeatureManagerBodyPatternProbe_V22_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 43 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 16:55:31 -05:00 - TurboForge_Option_B_Compressor_Stage_01_ManualSketchNameBodyPatternProbe_V23 - Succeeded

- Result: success
- Total elapsed: 37330.024 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-23\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 5.962 ms
- Parse build request: 21.364 ms
- Validate request: 3.21 ms
- Connect to SolidWorks: 39.027 ms
- Resolve output paths: 1.072 ms
- Create rotor part document: 592.486 ms
- Build integrated blisk single part: 33894.914 ms
- Save integrated blisk single part: 1585.783 ms
- Export Parasolid: 52.364 ms
- Export STL: 1128.023 ms
- Write design justification: 1.975 ms
- Write CAD validation report: 2.099 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.24. Looks reasonable for first-pass geometry.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=350 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_ManualSketchNameBodyPatternProbe_V23\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_ManualSketchNameBodyPatternProbe_V23\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Blade part: not generated
- Assembly: not generated
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_ManualSketchNameBodyPatternProbe_V23\COMP_STAGE_01_INTEGRATED_BLISK.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Compressor_Stage_01_ManualSketchNameBodyPatternProbe_V23\COMP_STAGE_01_INTEGRATED_BLISK.stl`
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_ManualSketchNameBodyPatternProbe_V23_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_ManualSketchNameBodyPatternProbe_V23_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 43 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 17:08:09 -05:00 - TurboForge_Option_B_Compressor_Stage_01_WideTipCopiedBodyBlisk_V24 - Succeeded

- Result: success
- Total elapsed: 37304.904 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-24\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.21 ms
- Parse build request: 21.133 ms
- Validate request: 3.233 ms
- Connect to SolidWorks: 40.647 ms
- Resolve output paths: 1.017 ms
- Create rotor part document: 663.563 ms
- Build integrated blisk single part: 33810.196 ms
- Save integrated blisk single part: 1588.602 ms
- Export Parasolid: 53.591 ms
- Export STL: 1110.369 ms
- Write design justification: 2.488 ms
- Write CAD validation report: 2.128 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.34. Looks reasonable for first-pass geometry.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=350 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipCopiedBodyBlisk_V24\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipCopiedBodyBlisk_V24\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Blade part: not generated
- Assembly: not generated
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipCopiedBodyBlisk_V24\COMP_STAGE_01_INTEGRATED_BLISK.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Compressor_Stage_01_WideTipCopiedBodyBlisk_V24\COMP_STAGE_01_INTEGRATED_BLISK.stl`
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_WideTipCopiedBodyBlisk_V24_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_WideTipCopiedBodyBlisk_V24_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 50 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 17:30:35 -05:00 - TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V25 - Succeeded

- Result: success
- Total elapsed: 51147.579 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-25\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.068 ms
- Parse build request: 21.578 ms
- Validate request: 3.152 ms
- Connect to SolidWorks: 44.601 ms
- Resolve output paths: 1.37 ms
- Create rotor part document: 667.79 ms
- Build integrated blisk single part: 35240.173 ms
- Save full-scale integrated blisk aero part: 1614.151 ms
- Export full-scale integrated blisk Parasolid: 55.376 ms
- Export full-scale integrated blisk STL: 1083.662 ms
- Apply 3D printer prep cut and scale: 9262.009 ms
- Save 1/10 printer integrated blisk part: 1452.451 ms
- Export 1/10 printer integrated blisk STL: 1687.846 ms
- Write design justification: 1.894 ms
- Write CAD validation report: 3.517 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.34. Looks reasonable for first-pass geometry.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=350 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))
- 3D printer prep added an 8 mm build-plate flat cut at radius 422.03 mm before scaling.
- 3D printer 0.1 scale feature failed: SolidWorks COM member 'InsertScale' returned null.

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V25\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V25\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Blade part: not generated
- Assembly: not generated
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V25\COMP_STAGE_01_INTEGRATED_BLISK.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V25\COMP_STAGE_01_INTEGRATED_BLISK.stl`
- 1/10 printer part: `C:\Software Dev\AutoWorks\project\current\3D printer CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V25\COMP_STAGE_01_INTEGRATED_BLISK_1_10_PRINT.SLDPRT`
- 1/10 printer STL: `C:\Software Dev\AutoWorks\project\current\3D printer CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V25\COMP_STAGE_01_INTEGRATED_BLISK_1_10_PRINT.stl`
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V25_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V25_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 50 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 17:33:33 -05:00 - TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V26 - Succeeded

- Result: success
- Total elapsed: 50722.851 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-26\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.057 ms
- Parse build request: 21.268 ms
- Validate request: 3.09 ms
- Connect to SolidWorks: 47.867 ms
- Resolve output paths: 2.566 ms
- Create rotor part document: 733.029 ms
- Build integrated blisk single part: 34811.941 ms
- Save full-scale integrated blisk aero part: 1604.299 ms
- Export full-scale integrated blisk Parasolid: 53.509 ms
- Export full-scale integrated blisk STL: 1085.727 ms
- Apply 3D printer prep cut and scale: 9207.739 ms
- Save 1/10 printer integrated blisk part: 1486.95 ms
- Export 1/10 printer integrated blisk STL: 1653.226 ms
- Write design justification: 1.774 ms
- Write CAD validation report: 2.033 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.34. Looks reasonable for first-pass geometry.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=350 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))
- 3D printer prep added an 8 mm build-plate flat cut at radius 422.03 mm before scaling.
- 3D printer ScaleOrCopy fallback failed: Unknown name. (0x80020006 (DISP_E_UNKNOWNNAME))
- 3D printer 0.1 scale failed; printer output may remain full scale.

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V26\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V26\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Blade part: not generated
- Assembly: not generated
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V26\COMP_STAGE_01_INTEGRATED_BLISK.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V26\COMP_STAGE_01_INTEGRATED_BLISK.stl`
- 1/10 printer part: `C:\Software Dev\AutoWorks\project\current\3D printer CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V26\COMP_STAGE_01_INTEGRATED_BLISK_1_10_PRINT.SLDPRT`
- 1/10 printer STL: `C:\Software Dev\AutoWorks\project\current\3D printer CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V26\COMP_STAGE_01_INTEGRATED_BLISK_1_10_PRINT.stl`
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V26_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V26_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 50 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 17:37:06 -05:00 - TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V27 - Succeeded

- Result: success
- Total elapsed: 56732.456 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-27\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.076 ms
- Parse build request: 21.116 ms
- Validate request: 3.105 ms
- Connect to SolidWorks: 50.761 ms
- Resolve output paths: 1.224 ms
- Create rotor part document: 736.31 ms
- Build integrated blisk single part: 35927.08 ms
- Save full-scale integrated blisk aero part: 1619.494 ms
- Export full-scale integrated blisk Parasolid: 59.826 ms
- Export full-scale integrated blisk STL: 1071.163 ms
- Apply 3D printer prep cut and scale: 14048.288 ms
- Save 1/10 printer integrated blisk part: 1451.852 ms
- Export 1/10 printer integrated blisk STL: 1730.392 ms
- Write design justification: 1.796 ms
- Write CAD validation report: 2.191 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.34. Looks reasonable for first-pass geometry.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=350 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))
- 3D printer prep added an 8 mm build-plate flat cut at radius 422.03 mm before scaling.
- 3D printer prep scaled 2 solid body/bodies by 0.1 using Body2.ApplyTransform.
- 3D printer scale verification maximum body-box span is 826.144 mm.

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V27\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V27\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Blade part: not generated
- Assembly: not generated
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V27\COMP_STAGE_01_INTEGRATED_BLISK.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V27\COMP_STAGE_01_INTEGRATED_BLISK.stl`
- 1/10 printer part: `C:\Software Dev\AutoWorks\project\current\3D printer CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V27\COMP_STAGE_01_INTEGRATED_BLISK_1_10_PRINT.SLDPRT`
- 1/10 printer STL: `C:\Software Dev\AutoWorks\project\current\3D printer CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V27\COMP_STAGE_01_INTEGRATED_BLISK_1_10_PRINT.stl`
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V27_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V27_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 50 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 17:39:29 -05:00 - TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V28 - Succeeded

- Result: success
- Total elapsed: 52364.345 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-28\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.09 ms
- Parse build request: 20.887 ms
- Validate request: 3.127 ms
- Connect to SolidWorks: 53.491 ms
- Resolve output paths: 1.249 ms
- Create rotor part document: 749.647 ms
- Build integrated blisk single part: 36473.061 ms
- Save full-scale integrated blisk aero part: 1613.798 ms
- Export full-scale integrated blisk Parasolid: 56.153 ms
- Export full-scale integrated blisk STL: 1075.824 ms
- Apply 3D printer build-plate cut: 8419.406 ms
- Create 1/10 printer integrated blisk part: 1157.694 ms
- Save 1/10 printer integrated blisk part: 1067.802 ms
- Export 1/10 printer integrated blisk STL: 1660.457 ms
- Write design justification: 1.807 ms
- Write CAD validation report: 2.092 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.34. Looks reasonable for first-pass geometry.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=350 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))
- 3D printer prep added an 8 mm build-plate flat cut at radius 422.03 mm before scaling.
- 3D printer prep created a separate 1/10 scale printer part from 2 prepared solid body/bodies.
- 3D printer scale verification maximum body-box span is 82.614 mm.

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V28\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V28\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Blade part: not generated
- Assembly: not generated
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V28\COMP_STAGE_01_INTEGRATED_BLISK.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V28\COMP_STAGE_01_INTEGRATED_BLISK.stl`
- 1/10 printer part: `C:\Software Dev\AutoWorks\project\current\3D printer CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V28\COMP_STAGE_01_INTEGRATED_BLISK_1_10_PRINT.SLDPRT`
- 1/10 printer STL: `C:\Software Dev\AutoWorks\project\current\3D printer CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V28\COMP_STAGE_01_INTEGRATED_BLISK_1_10_PRINT.stl`
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V28_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthBlisk_V28_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 50 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 17:52:56 -05:00 - TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthOffsetCutBlisk_V29 - Succeeded

- Result: success
- Total elapsed: 44244.191 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-29\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.081 ms
- Parse build request: 21.033 ms
- Validate request: 3.167 ms
- Connect to SolidWorks: 14.542 ms
- Resolve output paths: 1.239 ms
- Create rotor part document: 552.009 ms
- Build integrated blisk single part: 34089.192 ms
- Save full-scale integrated blisk aero part: 1643.656 ms
- Export full-scale integrated blisk Parasolid: 54.944 ms
- Export full-scale integrated blisk STL: 1069.121 ms
- Apply 3D printer build-plate cut: 3720.364 ms
- Create 1/10 printer integrated blisk part: 872.431 ms
- Save 1/10 printer integrated blisk part: 1159.832 ms
- Export 1/10 printer integrated blisk STL: 1030.824 ms
- Write design justification: 1.839 ms
- Write CAD validation report: 2.105 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.34. Looks reasonable for first-pass geometry.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=350 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))
- 3D printer build-plate flat cut failed: SolidWorks COM member 'FeatureCut3' returned null.; Number of parameters specified does not match the expected number.
- 3D printer prep created a separate 1/10 scale printer part from 1 prepared solid body/bodies.
- 3D printer scale verification maximum body-box span is 82.618 mm.

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthOffsetCutBlisk_V29\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthOffsetCutBlisk_V29\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Blade part: not generated
- Assembly: not generated
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthOffsetCutBlisk_V29\COMP_STAGE_01_INTEGRATED_BLISK.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthOffsetCutBlisk_V29\COMP_STAGE_01_INTEGRATED_BLISK.stl`
- 1/10 printer part: `C:\Software Dev\AutoWorks\project\current\3D printer CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthOffsetCutBlisk_V29\COMP_STAGE_01_INTEGRATED_BLISK_1_10_PRINT.SLDPRT`
- 1/10 printer STL: `C:\Software Dev\AutoWorks\project\current\3D printer CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthOffsetCutBlisk_V29\COMP_STAGE_01_INTEGRATED_BLISK_1_10_PRINT.stl`
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthOffsetCutBlisk_V29_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthOffsetCutBlisk_V29_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 50 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 17:54:54 -05:00 - TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthOffsetCutBlisk_V30 - Succeeded

- Result: success
- Total elapsed: 49570.448 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-30\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.128 ms
- Parse build request: 21.025 ms
- Validate request: 3.078 ms
- Connect to SolidWorks: 40.153 ms
- Resolve output paths: 1.234 ms
- Create rotor part document: 618.814 ms
- Build integrated blisk single part: 34950.907 ms
- Save full-scale integrated blisk aero part: 1606.075 ms
- Export full-scale integrated blisk Parasolid: 57.17 ms
- Export full-scale integrated blisk STL: 1085.158 ms
- Apply 3D printer build-plate cut: 7916.317 ms
- Create 1/10 printer integrated blisk part: 907.652 ms
- Save 1/10 printer integrated blisk part: 1088.026 ms
- Export 1/10 printer integrated blisk STL: 1262.181 ms
- Write design justification: 1.931 ms
- Write CAD validation report: 2.685 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.34. Looks reasonable for first-pass geometry.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=350 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))
- 3D printer prep added an 8 mm build-plate flat cut at radius 422.03 mm from a plane offset 22.5 mm from Front Plane before scaling.
- 3D printer prep body-box after build-plate cut is 826.18 x 826.18 x 39.901 mm with Z range -22.5 to 17.401 mm.
- 3D printer prep created a separate 1/10 scale printer part from 1 prepared solid body/bodies.
- 3D printer scale verification maximum body-box span is 82.618 mm.

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthOffsetCutBlisk_V30\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthOffsetCutBlisk_V30\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Blade part: not generated
- Assembly: not generated
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthOffsetCutBlisk_V30\COMP_STAGE_01_INTEGRATED_BLISK.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthOffsetCutBlisk_V30\COMP_STAGE_01_INTEGRATED_BLISK.stl`
- 1/10 printer part: `C:\Software Dev\AutoWorks\project\current\3D printer CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthOffsetCutBlisk_V30\COMP_STAGE_01_INTEGRATED_BLISK_1_10_PRINT.SLDPRT`
- 1/10 printer STL: `C:\Software Dev\AutoWorks\project\current\3D printer CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthOffsetCutBlisk_V30\COMP_STAGE_01_INTEGRATED_BLISK_1_10_PRINT.stl`
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthOffsetCutBlisk_V30_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthOffsetCutBlisk_V30_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 50 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 18:03:56 -05:00 - TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthSeparatePrepBlisk_V31 - Succeeded

- Result: success
- Total elapsed: 47071.995 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\round-31\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.248 ms
- Parse build request: 21.125 ms
- Validate request: 3.165 ms
- Connect to SolidWorks: 39.315 ms
- Resolve output paths: 2.828 ms
- Create rotor part document: 595.861 ms
- Build integrated blisk single part: 33724.975 ms
- Save full-scale integrated blisk aero part: 1636.002 ms
- Export full-scale integrated blisk Parasolid: 55.401 ms
- Export full-scale integrated blisk STL: 1073.045 ms
- Create separate 3D printer prep part: 6761.342 ms
- Create 1/10 printer integrated blisk part: 869.64 ms
- Save 1/10 printer integrated blisk part: 1064.027 ms
- Export 1/10 printer integrated blisk STL: 1213.184 ms
- Write design justification: 1.802 ms
- Write CAD validation report: 2.132 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.34. Looks reasonable for first-pass geometry.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=350 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))
- 3D printer prep copied 1 full-scale aero solid body/bodies into a separate printer-prep document before cutting.
- 3D printer prep added an 8 mm build-plate flat cut at radius 422.03 mm from a plane offset 22.5 mm from Front Plane before scaling.
- 3D printer prep body-box after build-plate cut is 826.18 x 826.18 x 39.901 mm with Z range -22.5 to 17.401 mm.
- 3D printer prep created a separate 1/10 scale printer part from 1 prepared solid body/bodies.
- 3D printer scale verification maximum body-box span is 82.618 mm.

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthSeparatePrepBlisk_V31\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthSeparatePrepBlisk_V31\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Blade part: not generated
- Assembly: not generated
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthSeparatePrepBlisk_V31\COMP_STAGE_01_INTEGRATED_BLISK.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthSeparatePrepBlisk_V31\COMP_STAGE_01_INTEGRATED_BLISK.stl`
- 1/10 printer part: `C:\Software Dev\AutoWorks\project\current\3D printer CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthSeparatePrepBlisk_V31\COMP_STAGE_01_INTEGRATED_BLISK_1_10_PRINT.SLDPRT`
- 1/10 printer STL: `C:\Software Dev\AutoWorks\project\current\3D printer CAD files\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthSeparatePrepBlisk_V31\COMP_STAGE_01_INTEGRATED_BLISK_1_10_PRINT.stl`
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthSeparatePrepBlisk_V31_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage_01_WideTipPrintPrepOneTenthSeparatePrepBlisk_V31_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 350 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 50 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-13 18:56:01 -05:00 - TurboForge_Option_B_Compressor_32StageRotorStatorStack_V01 - Failed

- Result: failure
- Total elapsed: 46154.56 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\stack-assembly\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.186 ms
- Parse build request: 26.071 ms
- Validate request: 5.828 ms
- Connect to SolidWorks: 49.271 ms
- Resolve output paths: 1.226 ms
- Build 32-stage compressor rotor/stator stack assembly: 46064.637 ms

### Warnings

- Compressor stack assembly mode selected; dovetail socket fit checks are intentionally bypassed for integrated blisk rotor rows.
- Solidity estimate is 1.34. Looks reasonable for first-pass geometry.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=349.869 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.

### Errors

- SolidWorks COM member 'FeatureExtrusion2' returned null.

### Output Paths

- Native part: not generated
- Rotor part: not generated
- Blade part: not generated
- Assembly: not generated
- Parasolid: not generated
- STL: not generated
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: not generated

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: compressor_stack_assembly
- Blade count: 64
- Hub radius: 349.869 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 50 mm
- Root stagger: 53.309 deg
- Tip stagger: 58.232 deg

## 2026-06-13 19:15:02 -05:00 - TurboForge_Option_B_Compressor_Stage01RotorStatorStackSmoke_V01 - Succeeded

- Result: success
- Total elapsed: 70949.817 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\stack-assembly\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 5.96 ms
- Parse build request: 26.261 ms
- Validate request: 5.665 ms
- Connect to SolidWorks: 93.567 ms
- Resolve output paths: 1.345 ms
- Build 32-stage compressor rotor/stator stack assembly: 70810.891 ms
- Write design justification: 2.618 ms
- Write CAD validation report: 1.909 ms

### Warnings

- Compressor stack assembly mode selected; dovetail socket fit checks are intentionally bypassed for integrated blisk rotor rows.
- Solidity estimate is 1.34. Looks reasonable for first-pass geometry.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=349.869 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 01 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 01 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 01 rotor/stator row parts saved for stack assembly.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))
- Compressor stack assembly inserted 1 rotor row component(s) and 1 stator row component(s).

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage01RotorStatorStackSmoke_V01\COMPRESSOR_OPTION_B_32_STAGE_ROTOR_STATOR_STACK.SLDASM`
- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage01RotorStatorStackSmoke_V01\rotor rows\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Blade part: not generated
- Assembly: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage01RotorStatorStackSmoke_V01\COMPRESSOR_OPTION_B_32_STAGE_ROTOR_STATOR_STACK.SLDASM`
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_Stage01RotorStatorStackSmoke_V01\COMPRESSOR_OPTION_B_32_STAGE_ROTOR_STATOR_STACK.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Compressor_Stage01RotorStatorStackSmoke_V01\COMPRESSOR_OPTION_B_32_STAGE_ROTOR_STATOR_STACK.stl`
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage01RotorStatorStackSmoke_V01_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_Stage01RotorStatorStackSmoke_V01_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: compressor_stack_assembly
- Blade count: 64
- Hub radius: 349.869 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 50 mm
- Root stagger: 53.309 deg
- Tip stagger: 58.232 deg

## 2026-06-13 19:28:38 -05:00 - TurboForge_Option_B_Compressor_32StageRotorStatorStack_V01 - Failed

- Result: failure
- Total elapsed: 785318.379 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\stack-assembly\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.716 ms
- Parse build request: 26.732 ms
- Validate request: 5.799 ms
- Connect to SolidWorks: 42.539 ms
- Resolve output paths: 0.595 ms
- Build 32-stage compressor rotor/stator stack assembly: 785234.669 ms

### Warnings

- Compressor stack assembly mode selected; dovetail socket fit checks are intentionally bypassed for integrated blisk rotor rows.
- Solidity estimate is 1.34. Looks reasonable for first-pass geometry.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=349.869 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 01 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 01 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 01 rotor/stator row parts saved for stack assembly.
- Blade root fillet skipped: SolidWorks COM member 'FeatureFillet3' returned null.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=350.553 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 02 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 02 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 02 rotor/stator row parts saved for stack assembly.
- Blade root fillet skipped: SolidWorks COM member 'FeatureFillet3' returned null.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=351.238 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 03 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 03 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 03 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=351.924 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 04 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 04 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 04 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=352.609 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 05 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 05 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 05 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=353.294 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 06 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 06 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 06 rotor/stator row parts saved for stack assembly.
- Blade root fillet skipped: SolidWorks COM member 'FeatureFillet3' returned null.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=353.978 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 07 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 07 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 07 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=354.661 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 08 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 08 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 08 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=355.342 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 09 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 09 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 09 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=356.021 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 10 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 10 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 10 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=356.698 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 11 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 11 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 11 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=357.373 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 12 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 12 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 12 rotor/stator row parts saved for stack assembly.

### Errors

- SolidWorks COM member 'NewPart' returned null.

### Output Paths

- Native part: not generated
- Rotor part: not generated
- Blade part: not generated
- Assembly: not generated
- Parasolid: not generated
- STL: not generated
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: not generated

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: compressor_stack_assembly
- Blade count: 64
- Hub radius: 349.869 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 50 mm
- Root stagger: 53.309 deg
- Tip stagger: 58.232 deg

## 2026-06-13 19:52:56 -05:00 - TurboForge_Option_B_Compressor_32StageRotorStatorStack_V01 - Failed

- Result: failure
- Total elapsed: 1401884.327 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\stack-assembly\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.929 ms
- Parse build request: 26.044 ms
- Validate request: 5.717 ms
- Connect to SolidWorks: 96.824 ms
- Resolve output paths: 0.626 ms
- Build 32-stage compressor rotor/stator stack assembly: 1401746.718 ms

### Warnings

- Compressor stack assembly mode selected; dovetail socket fit checks are intentionally bypassed for integrated blisk rotor rows.
- Solidity estimate is 1.34. Looks reasonable for first-pass geometry.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=349.869 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 01 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 01 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 01 rotor/stator row parts saved for stack assembly.
- Blade root fillet skipped: SolidWorks COM member 'FeatureFillet3' returned null.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=350.553 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 02 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 02 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 02 rotor/stator row parts saved for stack assembly.
- Blade root fillet skipped: SolidWorks COM member 'FeatureFillet3' returned null.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=351.238 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 03 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 03 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 03 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=351.924 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 04 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 04 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 04 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=352.609 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 05 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 05 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 05 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=353.294 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 06 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 06 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 06 rotor/stator row parts saved for stack assembly.
- Blade root fillet skipped: SolidWorks COM member 'FeatureFillet3' returned null.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=353.978 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 07 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 07 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 07 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=354.661 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 08 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 08 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 08 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=355.342 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 09 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 09 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 09 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=356.021 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 10 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 10 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 10 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=356.698 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 11 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 11 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 11 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=357.373 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 12 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 12 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 12 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=358.046 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 13 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 13 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 13 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=358.715 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 14 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 14 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 14 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=359.382 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 15 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 15 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 15 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=360.045 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 16 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 16 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 16 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=360.705 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 17 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 17 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 17 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=361.361 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 18 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 18 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 18 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=362.013 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 19 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 19 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 19 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=362.662 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 20 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 20 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 20 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=363.306 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.

### Errors

- SolidWorks COM member 'FeatureExtrusion2' returned null.

### Output Paths

- Native part: not generated
- Rotor part: not generated
- Blade part: not generated
- Assembly: not generated
- Parasolid: not generated
- STL: not generated
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: not generated

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: compressor_stack_assembly
- Blade count: 64
- Hub radius: 349.869 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 50 mm
- Root stagger: 53.309 deg
- Tip stagger: 58.232 deg

## 2026-06-13 19:54:53 -05:00 - TurboForge_Option_B_Compressor_32StageRotorStatorStack_V01 - Failed

- Result: failure
- Total elapsed: 47541.046 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\stack-assembly\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.609 ms
- Parse build request: 26.443 ms
- Validate request: 5.905 ms
- Connect to SolidWorks: 39.1 ms
- Resolve output paths: 0.64 ms
- Build 32-stage compressor rotor/stator stack assembly: 47460.878 ms

### Warnings

- Compressor stack assembly mode selected; dovetail socket fit checks are intentionally bypassed for integrated blisk rotor rows.
- Solidity estimate is 1.34. Looks reasonable for first-pass geometry.
- Stage 01 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 01 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 01 rotor/stator row parts saved for stack assembly.
- Stage 02 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 02 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 02 rotor/stator row parts saved for stack assembly.
- Stage 03 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 03 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 03 rotor/stator row parts saved for stack assembly.
- Stage 04 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 04 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 04 rotor/stator row parts saved for stack assembly.
- Stage 05 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 05 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 05 rotor/stator row parts saved for stack assembly.
- Stage 06 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 06 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 06 rotor/stator row parts saved for stack assembly.
- Stage 07 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 07 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 07 rotor/stator row parts saved for stack assembly.
- Stage 08 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 08 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 08 rotor/stator row parts saved for stack assembly.
- Stage 09 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 09 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 09 rotor/stator row parts saved for stack assembly.
- Stage 10 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 10 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 10 rotor/stator row parts saved for stack assembly.
- Stage 11 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 11 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 11 rotor/stator row parts saved for stack assembly.
- Stage 12 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 12 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 12 rotor/stator row parts saved for stack assembly.
- Stage 13 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 13 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 13 rotor/stator row parts saved for stack assembly.
- Stage 14 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 14 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 14 rotor/stator row parts saved for stack assembly.
- Stage 15 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 15 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 15 rotor/stator row parts saved for stack assembly.
- Stage 16 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 16 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 16 rotor/stator row parts saved for stack assembly.
- Stage 17 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 17 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 17 rotor/stator row parts saved for stack assembly.
- Stage 18 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 18 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 18 rotor/stator row parts saved for stack assembly.
- Stage 19 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 19 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 19 rotor/stator row parts saved for stack assembly.
- Stage 20 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 20 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 20 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=363.306 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.

### Errors

- Stage 21 integrated blisk rotor row build failed: SolidWorks COM member 'FeatureExtrusion2' returned null.

### Output Paths

- Native part: not generated
- Rotor part: not generated
- Blade part: not generated
- Assembly: not generated
- Parasolid: not generated
- STL: not generated
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: not generated

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: compressor_stack_assembly
- Blade count: 64
- Hub radius: 349.869 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 50 mm
- Root stagger: 53.309 deg
- Tip stagger: 58.232 deg

## 2026-06-13 20:00:43 -05:00 - TurboForge_Option_B_Compressor_32StageRotorStatorStack_V01 - Failed

- Result: failure
- Total elapsed: 268766.702 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\stack-assembly\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.666 ms
- Parse build request: 26.357 ms
- Validate request: 5.919 ms
- Connect to SolidWorks: 38.918 ms
- Resolve output paths: 0.622 ms
- Build 32-stage compressor rotor/stator stack assembly: 268686.883 ms

### Warnings

- Compressor stack assembly mode selected; dovetail socket fit checks are intentionally bypassed for integrated blisk rotor rows.
- Solidity estimate is 1.34. Looks reasonable for first-pass geometry.
- Stage 01 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 01 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 01 rotor/stator row parts saved for stack assembly.
- Stage 02 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 02 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 02 rotor/stator row parts saved for stack assembly.
- Stage 03 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 03 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 03 rotor/stator row parts saved for stack assembly.
- Stage 04 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 04 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 04 rotor/stator row parts saved for stack assembly.
- Stage 05 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 05 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 05 rotor/stator row parts saved for stack assembly.
- Stage 06 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 06 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 06 rotor/stator row parts saved for stack assembly.
- Stage 07 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 07 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 07 rotor/stator row parts saved for stack assembly.
- Stage 08 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 08 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 08 rotor/stator row parts saved for stack assembly.
- Stage 09 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 09 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 09 rotor/stator row parts saved for stack assembly.
- Stage 10 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 10 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 10 rotor/stator row parts saved for stack assembly.
- Stage 11 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 11 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 11 rotor/stator row parts saved for stack assembly.
- Stage 12 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 12 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 12 rotor/stator row parts saved for stack assembly.
- Stage 13 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 13 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 13 rotor/stator row parts saved for stack assembly.
- Stage 14 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 14 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 14 rotor/stator row parts saved for stack assembly.
- Stage 15 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 15 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 15 rotor/stator row parts saved for stack assembly.
- Stage 16 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 16 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 16 rotor/stator row parts saved for stack assembly.
- Stage 17 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 17 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 17 rotor/stator row parts saved for stack assembly.
- Stage 18 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 18 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 18 rotor/stator row parts saved for stack assembly.
- Stage 19 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 19 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 19 rotor/stator row parts saved for stack assembly.
- Stage 20 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 20 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 20 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=363.306 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Integrated blisk hub disk was created as part of a multi-body row (65 bodies) because SolidWorks did not merge all copied blade bodies into one solid.
- Stage 21 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 21 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 21 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=363.945 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Integrated blisk hub disk was created as part of a multi-body row (65 bodies) because SolidWorks did not merge all copied blade bodies into one solid.
- Stage 22 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 22 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 22 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=364.581 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Integrated blisk hub disk was created as part of a multi-body row (65 bodies) because SolidWorks did not merge all copied blade bodies into one solid.
- Stage 23 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 23 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 23 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=365.212 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.

### Errors

- The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))

### Output Paths

- Native part: not generated
- Rotor part: not generated
- Blade part: not generated
- Assembly: not generated
- Parasolid: not generated
- STL: not generated
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: not generated

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: compressor_stack_assembly
- Blade count: 64
- Hub radius: 349.869 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 50 mm
- Root stagger: 53.309 deg
- Tip stagger: 58.232 deg

## 2026-06-13 20:15:19 -05:00 - TurboForge_Option_B_Compressor_32StageRotorStatorStack_V01 - Failed

- Result: failure
- Total elapsed: 821700.192 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\stack-assembly\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.896 ms
- Parse build request: 26.731 ms
- Validate request: 6.038 ms
- Connect to SolidWorks: 7869.635 ms
- Resolve output paths: 0.83 ms
- Build 32-stage compressor rotor/stator stack assembly: 813788.635 ms

### Warnings

- Compressor stack assembly mode selected; dovetail socket fit checks are intentionally bypassed for integrated blisk rotor rows.
- Solidity estimate is 1.34. Looks reasonable for first-pass geometry.
- Stage 01 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 01 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 01 rotor/stator row parts saved for stack assembly.
- Stage 02 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 02 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 02 rotor/stator row parts saved for stack assembly.
- Stage 03 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 03 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 03 rotor/stator row parts saved for stack assembly.
- Stage 04 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 04 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 04 rotor/stator row parts saved for stack assembly.
- Stage 05 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 05 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 05 rotor/stator row parts saved for stack assembly.
- Stage 06 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 06 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 06 rotor/stator row parts saved for stack assembly.
- Stage 07 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 07 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 07 rotor/stator row parts saved for stack assembly.
- Stage 08 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 08 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 08 rotor/stator row parts saved for stack assembly.
- Stage 09 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 09 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 09 rotor/stator row parts saved for stack assembly.
- Stage 10 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 10 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 10 rotor/stator row parts saved for stack assembly.
- Stage 11 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 11 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 11 rotor/stator row parts saved for stack assembly.
- Stage 12 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 12 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 12 rotor/stator row parts saved for stack assembly.
- Stage 13 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 13 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 13 rotor/stator row parts saved for stack assembly.
- Stage 14 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 14 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 14 rotor/stator row parts saved for stack assembly.
- Stage 15 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 15 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 15 rotor/stator row parts saved for stack assembly.
- Stage 16 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 16 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 16 rotor/stator row parts saved for stack assembly.
- Stage 17 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 17 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 17 rotor/stator row parts saved for stack assembly.
- Stage 18 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 18 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 18 rotor/stator row parts saved for stack assembly.
- Stage 19 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 19 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 19 rotor/stator row parts saved for stack assembly.
- Stage 20 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 20 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 20 rotor/stator row parts saved for stack assembly.
- Stage 21 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 21 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 21 rotor/stator row parts saved for stack assembly.
- Stage 22 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 22 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 22 rotor/stator row parts saved for stack assembly.
- Stage 23 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 23 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 23 rotor/stator row parts saved for stack assembly.
- Stage 24 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 24 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 24 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 24 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=365.838 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 25 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 25 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 25 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=366.459 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 26 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 26 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 26 rotor/stator row parts saved for stack assembly.
- Blade root fillet skipped: SolidWorks COM member 'FeatureFillet3' returned null.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=367.076 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 27 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 27 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 27 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=367.687 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 28 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 28 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 28 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=368.293 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Integrated blisk hub disk was created as part of a multi-body row (65 bodies) because SolidWorks did not merge all copied blade bodies into one solid.
- Stage 29 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 29 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 29 rotor/stator row parts saved for stack assembly.
- Blade root fillet skipped: SolidWorks COM member 'FeatureFillet3' returned null.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=368.895 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 30 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 30 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 30 rotor/stator row parts saved for stack assembly.
- Blade root fillet skipped: SolidWorks COM member 'FeatureFillet3' returned null.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=369.49 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 31 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 31 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 31 rotor/stator row parts saved for stack assembly.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=370.081 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 32 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 32 stator row created as a lofted seed vane copied around 66 positions plus an outer casing band.
- Stage 32 rotor/stator row parts saved for stack assembly.

### Errors

- Could not insert COMP_STAGE_24_ROTOR_ROW component 'C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_32StageRotorStatorStack_V01\rotor rows\COMP_STAGE_24_INTEGRATED_BLISK.SLDPRT'. AddComponent5: SolidWorks returned null.; AddComponent4: SolidWorks returned null.; AddComponent3: Unknown name. (0x80020006 (DISP_E_UNKNOWNNAME)); AddComponent: SolidWorks returned false.

### Output Paths

- Native part: not generated
- Rotor part: not generated
- Blade part: not generated
- Assembly: not generated
- Parasolid: not generated
- STL: not generated
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: not generated

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: compressor_stack_assembly
- Blade count: 64
- Hub radius: 349.869 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 50 mm
- Root stagger: 53.309 deg
- Tip stagger: 58.232 deg

## 2026-06-13 20:19:01 -05:00 - TurboForge_Option_B_Compressor_32StageRotorStatorStack_V01 - Failed

- Result: failure
- Total elapsed: 144782.168 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\stack-assembly\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.605 ms
- Parse build request: 26.058 ms
- Validate request: 5.816 ms
- Connect to SolidWorks: 182.494 ms
- Resolve output paths: 0.601 ms
- Build 32-stage compressor rotor/stator stack assembly: 144559.233 ms

### Warnings

- Compressor stack assembly mode selected; dovetail socket fit checks are intentionally bypassed for integrated blisk rotor rows.
- Solidity estimate is 1.34. Looks reasonable for first-pass geometry.
- Stage 01 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 01 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 01 rotor/stator row parts saved for stack assembly.
- Stage 02 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 02 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 02 rotor/stator row parts saved for stack assembly.
- Stage 03 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 03 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 03 rotor/stator row parts saved for stack assembly.
- Stage 04 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 04 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 04 rotor/stator row parts saved for stack assembly.
- Stage 05 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 05 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 05 rotor/stator row parts saved for stack assembly.
- Stage 06 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 06 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 06 rotor/stator row parts saved for stack assembly.
- Stage 07 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 07 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 07 rotor/stator row parts saved for stack assembly.
- Stage 08 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 08 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 08 rotor/stator row parts saved for stack assembly.
- Stage 09 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 09 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 09 rotor/stator row parts saved for stack assembly.
- Stage 10 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 10 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 10 rotor/stator row parts saved for stack assembly.
- Stage 11 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 11 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 11 rotor/stator row parts saved for stack assembly.
- Stage 12 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 12 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 12 rotor/stator row parts saved for stack assembly.
- Stage 13 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 13 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 13 rotor/stator row parts saved for stack assembly.
- Stage 14 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 14 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 14 rotor/stator row parts saved for stack assembly.
- Stage 15 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 15 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 15 rotor/stator row parts saved for stack assembly.
- Stage 16 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 16 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 16 rotor/stator row parts saved for stack assembly.
- Stage 17 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 17 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 17 rotor/stator row parts saved for stack assembly.
- Stage 18 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 18 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 18 rotor/stator row parts saved for stack assembly.
- Stage 19 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 19 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 19 rotor/stator row parts saved for stack assembly.
- Stage 20 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 20 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 20 rotor/stator row parts saved for stack assembly.
- Stage 21 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 21 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 21 rotor/stator row parts saved for stack assembly.
- Stage 22 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 22 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 22 rotor/stator row parts saved for stack assembly.
- Stage 23 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 23 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 23 rotor/stator row parts saved for stack assembly.
- Stage 24 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 24 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 24 rotor/stator row parts saved for stack assembly.
- Stage 25 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 25 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 25 rotor/stator row parts saved for stack assembly.
- Stage 26 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 26 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 26 rotor/stator row parts saved for stack assembly.
- Stage 27 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 27 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 27 rotor/stator row parts saved for stack assembly.
- Stage 28 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 28 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 28 rotor/stator row parts saved for stack assembly.
- Stage 29 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 29 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 29 rotor/stator row parts saved for stack assembly.
- Stage 30 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 30 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 30 rotor/stator row parts saved for stack assembly.
- Stage 31 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 31 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 31 rotor/stator row parts saved for stack assembly.
- Stage 32 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 32 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 32 rotor/stator row parts saved for stack assembly.

### Errors

- Could not insert COMP_STAGE_24_ROTOR_ROW component 'C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_32StageRotorStatorStack_V01\rotor rows\COMP_STAGE_24_INTEGRATED_BLISK.SLDPRT'.

### Output Paths

- Native part: not generated
- Rotor part: not generated
- Blade part: not generated
- Assembly: not generated
- Parasolid: not generated
- STL: not generated
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: not generated

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: compressor_stack_assembly
- Blade count: 64
- Hub radius: 349.869 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 50 mm
- Root stagger: 53.309 deg
- Tip stagger: 58.232 deg

## 2026-06-13 20:24:10 -05:00 - TurboForge_Option_B_Compressor_32StageRotorStatorStack_V01 - Failed

- Result: failure
- Total elapsed: 207712.479 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\stack-assembly\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.716 ms
- Parse build request: 26.345 ms
- Validate request: 5.822 ms
- Connect to SolidWorks: 179.068 ms
- Resolve output paths: 0.625 ms
- Build 32-stage compressor rotor/stator stack assembly: 207492.482 ms

### Warnings

- Compressor stack assembly mode selected; dovetail socket fit checks are intentionally bypassed for integrated blisk rotor rows.
- Solidity estimate is 1.34. Looks reasonable for first-pass geometry.
- Stage 01 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 01 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 01 rotor/stator row parts saved for stack assembly.
- Stage 02 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 02 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 02 rotor/stator row parts saved for stack assembly.
- Stage 03 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 03 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 03 rotor/stator row parts saved for stack assembly.
- Stage 04 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 04 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 04 rotor/stator row parts saved for stack assembly.
- Stage 05 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 05 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 05 rotor/stator row parts saved for stack assembly.
- Stage 06 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 06 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 06 rotor/stator row parts saved for stack assembly.
- Stage 07 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 07 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 07 rotor/stator row parts saved for stack assembly.
- Stage 08 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 08 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 08 rotor/stator row parts saved for stack assembly.
- Stage 09 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 09 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 09 rotor/stator row parts saved for stack assembly.
- Stage 10 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 10 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 10 rotor/stator row parts saved for stack assembly.
- Stage 11 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 11 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 11 rotor/stator row parts saved for stack assembly.
- Stage 12 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 12 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 12 rotor/stator row parts saved for stack assembly.
- Stage 13 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 13 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 13 rotor/stator row parts saved for stack assembly.
- Stage 14 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 14 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 14 rotor/stator row parts saved for stack assembly.
- Stage 15 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 15 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 15 rotor/stator row parts saved for stack assembly.
- Stage 16 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 16 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 16 rotor/stator row parts saved for stack assembly.
- Stage 17 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 17 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 17 rotor/stator row parts saved for stack assembly.
- Stage 18 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 18 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 18 rotor/stator row parts saved for stack assembly.
- Stage 19 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 19 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 19 rotor/stator row parts saved for stack assembly.
- Stage 20 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 20 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 20 rotor/stator row parts saved for stack assembly.
- Stage 21 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 21 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 21 rotor/stator row parts saved for stack assembly.
- Stage 22 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 22 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 22 rotor/stator row parts saved for stack assembly.
- Stage 23 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 23 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 23 rotor/stator row parts saved for stack assembly.
- Stage 24 integrated blisk rotor row file exists but is empty or incomplete; rebuilding it.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=365.212 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 24 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 24 rotor/stator row parts saved for stack assembly.
- Stage 25 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 25 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 25 rotor/stator row parts saved for stack assembly.
- Stage 26 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 26 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 26 rotor/stator row parts saved for stack assembly.
- Stage 27 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 27 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 27 rotor/stator row parts saved for stack assembly.
- Stage 28 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 28 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 28 rotor/stator row parts saved for stack assembly.
- Stage 29 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 29 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 29 rotor/stator row parts saved for stack assembly.
- Stage 30 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 30 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 30 rotor/stator row parts saved for stack assembly.
- Stage 31 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 31 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 31 rotor/stator row parts saved for stack assembly.
- Stage 32 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 32 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 32 rotor/stator row parts saved for stack assembly.
- Compressor stack assembly could not silently reopen COMP_STAGE_25_STATOR_ROW; using active SolidWorks session copy if available: The remote procedure call failed. (0x800706BE)

### Errors

- Could not insert COMP_STAGE_25_STATOR_ROW component 'C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_32StageRotorStatorStack_V01\stator rows\COMP_STAGE_25_STATOR_ROW.SLDPRT'.

### Output Paths

- Native part: not generated
- Rotor part: not generated
- Blade part: not generated
- Assembly: not generated
- Parasolid: not generated
- STL: not generated
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: not generated

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: compressor_stack_assembly
- Blade count: 64
- Hub radius: 349.869 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 50 mm
- Root stagger: 53.309 deg
- Tip stagger: 58.232 deg

## 2026-06-13 20:31:26 -05:00 - TurboForge_Option_B_Compressor_32StageRotorStatorStack_V01 - Failed

- Result: failure
- Total elapsed: 332622.224 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\stack-assembly\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.739 ms
- Parse build request: 26.645 ms
- Validate request: 5.905 ms
- Connect to SolidWorks: 3141.324 ms
- Resolve output paths: 0.663 ms
- Build 32-stage compressor rotor/stator stack assembly: 329439.614 ms

### Warnings

- Compressor stack assembly mode selected; dovetail socket fit checks are intentionally bypassed for integrated blisk rotor rows.
- Solidity estimate is 1.34. Looks reasonable for first-pass geometry.
- Stage 01 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 01 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 01 rotor/stator row parts saved for stack assembly.
- Stage 02 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 02 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 02 rotor/stator row parts saved for stack assembly.
- Stage 03 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 03 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 03 rotor/stator row parts saved for stack assembly.
- Stage 04 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 04 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 04 rotor/stator row parts saved for stack assembly.
- Stage 05 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 05 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 05 rotor/stator row parts saved for stack assembly.
- Stage 06 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 06 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 06 rotor/stator row parts saved for stack assembly.
- Stage 07 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 07 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 07 rotor/stator row parts saved for stack assembly.
- Stage 08 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 08 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 08 rotor/stator row parts saved for stack assembly.
- Stage 09 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 09 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 09 rotor/stator row parts saved for stack assembly.
- Stage 10 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 10 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 10 rotor/stator row parts saved for stack assembly.
- Stage 11 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 11 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 11 rotor/stator row parts saved for stack assembly.
- Stage 12 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 12 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 12 rotor/stator row parts saved for stack assembly.
- Stage 13 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 13 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 13 rotor/stator row parts saved for stack assembly.
- Stage 14 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 14 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 14 rotor/stator row parts saved for stack assembly.
- Stage 15 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 15 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 15 rotor/stator row parts saved for stack assembly.
- Stage 16 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 16 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 16 rotor/stator row parts saved for stack assembly.
- Stage 17 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 17 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 17 rotor/stator row parts saved for stack assembly.
- Stage 18 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 18 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 18 rotor/stator row parts saved for stack assembly.
- Stage 19 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 19 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 19 rotor/stator row parts saved for stack assembly.
- Stage 20 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 20 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 20 rotor/stator row parts saved for stack assembly.
- Stage 21 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 21 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 21 rotor/stator row parts saved for stack assembly.
- Stage 22 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 22 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 22 rotor/stator row parts saved for stack assembly.
- Stage 23 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 23 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 23 rotor/stator row parts saved for stack assembly.
- Stage 24 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 24 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 24 rotor/stator row parts saved for stack assembly.
- Stage 25 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 25 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 25 rotor/stator row parts saved for stack assembly.
- Stage 26 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 26 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 26 rotor/stator row parts saved for stack assembly.
- Stage 27 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 27 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 27 rotor/stator row parts saved for stack assembly.
- Stage 28 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 28 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 28 rotor/stator row parts saved for stack assembly.
- Stage 29 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 29 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 29 rotor/stator row parts saved for stack assembly.
- Stage 30 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 30 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 30 rotor/stator row parts saved for stack assembly.
- Stage 31 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 31 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 31 rotor/stator row parts saved for stack assembly.
- Stage 32 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 32 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 32 rotor/stator row parts saved for stack assembly.
- Compressor stage module 01-08 saved with 16 row component(s).
- Compressor stage module 09-16 saved with 16 row component(s).
- Compressor stage module 17-24 saved with 16 row component(s).
- Compressor stage module 25-32 saved with 16 row component(s).

### Errors

- Could not insert COMPRESSOR_STAGE_MODULE_01 component 'C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_32StageRotorStatorStack_V01\stage modules\COMPRESSOR_OPTION_B_STAGE_01_08_ROTOR_STATOR_MODULE.SLDASM'.

### Output Paths

- Native part: not generated
- Rotor part: not generated
- Blade part: not generated
- Assembly: not generated
- Parasolid: not generated
- STL: not generated
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: not generated

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: compressor_stack_assembly
- Blade count: 64
- Hub radius: 349.869 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 50 mm
- Root stagger: 53.309 deg
- Tip stagger: 58.232 deg

## 2026-06-13 20:36:52 -05:00 - TurboForge_Option_B_Compressor_32StageRotorStatorStack_V01 - Succeeded

- Result: success
- Total elapsed: 256184.395 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\stack-assembly\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.435 ms
- Parse build request: 30.818 ms
- Validate request: 6.349 ms
- Connect to SolidWorks: 60.664 ms
- Resolve output paths: 0.618 ms
- Build 32-stage compressor rotor/stator stack assembly: 256074.187 ms
- Write design justification: 1.815 ms
- Write CAD validation report: 1.98 ms

### Warnings

- Compressor stack assembly mode selected; dovetail socket fit checks are intentionally bypassed for integrated blisk rotor rows.
- Solidity estimate is 1.34. Looks reasonable for first-pass geometry.
- Stage 01 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 01 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 01 rotor/stator row parts saved for stack assembly.
- Stage 02 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 02 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 02 rotor/stator row parts saved for stack assembly.
- Stage 03 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 03 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 03 rotor/stator row parts saved for stack assembly.
- Stage 04 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 04 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 04 rotor/stator row parts saved for stack assembly.
- Stage 05 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 05 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 05 rotor/stator row parts saved for stack assembly.
- Stage 06 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 06 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 06 rotor/stator row parts saved for stack assembly.
- Stage 07 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 07 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 07 rotor/stator row parts saved for stack assembly.
- Stage 08 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 08 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 08 rotor/stator row parts saved for stack assembly.
- Stage 09 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 09 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 09 rotor/stator row parts saved for stack assembly.
- Stage 10 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 10 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 10 rotor/stator row parts saved for stack assembly.
- Stage 11 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 11 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 11 rotor/stator row parts saved for stack assembly.
- Stage 12 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 12 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 12 rotor/stator row parts saved for stack assembly.
- Stage 13 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 13 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 13 rotor/stator row parts saved for stack assembly.
- Stage 14 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 14 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 14 rotor/stator row parts saved for stack assembly.
- Stage 15 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 15 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 15 rotor/stator row parts saved for stack assembly.
- Stage 16 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 16 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 16 rotor/stator row parts saved for stack assembly.
- Stage 17 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 17 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 17 rotor/stator row parts saved for stack assembly.
- Stage 18 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 18 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 18 rotor/stator row parts saved for stack assembly.
- Stage 19 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 19 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 19 rotor/stator row parts saved for stack assembly.
- Stage 20 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 20 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 20 rotor/stator row parts saved for stack assembly.
- Stage 21 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 21 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 21 rotor/stator row parts saved for stack assembly.
- Stage 22 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 22 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 22 rotor/stator row parts saved for stack assembly.
- Stage 23 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 23 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 23 rotor/stator row parts saved for stack assembly.
- Stage 24 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 24 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 24 rotor/stator row parts saved for stack assembly.
- Stage 25 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 25 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 25 rotor/stator row parts saved for stack assembly.
- Stage 26 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 26 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 26 rotor/stator row parts saved for stack assembly.
- Stage 27 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 27 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 27 rotor/stator row parts saved for stack assembly.
- Stage 28 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 28 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 28 rotor/stator row parts saved for stack assembly.
- Stage 29 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 29 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 29 rotor/stator row parts saved for stack assembly.
- Stage 30 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 30 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 30 rotor/stator row parts saved for stack assembly.
- Stage 31 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 31 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 31 rotor/stator row parts saved for stack assembly.
- Stage 32 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 32 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 32 rotor/stator row parts saved for stack assembly.
- Compressor stage module 01-08 already exists; reusing saved subassembly.
- Compressor stage module 09-16 already exists; reusing saved subassembly.
- Compressor stage module 17-24 already exists; reusing saved subassembly.
- Compressor stage module 25-32 already exists; reusing saved subassembly.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))
- Compressor stack assembly inserted 4 stage-module subassembly component(s) containing 32 rotor row part(s) and 32 lofted stator row part(s).

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_32StageRotorStatorStack_V01\COMPRESSOR_OPTION_B_32_STAGE_ROTOR_STATOR_STACK.SLDASM`
- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_32StageRotorStatorStack_V01\rotor rows\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Blade part: not generated
- Assembly: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_32StageRotorStatorStack_V01\COMPRESSOR_OPTION_B_32_STAGE_ROTOR_STATOR_STACK.SLDASM`
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_32StageRotorStatorStack_V01\COMPRESSOR_OPTION_B_32_STAGE_ROTOR_STATOR_STACK.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Compressor_32StageRotorStatorStack_V01\COMPRESSOR_OPTION_B_32_STAGE_ROTOR_STATOR_STACK.stl`
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_32StageRotorStatorStack_V01_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_32StageRotorStatorStack_V01_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: compressor_stack_assembly
- Blade count: 64
- Hub radius: 349.869 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 50 mm
- Root stagger: 53.309 deg
- Tip stagger: 58.232 deg

## 2026-06-14 09:26:15 -05:00 - TurboForge_Option_B_Compressor_PhysicalModule_Stages01_04_V01 - Failed

- Result: failure
- Total elapsed: 262858.682 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\stack-assembly\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.113 ms
- Parse build request: 38.437 ms
- Validate request: 10.307 ms
- Connect to SolidWorks: 18.299 ms
- Resolve output paths: 1.613 ms
- Build 32-stage compressor rotor/stator stack assembly: 262782.618 ms

### Warnings

- Integrated root fillet maturity is 'experimental'; root fillets will be skipped during full stack rollout.
- Stage 01 physical axial gap check: rotor-to-stator=15 mm, required=15 mm.
- Stage 02 physical axial gap check: rotor-to-stator=15 mm, required=15 mm.
- Stage 03 physical axial gap check: rotor-to-stator=15 mm, required=15 mm.
- Stage 04 physical axial gap check: rotor-to-stator=15 mm, required=15 mm.
- Physical assembly representative module validation enabled for stages 01-04; full 32-stage physical rollout remains blocked until this module is reviewed.
- Compressor stack assembly mode selected; dovetail socket fit checks are intentionally bypassed for integrated blisk rotor rows.
- Solidity estimate is 1.34. Looks reasonable for first-pass geometry.
- Compressor stack rollout representative geometry stages: 01, 04.
- Stage 01 representative envelope check: rotor span=62.631 mm, stator span=63.631 mm, stator tip/casing inner=415/415 mm.
- Stage 04 representative envelope check: rotor span=60.576 mm, stator span=61.576 mm, stator tip/casing inner=415/415 mm.
- Integrated blisk root fillet skipped because blade.root_fillet_mm is 0; no hidden default fillet is applied during rollout.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=349.869 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 01 stator vane tips terminate at the support ring inner radius; support ring is added after vane copying so it is not patterned with the vanes.
- Stage 01 stator support ring axial depth increased from 38 mm to 48.186 mm to contain the lofted vane axial envelope.
- Stage 01 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 01 stator inner shroud added after vane copying: inner/outer radius 275/349.869 mm.
- Stage 01 stator body-role check passed: blade-only vane bodies were generated before the separately-added support ring and inner shroud (68 solid bodies).
- Stage 01 stator row created as blade-only lofted vane copies plus a separately-added outer support ring.
- Stage 01 rotor/stator row parts saved for stack assembly.
- Integrated blisk root fillet skipped because blade.root_fillet_mm is 0; no hidden default fillet is applied during rollout.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=350.553 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 02 stator vane tips terminate at the support ring inner radius; support ring is added after vane copying so it is not patterned with the vanes.
- Stage 02 stator support ring axial depth increased from 38 mm to 48.173 mm to contain the lofted vane axial envelope.
- Stage 02 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 02 stator inner shroud added after vane copying: inner/outer radius 275/350.553 mm.
- Stage 02 stator body-role check passed: blade-only vane bodies were generated before the separately-added support ring and inner shroud (68 solid bodies).
- Stage 02 stator row created as blade-only lofted vane copies plus a separately-added outer support ring.
- Stage 02 rotor/stator row parts saved for stack assembly.
- Integrated blisk root fillet skipped because blade.root_fillet_mm is 0; no hidden default fillet is applied during rollout.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=351.238 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 03 stator vane tips terminate at the support ring inner radius; support ring is added after vane copying so it is not patterned with the vanes.
- Stage 03 stator support ring axial depth increased from 38 mm to 48.16 mm to contain the lofted vane axial envelope.
- Stage 03 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 03 stator inner shroud added after vane copying: inner/outer radius 275/351.238 mm.
- Stage 03 stator body-role check passed: blade-only vane bodies were generated before the separately-added support ring and inner shroud (68 solid bodies).
- Stage 03 stator row created as blade-only lofted vane copies plus a separately-added outer support ring.
- Stage 03 rotor/stator row parts saved for stack assembly.
- Integrated blisk root fillet skipped because blade.root_fillet_mm is 0; no hidden default fillet is applied during rollout.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=351.924 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=412.5 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- Stage 04 stator vane tips terminate at the support ring inner radius; support ring is added after vane copying so it is not patterned with the vanes.
- Stage 04 stator support ring axial depth increased from 38 mm to 48.147 mm to contain the lofted vane axial envelope.
- Stage 04 lofted stator vane copied-body pattern created 66 vane bodies including the seed body.
- Stage 04 stator inner shroud added after vane copying: inner/outer radius 275/351.924 mm.
- Stage 04 stator body-role check passed: blade-only vane bodies were generated before the separately-added support ring and inner shroud (68 solid bodies).
- Stage 04 stator row created as blade-only lofted vane copies plus a separately-added outer support ring.
- Stage 04 rotor/stator row parts saved for stack assembly.

### Errors

- Physical assembly placeholder part build failed for stages 01-04: SolidWorks COM member 'FeatureExtrusion2' returned null.

### Output Paths

- Native part: not generated
- Rotor part: not generated
- Blade part: not generated
- Assembly: not generated
- Parasolid: not generated
- STL: not generated
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: not generated

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: compressor_stack_assembly
- Blade count: 64
- Hub radius: 349.869 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 50 mm
- Root stagger: 53.309 deg
- Tip stagger: 58.232 deg

## 2026-06-14 09:27:59 -05:00 - TurboForge_Option_B_Compressor_PhysicalModule_Stages01_04_V01 - Succeeded

- Result: success
- Total elapsed: 62936.203 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\stack-assembly\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 5.845 ms
- Parse build request: 37.374 ms
- Validate request: 9.934 ms
- Connect to SolidWorks: 35.872 ms
- Resolve output paths: 0.969 ms
- Build 32-stage compressor rotor/stator stack assembly: 62840.567 ms
- Write design justification: 1.823 ms
- Write CAD validation report: 2.162 ms

### Warnings

- Integrated root fillet maturity is 'experimental'; root fillets will be skipped during full stack rollout.
- Stage 01 physical axial gap check: rotor-to-stator=15 mm, required=15 mm.
- Stage 02 physical axial gap check: rotor-to-stator=15 mm, required=15 mm.
- Stage 03 physical axial gap check: rotor-to-stator=15 mm, required=15 mm.
- Stage 04 physical axial gap check: rotor-to-stator=15 mm, required=15 mm.
- Physical assembly representative module validation enabled for stages 01-04; full 32-stage physical rollout remains blocked until this module is reviewed.
- Compressor stack assembly mode selected; dovetail socket fit checks are intentionally bypassed for integrated blisk rotor rows.
- Solidity estimate is 1.34. Looks reasonable for first-pass geometry.
- Compressor stack rollout representative geometry stages: 01, 04.
- Stage 01 representative envelope check: rotor span=62.631 mm, stator span=63.631 mm, stator tip/casing inner=415/415 mm.
- Stage 04 representative envelope check: rotor span=60.576 mm, stator span=61.576 mm, stator tip/casing inner=415/415 mm.
- Stage 01 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 01 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 01 rotor/stator row parts saved for stack assembly.
- Stage 02 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 02 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 02 rotor/stator row parts saved for stack assembly.
- Stage 03 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 03 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 03 rotor/stator row parts saved for stack assembly.
- Stage 04 integrated blisk rotor row already exists; reusing saved row part for stack assembly.
- Stage 04 lofted stator row already exists; reusing saved row part for stack assembly.
- Stage 04 rotor/stator row parts saved for stack assembly.
- PHYSICAL_FRONT_CASING_SPLIT_SERVICE_MARKER casing/service marker placeholder was skipped after SolidWorks failed to create its extrusion: SolidWorks COM member 'FeatureExtrusion2' returned null.
- PHYSICAL_REAR_CASING_SPLIT_SERVICE_MARKER casing/service marker placeholder was skipped after SolidWorks failed to create its extrusion: SolidWorks COM member 'FeatureExtrusion2' returned null.
- Physical assembly placeholder module created for stages 01-04: central torque path, module pilots, face-coupling placeholders, stator carriers, seal lands, stationary seals, and casing/service markers.
- Physical assembly curvic/Hirth coupling, split casing, seal teeth, brush/honeycomb details, and interference validation remain placeholders only.
- Compressor stage module 01-04 saved with 8 row component(s) and 1 physical assembly placeholder component(s).
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))
- Compressor stack assembly inserted 1 stage-module subassembly component(s) containing 4 rotor row part(s), 4 lofted stator row part(s), and 1 physical assembly placeholder part(s).

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_PhysicalModule_Stages01_04_V01\COMPRESSOR_OPTION_B_STAGE_01_04_PHYSICAL_ASSEMBLY_MODULE.SLDASM`
- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_PhysicalModule_Stages01_04_V01\rotor rows\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Blade part: not generated
- Assembly: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_PhysicalModule_Stages01_04_V01\COMPRESSOR_OPTION_B_STAGE_01_04_PHYSICAL_ASSEMBLY_MODULE.SLDASM`
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Option_B_Compressor_PhysicalModule_Stages01_04_V01\COMPRESSOR_OPTION_B_STAGE_01_04_PHYSICAL_ASSEMBLY_MODULE.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Option_B_Compressor_PhysicalModule_Stages01_04_V01\COMPRESSOR_OPTION_B_STAGE_01_04_PHYSICAL_ASSEMBLY_MODULE.stl`
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_PhysicalModule_Stages01_04_V01_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Option_B_Compressor_PhysicalModule_Stages01_04_V01_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: compressor_stack_assembly
- Blade count: 64
- Hub radius: 349.869 mm
- Tip radius: 412.5 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 50 mm
- Root stagger: 53.309 deg
- Tip stagger: 58.232 deg

## 2026-06-14 16:58:46 -05:00 - TurboForge_Cassette_Compressor_Stage_01_IntegratedBlisk_MassProbe_V01 - Succeeded

- Result: success
- Total elapsed: 39558.365 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\cassette-stage-01\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.041 ms
- Parse build request: 24.607 ms
- Validate request: 4.805 ms
- Connect to SolidWorks: 15.968 ms
- Resolve output paths: 1.876 ms
- Create rotor part document: 490.131 ms
- Build integrated blisk single part: 30270.986 ms
- Save full-scale integrated blisk aero part: 1336.432 ms
- Export full-scale integrated blisk Parasolid: 46.178 ms
- Export full-scale integrated blisk STL: 736.742 ms
- Create separate 3D printer prep part: 4490.502 ms
- Create 1/10 printer integrated blisk part: 765.73 ms
- Save 1/10 printer integrated blisk part: 725.826 ms
- Export 1/10 printer integrated blisk STL: 635.333 ms
- Write design justification: 2.023 ms
- Write CAD validation report: 3.244 ms

### Warnings

- Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.
- Solidity estimate is 1.29. Looks reasonable for first-pass geometry.
- Integrated blisk root fillet skipped because blade.root_fillet_mm is 0; no hidden default fillet is applied during rollout.
- Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius=337.5 mm.
- Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius=450 mm.
- Circular body pattern selection attempt (body mark 4, axis mark 1): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 4, axis mark 1): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 4, axis mark 1): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 4, axis mark 1: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern selection attempt (body mark 1, axis mark 2): body selected=True, axis selected=True.
- Circular body pattern AccessSelections failed (body mark 1, axis mark 2): The server threw an exception. (0x80010105 (RPC_E_SERVERFAULT))
- Circular body pattern definition diagnostics (selection body mark 1, axis mark 2): pattern body count=0, axis type=-1.
- Circular body pattern via selected body/axis failed using body mark 1, axis mark 2: SolidWorks COM member 'CreateFeature' returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual line name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (manual sketch name, body mark 0, axis mark 0) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 4, axis mark 1) returned null.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0): body selected=True, axis selected=True.
- FeatureManager circular body pattern attempt (null axis name, body mark 0, axis mark 0) returned null.
- Circular body pattern definition diagnostics (variant object array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (dispatch-wrapper array): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using dispatch-wrapper array: SolidWorks COM member 'CreateFeature' returned null.
- Circular body pattern definition diagnostics (variant object array via property-put-ref): pattern body count=0, axis type=-1.
- Circular body pattern via feature-data API failed using variant object array via property-put-ref: SolidWorks COM member 'CreateFeature' returned null.
- Copied body blade pattern fallback created 64 blade bodies including the seed body.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))
- 3D printer prep copied 1 full-scale aero solid body/bodies into a separate printer-prep document before cutting.
- 3D printer prep added an 8 mm build-plate flat cut at radius 459.53 mm from a plane offset 22.5 mm from Front Plane before scaling.
- 3D printer prep body-box after build-plate cut is 901.439 x 901.439 x 41.24 mm with Z range -22.5 to 18.74 mm.
- 3D printer prep created a separate 1/10 scale printer part from 1 prepared solid body/bodies.
- 3D printer scale verification maximum body-box span is 90.144 mm.

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_IntegratedBlisk_MassProbe_V01\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_IntegratedBlisk_MassProbe_V01\COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT`
- Blade part: not generated
- Assembly: not generated
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_IntegratedBlisk_MassProbe_V01\COMP_STAGE_01_INTEGRATED_BLISK.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Cassette_Compressor_Stage_01_IntegratedBlisk_MassProbe_V01\COMP_STAGE_01_INTEGRATED_BLISK.stl`
- 1/10 printer part: `C:\Software Dev\AutoWorks\project\current\3D printer CAD files\TurboForge_Cassette_Compressor_Stage_01_IntegratedBlisk_MassProbe_V01\COMP_STAGE_01_INTEGRATED_BLISK_1_10_PRINT.SLDPRT`
- 1/10 printer STL: `C:\Software Dev\AutoWorks\project\current\3D printer CAD files\TurboForge_Cassette_Compressor_Stage_01_IntegratedBlisk_MassProbe_V01\COMP_STAGE_01_INTEGRATED_BLISK_1_10_PRINT.stl`
- Design justification: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Cassette_Compressor_Stage_01_IntegratedBlisk_MassProbe_V01_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md`
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Cassette_Compressor_Stage_01_IntegratedBlisk_MassProbe_V01_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: integrated_blisk
- Blade count: 64
- Hub radius: 337.5 mm
- Tip radius: 450 mm
- Disk thickness: 45 mm
- Shaft bore radius: 125 mm
- Root chord: 50 mm
- Tip chord: 50 mm
- Root stagger: 53.3 deg
- Tip stagger: 58.2 deg

## 2026-06-14 17:36:53 -05:00 - TurboForge_Cassette_Compressor_Stage_01_MotorSection_V01 - Succeeded

- Result: success
- Total elapsed: 8940.027 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\cassette-stage-01\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 5.755 ms
- Parse build request: 22.658 ms
- Validate request: 4.951 ms
- Connect to SolidWorks: 41.314 ms
- Resolve output paths: 1.5 ms
- Build cassette motor rotor/stator section: 8862.431 ms

### Warnings

- Cassette motor section CAD uses complete annular solids for the stator and rotor; coils, slots, bars, and laminations are not modeled in detail.
- Cassette motor section radial air gap placeholder is 2 mm.
- Cassette motor section mode selected; rotor blade and dovetail checks are not used for the simplified motor solids.
- Motor stator modeled as one complete annular solid from radius 110 mm to 195 mm over 95 mm axial length.
- Induction rotor modeled as complete annular solids: cage/back-iron/end-ring placeholder length 115 mm and retaining sleeve length 95 mm.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))
- Cassette motor section CAD generated simplified complete solids only: no coil-by-coil windings, no individual rotor bars, and no lamination sheets.
- Cassette motor section radial air gap placeholder is 2 mm.

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_MotorSection_V01\COMP_STAGE_01_CASSETTE_MOTOR_SECTION.SLDASM`
- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_MotorSection_V01\COMP_STAGE_01_INDUCTION_ROTOR_SECTION.SLDPRT`
- Motor rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_MotorSection_V01\COMP_STAGE_01_INDUCTION_ROTOR_SECTION.SLDPRT`
- Motor stator part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_MotorSection_V01\COMP_STAGE_01_MOTOR_STATOR_SECTION.SLDPRT`
- Blade part: not generated
- Assembly: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_MotorSection_V01\COMP_STAGE_01_CASSETTE_MOTOR_SECTION.SLDASM`
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_MotorSection_V01\COMP_STAGE_01_CASSETTE_MOTOR_SECTION.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Cassette_Compressor_Stage_01_MotorSection_V01\COMP_STAGE_01_CASSETTE_MOTOR_SECTION.stl`
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: not generated

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: cassette_motor_section
- Blade count: 54
- Hub radius: 420 mm
- Tip radius: 620 mm
- Disk thickness: 90 mm
- Shaft bore radius: 120 mm
- Root chord: 85 mm
- Tip chord: 62 mm
- Root stagger: 35 deg
- Tip stagger: 63 deg

## 2026-06-14 19:47:37 -05:00 - TurboForge_Cassette_Compressor_Stage_01_MotorSection_V01 - Failed

- Result: failure
- Total elapsed: 11960.036 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\cassette-stage-01\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.45 ms
- Parse build request: 24.843 ms
- Validate request: 5.439 ms
- Connect to SolidWorks: 69.601 ms
- Resolve output paths: 0.92 ms
- Build cassette motor rotor/stator section: 11851.456 ms

### Warnings

- Cassette motor section CAD uses 36 simplified stator teeth/slot-fill solids and 46 simplified squirrel-cage bars; individual wires and lamination sheets remain blocked.
- Cassette motor section radial air gap is 2 mm.
- Cassette motor section mode selected; rotor blade and dovetail checks are not used for the simplified motor solids.

### Errors

- SolidWorks COM member 'FeatureExtrusion2' returned null.

### Output Paths

- Native part: not generated
- Rotor part: not generated
- Motor rotor part: not generated
- Motor stator part: not generated
- Blade part: not generated
- Assembly: not generated
- Parasolid: not generated
- STL: not generated
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: not generated

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: cassette_motor_section
- Blade count: 54
- Hub radius: 420 mm
- Tip radius: 620 mm
- Disk thickness: 90 mm
- Shaft bore radius: 120 mm
- Root chord: 85 mm
- Tip chord: 62 mm
- Root stagger: 35 deg
- Tip stagger: 63 deg

## 2026-06-14 19:49:21 -05:00 - TurboForge_Cassette_Compressor_Stage_01_MotorSection_V01 - Failed

- Result: failure
- Total elapsed: 11385.626 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\cassette-stage-01\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 5.836 ms
- Parse build request: 24.46 ms
- Validate request: 5.484 ms
- Connect to SolidWorks: 39.857 ms
- Resolve output paths: 0.923 ms
- Build cassette motor rotor/stator section: 11307.741 ms

### Warnings

- Cassette motor section CAD uses 36 simplified stator teeth/slot-fill solids and 46 simplified squirrel-cage bars; individual wires and lamination sheets remain blocked.
- Cassette motor section radial air gap is 2 mm.
- Cassette motor section mode selected; rotor blade and dovetail checks are not used for the simplified motor solids.

### Errors

- SolidWorks COM member 'FeatureExtrusion2' returned null.

### Output Paths

- Native part: not generated
- Rotor part: not generated
- Motor rotor part: not generated
- Motor stator part: not generated
- Blade part: not generated
- Assembly: not generated
- Parasolid: not generated
- STL: not generated
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: not generated

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: cassette_motor_section
- Blade count: 54
- Hub radius: 420 mm
- Tip radius: 620 mm
- Disk thickness: 90 mm
- Shaft bore radius: 120 mm
- Root chord: 85 mm
- Tip chord: 62 mm
- Root stagger: 35 deg
- Tip stagger: 63 deg

## 2026-06-14 19:50:06 -05:00 - TurboForge_Cassette_Compressor_Stage_01_MotorSection_V01 - Failed

- Result: failure
- Total elapsed: 11430.207 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\cassette-stage-01\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 5.99 ms
- Parse build request: 24.545 ms
- Validate request: 6.187 ms
- Connect to SolidWorks: 37.946 ms
- Resolve output paths: 0.93 ms
- Build cassette motor rotor/stator section: 11353.285 ms

### Warnings

- Cassette motor section CAD uses 36 simplified stator teeth/slot-fill solids and 46 simplified squirrel-cage bars; individual wires and lamination sheets remain blocked.
- Cassette motor section radial air gap is 2 mm.
- Cassette motor section mode selected; rotor blade and dovetail checks are not used for the simplified motor solids.

### Errors

- SolidWorks COM member 'FeatureExtrusion2' returned null.

### Output Paths

- Native part: not generated
- Rotor part: not generated
- Motor rotor part: not generated
- Motor stator part: not generated
- Blade part: not generated
- Assembly: not generated
- Parasolid: not generated
- STL: not generated
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: not generated

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: cassette_motor_section
- Blade count: 54
- Hub radius: 420 mm
- Tip radius: 620 mm
- Disk thickness: 90 mm
- Shaft bore radius: 120 mm
- Root chord: 85 mm
- Tip chord: 62 mm
- Root stagger: 35 deg
- Tip stagger: 63 deg

## 2026-06-14 19:51:39 -05:00 - TurboForge_Cassette_Compressor_Stage_01_MotorSection_V01 - Failed

- Result: failure
- Total elapsed: 62442.033 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\cassette-stage-01\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 5.855 ms
- Parse build request: 24.17 ms
- Validate request: 5.443 ms
- Connect to SolidWorks: 38.48 ms
- Resolve output paths: 0.916 ms
- Build cassette motor rotor/stator section: 62365.775 ms

### Warnings

- Cassette motor section CAD uses 36 simplified stator teeth/slot-fill solids and 46 simplified squirrel-cage bars; individual wires and lamination sheets remain blocked.
- Cassette motor section radial air gap is 2 mm.
- Cassette motor section mode selected; rotor blade and dovetail checks are not used for the simplified motor solids.
- Motor stator modeled as yoke plus 36 simplified teeth and 36 solid slot-fill winding packs; no individual wires or laminations.

### Errors

- SolidWorks COM member 'FeatureExtrusion2' returned null.

### Output Paths

- Native part: not generated
- Rotor part: not generated
- Motor rotor part: not generated
- Motor stator part: not generated
- Blade part: not generated
- Assembly: not generated
- Parasolid: not generated
- STL: not generated
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: not generated

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: cassette_motor_section
- Blade count: 54
- Hub radius: 420 mm
- Tip radius: 620 mm
- Disk thickness: 90 mm
- Shaft bore radius: 120 mm
- Root chord: 85 mm
- Tip chord: 62 mm
- Root stagger: 35 deg
- Tip stagger: 63 deg

## 2026-06-14 19:53:50 -05:00 - TurboForge_Cassette_Compressor_Stage_01_MotorSection_V01 - Succeeded

- Result: success
- Total elapsed: 87262.055 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\cassette-stage-01\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 5.81 ms
- Parse build request: 24.34 ms
- Validate request: 5.402 ms
- Connect to SolidWorks: 37.696 ms
- Resolve output paths: 0.927 ms
- Build cassette motor rotor/stator section: 87186.428 ms

### Warnings

- Cassette motor section CAD uses 36 simplified stator teeth/slot-fill solids and 46 simplified squirrel-cage bars; individual wires and lamination sheets remain blocked.
- Cassette motor section radial air gap is 2 mm.
- Cassette motor section mode selected; rotor blade and dovetail checks are not used for the simplified motor solids.
- Motor stator modeled as yoke plus 36 simplified teeth and 36 solid slot-fill winding packs; no individual wires or laminations.
- SolidWorks skipped simplified motor sector 'INDUCTION_ROTOR_SQUIRREL_CAGE_BAR_20': SolidWorks COM member 'FeatureExtrusion2' returned null.
- SolidWorks skipped simplified motor sector 'INDUCTION_ROTOR_SQUIRREL_CAGE_BAR_21': SolidWorks COM member 'FeatureExtrusion2' returned null.
- SolidWorks skipped simplified motor sector 'INDUCTION_ROTOR_SQUIRREL_CAGE_BAR_42': SolidWorks COM member 'FeatureExtrusion2' returned null.
- Induction rotor modeled as 46 simplified squirrel-cage bars, end rings, rotor back iron, and retaining sleeve.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))
- Cassette motor section CAD generated simplified complete solids only: no coil-by-coil windings, no individual rotor bars, and no lamination sheets.
- Cassette motor section radial air gap placeholder is 2 mm.

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_MotorSection_V01\COMP_STAGE_01_CASSETTE_MOTOR_SECTION.SLDASM`
- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_MotorSection_V01\COMP_STAGE_01_INDUCTION_ROTOR_SECTION.SLDPRT`
- Motor rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_MotorSection_V01\COMP_STAGE_01_INDUCTION_ROTOR_SECTION.SLDPRT`
- Motor stator part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_MotorSection_V01\COMP_STAGE_01_MOTOR_STATOR_SECTION.SLDPRT`
- Blade part: not generated
- Assembly: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_MotorSection_V01\COMP_STAGE_01_CASSETTE_MOTOR_SECTION.SLDASM`
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_MotorSection_V01\COMP_STAGE_01_CASSETTE_MOTOR_SECTION.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Cassette_Compressor_Stage_01_MotorSection_V01\COMP_STAGE_01_CASSETTE_MOTOR_SECTION.stl`
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: not generated

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: cassette_motor_section
- Blade count: 54
- Hub radius: 420 mm
- Tip radius: 620 mm
- Disk thickness: 90 mm
- Shaft bore radius: 120 mm
- Root chord: 85 mm
- Tip chord: 62 mm
- Root stagger: 35 deg
- Tip stagger: 63 deg

## 2026-06-14 19:56:01 -05:00 - TurboForge_Cassette_Compressor_Stage_01_MotorSection_V01 - Succeeded

- Result: success
- Total elapsed: 89529.181 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\cassette-stage-01\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 5.852 ms
- Parse build request: 24.291 ms
- Validate request: 5.405 ms
- Connect to SolidWorks: 44.533 ms
- Resolve output paths: 0.922 ms
- Build cassette motor rotor/stator section: 89446.733 ms

### Warnings

- Cassette motor section CAD uses 36 simplified stator teeth/slot-fill solids and 46 simplified squirrel-cage bars; individual wires and lamination sheets remain blocked.
- Cassette motor section radial air gap is 2 mm.
- Cassette motor section mode selected; rotor blade and dovetail checks are not used for the simplified motor solids.
- Motor stator modeled as yoke plus 36 simplified teeth and 36 solid slot-fill winding packs; no individual wires or laminations.
- SolidWorks accepted narrowed retry for simplified motor sector 'INDUCTION_ROTOR_SQUIRREL_CAGE_BAR_20' after the first profile failed: SolidWorks COM member 'FeatureExtrusion2' returned null.
- SolidWorks accepted narrowed retry for simplified motor sector 'INDUCTION_ROTOR_SQUIRREL_CAGE_BAR_42' after the first profile failed: SolidWorks COM member 'FeatureExtrusion2' returned null.
- Induction rotor modeled as 46 simplified squirrel-cage bars, end rings, rotor back iron, and retaining sleeve.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))
- Cassette motor section CAD generated simplified topology solids: stator yoke, teeth, solid winding packs, rotor bars, end rings, back iron, and retaining sleeve. No individual wire turns or lamination sheets were modeled.
- Cassette motor section radial air gap is 2 mm.

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_MotorSection_V01\COMP_STAGE_01_CASSETTE_MOTOR_SECTION.SLDASM`
- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_MotorSection_V01\COMP_STAGE_01_INDUCTION_ROTOR_SECTION.SLDPRT`
- Motor rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_MotorSection_V01\COMP_STAGE_01_INDUCTION_ROTOR_SECTION.SLDPRT`
- Motor stator part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_MotorSection_V01\COMP_STAGE_01_MOTOR_STATOR_SECTION.SLDPRT`
- Blade part: not generated
- Assembly: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_MotorSection_V01\COMP_STAGE_01_CASSETTE_MOTOR_SECTION.SLDASM`
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_MotorSection_V01\COMP_STAGE_01_CASSETTE_MOTOR_SECTION.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Cassette_Compressor_Stage_01_MotorSection_V01\COMP_STAGE_01_CASSETTE_MOTOR_SECTION.stl`
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: not generated

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: cassette_motor_section
- Blade count: 54
- Hub radius: 420 mm
- Tip radius: 620 mm
- Disk thickness: 90 mm
- Shaft bore radius: 120 mm
- Root chord: 85 mm
- Tip chord: 62 mm
- Root stagger: 35 deg
- Tip stagger: 63 deg

## 2026-06-16 05:14:59 -05:00 - TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01 - Succeeded

- Result: success
- Total elapsed: 15821.381 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\cassette-stage-01\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 5.797 ms
- Parse build request: 26.417 ms
- Validate request: 4.266 ms
- Connect to SolidWorks: 38.074 ms
- Resolve output paths: 3.995 ms
- Build cassette motor rotor/stator section: 15741.481 ms

### Warnings

- Cassette motor section build_scope=stator_unit_cell; only the stator tooth/slot/coil review coupon will be generated.
- Cassette motor section mode selected; rotor blade and dovetail checks are not used for the simplified motor solids.
- Stator unit-cell coupon modeled with 3 tooth stems/shoes, 2 lined slots, solid winding packs, wedges, and lamination witness lines.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))
- Cassette stator unit-cell review coupon generated as a 2-slot / 3-tooth laminated-core visual section with solid slot liners, wedges, and winding-pack placeholders.

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01\COMP_STAGE_01_STATOR_UNIT_CELL_REVIEW.SLDPRT`
- Rotor part: not generated
- Motor rotor part: not generated
- Motor stator part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01\COMP_STAGE_01_STATOR_UNIT_CELL_REVIEW.SLDPRT`
- Blade part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01\COMP_STAGE_01_STATOR_UNIT_CELL_REVIEW.SLDPRT`
- Assembly: not generated
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01\COMP_STAGE_01_STATOR_UNIT_CELL_REVIEW.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01\COMP_STAGE_01_STATOR_UNIT_CELL_REVIEW.stl`
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: not generated

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: cassette_motor_section
- Blade count: 54
- Hub radius: 420 mm
- Tip radius: 620 mm
- Disk thickness: 90 mm
- Shaft bore radius: 120 mm
- Root chord: 85 mm
- Tip chord: 62 mm
- Root stagger: 35 deg
- Tip stagger: 63 deg

## 2026-06-17 05:21:28 -05:00 - TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01 - Succeeded

- Result: success
- Total elapsed: 28958.764 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\cassette-stage-01\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 5.835 ms
- Parse build request: 25.583 ms
- Validate request: 3.88 ms
- Connect to SolidWorks: 34.858 ms
- Resolve output paths: 2.926 ms
- Build cassette motor rotor/stator section: 28884.29 ms

### Warnings

- Cassette motor section build_scope=stator_unit_cell; only the stator tooth/slot/coil review coupon will be generated.
- Cassette motor section mode selected; rotor blade and dovetail checks are not used for the simplified motor solids.
- Stator unit-cell coupon uses tangential X, axial Y lamination stack, and radial Z build-out; windings sit in slots beside tooth stems rather than on top of the iron stack.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))
- Cassette stator unit-cell review coupon generated with axial lamination stack direction (tangential-radial sheet plane) and slot winding packs beside tooth stems.

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01\COMP_STAGE_01_STATOR_UNIT_CELL_REVIEW.SLDPRT`
- Rotor part: not generated
- Motor rotor part: not generated
- Motor stator part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01\COMP_STAGE_01_STATOR_UNIT_CELL_REVIEW.SLDPRT`
- Blade part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01\COMP_STAGE_01_STATOR_UNIT_CELL_REVIEW.SLDPRT`
- Assembly: not generated
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01\COMP_STAGE_01_STATOR_UNIT_CELL_REVIEW.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01\COMP_STAGE_01_STATOR_UNIT_CELL_REVIEW.stl`
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: not generated

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: cassette_motor_section
- Blade count: 54
- Hub radius: 420 mm
- Tip radius: 620 mm
- Disk thickness: 90 mm
- Shaft bore radius: 120 mm
- Root chord: 85 mm
- Tip chord: 62 mm
- Root stagger: 35 deg
- Tip stagger: 63 deg

## 2026-06-18 05:25:12 -05:00 - TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01 - Succeeded

- Result: success
- Total elapsed: 21574.713 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\cassette-stage-01\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 5.901 ms
- Parse build request: 25.999 ms
- Validate request: 3.827 ms
- Connect to SolidWorks: 38.14 ms
- Resolve output paths: 2.888 ms
- Build cassette motor rotor/stator section: 21496.561 ms

### Warnings

- Cassette motor section build_scope=stator_unit_cell; only the stator tooth/slot/coil review coupon will be generated.
- Cassette motor section mode selected; rotor blade and dovetail checks are not used for the simplified motor solids.
- SolidWorks skipped unified lamination-sheet iron profile: SolidWorks COM member 'FeatureExtrusion2' returned null.
- Stator unit-cell iron is one connected lamination-sheet profile (yoke, tooth stems, and tooth shoes) extruded along the axial stack; slot inserts remain separate.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))
- Cassette stator unit-cell review coupon uses one connected lamination-sheet iron profile (yoke + teeth + shoes) stacked axially with separate slot inserts.

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01\COMP_STAGE_01_STATOR_UNIT_CELL_REVIEW.SLDPRT`
- Rotor part: not generated
- Motor rotor part: not generated
- Motor stator part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01\COMP_STAGE_01_STATOR_UNIT_CELL_REVIEW.SLDPRT`
- Blade part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01\COMP_STAGE_01_STATOR_UNIT_CELL_REVIEW.SLDPRT`
- Assembly: not generated
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01\COMP_STAGE_01_STATOR_UNIT_CELL_REVIEW.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01\COMP_STAGE_01_STATOR_UNIT_CELL_REVIEW.stl`
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: not generated

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: cassette_motor_section
- Blade count: 54
- Hub radius: 420 mm
- Tip radius: 620 mm
- Disk thickness: 90 mm
- Shaft bore radius: 120 mm
- Root chord: 85 mm
- Tip chord: 62 mm
- Root stagger: 35 deg
- Tip stagger: 63 deg

## 2026-06-18 05:49:51 -05:00 - TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01 - Succeeded

- Result: success
- Total elapsed: 13197.25 ms
- Result file: `c:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\cassette-stage-01\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.258 ms
- Parse build request: 24.627 ms
- Validate request: 5.123 ms
- Connect to SolidWorks: 35.538 ms
- Resolve output paths: 2.866 ms
- Build cassette motor rotor/stator section: 13121.36 ms

### Warnings

- Cassette motor section build_scope=stator_unit_cell; generating a spec-driven lamination-sheet and slot-coil review assembly from motor_section JSON.
- Cassette motor section mode selected; rotor blade and dovetail checks are not used for the simplified motor solids.
- Lamination assembly uses 48 evenly spaced sheet instances across 95 mm; full 271-sheet stack omitted for SolidWorks performance.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))
- Stator unit-cell assembly built from motor_section spec: 48 lamination-sheet instances, 2 slot coil instance(s), 3 teeth / 2 slots.
- Coupon axes remain X=tangential, Y=axial lamination stack, radial depth from bore; feed any motor_section JSON to regenerate coils and laminations.

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01\COMP_STAGE_01_STATOR_UNIT_CELL_REVIEW.SLDASM`
- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01\COMP_STAGE_01_STATOR_SLOT_COIL.SLDPRT`
- Motor rotor part: not generated
- Motor stator part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01\COMP_STAGE_01_STATOR_LAMINATION_SHEET.SLDPRT`
- Blade part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01\COMP_STAGE_01_STATOR_LAMINATION_SHEET.SLDPRT`
- Assembly: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01\COMP_STAGE_01_STATOR_UNIT_CELL_REVIEW.SLDASM`
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01\COMP_STAGE_01_STATOR_UNIT_CELL_REVIEW.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01\COMP_STAGE_01_STATOR_UNIT_CELL_REVIEW.stl`
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: not generated

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: cassette_motor_section
- Blade count: 54
- Hub radius: 420 mm
- Tip radius: 620 mm
- Disk thickness: 90 mm
- Shaft bore radius: 120 mm
- Root chord: 85 mm
- Tip chord: 62 mm
- Root stagger: 35 deg
- Tip stagger: 63 deg

## 2026-06-18 05:51:56 -05:00 - TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01 - Succeeded

- Result: success
- Total elapsed: 9451.681 ms
- Result file: `c:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\cassette-stage-01\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.514 ms
- Parse build request: 24.819 ms
- Validate request: 5.115 ms
- Connect to SolidWorks: 40.429 ms
- Resolve output paths: 4.2 ms
- Build cassette motor rotor/stator section: 9365.977 ms

### Warnings

- Cassette motor section build_scope=stator_unit_cell; generating a spec-driven lamination-sheet and slot-coil review assembly from motor_section JSON.
- Cassette motor section mode selected; rotor blade and dovetail checks are not used for the simplified motor solids.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))
- Stator unit-cell assembly built from motor_section spec: 12 lamination-sheet instances, 2 slot coil instance(s), 3 teeth / 2 slots.
- Coupon axes remain X=tangential, Y=axial lamination stack, radial depth from bore; feed any motor_section JSON to regenerate coils and laminations.

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01\COMP_STAGE_01_STATOR_UNIT_CELL_REVIEW.SLDASM`
- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01\COMP_STAGE_01_STATOR_SLOT_COIL.SLDPRT`
- Motor rotor part: not generated
- Motor stator part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01\COMP_STAGE_01_STATOR_LAMINATION_SHEET.SLDPRT`
- Blade part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01\COMP_STAGE_01_STATOR_LAMINATION_SHEET.SLDPRT`
- Assembly: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01\COMP_STAGE_01_STATOR_UNIT_CELL_REVIEW.SLDASM`
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01\COMP_STAGE_01_STATOR_UNIT_CELL_REVIEW.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01\COMP_STAGE_01_STATOR_UNIT_CELL_REVIEW.stl`
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Cassette_Compressor_Stage_01_StatorUnitCell_V01_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: cassette_motor_section
- Blade count: 54
- Hub radius: 420 mm
- Tip radius: 620 mm
- Disk thickness: 90 mm
- Shaft bore radius: 120 mm
- Root chord: 85 mm
- Tip chord: 62 mm
- Root stagger: 35 deg
- Tip stagger: 63 deg

## 2026-06-20 15:37:41 -05:00 - TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01 - Failed

- Result: failure
- Total elapsed: 38.102 ms
- Result file: `c:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\cassette-stage-01\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.155 ms
- Parse build request: 25.681 ms
- Validate request: 5.013 ms

### Warnings

- Cassette motor section build_scope=stator_lamination_sheet; generating one full-ring stator lamination sheet with coil-profile construction circles in the extrude sketch.

### Errors

- motor_section.model_coils_as_solid must remain true; detailed coil-by-coil CAD is intentionally blocked.

### Output Paths

- Native part: not generated
- Rotor part: not generated
- Motor rotor part: not generated
- Motor stator part: not generated
- Blade part: not generated
- Assembly: not generated
- Parasolid: not generated
- STL: not generated
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: not generated

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: cassette_motor_section
- Blade count: 54
- Hub radius: 420 mm
- Tip radius: 620 mm
- Disk thickness: 90 mm
- Shaft bore radius: 120 mm
- Root chord: 85 mm
- Tip chord: 62 mm
- Root stagger: 35 deg
- Tip stagger: 63 deg

## 2026-06-20 15:38:22 -05:00 - TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01 - Failed

- Result: failure
- Total elapsed: 29706.961 ms
- Result file: `c:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\cassette-stage-01\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.357 ms
- Parse build request: 24.116 ms
- Validate request: 5.065 ms
- Connect to SolidWorks: 18.744 ms
- Resolve output paths: 3.503 ms
- Build cassette motor rotor/stator section: 29647.695 ms

### Warnings

- Cassette motor section build_scope=stator_lamination_sheet; generating one full-ring stator lamination sheet with coil-profile construction circles in the extrude sketch.
- Cassette motor section mode selected; rotor blade and dovetail checks are not used for the simplified motor solids.
- SolidWorks skipped full-ring lamination-sheet iron profile: SolidWorks could not extrude the full-ring lamination-sheet profile on the Front plane.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))

### Errors

- Failed to export Parasolid 'C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.x_t': SolidWorks reported completion for Parasolid export, but no file exists at 'C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.x_t'.

### Output Paths

- Native part: not generated
- Rotor part: not generated
- Motor rotor part: not generated
- Motor stator part: not generated
- Blade part: not generated
- Assembly: not generated
- Parasolid: not generated
- STL: not generated
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: not generated

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: cassette_motor_section
- Blade count: 54
- Hub radius: 420 mm
- Tip radius: 620 mm
- Disk thickness: 90 mm
- Shaft bore radius: 120 mm
- Root chord: 85 mm
- Tip chord: 62 mm
- Root stagger: 35 deg
- Tip stagger: 63 deg

## 2026-06-20 15:39:15 -05:00 - TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01 - Succeeded

- Result: success
- Total elapsed: 20307.716 ms
- Result file: `c:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\cassette-stage-01\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.044 ms
- Parse build request: 24.335 ms
- Validate request: 5.036 ms
- Connect to SolidWorks: 34.689 ms
- Resolve output paths: 2.855 ms
- Build cassette motor rotor/stator section: 20230.03 ms

### Warnings

- Cassette motor section build_scope=stator_lamination_sheet; generating one full-ring stator lamination sheet with coil-profile construction circles in the extrude sketch.
- Cassette motor section mode selected; rotor blade and dovetail checks are not used for the simplified motor solids.
- SolidWorks skipped full-ring lamination-sheet iron profile: SolidWorks could not extrude the full-ring lamination-sheet profile on the Front plane.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))
- Parasolid export skipped for stator full-ring lamination sheet: Failed to export Parasolid 'C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.x_t': SolidWorks reported completion for Parasolid export, but no file exists at 'C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.x_t'.
- SolidWorks STL export failed: SolidWorks reported completion for STL export, but no file exists at 'C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.stl'.
- Stator full-ring lamination sheet built: 36 slots, 72 coil-profile construction circles, sheet thickness 0.35 mm.

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Rotor part: not generated
- Motor rotor part: not generated
- Motor stator part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Blade part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Assembly: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Parasolid: not generated
- STL: not generated
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: cassette_motor_section
- Blade count: 54
- Hub radius: 420 mm
- Tip radius: 620 mm
- Disk thickness: 90 mm
- Shaft bore radius: 120 mm
- Root chord: 85 mm
- Tip chord: 62 mm
- Root stagger: 35 deg
- Tip stagger: 63 deg

## 2026-06-20 15:41:08 -05:00 - TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01 - Succeeded

- Result: success
- Total elapsed: 5155.305 ms
- Result file: `c:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\cassette-stage-01\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 5.854 ms
- Parse build request: 23.924 ms
- Validate request: 4.971 ms
- Connect to SolidWorks: 35.344 ms
- Resolve output paths: 2.772 ms
- Build cassette motor rotor/stator section: 5078.158 ms

### Warnings

- Cassette motor section build_scope=stator_lamination_sheet; generating one full-ring stator lamination sheet with coil-profile construction circles in the extrude sketch.
- Cassette motor section mode selected; rotor blade and dovetail checks are not used for the simplified motor solids.
- Circular pattern selection skipped for axis 'Z Axis': feature=True, axis=False.
- Circular pattern selection skipped for axis 'Y Axis': feature=True, axis=False.
- Circular pattern selection skipped for axis 'Axis1': feature=True, axis=False.
- SolidWorks could not circular-pattern stator slot cut 'STATOR_SLOT_CUT_SEED'; only one seed slot may be present.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))
- Stator full-ring lamination sheet built: annular extrude + 36 patterned slot cuts, 72 coil-profile construction circles, sheet thickness 0.35 mm.

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Rotor part: not generated
- Motor rotor part: not generated
- Motor stator part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Blade part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Assembly: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.stl`
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: cassette_motor_section
- Blade count: 54
- Hub radius: 420 mm
- Tip radius: 620 mm
- Disk thickness: 90 mm
- Shaft bore radius: 120 mm
- Root chord: 85 mm
- Tip chord: 62 mm
- Root stagger: 35 deg
- Tip stagger: 63 deg

## 2026-06-20 15:41:57 -05:00 - TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01 - Succeeded

- Result: success
- Total elapsed: 4797.094 ms
- Result file: `c:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\cassette-stage-01\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.03 ms
- Parse build request: 23.856 ms
- Validate request: 4.974 ms
- Connect to SolidWorks: 35.015 ms
- Resolve output paths: 2.921 ms
- Build cassette motor rotor/stator section: 4719.764 ms

### Warnings

- Cassette motor section build_scope=stator_lamination_sheet; generating one full-ring stator lamination sheet with coil-profile construction circles in the extrude sketch.
- Cassette motor section mode selected; rotor blade and dovetail checks are not used for the simplified motor solids.
- Could not create STATOR_LAMINATION_Z_AXIS: Unknown name. (0x80020006 (DISP_E_UNKNOWNNAME))
- Circular pattern selection skipped for axis 'STATOR_LAMINATION_Z_AXIS': feature=True, axis=False.
- Circular pattern selection skipped for axis 'Z Axis': feature=True, axis=False.
- Circular pattern selection skipped for axis 'Axis1': feature=True, axis=False.
- SolidWorks could not circular-pattern stator slot cut 'STATOR_SLOT_CUT_SEED'; only one seed slot may be present.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))
- Stator full-ring lamination sheet built: annular extrude + 36 patterned slot cuts, 72 coil-profile construction circles, sheet thickness 0.35 mm.

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Rotor part: not generated
- Motor rotor part: not generated
- Motor stator part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Blade part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Assembly: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.stl`
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: cassette_motor_section
- Blade count: 54
- Hub radius: 420 mm
- Tip radius: 620 mm
- Disk thickness: 90 mm
- Shaft bore radius: 120 mm
- Root chord: 85 mm
- Tip chord: 62 mm
- Root stagger: 35 deg
- Tip stagger: 63 deg

## 2026-06-20 15:42:54 -05:00 - TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01 - Succeeded

- Result: success
- Total elapsed: 23246.456 ms
- Result file: `c:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\cassette-stage-01\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.782 ms
- Parse build request: 23.742 ms
- Validate request: 4.852 ms
- Connect to SolidWorks: 19.191 ms
- Resolve output paths: 2.98 ms
- Build cassette motor rotor/stator section: 23184.685 ms

### Warnings

- Cassette motor section build_scope=stator_lamination_sheet; generating one full-ring stator lamination sheet with coil-profile construction circles in the extrude sketch.
- Cassette motor section mode selected; rotor blade and dovetail checks are not used for the simplified motor solids.
- Could not create STATOR_LAMINATION_Z_AXIS: Unknown name. (0x80020006 (DISP_E_UNKNOWNNAME))
- Circular pattern selection skipped for axis 'STATOR_LAMINATION_Z_AXIS': feature=True, axis=False.
- Circular pattern selection skipped for axis 'Z Axis': feature=True, axis=False.
- Circular pattern selection skipped for axis 'Axis1': feature=True, axis=False.
- Circular pattern unavailable; cutting remaining slots individually around the bore.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))
- Stator full-ring lamination sheet built: annular extrude + 36 patterned slot cuts, 72 coil-profile construction circles, sheet thickness 0.35 mm.

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Rotor part: not generated
- Motor rotor part: not generated
- Motor stator part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Blade part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Assembly: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.stl`
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: cassette_motor_section
- Blade count: 54
- Hub radius: 420 mm
- Tip radius: 620 mm
- Disk thickness: 90 mm
- Shaft bore radius: 120 mm
- Root chord: 85 mm
- Tip chord: 62 mm
- Root stagger: 35 deg
- Tip stagger: 63 deg

## 2026-06-27 13:13:01 -05:00 - TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01 - Succeeded

- Result: success
- Total elapsed: 2772.678 ms
- Result file: `c:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\cassette-stage-01\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.21 ms
- Parse build request: 24.248 ms
- Validate request: 5.061 ms
- Connect to SolidWorks: 49.529 ms
- Resolve output paths: 3.031 ms
- Build cassette motor rotor/stator section: 2679.851 ms

### Warnings

- Cassette motor section build_scope=stator_lamination_sheet; generating one full-ring stator lamination sheet with coil-profile construction circles in the extrude sketch.
- Cassette motor section mode selected; rotor blade and dovetail checks are not used for the simplified motor solids.
- SolidWorks skipped full-ring lamination-sheet build: SolidWorks could not create slot arc from -2.408 deg to -3.434 deg at radius 242 mm.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))
- Stator full-ring lamination sheet built: annular extrude + 36 patterned slot cuts (angle+arc seed profile, mid-plane cut), coil construction circles for slot 1 only, sheet thickness 0.35 mm.

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Rotor part: not generated
- Motor rotor part: not generated
- Motor stator part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Blade part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Assembly: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.stl`
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: cassette_motor_section
- Blade count: 54
- Hub radius: 420 mm
- Tip radius: 620 mm
- Disk thickness: 90 mm
- Shaft bore radius: 120 mm
- Root chord: 85 mm
- Tip chord: 62 mm
- Root stagger: 35 deg
- Tip stagger: 63 deg

## 2026-06-27 13:13:47 -05:00 - TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01 - Succeeded

- Result: success
- Total elapsed: 3339.4 ms
- Result file: `c:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\cassette-stage-01\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.386 ms
- Parse build request: 24.566 ms
- Validate request: 5.021 ms
- Connect to SolidWorks: 15.038 ms
- Resolve output paths: 2.897 ms
- Build cassette motor rotor/stator section: 3281.066 ms

### Warnings

- Cassette motor section build_scope=stator_lamination_sheet; generating one full-ring stator lamination sheet with coil-profile construction circles in the extrude sketch.
- Cassette motor section mode selected; rotor blade and dovetail checks are not used for the simplified motor solids.
- SolidWorks skipped full-ring lamination-sheet build: SolidWorks mid-plane slot cut failed: SolidWorks COM member 'FeatureCut3' returned null.; Number of parameters specified does not match the expected number.; SolidWorks COM member 'FeatureCut3' returned null.; Number of parameters specified does not match the expected number.; SolidWorks COM member 'FeatureCut3' returned null.; Number of parameters specified does not match the expected number.; SolidWorks COM member 'FeatureCut3' returned null.; Number of parameters specified does not match the expected number.; SolidWorks COM member 'FeatureCut3' returned null.; Number of parameters specified does not match the expected number.; SolidWorks COM member 'FeatureCut3' returned null.; Number of parameters specified does not match the expected number.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))
- Stator full-ring lamination sheet built: annular extrude + 36 patterned slot cuts (angle+arc seed profile, mid-plane cut), coil construction circles for slot 1 only, sheet thickness 0.35 mm.

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Rotor part: not generated
- Motor rotor part: not generated
- Motor stator part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Blade part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Assembly: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.stl`
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: cassette_motor_section
- Blade count: 54
- Hub radius: 420 mm
- Tip radius: 620 mm
- Disk thickness: 90 mm
- Shaft bore radius: 120 mm
- Root chord: 85 mm
- Tip chord: 62 mm
- Root stagger: 35 deg
- Tip stagger: 63 deg

## 2026-06-27 13:14:29 -05:00 - TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01 - Succeeded

- Result: success
- Total elapsed: 3176.257 ms
- Result file: `c:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\cassette-stage-01\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.738 ms
- Parse build request: 24.814 ms
- Validate request: 5.344 ms
- Connect to SolidWorks: 16.257 ms
- Resolve output paths: 3.068 ms
- Build cassette motor rotor/stator section: 3115.072 ms

### Warnings

- Cassette motor section build_scope=stator_lamination_sheet; generating one full-ring stator lamination sheet with coil-profile construction circles in the extrude sketch.
- Cassette motor section mode selected; rotor blade and dovetail checks are not used for the simplified motor solids.
- SolidWorks skipped full-ring lamination-sheet build: SolidWorks mid-plane slot cut failed: mid-plane full sheet reverse=False: SolidWorks COM member 'FeatureCut3' returned null.; mid-plane full sheet reverse=True: SolidWorks COM member 'FeatureCut3' returned null.; mid-plane unit depth reverse=False: SolidWorks COM member 'FeatureCut3' returned null.; mid-plane unit depth reverse=True: SolidWorks COM member 'FeatureCut3' returned null.; blind through sheet reverse=False: SolidWorks COM member 'FeatureCut3' returned null.; blind through sheet reverse=True: SolidWorks COM member 'FeatureCut3' returned null.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))
- Stator full-ring lamination sheet built: annular extrude + 36 patterned slot cuts (angle+arc seed profile, mid-plane cut), coil construction circles for slot 1 only, sheet thickness 0.35 mm.

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Rotor part: not generated
- Motor rotor part: not generated
- Motor stator part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Blade part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Assembly: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.stl`
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: cassette_motor_section
- Blade count: 54
- Hub radius: 420 mm
- Tip radius: 620 mm
- Disk thickness: 90 mm
- Shaft bore radius: 120 mm
- Root chord: 85 mm
- Tip chord: 62 mm
- Root stagger: 35 deg
- Tip stagger: 63 deg

## 2026-06-27 13:15:06 -05:00 - TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01 - Succeeded

- Result: success
- Total elapsed: 3118.238 ms
- Result file: `c:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\cassette-stage-01\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.569 ms
- Parse build request: 24.447 ms
- Validate request: 4.959 ms
- Connect to SolidWorks: 38.421 ms
- Resolve output paths: 3.039 ms
- Build cassette motor rotor/stator section: 3036.477 ms

### Warnings

- Cassette motor section build_scope=stator_lamination_sheet; generating one full-ring stator lamination sheet with coil-profile construction circles in the extrude sketch.
- Cassette motor section mode selected; rotor blade and dovetail checks are not used for the simplified motor solids.
- SolidWorks skipped full-ring lamination-sheet build: SolidWorks mid-plane slot cut failed: mid-plane full sheet reverse=False: SolidWorks COM member 'FeatureCut3' returned null.; mid-plane full sheet reverse=False: Number of parameters specified does not match the expected number.; mid-plane full sheet reverse=True: SolidWorks COM member 'FeatureCut3' returned null.; mid-plane full sheet reverse=True: Number of parameters specified does not match the expected number.; mid-plane unit depth reverse=False: SolidWorks COM member 'FeatureCut3' returned null.; mid-plane unit depth reverse=False: Number of parameters specified does not match the expected number.; mid-plane unit depth reverse=True: SolidWorks COM member 'FeatureCut3' returned null.; mid-plane unit depth reverse=True: Number of parameters specified does not match the expected number.; blind through sheet reverse=False: SolidWorks COM member 'FeatureCut3' returned null.; blind through sheet reverse=False: Number of parameters specified does not match the expected number.; blind through sheet reverse=True: SolidWorks COM member 'FeatureCut3' returned null.; blind through sheet reverse=True: Number of parameters specified does not match the expected number.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))
- Stator full-ring lamination sheet built: annular extrude + 36 patterned slot cuts (angle+arc seed profile, mid-plane cut), coil construction circles for slot 1 only, sheet thickness 0.35 mm.

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Rotor part: not generated
- Motor rotor part: not generated
- Motor stator part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Blade part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Assembly: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.stl`
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: cassette_motor_section
- Blade count: 54
- Hub radius: 420 mm
- Tip radius: 620 mm
- Disk thickness: 90 mm
- Shaft bore radius: 120 mm
- Root chord: 85 mm
- Tip chord: 62 mm
- Root stagger: 35 deg
- Tip stagger: 63 deg

## 2026-06-27 13:15:55 -05:00 - TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01 - Succeeded

- Result: success
- Total elapsed: 4159.314 ms
- Result file: `c:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\cassette-stage-01\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.309 ms
- Parse build request: 24.683 ms
- Validate request: 4.988 ms
- Connect to SolidWorks: 38.802 ms
- Resolve output paths: 3.112 ms
- Build cassette motor rotor/stator section: 4077.345 ms

### Warnings

- Cassette motor section build_scope=stator_lamination_sheet; generating one full-ring stator lamination sheet with coil-profile construction circles in the extrude sketch.
- Cassette motor section mode selected; rotor blade and dovetail checks are not used for the simplified motor solids.
- SolidWorks skipped full-ring lamination-sheet build: SolidWorks mid-plane slot cut failed: mid-plane full sheet reverse=False: SolidWorks COM member 'FeatureCut3' returned null.; mid-plane full sheet reverse=True: SolidWorks COM member 'FeatureCut3' returned null.; blind through sheet reverse=False: SolidWorks COM member 'FeatureCut3' returned null.; blind through sheet reverse=True: SolidWorks COM member 'FeatureCut3' returned null.; mid-plane unit depth reverse=False: SolidWorks COM member 'FeatureCut3' returned null.; mid-plane unit depth reverse=True: SolidWorks COM member 'FeatureCut3' returned null.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))
- Stator full-ring lamination sheet built: annular extrude + 36 patterned slot cuts (angle+arc seed profile, mid-plane cut), coil construction circles for slot 1 only, sheet thickness 0.35 mm.

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Rotor part: not generated
- Motor rotor part: not generated
- Motor stator part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Blade part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Assembly: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.stl`
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: cassette_motor_section
- Blade count: 54
- Hub radius: 420 mm
- Tip radius: 620 mm
- Disk thickness: 90 mm
- Shaft bore radius: 120 mm
- Root chord: 85 mm
- Tip chord: 62 mm
- Root stagger: 35 deg
- Tip stagger: 63 deg

## 2026-06-27 13:16:50 -05:00 - TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01 - Succeeded

- Result: success
- Total elapsed: 10178.504 ms
- Result file: `c:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\cassette-stage-01\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.367 ms
- Parse build request: 24.919 ms
- Validate request: 5.032 ms
- Connect to SolidWorks: 15.256 ms
- Resolve output paths: 2.848 ms
- Build cassette motor rotor/stator section: 10120.052 ms

### Warnings

- Cassette motor section build_scope=stator_lamination_sheet; generating one full-ring stator lamination sheet with coil-profile construction circles in the extrude sketch.
- Cassette motor section mode selected; rotor blade and dovetail checks are not used for the simplified motor solids.
- Seed slot cut placed at slot 1 center angle 0 deg (angle+arc profile, mid-plane cut): body 4.816 deg, mouth 2.177 deg, yoke R 188 mm, shoe-bottom R 242 mm.
- Created STATOR_SLOT_PATTERN_AXIS construction line for slot-cut circular pattern.
- Stator slot cut circular pattern created with axis 'Line1@Sketch3' (feature mark 4, axis mark 1) and 36 instances.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))
- Stator full-ring lamination sheet built: annular extrude + 36 patterned slot cuts (angle+arc seed profile, mid-plane cut), coil construction circles for slot 1 only, sheet thickness 0.35 mm.

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Rotor part: not generated
- Motor rotor part: not generated
- Motor stator part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Blade part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Assembly: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.stl`
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: cassette_motor_section
- Blade count: 54
- Hub radius: 420 mm
- Tip radius: 620 mm
- Disk thickness: 90 mm
- Shaft bore radius: 120 mm
- Root chord: 85 mm
- Tip chord: 62 mm
- Root stagger: 35 deg
- Tip stagger: 63 deg

## 2026-06-27 13:17:27 -05:00 - TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01 - Succeeded

- Result: success
- Total elapsed: 3828.765 ms
- Result file: `c:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\cassette-stage-01\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.24 ms
- Parse build request: 26.806 ms
- Validate request: 5.178 ms
- Connect to SolidWorks: 16.24 ms
- Resolve output paths: 3.262 ms
- Build cassette motor rotor/stator section: 3766.775 ms

### Warnings

- Cassette motor section build_scope=stator_lamination_sheet; generating one full-ring stator lamination sheet with coil-profile construction circles in the extrude sketch.
- Cassette motor section mode selected; rotor blade and dovetail checks are not used for the simplified motor solids.
- SolidWorks skipped full-ring lamination-sheet build: SolidWorks mid-plane slot cut failed: mid-plane full sheet reverse=False: SolidWorks COM member 'FeatureCut3' returned null.; mid-plane full sheet reverse=False: Number of parameters specified does not match the expected number.; mid-plane full sheet reverse=True: SolidWorks COM member 'FeatureCut3' returned null.; mid-plane full sheet reverse=True: Number of parameters specified does not match the expected number.; blind through sheet reverse=False: SolidWorks COM member 'FeatureCut3' returned null.; blind through sheet reverse=False: Number of parameters specified does not match the expected number.; blind through sheet reverse=True: SolidWorks COM member 'FeatureCut3' returned null.; blind through sheet reverse=True: Number of parameters specified does not match the expected number.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))
- Stator full-ring lamination sheet built: annular extrude + 36 patterned slot cuts (angle+arc seed profile, mid-plane cut), coil construction circles for slot 1 only, sheet thickness 0.35 mm.

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Rotor part: not generated
- Motor rotor part: not generated
- Motor stator part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Blade part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Assembly: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.stl`
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: cassette_motor_section
- Blade count: 54
- Hub radius: 420 mm
- Tip radius: 620 mm
- Disk thickness: 90 mm
- Shaft bore radius: 120 mm
- Root chord: 85 mm
- Tip chord: 62 mm
- Root stagger: 35 deg
- Tip stagger: 63 deg

## 2026-06-27 13:17:53 -05:00 - TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01 - Succeeded

- Result: success
- Total elapsed: 3641.464 ms
- Result file: `c:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\cassette-stage-01\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.636 ms
- Parse build request: 26.302 ms
- Validate request: 5.246 ms
- Connect to SolidWorks: 42.672 ms
- Resolve output paths: 2.911 ms
- Build cassette motor rotor/stator section: 3553.312 ms

### Warnings

- Cassette motor section build_scope=stator_lamination_sheet; generating one full-ring stator lamination sheet with coil-profile construction circles in the extrude sketch.
- Cassette motor section mode selected; rotor blade and dovetail checks are not used for the simplified motor solids.
- SolidWorks skipped full-ring lamination-sheet build: SolidWorks mid-plane slot cut failed: mid-plane full sheet reverse=False: SolidWorks COM member 'FeatureCut3' returned null.; mid-plane full sheet reverse=False: Number of parameters specified does not match the expected number.; mid-plane full sheet reverse=True: SolidWorks COM member 'FeatureCut3' returned null.; mid-plane full sheet reverse=True: Number of parameters specified does not match the expected number.; blind through sheet reverse=False: SolidWorks COM member 'FeatureCut3' returned null.; blind through sheet reverse=False: Number of parameters specified does not match the expected number.; blind through sheet reverse=True: SolidWorks COM member 'FeatureCut3' returned null.; blind through sheet reverse=True: Number of parameters specified does not match the expected number.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))
- Stator full-ring lamination sheet built: annular extrude + 36 patterned slot cuts (angle+arc seed profile, mid-plane cut), coil construction circles for slot 1 only, sheet thickness 0.35 mm.

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Rotor part: not generated
- Motor rotor part: not generated
- Motor stator part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Blade part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Assembly: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.stl`
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: cassette_motor_section
- Blade count: 54
- Hub radius: 420 mm
- Tip radius: 620 mm
- Disk thickness: 90 mm
- Shaft bore radius: 120 mm
- Root chord: 85 mm
- Tip chord: 62 mm
- Root stagger: 35 deg
- Tip stagger: 63 deg

## 2026-06-27 13:18:27 -05:00 - TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01 - Succeeded

- Result: success
- Total elapsed: 10479.073 ms
- Result file: `c:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\cassette-stage-01\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.335 ms
- Parse build request: 26.946 ms
- Validate request: 5.275 ms
- Connect to SolidWorks: 38.115 ms
- Resolve output paths: 3.351 ms
- Build cassette motor rotor/stator section: 10395.023 ms

### Warnings

- Cassette motor section build_scope=stator_lamination_sheet; generating one full-ring stator lamination sheet with coil-profile construction circles in the extrude sketch.
- Cassette motor section mode selected; rotor blade and dovetail checks are not used for the simplified motor solids.
- Seed slot cut placed at slot 1 center angle 0 deg (angle+arc profile, mid-plane cut): body 4.816 deg, mouth 2.177 deg, yoke R 188 mm, shoe-bottom R 242 mm.
- Created STATOR_SLOT_PATTERN_AXIS construction line for slot-cut circular pattern.
- Stator slot cut circular pattern created with axis 'Line1@Sketch3' (feature mark 4, axis mark 1) and 36 instances.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))
- Stator full-ring lamination sheet built: annular extrude + 36 patterned slot cuts (angle+arc seed profile, mid-plane cut), coil construction circles for slot 1 only, sheet thickness 0.35 mm.

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Rotor part: not generated
- Motor rotor part: not generated
- Motor stator part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Blade part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Assembly: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.stl`
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01_COMP_STAGE_01_CAD_PLACEMENT_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: cassette_motor_section
- Blade count: 54
- Hub radius: 420 mm
- Tip radius: 620 mm
- Disk thickness: 90 mm
- Shaft bore radius: 120 mm
- Root chord: 85 mm
- Tip chord: 62 mm
- Root stagger: 35 deg
- Tip stagger: 63 deg

## 2026-06-27 14:53:05 -05:00 - TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01 - Failed

- Result: failure
- Total elapsed: 2567.191 ms
- Result file: `c:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\cassette-stage-01\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 5.788 ms
- Parse build request: 23.068 ms
- Validate request: 15.983 ms
- Connect to SolidWorks: 28.589 ms
- Resolve output paths: 1.075 ms
- Import kernel STEP and release native CAD: 2491.435 ms

### Warnings

- Preview PNG was not generated; STL export remains available.

### Errors

- Failed to save kernel geometry release native part '': SolidWorks reported completion for kernel geometry release native part, but no file exists at ''.

### Output Paths

- Native part: not generated
- Rotor part: not generated
- Motor rotor part: not generated
- Motor stator part: not generated
- Blade part: not generated
- Assembly: not generated
- Parasolid: not generated
- STL: not generated
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: not generated

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: kernel_geometry_release
- Blade count: 54
- Hub radius: 420 mm
- Tip radius: 620 mm
- Disk thickness: 90 mm
- Shaft bore radius: 120 mm
- Root chord: 85 mm
- Tip chord: 62 mm
- Root stagger: 35 deg
- Tip stagger: 63 deg

## 2026-06-27 14:54:23 -05:00 - TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01 - Succeeded

- Result: success
- Total elapsed: 2043.266 ms
- Result file: `c:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\cassette-stage-01\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.017 ms
- Parse build request: 23.669 ms
- Validate request: 9.358 ms
- Connect to SolidWorks: 44.196 ms
- Resolve output paths: 1.108 ms
- Import kernel STEP and release native CAD: 1953.081 ms

### Warnings

- Preview PNG was not generated; STL export remains available.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Motor rotor part: not generated
- Motor stator part: not generated
- Blade part: not generated
- Assembly: not generated
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.stl`
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01_KERNEL_GEOMETRY_RELEASE_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: kernel_geometry_release
- Blade count: 54
- Hub radius: 420 mm
- Tip radius: 620 mm
- Disk thickness: 90 mm
- Shaft bore radius: 120 mm
- Root chord: 85 mm
- Tip chord: 62 mm
- Root stagger: 35 deg
- Tip stagger: 63 deg

## 2026-06-27 16:57:41 -05:00 - TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01 - Succeeded

- Result: success
- Total elapsed: 9516.446 ms
- Result file: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\cassette-stage-01\build_result.json`
- Output directory: `C:/Software Dev/AutoWorks/project/current/CAD files`
- SolidWorks visible: True
- Save native: True
- Export Parasolid: True

### Phase Timings

- Read build request: 6.439 ms
- Parse build request: 25.75 ms
- Validate request: 11.601 ms
- Connect to SolidWorks: 50.804 ms
- Resolve output paths: 1.065 ms
- Import kernel STEP and release native CAD: 9415.272 ms

### Warnings

- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))

### Errors

- No CAD errors were returned.

### Output Paths

- Native part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Rotor part: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Motor rotor part: not generated
- Motor stator part: not generated
- Blade part: not generated
- Assembly: not generated
- Parasolid: `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.x_t`
- STL: `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.stl`
- 1/10 printer part: not generated
- 1/10 printer STL: not generated
- Design justification: not generated
- CAD validation report: `C:\Software Dev\AutoWorks\project\current\calculation reports\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01_KERNEL_GEOMETRY_RELEASE_VALIDATION_REPORT.md`

### Request Snapshot

- Machine type: axial_compressor
- CAD construction mode: kernel_geometry_release
- Blade count: 54
- Hub radius: 420 mm
- Tip radius: 620 mm
- Disk thickness: 90 mm
- Shaft bore radius: 120 mm
- Root chord: 85 mm
- Tip chord: 62 mm
- Root stagger: 35 deg
- Tip stagger: 63 deg

