---
name: turboforge-sketch-builder
description: >-
  Author and edit TurboForge sketches via Part IR JSON. Use when creating sketch
  profiles, constraints, dimensions, linking sketches to extrude/revolve, validating
  sketch IR, or fixing sketch build failures.
---

# TurboForge Sketch Builder

## When to use

- User or agent needs to create/edit `document.sketches[]` in a Part IR file
- Constrain a profile for `sketch_extrude` / `sketch_revolve`
- Validate sketch before rebuild
- Debug sketch solver status (under/fully/over-defined)

## Authority

- Schema: [`schemas/sketch-ir.schema.json`](../../../schemas/sketch-ir.schema.json)
- Spec: [`docs/SKETCH_UI_SPECIFICATION.md`](../../../docs/SKETCH_UI_SPECIFICATION.md)
- Python validate/solve: `geometry-kernels/turboforge_geometry/sketch/`

## IR-first workflow

1. Read the Part IR (`*.part-ir.json` or legacy `*.geometry-ir.json`)
2. Add or edit a sketch object:

```json
{
  "id": "profile_main",
  "name": "Pump baseplate outline",
  "semanticName": "Pump baseplate mounting pattern",
  "sketchType": "2d",
  "support": { "kind": "default_plane", "planeId": "front_plane" },
  "plane": { "kind": "front" },
  "entities": [
    { "id": "r1", "kind": "rectangle", "center": [0, 0], "widthMm": 40, "heightMm": 20 }
  ],
  "dimensions": [
    { "id": "d1", "kind": "linear", "entityIds": ["r1"], "valueMm": 40, "driving": true }
  ],
  "relations": [
    { "id": "rel1", "kind": "horizontal", "entityIds": ["r1"], "driving": true }
  ]
}
```

3. Reference sketch in a feature:

```json
{ "id": "extrude_1", "op": "sketch_extrude", "profile": "profile_main", "depthMm": 10 }
```

4. Validate:

```powershell
python .cursor/skills/turboforge-sketch-builder/scripts/validate_sketch_ir.py path/to/part.part-ir.json
```

5. Rebuild:

```powershell
cd geometry-kernels
python run.py path/to/part.part-ir.json path/to/output-dir
```

## Entity kinds

`line`, `centerline`, `rectangle`, `circle`, `arc`, `polygon`, `ellipse`, `slot`, `spline`, `point`, `text`

## Relations

`coincident`, `horizontal`, `vertical`, `parallel`, `perpendicular`, `tangent`, `equal`, `fix`, `midpoint`, `colinear`, `on_plane`, `pierce`, `concentric`

## Derived / blocks

- **Derived:** set `sketchType: "derived"` and `derivedFrom: { "sourceSketchId": "..." }`
- **Blocks:** `blockDefinitions[]` + `blockInstances[]` on the sketch

## Do not

- Bypass geometry kernel validation
- Claim sketch pass without `validate_sketch_ir.py` exit 0
- Invent dimensions without recording in IR

## Reference

See [reference.md](reference.md) for examples and command-to-IR mapping.
