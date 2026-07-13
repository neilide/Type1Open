import { expect, test } from "@playwright/test";
import { studioPartUrl } from "./fixtures";

test("ribbon tabs and status bar render", async ({ page }) => {
  await page.goto(studioPartUrl());
  await expect(page.locator(".modeling-studio__title")).toContainText("Modeling Studio");
  await expect(page.locator(".modeling-studio__ribbon-tabs").getByRole("button", { name: "Features" })).toBeVisible();
  await expect(page.locator(".modeling-studio__ribbon-tabs").getByRole("button", { name: "Sketch" })).toBeVisible();
  await expect(page.locator(".modeling-studio__statusbar")).toBeVisible();
});
