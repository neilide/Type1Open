import { expect, test } from "@playwright/test";
import {
  activateSmartDimension,
  clearSketchDrawTool,
  clickRibbonTool,
  clickSketchAtOffset,
  clickSketchPlane,
  enterSketchOnFrontPlane,
  expectDimensionCount,
  expectEntities,
  expectPendingDimension,
  readLastDimensionId,
  studioPartUrl,
  updateSmartDimensionValue,
} from "./fixtures";

async function sketchWithLine(page: import("@playwright/test").Page): Promise<void> {
  await page.goto(studioPartUrl());
  await enterSketchOnFrontPlane(page);
  await clickRibbonTool(page, "sketch.line");
  await clickSketchPlane(page, { dx: -40, dy: 0 });
  await clickSketchPlane(page, { dx: 40, dy: 0 });
  await expectEntities(page, 1);
}

async function sketchWithRectangle(page: import("@playwright/test").Page): Promise<void> {
  await page.goto(studioPartUrl());
  await enterSketchOnFrontPlane(page);
  await clickRibbonTool(page, "sketch.rectangle");
  await clickSketchPlane(page, { dx: -30, dy: -20 });
  await clickSketchPlane(page, { dx: 30, dy: 20 });
  await expectEntities(page, 1);
}

async function sketchWithCircle(page: import("@playwright/test").Page): Promise<void> {
  await page.goto(studioPartUrl());
  await enterSketchOnFrontPlane(page);
  await clickRibbonTool(page, "sketch.circle");
  await clickSketchPlane(page, { dx: 0, dy: 0 });
  await clickSketchPlane(page, { dx: 25, dy: 0 });
  await expectEntities(page, 1);
}

async function pickLineCenter(page: import("@playwright/test").Page): Promise<void> {
  await clickSketchAtOffset(page, { dx: 0, dy: 0 });
}

