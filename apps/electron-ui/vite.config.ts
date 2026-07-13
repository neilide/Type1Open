import fs from "node:fs";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Connect } from "vite";
import {
  createPartFromTemplate,
  savePartDocument,
  writePartIr,
} from "./src/electron/turboforge/studioPartIO.js";
import type { PartBuildHost } from "./src/electron/turboforge/studioPartIO.js";
import type { PartTemplateId } from "./src/lib/modelingStudioBridge/partDocumentTemplates.js";
import { defaultStudioPartUrl } from "./src/lib/modelingStudioBridge/partDocumentTemplates.js";
import { runKernelBuild } from "./src/electron/turboforge/kernelWorker.js";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

function contentType(filePath: string): string {
  if (filePath.endsWith(".gltf")) {
    return "model/gltf+json";
  }
  if (filePath.endsWith(".json")) {
    return "application/json";
  }
  if (filePath.endsWith(".stl")) {
    return "model/stl";
  }
  if (filePath.endsWith(".png")) {
    return "image/png";
  }
  return "application/octet-stream";
}

function readJsonBody(req: Connect.IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        resolve(raw ? (JSON.parse(raw) as Record<string, unknown>) : {});
      } catch (error) {
        reject(error);
      }
    });
    req.on("error", reject);
  });
}

function resolvePythonExecutable(): string {
  return process.env.TURBOFORGE_PYTHON ?? (process.platform === "win32" ? "python" : "python3");
}

function createPartBuildHost(): PartBuildHost {
  return {
    repositoryRoot,
    relativeToRepository: (filePath) => path.relative(repositoryRoot, filePath).replace(/\\/g, "/") || ".",
    resolvePythonExecutable,
  };
}

/** Monotonic write generation per part IR — stale rebuild/save requests cannot overwrite newer state. */
const partIrWriteGeneration = new Map<string, number>();

function nextPartIrWriteGeneration(partIrPath: string): number {
  const next = (partIrWriteGeneration.get(partIrPath) ?? 0) + 1;
  partIrWriteGeneration.set(partIrPath, next);
  return next;
}

function isPartIrWriteTokenCurrent(partIrPath: string, token: number): boolean {
  return (partIrWriteGeneration.get(partIrPath) ?? 0) === token;
}

function writePartIrForBuildToken(
  partIrPath: string,
  document: Record<string, unknown>,
  token: number
): string | null {
  if (!isPartIrWriteTokenCurrent(partIrPath, token)) {
    return null;
  }
  return writePartIr(repositoryRoot, partIrPath, document);
}

