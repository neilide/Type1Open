import type { TopologyPick } from "../controllers/topologyPickController";

export interface FaceTriangleMapFace {
  id: string;
  kind: string;
  normal?: number[];
  centroid?: number[];
  triangleRange?: [number, number];
  logicalGroupId?: string | null;
  axisOrigin?: number[];
  axisDir?: number[];
  radius?: number;
}

export interface FaceTriangleMapLogicalGroup {
  id: string;
  kind: string;
  faceIndices: number[];
}

export interface FaceTriangleMap {
  schemaVersion: string;
  partId: string;
  triangleCount: number;
  triangleFaceIds: number[];
  faces: FaceTriangleMapFace[];
  logicalGroups?: FaceTriangleMapLogicalGroup[];
}

export async function loadFaceTriangleMap(
  artifactRoot: string,
  meshRevision = 0
): Promise<FaceTriangleMap | null> {
  const normalized = artifactRoot.replace(/\\/g, "/").replace(/^\/+/, "").replace(/\/$/, "");
  const cacheBust = meshRevision > 0 ? `?v=${meshRevision}` : "";
  const url = `/tf-artifacts/${normalized}/face_triangle_map.json${cacheBust}`;
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    return (await response.json()) as FaceTriangleMap;
  } catch {
    return null;
  }
}

export function isStrictFaceMap(map: FaceTriangleMap | null | undefined): boolean {
  return map?.schemaVersion === "2.0" && Array.isArray(map.triangleFaceIds) && map.triangleFaceIds.length > 0;
}

export function faceIndexForTriangle(map: FaceTriangleMap, triangleIndex: number): number | null {
  if (triangleIndex < 0 || triangleIndex >= map.triangleFaceIds.length) return null;
  return map.triangleFaceIds[triangleIndex];
}

export function faceIdForTriangle(map: FaceTriangleMap, triangleIndex: number): string | null {
  const faceIndex = faceIndexForTriangle(map, triangleIndex);
  if (faceIndex == null) return null;
  const face = map.faces[faceIndex];
  return face?.id ?? `face_${faceIndex}`;
}

export function strictPickIdForTriangle(map: FaceTriangleMap, triangleIndex: number): string | null {
  const faceIndex = faceIndexForTriangle(map, triangleIndex);
  if (faceIndex == null) return null;
  const face = map.faces[faceIndex];
  if (!face) return null;
  return face.logicalGroupId ?? face.id;
}

export function faceRecordFromMap(map: FaceTriangleMap, faceId: string): FaceTriangleMapFace | null {
  return map.faces.find((face) => face.id === faceId) ?? null;
}

export function logicalGroupForPickId(
  map: FaceTriangleMap,
  pickId: string
): FaceTriangleMapLogicalGroup | null {
  return map.logicalGroups?.find((group) => group.id === pickId) ?? null;
}

export function triangleIndicesForFaceId(map: FaceTriangleMap, faceId: string): number[] {
  const faceIndex = map.faces.findIndex((face) => face.id === faceId);
  if (faceIndex < 0) return [];
  const indices: number[] = [];
  for (let tri = 0; tri < map.triangleFaceIds.length; tri += 1) {
    if (map.triangleFaceIds[tri] === faceIndex) indices.push(tri);
  }
  return indices;
}

export function triangleIndicesForPickId(map: FaceTriangleMap, pickId: string): number[] {
  const group = logicalGroupForPickId(map, pickId);
  if (group) {
    const indices: number[] = [];
    for (let tri = 0; tri < map.triangleFaceIds.length; tri += 1) {
      if (group.faceIndices.includes(map.triangleFaceIds[tri])) indices.push(tri);
    }
    return indices;
  }
  return triangleIndicesForFaceId(map, pickId);
}

export function pickFromStrictMap(
  map: FaceTriangleMap,
  triangleIndex: number,
  meshUuid: string
): TopologyPick | null {
  const pickId = strictPickIdForTriangle(map, triangleIndex);
  if (!pickId) return null;
  const group = logicalGroupForPickId(map, pickId);
  const face = faceRecordFromMap(map, pickId);
  return {
    id: pickId,
    kind: "face",
    label: group?.kind === "cylindrical" ? "Cylindrical Face" : pickId,
    meshUuid,
    faceIndex: triangleIndex,
  };
}
