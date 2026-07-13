import { expect, test } from "@playwright/test";
import { studioPartUrl } from "./fixtures";

const extrudeDemoUrl = `/studio/part?artifactRoot=${encodeURIComponent(
  "project/current/parts/extrude_boss_demo-output"
)}&ir=${encodeURIComponent(
  "geometry-kernels/turboforge_geometry/examples/catalog/extrude_boss_demo.part-ir.json"
)}`;

test("feature tree loads IR with chronological feature history", async ({ page }) => {
  await page.goto(studioPartUrl());
  const tree = page.locator(".modeling-studio__feature-tree");
  await expect(tree).toBeVisible();
  // History features are root-level rows in operation order.
  await expect(tree.getByRole("button", { name: /lamination_annulus/ })).toBeVisible();
  await expect(tree.getByRole("button", { name: /stator_slot_pattern/ })).toBeVisible();
  // Flat Sketches/Features folders are gone (SolidWorks-style history).
  await expect(tree.getByRole("button", { name: "Sketches", exact: true })).toHaveCount(0);
  await expect(tree.getByRole("button", { name: "Features", exact: true })).toHaveCount(0);
});

test("absorbed sketch nests under its consuming feature", async ({ page }) => {
  await page.goto(extrudeDemoUrl);
  const tree = page.locator(".modeling-studio__feature-tree");
  const featureRow = tree.locator("li", {
    has: page.getByRole("button", { name: /Boss-Extrude1/ }),
  });
  // The sketch renders as a nested child of the feature, not a sibling.
  await expect(featureRow.locator("ul").getByRole("button", { name: /profile_main/ })).toBeVisible();
});

test("history rows expose rollback slots in operation order", async ({ page }) => {
  await page.goto(studioPartUrl());
  const slots = page.locator("[data-rollback-slot]");
  await expect(slots).toHaveCount(3);
  await expect(slots.nth(0)).toHaveAttribute("data-rollback-slot", "0");
  await expect(slots.nth(2)).toHaveAttribute("data-rollback-slot", "2");
  // Bar rests at the end of history when fully rolled forward.
  await expect(page.locator('[data-testid="rollback-bar"]')).toHaveAttribute(
    "data-rollback-position",
    "2"
  );
});
