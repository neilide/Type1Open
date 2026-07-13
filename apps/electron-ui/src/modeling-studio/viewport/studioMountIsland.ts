import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { DefaultPlaneId } from "../controllers/referenceGeometryController";
import type { SketchPointer } from "../controllers/sketchCommandController";
import type { SketchRecord } from "../controllers/sketchModeController";
import { isSketchEditingMode } from "../controllers/sketchModeController";
import type { TopologyPickContext } from "../controllers/topologyPickController";
import { createStudioLights } from "./GltfSceneIsland";
import { bindOffsetPlaneDrag } from "./bindOffsetPlaneDrag";
import { bindSketchConstrain } from "./bindSketchConstrain";
import { bindSketchPointer } from "./bindSketchPointer";
import { bindSketchSelection } from "./bindSketchSelection";
import { bindViewportPlanePick } from "./bindViewportPlanePick";
import { bindViewportTopologyPick, type TopologyPickDebugState } from "./bindViewportTopologyPick";
import { createFeatureGeometryLayer } from "./featureGeometryIsland";
import { createPartEdgeHighlightLayer } from "./partEdgeHighlightIsland";
import { createPartFaceHighlightLayer } from "./partFaceHighlightIsland";
import { createPartMeshEdgesLayer } from "./partMeshEdgesIsland";
import { createReferenceGeometryLayer, REFERENCE_PLANE_DEFINITIONS } from "./referenceGeometryIsland";
import { createSketchGeometryLayer, updateSketchHoverHighlight } from "./sketchGeometryIsland";
import {
  facePickHintForPlane,
  resolvePlaneIdFromSketch,
  resolveSketchPlaneFrameForSketch,
  type SketchPlaneFrame,
} from "./sketchPlaneFrame";
import type { StudioMount } from "./viewportTypes";

export interface ViewportMountBindings {
  getSelectedNodeId: () => string | null | undefined;
  getViewportPlanesPickable: () => boolean;
  getEmptyHomeView: () => boolean;
  getOffsetDragActive: () => boolean;
  onOffsetPlaneDragStart?: (planeId: DefaultPlaneId, ctrlKey: boolean) => void;
  onOffsetPlaneDragMove?: (planeId: DefaultPlaneId, offsetMm: number) => void;
  onOffsetPlaneDragEnd?: (planeId: DefaultPlaneId) => void;
  onPlanePickSelect?: (planeId: DefaultPlaneId) => void;
  getSketchContext: () => import("../controllers/sketchModeController").SketchModeContext | undefined;
  getActiveSketch: () => SketchRecord | null | undefined;
  getActiveToolId: () => string | null | undefined;
  getGridSnapMm: () => number;
  getDraftPoints: () => SketchPointer[];
  setDraftPoints: (points: SketchPointer[]) => void;
  onSketchDraftUpdate?: (draft: SketchPointer[], cursor: SketchPointer | null, toolId: string | null, variant: string | null) => void;
  onSketchPointerCommit?: (points: SketchPointer[], toolId: string | null, variant?: string | null) => void;
  onSketchInference?: (glyph: string | null) => void;
  onSketchSnap?: (snap: import("../sketch/types").SnapTarget | null) => void;
  onSketchSelectEntities?: (entityIds: string[], additive?: boolean) => void;
  onSketchClearSelection?: () => void;
  onSketchHandleDrag?: (entityId: string, handleKind: string, handleId: string, point: SketchPointer) => void;
  onSketchPendingDimension?: (target: import("../sketch/sketchConstrainRegistry").PendingDimensionTarget | null) => void;
  onSketchSmartDimensionPick?: (entityId: string) => void;
  getSketchFrameRef: () => SketchPlaneFrame | null;
  setSketchFrameRef: (frame: SketchPlaneFrame | null) => void;
  getTopologyIndex: () => Record<string, unknown> | null;
  getTopologyContext: () => TopologyPickContext | undefined;
  getPartMeshGroup: () => THREE.Group | null;
  topologyPickBindings: Omit<
    import("./bindViewportTopologyPick").ViewportTopologyPickBindings,
    "getViewportPlanesPickable"
  >;
}

