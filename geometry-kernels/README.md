# TurboForge Geometry Kernels

Python B-rep kernel runners for the TurboForge **3D modeling platform**. Consumes **Part IR** (`*.part-ir.json`, legacy `*.geometry-ir.json`) and **Assembly IR**, produces auditable CAD artifacts without native CAD dependencies.

See [`../docs/MODELING_PLATFORM.md`](../docs/MODELING_PLATFORM.md) for suite integration.

## Install (Windows)

```powershell
cd geometry-kernels
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

## Run part build

```powershell
python run.py turboforge_geometry/examples/stator_lamination_minimal.geometry-ir.json ../project/current/cad-recipes/compressor/cassette-stage-01/kernel-output/stator-lamination
```

## Run assembly build

```powershell
python run_assembly.py path/to/assembly.assembly-ir.json path/to/output-dir
```

## Outputs per part build

```text
part.step
part.stl
part.gltf
part-sheet.stl
connection.json
metrics.json
geometry_check_result.json
part_build_result.json
kernel_build_result.json   # alias of part_build_result.json
preview.png
```

## Architecture

- Schemas: [`../schemas/part-ir.schema.json`](../schemas/part-ir.schema.json), [`../schemas/assembly-ir.schema.json`](../schemas/assembly-ir.schema.json)
- Plugin registry: `turboforge_geometry/registry.py`
- Op handlers: `turboforge_geometry/plugins/ops/`
- Connection extraction: `turboforge_geometry/connections/extract.py`
- Assembly solver: `turboforge_geometry/assembly/solver/analytical.py`
- Modeling Studio preview: `/studio/part` in `apps/electron-ui`

## Coordinate convention

Front sketch plane (machine center origin):

- X = radius × sin(angle)
- Y = radius × cos(angle)
- Z = axial extrude
