# CAD Learning Notes

Cumulative notes from TurboForge SolidWorks driver runs. These entries are deterministic run records for the agent to learn from later.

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

