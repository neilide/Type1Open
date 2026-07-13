import type { DefaultPlaneId } from "../controllers/referenceGeometryController";
import type { SketchModeContext } from "../controllers/sketchModeController";
import { isSketchEditingMode, isSketchPointerTool } from "../controllers/sketchModeController";
import { raycastReferencePlaneId } from "./offsetPlaneDragController";
import { REFERENCE_PLANE_DEFINITIONS } from "./referenceGeometryIsland";
import type { StudioMount } from "./viewportTypes";

export interface ViewportPlanePickBindings {
  getSketchContext: () => SketchModeContext | undefined;
  getActiveToolId: () => string | null | undefined;
  getEmptyHomeView: () => boolean;
  getViewportPlanesPickable: () => boolean;
  onPlanePickSelect: (planeId: DefaultPlaneId) => void;
}

export function bindViewportPlanePick(options: {
  mount: StudioMount;
  bindings: ViewportPlanePickBindings;
}): () => void {
  const { mount, bindings } = options;
  const { camera, renderer, refLayer } = mount;

  const onPlanePointerDown = (event: PointerEvent): void => {
    const ctx = bindings.getSketchContext();
    const inPlanePick = ctx?.mode === "planePick";
    if (inPlanePick && !bindings.getEmptyHomeView()) return;
    if (!bindings.getViewportPlanesPickable()) return;
    if (event.button !== 0 || event.ctrlKey || event.metaKey) return;
    if (event.target !== renderer.domElement) return;
    if (ctx && isSketchEditingMode(ctx.mode) && isSketchPointerTool(bindings.getActiveToolId())) return;
    const id = raycastReferencePlaneId(camera, event.clientX, event.clientY, renderer.domElement, refLayer.pickMeshes);
    if (!id || !(id in REFERENCE_PLANE_DEFINITIONS)) return;
    bindings.onPlanePickSelect(id as DefaultPlaneId);
    event.preventDefault();
    event.stopPropagation();
  };

  renderer.domElement.addEventListener("pointerdown", onPlanePointerDown, true);

  return () => {
    renderer.domElement.removeEventListener("pointerdown", onPlanePointerDown, true);
  };
}
