import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { detectConversationalApproval } from "../lib/agent/approvals";
import { coerceAgentStructuredPlan } from "../lib/agent/provider";
import { writeAgentArtifacts } from "../electron/agent/artifactService";
import { prependProjectLogEntry, readProjectLog } from "../electron/agent/projectLog";
import type { ProjectManifest } from "../lib/projectArtifacts";

describe("agent provider contract", () => {
  it("coerces structured artifact plans", () => {
    const plan = coerceAgentStructuredPlan({
      message: "I drafted the starting spec.",
      artifacts: [
        {
          type: "specification",
          title: "General design spec",
          relativePath: "systems/general-design/specifications/general-design-spec.md",
          content: "# Spec",
          sourceSerials: ["TF-PROJ-000001"]
        }
      ],
      approvalRequests: [
        {
          gate: "specification-approved",
          artifactSerials: ["TF-SPEC-000001"],
          question: "Do you approve the specification?"
        }
      ]
    });

    expect(plan.message).toContain("drafted");
    expect(plan.artifacts[0].type).toBe("specification");
    expect(plan.approvalRequests[0].gate).toBe("specification-approved");
  });
});

describe("conversational approvals", () => {
  it("detects approvals without UI approval buttons", () => {
    const intent = detectConversationalApproval("approve the specification");

    expect(intent).toEqual({
      gate: "specification-approved",
      label: "specification",
      status: "approved"
    });
  });
});

describe("agent artifact service", () => {
  it("writes draft artifacts and avoids overwriting approved manifest entries", async () => {
    const rootPath = await mkdtemp(path.join(tmpdir(), "turboforge-agent-"));
    const manifest: ProjectManifest = {
      schemaVersion: "0.1",
      projectName: "Agent Test",
      generatedAt: "2026-06-11T00:00:00.000Z",
      updatedAt: "2026-06-11T00:00:00.000Z",
      entries: [
        {
          serial: "TF-SPEC-000001",
          type: "specification",
          path: "systems/general-design/specifications/general-design-spec.md",
          revision: "A",
          sourceSerials: [],
          generatedAt: "2026-06-11T00:00:00.000Z",
          status: "approved",
          description: "Approved spec"
        }
      ]
    };
    await writeFile(path.join(rootPath, "manifest.json"), JSON.stringify(manifest, null, 2), "utf8");

    const result = await writeAgentArtifacts(
      rootPath,
      [
        {
          type: "specification",
          title: "Updated spec",
          relativePath: "systems/general-design/specifications/general-design-spec.md",
          content: "# Updated",
          status: "ready-for-review"
        }
      ],
      []
    );
    const updatedManifest = JSON.parse(await readFile(path.join(rootPath, "manifest.json"), "utf8")) as ProjectManifest;

    expect(result.filesWritten[0]).toContain(".draft-");
    expect(updatedManifest.entries.some((entry) => entry.path.includes(".draft-") && entry.status === "ready-for-review")).toBe(true);
    expect(updatedManifest.entries.find((entry) => entry.serial === "TF-SPEC-000001")?.status).toBe("approved");
  });
});

describe("agent project log", () => {
  it("prepends new entries so recent work stays on top", async () => {
    const rootPath = await mkdtemp(path.join(tmpdir(), "turboforge-log-"));
    await prependProjectLogEntry(rootPath, {
      prompt: "first prompt",
      message: "first summary",
      artifacts: [],
      approvalRequests: [],
      filesWritten: [],
      warnings: []
    });
    await prependProjectLogEntry(rootPath, {
      prompt: "second prompt",
      message: "second summary",
      artifacts: [],
      approvalRequests: [],
      filesWritten: [],
      warnings: []
    });

    const log = await readProjectLog(rootPath);
    expect(log.indexOf("second prompt")).toBeLessThan(log.indexOf("first prompt"));
  });
});

