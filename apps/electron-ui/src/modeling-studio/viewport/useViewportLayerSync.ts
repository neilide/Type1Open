import { useEffect } from "react";
import * as THREE from "three";
import type { ViewportShadingMode } from "../controllers/viewportController";
import type { SketchRecord } from "../controllers/sketchModeController";
import type { TopologyPickContext } from "../controllers/topologyPickController";
import { allHandlesForSketch } from "../sketch/sketchSelectionController";
import { updateFeaturePreviewLayer } from "./featureGeometryIsland";
import { applyPartMeshSmoothNormals, ensureSmoothPartMaterials } from "./partMeshSmoothNormals";
import { updatePartEdgeHighlightLayer } from "./partEdgeHighlightIsland";
import {
  applyViewportShadingMode,
  invalidatePartMeshEdgeCache,
  updatePartMeshEdgesLayer,
} from "./partMeshEdgesIsland";
import { invalidatePartEdgePickCache } from "./partEdgePickIsland";
import { auditPartMeshEdgeOverlay, type PartMeshEdgeOverlayAudit } from "./partEdgeRegionIsland";
import { updatePartFaceHighlightLayer } from "./partFaceHighlightIsland";
import { updateReferenceGeometryLayer } from "./referenceGeometryIsland";
import { updateSketchGeometryLayer } from "./sketchGeometryIsland";
import {
  facePickHintForPlane,
  frameSignature,
  isDefaultSketchPlaneId,
  isUntrustedFacePlaneAnchor,
  resolvePlaneIdFromSketch,
  resolveSketchPlaneFrameForSketch,
  shouldLockSketchPlaneToStoredAnchor,
  type SketchPlaneFrame,
  type SketchPlaneFrameContext,
} from "./sketchPlaneFrame";
import { resolveTopologyHighlightPicks } from "./topologyHighlightPolicy";
import type { FaceTriangleMap } from "./partFaceStrictMap";
import type { ViewportDisplayState } from "./viewportDisplayState";
import type { StudioMount, ViewportCameraPreset } from "./viewportTypes";
import { finishVisualFeedbackIfPending } from "../perf/studioPerf";

