import type { ModelingPlugin } from "../../lib/modelingPlugins";
import { RibbonIcon } from "../icons/RibbonIcon";
import { StudioSymbol, type RibbonSymbolId } from "../icons/ribbonSymbols";

interface RibbonToolButtonProps {
  label: string;
  title?: string;
  symbol?: RibbonSymbolId;
  iconSlug?: string;
  plugin?: ModelingPlugin;
  primary?: boolean;
  active?: boolean;
  onClick?: () => void;
}

export function RibbonToolButton({
  label,
  title,
  symbol,
  iconSlug,
  plugin,
  primary = false,
  active = false,
  onClick,
}: RibbonToolButtonProps): React.JSX.Element {
  const className = [
    "modeling-studio__tool",
    primary ? "modeling-studio__tool--primary" : "",
    active ? "is-active" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type="button"
      className={className}
      title={title ?? label}
      onClick={onClick}
      data-testid={plugin ? `ribbon-tool-${plugin.id}` : symbol ? `ribbon-tool-${symbol}` : iconSlug ? `ribbon-tool-${iconSlug}` : undefined}
    >
      <span className={`modeling-studio__tool-icon ${plugin || iconSlug ? "modeling-studio__tool-icon--image" : ""}`} aria-hidden="true">
        {plugin ? (
          <RibbonIcon pluginId={plugin.id} size={32} title={plugin.label} />
        ) : iconSlug ? (
          <RibbonIcon slug={iconSlug} size={32} title={label} />
        ) : symbol ? (
          <StudioSymbol symbol={symbol} size={22} />
        ) : null}
      </span>
      <span className="modeling-studio__tool-label">{label}</span>
    </button>
  );
}
