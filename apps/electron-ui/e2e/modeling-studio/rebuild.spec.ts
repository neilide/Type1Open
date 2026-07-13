import { expect, test } from "@playwright/test";
import { studioPartUrl } from "./fixtures";

test("rebuild button updates status", async ({ page }) => {
  await page.goto(studioPartUrl());
  await page.getByRole("button", { name: "Rebuild" }).click();
  await expect(page.locator(".modeling-studio__statusbar")).toContainText(/Rebuild|Building|Saving|Saved|Ready|complete/i, {
    timeout: 30_000
  });
});