function modelingApiMiddleware(): Connect.NextHandleFunction {
  const host = createPartBuildHost();

  return async (req, res, next) => {
    if (!req.url || req.method !== "POST") {
      next();
      return;
    }

    const isPartBuild = req.url.startsWith("/api/modeling/build");
    const isAssemblyBuild = req.url.startsWith("/api/modeling/assembly-build");
    const isSavePart = req.url.startsWith("/api/modeling/save-part");
    const isNewPart = req.url.startsWith("/api/modeling/new-part");

    if (!isPartBuild && !isAssemblyBuild && !isSavePart && !isNewPart) {
      next();
      return;
    }

    try {
      const body = await readJsonBody(req);

      if (isSavePart) {
        const partIrPath = String(body.partIrPath ?? "");
        const document = body.document as Record<string, unknown> | undefined;
        if (!partIrPath || !document) {
          res.statusCode = 400;
          res.end(JSON.stringify({ success: false, errors: ["partIrPath and document are required."] }));
          return;
        }
        const gen = nextPartIrWriteGeneration(partIrPath);
        const saved = savePartDocument(host, partIrPath, document);
        if (saved.success) {
          partIrWriteGeneration.set(partIrPath, gen);
        }
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ success: saved.success, partIrPath: saved.partIrPath, errors: saved.errors }));
        return;
      }

      if (isNewPart) {
        const partId = String(body.partId ?? "new_part");
        const templateId = String(body.templateId ?? "blank") as PartTemplateId;
        const created = createPartFromTemplate(host, partId, templateId);
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify(created));
        return;
      }

      const outputDir = String(body.outputDir ?? "");
      if (!outputDir) {
        res.statusCode = 400;
        res.end(JSON.stringify({ success: false, errors: ["outputDir is required."] }));
        return;
      }

      const resolvedOutput = path.resolve(repositoryRoot, outputDir);
      const python = resolvePythonExecutable();
      const buildProfile = String(body.profile ?? "studio") as "studio" | "full";

      if (isPartBuild) {
        const partIrPath = String(body.partIrPath ?? "");
        if (!partIrPath) {
          res.statusCode = 400;
          res.end(JSON.stringify({ success: false, errors: ["partIrPath is required."] }));
          return;
        }
        const buildWriteToken = body.document ? nextPartIrWriteGeneration(partIrPath) : null;
        if (body.document && buildWriteToken != null) {
          if (!writePartIrForBuildToken(partIrPath, body.document as Record<string, unknown>, buildWriteToken)) {
            res.setHeader("Content-Type", "application/json");
            res.end(
              JSON.stringify({
                success: false,
                outputDir,
                aborted: true,
                errors: ["Stale build request — a newer save or build superseded this one."],
                warnings: [],
              })
            );
            return;
          }
        }
        if (buildWriteToken != null && !isPartIrWriteTokenCurrent(partIrPath, buildWriteToken)) {
          res.setHeader("Content-Type", "application/json");
          res.end(
            JSON.stringify({
              success: false,
              outputDir,
              aborted: true,
              errors: ["Stale build request — superseded before kernel run."],
              warnings: [],
            })
          );
          return;
        }
        const resolvedIr = path.resolve(repositoryRoot, partIrPath);
        const workerResponse = await runKernelBuild(repositoryRoot, python, {
          geometryIr: resolvedIr,
          outputDir: resolvedOutput,
          profile: buildProfile,
          backend: body.backend ? String(body.backend) : undefined,
        });
        if (!workerResponse.ok) {
          res.setHeader("Content-Type", "application/json");
          res.end(
            JSON.stringify({
              success: false,
              outputDir,
              errors: [workerResponse.error ?? "Kernel worker build failed."],
              warnings: [],
            })
          );
          return;
        }
      } else {
        const assemblyIrPath = String(body.assemblyIrPath ?? "");
        if (!assemblyIrPath) {
          res.statusCode = 400;
          res.end(JSON.stringify({ success: false, errors: ["assemblyIrPath is required."] }));
          return;
        }
        const resolvedIr = path.resolve(repositoryRoot, assemblyIrPath);
        const { spawnSync } = await import("node:child_process");
        const runScript = path.join(repositoryRoot, "geometry-kernels", "run_assembly.py");
        const result = spawnSync(python, [runScript, resolvedIr, resolvedOutput], {
          cwd: path.join(repositoryRoot, "geometry-kernels"),
          encoding: "utf8",
        });
        const success = (result.status ?? 1) === 0;
        const buildResultPath = path.join(resolvedOutput, "assembly_build_result.json");
        res.setHeader("Content-Type", "application/json");
        res.end(
          JSON.stringify({
            success,
            outputDir,
            buildResultPath: fs.existsSync(buildResultPath)
              ? path.relative(repositoryRoot, buildResultPath).replace(/\\/g, "/")
              : undefined,
            errors: success ? [] : [result.stderr?.trim() || result.stdout?.trim() || `Exit code ${result.status}`],
            warnings: [],
          })
        );
        return;
      }

      const success = true;
      const buildResultPath = path.join(resolvedOutput, "part_build_result.json");
      let timingsMs: Record<string, number> | undefined;
      if (fs.existsSync(buildResultPath)) {
        try {
          const buildPayload = JSON.parse(fs.readFileSync(buildResultPath, "utf8")) as {
            timings_ms?: Record<string, number>;
          };
          timingsMs = buildPayload.timings_ms;
        } catch {
          timingsMs = undefined;
        }
      }
      res.setHeader("Content-Type", "application/json");
      res.end(
        JSON.stringify({
          success,
          outputDir,
          buildResultPath: fs.existsSync(buildResultPath)
            ? path.relative(repositoryRoot, buildResultPath).replace(/\\/g, "/")
            : undefined,
          errors: [],
          warnings: [],
          timingsMs,
        })
      );
    } catch (error) {
      res.statusCode = 500;
      res.end(JSON.stringify({ success: false, errors: [String(error)] }));
    }
  };
}

function artifactStaticMiddleware(): Connect.NextHandleFunction {
  return (req, res, next) => {
    if (!req.url?.startsWith("/tf-artifacts/")) {
      next();
      return;
    }

    const relativePath = decodeURIComponent(req.url.slice("/tf-artifacts/".length).split("?")[0]);
    const filePath = path.resolve(repositoryRoot, relativePath);
    if (!filePath.startsWith(repositoryRoot) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.statusCode = 404;
      res.end("Artifact not found");
      return;
    }

    res.setHeader("Content-Type", contentType(filePath));
    if (filePath.endsWith(".json")) {
      res.setHeader("Cache-Control", "no-store");
    }
    fs.createReadStream(filePath).pipe(res);
  };
}

export default defineConfig({
  base: "./",
  plugins: [
    react(),
    {
      name: "preview-geometry-fallback",
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const urlPath = req.url?.split("?")[0] ?? "";
          if (urlPath === "/" || urlPath === "/index.html") {
            res.statusCode = 302;
            res.setHeader("Location", defaultStudioPartUrl());
            res.end();
            return;
          }
          if (req.url?.startsWith("/preview/geometry")) {
            req.url = "/";
          }
          if (req.url?.startsWith("/studio/part") || req.url?.startsWith("/studio/assembly")) {
            req.url = "/";
          }
          next();
        });
        server.middlewares.use(modelingApiMiddleware());
        server.middlewares.use(artifactStaticMiddleware());
      },
    },
  ],
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
  server: {
    host: "127.0.0.1",
    port: 5173,
    fs: {
      allow: [repositoryRoot],
    },
  },
});
