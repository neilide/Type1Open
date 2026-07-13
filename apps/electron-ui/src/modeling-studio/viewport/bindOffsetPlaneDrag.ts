import * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { DefaultPlaneId } from "../controllers/referenceGeometryController";
import { REFERENCE_PLANE_DEFINITIONS } from "./referenceGeometryIsland";
import { estimateOffsetMmFromPointerDrag, raycastReferencePlaneId } from "./offsetPlaneDragController";
import type { ReferenceGeometryLayer } from "./referenceGeometryIsland";

export interface OffsetPlaneDragCallbacks {
  onStart: (planeId: DefaultPlaneId) => void;
  onMove: (planeId: DefaultPlaneId, offsetMm: number) => void;
  onEnd: (planeId: DefaultPlaneId) => void;
}

export interface OffsetPlaneDragBindings {
  getSelectedPlaneId: () => DefaultPlaneId | null;
  getDefaultPlanesPickable: () => boolean;
}

interface ActiveDrag {
  planeId: DefaultPlaneId;
  start: { x: number; y: number };
  pointerId: number;
}

function isDefaultPlaneId(id: string | null | undefined): id is DefaultPlaneId {
  return id != null && id in REFERENCE_PLANE_DEFINITIONS;
}

function isOffsetModifier(event: MouseEvent | PointerEvent): boolean {
  return event.ctrlKey || event.metaKey;
}

function isWithinElement(clientX: number, clientY: number, element: HTMLElement): boolean {
  const rect = element.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return false;
  return clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom;
}

function isPointerInViewport(
  event: PointerEvent,
  canvas: HTMLCanvasElement,
  viewportHost: HTMLElement
): boolean {
  if (canvas.contains(event.target as Node)) return true;
  if (viewportHost.contains(event.target as Node)) return true;
  return isWithinElement(event.clientX, event.clientY, viewportHost) || isWithinElement(event.clientX, event.clientY, canvas);
}

function resolveOffsetPlaneTarget(
  camera: THREE.Camera,
  clientX: number,
  clientY: number,
  canvas: HTMLElement,
  pickMeshes: THREE.Object3D[],
  selectedPlaneId: DefaultPlaneId | null
): DefaultPlaneId | null {
  if (!isWithinElement(clientX, clientY, canvas)) return null;
  // Prefer the active tree selection so ctrl+drag offsets that plane (not whatever the ray hits).
  if (selectedPlaneId) return selectedPlaneId;
  const hit = raycastReferencePlaneId(camera, clientX, clientY, canvas, pickMeshes);
  if (isDefaultPlaneId(hit)) return hit;
  return null;
}

function suspendOrbitNavigation(controls: OrbitControls): void {
  controls.enabled = false;
  controls.enablePan = false;
  controls.enableRotate = false;
}

function restoreOrbitNavigation(controls: OrbitControls): void {
  controls.enabled = true;
  controls.enablePan = true;
  controls.enableRotate = true;
}

/**
 * Bind Ctrl/Cmd+drag offset-plane gestures on the viewport canvas.
 * Must preempt OrbitControls (left+ctrl = pan in three.js r175).
 */
export function bindOffsetPlaneDrag(options: {
  canvas: HTMLCanvasElement;
  viewportHost: HTMLElement;
  camera: THREE.Camera;
  controls: OrbitControls;
  refLayer: ReferenceGeometryLayer;
  bindings: OffsetPlaneDragBindings;
  callbacks: OffsetPlaneDragCallbacks;
}): () => void {
  const { canvas, viewportHost, camera, controls, refLayer, bindings, callbacks } = options;
  let activeDrag: ActiveDrag | null = null;
  let ctrlHeld = false;

  const beginDrag = (event: PointerEvent, planeId: DefaultPlaneId): void => {
    activeDrag = {
      planeId,
      start: { x: event.clientX, y: event.clientY },
      pointerId: event.pointerId,
    };
    suspendOrbitNavigation(controls);
    canvas.setPointerCapture(event.pointerId);
    callbacks.onStart(planeId);
    event.preventDefault();
    event.stopImmediatePropagation();
  };

  const onWindowPointerDownCapture = (event: PointerEvent): void => {
    if (event.button !== 0) return;
    if (!isOffsetModifier(event)) return;
    if (!bindings.getDefaultPlanesPickable()) return;
    if (!isPointerInViewport(event, canvas, viewportHost)) return;

    const planeId = resolveOffsetPlaneTarget(
      camera,
      event.clientX,
      event.clientY,
      canvas,
      refLayer.pickMeshes,
      bindings.getSelectedPlaneId()
    );
    if (!planeId) return;

    beginDrag(event, planeId);
  };

  const onPointerMove = (event: PointerEvent): void => {
    if (!activeDrag || event.pointerId !== activeDrag.pointerId) return;
    const def = REFERENCE_PLANE_DEFINITIONS[activeDrag.planeId];
    const offsetMm = estimateOffsetMmFromPointerDrag(
      camera,
      def,
      activeDrag.start,
      { x: event.clientX, y: event.clientY },
      canvas
    );
    callbacks.onMove(activeDrag.planeId, offsetMm);
    event.preventDefault();
    event.stopImmediatePropagation();
  };

  const endDrag = (event: PointerEvent): void => {
    if (!activeDrag || event.pointerId !== activeDrag.pointerId) return;
    const planeId = activeDrag.planeId;
    activeDrag = null;
    if (canvas.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }
    if (!ctrlHeld) {
      restoreOrbitNavigation(controls);
    } else {
      suspendOrbitNavigation(controls);
    }
    callbacks.onEnd(planeId);
    event.preventDefault();
    event.stopImmediatePropagation();
  };

  const onKeyDown = (event: KeyboardEvent): void => {
    if (!(event.ctrlKey || event.metaKey)) return;
    ctrlHeld = true;
    if (bindings.getDefaultPlanesPickable() && bindings.getSelectedPlaneId()) {
      controls.enablePan = false;
      controls.enableRotate = false;
    }
  };

  const onKeyUp = (event: KeyboardEvent): void => {
    ctrlHeld = event.ctrlKey || event.metaKey;
    if (!activeDrag && !ctrlHeld) {
      restoreOrbitNavigation(controls);
    }
  };

  window.addEventListener("pointerdown", onWindowPointerDownCapture, true);
  window.addEventListener("pointermove", onPointerMove, true);
  window.addEventListener("pointerup", endDrag, true);
  window.addEventListener("pointercancel", endDrag, true);
  window.addEventListener("keydown", onKeyDown, true);
  window.addEventListener("keyup", onKeyUp, true);

  return () => {
    window.removeEventListener("pointerdown", onWindowPointerDownCapture, true);
    window.removeEventListener("pointermove", onPointerMove, true);
    window.removeEventListener("pointerup", endDrag, true);
    window.removeEventListener("pointercancel", endDrag, true);
    window.removeEventListener("keydown", onKeyDown, true);
    window.removeEventListener("keyup", onKeyUp, true);
    activeDrag = null;
    restoreOrbitNavigation(controls);
  };
}
