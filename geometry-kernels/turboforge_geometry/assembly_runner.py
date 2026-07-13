from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from jsonschema import Draft202012Validator

from .validate import repo_root
from .assembly.solver.analytical import load_connection_map
from .assembly.solver.pipeline import solve_assembly_pipeline


def load_assembly_schema() -> dict[str, Any]:
    return json.loads((repo_root() / "schemas" / "assembly-ir.schema.json").read_text(encoding="utf-8"))


def validate_assembly_ir(document: dict[str, Any]) -> list[str]:
    validator = Draft202012Validator(load_assembly_schema())
    errors: list[str] = []
    for error in sorted(validator.iter_errors(document), key=lambda item: list(item.path)):
        location = "/".join(str(part) for part in error.path) or "(root)"
        errors.append(f"{location}: {error.message}")
    return errors


def resolve_component_connections(document: dict[str, Any], repository_root: Path) -> dict[str, dict[str, dict[str, Any]]]:
    maps: dict[str, dict[str, dict[str, Any]]] = {}
    for component in document["components"]:
        source = component["source"]
        if source["kind"] == "part_ir":
            connection_path = repository_root / Path(source["ref"]).parent / "kernel-output" / "connection.json"
            if not connection_path.exists():
                built = repository_root / source["ref"]
                if built.exists():
                    output_guess = built.parent / "kernel-output" / built.stem
                    connection_path = output_guess / "connection.json"
            if connection_path.exists():
                maps[component["id"]] = load_connection_map(connection_path)
            else:
                maps[component["id"]] = {}
        elif source["kind"] == "catalog_part":
            catalog_path = repository_root / "project/current/catalog" / source["ref"] / "connection.json"
            maps[component["id"]] = load_connection_map(catalog_path) if catalog_path.exists() else {}
        else:
            manifest_path = repository_root / source["ref"]
            if manifest_path.exists():
                manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
                connection_rel = manifest.get("connection") or manifest.get("connectionPath")
                if connection_rel:
                    maps[component["id"]] = load_connection_map(repository_root / connection_rel)
                else:
                    maps[component["id"]] = {}
            else:
                maps[component["id"]] = {}
    return maps


def run_assembly_ir(assembly_ir_path: Path, output_dir: Path, *, repository_root: Path | None = None) -> dict[str, Any]:
    repository_root = repository_root or repo_root()
    output_dir.mkdir(parents=True, exist_ok=True)
    document = json.loads(assembly_ir_path.read_text(encoding="utf-8"))
    errors = validate_assembly_ir(document)
    if errors:
        raise ValueError("Assembly IR validation failed:\n- " + "\n- ".join(errors))

    connection_maps = resolve_component_connections(document, repository_root)
    solve_result = solve_assembly_pipeline(document, connection_maps)
    mate_path = output_dir / "mate_solve_result.json"
    mate_path.write_text(json.dumps(solve_result, indent=2), encoding="utf-8")

    assembly_metrics = {
        "schemaVersion": "1.0",
        "assemblyId": document["assemblyId"],
        "componentCount": len(document["components"]),
        "mateCount": len(document.get("mates") or []),
        "generatedAt": datetime.now(timezone.utc).isoformat(),
    }
    metrics_path = output_dir / "assembly_metrics.json"
    metrics_path.write_text(json.dumps(assembly_metrics, indent=2), encoding="utf-8")

    checks = {
        "schemaVersion": "1.0",
        "assemblyId": document["assemblyId"],
        "passed": all(mate.get("passed", False) for mate in solve_result.get("mates") or []) or not solve_result.get("mates"),
        "blockingPassed": True,
        "checks": [
            {
                "id": "all_mates_satisfied",
                "kind": "all_mates_satisfied",
                "passed": all(mate.get("passed", False) for mate in solve_result.get("mates") or []),
                "message": "Mate residuals within tolerance.",
            }
        ],
    }
    check_path = output_dir / "assembly_check_result.json"
    check_path.write_text(json.dumps(checks, indent=2), encoding="utf-8")

    build_result = {
        "schemaVersion": "1.0",
        "success": checks["blockingPassed"],
        "assembly_id": document["assemblyId"],
        "assembly_ir": str(assembly_ir_path.resolve()),
        "output_directory": str(output_dir.resolve()),
        "mate_solve_result": str(mate_path.resolve()),
        "assembly_metrics": str(metrics_path.resolve()),
        "assembly_checks": str(check_path.resolve()),
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }
    build_path = output_dir / "assembly_build_result.json"
    build_path.write_text(json.dumps(build_result, indent=2), encoding="utf-8")
    return build_result
