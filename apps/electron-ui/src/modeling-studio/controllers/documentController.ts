import type { StudioDocument } from "../ModelingStudioApp";
import {
  PART_TEMPLATES,
  blankPartDocument,
  defaultNewPartPaths,
  studioUrlForPart,
  type PartTemplate,
  type PartTemplateId,
} from "../../lib/modelingStudioBridge/partDocumentTemplates.js";

export type { PartTemplate, PartTemplateId };
export { PART_TEMPLATES, blankPartDocument, defaultNewPartPaths, studioUrlForPart };

export function ensurePartDocument(document: StudioDocument): Record<string, unknown> {
  if (document) return document as Record<string, unknown>;
  return blankPartDocument("untitled_part");
}

export async function loadDocumentFromUrl(irUrl: string, cacheBust?: number): Promise<StudioDocument> {
  const url =
    cacheBust != null
      ? `${irUrl}${irUrl.includes("?") ? "&" : "?"}v=${cacheBust}`
      : `${irUrl}${irUrl.includes("?") ? "&" : "?"}v=${Date.now()}`;
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Failed to load IR (${response.status}).`);
  }
  return (await response.json()) as StudioDocument;
}

export interface SavePartResponse {
  success: boolean;
  partIrPath?: string;
  errors?: string[];
}

export async function savePartDocument(partIrPath: string, document: Record<string, unknown>): Promise<SavePartResponse> {
  const response = await fetch("/api/modeling/save-part", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ partIrPath, document }),
  });
  if (!response.ok) {
    const text = await response.text();
    return { success: false, errors: [text || `HTTP ${response.status}`] };
  }
  return (await response.json()) as SavePartResponse;
}

export interface CreatePartResponse {
  success: boolean;
  partIrPath?: string;
  artifactRoot?: string;
  irUrl?: string;
  document?: Record<string, unknown>;
  errors?: string[];
}

export async function createPartFromTemplate(
  partId: string,
  templateId: PartTemplateId
): Promise<CreatePartResponse> {
  const response = await fetch("/api/modeling/new-part", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ partId, templateId }),
  });
  if (!response.ok) {
    const text = await response.text();
    return { success: false, errors: [text || `HTTP ${response.status}`] };
  }
  return (await response.json()) as CreatePartResponse;
}

export function patchDocumentNode(
  document: StudioDocument,
  mode: "part" | "assembly",
  nodeId: string | null,
  patch: Record<string, unknown>
): StudioDocument {
  if (!document || !nodeId) {
    return document;
  }
  const next = structuredClone(document) as Record<string, unknown>;
  if (mode === "assembly") {
    const mates = (next.mates as Array<Record<string, unknown>>) ?? [];
    next.mates = mates.map((mate) => (mate.id === nodeId ? { ...mate, ...patch, provenance: { source: "human_override" } } : mate));
    return next;
  }
  const operations = (next.operations as Array<Record<string, unknown>>) ?? (next.features as Array<Record<string, unknown>>) ?? [];
  const updated = operations.map((operation) =>
    operation.id === nodeId ? { ...operation, ...patch, provenance: { source: "human_override" } } : operation
  );
  next.operations = updated;
  next.features = updated;
  return next;
}

export function parseDocumentJson(text: string): { document: Record<string, unknown> | null; error: string | null } {
  try {
    const parsed = JSON.parse(text) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { document: null, error: "Document must be a JSON object." };
    }
    return { document: parsed, error: null };
  } catch (error) {
    return { document: null, error: error instanceof Error ? error.message : "Invalid JSON." };
  }
}
