import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
export const projectLogFileName = "PROJECT_LOG.md";
const maxLogContextChars = 6000;
export async function readProjectLog(rootPath) {
    const logPath = path.join(rootPath, projectLogFileName);
    if (!existsSync(logPath)) {
        return "";
    }
    const content = await readFile(logPath, "utf8");
    return content.length > maxLogContextChars ? `${content.slice(0, maxLogContextChars)}\n... truncated ...` : content;
}
export async function prependProjectLogEntry(rootPath, input) {
    const logPath = path.join(rootPath, projectLogFileName);
    const existing = existsSync(logPath) ? await readFile(logPath, "utf8") : buildInitialProjectLog();
    const entry = buildProjectLogEntry(input);
    await writeFile(logPath, `${entry}\n\n${existing.trimStart()}`, "utf8");
    return logPath;
}
function buildInitialProjectLog() {
    return [
        "# TurboForge Project Log",
        "",
        "Newest entries stay at the top. The TurboForge agent uses this log as running memory for what changed recently and what should happen next.",
        ""
    ].join("\n");
}
function buildProjectLogEntry(input) {
    const now = new Date().toISOString();
    const artifactLines = input.artifacts.length > 0
        ? input.artifacts.map((artifact) => `- ${artifact.type}: ${artifact.title} -> ${artifact.relativePath}`)
        : ["- None"];
    const approvalLines = input.approvalRequests.length > 0
        ? input.approvalRequests.map((request) => `- ${request.gate}: ${request.question}`)
        : ["- None"];
    const fileLines = input.filesWritten.length > 0 ? input.filesWritten.map((filePath) => `- ${filePath}`) : ["- None"];
    const warningLines = input.warnings.length > 0 ? input.warnings.map((warning) => `- ${warning}`) : ["- None"];
    return [
        `## ${now} - Agent Run`,
        "",
        "### User Prompt",
        trimForLog(input.prompt),
        "",
        "### Summary",
        trimForLog(input.message),
        "",
        "### Artifacts",
        ...artifactLines,
        "",
        "### Approval Requests",
        ...approvalLines,
        "",
        "### Files Written",
        ...fileLines,
        "",
        "### Warnings",
        ...warningLines
    ].join("\n");
}
function trimForLog(value) {
    const trimmed = value.trim();
    return trimmed.length > 1000 ? `${trimmed.slice(0, 1000)}...` : trimmed || "None";
}
