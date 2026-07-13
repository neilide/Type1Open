import { expect, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import budgets from "./budgets.perf";

export type PerfBudgetKey =
  | "client.sketchPreviewUpdateMs"
  | "client.sketchCommitRedrawMs"
  | "client.featurePreviewUpdateMs"
  | "client.featureAcceptPreviewRenderedMs"
  | "kernel.featureAcceptEndToEndMs"
  | "kernel.featureEditMeshRegressMs"
  | "kernel.simpleRebuildEndToEndMs"
  | "regression.statorLaminationRebuildEndToEndMs";

export interface PerfMeasureOptions {
  warmup?: number;
  samples?: number;
  timeoutMs?: number;
}

export interface PerfMeasureResult {
  medianMs: number;
  samplesMs: number[];
  p95Ms: number;
  budgetMs: number;
  budgetKey: PerfBudgetKey;
}

const reportRows: Array<Record<string, unknown>> = [];

export function getCiMultiplier(): number {
  const fromEnv = Number(process.env.PERF_CI_MULTIPLIER);
  if (Number.isFinite(fromEnv) && fromEnv > 0) return fromEnv;
  return budgets.ciMultiplier ?? 2;
}

export function resolveBudgetMs(key: PerfBudgetKey): number {
  const [tier, name] = key.split(".") as [keyof typeof budgets, string];
  const tierBudgets = budgets[tier] as Record<string, number>;
  const local = tierBudgets[name];
  if (!Number.isFinite(local)) {
    throw new Error(`Unknown perf budget key: ${key}`);
  }
  const multiplier = process.env.CI ? getCiMultiplier() : 1;
  return local * multiplier;
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

function p95(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.min(sorted.length - 1, Math.ceil(sorted.length * 0.95) - 1);
  return sorted[index];
}

export function studioRoot(page: Page) {
  return page.locator(".modeling-studio");
}

export async function readPerfHook(page: Page): Promise<{
  seq: number;
  sketchLayerMs: number;
  featurePreviewMs: number;
  visualFeedbackMs: number;
  buildMs: number;
  gltfLoadMs: number;
  topologyReadyMs: number;
  endToEndMs: number;
  buildTimings?: Record<string, number>;
}> {
  const root = studioRoot(page);
  const buildTimingsRaw = await root.getAttribute("data-perf-build-timings");
  return {
    seq: Number((await root.getAttribute("data-perf-seq")) ?? "0"),
    sketchLayerMs: Number((await root.getAttribute("data-perf-sketch-layer-ms")) ?? "0"),
    featurePreviewMs: Number((await root.getAttribute("data-perf-feature-preview-ms")) ?? "0"),
    visualFeedbackMs: Number((await root.getAttribute("data-perf-visual-feedback-ms")) ?? "0"),
    buildMs: Number((await root.getAttribute("data-perf-build-ms")) ?? "0"),
    gltfLoadMs: Number((await root.getAttribute("data-perf-gltf-load-ms")) ?? "0"),
    topologyReadyMs: Number((await root.getAttribute("data-perf-topology-ready-ms")) ?? "0"),
    endToEndMs: Number((await root.getAttribute("data-perf-end-to-end-ms")) ?? "0"),
    buildTimings: buildTimingsRaw ? (JSON.parse(buildTimingsRaw) as Record<string, number>) : undefined,
  };
}

async function waitForPerfSeq(page: Page, seq: number, timeoutMs: number): Promise<void> {
  await expect
    .poll(async () => Number((await studioRoot(page).getAttribute("data-perf-seq")) ?? "0"), { timeout: timeoutMs })
    .toBeGreaterThanOrEqual(seq);
}

export async function measureMedianMs(
  page: Page,
  budgetKey: PerfBudgetKey,
  runSample: () => Promise<number>,
  options: PerfMeasureOptions = {}
): Promise<PerfMeasureResult> {
  const warmup = options.warmup ?? 2;
  const samples = options.samples ?? 5;
  const timeoutMs = options.timeoutMs ?? 60_000;
  const budgetMs = resolveBudgetMs(budgetKey);

  for (let i = 0; i < warmup; i += 1) {
    await runSample();
    await page.waitForTimeout(16);
  }

  const samplesMs: number[] = [];
  for (let i = 0; i < samples; i += 1) {
    const started = Date.now();
    const sampleMs = await runSample();
    if (sampleMs <= 0) {
      await expect.poll(async () => Date.now() - started, { timeout: timeoutMs }).toBeGreaterThan(0);
    }
    samplesMs.push(sampleMs > 0 ? sampleMs : Date.now() - started);
    await page.waitForTimeout(16);
  }

  const result: PerfMeasureResult = {
    medianMs: median(samplesMs),
    samplesMs,
    p95Ms: p95(samplesMs),
    budgetMs,
    budgetKey,
  };

  reportRows.push({
    budgetKey,
    medianMs: result.medianMs,
    p95Ms: result.p95Ms,
    budgetMs,
    samplesMs,
    at: new Date().toISOString(),
  });

  expect(result.medianMs, `${budgetKey} median ${result.medianMs.toFixed(2)}ms > budget ${budgetMs}ms`).toBeLessThanOrEqual(
    budgetMs
  );
  return result;
}

export async function measureSketchLayerSample(
  page: Page,
  action: () => Promise<void>,
  timeoutMs = 10_000
): Promise<number> {
  const before = Number((await studioRoot(page).getAttribute("data-perf-sketch-layer-ms")) ?? "0");
  const started = Date.now();
  await action();
  await page.waitForTimeout(32);
  let measured = 0;
  await expect
    .poll(async () => {
      measured = await page.evaluate(() => {
        const perf = window.__TF_STUDIO_PERF__;
        return perf?.last.sketchLayerMs ?? 0;
      });
      const domMs = Number((await studioRoot(page).getAttribute("data-perf-sketch-layer-ms")) ?? "0");
      return Math.max(measured, domMs);
    }, { timeout: timeoutMs })
    .toBeGreaterThan(0);
  const domMs = Number((await studioRoot(page).getAttribute("data-perf-sketch-layer-ms")) ?? "0");
  return Math.max(measured, domMs);
}

export async function measureFeaturePreviewSample(
  page: Page,
  action: () => Promise<void>,
  timeoutMs = 10_000
): Promise<number> {
  const before = await page.evaluate(() => window.__TF_STUDIO_PERF__?.last.featurePreviewMs ?? 0);
  await action();
  await page.waitForTimeout(32);
  let measured = 0;
  await expect
    .poll(async () => {
      measured = await page.evaluate(() => window.__TF_STUDIO_PERF__?.last.featurePreviewMs ?? 0);
      const domMs = Number((await studioRoot(page).getAttribute("data-perf-feature-preview-ms")) ?? "0");
      return Math.max(measured, domMs);
    }, { timeout: timeoutMs })
    .toBeGreaterThan(0);
  const domMs = Number((await studioRoot(page).getAttribute("data-perf-feature-preview-ms")) ?? "0");
  const sample = Math.max(measured, domMs);
  return sample > before ? sample : sample;
}

export async function measureVisualFeedbackSample(
  page: Page,
  action: () => Promise<void>,
  timeoutMs = 5_000
): Promise<number> {
  return measureFeaturePreviewRenderedSample(page, action, timeoutMs);
}

/** Time until Three.js actually draws the extrude preview mesh (not just React state flags). */
export async function measureFeaturePreviewRenderedSample(
  page: Page,
  action: () => Promise<void>,
  timeoutMs = 5_000
): Promise<number> {
  const beforeSeq = Number((await studioRoot(page).getAttribute("data-perf-seq")) ?? "0");
  const viewport = page.locator(".modeling-studio__viewport-wrap");
  await action();
  let visualMs = 0;
  await expect
    .poll(async () => {
      const seq = Number((await studioRoot(page).getAttribute("data-perf-seq")) ?? "0");
      if (seq <= beforeSeq) return 0;
      const rendered = (await viewport.getAttribute("data-feature-preview-rendered")) === "visible";
      if (!rendered) return 0;
      visualMs = Number((await studioRoot(page).getAttribute("data-perf-visual-feedback-ms")) ?? "0");
      if (visualMs <= 0) {
        visualMs = await page.evaluate(() => window.__TF_STUDIO_PERF__?.last.visualFeedbackMs ?? 0);
      }
      return visualMs > 0 ? visualMs : 0;
    }, { timeout: timeoutMs })
    .toBeGreaterThan(0);
  return visualMs;
}

/** Time until the authoritative kernel mesh finishes loading after accept/regress (what users perceive as the solid appearing). */
export async function measureKernelMeshUpdatedSample(
  page: Page,
  action: () => Promise<void>,
  timeoutMs = 120_000
): Promise<number> {
  const viewport = page.locator(".modeling-studio__viewport-wrap");
  const started = Date.now();
  await action();
  await expect(viewport).toHaveAttribute("data-kernel-build-active", "true", { timeout: 5_000 });
  await expect(viewport).toHaveAttribute("data-kernel-build-active", "false", { timeout: timeoutMs });
  await expect(viewport).toHaveAttribute("data-part-mesh-visible", "visible", { timeout: timeoutMs });
  let endToEndMs = 0;
  await expect
    .poll(async () => {
      endToEndMs = Number((await studioRoot(page).getAttribute("data-perf-end-to-end-ms")) ?? "0");
      if (endToEndMs <= 0) {
        endToEndMs = await page.evaluate(() => window.__TF_STUDIO_PERF__?.last.endToEndMs ?? 0);
      }
      return endToEndMs;
    }, { timeout: timeoutMs })
    .toBeGreaterThan(0);
  return endToEndMs > 0 ? endToEndMs : Date.now() - started;
}

export interface FeatureAcceptPhaseBreakdown {
  visualFeedbackMs: number;
  buildMs: number;
  gltfLoadMs: number;
  endToEndMs: number;
  buildTimings?: Record<string, number>;
}

export async function measureFeatureAcceptPhases(
  page: Page,
  action: () => Promise<void>,
  timeoutMs = 120_000
): Promise<FeatureAcceptPhaseBreakdown> {
  const visualFeedbackMs = await measureVisualFeedbackSample(page, action, timeoutMs);
  let endToEndMs = 0;
  await expect
    .poll(async () => {
      endToEndMs = Number((await studioRoot(page).getAttribute("data-perf-end-to-end-ms")) ?? "0");
      if (endToEndMs <= 0) {
        endToEndMs = await page.evaluate(() => window.__TF_STUDIO_PERF__?.last.endToEndMs ?? 0);
      }
      return endToEndMs;
    }, { timeout: timeoutMs })
    .toBeGreaterThan(0);
  const hook = await readPerfHook(page);
  return {
    visualFeedbackMs,
    buildMs: hook.buildMs,
    gltfLoadMs: hook.gltfLoadMs,
    endToEndMs,
    buildTimings: hook.buildTimings,
  };
}

export async function measureEndToEndSample(
  page: Page,
  action: () => Promise<void>,
  timeoutMs = 120_000
): Promise<number> {
  const beforeSeq = Number((await studioRoot(page).getAttribute("data-perf-seq")) ?? "0");
  const expectedSeq = beforeSeq + 1;
  await action();
  await waitForPerfSeq(page, expectedSeq, timeoutMs);
  let endToEndMs = 0;
  await expect
    .poll(async () => {
      endToEndMs = Number((await studioRoot(page).getAttribute("data-perf-end-to-end-ms")) ?? "0");
      if (endToEndMs <= 0) {
        endToEndMs = await page.evaluate(() => window.__TF_STUDIO_PERF__?.last.endToEndMs ?? 0);
      }
      return endToEndMs;
    }, { timeout: timeoutMs })
    .toBeGreaterThan(0);
  return endToEndMs;
}

export function flushPerfReport(reportPath = path.resolve("perf-report.json")): void {
  if (reportRows.length === 0) return;
  const payload = {
    generatedAt: new Date().toISOString(),
    ciMultiplier: getCiMultiplier(),
    rows: reportRows,
  };
  fs.writeFileSync(reportPath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
}
