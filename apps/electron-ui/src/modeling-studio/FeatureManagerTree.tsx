import { useEffect, useMemo, useRef, useState } from "react";
import type { StudioDocument, StudioMode } from "./ModelingStudioApp";
import { TreeContextMenu, type TreeContextMenuState } from "./components/TreeContextMenu";
import type { TreeContextActionId } from "./controllers/treeContextMenuController";
import { buildHistoryEntries, type HistoryEntry } from "./controllers/historyTreeController";
import { getOperations } from "./controllers/featureModeController";
import { TreeSymbol, treeSymbolForKind } from "./icons/treeSymbols";

interface TreeNode {
  id: string;
  label: string;
  kind: string;
  children?: TreeNode[];
  badge?: "pass" | "warn" | "fail";
  /** Index into operations[] for feature history rows (rollback drag target). */
  slotIndex?: number;
  rolledBack?: boolean;
}

interface FeatureManagerTreeProps {
  mode: StudioMode;
  document: StudioDocument;
  artifactRoot: string;
  irUrl: string | null;
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string | null) => void;
  onDocumentLoaded?: (document: StudioDocument) => void;
  onEditSketch?: (sketchId: string) => void;
  onStartSketchOnPlane?: (planeId: string) => void;
  onEditFeature?: (featureId: string) => void;
  onTreeContextAction?: (actionId: TreeContextActionId, nodeId: string, nodeKind: string, nodeLabel: string) => void;
  rollbackIndex?: number | null;
  onRollbackChange?: (index: number | null) => void;
}

function resolveArtifactUrl(artifactRoot: string, fileName: string): string {
  const normalized = artifactRoot.replace(/\\/g, "/").replace(/^\/+/, "").replace(/\/$/, "");
  return `/tf-artifacts/${normalized}/${fileName}`;
}

function materialTreeLabel(document: StudioDocument): string {
  const name = String((document?.material as Record<string, unknown> | undefined)?.name ?? "").trim();
  return name ? `Material (${name})` : "Material";
}

const ROOT_REFERENCE_NODES: TreeNode[] = [
  { id: "origin", label: "Origin", kind: "datum" },
  { id: "front_plane", label: "Front Plane", kind: "datum" },
  { id: "top_plane", label: "Top Plane", kind: "datum" },
  { id: "right_plane", label: "Right Plane", kind: "datum" },
];

function historyEntryToNode(entry: HistoryEntry, barSlot: number): TreeNode {
  const rolledBack = entry.opIndex != null && entry.opIndex > barSlot;
  return {
    id: entry.id,
    label: entry.label,
    kind: entry.kind,
    badge: entry.badge,
    slotIndex: entry.opIndex,
    rolledBack,
    children: entry.childSketches.map((sketch) => ({
      id: sketch.id,
      label: sketch.label,
      kind: sketch.kind,
      badge: sketch.badge,
      rolledBack,
    })),
  };
}

