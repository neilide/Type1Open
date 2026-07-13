import { expect, test } from "@playwright/test";
import { clickRibbonTool, openBlankPart, studioPartUrl } from "./fixtures";

test("datum plane command opens panel", async ({ page }) => {
  await page.goto(studioPartUrl());
  await clickRibbonTool(page, "feature.datum_plane");
  await expect(page.locator('[data-testid="feature-property-panel"]')).toBeVisible();
});

test("blank part omits solid bodies until geometry is created", async ({ page }) => {
  await openBlankPart(page);
  await expect(page.getByRole("button", { name: "Solid Bodies" })).toHaveCount(0);
});
