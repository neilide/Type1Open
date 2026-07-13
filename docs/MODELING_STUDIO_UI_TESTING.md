# Modeling Studio UI Testing

Playwright is the regression gate for Modeling Studio. Browser MCP is useful for exploratory passes; automated tests must pass before claiming Phase 2 UI complete.

## Troubleshooting loop

```text
1. npm run test:ui
2. On failure: read playwright-report/ trace + screenshot
3. Classify: selector / timing / API / WebGL / data
4. Fix in smallest scope (controller island or component)
5. Re-run single spec: npx playwright test e2e/modeling-studio/<failing>.spec.ts
6. Re-run full battery: npm run test:ui
7. Exit only when full suite green
```

## Status

Full `e2e/modeling-studio/` battery verified green against Vite dev server on port 5173.

```bash
cd apps/electron-ui
npm run test:ui
npm run test:ui:headed
npm run test:perf
npm run test:perf:report
npx playwright test e2e/modeling-studio/studio-shell.spec.ts
```

## Performance benchmarks (`@perf`)

Perf specs live under `e2e/modeling-studio/perf/` and run as a separate Playwright project with median-of-5 sampling (2 warmup iterations discarded). Budgets are defined in `e2e/modeling-studio/perf/budgets.perf.ts`.

| Tier | Scenario | Local budget | Stretch target |
|------|----------|--------------|----------------|
| Client | Sketch preview pointer move | 16 ms | 8 ms |
| Client | Sketch rectangle commit | 16 ms | 8 ms |
| Client | Extrude depth preview change | 16 ms | 8 ms |
| Kernel | Stator extrude accept (end-to-end) | 10 s | 200 ms (blank simple part) |
| Kernel | Stator rebuild (end-to-end) | 10 s | 200 ms (blank simple part) |
| Regression | Stator lamination rebuild ceiling | 12 s | — |

In CI, budgets are multiplied by `PERF_CI_MULTIPLIER` (default 2×).

### Perf hooks

On `.modeling-studio`:

- `data-perf-seq` — monotonic sample sequence
- `data-perf-sketch-layer-ms`, `data-perf-feature-preview-ms`
- `data-perf-build-ms`, `data-perf-gltf-load-ms`, `data-perf-end-to-end-ms`
- `data-perf-build-timings` — JSON kernel phase breakdown from `part_build_result.json`

Kernel build phases are also written to `part_build_result.json` as `timings_ms`.

### Perf failure triage

| Symptom | Likely layer |
|---------|----------------|
| `sketch-layer-ms` high | `sketchGeometryIsland.ts`, `bindSketchPointer.ts` |
| `feature-preview-ms` high | `featureGeometryIsland.ts` |
| `build-ms` high | Python kernel / `geometry-kernels/run.py` |
| `gltf-load-ms` high | glTF fetch + Three.js parse |
| `end-to-end-ms` high with low build | Viewport mesh hot-swap / topology reload |

```bash
cd apps/electron-ui
npm run test:perf
# single spec
npx playwright test e2e/modeling-studio/perf/perf-sketch-preview.spec.ts --project=perf
```

## Fixture roots

- `project/current/cad-recipes/compressor/cassette-stage-01/kernel-output/stator-lamination-smoke-test`
- `project/current/cad-recipes/compressor/cassette-stage-01/kernel-output/shaft-revolve-demo`

Studio URL template:

```text
http://127.0.0.1:5173/studio/part?artifactRoot=<artifactRoot>&ir=<part-ir.json>
```

## Failure classes

| Class | Typical fix |
|---|---|
| selector | Add `data-testid` on ribbon/tree/viewport nodes |
| timing | `waitForSelector` on canvas or status bar |
| API | Vite `POST /api/modeling/build` middleware or IR path |
| WebGL | Ensure STL fallback when glTF missing |
| data | Commit smoke-test artifacts or relax assertion |
| selection | Read `data-topology-pick-*` on viewport; run `npm run test:selection-loop`; tune `topology-pick-points.json` |

## Selection refinement loop

```bash
cd apps/electron-ui
npm run test:selection-loop
```

On failure:

1. Read `data-topology-pick-kind`, `data-topology-pick-id`, `data-face-highlight-triangles`, `data-face-highlight-mode`, `data-strict-topology-ready`, `data-selection-filter` on `[data-testid="studio-viewport-3d"]`.
2. If `data-strict-topology-ready` is not `true`, rebuild kernel output so `face_triangle_map.json` exists (schema 2.0).
3. Classify: `edge_threshold` → `partEdgePickIsland.ts`; `strict_map` → kernel `face_triangle_map.json`; `pick_point` → `e2e/modeling-studio/fixtures/topology-pick-points.ts`; `all_filter` → `shouldApplyFacePickOverEdge` in `topologyHighlightPolicy.ts`.
3. Rebuild `new_part-output` after kernel export changes: `python -m turboforge_geometry.runner` or geometry-kernels `run_geometry_ir`.
4. Re-run `npm run test:selection-loop` until green.

Fixture for selection regression:

- `project/current/parts/new_part-output`
- `project/current/parts/new_part.part-ir.json`
