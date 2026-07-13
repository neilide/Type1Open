import { expect, test } from "@playwright/test";
import {
  clickRibbonTool,
  selectRibbonTab,
  studioPartUrl,
  waitForPartMeshReady,
} from "../fixtures";
import {
  measureFeatureAcceptPhases,
  measureFeaturePreviewRenderedSample,
  measureKernelMeshUpdatedSample,
  measureMedianMs,
  resolveBudgetMs,
  flushPerfReport,
} from "./fixtures-perf";

async function startExtrudeOnTreeSketch(page: import("@playwright/test").Page): Promise<void> {
  await page.locator(".modeling-studio__feature-tree").getByRole("button", { name: /Sketch\d+/ }).first().click();
  await selectRibbonTab(page, "Features");
  await clickRibbonTool(page, "feature.extrude_boss");
  await expect(page.locator('[data-testid="feature-accept"]')).toBeEnabled({ timeout: 15_000 });
}

test.afterAll(() => {
  flushPerfReport();
});

test.describe("@perf feature accept end-to-end", () => {
  test("extrude accept renders preview ghost quickly (Three.js, not React flags)", async ({ page }) => {
    await measureMedianMs(
      page,
      "client.featureAcceptPreviewRenderedMs",
      async () => {
        await page.goto(studioPartUrl());
        await waitForPartMeshReady(page);
        await startExtrudeOnTreeSketch(page);
        const viewport = page.locator(".modeling-studio__viewport-wrap");
        await expect(viewport).toHaveAttribute("data-feature-preview-rendered", "visible");
        return measureFeaturePreviewRenderedSample(page, async () => {
          await page.locator('[data-testid="feature-accept"]').click();
        });
      },
      { warmup: 0, samples: 1 }
    );
  });

  test("extrude accept authoritative mesh stays within regression budget", async ({ page }) => {
    await measureMedianMs(
      page,
      "regression.statorLaminationRebuildEndToEndMs",
      async () => {
        await page.goto(studioPartUrl());
        await waitForPartMeshReady(page);
        await startExtrudeOnTreeSketch(page);
        const phases = await measureFeatureAcceptPhases(page, async () => {
          await page.locator('[data-testid="feature-accept"]').click();
        });
        expect(
          phases.endToEndMs,
          "authoritative mesh update should exceed preview-only timing"
        ).toBeGreaterThan(phases.visualFeedbackMs);
        expect(phases.buildMs, "kernel build should dominate end-to-end latency").toBeGreaterThan(
          phases.visualFeedbackMs
        );
        return phases.endToEndMs;
      },
      { warmup: 0, samples: 1 }
    );
  });

  test("measureKernelMeshUpdatedSample tracks user-visible solid appearance on stator", async ({ page }) => {
    test.setTimeout(120_000);
    await page.goto(studioPartUrl());
    await waitForPartMeshReady(page);
    await startExtrudeOnTreeSketch(page);
    const meshMs = await measureKernelMeshUpdatedSample(page, async () => {
      await page.locator('[data-testid="feature-accept"]').click();
    });
    expect(meshMs).toBeGreaterThan(resolveBudgetMs("client.featureAcceptPreviewRenderedMs"));
    expect(meshMs).toBeLessThanOrEqual(resolveBudgetMs("regression.statorLaminationRebuildEndToEndMs"));
  });
});
