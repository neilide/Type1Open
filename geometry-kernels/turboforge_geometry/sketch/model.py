from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any


@dataclass
class SketchEntity:
    id: str
    kind: str
    data: dict[str, Any]


@dataclass
class SketchRelation:
    id: str
    kind: str
    entity_ids: list[str]
    driving: bool = True


@dataclass
class SketchDimension:
    id: str
    kind: str
    entity_ids: list[str]
    value_mm: float
    driving: bool = True


@dataclass
class SketchDocument:
    id: str
    sketch_type: str
    support: dict[str, Any]
    entities: list[SketchEntity] = field(default_factory=list)
    relations: list[SketchRelation] = field(default_factory=list)
    dimensions: list[SketchDimension] = field(default_factory=list)
    status: str = "under_defined"
    dof_remaining: int = 0

    @classmethod
    def from_dict(cls, payload: dict[str, Any]) -> SketchDocument:
        entities = [
            SketchEntity(id=str(e["id"]), kind=str(e["kind"]), data=e)
            for e in payload.get("entities") or []
        ]
        relations_raw = (payload.get("relations") or []) + (payload.get("constraints") or [])
        relations = [
            SketchRelation(
                id=str(r["id"]),
                kind=str(r["kind"]),
                entity_ids=[str(x) for x in r.get("entityIds") or []],
                driving=bool(r.get("driving", True)),
            )
            for r in relations_raw
        ]
        dimensions = [
            SketchDimension(
                id=str(d["id"]),
                kind=str(d["kind"]),
                entity_ids=[str(x) for x in d.get("entityIds") or []],
                value_mm=float(d.get("valueMm", 0)),
                driving=bool(d.get("driving", True)),
            )
            for d in payload.get("dimensions") or []
        ]
        return cls(
            id=str(payload["id"]),
            sketch_type=str(payload.get("sketchType", "2d")),
            support=dict(payload.get("support") or payload.get("plane") or {}),
            entities=entities,
            relations=relations,
            dimensions=dimensions,
            status=str(payload.get("status", "under_defined")),
            dof_remaining=int(payload.get("dofRemaining", 0)),
        )

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "sketchType": self.sketch_type,
            "support": self.support,
            "entities": [e.data for e in self.entities],
            "relations": [
                {"id": r.id, "kind": r.kind, "entityIds": r.entity_ids, "driving": r.driving}
                for r in self.relations
            ],
            "dimensions": [
                {
                    "id": d.id,
                    "kind": d.kind,
                    "entityIds": d.entity_ids,
                    "valueMm": d.value_mm,
                    "driving": d.driving,
                }
                for d in self.dimensions
            ],
            "status": self.status,
            "dofRemaining": self.dof_remaining,
        }
