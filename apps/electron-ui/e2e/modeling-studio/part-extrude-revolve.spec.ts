import { expect, test } from "@playwright/test";
import {
  clickRibbonTool,
  completePendingSketchWithRectangle,
  createIsolatedBlankPart,
  clonePartFromSourceIr,
  countExtrudeBossFeatures,
  editFirstSketchInTree,
  enterSketchOnFrontPlane,
  exitSketch,
  expectActiveFeaturePreview,
  expectPendingProfileFeature,
  expectRibbonToolVisible,
  fetchPartIrOperationCount,
  gotoPartWithSeededProfileSketch,
  openBlankPart,
  pickFrontPlaneForSketch,
  selectFirstSketchInTree,
  selectRibbonTab,
  startProfileFeature,
  studioNewPartUrl,
  NEW_PART_IR,
  studioPartUrl,
  triggerPartRebuild,
  waitForEditRegressedMeshReady,
  waitForPartMeshReady,
} from "./fixtures";

test("extrude boss shows translucent preview while command is active", async ({ page }) => {
  await gotoPartWithSeededProfileSketch(page);
  await startProfileFeature(page, "feature.extrude_boss");
  await expect(page.locator(".modeling-studio")).toHaveAttribute("data-sketch-mode", "idle");
  await expect(page.locator('[data-testid="feature-profile-ref"]')).not.toHaveValue("");
  await expect(page.locator(".modeling-studio__viewport-wrap")).toHaveAttribute("data-part-mesh-visible", "visible");
  await expect(page.locator(".modeling-studio__viewport-wrap")).toHaveAttribute(
    "data-feature-extrude-preview",
    "visible"
  );
});

test("extrude uses a sketch selected in the feature tree", async ({ page }) => {
  await gotoPartWithSeededProfileSketch(page);
  await startProfileFeature(page, "feature.extrude_boss");
  await expect(page.locator('[data-testid="feature-profile-ref"]')).not.toHaveValue("");
  await expect(page.locator('[data-testid="feature-property-panel"]')).toBeVisible();
});

test("extrude boss with depth and end condition", async ({ page }) => {
  await gotoPartWithSeededProfileSketch(page);
  await startProfileFeature(page, "feature.extrude_boss");
  await page.locator('[data-testid="feature-depth-mm"]').fill("15");
  await page.locator('[data-testid="feature-end-condition"]').selectOption("through_all");
  await page.locator('[data-testid="feature-accept"]').click();
  await expect(page.locator(".modeling-studio")).toHaveAttribute("data-feature-mode", "idle");
});

test("extrude accept keeps interim solid visible while kernel rebuilds", async ({ page }) => {
  test.setTimeout(180_000);
  await gotoPartWithSeededProfileSketch(page);
  await startProfileFeature(page, "feature.extrude_boss");
  const viewport = page.locator(".modeling-studio__viewport-wrap");
  await expect(viewport).toHaveAttribute("data-feature-preview-rendered", "visible");

  await page.locator('[data-testid="feature-accept"]').click();

  await expect(viewport).toHaveAttribute("data-kernel-build-active", "true", { timeout: 2_000 });
  // React state flag — instant, not the ~5s authoritative mesh users wait on.
  await expect(viewport).toHaveAttribute("data-pending-solid-preview", "visible", { timeout: 500 });
  // Three.js ghost mesh — should appear quickly while kernel rebuilds for the real solid.
  await expect(viewport).toHaveAttribute("data-feature-preview-rendered", "visible", { timeout: 2_000 });

  // Authoritative kernel mesh — this is the multi-second delay users report (~5s on stator).
  await expect(viewport).toHaveAttribute("data-kernel-build-active", "false", { timeout: 120_000 });
  await expect(viewport).toHaveAttribute("data-pending-solid-preview", "hidden", { timeout: 120_000 });
  await expect(viewport).toHaveAttribute("data-part-mesh-visible", "visible");
});

