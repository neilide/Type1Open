import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// import { studioPanelPlugins } from "../lib/modelingPlugins";
import { RibbonToolbar } from "./components/RibbonToolbar";
import { RibbonToolButton } from "./components/RibbonToolButton";
import { StudioFileMenu } from "./components/StudioFileMenu";
import {
  createPartFromTemplate,
  ensurePartDocument,
  loadDocumentFromUrl,
  parseDocumentJson,
  savePartDocument,
  studioUrlForPart,
  type PartTemplateId,
} from "./controllers/documentController";
import {
  beginExclusiveRebuild,
  isRebuildGenerationCurrent,
  rebuildPartWithDocument,
  requestAssemblyRebuild,
} from "./controllers/rebuildController";
import {
  PREVIEW_MESH_UNAVAILABLE_MESSAGE,
  resolveMeshUrl,
  shouldAttemptPreviewMesh,
  type ViewportDisplayMode,
  type ViewportShadingMode,
} from "./controllers/viewportController";
import { useFeatureMode } from "./controllers/useFeatureMode";
import { useSketchMode } from "./controllers/useSketchMode";
import { INITIAL_TOPOLOGY_CONTEXT, loadTopologyIndex, type TopologyPickContext } from "./controllers/topologyPickController";
import { resolveSketchSupportPlane, getSketchesFromDocument } from "./controllers/sketchModeController";
import { FeatureManagerTree } from "./FeatureManagerTree";
import { PropertyManager } from "./PropertyManager";
import { StatusBar } from "./StatusBar";
// import { TaskPane } from "./TaskPane";
import { Viewport } from "./Viewport";
import "./modeling-studio.css";
import { treeContextMenuItems, type TreeContextActionId } from "./controllers/treeContextMenuController";
import { isDefaultPlaneId } from "./controllers/treeContextMenuController";
import { planeLayoutForId } from "./controllers/referenceGeometryController";
import {
  isUserDatumPlaneId,
  partHasGeometryFeatures,
  partHasSketches,
} from "./controllers/referenceGeometryPolicy";
import { cameraPresetForPlane } from "./viewport/referenceGeometryIsland";
import type { DefaultPlaneId } from "./controllers/referenceGeometryController";
import { applyRollbackIndex, featurePluginNeedsProfileSketch, getOperations, removeSketchAndDependentOperations, resolveProfileSketchId, rollbackIndexForFeatureEdit } from "./controllers/featureModeController";
import { sketchHasUsableProfiles } from "./viewport/featurePreviewProfile";
import { captureExtrudePreviewSnapshot, type ExtrudePreviewState } from "./viewport/viewportDisplayState";
import { isRealTopologyFacePick } from "./controllers/topologyPickController";
import { getRollbackIndex, resolveTreeNodeKind } from "./controllers/historyTreeController";
import { startEndToEnd, finishEndToEnd, startVisualFeedback } from "./perf/studioPerf";
import { useStudioPerfAttrs } from "./perf/useStudioPerfAttrs";

export type StudioMode = "part" | "assembly";
export type StudioDocument = Record<string, unknown> | null;

interface ModelingStudioAppProps {
  mode: StudioMode;
  initialArtifactRoot: string;
  initialIrPath: string | null;
}

