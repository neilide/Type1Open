import * as THREE from "three";
import type { DefaultPlaneId } from "../controllers/referenceGeometryController";
import { isDefaultSketchPlaneId } from "./sketchPlaneFrame";
import type { UserDatumPlaneRecord } from "../controllers/referenceGeometryPolicy";

export const REFERENCE_PLANE_HALF_SIZE = 120;

export interface ReferencePlaneDefinition {
  id: DefaultPlaneId;
  label: string;
  /** Unit normal pointing out of the positive side of the plane. */
  normal: THREE.Vector3;
  /** In-plane tangent (local U). */
  tangentU: THREE.Vector3;
  /** In-plane bitangent (local V). */
  tangentV: THREE.Vector3;
  camera: { x: number; y: number; z: number };
}

/** SolidWorks-style default planes at world origin (Z up, Y front, X right). */
export const REFERENCE_PLANE_DEFINITIONS: Record<DefaultPlaneId, ReferencePlaneDefinition> = {
  front_plane: {
    id: "front_plane",
    label: "Front Plane",
    normal: new THREE.Vector3(0, -1, 0),
    tangentU: new THREE.Vector3(1, 0, 0),
    tangentV: new THREE.Vector3(0, 0, 1),
    camera: { x: 0, y: -300, z: 0 },
  },
  top_plane: {
    id: "top_plane",
    label: "Top Plane",
    normal: new THREE.Vector3(0, 0, 1),
    tangentU: new THREE.Vector3(1, 0, 0),
    tangentV: new THREE.Vector3(0, 1, 0),
    camera: { x: 0, y: 0, z: 300 },
  },
  right_plane: {
    id: "right_plane",
    label: "Right Plane",
    normal: new THREE.Vector3(1, 0, 0),
    tangentU: new THREE.Vector3(0, 1, 0),
    tangentV: new THREE.Vector3(0, 0, 1),
    camera: { x: 300, y: 0, z: 0 },
  },
};

export interface ReferenceGeometryLayer {
  root: THREE.Group;
  planes: Record<DefaultPlaneId, THREE.Group>;
  userPlanes: THREE.Group;
  origin: THREE.Group;
  preview: THREE.Group | null;
  pickMeshes: THREE.Mesh[];
}

const SELECTED_FILL = 0x3b82f6;
const SELECTED_EDGE = 0x2563eb;
const IDLE_FILL = 0x94a3b8;
const IDLE_EDGE = 0x64748b;
const PREVIEW_FILL = 0x60a5fa;
const HANDLE_RADIUS = 3.5;
const HANDLE_PICK_RADIUS = 16;
const HANDLE_SEGMENTS = 12;

function makeLabelSprite(text: string): THREE.Sprite {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#1d4ed8";
    ctx.font = "600 28px Segoe UI, system-ui, sans-serif";
    ctx.fillText(text, 8, 40);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(48, 12, 1);
  sprite.renderOrder = 2;
  return sprite;
}

function planeCorners(def: ReferencePlaneDefinition, half = REFERENCE_PLANE_HALF_SIZE): THREE.Vector3[] {
  const { tangentU: u, tangentV: v } = def;
  return [
    u.clone().multiplyScalar(-half).add(v.clone().multiplyScalar(-half)),
    u.clone().multiplyScalar(half).add(v.clone().multiplyScalar(-half)),
    u.clone().multiplyScalar(half).add(v.clone().multiplyScalar(half)),
    u.clone().multiplyScalar(-half).add(v.clone().multiplyScalar(half)),
  ];
}

