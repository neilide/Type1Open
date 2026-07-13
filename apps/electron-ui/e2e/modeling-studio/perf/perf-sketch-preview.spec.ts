import { test } from "@playwright/test";
import {
  clickRibbonTool,
  clickSketchPlane,
  enterSketchOnFrontPlane,
  openBlankPart,
  sketchPickTarget,
} from "../fixtures";
import { measureMedianMs, measureSketchLayerSample, flushPerfReport } from "./fixtures-perf";

test.afterAll(() => {
  flushPerfReport();
});

async function moveSketchCursor(page: import("@playwright/test").Page, dx: number, dy: number): Promise<void> {
  const viewport = sketchPickTarget(page);
  await viewport.hover();
  const box = await viewport.boundingBox();
  if (!box) throw new Error("viewport missing");
  await page.mouse.move(box.x + box.width / 2 + dx, box.y + box.height / 2 + dy, { steps: 6 });
}

test.describe("@perf sketch preview redraw", () => {
  test.beforeEach(async ({ page }) => {
    await openBlankPart(page, "perf_sketch_preview");
    await enterSketchOnFrontPlane(page);
  });

  test("line preview update stays within budget", async ({ page }) => {
    await clickRibbonTool(page, "sketch.line");
    await clickSketchPlane(page, { dx: -20, dy: 0 });

    let offset = 24;
    await measureMedianMs(page, "client.sketchPreviewUpdateMs", async () => {
      offset = offset === 24 ? 36 : 24;
      return measureSketchLayerSample(page, async () => moveSketchCursor(page, offset, 8));
    });
  });

  test("rectangle preview update stays within budget", async ({ page }) => {
    await clickRibbonTool(page, "sketch.rectangle");
    await clickSketchPlane(page, { dx: -15, dy: -15 });

    let offset = 18;
    await measureMedianMs(page, "client.sketchPreviewUpdateMs", async () => {
      offset = offset === 18 ? 32 : 18;
      return measureSketchLayerSample(page, async () => moveSketchCursor(page, offset, offset));
    });
  });
});
