import type { AgentDesignContext } from "./types.js";

export type ArtifactType =
  | "project"
  | "subsystem"
  | "specification"
  | "calculation_report"
  | "cad_recipe"
  | "cad_recipe_history"
  | "bom"
  | "approval"
  | "approval_rule";

export type ArtifactStatus = "draft" | "ready-for-review" | "approved" | "approved-with-notes" | "rejected" | "superseded";

export type ApprovalGate =
  | "project-intent-approved"
  | "system-breakdown-approved"
  | "subsystem-plan-approved"
  | "specification-approved"
  | "calculations-approved"
  | "cad-recipe-approved";

export interface SourceDocumentReference {
  type: ArtifactType;
  serial: string;
  path: string;
  revision: string;
}

export interface ProjectManifestEntry {
  serial: string;
  type: ArtifactType;
  path: string;
  revision: string;
  sourceSerials: string[];
  generatedAt: string;
  status: ArtifactStatus;
  description?: string;
}

export interface ProjectManifest {
  schemaVersion: "0.1";
  projectName: string;
  generatedAt: string;
  updatedAt: string;
  entries: ProjectManifestEntry[];
}

export interface ApprovalRecord {
  approvalSerial: string;
  gate: ApprovalGate;
  status: ArtifactStatus;
  approvedBy: "user" | "system";
  approvedAt: string | null;
  artifactSerials: string[];
  notes: string;
}

export interface ApprovalRule {
  ruleSerial: string;
  action: string;
  scope: string;
  conditions: {
    maxRuntimeMinutes: number;
    mayModifyApprovedArtifacts: boolean;
  };
  createdBy: "user";
  createdAt: string;
  status: "active" | "revoked";
  notes: string;
}

export interface ProjectMetadata {
  schemaVersion: "0.1";
  projectName: string;
  currentPhase: "phase-1-design-foundation";
  activeSystem: string;
  units: {
    length: "mm";
    angle: "deg";
  };
  createdAt: string;
  updatedAt: string;
}

export interface GeneratedProjectArtifact {
  relativePath: string;
  content: string;
}

export interface PhaseOneFoundationInput {
  projectName: string;
  designContext: AgentDesignContext;
  createdAt?: string;
}

const serials = {
  project: "TF-PROJ-000001",
  subsystem: "TF-SUBSYS-000001",
  specification: "TF-SPEC-000001",
  calculation: "TF-CALC-000001",
  cadRecipe: "TF-CADREC-000001",
  cadRecipeHistory: "TF-CADREC-HIST-000001",
  bom: "TF-BOM-000001",
  projectIntentApproval: "TF-APPROVAL-000001",
  systemBreakdownApproval: "TF-APPROVAL-000002",
  subsystemPlanApproval: "TF-APPROVAL-000003",
  specificationApproval: "TF-APPROVAL-000004",
  calculationsApproval: "TF-APPROVAL-000005",
  cadRecipeApproval: "TF-APPROVAL-000006",
  validationRule: "TF-APPROVAL-RULE-000001"
} as const;

export const phaseOneApprovalGates: Array<{ gate: ApprovalGate; label: string; artifactSerials: string[]; serial: string }> = [
  {
    gate: "project-intent-approved",
    label: "Project Intent",
    artifactSerials: [serials.project],
    serial: serials.projectIntentApproval
  },
  {
    gate: "system-breakdown-approved",
    label: "System Breakdown",
    artifactSerials: [serials.subsystem],
    serial: serials.systemBreakdownApproval
  },
  {
    gate: "subsystem-plan-approved",
    label: "Subsystem Plan",
    artifactSerials: [serials.subsystem],
    serial: serials.subsystemPlanApproval
  },
  {
    gate: "specification-approved",
    label: "Specification",
    artifactSerials: [serials.specification],
    serial: serials.specificationApproval
  },
  {
    gate: "calculations-approved",
    label: "Calculations",
    artifactSerials: [serials.calculation],
    serial: serials.calculationsApproval
  },
  {
    gate: "cad-recipe-approved",
    label: "CAD Recipe",
    artifactSerials: [serials.cadRecipe],
    serial: serials.cadRecipeApproval
  }
];

export const phaseOneProjectFolders = [
  "systems",
  "specifications",
  "calculation-reports",
  "design-library",
  "cad-recipes",
  "cad-files",
  "stl-files",
  "geometry-manifests",
  "analysis-jobs",
  "proof-documents",
  "bom",
  "vendor-data",
  "exports",
  "logs",
  "approvals",
  "systems/general-design",
  "systems/general-design/specifications",
  "systems/general-design/calculation-reports",
  "systems/general-design/cad-recipes",
  "systems/general-design/cad-recipes/general-design.recipe.history",
  "systems/general-design/bom",
  "systems/general-design/approvals"
] as const;

