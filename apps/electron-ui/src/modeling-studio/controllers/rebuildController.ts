import { markPerfEnd, markPerfStart, setBuildTimingsMs } from "../perf/studioPerf";

export interface RebuildRequest {
  partIrPath?: string;
  assemblyIrPath?: string;
  outputDir: string;
  document?: Record<string, unknown>;
  profile?: "studio" | "full";
}

export interface RebuildResponse {
  success: boolean;
  outputDir: string;
  errors?: string[];
  warnings?: string[];
  buildResultPath?: string;
  timingsMs?: Record<string, number>;
  aborted?: boolean;
}

let activeRebuildAbort: AbortController | null = null;
let rebuildGeneration = 0;

/** Abort any in-flight rebuild and return a token for the new exclusive rebuild. */
export function beginExclusiveRebuild(): { generation: number; signal: AbortSignal } {
  activeRebuildAbort?.abort();
  activeRebuildAbort = new AbortController();
  rebuildGeneration += 1;
  return { generation: rebuildGeneration, signal: activeRebuildAbort.signal };
}

export function isRebuildGenerationCurrent(generation: number): boolean {
  return generation === rebuildGeneration;
}

export async function requestPartRebuild(
  request: RebuildRequest,
  options?: { signal?: AbortSignal }
): Promise<RebuildResponse> {
  markPerfStart("buildRequest");
  try {
    const response = await fetch("/api/modeling/build", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
      signal: options?.signal,
    });
    if (!response.ok) {
      const text = await response.text();
      markPerfEnd("buildRequest");
      return { success: false, outputDir: request.outputDir, errors: [text || `HTTP ${response.status}`] };
    }
    const payload = (await response.json()) as RebuildResponse;
    markPerfEnd("buildRequest");
    if (payload.timingsMs) {
      setBuildTimingsMs(payload.timingsMs);
    }
    return payload;
  } catch (error) {
    markPerfEnd("buildRequest");
    if (error instanceof Error && error.name === "AbortError") {
      return { success: false, outputDir: request.outputDir, errors: ["Rebuild aborted."], aborted: true };
    }
    return {
      success: false,
      outputDir: request.outputDir,
      errors: [error instanceof Error ? error.message : String(error)],
    };
  }
}

export async function requestAssemblyRebuild(request: RebuildRequest): Promise<RebuildResponse> {
  const response = await fetch("/api/modeling/assembly-build", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });
  if (!response.ok) {
    const text = await response.text();
    return { success: false, outputDir: request.outputDir, errors: [text || `HTTP ${response.status}`] };
  }
  return (await response.json()) as RebuildResponse;
}

/** Persist live document then rebuild from saved IR (single IR write on build endpoint). */
export async function rebuildPartWithDocument(
  partIrPath: string,
  outputDir: string,
  document: Record<string, unknown>,
  options?: { profile?: "studio" | "full"; signal?: AbortSignal }
): Promise<RebuildResponse> {
  return requestPartRebuild(
    {
      partIrPath,
      outputDir,
      document,
      profile: options?.profile ?? "studio",
    },
    { signal: options?.signal }
  );
}
