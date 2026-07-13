import { expect, test } from "@playwright/test";
import { studioPartUrl } from "./fixtures";

test("direct editing tools", async ({ page }) => {
  await page.goto(studioPartUrl());
  await page.locator(".modeling-studio__ribbon-tabs").getByRole("button", { name: "Direct Editing" }).click();
  await page.locator('[data-testid="ribbon-tool-direct.move_face"]').click();
  await expect(page.locator('[data-testid="feature-property-panel"]')).toBeVisible();
});
