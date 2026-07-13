import { formatSketchPlaneLabel, type SketchModeContext, type SketchModeState, type SketchRecord } from "../controllers/sketchModeController";

interface SketchHudProps {
  inferenceGlyph: string | null;
  mode: SketchModeState;
  planeId: string | null;
  sketch?: SketchRecord | null;
  sketchContext?: SketchModeContext;
}

export function SketchHud({ inferenceGlyph, mode, planeId, sketch, sketchContext }: SketchHudProps): React.JSX.Element {
  const planeLabel = formatSketchPlaneLabel(planeId);
  const ctx = sketchContext;
  return (
    <div
      className="sketch-hud"
      data-testid="sketch-viewport"
      data-sketch-mode={mode}
      data-sketch-tool={ctx?.activeToolId ?? ""}
      data-sketch-variant={ctx?.activeToolVariant ?? ""}
      data-preview-kind={ctx?.previewKind ?? "none"}
      data-selected-entities={ctx?.selectedEntityIds?.join(",") ?? ""}
      data-snap-kind={ctx?.snapCandidate?.kind ?? ""}
      data-dimension-count={sketch?.dimensions?.length ?? 0}
      data-last-dimension-id={sketchContext?.lastDimensionId ?? ""}
      data-pending-dimension={ctx?.pendingDimension?.parameter ?? ""}
    >
      {inferenceGlyph ? (
        <div className="sketch-inference-glyph" data-testid="sketch-inference">
          {inferenceGlyph}
        </div>
      ) : null}
      {planeLabel ? (
        <div className="sketch-plane-badge" data-testid="sketch-active-plane">
          Sketch on {planeLabel}
        </div>
      ) : null}
      <div className="sketch-entity-index" aria-hidden="true">
        {(sketch?.entities ?? []).map((entity) => (
          <span key={String(entity.id)} data-entity-id={String(entity.id)} />
        ))}
      </div>
      <div className="sketch-dimension-index" aria-hidden="true">
        {(sketch?.dimensions ?? []).map((dimension) => (
          <span key={String(dimension.id)} data-dimension-id={String(dimension.id)} />
        ))}
      </div>
    </div>
  );
}
