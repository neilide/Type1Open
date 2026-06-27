import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";

interface GeometryMetrics {
  schemaVersion?: string;
  partId?: string;
  massKg?: number;
  volumeMm3?: number;
  slotCount?: number;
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

function resolveArtifactUrl(artifactRoot: string, fileName: string): string {
  const normalizedRoot = artifactRoot.replace(/\\/g, "/").replace(/\/$/, "");
  return `/tf-artifacts/${normalizedRoot}/${fileName}`;
}

export default function GeometryPreviewApp(): React.JSX.Element {
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const [artifactRoot, setArtifactRoot] = useState("");
  const [metrics, setMetrics] = useState<GeometryMetrics | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const root = params.get("artifactRoot") ?? "";
    setArtifactRoot(root);
  }, []);

  useEffect(() => {
    if (!artifactRoot) {
      return;
    }

    let cancelled = false;
    const metricsUrl = resolveArtifactUrl(artifactRoot, "metrics.json");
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

  const stlUrl = useMemo(
    () => (artifactRoot ? resolveArtifactUrl(artifactRoot, "part.stl") : null),
    [artifactRoot]
  );

  useEffect(() => {
    if (!stlUrl || !canvasHostRef.current) {
      return;
    }

    const host = canvasHostRef.current;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#101418");

    const camera = new THREE.PerspectiveCamera(45, host.clientWidth / Math.max(host.clientHeight, 1), 0.1, 5000);
    camera.position.set(0, -450, 220);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(host.clientWidth, Math.max(host.clientHeight, 320));
    host.replaceChildren(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 0.65);
    const key = new THREE.DirectionalLight(0xffffff, 0.9);
    key.position.set(200, -100, 400);
    scene.add(ambient, key);

    const grid = new THREE.GridHelper(600, 20, 0x355070, 0x223044);
    grid.rotation.x = Math.PI / 2;
    scene.add(grid);

    let mesh: THREE.Mesh | null = null;
    const loader = new STLLoader();
    let disposed = false;

    loader.load(
      stlUrl,
      (geometry) => {
        if (disposed) {
          return;
        }
        geometry.computeBoundingBox();
        geometry.center();
        const material = new THREE.MeshStandardMaterial({
          color: 0x7ea8d8,
          metalness: 0.15,
          roughness: 0.55
        });
        mesh = new THREE.Mesh(geometry, material);
        scene.add(mesh);

        const bounds = geometry.boundingBox;
        if (bounds) {
          const size = new THREE.Vector3();
          bounds.getSize(size);
          const distance = Math.max(size.x, size.y, size.z) * 2.2;
          camera.position.set(distance * 0.4, -distance, distance * 0.55);
          camera.lookAt(0, 0, 0);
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

    const animate = (): void => {
      if (disposed) {
        return;
      }
      if (mesh) {
        mesh.rotation.z += 0.0035;
      }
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
      host.replaceChildren();
    };
  }, [stlUrl]);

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
          onChange={(event) => setArtifactRoot(event.target.value)}
          placeholder="project/current/cad-recipes/compressor/cassette-stage-01/kernel-output/stator-lamination"
        />
        <p className="geometry-preview__hint">
          Example URL:{" "}
          <code>
            /preview/geometry?artifactRoot=project/current/cad-recipes/compressor/cassette-stage-01/kernel-output/stator-lamination
          </code>
        </p>
      </section>

      {error ? <div className="geometry-preview__error">{error}</div> : null}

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
