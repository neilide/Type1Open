# TurboForge Existing Structure Map

This document describes the current TurboForge repository structure for the interface pivot. It is descriptive, not prescriptive: the existing repository layout remains authoritative, and Milestone 1 should wrap the current modules instead of reorganizing them.

## Repository Roots

- `SPEC.md` is the living product and engineering specification.
- `PROJECT_LOG.md` is the newest-first project memory log.
- `README.md` documents current run and validation commands.
- `apps/electron-ui` contains the Electron, React, Vite, and TypeScript application.
- `solidworks-driver` contains the .NET 6 Windows SolidWorks COM driver.
- `analysis-runners` contains deterministic mock runner entry points for solver scaffolds.
- `geometry-kernels` contains Geometry IR validation and Python B-rep kernel runners (first backend: `build123d`).
- `schemas` contains JSON file-contract schemas.
- `examples` contains sample requests.
- `project/current` contains the current local project workspace and generated state.
- `output` contains generated CAD and run outputs.
- `docs` contains supporting project documentation.

## Requirements And Specifications

- Product requirements and engineering rules currently live in `SPEC.md`.
- Current generated project specifications use the Phase 1 artifact convention in `apps/electron-ui/src/lib/projectArtifacts.ts`.
- The active generated specification path is `systems/general-design/specifications/general-design-spec.md` under a selected project workspace.
- Project manifests record specification artifacts through `ProjectManifest` entries with the `specification` artifact type.

## Calculations

- Rotor derived calculations and request validation live in `apps/electron-ui/src/lib/validation.ts`.
- Matching SolidWorks driver request validation lives in `solidworks-driver/src/HEERO.SolidWorksDriver/RequestValidator.cs`.
- Driver-side design justification output lives in `solidworks-driver/src/HEERO.SolidWorksDriver/DesignJustificationWriter.cs`.
- Generated Phase 1 calculation reports use `systems/general-design/calculation-reports/general-design-calculations.md`.

## Design Gates

- Gate names and initial approval records are defined in `apps/electron-ui/src/lib/projectArtifacts.ts`.
- User approval behavior is coordinated from `apps/electron-ui/src/electron/main.ts`.
- Agent approval request types live under `apps/electron-ui/src/lib/agent`.
- There is not yet a standalone executable gate checker. Milestone 1 should add a checker around the existing manifest and approval artifacts.

## Artifacts And Project State

- Phase 1 folders and serial conventions are defined in `apps/electron-ui/src/lib/projectArtifacts.ts`.
- Agent artifact writes and manifest upserts live in `apps/electron-ui/src/electron/agent/artifactService.ts`.
- Current local project state lives under `project/current`.
- Workspace selection state lives in `project/current/workspace.json`.
- Generated project manifests are named `manifest.json` and should remain the main artifact registry.

## CAD Integration

- Electron currently calls the SolidWorks driver from `apps/electron-ui/src/electron/main.ts`.
- The C# driver entry point is `solidworks-driver/src/HEERO.SolidWorksDriver/Program.cs`.
- Driver request and result models live in `solidworks-driver/src/HEERO.SolidWorksDriver/Models`.
- Existing SolidWorks automation modules include `SolidWorksConnector.cs`, `RotorBuilder.cs`, `BladeBuilder.cs`, `AssemblyBuilder.cs`, and `ParasolidExporter.cs`.
- Geometry IR schema lives at `schemas/geometry-ir.schema.json`.
- Python kernel runners live at `geometry-kernels/` with CLI entry `geometry-kernels/run.py`.
- SolidWorks `kernel_geometry_release` mode imports kernel STEP via `KernelGeometryReleaseBuilder.cs` (no COM sketch authoring).
- Vite geometry preview route: `/preview/geometry?artifactRoot=...` in `apps/electron-ui`.

## Analysis And Simulation

- Analysis contracts and plugin metadata live in `apps/electron-ui/src/lib/analysis.ts`.
- Analysis job creation and execution orchestration live in `apps/electron-ui/src/electron/main.ts`.
- Mock solver runners live in `analysis-runners/fea`, `analysis-runners/cfd`, and `analysis-runners/neutron`.
- These scaffolds produce deterministic artifacts but do not claim real solver physics.

## Audit And Logging

- Project memory lives in `PROJECT_LOG.md`.
- Agent run log helpers live in `apps/electron-ui/src/electron/agent/projectLog.ts`.
- SolidWorks CAD learning notes are written by `solidworks-driver/src/HEERO.SolidWorksDriver/CadLearningNoteWriter.cs`.
- Project workspaces already include a `logs` folder convention through `phaseOneProjectFolders`.
- Milestone 1 audit records should attach to the project workspace `logs` convention and should not replace `PROJECT_LOG.md`.

## Dormant Frontend Experiment

- The Electron app, React UI, project dashboard, file browser, output panel, analysis screen, and chat UI live in `apps/electron-ui`.
- The current UI remains useful as an experimental/dormant frontend and local workflow harness.
- Milestone 1 should not delete, move, or rename this code. The interface pivot makes Cursor, Codex, VS Code agents, CLI users, and MCP-compatible clients the primary frontends.

## Reuse Targets For Milestone 1

- Reuse `ProjectManifest`, `ProjectManifestEntry`, `ArtifactType`, `ArtifactStatus`, `phaseOneProjectFolders`, and `phaseOneApprovalGates` from `apps/electron-ui/src/lib/projectArtifacts.ts`.
- Reuse validation logic from `apps/electron-ui/src/lib/validation.ts`.
- Reuse manifest and project folder conventions from the existing Electron app rather than creating a second project model.
- Add CLI and MCP wrappers around one shared Node-side tool service so business logic stays in one place.