export default function ModelingStudioApp({
  mode,
  initialArtifactRoot,
  initialIrPath,
}: ModelingStudioAppProps): React.JSX.Element {
  const [activeTab, setActiveTab] = useState(mode === "assembly" ? "Assembly" : "Features");
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [artifactRoot, setArtifactRoot] = useState(initialArtifactRoot);
  const [irPath, setIrPath] = useState<string | null>(initialIrPath);
  const [document, setDocument] = useState<StudioDocument>(null);
  const [buildStatus, setBuildStatus] = useState<string>("Ready");
  const [saveStatus, setSaveStatus] = useState<string>("Saved");
  const [displayMode, setDisplayMode] = useState<ViewportDisplayMode>("folded");
  const [artifactRefreshKey, setArtifactRefreshKey] = useState(0);
  const [topologyContext, setTopologyContext] = useState<TopologyPickContext>(INITIAL_TOPOLOGY_CONTEXT);
  const [viewportStyle, setViewportStyle] = useState<ViewportShadingMode>("shaded_with_edges");
  const [hiddenReferenceIds, setHiddenReferenceIds] = useState<Set<string>>(() => new Set());
  const [cameraPreset, setCameraPreset] = useState<{ x: number; y: number; z: number } | null>(null);
  const [offsetDragActive, setOffsetDragActive] = useState(false);
  const [viewportNotice, setViewportNotice] = useState<string | null>(null);
  const [topologyIndex, setTopologyIndex] = useState<Record<string, unknown> | null>(null);
  const [pendingSolidPreview, setPendingSolidPreview] = useState<ExtrudePreviewState | null>(null);
  const [kernelBuildActive, setKernelBuildActive] = useState(false);
  const perfAttrs = useStudioPerfAttrs();

  const irUrl = useMemo(() => (irPath ? `/tf-artifacts/${irPath}` : null), [irPath]);

  useEffect(() => {
    if (!artifactRoot) return;
    void loadTopologyIndex(artifactRoot, artifactRefreshKey).then(setTopologyIndex);
  }, [artifactRoot, artifactRefreshKey]);

  const handleDocumentChange = useCallback((next: StudioDocument) => {
    setDocument(next);
  }, []);

  const handleExitSketchRef = useRef<() => void>(() => {});

  const sketch = useSketchMode({
    document,
    onDocumentChange: handleDocumentChange,
    selectedNodeId,
    topologyActivePick: topologyContext.activePick,
    topologyIndex,
    onExitSketch: () => handleExitSketchRef.current(),
  });

  useEffect(() => {
    if (sketch.context.mode !== "editing2d" && sketch.context.mode !== "editing3d") return;
    setTopologyContext((prev) => (prev.activePick ? { ...prev, activePick: null } : prev));
  }, [sketch.context.mode]);

  const feature = useFeatureMode({
    document,
    onDocumentChange: handleDocumentChange,
    activeSketch: sketch.activeSketch,
    activeSketchId: sketch.context.activeSketchId,
    sketchMode: sketch.context.mode,
    selectedNodeId,
    topologyActivePick: topologyContext.activePick,
  });

  const ribbonTabs = useMemo(
    () =>
      mode === "assembly"
        ? ["Assembly", "Sketch", "Evaluate"]
        : ["Features", "Sketch", "Surfaces", "Sheet Metal", "Direct Editing", "Evaluate"],
    [mode]
  );

  const autoSavePartDocument = useCallback(
    async (nextDocument?: StudioDocument): Promise<boolean> => {
      if (mode !== "part" || !irPath) {
        setSaveStatus("Save unavailable: no part IR path.");
        return false;
      }
      const payload = ensurePartDocument(nextDocument ?? document);
      setSaveStatus("Saving…");
      const response = await savePartDocument(irPath, payload);
      if (response.success) {
        setSaveStatus("Saved");
        return true;
      }
      setSaveStatus(`Save failed: ${response.errors?.[0] ?? "unknown error"}`);
      return false;
    },
    [document, irPath, mode]
  );

  const handleRollbackChange = useCallback(
    (index: number | null) => {
      feature.setRollbackIndex(index);
      if (document) {
        handleDocumentChange(applyRollbackIndex(document, index));
      }
    },
    [document, feature, handleDocumentChange]
  );

  const rebuildCurrentDocument = useCallback(
    async (
      statusLabel = "Saving & building…",
      withPerf = false,
      docOverride?: StudioDocument
    ): Promise<boolean> => {
      if (mode !== "part" || !irPath) return false;
      const doc = docOverride ?? document;
      if (!doc) return false;
      const { generation, signal } = beginExclusiveRebuild();
      setBuildStatus(statusLabel);
      setViewportNotice(null);
      if (withPerf) startEndToEnd();
      const payload = ensurePartDocument(doc);
      const response = await rebuildPartWithDocument(irPath, artifactRoot, payload, { signal });
      if (!isRebuildGenerationCurrent(generation)) {
        return false;
      }
      if (response.aborted) {
        return false;
      }
      if (response.success) {
        setSaveStatus("Saved");
        setBuildStatus("Build complete");
        setViewportNotice(null);
        setArtifactRefreshKey((value) => value + 1);
        if (docOverride) {
          setDocument(docOverride);
        }
        return true;
      }
      const message = response.errors?.[0] ?? "unknown error";
      setBuildStatus(`Build failed: ${message}`);
      setViewportNotice(`Build failed: ${message}`);
      if (withPerf) finishEndToEnd();
      return false;
    },
    [artifactRoot, document, irPath, irUrl, mode]
  );

  const enterFeatureEdit = useCallback(
    (featureId: string) => {
      if (!document) return;
      setPendingSolidPreview(null);
      setActiveTab("Features");
      if (sketch.context.mode !== "idle") sketch.exitSketch();
      feature.editFeatureById(featureId);
      const rollbackIdx = rollbackIndexForFeatureEdit(document, featureId);
      if (rollbackIdx == null) return;
      const rolledBackDoc = applyRollbackIndex(document, rollbackIdx) as StudioDocument;
      feature.syncRollbackIndex(rollbackIdx);
      handleDocumentChange(rolledBackDoc);
      setKernelBuildActive(true);
      void rebuildCurrentDocument("Regressing for edit…", true, rolledBackDoc).then((success) => {
        if (!success) {
          setKernelBuildActive(false);
        }
      });
    },
    [document, feature, handleDocumentChange, rebuildCurrentDocument, sketch]
  );

  const handleFeatureCancel = useCallback(async () => {
    beginExclusiveRebuild();
    setPendingSolidPreview(null);
    const restoreRollback = feature.cancelFeature();
    setSelectedNodeId(null);
    if (!document) return;
    const restoredDoc = applyRollbackIndex(document, restoreRollback ?? null) as StudioDocument;
    feature.syncRollbackIndex(restoreRollback ?? null);
    handleDocumentChange(restoredDoc);
    await rebuildCurrentDocument("Restoring model…", false, restoredDoc);
  }, [document, feature, handleDocumentChange, rebuildCurrentDocument]);

  const handleRebuild = async (): Promise<void> => {
    if (mode === "part") {
      if (!irPath) {
        setBuildStatus("Rebuild failed: save or create a part first.");
        return;
      }
      startEndToEnd();
      const ok = await rebuildCurrentDocument("Saving & building…", true);
      if (!ok) finishEndToEnd();
      return;
    }

    if (!irUrl) {
      setBuildStatus("Rebuild failed: no IR URL.");
      return;
    }
    setBuildStatus("Building…");
    const assemblyIrPath = irUrl.replace(/^\/tf-artifacts\//, "").split("?")[0];
    const response = await requestAssemblyRebuild({ assemblyIrPath, outputDir: artifactRoot });
    if (response.success) {
      setBuildStatus("Rebuild complete");
      setArtifactRefreshKey((value) => value + 1);
      try {
        const loaded = await loadDocumentFromUrl(irUrl);
        setDocument(loaded);
      } catch {
        // Keep existing document if reload fails.
      }
    } else {
      setBuildStatus(`Rebuild failed: ${response.errors?.[0] ?? "unknown error"}`);
    }
  };

  const handleNewPart = useCallback(async (partId: string, templateId: PartTemplateId) => {
    setBuildStatus("Creating part…");
    const response = await createPartFromTemplate(partId, templateId);
    if (!response.success || !response.partIrPath || !response.artifactRoot) {
      setBuildStatus(`New part failed: ${response.errors?.[0] ?? "unknown error"}`);
      return;
    }
    setIrPath(response.partIrPath);
    setArtifactRoot(response.artifactRoot);
    setDocument((response.document as StudioDocument) ?? ensurePartDocument(null));
    setSaveStatus("Saved");
    setBuildStatus("New part ready");
    setArtifactRefreshKey((value) => value + 1);
    const nextUrl = studioUrlForPart(response.partIrPath, response.artifactRoot);
    window.history.replaceState({}, "", nextUrl);
  }, []);

  const handleApplyDocumentJson = useCallback(
    (text: string): string | null => {
      const { document: parsed, error } = parseDocumentJson(text);
      if (error || !parsed) return error;
      handleDocumentChange(parsed);
      return null;
    },
    [handleDocumentChange]
  );

  const handleEditSketch = useCallback(
    (sketchId: string): void => {
      setActiveTab("Sketch");
      setSelectedNodeId(sketchId);
      sketch.editSketchById(sketchId);
    },
    [sketch]
  );

  const handleExitSketch = useCallback((): void => {
    const sketchId = sketch.context.activeSketchId;
    const profileSketch = sketch.activeSketch;
    const pendingFeature = feature.context.mode === "pendingSketch";
    const shouldAutoSave = Boolean(sketchId && !pendingFeature && mode === "part" && irPath);

    sketch.exitSketch();

    if (pendingFeature && !sketchId) {
      feature.cancelPendingFeature();
      return;
    }

    if (shouldAutoSave) {
      void autoSavePartDocument();
    }

    if (!pendingFeature || !sketchId) return;

    const resumed = feature.resumeFeatureAfterSketch(sketchId, profileSketch);
    if (!resumed) {
      if (document) {
        const pruned = removeSketchAndDependentOperations(document, sketchId);
        handleDocumentChange(pruned);
        if (mode === "part" && irPath) {
          void autoSavePartDocument(pruned);
        }
      }
      return;
    }
    setActiveTab("Features");
  }, [autoSavePartDocument, document, feature, handleDocumentChange, irPath, mode, sketch]);

  useEffect(() => {
    handleExitSketchRef.current = handleExitSketch;
  }, [handleExitSketch]);

  const handleRibbonClick = (toolId: string, variantId?: string): void => {
    if (toolId.startsWith("sketch.")) {
      if (toolId === "sketch.exit") {
        handleExitSketch();
        return;
      }
      if (activeTab !== "Sketch") setActiveTab("Sketch");
      sketch.handleRibbonTool(toolId, variantId);
      return;
    }
    if (
      toolId.startsWith("feature.") ||
      toolId.startsWith("surface.") ||
      toolId.startsWith("direct.") ||
      toolId.startsWith("evaluate.") ||
      toolId.startsWith("op.")
    ) {
      const facePick = isRealTopologyFacePick(topologyContext.activePick) ? topologyContext.activePick : null;
      const needsProfile = featurePluginNeedsProfileSketch(toolId);

      if (feature.context.mode === "commandActive" || feature.context.mode === "pendingSketch") {
        feature.cancelFeature();
      }

      if (needsProfile) {
        const workingDocument = ensurePartDocument(document);
        const profileId = resolveProfileSketchId(
          workingDocument,
          sketch.context.activeSketchId,
          selectedNodeId
        );
        const profileSketch = profileId
          ? getSketchesFromDocument(workingDocument).find((entry) => entry.id === profileId) ??
            (sketch.activeSketch?.id === profileId ? sketch.activeSketch : null)
          : null;
        const hasUsableProfile = sketchHasUsableProfiles(profileSketch);
        const skipSketchEdit =
          profileId != null && (sketch.context.mode === "idle" || hasUsableProfile);

        feature.startFeatureCommand(toolId);

        if (skipSketchEdit) {
          if (sketch.context.mode !== "idle") sketch.exitSketch();
          setActiveTab("Features");
          return;
        }

        setSelectedNodeId(null);
        setActiveTab("Sketch");

        if (facePick) {
          sketch.startSketchOnPlane(facePick.id);
          return;
        }

        const planeId = resolveSketchSupportPlane(selectedNodeId, topologyContext.activePick);
        if (planeId) {
          if (isDefaultPlaneId(planeId)) focusCameraOnNode(planeId);
          sketch.startSketchOnPlane(planeId);
        } else {
          sketch.enterPlanePick();
        }
        return;
      }

      feature.handleRibbonTool(toolId);
      if (
        toolId.startsWith("feature.") ||
        toolId.startsWith("surface.") ||
        toolId.startsWith("direct.") ||
        toolId.startsWith("op.")
      ) {
        setActiveTab("Features");
      }
      return;
    }
  };

  const focusCameraOnNode = useCallback((nodeId: string): void => {
    const layout = planeLayoutForId(nodeId);
    if (layout) {
      setCameraPreset({ ...layout.camera });
      return;
    }
    if (nodeId === "origin") {
      setCameraPreset({ x: 120, y: -220, z: 160 });
    }
  }, []);

  const handleTreeContextAction = useCallback(
    (actionId: TreeContextActionId, nodeId: string, nodeKind: string, _nodeLabel: string): void => {
      setSelectedNodeId(nodeId);
      switch (actionId) {
        case "sketch": {
          const planeId = resolveSketchSupportPlane(nodeId, topologyContext.activePick);
          if (planeId) {
            setActiveTab("Sketch");
            if (isDefaultPlaneId(planeId)) focusCameraOnNode(planeId);
            sketch.startSketchOnPlane(planeId);
          }
          break;
        }
        case "edit_sketch":
          handleEditSketch(nodeId);
          break;
        case "edit_feature":
          void enterFeatureEdit(nodeId);
          break;
        case "normal_to":
          if (isDefaultPlaneId(nodeId)) {
            sketch.setContext((prev) => ({ ...prev, normalToLocked: true, activePlaneId: nodeId as DefaultPlaneId }));
            focusCameraOnNode(nodeId);
          } else if (nodeKind === "user_datum_plane") {
            const op = getOperations(document).find((entry) => String(entry.id) === nodeId);
            const refId = String(op?.referencePlaneId ?? "front_plane");
            if (isDefaultPlaneId(refId)) {
              sketch.setContext((prev) => ({ ...prev, normalToLocked: true, activePlaneId: refId as DefaultPlaneId }));
            }
            focusCameraOnNode(refId);
          }
          break;
        case "offset_plane":
          if (isDefaultPlaneId(nodeId)) {
            setActiveTab("Features");
            feature.startOffsetPlaneFromReference(nodeId, 0);
          }
          break;
        case "hide":
          setHiddenReferenceIds((prev) => new Set(prev).add(nodeId));
          break;
        case "show":
          setHiddenReferenceIds((prev) => {
            const next = new Set(prev);
            next.delete(nodeId);
            return next;
          });
          break;
        case "zoom_to_selection":
          focusCameraOnNode(nodeId);
          break;
        case "rollback_to_here": {
          if (!document) break;
          const ops = getOperations(document);
          const index = ops.findIndex((op) => op.id === nodeId);
          if (index >= 0) handleRollbackChange(index >= ops.length - 1 ? null : index);
          break;
        }
        case "delete":
          if (!document) break;
          if (nodeKind === "sketch" || nodeKind === "sketch_3d" || nodeKind === "derived_sketch") {
            handleDocumentChange(removeSketchAndDependentOperations(document as Record<string, unknown>, nodeId));
          } else if (nodeKind === "feature" || nodeKind === "user_datum_plane") {
            const operations = ((document.operations ?? document.features ?? []) as Array<Record<string, unknown>>).filter(
              (op) => op.id !== nodeId
            );
            handleDocumentChange({ ...document, operations, features: operations });
          }
          if (selectedNodeId === nodeId) setSelectedNodeId(null);
          break;
        case "properties":
          break;
        default:
          break;
      }
    },
    [document, enterFeatureEdit, feature, focusCameraOnNode, handleDocumentChange, handleEditSketch, handleRollbackChange, selectedNodeId, sketch, topologyContext.activePick]
  );

  const handleSketchSupportPlaneSync = useCallback(
    (sketchId: string, plane: { origin: [number, number, number]; normal: [number, number, number]; xAxis?: [number, number, number] }) => {
      if (!document) return;
      const sketches = getSketchesFromDocument(document);
      const index = sketches.findIndex((sketch) => sketch.id === sketchId);
      if (index < 0) return;
      const sketch = sketches[index];
      if (sketch.support?.kind !== "planar_face") return;
      const next = structuredClone(document) as Record<string, unknown>;
      const nextSketches = [...((next.sketches as typeof sketches) ?? [])];
      nextSketches[index] = {
        ...sketch,
        plane: {
          kind: "custom",
          origin: plane.origin,
          normal: plane.normal,
          ...(plane.xAxis ? { xAxis: plane.xAxis } : {}),
        },
      };
      next.sketches = nextSketches;
      handleDocumentChange(next);
    },
    [document, handleDocumentChange]
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== "Delete" && event.key !== "Backspace") return;
      const target = event.target;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        (target instanceof HTMLElement && target.isContentEditable)
      ) {
        return;
      }
      if (!selectedNodeId || !document) return;
      if (feature.context.mode === "commandActive") return;

      const nodeKind = resolveTreeNodeKind(document, selectedNodeId);
      if (!nodeKind) return;
      const menuItems = treeContextMenuItems({ id: selectedNodeId, label: "", kind: nodeKind });
      if (!menuItems.some((item) => item.id === "delete" && !item.disabled)) return;

      event.preventDefault();
      if (sketch.context.activeSketchId === selectedNodeId) sketch.exitSketch();
      handleTreeContextAction("delete", selectedNodeId, nodeKind, "");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    document,
    feature.context.mode,
    handleTreeContextAction,
    selectedNodeId,
    sketch,
  ]);

  const handlePlanePickSelect = useCallback(
    (planeId: DefaultPlaneId) => {
      focusCameraOnNode(planeId);
      if (sketch.context.mode !== "planePick") {
        if (selectedNodeId && document && getSketchesFromDocument(document).some((s) => s.id === selectedNodeId)) {
          setSelectedNodeId(null);
        }
        return;
      }
      setSelectedNodeId(planeId);
      sketch.startSketchOnPlane(planeId);
    },
    [document, focusCameraOnNode, selectedNodeId, sketch]
  );

  const offsetReferenceId =
    feature.context.draft?.referencePlaneId ??
    (feature.context.draft?.op === "datum_plane" ? selectedNodeId : null);

  const shouldShowRibbonPlugin = useCallback(
    (plugin: { id: string }) => {
      if (plugin.id === "sketch.exit") {
        return sketch.context.activeSketchId != null;
      }
      return true;
    },
    [sketch.context.activeSketchId]
  );

  const offsetPreviewMm = useMemo(() => {
    if (feature.context.mode !== "commandActive" || feature.context.draft?.op !== "datum_plane") return null;
    const mm = feature.context.draft.offsetMm ?? feature.context.draft.distanceMm ?? 0;
    if (!offsetDragActive && mm === 0) return null;
    return mm;
  }, [feature.context, offsetDragActive]);

  const datumPlaneActive =
    feature.context.mode === "commandActive" && feature.context.draft?.op === "datum_plane";

  const selectedReferencePlaneLabel = useMemo(() => {
    if (!selectedNodeId || !isDefaultPlaneId(selectedNodeId) || hiddenReferenceIds.has(selectedNodeId)) return null;
    if (partHasSketches(document) || partHasGeometryFeatures(document)) return null;
    return planeLayoutForId(selectedNodeId)?.label ?? null;
  }, [selectedNodeId, hiddenReferenceIds, document]);

  const editingDatumFeatureId =
    feature.context.mode === "commandActive" && feature.context.draft?.op === "datum_plane"
      ? feature.context.draft.id
      : null;

  const handleFeatureAccept = useCallback(async () => {
    const draft = feature.context.draft;
    const wasEditingExisting = feature.context.isEditingExistingFeature;
    const acceptedId = draft?.id;
    const acceptedOp = draft?.op;
    const solidSnapshot =
      draft?.op === "sketch_extrude" ? captureExtrudePreviewSnapshot(document, draft) : null;
    const perfSeq = solidSnapshot ? startEndToEnd() : null;
    if (solidSnapshot && perfSeq != null) {
      startVisualFeedback(perfSeq);
    }

    const nextDoc = feature.acceptFeature();
    if (!nextDoc) return;

    if (wasEditingExisting) {
      setSelectedNodeId(null);
    }

    if (acceptedOp === "datum_plane" && acceptedId) {
      setSelectedNodeId(acceptedId);
      setActiveTab("Features");
      await autoSavePartDocument(nextDoc);
      return;
    }

    if (sketch.context.mode !== "idle") {
      sketch.exitSketch();
    }

    if (mode !== "part" || !irPath) return;

    if (!partHasGeometryFeatures(nextDoc)) {
      await autoSavePartDocument(nextDoc);
      return;
    }

    const { generation, signal } = beginExclusiveRebuild();

    const saved = await autoSavePartDocument(nextDoc);
    if (!saved) {
      setBuildStatus("Save failed after feature accept.");
      setSaveStatus("Save failed");
      setPendingSolidPreview(null);
      setKernelBuildActive(false);
      if (perfSeq != null) finishEndToEnd(perfSeq);
      return;
    }

    if (solidSnapshot) {
      setPendingSolidPreview(solidSnapshot);
      setKernelBuildActive(true);
    } else if (perfSeq == null) {
      startEndToEnd();
    }

    setBuildStatus("Saving & building…");
    setSaveStatus("Saving…");
    setViewportNotice(null);
    const payload = ensurePartDocument(nextDoc);
    void rebuildPartWithDocument(irPath, artifactRoot, payload, { signal }).then(async (response) => {
      if (!isRebuildGenerationCurrent(generation)) {
        return;
      }
      if (response.aborted) {
        return;
      }
      if (response.success) {
        setSaveStatus("Saved");
        setBuildStatus("Build complete");
        setViewportNotice(null);
        setArtifactRefreshKey((value) => value + 1);
        setDocument(nextDoc);
      } else {
        const message = response.errors?.[0] ?? "unknown error";
        setBuildStatus(`Build failed: ${message}`);
        setViewportNotice(`Build failed: ${message}`);
        setPendingSolidPreview(null);
        setKernelBuildActive(false);
        if (perfSeq != null) finishEndToEnd(perfSeq);
      }
    });
  }, [artifactRoot, autoSavePartDocument, document, feature, irPath, irUrl, mode, sketch]);

  const handleKernelMeshLoaded = useCallback(() => {
    setPendingSolidPreview(null);
    setKernelBuildActive(false);
  }, []);

  const syncRollbackIndexStable = feature.syncRollbackIndex;
  useEffect(() => {
    syncRollbackIndexStable(getRollbackIndex(document));
  }, [document, syncRollbackIndexStable]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (feature.context.mode === "commandActive") {
        e.preventDefault();
        void handleFeatureCancel();
      } else if (feature.context.mode === "pendingSketch") {
        feature.cancelPendingFeature();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [feature, handleFeatureCancel]);

  useEffect(() => {
    if (!irUrl) return;
    void loadDocumentFromUrl(irUrl)
      .then((loaded) => {
        setDocument(loaded);
        setSaveStatus("Saved");
      })
      .catch(() => {
        // FeatureManagerTree may still load via its own fetch.
      });
  }, [irUrl]);

  const activeRibbonToolId = sketch.context.activeToolId ?? feature.context.activeToolId;
  const partLabel = String(document?.partId ?? irPath?.split("/").pop()?.replace(".part-ir.json", "") ?? "Part");

  return (
    <div
      className={`modeling-studio ${sketch.context.normalToLocked ? "is-normal-to" : ""}`}
      data-sketch-mode={sketch.context.mode}
      data-feature-mode={feature.context.mode}
      {...perfAttrs}
    >
      <header className="modeling-studio__titlebar">
        <StudioFileMenu
          mode={mode}
          onNewPart={(partId, templateId) => void handleNewPart(partId, templateId)}
        />
        <div className="modeling-studio__title">TurboForge Modeling Studio</div>
        <div className="modeling-studio__doc-meta">
          {mode === "assembly" ? "Editing Assembly" : `Editing Part · ${partLabel}`}
          {sketch.context.activeSketchId ? ` · Sketch: ${sketch.activeSketch?.name ?? sketch.context.activeSketchId}` : ""}
          {feature.context.mode === "pendingSketch"
            ? ` · Pending: ${feature.context.pendingToolId?.replace(/^feature\./, "") ?? "feature"}`
            : feature.context.mode !== "idle"
              ? ` · Feature: ${feature.context.draft?.name ?? feature.context.activeFeatureId}`
              : ""}
        </div>
      </header>

      <nav className="modeling-studio__ribbon-tabs" aria-label="Ribbon tabs">
        {ribbonTabs.map((tab) => (
          <button
            key={tab}
            type="button"
            className={activeTab === tab ? "is-active" : ""}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </nav>

      <div className="modeling-studio__ribbon-tools" role="toolbar" aria-label={`${activeTab} tools`}>
        <RibbonToolbar
          activeTab={activeTab}
          activeToolId={activeRibbonToolId}
          activeToolVariant={sketch.context.activeToolVariant}
          toolVariants={sketch.context.toolVariants}
          onToolClick={handleRibbonClick}
          shouldShowPlugin={shouldShowRibbonPlugin}
          trailing={
            <>
              {activeTab === "Sheet Metal" ? (
                <>
                  <RibbonToolButton
                    label="Folded"
                    symbol="folded_view"
                    active={displayMode === "folded"}
                    onClick={() => setDisplayMode("folded")}
                  />
                  <RibbonToolButton
                    label="Flat Pattern"
                    symbol="flat_pattern"
                    active={displayMode === "flat"}
                    onClick={() => setDisplayMode("flat")}
                  />
                </>
              ) : null}
              <RibbonToolButton label="Rebuild" symbol="rebuild" primary onClick={() => void handleRebuild()} />
            </>
          }
        />
      </div>

      <div className="modeling-studio__workspace">
        <FeatureManagerTree
          mode={mode}
          document={document}
          artifactRoot={artifactRoot}
          irUrl={irUrl}
          selectedNodeId={selectedNodeId}
          onSelectNode={setSelectedNodeId}
          onDocumentLoaded={setDocument}
          onEditSketch={handleEditSketch}
          onStartSketchOnPlane={sketch.startSketchOnPlane}
          onEditFeature={enterFeatureEdit}
          onTreeContextAction={handleTreeContextAction}
          rollbackIndex={feature.context.rollbackIndex}
          onRollbackChange={handleRollbackChange}
        />

        <Viewport
          meshRevision={artifactRefreshKey}
          artifactRoot={artifactRoot}
          document={document}
          mode={mode}
          displayMode={displayMode}
          selectedNodeId={selectedNodeId}
          hiddenReferenceIds={hiddenReferenceIds}
          offsetPreviewMm={offsetPreviewMm}
          offsetReferenceId={offsetReferenceId}
          offsetDragActive={offsetDragActive}
          datumPlaneActive={datumPlaneActive}
          editingDatumFeatureId={editingDatumFeatureId}
          cameraPreset={cameraPreset}
          onOffsetPlaneDragStart={(planeId, ctrlKey) => {
            if (!ctrlKey) return;
            setSelectedNodeId(planeId);
            setActiveTab("Features");
            feature.startOffsetPlaneFromReference(planeId, 0);
            setOffsetDragActive(true);
          }}
          onOffsetPlaneDragMove={(planeId, offsetMm) => {
            feature.updateDraft({ offsetMm, distanceMm: offsetMm, referencePlaneId: planeId });
          }}
          onOffsetPlaneDragEnd={() => {
            setOffsetDragActive(false);
          }}
          sketchContext={sketch.context}
          activeSketch={sketch.activeSketch}
          activeToolId={sketch.context.activeToolId}
          onSketchPointerCommit={sketch.handlePointerCommit}
          onSketchDraftUpdate={sketch.handleDraftUpdate}
          onSketchSnap={sketch.handleSnapUpdate}
          onSketchSelectEntities={sketch.handleSelectEntities}
          onSketchPendingDimension={sketch.handlePendingDimension}
          onSketchSmartDimensionPick={sketch.handleSmartDimensionPick}
          onSketchClearSelection={sketch.handleClearSelection}
          onSketchHandleDrag={sketch.handleHandleDrag}
          onSketchInference={(glyph) => sketch.setContext((prev) => ({ ...prev, inferenceGlyph: glyph }))}
          onExitSketch={handleExitSketch}
          onPlanePickSelect={handlePlanePickSelect}
          topologyContext={topologyContext}
          onTopologyContextChange={setTopologyContext}
          viewportStyle={viewportStyle}
          onViewportStyleChange={setViewportStyle}
          onFacePick={(faceId) => {
            if (feature.context.mode === "commandActive") {
              feature.updateDraft({ faceRef: faceId });
            }
          }}
          onSelectNode={setSelectedNodeId}
          onSketchSupportPlaneSync={handleSketchSupportPlaneSync}
          featureContext={feature.context}
          buildNotice={viewportNotice}
          pendingSolidPreview={pendingSolidPreview}
          kernelBuildActive={kernelBuildActive}
          onKernelMeshLoaded={handleKernelMeshLoaded}
        />

        <div className="modeling-studio__right-stack">
          <PropertyManager
            mode={mode}
            document={document}
            selectedNodeId={selectedNodeId}
            onDocumentChange={handleDocumentChange}
            sketchContext={sketch.context}
            activeSketch={sketch.activeSketch}
            featureContext={feature.context}
            onFeatureUpdate={feature.updateDraft}
            onFeatureAccept={handleFeatureAccept}
            onFeatureCancel={() => void handleFeatureCancel()}
            onEditFeature={enterFeatureEdit}
            topologyContext={topologyContext}
            onApplyDocumentJson={handleApplyDocumentJson}
            onSketchToolVariant={sketch.setToolVariant}
            onCommitDimension={sketch.commitPendingDimension}
            onCancelSketchTool={sketch.cancelActiveSketchTool}
            onCommitRelation={sketch.commitRelation}
            onRemoveDimension={sketch.handleRemoveDimension}
            onRemoveRelation={sketch.handleRemoveRelation}
          />
          {/* Task pane dock disabled pending design-library integration with the larger application shell. */}
          {/* <TaskPane panels={studioPanelPlugins} artifactRoot={artifactRoot} buildStatus={buildStatus} displayMode={displayMode} /> */}
        </div>
      </div>

      <StatusBar
        mode={mode}
        artifactRoot={artifactRoot}
        saveStatus={saveStatus}
        buildStatus={buildStatus}
        sketchContext={sketch.context}
        featureContext={feature.context}
        topologyContext={topologyContext}
        topologyIndex={topologyIndex}
        selectedReferencePlaneLabel={selectedReferencePlaneLabel}
      />
    </div>
  );
}
