import { expect, test } from "@playwright/test";
import { clickRibbonTool, selectRibbonTab, studioPartUrl } from "./fixtures";

test("start sketch on front plane and exit", async ({ page }) => {
  await page.goto(studioPartUrl());
  await page.getByRole("button", { name: "Front Plane" }).click();
  await selectRibbonTab(page, "Sketch");
  await clickRibbonTool(page, "sketch.enter");
  await expect(page.locator('[data-testid="sketch-viewport"]')).toBeVisible();
  await expect(page.locator(".modeling-studio")).toHaveAttribute("data-sketch-mode", "editing2d");
  await expect(page.locator('[data-testid="sketch-property-panel"]')).toBeVisible();
  await page.getByRole("button", { name: "✓ Exit" }).click();
  await expect(page.locator(".modeling-studio")).toHaveAttribute("data-sketch-mode", "idle");
});

test("sketches folder appears after entering sketch", async ({ page }) => {
  await page.goto(studioPartUrl());
  await page.getByRole("button", { name: "Front Plane" }).click();
  await selectRibbonTab(page, "Sketch");
  await clickRibbonTool(page, "sketch.enter");
  await expect(page.locator(".modeling-studio__feature-tree").getByRole("button", { name: /Sketch\d+/ }).first()).toBeVisible();
});

test("opening an existing sketch switches to the Sketch ribbon tab", async ({ page }) => {
  await page.goto(studioPartUrl());
  await page.getByRole("button", { name: "Front Plane" }).click();
  await selectRibbonTab(page, "Sketch");
  await clickRibbonTool(page, "sketch.enter");
  await page.getByRole("button", { name: "✓ Exit" }).click();
  await selectRibbonTab(page, "Features");
  await page.locator(".modeling-studio__feature-tree").getByRole("button", { name: /Sketch\d+/ }).first().dblclick();
  await expect(page.locator(".modeling-studio__ribbon-tabs").getByRole("button", { name: "Sketch" })).toHaveClass(/is-active/);
  await expect(page.locator(".modeling-studio")).toHaveAttribute("data-sketch-mode", "editing2d");
});
