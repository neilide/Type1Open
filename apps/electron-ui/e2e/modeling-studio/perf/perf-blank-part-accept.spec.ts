import { expect, test } from "@playwright/test";
import {
  clickRibbonTool,
  selectRibbonTab,
  studioNewPartUrl,
  waitForPartMeshReady,
} from "../fixtures";
import { measureKernelMeshUpdatedSample, measureMedianMs, flushPerfReport } from "./fixtures-perf";

async function startExtrudeOnFirstSketch(page: import("@playwright/test").Page): Promise<void> {
  await page.locator(".modeling-studio__feature-tree").getByRole("button", { name: /Sketch\d+/ }).first().click();
  await selectRibbonTab(page, "Features");
  await clickRibbonTool(page, "feature.extrude_boss");
  await expect(page.locator('[data-testid="feature-accept"]')).toBeEnabled({ timeout: 15_000 });
}

test.afterAll(() => {
  flushPerfReport();
});

test.describe("@perf simple part feature accept", () => {
  test("extrude accept authoritative mesh under 1s on simple part", async ({ page }) => {
    test.setTimeout(60_000);
    await measureMedianMs(
      page,
      "kernel.simpleRebuildEndToEndMs",
      async () => {
        await page.goto(studioNewPartUrl());
        await waitForPartMeshReady(page);
        await startExtrudeOnFirstSketch(page);
        return measureKernelMeshUpdatedSample(page, async () => {
          await page.locator('[data-testid="feature-accept"]').click();
        });
      },
      { warmup: 1, samples: 3 }
    );
  });
});
