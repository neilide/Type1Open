import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
import { loadStlGeometryIntoScene, type LoadPartMeshOptions, type SceneMount } from "./GltfSceneIsland";

export function loadStlIntoScene(
  url: string,
  mount: SceneMount,
  onLoaded?: () => void,
  onError?: (message: string) => void,
  options: LoadPartMeshOptions = {}
): () => void {
  const loader = new STLLoader();
  let disposed = false;
  loader.load(
    url,
    (geometry) => {
      if (disposed) {
        return;
      }
      loadStlGeometryIntoScene(geometry, mount, options);
      onLoaded?.();
    },
    undefined,
    () => onError?.(`Failed to load STL from ${url}`)
  );
  return () => {
    disposed = true;
  };
}