export function buildPhaseOneFoundationArtifacts(input: PhaseOneFoundationInput): GeneratedProjectArtifact[] {
  const createdAt = input.createdAt ?? new Date().toISOString();
  const projectName = sanitizeProjectName(input.projectName);
  const targetLabel = formatDesignTarget(input.designContext);
  const specPath = "systems/general-design/specifications/general-design-spec.md";
  const calculationPath = "systems/general-design/calculation-reports/general-design-calculations.md";
  const recipePath = "systems/general-design/cad-recipes/general-design.recipe.json";
  const recipeHistoryPath = "systems/general-design/cad-recipes/general-design.recipe.history/revision-a.json";
  const bomPath = "systems/general-design/bom/general-design-bom.csv";
  const approvals = buildInitialApprovalRecords(createdAt);
  const validationRule = buildDefaultApprovalRule(createdAt);
  const entries = buildInitialManifestEntries({
    projectName,
    createdAt,
    specPath,
    calculationPath,
    recipePath,
    recipeHistoryPath,
    bomPath,
    approvals
  });

  return [
    {
      relativePath: "project.json",
      content: JSON.stringify(buildProjectMetadata(projectName, createdAt), null, 2)
    },
    {
      relativePath: "manifest.json",
      content: JSON.stringify(buildProjectManifest(projectName, createdAt, entries), null, 2)
    },
    {
      relativePath: "systems/general-design/subsystem.json",
      content: JSON.stringify(buildSubsystemMetadata(projectName, targetLabel, createdAt), null, 2)
    },
    {
      relativePath: specPath,
      content: buildSpecificationMarkdown(projectName, targetLabel, createdAt)
    },
    {
      relativePath: calculationPath,
      content: buildCalculationMarkdown(projectName, targetLabel, createdAt)
    },
    {
      relativePath: recipePath,
      content: JSON.stringify(buildCadRecipeDraft(projectName, targetLabel, createdAt, specPath, calculationPath), null, 2)
    },
    {
      relativePath: recipeHistoryPath,
      content: JSON.stringify(
        {
          revision: "A",
          reason: "Initial Phase 1 CAD or diagram recipe draft created for approval-gated design workflow testing.",
          sourceDocumentSerials: [serials.specification, serials.calculation],
          createdAt
        },
        null,
        2
      )
    },
    {
      relativePath: bomPath,
      content: buildBomCsv([
        {
          itemNumber: "1",
          indentLevel: 0,
          parentItemNumber: "",
          partSerial: serials.subsystem,
          assemblySerial: "",
          partName: `${targetLabel} Design Package`,
          partDescription: "Phase 1 placeholder package for approval-gated AI design workflow.",
          quantity: "1",
          specificationSerials: serials.specification,
          calculationSerials: serials.calculation,
          cadRecipeSerial: serials.cadRecipe,
          sourceManifestPath: "manifest.json",
          maturity: "draft",
          notes: "Placeholder BOM row; replace with real assemblies and parts as the design matures."
        }
      ])
    },
    ...approvals.map((approval) => ({
      relativePath: `systems/general-design/approvals/${approval.gate}.json`,
      content: JSON.stringify(approval, null, 2)
    })),
    {
      relativePath: "approvals/approval-list.json",
      content: JSON.stringify({ schemaVersion: "0.1", rules: [validationRule] }, null, 2)
    }
  ];
}

export function buildBomCsv(rows: Array<Partial<Record<string, string | number>>>): string {
  const headers = [
    "ItemNumber",
    "IndentLevel",
    "ParentItemNumber",
    "PartSerial",
    "AssemblySerial",
    "PartName",
    "PartDescription",
    "PartNumber",
    "Revision",
    "Quantity",
    "UnitOfMeasure",
    "MakeBuy",
    "Manufacturer",
    "Vendor",
    "VendorPartNumber",
    "Material",
    "SpecificationSerials",
    "CalculationSerials",
    "CadRecipeSerial",
    "CadFilePath",
    "StlFilePath",
    "SourceManifestPath",
    "OemSpecSerial",
    "RfqSerial",
    "DatasheetPath",
    "VendorCadPath",
    "CostEach",
    "CostCurrency",
    "CostSource",
    "CostAsOf",
    "LeadTime",
    "LifecycleStatus",
    "Maturity",
    "Notes"
  ];

  const lines = [
    headers.join(","),
    ...rows.map((row) => headers.map((header) => csvEscape(row[toCamelCase(header)] ?? row[header] ?? "")).join(","))
  ];

  return `${lines.join("\n")}\n`;
}

