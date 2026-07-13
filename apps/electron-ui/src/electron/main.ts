import { app, BrowserWindow, dialog, ipcMain, shell } from "electron";
import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  applyAiAction,
  buildAiSystemPrompt,
  coerceAiEnvelope,
  parseLocalRotorPrompt
} from "../lib/ai.js";
import { analysisPlugins, createAnalysisRequest, getAnalysisPlugin } from "../lib/analysis.js";
import { OpenAiAgentProvider } from "../lib/agent/provider.js";
import { runAgent } from "./agent/orchestrator.js";
import {
  buildApprovalRecord,
  buildPhaseOneFoundationArtifacts,
  phaseOneApprovalGates,
  phaseOneProjectFolders,
  type ApprovalGate,
  type ArtifactStatus,
  type ProjectManifest
} from "../lib/projectArtifacts.js";
import { validateAnalysisRequest, validateRotorRequest } from "../lib/validation.js";
import type {
  AgentChat,
  AgentDesignContext,
  AiActionEnvelope,
  AnalysisConfig,
  AnalysisJob,
  AnalysisRequest,
  AnalysisResult,
  ChatMessage,
  ChatImageAttachment,
  FileTreeNode,
  GeometryManifest,
  ProjectWorkspace,
  RotorBuildRequest,
  SolverHardwareProfile,
  WorkspaceFilePreview
} from "../lib/types.js";
import type { AgentRunRequest } from "../lib/agent/types.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const appRoot = app.getAppPath();
const workspaceRoot = path.resolve(appRoot, "../..");
const currentProjectDir = path.join(workspaceRoot, "project", "current");
const analysisJobsDir = path.join(currentProjectDir, "analysis_jobs");
const chatStoreDir = path.join(workspaceRoot, "project", "chats");
const buildRequestPath = path.join(currentProjectDir, "build_request.json");
const buildResultPath = path.join(currentProjectDir, "build_result.json");
const chatStorePath = path.join(chatStoreDir, "conversations.json");
const workspaceStorePath = path.join(currentProjectDir, "workspace.json");
const projectFolders = [
  ...phaseOneProjectFolders,
  "legacy",
  "legacy/specifications",
  "legacy/calculation reports",
  "legacy/CFD analysis",
  "legacy/FEA analysis",
  "legacy/neutron transport modeling",
  "legacy/CAD files",
  "legacy/STL files"
] as const;
const previewMaxBytes = 512 * 1024;
const driverProjectPath = path.join(
  workspaceRoot,
  "solidworks-driver",
  "src",
  "HEERO.SolidWorksDriver",
  "HEERO.SolidWorksDriver.csproj"
);
const dotnetExecutable = resolveDotnetExecutable();
const dotnetRoot = path.isAbsolute(dotnetExecutable) ? path.dirname(dotnetExecutable) : undefined;
const activeAnalysisProcesses = new Map<string, ChildProcessWithoutNullStreams>();
const activeAiRuns = new Map<string, AbortController>();

interface CreateAnalysisJobOptions {
  hardware?: Partial<SolverHardwareProfile>;
  solverExecutable?: string;
  config?: Partial<AnalysisConfig>;
}

interface AiInterpretRunOptions {
  runId?: string;
  attachments?: ChatImageAttachment[];
  allowLegacyLocalParser?: boolean;
}

async function createWindow(): Promise<void> {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 860,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    const base = process.env.VITE_DEV_SERVER_URL.replace(/\/$/, "");
    await mainWindow.loadURL(`${base}/studio/part?artifactRoot=project%2Fcurrent%2Fparts%2Fnew_part-output&ir=project%2Fcurrent%2Fparts%2Fnew_part.part-ir.json`);
  } else {
    await mainWindow.loadFile(path.join(appRoot, "dist", "index.html"));
  }
}

ipcMain.handle("project:loadRequest", async () => {
  if (!existsSync(buildRequestPath)) {
    return null;
  }

  return readFile(buildRequestPath, "utf8");
});

ipcMain.handle("project:saveRequest", async (_event, json: string) => {
  await mkdir(currentProjectDir, { recursive: true });
  await writeFile(buildRequestPath, json, "utf8");
  return buildRequestPath;
});

ipcMain.handle("project:loadResult", async () => {
  if (!existsSync(buildResultPath)) {
    return null;
  }

  return readFile(buildResultPath, "utf8");
});

ipcMain.handle("project:runDriver", async () => {
  await mkdir(currentProjectDir, { recursive: true });

  return runSolidWorksDriverAdapter([buildRequestPath]);
});

ipcMain.handle("project:testSolidWorksConnection", async () => {
  return runSolidWorksDriverAdapter(["--probe"]);
});

ipcMain.handle(
  "project:initializeDesignFoundation",
  async (_event, rootPath: string, projectName: string, designContext: AgentDesignContext) => {
    return initializeDesignFoundation(rootPath, projectName, designContext);
  }
);

ipcMain.handle(
  "project:recordApproval",
  async (_event, rootPath: string, gate: ApprovalGate, status: ArtifactStatus, notes: string) => {
    return recordApproval(rootPath, gate, status, notes);
  }
);

ipcMain.handle("analysis:listPlugins", async () => {
  return analysisPlugins;
});