export function FeatureManagerTree({
  mode,
  document,
  artifactRoot,
  irUrl,
  selectedNodeId,
  onSelectNode,
  onDocumentLoaded,
  onEditSketch,
  onStartSketchOnPlane,
  onEditFeature,
  onTreeContextAction,
  rollbackIndex,
  onRollbackChange
}: FeatureManagerTreeProps): React.JSX.Element {
  const [contextMenu, setContextMenu] = useState<TreeContextMenuState | null>(null);
  const [metrics, setMetrics] = useState<Record<string, unknown> | null>(null);
  const [checksPassed, setChecksPassed] = useState<boolean | null>(null);
  const treeRef = useRef<HTMLUListElement | null>(null);
  const [dragSlot, setDragSlot] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);

  // Document is owned by ModelingStudioApp — do not reload IR here (race with accept/save).

  useEffect(() => {
    if (!artifactRoot) {
      return;
    }
    fetch(resolveArtifactUrl(artifactRoot, "metrics.json"))
      .then((response) => (response.ok ? response.json() : null))
      .then((payload) => setMetrics(payload))
      .catch(() => setMetrics(null));
  }, [artifactRoot]);

  useEffect(() => {
    if (!artifactRoot) {
      return;
    }
    fetch(resolveArtifactUrl(artifactRoot, "geometry_check_result.json"))
      .then((response) => (response.ok ? response.json() : null))
      .then((payload) => setChecksPassed(payload?.blockingPassed ?? null))
      .catch(() => setChecksPassed(null));
  }, [artifactRoot]);

  const operationCount = getOperations(document).length;
  const lastOpIndex = operationCount - 1;
  /** Index of the last active operation; everything after it is rolled back. */
  const barSlot = dragSlot ?? (rollbackIndex ?? lastOpIndex);

  const folders = useMemo((): TreeNode[] => {
    const components = (document?.components ?? []) as Array<Record<string, unknown>>;
    const mates = (document?.mates ?? []) as Array<Record<string, unknown>>;
    const bodies = (document?.bodies ?? []) as Array<Record<string, unknown>>;
    const surfaceBodies = (document?.surfaceBodies ?? []) as Array<Record<string, unknown>>;

    const referenceGeometry: TreeNode = {
      id: "reference_geometry",
      label: "Reference Geometry",
      kind: "folder",
      children: [
        { id: "origin", label: "Origin", kind: "datum" },
        { id: "front_plane", label: "Front Plane", kind: "datum" },
        { id: "top_plane", label: "Top Plane", kind: "datum" },
        { id: "right_plane", label: "Right Plane", kind: "datum" },
      ]
    };

    if (mode === "assembly") {
      return [
        { id: "history", label: "History", kind: "folder", children: [] },
        {
          id: "sensors",
          label: "Sensors",
          kind: "folder",
          children: metrics
            ? [{ id: "mass", label: `Mass: ${String(metrics.massKg ?? "—")} kg`, kind: "sensor" }]
            : []
        },
        { id: "annotations", label: "Annotations", kind: "folder", children: [] },
        referenceGeometry,
        {
          id: "components",
          label: "Components",
          kind: "folder",
          children: components.map((component) => ({
            id: String(component.id),
            label: String(component.id),
            kind: "component"
          }))
        },
        {
          id: "mates",
          label: "Mates",
          kind: "folder",
          children: mates.map((mate) => {
            const a = mate.a as Record<string, unknown> | undefined;
            const b = mate.b as Record<string, unknown> | undefined;
            return {
              id: String(mate.id),
              label: `${String(mate.type)} (${String(a?.component ?? "?")} ↔ ${String(b?.component ?? "?")})`,
              kind: "mate",
              badge: "pass" as const
            };
          })
        }
      ];
    }

    return [
      { id: "history", label: "History", kind: "folder", children: [] },
      {
        id: "sensors",
        label: "Sensors",
        kind: "folder",
        children: metrics
          ? [
              { id: "mass", label: `Mass: ${String(metrics.massKg ?? "—")} kg`, kind: "sensor" },
              { id: "checks", label: checksPassed ? "Checks: PASS" : "Checks: review", kind: "sensor", badge: checksPassed ? "pass" : "warn" }
            ]
          : []
      },
      { id: "annotations", label: "Annotations", kind: "folder", children: [] },
      ...(bodies.length
        ? [
            {
              id: "solid_bodies",
              label: "Solid Bodies",
              kind: "folder",
              children: bodies.map((body) => ({
                id: String(body.id),
                label: String(body.name ?? body.id),
                kind: "body"
              }))
            }
          ]
        : []),
      {
        id: "material",
        label: materialTreeLabel(document),
        kind: "material"
      },
      ...ROOT_REFERENCE_NODES,
      ...(surfaceBodies.length
        ? [
            {
              id: "surface_bodies",
              label: "Surface Bodies",
              kind: "folder",
              children: surfaceBodies.map((body) => ({
                id: String(body.id),
                label: String(body.name ?? body.id),
                kind: "surface_body"
              }))
            }
          ]
        : [])
    ];
  }, [mode, document, metrics, checksPassed]);

  const historyNodes = useMemo(
    () => (mode === "part" ? buildHistoryEntries(document).map((entry) => historyEntryToNode(entry, barSlot)) : []),
    [mode, document, barSlot]
  );

  const commitRollbackSlot = (slot: number): void => {
    const clamped = Math.max(-1, Math.min(slot, lastOpIndex));
    onRollbackChange?.(clamped >= lastOpIndex ? null : clamped);
  };

  const slotFromPointer = (clientY: number): number => {
    const rows = treeRef.current?.querySelectorAll<HTMLElement>("[data-rollback-slot]");
    let slot = -1;
    rows?.forEach((row) => {
      const rect = row.getBoundingClientRect();
      const index = Number(row.dataset.rollbackSlot);
      if (Number.isNaN(index)) return;
      if (clientY > rect.top + rect.height / 2 && index > slot) slot = index;
    });
    return slot;
  };

  const rollbackBar = mode === "part" ? (
    <li key="__rollback__" className="modeling-studio__rollback-row">
      <div
        className={`modeling-studio__rollback-bar ${dragging ? "is-dragging" : ""}`}
        data-testid="rollback-bar"
        data-rollback-position={String(barSlot)}
        role="separator"
        aria-label="Rollback bar — drag to suppress features below"
        title="Rollback bar — drag to suppress features below"
        onPointerDown={(event) => {
          if (operationCount === 0) return;
          event.preventDefault();
          event.currentTarget.setPointerCapture(event.pointerId);
          setDragging(true);
          setDragSlot(barSlot);
        }}
        onPointerMove={(event) => {
          if (!dragging) return;
          setDragSlot(slotFromPointer(event.clientY));
        }}
        onPointerUp={(event) => {
          if (!dragging) return;
          event.currentTarget.releasePointerCapture(event.pointerId);
          const slot = slotFromPointer(event.clientY);
          setDragging(false);
          setDragSlot(null);
          commitRollbackSlot(slot);
        }}
        onPointerCancel={() => {
          setDragging(false);
          setDragSlot(null);
        }}
      >
        <span className="modeling-studio__rollback-grip" />
      </div>
    </li>
  ) : null;

  const historyRendered: React.ReactNode[] = [];
  if (mode === "part") {
    let barPlaced = false;
    if (barSlot < 0) {
      const firstFeatureIdx = historyNodes.findIndex((node) => node.slotIndex != null);
      historyNodes.forEach((node, index) => {
        if (!barPlaced && index === (firstFeatureIdx < 0 ? historyNodes.length : firstFeatureIdx)) {
          historyRendered.push(rollbackBar);
          barPlaced = true;
        }
        historyRendered.push(renderHistoryNode(node));
      });
      if (!barPlaced) historyRendered.push(rollbackBar);
    } else {
      historyNodes.forEach((node) => {
        historyRendered.push(renderHistoryNode(node));
        if (!barPlaced && node.slotIndex === barSlot) {
          historyRendered.push(rollbackBar);
          barPlaced = true;
        }
      });
      if (!barPlaced) historyRendered.push(rollbackBar);
    }
  }

  function renderHistoryNode(node: TreeNode): React.ReactNode {
    return (
      <TreeBranch
        key={node.id}
        node={node}
        depth={0}
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        onEditSketch={onEditSketch}
        onStartSketchOnPlane={onStartSketchOnPlane}
        onEditFeature={onEditFeature}
        onOpenContextMenu={setContextMenu}
      />
    );
  }

  return (
    <aside className="modeling-studio__feature-tree">
      <div className="modeling-studio__panel-title">{mode === "assembly" ? String(document?.assemblyId ?? "Assembly") : String(document?.partId ?? "Part")}</div>
      <ul className="modeling-studio__tree" ref={treeRef} onClick={() => setContextMenu(null)}>
        {folders.map((node) => (
          <TreeBranch
            key={node.id}
            node={node}
            depth={0}
            selectedNodeId={selectedNodeId}
            onSelectNode={onSelectNode}
            onEditSketch={onEditSketch}
            onStartSketchOnPlane={onStartSketchOnPlane}
            onEditFeature={onEditFeature}
            onOpenContextMenu={setContextMenu}
          />
        ))}
        {historyRendered}
      </ul>
      <TreeContextMenu
        menu={contextMenu}
        onClose={() => setContextMenu(null)}
        onAction={(actionId, node) => onTreeContextAction?.(actionId, node.id, node.kind, node.label)}
      />
    </aside>
  );
}

