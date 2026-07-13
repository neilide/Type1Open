import { expect, test } from "@playwright/test";
import { expectRibbonGroupVisible, expectRibbonToolVisible, studioPartUrl } from "./fixtures";

test("Features tab exposes boss and cut categories", async ({ page }) => {
  await page.goto(studioPartUrl());
  await expectRibbonGroupVisible(page, "Features", "feature-boss");
  await expectRibbonGroupVisible(page, "Features", "feature-cut");
  await expectRibbonToolVisible(page, "feature.extrude_boss");
  await expectRibbonToolVisible(page, "feature.extrude_cut");
});

test("Surfaces and Direct Editing tabs present", async ({ page }) => {
  await page.goto(studioPartUrl());
  await page.locator(".modeling-studio__ribbon-tabs").getByRole("button", { name: "Surfaces" }).click();
  await expect(page.locator('[data-testid="ribbon-tool-surface.extrude"]')).toBeVisible();
  await page.locator(".modeling-studio__ribbon-tabs").getByRole("button", { name: "Direct Editing" }).click();
  await expect(page.locator('[data-testid="ribbon-tool-direct.move_face"]')).toBeVisible();
});
