import type { ViewportDisplayMode } from "../controllers/viewportController";
import { PREVIEW_MESH_UNAVAILABLE_MESSAGE, resolveMeshUrl } from "../controllers/viewportController";
import { loadGltfIntoScene } from "./GltfSceneIsland";
import { invalidatePartEdgePickCache } from "./partEdgePickIsland";
import { invalidatePartMeshEdgeCache } from "./partMeshEdgesIsland";
import { loadStlIntoScene } from "./StlFallbackIsland";
import { clearPartMeshGroup } from "./bindViewportTopologyPick";
import type { StudioMount } from "./viewportTypes";

export interface PartMeshLoadCallbacks {
  onLoaded: () => void;
  onMissing: () => void;
}

export function loadViewportPartMesh(options: {
  mount: StudioMount;
  artifactRoot: string;
  displayMode: ViewportDisplayMode;
  meshRevision: number;
  callbacks: PartMeshLoadCallbacks;
}): () => void {
  const { mount, artifactRoot, displayMode, meshRevision, callbacks } = options;
  const { partMeshGroup, camera, controls, scene } = mount;

  clearPartMeshGroup(partMeshGroup);

  let cancelled = false;
  let cleanupLoader: (() => void) | undefined;

  const urls = resolveMeshUrl(artifactRoot, displayMode);
  const cacheBust = meshRevision > 0 ? `?v=${meshRevision}` : "";
  const primaryUrl = `${urls.primary}${cacheBust}`;
  const fallbackUrl = `${urls.fallback}${cacheBust}`;
  const meshLoadOptions = { preserveWorldPosition: true, fitCamera: meshRevision === 0 };
  const sceneMount = { scene, camera, controlsTarget: controls.target, partMeshGroup };

  const onPartMeshLoaded = (): void => {
    if (cancelled) return;
    invalidatePartEdgePickCache(partMeshGroup);
    invalidatePartMeshEdgeCache(partMeshGroup);
    callbacks.onLoaded();
  };
  const onPreviewMeshMissing = (): void => {
    if (!cancelled) callbacks.onMissing();
  };

  if (displayMode === "flat") {
    cleanupLoader = loadStlIntoScene(fallbackUrl, sceneMount, onPartMeshLoaded, onPreviewMeshMissing, meshLoadOptions);
  } else {
    void fetch(primaryUrl, { method: "HEAD" })
      .then((response) => {
        if (cancelled) return;
        if (response.ok) {
          cleanupLoader = loadGltfIntoScene(primaryUrl, sceneMount, onPartMeshLoaded, () => {
            cleanupLoader = loadStlIntoScene(fallbackUrl, sceneMount, onPartMeshLoaded, onPreviewMeshMissing, meshLoadOptions);
          }, meshLoadOptions);
          return;
        }
        cleanupLoader = loadStlIntoScene(fallbackUrl, sceneMount, onPartMeshLoaded, onPreviewMeshMissing, meshLoadOptions);
      })
      .catch(() => {
        if (cancelled) return;
        cleanupLoader = loadStlIntoScene(fallbackUrl, sceneMount, onPartMeshLoaded, onPreviewMeshMissing, meshLoadOptions);
      });
  }

  return () => {
    cancelled = true;
    cleanupLoader?.();
  };
}

export { PREVIEW_MESH_UNAVAILABLE_MESSAGE };