ipcMain.handle("analysis:listJobs", async () => {
  return listAnalysisJobs();
});

ipcMain.handle(
  "analysis:createJob",
  async (_event, pluginId: string, geometry: GeometryManifest, options: CreateAnalysisJobOptions = {}) => {
    return createAnalysisJobFile(pluginId, geometry, options);
  }
);

ipcMain.handle("analysis:runJob", async (_event, jobId: string) => {
  return runAnalysisJob(jobId);
});

ipcMain.handle("analysis:loadJob", async (_event, jobId: string) => {
  return loadAnalysisJob(jobId);
});

ipcMain.handle("analysis:cancelJob", async (_event, jobId: string) => {
  return cancelAnalysisJob(jobId);
});

ipcMain.handle("project:openOutputFolder", async (_event, folderPath: string) => {
  await shell.openPath(folderPath);
});

ipcMain.handle("workspace:load", async () => {
  if (!existsSync(workspaceStorePath)) {
    return null;
  }

  return JSON.parse(await readFile(workspaceStorePath, "utf8")) as ProjectWorkspace;
});

ipcMain.handle("workspace:select", async () => {
  const result = await dialog.showOpenDialog({
    title: "Choose TurboForge Project Folder",
    properties: ["openDirectory", "createDirectory"]
  });

  if (result.canceled || result.filePaths.length === 0) {
    return null;
  }

  const rootPath = result.filePaths[0];
  const workspace = await buildWorkspace(rootPath);
  await saveWorkspace(workspace);
  return workspace;
});

ipcMain.handle("workspace:refresh", async (_event, rootPath: string) => {
  const workspace = await buildWorkspace(rootPath);
  await saveWorkspace(workspace);
  return workspace;
});

ipcMain.handle("workspace:previewFile", async (_event, rootPath: string, filePath: string) => {
  return previewWorkspaceFile(rootPath, filePath);
});

ipcMain.handle("git:connectRepository", async (_event, rootPath: string, remoteUrl: string) => {
  return connectGitRepository(rootPath, remoteUrl);
});

ipcMain.handle("git:status", async (_event, rootPath: string) => {
  return getGitRepositoryStatus(rootPath);
});

ipcMain.handle("git:commitAll", async (_event, rootPath: string, message: string) => {
  return commitGitRepository(rootPath, message);
});

ipcMain.handle("git:push", async (_event, rootPath: string) => {
  return pushGitRepository(rootPath);
});

ipcMain.handle("git:pull", async (_event, rootPath: string) => {
  return pullGitRepository(rootPath);
});

ipcMain.handle("chat:loadAll", async () => {
  if (!existsSync(chatStorePath)) {
    return [] satisfies AgentChat[];
  }

  const json = await readFile(chatStorePath, "utf8");
  return JSON.parse(json) as AgentChat[];
});

ipcMain.handle("chat:saveAll", async (_event, chats: AgentChat[]) => {
  await mkdir(chatStoreDir, { recursive: true });
  await writeFile(chatStorePath, JSON.stringify(chats, null, 2), "utf8");
  return chatStorePath;
});

ipcMain.handle("agent:run", async (event, request: AgentRunRequest) => {
  const runId = request.runId || `agent_run_${Date.now()}`;
  const abortController = new AbortController();
  activeAiRuns.set(runId, abortController);
  const sendProgress = (message: string) => {
    event.sender.send("agent:progress", { runId, message, createdAt: new Date().toISOString() });
  };

  try {
    return await runAgent(
      {
        ...request,
        runId,
        signal: abortController.signal
      },
      {
        provider: new OpenAiAgentProvider({
          apiKey: process.env.OPENAI_API_KEY,
          model: process.env.OPENAI_MODEL
        }),
        sendProgress
      }
    );
  } finally {
    activeAiRuns.delete(runId);
  }
});

ipcMain.handle("agent:cancelRun", async (_event, runId: string) => {
  const run = activeAiRuns.get(runId);
  if (!run) {
    return false;
  }

  run.abort();
  activeAiRuns.delete(runId);
  return true;
});

