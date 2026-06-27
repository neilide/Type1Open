# TurboForge

TurboForge is an AI-assisted engineering workbench for turning design intent into auditable engineering artifacts: specifications, calculations, CAD requests, analysis packages, approval gates, logs, and generated outputs.

The current project pivot is interface-first. Cursor, Codex, VS Code agents, CLI users, and MCP-compatible clients are the primary frontends for Milestone 1. The existing Electron app is preserved as a dormant or experimental frontend and local workflow harness, not the main product surface for the current milestone.

## Source Of Truth

- `SPEC.md` is the living product and engineering specification.
- `PROJECT_LOG.md` is the newest-first project memory log.
- `docs/TURBOFORGE_EXISTING_STRUCTURE_MAP.md` describes the current repository layout and reuse targets.
- Repository files and TurboForge validation outputs are authoritative. Do not claim calculations, solver results, gate passes, or CAD success unless the relevant runner, validator, solver, or driver produced traceable output.

## Current Status

Milestone 1 exposes the existing TurboForge logic through a shared Node-side tool service, CLI, and MCP stdio server. The first tool surface supports:

- Project status checks.
- Specification and requirements listing.
- Specification retrieval.
- Phase 1 gate listing and gate checks.
- Audit record appends under the current project logs convention.

The project still contains the earlier Electron/React/Vite application and a .NET SolidWorks driver. The only real CAD generation path today is the first-pass axial compressor rotor/assembly flow. Analysis runners are deterministic scaffolds only; they package and record jobs but do not run real FEA, CFD, or neutron transport physics.

## Repository Layout

- `apps/electron-ui` contains the TypeScript application, shared TurboForge tool service, CLI, MCP server, tests, and preserved Electron frontend.
- `solidworks-driver` contains the .NET 6 Windows SolidWorks COM driver.
- `analysis-runners` contains deterministic mock runner entry points for FEA, CFD, and neutron transport scaffolds.
- `geometry-kernels` contains Geometry IR validation and Python B-rep kernel runners.
- `schemas` contains JSON file-contract schemas.
- `examples` contains sample build requests.
- `project/current` contains the current local project workspace and generated state.
- `docs` contains supporting project documentation.

## Install

The active Node package is under `apps/electron-ui`.

```powershell
cd "apps/electron-ui"
npm install
```

## Build And Test

```powershell
cd "apps/electron-ui"
npm test
npm run build
```

The build creates the CLI and MCP server under `apps/electron-ui/dist-electron/src/electron/turboforge`.

## TurboForge CLI

Build before running the CLI:

```powershell
cd "apps/electron-ui"
npm run build
```

Then run commands through the package script:

```powershell
npm run turboforge -- status --pretty
npm run turboforge -- specs list
npm run turboforge -- specs get root-spec --pretty
npm run turboforge -- gates list --pretty
npm run turboforge -- gates check project-intent-approved --pretty
npm run turboforge -- audit append "Checked current project status"
```

Useful CLI options:

- `--root <repo>` sets the repository root. By default, the tool walks up from the current directory.
- `--project <path>` sets the project workspace. By default, this is `<repo>/project/current`.
- `--actor <name>` changes the audit actor.
- `--pretty` prints a compact text view instead of JSON.

## MCP Server

Build first, then start the MCP stdio server:

```powershell
cd "apps/electron-ui"
npm run build
npm run turboforge:mcp -- --root "C:\Software Dev\AutoWorks" --project "C:\Software Dev\AutoWorks\project\current"
```

The MCP server exposes these tools:

- `turboforge.project.status`
- `turboforge.spec.list`
- `turboforge.spec.get`
- `turboforge.requirements.list`
- `turboforge.gate.list`
- `turboforge.gate.check`
- `turboforge.audit.append`

## Electron Frontend

The Electron UI remains in the repository as preserved experimental frontend work.

```powershell
cd "apps/electron-ui"
npm run electron
```

Do not treat the UI as the current Milestone 1 authority layer. The CLI/MCP service surface and repository artifacts are the active interface pivot.

## SolidWorks Driver

Run this only on Windows with a licensed SolidWorks installation available:

```powershell
dotnet run --project "solidworks-driver/src/HEERO.SolidWorksDriver/HEERO.SolidWorksDriver.csproj" -- "examples/single_rotor_example.json"
```

The driver validates the request, attempts the current rotor/assembly CAD path through SolidWorks COM automation, and writes a `build_result.json` next to the request file. Treat success, warnings, errors, and generated output paths according to that result file.

## Analysis Scaffolds

TurboForge includes deterministic scaffold packages for:

- FEA-style structural job packaging.
- CFD-style flow job packaging.
- Neutron transport job packaging.

These scaffolds create project-scoped artifacts and result shapes for future solver integration. They do not claim physically valid solver results, convergence, materials fidelity, mesh quality, or GPU acceleration.

## Engineering Discipline

TurboForge work should preserve the existing repository structure and reuse the current schemas, TypeScript contracts, C# models, validation modules, artifact conventions, and project folders. New engineering state must remain auditable through repository files, project manifests, generated artifacts, approval records, and logs.
