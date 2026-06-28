# Axial Compressor Design Module

Module serial: `TF-MOD-000001`
Maturity: `draft`

## Purpose

This module packages the compressor CAD work into a reusable TurboForge design module. It is intended to turn approved axial-compressor specifications, calculations, and stage tables into validated CAD recipes for SolidWorks.

> **Design authority:** Active cassette compressor work follows **TF-SPEC-000009** and `cassette-stage-01` CAD recipes. Option B **32-stage** examples in this module are **historical regression artifacts** only.

## Current Capability

- Generates conceptual integrated-blisk rotor row requests.
- Generates conceptual lofted stator row requests.
- Builds stack assemblies from saved rotor/stator row parts and stage-module subassemblies.
- Records CAD learning notes, result JSON, SolidWorks native files, Parasolid exports, STL exports, and validation reports.

## Rollout Rules

- Do not apply undeveloped CAD features to a full series of similar parts.
- Feature maturity must be explicit: `experimental`, `single_part_proven`, `series_proven`, or `production_ready`.
- `experimental` and `single_part_proven` features are excluded from full-stage rollout unless a request explicitly overrides that rule.
- Representative stages must be checked before full rollout. The current compressor stack uses stages `1`, `16`, `20`, `24`, and `32`.
- Finish cuts cannot be used to hide broken upstream geometry. If an OD trim destroys a root fillet, the root fillet is invalid for that rollout.

## Body Role Rules

- Rotor rows should identify `blade`, `hub`, and `trimmed_od` roles in reports or diagnostics.
- Stator rows must generate `seed_vane` and `vane_copy` bodies before adding `support_ring`.
- The support ring must not be copied with the vane pattern.
- Stator vane radial and axial envelopes must be checked against the support ring before accepting output.

## Limitations

- Current outputs are conceptual CAD, not build-ready hardware.
- No CFD, FEA, rotor dynamics, casing growth, or interference validation is complete.
- SolidWorks COM feature behavior is fragile and must be mediated through validated primitives and explicit diagnostics.
