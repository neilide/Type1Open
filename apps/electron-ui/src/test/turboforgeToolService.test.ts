import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { auditFileName, rootSpecificationId, TurboForgeToolService } from "../electron/turboforge/toolService";
import type { ProjectManifest } from "../lib/projectArtifacts";

describe("TurboForge tool service", () => {
  it("reports project status, lists the root spec, and writes audit records", async () => {
    const { repositoryRoot, projectRoot } = await createFixtureRepository();
    const service = new TurboForgeToolService({
      repositoryRoot,
      projectRoot,
      actor: "test-agent",
      now: fixedNow
    });

    const status = await service.projectStatus();
    const specifications = await service.listSpecifications();

    expect(status.files.spec).toBe(true);
    expect(status.files.structureMap).toBe(true);
    expect(status.dormantFrontend.status).toBe("preserved-dormant-experimental");
    expect(specifications.specifications[0]?.id).toBe(rootSpecificationId);

    const audit = await readAudit(projectRoot);
    expect(audit).toHaveLength(2);
    expect(audit[0]?.actor).toBe("test-agent");
    expect(audit.map((record) => record.tool)).toEqual(["turboforge.project.status", "turboforge.spec.list"]);
  });

  it("blocks a gate when manifest and approval artifacts are missing", async () => {
    const { repositoryRoot, projectRoot } = await createFixtureRepository();
    const service = new TurboForgeToolService({
      repositoryRoot,
      projectRoot,
      auditEnabled: false
    });

    const result = await service.checkGate("project-intent-approved");

    expect(result.passed).toBe(false);
    expect(result.status).toBe("blocked");
    expect(result.errors.some((error) => error.includes("Project manifest is missing"))).toBe(true);
  });

  it("passes a gate when required manifest entries and approval state exist", async () => {
    const { repositoryRoot, projectRoot } = await createFixtureRepository();
    await writeApprovedProjectIntent(projectRoot);
    const service = new TurboForgeToolService({
      repositoryRoot,
      projectRoot,
      auditEnabled: false
    });

    const result = await service.checkGate("project-intent-approved");

    expect(result.passed).toBe(true);
    expect(result.artifactChecks).toEqual([
      {
        serial: "TF-PROJ-000001",
        present: true,
        path: "project.json",
        status: "approved"
      }
    ]);
  });

  it("initializes the Civilization Engine workspace and print model repository", async () => {
    const { repositoryRoot, projectRoot } = await createFixtureRepository();
    const service = new TurboForgeToolService({
      repositoryRoot,
      projectRoot,
      actor: "test-agent",
      now: fixedNow
    });

    const result = await service.initializeCivilizationEngine();
    const manifest = JSON.parse(await readFile(path.join(projectRoot, "manifest.json"), "utf8")) as ProjectManifest;
    const megaSpec = await readFile(
      path.join(projectRoot, "systems", "civilization-engine", "specifications", "mega-level-spec.md"),
      "utf8"
    );
    const safetyBoundaries = await readFile(
      path.join(projectRoot, "systems", "civilization-engine", "specifications", "safety-boundaries.md"),
      "utf8"
    );
    const braytonRoadmap = await readFile(
      path.join(projectRoot, "systems", "civilization-engine", "specifications", "brayton-loop-baby-steps.md"),
      "utf8"
    );
    const printReadme = await readFile(
      path.join(repositoryRoot, "print-models", "g-gauge-1-22-5", "assemblies", "brayton-loop", "README.md"),
      "utf8"
    );

    expect(result.projectFilesWritten.map((filePath) => path.relative(projectRoot, filePath).replace(/\\/g, "/"))).toContain(
      "systems/civilization-engine/specifications/mega-level-spec.md"
    );
    expect(result.repositoryFilesWritten.map((filePath) => path.relative(repositoryRoot, filePath).replace(/\\/g, "/"))).toContain(
      "print-models/g-gauge-1-22-5/assemblies/brayton-loop/README.md"
    );
    expect(manifest.projectName).toBe("Civilization Engine");
    expect(manifest.entries.some((entry) => entry.serial === "TF-SPEC-000001" && entry.path.includes("mega-level-spec.md"))).toBe(
      true
    );
    expect(manifest.entries.some((entry) => entry.path.includes("g-gauge-print-model-plan.md"))).toBe(true);
    expect(megaSpec).toContain("10 GWe nuclear-industrial campus");
    expect(braytonRoadmap).toContain("Primary Brayton Loop Components");
    expect(safetyBoundaries).toContain("This request crosses the project's publication boundary.");
    expect(printReadme).toContain("1:10");
    expect(printReadme).toContain("FDM printability notes");
  });

  it("refuses to overwrite Civilization Engine starter files without an explicit flag", async () => {
    const { repositoryRoot, projectRoot } = await createFixtureRepository();
    const service = new TurboForgeToolService({
      repositoryRoot,
      projectRoot,
      auditEnabled: false,
      now: fixedNow
    });

    await service.initializeCivilizationEngine();
    await expect(service.initializeCivilizationEngine()).rejects.toThrow("overwrite enabled");
    await expect(service.initializeCivilizationEngine({ overwrite: true })).resolves.toMatchObject({
      printModelRoot: "print-models/g-gauge-1-22-5"
    });
  });
});

