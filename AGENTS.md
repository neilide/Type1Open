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

## Current Pivot

- The Electron UI/chat/app shell in `apps/electron-ui` is preserved as dormant or experimental frontend work.
- Milestone 1 focuses on CLI and MCP access to existing TurboForge logic.
- Full SOLIDWORKS automation expansion, real solver execution, and large UI redesigns are deferred.
