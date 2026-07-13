import { modelingPlugins } from "../../lib/modelingPlugins";
import { groupRibbonPlugins } from "../../lib/ribbonLayout";
import type { ModelingPlugin } from "../../lib/modelingPlugins";
import { RibbonGroupDropdown } from "./RibbonGroupDropdown";
import { RibbonToolButton } from "./RibbonToolButton";
import { RibbonSketchEntityButton } from "./RibbonSketchEntityButton";

/** SolidWorks-style 4×3 entity grid (fixed cells, no stretch). */
const ENTITY_GRID_ROWS: string[][] = [
  ["sketch.line", "sketch.circle", "sketch.spline", "sketch.centerline"],
  ["sketch.rectangle", "sketch.arc", "sketch.slot", "sketch.polygon"],
  ["sketch.ellipse", "sketch.text", "sketch.point"],
];

const SESSION_TOOL_IDS = new Set(["sketch.enter", "sketch.exit", "sketch.3d"]);

interface RibbonSketchToolbarProps {
  activeToolId: string | null;
  activeToolVariant?: string | null;
  toolVariants: Record<string, string>;
  onToolClick: (toolId: string, variantId?: string) => void;
  shouldShowPlugin?: (plugin: ModelingPlugin) => boolean;
  trailing?: React.ReactNode;
}

export function RibbonSketchToolbar({
  activeToolId,
  activeToolVariant = null,
  toolVariants,
  onToolClick,
  shouldShowPlugin,
  trailing,
}: RibbonSketchToolbarProps): React.JSX.Element {
  const filterPlugin = (plugin: ModelingPlugin): boolean => shouldShowPlugin?.(plugin) ?? true;
  const groups = groupRibbonPlugins("Sketch", modelingPlugins)
    .map((group) => ({
      ...group,
      plugins: group.plugins.filter(filterPlugin),
    }))
    .filter((group) => group.plugins.length > 0);

  const pluginById = new Map<string, ModelingPlugin>();
  for (const group of groups) {
    for (const plugin of group.plugins) {
      pluginById.set(plugin.id, plugin);
    }
  }

  const sessionPlugins = groups
    .find((g) => g.label === "Sketch")
    ?.plugins.filter((p) => SESSION_TOOL_IDS.has(p.id)) ?? [];

  const secondaryGroups = groups.filter((g) => g.label !== "Sketch" && g.label !== "Entities");

  return (
    <div className="modeling-studio__ribbon-sketch-layout">
      <section className="modeling-studio__ribbon-sketch-session" aria-label="Sketch session" data-testid="ribbon-sketch-session">
        {sessionPlugins.map((plugin) => (
          <RibbonToolButton
            key={plugin.id}
            plugin={plugin}
            label={plugin.label}
            title={plugin.description ?? plugin.label}
            active={activeToolId === plugin.id}
            onClick={() => onToolClick(plugin.id)}
          />
        ))}
      </section>

      <section className="modeling-studio__ribbon-sketch-entities" aria-label="Sketch entities">
        <div className="modeling-studio__ribbon-sketch-entities-grid" data-testid="ribbon-sketch-entities-grid">
          {ENTITY_GRID_ROWS.map((row, rowIndex) => (
            <div key={rowIndex} className="modeling-studio__ribbon-sketch-entities-row">
              {row.map((toolId) => {
                const plugin = pluginById.get(toolId);
                if (!plugin) return <span key={toolId} className="modeling-studio__sketch-grid-spacer" aria-hidden="true" />;
                return (
                  <RibbonSketchEntityButton
                    key={plugin.id}
                    plugin={plugin}
                    activeToolId={activeToolId}
                    activeVariant={activeToolId === plugin.id ? activeToolVariant : null}
                    toolVariants={toolVariants}
                    onSelect={onToolClick}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </section>

      <section className="modeling-studio__ribbon-sketch-groups" aria-label="Sketch commands">
        {secondaryGroups.map((group) => (
          <RibbonGroupDropdown
            key={group.slug}
            group={group}
            activeToolId={activeToolId}
            activeToolVariant={activeToolVariant}
            toolVariants={toolVariants}
            onSelect={onToolClick}
          />
        ))}
      </section>

      {trailing}
    </div>
  );
}