function TreeBranch({
  node,
  depth,
  selectedNodeId,
  onSelectNode,
  onEditSketch,
  onStartSketchOnPlane,
  onEditFeature,
  onOpenContextMenu
}: {
  node: TreeNode;
  depth: number;
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string | null) => void;
  onEditSketch?: (sketchId: string) => void;
  onStartSketchOnPlane?: (planeId: string) => void;
  onEditFeature?: (featureId: string) => void;
  onOpenContextMenu: (menu: TreeContextMenuState) => void;
}): React.JSX.Element {
  const hasChildren = Boolean(node.children?.length);
  return (
    <li>
      <button
        type="button"
        className={`modeling-studio__tree-node ${selectedNodeId === node.id ? "is-selected" : ""} ${node.rolledBack ? "is-rolled-back" : ""}`}
        style={{ paddingLeft: `${8 + depth * 14}px` }}
        data-rollback-slot={node.slotIndex != null ? String(node.slotIndex) : undefined}
        data-rolled-back={node.rolledBack ? "true" : undefined}
        onClick={() => onSelectNode(node.id)}
        onContextMenu={(event) => {
          event.preventDefault();
          event.stopPropagation();
          onSelectNode(node.id);
          onOpenContextMenu({
            x: event.clientX,
            y: event.clientY,
            node: { id: node.id, label: node.label, kind: node.kind },
          });
        }}
        onDoubleClick={() => {
          if (node.kind === "sketch" || node.kind === "sketch_3d" || node.kind === "derived_sketch") {
            onEditSketch?.(node.id);
          }
          if (node.kind === "feature" || node.kind === "user_datum_plane") {
            onEditFeature?.(node.id);
          }
        }}
      >
        <span className={`modeling-studio__tree-icon modeling-studio__tree-icon--${node.kind}`}>
          <TreeSymbol kind={treeSymbolForKind(node.kind)} />
        </span>
        <span className="modeling-studio__tree-label">{node.label}</span>
        {node.badge ? <span className={`modeling-studio__badge modeling-studio__badge--${node.badge}`} /> : null}
      </button>
      {hasChildren ? (
        <ul>
          {node.children!.map((child) => (
            <TreeBranch
              key={child.id}
              node={child}
              depth={depth + 1}
              selectedNodeId={selectedNodeId}
              onSelectNode={onSelectNode}
              onEditSketch={onEditSketch}
              onStartSketchOnPlane={onStartSketchOnPlane}
              onEditFeature={onEditFeature}
              onOpenContextMenu={onOpenContextMenu}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
}
