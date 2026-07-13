# Legacy Electron Chat / Rotor Shell (archived)

This folder preserves the pre–Modeling Studio Electron UI (`App.tsx`): rotor chat, analysis jobs, SolidWorks driver hooks, and project workspace browser.

**Status:** Archived — not loaded by the dev server or `main.tsx` as of the Modeling Studio pivot.

**Active product UI:** TurboForge Modeling Studio at `/studio/part` (started via `npm run dev` in `apps/electron-ui`).

**Still active elsewhere:**
- `src/electron/main.ts` — Electron IPC for legacy shell (only used by `npm run electron`, not Vite dev)
- `src/electron/turboforge/` — CLI and MCP (Milestone 1 authority layer)
- `src/lib/` — shared types and validation used by CLI/MCP

To inspect legacy UI source, read `App.tsx` in this folder only. It is intentionally not importable from the active app entry.
