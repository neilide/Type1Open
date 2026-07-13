import { getToolDef } from "../sketch/sketchToolRegistry";
import { SketchEntityVector } from "../icons/sketchEntityVectors";

interface SketchToolVariantPickerProps {
  toolId: string;
  activeVariant: string | null;
  storedVariants?: Record<string, string>;
  onSelect: (variantId: string) => void;
  /** PropertyManager uses larger tiles; ribbon flyout uses compact rows. */
  layout?: "property" | "compact";
}

export function SketchToolVariantPicker({
  toolId,
  activeVariant,
  storedVariants = {},
  onSelect,
  layout = "property",
}: SketchToolVariantPickerProps): React.JSX.Element | null {
  const def = getToolDef(toolId);
  if (!def || def.variants.length <= 1) return null;

  const resolved =
    activeVariant ?? storedVariants[toolId] ?? def.defaultVariant ?? def.variants[0]?.id ?? "standard";

  if (layout === "compact") {
    return (
      <div className="modeling-studio__sketch-variant-menu" role="menu">
        {def.variants.map((variant) => (
          <button
            key={variant.id}
            type="button"
            role="menuitem"
            className={`modeling-studio__sketch-variant-menu-item ${resolved === variant.id ? "is-active" : ""}`}
            data-testid={`ribbon-tool-variant-${toolId}-${variant.id}`}
            title={variant.label}
            onClick={() => onSelect(variant.id)}
          >
            <SketchEntityVector toolId={toolId} variantId={variant.id} size={36} />
            <span className="modeling-studio__sketch-variant-menu-label">{variant.label}</span>
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="modeling-studio__sketch-variant-tiles" data-testid="sketch-tool-variants">
      <p className="modeling-studio__sketch-variant-heading">
        <strong>{toolLabel(toolId)} Type</strong>
      </p>
      <div className="modeling-studio__sketch-variant-grid" role="radiogroup" aria-label={`${toolLabel(toolId)} creation mode`}>
        {def.variants.map((variant) => (
          <button
            key={variant.id}
            type="button"
            role="radio"
            aria-checked={resolved === variant.id}
            className={`modeling-studio__sketch-variant-tile ${resolved === variant.id ? "is-active" : ""}`}
            data-testid={`sketch-variant-pm-${toolId}-${variant.id}`}
            title={variant.label}
            onClick={() => onSelect(variant.id)}
          >
            <SketchEntityVector toolId={toolId} variantId={variant.id} size={52} />
            <span className="modeling-studio__sketch-variant-tile-label">{variant.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function toolLabel(toolId: string): string {
  const map: Record<string, string> = {
    "sketch.rectangle": "Rectangle",
    "sketch.circle": "Circle",
    "sketch.arc": "Arc",
    "sketch.slot": "Slot",
  };
  return map[toolId] ?? "Tool";
}