test("feature edit shows regressed base plus ghost after mesh regress completes", async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto(studioNewPartUrl());
  await waitForPartMeshReady(page);

  const viewport = page.locator(".modeling-studio__viewport-wrap");
  const extrudeRow = page
    .locator(".modeling-studio__feature-tree")
    .getByRole("button", { name: /Extruded Boss/ })
    .last();
  await extrudeRow.scrollIntoViewIfNeeded();
  await extrudeRow.dblclick();

  await expect(page.locator(".modeling-studio")).toHaveAttribute("data-feature-mode", "commandActive", { timeout: 5_000 });
  await expect(viewport).toHaveAttribute("data-feature-extrude-preview", "visible", { timeout: 2_000 });
  await expect(viewport).toHaveAttribute("data-feature-preview-rendered", "visible", { timeout: 2_000 });

  await waitForEditRegressedMeshReady(page);
  await expect(viewport).toHaveAttribute("data-feature-extrude-preview", "visible");
});

test("accepting second extrude from profile sketch persists to disk after hard refresh", async ({ page }) => {
  test.setTimeout(240_000);
  const partId = `pw_persist_${Date.now()}`;
  const { partIrPath, studioUrl } = await createIsolatedBlankPart(page, partId, "extrude_demo");
  await page.goto(studioUrl);
  await triggerPartRebuild(page);
  await waitForPartMeshReady(page);

  expect(await fetchPartIrOperationCount(page, partIrPath)).toBe(1);

  await page
    .locator(".modeling-studio__feature-tree")
    .getByRole("button", { name: /Sketch\d+|profile_main|Main Profile/i })
    .first()
    .click();
  await selectRibbonTab(page, "Features");
  await startProfileFeature(page, "feature.extrude_boss");
  await expect(page.locator('[data-testid="feature-profile-ref"]')).not.toHaveValue("");
  await page.locator('[data-testid="feature-depth-mm"]').fill("8");
  await page.locator('[data-testid="feature-accept"]').click();

  const viewport = page.locator(".modeling-studio__viewport-wrap");
  await expect(viewport).toHaveAttribute("data-kernel-build-active", "false", { timeout: 120_000 });
  await waitForPartMeshReady(page);

  await expect
    .poll(async () => fetchPartIrOperationCount(page, partIrPath), { timeout: 30_000 })
    .toBe(2);

  await page.reload();
  await waitForPartMeshReady(page);
  await expect(page.locator(".modeling-studio__feature-tree").getByRole("button", { name: /Extruded Boss|Boss-Extrude/ })).toHaveCount(
    2
  );
  expect(await fetchPartIrOperationCount(page, partIrPath)).toBe(2);
});

test("fifth feature on a 4-extrude part persists sketch and extrude after hard refresh", async ({ page }) => {
  test.setTimeout(300_000);
  const partId = `pw_fifth_${Date.now()}`;
  const { partIrPath, studioUrl } = await clonePartFromSourceIr(page, partId, NEW_PART_IR);
  await page.goto(studioUrl);
  await triggerPartRebuild(page);
  await waitForPartMeshReady(page);

  const beforeOps = await fetchPartIrOperationCount(page, partIrPath);
  expect(beforeOps).toBeGreaterThanOrEqual(4);
  const beforeExtrudes = await countExtrudeBossFeatures(page);

  await page.locator(".modeling-studio__feature-tree").getByRole("button", { name: /Sketch\d+/ }).last().click();
  await selectRibbonTab(page, "Features");
  await startProfileFeature(page, "feature.extrude_boss");
  await expect(page.locator('[data-testid="feature-profile-ref"]')).not.toHaveValue("");
  await page.locator('[data-testid="feature-depth-mm"]').fill("6");
  await page.locator('[data-testid="feature-accept"]').click();

  const viewport = page.locator(".modeling-studio__viewport-wrap");
  await expect(viewport).toHaveAttribute("data-kernel-build-active", "false", { timeout: 120_000 });
  await waitForPartMeshReady(page);

  await expect
    .poll(async () => fetchPartIrOperationCount(page, partIrPath), { timeout: 30_000 })
    .toBe(beforeOps + 1);
  await expect
    .poll(async () => countExtrudeBossFeatures(page), { timeout: 30_000 })
    .toBe(beforeExtrudes + 1);

  await page.reload();
  await waitForPartMeshReady(page);
  expect(await fetchPartIrOperationCount(page, partIrPath)).toBe(beforeOps + 1);
  expect(await countExtrudeBossFeatures(page)).toBe(beforeExtrudes + 1);
});

