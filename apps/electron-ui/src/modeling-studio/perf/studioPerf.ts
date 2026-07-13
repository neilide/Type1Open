export type StudioPerfPhase =
  | "sketchLayer"
  | "featurePreview"
  | "visualFeedback"
  | "buildRequest"
  | "gltfLoad"
  | "topologyReady"
  | "endToEnd";

export interface StudioPerfSample {
  seq: number;
  phase: StudioPerfPhase;
  ms: number;
  at: number;
}

export interface StudioPerfTimings {
  seq: number;
  sketchLayerMs: number;
  featurePreviewMs: number;
  visualFeedbackMs: number;
  buildMs: number;
  gltfLoadMs: number;
  topologyReadyMs: number;
  endToEndMs: number;
  buildTimingsMs?: Record<string, number>;
}

export interface StudioPerfState {
  seq: number;
  last: StudioPerfTimings;
  samples: StudioPerfSample[];
  listeners: Set<(state: StudioPerfState) => void>;
}

declare global {
  interface Window {
    __TF_STUDIO_PERF__?: StudioPerfState;
  }
}

const RING_SIZE = 64;

const emptyTimings = (): StudioPerfTimings => ({
  seq: 0,
  sketchLayerMs: 0,
  featurePreviewMs: 0,
  visualFeedbackMs: 0,
  buildMs: 0,
  gltfLoadMs: 0,
  topologyReadyMs: 0,
  endToEndMs: 0,
});

let state: StudioPerfState = {
  seq: 0,
  last: emptyTimings(),
  samples: [],
  listeners: new Set(),
};

const pendingStarts = new Map<string, number>();

function syncDomPerfAttrs(): void {
  if (typeof document === "undefined") return;
  const root = document.querySelector(".modeling-studio");
  if (!root) return;
  for (const [key, value] of Object.entries(studioPerfDomAttrs())) {
    root.setAttribute(key, value);
  }
}

function notify(): void {
  syncDomPerfAttrs();
  for (const listener of state.listeners) {
    listener(state);
  }
}

function pushSample(phase: StudioPerfPhase, ms: number, seq: number): void {
  state.samples = [...state.samples.slice(-(RING_SIZE - 1)), { seq, phase, ms, at: performance.now() }];
  const next = { ...state.last, seq };
  if (phase === "sketchLayer") next.sketchLayerMs = ms;
  if (phase === "featurePreview") next.featurePreviewMs = ms;
  if (phase === "visualFeedback") next.visualFeedbackMs = ms;
  if (phase === "buildRequest") next.buildMs = ms;
  if (phase === "gltfLoad") next.gltfLoadMs = ms;
  if (phase === "topologyReady") next.topologyReadyMs = ms;
  if (phase === "endToEnd") next.endToEndMs = ms;
  state.last = next;
  notify();
}

export function getStudioPerfState(): StudioPerfState {
  if (typeof window !== "undefined" && !window.__TF_STUDIO_PERF__) {
    window.__TF_STUDIO_PERF__ = state;
  }
  return state;
}

export function subscribeStudioPerf(listener: (state: StudioPerfState) => void): () => void {
  getStudioPerfState();
  state.listeners.add(listener);
  return () => state.listeners.delete(listener);
}

export function bumpPerfSeq(): number {
  state.seq += 1;
  state.last = { ...emptyTimings(), seq: state.seq };
  notify();
  return state.seq;
}

export function markPerfStart(phase: StudioPerfPhase, key?: string): void {
  const token = key ?? phase;
  pendingStarts.set(token, performance.now());
}

export function markPerfEnd(phase: StudioPerfPhase, key?: string, seq?: number): number {
  const token = key ?? phase;
  const start = pendingStarts.get(token);
  pendingStarts.delete(token);
  const ms = start != null ? performance.now() - start : 0;
  const activeSeq = seq ?? state.seq;
  pushSample(phase, ms, activeSeq);
  return ms;
}

export function recordPerfPhase(phase: StudioPerfPhase, ms: number, seq?: number): void {
  pushSample(phase, ms, seq ?? state.seq);
}

export function setBuildTimingsMs(timings: Record<string, number>, seq?: number): void {
  state.last = { ...state.last, seq: seq ?? state.seq, buildTimingsMs: timings };
  notify();
}

let pendingEndToEndSeq: number | null = null;
let pendingVisualFeedbackSeq: number | null = null;

export function startVisualFeedback(seq?: number): number {
  const activeSeq = seq ?? state.seq;
  pendingVisualFeedbackSeq = activeSeq;
  markPerfStart("visualFeedback", `visualFeedback:${activeSeq}`);
  return activeSeq;
}

export function finishVisualFeedbackIfPending(): number {
  const activeSeq = pendingVisualFeedbackSeq;
  if (activeSeq == null) return 0;
  pendingVisualFeedbackSeq = null;
  return markPerfEnd("visualFeedback", `visualFeedback:${activeSeq}`, activeSeq);
}

export function startEndToEnd(seq?: number): number {
  const activeSeq = seq ?? bumpPerfSeq();
  pendingEndToEndSeq = activeSeq;
  markPerfStart("endToEnd", `endToEnd:${activeSeq}`);
  return activeSeq;
}

export function finishEndToEnd(seq?: number): number {
  const activeSeq = seq ?? pendingEndToEndSeq;
  if (activeSeq == null) return 0;
  pendingEndToEndSeq = null;
  return markPerfEnd("endToEnd", `endToEnd:${activeSeq}`, activeSeq);
}

export function getPendingEndToEndSeq(): number | null {
  return pendingEndToEndSeq;
}

export function studioPerfDomAttrs(): Record<string, string> {
  const { last, seq } = state;
  const attrs: Record<string, string> = {
    "data-perf-seq": String(seq),
    "data-perf-sketch-layer-ms": String(Math.round(last.sketchLayerMs * 100) / 100),
    "data-perf-feature-preview-ms": String(Math.round(last.featurePreviewMs * 100) / 100),
    "data-perf-visual-feedback-ms": String(Math.round(last.visualFeedbackMs * 100) / 100),
    "data-perf-build-ms": String(Math.round(last.buildMs * 100) / 100),
    "data-perf-gltf-load-ms": String(Math.round(last.gltfLoadMs * 100) / 100),
    "data-perf-topology-ready-ms": String(Math.round(last.topologyReadyMs * 100) / 100),
    "data-perf-end-to-end-ms": String(Math.round(last.endToEndMs * 100) / 100),
  };
  if (last.buildTimingsMs) {
    attrs["data-perf-build-timings"] = JSON.stringify(last.buildTimingsMs);
  }
  return attrs;
}

/** Reset module state for unit tests. */
export function resetStudioPerfForTests(): void {
  pendingEndToEndSeq = null;
  pendingVisualFeedbackSeq = null;
  pendingStarts.clear();
  state = {
    seq: 0,
    last: emptyTimings(),
    samples: [],
    listeners: new Set(),
  };
  if (typeof window !== "undefined") {
    window.__TF_STUDIO_PERF__ = state;
  }
}
