import { expect, test } from "@playwright/test";
import { clickRibbonTool, selectRibbonTab, studioPartUrl } from "./fixtures";

test("viewport HUD buttons render", async ({ page }) => {
  await page.goto(studioPartUrl());
  await expect(page.locator('[data-testid="hud-zoom-fit"]')).toBeVisible();
  await expect(page.locator('[data-testid="hud-front"]')).toBeVisible();
});

test("escape exits sketch mode", async ({ page }) => {
  await page.goto(studioPartUrl());
  await page.getByRole("button", { name: "Front Plane" }).click();
  await selectRibbonTab(page, "Sketch");
  await clickRibbonTool(page, "sketch.enter");
  await page.keyboard.press("Escape");
  await expect(page.locator(".modeling-studio")).toHaveAttribute("data-sketch-mode", "idle");
});

test("escape clears active sketch tool before exiting sketch", async ({ page }) => {
  await page.goto(studioPartUrl());
  await page.getByRole("button", { name: "Front Plane" }).click();
  await selectRibbonTab(page, "Sketch");
  await clickRibbonTool(page, "sketch.enter");
  await clickRibbonTool(page, "sketch.line");
  await page.keyboard.press("Escape");
  await expect(page.locator(".modeling-studio")).toHaveAttribute("data-sketch-mode", "editing2d");
  await page.keyboard.press("Escape");
  await expect(page.locator(".modeling-studio")).toHaveAttribute("data-sketch-mode", "idle");
});

test("normal to locks viewport", async ({ page }) => {
  await page.goto(studioPartUrl());
  await page.getByRole("button", { name: "Front Plane" }).click();
  await selectRibbonTab(page, "Sketch");
  await clickRibbonTool(page, "sketch.enter");
  await expect(page.locator(".modeling-studio.is-normal-to")).toBeVisible();
});

test("3D orbit remains available while sketch is active without a drawing tool", async ({ page }) => {
  await page.goto(studioPartUrl());
  await page.getByRole("button", { name: "Front Plane" }).click();
  await selectRibbonTab(page, "Sketch");
  await clickRibbonTool(page, "sketch.enter");
  await expect(page.locator(".modeling-studio")).toHaveAttribute("data-sketch-mode", "editing2d");

  const viewport = page.locator('[data-testid="studio-viewport-3d"]');
  const box = await viewport.boundingBox();
  if (!box) throw new Error("viewport missing");

  const startX = box.x + box.width / 2;
  const startY = box.y + box.height / 2;
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX + 80, startY + 40);
  await page.mouse.up();

  await expect(page.locator(".modeling-studio")).toHaveAttribute("data-sketch-mode", "editing2d");
});
