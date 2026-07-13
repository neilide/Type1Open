import { useCallback, useEffect, useRef, useState } from "react";
import type { StudioDocument } from "../ModelingStudioApp";
import type { SketchRecord } from "./sketchModeController";
import { getSketchesFromDocument } from "./sketchModeController";
import { sketchHasUsableProfiles } from "../viewport/featurePreviewProfile";
import { ensurePartDocument } from "./documentController";
import {
  INITIAL_FEATURE_CONTEXT,
  PLUGIN_TO_OP,
  applyRollbackIndex,
  defaultDraftForPlugin,
  draftToOperation,
  featureOpNeedsProfileSketch,
  getOperations,
  resolveProfileSketchId,
  rollbackIndexForFeatureEdit,
  type FeatureDraft,
  type FeatureModeContext,
  upsertOperation,
} from "./featureModeController";
import { getRollbackIndex } from "./historyTreeController";
import { isRealTopologyFacePick, type TopologyPick } from "./topologyPickController";

export interface UseFeatureModeOptions {
  document: StudioDocument;
  onDocumentChange: (doc: StudioDocument) => void;
  activeSketch: SketchRecord | null;
  activeSketchId: string | null;
  sketchMode: "idle" | "planePick" | "editing2d" | "editing3d";
  selectedNodeId: string | null;
  topologyActivePick?: TopologyPick | null;
}

function ensurePartDocumentLocal(document: StudioDocument): Record<string, unknown> {
  return ensurePartDocument(document);
}

function profileSketchFromDocument(document: StudioDocument, profileRef: string | undefined): SketchRecord | null {
  if (!document || !profileRef) return null;
  return getSketchesFromDocument(document).find((sketch) => sketch.id === profileRef) ?? null;
}

function draftPreviewReady(document: StudioDocument, draft: FeatureDraft): boolean {
  if (!featureOpNeedsProfileSketch(draft.op)) return true;
  const profileSketch = profileSketchFromDocument(document, draft.profileRef);
  return sketchHasUsableProfiles(profileSketch);
}