ipcMain.handle(
  "ai:interpret",
  async (
    event,
    text: string,
    currentRequest: RotorBuildRequest,
    contextMessages: ChatMessage[] = [],
    archivedChats: AgentChat[] = [],
    workspace: ProjectWorkspace | null = null,
    designContext: AgentDesignContext = { designTarget: "compressor", workflowMode: "model" },
    options: AiInterpretRunOptions = {}
  ) => {
  const runId = options.runId ?? `ai_run_${Date.now()}`;
  const attachments = options.attachments ?? [];
  const abortController = new AbortController();
  activeAiRuns.set(runId, abortController);
  const sendProgress = (message: string) => {
    event.sender.send("ai:progress", { runId, message, createdAt: new Date().toISOString() });
  };

  try {
  const apiKey = process.env.OPENAI_API_KEY;
  let envelope: AiActionEnvelope;

  sendProgress("Reading current design and CAD learning notes.");
  if (apiKey) {
    const context = await buildChatContext(contextMessages, archivedChats, workspace);
    if (attachments.length > 0) {
      sendProgress(`Reviewing ${attachments.length} attached screenshot${attachments.length === 1 ? "" : "s"}.`);
    }
    sendProgress("Interpreting parameter changes.");
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      signal: abortController.signal,
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: buildAiSystemPrompt(currentRequest, context, designContext) },
          { role: "user", content: buildUserMessageContent(text, attachments) }
        ]
      })
    });

    if (!response.ok) {
      const details = await response.text();
      throw new Error(`OpenAI request failed: ${response.status} ${details}`);
    }

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = payload.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("OpenAI response did not include JSON content.");
    }

    envelope = coerceAiEnvelope(JSON.parse(content));
  } else if (options.allowLegacyLocalParser) {
    if (attachments.length > 0) {
      sendProgress("Screenshots are attached, but local interpretation can only read text.");
    }
    envelope = parseLocalRotorPrompt(text, currentRequest);
    if (attachments.length > 0) {
      envelope = {
        ...envelope,
        message: [
          envelope.message,
          "Screenshots were attached, but visual interpretation requires OPENAI_API_KEY."
        ]
          .filter(Boolean)
          .join(" ")
      };
    }
  } else {
    throw new Error(
      "AI provider configuration is required for TurboForge agent design work. Set OPENAI_API_KEY, or use the explicit legacy local parser test path."
    );
  }

  sendProgress("Validating build request.");
  const candidateRequest = applyAiAction(currentRequest, envelope);
  const validation = validateRotorRequest(candidateRequest);
  const effectiveRequest = validation.valid ? candidateRequest : currentRequest;
  sendProgress("Writing workflow document if this mode needs one.");
  const documentPath = await writeWorkflowDocumentIfNeeded(
    workspace,
    designContext,
    effectiveRequest,
    contextMessages,
    text,
    envelope.message
  );

  return {
    envelope,
    request: effectiveRequest,
    validation,
    rejected: !validation.valid,
    documentPath
  };
  } catch (error) {
    if (abortController.signal.aborted) {
      throw new Error("AI interpretation cancelled.");
    }

    throw error;
  } finally {
    activeAiRuns.delete(runId);
  }
});

ipcMain.handle("ai:cancelInterpret", async (_event, runId: string) => {
  const run = activeAiRuns.get(runId);
  if (!run) {
    return false;
  }

  run.abort();
  activeAiRuns.delete(runId);
  return true;
});

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    void createWindow();
  }
});

async function buildWorkspace(rootPath: string): Promise<ProjectWorkspace> {
  await initializeProjectFolders(rootPath);
  const outputDirectory = path.join(rootPath, "cad-files");

  return {
    rootPath,
    outputDirectory,
    tree: await readFileTree(rootPath, rootPath, 0, { count: 0 }),
    updatedAt: new Date().toISOString()
  };
}

async function initializeProjectFolders(rootPath: string): Promise<void> {
  await Promise.all(projectFolders.map((folderName) => mkdir(path.join(rootPath, folderName), { recursive: true })));
}

async function initializeDesignFoundation(
  rootPath: string,
  projectName: string,
  designContext: AgentDesignContext
): Promise<{ writtenFiles: string[]; workspace: ProjectWorkspace }> {
  const workspace = await buildWorkspace(rootPath);
  const artifacts = buildPhaseOneFoundationArtifacts({
    projectName,
    designContext
  });
  const writtenFiles: string[] = [];

  for (const artifact of artifacts) {
    const artifactPath = path.join(rootPath, artifact.relativePath);
    await mkdir(path.dirname(artifactPath), { recursive: true });
    await writeFile(artifactPath, artifact.content, "utf8");
    writtenFiles.push(artifactPath);
  }

  const refreshedWorkspace = await buildWorkspace(rootPath);
  await saveWorkspace(refreshedWorkspace);
  return { writtenFiles, workspace: refreshedWorkspace };
}

async function recordApproval(
  rootPath: string,
  gate: ApprovalGate,
  status: ArtifactStatus,
  notes: string
): Promise<{ approvalPath: string; manifestPath: string; workspace: ProjectWorkspace }> {
  const gateDefinition = phaseOneApprovalGates.find((candidate) => candidate.gate === gate);
  if (!gateDefinition) {
    throw new Error(`Unknown approval gate: ${gate}`);
  }

  const approvedAt = new Date().toISOString();
  const approval = {
    ...buildApprovalRecord(gate, gateDefinition.serial, gateDefinition.artifactSerials, notes || `Updated ${gate}.`, approvedAt),
    status,
    approvedAt: status === "approved" || status === "approved-with-notes" || status === "rejected" ? approvedAt : null
  };
  const approvalPath = path.join(rootPath, "systems", "general-design", "approvals", `${gate}.json`);
  await mkdir(path.dirname(approvalPath), { recursive: true });
  await writeFile(approvalPath, JSON.stringify(approval, null, 2), "utf8");

  const manifestPath = path.join(rootPath, "manifest.json");
  if (existsSync(manifestPath)) {
    const manifest = JSON.parse(await readFile(manifestPath, "utf8")) as ProjectManifest;
    manifest.updatedAt = approvedAt;
    manifest.entries = manifest.entries.map((entry) =>
      entry.serial === gateDefinition.serial
        ? {
            ...entry,
            status,
            generatedAt: approvedAt,
            description: `Approval gate record for ${gate}.`
          }
        : entry
    );
    await writeFile(manifestPath, JSON.stringify(manifest, null, 2), "utf8");
  }

  const workspace = await buildWorkspace(rootPath);
  await saveWorkspace(workspace);
  return { approvalPath, manifestPath, workspace };
}

