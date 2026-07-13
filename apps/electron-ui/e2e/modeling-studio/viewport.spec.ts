import { expect, test } from "@playwright/test";
import { studioPartUrl } from "./fixtures";

test("viewport canvas mounts", async ({ page }) => {
  await page.goto(studioPartUrl());
  await expect(page.locator(".modeling-studio__viewport canvas")).toBeVisible({ timeout: 20_000 });
});
