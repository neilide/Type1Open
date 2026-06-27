import fs from "node:fs";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Connect } from "vite";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

function contentType(filePath: string): string {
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
        server.middlewares.use((req, _res, next) => {
          if (req.url?.startsWith("/preview/geometry")) {
            req.url = "/";
          }
          next();
        });
        server.middlewares.use(artifactStaticMiddleware());
      }
    }
  ],
  build: {
    outDir: "dist",
    emptyOutDir: true
  },
  server: {
    host: "127.0.0.1",
    port: 5173,
    fs: {
      allow: [repositoryRoot]
    }
  }
});