async function saveWorkspace(workspace: ProjectWorkspace): Promise<void> {
  await mkdir(currentProjectDir, { recursive: true });
  await writeFile(workspaceStorePath, JSON.stringify(workspace, null, 2), "utf8");
}

async function readFileTree(
  rootPath: string,
  currentPath: string,
  depth: number,
  seen: { count: number }
): Promise<FileTreeNode[]> {
  if (depth > 6 || seen.count > 1000) {
    return [];
  }

  const entries = await readdir(currentPath, { withFileTypes: true });
  const nodes: FileTreeNode[] = [];

  for (const entry of entries.sort((left, right) => Number(right.isDirectory()) - Number(left.isDirectory()) || left.name.localeCompare(right.name))) {
    if (shouldIgnoreTreeEntry(entry.name)) {
      continue;
    }

    seen.count += 1;
    if (seen.count > 1000) {
      break;
    }

    const fullPath = path.join(currentPath, entry.name);
    const relativePath = path.relative(rootPath, fullPath) || entry.name;

    if (entry.isDirectory()) {
      nodes.push({
        name: entry.name,
        path: fullPath,
        relativePath,
        type: "directory",
        children: await readFileTree(rootPath, fullPath, depth + 1, seen)
      });
    } else if (entry.isFile()) {
      const fileStat = await stat(fullPath);
      nodes.push({
        name: entry.name,
        path: fullPath,
        relativePath,
        type: "file",
        sizeBytes: fileStat.size
      });
    }
  }

  return nodes;
}

function shouldIgnoreTreeEntry(name: string): boolean {
  return new Set(["node_modules", ".git", "dist", "dist-electron", "bin", "obj", ".vs"]).has(name);
}

async function previewWorkspaceFile(rootPath: string, filePath: string): Promise<WorkspaceFilePreview> {
  const workspaceRootPath = path.resolve(rootPath);
  const resolvedPath = path.resolve(filePath);
  const relativePath = path.relative(workspaceRootPath, resolvedPath);
  if (!relativePath || relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
    throw new Error("File preview path must be inside the selected workspace.");
  }

  const name = path.basename(resolvedPath);
  let fileStat: Awaited<ReturnType<typeof stat>>;
  try {
    fileStat = await stat(resolvedPath);
  } catch {
    return {
      path: resolvedPath,
      relativePath,
      name,
      sizeBytes: 0,
      kind: "missing",
      message: "This file no longer exists. Refresh the file tree."
    };
  }

  const extension = path.extname(name).toLowerCase();
  const basePreview = {
    path: resolvedPath,
    relativePath,
    name,
    sizeBytes: fileStat.size
  };

  if (!fileStat.isFile()) {
    return {
      ...basePreview,
      kind: "binary",
      message: "Select a file to preview its contents."
    };
  }

  if (fileStat.size > previewMaxBytes) {
    return {
      ...basePreview,
      kind: "too_large",
      message: `Preview is limited to ${Math.round(previewMaxBytes / 1024)} KB.`
    };
  }

  if (extension === ".md" || extension === ".markdown") {
    return {
      ...basePreview,
      kind: "markdown",
      content: await readFile(resolvedPath, "utf8")
    };
  }

  if (isTextPreviewExtension(extension)) {
    return {
      ...basePreview,
      kind: "text",
      content: await readFile(resolvedPath, "utf8")
    };
  }

  return {
    ...basePreview,
    kind: "binary",
    message: "Binary CAD or analysis artifact. Open it with its native application."
  };
}

async function connectGitRepository(
  rootPath: string,
  remoteUrl: string
): Promise<{
  initialized: boolean;
  remoteConfigured: boolean;
  branch: string;
  remotes: string;
  status: string;
  hasChanges: boolean;
}> {
  const workspaceRootPath = await resolveWorkspaceDirectory(rootPath);

  let initialized = false;
  if (!existsSync(path.join(workspaceRootPath, ".git"))) {
    await runGit(["init"], workspaceRootPath);
    initialized = true;
  }

  const trimmedRemoteUrl = remoteUrl.trim();
  let remoteConfigured = false;
  if (trimmedRemoteUrl) {
    const remoteNames = await runGit(["remote"], workspaceRootPath);
    if (remoteNames.stdout.split(/\r?\n/).includes("origin")) {
      await runGit(["remote", "set-url", "origin", trimmedRemoteUrl], workspaceRootPath);
    } else {
      await runGit(["remote", "add", "origin", trimmedRemoteUrl], workspaceRootPath);
    }
    remoteConfigured = true;
  }

  const summary = await getGitSummary(workspaceRootPath);

  return {
    initialized,
    remoteConfigured,
    ...summary
  };
}

async function getGitRepositoryStatus(rootPath: string): Promise<GitRepositorySummary> {
  const workspaceRootPath = await resolveGitRepositoryDirectory(rootPath);
  return getGitSummary(workspaceRootPath);
}

