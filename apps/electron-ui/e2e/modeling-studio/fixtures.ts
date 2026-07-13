import { expect, type Page } from "@playwright/test";
import * as fs from "node:fs";
import * as path from "node:path";
import { modelingPlugins } from "../../src/lib/modelingPlugins";
import { buildToolGroupIndex } from "../../src/lib/ribbonLayout";

const artifactRoot =
  "project/current/cad-recipes/compressor/cassette-stage-01/kernel-output/stator-lamination-smoke-test";
const ir = "project/current/cad-recipes/compressor/cassette-stage-01/stator-lamination-minimal.geometry-ir.json";

const TOOL_GROUPS = buildToolGroupIndex(modelingPlugins);

export const NEW_PART_ARTIFACT = "project/current/parts/new_part-output";
export const NEW_PART_IR = "project/current/parts/new_part.part-ir.json";

export function studioNewPartUrl(): string {
  return `/studio/part?artifactRoot=${encodeURIComponent(NEW_PART_ARTIFACT)}&ir=${encodeURIComponent(NEW_PART_IR)}`;
}

export function studioPartUrl(): string {
  return `/studio/part?artifactRoot=${encodeURIComponent(artifactRoot)}&ir=${encodeURIComponent(ir)}`;
}

export function studioViewport(page: Page) {
  return page.locator('[data-testid="studio-viewport-3d"]');
}

export async function resetPartViewportCamera(page: Page): Promise<void> {
  await page.locator('[data-testid="hud-front"]').click();
  await page.locator('[data-testid="hud-zoom-fit"]').click();
}

export async function resetTopViewportCamera(page: Page): Promise<void> {
  await page.locator('[data-testid="hud-top"]').click();
  await page.locator('[data-testid="hud-zoom-fit"]').click();
}

export async function resetFrontViewportCamera(page: Page): Promise<void> {
  await page.locator('[data-testid="hud-front"]').click();
  await page.locator('[data-testid="hud-zoom-fit"]').click();
}

export async function enableFaceSelectionFilter(page: Page): Promise<void> {
  const viewport = studioViewport(page);
  if ((await viewport.getAttribute("data-selection-filter")) === "faces") return;
  await page.locator('[data-testid="hud-selection-filter"]').click();
  await expect(viewport).toHaveAttribute("data-selection-filter", "faces");
}

export async function enableAllSelectionFilter(page: Page): Promise<void> {
  const viewport = studioViewport(page);
  if ((await viewport.getAttribute("data-selection-filter")) === "all") return;
  await page.locator('[data-testid="hud-selection-filter"]').click();
  await expect(viewport).toHaveAttribute("data-selection-filter", "all");
}

export async function waitForStrictTopologyReady(page: Page): Promise<void> {
  const viewport = studioViewport(page);
  await expect(viewport).toBeVisible({ timeout: 15000 });
  await expect(viewport).toHaveAttribute("data-strict-topology-ready", "true", { timeout: 15000 });
}

export async function waitForEdgeOverlayReady(page: Page): Promise<void> {
  const viewport = studioViewport(page);
  await waitForStrictTopologyReady(page);
  await expect(viewport).toHaveAttribute("data-edge-overlay-circles", /[1-9]\d*/, { timeout: 15000 });
  await expect(viewport).toHaveAttribute("data-edge-disk-chord-lines", "0", { timeout: 15000 });
  await expect(viewport).toHaveAttribute("data-edge-radial-spoke-lines", "0", { timeout: 15000 });
}

export async function waitForBuildIdle(page: Page): Promise<void> {
  await expect(page.locator(".modeling-studio__viewport-wrap")).toHaveAttribute("data-kernel-build-active", "false", {
    timeout: 120_000,
  });
}

