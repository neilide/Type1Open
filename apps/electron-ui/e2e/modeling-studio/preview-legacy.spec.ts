import { expect, test } from "@playwright/test";

test("legacy preview route serves studio shell", async ({ page }) => {
  await page.goto("/preview/geometry");
  await expect(page.locator("body")).toBeVisible();
});
