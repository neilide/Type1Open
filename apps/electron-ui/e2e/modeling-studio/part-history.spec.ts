import { expect, test } from "@playwright/test";
import { studioPartUrl } from "./fixtures";

test("rollback bar present", async ({ page }) => {
  await page.goto(studioPartUrl());
  await expect(page.locator('[data-testid="rollback-bar"]')).toBeVisible();
});

test("dragging rollback bar up suppresses features below it", async ({ page }) => {
  await page.goto(studioPartUrl());
  const bar = page.locator('[data-testid="rollback-bar"]');
  await expect(bar).toHaveAttribute("data-rollback-position", "2");

  const firstRow = page.locator('[data-rollback-slot="0"]');
  const barBox = await bar.boundingBox();
  const rowBox = await firstRow.boundingBox();
  expect(barBox && rowBox).toBeTruthy();
  if (!barBox || !rowBox) return;

  // Drag the bar to just below the first feature row.
  await page.mouse.move(barBox.x + barBox.width / 2, barBox.y + barBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(rowBox.x + rowBox.width / 2, rowBox.y + rowBox.height + 2, { steps: 6 });
  await page.mouse.up();

  await expect(bar).toHaveAttribute("data-rollback-position", "0");
  await expect(page.locator('[data-rolled-back="true"][data-rollback-slot]')).toHaveCount(2);
  await expect(page.locator(".modeling-studio")).toHaveAttribute("data-feature-mode", "rollback");
});

test("dragging rollback bar back to the end restores all features", async ({ page }) => {
  await page.goto(studioPartUrl());
  const bar = page.locator('[data-testid="rollback-bar"]');
  const firstRow = page.locator('[data-rollback-slot="0"]');
  const lastRow = page.locator('[data-rollback-slot="2"]');

  let barBox = await bar.boundingBox();
  const firstBox = await firstRow.boundingBox();
  if (!barBox || !firstBox) throw new Error("missing layout boxes");
  await page.mouse.move(barBox.x + barBox.width / 2, barBox.y + barBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(firstBox.x + firstBox.width / 2, firstBox.y + firstBox.height + 2, { steps: 6 });
  await page.mouse.up();
  await expect(bar).toHaveAttribute("data-rollback-position", "0");

  barBox = await bar.boundingBox();
  const lastBox = await lastRow.boundingBox();
  if (!barBox || !lastBox) throw new Error("missing layout boxes");
  await page.mouse.move(barBox.x + barBox.width / 2, barBox.y + barBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(lastBox.x + lastBox.width / 2, lastBox.y + lastBox.height + 4, { steps: 6 });
  await page.mouse.up();

  await expect(bar).toHaveAttribute("data-rollback-position", "2");
  await expect(page.locator('[data-rolled-back="true"]')).toHaveCount(0);
});

test("evaluate parent child tools", async ({ page }) => {
  await page.goto(studioPartUrl());
  await page.locator(".modeling-studio__ribbon-tabs").getByRole("button", { name: "Evaluate" }).click();
  await expect(page.locator('[data-testid="ribbon-tool-evaluate.parent_child"]')).toBeVisible();
});
