import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";

interface GeometryMetrics {
  schemaVersion?: string;
  partId?: string;
  massKg?: number;
  volumeMm3?: number;
  slotCount?: number;
  stackSheetCount?: number;
  singleSheetMassKg?: number;
  boundingBoxMm?: {
    xMin: number;
    xMax: number;
    yMin: number;
    yMax: number;
    zMin: number;
    zMax: number;
  };
  warnings?: string[];
}

interface CoilConstructionCircle {
  slotNumber?: number;
  centerAngleDeg?: number;
  centerRadiusMm?: number;
  radiusMm?: number;
  layer?: string;
}

interface GeometryIrProvenance {
  coilConstructionCircles?: CoilConstructionCircle[];
  profile?: string;
  stackMode?: string;
  laminationStack?: {
    sheetCount?: number;
    sheetThicknessMm?: number;
    stackLengthMm?: number;
  };
  windingDimensionsMm?: Record<string, number>;
}

interface GeometryCheckResult {
  schemaVersion?: string;
  partId?: string;
  passed?: boolean;
  blockingPassed?: boolean;
  summary?: {
    total: number;
    passed: number;
    failed: number;
    warnings: number;
    skipped: number;
  };
  checks?: Array<{
    id: string;
    kind: string;
    severity: string;
    passed: boolean;
    skipped?: boolean;
    message: string;
  }>;
  errors?: string[];
  warnings?: string[];
}

const DEFAULT_ARTIFACT_ROOT =
  "project/current/cad-recipes/compressor/cassette-stage-01/kernel-output/stator-lamination-full-stack";

function normalizeArtifactRoot(raw: string, allowDefault = true): string {
  let value = raw.trim().replace(/\\/g, "/");
  if (!value) {
    return allowDefault ? DEFAULT_ARTIFACT_ROOT : "";
  }

  if (/^https?:\/\//i.test(value)) {
    try {
      const url = new URL(value);
      const fromQuery = url.searchParams.get("artifactRoot");
      if (fromQuery) {
        value = fromQuery;
      } else if (url.pathname.includes("/tf-artifacts/")) {
        value = url.pathname.split("/tf-artifacts/")[1] ?? value;
      } else if (url.pathname.includes("/preview/geometry")) {
        const fromPreviewQuery = new URLSearchParams(url.search).get("artifactRoot");
        if (fromPreviewQuery) {
          value = fromPreviewQuery;
        }
      }
    } catch {
      // Keep raw value when URL parsing fails.
    }
  }

  if (value.includes("artifactRoot=")) {
    const queryStart = value.indexOf("?");
    const query = queryStart >= 0 ? value.slice(queryStart + 1) : value;
    const extracted = new URLSearchParams(query).get("artifactRoot");
    if (extracted) {
      value = extracted;
    }
  }

  if (value.startsWith("/preview/geometry")) {
    const extracted = new URLSearchParams(value.split("?")[1] ?? "").get("artifactRoot");
    if (extracted) {
      value = extracted;
    }
  }

  value = value.replace(/^\/+/, "");
  value = value.replace(
    /\/(part(?:-sheet)?\.stl|metrics\.json|geometry_check_result\.json|kernel_build_result\.json|preview\.png)$/i,
    ""
  );
  value = value.replace(/\/$/, "");

  const marker = "project/current/";
  const markerIndex = value.indexOf(marker);
  if (markerIndex > 0) {
    value = value.slice(markerIndex);
  }

  return value;
}

function resolveArtifactUrl(artifactRoot: string, fileName: string): string {
  const normalizedRoot = normalizeArtifactRoot(artifactRoot).replace(/\/$/, "");
  return `/tf-artifacts/${normalizedRoot}/${fileName}`;
}

function resolveArtifactUrlFromAbsolutePath(absolutePath: string): string | null {
  const normalized = absolutePath.replace(/\\/g, "/");
  const marker = "project/current/";
  const index = normalized.indexOf(marker);
  if (index < 0) {
    return null;
  }
  return `/tf-artifacts/${normalized.slice(index)}`;
}