export function useFeatureMode({
  document,
  onDocumentChange,
  activeSketch,
  activeSketchId,
  sketchMode,
  selectedNodeId,
  topologyActivePick = null,
}: UseFeatureModeOptions) {
  const [context, setContext] = useState<FeatureModeContext>(INITIAL_FEATURE_CONTEXT);
  const contextRef = useRef(context);
  contextRef.current = context;

  const profileSketchRecord = useCallback(
    (document: StudioDocument, profileSketchId: string | null): SketchRecord | null => {
      if (!profileSketchId) return null;
      if (activeSketch?.id === profileSketchId) return activeSketch;
      if (!document) return null;
      return getSketchesFromDocument(document).find((sketch) => sketch.id === profileSketchId) ?? null;
    },
    [activeSketch]
  );

  const activateFeatureDraft = useCallback(
    (pluginId: string, seed?: Partial<FeatureDraft>) => {
      const workingDocument = ensurePartDocumentLocal(document);
      if (!document) onDocumentChange(workingDocument);
      const ops = getOperations(workingDocument);
      const draft = defaultDraftForPlugin(pluginId, ops);
      if (!draft) return;

      const needsProfile = featureOpNeedsProfileSketch(draft.op);
      const faceSupport = isRealTopologyFacePick(topologyActivePick);

      if (seed?.profileRef) {
        Object.assign(draft, seed);
      } else if (needsProfile) {
        const profileSketchId = resolveProfileSketchId(
          workingDocument,
          activeSketchId,
          selectedNodeId
        );
        if (profileSketchId) {
          draft.profileRef = profileSketchId;
          draft.absorbedSketchId = profileSketchId;
        } else if (!faceSupport) {
          const sketches = (workingDocument.sketches as SketchRecord[]) ?? [];
          const lastSketch = sketches[sketches.length - 1];
          if (!draft.profileRef && lastSketch) {
            draft.profileRef = lastSketch.id;
          }
        }
        if (faceSupport) {
          draft.faceRef = topologyActivePick!.id;
        }
        if (seed) Object.assign(draft, seed);
      } else if (seed) {
        Object.assign(draft, seed);
      }

      setContext({
        mode: "commandActive",
        activeToolId: pluginId,
        activeFeatureId: draft.id,
        draft,
        pendingToolId: null,
        pendingFaceRef: null,
        rollbackIndex: context.rollbackIndex,
        preEditRollbackIndex: null,
        isEditingExistingFeature: false,
        showConfirmationCorner: true,
        diagnostics: draftPreviewReady(workingDocument, draft)
          ? []
          : ["Sketch has no closed profiles for this feature."],
        previewReady: draftPreviewReady(workingDocument, draft),
      });
    },
    [document, onDocumentChange, activeSketchId, selectedNodeId, context.rollbackIndex, topologyActivePick]
  );

  const setPendingFeatureCommand = useCallback(
    (pluginId: string, opts?: { faceRef?: string }) => {
      setContext({
        mode: "pendingSketch",
        activeToolId: pluginId,
        activeFeatureId: null,
        draft: null,
        pendingToolId: pluginId,
        pendingFaceRef: opts?.faceRef ?? null,
        rollbackIndex: context.rollbackIndex,
        preEditRollbackIndex: null,
        isEditingExistingFeature: false,
        showConfirmationCorner: false,
        diagnostics: [],
        previewReady: false,
      });
    },
    [context.rollbackIndex]
  );

  const cancelPendingFeature = useCallback(() => {
    setContext((prev) =>
      prev.mode === "pendingSketch"
        ? { ...INITIAL_FEATURE_CONTEXT, rollbackIndex: prev.rollbackIndex }
        : prev
    );
  }, []);

  const startFeatureCommand = useCallback(
    (pluginId: string, seed?: Partial<FeatureDraft>) => {
      const workingDocument = ensurePartDocumentLocal(document);
      if (!document) onDocumentChange(workingDocument);
      const mapping = PLUGIN_TO_OP[pluginId];
      if (!mapping) return;

      const needsProfile = featureOpNeedsProfileSketch(mapping.op);
      if (!needsProfile) {
        activateFeatureDraft(pluginId, seed);
        return;
      }

      if (seed?.profileRef) {
        activateFeatureDraft(pluginId, seed);
        return;
      }

      const profileSketchId = resolveProfileSketchId(
        workingDocument,
        activeSketchId,
        selectedNodeId
      );
      const profileSketch = profileSketchRecord(workingDocument, profileSketchId);
      const hasUsableProfile = sketchHasUsableProfiles(profileSketch);

      // Existing sketch selected in tree, or active sketch with closed profiles: skip sketch edit.
      if (profileSketchId && (sketchMode === "idle" || hasUsableProfile)) {
        activateFeatureDraft(pluginId, seed);
        return;
      }

      // No profile yet, or sketch still being edited without closed profiles: defer until exit.
      const faceRef = isRealTopologyFacePick(topologyActivePick) ? topologyActivePick.id : seed?.faceRef;
      setPendingFeatureCommand(pluginId, faceRef ? { faceRef } : undefined);
    },
    [
      document,
      onDocumentChange,
      activeSketchId,
      sketchMode,
      selectedNodeId,
      topologyActivePick,
      activateFeatureDraft,
      setPendingFeatureCommand,
      profileSketchRecord,
    ]
  );

  const updateDraft = useCallback((patch: Partial<FeatureDraft>) => {
    setContext((prev) => {
      let draft = prev.draft;
      if (!draft && patch.referencePlaneId) {
        const workingDocument = ensurePartDocumentLocal(document);
        const ops = getOperations(workingDocument);
        const seeded = defaultDraftForPlugin("feature.datum_plane", ops);
        if (!seeded) return prev;
        const refLabel = String(patch.referencePlaneId).replace(/_/g, " ");
        seeded.name = `Plane Offset from ${refLabel}`;
        seeded.referencePlaneId = patch.referencePlaneId;
        seeded.offsetMm = patch.offsetMm ?? 0;
        seeded.distanceMm = patch.distanceMm ?? patch.offsetMm ?? 0;
        draft = seeded;
        return {
          mode: "commandActive",
          activeToolId: "feature.datum_plane",
          activeFeatureId: seeded.id,
          draft: { ...draft, ...patch },
          pendingToolId: null,
          pendingFaceRef: null,
          rollbackIndex: prev.rollbackIndex,
          preEditRollbackIndex: null,
          isEditingExistingFeature: false,
          showConfirmationCorner: true,
          diagnostics: [],
          previewReady: true,
        };
      }
      if (!draft) return prev;
      const nextDraft = { ...draft, ...patch };
      return {
        ...prev,
        draft: nextDraft,
        previewReady: draftPreviewReady(document, nextDraft),
        diagnostics: draftPreviewReady(document, nextDraft)
          ? []
          : ["Sketch has no closed profiles for this feature."],
      };
    });
  }, [document]);

  const startOffsetPlaneFromReference = useCallback(
    (referencePlaneId: string, initialOffsetMm = 0) => {
      const workingDocument = ensurePartDocumentLocal(document);
      if (!document) onDocumentChange(workingDocument);
      const ops = getOperations(workingDocument);
      const draft = defaultDraftForPlugin("feature.datum_plane", ops);
      if (!draft) return;
      const refLabel = referencePlaneId.replace(/_/g, " ");
      draft.name = `Plane Offset from ${refLabel}`;
      draft.referencePlaneId = referencePlaneId;
      draft.offsetMm = initialOffsetMm;
      draft.distanceMm = initialOffsetMm;
      setContext({
        mode: "commandActive",
        activeToolId: "feature.datum_plane",
        activeFeatureId: draft.id,
        draft,
        pendingToolId: null,
        pendingFaceRef: null,
        rollbackIndex: context.rollbackIndex,
        preEditRollbackIndex: null,
        isEditingExistingFeature: false,
        showConfirmationCorner: true,
        diagnostics: [],
        previewReady: true,
      });
    },
    [document, onDocumentChange, context.rollbackIndex]
  );

  const acceptFeature = useCallback((): StudioDocument | null => {
    if (!document || !context.draft) return null;
    if (!draftPreviewReady(document, context.draft)) return null;
    const op = draftToOperation(context.draft);
    let next = upsertOperation(document, op);
    const ops = getOperations(next);
    const newIndex = ops.findIndex((operation) => String(operation.id) === String(op.id));
    let rollbackTarget: number | null;
    if (newIndex >= 0) {
      // Always roll the bar forward to include the accepted/updated feature.
      rollbackTarget = newIndex;
    } else {
      rollbackTarget = ops.length > 0 ? ops.length - 1 : null;
    }
    next = applyRollbackIndex(next, rollbackTarget);
    const bodies = (next.bodies as Array<Record<string, unknown>>) ?? [];
    if (!bodies.length && context.draft.mergeBodies !== false) {
      next = { ...next, bodies: [{ id: "body_main", name: "Solid Body1", kind: "solid", visibility: true }] };
    }
    onDocumentChange(next);
    setContext(INITIAL_FEATURE_CONTEXT);
    return next;
  }, [document, context.draft, context.isEditingExistingFeature, onDocumentChange]);

  const cancelFeature = useCallback((): number | null | undefined => {
    const restoreRollback = contextRef.current.preEditRollbackIndex;
    setContext(INITIAL_FEATURE_CONTEXT);
    return restoreRollback;
  }, []);

  /** Resume a profile feature after sketch exit. Returns false when the sketch was empty and the feature was cancelled. */
  const resumeFeatureAfterSketch = useCallback(
    (sketchId: string, profileSketchOverride?: SketchRecord | null): boolean => {
      const ctx = contextRef.current;
      const pendingToolId = ctx.pendingToolId;
      if (ctx.mode !== "pendingSketch" || !pendingToolId || !document) {
        return false;
      }
      const profileSketch =
        profileSketchOverride?.id === sketchId
          ? profileSketchOverride
          : profileSketchRecord(document, sketchId);
      if (!sketchHasUsableProfiles(profileSketch)) {
        cancelPendingFeature();
        return false;
      }
      activateFeatureDraft(pendingToolId, {
        profileRef: sketchId,
        absorbedSketchId: sketchId,
        faceRef: ctx.pendingFaceRef ?? undefined,
      });
      return true;
    },
    [document, cancelPendingFeature, activateFeatureDraft, profileSketchRecord]
  );

  const editFeatureById = useCallback(
    (featureId: string) => {
      if (!document) return;
      const op = getOperations(document).find((o) => o.id === featureId);
      if (!op) return;
      const draft: FeatureDraft = {
        id: String(op.id),
        name: String(op.name ?? op.id),
        op: String(op.op),
        profileRef: op.profileRef as string | undefined,
        pathRef: op.pathRef as string | undefined,
        profileRefs: op.profileRefs as string[] | undefined,
        depthMm: Number(op.depthMm ?? 10),
        extentDeg: Number(op.extentDeg ?? 360),
        radiusMm: Number(op.radiusMm ?? 2),
        distanceMm: Number(op.distanceMm ?? 2),
        thicknessMm: Number(op.thicknessMm ?? 2),
        boolean: (op.boolean as "add" | "cut") ?? "add",
        symmetric: Boolean(op.symmetric),
        flipSideToCut: Boolean(op.flipSideToCut),
        endCondition: (op.endCondition as FeatureDraft["endCondition"]) ?? "blind",
        mergeBodies: op.mergeBodies !== false,
        absorbedSketchId: op.absorbedSketchId as string | undefined,
        faceRef: op.faceRef as string | undefined,
        edgeRef: op.edgeRef as string | undefined,
        targetOpId: op.targetOpId as string | undefined,
        referencePlaneId: op.referencePlaneId as string | undefined,
        offsetMm: Number(op.offsetMm ?? op.distanceMm ?? 0),
        count: Number(op.count ?? 2),
        spacingMm: Number(op.spacingMm ?? 20),
        draftAngleDeg: Number(op.draftAngleDeg ?? 3),
        status: (op.status as FeatureDraft["status"]) ?? "ok",
      };
      const preEditRollbackIndex = context.rollbackIndex ?? getRollbackIndex(document);
      const editRollbackIndex = rollbackIndexForFeatureEdit(document, featureId);
      setContext({
        mode: "commandActive",
        activeToolId: null,
        activeFeatureId: featureId,
        draft,
        pendingToolId: null,
        pendingFaceRef: null,
        rollbackIndex: editRollbackIndex,
        preEditRollbackIndex,
        isEditingExistingFeature: true,
        showConfirmationCorner: true,
        diagnostics: draftPreviewReady(document, draft)
          ? []
          : ["Sketch has no closed profiles for this feature."],
        previewReady: draftPreviewReady(document, draft),
      });
    },
    [document, context.rollbackIndex]
  );

  const syncRollbackIndex = useCallback((index: number | null) => {
    setContext((prev) => (prev.rollbackIndex === index ? prev : { ...prev, rollbackIndex: index }));
  }, []);

  const setRollbackIndex = useCallback((index: number | null) => {
    setContext((prev) => {
      if (prev.rollbackIndex === index) return prev;
      const preserveMode = prev.mode === "commandActive" || prev.mode === "pendingSketch";
      const mode = preserveMode
        ? prev.mode
        : index != null
          ? "rollback"
          : prev.mode === "rollback"
            ? "idle"
            : prev.mode;
      return { ...prev, rollbackIndex: index, mode };
    });
  }, []);

  const handleRibbonTool = useCallback(
    (toolId: string) => {
      if (toolId.startsWith("feature.") || toolId.startsWith("surface.") || toolId.startsWith("direct.") || toolId.startsWith("op.")) {
        startFeatureCommand(toolId);
        return;
      }
      if (toolId === "evaluate.measure" || toolId === "evaluate.mass_props") {
        setContext((prev) => ({ ...prev, activeToolId: toolId, diagnostics: [`${toolId} active`] }));
      }
    },
    [startFeatureCommand]
  );

  useEffect(() => {
    if (selectedNodeId && document) {
      const ops = getOperations(document);
      if (ops.some((o) => o.id === selectedNodeId) && context.mode === "idle") {
        // selection only — edit on double-click from tree
      }
    }
  }, [selectedNodeId, document, context.mode]);

  useEffect(() => {
    if (context.mode !== "commandActive" || !context.draft || !document) return;
    const ready = draftPreviewReady(document, context.draft);
    setContext((prev) => {
      if (prev.mode !== "commandActive" || !prev.draft) return prev;
      if (prev.previewReady === ready) return prev;
      return {
        ...prev,
        previewReady: ready,
        diagnostics: ready ? [] : ["Sketch has no closed profiles for this feature."],
      };
    });
  }, [document, context.mode, context.draft]);

  return {
    context,
    setContext,
    startFeatureCommand,
    setPendingFeatureCommand,
    resumeFeatureAfterSketch,
    cancelPendingFeature,
    updateDraft,
    acceptFeature,
    cancelFeature,
    editFeatureById,
    setRollbackIndex,
    syncRollbackIndex,
    handleRibbonTool,
    startOffsetPlaneFromReference,
    pluginToOp: PLUGIN_TO_OP,
  };
}
