# TurboForge Codex Instructions

TurboForge is not being rebuilt as a standalone AI IDE. Treat Codex as a frontend to the existing TurboForge repository, validation layer, artifact model, CAD bridge, and future MCP/CLI tools.

## Required Behavior

- Preserve the current repository layout and naming conventions.
- Reuse existing TurboForge modules before adding new ones.
- Do not create a second architecture for requirements, specifications, calculations, gates, artifacts, CAD, or audit logs.
- Use `SPEC.md` for product authority and `PROJECT_LOG.md` for running project memory.
- Consult `docs/TURBOFORGE_EXISTING_STRUCTURE_MAP.md` before structural or integration work.
- Use TurboForge CLI or MCP tools when they are available.
- Do not bypass gates, invent unrecorded assumptions, or claim validation success without tool output.
- Keep CAD actions behind structured request files and approved bridge interfaces.

## Current Milestone

Milestone 1 is an interface pivot only. The Electron UI/chat/app shell remains preserved as dormant or experimental frontend work, while CLI and MCP access become the primary agent integration surfaces.
