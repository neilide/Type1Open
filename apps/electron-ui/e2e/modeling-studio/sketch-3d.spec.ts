import { expect, test } from "@playwright/test";
import { clickRibbonTool, clickSketchPlane, selectRibbonTab, studioPartUrl } from "./fixtures";

test("3D sketch mode and plane cycle", async ({ page }) => {
  await page.goto(studioPartUrl());
  await selectRibbonTab(page, "Sketch");
  await clickRibbonTool(page, "sketch.3d");
  await expect(page.locator(".modeling-studio")).toHaveAttribute("data-sketch-mode", "editing3d");
  await clickRibbonTool(page, "sketch.plane_3d");
  await clickRibbonTool(page, "sketch.line");
  await clickSketchPlane(page, { dx: -40, dy: 0 });
  await clickSketchPlane(page, { dx: 40, dy: 0 });
  await expect(page.locator("[data-entity-id]")).toHaveCount(1);
});