test.describe("@implemented smart dimension", () => {
  test("activates tool and shows property manager panel", async ({ page }) => {
    await sketchWithLine(page);
    await activateSmartDimension(page);
    await expect(page.locator('[data-testid="sketch-dimension-label"]')).toHaveCount(0);
  });

  test("clicking a line immediately places a length dimension", async ({ page }) => {
    await sketchWithLine(page);
    await activateSmartDimension(page);
    await pickLineCenter(page);

    await expectDimensionCount(page, 1);
    await expectPendingDimension(page, "length");
    await expect(page.locator('[data-testid="sketch-dimension-label"]')).toContainText("Line length");
    await expect(page.locator('[data-testid="sketch-dimension-row-length"]')).toBeVisible();
    await expect(page.locator('[data-testid="sketch-dimensions-list"]')).toBeVisible();

    const lastId = await readLastDimensionId(page);
    expect(lastId.length).toBeGreaterThan(0);
    await expect(page.locator(`[data-dimension-id="${lastId}"]`)).toHaveCount(1);
  });

  test("clicking a rectangle immediately places a width dimension", async ({ page }) => {
    await sketchWithRectangle(page);
    await activateSmartDimension(page);
    await clickSketchAtOffset(page, { dx: 0, dy: 0 });

    await expectDimensionCount(page, 1);
    await expectPendingDimension(page, "width");
    await expect(page.locator('[data-testid="sketch-dimension-label"]')).toContainText("Rectangle width");
    await expect(page.locator('[data-testid="sketch-dimension-row-width"]')).toBeVisible();
  });

  test("clicking a circle immediately places a radius dimension", async ({ page }) => {
    await sketchWithCircle(page);
    await activateSmartDimension(page);
    await clickSketchAtOffset(page, { dx: 10, dy: 0 });

    await expectDimensionCount(page, 1);
    await expectPendingDimension(page, "radius");
    await expect(page.locator('[data-testid="sketch-dimension-label"]')).toContainText("Circle radius");
    await expect(page.locator('[data-testid="sketch-dimension-row-radius"]')).toBeVisible();
  });

  test("re-clicking the same entity does not duplicate the dimension", async ({ page }) => {
    await sketchWithCircle(page);
    await activateSmartDimension(page);
    await clickSketchAtOffset(page, { dx: 10, dy: 0 });
    await expectDimensionCount(page, 1);
    const firstId = await readLastDimensionId(page);

    await clickSketchAtOffset(page, { dx: 10, dy: 0 });
    await clickSketchAtOffset(page, { dx: 0, dy: 0 });
    await expectDimensionCount(page, 1);
    await expect(page.locator('[data-testid="sketch-viewport"]')).toHaveAttribute("data-last-dimension-id", firstId);
  });

  test("empty viewport click does not add a dimension", async ({ page }) => {
    await sketchWithLine(page);
    await activateSmartDimension(page);
    await clickSketchAtOffset(page, { dx: 120, dy: 120 });

    await expectDimensionCount(page, 0);
    await expect(page.locator('[data-testid="sketch-dimension-value"]')).toHaveCount(0);
    await expect(page.locator('[data-testid="sketch-viewport"]')).toHaveAttribute("data-last-dimension-id", "");
  });

  test("updates dimension value via Update Value button", async ({ page }) => {
    await sketchWithLine(page);
    await activateSmartDimension(page);
    await pickLineCenter(page);
    await updateSmartDimensionValue(page, "50");

    await expect(page.locator('[data-testid="sketch-dimension-row-length"]')).toContainText("50.0000 mm");
    await expect(page.locator('[data-testid="sketch-dimension-value"]')).toHaveValue("50");
  });

  test("updates dimension value via Enter key", async ({ page }) => {
    await sketchWithLine(page);
    await activateSmartDimension(page);
    await pickLineCenter(page);
    await updateSmartDimensionValue(page, "75", "enter");

    await expect(page.locator('[data-testid="sketch-dimension-row-length"]')).toContainText("75.0000 mm");
  });

  test("chains dimensions across multiple entities", async ({ page }) => {
    await page.goto(studioPartUrl());
    await enterSketchOnFrontPlane(page);

    await clickRibbonTool(page, "sketch.line");
    await clickSketchPlane(page, { dx: -40, dy: -20 });
    await clickSketchPlane(page, { dx: 40, dy: -20 });

    await clickRibbonTool(page, "sketch.line");
    await clickSketchPlane(page, { dx: -40, dy: 20 });
    await clickSketchPlane(page, { dx: 40, dy: 20 });
    await expectEntities(page, 2);

    await activateSmartDimension(page);
    await clickSketchAtOffset(page, { dx: 0, dy: -20 });
    await expectDimensionCount(page, 1);

    await clickSketchAtOffset(page, { dx: 0, dy: 20 });
    await expectDimensionCount(page, 2);
    await expect(page.locator('[data-testid="sketch-viewport"]')).toHaveAttribute("data-sketch-tool", "sketch.smart_dimension");
  });

  test("escape clears smart dimension tool but keeps placed dimensions", async ({ page }) => {
    await sketchWithLine(page);
    await activateSmartDimension(page);
    await pickLineCenter(page);
    await expectDimensionCount(page, 1);

    await page.locator('[data-testid="sketch-dimension-value"]').press("Escape");
    await expect(page.locator('[data-testid="sketch-viewport"]')).toHaveAttribute("data-sketch-tool", "");
    await expect(page.locator('[data-testid="sketch-smart-dimension-panel"]')).toHaveCount(0);
    await expectDimensionCount(page, 1);
  });

  test("pre-selected entity auto-dimensions when tool activates", async ({ page }) => {
    await sketchWithLine(page);
    await clearSketchDrawTool(page);
    await pickLineCenter(page);
    await expect(page.locator('[data-testid="sketch-selected-count"]')).toContainText("Selected: 1");

    await activateSmartDimension(page);
    await expectDimensionCount(page, 1);
    await expectPendingDimension(page, "length");
  });

  test("delete removes dimension from sketch and list", async ({ page }) => {
    await sketchWithLine(page);
    await activateSmartDimension(page);
    await pickLineCenter(page);

    const lastId = await readLastDimensionId(page);
    expect(lastId).not.toBe("");

    await page.locator(`[data-testid="sketch-dimension-delete-${lastId}"]`).click();
    await expectDimensionCount(page, 0);
    await expect(page.locator('[data-testid="sketch-dimensions-list"]')).toHaveCount(0);
  });

  test("dimension on underconstrained line reduces DOF", async ({ page }) => {
    await sketchWithLine(page);
    const dofBefore = await page.locator('[data-testid="sketch-dof-status"]').textContent();

    await activateSmartDimension(page);
    await pickLineCenter(page);
    await updateSmartDimensionValue(page, "60");

    const dofAfter = await page.locator('[data-testid="sketch-dof-status"]').textContent();
    expect(dofAfter).not.toBe(dofBefore);
    await expect(page.locator('[data-testid="sketch-dof-status"]')).not.toContainText("fully-defined");
  });
});
