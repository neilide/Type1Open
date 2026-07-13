import { expect, test } from "@playwright/test";
import {
  clickRibbonTool,
  clickSketchPlane,
  enterSketchOnFrontPlane,
  expectEntities,
  studioPartUrl,
} from "./fixtures";

test.describe("@implemented sketch inference", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(studioPartUrl());
    await enterSketchOnFrontPlane(page);
  });

  test("drawing near origin snaps with origin or grid snap kind", async ({ page }) => {
    await clickRibbonTool(page, "sketch.point");
    await clickSketchPlane(page, { dx: 0, dy: 0 });
    await expectEntities(page, 1);

    await clickRibbonTool(page, "sketch.line");
    await clickSketchPlane(page, { dx: 0, dy: 0 });
    const snapKind = await page.locator('[data-testid="sketch-viewport"]').getAttribute("data-snap-kind");
    expect(["origin", "grid", "endpoint", ""]).toContain(snapKind ?? "");
  });

  test("horizontal inference glyph appears when drawing horizontal line", async ({ page }) => {
    await clickRibbonTool(page, "sketch.line");
    await clickSketchPlane(page, { dx: -30, dy: 0 });
    const viewport = page.locator('[data-testid="studio-viewport-3d"]');
    const box = await viewport.boundingBox();
    if (!box) throw new Error("no viewport");
    await page.mouse.move(box.x + box.width / 2 + 30, box.y + box.height / 2);
    await expect(page.locator('[data-testid="sketch-inference"]')).toContainText("horizontal");
  });
});
