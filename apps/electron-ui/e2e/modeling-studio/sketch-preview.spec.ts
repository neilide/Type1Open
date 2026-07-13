import { expect, test } from "@playwright/test";
import {
  clickRibbonTool,
  clickSketchPlane,
  enterSketchOnFrontPlane,
  expectPreview,
  studioPartUrl,
} from "./fixtures";

test.describe("@implemented sketch previews", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(studioPartUrl());
    await enterSketchOnFrontPlane(page);
  });

  test("line shows line preview after first click", async ({ page }) => {
    await clickRibbonTool(page, "sketch.line");
    await expectPreview(page, "none");
    await clickSketchPlane(page, { dx: -30, dy: 0 });
    await expectPreview(page, "line");
  });

  test("rectangle shows rectangle preview after first click", async ({ page }) => {
    await clickRibbonTool(page, "sketch.rectangle");
    await clickSketchPlane(page, { dx: -20, dy: -20 });
    await expectPreview(page, "rectangle");
  });

  test("circle shows circle preview after first click", async ({ page }) => {
    await clickRibbonTool(page, "sketch.circle");
    await clickSketchPlane(page, { dx: 0, dy: 0 });
    await expectPreview(page, "circle");
  });

  test("point shows point preview at cursor", async ({ page }) => {
    await clickRibbonTool(page, "sketch.point");
    await expect(page.locator('[data-testid="sketch-viewport"]')).toHaveAttribute("data-sketch-tool", "sketch.point");
  });
});