export function createStudioMount(host: HTMLDivElement): StudioMount {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#d8dde3");

  const camera = new THREE.PerspectiveCamera(45, host.clientWidth / Math.max(host.clientHeight, 1), 0.1, 10000);
  camera.position.set(120, -220, 160);

  const renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(host.clientWidth, Math.max(host.clientHeight, 320));
  renderer.sortObjects = true;
  host.replaceChildren(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.target.set(0, 0, 0);

  createStudioLights(scene);

  const refLayer = createReferenceGeometryLayer();
  scene.add(refLayer.root);

  const sketchLayer = createSketchGeometryLayer();
  scene.add(sketchLayer.root);

  const partMeshGroup = new THREE.Group();
  partMeshGroup.name = "part_mesh";
  scene.add(partMeshGroup);

  const faceHighlightLayer = createPartFaceHighlightLayer();
  scene.add(faceHighlightLayer.root);

  const edgeHighlightLayer = createPartEdgeHighlightLayer();
  scene.add(edgeHighlightLayer.root);

  const partMeshEdgesLayer = createPartMeshEdgesLayer();
  scene.add(partMeshEdgesLayer.root);

  const featureLayer = createFeatureGeometryLayer();
  scene.add(featureLayer.root);

  return {
    scene,
    camera,
    controls,
    renderer,
    host,
    refLayer,
    sketchLayer,
    featureLayer,
    partMeshGroup,
    faceHighlightLayer,
    edgeHighlightLayer,
    partMeshEdgesLayer,
  };
}

export function mountViewportStudio(
  host: HTMLDivElement,
  bindings: ViewportMountBindings
): { mount: StudioMount; dispose: () => void } {
  const mount = createStudioMount(host);
  let disposed = false;
  let animationFrameId = 0;

  const resolveSketchFrame = (): SketchPlaneFrame => {
    const cached = bindings.getSketchFrameRef();
    if (cached) return cached;
    const sketch = bindings.getActiveSketch() ?? null;
    const activePlaneId = bindings.getSketchContext()?.activePlaneId ?? null;
    const planeId = resolvePlaneIdFromSketch(sketch, activePlaneId);
    return resolveSketchPlaneFrameForSketch(sketch, activePlaneId, {
      topologyIndex: bindings.getTopologyIndex(),
      partMeshRoot: bindings.getPartMeshGroup(),
      facePickHint: facePickHintForPlane(planeId, bindings.getTopologyContext()?.activePick),
    });
  };

  const unbindTopology = bindViewportTopologyPick({
    mount,
    bindings: {
      ...bindings.topologyPickBindings,
      getViewportPlanesPickable: bindings.getViewportPlanesPickable,
    },
  });

  const unbindPlanePick = bindViewportPlanePick({
    mount,
    bindings: {
      getSketchContext: bindings.getSketchContext,
      getActiveToolId: bindings.getActiveToolId,
      getEmptyHomeView: bindings.getEmptyHomeView,
      getViewportPlanesPickable: bindings.getViewportPlanesPickable,
      onPlanePickSelect: (planeId) => bindings.onPlanePickSelect?.(planeId),
    },
  });

  const unbindOffsetDrag = bindOffsetPlaneDrag({
    canvas: mount.renderer.domElement,
    viewportHost: host,
    camera: mount.camera,
    controls: mount.controls,
    refLayer: mount.refLayer,
    bindings: {
      getSelectedPlaneId: () => {
        const id = bindings.getSelectedNodeId();
        return id && id in REFERENCE_PLANE_DEFINITIONS ? (id as DefaultPlaneId) : null;
      },
      getDefaultPlanesPickable: bindings.getViewportPlanesPickable,
    },
    callbacks: {
      onStart: (planeId) => bindings.onOffsetPlaneDragStart?.(planeId, true),
      onMove: (planeId, offsetMm) => bindings.onOffsetPlaneDragMove?.(planeId, offsetMm),
      onEnd: (planeId) => bindings.onOffsetPlaneDragEnd?.(planeId),
    },
  });

  const sketchBindings = {
    getSketchEditing: () => {
      const ctx = bindings.getSketchContext();
      return ctx != null && isSketchEditingMode(ctx.mode);
    },
    getActiveToolId: () => bindings.getActiveToolId() ?? null,
    getActiveToolVariant: () => bindings.getSketchContext()?.activeToolVariant ?? null,
    getToolVariants: () => bindings.getSketchContext()?.toolVariants ?? {},
    getActiveSketch: () => bindings.getActiveSketch() ?? null,
    getActivePlaneId: () => bindings.getSketchContext()?.activePlaneId ?? null,
    getSnapEnabled: () => bindings.getSketchContext()?.snapEnabled ?? true,
    getGridSnapMm: bindings.getGridSnapMm,
    getDraftPoints: bindings.getDraftPoints,
    setDraftPoints: bindings.setDraftPoints,
    setCursorUv: () => {},
    onDraftUpdate: (draft: SketchPointer[], cursor: SketchPointer | null, toolId: string | null, variant: string | null) =>
      bindings.onSketchDraftUpdate?.(draft, cursor, toolId, variant),
    onCommit: (points: SketchPointer[], toolId: string | null, variant: string | null) =>
      bindings.onSketchPointerCommit?.(points, toolId, variant),
    onInference: (glyph: string | null) => bindings.onSketchInference?.(glyph),
    onSnap: (snap: import("../sketch/types").SnapTarget | null) => bindings.onSketchSnap?.(snap),
    onHoverEntity: (entityId: string | null, frame: SketchPlaneFrame, sketch: SketchRecord | null) => {
      updateSketchHoverHighlight(mount.sketchLayer, frame, sketch, entityId, {
        emphasis: "default",
        resolution: new THREE.Vector2(Math.max(host.clientWidth, 1), Math.max(host.clientHeight, 1)),
      });
    },
    resolveFrame: resolveSketchFrame,
  };

  const unbindSketchPointer = bindSketchPointer({
    canvas: mount.renderer.domElement,
    camera: mount.camera,
    controls: mount.controls,
    sketchLayer: mount.sketchLayer,
    bindings: sketchBindings,
  });

  const unbindSketchSelection = bindSketchSelection({
    canvas: mount.renderer.domElement,
    camera: mount.camera,
    controls: mount.controls,
    sketchLayer: mount.sketchLayer,
    bindings: {
      ...sketchBindings,
      getSelectedEntityIds: () => bindings.getSketchContext()?.selectedEntityIds ?? [],
      onSelectEntities: (ids, additive) => bindings.onSketchSelectEntities?.(ids, additive),
      onClearSelection: () => bindings.onSketchClearSelection?.(),
      onHandleDragStart: () => {},
      onHandleDrag: (handle, point) =>
        bindings.onSketchHandleDrag?.(handle.entityId, handle.kind, handle.id, point),
      onHandleDragEnd: () => {},
    },
  });

  const unbindSketchConstrain = bindSketchConstrain({
    canvas: mount.renderer.domElement,
    camera: mount.camera,
    controls: mount.controls,
    sketchLayer: mount.sketchLayer,
    bindings: {
      ...sketchBindings,
      getSelectedEntityIds: () => bindings.getSketchContext()?.selectedEntityIds ?? [],
      onSelectEntities: (ids, additive) => bindings.onSketchSelectEntities?.(ids, additive),
      onPendingDimension: (target) => bindings.onSketchPendingDimension?.(target),
      onSmartDimensionPick: (entityId) => bindings.onSketchSmartDimensionPick?.(entityId),
    },
  });

  const animate = (): void => {
    if (disposed) return;
    mount.controls.update();
    mount.renderer.render(mount.scene, mount.camera);
    animationFrameId = requestAnimationFrame(animate);
  };
  animate();

  const onResize = (): void => {
    const width = host.clientWidth;
    const height = Math.max(host.clientHeight, 320);
    mount.camera.aspect = width / height;
    mount.camera.updateProjectionMatrix();
    mount.renderer.setSize(width, height);
  };
  window.addEventListener("resize", onResize);

  return {
    mount,
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(animationFrameId);
      unbindTopology();
      unbindPlanePick();
      unbindOffsetDrag();
      unbindSketchPointer();
      unbindSketchSelection();
      unbindSketchConstrain();
      window.removeEventListener("resize", onResize);
      mount.renderer.dispose();
      mount.controls.dispose();
      host.replaceChildren();
    },
  };
}

export type { TopologyPickDebugState };