async function createFixtureRepository(): Promise<{ repositoryRoot: string; projectRoot: string }> {
  const repositoryRoot = await mkdtemp(path.join(os.tmpdir(), "turboforge-tools-"));
  const projectRoot = path.join(repositoryRoot, "project", "current");

  await writeText(path.join(repositoryRoot, "SPEC.md"), "# TurboForge Living Specification\n");
  await writeText(path.join(repositoryRoot, "PROJECT_LOG.md"), "# TurboForge Project Log\n");
  await writeText(path.join(repositoryRoot, "docs", "TURBOFORGE_EXISTING_STRUCTURE_MAP.md"), "# Structure Map\n");
  await writeText(path.join(repositoryRoot, "AGENTS.md"), "# Agents\n");
  await writeText(path.join(repositoryRoot, ".cursor", "rules", "turboforge.mdc"), "---\nalwaysApply: true\n---\n");
  await writeText(path.join(repositoryRoot, "codex.md"), "# Codex\n");
  await writeText(path.join(repositoryRoot, "apps", "electron-ui", "package.json"), "{}\n");
  await writeText(path.join(repositoryRoot, "solidworks-driver", "src", "HEERO.SolidWorksDriver", "Program.cs"), "// test\n");
  await mkdir(projectRoot, { recursive: true });

  return { repositoryRoot, projectRoot };
}

async function writeApprovedProjectIntent(projectRoot: string): Promise<void> {
  const manifest: ProjectManifest = {
    schemaVersion: "0.1",
    projectName: "Test Project",
    generatedAt: fixedNow().toISOString(),
    updatedAt: fixedNow().toISOString(),
    entries: [
      {
        serial: "TF-PROJ-000001",
        type: "project",
        path: "project.json",
        revision: "A",
        sourceSerials: [],
        generatedAt: fixedNow().toISOString(),
        status: "approved",
        description: "Project intent"
      }
    ]
  };

  await writeText(path.join(projectRoot, "manifest.json"), JSON.stringify(manifest, null, 2));
  await writeText(path.join(projectRoot, "project.json"), "{}\n");
  await writeText(
    path.join(projectRoot, "systems", "general-design", "approvals", "project-intent-approved.json"),
    JSON.stringify(
      {
        approvalSerial: "TF-APPROVAL-000001",
        gate: "project-intent-approved",
        status: "approved",
        approvedBy: "user",
        approvedAt: fixedNow().toISOString(),
        artifactSerials: ["TF-PROJ-000001"],
        notes: "Approved in test."
      },
      null,
      2
    )
  );
}

async function writeText(filePath: string, content: string): Promise<void> {
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, content, "utf8");
}

async function readAudit(projectRoot: string): Promise<Array<{ actor: string; tool: string }>> {
  const auditPath = path.join(projectRoot, "logs", auditFileName);
  const content = await readFile(auditPath, "utf8");
  return content
    .trim()
    .split("\n")
    .map((line) => JSON.parse(line) as { actor: string; tool: string });
}

function fixedNow(): Date {
  return new Date("2026-06-12T00:00:00.000Z");
}