export async function clonePartFromSourceIr(
  page: Page,
  partId: string,
  sourceIrPath: string
): Promise<IsolatedPartPaths> {
  const sourceResponse = await page.request.get(`/tf-artifacts/${sourceIrPath}?v=${Date.now()}`);
  expect(sourceResponse.ok()).toBeTruthy();
  const sourceDoc = (await sourceResponse.json()) as Record<string, unknown>;
  sourceDoc.partId = partId;
  delete sourceDoc.rollbackIndex;

  const created = await createIsolatedBlankPart(page, partId, "blank");
  const saveResponse = await page.request.post("/api/modeling/save-part", {
    data: { partIrPath: created.partIrPath, document: sourceDoc },
  });
  expect(saveResponse.ok()).toBeTruthy();
  const saveBody = (await saveResponse.json()) as { success: boolean; errors?: string[] };
  expect(saveBody.success, saveBody.errors?.join("; ") ?? "save failed").toBeTruthy();
  return created;
}

export async function triggerPartRebuild(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Rebuild" }).click();
  await waitForBuildIdle(page);
}

export async function waitForPartMeshReady(page: Page): Promise<void> {
  await expect(page.locator(".modeling-studio__viewport-wrap")).toHaveAttribute("data-part-mesh-visible", "visible", {
    timeout: 120_000,
  });
}

export async function waitForEditRegressedMeshReady(page: Page): Promise<void> {
  const viewport = page.locator(".modeling-studio__viewport-wrap");
  await expect(viewport).toHaveAttribute("data-kernel-build-active", "false", { timeout: 120_000 });
  await expect(viewport).toHaveAttribute("data-edit-regressed-mesh-ready", "true", { timeout: 120_000 });
  await expect(viewport).toHaveAttribute("data-part-mesh-visible", "visible");
  await expect(viewport).toHaveAttribute("data-part-mesh-hidden-for-edit-regress", "false");
}

export interface IsolatedPartPaths {
  partIrPath: string;
  artifactRoot: string;
  studioUrl: string;
}

export async function createIsolatedBlankPart(
  page: Page,
  partId: string,
  templateId: "blank" | "sketch_demo" | "extrude_demo" = "blank"
): Promise<IsolatedPartPaths> {
  const response = await page.request.post("/api/modeling/new-part", {
    data: { partId, templateId },
  });
  expect(response.ok()).toBeTruthy();
  const body = (await response.json()) as {
    success: boolean;
    partIrPath?: string;
    artifactRoot?: string;
    studioUrl?: string;
    errors?: string[];
  };
  expect(body.success, body.errors?.join("; ") ?? "new-part failed").toBeTruthy();
  expect(body.partIrPath).toBeTruthy();
  expect(body.artifactRoot).toBeTruthy();
  expect(body.studioUrl).toBeTruthy();
  return {
    partIrPath: body.partIrPath!,
    artifactRoot: body.artifactRoot!,
    studioUrl: body.studioUrl!,
  };
}

export async function fetchPartIrOperationCount(page: Page, partIrPath: string): Promise<number> {
  const url = `/tf-artifacts/${partIrPath}?v=${Date.now()}`;
  const response = await page.request.get(url);
  expect(response.ok()).toBeTruthy();
  const document = (await response.json()) as { operations?: unknown[]; features?: unknown[] };
  const ops = document.operations ?? document.features ?? [];
  return ops.length;
}

export async function fetchPartIrSketchCount(page: Page, partIrPath: string): Promise<number> {
  const url = `/tf-artifacts/${partIrPath}?v=${Date.now()}`;
  const response = await page.request.get(url);
  expect(response.ok()).toBeTruthy();
  const document = (await response.json()) as { sketches?: unknown[] };
  return (document.sketches ?? []).length;
}

export async function orbitViewport(page: Page, delta: { dx: number; dy: number }): Promise<void> {
  const viewport = studioViewport(page);
  const box = await viewport.boundingBox();
  if (!box) throw new Error("studio viewport missing");
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + delta.dx, y + delta.dy);
  await page.mouse.up();
  await page.waitForTimeout(150);
}

export async function expectFacePickStrict(
  page: Page,
  options: { minTriangles?: number; faceId?: string } = {}
): Promise<void> {
  const pick = await readTopologyPick(page);
  expect(pick.kind).toBe("face");
  expect(pick.faceHighlightMode).toBe("strict");
  if (options.faceId) expect(pick.id).toBe(options.faceId);
  if (options.minTriangles != null) {
    expect(Number(pick.faceHighlightTriangles)).toBeGreaterThanOrEqual(options.minTriangles);
  }
}

