import { expect, test } from "@playwright/test";
import {
  clickRibbonTool,
  clickSketchPlane,
  expectRibbonToolVisible,
  selectRibbonTab,
  studioPartUrl,
} from "./fixtures";

test("acceptance: create sketch on default plane", async ({ page }) => {
  await page.goto(studioPartUrl());
  await page.waitForSelector(".modeling-studio__feature-tree");
  await page.getByRole("button", { name: "Top Plane" }).click();
  await selectRibbonTab(page, "Sketch");
  await clickRibbonTool(page, "sketch.enter");
  await expect(page.locator('[data-testid="sketch-viewport"]')).toBeVisible({ timeout: 10000 });
  await expect(page.locator('[data-testid="sketch-active-plane"]')).toContainText("Top Plane");
});

test("acceptance: entity creation and tree navigation", async ({ page }) => {
  await page.goto(studioPartUrl());
  await page.getByRole("button", { name: "Right Plane" }).click();
  await selectRibbonTab(page, "Sketch");
  await clickRibbonTool(page, "sketch.enter");
  await clickRibbonTool(page, "sketch.circle");
  await clickSketchPlane(page, { dx: 0, dy: 0 });
  await clickSketchPlane(page, { dx: 30, dy: 0 });
  await page.getByRole("button", { name: "✓ Exit" }).click();
  await page.locator(".modeling-studio__feature-tree").getByRole("button", { name: /Sketch\d+/ }).first().dblclick();
  await expect(page.locator('[data-testid="sketch-viewport"]')).toBeVisible({ timeout: 10000 });
});

test("acceptance: 3D sketch and derived sketch ribbon", async ({ page }) => {
  await page.goto(studioPartUrl());
  await selectRibbonTab(page, "Sketch");
  await expectRibbonToolVisible(page, "sketch.3d");
  await expectRibbonToolVisible(page, "sketch.derived");
  await expectRibbonToolVisible(page, "sketch.make_block");
});
