# TurboForge Agent Instructions

TurboForge is the engineering authority layer for AI-driven physical design. Cursor, Codex, VS Code agents, CLI users, and MCP-compatible clients may act as frontends, but repository files and TurboForge validation remain the source of truth.

## Repository Authority

- Preserve the existing repository structure. Do not rename or move major folders without explicit human approval.
- Reuse existing schemas, TypeScript contracts, C# models, validation modules, artifact conventions, and project folders wherever possible.
- Do not create a parallel requirements, specification, calculation, gate, artifact, CAD, or audit system.
- Treat `SPEC.md` as the living product specification and `PROJECT_LOG.md` as newest-first project memory.
- Read `docs/TURBOFORGE_EXISTING_STRUCTURE_MAP.md` before making architecture-level changes.

## Engineering Rules

- Use TurboForge tools for engineering actions when they exist.
- Do not bypass design gates.
- Do not claim calculations passed unless the calculation runner or validator produced passing results.
- Do not claim simulation results unless a solver or simulation tool produced traceable artifacts.
- Do not invent dimensions or assumptions without recording them in the relevant artifact.
- Do not generate or modify CAD outside the approved CAD bridge or driver interface.
- Keep all generated engineering state auditable.

## Engineering Invariants (mandatory preflight)

Before **any** analysis, calculation, CAD, or geometry work on an active subsystem:

1. Read `docs/ANALYSIS_PREFLIGHT.md`
2. Load `project/current/systems/<subsystem>/invariants/registry.json` and applicable **TF-INV-xxx** files
3. Run `python tools/check_invariants.py` from repository root — **exit 0 required** before claiming pass
4. Import `project/current/calculations/compressor/turboforge_invariants.py` in Python runners; validate before writing output
5. Register `requiredInvariants` in `manifest.json` for new artifacts

**Cassette compressor minimum set:** `TF-INV-000001` (inverted motor), `TF-INV-000002` (helium/stator boundary), `TF-INV-000003` (per-cassette bearings).

Narrative in a spec is not a gate. Only validators and non-zero-failing checks are gates.

## Cassette Motor Topology (mandatory)

The Civilization Engine cassette uses an **inverted radial-flux** motor (`TF-INV-000001`). Stator OD is the air-gap face — no coolant jacket or pressure boundary on stator outer diameter.

## Current Pivot

- The Electron UI/chat/app shell in `apps/electron-ui` is preserved as dormant or experimental frontend work.
- Milestone 1 focuses on CLI and MCP access to existing TurboForge logic.
- Full SOLIDWORKS automation expansion, real solver execution, and large UI redesigns are deferred.
