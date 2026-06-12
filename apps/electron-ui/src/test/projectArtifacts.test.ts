import { describe, expect, it } from "vitest";
import { buildBomCsv, buildPhaseOneFoundationArtifacts, phaseOneProjectFolders } from "../lib/projectArtifacts";
import type { AgentDesignContext } from "../lib/types";

const designContext: AgentDesignContext = {
  designTarget: "compressor",
  workflowMode: "specification"
};

describe("project artifact foundation", () => {
  it("defines the spec-aligned Phase 1 project folders", () => {
    expect(phaseOneProjectFolders).toContain("systems");
    expect(phaseOneProjectFolders).toContain("calculation-reports");
    expect(phaseOneProjectFolders).toContain("systems/general-design/approvals");
    expect(phaseOneProjectFolders).not.toContain("calculation reports");
  });

  it("builds traceable Phase 1 artifacts", () => {
    const artifacts = buildPhaseOneFoundationArtifacts({
      projectName: "TurboForge_Test",
      designContext,
      createdAt: "2026-06-11T00:00:00.000Z"
    });
    const paths = artifacts.map((artifact) => artifact.relativePath);

    expect(paths).toContain("project.json");
    expect(paths).toContain("manifest.json");
    expect(paths).toContain("systems/general-design/specifications/general-design-spec.md");
    expect(paths).toContain("systems/general-design/calculation-reports/general-design-calculations.md");
    expect(paths).toContain("systems/general-design/cad-recipes/general-design.recipe.json");
    expect(paths).toContain("systems/general-design/bom/general-design-bom.csv");
    expect(paths).toContain("systems/general-design/approvals/project-intent-approved.json");
  });

  it("links the manifest to source documents and approval artifacts", () => {
    const manifestArtifact = buildPhaseOneFoundationArtifacts({
      projectName: "TurboForge_Test",
      designContext,
      createdAt: "2026-06-11T00:00:00.000Z"
    }).find((artifact) => artifact.relativePath === "manifest.json");

    expect(manifestArtifact).toBeDefined();
    const manifest = JSON.parse(manifestArtifact?.content ?? "{}") as {
      entries: Array<{ serial: string; type: string; sourceSerials: string[]; status: string }>;
    };

    expect(manifest.entries.some((entry) => entry.serial === "TF-SPEC-000001" && entry.status === "ready-for-review")).toBe(true);
    expect(
      manifest.entries.some(
        (entry) => entry.serial === "TF-CADREC-000001" && entry.sourceSerials.includes("TF-SPEC-000001")
      )
    ).toBe(true);
    expect(manifest.entries.some((entry) => entry.type === "approval" && entry.status === "ready-for-review")).toBe(true);
  });

  it("builds Excel-compatible CSV with escaped values", () => {
    const csv = buildBomCsv([
      {
        itemNumber: "1",
        indentLevel: 0,
        partName: "Assembly, Test",
        notes: "Requires \"review\""
      }
    ]);

    expect(csv).toContain("ItemNumber,IndentLevel,ParentItemNumber");
    expect(csv).toContain('"Assembly, Test"');
    expect(csv).toContain('"Requires ""review"""');
  });
});

