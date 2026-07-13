import * as THREE from "three";
import type { TopologyPick } from "../controllers/topologyPickController";
import { SELECTED_SKETCH_COLOR } from "./sketchGeometryIsland";
import { findMeshByUuid } from "./meshFaceFrame";
import { expandCirclePointsRadially, resolveEdgeCurveByIndex } from "./partSmoothEdgesIsland";

/** Match the display-edge in-plane lift so a selected coplanar cap circle isn't hidden by the face. */
const HIGHLIGHT_CIRCLE_RADIAL_OFFSET_MM = 0.1;

export interface PartEdgeHighlightLayer {
  root: THREE.Group;
}

const HIGHLIGHT_COLOR = SELECTED_SKETCH_COLOR;

export function createPartEdgeHighlightLayer(): PartEdgeHighlightLayer {
  const root = new THREE.Group();
  root.name = "part_edge_highlight";
  return { root };
}

function disposeHighlight(group: THREE.Group): void {
  for (const child of [...group.children]) {
    if (child instanceof THREE.Line || child instanceof THREE.LineLoop) {
      child.geometry.dispose();
      if (child.material instanceof THREE.Material) child.material.dispose();
    }
    group.remove(child);
  }
}

function parseSegmentIndex(edgePick: TopologyPick): number | null {
  const segmentMatch = edgePick.id.match(/_(\d+)$/);
  if (!segmentMatch) return null;
  const segmentIndex = Number(segmentMatch[1]);
  return Number.isFinite(segmentIndex) ? segmentIndex : null;
}

function addVectorHighlight(
  group: THREE.Group,
  points: THREE.Vector3[],
  closed = false
): void {
  if (points.length < 2) return;

  const vectorLine = closed
    ? new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(points),
        new THREE.LineBasicMaterial({
          color: HIGHLIGHT_COLOR,
          depthTest: true,
          transparent: true,
          opacity: 0.98,
        })
      )
    : new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(points),
        new THREE.LineBasicMaterial({
          color: HIGHLIGHT_COLOR,
          depthTest: true,
          transparent: true,
          opacity: 0.98,
        })
      );
  vectorLine.renderOrder = 32;
  group.add(vectorLine);
}

export function updatePartEdgeHighlightLayer(
  layer: PartEdgeHighlightLayer,
  options: {
    visible: boolean;
    partMeshRoot: THREE.Object3D | null;
    edgePick: TopologyPick | null;
    resolution?: { width: number; height: number };
  }
): void {
  disposeHighlight(layer.root);
  if (!options.visible || !options.partMeshRoot || !options.edgePick || options.edgePick.kind !== "edge") {
    layer.root.visible = false;
    return;
  }

  const meshUuid = options.edgePick.meshUuid;
  const segmentIndex = parseSegmentIndex(options.edgePick);
  if (!meshUuid || segmentIndex == null) {
    layer.root.visible = false;
    return;
  }

  const mesh = findMeshByUuid(options.partMeshRoot, meshUuid);
  if (!mesh) {
    layer.root.visible = false;
    return;
  }

  const curve = resolveEdgeCurveByIndex(mesh, segmentIndex);
  if (!curve || curve.points.length < 2) {
    layer.root.visible = false;
    return;
  }

  const highlightPoints =
    curve.kind === "circle" && curve.center
      ? expandCirclePointsRadially(curve.points, curve.center, HIGHLIGHT_CIRCLE_RADIAL_OFFSET_MM)
      : curve.points;
  addVectorHighlight(layer.root, highlightPoints, curve.kind === "circle");

  layer.root.visible = layer.root.children.length > 0;
  layer.root.userData.testId = "part-edge-highlight";
}
