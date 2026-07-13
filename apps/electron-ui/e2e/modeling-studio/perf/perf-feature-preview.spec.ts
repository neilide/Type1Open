import { expect, test } from "@playwright/test";
import {
  clickRibbonTool,
  selectRibbonTab,
  studioPartUrl,
  waitForPartMeshReady,
} from "../fixtures";
import { measureFeaturePreviewSample, measureMedianMs, flushPerfReport } from "./fixtures-perf";

test.afterAll(() => {
  flushPerfReport();
});

test.describe("@perf feature preview redraw", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(studioPartUrl());
    await waitForPartMeshReady(page);
    await page.locator(".modeling-studio__feature-tree").getByRole("button", { name: /Sketch\d+/ }).first().click();
    await selectRibbonTab(page, "Features");
    await clickRibbonTool(page, "feature.extrude_boss");
    await expect(page.locator('[data-testid="feature-accept"]')).toBeEnabled({ timeout: 15_000 });
  });

  test("extrude depth change stays within budget", async ({ page }) => {
    const depthInput = page.locator('[data-testid="feature-depth-mm"]');
    let toggle = 12;

    await measureMedianMs(page, "client.featurePreviewUpdateMs", async () => {
      toggle = toggle === 12 ? 18 : 12;
      return measureFeaturePreviewSample(page, async () => {
        await depthInput.fill(String(toggle));
        await depthInput.dispatchEvent("input");
        await depthInput.dispatchEvent("change");
      });
    });
  });
});
