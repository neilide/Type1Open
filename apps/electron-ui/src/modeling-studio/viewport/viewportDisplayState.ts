import type { StudioDocument, StudioMode } from "../ModelingStudioApp";
import type { FeatureDraft, FeatureModeContext } from "../controllers/featureModeController";
import { getOperations } from "../controllers/featureModeController";
import { rolledBackOperationIds } from "../controllers/historyTreeController";
import {
  defaultPlanesPickableInViewport,
  isEmptyHomeViewport,
  isUserDatumPlaneId,
  listUserDatumPlanes,
} from "../controllers/referenceGeometryPolicy";
import type { SketchModeContext, SketchRecord } from "../controllers/sketchModeController";
import { getSketchesFromDocument, isSketchEditingMode, INITIAL_SKETCH_CONTEXT } from "../controllers/sketchModeController";
import { isDefaultPlaneId } from "../controllers/treeContextMenuController";
import type { TopologyPickContext } from "../controllers/topologyPickController";
import { resolveAllClosedProfileLoops } from "./featurePreviewProfile";
import { resolvePlaneIdFromSketch } from "./sketchPlaneFrame";

export interface ExtrudePreviewState {
  profileLoops: ReturnType<typeof resolveAllClosedProfileLoops>;
  planeId: string | null;
  profileSketch: SketchRecord | null;
  depthMm: number;
  symmetric: boolean;
  endCondition: string;
  boolean: unknown;
  flipSideToCut: boolean;
}

/** Snapshot extrude preview params from an active feature draft (call before accept clears context). */
export function captureExtrudePreviewSnapshot(
  document: StudioDocument | null | undefined,
  draft: FeatureDraft | null | undefined
): ExtrudePreviewState | null {
  if (!document || !draft || draft.op !== "sketch_extrude" || !draft.profileRef) return null;
  const profileSketch = getSketchesFromDocument(document).find((sketch) => sketch.id === draft.profileRef) ?? null;
  const profileLoops = resolveAllClosedProfileLoops(profileSketch);
  if (!profileLoops.length) return null;
  return {
    profileLoops,
    planeId: resolvePlaneIdFromSketch(profileSketch, null),
    profileSketch,
    depthMm: Number(draft.depthMm ?? 10),
    symmetric: Boolean(draft.symmetric),
    endCondition: draft.endCondition ?? "blind",
    boolean: draft.boolean,
    flipSideToCut: Boolean(draft.flipSideToCut),
  };
}

export interface ViewportDisplayState {
  ctx: SketchModeContext;
  isSketchEditing: boolean;
  sketchActivePlaneId: string | null;
  emptyHomeView: boolean;
  viewportPlanesPickable: boolean;
  userDatumPlanes: ReturnType<typeof listUserDatumPlanes>;
  selectedUserDatumId: string | null;
  featureCommandActive: boolean;
  isEditingExistingFeature: boolean;
  extrudePreview: ExtrudePreviewState | null;
  featureEditProfileSketch: SketchRecord | null;
  treeSelectedSketch: SketchRecord | null;
  treeSelectedFeatureProfileSketch: SketchRecord | null;
  treeSelectedSketchPlaneId: string | null;
  treeSelectedFeatureProfilePlaneId: string | null;
  activeFacePick: { id: string; kind: "face" } | null;
  referenceHighlightId: string | null;
  showReferenceGeometry: boolean;
  showHandles: boolean;
  lockedFeaturePlaneId: string | null;
  sketchForDisplay: SketchRecord | null;
  sketchDisplayEmphasis: "selected" | "default";
  showSketchOverlay: boolean;
}

