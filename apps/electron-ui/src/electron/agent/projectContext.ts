import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import type { AgentProjectContext, AgentRunRequest } from "../../lib/agent/types.js";
import type { ProjectManifest } from "../../lib/projectArtifacts.js";
import { readProjectLog } from "./projectLog.js";

const maxArtifactChars = 2400;

export async function loadAgentProjectContext(request: AgentRunRequest): Promise<AgentProjectContext> {
  const rootPath = request.workspace?.rootPath;
  const projectJson = rootPath ? await readOptionalText(path.join(rootPath, "project.json")) : undefined;
  const manifestJson = rootPath ? await readOptionalText(path.join(rootPath, "manifest.json")) : undefined;
  const manifest = parseManifest(manifestJson);
  const recentArtifactSummaries = rootPath && manifest ? await loadRecentArtifactSummaries(rootPath, manifest) : [];
  const projectLogSummary = rootPath ? await readProjectLog(rootPath) : "";

  return {
    workspaceRoot: rootPath,
    projectJson,
    manifestJson,
    manifestSummary: summarizeManifest(manifest),
    projectLogSummary,
    recentArtifactSummaries,
    chatSummary: summarizeChat(request),
    designContext: request.designContext
  };
}

async function loadRecentArtifactSummaries(rootPath: string, manifest: ProjectManifest): Promise<string[]> {
  const entries = manifest.entries
    .filter((entry) => ["specification", "calculation_report", "cad_recipe", "bom", "approval"].includes(entry.type))
    .slice(-8);
  const summaries: string[] = [];

  for (const entry of entries) {
    const artifactPath = path.join(rootPath, entry.path);
    const content = await readOptionalText(artifactPath);
    if (!content) {
      continue;
    }

    summaries.push(
      [
        `Artifact ${entry.serial} (${entry.type}, ${entry.status})`,
        `Path: ${entry.path}`,
        content.length > maxArtifactChars ? `${content.slice(0, maxArtifactChars)}\n... truncated ...` : content
      ].join("\n")
    );
  }

  return summaries;
}

function summarizeManifest(manifest: ProjectManifest | undefined): string {
  if (!manifest) {
    return "";
  }

  return manifest.entries
    .slice(-20)
    .map((entry) => `${entry.serial} | ${entry.type} | ${entry.status} | ${entry.path}`)
    .join("\n");
}

function summarizeChat(request: AgentRunRequest): string {
  return request.contextMessages
    .slice(-12)
    .map((message) => `${message.role}: ${message.content}`)
    .join("\n");
}

function parseManifest(manifestJson: string | undefined): ProjectManifest | undefined {
  if (!manifestJson) {
    return undefined;
  }

  try {
    return JSON.parse(manifestJson) as ProjectManifest;
  } catch {
    return undefined;
  }
}

async function readOptionalText(filePath: string): Promise<string | undefined> {
  if (!existsSync(filePath)) {
    return undefined;
  }

  return readFile(filePath, "utf8");
}

