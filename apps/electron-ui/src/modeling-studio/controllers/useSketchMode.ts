import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { StudioDocument } from "../ModelingStudioApp";
import { ensurePartDocument } from "./documentController";
import {
  INITIAL_SKETCH_CONTEXT,
  createEmptySketch,
  cycle3dPlane,
  deriveSketchFromSource,
  getSketchesFromDocument,
  resolveSketchSupportPlane,
  type DefaultPlaneId,
  type SketchModeContext,
  type SketchRecord,
  upsertSketchInDocument
} from "./sketchModeController";
import type { TopologyPick } from "./topologyPickController";
import { lastFeatureAnchorId } from "./historyTreeController";
import { applyTopologyFaceToSketchPlane, facePickHintForPlane } from "../viewport/sketchPlaneFrame";
import {
  addRelation,
  addSmartDimension,
  upsertSmartDimension,
  findSketchDimension,
  commit3dLine,
  extendEntityAt,
  fullyDefineSketch,
  linearPatternEntities,
  makeBlockFromSelection,
  mirrorEntities,
  moveEntities,
  offsetRectangle,
  propagateDerivedSketches,
  removeDimension,
  removeRelation,
  updateDimensionValue,
  toggleConstruction,
  trimEntityAt,
  type SketchPointer,
  updateEntityHandle,
} from "./sketchCommandController";
import { solveSketchTs } from "./sketchSolverIsland";
import { buildSketchPreview } from "../sketch/sketchPreviewBuilder";
import type { PendingDimensionTarget } from "../sketch/sketchConstrainRegistry";
import { inferDimensionTarget } from "../sketch/sketchConstrainRegistry";
import {
  clicksToCommit,
  commitSketchToolById,
  getToolDef,
  resolveToolVariant,
  shouldChainAfterCommit,
} from "../sketch/sketchToolRegistry";

export interface UseSketchModeOptions {
  document: StudioDocument;
  onDocumentChange: (doc: StudioDocument) => void;
  selectedNodeId: string | null;
  topologyActivePick?: TopologyPick | null;
  topologyIndex?: Record<string, unknown> | null;
  /** When set, replaces the default sketch exit (e.g. to resume pending feature workflows). */
  onExitSketch?: () => void;
}

const STUB_TOOLS = new Set([
  "sketch.fillet",
  "sketch.convert",
  "sketch.repair",
  "sketch.check",
]);