async function commitGitRepository(rootPath: string, message: string): Promise<GitOperationResult> {
  const workspaceRootPath = await resolveGitRepositoryDirectory(rootPath);
  const trimmedMessage = message.trim();
  if (!trimmedMessage) {
    throw new Error("A commit message is required.");
  }

  await runGit(["add", "-A"], workspaceRootPath);
  const stagedStatus = await runGit(["status", "--short"], workspaceRootPath);
  if (!stagedStatus.stdout.trim()) {
    throw new Error("No workspace changes to commit.");
  }

  const commit = await runGit(["commit", "-m", trimmedMessage], workspaceRootPath);
  return {
    action: "commit",
    stdout: commit.stdout,
    stderr: commit.stderr,
    ...(await getGitSummary(workspaceRootPath))
  };
}

async function pushGitRepository(rootPath: string): Promise<GitOperationResult> {
  const workspaceRootPath = await resolveGitRepositoryDirectory(rootPath);
  const branch = (await runGit(["branch", "--show-current"], workspaceRootPath)).stdout.trim();
  if (!branch) {
    throw new Error("Create a commit on a named branch before pushing.");
  }

  const remoteNames = (await runGit(["remote"], workspaceRootPath)).stdout.split(/\r?\n/);
  if (!remoteNames.includes("origin")) {
    throw new Error("Configure an origin remote before pushing.");
  }

  const push = await runGit(["push", "-u", "origin", branch], workspaceRootPath);
  return {
    action: "push",
    stdout: push.stdout,
    stderr: push.stderr,
    ...(await getGitSummary(workspaceRootPath))
  };
}

async function pullGitRepository(rootPath: string): Promise<GitOperationResult> {
  const workspaceRootPath = await resolveGitRepositoryDirectory(rootPath);
  const pull = await runGit(["pull", "--ff-only"], workspaceRootPath);
  return {
    action: "pull",
    stdout: pull.stdout,
    stderr: pull.stderr,
    ...(await getGitSummary(workspaceRootPath))
  };
}

interface GitRepositorySummary {
  branch: string;
  remotes: string;
  status: string;
  hasChanges: boolean;
}

interface GitOperationResult extends GitRepositorySummary {
  action: "commit" | "push" | "pull";
  stdout: string;
  stderr: string;
}

async function resolveWorkspaceDirectory(rootPath: string): Promise<string> {
  const workspaceRootPath = path.resolve(rootPath);
  const workspaceStat = await stat(workspaceRootPath);
  if (!workspaceStat.isDirectory()) {
    throw new Error("Git repository path must be a project directory.");
  }

  return workspaceRootPath;
}

async function resolveGitRepositoryDirectory(rootPath: string): Promise<string> {
  const workspaceRootPath = await resolveWorkspaceDirectory(rootPath);
  if (!existsSync(path.join(workspaceRootPath, ".git"))) {
    throw new Error("Connect Git before running this repository action.");
  }

  return workspaceRootPath;
}

async function getGitSummary(cwd: string): Promise<GitRepositorySummary> {
  const branch = await runGit(["branch", "--show-current"], cwd);
  const remotes = await runGit(["remote", "-v"], cwd);
  const status = await runGit(["status", "--short"], cwd);

  return {
    branch: branch.stdout.trim() || "(no branch)",
    remotes: remotes.stdout,
    status: status.stdout,
    hasChanges: Boolean(status.stdout.trim())
  };
}

function runGit(args: string[], cwd: string): Promise<{ exitCode: number | null; stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn("git", args, {
      cwd,
      windowsHide: true
    });
    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    child.on("close", (exitCode) => {
      if (exitCode && exitCode !== 0) {
        reject(new Error(stderr || stdout || `git ${args.join(" ")} failed with exit code ${exitCode}.`));
        return;
      }

      resolve({ exitCode, stdout, stderr });
    });
    child.on("error", (error) => {
      reject(new Error(`Unable to run git. Make sure Git is installed and on PATH. ${error.message}`));
    });
  });
}

function isTextPreviewExtension(extension: string): boolean {
  return new Set([
    ".txt",
    ".json",
    ".log",
    ".csv",
    ".xml",
    ".yaml",
    ".yml",
    ".ini",
    ".js",
    ".ts",
    ".tsx",
    ".cs",
    ".py"
  ]).has(extension);
}

async function buildChatContext(contextMessages: ChatMessage[], archivedChats: AgentChat[], workspace: ProjectWorkspace | null): Promise<string> {
  const activeContext = contextMessages
    .slice(-12)
    .map(formatChatMessageForContext)
    .join("\n");

  const archivedContext = archivedChats
    .slice(0, 5)
    .map((chat) => {
      const lastMessages = chat.messages
        .slice(-6)
        .map(formatChatMessageForContext)
        .join("\n");
      return `Chat: ${chat.title}\n${lastMessages}`;
    })
    .join("\n\n");

  const workspaceContext = workspace
    ? `Selected project workspace: ${workspace.rootPath}\nSolidWorks output folder: ${workspace.outputDirectory}\nFile tree:\n${formatTreeForPrompt(workspace.tree)}`
    : "";
  const cadLearningContext = workspace ? await loadCadLearningNotesContext(workspace) : "";

  return [
    activeContext && `Current chat:\n${activeContext}`,
    archivedContext && `Past chats:\n${archivedContext}`,
    workspaceContext,
    cadLearningContext && `Recent CAD learning notes:\n${cadLearningContext}`
  ]
    .filter(Boolean)
    .join("\n\n");
}

