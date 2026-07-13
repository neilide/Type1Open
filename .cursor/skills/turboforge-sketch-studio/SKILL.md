---
name: turboforge-sketch-studio
description: >-
  Run and test TurboForge Modeling Studio sketch mode. Use when booting the dev
  server, opening studio URLs, debugging sketch UI, or running Playwright sketch
  specs.
---

# TurboForge Sketch Studio

## Boot studio

```powershell
cd apps/electron-ui
npm run dev
```

Open part studio (smoke fixture):

```text
http://127.0.0.1:5173/studio/part?artifactRoot=project/current/cad-recipes/compressor/cassette-stage-01/kernel-output/stator-lamination-smoke-test&ir=project/current/cad-recipes/compressor/cassette-stage-01/stator-lamination-minimal.geometry-ir.json
```

## Sketch mode flow

1. Select **Front/Top/Right Plane** in FeatureManager tree
2. Click **Sketch** ribbon tab → **Sketch** tool
3. Pick entity tool (Line, Rectangle, Circle, …)
4. Click on the **3D viewport** (`data-testid="studio-viewport-3d"`) to place geometry on the active plane
5. **Exit Sketch** — green confirmation corner or Esc

## Playwright debug loop

Per [`docs/MODELING_STUDIO_UI_TESTING.md`](../../../docs/MODELING_STUDIO_UI_TESTING.md):

```powershell
cd apps/electron-ui
npm run playwright:install
npm run test:ui
npx playwright test e2e/modeling-studio/sketch-lifecycle.spec.ts
npx playwright test e2e/modeling-studio/sketch-entities.spec.ts
npx playwright test e2e/modeling-studio/sketch-preview.spec.ts
npx playwright test e2e/modeling-studio/sketch-entities-modes.spec.ts
npx playwright test e2e/modeling-studio/sketch-selection.spec.ts
npx playwright test e2e/modeling-studio/sketch-inference.spec.ts
npx playwright test e2e/modeling-studio/sketch-smart-dimension.spec.ts
npx playwright test e2e/modeling-studio/sketch-*.spec.ts
```

## Sketch spec files

| Phase | Spec file |
|-------|-----------|
| Shell | `sketch-shell.spec.ts` |
| Lifecycle | `sketch-lifecycle.spec.ts` |
| Preview | `sketch-preview.spec.ts` |
| Creation modes | `sketch-entities-modes.spec.ts` |
| Selection | `sketch-selection.spec.ts` |
| Inference/snaps | `sketch-inference.spec.ts` |
| Constraints | `sketch-constraints.spec.ts` |
| Smart Dimension | `sketch-smart-dimension.spec.ts` |
| Modify | `sketch-modify.spec.ts` |
| 3D | `sketch-3d.spec.ts` |
| Reuse | `sketch-reuse.spec.ts` |
| Navigation | `sketch-navigation.spec.ts` |
| §33 audit | `sketch-commands-audit.spec.ts` |
| §35 acceptance | `sketch-acceptance.spec.ts` |

## data-testid map

| Element | test id |
|---------|---------|
| Sketch HUD overlay | `sketch-viewport` |
| Active tool (e2e) | `data-sketch-tool` on sketch-viewport |
| Active variant (e2e) | `data-sketch-variant` on sketch-viewport |
| Preview kind (e2e) | `data-preview-kind` on sketch-viewport |
| Selected entities (e2e) | `data-selected-entities` on sketch-viewport |
| Snap kind (e2e) | `data-snap-kind` on sketch-viewport |
| Dimension count (e2e) | `data-dimension-count` on sketch-viewport |
| Last dimension id (e2e) | `data-last-dimension-id` on sketch-viewport |
| Pending dimension param (e2e) | `data-pending-dimension` on sketch-viewport |
| Smart Dimension panel | `sketch-smart-dimension-panel` |
| Dimension value input | `sketch-dimension-value` |
| Update dimension button | `sketch-dimension-update` |
| Add Relations panel | `sketch-add-relations` |
| Relation button | `sketch-relation-{kind}` |
| Dimensions list | `sketch-dimensions-list` |
| Relations list | `sketch-relations-list` |
| Grid snap step (mm docs) | 0.0001 mm via `sketchUnits.ts` |
| Tool variant picker | `ribbon-tool-variant-{toolId}-{variantId}` |
| PropertyManager variants | `sketch-tool-variants` |
| Active plane badge | `sketch-active-plane` |
| 3D pick surface | `studio-viewport-3d` (`data-sketch-pick="sketch-pick-plane"`) |
| Entity index (e2e) | `data-entity-id` on hidden spans |
| DOF status | `sketch-dof-status` |
| Property panel | `sketch-property-panel` |
| Exit sketch | `sketch-confirm-exit` |
| Ribbon tool | `ribbon-tool-{plugin.id}` |

## Failure classes

| Symptom | Fix island |
|---------|------------|
| Sketch tab empty | `sketchPlugins.ts` |
| Canvas not showing | `useSketchMode.ts`, `Viewport.tsx`, `sketchGeometryIsland.ts` |
| Entities not rendering | `sketchGeometryIsland.ts`, `sketchPlaneFrame.ts` |
| DOF wrong | `sketchSolverIsland.ts` |

See [reference.md](reference.md) for extended troubleshooting.
