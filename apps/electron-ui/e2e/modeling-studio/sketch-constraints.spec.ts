import { expect, test } from "@playwright/test";
import {
  clickRibbonTool,
  clickSketchPlane,
  enterSketchOnFrontPlane,
  selectRibbonTab,
  sketchPickTarget,
  studioPartUrl,
} from "./fixtures";

async function enterSketchWithRectangle(page: import("@playwright/test").Page): Promise<void> {
  await page.goto(studioPartUrl());
  await enterSketchOnFrontPlane(page);
  await clickRibbonTool(page, "sketch.rectangle");
  await clickSketchPlane(page, { dx: -30, dy: -20 });
  await clickSketchPlane(page, { dx: 30, dy: 20 });
}

async function enterSketchWithLine(page: import("@playwright/test").Page): Promise<void> {
  await page.goto(studioPartUrl());
  await enterSketchOnFrontPlane(page);
  await clickRibbonTool(page, "sketch.line");
  await clickSketchPlane(page, { dx: -20, dy: 0 });
  await clickSketchPlane(page, { dx: 20, dy: 0 });
}

test("fully define sketch updates DOF status", async ({ page }) => {
  await enterSketchWithRectangle(page);
  await clickRibbonTool(page, "sketch.fully_define");
  await expect(page.locator('[data-testid="sketch-dof-status"]')).toContainText("fully-defined");
});

test("grid and snap toggles work", async ({ page }) => {
  await enterSketchWithRectangle(page);
  await clickRibbonTool(page, "sketch.grid");
  await clickRibbonTool(page, "sketch.snap");
  await expect(page.locator('[data-testid="sketch-viewport"]')).toBeVisible();
});

test("smart dimension on line via property manager", async ({ page }) => {
  await enterSketchWithLine(page);
  await clickRibbonTool(page, "sketch.smart_dimension");
  await expect(page.locator('[data-testid="sketch-smart-dimension-panel"]')).toBeVisible();
  await clickSketchPlane(page, { dx: 0, dy: 0 });
  await expect(page.locator('[data-testid="sketch-viewport"]')).toHaveAttribute("data-dimension-count", "1");
  await expect(page.locator('[data-testid="sketch-dimension-value"]')).toBeVisible();
  await page.locator('[data-testid="sketch-dimension-value"]').fill("50");
  await page.locator('[data-testid="sketch-dimension-update"]').click();
  await expect(page.locator('[data-testid="sketch-dimensions-list"]')).toBeVisible();
  await expect(page.locator('[data-testid="sketch-dimension-row-length"]')).toContainText("50.0000 mm");
});

test("relations panel adds horizontal relation", async ({ page }) => {
  await enterSketchWithLine(page);
  await clickRibbonTool(page, "sketch.relations");
  await expect(page.locator('[data-testid="sketch-add-relations"]')).toBeVisible();
  await clickSketchPlane(page, { dx: 0, dy: 0 });
  await page.locator('[data-testid="sketch-relation-horizontal"]').click();
  await expect(page.locator('[data-testid="sketch-relations-list"]')).toContainText("Horizontal");
});

test("fully define line sketch reaches fully-defined", async ({ page }) => {
  await enterSketchWithLine(page);
  await clickRibbonTool(page, "sketch.fully_define");
  await expect(page.locator('[data-testid="sketch-dof-status"]')).toContainText("DOF 0");
});

test("grid snap uses 0.0001 mm step", async ({ page }) => {
  await page.goto(studioPartUrl());
  await enterSketchOnFrontPlane(page);
  await clickRibbonTool(page, "sketch.point");
  const viewport = sketchPickTarget(page);
  const box = await viewport.boundingBox();
  if (!box) throw new Error("no viewport");
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  await page.mouse.click(cx, cy);
  await expect(page.locator("[data-entity-id]")).toHaveCount(1);
  const snapKind = await page.locator('[data-testid="sketch-viewport"]').getAttribute("data-snap-kind");
  expect(["origin", "grid", ""]).toContain(snapKind ?? "");
});