export function buildApprovalRecord(
  gate: ApprovalGate,
  approvalSerial: string,
  artifactSerials: string[],
  notes: string,
  createdAt: string
): ApprovalRecord {
  return {
    approvalSerial,
    gate,
    status: "ready-for-review",
    approvedBy: "user",
    approvedAt: null,
    artifactSerials,
    notes
  };
}

export function createManifestEntry(input: {
  serial: string;
  type: ArtifactType;
  path: string;
  sourceSerials?: string[];
  status?: ArtifactStatus;
  description?: string;
  generatedAt?: string;
}): ProjectManifestEntry {
  return {
    serial: input.serial,
    type: input.type,
    path: input.path,
    revision: "A",
    sourceSerials: input.sourceSerials ?? [],
    generatedAt: input.generatedAt ?? new Date().toISOString(),
    status: input.status ?? "draft",
    description: input.description
  };
}

export function makeArtifactSerial(type: ArtifactType, index: number): string {
  const prefixes: Record<ArtifactType, string> = {
    project: "TF-PROJ",
    subsystem: "TF-SUBSYS",
    specification: "TF-SPEC",
    calculation_report: "TF-CALC",
    cad_recipe: "TF-CADREC",
    cad_recipe_history: "TF-CADREC-HIST",
    bom: "TF-BOM",
    approval: "TF-APPROVAL",
    approval_rule: "TF-APPROVAL-RULE"
  };

  return `${prefixes[type]}-${String(index).padStart(6, "0")}`;
}

function buildProjectMetadata(projectName: string, createdAt: string): ProjectMetadata {
  return {
    schemaVersion: "0.1",
    projectName,
    currentPhase: "phase-1-design-foundation",
    activeSystem: "general-design",
    units: {
      length: "mm",
      angle: "deg"
    },
    createdAt,
    updatedAt: createdAt
  };
}

function buildProjectManifest(projectName: string, createdAt: string, entries: ProjectManifestEntry[]): ProjectManifest {
  return {
    schemaVersion: "0.1",
    projectName,
    generatedAt: createdAt,
    updatedAt: createdAt,
    entries
  };
}

function buildSubsystemMetadata(projectName: string, targetLabel: string, createdAt: string): object {
  return {
    schemaVersion: "0.1",
    subsystemSerial: serials.subsystem,
    projectName,
    subsystemId: "general-design",
    name: `${targetLabel} General Design Flow`,
    maturity: "draft",
    createdAt,
    notes: "Phase 1 general design subsystem used to test AI-generated artifacts and approval gates."
  };
}

function buildSpecificationMarkdown(projectName: string, targetLabel: string, createdAt: string): string {
  return `# ${targetLabel} Specification

Serial: ${serials.specification}
Project: ${projectName}
Generated: ${createdAt}
Status: ready-for-review

## Design Intent

Describe the system or subsystem the AI is designing and the user is navigating.

## Constraints

- Units: millimeters and degrees where geometric values are needed.
- The user must approve this specification before it drives calculations.

## Acceptance Criteria

- The specification is clear enough to produce calculation reports.
- Open assumptions are listed instead of silently filled in.
- Source documents and approvals are traceable in \`manifest.json\`.
`;
}

function buildCalculationMarkdown(projectName: string, targetLabel: string, createdAt: string): string {
  return `# ${targetLabel} Calculation Report

Serial: ${serials.calculation}
Project: ${projectName}
Generated: ${createdAt}
Status: ready-for-review
Source specification: ${serials.specification}

## Assumptions

List assumptions before using them in design calculations.

## Calculations

This Phase 1 draft proves the approval-gated calculation artifact workflow. Detailed engineering equations should be added by the AI and reviewed by the user before CAD recipe execution.

## Limits

This report is not approved for production use until the user approves the calculation gate and any required professional review is complete.
`;
}

function buildCadRecipeDraft(
  projectName: string,
  targetLabel: string,
  createdAt: string,
  specPath: string,
  calculationPath: string
): object {
  return {
    recipeVersion: "0.1",
    recipeId: "general-design-recipe-draft",
    recipeSerial: serials.cadRecipe,
    generatedAt: createdAt,
    generatedBy: "TurboForge AI design foundation",
    target: {
      driver: "unassigned",
      documentType: "draft",
      units: {
        length: "mm",
        angle: "deg"
      }
    },
    description: `Phase 1 draft recipe for ${targetLabel}; approve before any CAD or diagram driver execution.`,
    sourceDocuments: [
      {
        type: "specification",
        id: "general-design-spec",
        serial: serials.specification,
        path: specPath,
        revision: "A"
      },
      {
        type: "calculation_report",
        id: "general-design-calculations",
        serial: serials.calculation,
        path: calculationPath,
        revision: "A"
      }
    ],
    history: [
      {
        revision: "A",
        reason: "Initial metadata-only recipe draft for Phase 1 approval-gate testing.",
        sourceDocumentSerials: [serials.specification, serials.calculation]
      }
    ],
    parameters: {
      projectName,
      designTarget: targetLabel
    },
    operations: []
  };
}

