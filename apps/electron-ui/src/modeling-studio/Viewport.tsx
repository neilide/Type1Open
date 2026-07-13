import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { StudioDocument, StudioMode } from "./ModelingStudioApp";
import type { SketchModeContext, SketchRecord } from "./controllers/sketchModeController";
import { isSketchPointerTool } from "./controllers/sketchModeController";
import type { FeatureModeContext } from "./controllers/featureModeController";
import type { SketchPointer } from "./controllers/sketchCommandController";
import type { DefaultPlaneId } from "./controllers/referenceGeometryController";
import {
  INITIAL_TOPOLOGY_CONTEXT,
  loadFaceTriangleMap,
  loadTopologyIndex,
  type TopologyPickContext,
} from "./controllers/topologyPickController";
import {
  shouldAttemptPreviewMesh,
  VIEWPORT_SHADING_MODES,
  type ViewportDisplayMode,
  type ViewportShadingMode,
} from "./controllers/viewportController";
import { SketchHud } from "./sketch/SketchHud";
import { getSketchGridSnapMm } from "./sketch/sketchUnits";
import { ViewOrientationTriad } from "./viewport/ViewOrientationTriad";
import { isStrictFaceMap } from "./viewport/partFaceStrictMap";
import type { FaceTriangleMap } from "./viewport/partFaceStrictMap";
import type { SketchPlaneFrame } from "./viewport/sketchPlaneFrame";
import { clearPartMeshGroup } from "./viewport/bindViewportTopologyPick";
import {
  PREVIEW_MESH_UNAVAILABLE_MESSAGE,
  loadViewportPartMesh,
} from "./viewport/partMeshLoadIsland";
import { mountViewportStudio, type TopologyPickDebugState } from "./viewport/studioMountIsland";
import { computeViewportDisplayState, type ExtrudePreviewState } from "./viewport/viewportDisplayState";
import type { StudioMount, ViewportCameraPreset } from "./viewport/viewportTypes";
import { useViewportLayerSync } from "./viewport/useViewportLayerSync";
import type { PartMeshEdgeOverlayAudit } from "./viewport/partEdgeRegionIsland";
import { useSyncRef } from "./viewport/useSyncRef";
import {
  finishEndToEnd,
  getPendingEndToEndSeq,
  markPerfEnd,
  markPerfStart,
} from "./perf/studioPerf";

interface ViewportProps {
  artifactRoot: string;
  document?: StudioDocument;
  mode: StudioMode;
  displayMode?: ViewportDisplayMode;
  selectedNodeId?: string | null;
  hiddenReferenceIds?: ReadonlySet<string>;
  offsetPreviewMm?: number | null;
  offsetReferenceId?: string | null;
  offsetDragActive?: boolean;
  datumPlaneActive?: boolean;
  editingDatumFeatureId?: string | null;
  cameraPreset?: ViewportCameraPreset | null;
  onOffsetPlaneDragStart?: (planeId: DefaultPlaneId, ctrlKey: boolean) => void;
  onOffsetPlaneDragMove?: (planeId: DefaultPlaneId, offsetMm: number) => void;
  onOffsetPlaneDragEnd?: (planeId: DefaultPlaneId) => void;
  onPlanePickSelect?: (planeId: DefaultPlaneId) => void;
  sketchContext?: SketchModeContext;
  activeSketch?: SketchRecord | null;
  activeToolId?: string | null;
  onSketchPointerCommit?: (points: SketchPointer[], toolId: string | null, variant?: string | null) => void;
  onSketchDraftUpdate?: (draft: SketchPointer[], cursor: SketchPointer | null, toolId: string | null, variant: string | null) => void;
  onSketchSnap?: (snap: import("./sketch/types").SnapTarget | null) => void;
  onSketchSelectEntities?: (entityIds: string[], additive?: boolean) => void;
  onSketchPendingDimension?: (target: import("./sketch/sketchConstrainRegistry").PendingDimensionTarget | null) => void;
  onSketchSmartDimensionPick?: (entityId: string) => void;
  onSketchClearSelection?: () => void;
  onSketchHandleDrag?: (entityId: string, handleKind: string, handleId: string, point: SketchPointer) => void;
  onSketchInference?: (glyph: string | null) => void;
  onExitSketch?: () => void;
  topologyContext?: TopologyPickContext;
  onTopologyContextChange?: (ctx: TopologyPickContext) => void;
  viewportStyle?: ViewportShadingMode;
  onViewportStyleChange?: (style: ViewportShadingMode) => void;
  onFacePick?: (faceId: string) => void;
  onSelectNode?: (nodeId: string | null) => void;
  onSketchSupportPlaneSync?: (
    sketchId: string,
    plane: { origin: [number, number, number]; normal: [number, number, number] }
  ) => void;
  featureContext?: FeatureModeContext;
  buildNotice?: string | null;
  meshRevision?: number;
  pendingSolidPreview?: ExtrudePreviewState | null;
  kernelBuildActive?: boolean;
  onKernelMeshLoaded?: () => void;
}

