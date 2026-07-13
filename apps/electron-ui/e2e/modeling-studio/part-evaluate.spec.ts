import { expect, test } from "@playwright/test";
import { studioPartUrl } from "./fixtures";

test("evaluate measure and mass properties", async ({ page }) => {
  await page.goto(studioPartUrl());
  await page.locator(".modeling-studio__ribbon-tabs").getByRole("button", { name: "Evaluate" }).click();
  await expect(page.locator('[data-testid="ribbon-tool-evaluate.measure"]')).toBeVisible();
  await expect(page.locator('[data-testid="ribbon-tool-evaluate.mass_props"]')).toBeVisible();
});
