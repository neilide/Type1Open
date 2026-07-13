export default {
  ciMultiplier: 2,
  /** Stretch targets (local): sketch preview 8ms, simple blank-part kernel 200ms — tighten as optimizations land. */
  client: {
    sketchPreviewUpdateMs: 16,
    sketchCommitRedrawMs: 16,
    featurePreviewUpdateMs: 16,
    featureAcceptPreviewRenderedMs: 100,
  },
  kernel: {
    /** Blank/simple part: warm worker + studio profile target. */
    simpleRebuildEndToEndMs: 1_000,
    /** Stator smoke fixture: heavy lamination ops remain multi-second until incremental rebuild. */
    featureAcceptEndToEndMs: 15_000,
    featureEditMeshRegressMs: 15_000,
  },
  regression: {
    /** Stator smoke fixture — heavy lamination; mutates shared IR across runs. */
    statorLaminationRebuildEndToEndMs: 45_000,
  },
} as const;
