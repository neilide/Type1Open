import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import path from "node:path";
import readline from "node:readline";

export interface KernelBuildRequest {
  geometryIr: string;
  outputDir: string;
  profile?: "studio" | "full";
  backend?: string;
}

export interface KernelBuildResponse {
  ok: boolean;
  result?: Record<string, unknown>;
  error?: string;
}

interface QueuedBuild {
  request: KernelBuildRequest;
  resolve: (value: KernelBuildResponse) => void;
  reject: (reason: unknown) => void;
}

let workerProcess: ChildProcessWithoutNullStreams | null = null;
let workerReady = false;
let workerStarting: Promise<void> | null = null;
let buildQueue: QueuedBuild[] = [];
let buildInFlight = false;

function workerScriptPath(repositoryRoot: string): string {
  return path.join(repositoryRoot, "geometry-kernels", "kernel_worker.py");
}

async function startWorker(repositoryRoot: string, pythonExecutable: string): Promise<void> {
  if (workerReady && workerProcess) return;
  if (workerStarting) {
    await workerStarting;
    return;
  }

  workerStarting = new Promise<void>((resolve, reject) => {
    const child = spawn(pythonExecutable, [workerScriptPath(repositoryRoot)], {
      cwd: path.join(repositoryRoot, "geometry-kernels"),
      stdio: ["pipe", "pipe", "pipe"],
      env: process.env,
    });

    child.stderr.on("data", (chunk: Buffer) => {
      const text = chunk.toString("utf8").trim();
      if (text) console.error(`[kernel-worker] ${text}`);
    });

    child.on("error", (error) => {
      workerProcess = null;
      workerReady = false;
      workerStarting = null;
      reject(error);
    });

    child.on("exit", (code) => {
      workerProcess = null;
      workerReady = false;
      workerStarting = null;
      if (code !== 0 && code !== null) {
        console.error(`[kernel-worker] exited with code ${code}`);
      }
    });

    const reader = readline.createInterface({ input: child.stdout });
    reader.once("line", (line) => {
      try {
        const payload = JSON.parse(line) as { ready?: boolean };
        if (!payload.ready) {
          reject(new Error("Kernel worker failed handshake."));
          return;
        }
        workerProcess = child;
        workerReady = true;
        workerStarting = null;
        resolve();
      } catch (error) {
        reject(error);
      }
    });
  });

  await workerStarting;
}

async function dispatchNextBuild(): Promise<void> {
  if (buildInFlight || buildQueue.length === 0 || !workerProcess || !workerReady) return;
  buildInFlight = true;
  const next = buildQueue.shift();
  if (!next) {
    buildInFlight = false;
    return;
  }

  const child = workerProcess;
  const reader = readline.createInterface({ input: child.stdout });
  const onLine = (line: string) => {
    reader.close();
    buildInFlight = false;
    try {
      next.resolve(JSON.parse(line) as KernelBuildResponse);
    } catch (error) {
      next.reject(error);
    }
    void dispatchNextBuild();
  };
  reader.once("line", onLine);

  child.stdin.write(
    `${JSON.stringify({
      cmd: "build",
      geometryIr: next.request.geometryIr,
      outputDir: next.request.outputDir,
      profile: next.request.profile ?? "studio",
      backend: next.request.backend,
    })}\n`
  );
}

export async function runKernelBuild(
  repositoryRoot: string,
  pythonExecutable: string,
  request: KernelBuildRequest
): Promise<KernelBuildResponse> {
  await startWorker(repositoryRoot, pythonExecutable);
  return new Promise<KernelBuildResponse>((resolve, reject) => {
    buildQueue.push({ request, resolve, reject });
    void dispatchNextBuild();
  });
}

export function shutdownKernelWorker(): void {
  if (workerProcess?.stdin.writable) {
    workerProcess.stdin.write(`${JSON.stringify({ cmd: "shutdown" })}\n`);
  }
  workerProcess?.kill();
  workerProcess = null;
  workerReady = false;
  buildQueue = [];
  buildInFlight = false;
}