export async function clickViewportAtOffset(
  page: Page,
  offset: { dx: number; dy: number }
): Promise<void> {
  const viewport = studioViewport(page);
  await expect(viewport).toBeVisible();
  const box = await viewport.boundingBox();
  if (!box) throw new Error("studio viewport missing");
  const x = box.x + box.width / 2 + offset.dx;
  const y = box.y + box.height / 2 + offset.dy;
  await page.mouse.click(x, y);
}

export async function readTopologyPick(page: Page): Promise<{
  kind: string;
  id: string;
  faceHighlightTriangles: string;
  faceHighlightMode: string;
}> {
  const viewport = studioViewport(page);
  return {
    kind: (await viewport.getAttribute("data-topology-pick-kind")) ?? "",
    id: (await viewport.getAttribute("data-topology-pick-id")) ?? "",
    faceHighlightTriangles:
      (await viewport.getAttribute("data-face-highlight-triangles")) ?? "0",
    faceHighlightMode: (await viewport.getAttribute("data-face-highlight-mode")) ?? "none",
  };
}

export async function expectNoTopologyPick(page: Page): Promise<void> {
  const pick = await readTopologyPick(page);
  expect(pick.kind).toBe("");
  expect(pick.id).toBe("");
  await expect(page.locator('[data-testid="topology-pick-panel"]')).toHaveCount(0);
}

export async function expectEdgePick(page: Page): Promise<void> {
  const pick = await readTopologyPick(page);
  expect(pick.kind).toBe("edge");
  expect(pick.id).toMatch(/^edge_/);
}

export async function expectFaceHighlightAtLeast(page: Page, minTriangles: number): Promise<void> {
  const viewport = studioViewport(page);
  const count = Number((await viewport.getAttribute("data-face-highlight-triangles")) ?? "0");
  expect(count).toBeGreaterThanOrEqual(minTriangles);
  await expect(viewport).toHaveAttribute("data-topology-pick-kind", "face");
}

export interface FaceMapPayload {
  schemaVersion?: string;
  triangleCount?: number;
  logicalGroups?: Array<{ id: string; kind: string; faceIndices: number[] }>;
  faces?: Array<{
    id: string;
    kind: string;
    normal?: number[];
    centroid?: number[];
    logicalGroupId?: string | null;
    radius?: number;
    triangleRange?: [number, number];
  }>;
}

export function loadFaceMapFromRepo(repoRoot: string, artifactRel: string): FaceMapPayload {
  const faceMapPath = path.join(repoRoot, artifactRel, "face_triangle_map.json");
  return JSON.parse(fs.readFileSync(faceMapPath, "utf8")) as FaceMapPayload;
}

function triangleSpan(face: NonNullable<FaceMapPayload["faces"]>[number]): number {
  const range = face.triangleRange;
  if (!range) return 0;
  return range[1] - range[0];
}

/** Largest upward planar face below the boss height — the main top annulus. */
export function resolveTopAnnulusFaceId(map: FaceMapPayload): string {
  const candidates = (map.faces ?? []).filter(
    (face) => face.kind === "planar" && (face.normal?.[2] ?? 0) > 0.9 && (face.centroid?.[2] ?? 0) < 52
  );
  candidates.sort((a, b) => triangleSpan(b) - triangleSpan(a));
  expect(candidates.length).toBeGreaterThan(0);
  return candidates[0]!.id;
}

/** Cylindrical logical groups sorted by BRep radius (largest = outer wall). */
export function resolveCylindricalGroupsByRadius(map: FaceMapPayload): string[] {
  const faces = map.faces ?? [];
  const groups = (map.logicalGroups ?? []).filter((group) => group.kind === "cylindrical");
  const withRadius = groups.map((group) => {
    const faceIndex = group.faceIndices[0];
    const face = faces[faceIndex];
    return { id: group.id, radius: face?.radius ?? 0 };
  });
  withRadius.sort((a, b) => b.radius - a.radius);
  return withRadius.map((group) => group.id);
}


