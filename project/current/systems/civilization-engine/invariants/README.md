# Civilization Engine — Locked Architecture Invariants

**Registry:** `registry.json`  
**Preflight CLI:** `python tools/check_invariants.py` (from repository root)  
**Authority:** `TF-SPEC-000009`

## Purpose

Component specifications alone are not sufficient to stop agents from applying conventional-machine assumptions. Each **TF-INV** entry is a machine-readable, testable architecture contract.

Before authoring or accepting any calculation, CAD recipe, or geometry IR for cassette compressor work:

1. Load `registry.json` and identify applicable invariants for your domain.
2. Run `python tools/check_invariants.py`.
3. Import validators from `calculations/compressor/turboforge_invariants.py` in calc runners.
4. Register `requiredInvariants` in `manifest.json` for new artifacts.

## Active invariants

| Serial | File | Domain |
| --- | --- | --- |
| `TF-INV-000001` | `cassette-motor-topology.json` | Inverted motor radial order; stator OD = air gap |
| `TF-INV-000002` | `cassette-helium-stator-boundary.json` | Zero He through stator; helium not stator coolant |
| `TF-INV-000003` | `cassette-bearing-mounting.json` | 2 journal + 1 thrust per cassette stub |

## Adding a new invariant

1. Create `cassette-<topic>.json` using the same schema as existing entries.
2. Add to `registry.json` with `serial`, `path`, `appliesTo`, `domains`.
3. Add locked section + pointer in `TF-SPEC-000009` (or relevant TF-SPEC).
4. Implement validator hooks in `turboforge_invariants.py`.
5. Register manifest entry `type: invariant`.
6. Record in `PROJECT_LOG.md`.

## Compromised artifacts

Artifacts listed under `compromisedArtifacts` in an invariant file must not be cited as go-forward authority until rewritten and cleared from that list.
