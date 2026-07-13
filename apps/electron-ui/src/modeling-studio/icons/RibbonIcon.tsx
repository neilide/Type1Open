import { iconUrlForCategory, iconUrlForPlugin, iconUrlForSlug } from "../../lib/ribbonIconIndex";

interface RibbonIconProps {
  pluginId?: string;
  categorySlug?: string;
  slug?: string;
  size?: number;
  title?: string;
  className?: string;
}

export function RibbonIcon({
  pluginId,
  categorySlug,
  slug,
  size = 32,
  title,
  className,
}: RibbonIconProps): React.JSX.Element {
  const src = slug
    ? iconUrlForSlug(slug)
    : categorySlug
      ? iconUrlForCategory(categorySlug)
      : pluginId
        ? iconUrlForPlugin(pluginId)
        : iconUrlForSlug("sketch-enter");

  return (
    <img
      className={className ?? "ribbon-icon"}
      src={src}
      width={size}
      height={size}
      alt=""
      title={title}
      draggable={false}
    />
  );
}
