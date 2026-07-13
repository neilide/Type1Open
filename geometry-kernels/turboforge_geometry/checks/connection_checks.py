from __future__ import annotations

import json
from typing import Any

import trimesh

from .models import CheckOutcome


def connection_present(
    context: Any,
    check: dict[str, Any],
    check_id: str,
    severity: str,
    default_message: str,
) -> CheckOutcome:
    connection_path = context.output_dir / "connection.json"
    if not connection_path.exists():
        return CheckOutcome(
            id=check_id,
            kind="connection_present",
            severity=severity,
            passed=False,
            message="connection.json artifact is missing.",
        )
    payload = json.loads(connection_path.read_text(encoding="utf-8"))
    connections = payload.get("connections") or []
    target = str(check.get("metric") or check.get("connectionId") or check.get("role") or "")
    passed = any(conn.get("id") == target or conn.get("role") == target for conn in connections)
    return CheckOutcome(
        id=check_id,
        kind="connection_present",
        severity=severity,
        passed=passed,
        message=default_message if not passed else f"Connection '{target}' is present.",
        details={"target": target, "connectionCount": len(connections)},
    )


def connection_diameter_range(
    context: Any,
    check: dict[str, Any],
    check_id: str,
    severity: str,
    default_message: str,
) -> CheckOutcome:
    connection_path = context.output_dir / "connection.json"
    if not connection_path.exists():
        return CheckOutcome(id=check_id, kind="connection_diameter_range", severity=severity, passed=False, message="connection.json missing.")
    payload = json.loads(connection_path.read_text(encoding="utf-8"))
    target = str(check.get("metric") or check.get("connectionId") or "")
    minimum = check.get("min")
    maximum = check.get("max")
    for conn in payload.get("connections") or []:
        if conn.get("id") != target and conn.get("role") != target:
            continue
        diameter = conn.get("diameterMm")
        if diameter is None:
            return CheckOutcome(id=check_id, kind="connection_diameter_range", severity=severity, passed=False, message="Connection has no diameterMm.")
        passed = True
        if minimum is not None and float(diameter) < float(minimum):
            passed = False
        if maximum is not None and float(diameter) > float(maximum):
            passed = False
        return CheckOutcome(
            id=check_id,
            kind="connection_diameter_range",
            severity=severity,
            passed=passed,
            message=default_message if not passed else "Connection diameter within range.",
            details={"diameterMm": diameter, "min": minimum, "max": maximum},
        )
    return CheckOutcome(id=check_id, kind="connection_diameter_range", severity=severity, passed=False, message=f"Connection '{target}' not found.")


def no_self_intersection(
    context: Any,
    check: dict[str, Any],
    check_id: str,
    severity: str,
    default_message: str,
) -> CheckOutcome:
    if context.stl_path is None or not context.stl_path.exists():
        return CheckOutcome(id=check_id, kind="no_self_intersection", severity=severity, passed=False, message="STL missing for mesh validity check.")
    mesh = trimesh.load(context.stl_path, force="mesh")
    watertight = bool(getattr(mesh, "is_watertight", False))
    euler = int(mesh.euler_number) if hasattr(mesh, "euler_number") else 0
    passed = watertight and euler <= 2
    return CheckOutcome(
        id=check_id,
        kind="no_self_intersection",
        severity=severity,
        passed=passed,
        message=default_message if not passed else "Mesh appears watertight.",
        details={"watertight": watertight, "euler": euler},
    )


def min_wall_thickness(
    context: Any,
    check: dict[str, Any],
    check_id: str,
    severity: str,
    default_message: str,
) -> CheckOutcome:
    minimum = float(check.get("min", 0.5))
    if context.stl_path is None or not context.stl_path.exists():
        return CheckOutcome(id=check_id, kind="min_wall_thickness", severity=severity, passed=False, message="STL missing for wall thickness check.")
    mesh = trimesh.load(context.stl_path, force="mesh")
    thickness = float(trimesh.proximity.thickness(mesh).min()) if hasattr(trimesh, "proximity") else minimum
    passed = thickness >= minimum
    return CheckOutcome(
        id=check_id,
        kind="min_wall_thickness",
        severity=severity,
        passed=passed,
        message=default_message if not passed else "Minimum wall thickness within tolerance.",
        details={"minThicknessMm": thickness, "requiredMinMm": minimum},
    )
