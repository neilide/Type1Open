import * as THREE from "three";
import type { StudioDocument } from "../ModelingStudioApp";
import type { FeatureModeContext } from "../controllers/featureModeController";
import type { SketchModeContext } from "../controllers/sketchModeController";
import { getSketchesFromDocument, isSketchEditingMode } from "../controllers/sketchModeController";
import {
  INITIAL_TOPOLOGY_CONTEXT,
  type TopologyPick,
  type TopologyPickContext,
} from "../controllers/topologyPickController";
import type { FaceTriangleMap } from "./partFaceStrictMap";
import { raycastPartFace, raycastPartMesh } from "./partFacePickIsland";
import {
  measureScreenEdgeAtFacePoint,
  raycastPartEdge,
  raycastPartEdgeAtSurfacePoint,
  raycastPartEdgeSilhouette,
} from "./partEdgePickIsland";
import {
  shouldPreferEdgeOverFaceOnClick,
  resolveTopologyHighlightPicks,
} from "./topologyHighlightPolicy";
import {
  updatePartFaceHighlightLayer,
  type PartFaceHighlightUpdateResult,
} from "./partFaceHighlightIsland";
import { updatePartEdgeHighlightLayer } from "./partEdgeHighlightIsland";
import { raycastReferencePlaneId } from "./offsetPlaneDragController";
import { REFERENCE_PLANE_DEFINITIONS } from "./referenceGeometryIsland";
import type { StudioMount } from "./viewportTypes";

export interface TopologyPickDebugState {
  pickKind: string;
  pickId: string;
  faceHighlightTriangles: string;
  faceHighlightMode: string;
  edgePickDistancePx: string;
}

export interface ViewportTopologyPickBindings {
  getDocument: () => StudioDocument | null | undefined;
  getSelectedNodeId: () => string | null | undefined;
  getSketchContext: () => SketchModeContext | undefined;
  getFeatureContext: () => FeatureModeContext | undefined;
  getTopologyContext: () => TopologyPickContext | undefined;
  getTopologyIndex: () => Record<string, unknown> | null;
  getFaceTriangleMap: () => FaceTriangleMap | null;
  getHasLoadedPartMesh: () => boolean;
  getOffsetDragActive: () => boolean;
  getViewportPlanesPickable: () => boolean;
  onTopologyContextChange: (ctx: TopologyPickContext) => void;
  onFacePick: (faceId: string) => void;
  onSelectNode: (nodeId: string | null) => void;
  onTopologyDebug: (debug: TopologyPickDebugState) => void;
  getLastEdgeMissDistance: () => string;
  setLastEdgeMissDistance: (value: string) => void;
}

