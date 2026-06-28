# Analysis Preflight — TurboForge

Run this checklist **before** authoring or accepting any calculation, CAD recipe, geometry IR, or spec amendment for an active subsystem.

## 1. Identify authority

- Active component spec (e.g. **`TF-SPEC-000009`** for cassette compressor)
- `project/current/manifest.json` — confirm artifact serial and status
- `project/current/systems/<subsystem>/subsystem.json` — indexes and basis

## 2. Load locked invariants

- Read `project/current/systems/civilization-engine/invariants/registry.json`
- Read every applicable **TF-INV-xxx** JSON for your domain (motor, cooling, bearings, seals, …)
- Read the matching **Locked** section in the active TF-SPEC

## 3. Run machine preflight

From repository root:

```bash
python tools/check_invariants.py
```

Exit code **0** required before claiming pass on new work. Non-zero means fix or mark artifact `compromised` — do not register as go-forward.

## 4. Calc / CAD runner contract

- Import `turboforge_invariants.py` (or domain validator) in Python runners
- Call `assert_*` / envelope validation **before** writing markdown or JSON output
- Register `requiredInvariants` in `manifest.json` for the new artifact

## 5. Forbidden without evidence

- Do not assume **conventional machine** layouts when the spec defines an **inverted** or **modular** architecture
- Do not cite artifacts listed under `compromisedArtifacts` in invariant JSON
- Do not mark `ready-for-review` if the runner exits non-zero

## Civilization Engine cassette — minimum invariant set

| Serial | When required |
| --- | --- |
| `TF-INV-000001` | Motor, lamination, electromagnetic, stator cooling geometry |
| `TF-INV-000002` | Cooling, seals, pressure boundary, helium isolation |
| `TF-INV-000003` | Bearings, rotor dynamics, assembly architecture |

## Adding invariants for new components

See `project/current/systems/civilization-engine/invariants/README.md`.
