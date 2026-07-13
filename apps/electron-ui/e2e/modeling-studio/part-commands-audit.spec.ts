import { expect, test } from "@playwright/test";
import { expectRibbonGroupVisible, studioPartUrl } from "./fixtures";

test("core §70 commands grouped on Features ribbon", async ({ page }) => {
  await page.goto(studioPartUrl());
  for (const slug of ["feature-boss", "feature-modify", "feature-reference"]) {
    await expectRibbonGroupVisible(page, "Features", slug);
  }
  await page.locator(".modeling-studio__ribbon-tabs").getByRole("button", { name: "Surfaces" }).click();
  await expect(page.locator('[data-testid="ribbon-tool-surface.thicken"]')).toBeVisible();
});
