import { expect, test } from "@playwright/test";
import { clickRibbonTool, countExtrudeBossFeatures, gotoPartWithSeededProfileSketch, studioPartUrl } from "./fixtures";

test("start extrude command without profile enters pending sketch workflow", async ({ page }) => {
  await page.goto(studioPartUrl());
  await clickRibbonTool(page, "feature.extrude_boss");
  await expect(page.locator(".modeling-studio")).toHaveAttribute("data-feature-mode", "pendingSketch");
  await expect(page.locator('[data-testid="sketch-plane-pick-panel"]')).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".modeling-studio")).toHaveAttribute("data-feature-mode", "idle");
});

test("accept feature adds to tree", async ({ page }) => {
  await gotoPartWithSeededProfileSketch(page);
  const before = await countExtrudeBossFeatures(page);
  await clickRibbonTool(page, "feature.extrude_boss");
  await page.locator('[data-testid="feature-accept"]').click();
  expect(await countExtrudeBossFeatures(page)).toBe(before + 1);
});
