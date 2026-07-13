from __future__ import annotations

import importlib
import json
import os
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Callable


@dataclass(frozen=True)
class ModelingPlugin:
    id: str
    kind: str
    version: str
    handler: Callable[..., Any] | None = None
    label: str | None = None
    description: str | None = None
    schema_ref: str | None = None
    ribbon_tab: str | None = None
    ribbon_group: str | None = None


class PluginRegistry:
    def __init__(self) -> None:
        self._plugins: dict[str, ModelingPlugin] = {}
        self._by_kind: dict[str, list[ModelingPlugin]] = {}

    def register(self, plugin: ModelingPlugin) -> None:
        self._plugins[plugin.id] = plugin
        self._by_kind.setdefault(plugin.kind, []).append(plugin)

    def get(self, plugin_id: str) -> ModelingPlugin | None:
        return self._plugins.get(plugin_id)

    def by_kind(self, kind: str) -> list[ModelingPlugin]:
        return list(self._by_kind.get(kind, []))

    def get_part_op(self, op_name: str) -> Callable[..., Any] | None:
        plugin_id = f"op.{op_name}"
        plugin = self._plugins.get(plugin_id)
        return plugin.handler if plugin else None


def _import_handler(handler_path: str) -> Callable[..., Any]:
    module_name, _, attr = handler_path.partition(":")
    if not attr:
        raise ValueError(f"Plugin handler must be module:callable, got '{handler_path}'.")
    module = importlib.import_module(module_name)
    handler = getattr(module, attr)
    if not callable(handler):
        raise TypeError(f"Plugin handler '{handler_path}' is not callable.")
    return handler


def load_plugin_manifest(path: Path) -> ModelingPlugin:
    payload = json.loads(path.read_text(encoding="utf-8"))
    handler = None
    if payload.get("handler"):
        handler = _import_handler(payload["handler"])
    return ModelingPlugin(
        id=payload["id"],
        kind=payload["kind"],
        version=payload["version"],
        handler=handler,
        label=payload.get("label"),
        description=payload.get("description"),
        schema_ref=payload.get("schemaRef"),
        ribbon_tab=payload.get("ribbonTab"),
        ribbon_group=payload.get("ribbonGroup"),
    )


def discover_external_plugins(registry: PluginRegistry) -> None:
    root = os.environ.get("TURBOFORGE_MODELING_PLUGINS")
    if not root:
        return
    for path in Path(root).rglob("modeling-plugin.json"):
        registry.register(load_plugin_manifest(path))


def create_default_registry() -> PluginRegistry:
    from .plugins.ops import register_all_ops

    registry = PluginRegistry()
    register_all_ops(registry)
    discover_external_plugins(registry)
    return registry


def get_default_registry() -> PluginRegistry:
    global _DEFAULT_REGISTRY
    if _DEFAULT_REGISTRY is None:
        _DEFAULT_REGISTRY = create_default_registry()
    return _DEFAULT_REGISTRY


_DEFAULT_REGISTRY: PluginRegistry | None = None