function buildPlaneGroup(
  def: ReferencePlaneDefinition,
  options?: { planeId?: string; label?: string; includeHandles?: boolean }
): THREE.Group {
  const planeId = options?.planeId ?? def.id;
  const labelText = options?.label ?? def.label;
  const includeHandles = options?.includeHandles !== false;

  const group = new THREE.Group();
  group.name = `ref_plane_${planeId}`;
  group.userData.planeId = planeId;

  const corners = planeCorners(def);
  const positions = new Float32Array(corners.flatMap((c) => [c.x, c.y, c.z]));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);

  const fill = new THREE.Mesh(
    geometry,
    new THREE.MeshBasicMaterial({
      color: IDLE_FILL,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  fill.name = "fill";
  fill.userData.planeId = planeId;
  fill.renderOrder = 0;

  const edgeGeom = new THREE.BufferGeometry().setFromPoints([...corners, corners[0]]);
  const edge = new THREE.LineLoop(
    edgeGeom,
    new THREE.LineBasicMaterial({ color: IDLE_EDGE, linewidth: 1, depthTest: true })
  );
  edge.name = "edge";
  edge.renderOrder = 1;

  const handles = new THREE.Group();
  handles.name = "handles";
  const handleMaterial = new THREE.MeshBasicMaterial({ color: SELECTED_EDGE });
  const handlePositions: THREE.Vector3[] = [...corners];
  for (let i = 0; i < corners.length; i += 1) {
    handlePositions.push(corners[i].clone().lerp(corners[(i + 1) % corners.length], 0.5));
  }
  if (includeHandles) {
    for (const pos of handlePositions) {
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(HANDLE_RADIUS, HANDLE_SEGMENTS, HANDLE_SEGMENTS), handleMaterial);
      sphere.position.copy(pos);
      sphere.name = "handle";
      sphere.userData.planeId = planeId;
      sphere.userData.isReferenceHandle = true;
      sphere.visible = false;
      sphere.renderOrder = 3;
      handles.add(sphere);

      const pickSphere = new THREE.Mesh(
        new THREE.SphereGeometry(HANDLE_PICK_RADIUS, 8, 8),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      pickSphere.position.copy(pos);
      pickSphere.name = "handle_pick";
      pickSphere.userData.planeId = planeId;
      pickSphere.userData.isReferenceHandlePick = true;
      pickSphere.visible = false;
      handles.add(pickSphere);
    }
  }

  const label = makeLabelSprite(labelText);
  label.position.copy(corners[0].clone().add(def.normal.clone().multiplyScalar(2)).add(def.tangentU.clone().multiplyScalar(8)));
  label.visible = false;

  group.add(fill, edge, handles, label);
  return group;
}

function buildOriginGroup(): THREE.Group {
  const group = new THREE.Group();
  group.name = "ref_origin";

  const axisLength = 36;
  const addAxis = (dir: THREE.Vector3, color: number): void => {
    const points = [new THREE.Vector3(0, 0, 0), dir.clone().multiplyScalar(axisLength)];
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(points),
      new THREE.LineBasicMaterial({ color, linewidth: 2 })
    );
    group.add(line);
  };

  addAxis(new THREE.Vector3(1, 0, 0), 0xef4444);
  addAxis(new THREE.Vector3(0, 1, 0), 0x22c55e);
  addAxis(new THREE.Vector3(0, 0, 1), 0x3b82f6);

  const dot = new THREE.Mesh(
    new THREE.SphereGeometry(2.5, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  group.add(dot);
  group.visible = false;
  return group;
}

export function createReferenceGeometryLayer(): ReferenceGeometryLayer {
  const root = new THREE.Group();
  root.name = "reference_geometry";

  const planes = {} as Record<DefaultPlaneId, THREE.Group>;
  const pickMeshes: THREE.Mesh[] = [];

  for (const def of Object.values(REFERENCE_PLANE_DEFINITIONS)) {
    const planeGroup = buildPlaneGroup(def);
    planes[def.id] = planeGroup;
    root.add(planeGroup);
    const fill = planeGroup.getObjectByName("fill") as THREE.Mesh;
    if (fill) pickMeshes.push(fill);
    const handles = planeGroup.getObjectByName("handles") as THREE.Group;
    if (handles) {
      for (const child of handles.children) {
        if (child instanceof THREE.Mesh && child.name.startsWith("handle")) pickMeshes.push(child);
      }
    }
  }

  const origin = buildOriginGroup();
  root.add(origin);

  const userPlanes = new THREE.Group();
  userPlanes.name = "user_datum_planes";
  root.add(userPlanes);

  return { root, planes, userPlanes, origin, preview: null, pickMeshes };
}

export function updateReferenceGeometryLayer(
  layer: ReferenceGeometryLayer,
  options: {
    selectedId: string | null;
    hiddenIds: ReadonlySet<string>;
    offsetPreviewMm: number | null;
    offsetReferenceId: string | null;
    offsetDragActive?: boolean;
    planePickMode: boolean;
    sketchActivePlaneId?: string | null;
    emptyHomeView?: boolean;
    pickableInViewport?: boolean;
    userDatumPlanes?: UserDatumPlaneRecord[];
    selectedUserDatumId?: string | null;
    editingUserDatumId?: string | null;
  }
): void {
  const {
    selectedId,
    hiddenIds,
    offsetPreviewMm,
    offsetReferenceId,
    offsetDragActive = false,
    planePickMode,
    sketchActivePlaneId = null,
    emptyHomeView = false,
    pickableInViewport = false,
    userDatumPlanes = [],
    selectedUserDatumId = null,
    editingUserDatumId = null,
  } = options;

  if (layer.preview) {
    layer.root.remove(layer.preview);
    layer.preview.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        if (child.material instanceof THREE.Material) child.material.dispose();
      }
    });
    layer.preview = null;
  }

  const faceSketchActive = Boolean(sketchActivePlaneId && !isDefaultSketchPlaneId(sketchActivePlaneId));

  for (const [id, group] of Object.entries(layer.planes) as Array<[DefaultPlaneId, THREE.Group]>) {
    const hidden = hiddenIds.has(id);
    const selected = selectedId === id;
    const sketchActive = sketchActivePlaneId === id;
    const pickable = planePickMode && !hidden;
    const showHandles = pickableInViewport && selected && !hidden && !planePickMode && !sketchActivePlaneId;

    group.visible =
      !hidden &&
      !faceSketchActive &&
      (emptyHomeView ||
        planePickMode ||
        sketchActive ||
        (pickableInViewport && selected) ||
        (offsetDragActive && offsetReferenceId === id));

    const fill = group.getObjectByName("fill") as THREE.Mesh;
    const edge = group.getObjectByName("edge") as THREE.LineLoop;
    const handles = group.getObjectByName("handles") as THREE.Group;
    const label = group.children.find((c) => c instanceof THREE.Sprite) as THREE.Sprite | undefined;

    if (fill?.material instanceof THREE.MeshBasicMaterial) {
      fill.material.color.setHex(selected || pickable || sketchActive ? SELECTED_FILL : IDLE_FILL);
      fill.material.opacity = emptyHomeView ? 0.16 : selected || sketchActive ? 0.22 : pickable ? 0.18 : 0.1;
    }
    if (edge?.material instanceof THREE.LineBasicMaterial) {
      edge.material.color.setHex(selected || pickable || sketchActive ? SELECTED_EDGE : IDLE_EDGE);
    }
    if (handles) handles.visible = showHandles;
    if (label) label.visible = emptyHomeView || planePickMode || selected || pickable || sketchActive;

    if (handles) {
      for (const child of handles.children) {
        const isPick = child.name === "handle_pick";
        const isVisual = child.name === "handle";
        child.visible = showHandles && (isVisual || isPick);
      }
    }
  }

  layer.origin.visible =
    !faceSketchActive && pickableInViewport && selectedId === "origin" && !hiddenIds.has("origin");

  syncUserDatumPlaneMeshes(layer, {
    planes: userDatumPlanes,
    hiddenIds,
    selectedUserDatumId,
    editingUserDatumId,
    offsetPreviewMm,
    offsetDragActive,
  });

  if (
    offsetReferenceId &&
    offsetReferenceId in REFERENCE_PLANE_DEFINITIONS &&
    offsetPreviewMm != null &&
    (offsetDragActive || offsetPreviewMm !== 0)
  ) {
    const def = REFERENCE_PLANE_DEFINITIONS[offsetReferenceId as DefaultPlaneId];
    const preview = buildPlaneGroup(def);
    preview.position.copy(def.normal.clone().multiplyScalar(offsetPreviewMm));
    const fill = preview.getObjectByName("fill") as THREE.Mesh;
    const edge = preview.getObjectByName("edge") as THREE.LineLoop;
    if (fill?.material instanceof THREE.MeshBasicMaterial) {
      fill.material.color.setHex(PREVIEW_FILL);
      fill.material.opacity = 0.12;
    }
    if (edge?.material instanceof THREE.LineBasicMaterial) {
      edge.material.color.setHex(PREVIEW_FILL);
    }
    const handles = preview.getObjectByName("handles");
    const label = preview.children.find((c) => c instanceof THREE.Sprite);
    if (handles) handles.visible = false;
    if (label) label.visible = false;
    preview.name = "ref_plane_preview";
    layer.preview = preview;
    layer.root.add(preview);
  }
}

