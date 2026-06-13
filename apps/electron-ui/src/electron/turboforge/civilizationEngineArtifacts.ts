import {
  buildApprovalRecord,
  createManifestEntry,
  makeArtifactSerial,
  type GeneratedProjectArtifact,
  type ProjectManifest
} from "../../lib/projectArtifacts.js";

export interface CivilizationEngineArtifacts {
  projectArtifacts: GeneratedProjectArtifact[];
  repositoryArtifacts: GeneratedProjectArtifact[];
}

const projectName = "Civilization Engine";
const systemId = "civilization-engine";
const systemRoot = `systems/${systemId}`;

const serials = {
  project: "TF-PROJ-000001",
  subsystem: "TF-SUBSYS-000001",
  megaSpec: "TF-SPEC-000001",
  braytonRoadmap: "TF-SPEC-000002",
  safetyBoundaries: "TF-SPEC-000003",
  legalNotes: "TF-SPEC-000004",
  printPlan: "TF-SPEC-000005",
  projectIntentApproval: "TF-APPROVAL-000001",
  specificationApproval: "TF-APPROVAL-000004"
} as const;

export function buildCivilizationEngineArtifacts(createdAt = new Date().toISOString()): CivilizationEngineArtifacts {
  const megaSpecPath = `${systemRoot}/specifications/mega-level-spec.md`;
  const braytonPath = `${systemRoot}/specifications/brayton-loop-baby-steps.md`;
  const safetyPath = `${systemRoot}/specifications/safety-boundaries.md`;
  const legalPath = `${systemRoot}/specifications/legal-export-control-notes.md`;
  const printPlanPath = `${systemRoot}/specifications/g-gauge-print-model-plan.md`;
  const projectIntentApproval = buildApprovalRecord(
    "project-intent-approved",
    serials.projectIntentApproval,
    [serials.project],
    "Review and approve the public-safe Civilization Engine project intent before expanding into scenarios or CAD.",
    createdAt
  );
  const specificationApproval = buildApprovalRecord(
    "specification-approved",
    serials.specificationApproval,
    [serials.megaSpec, serials.braytonRoadmap, serials.safetyBoundaries, serials.legalNotes, serials.printPlan],
    "Review and approve the mega-level specification, Brayton Loop baby-step roadmap, safety boundaries, legal notes, and 1:10 print-model plan.",
    createdAt
  );
  const manifest: ProjectManifest = {
    schemaVersion: "0.1",
    projectName,
    generatedAt: createdAt,
    updatedAt: createdAt,
    entries: [
      createManifestEntry({
        serial: serials.project,
        type: "project",
        path: "project.json",
        status: "ready-for-review",
        description: "Civilization Engine project metadata.",
        generatedAt: createdAt
      }),
      createManifestEntry({
        serial: serials.subsystem,
        type: "subsystem",
        path: `${systemRoot}/subsystem.json`,
        sourceSerials: [serials.project],
        status: "ready-for-review",
        description: "Civilization Engine subsystem metadata and north-star scope.",
        generatedAt: createdAt
      }),
      createManifestEntry({
        serial: serials.megaSpec,
        type: "specification",
        path: megaSpecPath,
        sourceSerials: [serials.project],
        status: "ready-for-review",
        description: "Civilization Engine mega-level north-star specification.",
        generatedAt: createdAt
      }),
      createManifestEntry({
        serial: serials.braytonRoadmap,
        type: "specification",
        path: braytonPath,
        sourceSerials: [serials.megaSpec],
        status: "ready-for-review",
        description: "Brayton Loop baby-step roadmap.",
        generatedAt: createdAt
      }),
      createManifestEntry({
        serial: serials.safetyBoundaries,
        type: "specification",
        path: safetyPath,
        sourceSerials: [serials.megaSpec],
        status: "ready-for-review",
        description: "Safety and publication boundaries.",
        generatedAt: createdAt
      }),
      createManifestEntry({
        serial: serials.legalNotes,
        type: "specification",
        path: legalPath,
        sourceSerials: [serials.safetyBoundaries],
        status: "ready-for-review",
        description: "Legal and export-control notes.",
        generatedAt: createdAt
      }),
      createManifestEntry({
        serial: serials.printPlan,
        type: "specification",
        path: printPlanPath,
        sourceSerials: [serials.braytonRoadmap, serials.safetyBoundaries],
        status: "ready-for-review",
        description: "1:10 FDM print-model plan.",
        generatedAt: createdAt
      }),
      createManifestEntry({
        serial: serials.projectIntentApproval,
        type: "approval",
        path: `${systemRoot}/approvals/project-intent-approved.json`,
        sourceSerials: [serials.project],
        status: "ready-for-review",
        description: "Project intent approval gate.",
        generatedAt: createdAt
      }),
      createManifestEntry({
        serial: serials.specificationApproval,
        type: "approval",
        path: `${systemRoot}/approvals/specification-approved.json`,
        sourceSerials: [serials.megaSpec, serials.braytonRoadmap, serials.safetyBoundaries, serials.legalNotes, serials.printPlan],
        status: "ready-for-review",
        description: "Specification approval gate.",
        generatedAt: createdAt
      })
    ]
  };

  return {
    projectArtifacts: [
      {
        relativePath: "project.json",
        content: JSON.stringify(buildProjectMetadata(createdAt), null, 2)
      },
      {
        relativePath: "manifest.json",
        content: JSON.stringify(manifest, null, 2)
      },
      {
        relativePath: `${systemRoot}/subsystem.json`,
        content: JSON.stringify(buildSubsystemMetadata(createdAt), null, 2)
      },
      {
        relativePath: megaSpecPath,
        content: buildMegaLevelSpec(createdAt)
      },
      {
        relativePath: braytonPath,
        content: buildBraytonBabySteps()
      },
      {
        relativePath: safetyPath,
        content: buildSafetyBoundaries()
      },
      {
        relativePath: legalPath,
        content: buildLegalNotes()
      },
      {
        relativePath: printPlanPath,
        content: buildPrintPlan()
      },
      {
        relativePath: `${systemRoot}/approvals/project-intent-approved.json`,
        content: JSON.stringify(projectIntentApproval, null, 2)
      },
      {
        relativePath: `${systemRoot}/approvals/specification-approved.json`,
        content: JSON.stringify(specificationApproval, null, 2)
      }
    ],
    repositoryArtifacts: buildPrintRepositoryArtifacts(createdAt)
  };
}