export async function openBlankPart(page: import("@playwright/test").Page, partName = "playwright_blank_part"): Promise<void> {
  await page.goto("/studio/part");
  await page.locator('[data-testid="studio-file-menu"]').click();
  await page.locator('[data-testid="studio-file-new"]').click();
  await page.locator('[data-testid="studio-new-part-name"]').fill(partName);
  await page.locator('[data-testid="studio-template-blank"]').click();
  await expect(page.locator(".modeling-studio__doc-meta")).toContainText(partName);
}

export async function selectRibbonTab(page: Page, tab: string): Promise<void> {
  const tabButton = page.locator(".modeling-studio__ribbon-tabs").getByRole("button", { name: tab });
  if (await tabButton.getAttribute("class").then((value) => value?.includes("is-active"))) return;
  await tabButton.click();
}

export async function openRibbonGroup(page: Page, tab: string, groupSlug: string): Promise<void> {
  await selectRibbonTab(page, tab);
  await page.locator(`[data-testid="ribbon-group-${groupSlug}"]`).click();
}

/** Entity tools shown inline on the Sketch ribbon grid (not behind a group dropdown). */
const SKETCH_INLINE_ENTITY_TOOLS = new Set([
  "sketch.line",
  "sketch.centerline",
  "sketch.spline",
  "sketch.point",
  "sketch.rectangle",
  "sketch.circle",
  "sketch.arc",
  "sketch.slot",
  "sketch.polygon",
  "sketch.ellipse",
  "sketch.text",
]);

const SKETCH_INLINE_SECTION_TESTIDS: Record<string, string> = {
  "sketch-session": "ribbon-sketch-session",
  "sketch-entities": "ribbon-sketch-entities-grid",
};

export async function clickRibbonTool(page: Page, toolId: string, variantId?: string): Promise<void> {
  const mapping = TOOL_GROUPS[toolId];
  if (mapping) {
    await selectRibbonTab(page, mapping.tab);
    const menuItem = page.locator(`[data-testid="ribbon-tool-${toolId}"]`);
    if (!(await menuItem.isVisible())) {
      const inlineSection = SKETCH_INLINE_SECTION_TESTIDS[mapping.groupSlug];
      if (inlineSection) {
        await page.locator(`[data-testid="${inlineSection}"]`).scrollIntoViewIfNeeded();
      } else {
        await page.locator(`[data-testid="ribbon-group-${mapping.groupSlug}"]`).click();
      }
    }
  }
  if (variantId) {
    const variantLocator = page.locator(`[data-testid="ribbon-tool-variant-${toolId}-${variantId}"]`);
    if (!(await variantLocator.isVisible())) {
      const flyout = page.locator(`[data-testid="ribbon-tool-flyout-${toolId}"]`);
      if (await flyout.isVisible()) {
        await flyout.click();
      } else if (mapping && !SKETCH_INLINE_ENTITY_TOOLS.has(toolId)) {
        await page.locator(`[data-testid="ribbon-group-${mapping.groupSlug}"]`).click();
      }
    }
    await variantLocator.click({ force: true });
    await page.locator(`[data-testid="ribbon-tool-${toolId}"]`).click();
  } else {
    await page.locator(`[data-testid="ribbon-tool-${toolId}"]`).click();
  }
}

export async function selectToolVariant(page: Page, toolId: string, variantId: string): Promise<void> {
  await clickRibbonTool(page, toolId, variantId);
}

export async function expectRibbonToolVisible(page: Page, toolId: string): Promise<void> {
  const mapping = TOOL_GROUPS[toolId];
  if (mapping) {
    await selectRibbonTab(page, mapping.tab);
    const menuItem = page.locator(`[data-testid="ribbon-tool-${toolId}"]`);
    if (!(await menuItem.isVisible())) {
      await page.locator(`[data-testid="ribbon-group-${mapping.groupSlug}"]`).click();
    }
  }
  await expect(page.locator(`[data-testid="ribbon-tool-${toolId}"]`)).toBeVisible();
}

export async function expectRibbonGroupVisible(page: Page, tab: string, groupSlug: string): Promise<void> {
  await selectRibbonTab(page, tab);
  const inlineSection = SKETCH_INLINE_SECTION_TESTIDS[groupSlug];
  if (inlineSection) {
    await expect(page.locator(`[data-testid="${inlineSection}"]`)).toBeVisible();
    return;
  }
  await expect(page.locator(`[data-testid="ribbon-group-${groupSlug}"]`)).toBeVisible();
}

