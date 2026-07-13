import { expect, test } from "@playwright/test";
import { studioPartUrl } from "./fixtures";

test("ribbon buttons are focusable", async ({ page }) => {
  await page.goto(studioPartUrl());
  const rebuild = page.getByRole("button", { name: "Rebuild" });
  await rebuild.focus();
  await expect(rebuild).toBeFocused();
});
