import { expect, test } from "@playwright/test";
import { clickRibbonTool, clickSketchPlane, enterSketchOnFrontPlane, studioPartUrl } from "./fixtures";

test("derived sketch command available", async ({ page }) => {
  await page.goto(studioPartUrl());
  await enterSketchOnFrontPlane(page);
  await clickRibbonTool(page, "sketch.rectangle");
  await clickSketchPlane(page, { dx: -30, dy: -20 });
  await clickSketchPlane(page, { dx: 30, dy: 20 });
  await clickRibbonTool(page, "sketch.derived");
  await expect(page.locator(".modeling-studio__feature-tree").getByRole("button", { name: /Derived/ })).toBeVisible();
});

test("make block creates block instance", async ({ page }) => {
  await page.goto(studioPartUrl());
  await enterSketchOnFrontPlane(page);
  await clickRibbonTool(page, "sketch.line");
  await clickSketchPlane(page, { dx: -40, dy: 0 });
  await clickSketchPlane(page, { dx: 40, dy: 0 });
  await clickRibbonTool(page, "sketch.make_block");
  await expect(page.locator('[data-testid="sketch-property-panel"]')).toBeVisible();
});