type OpenAiUserMessageContent =
  | string
  | Array<
      | { type: "text"; text: string }
      | { type: "image_url"; image_url: { url: string; detail: "auto" } }
    >;

function buildUserMessageContent(text: string, attachments: ChatImageAttachment[]): OpenAiUserMessageContent {
  if (attachments.length === 0) {
    return text;
  }

  return [
    { type: "text", text },
    ...attachments.map((attachment) => ({
      type: "image_url" as const,
      image_url: {
        url: attachment.dataUrl,
        detail: "auto" as const
      }
    }))
  ];
}

function formatChatMessageForContext(message: ChatMessage): string {
  const attachmentSummary = message.attachments?.length
    ? ` [attachments: ${message.attachments.map((attachment) => `${attachment.name} (${attachment.mimeType})`).join(", ")}]`
    : "";
  return `${message.role}: ${message.content}${attachmentSummary}`;
}

async function loadCadLearningNotesContext(workspace: ProjectWorkspace): Promise<string> {
  const notesPath = path.join(workspace.rootPath, "specifications", "CAD_learning_notes.md");
  if (!existsSync(notesPath)) {
    return "";
  }

  const notes = await readFile(notesPath, "utf8");
  return extractRecentMarkdownEntries(notes, 4, 6000);
}

function extractRecentMarkdownEntries(markdown: string, maxEntries: number, maxChars: number): string {
  const entries = markdown
    .split(/\n(?=## )/g)
    .filter((entry) => entry.trim().startsWith("## "));
  const excerpt = (entries.length > 0 ? entries.slice(-maxEntries).join("\n") : markdown).trim();

  if (excerpt.length <= maxChars) {
    return excerpt;
  }

  return `... earlier CAD notes omitted ...\n${excerpt.slice(-maxChars)}`;
}

async function writeWorkflowDocumentIfNeeded(
  workspace: ProjectWorkspace | null,
  designContext: AgentDesignContext,
  request: RotorBuildRequest,
  contextMessages: ChatMessage[],
  latestPrompt: string,
  agentSummary?: string
): Promise<string | undefined> {
  if (!workspace || designContext.workflowMode === "model") {
    return undefined;
  }

  const targetLabel = formatDesignTargetLabel(designContext);
  const folderName = designContext.workflowMode === "specification" ? "specifications" : "calculation-reports";
  const suffix = designContext.workflowMode === "specification" ? "specification" : "calculation_report";
  const documentDirectory = path.join(workspace.rootPath, folderName);
  const documentPath = path.join(documentDirectory, `${sanitizeFileName(`${request.project_name}_${targetLabel}`)}_${suffix}.md`);

  await mkdir(documentDirectory, { recursive: true });
  await writeFile(
    documentPath,
    buildWorkflowMarkdown(designContext, targetLabel, request, contextMessages, latestPrompt, agentSummary),
    "utf8"
  );

  return documentPath;
}

function buildWorkflowMarkdown(
  designContext: AgentDesignContext,
  targetLabel: string,
  request: RotorBuildRequest,
  contextMessages: ChatMessage[],
  latestPrompt: string,
  agentSummary?: string
): string {
  const title =
    designContext.workflowMode === "specification"
      ? `${targetLabel} Specification`
      : `${targetLabel} Calculation Report`;
  const conversation = contextMessages
    .slice(-16)
    .map((message) => `### ${message.role.toUpperCase()} - ${message.createdAt}\n\n${message.content}`)
    .join("\n\n");

  return `# ${title}

Generated: ${new Date().toISOString()}

Design target: ${targetLabel}

Workflow mode: ${designContext.workflowMode}

## Current Objective

${latestPrompt}

## Agent Summary

${agentSummary || "The agent has not produced a summary for this turn."}

## Current Build Request Snapshot

\`\`\`json
${JSON.stringify(request, null, 2)}
\`\`\`

## Recent Conversation

${conversation || "No conversation context is available yet."}
`;
}

function formatDesignTargetLabel(designContext: AgentDesignContext): string {
  if (designContext.designTarget === "custom") {
    return designContext.customDesignTarget?.trim() || "custom design";
  }

  return designContext.designTarget.replace(/_/g, " ");
}

function sanitizeFileName(name: string): string {
  return name
    .trim()
    .replace(/[^A-Za-z0-9_. -]+/g, "")
    .replace(/\s+/g, "_")
    .replace(/_+/g, "_")
    .slice(0, 96);
}

function formatTreeForPrompt(nodes: FileTreeNode[], indent = ""): string {
  return nodes
    .slice(0, 120)
    .map((node) => {
      const marker = node.type === "directory" ? "/" : "";
      const line = `${indent}${node.name}${marker}`;
      const children = node.children?.length ? `\n${formatTreeForPrompt(node.children, `${indent}  `)}` : "";
      return `${line}${children}`;
    })
    .join("\n");
}

function runSolidWorksDriverAdapter(driverArgs: string[]): Promise<{ exitCode: number | null; stdout: string; stderr: string }> {
  return new Promise<{ exitCode: number | null; stdout: string; stderr: string }>((resolve) => {
    const child = spawn(dotnetExecutable, ["run", "--project", driverProjectPath, "--", ...driverArgs], {
      cwd: workspaceRoot,
      env: dotnetRoot
        ? {
            ...process.env,
            DOTNET_ROOT: dotnetRoot,
            PATH: `${dotnetRoot}${path.delimiter}${process.env.PATH ?? ""}`
          }
        : process.env,
      windowsHide: false
    });

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });

    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    child.on("close", (exitCode) => {
      resolve({ exitCode, stdout, stderr });
    });

    child.on("error", (error) => {
      resolve({ exitCode: -1, stdout, stderr: error.message });
    });
  });
}

