"""TurboForge subsystem invariant loader, validators, and repository preflight.

Run from repository root: python tools/check_invariants.py
Import in calc runners: from turboforge_invariants import ...
"""

from __future__ import annotations

import json
import re
import sys
from dataclasses import dataclass
from pathlib import Path


REPO_ROOT = Path(__file__).resolve().parents[4]
PROJECT_ROOT = REPO_ROOT / "project/current"
INVARIANTS_DIR = PROJECT_ROOT / "systems/civilization-engine/invariants"
REGISTRY_PATH = INVARIANTS_DIR / "registry.json"


class InvariantViolationError(ValueError):
    """Raised when an artifact violates a locked TF-INV rule."""


# Backward-compatible alias
TopologyViolationError = InvariantViolationError


@dataclass(frozen=True)
class RadialMotorEnvelope:
    stator_inner_radius_mm: float
    stator_outer_radius_mm: float
    rotor_inner_radius_mm: float
    rotor_outer_radius_mm: float | None = None
    jacket_inner_radius_mm: float | None = None
    coolant_path: str | None = None

    def validate(self) -> None:
        errors = collect_motor_topology_violations(self)
        if errors:
            raise InvariantViolationError("\n".join(errors))


def load_registry() -> dict:
    return json.loads(REGISTRY_PATH.read_text(encoding="utf-8"))


def load_invariant(serial: str) -> dict:
    registry = load_registry()
    for entry in registry.get("invariants") or []:
        if entry.get("serial") == serial:
            path = PROJECT_ROOT / entry["path"]
            return json.loads(path.read_text(encoding="utf-8"))
    raise KeyError(f"Invariant serial not found in registry: {serial}")


def load_all_invariants() -> list[dict]:
    docs: list[dict] = []
    for entry in load_registry().get("invariants") or []:
        path = PROJECT_ROOT / entry["path"]
        doc = json.loads(path.read_text(encoding="utf-8"))
        doc["_registryEntry"] = entry
        docs.append(doc)
    return docs


def collect_motor_topology_violations(envelope: RadialMotorEnvelope) -> list[str]:
    violations: list[str] = []

    if envelope.stator_outer_radius_mm <= envelope.stator_inner_radius_mm:
        violations.append(
            "TF-INV-000001 INV-001: stator_outer_radius_mm must exceed stator_inner_radius_mm "
            f"({envelope.stator_outer_radius_mm} <= {envelope.stator_inner_radius_mm})."
        )

    if envelope.rotor_inner_radius_mm <= envelope.stator_outer_radius_mm:
        violations.append(
            "TF-INV-000001 INV-001: rotor_inner_radius_mm must exceed stator_outer_radius_mm "
            f"({envelope.rotor_inner_radius_mm} <= {envelope.stator_outer_radius_mm}). "
            "Air gap is at stator OD in the inverted motor."
        )

    if envelope.jacket_inner_radius_mm is not None:
        if envelope.jacket_inner_radius_mm >= envelope.stator_outer_radius_mm - 1e-6:
            violations.append(
                "TF-INV-000001 INV-002: jacket_inner_radius_mm must not be at or outside stator OD "
                f"({envelope.jacket_inner_radius_mm} mm vs stator OD {envelope.stator_outer_radius_mm} mm)."
            )

    if envelope.coolant_path:
        normalized = envelope.coolant_path.lower()
        forbidden_phrases = (
            "external jacket",
            "od jacket",
            "jacket at stator od",
            "fluorocarbon jacket around stator",
            "radial outward jacket",
            "sealed fluorocarbon jacket at stator od",
        )
        for phrase in forbidden_phrases:
            if phrase in normalized:
                violations.append(
                    f"TF-INV-000001 INV-003: forbidden cooling path phrase '{phrase}' for inverted motor."
                )

    return violations


def assert_inverted_motor_topology(envelope: RadialMotorEnvelope) -> None:
    envelope.validate()


SCAN_ALLOWLIST = {
    "cassette_motor_topology.py",
    "turboforge_invariants.py",
    "brayton_compressor_cassette_stator_cooling_analysis.py",
    "cassette-motor-topology.json",
    "cassette-helium-stator-boundary.json",
    "cassette-bearing-mounting.json",
    "registry.json",
    "cassette-compressor-train-spec.md",
    "ANALYSIS_PREFLIGHT.md",
    "PROJECT_LOG.md",
    "README.md",
}

