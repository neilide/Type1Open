import { useEffect, useId, useRef, useState } from "react";
import type { ModelingPlugin } from "../../lib/modelingPlugins";
import { SketchEntityVector } from "../icons/sketchEntityVectors";
import { SketchToolVariantPicker } from "./SketchToolVariantPicker";

interface RibbonToolFlyoutProps {
  plugin: ModelingPlugin;
  activeToolId: string | null;
  activeVariant: string | null;
  toolVariants?: Record<string, string>;
  onSelect: (toolId: string, variantId: string) => void;
}

export function RibbonToolFlyout({
  plugin,
  activeToolId,
  activeVariant,
  toolVariants = {},
  onSelect,
}: RibbonToolFlyoutProps): React.JSX.Element {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const menuId = useId();
  const variants = plugin.variants ?? [];
  const lastUsed = toolVariants[plugin.id] ?? plugin.defaultVariant ?? variants[0]?.id ?? "standard";
  const displayVariant =
    activeToolId === plugin.id && activeVariant ? activeVariant : lastUsed;
  const isActive = activeToolId === plugin.id;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent): void => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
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

  return (
    <div className={`modeling-studio__ribbon-flyout ${open ? "is-open" : ""} ${isActive ? "is-active" : ""}`} ref={rootRef}>
      <button
        type="button"
        className={`modeling-studio__tool ${isActive ? "is-active" : ""}`}
        title={plugin.description ?? plugin.label}
        data-testid={`ribbon-tool-${plugin.id}`}
        onClick={() => onSelect(plugin.id, lastUsed)}
      >
        <span className="modeling-studio__tool-icon modeling-studio__tool-icon--vector" aria-hidden="true">
          <SketchEntityVector toolId={plugin.id} variantId={displayVariant} size={32} />
        </span>
        <span className="modeling-studio__tool-label">{plugin.label}</span>
      </button>
      <button
        type="button"
        className="modeling-studio__tool-chevron-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        data-testid={`ribbon-tool-flyout-${plugin.id}`}
        onClick={() => setOpen((value) => !value)}
      >
        ▾
      </button>
      {open ? (
        <div className="modeling-studio__ribbon-flyout-menu" id={menuId} role="menu">
          <SketchToolVariantPicker
            toolId={plugin.id}
            activeVariant={activeVariant}
            storedVariants={toolVariants}
            layout="compact"
            onSelect={(variantId) => {
              onSelect(plugin.id, variantId);
              setOpen(false);
            }}
          />
        </div>
      ) : null}
    </div>
  );
}
