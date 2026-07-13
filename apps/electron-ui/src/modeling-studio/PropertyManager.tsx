import { useEffect, useMemo, useState } from "react";
import type { StudioDocument, StudioMode } from "./ModelingStudioApp";
import type { SketchModeContext, SketchRecord } from "./controllers/sketchModeController";
import { getToolDef } from "./sketch/sketchToolRegistry";
import type { FeatureModeContext } from "./controllers/featureModeController";
import type { TopologyPickContext } from "./controllers/topologyPickController";
import { FeaturePropertyPanel } from "./feature/FeaturePropertyPanel";
import { SketchToolVariantPicker } from "./components/SketchToolVariantPicker";
import { isDefaultPlaneId } from "./controllers/treeContextMenuController";
import { planeLayoutForId } from "./controllers/referenceGeometryController";
import { partHasGeometryFeatures, partHasSketches } from "./controllers/referenceGeometryPolicy";
import { allowedRelationsForSelection, relationLabel } from "./sketch/sketchRelationCatalog";

interface PropertyManagerProps {
  mode: StudioMode;
  document: StudioDocument;
  selectedNodeId: string | null;
  onDocumentChange: (document: StudioDocument) => void;
  sketchContext?: SketchModeContext;
  activeSketch?: SketchRecord | null;
  featureContext?: FeatureModeContext;
  onFeatureUpdate?: (patch: Record<string, unknown>) => void;
  onFeatureAccept?: () => void;
  onFeatureCancel?: () => void;
  onEditFeature?: (featureId: string) => void;
  topologyContext?: TopologyPickContext;
  onApplyDocumentJson?: (text: string) => string | null;
  onSketchToolVariant?: (toolId: string, variant: string) => void;
  onCommitDimension?: (valueMm: number) => void;
  onCancelSketchTool?: () => void;
  onCommitRelation?: (kind: string) => void;
  onRemoveDimension?: (dimensionId: string) => void;
  onRemoveRelation?: (relationId: string) => void;
}

