import { expect, test } from "@playwright/test";
import { studioPartUrl } from "./fixtures";

test("viewport loads mesh without fatal overlay", async ({ page }) => {
  await page.goto(studioPartUrl());
  await expect(page.locator(".modeling-studio__viewport canvas")).toBeVisible({ timeout: 20_000 });
  const error = page.locator(".modeling-studio__viewport-error");
  await expect(error).toHaveCount(0);
});