function polarXY(angleDeg: number, radiusMm: number): [number, number] {
  const angleRad = (angleDeg * Math.PI) / 180;
  return [radiusMm * Math.sin(angleRad), radiusMm * Math.cos(angleRad)];
}

type PreviewViewMode = "auto" | "side" | "end" | "iso";
type StackRenderMode = "cad-solid" | "exploded-sheets";

const DEFAULT_EXPLODED_GAP_MM = 0;
const MAX_PREVIEW_STACK_INSTANCES = 271;

function inferStackPreview(
  metrics: GeometryMetrics | null,
  stackInfo: { sheetCount: number; sheetThicknessMm: number } | null
): { sheetCount: number; sheetThicknessMm: number } | null {
  if (metrics?.stackSheetCount && metrics.stackSheetCount > 1) {
    const sheetThicknessMm =
      stackInfo?.sheetThicknessMm ??
      (metrics.boundingBoxMm
        ? (metrics.boundingBoxMm.zMax - metrics.boundingBoxMm.zMin) / metrics.stackSheetCount
        : 0.35);
    return { sheetCount: metrics.stackSheetCount, sheetThicknessMm };
  }
  if (stackInfo && stackInfo.sheetCount > 1) {
    return stackInfo;
  }
  if (metrics?.boundingBoxMm) {
    const zSpan = metrics.boundingBoxMm.zMax - metrics.boundingBoxMm.zMin;
    if (zSpan > 1.5) {
      const sheetThicknessMm = stackInfo?.sheetThicknessMm ?? 0.35;
      const sheetCount = Math.max(2, Math.round(zSpan / sheetThicknessMm));
      return { sheetCount, sheetThicknessMm };
    }
  }
  return null;
}

function frameCameraForBounds(
  camera: THREE.PerspectiveCamera,
  controls: OrbitControls,
  bounds: THREE.Box3,
  mode: PreviewViewMode
): void {
  const size = new THREE.Vector3();
  bounds.getSize(size);
  const center = new THREE.Vector3();
  bounds.getCenter(center);
  const radius = size.length() / 2;
  const fovRad = (camera.fov * Math.PI) / 180;
  const distance = Math.max(radius / Math.sin(fovRad / 2), 1) * 1.25;
  const diameter = Math.max(size.x, size.y);
  const axial = size.z;
  const isAxialStack = axial > 0 && diameter / axial > 3;

  let position: THREE.Vector3;
  if (mode === "side" || (mode === "auto" && isAxialStack)) {
    position = new THREE.Vector3(0, -distance, axial * 0.15);
  } else if (mode === "end") {
    position = new THREE.Vector3(0, 0, distance);
  } else if (mode === "iso") {
    position = new THREE.Vector3(distance * 0.62, -distance * 0.62, Math.max(axial, diameter * 0.08) * 1.4);
  } else {
    position = new THREE.Vector3(distance * 0.4, -distance, distance * 0.55);
  }

  camera.position.copy(position);
  controls.target.copy(center);
  camera.lookAt(center);
  controls.update();
}

