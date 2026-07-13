import { expect, test } from "@playwright/test";
import {
  clickRibbonTool,
  clickSketchPlane,
  enterSketchOnFrontPlane,
  expectEntities,
  readSketchHook,
  selectToolVariant,
  studioPartUrl,
} from "./fixtures";

test.describe("@implemented creation modes", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(studioPartUrl());
    await enterSketchOnFrontPlane(page);
  });

  test("corner rectangle commits with corner variant", async ({ page }) => {
    await selectToolVariant(page, "sketch.rectangle", "corner");
    await expect(page.locator('[data-testid="sketch-viewport"]')).toHaveAttribute("data-sketch-variant", "corner");
    await clickSketchPlane(page, { dx: -25, dy: -25 });
    await clickSketchPlane(page, { dx: 25, dy: 25 });
    await expectEntities(page, 1);
  });

  test("center rectangle commits with center variant", async ({ page }) => {
    await selectToolVariant(page, "sketch.rectangle", "center");
    await clickSketchPlane(page, { dx: 0, dy: 0 });
    await clickSketchPlane(page, { dx: 30, dy: 20 });
    await expectEntities(page, 1);
    await expect(page.locator('[data-testid="sketch-viewport"]')).toHaveAttribute("data-sketch-variant", "center");
  });

  test("centerpoint circle commits with center_radius variant", async ({ page }) => {
    await selectToolVariant(page, "sketch.circle", "center_radius");
    await clickSketchPlane(page, { dx: 0, dy: 0 });
    await clickSketchPlane(page, { dx: 20, dy: 0 });
    await expectEntities(page, 1);
  });

  test("perimeter circle commits with diameter variant", async ({ page }) => {
    await selectToolVariant(page, "sketch.circle", "diameter");
    await clickSketchPlane(page, { dx: -15, dy: 0 });
    await clickSketchPlane(page, { dx: 15, dy: 0 });
    await expectEntities(page, 1);
    const variant = await readSketchHook(page, "sketch-variant");
    expect(variant).toBe("diameter");
  });
});