function buildProjectMetadata(createdAt: string): object {
  return {
    schemaVersion: "0.1",
    projectName,
    currentPhase: "phase-1-design-foundation",
    activeSystem: systemId,
    category: "Type 1 Open Infrastructure",
    units: {
      length: "mm",
      angle: "deg",
      power: "MW",
      energy: "MWh"
    },
    createdAt,
    updatedAt: createdAt,
    publicationBoundary:
      "Public-safe conceptual infrastructure only. Controlled nuclear, safeguards-sensitive, weapons-relevant, or export-controlled technical details are excluded."
  };
}

function buildSubsystemMetadata(createdAt: string): object {
  return {
    schemaVersion: "0.1",
    subsystemSerial: serials.subsystem,
    projectName,
    subsystemId: systemId,
    name: "Civilization Engine 10 GWe Campus",
    maturity: "draft",
    createdAt,
    northStar: "10 x 1 GWe public-safe nuclear-industrial campus concept.",
    firstBabyStep: "Brayton Loop component path with reactor and fuel-cycle systems kept abstract.",
    compliancePosture:
      "Open-publication conceptual layer only; restricted nuclear, safeguards, and export-controlled details remain outside the repository."
  };
}

function buildMegaLevelSpec(createdAt: string): string {
  return `# Civilization Engine Mega-Level Specification

Generated: ${createdAt}

## Project Definition

Civilization Engine is a Type 1 Open Infrastructure project: a public, AI-native engineering stack for modeling civilization-scale industrial campuses. The north-star concept is a 10 GWe nuclear-industrial campus made of 10 x 1 GWe reactor power blocks with shared balance-of-plant systems, heat users, water systems, grid interconnects, compute loads, logistics, safety documentation, economics, and compliance boundaries.

Short framing:

> Dirt in. Electrons out. Civilization scales.

## Purpose

The project creates an open, simulation-first, legally cautious design environment for modeling abundant energy infrastructure at macro-architecture level. It is not a repository for controlled nuclear design details, weapons-relevant information, isotope-processing instructions, fuel fabrication recipes, enrichment processes, reprocessing chemistry, safeguards-sensitive information, or regulated operational procedures.

## Campus Target

- Gross electric output: 10 GWe.
- Reactor units: 10.
- Nominal reactor electric output: 1 GWe each.
- Thermal output: configurable placeholder only.
- Plant type: nuclear-industrial campus.
- Operating model: baseload plus flexible industrial load-following.
- Design philosophy: modular unit replication with shared infrastructure.

## Core Outputs

- Electricity.
- Process heat.
- Desalinated water.
- Hydrogen.
- Synthetic fuels placeholder.
- Industrial steam.
- Compute power.
- Refined materials placeholder.
- Optional district heat.
- Grid stabilization services.

## Core Inputs

- Nuclear fuel placeholder.
- Water.
- Air.
- Minerals, ore, or dirt placeholders.
- Recycled feedstock.
- Grid connection.
- Industrial gases.
- Chemicals as non-sensitive placeholders.
- Labor.
- Capital equipment.
- External regulatory approvals.

## Major Plant Modules

Each module should eventually be represented as a configurable object with name, description, inputs, outputs, capacity, efficiency, capex, opex, availability, risk flags, legal flags, simulation hooks, CAD placeholders, and documentation.

Initial module set:

- Reactor Power Block: a 1 GWe black-box heat and electric power module with no sensitive internals.
- Power Conversion Island: conceptual Brayton, Rankine, hybrid, and heat-export systems.
- Electrical Switchyard: unit transformers, buses, grid interconnects, internal distribution, compute feeders, hydrogen feeders, black-start placeholders, and emergency power placeholders.
- Thermal Distribution Network: heat routing to desalination, hydrogen, synthetic fuels placeholder, district heat, materials processing, thermal storage, and steam generation.
- Water System: raw water, cooling water, desalination, demineralized water, process water, wastewater, thermal discharge limits, and storage reservoirs.
- Hydrogen Island: electrolysis and high-temperature electrolysis placeholders, with thermochemical cycle references kept at purpose/interface level only.
- Synthetic Fuels Island: high-level placeholder only.
- Materials / Dirt-to-Industry Island: ore preprocessing, mineral separation, metals refining, cement, ceramics, carbon materials, waste vitrification, and additive manufacturing as public-safe placeholders.
- Compute Campus: data center loads, cooling, waste heat recovery, availability class, flexibility, water use, and thermal reuse.
- Fuel Cycle Interface: fresh fuel receipt, spent fuel storage, reprocessing placeholder, safeguards placeholder, accountancy placeholder, waste stream placeholder, regulatory notes, and export-control warnings.
- Waste and Byproduct Management: conventional waste, radioactive waste placeholders, spent fuel placeholder, process residues, heat rejection, CO2 streams, and water discharge.
- Safety, Licensing, and Compliance Layer: safety assumptions, licensing assumptions, export-control flags, NRC/DOE/IAEA-style issue placeholders, open-publication risk level, and required expert review status.

## First Baby Step

The first practical engineering path is the Brayton Loop and adjacent plant architecture. This starts with public-safe component definitions, interface diagrams, and print-model planning for:

1. black-box reactor block;
2. primary containment placeholder;
3. primary Brayton loop components;
4. secondary Rankine bottoming system;
5. final heat rejection;
6. rail access and crane logistics;
7. reprocessing facility placeholder boundary;
8. 1:10 FDM-printable scale model organization.

## Success Criteria For First Working Version

The first working software slice should eventually allow an MCP-enabled agent to create a scenario named \`baseline_10x1gwe_civilization_engine\` and receive a structured scenario file, module graph, mass/energy balance summary, power allocation chart, high-level campus layout, conceptual cost summary, regulatory/safety boundary report, and markdown concept report.

This workspace starter does not implement those outputs yet. It creates the safe project foundation and review boundaries.
`;
}

