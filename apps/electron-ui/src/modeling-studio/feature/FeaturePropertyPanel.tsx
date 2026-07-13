import type { FeatureDraft } from "../controllers/featureModeController";
import type { FeatureModeContext } from "../controllers/featureModeController";

interface FeaturePropertyPanelProps {
  context: FeatureModeContext;
  onUpdate: (patch: Partial<FeatureDraft>) => void;
  onAccept: () => void;
  onCancel: () => void;
}

export function FeaturePropertyPanel({
  context,
  onUpdate,
  onAccept,
  onCancel,
}: FeaturePropertyPanelProps): React.JSX.Element | null {
  const draft = context.draft;
  if (!draft || context.mode !== "commandActive") return null;

  const isExtrude = draft.op === "sketch_extrude";
  const isRevolve = draft.op === "sketch_revolve";
  const isFillet = draft.op === "fillet";
  const isChamfer = draft.op === "chamfer";
  const isShell = draft.op === "shell";
  const isPattern = draft.op === "linear_pattern" || draft.op === "circular_pattern_3d";
  const isDatumPlane = draft.op === "datum_plane";

  return (
    <div className="modeling-studio__feature-panel" data-testid="feature-property-panel">
      <p><strong>{draft.name}</strong></p>
      <p className="modeling-studio__feature-op">{draft.op} · {draft.boolean === "cut" ? "Cut" : "Boss"}</p>

      {isDatumPlane ? (
        <>
          <label className="modeling-studio__field">
            <span>Reference plane</span>
            <input
              value={draft.referencePlaneId ?? ""}
              onChange={(e) => onUpdate({ referencePlaneId: e.target.value })}
              data-testid="datum-reference-plane"
            />
          </label>
          <label className="modeling-studio__field">
            <span>Offset (mm)</span>
            <input
              type="number"
              value={draft.offsetMm ?? draft.distanceMm ?? 0}
              onChange={(e) => {
                const offsetMm = Number(e.target.value);
                onUpdate({ offsetMm, distanceMm: offsetMm });
              }}
              data-testid="datum-offset-mm"
            />
          </label>
          <p className="modeling-studio__feature-op">Drag with Ctrl+LMB on a plane handle to preview offset.</p>
        </>
      ) : null}

      {!isDatumPlane ? (
      <label className="modeling-studio__field">
        <span>Profile / Sketch</span>
        <input
          value={draft.profileRef ?? ""}
          onChange={(e) => onUpdate({ profileRef: e.target.value })}
          data-testid="feature-profile-ref"
        />
      </label>
      ) : null}

      {draft.op === "sketch_sweep" ? (
        <label className="modeling-studio__field">
          <span>Path</span>
          <input value={draft.pathRef ?? ""} onChange={(e) => onUpdate({ pathRef: e.target.value })} />
        </label>
      ) : null}

      {isExtrude ? (
        <>
          <label className="modeling-studio__field">
            <span>Depth (mm)</span>
            <input
              type="number"
              value={draft.depthMm ?? 10}
              onChange={(e) => onUpdate({ depthMm: Number(e.target.value) })}
              data-testid="feature-depth-mm"
            />
          </label>
          <label className="modeling-studio__field">
            <span>End condition</span>
            <select
              value={draft.endCondition ?? "blind"}
              onChange={(e) => onUpdate({ endCondition: e.target.value as FeatureDraft["endCondition"] })}
              data-testid="feature-end-condition"
            >
              <option value="blind">Blind</option>
              <option value="through_all">Through All</option>
              <option value="up_to_surface">Up To Surface</option>
              <option value="mid_plane">Mid Plane</option>
            </select>
          </label>
          <label className="modeling-studio__field modeling-studio__field--checkbox">
            <input type="checkbox" checked={Boolean(draft.symmetric)} onChange={(e) => onUpdate({ symmetric: e.target.checked })} />
            <span>Symmetric</span>
          </label>
          {draft.boolean === "cut" ? (
            <label className="modeling-studio__field modeling-studio__field--checkbox">
              <input
                type="checkbox"
                checked={Boolean(draft.flipSideToCut)}
                onChange={(e) => onUpdate({ flipSideToCut: e.target.checked })}
                data-testid="feature-flip-side-to-cut"
              />
              <span>Flip side to cut</span>
            </label>
          ) : null}
        </>
      ) : null}

      {isRevolve ? (
        <label className="modeling-studio__field">
          <span>Angle (deg)</span>
          <input
            type="number"
            value={draft.extentDeg ?? 360}
            onChange={(e) => onUpdate({ extentDeg: Number(e.target.value) })}
            data-testid="feature-extent-deg"
          />
        </label>
      ) : null}

      {isFillet ? (
        <label className="modeling-studio__field">
          <span>Radius (mm)</span>
          <input type="number" value={draft.radiusMm ?? 2} onChange={(e) => onUpdate({ radiusMm: Number(e.target.value) })} />
        </label>
      ) : null}

      {isChamfer ? (
        <label className="modeling-studio__field">
          <span>Distance (mm)</span>
          <input type="number" value={draft.distanceMm ?? 2} onChange={(e) => onUpdate({ distanceMm: Number(e.target.value) })} />
        </label>
      ) : null}

      {isShell ? (
        <label className="modeling-studio__field">
          <span>Thickness (mm)</span>
          <input type="number" value={draft.thicknessMm ?? 2} onChange={(e) => onUpdate({ thicknessMm: Number(e.target.value) })} />
        </label>
      ) : null}

      {isPattern ? (
        <>
          <label className="modeling-studio__field">
            <span>Count</span>
            <input type="number" value={draft.count ?? 2} onChange={(e) => onUpdate({ count: Number(e.target.value) })} />
          </label>
          <label className="modeling-studio__field">
            <span>Spacing (mm)</span>
            <input type="number" value={draft.spacingMm ?? 20} onChange={(e) => onUpdate({ spacingMm: Number(e.target.value) })} />
          </label>
        </>
      ) : null}

      {!isDatumPlane ? (
      <label className="modeling-studio__field">
        <span>Face ref</span>
        <input value={draft.faceRef ?? ""} onChange={(e) => onUpdate({ faceRef: e.target.value })} data-testid="feature-face-ref" />
      </label>
      ) : null}

      {!isDatumPlane ? (
      <label className="modeling-studio__field modeling-studio__field--checkbox">
        <input type="checkbox" checked={draft.mergeBodies !== false} onChange={(e) => onUpdate({ mergeBodies: e.target.checked })} />
        <span>Merge result</span>
      </label>
      ) : null}

      {!isDatumPlane && !context.previewReady ? (
        <p className="modeling-studio__feature-op" data-testid="feature-profile-empty">
          Sketch has no closed profiles. Add geometry before accepting this feature.
        </p>
      ) : null}

      <div className="modeling-studio__feature-actions">
        <button
          type="button"
          className="modeling-studio__btn modeling-studio__btn--primary"
          data-testid="feature-accept"
          disabled={!context.previewReady}
          onClick={onAccept}
        >
          ✓ Accept
        </button>
        <button type="button" className="modeling-studio__btn" data-testid="feature-cancel" onClick={onCancel}>
          ✕ Cancel
        </button>
      </div>
    </div>
  );
}
