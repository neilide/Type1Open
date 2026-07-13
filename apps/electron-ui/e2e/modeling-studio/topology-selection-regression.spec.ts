import { expect, test } from "@playwright/test";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import {
  clickViewportAtOffset,
  enableAllSelectionFilter,
  enableFaceSelectionFilter,
  expectEdgePick,
  expectFaceHighlightAtLeast,
  expectFacePickStrict,
  expectNoTopologyPick,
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
  waitForStrictTopologyReady,
} from "./fixtures";
import { topologyPickPoints as pickPoints } from "./fixtures/topology-pick-points";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const faceMapPath = path.join(repoRoot, NEW_PART_ARTIFACT, "face_triangle_map.json");

test.describe("topology selection regression", () => {
  let topFaceId = "";
  let outerWallGroupId = "";

  test.beforeAll(() => {
    expect(fs.existsSync(faceMapPath), `missing ${faceMapPath} — rebuild new_part-output`).toBe(true);
    const map = loadFaceMapFromRepo(repoRoot, NEW_PART_ARTIFACT);
    expect(map.schemaVersion).toBe("2.0");
    expect(map.triangleCount ?? 0).toBeGreaterThan(0);
    topFaceId = resolveTopAnnulusFaceId(map);
    outerWallGroupId = resolveCylindricalGroupsByRadius(map)[0]!;
  });

  test.beforeEach(async ({ page }) => {
    await page.goto(studioNewPartUrl());
    await waitForStrictTopologyReady(page);
    await enableAllSelectionFilter(page);
  });

  test.describe("all filter — matches manual UX", () => {
    test("top_face_center_all_filter beats edge", async ({ page }) => {
      await resetTopViewportCamera(page);
      await clickViewportAtOffset(page, pickPoints.topFaceCenter);
      await expectFacePickStrict(page, { faceId: topFaceId, minTriangles: 40 });
    });

    test("top_face_rim_all_filter beats edge", async ({ page }) => {
      await resetTopViewportCamera(page);
      await clickViewportAtOffset(page, pickPoints.topFaceNearRim);
      await expectFacePickStrict(page, { faceId: topFaceId, minTriangles: 40 });
    });

    test("rim_edge_intent selects edge in all filter", async ({ page }) => {
      await resetTopViewportCamera(page);
      await clickViewportAtOffset(page, pickPoints.rimEdgeProximity);
      await expectEdgePick(page);
    });

    test("top_face_near_hole_all_filter beats edge", async ({ page }) => {
      await resetTopViewportCamera(page);
      await clickViewportAtOffset(page, pickPoints.topFaceNearHole);
      const pick = await readTopologyPick(page);
      expect(pick.kind).toBe("face");
      expect(pick.faceHighlightMode).toBe("strict");
      expect(Number(pick.faceHighlightTriangles)).toBeGreaterThanOrEqual(8);
    });

    test("post_orbit_top_face_all_filter beats edge", async ({ page }) => {
      await resetTopViewportCamera(page);
      await orbitViewport(page, { dx: 90, dy: -60 });
      await clickViewportAtOffset(page, { dx: 0, dy: 0 });
      const pick = await readTopologyPick(page);
      expect(pick.kind).toBe("face");
      expect(pick.faceHighlightMode).toBe("strict");
      expect(Number(pick.faceHighlightTriangles)).toBeGreaterThanOrEqual(2);
    });

    test("whitespace_deselects after face pick", async ({ page }) => {
      await resetTopViewportCamera(page);
      await clickViewportAtOffset(page, pickPoints.topFaceCenter);
      await expectFacePickStrict(page, { minTriangles: 40 });
      await clickViewportAtOffset(page, pickPoints.whitespaceTopLeft);
      await expectNoTopologyPick(page);
    });

    test("whitespace_no_edge on empty click", async ({ page }) => {
      await resetTopViewportCamera(page);
      await clickViewportAtOffset(page, pickPoints.whitespaceBottomRight);
      const pick = await readTopologyPick(page);
      expect(pick.kind).not.toBe("edge");
      await expectNoTopologyPick(page);
    });

    test("side_wall_all_filter selects full outer wall group", async ({ page }) => {
      await resetFrontViewportCamera(page);
      await clickViewportAtOffset(page, pickPoints.sideWallMid);
      await expectFacePickStrict(page, { faceId: outerWallGroupId, minTriangles: 32 });
    });

    test("pocket_floor_distinct from top annulus", async ({ page }) => {
      await resetTopViewportCamera(page);
      await clickViewportAtOffset(page, pickPoints.topFaceCenter);
      const topPick = await readTopologyPick(page);
      expect(topPick.id).toBe(topFaceId);
      await resetFrontViewportCamera(page);
      await page.waitForTimeout(150);
      await clickViewportAtOffset(page, pickPoints.pocketFloor);
      await expectFacePickStrict(page, { minTriangles: 2 });
      const pocketPick = await readTopologyPick(page);
      expect(pocketPick.id).not.toBe(topPick.id);
    });
  });

  test.describe("faces filter — edge pick disabled", () => {
    test.beforeEach(async ({ page }) => {
      await enableFaceSelectionFilter(page);
    });

    test("top_face_full_from_center", async ({ page }) => {
      await resetTopViewportCamera(page);
      await clickViewportAtOffset(page, pickPoints.topFaceCenter);
      await expectFacePickStrict(page, { faceId: topFaceId, minTriangles: 40 });
    });

    test("top_face_full_from_rim matches center face", async ({ page }) => {
      await resetTopViewportCamera(page);
      await clickViewportAtOffset(page, pickPoints.topFaceCenter);
      const centerPick = await readTopologyPick(page);
      await page.waitForTimeout(100);
      await clickViewportAtOffset(page, pickPoints.topFaceNearRim);
      const rimPick = await readTopologyPick(page);
      expect(rimPick.id).toBe(centerPick.id);
      expect(rimPick.faceHighlightTriangles).toBe(centerPick.faceHighlightTriangles);
    });
  });
});
