# Sketch Studio Reference

## Key source files

- [`apps/electron-ui/src/lib/sketchPlugins.ts`](../../../apps/electron-ui/src/lib/sketchPlugins.ts) — ribbon tools
- [`apps/electron-ui/src/modeling-studio/controllers/useSketchMode.ts`](../../../apps/electron-ui/src/modeling-studio/controllers/useSketchMode.ts) — mode machine
- [`apps/electron-ui/src/modeling-studio/controllers/sketchCommandController.ts`](../../../apps/electron-ui/src/modeling-studio/controllers/sketchCommandController.ts) — entity commits
- [`apps/electron-ui/src/modeling-studio/sketch/SketchViewport.tsx`](../../../apps/electron-ui/src/modeling-studio/sketch/SketchViewport.tsx) — SVG overlay

## Headed debug

```powershell
npx playwright test e2e/modeling-studio/sketch-entities.spec.ts --headed
```

## Rebuild after sketch IR change

Click **Rebuild** on Features tab or POST `/api/modeling/build` via `rebuildController.ts`.