function buildInitialApprovalRecords(createdAt: string): ApprovalRecord[] {
  return phaseOneApprovalGates.map((gate) =>
    buildApprovalRecord(gate.gate, gate.serial, gate.artifactSerials, `Review and approve the ${gate.label.toLowerCase()} gate.`, createdAt)
  );
}

function buildDefaultApprovalRule(createdAt: string): ApprovalRule {
  return {
    ruleSerial: serials.validationRule,
    action: "run_schema_validation",
    scope: "systems/general-design",
    conditions: {
      maxRuntimeMinutes: 5,
      mayModifyApprovedArtifacts: false
    },
    createdBy: "user",
    createdAt,
    status: "active",
    notes: "Default example rule for low-risk validation runs; users can revoke or edit it."
  };
}

function buildInitialManifestEntries(input: {
  projectName: string;
  createdAt: string;
  specPath: string;
  calculationPath: string;
  recipePath: string;
  recipeHistoryPath: string;
  bomPath: string;
  approvals: ApprovalRecord[];
}): ProjectManifestEntry[] {
  const baseEntries: ProjectManifestEntry[] = [
    makeManifestEntry(serials.project, "project", "project.json", [], input.createdAt, "draft", "Project metadata."),
    makeManifestEntry(
      serials.subsystem,
      "subsystem",
      "systems/general-design/subsystem.json",
      [serials.project],
      input.createdAt,
      "draft",
      "General Phase 1 design subsystem."
    ),
    makeManifestEntry(
      serials.specification,
      "specification",
      input.specPath,
      [serials.project, serials.subsystem],
      input.createdAt,
      "ready-for-review",
      "Initial user-editable markdown specification."
    ),
    makeManifestEntry(
      serials.calculation,
      "calculation_report",
      input.calculationPath,
      [serials.specification],
      input.createdAt,
      "ready-for-review",
      "Initial user-editable calculation report."
    ),
    makeManifestEntry(
      serials.cadRecipe,
      "cad_recipe",
      input.recipePath,
      [serials.specification, serials.calculation],
      input.createdAt,
      "ready-for-review",
      "Initial metadata-only CAD or diagram recipe draft."
    ),
    makeManifestEntry(
      serials.cadRecipeHistory,
      "cad_recipe_history",
      input.recipeHistoryPath,
      [serials.cadRecipe],
      input.createdAt,
      "draft",
      "Recipe revision history record."
    ),
    makeManifestEntry(
      serials.bom,
      "bom",
      input.bomPath,
      [serials.project, serials.subsystem],
      input.createdAt,
      "draft",
      "Excel-compatible placeholder BOM CSV."
    )
  ];

  return [
    ...baseEntries,
    ...input.approvals.map((approval) =>
      makeManifestEntry(
        approval.approvalSerial,
        "approval",
        `systems/general-design/approvals/${approval.gate}.json`,
        approval.artifactSerials,
        input.createdAt,
        approval.status,
        `Approval gate record for ${approval.gate}.`
      )
    ),
    makeManifestEntry(
      serials.validationRule,
      "approval_rule",
      "approvals/approval-list.json",
      [serials.project],
      input.createdAt,
      "draft",
      "Default approval-list rule record."
    )
  ];
}

function makeManifestEntry(
  serial: string,
  type: ArtifactType,
  artifactPath: string,
  sourceSerials: string[],
  generatedAt: string,
  status: ArtifactStatus,
  description: string
): ProjectManifestEntry {
  return {
    serial,
    type,
    path: artifactPath,
    revision: "A",
    sourceSerials,
    generatedAt,
    status,
    description
  };
}

function sanitizeProjectName(projectName: string): string {
  return projectName.trim() || "TurboForge_Project";
}

function formatDesignTarget(designContext: AgentDesignContext): string {
  if (designContext.designTarget === "custom") {
    return designContext.customDesignTarget?.trim() || "Custom Design";
  }

  return designContext.designTarget
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function toCamelCase(value: string): string {
  return value.charAt(0).toLowerCase() + value.slice(1);
}

function csvEscape(value: string | number): string {
  const text = String(value);
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

