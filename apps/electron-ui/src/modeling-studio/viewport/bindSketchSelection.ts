import * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { SketchPointer } from "../controllers/sketchCommandController";
import type { SketchRecord } from "../controllers/sketchModeController";
import { isSketchPointerTool, isSketchConstrainTool } from "../controllers/sketchModeController";
import type { SketchGeometryLayer } from "./sketchGeometryIsland";
import { raycastSketchPlaneUv, type SketchPlaneFrame } from "./sketchPlaneFrame";
import {
  allHandlesForSketch,
  entitiesInBox,
  pickEntityAtPoint,
  pickHandleAtPoint,
} from "../sketch/sketchSelectionController";
import {
  collectSnapTargets,
  snapPointerToTargets,
} from "../sketch/sketchInferenceEngine";
import { getSnapToleranceMm } from "../sketch/sketchUnits";
import type { SketchHandleDef, SnapTarget } from "../sketch/types";

export interface SketchSelectionBindings {
  getSketchEditing: () => boolean;
  getActiveToolId: () => string | null;
  getActiveSketch: () => SketchRecord | null;
  getSelectedEntityIds: () => string[];
  getSnapEnabled: () => boolean;
  getGridSnapMm: () => number;
  onSelectEntities: (ids: string[], additive: boolean) => void;
  onClearSelection: () => void;
  onHandleDragStart: (handle: SketchHandleDef) => void;
  onHandleDrag: (handle: SketchHandleDef, point: SketchPointer) => void;
  onHandleDragEnd: () => void;
  onSnap: (snap: SnapTarget | null) => void;
  resolveFrame: () => SketchPlaneFrame;
}

export function bindSketchSelection(options: {
  canvas: HTMLCanvasElement;
  camera: THREE.Camera;
  controls: OrbitControls;
  sketchLayer: SketchGeometryLayer;
  bindings: SketchSelectionBindings;
}): () => void {
  const { canvas, camera, controls, sketchLayer, bindings } = options;
  let boxStart: { x: number; y: number; uv: SketchPointer } | null = null;
  let draggingHandle: SketchHandleDef | null = null;
  let dragPointerId: number | null = null;

  const uvFromEvent = (event: PointerEvent): SketchPointer | null => {
    const frame = bindings.resolveFrame();
    return raycastSketchPlaneUv(camera, event.clientX, event.clientY, canvas, sketchLayer.pickMesh, frame);
  };

  const snapPoint = (raw: SketchPointer): SketchPointer => {
    const sketch = bindings.getActiveSketch();
    const gridSnapMm = bindings.getGridSnapMm();
    const targets = collectSnapTargets(sketch, { snapEnabled: bindings.getSnapEnabled() });
    const { point, snap } = snapPointerToTargets(raw, targets, {
      snapEnabled: bindings.getSnapEnabled(),
      gridSnapMm,
      toleranceMm: getSnapToleranceMm(gridSnapMm),
    });
    bindings.onSnap(snap);
    return point;
  };

  const onPointerDown = (event: PointerEvent): void => {
    if (event.target !== canvas) return;
    if (!bindings.getSketchEditing()) return;
    if (isSketchPointerTool(bindings.getActiveToolId())) return;
    if (isSketchConstrainTool(bindings.getActiveToolId())) return;
    if (event.button !== 0) return;

    const raw = uvFromEvent(event);
    if (!raw) return;

    event.preventDefault();
    event.stopImmediatePropagation();

    const point = snapPoint(raw);
    const sketch = bindings.getActiveSketch();
    const handles = allHandlesForSketch(sketch, bindings.getSelectedEntityIds());
    const handle = pickHandleAtPoint(handles, point);
    if (handle) {
      draggingHandle = handle;
      dragPointerId = event.pointerId;
      controls.enabled = false;
      bindings.onHandleDragStart(handle);
      return;
    }

    const entityId = pickEntityAtPoint(sketch, point);
    if (entityId) {
      bindings.onSelectEntities([entityId], event.shiftKey);
      return;
    }

    boxStart = { x: event.clientX, y: event.clientY, uv: point };
    dragPointerId = event.pointerId;
    controls.enabled = false;
  };

  const onPointerMove = (event: PointerEvent): void => {
    if (draggingHandle && event.pointerId === dragPointerId) {
      const raw = uvFromEvent(event);
      if (!raw) return;
      const point = snapPoint(raw);
      bindings.onHandleDrag(draggingHandle, point);
      return;
    }

    if (boxStart && event.pointerId === dragPointerId) {
      // box select in progress — visual handled by overlay
    }
  };

  const finishBoxSelect = (event: PointerEvent): void => {
    if (!boxStart) return;
    const endRaw = uvFromEvent(event);
    if (!endRaw) {
      bindings.onClearSelection();
      return;
    }
    const end = snapPoint(endRaw);
    const crossing = event.clientX < boxStart.x;
    const minX = Math.min(boxStart.uv.x, end.x);
    const maxX = Math.max(boxStart.uv.x, end.x);
    const minY = Math.min(boxStart.uv.y, end.y);
    const maxY = Math.max(boxStart.uv.y, end.y);
    const ids = entitiesInBox(bindings.getActiveSketch(), minX, minY, maxX, maxY, crossing);
    if (ids.length) bindings.onSelectEntities(ids, event.shiftKey);
    else if (!crossing) bindings.onClearSelection();
  };

  const onPointerUp = (event: PointerEvent): void => {
    if (event.pointerId !== dragPointerId) return;
    if (draggingHandle) {
      bindings.onHandleDragEnd();
      draggingHandle = null;
    } else if (boxStart) {
      finishBoxSelect(event);
      boxStart = null;
    }
    dragPointerId = null;
    controls.enabled = true;
  };

  canvas.addEventListener("pointerdown", onPointerDown, true);
  canvas.addEventListener("pointermove", onPointerMove, true);
  canvas.addEventListener("pointerup", onPointerUp, true);
  canvas.addEventListener("pointercancel", onPointerUp, true);

  return () => {
    canvas.removeEventListener("pointerdown", onPointerDown, true);
    canvas.removeEventListener("pointermove", onPointerMove, true);
    canvas.removeEventListener("pointerup", onPointerUp, true);
    canvas.removeEventListener("pointercancel", onPointerUp, true);
  };
}