test("new feature after edit regress keeps feature and sketch in tree after accept", async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto(studioNewPartUrl());
  await waitForPartMeshReady(page);

  const beforeCount = await page
    .locator(".modeling-studio__feature-tree")
    .getByRole("button", { name: /Extruded Boss/ })
    .count();

  await page
    .locator(".modeling-studio__feature-tree")
    .getByRole("button", { name: /Extruded Boss/ })
    .last()
    .dblclick();
  await expect(page.locator(".modeling-studio")).toHaveAttribute("data-feature-mode", "commandActive");
  await page.locator('[data-testid="feature-cancel"]').click();
  await expect(page.locator(".modeling-studio")).toHaveAttribute("data-feature-mode", "idle", { timeout: 30_000 });

  await page.locator(".modeling-studio__feature-tree").getByRole("button", { name: /Sketch\d+/ }).last().click();
  await selectRibbonTab(page, "Features");
  await startProfileFeature(page, "feature.extrude_boss");
  await page.locator('[data-testid="feature-accept"]').click();

  const viewport = page.locator(".modeling-studio__viewport-wrap");
  await expect(viewport).toHaveAttribute("data-kernel-build-active", "false", { timeout: 120_000 });

  await expect
    .poll(async () =>
      page.locator(".modeling-studio__feature-tree").getByRole("button", { name: /Extruded Boss/ }).count()
    )
    .toBe(beforeCount + 1);

  await expect(
    page.locator(".modeling-studio__feature-tree").getByRole("button", { name: /Extruded Boss/ }).last()
  ).not.toHaveAttribute("data-rolled-back", "true");
});

test("extrude accept stays disabled for blank sketch selected in tree", async ({ page }) => {
  await openBlankPart(page, "flow_blank_tree_sketch");
  await enterSketchOnFrontPlane(page);
  await exitSketch(page);
  await selectFirstSketchInTree(page);
  await selectRibbonTab(page, "Features");
  await clickRibbonTool(page, "feature.extrude_boss");
  await expect(page.locator(".modeling-studio")).toHaveAttribute("data-sketch-mode", "idle");
  await expect(page.locator('[data-testid="feature-accept"]')).toBeDisabled();
  await expect(page.locator('[data-testid="feature-profile-empty"]')).toBeVisible();
});

test("pending extrude is cancelled when sketch exits with no geometry", async ({ page }) => {
  await openBlankPart(page, "flow_pending_cancel");
  await enterSketchOnFrontPlane(page);
  await selectRibbonTab(page, "Features");
  await clickRibbonTool(page, "feature.extrude_boss");
  await expectPendingProfileFeature(page);
  await exitSketch(page);
  await expect(page.locator(".modeling-studio")).toHaveAttribute("data-feature-mode", "idle");
  await expect(page.locator(".modeling-studio")).toHaveAttribute("data-sketch-mode", "idle");
});

test("extrude from plane pick resumes feature preview after sketch exit", async ({ page }) => {
  test.skip(true, "Requires viewport sketch entity placement; tracked separately from feature-flow state machine tests.");
  await page.goto(studioPartUrl());
  await selectRibbonTab(page, "Features");
  await clickRibbonTool(page, "feature.extrude_boss");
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

test("revolve boss without profile enters pending sketch workflow", async ({ page }) => {
  await openBlankPart(page, "flow_revolve_pending");
  await expectRibbonToolVisible(page, "feature.revolve_boss");
  await clickRibbonTool(page, "feature.revolve_boss");
  await expectPendingProfileFeature(page);
  await expect(page.locator('[data-testid="sketch-plane-pick-panel"]')).toBeVisible();
});

test("editing a seeded profile sketch then extrude opens preview immediately", async ({ page }) => {
  await page.goto(studioPartUrl());
  await editFirstSketchInTree(page);
  await selectRibbonTab(page, "Features");
  await startProfileFeature(page, "feature.extrude_boss");
  await expect(page.locator(".modeling-studio")).toHaveAttribute("data-sketch-mode", "idle");
  await expectActiveFeaturePreview(page);
});
