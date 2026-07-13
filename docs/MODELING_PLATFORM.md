# TurboForge 3D Modeling Platform

TurboForge is the JSON-native 3D modeling platform for the larger industrial engineering suite. Part and assembly intent live in auditable JSON documents; STEP, STL, and glTF are release exports only.

## Core contracts

| Artifact | Path pattern | Role |
|---|---|---|
| Part IR | `*.part-ir.json` / legacy `*.geometry-ir.json` | Build recipe |
| Connection IR | `connection.json` | First-class mating ports |
| Assembly IR | `*.assembly-ir.json` | Components + mates |
| Part build result | `part_build_result.json` | Build manifest |
| Assembly build result | `assembly_build_result.json` | Solve manifest |

Schemas live in [`schemas/`](../schemas/).

## Build a part

```powershell
cd geometry-kernels
python run.py path/to/part.part-ir.json path/to/output-dir
```

Or via CLI:

```powershell
turboforge geometry build path/to/part.part-ir.json path/to/output-dir
```

Outputs: `part.step`, `part.stl`, `part.gltf`, `connection.json`, `metrics.json`, `geometry_check_result.json`, `part_build_result.json`.

## Build an assembly

```powershell
python run_assembly.py path/to/assembly.assembly-ir.json path/to/output-dir
```

Or:

```powershell
turboforge assembly build path/to/assembly.assembly-ir.json path/to/output-dir
```

## Modeling Studio (web UI)

Start the Vite dev app from `apps/electron-ui`, then open:

```text
http://127.0.0.1:5173/studio/part?artifactRoot=project/current/cad-recipes/compressor/cassette-stage-01/kernel-output/stator-lamination-smoke-test&ir=project/current/cad-recipes/compressor/cassette-stage-01/stator-lamination-minimal.geometry-ir.json
```

The studio provides a SolidWorks-familiar shell:

- CommandManager ribbon (Features / Assembly / Evaluate)
- FeatureManager intent tree (features, connections, mates)
- Three.js viewport
- PropertyManager for manual JSON-backed edits
- Task pane plugin dock (Design Library, Agent, Checks)
- **Sketch tab** — 2D/3D sketch mode, SVG overlay, constraint solver (see [SKETCH_UI_SPECIFICATION.md](SKETCH_UI_SPECIFICATION.md))
- **Features / Surfaces / Direct Editing** — solid-part modeling PropertyManager, bodies folders, rollback (see [SOLID_PART_MODELING_SPECIFICATION.md](SOLID_PART_MODELING_SPECIFICATION.md))

Legacy preview route `/preview/geometry` remains available.

## Plugin model

Part operations register in Python via `turboforge_geometry/plugins/ops/` and are mirrored in TypeScript via [`apps/electron-ui/src/lib/modelingPlugins.ts`](../apps/electron-ui/src/lib/modelingPlugins.ts).

Plugin manifest schema: [`schemas/modeling-plugin.schema.json`](../schemas/modeling-plugin.schema.json).

External plugins may be discovered from `TURBOFORGE_MODELING_PLUGINS`.

## MCP tools

Studio parity (preferred for agent parts that humans will edit):

- `turboforge.studio.capabilities`
- `turboforge.studio.validate_part`
- `turboforge.studio.new_part`
- `turboforge.studio.save_part`
- `turboforge.studio.get_part`
- `turboforge.studio.build_part`

See [MODELING_STUDIO_MCP.md](MODELING_STUDIO_MCP.md).

Kernel / legacy:

- `turboforge.geometry.build`
- `turboforge.geometry.check`
- `turboforge.assembly.build`

## Integration guidance for the larger suite

1. Author or generate Part IR / Assembly IR — never edit STEP as authority.
2. Call geometry or assembly build tools.
3. Read `part_build_result.json` / `assembly_build_result.json` for gate status.
4. Register suite modules as `studio_panel` or `vendor_connector` plugins.
5. Reference artifacts by manifest serial, not ad-hoc paths.

## Part op catalog

Tier A domain macros: `annulus_extrude`, `polar_profile_cut`, `circular_pattern`, `lamination_axial_stack`, `helical_groove`, `airfoil_stack`, `bolt_circle_holes`

Tier B primitives: `sketch_extrude`, `sketch_revolve`, `sketch_sweep`, `loft`, `shell`, `fillet`, `chamfer`, `boolean_union`, `boolean_subtract`, `boolean_intersect`, `mirror`, `linear_pattern`, `circular_pattern_3d`, `transform_body`

Tier C catalog: `import_frozen_body`, `envelope_block`

## Assembly mate catalog

`fixed`, `coincident`, `concentric`, `parallel`, `perpendicular`, `distance`, `angle`, `symmetric`, `gear`, `slot`

Patterns: `circular_component_pattern`, `linear_component_pattern`
