import * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { SketchRecord } from "../controllers/sketchModeController";
import { isSketchConstrainTool } from "../controllers/sketchModeController";
import type { SketchGeometryLayer } from "./sketchGeometryIsland";
import { raycastSketchPlaneUv, type SketchPlaneFrame } from "./sketchPlaneFrame";
import { pickEntityAtPoint } from "../sketch/sketchSelectionController";
import type { PendingDimensionTarget } from "../sketch/sketchConstrainRegistry";

export interface SketchConstrainBindings {
  getSketchEditing: () => boolean;
  getActiveToolId: () => string | null;
  getActiveSketch: () => SketchRecord | null;
  getSelectedEntityIds: () => string[];
  onSelectEntities: (ids: string[], additive: boolean) => void;
  onPendingDimension: (target: PendingDimensionTarget | null) => void;
  onSmartDimensionPick: (entityId: string) => void;
  resolveFrame: () => SketchPlaneFrame;
}

export function bindSketchConstrain(options: {
  canvas: HTMLCanvasElement;
  camera: THREE.Camera;
  controls: OrbitControls;
  sketchLayer: SketchGeometryLayer;
  bindings: SketchConstrainBindings;
}): () => void {
  const { canvas, camera, sketchLayer, bindings } = options;

  const onPointerDown = (event: PointerEvent): void => {
    if (event.target !== canvas) return;
    if (!bindings.getSketchEditing()) return;
    const toolId = bindings.getActiveToolId();
    if (!isSketchConstrainTool(toolId)) return;
    if (event.button !== 0) return;

    const frame = bindings.resolveFrame();
    const raw = raycastSketchPlaneUv(camera, event.clientX, event.clientY, canvas, sketchLayer.pickMesh, frame);
    if (!raw) return;

    event.preventDefault();
    event.stopImmediatePropagation();

    const sketch = bindings.getActiveSketch();
    if (!sketch) return;

    const entityId = pickEntityAtPoint(sketch, raw);
    if (!entityId) return;

    if (toolId === "sketch.smart_dimension") {
      bindings.onSmartDimensionPick(entityId);
      return;
    }

    if (toolId === "sketch.relations") {
      const selected = bindings.getSelectedEntityIds();
      if (selected.includes(entityId)) return;
      if (selected.length === 0) {
        bindings.onSelectEntities([entityId], false);
      } else if (selected.length === 1) {
        bindings.onSelectEntities([selected[0], entityId], false);
      } else {
        bindings.onSelectEntities([entityId], false);
      }
    }
  };

  canvas.addEventListener("pointerdown", onPointerDown, true);
  return () => canvas.removeEventListener("pointerdown", onPointerDown, true);
}
