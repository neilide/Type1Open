import * as THREE from "three";
import type { TopologyPick } from "../controllers/topologyPickController";
import type { LogicalEdgeCurve } from "./partEdgeRegionIsland";
import {
  isStrictFaceMap,
  triangleIndicesForPickId,
  type FaceTriangleMap,
} from "./partFaceStrictMap";

export function formatMeasureMm(valueMm: number): string {
  if (!Number.isFinite(valueMm)) return "—";
  const abs = Math.abs(valueMm);
  const decimals = abs >= 100 ? 1 : 2;
  return Number(valueMm.toFixed(decimals)).toString();
}

export function measureLogicalEdgeCurve(curve: LogicalEdgeCurve): string | null {
  if (curve.kind === "circle" && curve.radius != null && curve.radius > 0) {
    return `Diameter: ${formatMeasureMm(curve.radius * 2)} mm`;
  }

  if (curve.points.length < 2) return null;

  if (curve.kind === "line") {
    const length = curve.points[0].distanceTo(curve.points[curve.points.length - 1]);
    return `Length: ${formatMeasureMm(length)} mm`;
  }

  let length = 0;
  for (let i = 1; i < curve.points.length; i += 1) {
    length += curve.points[i - 1].distanceTo(curve.points[i]);
  }
  if (curve.kind === "circle") {
    return `Diameter: ${formatMeasureMm(length / Math.PI)} mm`;
  }
  return `Length: ${formatMeasureMm(length)} mm`;
}

function triangleWorldVertices(
  mesh: THREE.Mesh,
  triangleIndex: number
): [THREE.Vector3, THREE.Vector3, THREE.Vector3] | null {
  const geometry = mesh.geometry;
  const position = geometry.attributes.position as THREE.BufferAttribute | undefined;
  const index = geometry.index;
  if (!position) return null;

  const readVertex = (vertexIndex: number): THREE.Vector3 => {
    const local = new THREE.Vector3(position.getX(vertexIndex), position.getY(vertexIndex), position.getZ(vertexIndex));
    return local.applyMatrix4(mesh.matrixWorld);
  };

  if (index) {
    const base = triangleIndex * 3;
    if (base + 2 >= index.count) return null;
    return [readVertex(index.getX(base)), readVertex(index.getX(base + 1)), readVertex(index.getX(base + 2))];
  }

  const base = triangleIndex * 3;
  if (base + 2 >= position.count) return null;
  return [readVertex(base), readVertex(base + 1), readVertex(base + 2)];
}

function triangleArea(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3): number {
  return a.clone().sub(b).cross(a.clone().sub(c)).length() * 0.5;
}

export function measureFaceAreaMm(mesh: THREE.Mesh, triangleIndices: number[]): number {
  let area = 0;
  for (const triangleIndex of triangleIndices) {
    const vertices = triangleWorldVertices(mesh, triangleIndex);
    if (!vertices) continue;
    area += triangleArea(...vertices);
  }
  return area;
}

export function measureFacePick(
  mesh: THREE.Mesh,
  pick: TopologyPick,
  faceTriangleMap: FaceTriangleMap | null
): string | null {
  if (pick.kind !== "face") return null;

  if (faceTriangleMap && isStrictFaceMap(faceTriangleMap)) {
    const triangleIndices = triangleIndicesForPickId(faceTriangleMap, pick.id);
    if (triangleIndices.length) {
      const area = measureFaceAreaMm(mesh, triangleIndices);
      if (area > 0) return `Area: ${formatMeasureMm(area)} mm²`;
    }
  }

  if (pick.faceIndex != null) {
    const area = measureFaceAreaMm(mesh, [pick.faceIndex]);
    if (area > 0) return `Area: ${formatMeasureMm(area)} mm²`;
  }

  return null;
}

export function measureEdgeFromIndex(
  topologyIndex: Record<string, unknown> | null,
  pick: TopologyPick
): string | null {
  if (pick.kind !== "edge" || !topologyIndex) return null;
  const edges = (topologyIndex.edges as Array<Record<string, unknown>>) ?? [];
  const edge = edges.find((entry) => String(entry.id) === pick.id);
  const lengthMm = edge?.lengthMm;
  if (typeof lengthMm !== "number" || lengthMm <= 0) return null;
  return `Length: ${formatMeasureMm(lengthMm)} mm`;
}

export function resolveSelectionMeasureLabel(
  pick: TopologyPick | null | undefined,
  topologyIndex: Record<string, unknown> | null
): string | null {
  if (!pick || pick.kind === "vertex" || pick.kind === "body") return null;
  if (pick.selectionMeasure) return pick.selectionMeasure;
  if (pick.kind === "edge") return measureEdgeFromIndex(topologyIndex, pick);
  return null;
}