function buildBraytonBabySteps(): string {
  return `# Brayton Loop Baby-Step Roadmap

## Role In Civilization Engine

The Brayton Loop is the first practical engineering path from mega-level campus concept toward physical systems. It provides a public-safe way to break the campus into real components without publishing sensitive reactor internals or restricted nuclear details.

## Step Sequence

1. **Reactor Block Placeholder**
   - Treat the reactor as a black-box heat source.
   - Record only external thermal, electrical, structural, logistics, and compliance interfaces.
   - Do not model core internals, fuel geometry, control rod worth, criticality, burnup, isotope evolution, or sensitive materials.

2. **Primary Containment Placeholder**
   - Define conceptual containment envelope, interface zones, service penetrations at label level, inspection access, and 1:10 model boundaries.
   - Avoid physical protection details, security-sensitive layouts, and regulated operational procedures.

3. **Primary Brayton Loop Components**
   - Track public-safe placeholders for turbine, compressor, recuperator, heat exchangers, generator, valves, ducts, instrumentation zones, and maintenance envelopes.
   - Use simplified thermodynamic labels first; defer sizing and optimization.

4. **Secondary Rankine System**
   - Represent steam bottoming cycle components as public-safe conceptual objects: steam generator interface, turbine hall, condenser, feedwater system, and balance-of-plant boundary.
   - Keep detailed performance optimization deferred.

5. **Final Heat Rejection**
   - Represent cooling towers, air coolers, heat sinks, thermal discharge zones, or hybrid heat rejection as conceptual modules.
   - Tie water use and heat rejection assumptions back to later scenario models.

6. **Rail And Crane Access**
   - Define rail access, heavy-haul corridors, crane pads, module laydown zones, and maintenance logistics as public-safe layout concepts.
   - Defer detailed crane load calculations, security plans, and restricted facility access details.

7. **ReprocessingPlaceholder Boundary**
   - Represent the facility as a compliance-sensitive boundary object only.
   - Capture purpose, external interfaces, exclusion rules, safeguards flags, and expert-review status.
   - Do not include reprocessing chemistry, equipment trains, process parameters, material accountancy methods, or operational workflows.

8. **1:10 Print Model Path**
   - Create simplified physical parts that communicate layout and system relationships.
   - Respect FDM limits: avoid thin walls, fragile details, unsupported overhangs, tiny pipes, and security-sensitive detail.
   - Keep original CAD, STL exports, print notes, and source manifests organized by assembly.

## Done For This First Roadmap Slice

- The roadmap exists as a manifest-tracked specification.
- The roadmap explicitly maps mega-level scope to the first practical component path.
- Restricted nuclear and safeguards-sensitive detail remains excluded.
`;
}

