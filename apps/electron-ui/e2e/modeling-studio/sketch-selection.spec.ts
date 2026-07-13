import { expect, test } from "@playwright/test";
import {
  clickRibbonTool,
  clickSketchPlane,
  enterSketchOnFrontPlane,
  expectEntities,
  expectSelected,
  studioPartUrl,
} from "./fixtures";

test.describe("@implemented sketch selection", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(studioPartUrl());
    await enterSketchOnFrontPlane(page);
    await clickRibbonTool(page, "sketch.line");
    await clickSketchPlane(page, { dx: -40, dy: 0 });
    await clickSketchPlane(page, { dx: 40, dy: 0 });
    await expectEntities(page, 1);
  });

  test("select entity by clicking geometry with no active draw tool", async ({ page }) => {
    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");
    await clickSketchPlane(page, { dx: 0, dy: 0 });
    await expect(page.locator('[data-testid="sketch-selected-count"]')).toContainText("Selected: 1");
  });

  test("escape clears draw tool and allows selection mode", async ({ page }) => {
    await clickRibbonTool(page, "sketch.rectangle");
    await page.keyboard.press("Escape");
    await expect(page.locator('[data-testid="sketch-viewport"]')).toHaveAttribute("data-sketch-tool", "");
  });
});