export function bindViewportTopologyPick(options: {
  mount: StudioMount;
  bindings: ViewportTopologyPickBindings;
}): () => void {
  const { mount, bindings } = options;
  const { camera, renderer, partMeshGroup, faceHighlightLayer, edgeHighlightLayer, host } = mount;

  let topologyContextRef = bindings.getTopologyContext();

  const syncTopologyDebugAttrs = (
    highlightResult: PartFaceHighlightUpdateResult,
    activePick: TopologyPick | null
  ): void => {
    bindings.onTopologyDebug({
      pickKind: activePick?.kind ?? "",
      pickId: activePick?.id ?? "",
      faceHighlightTriangles: String(Math.round(highlightResult.triangleCount)),
      faceHighlightMode: highlightResult.mode,
      edgePickDistancePx: bindings.getLastEdgeMissDistance(),
    });
  };

  const refreshTopologyHighlights = (): void => {
    const active = topologyContextRef?.activePick ?? null;
    const { facePick, edgePick } = resolveTopologyHighlightPicks(active);
    const pickHint =
      facePick?.meshUuid != null && facePick.faceIndex != null
        ? { meshUuid: facePick.meshUuid, faceIndex: facePick.faceIndex }
        : null;

    const highlightResult = updatePartFaceHighlightLayer(faceHighlightLayer, {
      visible: Boolean(facePick) && bindings.getHasLoadedPartMesh() && partMeshGroup.visible,
      partMeshRoot: partMeshGroup,
      facePick,
      topologyIndex: bindings.getTopologyIndex(),
      faceTriangleMap: bindings.getFaceTriangleMap(),
      pickHint,
    });
    updatePartEdgeHighlightLayer(edgeHighlightLayer, {
      visible: Boolean(edgePick) && bindings.getHasLoadedPartMesh() && partMeshGroup.visible,
      partMeshRoot: partMeshGroup,
      edgePick,
      resolution: { width: host.clientWidth, height: host.clientHeight },
    });
    syncTopologyDebugAttrs(highlightResult, active);
  };

  const clearViewportSelection = (): void => {
    topologyContextRef = bindings.getTopologyContext();
    if (topologyContextRef?.activePick) {
      const nextContext = {
        ...(topologyContextRef ?? INITIAL_TOPOLOGY_CONTEXT),
        activePick: null,
      };
      topologyContextRef = nextContext;
      bindings.onTopologyContextChange(nextContext);
      refreshTopologyHighlights();
    } else {
      bindings.setLastEdgeMissDistance("");
      bindings.onTopologyDebug({
        pickKind: "",
        pickId: "",
        faceHighlightTriangles: "0",
        faceHighlightMode: "none",
        edgePickDistancePx: "",
      });
    }

    const selectedId = bindings.getSelectedNodeId();
    const doc = bindings.getDocument();
    if (selectedId && doc && getSketchesFromDocument(doc).some((sketch) => sketch.id === selectedId)) {
      bindings.onSelectNode(null);
    }
  };

  const pickPartFace = (event: PointerEvent) =>
    raycastPartFace(
      partMeshGroup,
      camera,
      event.clientX,
      event.clientY,
      renderer.domElement,
      bindings.getTopologyIndex(),
      bindings.getFaceTriangleMap()
    );

  const applyFacePick = (hit: NonNullable<ReturnType<typeof pickPartFace>>): void => {
    bindings.setLastEdgeMissDistance("");
    const pick = {
      ...hit.pick,
      meshUuid: hit.meshUuid,
      faceIndex: hit.faceIndex,
    };

    const nextContext = {
      ...(topologyContextRef ?? INITIAL_TOPOLOGY_CONTEXT),
      topologyLoaded: topologyContextRef?.topologyLoaded ?? Boolean(bindings.getTopologyIndex()),
      activePick: pick,
    };
    topologyContextRef = nextContext;
    bindings.onTopologyContextChange(nextContext);
    bindings.onFacePick(pick.id);
    refreshTopologyHighlights();
  };

  const applyEdgePick = (hit: NonNullable<ReturnType<typeof raycastPartEdgeSilhouette>>): void => {
    bindings.setLastEdgeMissDistance(hit.missDistance.toFixed(4));
    const pick = {
      ...hit.pick,
      meshUuid: hit.meshUuid,
    };

    const nextContext = {
      ...(topologyContextRef ?? INITIAL_TOPOLOGY_CONTEXT),
      topologyLoaded: topologyContextRef?.topologyLoaded ?? Boolean(bindings.getTopologyIndex()),
      activePick: pick,
    };
    topologyContextRef = nextContext;
    bindings.onTopologyContextChange(nextContext);
    refreshTopologyHighlights();
  };

  const onViewportPointerDown = (event: PointerEvent): void => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey) return;
    if (event.target !== renderer.domElement) return;

    topologyContextRef = bindings.getTopologyContext();
    const skCtx = bindings.getSketchContext();
    if (skCtx && isSketchEditingMode(skCtx.mode)) return;
    const inPlanePick = skCtx?.mode === "planePick";
    if (bindings.getOffsetDragActive()) return;

    const filter = topologyContextRef?.filter;
    const facePickAllowed = !inPlanePick && (!filter || filter === "all" || filter === "faces");
    const edgePickAllowed = !inPlanePick && (!filter || filter === "all" || filter === "edges");

    if (bindings.getHasLoadedPartMesh() && partMeshGroup.visible && (facePickAllowed || edgePickAllowed)) {
      const meshSurfaceHit = raycastPartMesh(
        partMeshGroup,
        camera,
        event.clientX,
        event.clientY,
        renderer.domElement
      );
      const faceHit = facePickAllowed ? pickPartFace(event) : null;

      if (faceHit && edgePickAllowed && meshSurfaceHit) {
        const screenEdge = raycastPartEdge(
          partMeshGroup,
          camera,
          event.clientX,
          event.clientY,
          renderer.domElement
        );
        const meshEdge = screenEdge
          ? measureScreenEdgeAtFacePoint(
              partMeshGroup,
              screenEdge,
              meshSurfaceHit.point,
              meshSurfaceHit.faceNormal,
              camera
            )
          : null;
        if (screenEdge && meshEdge && shouldPreferEdgeOverFaceOnClick({ screenEdge, meshEdge })) {
          applyEdgePick(screenEdge);
          return;
        }
      }

      if (faceHit) {
        applyFacePick(faceHit);
        return;
      }

      if (edgePickAllowed && !facePickAllowed && meshSurfaceHit) {
        const edgeNearSurface = raycastPartEdgeAtSurfacePoint(
          partMeshGroup,
          camera,
          meshSurfaceHit.point,
          meshSurfaceHit.faceNormal,
          event.clientX,
          event.clientY,
          renderer.domElement
        );
        if (edgeNearSurface) {
          applyEdgePick(edgeNearSurface);
          return;
        }
      }

      if (edgePickAllowed && !(facePickAllowed && meshSurfaceHit)) {
        const edgeSilhouette = raycastPartEdgeSilhouette(
          partMeshGroup,
          camera,
          event.clientX,
          event.clientY,
          renderer.domElement
        );
        if (edgeSilhouette) {
          applyEdgePick(edgeSilhouette);
          return;
        }
      }
    }

    if (inPlanePick) return;

    if (bindings.getViewportPlanesPickable()) {
      const planeId = raycastReferencePlaneId(
        camera,
        event.clientX,
        event.clientY,
        renderer.domElement,
        mount.refLayer.pickMeshes
      );
      if (planeId && planeId in REFERENCE_PLANE_DEFINITIONS) return;
    }

    clearViewportSelection();
  };

  const onViewportKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== "Escape") return;
    const skCtx = bindings.getSketchContext();
    if (skCtx && isSketchEditingMode(skCtx.mode)) return;
    if (bindings.getFeatureContext()?.mode === "commandActive") return;
    clearViewportSelection();
  };

  renderer.domElement.addEventListener("pointerdown", onViewportPointerDown);
  window.addEventListener("keydown", onViewportKeyDown);

  return () => {
    renderer.domElement.removeEventListener("pointerdown", onViewportPointerDown);
    window.removeEventListener("keydown", onViewportKeyDown);
  };
}

export function clearPartMeshGroup(partMeshGroup: THREE.Group): void {
  while (partMeshGroup.children.length > 0) {
    const child = partMeshGroup.children[0];
    partMeshGroup.remove(child);
    child.traverse((node) => {
      if (node instanceof THREE.Mesh) {
        node.geometry?.dispose();
        const materials = Array.isArray(node.material) ? node.material : [node.material];
        for (const material of materials) {
          material.dispose();
        }
      }
    });
  }
}