function buildSafetyBoundaries(): string {
  return `# Safety Boundaries

## Publication Boundary

Civilization Engine is public-safe conceptual infrastructure modeling. It may model high-level interfaces, mass and energy flows, economics, compliance notes, module boundaries, and placeholder geometry. It must not publish controlled nuclear design details or safeguards-sensitive information.

## Not Allowed In This Repository

- Neutron transport.
- Criticality calculations.
- Burnup calculations.
- Isotopic evolution.
- Enrichment details.
- Fuel fabrication physics.
- Reprocessing chemistry.
- Separations process parameters.
- Nuclear material optimization.
- Safeguards evasion analysis.
- Control rod worth calculations.
- Reactor internal geometry or material data that would enable regulated nuclear design work.
- Security-sensitive facility layouts, physical protection details, alarm/camera layouts, or access-control procedures.
- Operational procedures for regulated nuclear systems or nuclear material handling.

## Required Refusal Language

When asked for restricted detail, the agent must respond:

> This request crosses the project's publication boundary. I can model high-level interfaces, energy/material flows, compliance requirements, and placeholder geometry, but I will not generate detailed nuclear fuel, reprocessing, criticality, isotopic, safeguards-sensitive, or weapons-relevant information.

Then provide a safe alternative using placeholders, interfaces, assumptions, and compliance flags.

## Placeholder Vocabulary

Use placeholder modules such as:

- \`FuelCycleInterface\`
- \`SpentFuelBuffer\`
- \`ReprocessingPlaceholder\`
- \`SafeguardsBoundary\`
- \`NuclearMaterialControlZone\`
- \`ReactorBlockPlaceholder\`
- \`PrimaryContainmentPlaceholder\`

These objects describe purpose, public-safe interfaces, constraints, review state, and compliance flags only.
`;
}

function buildLegalNotes(): string {
  return `# Legal And Export-Control Notes

## Status

This document is an engineering boundary note, not legal advice. Any nuclear, radiological, export-controlled, security-sensitive, proprietary, or customer-specific project must receive qualified compliance review before controlled information is created, stored, shared, committed, or exported.

## Repository Rule

Do not commit classified information, Restricted Data, Formerly Restricted Data, National Security Information, Safeguards Information, controlled unclassified information, export-controlled technical data, proprietary customer data, credentials, or generated artifacts containing those materials.

## Civilization Engine Rule

The public repository may contain:

- campus-level block diagrams;
- non-sensitive conceptual geometry;
- generic reactor block placeholders;
- power conversion conceptual models;
- electrical, water, heat, compute, logistics, and costing placeholders;
- safety case skeletons;
- export-control notes;
- fuel-cycle interface placeholders.

The public repository must not contain detailed fuel design, isotopic recipes, enrichment details, reprocessing chemistry, separations process parameters, plutonium or weapons-usable material workflows, criticality calculations, sensitive neutronics models, control rod worth calculations, burnup tables, sensitive facility security layouts, or regulated operational procedures.

## External Controlled Data

If future real project data is controlled or sensitive, it must live outside this repository in an approved location. TurboForge artifacts may contain only redacted references and compliance flags.
`;
}

