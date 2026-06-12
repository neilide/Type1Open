# HEERO TurboForge

First-pass desktop CAD automation tool for generating a single axial compressor rotor in SolidWorks 2019.

## V1 Capabilities

- Electron UI with project dashboard, chat + parameter editor, build button, output panel, and error log.
- Structured parameter model for one axial compressor rotor.
- Validation and derived calculations before CAD execution.
- Optional OpenAI parameter interpretation through `OPENAI_API_KEY`.
- Local C# SolidWorks driver that reads `project/current/build_request.json`.
- SolidWorks part save and Parasolid export using `COMP_STAGE_01_ROTOR` naming.
- Scaffolded modeling plugin layer for FEA, CFD, and neutron transport jobs.
- Analysis job folders with validated request/result JSON, geometry manifests, logs, and placeholder solver artifacts.

## Run The UI

```powershell
cd "apps/electron-ui"
npm install
npm run electron
```

Without `OPENAI_API_KEY`, the chat box uses a small local parser for common rotor prompts. With `OPENAI_API_KEY`, the Electron main process sends prompts to OpenAI and accepts only the allowed structured actions.

## Run Validation Tests

```powershell
cd "apps/electron-ui"
npm install
npm test
```

The test suite also exercises the scaffold analysis adapters for:

- FEA input packaging targeting CalculiX.
- CFD case packaging targeting OpenFOAM or SU2.
- Neutron transport model packaging targeting OpenMC.

## Manual SolidWorks Integration Check

Run this on Windows with SolidWorks 2019 installed and licensed:

```powershell
dotnet run --project "solidworks-driver/src/HEERO.SolidWorksDriver/HEERO.SolidWorksDriver.csproj" -- "examples/single_rotor_example.json"
```

Expected result:

- SolidWorks opens or receives a new part request.
- The driver validates the request before geometry generation.
- The rotor hub, shaft bore, blade loft, and blade pattern are attempted.
- `C:/HEERO_TurboForge/output/HEERO_Test_Rotor/COMP_STAGE_01_ROTOR.SLDPRT` is saved when native output is enabled.
- `C:/HEERO_TurboForge/output/HEERO_Test_Rotor/COMP_STAGE_01_ROTOR.x_t` is exported when Parasolid output is enabled.
- A `build_result.json` file is written next to the request file with success, paths, warnings, and errors.

## Modeling Plugin Scaffold

TurboForge includes an Analysis screen with three scaffold plugins:

- FEA Stress Scaffold: prepares CalculiX-style structural input artifacts.
- CFD Flow Scaffold: prepares an OpenFOAM/SU2-style case folder.
- Neutron Transport Scaffold: prepares an OpenMC-style model package.

These plugins currently validate job requests, record the SolidWorks geometry handoff, create project-scoped job folders under `project/current/analysis_jobs`, and emit deterministic result artifacts. They do not yet run real physics solvers.

GPU, MPI, CPU thread, and memory settings are stored in each analysis request as hardware preferences. Actual acceleration depends on the external solver and build selected later; TurboForge does not make a CPU-only solver GPU-native by itself.

Planned external solver targets:

- CalculiX for first-pass structural FEA.
- OpenFOAM or SU2 for CFD case execution.
- OpenMC for neutron transport studies.
