import { modelingPlugins } from "../../lib/modelingPlugins";
import { groupRibbonPlugins, RIBBON_GROUPED_TABS, visiblePluginsForTab } from "../../lib/ribbonLayout";
import { RibbonGroupDropdown } from "./RibbonGroupDropdown";
import { RibbonToolFlyout } from "./RibbonToolFlyout";
import { RibbonToolButton } from "./RibbonToolButton";
import { RibbonSketchToolbar } from "./RibbonSketchToolbar";
import type { ModelingPlugin } from "../../lib/modelingPlugins";

interface RibbonToolbarProps {
  activeTab: string;
  activeToolId: string | null;
  activeToolVariant?: string | null;
  toolVariants?: Record<string, string>;
  onToolClick: (toolId: string, variantId?: string) => void;
  shouldShowPlugin?: (plugin: ModelingPlugin) => boolean;
  trailing?: React.ReactNode;
}

export function RibbonToolbar({
  activeTab,
  activeToolId,
  activeToolVariant = null,
  toolVariants = {},
  onToolClick,
  shouldShowPlugin,
  trailing,
}: RibbonToolbarProps): React.JSX.Element {
  const filterPlugin = (plugin: ModelingPlugin): boolean => shouldShowPlugin?.(plugin) ?? true;

  if (activeTab === "Sketch") {
    return (
      <RibbonSketchToolbar
        activeToolId={activeToolId}
        activeToolVariant={activeToolVariant}
        toolVariants={toolVariants}
        onToolClick={onToolClick}
        shouldShowPlugin={shouldShowPlugin}
        trailing={trailing}
      />
    );
  }

  const renderPlugin = (plugin: ModelingPlugin): React.JSX.Element => {
    if (plugin.variants && plugin.variants.length > 1) {
      return (
        <RibbonToolFlyout
          key={plugin.id}
          plugin={plugin}
          activeToolId={activeToolId}
          activeVariant={activeToolId === plugin.id ? activeToolVariant : null}
          toolVariants={toolVariants}
          onSelect={onToolClick}
        />
      );
    }
    return (
      <RibbonToolButton
        key={plugin.id}
        plugin={plugin}
        label={plugin.label}
        title={plugin.description ?? plugin.label}
        active={activeToolId === plugin.id}
        onClick={() => onToolClick(plugin.id)}
      />
    );
  };

  if (RIBBON_GROUPED_TABS.has(activeTab)) {
    const groups = groupRibbonPlugins(activeTab, modelingPlugins)
      .map((group) => ({
        ...group,
        plugins: group.plugins.filter(filterPlugin),
      }))
      .filter((group) => group.plugins.length > 0);
    return (
      <>
        {groups.map((group) => (
          <RibbonGroupDropdown
            key={group.slug}
            group={group}
            activeToolId={activeToolId}
            activeToolVariant={activeToolVariant}
            toolVariants={toolVariants}
            onSelect={onToolClick}
          />
        ))}
        {trailing}
      </>
    );
  }

  const tools = visiblePluginsForTab(activeTab, modelingPlugins).filter(filterPlugin);
  return (
    <>
      {tools.map(renderPlugin)}
      {trailing}
    </>
  );
}
