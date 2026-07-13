from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any


@dataclass
class FeatureGraph:
    nodes: dict[str, dict[str, Any]] = field(default_factory=dict)
    parents: dict[str, list[str]] = field(default_factory=dict)
    children: dict[str, list[str]] = field(default_factory=dict)

    def parents_of(self, feature_id: str) -> list[str]:
        return self.parents.get(feature_id, [])

    def children_of(self, feature_id: str) -> list[str]:
        return self.children.get(feature_id, [])


def _refs_from_feature(feature: dict[str, Any]) -> list[str]:
    refs: list[str] = []
    for key in ("profileRef", "pathRef", "axisRef", "faceRef", "edgeRef", "targetRef", "toolRef", "targetOpId", "absorbedSketchId"):
        val = feature.get(key)
        if val:
            refs.append(str(val))
    for key in ("profileRefs", "guideRefs", "parentRefs", "bodyScope"):
        for item in feature.get(key) or []:
            refs.append(str(item))
    return refs


def build_feature_graph(document: dict[str, Any]) -> FeatureGraph:
    graph = FeatureGraph()
    operations = document.get("operations") or document.get("features") or []
    sketch_ids = {str(s.get("id")) for s in document.get("sketches") or []}
    for index, feature in enumerate(operations):
        fid = str(feature.get("id", f"feature_{index}"))
        graph.nodes[fid] = feature
        graph.parents.setdefault(fid, [])
        graph.children.setdefault(fid, [])
        for ref in _refs_from_feature(feature):
            if ref == fid:
                continue
            graph.parents[fid].append(ref)
            graph.children.setdefault(ref, []).append(fid)
        if feature.get("absorbedSketchId"):
            sid = str(feature["absorbedSketchId"])
            if sid in sketch_ids:
                graph.parents[fid].append(sid)
                graph.children.setdefault(sid, []).append(fid)
    return graph
