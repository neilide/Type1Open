import * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { SketchPointer } from "../controllers/sketchCommandController";
import type { SketchRecord } from "../controllers/sketchModeController";
import { isSketchPointerTool } from "../controllers/sketchModeController";
import type { SketchGeometryLayer } from "./sketchGeometryIsland";
import {
  raycastSketchPlaneUv,
  resolvePlaneIdFromSketch,
  type SketchPlaneFrame,
} from "./sketchPlaneFrame";
import { pickEntityAtPoint } from "../sketch/sketchSelectionController";
import {
  clicksToCommit,
  getToolDef,
  resolveToolVariant,
  shouldChainAfterCommit,
} from "../sketch/sketchToolRegistry";
import {
  collectSnapTargets,
  inferHorizontalVertical,
  snapPointerToTargets,
} from "../sketch/sketchInferenceEngine";
import { getSnapToleranceMm } from "../sketch/sketchUnits";
import type { SnapTarget } from "../sketch/types";

export interface SketchPointerBindings {
  getSketchEditing: () => boolean;
  getActiveToolId: () => string | null;
  getActiveToolVariant: () => string | null;
  getToolVariants: () => Record<string, string>;
  getActiveSketch: () => SketchRecord | null;
  getActivePlaneId: () => string | null;
  getSnapEnabled: () => boolean;
  getGridSnapMm: () => number;
  getDraftPoints: () => SketchPointer[];
  setDraftPoints: (points: SketchPointer[]) => void;
  setCursorUv: (point: SketchPointer | null) => void;
  onDraftUpdate: (draft: SketchPointer[], cursor: SketchPointer | null, toolId: string | null, variant: string | null) => void;
  onCommit: (points: SketchPointer[], toolId: string | null, variant: string | null) => void;
  onInference: (glyph: string | null) => void;
  onSnap: (snap: SnapTarget | null) => void;
  onHoverEntity?: (entityId: string | null, frame: SketchPlaneFrame, sketch: SketchRecord | null) => void;
  resolveFrame: () => SketchPlaneFrame;
}

function applySnap(
  raw: SketchPointer,
  sketch: SketchRecord | null,
  snapEnabled: boolean,
  gridSnapMm: number
): { point: SketchPointer; snap: SnapTarget | null } {
  const targets = collectSnapTargets(sketch, { snapEnabled });
  return snapPointerToTargets(raw, targets, {
    snapEnabled,
    gridSnapMm,
    toleranceMm: getSnapToleranceMm(gridSnapMm),
  });
}