async function createAnalysisJobFile(
  pluginId: string,
  geometry: GeometryManifest,
  options: CreateAnalysisJobOptions
): Promise<AnalysisJob> {
  const plugin = getAnalysisPlugin(pluginId);
  if (!plugin) {
    throw new Error(`Unknown analysis plugin: ${pluginId}`);
  }

  const request = createAnalysisRequest(plugin, geometry, options);
  const validation = validateAnalysisRequest(request);
  if (!validation.valid) {
    throw new Error(`Analysis request validation failed: ${validation.errors.join("; ")}`);
  }

  const paths = getAnalysisJobPaths(request.id);
  await mkdir(paths.jobDirectory, { recursive: true });
  await writeFile(paths.requestPath, JSON.stringify(request, null, 2), "utf8");
  await writeFile(path.join(paths.jobDirectory, "geometry_manifest.json"), JSON.stringify(request.geometry, null, 2), "utf8");

  const job: AnalysisJob = {
    id: request.id,
    pluginId: plugin.id,
    domain: plugin.domain,
    status: "queued",
    jobDirectory: paths.jobDirectory,
    requestPath: paths.requestPath,
    resultPath: paths.resultPath,
    stdoutPath: paths.stdoutPath,
    stderrPath: paths.stderrPath,
    createdAt: request.createdAt,
    updatedAt: new Date().toISOString()
  };

  await writeAnalysisJob(job);
  return job;
}

async function listAnalysisJobs(): Promise<AnalysisJob[]> {
  if (!existsSync(analysisJobsDir)) {
    return [];
  }

  const entries = await readdir(analysisJobsDir, { withFileTypes: true });
  const jobs = await Promise.all(
    entries
      .filter((entry) => entry.isDirectory())
      .map(async (entry) => {
        try {
          return await loadAnalysisJob(entry.name);
        } catch {
          return null;
        }
      })
  );

  return jobs
    .filter((job): job is AnalysisJob => job !== null)
    .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
}

async function runAnalysisJob(jobId: string): Promise<{ exitCode: number | null; stdout: string; stderr: string; job: AnalysisJob }> {
  const job = await loadAnalysisJob(jobId);
  if (activeAnalysisProcesses.has(job.id)) {
    throw new Error(`Analysis job ${job.id} is already running.`);
  }

  const request = JSON.parse(await readFile(job.requestPath, "utf8")) as AnalysisRequest;
  const validation = validateAnalysisRequest(request);
  if (!validation.valid) {
    const failed = makeAnalysisResult(request, "failed", false, validation.warnings, validation.errors, job);
    await writeFile(job.resultPath, JSON.stringify(failed, null, 2), "utf8");
    const failedJob = await writeAnalysisJob({ ...job, status: "failed", result: failed });
    return { exitCode: 2, stdout: "", stderr: validation.errors.join("\n"), job: failedJob };
  }

  const plugin = getAnalysisPlugin(request.pluginId);
  if (!plugin) {
    throw new Error(`Unknown analysis plugin: ${request.pluginId}`);
  }

  const runnerPath = path.join(workspaceRoot, plugin.runnerScript);
  if (!existsSync(runnerPath)) {
    throw new Error(`Analysis runner not found: ${runnerPath}`);
  }

  await writeAnalysisJob({ ...job, status: "running" });

  return new Promise((resolve) => {
    const child = spawn(process.execPath, [runnerPath, job.requestPath, job.resultPath], {
      cwd: workspaceRoot,
      env: {
        ...process.env,
        ELECTRON_RUN_AS_NODE: "1"
      },
      windowsHide: false
    });

    activeAnalysisProcesses.set(job.id, child);
    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });

    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    child.on("close", (exitCode) => {
      void (async () => {
        activeAnalysisProcesses.delete(job.id);
        await writeFile(job.stdoutPath, stdout, "utf8");
        await writeFile(job.stderrPath, stderr, "utf8");

        const result = await loadOrCreateRunnerResult(request, job, exitCode, stdout, stderr);
        const updatedJob = await writeAnalysisJob({ ...job, status: result.status, result });
        resolve({ exitCode, stdout, stderr, job: updatedJob });
      })();
    });

    child.on("error", (error) => {
      void (async () => {
        activeAnalysisProcesses.delete(job.id);
        stderr += error.message;
        await writeFile(job.stdoutPath, stdout, "utf8");
        await writeFile(job.stderrPath, stderr, "utf8");

        const result = makeAnalysisResult(request, "failed", false, validation.warnings, [error.message], job);
        await writeFile(job.resultPath, JSON.stringify(result, null, 2), "utf8");
        const updatedJob = await writeAnalysisJob({ ...job, status: "failed", result });
        resolve({ exitCode: -1, stdout, stderr, job: updatedJob });
      })();
    });
  });
}

