import { expect, test } from "@playwright/test";
import { clickRibbonTool, openBlankPart, studioPartUrl } from "./fixtures";

test("RMB on tree plane selects item and shows context menu", async ({ page }) => {
  await page.goto(studioPartUrl());
  const topPlane = page.getByRole("button", { name: "Top Plane" });
  await topPlane.click({ button: "right" });
  await expect(topPlane).toHaveClass(/is-selected/);
  const menu = page.locator('[data-testid="feature-tree-context-menu"]');
  await expect(menu).toBeVisible();
  await expect(menu.getByRole("menuitem", { name: "Sketch" })).toBeVisible();
  await expect(menu.getByRole("menuitem", { name: "Normal To" })).toBeVisible();
  await expect(menu.getByRole("menuitem", { name: "Offset Plane…" })).toBeVisible();
});

test("empty home shows all root planes and 3D selection", async ({ page }) => {
  await openBlankPart(page);
  const viewport = page.locator('[data-testid="studio-viewport-3d"]');
  await expect(viewport).toHaveAttribute("data-empty-home", "true");
  await expect(viewport).toHaveAttribute("data-viewport-planes-pickable", "true");
  await expect(page.getByRole("button", { name: "Reference Geometry" })).toHaveCount(0);
  await page.getByRole("button", { name: "Top Plane" }).click();
  await expect(viewport).toHaveAttribute("data-selected-reference", "top_plane");
  await expect(viewport).toHaveAttribute("data-reference-handles", "visible");
});

test("blank new part tree hides empty part-only folders", async ({ page }) => {
  await openBlankPart(page);
  const tree = page.locator(".modeling-studio__feature-tree");
  await expect(tree.getByRole("button", { name: "Solid Bodies" })).toHaveCount(0);
  await expect(tree.getByRole("button", { name: "Surface Bodies" })).toHaveCount(0);
  await expect(tree.getByRole("button", { name: "Connections" })).toHaveCount(0);
  await expect(tree.getByRole("button", { name: "Reference Geometry" })).toHaveCount(0);
  await expect(tree.getByRole("button", { name: "Material", exact: true })).toBeVisible();
  await expect(tree.getByRole("button", { name: "Front Plane" })).toBeVisible();
});

test("part with loaded geometry hides default planes from 3D selection", async ({ page }) => {
  await page.goto(studioPartUrl());
  const viewport = page.locator('[data-testid="studio-viewport-3d"]');
  await expect(viewport).toHaveAttribute("data-viewport-planes-pickable", "false");
  await page.getByRole("button", { name: "Top Plane" }).click();
  await expect(viewport).toHaveAttribute("data-selected-reference", "");
  await expect(viewport).toHaveAttribute("data-reference-handles", "hidden");
});

test("offset plane from tree context menu opens property panel", async ({ page }) => {
  await page.goto(studioPartUrl());
  await page.getByRole("button", { name: "Front Plane" }).click({ button: "right" });
  await page.locator('[data-testid="tree-menu-offset_plane"]').click();
  await expect(page.locator('[data-testid="feature-property-panel"]')).toBeVisible();
  await expect(page.locator('[data-testid="datum-reference-plane"]')).toHaveValue("front_plane");
});

test("ctrl drag on selected plane starts offset command on empty home", async ({ page }) => {
  await openBlankPart(page);
  await page.getByRole("button", { name: "Top Plane" }).click();
  const viewport = page.locator('[data-testid="studio-viewport-3d"]');
  const box = await viewport.boundingBox();
  expect(box).toBeTruthy();
  if (!box) return;

  const cx = box.x + box.width * 0.5;
  const cy = box.y + box.height * 0.5;
  await page.keyboard.down("Control");
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await page.mouse.move(cx, cy - 80, { steps: 8 });
  await page.mouse.up();
  await page.keyboard.up("Control");

  await expect(page.locator('[data-testid="feature-property-panel"]')).toBeVisible();
  await expect(page.locator('[data-testid="datum-reference-plane"]')).toHaveValue("top_plane");
  const offsetValue = await page.locator('[data-testid="datum-offset-mm"]').inputValue();
  expect(Number(offsetValue)).not.toBe(0);
});

test("accepted offset plane appears in feature history, not Reference Geometry", async ({ page }) => {
  await openBlankPart(page);
  await page.getByRole("button", { name: "Front Plane" }).click({ button: "right" });
  await page.locator('[data-testid="tree-menu-offset_plane"]').click();
  await page.locator('[data-testid="datum-offset-mm"]').fill("12");
  await page.locator('[data-testid="feature-accept"]').click();
  await expect(page.locator('[data-testid="user-datum-plane-panel"]')).toBeVisible();
  const planeButton = page.getByRole("button", { name: /Plane Offset from front plane/ });
  await expect(planeButton).toBeVisible();
  // The plane is a history feature (rollback target), so it suppresses with
  // the other features instead of living in the Reference Geometry folder.
  await expect(planeButton).toHaveAttribute("data-rollback-slot", "0");
});