export function bindSketchPointer(options: {
  canvas: HTMLCanvasElement;
  camera: THREE.Camera;
  controls: OrbitControls;
  sketchLayer: SketchGeometryLayer;
  bindings: SketchPointerBindings;
}): () => void {
  const { canvas, camera, controls, sketchLayer, bindings } = options;

  const processPoint = (raw: SketchPointer): SketchPointer => {
    const sketch = bindings.getActiveSketch();
    const { point, snap } = applySnap(raw, sketch, bindings.getSnapEnabled(), bindings.getGridSnapMm());
    bindings.onSnap(snap);
    return point;
  };

  let draftRafId: number | null = null;
  let pendingDraft:
    | {
        draft: SketchPointer[];
        point: SketchPointer;
        toolId: string | null;
        variant: string | null;
        frame: SketchPlaneFrame;
        raw: SketchPointer;
        inference: string | null;
      }
    | null = null;

  const flushDraftUpdate = (): void => {
    draftRafId = null;
    if (!pendingDraft) return;
    const payload = pendingDraft;
    pendingDraft = null;
    bindings.onDraftUpdate(payload.draft, payload.point, payload.toolId, payload.variant);
    bindings.onHoverEntity?.(
      pickEntityAtPoint(bindings.getActiveSketch(), payload.raw, 10),
      payload.frame,
      bindings.getActiveSketch()
    );
    bindings.onInference(payload.inference);
  };

  const scheduleDraftUpdate = (
    draft: SketchPointer[],
    point: SketchPointer,
    toolId: string | null,
    variant: string | null,
    frame: SketchPlaneFrame,
    raw: SketchPointer,
    inference: string | null
  ): void => {
    pendingDraft = { draft, point, toolId, variant, frame, raw, inference };
    if (draftRafId == null) {
      draftRafId = requestAnimationFrame(flushDraftUpdate);
    }
  };

  const onPointerDown = (event: PointerEvent): void => {
    if (event.target !== canvas) return;
    if (!bindings.getSketchEditing()) return;
    const toolId = bindings.getActiveToolId();
    if (!isSketchPointerTool(toolId)) return;
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey) return;

    const frame = bindings.resolveFrame();
    const raw = raycastSketchPlaneUv(camera, event.clientX, event.clientY, canvas, sketchLayer.pickMesh, frame);
    if (!raw) return;

    event.preventDefault();
    event.stopImmediatePropagation();

    const point = processPoint(raw);
    const tool = toolId!;
    const variant = bindings.getActiveToolVariant() ?? resolveToolVariant(tool, bindings.getToolVariants());
    const def = getToolDef(tool);

    if (def?.isOneShot) {
      bindings.onCommit([point], tool, variant);
      bindings.setDraftPoints([]);
      bindings.setCursorUv(null);
      bindings.onDraftUpdate([], null, tool, variant);
      bindings.onInference(null);
      return;
    }

    if (tool === "sketch.spline") {
      const next = [...bindings.getDraftPoints(), point];
      bindings.setDraftPoints(next);
      bindings.onDraftUpdate(next, null, tool, variant);
      return;
    }

    const needed = clicksToCommit(tool, variant);
    const draft = bindings.getDraftPoints();

    if (draft.length + 1 < needed) {
      const next = [...draft, point];
      bindings.setDraftPoints(next);
      bindings.onDraftUpdate(next, point, tool, variant);
      bindings.onInference("coincident");
      return;
    }

    const commitPoints = [...draft, point];
    bindings.onCommit(commitPoints, tool, variant);
    if (shouldChainAfterCommit(tool)) {
      bindings.setDraftPoints([point]);
      bindings.onDraftUpdate([point], point, tool, variant);
    } else {
      bindings.setDraftPoints([]);
      bindings.setCursorUv(null);
      bindings.onDraftUpdate([], null, tool, variant);
    }
    bindings.onInference(null);
  };

  const onPointerMove = (event: PointerEvent): void => {
    if (!bindings.getSketchEditing()) return;
    if (!isSketchPointerTool(bindings.getActiveToolId())) return;

    const frame = bindings.resolveFrame();
    const raw = raycastSketchPlaneUv(camera, event.clientX, event.clientY, canvas, sketchLayer.pickMesh, frame);
    if (!raw) return;

    const point = processPoint(raw);
    const toolId = bindings.getActiveToolId();
    const variant = bindings.getActiveToolVariant() ?? resolveToolVariant(toolId ?? "", bindings.getToolVariants());
    bindings.setCursorUv(point);

    const draft = bindings.getDraftPoints();
    let inference: string | null = null;
    if (draft.length >= 1) {
      const from = draft[draft.length - 1];
      inference = inferHorizontalVertical(from, point);
    }

    scheduleDraftUpdate(draft, point, toolId, variant, frame, raw, inference);
  };

  const onDoubleClick = (event: MouseEvent): void => {
    if (!bindings.getSketchEditing()) return;
    if (bindings.getActiveToolId() !== "sketch.spline") return;
    const draft = bindings.getDraftPoints();
    if (draft.length < 2) return;
    event.preventDefault();
    const variant = bindings.getActiveToolVariant() ?? "standard";
    bindings.onCommit(draft, "sketch.spline", variant);
    bindings.setDraftPoints([]);
    bindings.setCursorUv(null);
    bindings.onDraftUpdate([], null, "sketch.spline", variant);
  };

  canvas.addEventListener("pointerdown", onPointerDown, true);
  canvas.addEventListener("pointermove", onPointerMove, true);
  canvas.addEventListener("dblclick", onDoubleClick, true);

  return () => {
    if (draftRafId != null) {
      cancelAnimationFrame(draftRafId);
      draftRafId = null;
    }
    pendingDraft = null;
    canvas.removeEventListener("pointerdown", onPointerDown, true);
    canvas.removeEventListener("pointermove", onPointerMove, true);
    canvas.removeEventListener("dblclick", onDoubleClick, true);
  };
}
