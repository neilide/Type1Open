# Legal And Export-Control Notes

## Table Of Contents

- [Status](#status)
- [Repository Rule](#repository-rule)
- [Civilization Engine Rule](#civilization-engine-rule)
- [External Controlled Data](#external-controlled-data)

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
