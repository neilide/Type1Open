import { expect, test } from "@playwright/test";
import { studioPartUrl } from "./fixtures";

test("surfaces tab tools", async ({ page }) => {
  await page.goto(studioPartUrl());
  await page.locator(".modeling-studio__ribbon-tabs").getByRole("button", { name: "Surfaces" }).click();
  await page.locator('[data-testid="ribbon-tool-surface.thicken"]').click();
  await expect(page.locator('[data-testid="feature-property-panel"]')).toBeVisible();
});
