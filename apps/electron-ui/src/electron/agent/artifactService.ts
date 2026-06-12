import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { AgentApprovalRequest, AgentManifestOperation, AgentPlannedArtifact } from "../../lib/agent/types.js";
import {
  buildApprovalRecord,
  createManifestEntry,
  makeArtifactSerial,
  type ArtifactStatus,
  type ArtifactType,
  type ProjectManifest,
  type ProjectManifestEntry
} from "../../lib/projectArtifacts.js";

export interface ArtifactWriteResult {
  filesWritten: string[];
  manifestOperations: AgentManifestOperation[];
}

export async function writeAgentArtifacts(
  rootPath: string,
  artifacts: AgentPlannedArtifact[],
  approvalRequests: AgentApprovalRequest[]
): Promise<ArtifactWriteResult> {
  const manifestPath = path.join(rootPath, "manifest.json");
  const manifest = await loadOrCreateManifest(manifestPath);
  const filesWritten: string[] = [];
  const manifestOperations: AgentManifestOperation[] = [];
  let serialIndex = manifest.entries.length + 1;

  for (const artifact of artifacts) {
    const safeRelativePath = sanitizeRelativePath(artifact.relativePath);
    const artifactPath = path.join(rootPath, safeRelativePath);
    const finalPath = shouldAvoidOverwrite(manifest, safeRelativePath)
      ? withDraftSuffix(artifactPath)
      : artifactPath;
    const finalRelativePath = path.relative(rootPath, finalPath).replace(/\\/g, "/");
    await mkdir(path.dirname(finalPath), { recursive: true });
    await writeFile(finalPath, artifact.content, "utf8");
    filesWritten.push(finalPath);

    const entry = createManifestEntry({
      serial: makeArtifactSerial(artifact.type, serialIndex++),
      type: artifact.type,
      path: finalRelativePath,
      sourceSerials: artifact.sourceSerials,
      status: artifact.status ?? "ready-for-review",
      description: artifact.description ?? artifact.title
    });
    upsertManifestEntry(manifest, entry);
    manifestOperations.push({ operation: "upsert", entry });
  }

  for (const approvalRequest of approvalRequests) {
    const approvalSerial = makeArtifactSerial("approval", serialIndex++);
    const approval = buildApprovalRecord(
      approvalRequest.gate,
      approvalSerial,
      approvalRequest.artifactSerials,
      approvalRequest.notes ?? approvalRequest.question,
      new Date().toISOString()
    );
    const approvalRelativePath = `systems/general-design/approvals/${approvalRequest.gate}.json`;
    const approvalPath = path.join(rootPath, approvalRelativePath);
    await mkdir(path.dirname(approvalPath), { recursive: true });
    await writeFile(approvalPath, JSON.stringify(approval, null, 2), "utf8");
    filesWritten.push(approvalPath);

    const entry = createManifestEntry({
      serial: approvalSerial,
      type: "approval",
      path: approvalRelativePath,
      sourceSerials: approvalRequest.artifactSerials,
      status: "ready-for-review",
      description: approvalRequest.question
    });
    upsertManifestEntry(manifest, entry);
    manifestOperations.push({ operation: "upsert", entry });
  }

  manifest.updatedAt = new Date().toISOString();
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2), "utf8");
  return { filesWritten, manifestOperations };
}

function shouldAvoidOverwrite(manifest: ProjectManifest, relativePath: string): boolean {
  const existing = manifest.entries.find((entry) => entry.path === relativePath);
  return Boolean(existing && ["approved", "approved-with-notes"].includes(existing.status));
}

function withDraftSuffix(filePath: string): string {
  const extension = path.extname(filePath);
  const base = filePath.slice(0, extension ? -extension.length : undefined);
  return `${base}.draft-${Date.now()}${extension}`;
}

function upsertManifestEntry(manifest: ProjectManifest, entry: ProjectManifestEntry): void {
  const existingIndex = manifest.entries.findIndex((candidate) => candidate.serial === entry.serial || candidate.path === entry.path);
  if (existingIndex >= 0) {
    const existing = manifest.entries[existingIndex];
    manifest.entries[existingIndex] = {
      ...existing,
      ...entry,
      sourceSerials: Array.from(new Set([...(existing.sourceSerials ?? []), ...(entry.sourceSerials ?? [])])),
      status: resolveStatus(existing.status, entry.status)
    };
    return;
  }

  manifest.entries.push(entry);
}

function resolveStatus(current: ArtifactStatus, next: ArtifactStatus): ArtifactStatus {
  if (["approved", "approved-with-notes"].includes(current)) {
    return current;
  }

  return next;
}

async function loadOrCreateManifest(manifestPath: string): Promise<ProjectManifest> {
  if (existsSync(manifestPath)) {
    return JSON.parse(await readFile(manifestPath, "utf8")) as ProjectManifest;
  }

  const now = new Date().toISOString();
  return {
    schemaVersion: "0.1",
    projectName: "TurboForge Project",
    generatedAt: now,
    updatedAt: now,
    entries: []
  };
}

function sanitizeRelativePath(relativePath: string): string {
  const normalized = relativePath.replace(/\\/g, "/").replace(/^\/+/, "");
  if (!normalized || normalized.includes("..")) {
    throw new Error(`Unsafe artifact path: ${relativePath}`);
  }

  return normalized;
}