export function useSketchMode({
  document,
  onDocumentChange,
  selectedNodeId,
  topologyActivePick = null,
  topologyIndex = null,
  onExitSketch: onExitSketchRequested,
}: UseSketchModeOptions) {
  const [context, setContext] = useState<SketchModeContext>(INITIAL_SKETCH_CONTEXT);
  const contextRef = useRef(context);
  contextRef.current = context;

  const activeSketch = useMemo((): SketchRecord | null => {
    if (!document || !context.activeSketchId) return null;
    return getSketchesFromDocument(document).find((s) => s.id === context.activeSketchId) ?? null;
  }, [document, context.activeSketchId]);

  const updateSketch = useCallback(
    (sketch: SketchRecord) => {
      if (!document) return;
      let next = upsertSketchInDocument(document, sketch);
      next = propagateDerivedSketches(next);
      onDocumentChange(next);
      const solved = solveSketchTs(sketch);
      setContext((prev) => ({
        ...prev,
        sketchStatus: solved.status,
        dofRemaining: solved.dofRemaining,
        diagnostics: solved.warnings
      }));
    },
    [document, onDocumentChange]
  );

  const resetDraft = useCallback(() => {
    setContext((prev) => ({
      ...prev,
      draftPreview: [],
      cursorUv: null,
      previewKind: "none",
      previewGeometry: [],
      snapCandidate: null,
    }));
  }, []);

  const updatePreview = useCallback((draft: SketchPointer[], cursor: SketchPointer | null, toolId: string | null, variant: string | null) => {
    if (!toolId) {
      setContext((prev) => ({ ...prev, previewKind: "none", previewGeometry: [] }));
      return;
    }
    const built = buildSketchPreview({
      toolId,
      variant: variant ?? "standard",
      draft,
      cursor,
    });
    setContext((prev) => ({
      ...prev,
      previewKind: built.kind,
      previewGeometry: built.segments,
    }));
  }, []);

  const startSketchOnPlane = useCallback(
    (planeId: DefaultPlaneId | string, sketchType: SketchRecord["sketchType"] = "2d"): string => {
      const workingDocument = ensurePartDocument(document);
      if (!document) onDocumentChange(workingDocument);
      let sketch = createEmptySketch(planeId, sketchType);
      if (sketch.support.kind === "planar_face") {
        sketch = applyTopologyFaceToSketchPlane(
          sketch,
          planeId,
          topologyIndex,
          null,
          facePickHintForPlane(planeId, topologyActivePick)
        );
      }
      sketch.afterFeatureId = lastFeatureAnchorId(workingDocument);
      const next = upsertSketchInDocument(workingDocument, sketch);
      onDocumentChange(next);
      setContext((prev) => ({
        ...prev,
        mode: sketchType === "3d" ? "editing3d" : "editing2d",
        activeSketchId: sketch.id,
        activePlaneId: planeId,
        normalToLocked: true,
        showConfirmationCorner: true,
        selectedEntityIds: [],
      }));
      return sketch.id;
    },
    [document, onDocumentChange, topologyIndex, topologyActivePick]
  );

  const exitSketch = useCallback(() => {
    setContext((prev) => ({
      ...INITIAL_SKETCH_CONTEXT,
      gridEnabled: prev.gridEnabled,
      snapEnabled: prev.snapEnabled,
      toolVariants: prev.toolVariants,
    }));
  }, []);

  const requestExitSketch = useCallback(() => {
    if (onExitSketchRequested) {
      onExitSketchRequested();
      return;
    }
    exitSketch();
  }, [exitSketch, onExitSketchRequested]);

  const enterPlanePick = useCallback(() => {
    setContext((prev) => ({
      ...prev,
      mode: "planePick",
      activeToolId: "sketch.enter",
      showConfirmationCorner: false,
    }));
  }, []);

  const setActiveTool = useCallback((toolId: string, variantOverride?: string) => {
    const variant = variantOverride ?? resolveToolVariant(toolId, context.toolVariants);
    setContext((prev) => ({
      ...prev,
      activeToolId: toolId,
      activeToolVariant: variant,
      toolVariants: { ...prev.toolVariants, [toolId]: variant },
      draftPreview: [],
      cursorUv: null,
      previewKind: "none",
      previewGeometry: [],
      selectedEntityIds: [],
    }));
  }, [context.toolVariants]);

  const setToolVariant = useCallback((toolId: string, variant: string) => {
    setContext((prev) => ({
      ...prev,
      activeToolVariant: variant,
      toolVariants: { ...prev.toolVariants, [toolId]: variant },
      draftPreview: [],
      cursorUv: null,
      previewKind: "none",
      previewGeometry: [],
    }));
  }, []);

  const handleSmartDimensionPick = useCallback(
    (entityId: string) => {
      if (!activeSketch) return;
      const target = inferDimensionTarget(activeSketch, entityId);
      if (!target) return;
      const next = upsertSmartDimension(
        activeSketch,
        target.entityId,
        target.valueMm,
        target.kind,
        target.parameter
      );
      const placed = findSketchDimension(next, target.entityId, target.parameter);
      const dimensionId = String(placed?.id ?? "");
      updateSketch(next);
      setContext((prev) => ({
        ...prev,
        activeToolId: "sketch.smart_dimension",
        selectedEntityIds: [entityId],
        pendingDimension: target,
        lastDimensionId: dimensionId || null,
      }));
    },
    [activeSketch, updateSketch]
  );

  const handleRibbonTool = useCallback(
    (toolId: string, variantOverride?: string) => {
      if (toolId === "sketch.enter") {
        const planeId = resolveSketchSupportPlane(selectedNodeId, topologyActivePick);
        if (planeId) {
          startSketchOnPlane(planeId);
        } else {
          enterPlanePick();
        }
        return;
      }
      if (toolId === "sketch.exit") {
        requestExitSketch();
        return;
      }
      if (toolId === "sketch.3d") {
        startSketchOnPlane("front_plane", "3d");
        return;
      }
      if (toolId === "sketch.normal_to") {
        setContext((prev) => ({ ...prev, normalToLocked: true }));
        return;
      }
      if (toolId === "sketch.grid") {
        setContext((prev) => ({ ...prev, gridEnabled: !prev.gridEnabled }));
        return;
      }
      if (toolId === "sketch.snap") {
        setContext((prev) => ({ ...prev, snapEnabled: !prev.snapEnabled }));
        return;
      }
      if (toolId === "sketch.plane_3d") {
        setContext((prev) => ({ ...prev, active3dPlane: cycle3dPlane(prev.active3dPlane) }));
        return;
      }
      if (toolId === "sketch.derived" && document && context.activeSketchId) {
        const derived = deriveSketchFromSource(document, context.activeSketchId, "top_plane");
        if (derived) {
          derived.afterFeatureId = lastFeatureAnchorId(document);
          const next = upsertSketchInDocument(document, derived);
          onDocumentChange(next);
        }
        return;
      }
      if (toolId === "sketch.fully_define" && activeSketch) {
        updateSketch(fullyDefineSketch(activeSketch));
        return;
      }
      if (toolId === "sketch.make_block" && activeSketch) {
        const ids = context.selectedEntityIds.length
          ? context.selectedEntityIds
          : activeSketch.entities.map((e) => String(e.id));
        updateSketch(makeBlockFromSelection(activeSketch, ids, "Block1"));
        return;
      }
      if (toolId === "sketch.construction" && activeSketch && context.selectedEntityIds.length) {
        let next = activeSketch;
        for (const id of context.selectedEntityIds) {
          next = toggleConstruction(next, id);
        }
        updateSketch(next);
        return;
      }
      if (toolId === "sketch.smart_dimension") {
        setContext((prev) => ({
          ...prev,
          activeToolId: toolId,
          pendingRelationKind: null,
        }));
        if (activeSketch && context.selectedEntityIds[0]) {
          handleSmartDimensionPick(context.selectedEntityIds[0]);
        }
        return;
      }
      if (toolId === "sketch.relations") {
        setContext((prev) => ({
          ...prev,
          activeToolId: toolId,
          pendingDimension: null,
          pendingRelationKind: null,
        }));
        return;
      }
      if (toolId === "sketch.pattern_linear" && activeSketch && context.selectedEntityIds.length) {
        updateSketch(linearPatternEntities(activeSketch, context.selectedEntityIds, 3, 15));
        return;
      }
      if (toolId === "sketch.pattern_circular" && activeSketch && context.selectedEntityIds.length) {
        updateSketch(mirrorEntities(activeSketch, context.selectedEntityIds, "x"));
        return;
      }
      if (STUB_TOOLS.has(toolId)) {
        setContext((prev) => ({
          ...prev,
          diagnostics: [`${toolId} is not yet implemented`],
        }));
        return;
      }
      setActiveTool(toolId, variantOverride);
    },
    [
      activeSketch,
      context.activeSketchId,
      context.selectedEntityIds,
      document,
      exitSketch,
      onDocumentChange,
      selectedNodeId,
      setActiveTool,
      startSketchOnPlane,
      enterPlanePick,
      handleSmartDimensionPick,
      topologyActivePick,
      updateSketch,
    ]
  );

  useEffect(() => {
    if (context.mode !== "planePick") return;
    const planeId = resolveSketchSupportPlane(selectedNodeId, topologyActivePick);
    if (planeId) {
      startSketchOnPlane(planeId);
    }
  }, [context.mode, selectedNodeId, startSketchOnPlane, topologyActivePick]);

  const handlePointerCommit = useCallback(
    (points: SketchPointer[], toolId: string | null, variant?: string | null) => {
      if (!activeSketch || !toolId) return;
      const resolvedVariant = variant ?? resolveToolVariant(toolId, context.toolVariants);

      if (getToolDef(toolId)) {
        const next = commitSketchToolById({
          sketch: activeSketch,
          points,
          variant: resolvedVariant,
          toolId,
        });
        updateSketch(next);
        if (!shouldChainAfterCommit(toolId)) {
          resetDraft();
        } else {
          setContext((prev) => ({
            ...prev,
            draftPreview: points.length >= 2 ? [points[points.length - 1]] : [],
          }));
        }
        return;
      }

      let next = activeSketch;
      if (toolId === "sketch.trim" && context.selectedEntityIds[0]) {
        next = trimEntityAt(activeSketch, context.selectedEntityIds[0], points[0]);
      } else if (toolId === "sketch.extend" && context.selectedEntityIds[0]) {
        next = extendEntityAt(activeSketch, context.selectedEntityIds[0], points[0]);
      } else if (toolId === "sketch.offset" && context.selectedEntityIds[0]) {
        next = offsetRectangle(activeSketch, context.selectedEntityIds[0], 2);
      } else if (toolId === "sketch.mirror") {
        const ids = context.selectedEntityIds.length
          ? context.selectedEntityIds
          : activeSketch.entities.map((e) => String(e.id));
        next = mirrorEntities(activeSketch, ids, "y");
      } else if (toolId === "sketch.move" && context.selectedEntityIds.length && points.length >= 2) {
        next = moveEntities(activeSketch, context.selectedEntityIds, {
          x: points[1].x - points[0].x,
          y: points[1].y - points[0].y,
        });
      } else if (context.mode === "editing3d" && toolId === "sketch.line") {
        next = commit3dLine(activeSketch, points[0], points[1]);
      }
      updateSketch(next);
      resetDraft();
    },
    [activeSketch, context.mode, context.selectedEntityIds, context.toolVariants, resetDraft, updateSketch]
  );

  const handleDraftUpdate = useCallback(
    (draft: SketchPointer[], cursor: SketchPointer | null, toolId: string | null, variant: string | null) => {
      const built = toolId
        ? buildSketchPreview({ toolId, variant: variant ?? "standard", draft, cursor })
        : { kind: "none" as const, segments: [] };
      setContext((prev) => ({
        ...prev,
        draftPreview: draft,
        cursorUv: cursor,
        previewKind: built.kind,
        previewGeometry: built.segments,
      }));
    },
    []
  );

  const handleSnapUpdate = useCallback((snap: SketchModeContext["snapCandidate"]) => {
    setContext((prev) => ({ ...prev, snapCandidate: snap }));
  }, []);

  const handlePendingDimension = useCallback((target: PendingDimensionTarget | null) => {
    setContext((prev) => ({ ...prev, pendingDimension: target }));
  }, []);

  const commitPendingDimension = useCallback(
    (valueMm: number) => {
      if (!activeSketch || !context.lastDimensionId) return;
      updateSketch(updateDimensionValue(activeSketch, context.lastDimensionId, valueMm));
      setContext((prev) => ({
        ...prev,
        pendingDimension: prev.pendingDimension ? { ...prev.pendingDimension, valueMm } : null,
      }));
    },
    [activeSketch, context.lastDimensionId, updateSketch]
  );

  const commitRelation = useCallback(
    (kind: string) => {
      if (!activeSketch) return;
      const ids =
        context.selectedEntityIds.length >= 2
          ? context.selectedEntityIds.slice(0, 2)
          : context.selectedEntityIds.slice(0, 1);
      if (!ids.length) return;
      updateSketch(addRelation(activeSketch, kind, ids));
      setContext((prev) => ({ ...prev, pendingRelationKind: null }));
    },
    [activeSketch, context.selectedEntityIds, updateSketch]
  );

  const handleRemoveDimension = useCallback(
    (dimensionId: string) => {
      if (!activeSketch) return;
      updateSketch(removeDimension(activeSketch, dimensionId));
    },
    [activeSketch, updateSketch]
  );

  const handleRemoveRelation = useCallback(
    (relationId: string) => {
      if (!activeSketch) return;
      updateSketch(removeRelation(activeSketch, relationId));
    },
    [activeSketch, updateSketch]
  );

  const handleSelectEntities = useCallback((entityIds: string[], additive = false) => {
    setContext((prev) => {
      const nextIds = additive ? [...new Set([...prev.selectedEntityIds, ...entityIds])] : entityIds;
      let pendingDimension = prev.pendingDimension;
      if (prev.activeToolId === "sketch.smart_dimension" && activeSketch && nextIds[0]) {
        pendingDimension = inferDimensionTarget(activeSketch, nextIds[0]);
      }
      return {
        ...prev,
        selectedEntityIds: nextIds,
        activeHandleId: null,
        pendingDimension,
      };
    });
  }, [activeSketch]);

  const handleClearSelection = useCallback(() => {
    setContext((prev) => ({ ...prev, selectedEntityIds: [], activeHandleId: null, hoverEntityId: null }));
  }, []);

  const handleHandleDrag = useCallback(
    (entityId: string, handleKind: string, handleId: string, point: SketchPointer) => {
      if (!activeSketch) return;
      updateSketch(updateEntityHandle(activeSketch, entityId, handleKind, handleId, point));
    },
    [activeSketch, updateSketch]
  );

  const editSketchById = useCallback(
    (sketchId: string) => {
      if (!document) return;
      const sketch = getSketchesFromDocument(document).find((s) => s.id === sketchId);
      if (!sketch) return;
      setContext((prev) => ({
        ...prev,
        mode: sketch.sketchType === "3d" ? "editing3d" : "editing2d",
        activeSketchId: sketchId,
        activePlaneId: sketch.support?.faceId ?? sketch.support?.planeId ?? "front_plane",
        normalToLocked: true,
        showConfirmationCorner: true,
        selectedEntityIds: [],
      }));
    },
    [document]
  );

  const cancelActiveSketchTool = useCallback(() => {
    setContext((prev) => ({
      ...prev,
      activeToolId: null,
      activeToolVariant: null,
      inferenceGlyph: null,
      pendingDimension: null,
      pendingRelationKind: null,
    }));
    resetDraft();
  }, [resetDraft]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent): void => {
      const ctx = contextRef.current;
      if (event.key === "Escape" && ctx.mode !== "idle") {
        if (ctx.mode === "planePick") {
          requestExitSketch();
          return;
        }
        if (ctx.draftPreview.length > 0) {
          event.preventDefault();
          resetDraft();
          return;
        }
        if (ctx.activeToolId) {
          event.preventDefault();
          setContext((prev) => ({
            ...prev,
            activeToolId: null,
            activeToolVariant: null,
            inferenceGlyph: null,
            pendingDimension: null,
            pendingRelationKind: null,
          }));
          resetDraft();
          return;
        }
        requestExitSketch();
      }
      if (event.key === "Tab" && ctx.mode === "editing3d") {
        event.preventDefault();
        setContext((prev) => ({ ...prev, active3dPlane: cycle3dPlane(prev.active3dPlane) }));
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [exitSketch, onExitSketchRequested, resetDraft, requestExitSketch]);

  return {
    context,
    activeSketch,
    setContext,
    startSketchOnPlane,
    enterPlanePick,
    exitSketch,
    handleRibbonTool,
    handlePointerCommit,
    handleDraftUpdate,
    handleSnapUpdate,
    handlePendingDimension,
    handleSmartDimensionPick,
    cancelActiveSketchTool,
    commitPendingDimension,
    commitRelation,
    handleRemoveDimension,
    handleRemoveRelation,
    handleSelectEntities,
    handleClearSelection,
    handleHandleDrag,
    setToolVariant,
    editSketchById,
    resetDraft,
    updatePreview,
  };
}
