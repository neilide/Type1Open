import { expect, test } from "@playwright/test";
import { clickRibbonTool, studioPartUrl } from "./fixtures";

test("fillet shell and hole commands", async ({ page }) => {
  await page.goto(studioPartUrl());
  for (const id of ["feature.fillet", "feature.chamfer", "feature.shell", "feature.simple_hole"]) {
    await clickRibbonTool(page, id);
    await expect(page.locator('[data-testid="feature-property-panel"]')).toBeVisible();
    await page.locator('[data-testid="feature-cancel"]').click();
  }
});
