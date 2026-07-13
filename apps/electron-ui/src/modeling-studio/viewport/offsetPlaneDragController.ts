import * as THREE from "three";
import type { ReferencePlaneDefinition } from "./referenceGeometryIsland";

export interface PointerClient {
  x: number;
  y: number;
}

/** Estimate signed offset (mm) along plane normal from a screen-space drag. */
export function estimateOffsetMmFromPointerDrag(
  camera: THREE.Camera,
  def: ReferencePlaneDefinition,
  start: PointerClient,
  current: PointerClient,
  canvas: HTMLElement
): number {
  const rect = canvas.getBoundingClientRect();
  const height = Math.max(rect.height, 1);
  const dist = camera.position.distanceTo(new THREE.Vector3(0, 0, 0));
  const mmPerPx = (dist / height) * 0.85;

  const normalView = def.normal.clone().transformDirection(camera.matrixWorldInverse).normalize();
  const dx = current.x - start.x;
  const dy = current.y - start.y;

  const screenAlongNormal = dx * normalView.x - dy * normalView.y;
  return Math.round(screenAlongNormal * mmPerPx);
}

export function raycastReferencePlaneId(
  camera: THREE.Camera,
  clientX: number,
  clientY: number,
  canvas: HTMLElement,
  pickMeshes: THREE.Object3D[]
): string | null {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(pickMeshes, false);
  if (!hits.length) return null;
  let current: THREE.Object3D | null = hits[0].object;
  while (current) {
    const id = current.userData.planeId as string | undefined;
    if (id) return id;
    current = current.parent;
  }
  return null;
}