export function useViewportLayerSync(options: {
  mountRef: React.MutableRefObject<StudioMount | null>;
  cameraRef: React.MutableRefObject<THREE.PerspectiveCamera | null>;
  display: ViewportDisplayState;
  activeSketch: SketchRecord | null | undefined;
  topologyContext: TopologyPickContext | undefined;
  topologyIndex: Record<string, unknown> | null;
  faceTriangleMap: FaceTriangleMap | null;
  hasLoadedPartMesh: boolean;
  viewportStyle: ViewportShadingMode;
  hiddenReferenceIds: ReadonlySet<string>;
  offsetPreviewMm: number | null;
  offsetReferenceId: string | null;
  offsetDragActive: boolean;
  datumPlaneActive: boolean;
  editingDatumFeatureId: string | null;
  cameraPreset: ViewportCameraPreset | null;
  sketchFrameRef: React.MutableRefObject<SketchPlaneFrame | null>;
  normalToAppliedRef: React.MutableRefObject<string | null>;
  onSketchSupportPlaneSync?: (
    sketchId: string,
    plane: { origin: [number, number, number]; normal: [number, number, number]; xAxis?: [number, number, number] }
  ) => void;
  onEdgeOverlayAudit?: (audit: PartMeshEdgeOverlayAudit) => void;
  hidePartMeshForEditRegress?: boolean;
}): void {
  const {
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
    onSketchSupportPlaneSync,
    onEdgeOverlayAudit,
    hidePartMeshForEditRegress = false,
  } = options;

  const {
    ctx,
    isSketchEditing,
    sketchActivePlaneId,
    emptyHomeView,
    viewportPlanesPickable,
    userDatumPlanes,
    selectedUserDatumId,
    featureCommandActive,
    extrudePreview,
    treeSelectedSketchPlaneId,
    treeSelectedFeatureProfilePlaneId,
    activeFacePick,
    referenceHighlightId,
    showReferenceGeometry,
    lockedFeaturePlaneId,
    sketchForDisplay,
    sketchDisplayEmphasis,
    showSketchOverlay,
  } = display;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    mount.partMeshGroup.visible = !hidePartMeshForEditRegress && hasLoadedPartMesh;
    const wrap = mount.host.closest(".modeling-studio__viewport-wrap");
    if (wrap) {
      wrap.setAttribute("data-part-mesh-hidden-for-edit-regress", hidePartMeshForEditRegress ? "true" : "false");
    }
  }, [hidePartMeshForEditRegress, hasLoadedPartMesh, mountRef]);

  const buildSketchFrameContext = (
    sketch: SketchRecord | null,
    planeId: string | null,
    lockToSketchPlane = false
  ): SketchPlaneFrameContext => {
    const lock = lockToSketchPlane || shouldLockSketchPlaneToStoredAnchor(sketch, planeId);
    return {
      sketch,
      topologyIndex,
      partMeshRoot: lock ? null : mountRef.current?.partMeshGroup ?? null,
      facePickHint: lock ? null : planeId ? facePickHintForPlane(planeId, topologyContext?.activePick) : null,
    };
  };

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    updateReferenceGeometryLayer(mount.refLayer, {
      selectedId: showReferenceGeometry ? (referenceHighlightId as string | null) : null,
      hiddenIds: hiddenReferenceIds,
      offsetPreviewMm: showReferenceGeometry ? offsetPreviewMm : null,
      offsetReferenceId: showReferenceGeometry ? offsetReferenceId : null,
      offsetDragActive,
      planePickMode: ctx.mode === "planePick",
      sketchActivePlaneId: isSketchEditing
        ? sketchActivePlaneId
        : featureCommandActive && extrudePreview?.planeId
          ? extrudePreview.planeId
          : extrudePreview?.planeId ?? treeSelectedSketchPlaneId ?? null,
      emptyHomeView,
      pickableInViewport: viewportPlanesPickable,
      userDatumPlanes,
      selectedUserDatumId,
      editingUserDatumId: datumPlaneActive ? editingDatumFeatureId : selectedUserDatumId,
    });
  }, [
    referenceHighlightId,
    hiddenReferenceIds,
    offsetPreviewMm,
    offsetReferenceId,
    offsetDragActive,
    showReferenceGeometry,
    ctx.mode,
    isSketchEditing,
    sketchActivePlaneId,
    emptyHomeView,
    viewportPlanesPickable,
    userDatumPlanes,
    selectedUserDatumId,
    editingDatumFeatureId,
    datumPlaneActive,
    extrudePreview?.planeId,
    treeSelectedSketchPlaneId,
    treeSelectedFeatureProfilePlaneId,
    featureCommandActive,
    mountRef,
  ]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const planeId = resolvePlaneIdFromSketch(
      sketchForDisplay,
      isSketchEditing
        ? ctx.activePlaneId
        : lockedFeaturePlaneId ??
            extrudePreview?.planeId ??
            treeSelectedSketchPlaneId ??
            null
    );
    const host = mount.host;
    const lockPlane = featureCommandActive && Boolean(extrudePreview?.profileSketch);
    const frameContext = buildSketchFrameContext(
      isSketchEditing ? activeSketch ?? null : sketchForDisplay,
      planeId,
      lockPlane
    );
    const frame = resolveSketchPlaneFrameForSketch(
      isSketchEditing ? activeSketch ?? null : sketchForDisplay,
      isSketchEditing ? ctx.activePlaneId : lockedFeaturePlaneId ?? planeId,
      frameContext
    );
    sketchFrameRef.current = isSketchEditing ? frame : null;

    updateSketchGeometryLayer(mount.sketchLayer, {
      visible: showSketchOverlay,
      sketch: sketchForDisplay,
      planeId,
      gridEnabled: isSketchEditing ? (ctx.gridEnabled ?? true) : false,
      draftPreview: isSketchEditing ? ctx.draftPreview : [],
      cursorUv: isSketchEditing ? ctx.cursorUv : null,
      previewGeometry: isSketchEditing ? ctx.previewGeometry : [],
      selectedEntityIds: isSketchEditing ? ctx.selectedEntityIds : [],
      handles: isSketchEditing ? allHandlesForSketch(activeSketch ?? null, ctx.selectedEntityIds) : [],
      snapCandidate: isSketchEditing ? ctx.snapCandidate : null,
      showOriginGizmo: isSketchEditing,
      sketchType: activeSketch?.sketchType ?? "2d",
      emphasis: sketchDisplayEmphasis,
      lineResolution: {
        width: Math.max(host.clientWidth, 1),
        height: Math.max(host.clientHeight, 1),
      },
      frameContext,
    });
  }, [
    activeSketch,
    ctx.activePlaneId,
    ctx.activeSketchId,
    ctx.draftPreview,
    ctx.cursorUv,
    ctx.previewGeometry,
    ctx.selectedEntityIds,
    ctx.snapCandidate,
    ctx.gridEnabled,
    extrudePreview?.planeId,
    featureCommandActive,
    hasLoadedPartMesh,
    isSketchEditing,
    lockedFeaturePlaneId,
    showSketchOverlay,
    sketchDisplayEmphasis,
    sketchForDisplay,
    topologyContext?.activePick,
    topologyIndex,
    treeSelectedFeatureProfilePlaneId,
    treeSelectedSketchPlaneId,
    mountRef,
    sketchFrameRef,
  ]);

  useEffect(() => {
    if (!isSketchEditing || !activeSketch || !ctx.activeSketchId) return;
    if (activeSketch.support?.kind !== "planar_face") return;
    const mount = mountRef.current;
    if (!mount?.partMeshGroup) return;

    const planeId = resolvePlaneIdFromSketch(activeSketch, ctx.activePlaneId);
    const frameContext = buildSketchFrameContext(activeSketch, planeId);
    const frame = resolveSketchPlaneFrameForSketch(activeSketch, ctx.activePlaneId, frameContext);
    const stored = activeSketch.plane;
    const storedOrigin = stored?.origin;
    const originDrift =
      !storedOrigin ||
      storedOrigin.length !== 3 ||
      Math.abs(storedOrigin[0] - frame.origin.x) > 0.05 ||
      Math.abs(storedOrigin[1] - frame.origin.y) > 0.05 ||
      Math.abs(storedOrigin[2] - frame.origin.z) > 0.05;

    if (!isUntrustedFacePlaneAnchor(activeSketch, planeId) && !originDrift) return;

    onSketchSupportPlaneSync?.(ctx.activeSketchId, {
      origin: [frame.origin.x, frame.origin.y, frame.origin.z],
      normal: [frame.normal.x, frame.normal.y, frame.normal.z],
      xAxis: [frame.tangentU.x, frame.tangentU.y, frame.tangentU.z],
    });
  }, [
    activeSketch,
    ctx.activePlaneId,
    ctx.activeSketchId,
    hasLoadedPartMesh,
    isSketchEditing,
    topologyContext?.activePick,
    topologyIndex,
    onSketchSupportPlaneSync,
    mountRef,
  ]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const { rendered } = updateFeaturePreviewLayer(mount.featureLayer, {
      visible: Boolean(extrudePreview),
      extrude:
        extrudePreview && extrudePreview.planeId
          ? {
              profileLoops: extrudePreview.profileLoops,
              planeId: extrudePreview.planeId,
              profileSketch: extrudePreview.profileSketch,
              depthMm: extrudePreview.depthMm,
              symmetric: extrudePreview.symmetric,
              endCondition: extrudePreview.endCondition,
              boolean:
                extrudePreview.boolean === "add" || extrudePreview.boolean === "cut"
                  ? extrudePreview.boolean
                  : undefined,
              flipSideToCut: extrudePreview.flipSideToCut,
              frameContext: buildSketchFrameContext(extrudePreview.profileSketch ?? null, extrudePreview.planeId, true),
            }
          : null,
    });
    const wrap = mount.host.closest(".modeling-studio__viewport-wrap");
    if (wrap) {
      wrap.setAttribute("data-feature-preview-rendered", rendered ? "visible" : "hidden");
    }
    if (rendered) {
      finishVisualFeedbackIfPending();
    }
  }, [extrudePreview, featureCommandActive, topologyContext?.activePick, topologyIndex, mountRef]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const active = topologyContext?.activePick ?? null;
    const { facePick, edgePick } = resolveTopologyHighlightPicks(active);
    const pickHint =
      facePick?.meshUuid != null && facePick.faceIndex != null
        ? { meshUuid: facePick.meshUuid, faceIndex: facePick.faceIndex }
        : null;
    updatePartFaceHighlightLayer(mount.faceHighlightLayer, {
      visible: Boolean(facePick) && hasLoadedPartMesh && !hidePartMeshForEditRegress,
      partMeshRoot: mount.partMeshGroup,
      facePick,
      topologyIndex,
      faceTriangleMap,
      pickHint,
    });
    updatePartEdgeHighlightLayer(mount.edgeHighlightLayer, {
      visible: Boolean(edgePick) && hasLoadedPartMesh && !hidePartMeshForEditRegress,
      partMeshRoot: mount.partMeshGroup,
      edgePick,
      resolution: {
        width: Math.max(mount.host.clientWidth, 1),
        height: Math.max(mount.host.clientHeight, 1),
      },
    });
  }, [activeFacePick, faceTriangleMap, hasLoadedPartMesh, hidePartMeshForEditRegress, topologyContext?.activePick, topologyIndex, mountRef]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount || !hasLoadedPartMesh) return;

    if (faceTriangleMap) {
      applyPartMeshSmoothNormals(mount.partMeshGroup, faceTriangleMap);
      invalidatePartEdgePickCache(mount.partMeshGroup);
      invalidatePartMeshEdgeCache(mount.partMeshGroup);
      mount.partMeshGroup.traverse((child) => {
        if (child instanceof THREE.Mesh) child.userData.faceTriangleMap = faceTriangleMap;
      });
    }
    ensureSmoothPartMaterials(mount.partMeshGroup);
    applyViewportShadingMode(mount.partMeshGroup, viewportStyle);
    updatePartMeshEdgesLayer(mount.partMeshEdgesLayer, {
      visible: hasLoadedPartMesh && !hidePartMeshForEditRegress,
      partMeshRoot: mount.partMeshGroup,
      shadingMode: viewportStyle,
      faceTriangleMap,
    });

    let edgeAudit: PartMeshEdgeOverlayAudit = {
      lineCount: 0,
      circleCount: 0,
      diskChordLineCount: 0,
      radialSpokeLineCount: 0,
      displayedDiskChordLineCount: 0,
      displayedRadialSpokeLineCount: 0,
    };
    mount.partMeshGroup.traverse((child) => {
      if (edgeAudit.circleCount > 0) return;
      if (!(child instanceof THREE.Mesh) || !child.geometry) return;
      edgeAudit = auditPartMeshEdgeOverlay(child, faceTriangleMap);
    });
    onEdgeOverlayAudit?.(edgeAudit);
  }, [faceTriangleMap, hasLoadedPartMesh, hidePartMeshForEditRegress, viewportStyle, mountRef, onEdgeOverlayAudit]);


  useEffect(() => {
    if (!ctx.normalToLocked || !mountRef.current?.host) return;
    mountRef.current.host.classList.add("viewport-normal-to");
    return () => mountRef.current?.host.classList.remove("viewport-normal-to");
  }, [ctx.normalToLocked, mountRef]);

  useEffect(() => {
    if (!isSketchEditing || !ctx.normalToLocked) {
      normalToAppliedRef.current = null;
      return;
    }
    const mount = mountRef.current;
    const camera = cameraRef.current;
    const sketchId = ctx.activeSketchId;
    const planeId = sketchActivePlaneId;
    if (!mount || !camera || !sketchId || !planeId) return;
    if (!isDefaultSketchPlaneId(planeId) && !hasLoadedPartMesh) return;

    const frame =
      sketchFrameRef.current ??
      resolveSketchPlaneFrameForSketch(
        activeSketch ?? null,
        ctx.activePlaneId,
        buildSketchFrameContext(activeSketch ?? null, planeId)
      );
    const signature = frameSignature(frame);
    const normalToKey = `${sketchId}:${signature}`;
    if (normalToAppliedRef.current === normalToKey) return;

    const distance = Math.max(frame.halfSize * 2.5, 180);
    const target = frame.origin;
    mount.controls.target.set(target.x, target.y, target.z);
    camera.up.set(frame.tangentV.x, frame.tangentV.y, frame.tangentV.z);
    camera.position.set(
      target.x + frame.normal.x * distance,
      target.y + frame.normal.y * distance,
      target.z + frame.normal.z * distance
    );
    camera.lookAt(target);
    mount.controls.update();
    normalToAppliedRef.current = normalToKey;
  }, [
    ctx.activeSketchId,
    ctx.activePlaneId,
    ctx.normalToLocked,
    hasLoadedPartMesh,
    isSketchEditing,
    sketchActivePlaneId,
    activeSketch,
    topologyContext?.activePick,
    topologyIndex,
    cameraRef,
    mountRef,
    normalToAppliedRef,
    sketchFrameRef,
  ]);

  useEffect(() => {
    if (!cameraPreset || !cameraRef.current || isSketchEditing) return;
    const mount = mountRef.current;
    const targetX = cameraPreset.targetX ?? 0;
    const targetY = cameraPreset.targetY ?? 0;
    const targetZ = cameraPreset.targetZ ?? 0;
    cameraRef.current.position.set(cameraPreset.x, cameraPreset.y, cameraPreset.z);
    if (cameraPreset.upX != null && cameraPreset.upY != null && cameraPreset.upZ != null) {
      cameraRef.current.up.set(cameraPreset.upX, cameraPreset.upY, cameraPreset.upZ);
    }
    cameraRef.current.lookAt(targetX, targetY, targetZ);
    mount?.controls.target.set(targetX, targetY, targetZ);
    mount?.controls.update();
  }, [cameraPreset, isSketchEditing, cameraRef, mountRef]);
}
