import { test } from "@playwright/test";
import {
  clickRibbonTool,
  clickSketchPlane,
  enterSketchOnFrontPlane,
  openBlankPart,
} from "../fixtures";
import { measureMedianMs, flushPerfReport } from "./fixtures-perf";

test.afterAll(() => {
  flushPerfReport();
});

test.describe("@perf sketch commit redraw", () => {
  test("rectangle commit redraw stays within budget", async ({ page }) => {
    await openBlankPart(page, "perf_sketch_commit");
    await enterSketchOnFrontPlane(page);
    await clickRibbonTool(page, "sketch.rectangle");

    let corner = 18;
    await measureMedianMs(page, "client.sketchCommitRedrawMs", async () => {
      corner = corner === 18 ? 22 : 18;
      const before = await page.evaluate(() => window.__TF_STUDIO_PERF__?.last.sketchLayerMs ?? 0);
      await clickSketchPlane(page, { dx: -corner, dy: -corner });
      await clickSketchPlane(page, { dx: corner, dy: corner });
      await page.waitForTimeout(32);
      const after = await page.evaluate(() => window.__TF_STUDIO_PERF__?.last.sketchLayerMs ?? 0);
      return after > before ? after : after;
    });
  });
});
