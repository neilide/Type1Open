import { expect, test } from "@playwright/test";
import { clickRibbonTool, openBlankPart, selectRibbonTab, studioPartUrl } from "./fixtures";

test("sketch without plane selection enters plane pick mode", async ({ page }) => {
  await page.goto(studioPartUrl());
  await selectRibbonTab(page, "Sketch");
  await clickRibbonTool(page, "sketch.enter");
  await expect(page.locator(".modeling-studio")).toHaveAttribute("data-sketch-mode", "planePick");
  await expect(page.locator('[data-testid="sketch-plane-pick-prompt"]')).toBeVisible();
  await expect(page.locator('[data-testid="sketch-viewport"]')).toHaveCount(0);
  await expect(page.locator('[data-testid="sketch-confirm-exit"]')).toHaveCount(0);
});

test("exit sketch hidden until sketch is active", async ({ page }) => {
  await page.goto(studioPartUrl());
  await selectRibbonTab(page, "Sketch");
  await expect(page.locator('[data-testid="ribbon-tool-sketch.exit"]')).toHaveCount(0);

  await page.getByRole("button", { name: "Front Plane" }).click();
  await clickRibbonTool(page, "sketch.enter");
  await expect(page.locator('[data-testid="ribbon-tool-sketch.exit"]')).toBeVisible();
});

test("plane pick completes from tree selection", async ({ page }) => {
  await page.goto(studioPartUrl());
  await selectRibbonTab(page, "Sketch");
  await clickRibbonTool(page, "sketch.enter");
  await page.getByRole("button", { name: "Top Plane" }).click();
  await expect(page.locator(".modeling-studio")).toHaveAttribute("data-sketch-mode", "editing2d");
  await expect(page.locator('[data-testid="sketch-viewport"]')).toBeVisible();
});

test("plane pick completes from viewport plane click on empty home", async ({ page }) => {
  await openBlankPart(page);
  await selectRibbonTab(page, "Sketch");
  await clickRibbonTool(page, "sketch.enter");
  await page.locator('[data-testid="studio-viewport-3d"]').click({ position: { x: 300, y: 280 } });
  await expect(page.locator(".modeling-studio")).toHaveAttribute("data-sketch-mode", "editing2d");
  await expect(page.locator('[data-testid="sketch-viewport"]')).toBeVisible();
});

test("plane pick on loaded part requires tree selection", async ({ page }) => {
  await page.goto(studioPartUrl());
  await selectRibbonTab(page, "Sketch");
  await clickRibbonTool(page, "sketch.enter");
  await expect(page.locator('[data-testid="sketch-plane-pick-prompt"]')).toContainText("FeatureManager tree");
  await page.locator('[data-testid="studio-viewport-3d"]').click({ position: { x: 300, y: 280 } });
  await expect(page.locator(".modeling-studio")).toHaveAttribute("data-sketch-mode", "planePick");
});

test("blank part viewport click before sketch does not bind synthetic face", async ({ page }) => {
  await openBlankPart(page);
  await page.locator('[data-testid="studio-viewport-3d"]').click({ position: { x: 300, y: 280 } });
  await selectRibbonTab(page, "Sketch");
  await clickRibbonTool(page, "sketch.enter");
  await expect(page.locator(".modeling-studio")).toHaveAttribute("data-sketch-mode", "planePick");
  await expect(page.locator('[data-testid="sketch-active-plane"]')).toHaveCount(0);
});

test("plane pick highlights tree-selected plane in viewport", async ({ page }) => {
  await page.goto(studioPartUrl());
  await selectRibbonTab(page, "Sketch");
  await clickRibbonTool(page, "sketch.enter");
  await page.getByRole("button", { name: "Front Plane" }).click();
  await expect(page.locator('[data-testid="studio-viewport-3d"]')).toHaveAttribute(
    "data-selected-reference",
    "front_plane"
  );
});
