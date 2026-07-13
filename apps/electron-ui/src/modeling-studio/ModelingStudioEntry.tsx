import { useMemo } from "react";
import ModelingStudioApp from "./ModelingStudioApp";
import {
  DEFAULT_STUDIO_PART_ARTIFACT_ROOT,
  DEFAULT_STUDIO_PART_IR,
} from "../lib/modelingStudioBridge/partDocumentTemplates";

function normalizePath(raw: string): string {
  let value = raw.trim().replace(/\\/g, "/");
  if (!value) {
    return DEFAULT_STUDIO_PART_ARTIFACT_ROOT;
  }
  value = value.replace(/^\/+/, "");
  value = value.replace(/\/(part(?:-sheet)?\.(stl|gltf)|metrics\.json|connection\.json|part_build_result\.json|kernel_build_result\.json)$/i, "");
  value = value.replace(/\/$/, "");
  const marker = "project/current/";
  const index = value.indexOf(marker);
  if (index > 0) {
    value = value.slice(index);
  }
  return value;
}

export default function ModelingStudioEntry(): React.JSX.Element {
  const params = useMemo(() => new URLSearchParams(window.location.search), []);
  const pathname = window.location.pathname.replace(/\\/g, "/");
  const mode = pathname.includes("/studio/assembly") ? "assembly" : "part";
  const initialArtifactRoot = normalizePath(params.get("artifactRoot") ?? "");
  const rawIr = params.get("ir") ?? "";
  const initialIrPath = rawIr ? normalizePath(rawIr) : normalizePath(DEFAULT_STUDIO_PART_IR);

  return (
    <ModelingStudioApp
      mode={mode}
      initialArtifactRoot={initialArtifactRoot}
      initialIrPath={initialIrPath}
    />
  );
}