export function PropertyManager({
  mode,
  document,
  selectedNodeId,
  onDocumentChange,
  sketchContext,
  activeSketch,
  featureContext,
  onFeatureUpdate,
  onFeatureAccept,
  onFeatureCancel,
  onEditFeature,
  topologyContext,
  onApplyDocumentJson,
  onSketchToolVariant,
  onCommitDimension,
  onCancelSketchTool,
  onCommitRelation,
  onRemoveDimension,
  onRemoveRelation,
}: PropertyManagerProps): React.JSX.Element {
  const [advanced, setAdvanced] = useState(false);
  const [jsonDraft, setJsonDraft] = useState("");
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [dimensionValue, setDimensionValue] = useState("");

  useEffect(() => {
    if (sketchContext?.pendingDimension) {
      setDimensionValue(String(sketchContext.pendingDimension.valueMm));
    }
  }, [sketchContext?.pendingDimension]);

  const relationOptions = useMemo(() => {
    if (!activeSketch || !sketchContext) return [];
    return allowedRelationsForSelection(activeSketch, sketchContext.selectedEntityIds);
  }, [activeSketch, sketchContext?.selectedEntityIds]);

  useEffect(() => {
    if (document) {
      setJsonDraft(JSON.stringify(document, null, 2));
      setJsonError(null);
    } else {
      setJsonDraft("");
    }
  }, [document]);

  const selectedPayload = useMemo(() => {
    if (!document || !selectedNodeId) return null;
    const operations = (document.operations ?? document.features ?? []) as Array<Record<string, unknown>>;
    const mates = (document.mates ?? []) as Array<Record<string, unknown>>;
    const sketches = (document.sketches ?? []) as Array<Record<string, unknown>>;
    if (mode === "assembly") return mates.find((mate) => mate.id === selectedNodeId) ?? null;
    const sketch = sketches.find((s) => s.id === selectedNodeId);
    if (sketch) return sketch;
    return operations.find((operation) => operation.id === selectedNodeId) ?? null;
  }, [document, selectedNodeId, mode]);

  const referenceSelection = useMemo(() => {
    if (!selectedNodeId) return null;
    if (selectedNodeId === "origin") return { id: "origin", label: "Origin", kind: "origin" as const };
    if (isDefaultPlaneId(selectedNodeId)) {
      const layout = planeLayoutForId(selectedNodeId);
      return { id: selectedNodeId, label: layout?.label ?? selectedNodeId, kind: "plane" as const };
    }
    return null;
  }, [selectedNodeId]);

  const selectedDatumPlane =
    selectedPayload && String(selectedPayload.op) === "datum_plane" ? selectedPayload : null;

  return (
    <aside className="modeling-studio__property-manager">
      <div className="modeling-studio__panel-title">PropertyManager</div>

      {featureContext && featureContext.mode === "commandActive" && onFeatureUpdate && onFeatureAccept && onFeatureCancel ? (
        <FeaturePropertyPanel
          context={featureContext}
          onUpdate={onFeatureUpdate}
          onAccept={onFeatureAccept}
          onCancel={onFeatureCancel}
        />
      ) : null}

      {sketchContext && sketchContext.mode === "planePick" && featureContext?.mode !== "commandActive" ? (
        <div className="modeling-studio__sketch-panel" data-testid="sketch-plane-pick-panel">
          <p><strong>Sketch</strong></p>
          {featureContext?.mode === "pendingSketch" ? (
            <p className="modeling-studio__placeholder" style={{ padding: 0 }}>
              Select a plane or face for the profile sketch, then draw and exit sketch to continue the feature.
            </p>
          ) : (
            <p className="modeling-studio__placeholder" style={{ padding: 0 }}>
              Select an existing plane in the graphics area or FeatureManager tree to begin sketching.
            </p>
          )}
        </div>
      ) : null}

      {sketchContext && sketchContext.mode !== "idle" && sketchContext.mode !== "planePick" && activeSketch && featureContext?.mode !== "commandActive" ? (
        <div className="modeling-studio__sketch-panel" data-testid="sketch-property-panel">
          <p><strong>{activeSketch.name ?? activeSketch.id}</strong></p>
          <p>Plane: {String(activeSketch.support?.planeId ?? activeSketch.plane?.kind ?? "—")}</p>
          <p>Status: {sketchContext.sketchStatus}</p>
          <p>DOF: {sketchContext.dofRemaining}</p>
          {sketchContext.activeToolId &&
          (getToolDef(sketchContext.activeToolId)?.variants.length ?? 0) > 1 ? (
            <SketchToolVariantPicker
              toolId={sketchContext.activeToolId}
              activeVariant={sketchContext.activeToolVariant}
              storedVariants={sketchContext.toolVariants}
              onSelect={(variantId) => onSketchToolVariant?.(sketchContext.activeToolId!, variantId)}
            />
          ) : null}
          {sketchContext.selectedEntityIds.length ? (
            <p data-testid="sketch-selected-count">Selected: {sketchContext.selectedEntityIds.length}</p>
          ) : null}
          {sketchContext.activeToolId === "sketch.smart_dimension" ? (
            <div className="modeling-studio__sketch-constrain" data-testid="sketch-smart-dimension-panel">
              <p><strong>Smart Dimension</strong></p>
              <p className="modeling-studio__placeholder" style={{ padding: 0 }}>
                Click an entity in the viewport to place a dimension. Edit the value below to update the last dimension.
              </p>
              {sketchContext.pendingDimension ? (
                <>
                  <p data-testid="sketch-dimension-label">{sketchContext.pendingDimension.label}</p>
                  <label className="modeling-studio__field">
                    <span>Value (mm)</span>
                    <input
                      type="number"
                      step="0.0001"
                      autoFocus
                      value={dimensionValue}
                      data-testid="sketch-dimension-value"
                      onChange={(e) => setDimensionValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          const v = Number(dimensionValue);
                          if (Number.isFinite(v)) onCommitDimension?.(v);
                        }
                        if (e.key === "Escape") {
                          e.preventDefault();
                          onCancelSketchTool?.();
                        }
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    className="modeling-studio__btn modeling-studio__btn--primary"
                    data-testid="sketch-dimension-update"
                    onClick={() => {
                      const v = Number(dimensionValue);
                      if (Number.isFinite(v)) onCommitDimension?.(v);
                    }}
                  >
                    Update Value
                  </button>
                </>
              ) : null}
            </div>
          ) : null}
          {sketchContext.activeToolId === "sketch.relations" ? (
            <div className="modeling-studio__sketch-constrain" data-testid="sketch-add-relations">
              <p><strong>Add Relations</strong></p>
              <p className="modeling-studio__placeholder" style={{ padding: 0 }}>
                Select one or two entities, then choose a relation.
              </p>
              {relationOptions.map((opt) => (
                <button
                  key={opt.kind}
                  type="button"
                  className="modeling-studio__btn"
                  data-testid={`sketch-relation-${opt.kind}`}
                  onClick={() => onCommitRelation?.(opt.kind)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          ) : null}
          {(activeSketch.dimensions ?? []).length ? (
            <div data-testid="sketch-dimensions-list">
              <p><strong>Dimensions</strong></p>
              {(activeSketch.dimensions ?? []).map((d) => (
                <div key={String(d.id)} className="modeling-studio__field" data-testid={`sketch-dimension-row-${String(d.parameter ?? d.kind)}`}>
                  <span>{String(d.parameter ?? d.kind)}: {Number(d.valueMm).toFixed(4)} mm</span>
                  <button type="button" data-testid={`sketch-dimension-delete-${String(d.id)}`} onClick={() => onRemoveDimension?.(String(d.id))}>Delete</button>
                </div>
              ))}
            </div>
          ) : null}
          {(activeSketch.relations ?? []).length ? (
            <div data-testid="sketch-relations-list">
              <p><strong>Relations</strong></p>
              {(activeSketch.relations ?? []).map((r) => (
                <div key={String(r.id)} className="modeling-studio__field">
                  <span>{relationLabel(String(r.kind))}</span>
                  <button type="button" onClick={() => onRemoveRelation?.(String(r.id))}>Delete</button>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {topologyContext?.activePick ? (
        <div className="modeling-studio__topology-panel" data-testid="topology-pick-panel">
          <p>Selected {topologyContext.activePick.kind}: {topologyContext.activePick.id}</p>
        </div>
      ) : null}

      {!selectedPayload || featureContext?.mode === "commandActive" ? (
        featureContext?.mode !== "commandActive" ? (
          referenceSelection ? (
            <div className="modeling-studio__property-form" data-testid="reference-geometry-panel">
              <p><strong>{referenceSelection.label}</strong></p>
              <p className="modeling-studio__feature-op">
                {referenceSelection.kind === "origin" ? "Default origin" : "Default reference plane"}
              </p>
              <p className="modeling-studio__placeholder" style={{ padding: 0 }}>
                Right-click in the tree for Sketch, Normal To, Offset Plane, and visibility actions.
                {partHasSketches(document) || partHasGeometryFeatures(document)
                  ? " Select planes from the FeatureManager tree when the part contains geometry."
                  : " Ctrl+drag a plane handle in the graphics area to preview an offset plane."}
              </p>
            </div>
          ) : (
            <p className="modeling-studio__placeholder">Select a feature, sketch, or mate in the FeatureManager tree.</p>
          )
        ) : null
      ) : selectedDatumPlane ? (
        <div className="modeling-studio__property-form" data-testid="user-datum-plane-panel">
          <p><strong>{String(selectedDatumPlane.name ?? selectedDatumPlane.id)}</strong></p>
          <p className="modeling-studio__feature-op">Offset reference plane</p>
          <label className="modeling-studio__field">
            <span>Reference plane</span>
            <input value={String(selectedDatumPlane.referencePlaneId ?? "")} readOnly />
          </label>
          <label className="modeling-studio__field">
            <span>Offset (mm)</span>
            <input
              type="number"
              value={Number(selectedDatumPlane.offsetMm ?? selectedDatumPlane.distanceMm ?? 0)}
              readOnly
            />
          </label>
          <button
            type="button"
            className="modeling-studio__btn modeling-studio__btn--primary"
            data-testid="user-datum-plane-edit"
            onClick={() => onEditFeature?.(String(selectedDatumPlane.id))}
          >
            Edit Plane
          </button>
        </div>
      ) : (
        <div className="modeling-studio__property-form">
          {Object.entries(selectedPayload).map(([key, value]) => (
            <label key={key} className="modeling-studio__field">
              <span>{key}</span>
              <input
                value={typeof value === "object" ? JSON.stringify(value) : String(value)}
                onChange={(event) => {
                  const next = { ...selectedPayload, [key]: event.target.value };
                  if (!document) return;
                  if (mode === "assembly") {
                    const mates = ((document.mates ?? []) as Array<Record<string, unknown>>).map((mate) =>
                      mate.id === selectedNodeId ? next : mate
                    );
                    onDocumentChange({ ...document, mates });
                  } else {
                    const sketches = (document.sketches ?? []) as Array<Record<string, unknown>>;
                    if (sketches.some((s) => s.id === selectedNodeId)) {
                      onDocumentChange({
                        ...document,
                        sketches: sketches.map((s) => (s.id === selectedNodeId ? next : s)),
                      });
                      return;
                    }
                    const operations = ((document.operations ?? document.features ?? []) as Array<Record<string, unknown>>).map(
                      (operation) => (operation.id === selectedNodeId ? next : operation)
                    );
                    onDocumentChange({ ...document, operations, features: operations });
                  }
                }}
              />
            </label>
          ))}
        </div>
      )}

      <label className="modeling-studio__advanced-toggle">
        <input type="checkbox" checked={advanced} onChange={(event) => setAdvanced(event.target.checked)} />
        Advanced JSON
      </label>
      {advanced ? (
        <div className="modeling-studio__json-panel" data-testid="document-json-panel">
          <textarea
            className="modeling-studio__json-editor"
            value={jsonDraft}
            onChange={(event) => {
              setJsonDraft(event.target.value);
              setJsonError(null);
            }}
            spellCheck={false}
          />
          {jsonError ? <p className="modeling-studio__json-error">{jsonError}</p> : null}
          <button
            type="button"
            className="modeling-studio__btn modeling-studio__btn--primary"
            data-testid="document-json-apply"
            disabled={!onApplyDocumentJson}
            onClick={() => {
              if (!onApplyDocumentJson) return;
              const error = onApplyDocumentJson(jsonDraft);
              setJsonError(error);
            }}
          >
            Apply JSON
          </button>
        </div>
      ) : null}
    </aside>
  );
}
