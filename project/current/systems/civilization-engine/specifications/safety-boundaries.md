# Safety Boundaries

## Table Of Contents

- [Publication Boundary](#publication-boundary)
- [Not Allowed In This Repository](#not-allowed-in-this-repository)
- [Required Refusal Language](#required-refusal-language)
- [Placeholder Vocabulary](#placeholder-vocabulary)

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

- `FuelCycleInterface`
- `SpentFuelBuffer`
- `ReprocessingPlaceholder`
- `SafeguardsBoundary`
- `NuclearMaterialControlZone`
- `ReactorBlockPlaceholder`
- `PrimaryContainmentPlaceholder`

These objects describe purpose, public-safe interfaces, constraints, review state, and compliance flags only.