/** 3D viewport used for plane-attached sketch picking (replaces legacy sketch-canvas). */
export function sketchPickTarget(page: Page) {
  return page.locator('[data-testid="studio-viewport-3d"]');
}

export async function enterSketchOnFrontPlane(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Front Plane" }).click();
  await selectRibbonTab(page, "Sketch");
  await clickRibbonTool(page, "sketch.enter");
  await expect(page.locator('[data-testid="sketch-viewport"]')).toBeVisible();
  await expect(page.locator('[data-testid="sketch-active-plane"]')).toContainText("Front Plane");
}

export async function enterSketchOnPlane(page: Page, planeName: "Front Plane" | "Top Plane" | "Right Plane"): Promise<void> {
  await page.getByRole("button", { name: planeName }).click();
  await selectRibbonTab(page, "Sketch");
  await clickRibbonTool(page, "sketch.enter");
  await expect(page.locator('[data-testid="sketch-viewport"]')).toBeVisible();
}

export async function clickSketchPlane(page: Page, offset?: { dx: number; dy: number }): Promise<void> {
  const viewport = sketchPickTarget(page);
  const box = await viewport.boundingBox();
  if (!box) throw new Error("studio viewport missing");
  const x = box.x + box.width / 2 + (offset?.dx ?? 0);
  const y = box.y + box.height / 2 + (offset?.dy ?? 0);
  await page.mouse.click(x, y);
}

export async function readSketchHook(page: Page, attr: string): Promise<string> {
  return (await page.locator('[data-testid="sketch-viewport"]').getAttribute(`data-${attr}`)) ?? "";
}

export async function expectPreview(page: Page, kind: string): Promise<void> {
  await expect(page.locator('[data-testid="sketch-viewport"]')).toHaveAttribute("data-preview-kind", kind);
}

export async function expectEntities(page: Page, count: number): Promise<void> {
  await expect(page.locator("[data-entity-id]")).toHaveCount(count);
}

export async function expectDimensionCount(page: Page, count: number): Promise<void> {
  await expect(page.locator('[data-testid="sketch-viewport"]')).toHaveAttribute("data-dimension-count", String(count));
  await expect(page.locator("[data-dimension-id]")).toHaveCount(count);
}

export async function activateSmartDimension(page: Page): Promise<void> {
  await clickRibbonTool(page, "sketch.smart_dimension");
  await expect(page.locator('[data-testid="sketch-viewport"]')).toHaveAttribute(
    "data-sketch-tool",
    "sketch.smart_dimension"
  );
  await expect(page.locator('[data-testid="sketch-smart-dimension-panel"]')).toBeVisible();
}

/** Click the sketch plane at an offset from viewport center (same coords as entity placement helpers). */
export async function clickSketchAtOffset(page: Page, offset: { dx: number; dy: number }): Promise<void> {
  await clickSketchPlane(page, offset);
}

export async function clearSketchDrawTool(page: Page): Promise<void> {
  await page.locator("body").click({ position: { x: 8, y: 8 } });
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await expect(page.locator('[data-testid="sketch-viewport"]')).toHaveAttribute("data-sketch-tool", "");
}

export async function readLastDimensionId(page: Page): Promise<string> {
  return (await page.locator('[data-testid="sketch-viewport"]').getAttribute("data-last-dimension-id")) ?? "";
}

export async function expectPendingDimension(page: Page, parameter: string): Promise<void> {
  await expect(page.locator('[data-testid="sketch-viewport"]')).toHaveAttribute("data-pending-dimension", parameter);
  await expect(page.locator('[data-testid="sketch-dimension-value"]')).toBeVisible();
}

export async function updateSmartDimensionValue(page: Page, valueMm: string, via: "button" | "enter" = "button"): Promise<void> {
  await page.locator('[data-testid="sketch-dimension-value"]').fill(valueMm);
  if (via === "enter") {
    await page.locator('[data-testid="sketch-dimension-value"]').press("Enter");
  } else {
    await page.locator('[data-testid="sketch-dimension-update"]').click();
  }
}

