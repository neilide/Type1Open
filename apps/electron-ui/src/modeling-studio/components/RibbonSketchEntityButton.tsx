import { useEffect, useId, useRef, useState } from "react";
import type { ModelingPlugin } from "../../lib/modelingPlugins";
import { SketchEntityVector } from "../icons/sketchEntityVectors";
import { SketchToolVariantPicker } from "./SketchToolVariantPicker";

interface RibbonSketchEntityButtonProps {
  plugin: ModelingPlugin;
  activeToolId: string | null;
  activeVariant: string | null;
  toolVariants: Record<string, string>;
  onSelect: (toolId: string, variantId?: string) => void;
}

export function RibbonSketchEntityButton({
  plugin,
  activeToolId,
  activeVariant,
  toolVariants,
  onSelect,
}: RibbonSketchEntityButtonProps): React.JSX.Element {
  const variants = plugin.variants ?? [];
  const hasVariants = variants.length > 1;
  const lastUsed =
    toolVariants[plugin.id] ?? plugin.defaultVariant ?? variants[0]?.id ?? "standard";
  const displayVariant =
    activeToolId === plugin.id && activeVariant ? activeVariant : lastUsed;
  const isActive = activeToolId === plugin.id;
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const menuId = useId();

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

  const icon = (
    <SketchEntityVector toolId={plugin.id} variantId={hasVariants ? displayVariant : undefined} size={32} />
  );

  if (!hasVariants) {
    return (
      <button
        type="button"
        className={`modeling-studio__sketch-grid-tool ${isActive ? "is-active" : ""}`}
        title={plugin.description ?? plugin.label}
        data-testid={`ribbon-tool-${plugin.id}`}
        onClick={() => onSelect(plugin.id)}
      >
        <span className="modeling-studio__sketch-grid-icon" aria-hidden="true">
          {icon}
        </span>
        <span className="modeling-studio__sketch-grid-label">{plugin.label}</span>
      </button>
    );
  }

  return (
    <div
      className={`modeling-studio__sketch-grid-flyout ${open ? "is-open" : ""} ${isActive ? "is-active" : ""}`}
      ref={rootRef}
    >
      <button
        type="button"
        className={`modeling-studio__sketch-grid-tool ${isActive ? "is-active" : ""}`}
        title={`${plugin.label} (${variants.find((v) => v.id === displayVariant)?.label ?? displayVariant})`}
        data-testid={`ribbon-tool-${plugin.id}`}
        onClick={() => onSelect(plugin.id, lastUsed)}
      >
        <span className="modeling-studio__sketch-grid-icon" aria-hidden="true">
          {icon}
        </span>
        <span className="modeling-studio__sketch-grid-label">{plugin.label}</span>
      </button>
      <button
        type="button"
        className="modeling-studio__sketch-grid-chevron"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`${plugin.label} variants`}
        data-testid={`ribbon-tool-flyout-${plugin.id}`}
        onClick={() => setOpen((value) => !value)}
      >
        ▾
      </button>
      {open ? (
        <div className="modeling-studio__ribbon-flyout-menu modeling-studio__sketch-variant-flyout" id={menuId}>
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
