import { expect, test } from "@playwright/test";
import { clickRibbonTool, studioPartUrl } from "./fixtures";

test("pattern mirror combine commands", async ({ page }) => {
  await page.goto(studioPartUrl());
  await clickRibbonTool(page, "feature.linear_pattern");
  await expect(page.locator('[data-testid="feature-property-panel"]')).toBeVisible();
  await page.locator('[data-testid="feature-cancel"]').click();
  await expect(page.locator('[data-testid="rollback-bar"]')).toBeVisible();
});
