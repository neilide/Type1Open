/**
 * Task pane dock (Design Library, File Explorer, Checks, Flat Pattern, Agent).
 * Disabled pending design-library integration with the larger application shell.
 * Re-enable by uncommenting this file and wiring TaskPane back into ModelingStudioApp.
 */

/*
import { useEffect, useState } from "react";
import type { ModelingPlugin } from "../lib/modelingPlugins";
import { resolveArtifactUrl } from "./controllers/viewportController";
import type { ViewportDisplayMode } from "./controllers/viewportController";
import { StudioSymbol, type RibbonSymbolId } from "./icons/ribbonSymbols";

interface TaskPaneProps {
  panels: ModelingPlugin[];
  artifactRoot: string;
  buildStatus: string;
  displayMode?: ViewportDisplayMode;
}

const PANEL_SYMBOLS: Record<string, RibbonSymbolId> = {
  "panel.design_library": "import_part",
  "panel.file_explorer": "envelope",
  "panel.custom_properties": "generic",
  "panel.checks": "mate_fixed",
  "panel.flat_pattern": "flat_pattern",
  "panel.agent": "rebuild"
};

export function TaskPane({ panels, artifactRoot, buildStatus, displayMode = "folded" }: TaskPaneProps): React.JSX.Element {
  const [activePanel, setActivePanel] = useState(panels[0]?.id ?? "");
  const [flatPatternSvg, setFlatPatternSvg] = useState<string | null>(null);

  useEffect(() => {
    if (activePanel !== "panel.flat_pattern") {
      return;
    }
    const url = resolveArtifactUrl(artifactRoot, "flat_pattern.svg");
    fetch(url)
      .then((response) => (response.ok ? response.text() : Promise.reject(new Error("missing"))))
      .then((svg) => setFlatPatternSvg(svg))
      .catch(() => setFlatPatternSvg(null));
  }, [activePanel, artifactRoot, buildStatus]);

  return (
    <aside className="modeling-studio__task-pane">
      <div className="modeling-studio__task-tabs" role="tablist" aria-label="Task pane">
        {panels.map((panel) => (
          <button
            key={panel.id}
            type="button"
            role="tab"
            aria-selected={activePanel === panel.id}
            className={activePanel === panel.id ? "is-active" : ""}
            title={panel.label}
            aria-label={panel.label}
            data-testid={`task-pane-${panel.id}`}
            onClick={() => setActivePanel(panel.id)}
          >
            <StudioSymbol symbol={PANEL_SYMBOLS[panel.id] ?? "generic"} size={18} />
            <span className="modeling-studio__task-tab-label">{panel.label.split(" ")[0]}</span>
          </button>
        ))}
      </div>
      <div className="modeling-studio__task-body" role="tabpanel">
        <h3>{panels.find((panel) => panel.id === activePanel)?.label ?? "Panel"}</h3>
        {activePanel === "panel.agent" ? (
          <div>
            <p>AI-primary build loop. Use MCP tools:</p>
            <ul>
              <li><code>turboforge.geometry.build</code></li>
              <li><code>turboforge.assembly.build</code></li>
            </ul>
            <p><strong>Status:</strong> {buildStatus}</p>
          </div>
        ) : null}
        {activePanel === "panel.file_explorer" ? (
          <div>
            <p>Artifact root</p>
            <code className="modeling-studio__code">{artifactRoot}</code>
          </div>
        ) : null}
        {activePanel === "panel.design_library" ? (
          <p>Catalog cache: <code className="modeling-studio__code">project/current/catalog/</code></p>
        ) : null}
        {activePanel === "panel.checks" ? (
          <p>Geometry and assembly check results appear here after rebuild.</p>
        ) : null}
        {activePanel === "panel.custom_properties" ? (
          <p>Part/assembly metadata, serials, and BOM fields.</p>
        ) : null}
        {activePanel === "panel.flat_pattern" ? (
          <div className="modeling-studio__flat-pattern">
            <p>Display mode: <strong>{displayMode}</strong></p>
            {flatPatternSvg ? (
              <div className="modeling-studio__flat-pattern-svg" dangerouslySetInnerHTML={{ __html: flatPatternSvg }} />
            ) : (
              <p>No flat pattern SVG yet. Run rebuild on a sheet-metal part.</p>
            )}
          </div>
        ) : null}
      </div>
    </aside>
  );
}
*/
