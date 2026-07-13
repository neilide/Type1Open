import { expect, test } from "@playwright/test";
import { clickRibbonTool, studioPartUrl } from "./fixtures";

test("sweep and loft commands open panel", async ({ page }) => {
  await page.goto(studioPartUrl());
  await clickRibbonTool(page, "feature.sweep_boss");
  await expect(page.locator('[data-testid="feature-property-panel"]')).toBeVisible();
  await page.locator('[data-testid="feature-cancel"]').click();
  await clickRibbonTool(page, "feature.loft_boss");
  await expect(page.locator('[data-testid="feature-property-panel"]')).toBeVisible();
});
