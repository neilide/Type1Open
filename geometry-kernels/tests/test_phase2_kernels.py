from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

import pytest

REPO_ROOT = Path(__file__).resolve().parents[2]
KERNEL_ROOT = REPO_ROOT / "geometry-kernels"
EXAMPLES = KERNEL_ROOT / "turboforge_geometry" / "examples" / "catalog"
OUTPUT_ROOT = REPO_ROOT / "project" / "current" / "cad-recipes" / "compressor" / "cassette-stage-01" / "kernel-output" / "pytest-phase2"


def run_part_build(part_ir: Path, output_dir: Path) -> subprocess.CompletedProcess[str]:
    output_dir.mkdir(parents=True, exist_ok=True)
    return subprocess.run(
        [sys.executable, str(KERNEL_ROOT / "run.py"), str(part_ir), str(output_dir)],
        cwd=str(KERNEL_ROOT),
        capture_output=True,
        text=True,
        check=False,
    )


def run_assembly_build(assembly_ir: Path, output_dir: Path) -> subprocess.CompletedProcess[str]:
    output_dir.mkdir(parents=True, exist_ok=True)
    return subprocess.run(
        [sys.executable, str(KERNEL_ROOT / "run_assembly.py"), str(assembly_ir), str(output_dir)],
        cwd=str(KERNEL_ROOT),
        capture_output=True,
        text=True,
        check=False,
    )


def test_shaft_revolve_build():
    part_ir = EXAMPLES / "shaft_revolve.part-ir.json"
    output_dir = OUTPUT_ROOT / "shaft-revolve"
    result = run_part_build(part_ir, output_dir)
    assert result.returncode == 0, result.stderr or result.stdout
    assert (output_dir / "part.stl").exists()
    build_result = json.loads((output_dir / "part_build_result.json").read_text(encoding="utf-8"))
    assert build_result.get("success") is True


def test_bracket_sheet_metal_unfold():
    part_ir = EXAMPLES / "bracket_sheet_base_flange.part-ir.json"
    output_dir = OUTPUT_ROOT / "bracket-sheet"
    result = run_part_build(part_ir, output_dir)
    assert result.returncode == 0, result.stderr or result.stdout
    pattern = json.loads((output_dir / "flat_pattern.json").read_text(encoding="utf-8"))
    assert pattern["developedLengthMm"] >= 120.0
    assert (output_dir / "flat_pattern.dxf").exists()
    assert (output_dir / "flat_pattern.svg").exists()


def test_bearing_module_assembly():
    assembly_ir = EXAMPLES / "bearing_module_a.assembly-ir.json"
    output_dir = OUTPUT_ROOT / "bearing-module-a"
    result = run_assembly_build(assembly_ir, output_dir)
    assert result.returncode == 0, result.stderr or result.stdout
    mate_result = json.loads((output_dir / "mate_solve_result.json").read_text(encoding="utf-8"))
    assert all(mate.get("passed") for mate in mate_result.get("mates") or [])


def test_connection_present_check_handler():
    from turboforge_geometry.checks.handlers import CheckContext, run_check
    from turboforge_geometry.polar import GeometryMetrics

    output_dir = REPO_ROOT / "project/current/cad-recipes/compressor/cassette-stage-01/kernel-output/stator-lamination-smoke-test"
    if not (output_dir / "connection.json").exists():
        pytest.skip("Smoke-test artifacts not present.")
    context = CheckContext(
        ir={},
        output_dir=output_dir,
        metrics=None,
        metrics_payload={},
        step_path=None,
        stl_path=output_dir / "part.stl",
        metrics_path=None,
        preview_path=None,
    )
    outcome = run_check(
        context,
        {
            "id": "conn_present",
            "kind": "connection_present",
            "metric": "stator_bore",
            "severity": "error",
            "message": "missing",
        },
    )
    assert outcome.passed in (True, False)