export default function GeometryPreviewApp(): React.JSX.Element {
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const [artifactRoot, setArtifactRoot] = useState("");
  const [metrics, setMetrics] = useState<GeometryMetrics | null>(null);
  const [geometryChecks, setGeometryChecks] = useState<GeometryCheckResult | null>(null);
  const [coilCircles, setCoilCircles] = useState<CoilConstructionCircle[]>([]);
  const [irProfile, setIrProfile] = useState<string | null>(null);
  const [stackInfo, setStackInfo] = useState<{ sheetCount: number; sheetThicknessMm: number } | null>(null);
  const [viewMode, setViewMode] = useState<PreviewViewMode>("auto");
  const [stackRenderMode, setStackRenderMode] = useState<StackRenderMode>("cad-solid");
  const [explodedGapMm, setExplodedGapMm] = useState(DEFAULT_EXPLODED_GAP_MM);
  const [showExtentBox, setShowExtentBox] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const root = params.get("artifactRoot") ?? "";
    setArtifactRoot(normalizeArtifactRoot(root));
  }, []);

  useEffect(() => {
    if (!artifactRoot) {
      return;
    }

    let cancelled = false;
    const metricsUrl = resolveArtifactUrl(artifactRoot, "metrics.json");
    const checksUrl = resolveArtifactUrl(artifactRoot, "geometry_check_result.json");
    const kernelResultUrl = resolveArtifactUrl(artifactRoot, "kernel_build_result.json");
    const previewCandidate = resolveArtifactUrl(artifactRoot, "preview.png");

    fetch(metricsUrl)
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Failed to load metrics.json (${response.status}).`);
        }
        return response.json() as Promise<GeometryMetrics>;
      })
      .then((payload) => {
        if (!cancelled) {
          setMetrics(payload);
          setError(null);
        }
      })
      .catch((fetchError: Error) => {
        if (!cancelled) {
          setError(fetchError.message);
          setMetrics(null);
        }
      });

    fetch(checksUrl)
      .then(async (response) => {
        if (!response.ok) {
          if (!cancelled) {
            setGeometryChecks(null);
          }
          return null;
        }
        return response.json() as Promise<GeometryCheckResult>;
      })
      .then((payload) => {
        if (!cancelled) {
          setGeometryChecks(payload);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setGeometryChecks(null);
        }
      });

    fetch(kernelResultUrl)
      .then(async (response) => {
        if (!response.ok) {
          return null;
        }
        return response.json() as Promise<{ geometry_ir?: string }>;
      })
      .then(async (kernelResult) => {
        if (cancelled || !kernelResult?.geometry_ir) {
          if (!cancelled) {
            setCoilCircles([]);
            setIrProfile(null);
          }
          return;
        }
        const geometryIrUrl = resolveArtifactUrlFromAbsolutePath(kernelResult.geometry_ir);
        if (!geometryIrUrl) {
          return;
        }
        const irResponse = await fetch(geometryIrUrl);
        if (!irResponse.ok) {
          return;
        }
        const irDocument = (await irResponse.json()) as { provenance?: GeometryIrProvenance };
        if (!cancelled) {
          setCoilCircles(irDocument.provenance?.coilConstructionCircles ?? []);
          setIrProfile(irDocument.provenance?.profile ?? null);
          const laminationStack = irDocument.provenance?.laminationStack;
          if (laminationStack?.sheetCount && laminationStack.sheetCount > 1) {
            setStackInfo({
              sheetCount: laminationStack.sheetCount,
              sheetThicknessMm: laminationStack.sheetThicknessMm ?? 0.35
            });
          } else {
            setStackInfo(null);
          }
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCoilCircles([]);
          setIrProfile(null);
          setStackInfo(null);
        }
      });

    fetch(previewCandidate, { method: "HEAD" })
      .then((response) => {
        if (!cancelled && response.ok) {
          setPreviewUrl(previewCandidate);
        } else if (!cancelled) {
          setPreviewUrl(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPreviewUrl(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [artifactRoot]);

  const coilCircleKey = useMemo(
    () => coilCircles.map((circle) => `${circle.layer}-${circle.centerRadiusMm}-${circle.radiusMm}`).join("|"),
    [coilCircles]
  );

  const stlUrl = useMemo(
    () => (artifactRoot ? resolveArtifactUrl(artifactRoot, "part.stl") : null),
    [artifactRoot]
  );

  const stackSheetCount = metrics?.stackSheetCount ?? stackInfo?.sheetCount ?? 0;
  const stackPreview = useMemo(
    () => inferStackPreview(metrics, stackInfo),
    [metrics, stackInfo]
  );

  const sheetStlUrl = useMemo(
    () =>
      artifactRoot && stackPreview
        ? resolveArtifactUrl(artifactRoot, "part-sheet.stl")
        : null,
    [artifactRoot, stackPreview]
  );

  useEffect(() => {
    if (!stlUrl || !canvasHostRef.current) {
      return;
    }

    const host = canvasHostRef.current;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#101418");

    const camera = new THREE.PerspectiveCamera(45, host.clientWidth / Math.max(host.clientHeight, 1), 0.1, 10000);
    camera.position.set(0, -450, 220);

    const renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(host.clientWidth, Math.max(host.clientHeight, 320));
    host.replaceChildren(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.screenSpacePanning = false;

    const ambient = new THREE.AmbientLight(0xffffff, 0.65);
    const key = new THREE.DirectionalLight(0xffffff, 0.9);
    key.position.set(200, -100, 400);
    const fill = new THREE.DirectionalLight(0xffffff, 0.35);
    fill.position.set(-250, 120, 180);
    scene.add(ambient, key, fill);

    const grid = new THREE.GridHelper(600, 20, 0x355070, 0x223044);
    grid.rotation.x = Math.PI / 2;
    scene.add(grid);

    const loader = new STLLoader();
    let disposed = false;
    let renderRoot: THREE.Object3D | null = null;

    const applyCameraFrame = (bounds: THREE.Box3): void => {
      frameCameraForBounds(camera, controls, bounds, viewMode);
    };

    const addCoilOverlays = (centerOffset: THREE.Vector3): void => {
      for (const circle of coilCircles.filter((candidate) => candidate.slotNumber === 1)) {
        if (!circle.centerRadiusMm || !circle.radiusMm) {
          continue;
        }
        const [centerX, centerY] = polarXY(circle.centerAngleDeg ?? 0, circle.centerRadiusMm);
        const segments = 48;
        const points: THREE.Vector3[] = [];
        for (let index = 0; index <= segments; index += 1) {
          const theta = (index / segments) * Math.PI * 2;
          points.push(
            new THREE.Vector3(
              centerX + circle.radiusMm * Math.cos(theta) - centerOffset.x,
              centerY + circle.radiusMm * Math.sin(theta) - centerOffset.y,
              0.2 - centerOffset.z
            )
          );
        }
        scene.add(
          new THREE.LineLoop(
            new THREE.BufferGeometry().setFromPoints(points),
            new THREE.LineBasicMaterial({
              color: circle.layer === "top" ? 0xffc857 : 0x57d6a0
            })
          )
        );
      }
    };

    const finishScene = (
      bounds: THREE.Box3,
      centerOffset: THREE.Vector3,
      options: { overlayCoils: boolean }
    ): void => {
      if (renderRoot) {
        scene.add(renderRoot);
        if (showExtentBox) {
          scene.add(new THREE.Box3Helper(bounds.clone(), 0x57d6a0));
        }
      }
      applyCameraFrame(bounds);
      if (options.overlayCoils) {
        addCoilOverlays(centerOffset);
      }
    };

    const buildSeparatedStackPreview = (): void => {
      if (!stackPreview || !sheetStlUrl) {
        return;
      }

      loader.load(
        sheetStlUrl,
        (sheetGeometry) => {
          if (disposed) {
            return;
          }
          sheetGeometry.computeBoundingBox();
          const centerOffset = new THREE.Vector3();
          sheetGeometry.boundingBox?.getCenter(centerOffset);
          sheetGeometry.center();

          const sheetBounds = sheetGeometry.boundingBox;
          if (!sheetBounds) {
            return;
          }

          const sheetSize = new THREE.Vector3();
          sheetBounds.getSize(sheetSize);
          const { sheetCount, sheetThicknessMm } = stackPreview;
          const pitch = sheetThicknessMm + explodedGapMm;
          const displayCount = Math.min(sheetCount, MAX_PREVIEW_STACK_INSTANCES);
          const material = new THREE.MeshStandardMaterial({
            color: 0x7ea8d8,
            metalness: 0.1,
            roughness: 0.72,
            polygonOffset: true,
            polygonOffsetFactor: 1,
            polygonOffsetUnits: 1
          });
          const instanced = new THREE.InstancedMesh(sheetGeometry, material, displayCount);
          const matrix = new THREE.Matrix4();
          for (let index = 0; index < displayCount; index += 1) {
            const sheetIndex =
              displayCount > 1 ? Math.round((index * (sheetCount - 1)) / (displayCount - 1)) : 0;
            const z = (sheetIndex - (sheetCount - 1) / 2) * pitch;
            matrix.makeTranslation(0, 0, z);
            instanced.setMatrixAt(index, matrix);
          }
          instanced.instanceMatrix.needsUpdate = true;
          renderRoot = instanced;

          const totalHeight = (sheetCount - 1) * pitch + sheetSize.z;
          const diameter = Math.max(sheetSize.x, sheetSize.y);
          const bounds = new THREE.Box3(
            new THREE.Vector3(-diameter / 2, -diameter / 2, -totalHeight / 2),
            new THREE.Vector3(diameter / 2, diameter / 2, totalHeight / 2)
          );
          finishScene(bounds, centerOffset, { overlayCoils: false });
        },
        undefined,
        () => {
          if (disposed || !stlUrl) {
            return;
          }
          loadMonolithicPreview();
        }
      );
    };

    const loadMonolithicPreview = (): void => {
      loader.load(
        stlUrl,
        (geometry) => {
          if (disposed) {
            return;
          }
          geometry.computeBoundingBox();
          const centerOffset = new THREE.Vector3();
          geometry.boundingBox?.getCenter(centerOffset);
          geometry.center();
          const material = new THREE.MeshStandardMaterial({
            color: 0x7ea8d8,
            metalness: 0.15,
            roughness: 0.55
          });
          renderRoot = new THREE.Mesh(geometry, material);
          if (geometry.boundingBox) {
            finishScene(geometry.boundingBox.clone(), centerOffset, { overlayCoils: true });
          }
        },
        undefined,
        (loadError: unknown) => {
          if (!disposed) {
            const message = loadError instanceof Error ? loadError.message : "Failed to load STL preview.";
            setError(message);
          }
        }
      );
    };

    if (stackPreview && sheetStlUrl && stackRenderMode === "exploded-sheets") {
      buildSeparatedStackPreview();
    } else {
      loadMonolithicPreview();
    }

    const animate = (): void => {
      if (disposed) {
        return;
      }
      controls.update();
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    };
    animate();

    const onResize = (): void => {
      const width = host.clientWidth;
      const height = Math.max(host.clientHeight, 320);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener("resize", onResize);

    return () => {
      disposed = true;
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      controls.dispose();
      host.replaceChildren();
    };
  }, [stlUrl, sheetStlUrl, coilCircleKey, coilCircles, viewMode, stackPreview, stackRenderMode, explodedGapMm, showExtentBox]);

  return (
    <div className="geometry-preview">
      <header className="geometry-preview__header">
        <h1>TurboForge Geometry Preview</h1>
        <p>Kernel artifact viewer for agent-visible CAD feedback.</p>
      </header>

      <section className="geometry-preview__controls">
        <label htmlFor="artifact-root">Artifact root</label>
        <input
          id="artifact-root"
          value={artifactRoot}
          onChange={(event) => setArtifactRoot(normalizeArtifactRoot(event.target.value, false))}
          onBlur={(event) => setArtifactRoot(normalizeArtifactRoot(event.target.value))}
          placeholder={DEFAULT_ARTIFACT_ROOT}
        />
        <div className="geometry-preview__view-controls">
          <span>View</span>
          <button type="button" className={viewMode === "auto" ? "active" : ""} onClick={() => setViewMode("auto")}>
            Auto
          </button>
          <button type="button" className={viewMode === "side" ? "active" : ""} onClick={() => setViewMode("side")}>
            Stack side
          </button>
          <button type="button" className={viewMode === "end" ? "active" : ""} onClick={() => setViewMode("end")}>
            End face
          </button>
          <button type="button" className={viewMode === "iso" ? "active" : ""} onClick={() => setViewMode("iso")}>
            Iso
          </button>
          <label className="geometry-preview__toggle">
            <input
              type="checkbox"
              checked={showExtentBox}
              onChange={(event) => setShowExtentBox(event.target.checked)}
            />
            Extent box
          </label>
        </div>
        {stackPreview ? (
          <div className="geometry-preview__view-controls">
            <span>Stack render</span>
            <button
              type="button"
              className={stackRenderMode === "cad-solid" ? "active" : ""}
              onClick={() => setStackRenderMode("cad-solid")}
            >
              CAD solid (touching)
            </button>
            <button
              type="button"
              className={stackRenderMode === "exploded-sheets" ? "active" : ""}
              onClick={() => setStackRenderMode("exploded-sheets")}
            >
              Exploded sheets
            </button>
            {stackRenderMode === "exploded-sheets" ? (
              <label className="geometry-preview__toggle">
                Gap mm
                <input
                  type="number"
                  min={0}
                  max={2}
                  step={0.05}
                  value={explodedGapMm}
                  onChange={(event) => setExplodedGapMm(Number(event.target.value) || 0)}
                  className="geometry-preview__gap-input"
                />
              </label>
            ) : null}
          </div>
        ) : null}
        <p className="geometry-preview__hint">
          Paste the kernel output directory only (not the full preview URL). Example directory:{" "}
          <code>{DEFAULT_ARTIFACT_ROOT}</code>
        </p>
        <p className="geometry-preview__hint">
          Or open in the browser address bar:{" "}
          <code>
            /preview/geometry?artifactRoot={DEFAULT_ARTIFACT_ROOT}
          </code>
        </p>
      </section>

      {error ? <div className="geometry-preview__error">{error}</div> : null}

      {stackPreview ? (
        <div className="geometry-preview__checks geometry-preview__checks--pass">
          <strong>
            {stackRenderMode === "cad-solid" ? "CAD stack solid" : "Exploded sheet preview"}
          </strong>
          <span>
            {" "}
            {stackRenderMode === "cad-solid" ? (
              <>
                Rendering touching {stackPreview.sheetCount} sheets from <code>part.stl</code> (
                {stackPreview.sheetThicknessMm.toFixed(2)} mm pitch, ~
                {((stackPreview.sheetCount - 1) * stackPreview.sheetThicknessMm).toFixed(1)} mm active stack). No air
                gaps — this matches the release STEP.
              </>
            ) : (
              <>
                Rendering {Math.min(stackPreview.sheetCount, MAX_PREVIEW_STACK_INSTANCES)} sheet instances sampled from{" "}
                {stackPreview.sheetCount} total. Gap is preview-only (
                {explodedGapMm.toFixed(2)} mm); CAD export remains touching.
              </>
            )}
          </span>
        </div>
      ) : metrics?.boundingBoxMm &&
        metrics.boundingBoxMm.zMax - metrics.boundingBoxMm.zMin < 1 &&
        artifactRoot.includes("full-stack") ? (
        <div className="geometry-preview__checks geometry-preview__checks--missing">
          Loaded stack artifact but Z extent is only{" "}
          {(metrics.boundingBoxMm.zMax - metrics.boundingBoxMm.zMin).toFixed(3)} mm. Rebuild the kernel stack output
          and confirm artifact root ends with <code>stator-lamination-full-stack</code>.
        </div>
      ) : null}

      {geometryChecks ? (
        <div
          className={
            geometryChecks.blockingPassed
              ? "geometry-preview__checks geometry-preview__checks--pass"
              : "geometry-preview__checks geometry-preview__checks--fail"
          }
        >
          <strong>Geometry checks: {geometryChecks.blockingPassed ? "blocking pass" : "blocking fail"}</strong>
          {geometryChecks.summary ? (
            <span>
              {" "}
              ({geometryChecks.summary.passed}/{geometryChecks.summary.total} passed, {geometryChecks.summary.failed}{" "}
              failed)
            </span>
          ) : null}
          {!geometryChecks.blockingPassed && geometryChecks.errors?.length ? (
            <ul>
              {geometryChecks.errors.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : (
        <div className="geometry-preview__checks geometry-preview__checks--missing">
          No geometry_check_result.json loaded. Kernel success is not verified.
        </div>
      )}

      <div className="geometry-preview__layout">
        <div ref={canvasHostRef} className="geometry-preview__canvas" />
        <aside className="geometry-preview__metrics">
          <h2>metrics.json</h2>
          {metrics ? (
            <dl>
              <dt>Part</dt>
              <dd>{metrics.partId ?? "unknown"}</dd>
              <dt>Mass</dt>
              <dd>{metrics.massKg?.toFixed(6) ?? "n/a"} kg</dd>
              <dt>Volume</dt>
              <dd>{metrics.volumeMm3?.toFixed(3) ?? "n/a"} mm³</dd>
              <dt>Slot count</dt>
              <dd>{metrics.slotCount ?? "n/a"}</dd>
              {metrics.stackSheetCount ? (
                <>
                  <dt>Stack sheets</dt>
                  <dd>
                    {metrics.stackSheetCount}
                    {metrics.singleSheetMassKg
                      ? ` (${metrics.singleSheetMassKg.toFixed(4)} kg/sheet)`
                      : ""}
                  </dd>
                </>
              ) : null}
              {irProfile ? (
                <>
                  <dt>IR profile</dt>
                  <dd>{irProfile}</dd>
                </>
              ) : null}
              {metrics.boundingBoxMm ? (
                <>
                  <dt>BBox</dt>
                  <dd>
                    X [{metrics.boundingBoxMm.xMin.toFixed(1)}, {metrics.boundingBoxMm.xMax.toFixed(1)}] mm
                    <br />
                    Y [{metrics.boundingBoxMm.yMin.toFixed(1)}, {metrics.boundingBoxMm.yMax.toFixed(1)}] mm
                    <br />
                    Z [{metrics.boundingBoxMm.zMin.toFixed(3)}, {metrics.boundingBoxMm.zMax.toFixed(3)}] mm
                  </dd>
                </>
              ) : null}
            </dl>
          ) : (
            <p>No metrics loaded.</p>
          )}
          <h2>geometry_check_result.json</h2>
          {geometryChecks ? (
            <>
              <dl>
                <dt>Blocking</dt>
                <dd>{geometryChecks.blockingPassed ? "pass" : "fail"}</dd>
                <dt>Strict</dt>
                <dd>{geometryChecks.passed ? "pass" : "fail"}</dd>
              </dl>
              {geometryChecks.checks?.length ? (
                <ul className="geometry-preview__check-list">
                  {geometryChecks.checks.map((check) => (
                    <li key={check.id} className={check.passed ? "pass" : check.skipped ? "skipped" : "fail"}>
                      <code>{check.id}</code>: {check.message}
                    </li>
                  ))}
                </ul>
              ) : null}
            </>
          ) : (
            <p>No geometry checks loaded.</p>
          )}
          {coilCircles.length ? (
            <>
              <h2>Coil construction</h2>
              <p>
                {coilCircles.length} circles across {new Set(coilCircles.map((circle) => circle.slotNumber)).size}{" "}
                slots. Preview overlays seed slot 1 only.
              </p>
              <ul className="geometry-preview__check-list">
                {coilCircles
                  .filter((circle) => circle.slotNumber === 1)
                  .map((circle) => (
                  <li key={`${circle.layer}-${circle.centerRadiusMm}`} className="pass">
                    <code>{circle.layer ?? "layer"}</code>: R={circle.centerRadiusMm?.toFixed(1)} mm, circle{" "}
                    {circle.radiusMm?.toFixed(2)} mm
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          {previewUrl ? (
            <>
              <h2>preview.png</h2>
              <img src={previewUrl} alt="Kernel preview" className="geometry-preview__png" />
            </>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