function disposeGroupMeshes(group: THREE.Group): void {
  group.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.geometry.dispose();
      if (child.material instanceof THREE.Material) child.material.dispose();
    }
    if (child instanceof THREE.Sprite && child.material instanceof THREE.SpriteMaterial) {
      child.material.map?.dispose();
      child.material.dispose();
    }
  });
}

function syncUserDatumPlaneMeshes(
  layer: ReferenceGeometryLayer,
  options: {
    planes: UserDatumPlaneRecord[];
    hiddenIds: ReadonlySet<string>;
    selectedUserDatumId: string | null;
    editingUserDatumId: string | null;
    offsetPreviewMm: number | null;
    offsetDragActive: boolean;
  }
): void {
  const { planes, hiddenIds, selectedUserDatumId, editingUserDatumId, offsetPreviewMm, offsetDragActive } = options;
  const container = layer.userPlanes;
  const existingIds = new Set(container.children.map((child) => child.name));

  for (const record of planes) {
    const hidden = hiddenIds.has(record.id);
    const selected = selectedUserDatumId === record.id;
    const editing = editingUserDatumId === record.id;
    const previewOffset = editing && offsetDragActive ? offsetPreviewMm : null;
    const offsetMm = previewOffset ?? record.offsetMm;
    const baseDef =
      record.referencePlaneId in REFERENCE_PLANE_DEFINITIONS
        ? REFERENCE_PLANE_DEFINITIONS[record.referencePlaneId as DefaultPlaneId]
        : REFERENCE_PLANE_DEFINITIONS.front_plane;
    const groupName = `user_datum_${record.id}`;

    let group = container.getObjectByName(groupName) as THREE.Group | null;
    if (!group) {
      group = buildPlaneGroup(baseDef, { planeId: record.id, label: record.label, includeHandles: true });
      group.name = groupName;
      group.userData.isUserDatumPlane = true;
      container.add(group);
    } else {
      const label = group.children.find((c) => c instanceof THREE.Sprite) as THREE.Sprite | undefined;
      if (label) label.visible = selected;
    }

    group.position.copy(baseDef.normal.clone().multiplyScalar(offsetMm));
    group.visible = !hidden && (selected || editing);
    existingIds.delete(groupName);

    const fill = group.getObjectByName("fill") as THREE.Mesh;
    const edge = group.getObjectByName("edge") as THREE.LineLoop;
    const handles = group.getObjectByName("handles") as THREE.Group;
    const label = group.children.find((c) => c instanceof THREE.Sprite) as THREE.Sprite | undefined;

    if (fill?.material instanceof THREE.MeshBasicMaterial) {
      fill.material.color.setHex(selected || editing ? SELECTED_FILL : PREVIEW_FILL);
      fill.material.opacity = selected || editing ? 0.2 : 0.14;
    }
    if (edge?.material instanceof THREE.LineBasicMaterial) {
      edge.material.color.setHex(selected || editing ? SELECTED_EDGE : PREVIEW_FILL);
    }
    if (handles) handles.visible = selected || editing;
    if (label) label.visible = selected || editing;
    if (handles) {
      for (const child of handles.children) {
        child.visible = selected || editing;
      }
    }
  }

  for (const staleName of existingIds) {
    const stale = container.getObjectByName(staleName);
    if (stale) {
      container.remove(stale);
      disposeGroupMeshes(stale as THREE.Group);
    }
  }
}

export function planeIdFromIntersection(object: THREE.Object3D | null): DefaultPlaneId | null {
  let current: THREE.Object3D | null = object;
  while (current) {
    const id = current.userData.planeId as DefaultPlaneId | undefined;
    if (id && id in REFERENCE_PLANE_DEFINITIONS) return id;
    current = current.parent;
  }
  return null;
}

export function cameraPresetForPlane(planeId: string): { x: number; y: number; z: number } | null {
  if (planeId in REFERENCE_PLANE_DEFINITIONS) {
    return { ...REFERENCE_PLANE_DEFINITIONS[planeId as DefaultPlaneId].camera };
  }
  if (planeId === "origin") return { x: 120, y: -220, z: 160 };
  return null;
}
