# TurboForge Living Specification

TurboForge is a desktop engineering assistant for designing, validating, and organizing complex assemblies. Its long-term role is to act like a factory engineer on the user's desktop: helping turn a high-level design intent into specifications, calculations, CAD models, analysis packages, bills of materials, vendor documentation, and assembly-ready outputs.

This document is the authoritative living specification for the project. When TurboForge changes, this document must change with it.

## Table Of Contents

- [Spec Authority](#spec-authority)
- [Project Log](#project-log)
- [Product Vision](#product-vision)
- [Current Implementation Baseline](#current-implementation-baseline)
- [Professional Engineering Rules](#professional-engineering-rules)
  - [Maintainability](#maintainability)
  - [Debugging And Logging](#debugging-and-logging)
  - [Regulated Information And Atomic Energy Act Commit Boundaries](#regulated-information-and-atomic-energy-act-commit-boundaries)
  - [Errors And Failure Modes](#errors-and-failure-modes)
  - [Feature Completion Loop](#feature-completion-loop)
  - [Testing And Validation](#testing-and-validation)
  - [Data Contracts](#data-contracts)
  - [AI Operating Model And Boundaries](#ai-operating-model-and-boundaries)
  - [No Oatmeal Generators](#no-oatmeal-generators)
  - [UI Standards](#ui-standards)
- [Target Workflow](#target-workflow)
- [Architecture Direction](#architecture-direction)
  - [Interface Pivot](#interface-pivot)
- [AI Design Module Library](#ai-design-module-library)
- [CAD Recipe Provenance And Part History](#cad-recipe-provenance-and-part-history)
- [CAD And Modeling Strategy](#cad-and-modeling-strategy)
  - [CAD And Diagram Application Integration](#cad-and-diagram-application-integration)
  - [Visio Professional 2D Diagram Strategy](#visio-professional-2d-diagram-strategy)
- [OEM Part Sourcing Engine](#oem-part-sourcing-engine)
- [Analysis Strategy](#analysis-strategy)
- [Design Modes](#design-modes)
- [Module Roadmap](#module-roadmap)
- [Project Artifact Folder Layout](#project-artifact-folder-layout)
- [Bill Of Materials Standards](#bill-of-materials-standards)
- [User Approval Gates](#user-approval-gates)
- [Output Standards](#output-standards)
- [Definition Of Done](#definition-of-done)
- [First Implementation Milestone](#first-implementation-milestone)
- [Immediate Next Priorities](#immediate-next-priorities)

## Spec Authority

- `SPEC.md` in the repository root is the source of truth for product intent, engineering rules, architecture direction, and module roadmap.
- Existing code may be ahead of or behind this document during active development, but completed work is not considered done until the spec is updated to match the shipped behavior.
- If another document conflicts with this file, this file wins unless the user explicitly says otherwise.
- Major feature work must update this spec before or during implementation, not as a forgotten cleanup task weeks later.
- Each new module should include its purpose, inputs, outputs, failure modes, user-facing behavior, and validation strategy in this document or in a linked module spec.

## Project Log

- `PROJECT_LOG.md` in the repository root is the running project memory for the Forge agent and TurboForge development work.
- The log must be maintained in newest-first order: recent updates are prepended at the top, and older updates move downward.
- Each meaningful implementation pass should add or update a concise entry that summarizes what changed, which files or systems were touched, validation results, known limitations, and the likely next step.
- The agent should read this log as part of project context before planning work so it can understand where the project has been and what it is doing next.
- The log is not a substitute for `SPEC.md`. `SPEC.md` defines rules and intended behavior; `PROJECT_LOG.md` records recent project history and working state.

## Product Vision

TurboForge is intended to become a professional engineering workbench for complex physical systems, not a toy CAD prompt box. It should support designing assemblies such as compressors, turbines, heat exchangers, pumps, piping systems, pressure vessels, vehicles, advanced machines, plant systems, robotic systems, and other multi-part engineered products.

TurboForge is an AI-driven system design application. The AI is the primary working engine: it performs the heavy lifting of specification drafting, subsystem planning, calculations, design reasoning, lookup work, reference citation, CAD request generation, analysis setup, result interpretation, and iterative refinement. The user acts as the navigator and responsible reviewer, steering the project part by part, setting intent, checking assumptions, approving gates, and correcting direction when needed.

SolidWorks is the primary 3D CAD automation target. TurboForge should generate deterministic scripts or structured driver requests that interact with SolidWorks to create real parts, assemblies, drawings, exports, and analysis handoff files. Microsoft Visio Professional is the selected first 2D diagram automation target for P&IDs, process flow diagrams, electrical diagrams, loop sheets, system diagrams, and planning diagrams on machines where Visio Professional is installed.

The end goal is a workflow where the user can start with a high-level design goal, such as "design a compressor assembly" or "design a plant subsystem," and TurboForge helps break it down into professional engineering phases:

1. Define the high-level specification.
2. Identify major subsystems and components.
3. Plan one build segment at a time.
4. Generate detailed component specifications.
5. Produce calculations, mathematical proofs, assumptions, and design justifications.
6. Generate CAD models through controlled SolidWorks automation.
7. Package and run analysis workflows such as FEA, CFD, thermal analysis, and neutron transport where applicable.
8. Iterate geometry and requirements based on analysis results.
9. Mark parts or assemblies as beta complete only when the required checks pass.
10. Produce full-scale CAD, simplified large-assembly models, drawings, scale-model exports, BOMs, and vendor documentation.

## Current Implementation Baseline

TurboForge currently includes:

- An Electron desktop application using React, TypeScript, Vite, and Electron.
- A project dashboard, file browser, output panel, agent chat panel, and analysis screen.
- Design target options for components and systems such as pressure vessels, boilers, heat exchangers, reactor cores, compressors, turbines, pumps, motors, switchgear, P&IDs, balance of plant, OEM component identification, and custom targets.
- Workflow modes for specification, calculation, and model work.
- A structured build request for an axial compressor rotor.
- Validation and derived rotor calculations before CAD execution.
- AI-driven engineering workflow through an AI provider API, with the product direction requiring open-ended AI design work rather than fixed in-system prompt parsers or prebuilt oatmeal generators.
- User-editable generated markdown specifications and AI-written CAD-driving scripts, so the user can manually correct, extend, or override the AI's work at the artifact level.
- A .NET 6 Windows SolidWorks driver using SolidWorks COM automation.
- Rotor, blade, and rotor assembly generation for the current compressor rotor path.
- SolidWorks native output, Parasolid export, STL export, design justification output, build result output, and CAD learning notes.
- A draft axial-compressor design module scaffold under `design-library/axial-compressor/`, including module metadata, parameter schema, SolidWorks recipe outline, example pointer, and validation cases.
- Scaffolded FEA, CFD, and neutron transport job packages that write deterministic artifacts but do not yet run real solver physics.

Important current limitation: the app has broader UI intent than implemented CAD capability. The only real CAD generation path today is the first-pass axial compressor rotor/assembly flow. Other design targets are product direction and UI scaffolding until their own validated modules exist.

Known quality item: keep schemas, examples, TypeScript contracts, and C# request models synchronized. Any field used by the app or driver, including blade attachment data, must be represented consistently across all contracts and examples.

## Professional Engineering Rules

These rules apply to every future change unless the user explicitly overrides them for a short-lived experiment.

### Maintainability

- No single source file or script should exceed 2,000 lines. If a file approaches that size, split it by responsibility before adding more feature code.
- Large React components must be broken into focused components, hooks, or utility modules when the UI area becomes hard to reason about.
- Shared behavior belongs in named functions or modules, not repeated inline blocks.
- Avoid speculative abstractions. Add structure when it removes real complexity or matches an established project pattern.
- Keep module boundaries clear: UI orchestration, AI system-design orchestration, validation, file contracts, solver adapters, and CAD drivers should not blur into one another.
- Generated files and build artifacts should not be edited by hand.

### Debugging And Logging

- Temporary debug logs, console prints, probe outputs, and throwaway instrumentation must be removed or converted into intentional diagnostics before work is considered complete.
- Persistent logs must have a clear audience: user-facing status, developer diagnostics, solver logs, CAD build logs, or audit records.
- Logs must not leak secrets, API keys, proprietary customer data, or unnecessary file contents.
- Long-running processes should expose phase progress where practical so failures do not appear frozen.
- Errors should include enough context to diagnose the failed operation without requiring the user to reproduce blindly.

### Regulated Information And Atomic Energy Act Commit Boundaries

TurboForge may eventually handle projects, analyses, or vendor materials that intersect nuclear, radiological, export-controlled, security-sensitive, or otherwise regulated engineering domains. The repository must not be used as a storage location for controlled information. This product spec is an engineering control, not legal advice; when in doubt, stop and require qualified compliance review before committing or sharing files.

Do not commit any of the following to the repository:

- Information classified under U.S. law, Restricted Data, Formerly Restricted Data, National Security Information, Safeguards Information, or any material marked or reasonably suspected to be controlled under the Atomic Energy Act or related DOE/NRC rules.
- Nuclear weapon design information, weaponization details, special nuclear material production details, enrichment process details, reprocessing details, or other sensitive nuclear fuel-cycle technical data.
- Facility security information, physical protection plans, vulnerability analyses, access-control details, guard-force procedures, alarm layouts, camera layouts, cyber-security defensive details for regulated facilities, or emergency-response information not approved for public release.
- Export-controlled technical data, controlled unclassified information, ITAR/EAR-controlled files, proprietary customer data, vendor-confidential data, personally identifiable information, credentials, API keys, license files, or private certificates.
- Solver inputs, CAD files, diagrams, calculations, logs, screenshots, prompts, chat transcripts, vendor packets, or audit records containing any of the above.

Allowed repository content must be sanitized and non-sensitive: public documentation, generic schemas, mock examples, scaffold tests, toy geometries, synthetic data, public-domain references, and placeholders that cannot be used to infer controlled design details. If a workflow needs controlled project data, store it outside the repo in an approved location, keep only redacted references in project artifacts, and document that the real data is externally controlled.

### Errors And Failure Modes

- TurboForge must not fail silently.
- User-facing failures should explain what failed, where it failed, and what the user can do next when that is known.
- Internal errors should be captured in structured result objects when the surrounding workflow is file-based.
- Validation errors should be reported before CAD or solver execution whenever possible.
- Warnings are acceptable for degraded outputs, optional exports, missing noncritical artifacts, or scaffold limitations. Errors are required for failed required outputs.
- Catch blocks must not swallow exceptions without either rethrowing, recording an error, or returning an explicit failed result.

### Feature Completion Loop

Every meaningful feature follows this default loop:

1. Update or confirm the relevant spec section.
2. Implement the smallest useful slice.
3. Run the feature and debug it.
4. Remove temporary debug artifacts.
5. Perform a refactor pass while the feature context is still fresh.
6. Validate with tests, manual checks, or both, scaled to risk.
7. Update docs, examples, schemas, and result contracts as needed.
8. Record known limitations honestly.

This loop is part of the product discipline. TurboForge should not accumulate messy code just because features are being built quickly.

### Testing And Validation

- Tests should scale with risk and blast radius.
- Pure validation, parsing, calculation, contract, and analysis packaging code should have automated tests.
- SolidWorks COM automation may require manual Windows/SolidWorks integration checks, but deterministic request validation and output path logic should still be tested where possible.
- Solver scaffolds must test request packaging, file creation, result shape, and failure reporting.
- No solver scaffold may claim physically valid results until real meshing, solver execution, materials, boundary conditions, convergence checks, and postprocessing are implemented.
- Engineering calculations must state assumptions, units, equations, and limits of applicability.

### Data Contracts

- JSON schemas, TypeScript interfaces, C# models, examples, and generated request files must stay aligned.
- File-based contracts should be versioned when compatibility matters.
- Required fields should be explicit. Optional fields should have documented defaults or documented absence behavior.
- Units must be explicit in field names or unit metadata.
- Analysis and CAD handoff files must include enough provenance to trace which request generated which outputs.

### AI Operating Model And Boundaries

- AI is the primary operator for specification writing, parameter interpretation, planning, calculations, report drafting, lookup work, reference citation, CAD request generation, analysis setup, result interpretation, and design iteration.
- The user is the navigator and gatekeeper. The user sets goals, selects the next subsystem or part, reviews assumptions, approves phase gates, and redirects the AI when the design process needs correction.
- TurboForge should be designed around open-ended AI workflows through an AI provider API, not around fixed form filling alone.
- TurboForge should not include prebuilt local fallback generators that imitate AI design work. If the AI is unavailable or wrong, the user override path is manual editing of generated markdown specs, calculation reports, structured request files, and AI-written scripts that drive CAD programs.
- AI must not directly execute arbitrary CAD commands. It should produce structured, validated data for deterministic drivers.
- AI-generated engineering content must be labeled by workflow stage until validated by deterministic checks, solver results, cited references, or qualified human review.
- Safety-critical domains require conservative language, traceable assumptions, cited references where needed, and professional engineering review. TurboForge can drive and organize the workflow, but it does not replace licensed engineering approval.

### No Oatmeal Generators

TurboForge must not become a collection of hardcoded domain wizards that ask fixed questions and produce canned artifacts. The product direction is AI-driven engineering design, not prebuilt oatmeal generators.

An oatmeal generator is a domain-specific hardcoded flow such as:

```text
Choose compressor type.
Enter blade count.
Click Generate.
Receive canned output.
```

That pattern is not the main TurboForge design model.

TurboForge should use this model instead:

```text
User goal
  -> AI reads project state, prior modules, specifications, calculations, and constraints
  -> AI reasons through the design
  -> AI creates or updates reviewable artifacts
  -> validators and drivers check the artifacts
  -> user approves gates or edits artifacts
  -> deterministic drivers execute approved recipes
```

Allowed supporting tools:

- Parameter schemas.
- Validation forms.
- Artifact viewers.
- Approval dialogs.
- Generic recipe editors.
- Module browsers.
- Reusable driver operations.
- Templates used only as starting points.

Not allowed as the main design model:

- Fixed compressor wizards.
- Fixed P&ID wizards.
- Fixed heat exchanger generators.
- Hardcoded dropdown flows that bypass AI reasoning.
- Hidden canned outputs pretending to be engineering design.

The dividing line is:

```text
AI and reusable modules decide what to design.
Deterministic drivers decide how to safely execute approved operations.
```

Drivers may expose deterministic operations such as `createBladeLoft`, `patternCircular`, `dropShape`, `connectShapes`, or `setShapeData`. Those operations are not oatmeal generators. They are execution primitives. If a workflow starts becoming a hardcoded domain wizard, it should be converted into an AI-authored module with a README, schema, calculations, recipe, examples, tests, history, validation state, and approval gates.

### UI Standards

- The UI should feel like professional engineering software: dense enough for real work, readable, predictable, and responsive.
- Avoid oversized novelty controls, cartoon styling, or "clown button" interfaces.
- Command buttons should use professional SVG icons instead of large text labels, text-symbol stand-ins, or emoji as the primary visual language.
- Icon buttons must include accessible labels and hover text that states the action name.
- TurboForge's preferred icon style is clean line-art SVG, with Lucide React as the initial application icon library.
- Important actions must show state: pending, running, succeeded, failed, cancelled, or blocked.
- Destructive or expensive operations need clear confirmation or a reversible staging step.
- The design target menu should support both high-level system starts and detailed subsystem work.
- The application should keep project files visible and understandable so the user can inspect what TurboForge produced.

## Target Workflow

TurboForge should eventually support this end-to-end workflow.

```mermaid
flowchart TD
    user[User] --> desktop[TurboForge Desktop]
    desktop --> highLevelSpec[High Level Specification]
    highLevelSpec --> systemBreakdown[System Breakdown]
    systemBreakdown --> subsystemPlan[Subsystem Plan]
    subsystemPlan --> detailedSpec[Detailed Component Spec]
    detailedSpec --> calculations[Calculations And Proofs]
    calculations --> cadModel[SolidWorks CAD Model]
    cadModel --> analysisPackage[Analysis Package]
    analysisPackage --> solverRun[Solver Execution]
    solverRun --> resultReview[Result Review]
    resultReview --> designIteration[Design Iteration]
    designIteration --> betaComplete[Beta Complete Part]
    betaComplete --> assemblyIntegration[Assembly Integration]
    betaComplete --> scaleExport[Scale Model Export]
```

The workflow should support stopping points. A user should be able to use TurboForge only for specifications, only for calculations, only for CAD generation, only for analysis packaging, or for the full sequence.

## Architecture Direction

TurboForge should remain a desktop-first system with explicit files and deterministic build steps.

```mermaid
flowchart TD
    electronUi[Electron React UI] --> aiLayer[AI System Design Layer]
    electronUi --> workspace[Project Workspace]
    aiLayer --> validation[Validation And Schemas]
    validation --> requestFiles[Structured Request Files]
    requestFiles --> cadDriver[SolidWorks Driver]
    cadDriver --> cadOutputs[CAD Outputs]
    cadOutputs --> analysisHandoff[Geometry Manifest]
    analysisHandoff --> solverAdapters[Solver Adapters]
    solverAdapters --> analysisResults[Analysis Results]
    analysisResults --> reports[Reports And Decisions]
    reports --> workspace
```

Preferred architecture rules:

- The UI coordinates workflows but does not embed CAD or solver implementation details.
- The AI layer drives the engineering workflow and produces validated intent, cited reasoning, structured requests, reports, and reviewable decisions.
- Schemas define file contracts between modules.
- The SolidWorks driver owns SolidWorks-specific automation.
- Solver adapters own analysis packaging and execution details.
- Project workspaces store user-visible artifacts, logs, requests, results, CAD files, STL files, reports, and analysis job folders.

### Interface Pivot

TurboForge is pivoting away from being primarily a standalone AI chat/UI application and toward being the engineering backend, validation layer, artifact authority, CAD/CAE integration system, CLI surface, and MCP tool server for AI-accessible physical design.

The preferred frontend for agent-driven work is Cursor, Codex, VS Code agents, MCP-compatible clients, or CLI users. The existing Electron UI, chat panel, app shell, project dashboard, file browser, and analysis screen remain preserved as dormant or experimental frontend work unless the user explicitly asks to revive or extend them.

Interface work must wrap existing TurboForge modules and project files. It must not create a replacement repository layout or a parallel architecture for requirements, specifications, calculations, gates, artifacts, CAD, or audit logging.

## AI Design Module Library

TurboForge should grow a reusable AI-authored design module library. The AI should not reinvent an axial compressor, heat exchanger, pump, or diagram workflow from scratch every time. When the AI creates useful engineering work, it should package that work into a module the system can inspect, reuse, validate, and improve.

An AI design module is more than a loose script. It is a folder of reviewable artifacts that explains what the module does, what inputs it accepts, how to run it, what outputs it produces, and how trustworthy it is.

Recommended module shape:

```text
design-library/
  axial-compressor/
    README.md
    module.json
    parameters.schema.json
    calculations.md
    solidworks.recipe.json
    examples/
      single-stage-example.json
    tests/
      validation-cases.json
```

Module responsibilities:

- `README.md` explains the engineering purpose, assumptions, usage, limitations, and revision notes.
- `module.json` identifies the module, supported CAD/diagram targets, required inputs, expected outputs, maturity level, and entrypoint recipe or script.
- `parameters.schema.json` defines validated user/project inputs such as blade count, hub radius, tip radius, stages, RPM, material, pressure ratio, or diagram-specific parameters.
- `calculations.md` records equations, assumptions, units, references, and design justification used by the module.
- CAD or diagram recipes define allowed operations for the relevant driver, such as sketches, revolves, extrudes, lofts, patterns, mates, exports, drawing creation, or 2D diagram elements.
- Examples provide known-good input sets for reuse and regression checks.
- Tests or validation cases define what must still work when the module is changed.

`module.json` is the module manifest. It should not contain the full CAD recipe, calculation report, or documentation body. It should identify the module and point to the artifacts that make the module usable.

Recommended `module.json` shape:

```json
{
  "schemaVersion": "0.1",
  "moduleId": "axial-compressor",
  "moduleSerial": "TF-MOD-000001",
  "name": "Axial Compressor Design Module",
  "version": "0.1.0",
  "maturity": "draft",
  "description": "Generates specifications, calculations, CAD recipes, and analysis packages for axial compressor rotor and stage design.",
  "supportedDesignTargets": ["compressor"],
  "supportedWorkflowModes": ["specification", "planning", "calculation", "model", "analysis"],
  "supportedCadTargets": [
    {
      "driver": "solidworks",
      "documentTypes": ["part", "assembly"],
      "recipe": "solidworks.recipe.json"
    }
  ],
  "parameterSchema": "parameters.schema.json",
  "entrypoints": {
    "readme": "README.md",
    "calculation": "calculations.md",
    "cadRecipe": "solidworks.recipe.json",
    "examples": "examples/",
    "tests": "tests/"
  },
  "expectedArtifacts": [
    "specification",
    "calculation_report",
    "cad_recipe",
    "cad_part",
    "cad_assembly",
    "parasolid",
    "stl",
    "geometry_manifest",
    "analysis_package"
  ],
  "provenance": {
    "createdAt": "2026-06-11T00:00:00.000Z",
    "createdBy": "TurboForge AI",
    "sourceDocuments": [],
    "revisionHistory": [
      {
        "version": "0.1.0",
        "date": "2026-06-11",
        "reason": "Initial module draft."
      }
    ]
  },
  "validation": {
    "status": "not_validated",
    "lastRunId": null,
    "lastRunAt": null,
    "knownGoodExamples": [],
    "requiredChecks": [
      "schema_valid",
      "recipe_valid",
      "cad_build_completes",
      "expected_outputs_exist"
    ]
  },
  "limits": {
    "supportedUnits": {
      "length": ["mm"],
      "angle": ["deg"]
    },
    "unsupportedFeatures": [
      "multi-stage compressor stack",
      "stator generation",
      "real CFD validation"
    ]
  }
}
```

Module manifest requirements:

- `moduleId`, `moduleSerial`, `name`, `version`, and `maturity` identify the reusable engineering package.
- `supportedDesignTargets`, `supportedWorkflowModes`, and `supportedCadTargets` define where the module is allowed to be used.
- `parameterSchema` links to the input contract instead of embedding all parameter rules in the manifest.
- `entrypoints` links to the human-readable README, calculation document, CAD recipe, examples, and tests.
- `expectedArtifacts` declares what the module is expected to produce.
- `provenance` records creation metadata, source documents, and revision history.
- `validation` records the latest technical check state, known-good examples, last run, and required checks.
- `limits` documents supported units and known unsupported features.

Maturity and validation are related but separate. `maturity` describes how trusted the module is as a reusable engineering package. `validation.status` describes the latest technical check result. A module can be `draft` while its schema is valid, or `certified` while a new revision is temporarily failing validation.

Recommended `validation.status` values:

- `not_validated`
- `schema_valid`
- `recipe_valid`
- `passing`
- `failing`
- `blocked`

The preferred flow is:

```text
User intent
  -> AI searches the design module library
  -> AI reads the module README, schema, examples, and validation history
  -> AI instantiates or revises the module for the current project
  -> Driver validates the structured recipe or script
  -> Driver executes allowed CAD or diagram operations
  -> Driver returns logs, results, screenshots, exports, and errors
  -> AI reviews the results and iterates with user approval
```

Design modules should have maturity levels:

- `draft`: AI-authored and reviewable, but not trusted yet.
- `runs`: executed successfully at least once.
- `validated`: passed defined checks and produced expected artifacts.
- `certified`: user-approved as reusable for future work.
- `deprecated`: replaced by a better module or no longer recommended.

For the current compressor work, TurboForge is evolving from one fixed rotor request into an axial compressor design module. The first draft lives at `design-library/axial-compressor/` and owns compressor-specific module metadata, parameter schema, SolidWorks recipe outline, examples, validation cases, and rollout rules. Future modules should follow the same pattern for 2D CAD and diagram drivers, with Microsoft Visio Professional as the first diagram target for P&IDs, PFDs, electrical diagrams, loop sheets, and system diagrams.

## CAD Recipe Provenance And Part History

Every AI-generated CAD recipe must be traceable back to the engineering documents that produced it. TurboForge is not allowed to produce orphan CAD. A user or reviewer must be able to open a generated part months later and determine which specification, calculations, recipe, analysis reports, proofing documents, and user approvals caused that part to exist in its current form.

The CAD recipe format should include provenance metadata alongside the executable recipe operations:

```json
{
  "recipeVersion": "0.1",
  "recipeId": "cad-recipe-000001",
  "recipeSerial": "TF-CAD-000001",
  "generatedAt": "2026-06-11T00:00:00.000Z",
  "generatedBy": "TurboForge AI",
  "sourceDocuments": [
    {
      "type": "specification",
      "id": "spec-000001",
      "serial": "TF-SPEC-000001",
      "path": "project/current/specifications/axial-compressor-spec.md",
      "revision": "A"
    },
    {
      "type": "calculation_report",
      "id": "calc-000001",
      "serial": "TF-CALC-000001",
      "path": "project/current/calculation reports/rotor-sizing.md",
      "revision": "A"
    }
  ],
  "history": [
    {
      "revision": "A",
      "reason": "Initial rotor recipe generated from approved specification and calculation report.",
      "sourceDocumentSerials": ["TF-SPEC-000001", "TF-CALC-000001"]
    }
  ],
  "operations": []
}
```

Recipe history requirements:

- The exact CAD recipe used to build a part must be saved as a project artifact.
- Each recipe revision must record why it changed and which source documents justified the change.
- Standard JSON does not support comments, so durable explanation should be stored in explicit fields such as `description`, `notes`, `history`, and `sourceDocuments`, or in a paired markdown README. If TurboForge later supports JSONC for human editing, the executable recipe should still be normalized into strict JSON before driver execution.
- A newer recipe must not overwrite the old recipe without preserving revision history.
- Recipes generated after FEA, CFD, neutron transport, thermal analysis, or other proofing work must cite those proofing documents as new source documents.

Generated CAD files must carry provenance inside the CAD document custom properties whenever the target CAD system supports it. For SolidWorks, the driver should write custom properties on each generated part and assembly.

Minimum CAD custom properties:

- `TurboForgeProjectName`
- `TurboForgePartId`
- `TurboForgePartSerial`
- `TurboForgeModuleId`
- `TurboForgeModuleVersion`
- `TurboForgeSpecSerials`
- `TurboForgeCalculationSerials`
- `TurboForgeCadRecipeSerial`
- `TurboForgeAnalysisSerials`
- `TurboForgeProofDocumentSerials`
- `TurboForgeGeneratedAt`
- `TurboForgeGeneratedBy`
- `TurboForgeMaturity`
- `TurboForgeSourceManifestPath`

Traceability must continue through the full design lifecycle. When an FEA, CFD, neutron transport, thermal analysis, vendor review, manufacturing review, or other proofing document modifies the design, that document becomes part of the part history. The next CAD recipe and generated CAD file must reference it. A generated part should carry enough custom-property history for a reviewer to trace its lineage back through the specification, calculations, recipe revisions, analysis reports, proofing documents, and approvals that shaped it.

## CAD And Modeling Strategy

SolidWorks is the first-class CAD target. TurboForge should use SolidWorks automation for:

- Parametric part generation.
- Assembly creation.
- Large assembly management.
- Simplified shells, envelopes, and lightweight representations.
- Parasolid, STL, STEP, drawing, and other exports when supported.
- Design tables or configuration-driven variants where useful.

### Geometry IR And Kernel Authoring (Primary Path)

TurboForge is adopting a **Geometry IR → Python kernel → artifact exports → browser preview → thin SolidWorks import** pipeline as the primary CAD authoring path for new work.

- **Geometry IR** (`*.geometry-ir.json`, schema at `schemas/geometry-ir.schema.json`) is the language-neutral build recipe produced by calculations, agents, or human authors.
- **geometry-kernels** (`geometry-kernels/`) validates IR and executes it through pluggable B-rep backends (first backend: `build123d`).
- Kernel outputs are auditable files: `part.step`, `part.stl`, `metrics.json`, optional `preview.png`, `geometry_check_result.json`, and `kernel_build_result.json`.
- **Geometry check feedback loop** runs after every kernel build (and via `turboforge geometry check`). Checks are declared in Geometry IR (`geometryChecks`) and expanded from `validationHints`. Blocking check failures set `kernel_build_result.success = false` and block `kernel_geometry_release` SolidWorks import until resolved.
- **Browser preview** is served from the preserved Electron/Vite dev app at `/preview/geometry?artifactRoot=...` for agent-visible geometry feedback without SolidWorks viewport access. Preview must surface `geometry_check_result.json` status, not only STL/metrics file presence.
- **SolidWorks COM sketch authoring** remains available for legacy paths, but new releases should prefer `cad_construction.mode = kernel_geometry_release`, which imports kernel STEP and saves native `.SLDPRT`, Parasolid, and STL only.
- **Cassette stator lamination stack gate:** Stage motor CAD must build and preview the full active-stack lamination (`lamination_axial_stack` IR op, `stack_mode=full_active_stack`) before coils, rotor bars, or full motor-section assembly. COM `StatorFullRingLaminationBuilder` via `cassette_motor_section` + `stator_lamination_sheet` is deprecated and rejected at validation.

Do not merge Geometry IR into geometry manifests. IR is the build recipe; `geometry-manifests/` remains the output index for analysis and CAD handoff.

Future CAD-related capabilities:

- Generate scale models suitable for small 3D printers.
- Maintain full-scale and scale-model variants side by side.
- Import OEM CAD files from vendor websites when licensing and access terms allow it.
- Place OEM components into assemblies instead of rebuilding standard catalog parts from scratch.
- Generate and maintain BOMs with part numbers, vendors, quantities, materials, revision status, and procurement notes.
- Produce vendor specification packets for purchased parts.
- Manage assembly simplification so large projects remain usable on normal desktop hardware.

### CAD And Diagram Application Integration

TurboForge should feel integrated with SolidWorks, Visio, and future CAD or diagram tools, but it should not begin by physically embedding those applications inside the Electron window. The preferred model is:

```text
TurboForge Desktop
  -> AI system design layer
  -> CAD or diagram session manager
  -> validated driver or add-in bridge
  -> native SolidWorks, Visio, or CAD application window
```

The native engineering application should remain the native engineering application. TurboForge should launch it, attach to it, monitor it, send validated recipe/script operations to it, receive logs and outputs from it, and keep the project artifacts visible in TurboForge.

Reasons to avoid direct window embedding as the primary architecture:

- Native CAD applications are large, stateful Windows programs with their own focus, shortcut, DPI, licensing, crash recovery, and document-management behavior.
- Treating a CAD application as a child window of Electron can create brittle focus and input routing problems.
- Public automation APIs, local drivers, and add-ins provide a cleaner and more supportable integration path.

TurboForge can still provide a "wrapped around it" experience through orchestration:

- Launch or attach to SolidWorks, Visio, or another supported tool.
- Show live status, logs, generated artifacts, and AI reasoning in TurboForge.
- Open generated files in the native application.
- Execute validated AI-authored recipes or scripts through the driver.
- Read back result files, errors, screenshots, exports, and model or diagram state where available.
- Provide a future native task pane, toolbar, or add-in panel inside the CAD application when useful.

SolidWorks and Visio integrations should use public extension and automation mechanisms. For local or internal TurboForge use, building drivers, macros, add-ins, task panes, or Office-style integrations should not require coordination with the software OEMs, provided the user has properly licensed software and TurboForge uses supported public APIs. Broad commercial distribution may require normal installer signing, security review, packaging, or marketplace considerations, but the engineering architecture should not depend on OEM coordination.

### Visio Professional 2D Diagram Strategy

Microsoft Visio Professional is the initial 2D diagram application target for TurboForge. The first Visio driver should focus on engineering diagrams where Visio is strong, not precision mechanical drafting.

Initial Visio diagram targets:

- P&ID diagrams.
- Process flow diagrams.
- Electrical diagrams.
- Loop sheets.
- System block diagrams.
- Planning and layout diagrams.

Preferred Visio execution model:

```text
AI writes diagram recipe
  -> TurboForge validates the recipe
  -> Visio driver executes locally through supported Visio automation
  -> Visio saves .vsdx and export artifacts
  -> TurboForge registers outputs, provenance, and approval records
```

The Visio driver should use local desktop automation through the Visio object model when Visio Professional is installed. TurboForge should not depend on a cloud Visio API for diagram creation because the practical automation path is local Visio automation or direct `.vsdx` file generation. Direct `.vsdx` package/XML generation may become useful later, but local Visio automation is the preferred first implementation path.

Visio-generated diagrams must follow the same traceability rules as SolidWorks output. Diagram files should be registered in `manifest.json`, linked to source specifications and calculations, and exported with reviewable artifacts where practical.

## OEM Part Sourcing Engine

TurboForge should prefer purchased, standard, and OEM components over custom-designing parts that already exist in the market. The system is not meant to custom design the entire planet. When a component is commercially available, TurboForge should help identify, compare, document, and integrate the right purchased part.

The OEM Part Sourcing Engine should support components such as anti-surge valves, fittings, flanges, pipes, instruments, motors, pumps, actuators, sensors, electrical devices, controls hardware, and other non-fabricated or purchased assemblies.

Preferred sourcing workflow:

```text
Design requires a component
  -> AI decides whether it should be purchased or custom designed
  -> AI searches OEM, distributor, catalog, and standards sources
  -> AI produces good / better / best candidate options
  -> AI writes an OEM part specification document
  -> AI prepares an RFQ-ready package
  -> AI locates datasheets and downloadable CAD when available
  -> AI falls back to authorized catalog CAD or standards-derived CAD when OEM CAD is unavailable
  -> user approves the selection or asks for another search pass
  -> selected part, CAD, datasheets, RFQ, and decision record are registered in `manifest.json`
```

Recommended sourced-part artifact layout:

```text
systems/axial-compressor/vendor-data/anti-surge-valve/
  oem-part-spec.md
  sourcing-options.json
  rfq-package.md
  vendor-links.json
  decision-record.md
  datasheets/
  cad-files/
```

The good / better / best comparison should capture:

- Manufacturer or vendor.
- Part number and configuration.
- Size, rating, material, and connection type.
- Relevant standards such as ASME, ANSI, API, ISO, NEMA, IEC, or project-specific standards.
- Operating range, service conditions, media compatibility, pressure, temperature, and environmental limits where applicable.
- Availability, lead time, and public cost signals when available.
- Datasheet availability.
- CAD availability and CAD source.
- Confidence level and recommendation rationale.
- Known risks, unknowns, and required vendor clarifications.

The OEM part specification document should be RFQ-ready. It should include:

- Required service conditions.
- Fluid, media, electrical service, or operating environment as applicable.
- Size, rating, class, material, and connection requirements.
- Applicable codes and standards.
- Performance requirements.
- Documentation requested from the vendor.
- CAD model requested from the vendor.
- Datasheets, manuals, certificates, compliance documents, and inspection documents requested.
- Candidate good / better / best options.
- Open questions for the OEM or distributor.

CAD sourcing priority:

- `oem_cad`: direct CAD from the manufacturer or OEM. This is preferred.
- `authorized_catalog_cad`: CAD from an authorized distributor or catalog source such as McMaster-Carr, TraceParts, 3D ContentCentral, or a supplier portal.
- `standards_derived_cad`: CAD generated or selected from an industry standard when the part follows a known dimensional standard, such as ASME flanges or standard pipe fittings.
- `placeholder_envelope`: simplified geometry for early layout only. This must be marked as not final and not procurement-ready.

Every sourced CAD file must record provenance:

- Source URL or source system.
- Manufacturer, distributor, or catalog source.
- Download timestamp.
- Part number, configuration, and revision when available.
- File format and units.
- License, terms, or usage note when available.
- Whether the model is OEM CAD, authorized catalog CAD, standards-derived CAD, or placeholder/envelope geometry.
- Source document serials and approval serials that justified use of the part.

Standards-derived CAD must be honest about its origin. If an OEM does not publish CAD for an ASME flange, TurboForge may use an authorized catalog model or generate/select standards-derived geometry, but the model history must state that the geometry came from a catalog or standard and is not an OEM-certified model unless the OEM confirms it.

Sourced parts must follow the same traceability rules as custom CAD. CAD custom properties should identify sourced-part serials, vendor part numbers, source type, source URL, source manifest path, RFQ serials, and approval records where the target CAD system supports custom properties.

OEM and vendor actions that reach outside the local project, including web searches, CAD downloads, and RFQ package generation for external use, should be approval-gated or covered by explicit approval-list rules.

## Analysis Strategy

TurboForge should support analysis as a controlled engineering workflow, not as a black box.

Current scaffold targets:

- FEA structural packages targeting CalculiX-style workflows.
- CFD case packages targeting OpenFOAM or SU2-style workflows.
- Neutron transport packages targeting OpenMC-style workflows.

Future analysis requirements:

- Mesh generation or integration with meshing tools.
- Explicit materials and boundary conditions.
- Solver executable configuration.
- Hardware profiles for CPU, MPI, GPU, and remote execution where the solver supports them.
- Convergence checks and solver log parsing.
- Result extraction into structured metrics.
- Report generation with assumptions, setup, warnings, and limits.
- Iteration recommendations linked back to geometry and requirements.

Analysis modules must distinguish between scaffolded artifacts, attempted solver runs, completed solver runs, and validated engineering conclusions.

## Design Modes

TurboForge should support at least these workflow modes:

- **Specification mode**: define goals, constraints, standards, operating envelope, interfaces, materials, performance targets, and acceptance criteria.
- **Planning mode**: break a system into subsystems, choose a build segment, identify dependencies, and define the next module scope.
- **Calculation mode**: produce calculations, equations, assumptions, units, proof reports, and design justification.
- **Model mode**: generate or update CAD model requests and execute deterministic CAD drivers.
- **Analysis mode**: package, run, and review FEA, CFD, thermal, neutron, or other solver workflows.
- **Assembly mode**: integrate beta-complete components into larger assemblies while managing simplification, references, and BOMs.

The current UI exposes specification, calculation, and model modes. Planning, analysis, and assembly behavior should be expanded deliberately as modules mature.

## Module Roadmap

TurboForge should be built one key module at a time. Each module should produce useful artifacts before the next layer depends on it.

### Phase 1: Stabilize Current Rotor Workflow

- Keep axial compressor rotor generation reliable.
- Synchronize schemas, examples, TypeScript types, and C# models.
- Improve validation and error messages.
- Keep build outputs organized and traceable.
- Split oversized UI code before it becomes hard to maintain.
- Preserve SolidWorks manual integration checks.

### Phase 2: Professional Project Specification

- Add a high-level project start flow.
- Let the user define broad projects such as a compressor, turbine, heat exchanger, vehicle subsystem, or plant system.
- Generate project-level specs and subsystem breakdowns.
- Track assumptions, constraints, standards, and acceptance criteria.

### Phase 3: Subsystem Planning

- Add explicit planning for one subsystem at a time.
- Identify interfaces, required calculations, expected CAD artifacts, expected analysis packages, and BOM needs.
- Keep plans tied to project files and chat context.

### Phase 4: Calculation And Proof Reports

- Generate structured calculation reports.
- Include equations, units, assumptions, source data, safety factors, and limits.
- Link calculation outputs to CAD parameters and analysis requests.

### Phase 5: CAD Generation Expansion

- Expand beyond the first compressor rotor.
- Add stators, housings, shafts, heat exchangers, piping components, supports, and other targeted modules one at a time.
- Add assembly generation and simplified large assembly representations.
- Add scale-model export behavior.

### Phase 6: Real Solver Execution

- Replace mock analysis runners with configurable real solver execution.
- Add meshing workflows, materials, boundary conditions, solver logs, convergence checks, and postprocessing.
- Keep scaffold mode available for development and dry runs.

### Phase 7: BOM, Vendor, And OEM Integration

- Add BOM generation and revision tracking.
- Add vendor specification records.
- Add OEM CAD discovery and import workflows where access terms allow.
- Prefer catalog CAD for purchased components instead of rebuilding known parts.

### Phase 8: Plant And Large Assembly Workflows

- Add high-level plant/system layout workflows.
- Support large assembly mode, lightweight components, shells, envelopes, and subsystem references.
- Integrate Microsoft Visio Professional for 2D engineering diagrams, starting with P&IDs, PFDs, electrical diagrams, loop sheets, system diagrams, and planning diagrams.

## Project Artifact Folder Layout

TurboForge project folders should be explicit, predictable, and boring. The AI should always know where to look, where to write, and what each artifact means. User-editable files should be easy to find without needing to inspect hidden application state.

Recommended root project layout:

```text
project/
  current/
    project.json
    manifest.json
    systems/
    specifications/
    calculation-reports/
    design-library/
    cad-recipes/
    cad-files/
    stl-files/
    geometry-manifests/
    analysis-jobs/
    proof-documents/
    bom/
    vendor-data/
    exports/
    logs/
    approvals/
```

For real design work, each major system or subsystem should also have its own artifact tree:

```text
project/
  current/
    project.json
    manifest.json
    systems/
      axial-compressor/
        subsystem.json
        specifications/
          axial-compressor-spec.md
        calculation-reports/
          rotor-sizing.md
        cad-recipes/
          rotor.recipe.json
          rotor.recipe.history/
        cad-files/
          COMP_STAGE_01_ROTOR.SLDPRT
          COMP_STAGE_01_ASSEMBLY.SLDASM
        stl-files/
          COMP_STAGE_01_ROTOR.stl
        geometry-manifests/
          rotor.geometry-manifest.json
        analysis-jobs/
          fea/
          cfd/
        proof-documents/
          fea-stress-review.md
          cfd-flow-review.md
        bom/
          compressor-bom.json
          compressor-bom.md
          compressor-bom.csv
        logs/
          cad-build.log
        approvals/
          spec-approved.json
          cad-recipe-approved.json
```

Folder responsibilities:

- `project.json` stores human/project metadata such as project name, units, current phase, active system, and workspace settings.
- `manifest.json` indexes generated artifacts, serial numbers, revisions, lineage, paths, and current status.
- `systems/` contains the main design work broken down by system or subsystem.
- `specifications/` contains project-level markdown specifications.
- `calculation-reports/` contains project-level calculation reports with assumptions, equations, units, references, and design justifications.
- `design-library/` stores reusable AI-authored design modules.
- `cad-recipes/` stores AI-written CAD recipe files and recipe history.
- `cad-files/` stores native CAD documents such as `.SLDPRT`, `.SLDASM`, future `.VSDX`, and other native tool files.
- `stl-files/` stores full-scale or scale-model STL exports.
- `geometry-manifests/` describes CAD files, generated geometry, source recipes, source documents, and output paths.
- `analysis-jobs/` stores FEA, CFD, neutron, thermal, and other solver packages.
- `proof-documents/` stores review documents that validate or modify design decisions.
- `bom/` stores BOM data, markdown reports, and Excel-compatible CSV exports.
- `vendor-data/` stores OEM CAD downloads, datasheets, vendor specifications, URLs, and license notes.
- `exports/` stores packaged exports intended for sharing, printing, review, or manufacturing handoff.
- `logs/` stores AI run logs, CAD driver logs, solver logs, import logs, and other operational diagnostics.
- `approvals/` stores structured user approval gate records.

TurboForge should use serial numbers for traceable artifacts:

```text
TF-SPEC-000001
TF-CALC-000001
TF-CADREC-000001
TF-PART-000001
TF-ASM-000001
TF-FEA-000001
TF-CFD-000001
TF-BOM-000001
TF-OEM-000001
TF-RFQ-000001
TF-VENDORCAD-000001
TF-APPROVAL-000001
```

`manifest.json` is the project index and traceability backbone. Every generated or approved artifact should be registered there.

Recommended manifest entry shape:

```json
{
  "serial": "TF-CADREC-000001",
  "type": "cad_recipe",
  "path": "systems/axial-compressor/cad-recipes/rotor.recipe.json",
  "revision": "A",
  "sourceSerials": ["TF-SPEC-000001", "TF-CALC-000001"],
  "generatedAt": "2026-06-11T00:00:00.000Z",
  "status": "approved"
}
```

The AI should use `manifest.json` to understand project state instead of crawling random folders. CAD custom properties should point back to artifact serials and the manifest path so generated parts can be traced back to the project record.

## Bill Of Materials Standards

TurboForge must maintain bills of materials in CSV format for Microsoft Excel compatibility. JSON and markdown can hold richer structured data and narrative explanations, but the shareable BOM must be a CSV that opens cleanly in Excel and can be sent to reviewers, vendors, fabricators, or project stakeholders without special tooling.

Each system or assembly should be able to produce:

- A canonical BOM data file, such as `compressor-bom.json`.
- A human-readable BOM report, such as `compressor-bom.md`.
- An Excel-compatible CSV export, such as `compressor-bom.csv`.

The CSV BOM is the primary sharing format. It should reference deeper project artifacts instead of trying to duplicate every detail. For example, a BOM row can link to the markdown specification, calculation report, CAD recipe, CAD file, sourced part record, RFQ package, vendor datasheet, and manifest entry for that part.

The BOM must support indented assembly structure:

```text
1          Compressor Assembly
1.1        Rotor Assembly
1.1.1      Rotor Disk
1.1.2      Blade Set
1.2        Anti-Surge Valve Assembly
1.2.1      OEM Anti-Surge Valve
1.2.2      Flange Set
```

Recommended CSV columns:

```text
ItemNumber
IndentLevel
ParentItemNumber
PartSerial
AssemblySerial
PartName
PartDescription
PartNumber
Revision
Quantity
UnitOfMeasure
MakeBuy
Manufacturer
Vendor
VendorPartNumber
Material
SpecificationSerials
CalculationSerials
CadRecipeSerial
CadFilePath
StlFilePath
SourceManifestPath
OemSpecSerial
RfqSerial
DatasheetPath
VendorCadPath
CostEach
CostCurrency
CostSource
CostAsOf
LeadTime
LifecycleStatus
Maturity
Notes
```

BOM requirements:

- CSV output must be Excel-compatible.
- Item numbering must preserve assembly, subassembly, and part hierarchy.
- `IndentLevel` must make the hierarchy machine-readable even if a spreadsheet viewer does not visually indent rows.
- `ParentItemNumber` must identify the containing assembly or subassembly.
- BOM rows must include part names, descriptions, serials, revisions, quantities, and file references where known.
- Costs should be included when readily available, with source and date. Unknown costs must remain blank or explicitly marked unknown; the AI must not fabricate pricing.
- Purchased parts should include manufacturer, vendor, vendor part number, OEM specification serial, RFQ serial, datasheet path, and vendor CAD path when available.
- Custom fabricated parts should link to their specification, calculations, CAD recipe, CAD files, STL files, and proofing documents.
- BOM CSV files should be regenerated from the manifest and current artifact records rather than hand-maintained as disconnected spreadsheets.
- User edits to BOM CSV files should be treated as review input and reconciled back into structured project records when appropriate.

The BOM must remain traceable. A reviewer should be able to open the CSV in Excel, select a row, and follow its links or serial numbers back to the relevant specification, calculations, CAD recipe, CAD model, sourced-part decision, RFQ package, datasheet, proofing documents, and approval records.

## User Approval Gates

TurboForge should use explicit approval gates so the AI can do the heavy engineering work while the user remains the navigator and gatekeeper. Approval gates should be lightweight, structured, and traceable. The purpose is control and continuity, not bureaucracy.

Recommended approval gates:

- `project-intent-approved`
- `system-breakdown-approved`
- `subsystem-plan-approved`
- `specification-approved`
- `calculations-approved`
- `cad-recipe-approved`
- `cad-build-approved`
- `analysis-plan-approved`
- `analysis-results-approved`
- `beta-complete-approved`

Gate meanings:

- `project-intent-approved`: the user accepts the high-level goal, project name, system type, units, and initial constraints.
- `system-breakdown-approved`: the user accepts the major systems and subsystems TurboForge plans to design.
- `subsystem-plan-approved`: the user accepts the next subsystem scope, interfaces, required artifacts, and expected outputs.
- `specification-approved`: the user accepts the markdown specification as good enough to drive calculations.
- `calculations-approved`: the user accepts assumptions, equations, units, factors, and calculation reports as good enough to drive CAD.
- `cad-recipe-approved`: the user accepts the AI-written CAD recipe or script before SolidWorks, Visio, or another tool executes it.
- `cad-build-approved`: the user accepts the generated CAD files as matching the approved recipe/specification, or approves another iteration.
- `analysis-plan-approved`: the user accepts FEA, CFD, neutron, thermal, or other solver setup before execution.
- `analysis-results-approved`: the user accepts the analysis report or asks the AI to revise the design.
- `beta-complete-approved`: the user declares a part or subsystem stable enough to integrate into a larger assembly.

Approval statuses:

- `draft`
- `ready-for-review`
- `approved`
- `approved-with-notes`
- `rejected`
- `superseded`

Recommended approval record shape:

```json
{
  "approvalSerial": "TF-APPROVAL-000001",
  "gate": "cad-recipe-approved",
  "status": "approved",
  "approvedBy": "user",
  "approvedAt": "2026-06-11T00:00:00.000Z",
  "artifactSerials": ["TF-SPEC-000001", "TF-CALC-000001", "TF-CADREC-000001"],
  "notes": "Approved initial rotor recipe for SolidWorks build."
}
```

AI may proceed without user approval for low-risk drafting and validation tasks:

- Draft specifications, calculations, modules, and reports.
- Create or revise CAD recipes before execution.
- Run schema validation and local consistency checks.
- Read `manifest.json` and prior project artifacts.
- Propose analysis setup.
- Generate review documents.

Actions that require approval must ask the user before proceeding unless a matching auto-approval rule exists:

- Execute CAD builds.
- Run long, expensive, or external solver jobs.
- Download vendor or OEM CAD files.
- Use sourced CAD in an approved assembly.
- Prepare RFQ packages for external vendor use.
- Promote modules to `validated` or `certified`.
- Mark parts, assemblies, or subsystems `beta-complete`.
- Overwrite, supersede, or retire approved artifacts.
- Apply proofing documents that modify approved CAD or analysis lineage.

When TurboForge asks for approval, the user should have at least these options:

- Approve this request once.
- Reject or request changes.
- Auto-approve this request type and add it to the approval list.

The approval list is a visible, editable, project-scoped list of auto-approval rules. Auto-approval rules must be explicit and scoped so the AI does not silently gain broad authority.

Recommended approval list entry shape:

```json
{
  "ruleSerial": "TF-APPROVAL-RULE-000001",
  "action": "run_schema_validation",
  "scope": "systems/axial-compressor",
  "conditions": {
    "maxRuntimeMinutes": 5,
    "mayModifyApprovedArtifacts": false
  },
  "createdBy": "user",
  "createdAt": "2026-06-11T00:00:00.000Z",
  "status": "active",
  "notes": "Auto-approve quick validation runs for the axial compressor module."
}
```

Approval list rules should be:

- Visible in the project UI.
- Stored as project artifacts under `approvals/`.
- Registered in `manifest.json`.
- Revocable by the user.
- Scoped by action, subsystem, artifact type, runtime, cost, or risk where applicable.
- Recorded in logs whenever used.

Even when an auto-approval rule allows an action, TurboForge should record which rule authorized the action and which artifacts were affected.

## Output Standards

Generated project artifacts should be organized, inspectable, and traceable. Expected artifact families include:

- Specifications.
- Calculation reports.
- CAD files.
- STL and scale-model files.
- Geometry manifests.
- CAD recipe files and recipe history.
- Source document manifests.
- Analysis job folders.
- Solver logs.
- Analysis results.
- Design justifications.
- CAD learning notes.
- BOMs, including Excel-compatible CSV exports.
- OEM part specifications.
- RFQ packages.
- Sourcing option records.
- Vendor datasheets and sourced CAD files.
- Vendor specification packets.
- Assembly reports.

Every generated artifact should have a clear purpose, a predictable location, and traceable links to the upstream documents that produced it.

Markdown specification files should include a global clickable table of contents near the top of the file. The table of contents should link to the major headings in the document, and it must be updated when sections are added, renamed, or removed.

## Definition Of Done

A feature is done only when:

- The user-facing workflow works for the intended slice.
- Required validation exists.
- Errors and warnings are explicit.
- Temporary debug output is removed.
- The code has received a refactor pass.
- Tests or manual checks have been run and recorded.
- Schemas, examples, and docs are synchronized.
- Generated CAD parts and assemblies include required TurboForge custom properties when the target CAD system supports them.
- CAD recipes preserve source document references and revision history.
- Features that add parts, assemblies, or sourced components update the structured BOM records and Excel-compatible BOM CSV outputs.
- `SPEC.md` reflects the resulting behavior or known limitation.

## First Implementation Milestone

The first concrete architecture milestone is the `Interface Pivot`. This milestone preserves the current repository structure while exposing TurboForge as an AI-accessible engineering backend through a shared tool service, CLI, and MCP server.

Milestone scope:

- Inspect and document the existing repository structure in `docs/TURBOFORGE_EXISTING_STRUCTURE_MAP.md`.
- Preserve existing folders, schemas, contracts, generated artifact conventions, and frontend code.
- Add or update `AGENTS.md`, `.cursor/rules/turboforge.mdc`, and `codex.md`.
- Add a shared Node-side TurboForge tool service that wraps existing project artifact, validation, gate, and audit conventions.
- Add a CLI wrapper for project status, specification listing, specification retrieval, gate listing, and gate checking.
- Add an MCP stdio server exposing the same initial tool surface.
- Record CLI and MCP tool calls in an auditable project log.
- Keep full CAD automation expansion, real solver execution, and UI redesigns deferred.

Milestone acceptance criteria:

- Existing repository structure is preserved.
- No major folders are renamed and no duplicate project architecture is created.
- The Electron UI/chat/app shell is preserved as dormant or experimental work.
- Cursor and Codex instructions exist.
- The CLI can report project status.
- The MCP server exposes at least one working TurboForge tool.
- Specifications can be listed and retrieved from the existing manifest conventions.
- At least one design gate can be checked using existing approval artifacts.
- Tool calls are auditable.
- `docs/TURBOFORGE_EXISTING_STRUCTURE_MAP.md` exists.

The earlier `Axial Compressor Design Module V0` remains part of the module roadmap, but it is deferred until after the interface pivot proves the tool-service, CLI, MCP, gate-checking, and audit pattern.

## Immediate Next Priorities

Near-term development should focus on:

- Keeping this root spec as the maintained source of truth.
- Completing the interface pivot before new frontend or CAD expansion work.
- Reconciling current schema/example drift with implemented request fields.
- Improving the current rotor/assembly workflow before adding many unrelated design targets.
- Splitting large UI areas when they approach the maintainability limit.
- Making specification mode a real project artifact generator, not only a chat setting.
- Preserving honest status labels for scaffolded analysis modules until real solvers are integrated.

