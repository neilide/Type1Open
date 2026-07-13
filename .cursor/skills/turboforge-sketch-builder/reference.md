# Sketch IR Reference

## Default planes

| planeId | plane.kind |
|---------|------------|
| front_plane | front |
| top_plane | top |
| right_plane | right |

## Profile shorthand (legacy)

- `rect:W:H` — rectangle profile
- `circle:D` — circle diameter profile
- Or sketch `id` as `profile` in `sketch_extrude` / `sketch_revolve`

## Example: fully defined rectangle

```json
{
  "entities": [{ "id": "r1", "kind": "rectangle", "center": [0, 0], "widthMm": 30, "heightMm": 15 }],
  "relations": [
    { "id": "h", "kind": "horizontal", "entityIds": ["r1"] },
    { "id": "v", "kind": "vertical", "entityIds": ["r1"] }
  ],
  "dimensions": [
    { "id": "dw", "kind": "linear", "entityIds": ["r1"], "valueMm": 30 },
    { "id": "dh", "kind": "linear", "entityIds": ["r1", "r1"], "valueMm": 15 }
  ]
}
```

## Demo fixture

`geometry-kernels/turboforge_geometry/examples/catalog/sketch_profile_demo.part-ir.json`

## §33 ribbon → plugin ID

| UI Label | plugin id |
|----------|-----------|
| Sketch | sketch.enter |
| Line | sketch.line |
| Smart Dimension | sketch.smart_dimension |
| Derived Sketch | sketch.derived |

Full matrix: [`docs/SKETCH_COMMAND_MATRIX.md`](../../../docs/SKETCH_COMMAND_MATRIX.md)
