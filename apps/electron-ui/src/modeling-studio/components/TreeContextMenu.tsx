import type { TreeContextActionId, TreeContextMenuItem, TreeNodeRef } from "../controllers/treeContextMenuController";
import { treeContextMenuItems } from "../controllers/treeContextMenuController";

export interface TreeContextMenuState {
  x: number;
  y: number;
  node: TreeNodeRef;
}

interface TreeContextMenuProps {
  menu: TreeContextMenuState | null;
  onAction: (actionId: TreeContextActionId, node: TreeNodeRef) => void;
  onClose: () => void;
}

export function TreeContextMenu({ menu, onAction, onClose }: TreeContextMenuProps): React.JSX.Element | null {
  if (!menu) return null;

  const items = treeContextMenuItems(menu.node);
  if (!items.length) return null;

  return (
    <>
      <div className="modeling-studio__tree-menu-backdrop" onClick={onClose} onContextMenu={(e) => { e.preventDefault(); onClose(); }} />
      <div
        className="modeling-studio__tree-menu"
        style={{ left: menu.x, top: menu.y }}
        data-testid="feature-tree-context-menu"
        role="menu"
        onClick={(e) => e.stopPropagation()}
      >
        {items.map((item) => (
          <TreeMenuRow key={item.id} item={item} node={menu.node} onAction={onAction} onClose={onClose} />
        ))}
      </div>
    </>
  );
}

function TreeMenuRow({
  item,
  node,
  onAction,
  onClose,
}: {
  item: TreeContextMenuItem;
  node: TreeNodeRef;
  onAction: (actionId: TreeContextActionId, node: TreeNodeRef) => void;
  onClose: () => void;
}): React.JSX.Element {
  return (
    <>
      {item.separatorBefore ? <div className="modeling-studio__tree-menu-separator" role="separator" /> : null}
      <button
        type="button"
        role="menuitem"
        className="modeling-studio__tree-menu-item"
        disabled={item.disabled}
        data-testid={`tree-menu-${item.id}`}
        onClick={() => {
          if (!item.disabled) onAction(item.id, node);
          onClose();
        }}
      >
        {item.label}
      </button>
    </>
  );
}
