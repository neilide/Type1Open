import type { StudioMode } from "./ModelingStudioApp";
import type { SketchModeContext } from "./controllers/sketchModeController";
import type { FeatureModeContext } from "./controllers/featureModeController";
import type { TopologyPickContext } from "./controllers/topologyPickController";
import { resolveSelectionMeasureLabel } from "./viewport/topologySelectionMeasure";

interface StatusBarProps {
  mode: StudioMode;
  artifactRoot: string;
  saveStatus: string;
  buildStatus: string;
  sketchContext?: SketchModeContext;
  featureContext?: FeatureModeContext;
  topologyContext?: TopologyPickContext;
  topologyIndex?: Record<string, unknown> | null;
  selectedReferencePlaneLabel?: string | null;
}

function statusColor(status: SketchModeContext["sketchStatus"]): string {
  if (status === "fully_defined") return "sketch-status--fully";
  if (status === "over_defined") return "sketch-status--over";
  return "sketch-status--under";
}

export function StatusBar({
  mode,
  artifactRoot,
  saveStatus,
  buildStatus,
  sketchContext,
  featureContext,
  topologyContext,
  topologyIndex,
  selectedReferencePlaneLabel,
}: StatusBarProps): React.JSX.Element {
  const sketchLabel =
    sketchContext && sketchContext.mode !== "idle"
      ? `Sketch ${sketchContext.sketchStatus.replace("_", "-")} · DOF ${sketchContext.dofRemaining}`
      : null;

  const featureLabel =
    featureContext && featureContext.mode !== "idle"
      ? `Feature ${featureContext.draft?.op ?? "active"}`
      : null;

  const selectionMeasure = resolveSelectionMeasureLabel(topologyContext?.activePick, topologyIndex ?? null);
  const operationalStatus = buildStatus !== "Ready" ? buildStatus : null;

  return (
    <footer className="modeling-studio__statusbar">
      <span>{mode === "assembly" ? "Editing Assembly" : "Editing Part"}</span>
      <span>Units: mm</span>
      {mode === "part" && saveStatus ? (
        <span data-testid="studio-save-status">{saveStatus}</span>
      ) : null}
      {selectionMeasure ? (
        <span data-testid="topology-selection-measure">{selectionMeasure}</span>
      ) : null}
      {sketchLabel ? (
        <span className={statusColor(sketchContext!.sketchStatus)} data-testid="sketch-dof-status">
          {sketchLabel}
        </span>
      ) : null}
      {featureLabel ? <span data-testid="feature-status">{featureLabel}</span> : null}
      {selectedReferencePlaneLabel && featureContext?.mode !== "commandActive" ? (
        <span data-testid="offset-plane-hint">
          {selectedReferencePlaneLabel} selected — hold Ctrl and drag in the graphics area to offset
        </span>
      ) : null}
      {operationalStatus ? <span data-testid="studio-build-status">{operationalStatus}</span> : null}
      <span className="modeling-studio__status-path">{artifactRoot}</span>
    </footer>
  );
}
