from __future__ import annotations

from pathlib import Path

import numpy as np
import trimesh


class SolidProbe:
    """Point-in-solid queries against a kernel STL export."""

    def __init__(self, stl_path: Path):
        self.stl_path = stl_path
        loaded = trimesh.load(stl_path, force="mesh")
        if isinstance(loaded, trimesh.Scene):
            meshes = [geometry for geometry in loaded.geometry.values() if isinstance(geometry, trimesh.Trimesh)]
            if not meshes:
                raise ValueError(f"STL scene did not contain a mesh: {stl_path}")
            self._mesh = trimesh.util.concatenate(meshes)
        else:
            self._mesh = loaded

    @property
    def watertight(self) -> bool:
        return bool(self._mesh.is_watertight)

    def contains(self, x_mm: float, y_mm: float, z_mm: float) -> tuple[bool, str | None]:
        if not self.watertight:
            return False, "STL mesh is not watertight; point-in-solid probes are unreliable."
        point = np.array([[x_mm, y_mm, z_mm]], dtype=np.float64)
        inside = bool(self._mesh.contains(point)[0])
        return inside, None
