import { useEffect, useRef } from "react";
import * as THREE from "three";

interface ViewOrientationTriadProps {
  cameraRef: React.RefObject<THREE.Camera | null>;
}

const AXES = [
  { color: "#ef4444", end: new THREE.Vector3(1, 0, 0), label: "X" },
  { color: "#22c55e", end: new THREE.Vector3(0, 1, 0), label: "Y" },
  { color: "#3b82f6", end: new THREE.Vector3(0, 0, 1), label: "Z" },
];

export function ViewOrientationTriad({ cameraRef }: ViewOrientationTriadProps): React.JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    const draw = (): void => {
      frame = requestAnimationFrame(draw);
      const size = canvas.width;
      const center = size / 2;
      const scale = size * 0.32;
      const camera = cameraRef.current;

      ctx.clearRect(0, 0, size, size);
      ctx.fillStyle = "rgba(26, 29, 33, 0.82)";
      ctx.strokeStyle = "rgba(63, 70, 82, 0.9)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(4, 4, size - 8, size - 8, 6);
      ctx.fill();
      ctx.stroke();

      const rotation = new THREE.Matrix4();
      if (camera) {
        rotation.extractRotation(camera.matrixWorld);
      }

      for (const axis of AXES) {
        const projected = axis.end.clone().applyMatrix4(rotation);
        const x = center + projected.x * scale;
        const y = center - projected.y * scale;

        ctx.strokeStyle = axis.color;
        ctx.lineWidth = 2.25;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(center, center);
        ctx.lineTo(x, y);
        ctx.stroke();

        ctx.fillStyle = axis.color;
        ctx.font = "700 11px Segoe UI, system-ui, sans-serif";
        ctx.fillText(axis.label, x + (projected.x >= 0 ? 4 : -10), y + (projected.y <= 0 ? -4 : 12));
      }
    };

    draw();
    return () => cancelAnimationFrame(frame);
  }, [cameraRef]);

  return (
    <div className="view-orientation-triad" data-testid="view-orientation-triad" aria-label="View orientation (world XYZ)">
      <canvas ref={canvasRef} width={88} height={88} />
    </div>
  );
}
