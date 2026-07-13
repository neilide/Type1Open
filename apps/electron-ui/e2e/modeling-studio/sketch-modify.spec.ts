import { expect, test } from "@playwright/test";
import { clickRibbonTool, clickSketchPlane, enterSketchOnFrontPlane, studioPartUrl } from "./fixtures";

async function enterSketchWithLineAndRect(page: import("@playwright/test").Page): Promise<void> {
  await page.goto(studioPartUrl());
  await enterSketchOnFrontPlane(page);
  await clickRibbonTool(page, "sketch.line");
  await clickSketchPlane(page, { dx: -40, dy: 0 });
  await clickSketchPlane(page, { dx: 40, dy: 0 });
  await clickRibbonTool(page, "sketch.rectangle");
  await clickSketchPlane(page, { dx: -30, dy: -30 });
  await clickSketchPlane(page, { dx: 30, dy: 30 });
}

test("trim mirror and offset tools run", async ({ page }) => {
  await enterSketchWithLineAndRect(page);
  await clickRibbonTool(page, "sketch.trim");
  await clickSketchPlane(page);
  await clickRibbonTool(page, "sketch.offset");
  await clickSketchPlane(page, { dx: 0, dy: 20 });
  await clickRibbonTool(page, "sketch.mirror");
  await clickSketchPlane(page, { dx: 10, dy: 10 });
  await expect(page.locator("[data-entity-id]")).not.toHaveCount(0);
});
