import { expect, test } from "@playwright/test";
import { expectRibbonGroupVisible, expectRibbonToolVisible, studioPartUrl } from "./fixtures";

test("sketch tab exposes grouped categories", async ({ page }) => {
  await page.goto(studioPartUrl());
  await page.locator(".modeling-studio__ribbon-tabs").getByRole("button", { name: "Sketch" }).click();
  await expectRibbonGroupVisible(page, "Sketch", "sketch-session");
  await expectRibbonGroupVisible(page, "Sketch", "sketch-entities");
  await expectRibbonToolVisible(page, "sketch.enter");
  await expectRibbonToolVisible(page, "sketch.line");
  await expectRibbonToolVisible(page, "sketch.rectangle");
});
