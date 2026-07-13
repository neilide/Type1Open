import { expect, test } from "@playwright/test";
import { clickRibbonTool, clickSketchPlane, enterSketchOnFrontPlane, studioPartUrl } from "./fixtures";

test("create line rectangle and circle entities", async ({ page }) => {
  await page.goto(studioPartUrl());
  await enterSketchOnFrontPlane(page);

  await clickRibbonTool(page, "sketch.line");
  await clickSketchPlane(page, { dx: -40, dy: 0 });
  await clickSketchPlane(page, { dx: 40, dy: 0 });
  await expect(page.locator("[data-entity-id]")).toHaveCount(1);

  await clickRibbonTool(page, "sketch.rectangle");
  await clickSketchPlane(page, { dx: -30, dy: -30 });
  await clickSketchPlane(page, { dx: 30, dy: 30 });
  await expect(page.locator("[data-entity-id]")).toHaveCount(2);

  await clickRibbonTool(page, "sketch.circle");
  await clickSketchPlane(page, { dx: 0, dy: 20 });
  await clickSketchPlane(page, { dx: 20, dy: 20 });
  await expect(page.locator("[data-entity-id]")).toHaveCount(3);
});
