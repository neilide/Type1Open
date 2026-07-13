from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from ..brep_viewport_mesh import ViewportMeshExport, write_face_triangle_map


def export_topology_index(
    document: dict[str, Any],
    output_dir: Path,
    *,
    solid: Any | None = None,
    viewport_export: ViewportMeshExport | None = None,
    built_feature_ids: list[str] | None = None,
    skip_edge_export: bool = False,
) -> dict[str, Any]:
    part_id = str(document.get("partId", "part"))
    if solid is not None or viewport_export is not None:
        return _export_brep_topology_index(
            document,
            output_dir,
            part_id,
            solid=solid,
            viewport_export=viewport_export,
            skip_edge_export=skip_edge_export,
        )
    return _export_stub_topology_index(document, output_dir, part_id, built_feature_ids=built_feature_ids)


def _export_brep_topology_index(
    document: dict[str, Any],
    output_dir: Path,
    part_id: str,
    *,
    solid: Any | None,
    viewport_export: ViewportMeshExport | None,
    skip_edge_export: bool = False,
) -> dict[str, Any]:
    from ..brep_viewport_mesh import tessellate_solid_for_viewport

    export = viewport_export or tessellate_solid_for_viewport(solid)
    write_face_triangle_map(output_dir, export, part_id=part_id)

    faces: list[dict[str, Any]] = []
    edges: list[dict[str, Any]] = []
    for face in export.faces:
        faces.append(
            {
                "id": face.id,
                "kind": face.kind,
                "geomType": face.geom_type,
                "bodyId": "body_main",
                "normal": face.normal,
                "centroid": face.centroid,
                "triangleRange": [face.triangle_range[0], face.triangle_range[1]],
            }
        )

    if solid is not None and not skip_edge_export:
        for edge_index, edge in enumerate(solid.edges()):
            try:
                length_mm = float(edge.length)
            except Exception:
                length_mm = 0.0
            edges.append(
                {
                    "id": f"edge_{edge_index}",
                    "bodyId": "body_main",
                    "lengthMm": length_mm,
                }
            )

    bodies = document.get("bodies") or [{"id": "body_main", "name": "Solid Body1", "kind": "solid"}]
    payload = {
        "schemaVersion": "2.0",
        "partId": part_id,
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "faces": faces,
        "edges": edges,
        "vertices": [],
        "bodies": bodies,
        "danglingRefs": [],
        "triangleCount": export.triangle_count,
    }
    output_dir.mkdir(parents=True, exist_ok=True)
    path = output_dir / "topology_index.json"
    path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return payload


def _export_stub_topology_index(
    document: dict[str, Any],
    output_dir: Path,
    part_id: str,
    *,
    built_feature_ids: list[str] | None,
) -> dict[str, Any]:
    faces: list[dict[str, Any]] = []
    edges: list[dict[str, Any]] = []
    feature_ids = built_feature_ids or [
        str(op.get("id")) for op in (document.get("operations") or document.get("features") or [])
    ]
    for fid in feature_ids:
        faces.append(
            {
                "id": f"face_{fid}_top",
                "kind": "planar",
                "featureId": fid,
                "bodyId": "body_main",
                "normal": [0, 0, 1],
                "centroid": [0, 0, 0],
            }
        )
        faces.append(
            {
                "id": f"face_{fid}_side",
                "kind": "cylindrical",
                "featureId": fid,
                "bodyId": "body_main",
                "normal": [1, 0, 0],
                "centroid": [0, 0, 0],
            }
        )
        edges.append({"id": f"edge_{fid}_0", "featureId": fid, "bodyId": "body_main", "lengthMm": 1.0})
    bodies = document.get("bodies") or [{"id": "body_main", "name": "Solid Body1", "kind": "solid"}]
    payload = {
        "schemaVersion": "1.0",
        "partId": part_id,
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "faces": faces,
        "edges": edges,
        "vertices": [],
        "bodies": bodies,
        "danglingRefs": [],
    }
    output_dir.mkdir(parents=True, exist_ok=True)
    path = output_dir / "topology_index.json"
    path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return payload
