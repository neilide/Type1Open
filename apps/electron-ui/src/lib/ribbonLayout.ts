import type { ModelingPlugin } from "./modelingPlugins";

/** feature.* plugins supersede these legacy op.* ribbon entries (still in registry for IR). */
export const RIBBON_HIDDEN_PLUGIN_IDS = new Set([
  "op.sketch_extrude",
  "op.sketch_revolve",
  "op.sketch_sweep",
  "op.loft",
  "op.fillet",
  "op.chamfer",
  "op.shell",
  "op.linear_pattern",
  "op.circular_pattern_3d",
]);

export const RIBBON_GROUPED_TABS = new Set(["Sketch", "Features"]);

export const RIBBON_GROUP_ORDER: Record<string, string[]> = {
  Sketch: ["Sketch", "Entities", "Constrain", "Modify", "Reuse", "Display", "Diagnose"],
  Features: ["Boss/Base", "Cut", "Modify", "Pattern", "Multibody", "Reference", "TurboForge"],
};

/** Stable ids for category buttons and e2e helpers. */
export const RIBBON_GROUP_SLUGS: Record<string, Record<string, string>> = {
  Sketch: {
    Sketch: "sketch-session",
    Entities: "sketch-entities",
    Constrain: "sketch-constrain",
    Modify: "sketch-modify",
    Reuse: "sketch-reuse",
    Display: "sketch-display",
    Diagnose: "sketch-diagnose",
  },
  Features: {
    "Boss/Base": "feature-boss",
    Cut: "feature-cut",
    Modify: "feature-modify",
    Pattern: "feature-pattern",
    Multibody: "feature-multibody",
    Reference: "feature-reference",
    TurboForge: "feature-turboforge",
  },
};

/** Category icon keys — assign custom graphics to these ids. */
export const RIBBON_CATEGORY_SYMBOLS: Record<string, string> = {
  "sketch-session": "cat_sketch_session",
  "sketch-entities": "cat_sketch_entities",
  "sketch-constrain": "cat_sketch_constrain",
  "sketch-modify": "cat_sketch_modify",
  "sketch-reuse": "cat_sketch_reuse",
  "sketch-display": "cat_sketch_display",
  "sketch-diagnose": "cat_sketch_diagnose",
  "feature-boss": "cat_feature_boss",
  "feature-cut": "cat_feature_cut",
  "feature-modify": "cat_feature_modify",
  "feature-pattern": "cat_feature_pattern",
  "feature-multibody": "cat_feature_multibody",
  "feature-reference": "cat_feature_reference",
  "feature-turboforge": "cat_feature_turboforge",
};

export interface RibbonPluginGroup {
  tab: string;
  label: string;
  slug: string;
  categorySymbol: string;
  plugins: ModelingPlugin[];
}

export function isRibbonVisible(plugin: ModelingPlugin): boolean {
  return !RIBBON_HIDDEN_PLUGIN_IDS.has(plugin.id) && !plugin.ribbonHidden;
}

export function visiblePluginsForTab(tab: string, plugins: ModelingPlugin[]): ModelingPlugin[] {
  return plugins.filter((plugin) => plugin.ribbonTab === tab && isRibbonVisible(plugin));
}

export function groupRibbonPlugins(tab: string, plugins: ModelingPlugin[]): RibbonPluginGroup[] {
  const visible = visiblePluginsForTab(tab, plugins);
  const order = RIBBON_GROUP_ORDER[tab] ?? [];
  const byGroup = new Map<string, ModelingPlugin[]>();

  for (const plugin of visible) {
    const group = plugin.ribbonGroup ?? "Other";
    const list = byGroup.get(group) ?? [];
    list.push(plugin);
    byGroup.set(group, list);
  }

  const slugs = RIBBON_GROUP_SLUGS[tab] ?? {};
  const groups: RibbonPluginGroup[] = [];

  for (const label of order) {
    const items = byGroup.get(label);
    if (!items?.length) continue;
    const slug = slugs[label] ?? `${tab.toLowerCase()}-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    groups.push({
      tab,
      label,
      slug,
      categorySymbol: RIBBON_CATEGORY_SYMBOLS[slug] ?? "generic",
      plugins: items,
    });
    byGroup.delete(label);
  }

  for (const [label, items] of byGroup) {
    const slug = slugs[label] ?? `${tab.toLowerCase()}-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    groups.push({
      tab,
      label,
      slug,
      categorySymbol: RIBBON_CATEGORY_SYMBOLS[slug] ?? "generic",
      plugins: items,
    });
  }

  return groups;
}

/** Map plugin id → group slug for Playwright helpers. */
export function buildToolGroupIndex(plugins: ModelingPlugin[]): Record<string, { tab: string; groupSlug: string }> {
  const index: Record<string, { tab: string; groupSlug: string }> = {};
  for (const tab of RIBBON_GROUPED_TABS) {
    for (const group of groupRibbonPlugins(tab, plugins)) {
      for (const plugin of group.plugins) {
        index[plugin.id] = { tab, groupSlug: group.slug };
      }
    }
  }
  return index;
}
