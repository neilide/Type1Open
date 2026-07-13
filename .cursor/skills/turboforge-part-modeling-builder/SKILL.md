---
name: turboforge-part-modeling-builder
description: >-
  Author and edit TurboForge solid-part features via Part IR JSON. Use when creating
  extrude/revolve/sweep/loft features, fillets, patterns, multibody ops, validating
  feature IR, or fixing part build failures.
---

# TurboForge Part Modeling Builder

## When to use

- Create or edit `document.operations[]`, `bodies[]`, `surfaceBodies[]` in Part IR
- Add boss/cut features referencing sketches (`profileRef`)
- Validate feature graph before rebuild
- Export or inspect topology index after build

## Authority

- Schemas: [`schemas/feature-ir.schema.json`](../../../schemas/feature-ir.schema.json), [`schemas/topology-ir.schema.json`](../../../schemas/topology-ir.schema.json)
- Spec: [`docs/SOLID_PART_MODELING_SPECIFICATION.md`](../../../docs/SOLID_PART_MODELING_SPECIFICATION.md)
- Command matrix: [`docs/PART_FEATURE_COMMAND_MATRIX.md`](../../../docs/PART_FEATURE_COMMAND_MATRIX.md)
- Python: `geometry-kernels/turboforge_geometry/feature/`

## IR-first workflow

1. Read Part IR (`*.part-ir.json` or legacy `*.geometry-ir.json`)
2. Ensure sketch profile exists for profile-based ops
3. Add feature operation:

```json
{
  "id": "extrude_1",
  "name": "Boss-Extrude1",
  "op": "sketch_extrude",
  "profileRef": "profile_main",
  "depthMm": 12,
  "endCondition": "blind",
  "boolean": "add",
  "mergeBodies": true,
  "absorbedSketchId": "profile_main"
}
```

4. Validate:

```powershell
cd geometry-kernels
python -m pytest tests/test_feature_ir_validate.py -q
```

5. Rebuild (Studio parity — preferred for human-editable handoff):

```powershell
# Via MCP: turboforge.studio.build_part
# Via CLI from apps/electron-ui after npm run build:
npm run turboforge -- studio build-part path/to/part.part-ir.json path/to/output-dir studio
```

Or kernel-only (recipes/macros without Studio handoff):

```powershell
python run.py path/to/part.part-ir.json path/to/output-dir
```

Validate before build:

```powershell
npm run turboforge -- studio validate-part path/to/part.part-ir.json strict
```

See [docs/MODELING_STUDIO_MCP.md](../../../docs/MODELING_STUDIO_MCP.md).

Outputs include `topology_index.json` and `part_model_graph.json`.

## Demo fixture

`geometry-kernels/turboforge_geometry/examples/catalog/extrude_boss_demo.part-ir.json`

## Invariants

Before analysis on Civilization Engine compressor work, run `python tools/check_invariants.py` and honor TF-INV-xxx registry entries.
