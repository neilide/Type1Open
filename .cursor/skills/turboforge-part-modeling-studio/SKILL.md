---
name: turboforge-part-modeling-studio
description: >-
  Operate TurboForge Modeling Studio solid-part UI — Features, Surfaces, Direct Editing,
  Evaluate tabs, PropertyManager feature commands, topology pick, rollback bar.
---

# TurboForge Part Modeling Studio

## When to use

- Drive Modeling Studio part mode for feature authoring
- Debug Playwright part specs (`e2e/modeling-studio/part-*.spec.ts`)
- Verify ribbon command coverage against §70 matrix

## Studio URL

```text
http://127.0.0.1:5173/studio/part?artifactRoot=project/current/cad-recipes/compressor/cassette-stage-01/kernel-output/stator-lamination-smoke-test&ir=project/current/cad-recipes/compressor/cassette-stage-01/stator-lamination-minimal.geometry-ir.json
```

## Ribbon tabs (part mode)

| Tab | Plugin modules |
|---|---|
| Features | `featurePlugins.ts` |
| Sketch | `sketchPlugins.ts` |
| Surfaces | `surfacePlugins.ts` |
| Direct Editing | `directEditPlugins.ts` |
| Evaluate | `evaluatePlugins.ts` |

## Feature command flow

1. Click ribbon tool (`feature.*`, `surface.*`, `direct.*`)
2. PropertyManager shows `FeaturePropertyPanel` (`data-testid="feature-property-panel"`)
3. Accept → `useFeatureMode.acceptFeature` upserts `document.operations[]`
4. Rebuild button triggers `POST /api/modeling/build`

## Key test IDs

- `ribbon-tool-feature.extrude_boss`
- `feature-property-panel`, `feature-accept`, `feature-cancel`
- `rollback-bar`, `topology-pick-panel`, `studio-viewport-3d`
- `data-feature-mode` on `.modeling-studio` root

## Playwright

```powershell
cd apps/electron-ui
npm run test:ui -- e2e/modeling-studio/part-*.spec.ts
```

## Spec reference

[`docs/SOLID_PART_MODELING_SPECIFICATION.md`](../../../docs/SOLID_PART_MODELING_SPECIFICATION.md)
