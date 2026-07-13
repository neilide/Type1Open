import { expect, test } from "@playwright/test";

test("assembly mode shows mates folder", async ({ page }) => {
  await page.goto("/studio/assembly?artifactRoot=project/current/cad-recipes/compressor/cassette-stage-01/kernel-output/stator-lamination-smoke-test");
  await expect(page.getByRole("button", { name: "Assembly" })).toBeVisible();
  await expect(page.locator(".modeling-studio__feature-tree")).toBeVisible();
});
