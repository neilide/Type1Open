# TurboForge Kernel Geometry Release Validation

Status: draft import-only release validation

## Release mode

- `cad_construction.mode`: `kernel_geometry_release`
- Kernel build result: `C:/Software Dev/AutoWorks/project/current/cad-recipes/compressor/cassette-stage-01/kernel-output/stator-lamination/kernel_build_result.json`
- Geometry IR: `C:/Software Dev/AutoWorks/geometry-kernels/turboforge_geometry/examples/stator_lamination_minimal.geometry-ir.json`
- Imported STEP: `C:\Software Dev\AutoWorks\project\current\cad-recipes\compressor\cassette-stage-01\kernel-output\stator-lamination\part.step`

## Kernel metrics

| Metric | Kernel value |
| --- | --- |
| Mass | `0.338366 kg` |
| Volume | `43103.982 mm^3` |
| Slot count | `36` |
| BBox X | `-250` to `250` mm |
| BBox Y | `-249.922` to `249.922` mm |
| BBox Z | `-0.175` to `0.175` mm |

## SolidWorks release outputs

| Artifact | Path |
| --- | --- |
| Native part | `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT` |
| Parasolid | `C:\Software Dev\AutoWorks\project\current\CAD files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.x_t` |
| STL | `C:\Software Dev\AutoWorks\project\current\STL files\TurboForge_Cassette_Compressor_Stage_01_StatorFullRingLaminationSheet_V01\COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_SHEET.stl` |

## Warnings

- Preview PNG was not generated; STL export remains available.
- SolidWorks Extension.SaveAs failed for Parasolid export; retrying with SaveAs3: Type mismatch. (0x80020005 (DISP_E_TYPEMISMATCH))

## Notes

SolidWorks performed STEP import and native export only. Geometry authoring occurred in the geometry-kernels runner.