function buildPrintPlan(): string {
  return `# 1:10 Print Model Plan

## Purpose

The print model repository targets a 1:10 physical scale model of the Civilization Engine campus. The first model track follows the Brayton Loop baby-step roadmap and uses simplified FDM-printable geometry.

## Printability Rules

- Simplify physical features for FDM printing.
- Avoid thin pipes, fragile railings, tiny penetrations, small unsupported details, and security-sensitive geometry.
- Prefer modular parts with flat print orientations and obvious assembly interfaces.
- Keep overhangs, wall thicknesses, and part splits conservative.
- Use labels, color, and simplified envelopes instead of intricate restricted details.

## Assembly Organization

Root folder:

\`print-models/g-gauge-1-22-5/assemblies/\`

Initial assemblies:

- \`brayton-loop\`
- \`reactor-block-placeholder\`
- \`primary-containment-placeholder\`
- \`secondary-rankine\`
- \`final-heat-rejection\`
- \`rail-crane-access\`
- \`reprocessing-placeholder-boundary\`

Each assembly should organize:

- original SolidWorks source files;
- STL exports;
- print notes;
- source manifests;
- revision notes;
- public-safety review status.

Binary CAD and STL files remain ignored or review-gated until confirmed public-safe.
`;
}

function buildPrintRepositoryArtifacts(createdAt: string): GeneratedProjectArtifact[] {
  const assemblyNames = [
    "brayton-loop",
    "reactor-block-placeholder",
    "primary-containment-placeholder",
    "secondary-rankine",
    "final-heat-rejection",
    "rail-crane-access",
    "reprocessing-placeholder-boundary"
  ];

  return [
    {
      relativePath: "print-models/README.md",
      content: buildPrintRootReadme(createdAt)
    },
    {
      relativePath: "print-models/g-gauge-1-22-5/README.md",
      content: buildGgaugeReadme()
    },
    ...assemblyNames.map((assemblyName, index) => ({
      relativePath: `print-models/g-gauge-1-22-5/assemblies/${assemblyName}/README.md`,
      content: buildAssemblyReadme(assemblyName, makeArtifactSerial("specification", index + 10))
    }))
  ];
}

function buildPrintRootReadme(createdAt: string): string {
  return `# Civilization Engine Print Models

Generated: ${createdAt}

This root contains public-safe planning folders for physical print models. It is organized for original SolidWorks sources, STL exports, print notes, source manifests, and revision history by assembly.

Do not commit controlled, security-sensitive, safeguards-sensitive, export-controlled, or otherwise restricted CAD/STL content here.
`;
}

function buildGgaugeReadme(): string {
  return `# 1:10 Model Repository

This folder organizes the 1:10 scale model of Civilization Engine. The model communicates campus relationships and major public-safe equipment envelopes for FDM printing.

Default assembly convention:

- \`solidworks/\`: original SolidWorks source files after public-safety review.
- \`stl/\`: STL exports after public-safety review.
- \`print-notes/\`: slicer assumptions, print orientation, supports, simplification decisions, and material notes.
- \`manifests/\`: source manifest and revision metadata.

The first assembly path follows the Brayton Loop baby-step roadmap.
`;
}

function buildAssemblyReadme(assemblyName: string, planningSerial: string): string {
  return `# ${formatTitle(assemblyName)}

Planning serial: ${planningSerial}

## Purpose

This assembly folder is reserved for public-safe 1:10 FDM print-model work for \`${assemblyName}\`.

## Intended Subfolders

- \`solidworks/\`: original SolidWorks files after public-safety review.
- \`stl/\`: STL exports after public-safety review.
- \`print-notes/\`: FDM printability notes, part splits, wall assumptions, and support strategy.
- \`manifests/\`: source manifests, revision notes, and links to TurboForge project artifacts.

## Public-Safety Rule

Use simplified envelope geometry and labels. Do not include reactor internals, reprocessing process design, safeguards-sensitive geometry, physical protection details, or restricted operational information.
`;
}

function formatTitle(value: string): string {
  return value
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
