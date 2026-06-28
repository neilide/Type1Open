"""Backward-compatible entry point for TF-INV-000001 motor topology checks."""

from __future__ import annotations

from turboforge_invariants import (
    InvariantViolationError,
    RadialMotorEnvelope,
    TopologyViolationError,
    assert_inverted_motor_topology,
    collect_motor_topology_violations,
    load_invariant,
    run_preflight,
)

load_invariants = lambda: load_invariant("TF-INV-000001")  # noqa: E731


def collect_violations(envelope: RadialMotorEnvelope) -> list[str]:
    return collect_motor_topology_violations(envelope)


def scan_text_for_forbidden_assumptions(text: str, *, source: str) -> list[str]:
    from turboforge_invariants import MOTOR_TEXT_PATTERNS, scan_text_with_patterns

    return scan_text_with_patterns(text, source=source, patterns=MOTOR_TEXT_PATTERNS)


def scan_repository(paths=None) -> list[str]:
    from turboforge_invariants import scan_repository as _scan

    return _scan(paths)


def main() -> int:
    return run_preflight(verbose=True)


if __name__ == "__main__":
    raise SystemExit(main())