export async function expectSelected(page: Page, entityIds: string[]): Promise<void> {
  const value = entityIds.join(",");
  await expect(page.locator('[data-testid="sketch-viewport"]')).toHaveAttribute("data-selected-entities", value);
}

export async function exitSketch(page: Page): Promise<void> {
  await page.locator('[data-testid="sketch-confirm-exit"]').click();
  await expect(page.locator('[data-testid="sketch-viewport"]')).toHaveCount(0);
}

/** Profile feature workflow helpers (SKETCH_UI_SPEC §4.1.D). */
export async function expectFeatureMode(page: Page, mode: string): Promise<void> {
  await expect(page.locator(".modeling-studio")).toHaveAttribute("data-feature-mode", mode);
}

export async function expectSketchMode(page: Page, mode: string): Promise<void> {
  await expect(page.locator(".modeling-studio")).toHaveAttribute("data-sketch-mode", mode);
}

export async function drawCenterRectangle(page: Page, halfSize = 20): Promise<void> {
  await page.locator('[data-testid="hud-front"]').click();
  await page.locator('[data-testid="hud-zoom-fit"]').click();
  await expect(page.locator('[data-testid="sketch-viewport"]')).toBeVisible();
  await clickRibbonTool(page, "sketch.rectangle");
  await expect(page.locator('[data-testid="sketch-viewport"]')).toHaveAttribute("data-sketch-tool", "sketch.rectangle");
  await clickSketchPlane(page, { dx: -halfSize, dy: -halfSize });
  await clickSketchPlane(page, { dx: halfSize, dy: halfSize });
  await expect(page.locator('[data-testid="sketch-viewport"] [data-entity-id]')).not.toHaveCount(0, {
    timeout: 15_000,
  });
}

export async function gotoPartWithSeededProfileSketch(page: Page): Promise<void> {
  await page.goto(studioPartUrl());
  await page.locator(".modeling-studio__feature-tree").getByRole("button", { name: /Sketch\d+/ }).first().click();
}

export async function selectFirstSketchInTree(page: Page): Promise<void> {
  await page.locator(".modeling-studio__feature-tree").getByRole("button", { name: /Sketch\d+/ }).first().click();
}

export async function editFirstSketchInTree(page: Page): Promise<void> {
  await page.locator(".modeling-studio__feature-tree").getByRole("button", { name: /Sketch\d+/ }).first().dblclick();
  await expect(page.locator('[data-testid="sketch-viewport"]')).toBeVisible();
  await expect(page.locator('[data-testid="sketch-viewport"] [data-entity-id]')).not.toHaveCount(0);
}

export async function countSketchesInTree(page: Page): Promise<number> {
  return page.locator(".modeling-studio__feature-tree").getByRole("button", { name: /Sketch\d+/ }).count();
}

export async function startProfileFeature(page: Page, toolId: string): Promise<void> {
  await clickRibbonTool(page, toolId);
}

export async function expectPendingProfileFeature(page: Page): Promise<void> {
  await expectFeatureMode(page, "pendingSketch");
  await expect(page.locator('[data-testid="feature-property-panel"]')).toHaveCount(0);
}

export async function expectActiveFeaturePreview(page: Page): Promise<void> {
  await expectFeatureMode(page, "commandActive");
  await expect(page.locator('[data-testid="feature-property-panel"]')).toBeVisible();
  await expect(page.locator('[data-testid="feature-profile-ref"]')).not.toHaveValue("");
}

export async function pickFrontPlaneForSketch(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Front Plane" }).click();
  await expect(page.locator('[data-testid="sketch-viewport"]')).toBeVisible();
}

export async function completePendingSketchWithRectangle(page: Page, halfSize = 20): Promise<void> {
  await drawCenterRectangle(page, halfSize);
  await exitSketch(page);
  await expectActiveFeaturePreview(page);
}

export async function countExtrudeBossFeatures(page: Page): Promise<number> {
  return page.locator(".modeling-studio__feature-tree").getByRole("button", { name: /Extruded Boss/ }).count();
}
