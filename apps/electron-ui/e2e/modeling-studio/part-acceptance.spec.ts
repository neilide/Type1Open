import { expect, test } from "@playwright/test";
import { clickRibbonTool, expectRibbonGroupVisible, studioPartUrl } from "./fixtures";

test("acceptance: create extrude feature workflow", async ({ page }) => {
  await page.goto(studioPartUrl());
  await clickRibbonTool(page, "feature.extrude_boss");
  await page.locator('[data-testid="feature-profile-ref"]').fill("profile_main");
  await page.locator('[data-testid="feature-accept"]').click();
  await expect(page.locator(".modeling-studio__feature-tree").getByRole("button", { name: /Extruded/ })).toBeVisible();
});

test("acceptance: rollback bar on loaded part", async ({ page }) => {
  await page.goto(studioPartUrl());
  await expect(page.locator('[data-testid="rollback-bar"]')).toBeVisible();
});

test("acceptance: surfaces and evaluate tabs", async ({ page }) => {
  await page.goto(studioPartUrl());
  await page.locator(".modeling-studio__ribbon-tabs").getByRole("button", { name: "Surfaces" }).click();
  await expect(page.locator('[data-testid="ribbon-tool-surface.extrude"]')).toBeVisible();
  await page.locator(".modeling-studio__ribbon-tabs").getByRole("button", { name: "Evaluate" }).click();
  await expect(page.locator('[data-testid="ribbon-tool-evaluate.check"]')).toBeVisible();
});

test("acceptance: no duplicate legacy op buttons on Features tab", async ({ page }) => {
  await page.goto(studioPartUrl());
  await expect(page.locator('[data-testid="ribbon-tool-op.sketch_extrude"]')).toHaveCount(0);
  await expectRibbonGroupVisible(page, "Features", "feature-turboforge");
});