export function computeViewportDisplayState(options: {
  document: StudioDocument | null | undefined;
  mode: StudioMode;
  hasLoadedPartMesh: boolean;
  shouldLoadPartMesh: boolean;
  sketchContext: SketchModeContext | undefined;
  activeSketch: SketchRecord | null | undefined;
  featureContext: FeatureModeContext | undefined;
  topologyContext: TopologyPickContext | undefined;
  selectedNodeId: string | null | undefined;
  offsetDragActive: boolean;
  datumPlaneActive: boolean;
  hiddenReferenceIds: ReadonlySet<string>;
}): ViewportDisplayState {
  const {
    document,
    hasLoadedPartMesh,
    shouldLoadPartMesh,
    sketchContext,
    activeSketch = null,
    featureContext,
    topologyContext,
    selectedNodeId = null,
    offsetDragActive,
    datumPlaneActive,
    hiddenReferenceIds,
  } = options;

  const ctx = sketchContext ?? INITIAL_SKETCH_CONTEXT;
  const isSketchEditing = isSketchEditingMode(ctx.mode);
  const sketchActivePlaneId = isSketchEditing ? resolvePlaneIdFromSketch(activeSketch, ctx.activePlaneId) : null;
  const doc = document ?? null;
  const emptyHomeView = isEmptyHomeViewport({
    document: doc,
    hasLoadedPartMesh,
    isSketchEditing,
    expectsPartMesh: shouldLoadPartMesh,
  });
  const viewportPlanesPickable = defaultPlanesPickableInViewport(emptyHomeView);

  const rolledBack = rolledBackOperationIds(doc);
  const userDatumPlanes = listUserDatumPlanes(doc).filter((plane) => !rolledBack.has(plane.id));
  const selectedUserDatumId = isUserDatumPlaneId(doc, selectedNodeId) ? selectedNodeId : null;

  const featureCommandActive = featureContext?.mode === "commandActive";
  const isEditingExistingFeature = Boolean(featureContext?.isEditingExistingFeature);

  let extrudePreview: ExtrudePreviewState | null = null;
  if (featureCommandActive && featureContext?.draft && featureContext.draft.op === "sketch_extrude") {
    const draft = featureContext.draft;
    if (draft.profileRef) {
      const profileSketch = getSketchesFromDocument(doc).find((sketch) => sketch.id === draft.profileRef) ?? null;
      const profileLoops = resolveAllClosedProfileLoops(profileSketch);
      if (profileLoops.length) {
        extrudePreview = {
          profileLoops,
          planeId: resolvePlaneIdFromSketch(profileSketch, null),
          profileSketch,
          depthMm: Number(draft.depthMm ?? 10),
          symmetric: Boolean(draft.symmetric),
          endCondition: draft.endCondition ?? "blind",
          boolean: draft.boolean,
          flipSideToCut: Boolean(draft.flipSideToCut),
        };
      }
    }
  }

  const featureEditProfileSketch = extrudePreview?.profileSketch ?? null;

  const treeSelectedSketch =
    !selectedNodeId || !doc || isSketchEditing
      ? null
      : getSketchesFromDocument(doc).find((sketch) => sketch.id === selectedNodeId) ?? null;

  let treeSelectedFeatureProfileSketch: SketchRecord | null = null;
  if (selectedNodeId && doc && !isSketchEditing && featureContext?.mode !== "commandActive") {
    const op = getOperations(doc as Record<string, unknown>).find((operation) => operation.id === selectedNodeId);
    if (op) {
      const opName = String(op.op ?? "");
      if (opName === "sketch_extrude" || opName === "sketch_revolve") {
        const profileRef = (op.profileRef ?? op.profile) as string | undefined;
        if (profileRef) {
          treeSelectedFeatureProfileSketch =
            getSketchesFromDocument(doc).find((sketch) => sketch.id === profileRef) ?? null;
        }
      }
    }
  }

  const treeSelectedSketchPlaneId = treeSelectedSketch
    ? resolvePlaneIdFromSketch(treeSelectedSketch, treeSelectedSketch.support?.planeId ?? null)
    : null;

  const treeSelectedFeatureProfilePlaneId = treeSelectedFeatureProfileSketch
    ? resolvePlaneIdFromSketch(treeSelectedFeatureProfileSketch, null)
    : null;

  const activeTopologyPick = topologyContext?.activePick;
  const activeFacePick: { id: string; kind: "face" } | null =
    activeTopologyPick?.kind === "face" ? { id: activeTopologyPick.id, kind: "face" } : null;

  const referenceHighlightId = isSketchEditing
    ? sketchActivePlaneId
    : featureCommandActive && extrudePreview?.planeId
      ? extrudePreview.planeId
      : extrudePreview?.planeId && isDefaultPlaneId(extrudePreview.planeId)
        ? extrudePreview.planeId
        : treeSelectedSketchPlaneId && isDefaultPlaneId(treeSelectedSketchPlaneId)
          ? treeSelectedSketchPlaneId
          : ctx.mode === "planePick" && selectedNodeId && isDefaultPlaneId(selectedNodeId)
            ? selectedNodeId
            : selectedUserDatumId
              ? selectedUserDatumId
              : emptyHomeView && selectedNodeId && isDefaultPlaneId(selectedNodeId)
                ? selectedNodeId
                : null;

  const showReferenceGeometry =
    ctx.mode === "idle" ||
    ctx.mode === "planePick" ||
    isSketchEditing ||
    extrudePreview != null ||
    treeSelectedSketch != null ||
    offsetDragActive ||
    datumPlaneActive ||
    emptyHomeView ||
    selectedUserDatumId != null;

  const showHandles =
    viewportPlanesPickable &&
    showReferenceGeometry &&
    !isSketchEditing &&
    selectedNodeId != null &&
    isDefaultPlaneId(selectedNodeId) &&
    !hiddenReferenceIds.has(selectedNodeId);

  const lockedFeaturePlaneId = featureCommandActive && extrudePreview ? extrudePreview.planeId : null;

  const sketchForDisplay = isSketchEditing
    ? activeSketch
    : featureCommandActive && extrudePreview?.profileSketch
      ? extrudePreview.profileSketch
      : treeSelectedSketch;

  const sketchDisplayEmphasis =
    featureCommandActive && featureEditProfileSketch
      ? ("selected" as const)
      : treeSelectedSketch && !isSketchEditing
        ? ("selected" as const)
        : ("default" as const);

  const showSketchOverlay =
    isSketchEditing ||
    (featureCommandActive && featureEditProfileSketch != null) ||
    treeSelectedSketch != null;

  return {
    ctx,
    isSketchEditing,
    sketchActivePlaneId,
    emptyHomeView,
    viewportPlanesPickable,
    userDatumPlanes,
    selectedUserDatumId,
    featureCommandActive,
    isEditingExistingFeature,
    extrudePreview,
    featureEditProfileSketch,
    treeSelectedSketch,
    treeSelectedFeatureProfileSketch,
    treeSelectedSketchPlaneId,
    treeSelectedFeatureProfilePlaneId,
    activeFacePick,
    referenceHighlightId,
    showReferenceGeometry,
    showHandles,
    lockedFeaturePlaneId,
    sketchForDisplay,
    sketchDisplayEmphasis,
    showSketchOverlay,
  };
}
