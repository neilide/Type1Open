import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { markPerfEnd, markPerfStart } from "../perf/studioPerf";

export interface SceneMount {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  controlsTarget?: THREE.Vector3;
  partMeshGroup?: THREE.Group;
}

export interface LoadPartMeshOptions {
  /** Keep kernel world coordinates so solids align with sketch planes (default true). */
  preserveWorldPosition?: boolean;
  /** Fit orbit camera to mesh bounds after load (default true). */
  fitCamera?: boolean;
}

export function fitCameraToBox(
  camera: THREE.PerspectiveCamera,
  box: THREE.Box3,
  controlsTarget?: THREE.Vector3
): void {
  if (box.isEmpty()) return;
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  if (controlsTarget) controlsTarget.copy(center);
  const distance = Math.max(size.length() * 1.4, 120);
  camera.position.set(
    center.x + distance * 0.55,
    center.y - distance * 0.75,
    center.z + distance * 0.45
  );
  camera.lookAt(center);
}

export function loadGltfIntoScene(
  url: string,
  mount: SceneMount,
  onLoaded?: () => void,
  onError?: (message: string) => void,
  options: LoadPartMeshOptions = {}
): () => void {
  const { preserveWorldPosition = true, fitCamera = true } = options;
  const loader = new GLTFLoader();
  let disposed = false;
  markPerfStart("gltfLoad");
  loader.load(
    url,
    (gltf) => {
      if (disposed) {
        return;
      }
      const root = gltf.scene;
      root.name = "part_mesh_gltf";
      brightenPartMaterials(root);
      if (!preserveWorldPosition) {
        const box = new THREE.Box3().setFromObject(root);
        const center = box.getCenter(new THREE.Vector3());
        root.position.sub(center);
      }
      const container = mount.partMeshGroup ?? mount.scene;
      container.add(root);
      if (fitCamera) {
        const box = new THREE.Box3().setFromObject(root);
        fitCameraToBox(mount.camera, box, mount.controlsTarget);
      }
      markPerfEnd("gltfLoad");
      onLoaded?.();
    },
    undefined,
    () => onError?.(`Failed to load glTF from ${url}`)
  );
  return () => {
    disposed = true;
  };
}

/** Legacy helper: centers geometry at origin then fits camera (assembly/legacy previews). */
export function frameGeometry(geometry: THREE.BufferGeometry, camera: THREE.PerspectiveCamera): void {
  geometry.computeBoundingBox();
  geometry.center();
  if (!geometry.boundingBox) {
    return;
  }
  fitCameraToBox(camera, geometry.boundingBox);
}

export function loadStlGeometryIntoScene(
  geometry: THREE.BufferGeometry,
  mount: SceneMount,
  options: LoadPartMeshOptions = {}
): THREE.Mesh {
  const { preserveWorldPosition = true, fitCamera = true } = options;
  if (!preserveWorldPosition) {
    geometry.computeBoundingBox();
    geometry.center();
  }
  // STL is a face soup; average normals so curved regions shade smoothly when possible.
  if (!geometry.getAttribute("normal")) {
    geometry.computeVertexNormals();
  }
  const material = new THREE.MeshStandardMaterial({
    color: 0x8aa8c8,
    metalness: 0.1,
    roughness: 0.58,
    flatShading: false,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = "part_mesh_stl";
  const container = mount.partMeshGroup ?? mount.scene;
  container.add(mesh);
  if (fitCamera) {
    geometry.computeBoundingBox();
    if (geometry.boundingBox) {
      fitCameraToBox(mount.camera, geometry.boundingBox, mount.controlsTarget);
    }
  }
  return mesh;
}

export function createStudioLights(scene: THREE.Scene): void {
  scene.add(new THREE.HemisphereLight(0xe8eef8, 0x4a5058, 0.72));
  scene.add(new THREE.AmbientLight(0xffffff, 0.48));

  const key = new THREE.DirectionalLight(0xffffff, 0.42);
  key.position.set(180, -120, 280);
  scene.add(key);

  const fill = new THREE.DirectionalLight(0xffffff, 0.34);
  fill.position.set(-220, 80, 160);
  scene.add(fill);

  const back = new THREE.DirectionalLight(0xffffff, 0.24);
  back.position.set(60, 200, -240);
  scene.add(back);
}

function ensureSmoothVertexNormals(geometry: THREE.BufferGeometry): void {
  // Older kernel glTFs shipped POSITION-only; face lighting then looks faceted on cylinders.
  if (!geometry.getAttribute("normal")) {
    geometry.computeVertexNormals();
  }
}

function brightenPartMaterials(root: THREE.Object3D): void {
  root.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    ensureSmoothVertexNormals(child.geometry);
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    for (const material of materials) {
      if (material instanceof THREE.MeshStandardMaterial) {
        material.flatShading = false;
        material.roughness = Math.min(material.roughness, 0.62);
        material.metalness = Math.min(material.metalness, 0.12);
        if (material.color.getHSL({ h: 0, s: 0, l: 0 }).l < 0.28) {
          material.color.setHex(0x8aa8c8);
        }
        material.needsUpdate = true;
      }
    }
  });
}
