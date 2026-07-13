import { expect, test } from "@playwright/test";
import {
  clickRibbonTool,
  countExtrudeBossFeatures,
  countSketchesInTree,
  drawCenterRectangle,
  editFirstSketchInTree,
  enterSketchOnFrontPlane,
  exitSketch,
  expectActiveFeaturePreview,
  expectFeatureMode,
  expectPendingProfileFeature,
  expectSketchMode,
  gotoPartWithSeededProfileSketch,
  openBlankPart,
  pickFrontPlaneForSketch,
  selectFirstSketchInTree,
  selectRibbonTab,
  startProfileFeature,
  studioPartUrl,
} from "./fixtures";

test.describe("profile feature → sketch → preview workflow", () => {
  test.describe("pending sketch phase (no valid profile)", () => {
    test("extrude on blank part enters pendingSketch and plane pick on Sketch tab", async ({ page }) => {
      await openBlankPart(page, "flow_blank_extrude");
      await startProfileFeature(page, "feature.extrude_boss");

      await expectPendingProfileFeature(page);
      await expectSketchMode(page, "planePick");
      await expect(page.locator('[data-testid="sketch-plane-pick-panel"]')).toBeVisible();
      await expect(page.locator(".modeling-studio__ribbon-tabs").getByRole("button", { name: "Sketch" })).toHaveClass(
        /is-active/
      );
    });

    test("revolve and sweep also defer to pendingSketch when no profile exists", async ({ page }) => {
      await openBlankPart(page, "flow_blank_revolve_sweep");
      await startProfileFeature(page, "feature.revolve_boss");
      await expectPendingProfileFeature(page);
      await expectSketchMode(page, "planePick");

      await page.keyboard.press("Escape");
      await expectFeatureMode(page, "idle");

      await startProfileFeature(page, "feature.sweep_boss");
      await expectPendingProfileFeature(page);
      await expect(page.locator('[data-testid="sketch-plane-pick-panel"]')).toBeVisible();
    });

    test("plane pick panel mentions pending feature workflow", async ({ page }) => {
      await openBlankPart(page, "flow_plane_pick_copy");
      await startProfileFeature(page, "feature.extrude_boss");
      await expect(page.locator('[data-testid="sketch-plane-pick-panel"]')).toContainText(
        "draw and exit sketch to continue the feature"
      );
    });

    test("selecting a plane opens sketch edit while feature stays pending", async ({ page }) => {
      await openBlankPart(page, "flow_plane_to_sketch");
      await startProfileFeature(page, "feature.extrude_boss");
      await pickFrontPlaneForSketch(page);

      await expectPendingProfileFeature(page);
      await expectSketchMode(page, "editing2d");
      await expect(page.locator('[data-testid="sketch-property-panel"]')).toBeVisible();
      await expect(page.locator('[data-testid="feature-property-panel"]')).toHaveCount(0);
    });

    test("Esc during plane pick cancels pending feature without creating a sketch", async ({ page }) => {
      await openBlankPart(page, "flow_esc_plane_pick");
      await startProfileFeature(page, "feature.extrude_boss");
      await expectSketchMode(page, "planePick");

      await page.keyboard.press("Escape");

      await expectFeatureMode(page, "idle");
      await expectSketchMode(page, "idle");
      expect(await countSketchesInTree(page)).toBe(0);
    });
  });

  test.describe("sketch exit resumes or cancels pending feature", () => {
    test("exit with geometry resumes extrude preview on Features tab", async ({ page }) => {
      test.skip(true, "Requires viewport sketch entity placement; tracked separately from feature-flow state machine tests.");
      await page.goto(studioPartUrl());
      await startProfileFeature(page, "feature.extrude_boss");
      await expectPendingProfileFeature(page);
      await pickFrontPlaneForSketch(page);
      await drawCenterRectangle(page, 25);
      await exitSketch(page);
      await expectActiveFeaturePreview(page);

      await expect(page.locator(".modeling-studio__ribbon-tabs").getByRole("button", { name: "Features" })).toHaveClass(
        /is-active/
      );
      await expect(page.locator(".modeling-studio__viewport-wrap")).toHaveAttribute(
        "data-feature-extrude-preview",
        "visible"
      );
      await expect(page.locator('[data-testid="feature-accept"]')).toBeEnabled();
    });

    test("exit with no geometry cancels pending feature", async ({ page }) => {
      await openBlankPart(page, "flow_cancel_empty");
      await enterSketchOnFrontPlane(page);
      await selectRibbonTab(page, "Features");
      await startProfileFeature(page, "feature.extrude_boss");

      await expectPendingProfileFeature(page);
      await exitSketch(page);

      await expectFeatureMode(page, "idle");
      await expectSketchMode(page, "idle");
    });

    test("pending revolve resumes feature PropertyManager after closed profile sketch", async ({ page }) => {
      test.skip(true, "Requires viewport sketch entity placement; tracked separately from feature-flow state machine tests.");
      await page.goto(studioPartUrl());
      await startProfileFeature(page, "feature.revolve_boss");
      await expectPendingProfileFeature(page);
      await pickFrontPlaneForSketch(page);
      await drawCenterRectangle(page, 18);
      await exitSketch(page);

      await expect(page.locator('[data-testid="feature-property-panel"]')).toContainText("sketch_revolve");
      await expect(page.locator('[data-testid="feature-accept"]')).toBeEnabled();
    });

    test("accept enabled when profile sketch already exists in document", async ({ page }) => {
      await gotoPartWithSeededProfileSketch(page);
      await startProfileFeature(page, "feature.extrude_boss");

      await expectActiveFeaturePreview(page);
      await expect(page.locator('[data-testid="feature-accept"]')).toBeEnabled();
      await expect(page.locator('[data-testid="feature-profile-empty"]')).toHaveCount(0);
    });
  });

  test.describe("skip sketch edit when profile already exists", () => {
    test("tree-selected sketch with geometry goes straight to feature preview", async ({ page }) => {
      await gotoPartWithSeededProfileSketch(page);
      await startProfileFeature(page, "feature.extrude_boss");

      await expectSketchMode(page, "idle");
      await expectActiveFeaturePreview(page);
      await expect(page.locator(".modeling-studio__viewport-wrap")).toHaveAttribute(
        "data-feature-extrude-preview",
        "visible"
      );
    });

    test("tree-selected empty sketch opens preview with accept disabled", async ({ page }) => {
      await openBlankPart(page, "flow_tree_empty");
      await enterSketchOnFrontPlane(page);
      await exitSketch(page);
      await selectFirstSketchInTree(page);
      await selectRibbonTab(page, "Features");

      await startProfileFeature(page, "feature.extrude_boss");

      await expectSketchMode(page, "idle");
      await expectFeatureMode(page, "commandActive");
      await expect(page.locator('[data-testid="feature-property-panel"]')).toBeVisible();
      await expect(page.locator('[data-testid="feature-accept"]')).toBeDisabled();
      await expect(page.locator('[data-testid="feature-profile-empty"]')).toBeVisible();
    });

    test("active sketch with closed profile skips re-entry and shows preview immediately", async ({ page }) => {
      await page.goto(studioPartUrl());
      await editFirstSketchInTree(page);
      await selectRibbonTab(page, "Features");

      await startProfileFeature(page, "feature.extrude_boss");

      await expectSketchMode(page, "idle");
      await expectActiveFeaturePreview(page);
    });

    test("active empty sketch defers feature until exit", async ({ page }) => {
      await openBlankPart(page, "flow_active_empty");
      await enterSketchOnFrontPlane(page);
      await selectRibbonTab(page, "Features");
      await startProfileFeature(page, "feature.extrude_boss");

      await expectPendingProfileFeature(page);
      await expectSketchMode(page, "editing2d");
      await expect(page.locator('[data-testid="sketch-property-panel"]')).toBeVisible();
    });
  });

  test.describe("feature confirm and cancel after preview", () => {
    test("seeded profile sketch: adjust settings and accept adds feature to tree", async ({ page }) => {
      await gotoPartWithSeededProfileSketch(page);
      const before = await countExtrudeBossFeatures(page);
      await startProfileFeature(page, "feature.extrude_boss");
      await expectActiveFeaturePreview(page);

      await page.locator('[data-testid="feature-depth-mm"]').fill("12");
      await page.locator('[data-testid="feature-end-condition"]').selectOption("through_all");
      await page.locator('[data-testid="feature-accept"]').click();

      await expectFeatureMode(page, "idle");
      expect(await countExtrudeBossFeatures(page)).toBe(before + 1);
    });

    test("preview cancel returns to idle without adding a feature", async ({ page }) => {
      await gotoPartWithSeededProfileSketch(page);
      const before = await countExtrudeBossFeatures(page);
      await startProfileFeature(page, "feature.extrude_boss");
      await expectActiveFeaturePreview(page);

      await page.locator('[data-testid="feature-cancel"]').click();

      await expectFeatureMode(page, "idle");
      expect(await countExtrudeBossFeatures(page)).toBe(before);
    });

    test("Esc during commandActive cancels feature preview", async ({ page }) => {
      await gotoPartWithSeededProfileSketch(page);
      await startProfileFeature(page, "feature.extrude_boss");
      await expectActiveFeaturePreview(page);

      await page.keyboard.press("Escape");

      await expectFeatureMode(page, "idle");
    });
  });

  test.describe("tab and panel priority during workflow", () => {
    test("sketch PropertyManager shown during pending, not feature panel", async ({ page }) => {
      await openBlankPart(page, "flow_panel_priority");
      await startProfileFeature(page, "feature.extrude_boss");
      await pickFrontPlaneForSketch(page);

      await expect(page.locator('[data-testid="sketch-property-panel"]')).toBeVisible();
      await expect(page.locator('[data-testid="feature-property-panel"]')).toHaveCount(0);
    });

    test("switching to Features tab during pending sketch keeps sketch mode active", async ({ page }) => {
      await openBlankPart(page, "flow_tab_switch");
      await startProfileFeature(page, "feature.extrude_boss");
      await pickFrontPlaneForSketch(page);

      await selectRibbonTab(page, "Features");
      await expectSketchMode(page, "editing2d");
      await expectPendingProfileFeature(page);
      await expect(page.locator('[data-testid="sketch-viewport"]')).toBeVisible();
    });
  });

  test.describe("smoke fixture regression paths", () => {
    test("smoke part: extrude from plane pick on existing template", async ({ page }) => {
      test.skip(true, "Requires viewport sketch entity placement; tracked separately from feature-flow state machine tests.");
      await page.goto(studioPartUrl());
      await selectRibbonTab(page, "Features");
      await startProfileFeature(page, "feature.extrude_boss");
      await expectPendingProfileFeature(page);
      await pickFrontPlaneForSketch(page);
      await drawCenterRectangle(page, 20);
      await exitSketch(page);
      await expectActiveFeaturePreview(page);
      await expect(page.locator(".modeling-studio__viewport-wrap")).toHaveAttribute(
        "data-feature-extrude-preview",
        "visible"
      );
    });

    test("smoke part: editing seeded profile sketch then extrude shows preview", async ({ page }) => {
      await page.goto(studioPartUrl());
      await editFirstSketchInTree(page);
      await selectRibbonTab(page, "Features");
      await clickRibbonTool(page, "feature.extrude_boss");
      await expectActiveFeaturePreview(page);
    });
  });
});
