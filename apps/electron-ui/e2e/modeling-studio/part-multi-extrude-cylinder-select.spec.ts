import { expect, test } from "@playwright/test";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import {
  clickViewportAtOffset,
  enableAllSelectionFilter,
  enableFaceSelectionFilter,
  expectFacePickStrict,
  loadFaceMapFromRepo,
  NEW_PART_ARTIFACT,
  orbitViewport,
  readTopologyPick,
  resolveCylindricalGroupsByRadius,
  resolveTopAnnulusFaceId,
  resetFrontViewportCamera,
  resetTopViewportCamera,
  studioNewPartUrl,
  studioViewport,
  waitForEdgeOverlayReady,
} from "./fixtures";
import { topologyPickPoints as pickPoints } from "./fixtures/topology-pick-points";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");

test.describe("multi-extrude cylinder select rules", () => {
  let topFaceId = "";
  let outerWallGroupId = "";
  let bossWallGroupId = "";

  test.beforeAll(() => {
    const map = loadFaceMapFromRepo(repoRoot, NEW_PART_ARTIFACT);
    expect(map.schemaVersion).toBe("2.0");
    topFaceId = resolveTopAnnulusFaceId(map);
    const cylindricalGroups = resolveCylindricalGroupsByRadius(map);
    expect(cylindricalGroups.length).toBeGreaterThanOrEqual(2);
    outerWallGroupId = cylindricalGroups[0]!;
    bossWallGroupId = cylindricalGroups[cylindricalGroups.length - 1]!;
    expect(outerWallGroupId).not.toBe(bossWallGroupId);
  });

  test.beforeEach(async ({ page }) => {
    await page.goto(studioNewPartUrl());
    await waitForEdgeOverlayReady(page);
    await enableAllSelectionFilter(page);
  });

  test("edge overlay draws circular rims, not diameters across cap faces", async ({ page }) => {
    const viewport = studioViewport(page);
    await expect(viewport).toHaveAttribute("data-edge-disk-chord-lines", "0");
    await expect(viewport).toHaveAttribute("data-edge-radial-spoke-lines", "0");
    expect(Number(await viewport.getAttribute("data-edge-overlay-circles"))).toBeGreaterThanOrEqual(2);
  });

  test("base extrude outer wall selects one cylindrical logical group", async ({ page }) => {
    await resetFrontViewportCamera(page);
    await clickViewportAtOffset(page, pickPoints.sideWallMid);
    await expectFacePickStrict(page, { faceId: outerWallGroupId, minTriangles: 32 });
  });

  test("boss extrude wall selects its own cylindrical logical group", async ({ page }) => {
    await resetFrontViewportCamera(page);
    await orbitViewport(page, { dx: -35, dy: 10 });
    await clickViewportAtOffset(page, pickPoints.bossWallMid);
    await expectFacePickStrict(page, { faceId: bossWallGroupId, minTriangles: 16 });
  });

  test("boss wall center and rim resolve to the same cylindrical pick", async ({ page }) => {
    await resetFrontViewportCamera(page);
    await orbitViewport(page, { dx: -35, dy: 10 });
    await clickViewportAtOffset(page, pickPoints.bossWallMid);
    const centerPick = await readTopologyPick(page);
    expect(centerPick.id).toBe(bossWallGroupId);
    expect(centerPick.faceHighlightMode).toBe("strict");

    await page.waitForTimeout(100);
    await clickViewportAtOffset(page, pickPoints.bossWallRim);
    const rimPick = await readTopologyPick(page);
    expect(rimPick.id).toBe(centerPick.id);
    expect(rimPick.faceHighlightTriangles).toBe(centerPick.faceHighlightTriangles);
    expect(Number(rimPick.faceHighlightTriangles)).toBeGreaterThanOrEqual(16);
  });

  test("boss wall pick is not a single-triangle synthetic face", async ({ page }) => {
    await resetFrontViewportCamera(page);
    await orbitViewport(page, { dx: -35, dy: 10 });
    await clickViewportAtOffset(page, pickPoints.bossWallMid);
    const pick = await readTopologyPick(page);
    expect(pick.kind).toBe("face");
    expect(pick.id).not.toMatch(/^face_picked_/);
    expect(Number(pick.faceHighlightTriangles)).toBeGreaterThanOrEqual(16);
  });

  test("top face after cut and boss still selects full annulus", async ({ page }) => {
    await resetTopViewportCamera(page);
    await clickViewportAtOffset(page, { dx: 45, dy: -118 });
    await expectFacePickStrict(page, { faceId: topFaceId, minTriangles: 40 });
  });

  test("outer wall and boss wall are distinct cylindrical picks", async ({ page }) => {
    await resetFrontViewportCamera(page);
    await clickViewportAtOffset(page, pickPoints.sideWallMid);
    const outerPick = await readTopologyPick(page);
    expect(outerPick.id).toBe(outerWallGroupId);

    await orbitViewport(page, { dx: -35, dy: 10 });
    await clickViewportAtOffset(page, pickPoints.bossWallMid);
    const bossPick = await readTopologyPick(page);
    expect(bossPick.id).toBe(bossWallGroupId);
    expect(bossPick.id).not.toBe(outerPick.id);
  });

  test.describe("faces filter", () => {
    test.beforeEach(async ({ page }) => {
      await enableFaceSelectionFilter(page);
    });

    test("boss cylindrical wall under faces filter", async ({ page }) => {
      await resetFrontViewportCamera(page);
      await orbitViewport(page, { dx: -35, dy: 10 });
      await clickViewportAtOffset(page, pickPoints.bossWallMid);
      await expectFacePickStrict(page, { faceId: bossWallGroupId, minTriangles: 16 });
    });

    test("base outer wall under faces filter", async ({ page }) => {
      await resetFrontViewportCamera(page);
      await clickViewportAtOffset(page, pickPoints.sideWallMid);
      await expectFacePickStrict(page, { faceId: outerWallGroupId, minTriangles: 32 });
    });
  });
});
