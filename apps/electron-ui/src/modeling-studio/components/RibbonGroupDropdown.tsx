import { useEffect, useId, useRef, useState } from "react";
import type { ModelingPlugin } from "../../lib/modelingPlugins";
import type { RibbonPluginGroup } from "../../lib/ribbonLayout";
import { RibbonIcon } from "../icons/RibbonIcon";
import { SketchEntityVector } from "../icons/sketchEntityVectors";

interface RibbonGroupDropdownProps {
  group: RibbonPluginGroup;
  activeToolId: string | null;
  activeToolVariant?: string | null;
  toolVariants?: Record<string, string>;
  onSelect: (toolId: string, variantId?: string) => void;
}

export function RibbonGroupDropdown({
  group,
  activeToolId,
  activeToolVariant = null,
  toolVariants = {},
  onSelect,
}: RibbonGroupDropdownProps): React.JSX.Element {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const menuId = useId();
  const groupActive = group.plugins.some((plugin) => plugin.id === activeToolId);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent): void => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const defaultPlugin = group.plugins[0];

  return (
    <div className={`modeling-studio__ribbon-group ${open ? "is-open" : ""}`} ref={rootRef}>
      <button
        type="button"
        className={`modeling-studio__tool modeling-studio__tool--group ${groupActive ? "is-active" : ""}`}
        title={group.label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        data-testid={`ribbon-group-${group.slug}`}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="modeling-studio__tool-icon modeling-studio__tool-icon--image" aria-hidden="true">
          <RibbonIcon categorySlug={group.slug} size={32} title={group.label} />
        </span>
        <span className="modeling-studio__tool-label">{group.label}</span>
        <span className="modeling-studio__tool-chevron" aria-hidden="true">
          ▾
        </span>
      </button>

      {open ? (
        <div className="modeling-studio__ribbon-menu" id={menuId} role="menu" aria-label={`${group.label} commands`}>
          {group.plugins.map((plugin) => (
            plugin.variants && plugin.variants.length > 1 ? (
              <div key={plugin.id} className="modeling-studio__ribbon-submenu" role="none">
                <button
                  type="button"
                  role="menuitem"
                  className={`modeling-studio__ribbon-menu-item ${activeToolId === plugin.id ? "is-active" : ""}`}
                  title={plugin.description ?? plugin.label}
                  data-testid={`ribbon-tool-${plugin.id}`}
                  onClick={() => {
                    const lastUsed = toolVariants[plugin.id] ?? plugin.defaultVariant ?? plugin.variants![0].id;
                    onSelect(plugin.id, lastUsed);
                    setOpen(false);
                  }}
                >
                  <span className="modeling-studio__ribbon-menu-icon" aria-hidden="true">
                    <SketchEntityVector
                      toolId={plugin.id}
                      variantId={toolVariants[plugin.id] ?? plugin.defaultVariant}
                      size={28}
                    />
                  </span>
                  <span className="modeling-studio__ribbon-menu-label">{plugin.label}</span>
                </button>
                {plugin.variants.map((variant) => (
                  <button
                    key={variant.id}
                    type="button"
                    role="menuitem"
                    className={`modeling-studio__ribbon-menu-item modeling-studio__ribbon-menu-item--nested ${
                      activeToolId === plugin.id &&
                      (activeToolVariant ?? toolVariants[plugin.id] ?? plugin.defaultVariant) === variant.id
                        ? "is-active"
                        : ""
                    }`}
                    data-testid={`ribbon-tool-variant-${plugin.id}-${variant.id}`}
                    onClick={() => {
                      onSelect(plugin.id, variant.id);
                      setOpen(false);
                    }}
                  >
                    <span className="modeling-studio__ribbon-menu-icon" aria-hidden="true">
                      <SketchEntityVector toolId={plugin.id} variantId={variant.id} size={24} />
                    </span>
                    <span className="modeling-studio__ribbon-menu-label">{variant.label}</span>
                  </button>
                ))}
              </div>
            ) : (
            <button
              key={plugin.id}
              type="button"
              role="menuitem"
              className={`modeling-studio__ribbon-menu-item ${activeToolId === plugin.id ? "is-active" : ""}`}
              title={plugin.description ?? plugin.label}
              data-testid={`ribbon-tool-${plugin.id}`}
              onClick={() => {
                onSelect(plugin.id, plugin.defaultVariant);
                setOpen(false);
              }}
            >
              <span className="modeling-studio__ribbon-menu-icon" aria-hidden="true">
                <RibbonIcon pluginId={plugin.id} size={28} title={plugin.label} />
              </span>
              <span className="modeling-studio__ribbon-menu-label">{plugin.label}</span>
              {plugin.id === defaultPlugin.id ? (
                <span className="modeling-studio__ribbon-menu-default">default</span>
              ) : null}
            </button>
            )
          ))}
        </div>
      ) : null}
    </div>
  );
}
