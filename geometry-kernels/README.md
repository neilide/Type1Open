# TurboForge Geometry Kernels

Python B-rep kernel runners that consume **Geometry IR** (`*.geometry-ir.json`) and produce auditable CAD artifacts without SolidWorks COM sketch authoring.

## Install (Windows)

```powershell
cd geometry-kernels
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

`build123d` pulls Open CASCADE (OCCT) via its wheel dependencies.

## Run

```powershell
python run.py turboforge_geometry/examples/stator_lamination_minimal.geometry-ir.json ../project/current/cad-recipes/compressor/cassette-stage-01/kernel-output/stator-lamination
```

Outputs per build directory:

```text
part.step
part.stl
preview.png
metrics.json
kernel_build_result.json
```

## Architecture

- IR schema: [`../schemas/geometry-ir.schema.json`](../schemas/geometry-ir.schema.json)
- Runner validates IR, dispatches operations to a pluggable backend (`build123d` first)
- SolidWorks driver `kernel_geometry_release` mode imports `part.step` for native release only

## Coordinate convention

Front sketch plane (machine center origin):

- X = radius × sin(angle)
- Y = radius × cos(angle)
- Z = axial extrude (lamination thickness)

Matches `StatorFullRingGeometry` in the SolidWorks driver.
