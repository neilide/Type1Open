import { expect, test } from "@playwright/test";
import { studioPartUrl } from "./fixtures";

test("viewport pick shows topology panel", async ({ page }) => {
  await page.goto(studioPartUrl());
  await page.locator('[data-testid="studio-viewport-3d"]').click();
  await expect(page.locator('[data-testid="topology-pick-panel"]')).toBeVisible({ timeout: 10000 });
});

test("HUD buttons functional", async ({ page }) => {
  await page.goto(studioPartUrl());
  await page.locator('[data-testid="hud-front"]').click();
  await page.locator('[data-testid="hud-shaded"]').click();
  await expect(page.locator('[data-testid="hud-zoom-fit"]')).toBeVisible();
});
