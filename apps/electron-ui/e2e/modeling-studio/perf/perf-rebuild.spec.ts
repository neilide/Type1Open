import { test } from "@playwright/test";
import { studioPartUrl, waitForPartMeshReady } from "../fixtures";
import { measureEndToEndSample, measureMedianMs, flushPerfReport } from "./fixtures-perf";

test.afterAll(() => {
  flushPerfReport();
});

test.describe("@perf rebuild end-to-end", () => {
  test("stator part rebuild stays within budget", async ({ page }) => {
    await page.goto(studioPartUrl());
    await waitForPartMeshReady(page);

    await measureMedianMs(
      page,
      "kernel.simpleRebuildEndToEndMs",
      async () =>
        measureEndToEndSample(page, async () => {
          await page.getByRole("button", { name: "Rebuild" }).click();
        }),
      { warmup: 2, samples: 3 }
    );
  });

  test("stator lamination rebuild regression ceiling", async ({ page }) => {
    await page.goto(studioPartUrl());
    await waitForPartMeshReady(page);

    await measureMedianMs(
      page,
      "regression.statorLaminationRebuildEndToEndMs",
      async () =>
        measureEndToEndSample(page, async () => {
          await page.getByRole("button", { name: "Rebuild" }).click();
        }),
      { warmup: 1, samples: 2 }
    );
  });
});
