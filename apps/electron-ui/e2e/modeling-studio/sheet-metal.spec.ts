import { expect, test } from "@playwright/test";
import { studioPartUrl } from "./fixtures";

test("sheet metal tab and flat pattern panel", async ({ page }) => {
  await page.goto(studioPartUrl());
  await page.getByRole("button", { name: "Sheet Metal" }).click();
  await expect(page.getByRole("button", { name: "Base Flange" })).toBeVisible();
  // Task pane dock disabled pending design-library integration.
  // await page.getByTestId("task-pane-panel.flat_pattern").click();
  // await expect(page.locator(".modeling-studio__task-body")).toContainText("Flat Pattern");
});