async function cancelAnalysisJob(jobId: string): Promise<AnalysisJob> {
  const job = await loadAnalysisJob(jobId);
  const child = activeAnalysisProcesses.get(job.id);
  if (child) {
    child.kill();
    activeAnalysisProcesses.delete(job.id);
  }

  const request = JSON.parse(await readFile(job.requestPath, "utf8")) as AnalysisRequest;
  const result = makeAnalysisResult(request, "cancelled", false, [], ["Analysis job was cancelled."], job);
  await writeFile(job.resultPath, JSON.stringify(result, null, 2), "utf8");
  return writeAnalysisJob({ ...job, status: "cancelled", result });
}

async function loadAnalysisJob(jobId: string): Promise<AnalysisJob> {
  const safeJobId = assertSafeAnalysisJobId(jobId);
  const paths = getAnalysisJobPaths(safeJobId);
  const jobJsonPath = path.join(paths.jobDirectory, "job.json");
  const job = JSON.parse(await readFile(jobJsonPath, "utf8")) as AnalysisJob;

  if (existsSync(job.resultPath)) {
    job.result = JSON.parse(await readFile(job.resultPath, "utf8")) as AnalysisResult;
  }

  return job;
}

async function writeAnalysisJob(job: AnalysisJob): Promise<AnalysisJob> {
  const updated: AnalysisJob = {
    ...job,
    updatedAt: new Date().toISOString()
  };

  await mkdir(updated.jobDirectory, { recursive: true });
  await writeFile(path.join(updated.jobDirectory, "job.json"), JSON.stringify(updated, null, 2), "utf8");
  return updated;
}

async function loadOrCreateRunnerResult(
  request: AnalysisRequest,
  job: AnalysisJob,
  exitCode: number | null,
  stdout: string,
  stderr: string
): Promise<AnalysisResult> {
  if (existsSync(job.resultPath)) {
    const result = JSON.parse(await readFile(job.resultPath, "utf8")) as AnalysisResult;
    const completed: AnalysisResult = {
      ...result,
      logs: {
        stdout: job.stdoutPath,
        stderr: job.stderrPath
      },
      status: result.status === "cancelled" ? "cancelled" : exitCode === 0 && result.success ? "succeeded" : "failed",
      success: result.status === "cancelled" ? false : exitCode === 0 && result.success,
      finishedAt: result.finishedAt ?? new Date().toISOString()
    };
    await writeFile(job.resultPath, JSON.stringify(completed, null, 2), "utf8");
    return completed;
  }

  const errors = exitCode === 0 ? ["Analysis runner completed without writing result.json."] : [stderr || "Analysis runner failed."];
  const result = makeAnalysisResult(request, "failed", false, [], errors, job);
  await writeFile(job.resultPath, JSON.stringify(result, null, 2), "utf8");
  return result;
}

function makeAnalysisResult(
  request: AnalysisRequest,
  status: AnalysisResult["status"],
  success: boolean,
  warnings: string[],
  errors: string[],
  job: AnalysisJob
): AnalysisResult {
  return {
    jobId: request.id,
    pluginId: request.pluginId,
    domain: request.domain,
    success,
    status,
    warnings,
    errors,
    logs: {
      stdout: job.stdoutPath,
      stderr: job.stderrPath
    },
    artifacts: [],
    metrics: {},
    startedAt: new Date().toISOString(),
    finishedAt: new Date().toISOString()
  };
}

function getAnalysisJobPaths(jobId: string): Omit<AnalysisJob, "pluginId" | "domain" | "status" | "createdAt" | "updatedAt"> {
  const safeJobId = assertSafeAnalysisJobId(jobId);
  const jobDirectory = path.join(analysisJobsDir, safeJobId);

  return {
    id: safeJobId,
    jobDirectory,
    requestPath: path.join(jobDirectory, "request.json"),
    resultPath: path.join(jobDirectory, "result.json"),
    stdoutPath: path.join(jobDirectory, "stdout.log"),
    stderrPath: path.join(jobDirectory, "stderr.log")
  };
}

function assertSafeAnalysisJobId(jobId: string): string {
  if (!/^[A-Za-z0-9_-]+$/.test(jobId)) {
    throw new Error(`Invalid analysis job id: ${jobId}`);
  }

  return jobId;
}

function resolveDotnetExecutable(): string {
  const candidates = [
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, "Microsoft", "dotnet", "dotnet.exe"),
    process.env.DOTNET_ROOT && path.join(process.env.DOTNET_ROOT, "dotnet.exe")
  ].filter(Boolean) as string[];

  return candidates.find((candidate) => existsSync(candidate)) ?? "dotnet";
}