export function Viewport({
  artifactRoot,
  document = null,
  mode = "part",
  displayMode = "folded",
  selectedNodeId = null,
  hiddenReferenceIds = new Set<string>(),
  offsetPreviewMm = null,
  offsetReferenceId = null,
  offsetDragActive = false,
  datumPlaneActive = false,
  editingDatumFeatureId = null,
  cameraPreset = null,
  onOffsetPlaneDragStart,
  onOffsetPlaneDragMove,
  onOffsetPlaneDragEnd,
  onPlanePickSelect,
  sketchContext,
  activeSketch = null,
  activeToolId = null,
  onSketchPointerCommit,
  onSketchDraftUpdate,
  onSketchSnap,
  onSketchSelectEntities,
  onSketchPendingDimension,
  onSketchSmartDimensionPick,
  onSketchClearSelection,
  onSketchHandleDrag,
  onSketchInference,
  onExitSketch,
  topologyContext,
  onTopologyContextChange,
  viewportStyle = "shaded_with_edges",
  onViewportStyleChange,
  onFacePick,
  onSelectNode,
  onSketchSupportPlaneSync,
  featureContext,
  buildNotice = null,
  meshRevision = 0,
  pendingSolidPreview = null,
  kernelBuildActive = false,
  onKernelMeshLoaded,
}: ViewportProps): React.JSX.Element {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [viewportHostReady, setViewportHostReady] = useState(false);
  const bindViewportHost = useCallback((node: HTMLDivElement | null) => {
    hostRef.current = node;
    setViewportHostReady(node != null);
  }, []);

  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const mountRef = useRef<StudioMount | null>(null);
  const sketchFrameRef = useRef<SketchPlaneFrame | null>(null);
  const normalToAppliedRef = useRef<string | null>(null);
  const draftPointsRef = useRef<SketchPointer[]>([]);
  const lastEdgeMissDistanceRef = useRef("");

  const documentRef = useSyncRef(document);
  const sketchContextRef = useSyncRef(sketchContext);
  const activeSketchRef = useSyncRef(activeSketch);
  const activeToolIdRef = useSyncRef(activeToolId);
  const onSketchCommitRef = useSyncRef(onSketchPointerCommit);
  const onSketchDraftUpdateRef = useSyncRef(onSketchDraftUpdate);
  const onSketchSnapRef = useSyncRef(onSketchSnap);
  const onSketchSelectRef = useSyncRef(onSketchSelectEntities);
  const onSketchPendingDimensionRef = useSyncRef(onSketchPendingDimension);
  const onSketchSmartDimensionPickRef = useSyncRef(onSketchSmartDimensionPick);
  const onSketchClearSelectionRef = useSyncRef(onSketchClearSelection);
  const onSketchHandleDragRef = useSyncRef(onSketchHandleDrag);
  const onSketchInferenceRef = useSyncRef(onSketchInference);
  const onFacePickRef = useSyncRef(onFacePick);
  const onSelectNodeRef = useSyncRef(onSelectNode);
  const onSketchSupportPlaneSyncRef = useSyncRef(onSketchSupportPlaneSync);
  const topologyContextRef = useSyncRef(topologyContext);
  const onTopologyContextChangeRef = useSyncRef(onTopologyContextChange);
  const featureContextRef = useSyncRef(featureContext);
  const offsetDragActiveRef = useSyncRef(offsetDragActive);
  const selectedNodeRef = useSyncRef(selectedNodeId);
  const onPlanePickRef = useSyncRef(onPlanePickSelect);
  const onOffsetStartRef = useSyncRef(onOffsetPlaneDragStart);
  const onOffsetMoveRef = useSyncRef(onOffsetPlaneDragMove);
  const onOffsetEndRef = useSyncRef(onOffsetPlaneDragEnd);
  const kernelBuildActiveRef = useSyncRef(kernelBuildActive);
  const meshRevisionRef = useSyncRef(meshRevision);
  const onKernelMeshLoadedRef = useSyncRef(onKernelMeshLoaded);

  const [error, setError] = useState<string | null>(null);
  const [hasLoadedPartMesh, setHasLoadedPartMesh] = useState(false);
  const [topologyIndex, setTopologyIndex] = useState<Record<string, unknown> | null>(null);
  const [faceTriangleMap, setFaceTriangleMap] = useState<FaceTriangleMap | null>(null);
  const [faceMapLoadComplete, setFaceMapLoadComplete] = useState(false);
  const [topologyDebug, setTopologyDebug] = useState<TopologyPickDebugState>({
    pickKind: "",
    pickId: "",
    faceHighlightTriangles: "0",
    faceHighlightMode: "none",
    edgePickDistancePx: "",
  });
  const [edgeOverlayAudit, setEdgeOverlayAudit] = useState<PartMeshEdgeOverlayAudit>({
    lineCount: 0,
    circleCount: 0,
    diskChordLineCount: 0,
    radialSpokeLineCount: 0,
    displayedDiskChordLineCount: 0,
    displayedRadialSpokeLineCount: 0,
  });

  const topologyIndexRef = useSyncRef(topologyIndex);
  const faceTriangleMapRef = useSyncRef(faceTriangleMap);
  const hasLoadedPartMeshRef = useSyncRef(hasLoadedPartMesh);

  const emptyHomeViewRef = useRef(true);
  const viewportPlanesPickableRef = useRef(false);
  const gridSnapMmRef = useRef(0.0001);

  useEffect(() => {
    draftPointsRef.current = sketchContext?.draftPreview ?? [];
  }, [sketchContext?.draftPreview]);

  const kernelBuildStartRevisionRef = useRef<number | null>(null);
  const editRegressStartRevisionRef = useRef<number | null>(null);

  const isEditingExistingFeature = featureContext?.isEditingExistingFeature ?? false;
  const featureCommandActive = featureContext?.mode === "commandActive";

  useEffect(() => {
    if (isEditingExistingFeature && featureCommandActive) {
      if (editRegressStartRevisionRef.current === null) {
        editRegressStartRevisionRef.current = meshRevision;
      }
      return;
    }
    editRegressStartRevisionRef.current = null;
  }, [isEditingExistingFeature, featureCommandActive, meshRevision]);

  /** Regressed base mesh loaded after edit entry rebuild (revision advanced past edit start). */
  const editRegressedMeshReady =
    hasLoadedPartMesh &&
    !kernelBuildActive &&
    editRegressStartRevisionRef.current != null &&
    meshRevision > editRegressStartRevisionRef.current;

  /** Hide stale full mesh only until regressed rebuild mesh is ready — then show base + ghost. */
  const hidePartMeshForEditRegress =
    isEditingExistingFeature && featureCommandActive && (kernelBuildActive || !editRegressedMeshReady);

  useEffect(() => {
    if (kernelBuildActive) {
      if (kernelBuildStartRevisionRef.current === null) {
        kernelBuildStartRevisionRef.current = meshRevision;
      }
      return;
    }
    kernelBuildStartRevisionRef.current = null;
  }, [kernelBuildActive, meshRevision]);

  useEffect(() => {
    if (!getPendingEndToEndSeq()) return;
    if (!hasLoadedPartMesh) return;
    if (kernelBuildActive) {
      const startRevision = kernelBuildStartRevisionRef.current;
      if (startRevision != null && meshRevision <= startRevision) return;
      finishEndToEnd();
      return;
    }
    if (!faceMapLoadComplete) return;
    if (isStrictFaceMap(faceTriangleMap)) {
      markPerfStart("topologyReady", "topologyReady");
      markPerfEnd("topologyReady");
    }
    finishEndToEnd();
  }, [hasLoadedPartMesh, faceMapLoadComplete, faceTriangleMap, kernelBuildActive, meshRevision]);

  useEffect(() => {
    if (!artifactRoot) return;
    setFaceMapLoadComplete(false);
    void loadTopologyIndex(artifactRoot).then((index) => {
      setTopologyIndex(index);
      if (index && onTopologyContextChange) {
        onTopologyContextChange({
          ...(topologyContext ?? { activePick: null, filter: "all", hoveredPick: null, topologyLoaded: false }),
          topologyLoaded: true,
        });
      }
    });
    void loadFaceTriangleMap(artifactRoot).then((map) => {
      setFaceTriangleMap(map);
      setFaceMapLoadComplete(true);
    });
  }, [artifactRoot, meshRevision]);

  useEffect(() => {
    if (!viewportHostReady || !hostRef.current) return;

    const { mount, dispose } = mountViewportStudio(hostRef.current, {
      getSelectedNodeId: () => selectedNodeRef.current,
      getViewportPlanesPickable: () => viewportPlanesPickableRef.current,
      getEmptyHomeView: () => emptyHomeViewRef.current,
      getOffsetDragActive: () => offsetDragActiveRef.current,
      onOffsetPlaneDragStart: (planeId, ctrlKey) => onOffsetStartRef.current?.(planeId, ctrlKey),
      onOffsetPlaneDragMove: (planeId, offsetMm) => onOffsetMoveRef.current?.(planeId, offsetMm),
      onOffsetPlaneDragEnd: (planeId) => onOffsetEndRef.current?.(planeId),
      onPlanePickSelect: (planeId) => onPlanePickRef.current?.(planeId),
      getSketchContext: () => sketchContextRef.current,
      getActiveSketch: () => activeSketchRef.current,
      getActiveToolId: () => activeToolIdRef.current,
      getGridSnapMm: () => gridSnapMmRef.current,
      getDraftPoints: () => draftPointsRef.current,
      setDraftPoints: (points) => {
        draftPointsRef.current = points;
      },
      onSketchDraftUpdate: (draft, cursor, toolId, variant) =>
        onSketchDraftUpdateRef.current?.(draft, cursor, toolId, variant),
      onSketchPointerCommit: (points, toolId, variant) => onSketchCommitRef.current?.(points, toolId, variant),
      onSketchInference: (glyph) => onSketchInferenceRef.current?.(glyph),
      onSketchSnap: (snap) => onSketchSnapRef.current?.(snap),
      onSketchSelectEntities: (ids, additive) => onSketchSelectRef.current?.(ids, additive),
      onSketchClearSelection: () => onSketchClearSelectionRef.current?.(),
      onSketchHandleDrag: (entityId, handleKind, handleId, point) =>
        onSketchHandleDragRef.current?.(entityId, handleKind, handleId, point),
      onSketchPendingDimension: (target) => onSketchPendingDimensionRef.current?.(target),
      onSketchSmartDimensionPick: (entityId) => onSketchSmartDimensionPickRef.current?.(entityId),
      getSketchFrameRef: () => sketchFrameRef.current,
      setSketchFrameRef: (frame) => {
        sketchFrameRef.current = frame;
      },
      getTopologyIndex: () => topologyIndexRef.current,
      getTopologyContext: () => topologyContextRef.current,
      getPartMeshGroup: () => mountRef.current?.partMeshGroup ?? null,
      topologyPickBindings: {
        getDocument: () => documentRef.current,
        getSelectedNodeId: () => selectedNodeRef.current,
        getSketchContext: () => sketchContextRef.current,
        getFeatureContext: () => featureContextRef.current,
        getTopologyContext: () => topologyContextRef.current,
        getTopologyIndex: () => topologyIndexRef.current,
        getFaceTriangleMap: () => faceTriangleMapRef.current,
        getHasLoadedPartMesh: () => hasLoadedPartMeshRef.current,
        getOffsetDragActive: () => offsetDragActiveRef.current,
        onTopologyContextChange: (ctx) => onTopologyContextChangeRef.current?.(ctx),
        onFacePick: (faceId) => onFacePickRef.current?.(faceId),
        onSelectNode: (nodeId) => onSelectNodeRef.current?.(nodeId),
        onTopologyDebug: setTopologyDebug,
        getLastEdgeMissDistance: () => lastEdgeMissDistanceRef.current,
        setLastEdgeMissDistance: (value) => {
          lastEdgeMissDistanceRef.current = value;
        },
      },
    });

    mountRef.current = mount;
    cameraRef.current = mount.camera;

    return () => {
      mountRef.current = null;
      cameraRef.current = null;
      dispose();
    };
  }, [viewportHostReady]);

  const shouldLoadPartMesh = shouldAttemptPreviewMesh(mode, document);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount || !artifactRoot) return;

    setHasLoadedPartMesh(false);
    if (!shouldLoadPartMesh) {
      clearPartMeshGroup(mount.partMeshGroup);
      return;
    }

    return loadViewportPartMesh({
      mount,
      artifactRoot,
      displayMode,
      meshRevision,
      callbacks: {
        onLoaded: () => {
          setHasLoadedPartMesh(true);
          setError(null);
          if (kernelBuildActiveRef.current) {
            const startRevision = kernelBuildStartRevisionRef.current;
            if (startRevision == null || meshRevisionRef.current > startRevision) {
              onKernelMeshLoadedRef.current?.();
            }
          }
        },
        onMissing: () => setError(PREVIEW_MESH_UNAVAILABLE_MESSAGE),
      },
    });
  }, [artifactRoot, displayMode, meshRevision, shouldLoadPartMesh]);

  const display = useMemo(() => {
    const base = computeViewportDisplayState({
      document,
      mode,
      hasLoadedPartMesh,
      shouldLoadPartMesh,
      sketchContext,
      activeSketch,
      featureContext,
      topologyContext,
      selectedNodeId,
      offsetDragActive,
      datumPlaneActive,
      hiddenReferenceIds,
    });
    const extrudePreview = base.extrudePreview ?? pendingSolidPreview ?? null;
    return { ...base, extrudePreview };
  }, [
    document,
    mode,
    hasLoadedPartMesh,
    shouldLoadPartMesh,
    sketchContext,
    activeSketch,
    featureContext,
    topologyContext,
    selectedNodeId,
    offsetDragActive,
    datumPlaneActive,
    hiddenReferenceIds,
    pendingSolidPreview,
  ]);

  const usingPendingSolidPreview = Boolean(pendingSolidPreview);

  viewportPlanesPickableRef.current = display.viewportPlanesPickable;
  emptyHomeViewRef.current = display.emptyHomeView;
  gridSnapMmRef.current = getSketchGridSnapMm(document);

  useViewportLayerSync({
    mountRef,
    cameraRef,
    display,
    activeSketch,
    topologyContext,
    topologyIndex,
    faceTriangleMap,
    hasLoadedPartMesh,
    viewportStyle,
    hiddenReferenceIds,
    offsetPreviewMm,
    offsetReferenceId,
    offsetDragActive,
    datumPlaneActive,
    editingDatumFeatureId,
    cameraPreset,
    sketchFrameRef,
    normalToAppliedRef,
    onSketchSupportPlaneSync: (sketchId, plane) => onSketchSupportPlaneSyncRef.current?.(sketchId, plane),
    onEdgeOverlayAudit: setEdgeOverlayAudit,
    hidePartMeshForEditRegress,
  });

  useEffect(() => {
    if (!display.isSketchEditing) {
      draftPointsRef.current = [];
    }
  }, [display.isSketchEditing]);

  useEffect(() => {
    if (!display.isSketchEditing || isSketchPointerTool(activeToolId)) return;
    draftPointsRef.current = [];
  }, [activeToolId, display.isSketchEditing]);

  const handleHudFit = (): void => {
    const camera = cameraRef.current;
    if (camera) {
      camera.position.set(120, -220, 160);
      camera.lookAt(0, 0, 0);
    }
  };

  const handleHudFront = (): void => {
    const camera = cameraRef.current;
    if (camera) {
      camera.position.set(0, -300, 0);
      camera.lookAt(0, 0, 0);
    }
  };

  const handleHudTop = (): void => {
    const camera = cameraRef.current;
    if (camera) {
      camera.position.set(0, 0, 300);
      camera.lookAt(0, 0, 0);
    }
  };

  const { ctx, isSketchEditing, sketchActivePlaneId, emptyHomeView, viewportPlanesPickable, extrudePreview, activeFacePick, referenceHighlightId, showReferenceGeometry, showHandles, treeSelectedSketch } = display;

  return (
    <section
      className={`modeling-studio__viewport-wrap viewport-shading-${viewportStyle}${
        isSketchEditing ? " is-sketch-editing" : ""
      }${isSketchPointerTool(activeToolId) ? " is-sketch-drawing" : ""}`}
      data-sketch-mode={ctx.mode}
      data-feature-extrude-preview={extrudePreview ? "visible" : "hidden"}
      data-pending-solid-preview={usingPendingSolidPreview ? "visible" : "hidden"}
      data-kernel-build-active={kernelBuildActive ? "true" : "false"}
      data-part-mesh-hidden-for-edit-regress={hidePartMeshForEditRegress ? "true" : "false"}
      data-edit-regressed-mesh-ready={editRegressedMeshReady ? "true" : "false"}
      data-part-mesh-visible={hasLoadedPartMesh && !hidePartMeshForEditRegress ? "visible" : "hidden"}
      data-tree-sketch-highlight={treeSelectedSketch ? "visible" : "hidden"}
      data-face-highlight={activeFacePick ? "visible" : "hidden"}
    >
      <div className="modeling-studio__heads-up">
        <button type="button" title="Zoom to fit" data-testid="hud-zoom-fit" onClick={handleHudFit}>Fit</button>
        <button type="button" title="Trimetric" data-testid="hud-trimetric" onClick={handleHudFit}>Trimetric</button>
        <button type="button" title="Front" data-testid="hud-front" onClick={handleHudFront}>Front</button>
        <button type="button" title="Top" data-testid="hud-top" onClick={handleHudTop}>Top</button>
        <label className="modeling-studio__heads-up-select" title="Display style">
          <span className="modeling-studio__heads-up-select__label">Display</span>
          <select
            value={viewportStyle}
            onChange={(event) => onViewportStyleChange?.(event.target.value as ViewportShadingMode)}
            data-testid="hud-shading-mode"
          >
            {VIEWPORT_SHADING_MODES.map((shadingMode) => (
              <option key={shadingMode.id} value={shadingMode.id}>
                {shadingMode.label}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          title="Selection filter"
          data-testid="hud-selection-filter"
          onClick={() => {
            const current = topologyContext?.filter ?? "all";
            const next = current === "all" ? "faces" : current === "faces" ? "edges" : "all";
            onTopologyContextChange?.({
              ...(topologyContext ?? INITIAL_TOPOLOGY_CONTEXT),
              filter: next,
            });
          }}
        >
          Filter
        </button>
      </div>
      <div
        ref={bindViewportHost}
        className="modeling-studio__viewport"
        data-testid="studio-viewport-3d"
        data-sketch-pick="sketch-pick-plane"
        data-empty-home={emptyHomeView ? "true" : "false"}
        data-viewport-planes-pickable={viewportPlanesPickable ? "true" : "false"}
        data-selected-reference={showReferenceGeometry ? (referenceHighlightId ?? "") : ""}
        data-reference-handles={showHandles ? "visible" : "hidden"}
        data-offset-drag={offsetDragActive ? "active" : "idle"}
        data-topology-pick-kind={topologyDebug.pickKind}
        data-topology-pick-id={topologyDebug.pickId}
        data-face-highlight-triangles={topologyDebug.faceHighlightTriangles}
        data-face-highlight-mode={topologyDebug.faceHighlightMode}
        data-edge-pick-distance-px={topologyDebug.edgePickDistancePx}
        data-edge-overlay-circles={edgeOverlayAudit.circleCount}
        data-edge-overlay-lines={edgeOverlayAudit.lineCount}
        data-edge-disk-chord-lines={edgeOverlayAudit.displayedDiskChordLineCount}
        data-edge-radial-spoke-lines={edgeOverlayAudit.displayedRadialSpokeLineCount}
        data-selection-filter={topologyContext?.filter ?? "all"}
        data-strict-topology-ready={isStrictFaceMap(faceTriangleMap) ? "true" : "false"}
      />
      <ViewOrientationTriad cameraRef={cameraRef} />
      {ctx.mode === "planePick" ? (
        <div className="sketch-plane-pick-prompt" data-testid="sketch-plane-pick-prompt">
          {viewportPlanesPickable
            ? "Select a plane in the graphics area or FeatureManager tree to begin sketching."
            : "Select a plane in the FeatureManager tree to begin sketching."}
        </div>
      ) : null}
      {isSketchEditing ? (
        <SketchHud
          inferenceGlyph={ctx.inferenceGlyph}
          mode={ctx.mode}
          planeId={sketchActivePlaneId}
          sketch={activeSketch}
          sketchContext={ctx}
        />
      ) : null}
      {sketchContext?.showConfirmationCorner ? (
        <button
          type="button"
          className="sketch-confirmation-corner sketch-confirmation-corner--global"
          data-testid="sketch-confirm-exit"
          onClick={() => onExitSketch?.()}
        >
          ✓ Exit
        </button>
      ) : null}
      {error || buildNotice ? (
        <div className="modeling-studio__viewport-error">{buildNotice ?? error}</div>
      ) : null}
    </section>
  );
}

export type { ViewportCameraPreset } from "./viewport/viewportTypes";
