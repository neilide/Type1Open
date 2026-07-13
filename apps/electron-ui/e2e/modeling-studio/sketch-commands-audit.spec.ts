import { expect, test } from "@playwright/test";
import { expectRibbonGroupVisible, expectRibbonToolVisible, studioPartUrl } from "./fixtures";

const REQUIRED_SKETCH_TOOLS = [
  "sketch.enter",
  "sketch.line",
  "sketch.rectangle",
  "sketch.circle",
  "sketch.smart_dimension",
  "sketch.trim",
  "sketch.offset",
  "sketch.mirror",
  "sketch.derived",
  "sketch.repair",
  "sketch.normal_to"
];

test("§33 minimum sketch commands present in grouped ribbon", async ({ page }) => {
  await page.goto(studioPartUrl());
  for (const slug of ["sketch-session", "sketch-entities", "sketch-constrain", "sketch-modify", "sketch-reuse"]) {
    await expectRibbonGroupVisible(page, "Sketch", slug);
  }
  for (const toolId of REQUIRED_SKETCH_TOOLS) {
    await expectRibbonToolVisible(page, toolId);
  }
});
