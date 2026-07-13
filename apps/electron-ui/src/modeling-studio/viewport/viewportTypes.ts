import type * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { FeatureGeometryLayer } from "./featureGeometryIsland";
import type { PartEdgeHighlightLayer } from "./partEdgeHighlightIsland";
import type { PartFaceHighlightLayer } from "./partFaceHighlightIsland";
import type { PartMeshEdgesLayer } from "./partMeshEdgesIsland";
import type { ReferenceGeometryLayer } from "./referenceGeometryIsland";
import type { SketchGeometryLayer } from "./sketchGeometryIsland";

export interface ViewportCameraPreset {
  x: number;
  y: number;
  z: number;
  targetX?: number;
  targetY?: number;
  targetZ?: number;
  upX?: number;
  upY?: number;
  upZ?: number;
}

export interface StudioMount {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  renderer: THREE.WebGLRenderer;
  host: HTMLDivElement;
  refLayer: ReferenceGeometryLayer;
  sketchLayer: SketchGeometryLayer;
  featureLayer: FeatureGeometryLayer;
  partMeshGroup: THREE.Group;
  faceHighlightLayer: PartFaceHighlightLayer;
  edgeHighlightLayer: PartEdgeHighlightLayer;
  partMeshEdgesLayer: PartMeshEdgesLayer;
}
