from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any


@dataclass
class BendNode:
    id: str
    angle_deg: float
    radius_mm: float
    direction: str = "up"
    parent_id: str | None = None
    children: list[str] = field(default_factory=list)


@dataclass
class BendGraph:
    nodes: dict[str, BendNode] = field(default_factory=dict)
    root_id: str | None = None


def build_bend_graph(document: dict[str, Any]) -> BendGraph:
    graph = BendGraph()
    sheet = document.get("sheetMetal") or {}
    default_radius = float(sheet.get("bendRadiusMm", 1.0))
    root: str | None = None

    for operation in document.get("operations") or document.get("features") or []:
        op = operation.get("op")
        if op == "sheet_base_flange":
            root = operation["id"]
            graph.nodes[operation["id"]] = BendNode(id=operation["id"], angle_deg=0.0, radius_mm=default_radius)
            graph.root_id = operation["id"]
        elif op in ("sheet_edge_flange", "sheet_bend", "sheet_hem", "sheet_jog"):
            node = BendNode(
                id=operation["id"],
                angle_deg=float(operation.get("angleDeg", 90.0)),
                radius_mm=float(operation.get("radiusMm", default_radius)),
                direction=str(operation.get("direction", "up")),
                parent_id=root,
            )
            if root and root in graph.nodes:
                graph.nodes[root].children.append(operation["id"])
            graph.nodes[operation["id"]] = node

    return graph
