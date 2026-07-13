import { expect, test } from "@playwright/test";
import { studioPartUrl } from "./fixtures";

test("File menu creates blank part", async ({ page }) => {
  await page.goto("/studio/part");
  await page.locator('[data-testid="studio-file-menu"]').click();
  await page.locator('[data-testid="studio-file-new"]').click();
  await page.locator('[data-testid="studio-new-part-name"]').fill("playwright_blank_part");
  await page.locator('[data-testid="studio-template-blank"]').click();
  await expect(page.locator(".modeling-studio__doc-meta")).toContainText("playwright_blank_part");
  await expect(page.locator(".modeling-studio__viewport-error")).toHaveCount(0);
});

test("Advanced JSON apply updates document", async ({ page }) => {
  await page.goto(studioPartUrl());
  await page.locator('label.modeling-studio__advanced-toggle input[type="checkbox"]').check();
  await expect(page.locator('[data-testid="document-json-panel"]')).toBeVisible();
  const editor = page.locator(".modeling-studio__json-editor");
  const text = await editor.inputValue();
  const doc = JSON.parse(text) as Record<string, unknown>;
  doc.partId = "json_apply_test_part";
  await editor.fill(JSON.stringify(doc, null, 2));
  await page.locator('[data-testid="document-json-apply"]').click();
  await expect(page.locator(".modeling-studio__doc-meta")).toContainText("json_apply_test_part");
});