MOTOR_TEXT_PATTERNS = [
    (
        re.compile(r"jacket_inner_radius_mm[\"']?\s*[:=]\s*25[0-9]", re.I),
        "TF-INV-000001 INV-002: jacket inner radius at/near stator OD (air-gap side).",
    ),
    (
        re.compile(r"coolant interface \(jacket\)", re.I),
        "TF-INV-000001 INV-003: radial jacket coolant interface — invalid for inverted stator OD.",
    ),
    (
        re.compile(r"wetted area.*stator.*outer", re.I),
        "TF-INV-000001 INV-002: stator OD wetted-area jacket language.",
    ),
]


def _is_compromised_or_historical(text_head: str) -> bool:
    lowered = text_head.lower()
    return (
        "topology-compromised" in lowered
        or "status: `compromised`" in lowered
        or "record status: superseded" in lowered
        or "historical — superseded" in lowered
    )


def scan_text_with_patterns(
    text: str,
    *,
    source: str,
    patterns: list[tuple[re.Pattern[str], str]],
) -> list[str]:
    findings: list[str] = []
    for pattern, message in patterns:
        if pattern.search(text):
            findings.append(f"{source}: {message}")
    return findings


def scan_invariant_json_patterns(text: str, *, source: str, invariant: dict) -> list[str]:
    findings: list[str] = []
    serial = invariant.get("invariantSerial", "?")
    for item in invariant.get("textScanPatterns") or []:
        pattern = re.compile(item["pattern"], re.I)
        if pattern.search(text):
            findings.append(f"{source}: {serial} {item['message']}")
    return findings


def scan_repository(paths: list[Path] | None = None) -> list[str]:
    if paths is None:
        roots = [
            PROJECT_ROOT / "calculations/compressor",
            PROJECT_ROOT / "systems/civilization-engine/specifications",
            PROJECT_ROOT / "cad-recipes/compressor/cassette-stage-01",
        ]
        paths = [path for root in roots for path in root.rglob("*") if path.suffix in {".py", ".md", ".json"}]

    findings: list[str] = []
    invariants = load_all_invariants()

    for path in paths:
        if path.name in SCAN_ALLOWLIST:
            continue
        if "invariants" in path.parts and path.name.endswith(".json"):
            continue
        text = path.read_text(encoding="utf-8", errors="ignore")
        text_head = text[:1500]
        if _is_compromised_or_historical(text_head):
            continue

        findings.extend(scan_text_with_patterns(text, source=str(path), patterns=MOTOR_TEXT_PATTERNS))
        for invariant in invariants:
            findings.extend(scan_invariant_json_patterns(text, source=str(path), invariant=invariant))

    return findings


def list_compromised_artifacts() -> list[dict[str, str]]:
    items: list[dict[str, str]] = []
    for invariant in load_all_invariants():
        serial = str(invariant.get("invariantSerial", ""))
        for item in invariant.get("compromisedArtifacts") or []:
            items.append(
                {
                    "invariant": serial,
                    "artifact": str(item.get("serial", "")),
                    "reason": str(item.get("reason", "")),
                }
            )
    return items


def verify_motor_reference_envelope() -> list[str]:
    envelope = RadialMotorEnvelope(
        stator_inner_radius_mm=110.0,
        stator_outer_radius_mm=250.0,
        rotor_inner_radius_mm=252.0,
        rotor_outer_radius_mm=300.0,
    )
    return collect_motor_topology_violations(envelope)


def run_preflight(*, verbose: bool = True) -> int:
    errors: list[str] = []

    motor_errors = verify_motor_reference_envelope()
    if motor_errors:
        errors.append("Reference motor envelope self-test failed: " + "; ".join(motor_errors))
    elif verbose:
        print("TF-INV-000001 reference envelope: pass")

    compromised = list_compromised_artifacts()
    if verbose:
        print(f"Compromised artifacts on record: {len(compromised)}")
        for item in compromised:
            print(f"  - {item['artifact']} ({item['invariant']}): {item['reason']}")

    findings = scan_repository()
    if findings:
        errors.extend(findings)

    if verbose and not findings:
        print("Repository scan: no forbidden patterns in active cassette artifacts.")

    if errors:
        if verbose:
            print("\nInvariant preflight FAILED:", file=sys.stderr)
            for error in errors:
                print(f"  - {error}", file=sys.stderr)
        return 1

    if verbose:
        print("Invariant preflight: pass")
    return 0


def main() -> int:
    return run_preflight(verbose=True)


if __name__ == "__main__":
    raise SystemExit(main())
