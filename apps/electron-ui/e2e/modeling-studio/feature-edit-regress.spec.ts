import { expect, test } from "@playwright/test";
import {
  studioNewPartUrl,
  waitForEditRegressedMeshReady,
  waitForPartMeshReady,
} from "./fixtures";

async function countExtrudeFeatures(page: import("@playwright/test").Page): Promise<number> {
  return page.locator(".modeling-studio__feature-tree").getByRole("button", { name: /Extruded Boss/ }).count();
}

test.describe.configure({ mode: "serial" });

test.describe("feature edit regress and persistence", () => {
  test("edit shows regressed base solid plus ghost after mesh regress", async ({ page }) => {
    test.setTimeout(180_000);
    await page.goto(studioNewPartUrl());
    await waitForPartMeshReady(page);

    expect(await countExtrudeFeatures(page)).toBeGreaterThanOrEqual(1);

    const viewport = page.locator(".modeling-studio__viewport-wrap");
    await page
      .locator(".modeling-studio__feature-tree")
      .getByRole("button", { name: /Extruded Boss/ })
      .last()
      .dblclick();

    await expect(page.locator(".modeling-studio")).toHaveAttribute("data-feature-mode", "commandActive", {
      timeout: 5_000,
    });
    await expect(viewport).toHaveAttribute("data-feature-extrude-preview", "visible", { timeout: 2_000 });

    // Regressed base mesh must return — not stay hidden for the whole edit session.
    await waitForEditRegressedMeshReady(page);
    await expect(viewport).toHaveAttribute("data-feature-extrude-preview", "visible");

    await page.locator('[data-testid="feature-cancel"]').click();
    await expect(page.locator(".modeling-studio")).toHaveAttribute("data-feature-mode", "idle", { timeout: 30_000 });
    await expect(viewport).toHaveAttribute("data-kernel-build-active", "false", { timeout: 120_000 });
    await expect(viewport).toHaveAttribute("data-part-mesh-hidden-for-edit-regress", "false");
    await expect(viewport).toHaveAttribute("data-part-mesh-visible", "visible");
  });
});
