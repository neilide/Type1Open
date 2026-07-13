# Modeling Studio MCP — Agent ↔ Human Parity

Agents and humans share one Part IR authority. MCP **Studio tools** use the same save/build paths as the Modeling Studio Vite app so agent-built parts open editable in the UI (rollback, sketch edit, PropertyManager).

## Canonical agent workflow

1. **`turboforge.studio.capabilities`** — load the current plugin/kernel manifest before authoring.
2. Author Part IR with **`sketches[]`** + sketch-linked **`operations[]`** (`sketch_extrude`, `sketch_revolve`, …).
3. **`turboforge.studio.validate_part`** — `handoffMode: "studio"` (default) or `"strict"` (no Tier A macros).
4. **`turboforge.studio.build_part`** — validate, normalize, save, run `geometry-kernels/run.py` (same as Studio rebuild).
5. Open the returned `studioUrl` in the dev server for visual verification.

Use **`turboforge.geometry.build`** only for legacy recipe/macros where Studio handoff is not required.

## Handoff modes

| Mode | Use |
|------|-----|
| `strict` | Human handoff: sketch features only; rejects `annulus_extrude`, `polar_profile_cut`, etc. |
| `studio` | Default: sketch-linked ops must have valid `profileRef` + sketch entities; macros allowed but warned |
| `kernel` | Kernel validation only (recipe/CAD pipelines) |

## MCP tools

| Tool | Studio equivalent |
|------|-------------------|
| `turboforge.studio.capabilities` | Ribbon + kernel op registry |
| `turboforge.studio.new_part` | File → New Part templates |
| `turboforge.studio.save_part` | Save ( `/api/modeling/save-part` ) |
| `turboforge.studio.get_part` | Load IR from disk |
| `turboforge.studio.validate_part` | Pre-flight before save/build |
| `turboforge.studio.build_part` | Save + Rebuild ( `/api/modeling/build` ) |

Legacy geometry tools remain: `turboforge.geometry.build`, `turboforge.geometry.check`, `turboforge.assembly.build`.

## Handoff contract (sketch features)

For `sketch_extrude` / `sketch_revolve` / `sketch_sweep`:

- `profileRef` → existing `sketches[].id`
- `absorbedSketchId` = `profileRef` (set automatically on normalize)
- Sketch has `support` and at least one `entities[]` entry
- Optional: `afterFeatureId` on unconsumed sketches for tree history

Implementation: `apps/electron-ui/src/lib/modelingStudioBridge/handoffContract.ts`

## Keeping MCP in sync as Studio evolves

When adding or changing a Modeling Studio feature:

1. **`featurePlugins.ts`** (or surface/direct/sketch plugin lists) — ribbon entry
2. **`studioPluginMap.ts`** — `STUDIO_PLUGIN_TO_OP` pluginId → kernel `op`
3. **`geometry-kernels/.../plugins/ops/__init__.py`** — Python handler
4. **`kernelPartOps.ts`** — add op name (+ `lamination_axial_stack` if special-cased in backend)
5. Run **`npm test`** — `studioCapabilitiesSync.test.ts` fails on drift
6. Update **`PART_FEATURE_COMMAND_MATRIX.md`** if user-visible

Shared bridge modules (used by Vite middleware, MCP, and CLI):

- `apps/electron-ui/src/lib/modelingStudioBridge/`

## CLI examples

```powershell
cd apps/electron-ui
npm run build
npm run turboforge -- studio capabilities
npm run turboforge -- studio new-part my_part extrude_demo
npm run turboforge -- studio validate-part project/current/parts/my_part.part-ir.json studio
npm run turboforge -- studio build-part project/current/parts/my_part.part-ir.json project/current/parts/my_part-output studio
```

## Visual Studio URL

After `studio build-part`, open:

```text
http://127.0.0.1:5173/studio/part?artifactRoot=<outputDir>&ir=<partIrPath>
```

The tool response includes `studioUrl` (relative path for the dev server).
