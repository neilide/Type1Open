import { describe, expect, it } from "vitest";
import * as fs from "node:fs";
import * as path from "node:path";
import * as THREE from "three";
import {
  nearestPartEdgeAtFacePoint,
  raycastPartEdge,
  raycastPartEdgeAtSurfacePoint,
} from "../modeling-studio/viewport/partEdgePickIsland";
import { raycastPartFace, raycastPartMesh } from "../modeling-studio/viewport/partFacePickIsland";
import { triangleCentroid, triangleNormal } from "../modeling-studio/viewport/partFaceRegionIsland";
import { faceIdForTriangle, type FaceTriangleMap } from "../modeling-studio/viewport/partFaceStrictMap";
import { getSmoothEdgeCurvesForMesh } from "../modeling-studio/viewport/partSmoothEdgesIsland";
import { curvesToWorldSpace } from "../modeling-studio/viewport/partSmoothEdgesIsland";

function loadNewPartMesh(): THREE.Mesh {
  const root = path.resolve(__dirname, "../../../../project/current/parts/new_part-output");
  const positionsBin = fs.readFileSync(path.join(root, "gltf_buffer_1.bin"));
  const indicesBin = fs.readFileSync(path.join(root, "gltf_buffer_0.bin"));
  const positions = new Float32Array(
    positionsBin.buffer,
    positionsBin.byteOffset,
    positionsBin.byteLength / Float32Array.BYTES_PER_ELEMENT
  );
  const indices = new Uint32Array(
    indicesBin.buffer,
    indicesBin.byteOffset,
    indicesBin.byteLength / Uint32Array.BYTES_PER_ELEMENT
  );
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  return new THREE.Mesh(geometry, new THREE.MeshStandardMaterial());
}

function loadNewPartFaceMap(): FaceTriangleMap {
  const root = path.resolve(__dirname, "../../../../project/current/parts/new_part-output");
  return JSON.parse(fs.readFileSync(path.join(root, "face_triangle_map.json"), "utf8")) as FaceTriangleMap;
}

function makeCanvas(): HTMLElement {
  return {
    getBoundingClientRect: () => ({
      left: 0,
      top: 0,
      width: 800,
      height: 600,
      right: 800,
      bottom: 600,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }),
  } as HTMLElement;
}

function worldToClient(world: THREE.Vector3, camera: THREE.Camera, canvas: HTMLElement): { x: number; y: number } {
  const rect = canvas.getBoundingClientRect();
  const projected = world.clone().project(camera);
  return {
    x: rect.left + ((projected.x + 1) / 2) * rect.width,
    y: rect.top + ((-projected.y + 1) / 2) * rect.height,
  };
}

describe("edge pick screen diagnostics", () => {
  it("finds edge curves and reports screen distances at face center vs edge midpoint", () => {
    const map = loadNewPartFaceMap();
    const mesh = loadNewPartMesh();
    const root = new THREE.Group();
    root.add(mesh);
    const canvas = makeCanvas();
    const camera = new THREE.PerspectiveCamera(45, 800 / 600, 0.1, 5000);
    camera.position.set(0, 0, 300);
    camera.lookAt(0, 0, 40);
    camera.updateMatrixWorld();

    const curves = getSmoothEdgeCurvesForMesh(mesh);
    expect(curves.length).toBeGreaterThan(0);

    let seed = -1;
    for (let tri = 0; tri < map.triangleCount; tri += 1) {
      if (faceIdForTriangle(map, tri) === "face_4") {
        seed = tri;
        break;
      }
    }
    expect(seed).toBeGreaterThanOrEqual(0);

    const center = triangleCentroid(mesh.geometry, seed);
    const centerScreen = worldToClient(center, camera, canvas);
    const centerFace = raycastPartFace(root, camera, centerScreen.x, centerScreen.y, canvas, null, map);
    const centerEdge = raycastPartEdge(root, camera, centerScreen.x, centerScreen.y, canvas);
    const meshHitCenter = raycastPartMesh(root, camera, centerScreen.x, centerScreen.y, canvas);
    expect(centerFace).toBeTruthy();
    expect(centerEdge).toBeTruthy();
    // eslint-disable-next-line no-console
    console.log("center edge px", centerEdge!.missDistance, "coplanar", centerEdge!.coplanarWithFace);

    if (meshHitCenter) {
      const normal = triangleNormal(mesh.geometry, seed).transformDirection(mesh.matrixWorld);
      const worldEdge = nearestPartEdgeAtFacePoint(root, camera, meshHitCenter.point, normal);
      // eslint-disable-next-line no-console
      console.log(
        "center world edge proximity",
        worldEdge?.facePointProximity,
        "threshold",
        worldEdge?.pickThreshold,
        "ratio",
        worldEdge ? worldEdge.facePointProximity / worldEdge.pickThreshold : null,
        "coplanar",
        worldEdge?.coplanarWithFace
      );
    }

    mesh.updateWorldMatrix(true, false);
    const worldCurves = curvesToWorldSpace(curves, mesh.matrixWorld);
    const edgeCurve = worldCurves.find((c) => c.kind === "circle" || c.points.length >= 2);
    expect(edgeCurve).toBeTruthy();
    const mid = edgeCurve!.points[0].clone().add(edgeCurve!.points[1]).multiplyScalar(0.5);
    const edgeScreen = worldToClient(mid, camera, canvas);
    const edgeFace = raycastPartFace(root, camera, edgeScreen.x, edgeScreen.y, canvas, null, map);
    const edgePick = raycastPartEdge(root, camera, edgeScreen.x, edgeScreen.y, canvas);
    expect(edgePick).toBeTruthy();
    expect(edgePick!.missDistance).toBeLessThanOrEqual(8);

    const meshHit = raycastPartMesh(root, camera, edgeScreen.x, edgeScreen.y, canvas);
    expect(meshHit).toBeTruthy();
    if (meshHit) {
      const normal = triangleNormal(mesh.geometry, seed).transformDirection(mesh.matrixWorld);
      const surfaceEdge = raycastPartEdgeAtSurfacePoint(
        root,
        camera,
        meshHit.point,
        normal,
        edgeScreen.x,
        edgeScreen.y,
        canvas
      );
      expect(surfaceEdge).toBeTruthy();
    }

    // Current Viewport would pick face when edgeFace is truthy — this is the regression.
    expect(edgeFace).toBeTruthy();
  });
});
