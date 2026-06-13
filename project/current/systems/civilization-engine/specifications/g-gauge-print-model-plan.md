# 1:10 Print Model Plan

## Table Of Contents

- [Purpose](#purpose)
- [Printability Rules](#printability-rules)
- [Assembly Organization](#assembly-organization)

## Purpose

The print model repository now targets a 1:10 physical scale model of the Civilization Engine campus. The first model track follows the Brayton Loop baby-step roadmap and uses simplified FDM-printable geometry. Earlier repository paths may still contain the legacy `g-gauge-1-22-5` name until a deliberate folder migration is approved.

## Printability Rules

- Simplify physical features for FDM printing.
- Avoid thin pipes, fragile railings, tiny penetrations, small unsupported details, and security-sensitive geometry.
- Prefer modular parts with flat print orientations and obvious assembly interfaces.
- Keep overhangs, wall thicknesses, and part splits conservative.
- Use labels, color, and simplified envelopes instead of intricate restricted details.

## Assembly Organization

Root folder:

`print-models/g-gauge-1-22-5/assemblies/` legacy path, now used for 1:10 print-model work until renamed

Initial assemblies:

- `brayton-loop`
- `reactor-block-placeholder`
- `primary-containment-placeholder`
- `secondary-rankine`
- `final-heat-rejection`
- `rail-crane-access`
- `reprocessing-placeholder-boundary`

Each assembly should organize:

- original SolidWorks source files;
- STL exports;
- print notes;
- source manifests;
- revision notes;
- public-safety review status.

Binary CAD and STL files remain ignored or review-gated until confirmed public-safe.
