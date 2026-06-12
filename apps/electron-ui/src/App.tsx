import { useEffect, useMemo, useRef, useState } from "react";
import type { ClipboardEvent, DragEvent, JSX, KeyboardEvent, MouseEvent } from "react";
import {
  Check,
  ChevronDown,
  ChevronRight,
  ChevronsRight,
  ExternalLink,
  FileText,
  FolderOpen,
  GitBranch,
  Play,
  Plus,
  RefreshCw,
  Save,
  Send,
  Settings,
  Sigma,
  Square,
  Terminal,
  Unplug,
  WandSparkles,
  X
} from "lucide-react";
import { defaultAnalysisHardwareProfile } from "./lib/analysis";
import { detectConversationalApproval, type ConversationalApprovalStatus } from "./lib/agent/approvals";
import type { AgentProgressEvent, AgentRunResult } from "./lib/agent/types";
import { defaultRotorRequest } from "./lib/defaults";
import type { ApprovalGate } from "./lib/projectArtifacts";
import { validateRotorRequest } from "./lib/validation";
import type {
  AgentChat,
  AgentDesignContext,
  AgentWorkflowMode,
  AnalysisConfig,
  AnalysisDomain,
  AnalysisHardwareMode,
  AnalysisJob,
  AnalysisPlugin,
  BuildResult,
  ChatImageAttachment,
  CfdAnalysisConfig,
  ChatMessage,
  DesignTargetId,
  FeaAnalysisConfig,
  FileTreeNode,
  GeometryManifest,
  NeutronAnalysisConfig,
  ProjectWorkspace,
  RotorBuildRequest,
  SolverHardwareProfile,
  ValidationResult,
  WorkspaceFilePreview
} from "./lib/types";

type Screen = "dashboard" | "files" | "analysis" | "output";

interface AiInterpretResult {
  envelope: {
    action: string;
    message?: string;
  };
  request: RotorBuildRequest;
  validation: ValidationResult;
  rejected?: boolean;
  documentPath?: string;
}

interface InitializeDesignFoundationResult {
  writtenFiles: string[];
  workspace: ProjectWorkspace;
}

interface RecordApprovalResult {
  approvalPath: string;
  manifestPath: string;
  workspace: ProjectWorkspace;
}

interface GitRepositoryState {
  branch: string;
  remotes: string;
  status: string;
  hasChanges: boolean;
}

interface GitConnectResult extends GitRepositoryState {
  initialized: boolean;
  remoteConfigured: boolean;
}

interface GitOperationResult extends GitRepositoryState {
  action: "commit" | "push" | "pull";
  stdout: string;
  stderr: string;
}

interface DesignTargetOption {
  id: DesignTargetId;
  label: string;
}

const designTargetOptions: DesignTargetOption[] = [
  { id: "pressure_vessel", label: "Pressure vessel" },
  { id: "boiler", label: "Boiler" },
  { id: "heat_exchanger", label: "Heat exchanger" },
  { id: "nuclear_reactor_core", label: "Nuclear reactor core" },
  { id: "compressor", label: "Compressor" },
  { id: "turbine", label: "Turbine" },
  { id: "pump", label: "Pump" },
  { id: "motor", label: "Motor" },
  { id: "switchgear", label: "Switchgear" },
  { id: "piping_and_instrumentation_diagram", label: "Piping and instrumentation diagram" },
  { id: "balance_of_plant", label: "Balance of plant" },
  { id: "oem_component_identification", label: "OEM component identification" },
  { id: "reactor_tower", label: "Reactor tower" },
  { id: "distillation_column", label: "Distillation column" },
  { id: "vacuum_ejectors", label: "Vacuum ejectors" },
  { id: "custom", label: "Custom" }
];

const workflowModes: Array<{ id: AgentWorkflowMode; label: string }> = [
  { id: "specification", label: "Specification mode" },
  { id: "calculation", label: "Calculation mode" },
  { id: "model", label: "Model mode" }
];

const defaultAgentDesignContext: AgentDesignContext = {
  designTarget: "compressor",
  customDesignTarget: "",
  workflowMode: "specification"
};

const analysisHardwareModes: AnalysisHardwareMode[] = ["cpu_serial", "cpu_threaded", "mpi", "gpu_cuda", "gpu_hip_opencl", "remote"];
const supportedScreenshotTypes = new Set(["image/png", "image/jpeg", "image/webp"]);
const maxScreenshotBytes = 5 * 1024 * 1024;

interface AnalysisFormState {
  solverExecutable: string;
  hardwareMode: AnalysisHardwareMode;
  cpuThreads: number;
  mpiRanks: number;
  gpuDevice: number;
  memoryLimitGb: number;
  meshElementSizeMm: number;
  materialName: string;
}

const defaultAnalysisFormState: AnalysisFormState = {
  solverExecutable: "",
  hardwareMode: defaultAnalysisHardwareProfile.mode,
  cpuThreads: defaultAnalysisHardwareProfile.cpuThreads,
  mpiRanks: defaultAnalysisHardwareProfile.mpiRanks,
  gpuDevice: defaultAnalysisHardwareProfile.gpuDevice ?? 0,
  memoryLimitGb: defaultAnalysisHardwareProfile.memoryLimitGb ?? 16,
  meshElementSizeMm: 18,
  materialName: "Ti-6Al-4V"
};

function parseJsonResult(json: string | null): BuildResult | null {
  if (!json) {
    return null;
  }

  try {
    return JSON.parse(json) as BuildResult;
  } catch {
    return {
      success: false,
      warnings: [],
      errors: ["Build result JSON could not be parsed."]
    };
  }
}

function normalizeRequest(request: RotorBuildRequest): RotorBuildRequest {
  return {
    ...defaultRotorRequest,
    ...request,
    units: {
      ...defaultRotorRequest.units,
      ...request.units
    },
    solidworks: {
      ...defaultRotorRequest.solidworks,
      ...request.solidworks
    },
    rotor: {
      ...defaultRotorRequest.rotor,
      ...request.rotor,
      blade: {
        ...defaultRotorRequest.rotor.blade,
        ...request.rotor?.blade
      }
    },
    blade_attachment: {
      ...defaultRotorRequest.blade_attachment,
      ...request.blade_attachment
    }
  };
}

function isAnalysisJob(value: unknown): value is AnalysisJob {
  return value !== null && typeof value === "object" && "id" in value && "pluginId" in value;
}

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function makeMessage(role: ChatMessage["role"], content: string, attachments: ChatImageAttachment[] = []): ChatMessage {
  return {
    id: makeId("msg"),
    role,
    content,
    createdAt: new Date().toISOString(),
    attachments: attachments.length > 0 ? attachments : undefined
  };
}

function createChat(title = "New rotor chat", designContext = defaultAgentDesignContext): AgentChat {
  const now = new Date().toISOString();

  return {
    id: makeId("chat"),
    title,
    createdAt: now,
    updatedAt: now,
    messages: [
      {
        id: makeId("msg"),
        role: "system",
        content: "Agent window started. Describe the design task or reopen a past agent for context.",
        createdAt: now
      }
    ],
    designContext
  };
}

function summarizeAiResult(result: AiInterpretResult): string {
  const status = result.rejected ? `Rejected ${result.envelope.action}` : `Applied ${result.envelope.action}`;
  const details = [
    result.envelope.message,
    result.documentPath ? `Document updated: ${result.documentPath}` : undefined,
    ...result.validation.errors.map((error) => `Error: ${error}`),
    ...result.validation.warnings.map((warning) => `Warning: ${warning}`)
  ]
    .filter(Boolean)
    .join("\n");

  return details ? `${status}\n${details}` : status;
}

function formatGitRepositoryState(result: GitRepositoryState): string {
  return [
    `Branch: ${result.branch}`,
    result.remotes.trim() ? `Remotes:\n${result.remotes.trim()}` : "No Git remotes set.",
    result.status.trim() ? `Working tree:\n${result.status.trim()}` : "Working tree has no changes."
  ].join("\n");
}

function formatGitOperationResult(label: string, result: GitOperationResult): string {
  return [
    `${label} complete.`,
    result.stdout.trim() ? `Stdout:\n${result.stdout.trim()}` : undefined,
    result.stderr.trim() ? `Stderr:\n${result.stderr.trim()}` : undefined,
    formatGitRepositoryState(result)
  ]
    .filter(Boolean)
    .join("\n");
}

export default function App(): JSX.Element {
  const [screen, setScreen] = useState<Screen>("files");
  const [request, setRequest] = useState<RotorBuildRequest>(defaultRotorRequest);
  const [chatInput, setChatInput] = useState("");
  const [chatAttachments, setChatAttachments] = useState<ChatImageAttachment[]>([]);
  const [chats, setChats] = useState<AgentChat[]>([]);
  const [activeChatId, setActiveChatId] = useState("");
  const [isAgentPanelOpen, setIsAgentPanelOpen] = useState(true);
  const [chatMenu, setChatMenu] = useState<{ x: number; y: number; chatId: string } | null>(null);
  const [workspace, setWorkspace] = useState<ProjectWorkspace | null>(null);
  const [fileMenu, setFileMenu] = useState<{ x: number; y: number } | null>(null);
  const [expandedFileTreePaths, setExpandedFileTreePaths] = useState<Set<string>>(() => new Set());
  const [selectedFile, setSelectedFile] = useState<FileTreeNode | null>(null);
  const [filePreview, setFilePreview] = useState<WorkspaceFilePreview | null>(null);
  const [filePreviewError, setFilePreviewError] = useState("");
  const [log, setLog] = useState<string[]>(["Ready."]);
  const [result, setResult] = useState<BuildResult | null>(null);
  const [designTarget, setDesignTarget] = useState<DesignTargetId>("compressor");
  const [customDesignTarget, setCustomDesignTarget] = useState("");
  const [workflowMode, setWorkflowMode] = useState<AgentWorkflowMode>("specification");
  const [analysisPlugins, setAnalysisPlugins] = useState<AnalysisPlugin[]>([]);
  const [analysisJobs, setAnalysisJobs] = useState<AnalysisJob[]>([]);
  const [selectedPluginId, setSelectedPluginId] = useState("");
  const [analysisJob, setAnalysisJob] = useState<AnalysisJob | null>(null);
  const [analysisForm, setAnalysisForm] = useState<AnalysisFormState>(defaultAnalysisFormState);
  const [isBusy, setIsBusy] = useState(false);
  const [activeAiRunId, setActiveAiRunId] = useState<string | null>(null);
  const [agentProgress, setAgentProgress] = useState<string[]>([]);
  const activeAiRunIdRef = useRef<string | null>(null);

  const validation = useMemo(() => validateRotorRequest(request), [request]);
  const outputFolder = `${request.solidworks.output_directory}/${request.project_name}`;
  const sortedChats = useMemo(
    () => [...chats].sort((left, right) => right.updatedAt.localeCompare(left.updatedAt)),
    [chats]
  );
  const activeChat = chats.find((chat) => chat.id === activeChatId) ?? chats[0];
  const agentDesignContext = useMemo<AgentDesignContext>(
    () => ({
      designTarget,
      customDesignTarget,
      workflowMode
    }),
    [customDesignTarget, designTarget, workflowMode]
  );
  const selectedAnalysisPlugin =
    analysisPlugins.find((plugin) => plugin.id === selectedPluginId) ?? analysisPlugins[0] ?? null;
  const geometryAvailable = Boolean(result?.parasolid || result?.native_part);

  useEffect(() => {
    void (async () => {
      const saved = await window.turboforge?.loadRequest();
      if (saved) {
        setRequest(normalizeRequest(JSON.parse(saved) as RotorBuildRequest));
        setLog((entries) => ["Loaded existing build_request.json.", ...entries]);
      }

      const savedResult = await window.turboforge?.loadResult();
      setResult(parseJsonResult(savedResult ?? null));

      const savedWorkspace = (await window.turboforge?.loadWorkspace()) as ProjectWorkspace | null | undefined;
      if (savedWorkspace) {
        setWorkspace(savedWorkspace);
        setRequest((current) => ({
          ...current,
          solidworks: {
            ...current.solidworks,
            output_directory: savedWorkspace.outputDirectory
          }
        }));
      }

      const loadedChats = (await window.turboforge?.loadChats()) as AgentChat[] | undefined;
      if (Array.isArray(loadedChats) && loadedChats.length > 0) {
        const orderedChats = [...loadedChats].sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
        setChats(orderedChats);
        setActiveChatId(orderedChats[0].id);
      } else {
        const firstChat = createChat("HEERO rotor kickoff");
        setChats([firstChat]);
        setActiveChatId(firstChat.id);
        await window.turboforge?.saveChats([firstChat]);
      }

      const loadedPlugins = (await window.turboforge?.listAnalysisPlugins()) as AnalysisPlugin[] | undefined;
      if (Array.isArray(loadedPlugins) && loadedPlugins.length > 0) {
        setAnalysisPlugins(loadedPlugins);
        setSelectedPluginId(loadedPlugins[0].id);
      }

      const loadedJobs = (await window.turboforge?.listAnalysisJobs()) as AnalysisJob[] | undefined;
      if (Array.isArray(loadedJobs)) {
        setAnalysisJobs(loadedJobs);
        setAnalysisJob(loadedJobs[0] ?? null);
      }
    })();
  }, []);

  useEffect(() => {
    if (!activeChat?.designContext) {
      return;
    }

    setDesignTarget(activeChat.designContext.designTarget);
    setCustomDesignTarget(activeChat.designContext.customDesignTarget ?? "");
    setWorkflowMode(activeChat.designContext.workflowMode);
  }, [activeChat?.id]);

  useEffect(() => {
    const unsubscribe = window.turboforge?.onAgentProgress?.((event) => {
      const progress = event as Partial<AgentProgressEvent>;
      if (!progress.runId || !progress.message || activeAiRunIdRef.current !== progress.runId) {
        return;
      }

      const message = progress.message;
      setAgentProgress((entries) => [...entries, message].slice(-8));
    });

    return () => {
      unsubscribe?.();
    };
  }, []);

  useEffect(() => {
    setExpandedFileTreePaths(new Set(workspace?.tree.filter((node) => node.type === "directory").map((node) => node.path) ?? []));
  }, [workspace?.rootPath, workspace?.updatedAt]);

  function appendLog(message: string): void {
    setLog((entries) => [message, ...entries].slice(0, 50));
  }

  function toggleFileTreeDirectory(node: FileTreeNode): void {
    if (node.type !== "directory" || !node.children?.length) {
      return;
    }

    setExpandedFileTreePaths((current) => {
      const next = new Set(current);
      if (next.has(node.path)) {
        next.delete(node.path);
      } else {
        next.add(node.path);
      }

      return next;
    });
  }

  function isSupportedScreenshot(file: File): boolean {
    return supportedScreenshotTypes.has(file.type);
  }

  async function addScreenshotFiles(files: File[]): Promise<void> {
    const imageFiles = files.filter(isSupportedScreenshot);
    if (imageFiles.length === 0) {
      return;
    }

    const acceptedFiles = imageFiles.filter((file) => file.size <= maxScreenshotBytes);
    const rejectedCount = imageFiles.length - acceptedFiles.length;
    if (rejectedCount > 0) {
      appendLog(`${rejectedCount} screenshot${rejectedCount === 1 ? "" : "s"} exceeded the 5 MB limit and were not attached.`);
    }

    const attachments = await Promise.all(acceptedFiles.map(readScreenshotAttachment));
    setChatAttachments((current) => [...current, ...attachments].slice(-6));
  }

  function readScreenshotAttachment(file: File): Promise<ChatImageAttachment> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result !== "string") {
          reject(new Error("Screenshot data could not be read."));
          return;
        }

        resolve({
          id: makeId("img"),
          name: file.name || "pasted-screenshot",
          mimeType: file.type as ChatImageAttachment["mimeType"],
          sizeBytes: file.size,
          dataUrl: reader.result
        });
      };
      reader.onerror = () => reject(new Error("Screenshot data could not be read."));
      reader.readAsDataURL(file);
    });
  }

  function handleChatPaste(event: ClipboardEvent<HTMLTextAreaElement>): void {
    const files = Array.from(event.clipboardData.files).filter(isSupportedScreenshot);
    if (files.length === 0) {
      return;
    }

    event.preventDefault();
    void addScreenshotFiles(files);
  }

  function handleChatDrop(event: DragEvent<HTMLTextAreaElement>): void {
    const files = Array.from(event.dataTransfer.files).filter(isSupportedScreenshot);
    if (files.length === 0) {
      return;
    }

    event.preventDefault();
    void addScreenshotFiles(files);
  }

  function handleChatDragOver(event: DragEvent<HTMLTextAreaElement>): void {
    if (Array.from(event.dataTransfer.items).some((item) => supportedScreenshotTypes.has(item.type))) {
      event.preventDefault();
    }
  }

  function handleChatKeyDown(event: KeyboardEvent<HTMLTextAreaElement>): void {
    if (event.key !== "Enter" || event.shiftKey) {
      return;
    }

    event.preventDefault();
    if (chatInput.trim() || chatAttachments.length > 0) {
      void applyPrompt();
    }
  }

  function removeChatAttachment(attachmentId: string): void {
    setChatAttachments((attachments) => attachments.filter((attachment) => attachment.id !== attachmentId));
  }

  async function persistChats(nextChats: AgentChat[]): Promise<void> {
    setChats(nextChats);
    await window.turboforge?.saveChats(nextChats);
  }

  async function updateActiveChat(messages: ChatMessage[], title?: string): Promise<void> {
    if (!activeChat) {
      return;
    }

    const updatedChat: AgentChat = {
      ...activeChat,
      title: title ?? activeChat.title,
      updatedAt: new Date().toISOString(),
      messages,
      designContext: agentDesignContext
    };
    await persistChats(chats.map((chat) => (chat.id === updatedChat.id ? updatedChat : chat)));
  }

  async function startNewChat(): Promise<void> {
    const nextChat = createChat(`${formatWorkflowLabel(workflowMode)} agent ${chats.length + 1}`, agentDesignContext);
    setActiveChatId(nextChat.id);
    setIsAgentPanelOpen(true);
    await persistChats([nextChat, ...chats]);
  }

  async function deleteChat(chatId: string): Promise<void> {
    const remainingChats = chats.filter((chat) => chat.id !== chatId);
    if (remainingChats.length === 0) {
      const replacementChat = createChat("Design agent 1", agentDesignContext);
      setActiveChatId(replacementChat.id);
      setChatMenu(null);
      await persistChats([replacementChat]);
      return;
    }

    if (activeChatId === chatId) {
      setActiveChatId(remainingChats[0].id);
    }

    setChatMenu(null);
    await persistChats(remainingChats);
  }

  function openChatMenu(event: MouseEvent<HTMLElement>, chatId: string): void {
    event.preventDefault();
    setChatMenu({ x: event.clientX, y: event.clientY, chatId });
  }

  async function saveRequest(): Promise<void> {
    const json = JSON.stringify(request, null, 2);
    const savedPath = await window.turboforge?.saveRequest(json);
    appendLog(savedPath ? `Saved build request to ${savedPath}.` : "Electron bridge is not available.");
  }

  async function chooseWorkspace(): Promise<void> {
    const selected = (await window.turboforge?.selectWorkspace()) as ProjectWorkspace | null | undefined;
    if (!selected) {
      return;
    }

    setWorkspace(selected);
    setSelectedFile(null);
    setFilePreview(null);
    setFilePreviewError("");
    setRequest((current) => ({
      ...current,
      solidworks: {
        ...current.solidworks,
        output_directory: selected.outputDirectory
      }
    }));
    setScreen("files");
    appendLog(`Selected project workspace: ${selected.rootPath}`);
  }

  async function initializeDesignFoundation(): Promise<void> {
    if (!workspace) {
      appendLog("Choose a project folder before initializing the Phase 1 design foundation.");
      return;
    }

    setIsBusy(true);
    try {
      const initialized = (await window.turboforge?.initializeDesignFoundation(
        workspace.rootPath,
        request.project_name,
        agentDesignContext
      )) as InitializeDesignFoundationResult | undefined;
      if (!initialized) {
        appendLog("Electron bridge is not available.");
        return;
      }

      setWorkspace(initialized.workspace);
      setSelectedFile(null);
      setFilePreview(null);
      setFilePreviewError("");
      setScreen("files");
      appendLog(`Initialized Phase 1 design foundation with ${initialized.writtenFiles.length} artifacts.`);
    } catch (error) {
      appendLog(error instanceof Error ? error.message : "Phase 1 design foundation initialization failed.");
    } finally {
      setIsBusy(false);
    }
  }

  async function recordApprovalGate(gate: ApprovalGate, status: ConversationalApprovalStatus): Promise<RecordApprovalResult | undefined> {
    if (!workspace) {
      appendLog("Choose a project folder before recording approval gates.");
      return undefined;
    }

    setIsBusy(true);
    try {
      const result = (await window.turboforge?.recordApproval(
        workspace.rootPath,
        gate,
        status,
        status === "approved" ? `User approved ${gate}.` : `User rejected ${gate} and requested changes.`
      )) as RecordApprovalResult | undefined;
      if (!result) {
        appendLog("Electron bridge is not available.");
        return undefined;
      }

      setWorkspace(result.workspace);
      appendLog(`${status === "approved" ? "Approved" : "Rejected"} ${gate}. Record: ${result.approvalPath}`);
      await refreshWorkspace();
      return result;
    } catch (error) {
      appendLog(error instanceof Error ? error.message : "Approval gate update failed.");
      return undefined;
    } finally {
      setIsBusy(false);
    }
  }

  async function refreshWorkspace(): Promise<void> {
    if (!workspace) {
      return;
    }

    const refreshed = (await window.turboforge?.refreshWorkspace(workspace.rootPath)) as ProjectWorkspace | undefined;
    if (refreshed) {
      setWorkspace(refreshed);
      appendLog(`Refreshed file tree for ${refreshed.rootPath}`);
    }
  }

  async function connectGitRepository(): Promise<void> {
    if (!workspace) {
      appendLog("Choose a project folder before connecting Git.");
      return;
    }

    const remoteUrl = window.prompt("Git remote URL for origin. Leave blank to initialize a local repository only.", "");
    if (remoteUrl === null) {
      return;
    }

    setIsBusy(true);
    setScreen("output");
    try {
      const result = (await window.turboforge?.connectGitRepository(workspace.rootPath, remoteUrl)) as GitConnectResult | undefined;
      if (!result) {
        appendLog("Electron bridge is not available.");
        return;
      }

      appendLog(
        [
          result.initialized ? "Initialized Git repository." : "Git repository already exists.",
          result.remoteConfigured ? "Configured origin remote." : "No remote configured.",
          formatGitRepositoryState(result)
        ].join("\n")
      );
      await refreshWorkspace();
    } catch (error) {
      appendLog(error instanceof Error ? error.message : "Git repository connection failed.");
    } finally {
      setIsBusy(false);
    }
  }

  async function showGitStatus(): Promise<void> {
    if (!workspace) {
      appendLog("Choose a project folder before checking Git status.");
      return;
    }

    setIsBusy(true);
    setScreen("output");
    try {
      const result = (await window.turboforge?.getGitStatus(workspace.rootPath)) as GitRepositoryState | undefined;
      if (!result) {
        appendLog("Electron bridge is not available.");
        return;
      }

      appendLog(`Git status\n${formatGitRepositoryState(result)}`);
    } catch (error) {
      appendLog(error instanceof Error ? error.message : "Git status failed.");
    } finally {
      setIsBusy(false);
    }
  }

  async function commitGitChanges(): Promise<void> {
    if (!workspace) {
      appendLog("Choose a project folder before committing Git changes.");
      return;
    }

    const message = window.prompt("Commit message for all current workspace changes.", "Update project files");
    if (message === null) {
      return;
    }

    if (!message.trim()) {
      appendLog("A commit message is required.");
      return;
    }

    setIsBusy(true);
    setScreen("output");
    try {
      const result = (await window.turboforge?.commitGitChanges(workspace.rootPath, message)) as GitOperationResult | undefined;
      if (!result) {
        appendLog("Electron bridge is not available.");
        return;
      }

      appendLog(formatGitOperationResult("Git commit", result));
      await refreshWorkspace();
    } catch (error) {
      appendLog(error instanceof Error ? error.message : "Git commit failed.");
    } finally {
      setIsBusy(false);
    }
  }

  async function pushGitRepository(): Promise<void> {
    if (!workspace) {
      appendLog("Choose a project folder before pushing Git changes.");
      return;
    }

    setIsBusy(true);
    setScreen("output");
    try {
      const result = (await window.turboforge?.pushGitRepository(workspace.rootPath)) as GitOperationResult | undefined;
      if (!result) {
        appendLog("Electron bridge is not available.");
        return;
      }

      appendLog(formatGitOperationResult("Git push", result));
    } catch (error) {
      appendLog(error instanceof Error ? error.message : "Git push failed.");
    } finally {
      setIsBusy(false);
    }
  }

  async function pullGitRepository(): Promise<void> {
    if (!workspace) {
      appendLog("Choose a project folder before pulling Git changes.");
      return;
    }

    setIsBusy(true);
    setScreen("output");
    try {
      const result = (await window.turboforge?.pullGitRepository(workspace.rootPath)) as GitOperationResult | undefined;
      if (!result) {
        appendLog("Electron bridge is not available.");
        return;
      }

      appendLog(formatGitOperationResult("Git pull", result));
      await refreshWorkspace();
    } catch (error) {
      appendLog(error instanceof Error ? error.message : "Git pull failed.");
    } finally {
      setIsBusy(false);
    }
  }

  async function loadFilePreview(node: FileTreeNode): Promise<void> {
    if (!workspace || node.type !== "file") {
      return;
    }

    setSelectedFile(node);
    setFilePreview(null);
    setFilePreviewError("");
    setScreen("files");

    try {
      const preview = (await window.turboforge?.previewWorkspaceFile(workspace.rootPath, node.path)) as
        | WorkspaceFilePreview
        | undefined;
      if (preview) {
        setFilePreview(preview);
      } else {
        setFilePreviewError("Electron bridge is not available.");
      }
    } catch (error) {
      setFilePreviewError(error instanceof Error ? error.message : "File preview failed.");
    }
  }

  function openFileTreeMenu(event: MouseEvent<HTMLElement>): void {
    event.preventDefault();
    setFileMenu({ x: event.clientX, y: event.clientY });
  }

  async function testSolidWorksConnection(): Promise<void> {
    setIsBusy(true);
    setScreen("output");
    try {
      const run = await window.turboforge?.testSolidWorksConnection();
      if (!run) {
        appendLog("Electron bridge is not available.");
        return;
      }

      appendLog(run.stdout || "SolidWorks connection test finished without stdout.");
      if (run.stderr) {
        appendLog(run.stderr);
      }
    } catch (error) {
      appendLog(error instanceof Error ? error.message : "SolidWorks connection test failed.");
    } finally {
      setIsBusy(false);
    }
  }

  async function applyPrompt(): Promise<void> {
    if ((!chatInput.trim() && chatAttachments.length === 0) || !activeChat) {
      return;
    }

    const existingRunId = activeAiRunIdRef.current;
    if (existingRunId) {
      await window.turboforge?.cancelAgentRun(existingRunId);
      appendLog("Agent interjection received. Restarting the agent with the latest message.");
    }

    const prompt = chatInput.trim() || "Please inspect the attached screenshot.";
    const attachments = chatAttachments;
    const runId = makeId("ai_run");
    const userMessage = makeMessage("user", prompt, attachments);
    const messagesWithUser = [...activeChat.messages, userMessage];
    const title = activeChat.messages.some((message) => message.role === "user")
      ? activeChat.title
      : prompt.slice(0, 42) || activeChat.title;
    const approvalIntent = detectConversationalApproval(prompt);

    setChatInput("");
    setChatAttachments([]);

    if (approvalIntent) {
      const existingRunId = activeAiRunIdRef.current;
      if (existingRunId) {
        await window.turboforge?.cancelAgentRun(existingRunId);
        activeAiRunIdRef.current = null;
        setActiveAiRunId(null);
      }

      await updateActiveChat(messagesWithUser, title);
      const result = await recordApprovalGate(approvalIntent.gate, approvalIntent.status);
      const response = result
        ? `${approvalIntent.status === "approved" ? "Approved" : "Rejected"} ${approvalIntent.label}. I saved the approval artifact and updated the manifest.`
        : `I could not record ${approvalIntent.label}. Choose or initialize a project folder first, then repeat the approval.`;
      await updateActiveChat([...messagesWithUser, makeMessage("agent", response)], title);
      setScreen("files");
      return;
    }

    setIsBusy(true);
    setActiveAiRunId(runId);
    activeAiRunIdRef.current = runId;
    setAgentProgress(["Starting TurboForge agent run."]);
    await updateActiveChat(messagesWithUser, title);

    try {
      const archivedContext = sortedChats.filter((chat) => chat.id !== activeChat.id);
      const result = (await window.turboforge?.runAgent({
        runId,
        prompt,
        workspace,
        designContext: agentDesignContext,
        contextMessages: messagesWithUser,
        archivedChats: archivedContext,
        attachments,
        selectedFileRelativePath: selectedFile?.path
      })) as AgentRunResult | undefined;

      if (activeAiRunIdRef.current !== runId) {
        return;
      }

      if (!result) {
        await updateActiveChat([...messagesWithUser, makeMessage("agent", "Electron bridge is not available.")], title);
        appendLog("Electron bridge is not available.");
        return;
      }

      setAgentProgress((entries) => [...entries, "Agent run finished."].slice(-8));
      await updateActiveChat([...messagesWithUser, makeMessage("agent", result.message)], title);
      appendLog(result.status === "succeeded" ? "Agent run finished." : `Agent run ${result.status}.`);
      result.filesWritten.forEach((filePath) => appendLog(`Updated artifact: ${filePath}`));
      result.warnings.forEach((warning) => appendLog(`Agent warning: ${warning}`));
      result.errors.forEach((error) => appendLog(`Agent error: ${error}`));
      if (result.filesWritten.length > 0) {
        await refreshWorkspace();
      }
      setScreen("files");
    } catch (error) {
      if (error instanceof Error && error.message.includes("cancelled")) {
        return;
      }

      const message = error instanceof Error ? error.message : "Prompt interpretation failed.";
      await updateActiveChat([...messagesWithUser, makeMessage("agent", message)], title);
      appendLog(message);
    } finally {
      if (activeAiRunIdRef.current === runId) {
        activeAiRunIdRef.current = null;
        setActiveAiRunId(null);
        setIsBusy(false);
      }
    }
  }

  async function buildModel(): Promise<void> {
    if (!validation.valid) {
      appendLog("Build blocked because the current design request is invalid.");
      validation.errors.forEach((error) => appendLog(`Validation error: ${error}`));
      setScreen("output");
      return;
    }

    setIsBusy(true);
    setScreen("output");
    try {
      appendLog("Running preserved legacy SolidWorks rotor driver path.");
      await saveRequest();
      const run = await window.turboforge?.runDriver();
      if (!run) {
        appendLog("Electron bridge is not available.");
        return;
      }

      appendLog(run.stdout || "Driver finished without stdout.");
      if (run.stderr) {
        appendLog(run.stderr);
      }

      const resultJson = await window.turboforge?.loadResult();
      const parsedResult = parseJsonResult(resultJson ?? null);
      setResult(parsedResult);
      if (parsedResult?.cad_learning_notes) {
        appendLog(`CAD learning notes: ${parsedResult.cad_learning_notes}`);
        await refreshWorkspace();
      }
    } catch (error) {
      appendLog(error instanceof Error ? error.message : "Build failed.");
    } finally {
      setIsBusy(false);
    }
  }

  async function refreshAnalysisJobs(): Promise<void> {
    const loadedJobs = (await window.turboforge?.listAnalysisJobs()) as AnalysisJob[] | undefined;
    if (Array.isArray(loadedJobs)) {
      setAnalysisJobs(loadedJobs);
      if (analysisJob) {
        setAnalysisJob(loadedJobs.find((job) => job.id === analysisJob.id) ?? analysisJob);
      }
    }
  }

  function buildGeometryManifest(): GeometryManifest {
    return {
      projectName: request.project_name,
      units: request.units,
      nativePart: result?.native_part ?? result?.rotor_part,
      parasolid: result?.parasolid,
      sourceBuildResultPath: "project/current/build_result.json",
      generatedAt: new Date().toISOString(),
      derived: validation.derived
    };
  }

  function buildHardwareProfile(plugin: AnalysisPlugin): Partial<SolverHardwareProfile> {
    const requestedMode = analysisForm.hardwareMode;
    const mode = plugin.supportedHardwareModes.includes(requestedMode) ? requestedMode : plugin.defaultHardwareMode;

    return {
      mode,
      cpuThreads: analysisForm.cpuThreads,
      mpiRanks: analysisForm.mpiRanks,
      gpuDevice: analysisForm.gpuDevice,
      memoryLimitGb: analysisForm.memoryLimitGb
    };
  }

  function buildConfigOverrides(domain: AnalysisDomain): Partial<AnalysisConfig> {
    if (domain === "fea") {
      return {
        material: {
          name: analysisForm.materialName
        },
        mesh: {
          elementSizeMm: analysisForm.meshElementSizeMm
        }
      } as Partial<FeaAnalysisConfig> as Partial<AnalysisConfig>;
    }

    if (domain === "cfd") {
      return {
        mesh: {
          targetCellSizeMm: analysisForm.meshElementSizeMm
        }
      } as Partial<CfdAnalysisConfig> as Partial<AnalysisConfig>;
    }

    return {
      materials: [
        {
          name: analysisForm.materialName,
          isotope: "Fe56",
          atomFraction: 1,
          densityGPerCm3: 7.87
        }
      ]
    } as Partial<NeutronAnalysisConfig> as Partial<AnalysisConfig>;
  }

  async function createAndRunAnalysisJob(plugin: AnalysisPlugin): Promise<void> {
    if (!geometryAvailable) {
      appendLog("Analysis requires a successful CAD build with a Parasolid or native part output.");
      setScreen("output");
      return;
    }

    setIsBusy(true);
    setScreen("analysis");
    try {
      const created = (await window.turboforge?.createAnalysisJob(plugin.id, buildGeometryManifest(), {
        hardware: buildHardwareProfile(plugin),
        solverExecutable: analysisForm.solverExecutable.trim() || undefined,
        config: buildConfigOverrides(plugin.domain)
      })) as AnalysisJob | undefined;

      if (!created) {
        appendLog("Electron bridge is not available.");
        return;
      }

      setAnalysisJob(created);
      appendLog(`Created ${plugin.name} job ${created.id}.`);

      const run = (await window.turboforge?.runAnalysisJob(created.id)) as
        | { exitCode: number | null; stdout: string; stderr: string; job: AnalysisJob }
        | undefined;

      if (!run) {
        appendLog("Electron bridge is not available.");
        return;
      }

      setAnalysisJob(run.job);
      appendLog(run.stdout || `${plugin.name} finished without stdout.`);
      if (run.stderr) {
        appendLog(run.stderr);
      }
      await refreshAnalysisJobs();
    } catch (error) {
      appendLog(error instanceof Error ? error.message : "Analysis job failed.");
    } finally {
      setIsBusy(false);
    }
  }

  async function cancelSelectedAnalysisJob(): Promise<void> {
    if (!analysisJob) {
      return;
    }

    const cancelled = await window.turboforge?.cancelAnalysisJob(analysisJob.id);
    if (isAnalysisJob(cancelled)) {
      setAnalysisJob(cancelled);
      await refreshAnalysisJobs();
      appendLog(`Cancelled analysis job ${cancelled.id}.`);
    }
  }

  return (
    <main className={isAgentPanelOpen ? "shell" : "shell agent-panel-collapsed"}>
      <aside className="agent-rail">
        <header className="agent-rail-header">
          <strong>Agents</strong>
          <button aria-label="Pop in a new agent window" onClick={startNewChat} title="Pop in a new agent window">
            <Plus aria-hidden="true" size={16} />
          </button>
        </header>
        <nav className="chat-history" aria-label="Multi-agent windows">
          {sortedChats.map((chat) => (
            <button
              aria-label={`Open agent chat ${chat.title}`}
              className={chat.id === activeChat?.id ? "active chat-history-item" : "chat-history-item"}
              key={chat.id}
              onClick={() => {
                setActiveChatId(chat.id);
                setIsAgentPanelOpen(true);
              }}
              onContextMenu={(event) => openChatMenu(event, chat.id)}
              title={`Open agent chat: ${chat.title}. Right-click to delete this agent.`}
            >
              <span className="chat-tree-icon">
                {chat.id === activeChat?.id ? <ChevronsRight aria-hidden="true" size={10} /> : null}
              </span>
              <span className="chat-tree-title">{chat.title}</span>
            </button>
          ))}
        </nav>
        {chatMenu && (
          <div className="file-tree-menu chat-tree-menu" style={{ left: chatMenu.x, top: chatMenu.y }}>
            <button
              aria-label="Delete agent chat"
              title="Delete agent chat"
              onClick={(event) => {
                event.stopPropagation();
                void deleteChat(chatMenu.chatId);
              }}
            >
              <X aria-hidden="true" size={16} />
            </button>
          </div>
        )}
      </aside>

      {isAgentPanelOpen && (
        <aside className="agent-popin chat-pane">
          <header className="chat-header">
            <div>
              <h1>{activeChat?.title ?? "Agent"}</h1>
              <p>Pop-in multi-agent chat with project memory.</p>
            </div>
            <button aria-label="Close agent window" onClick={() => setIsAgentPanelOpen(false)} title="Close agent window">
              <X aria-hidden="true" size={16} />
            </button>
          </header>

          <section className="chat-main" aria-label="Agent chat window">
            <div className="messages">
              {activeChat?.messages.map((message) => (
                <article className={`message ${message.role}`} key={message.id}>
                  <strong>{message.role === "user" ? "You" : message.role === "agent" ? "Agent" : "System"}</strong>
                  {message.attachments?.length ? (
                    <div className="message-attachments">
                      {message.attachments.map((attachment) => (
                        <img key={attachment.id} src={attachment.dataUrl} alt={attachment.name} />
                      ))}
                    </div>
                  ) : null}
                  <p>{message.content}</p>
                </article>
              ))}
              {activeAiRunId && agentProgress.length > 0 && (
                <article className="message agent agent-progress">
                  <strong>Agent progress</strong>
                  {agentProgress.map((entry, index) => (
                    <p key={`${entry}-${index}`}>{entry}</p>
                  ))}
                </article>
              )}
            </div>
            <div className="chat-composer">
              <div className="agent-context-controls">
                <label>
                  Designing
                  <select value={designTarget} onChange={(event) => setDesignTarget(event.target.value as DesignTargetId)}>
                    {designTargetOptions.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Workflow
                  <select value={workflowMode} onChange={(event) => setWorkflowMode(event.target.value as AgentWorkflowMode)}>
                    {workflowModes.map((mode) => (
                      <option key={mode.id} value={mode.id}>
                        {mode.label}
                      </option>
                    ))}
                  </select>
                </label>
                {designTarget === "custom" && (
                  <label>
                    Custom target
                    <input
                      value={customDesignTarget}
                      onChange={(event) => setCustomDesignTarget(event.target.value)}
                      placeholder="What is the agent building?"
                    />
                  </label>
                )}
              </div>
              <div className="chat-prompt-row">
                <textarea
                  value={chatInput}
                  onChange={(event) => setChatInput(event.target.value)}
                  onPaste={handleChatPaste}
                  onDrop={handleChatDrop}
                  onDragOver={handleChatDragOver}
                  onKeyDown={handleChatKeyDown}
                  placeholder={
                    activeAiRunId
                      ? "Add context or paste a screenshot to restart the current agent run."
                      : "Develop the specification, calculations, or model instructions for this design. Paste screenshots here."
                  }
                />
                <button
                  aria-label={activeAiRunId ? "Add context" : "Send to agent"}
                  disabled={!chatInput.trim() && chatAttachments.length === 0}
                  onClick={applyPrompt}
                  title={activeAiRunId ? "Add context" : "Send to agent"}
                >
                  <Send aria-hidden="true" size={18} />
                </button>
              </div>
              {chatAttachments.length > 0 && (
                <div className="composer-attachments">
                  {chatAttachments.map((attachment) => (
                    <div className="composer-attachment" key={attachment.id}>
                      <img src={attachment.dataUrl} alt={attachment.name} />
                      <button
                        aria-label="Remove attachment"
                        onClick={() => removeChatAttachment(attachment.id)}
                        title="Remove attachment"
                      >
                        <X aria-hidden="true" size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </aside>
      )}

      <section className="content">
        <nav className="workspace-nav">
          <button
            aria-label="Artifact viewer"
            className={screen === "files" ? "active" : ""}
            onClick={() => setScreen("files")}
            title="Artifact viewer"
          >
            <FileText aria-hidden="true" size={18} />
          </button>
          <button
            aria-label="Setup"
            className={screen === "dashboard" ? "active" : ""}
            onClick={() => setScreen("dashboard")}
            title="Setup"
          >
            <Settings aria-hidden="true" size={18} />
          </button>
          <button
            aria-label="Analysis"
            className={screen === "analysis" ? "active" : ""}
            onClick={() => setScreen("analysis")}
            title="Analysis"
          >
            <Sigma aria-hidden="true" size={18} />
          </button>
          <button
            aria-label="Output log"
            className={screen === "output" ? "active" : ""}
            onClick={() => setScreen("output")}
            title="Output log"
          >
            <Terminal aria-hidden="true" size={18} />
          </button>
        </nav>
        {screen === "dashboard" && (
          <section className="panel">
            <h2>Project Dashboard</h2>
            <div className="grid two">
              <label>
                Project name
                <input
                  value={request.project_name}
                  onChange={(event) => setRequest({ ...request, project_name: event.target.value })}
                />
              </label>
              <label>
                Output directory
                <input
                  value={request.solidworks.output_directory}
                  onChange={(event) =>
                    setRequest({
                      ...request,
                      solidworks: { ...request.solidworks, output_directory: event.target.value }
                    })
                  }
                />
              </label>
            </div>
            <div className="status-card">
              <strong>Phase 1 focus:</strong> AI-driven design foundation and approval gates
              <br />
              <strong>Project folder:</strong> {workspace?.rootPath ?? "No project folder selected"}
              <br />
              <strong>Legacy SolidWorks output folder:</strong> {outputFolder}
            </div>
            <div className="actions">
              <button aria-label="Choose project folder" onClick={chooseWorkspace} title="Choose project folder">
                <FolderOpen aria-hidden="true" size={18} />
              </button>
              <button
                aria-label="Initialize Phase 1 design flow"
                disabled={isBusy || !workspace}
                onClick={initializeDesignFoundation}
                title="Initialize Phase 1 design flow"
              >
                <WandSparkles aria-hidden="true" size={18} />
              </button>
              <button aria-label="Save request" onClick={saveRequest} title="Save request">
                <Save aria-hidden="true" size={18} />
              </button>
              <button
                aria-label="Test SolidWorks connection"
                disabled={isBusy}
                onClick={testSolidWorksConnection}
                title="Test SolidWorks connection"
              >
                <Unplug aria-hidden="true" size={18} />
              </button>
              <button aria-label="Legacy rotor driver test" disabled={isBusy} onClick={buildModel} title="Legacy rotor driver test">
                <Play aria-hidden="true" size={18} />
              </button>
              <button
                aria-label="Open output folder"
                onClick={() => void window.turboforge?.openOutputFolder(outputFolder)}
                title="Open output folder"
              >
                <ExternalLink aria-hidden="true" size={18} />
              </button>
            </div>
          </section>
        )}

        {screen === "files" && (
          <section className="file-workspace">
            <FilePreviewPanel
              error={filePreviewError}
              preview={filePreview}
              selectedFile={selectedFile}
              onOpenPath={(filePath) => void window.turboforge?.openOutputFolder(filePath)}
            />
          </section>
        )}

        {screen === "analysis" && (
          <section className="panel">
            <h2>Modeling Plugins</h2>
            <div className="status-card">
              <strong>Geometry source:</strong>{" "}
              {geometryAvailable ? result?.parasolid ?? result?.native_part ?? result?.rotor_part : "Build the rotor first"}
              <br />
              <strong>Plugin state:</strong> scaffold mode creates job folders and solver input artifacts; real solver execution is next.
            </div>

            <div className="plugin-grid">
              {analysisPlugins.map((plugin) => (
                <article className={plugin.id === selectedAnalysisPlugin?.id ? "plugin-card active" : "plugin-card"} key={plugin.id}>
                  <header>
                    <h3>{plugin.name}</h3>
                    <span>{plugin.domain.toUpperCase()}</span>
                  </header>
                  <p>{plugin.description}</p>
                  <small>
                    Solver: {plugin.solverName}
                    <br />
                    Hardware: {plugin.supportedHardwareModes.map(formatHardwareMode).join(", ")}
                  </small>
                  <button
                    aria-label={`Select ${plugin.name}`}
                    onClick={() => {
                      setSelectedPluginId(plugin.id);
                      setAnalysisForm((current) => ({ ...current, hardwareMode: plugin.defaultHardwareMode }));
                    }}
                    title={`Select ${plugin.name}`}
                  >
                    <Check aria-hidden="true" size={18} />
                  </button>
                </article>
              ))}
            </div>

            {selectedAnalysisPlugin && (
              <section className="status-card">
                <h3>Run {selectedAnalysisPlugin.name}</h3>
                <div className="grid three">
                  <label>
                    Solver executable path
                    <input
                      placeholder={`${selectedAnalysisPlugin.solverName} path, optional in scaffold mode`}
                      value={analysisForm.solverExecutable}
                      onChange={(event) => setAnalysisForm({ ...analysisForm, solverExecutable: event.target.value })}
                    />
                  </label>
                  <label>
                    Hardware mode
                    <select
                      value={analysisForm.hardwareMode}
                      onChange={(event) =>
                        setAnalysisForm({ ...analysisForm, hardwareMode: event.target.value as AnalysisHardwareMode })
                      }
                    >
                      {analysisHardwareModes.map((mode) => (
                        <option disabled={!selectedAnalysisPlugin.supportedHardwareModes.includes(mode)} key={mode} value={mode}>
                          {formatHardwareMode(mode)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Mesh size mm
                    <input
                      min={0.1}
                      type="number"
                      value={analysisForm.meshElementSizeMm}
                      onChange={(event) =>
                        setAnalysisForm({ ...analysisForm, meshElementSizeMm: Number(event.target.value) || 1 })
                      }
                    />
                  </label>
                  <label>
                    CPU threads
                    <input
                      min={1}
                      type="number"
                      value={analysisForm.cpuThreads}
                      onChange={(event) => setAnalysisForm({ ...analysisForm, cpuThreads: Number(event.target.value) || 1 })}
                    />
                  </label>
                  <label>
                    MPI ranks
                    <input
                      min={1}
                      type="number"
                      value={analysisForm.mpiRanks}
                      onChange={(event) => setAnalysisForm({ ...analysisForm, mpiRanks: Number(event.target.value) || 1 })}
                    />
                  </label>
                  <label>
                    GPU device
                    <input
                      min={0}
                      type="number"
                      value={analysisForm.gpuDevice}
                      onChange={(event) => setAnalysisForm({ ...analysisForm, gpuDevice: Number(event.target.value) || 0 })}
                    />
                  </label>
                  <label>
                    Memory limit GB
                    <input
                      min={1}
                      type="number"
                      value={analysisForm.memoryLimitGb}
                      onChange={(event) => setAnalysisForm({ ...analysisForm, memoryLimitGb: Number(event.target.value) || 1 })}
                    />
                  </label>
                  <label>
                    Material name
                    <input
                      value={analysisForm.materialName}
                      onChange={(event) => setAnalysisForm({ ...analysisForm, materialName: event.target.value })}
                    />
                  </label>
                </div>
                <div className="actions">
                  <button
                    aria-label={`Create and run ${selectedAnalysisPlugin.name}`}
                    disabled={isBusy || !geometryAvailable}
                    onClick={() => void createAndRunAnalysisJob(selectedAnalysisPlugin)}
                    title={`Create and run ${selectedAnalysisPlugin.name}`}
                  >
                    <Play aria-hidden="true" size={18} />
                  </button>
                  <button
                    aria-label="Cancel selected analysis job"
                    disabled={!analysisJob || analysisJob.status !== "running"}
                    onClick={cancelSelectedAnalysisJob}
                    title="Cancel selected analysis job"
                  >
                    <Square aria-hidden="true" size={18} />
                  </button>
                  <button aria-label="Refresh analysis jobs" onClick={refreshAnalysisJobs} title="Refresh analysis jobs">
                    <RefreshCw aria-hidden="true" size={18} />
                  </button>
                </div>
              </section>
            )}

            <section className="grid two">
              <div className="status-card">
                <h3>Analysis Jobs</h3>
                <div className="job-list">
                  {analysisJobs.length === 0 && <p>No analysis jobs yet.</p>}
                  {analysisJobs.map((job) => (
                    <button
                      aria-label={`Select analysis job ${job.id}`}
                      className={job.id === analysisJob?.id ? "active job-item" : "job-item"}
                      key={job.id}
                      onClick={() => setAnalysisJob(job)}
                      title={`Select analysis job ${job.id}`}
                    >
                      <span>{job.id}</span>
                      <small>
                        {job.domain.toUpperCase()} - {job.status}
                      </small>
                    </button>
                  ))}
                </div>
              </div>

              <div className="status-card">
                <h3>Selected Result</h3>
                {analysisJob ? <AnalysisResultPanel job={analysisJob} /> : <p>Select or run an analysis job.</p>}
              </div>
            </section>
          </section>
        )}

        {screen === "output" && (
          <section className="panel">
            <h2>Build Output</h2>
            {result ? (
              <div className={result.success ? "result success" : "result failure"}>
                <strong>{result.success ? "Build succeeded" : "Build failed"}</strong>
                {result.native_part && <p>Native part: {result.native_part}</p>}
                {result.rotor_part && <p>Rotor part: {result.rotor_part}</p>}
                {result.blade_part && <p>Blade part: {result.blade_part}</p>}
                {result.assembly && <p>Assembly: {result.assembly}</p>}
                {result.parasolid && <p>Parasolid: {result.parasolid}</p>}
                {result.stl && <p>STL: {result.stl}</p>}
                {result.design_justification && <p>Design justification: {result.design_justification}</p>}
                {result.cad_learning_notes && <p>CAD learning notes: {result.cad_learning_notes}</p>}
                {result.warnings.map((warning) => (
                  <p key={warning}>Warning: {warning}</p>
                ))}
                {result.errors.map((error) => (
                  <p key={error}>Error: {error}</p>
                ))}
              </div>
            ) : (
              <p>No build result yet.</p>
            )}
            <h3>Error Log</h3>
            <pre className="log">{log.join("\n\n")}</pre>
          </section>
        )}
      </section>

      <aside className="project-tree-rail file-explorer-panel">
        <div className="file-explorer-header">
          <div>
            <strong>
              {workspace
                ? (workspace.rootPath.split(/[\\/]/)[workspace.rootPath.split(/[\\/]/).length - 1] ?? workspace.rootPath).toUpperCase()
                : "NO FOLDER"}
            </strong>
            <span>{workspace ? "Right-click for actions" : "Right-click to choose folder"}</span>
          </div>
          <div className="file-explorer-actions" aria-label="Git actions">
            <button
              aria-label="Connect Git repository"
              disabled={!workspace || isBusy}
              onClick={() => void connectGitRepository()}
              title="Connect Git repository"
            >
              <GitBranch aria-hidden="true" size={13} />
              <span>Connect</span>
            </button>
            <button aria-label="Git status" disabled={!workspace || isBusy} onClick={() => void showGitStatus()} title="Git status">
              <RefreshCw aria-hidden="true" size={13} />
              <span>Status</span>
            </button>
            <button
              aria-label="Commit Git changes"
              disabled={!workspace || isBusy}
              onClick={() => void commitGitChanges()}
              title="Commit Git changes"
            >
              <Save aria-hidden="true" size={13} />
              <span>Commit</span>
            </button>
            <button aria-label="Pull Git changes" disabled={!workspace || isBusy} onClick={() => void pullGitRepository()} title="Pull Git changes">
              <RefreshCw aria-hidden="true" size={13} />
              <span>Pull</span>
            </button>
            <button aria-label="Push Git changes" disabled={!workspace || isBusy} onClick={() => void pushGitRepository()} title="Push Git changes">
              <ExternalLink aria-hidden="true" size={13} />
              <span>Push</span>
            </button>
          </div>
        </div>
        <section className="file-tree-window" onClick={() => setFileMenu(null)} onContextMenu={openFileTreeMenu}>
          {workspace ? (
            <FileTree
              expandedPaths={expandedFileTreePaths}
              nodes={workspace.tree}
              onSelectFile={(node) => void loadFilePreview(node)}
              onToggleDirectory={toggleFileTreeDirectory}
              selectedPath={selectedFile?.path}
            />
          ) : (
            <p>No folder selected yet.</p>
          )}
          {fileMenu && (
            <div className="file-tree-menu" style={{ left: fileMenu.x, top: fileMenu.y }}>
              <button
                aria-label="Choose project folder"
                onClick={(event) => {
                  event.stopPropagation();
                  setFileMenu(null);
                  void chooseWorkspace();
                }}
                title="Choose project folder"
              >
                <FolderOpen aria-hidden="true" size={16} />
                <span>Choose folder</span>
              </button>
              <button
                aria-label="Refresh file tree"
                disabled={!workspace}
                onClick={(event) => {
                  event.stopPropagation();
                  setFileMenu(null);
                  void refreshWorkspace();
                }}
                title="Refresh file tree"
              >
                <RefreshCw aria-hidden="true" size={16} />
                <span>Refresh tree</span>
              </button>
              <button
                aria-label="Open project folder"
                disabled={!workspace}
                onClick={(event) => {
                  event.stopPropagation();
                  setFileMenu(null);
                  if (workspace) {
                    void window.turboforge?.openOutputFolder(workspace.rootPath);
                  }
                }}
                title="Open project folder"
              >
                <ExternalLink aria-hidden="true" size={16} />
                <span>Open folder</span>
              </button>
              <button
                aria-label="Connect Git repository"
                disabled={!workspace || isBusy}
                onClick={(event) => {
                  event.stopPropagation();
                  setFileMenu(null);
                  void connectGitRepository();
                }}
                title="Connect Git repository"
              >
                <GitBranch aria-hidden="true" size={16} />
                <span>Connect Git</span>
              </button>
              <button
                aria-label="Git status"
                disabled={!workspace || isBusy}
                onClick={(event) => {
                  event.stopPropagation();
                  setFileMenu(null);
                  void showGitStatus();
                }}
                title="Git status"
              >
                <RefreshCw aria-hidden="true" size={16} />
                <span>Git status</span>
              </button>
              <button
                aria-label="Commit Git changes"
                disabled={!workspace || isBusy}
                onClick={(event) => {
                  event.stopPropagation();
                  setFileMenu(null);
                  void commitGitChanges();
                }}
                title="Commit Git changes"
              >
                <Save aria-hidden="true" size={16} />
                <span>Commit changes</span>
              </button>
              <button
                aria-label="Pull Git changes"
                disabled={!workspace || isBusy}
                onClick={(event) => {
                  event.stopPropagation();
                  setFileMenu(null);
                  void pullGitRepository();
                }}
                title="Pull Git changes"
              >
                <RefreshCw aria-hidden="true" size={16} />
                <span>Pull changes</span>
              </button>
              <button
                aria-label="Push Git changes"
                disabled={!workspace || isBusy}
                onClick={(event) => {
                  event.stopPropagation();
                  setFileMenu(null);
                  void pushGitRepository();
                }}
                title="Push Git changes"
              >
                <ExternalLink aria-hidden="true" size={16} />
                <span>Push changes</span>
              </button>
            </div>
          )}
        </section>
      </aside>
    </main>
  );
}

function AnalysisResultPanel({ job }: { job: AnalysisJob }): JSX.Element {
  const result = job.result;

  if (!result) {
    return (
      <div>
        <p>Status: {job.status}</p>
        <p>Request: {job.requestPath}</p>
      </div>
    );
  }

  return (
    <div className={result.success ? "result success" : "result failure"}>
      <strong>
        {job.domain.toUpperCase()} {result.status}
      </strong>
      <p>Request: {job.requestPath}</p>
      <p>Result: {job.resultPath}</p>
      {result.logs.stdout && <p>Stdout: {result.logs.stdout}</p>}
      {result.logs.stderr && <p>Stderr: {result.logs.stderr}</p>}
      {result.warnings.map((warning) => (
        <p key={warning}>Warning: {warning}</p>
      ))}
      {result.errors.map((error) => (
        <p key={error}>Error: {error}</p>
      ))}
      {result.artifacts.length > 0 && (
        <div>
          <h4>Artifacts</h4>
          {result.artifacts.map((artifact) => (
            <p key={`${artifact.type}-${artifact.path}`}>
              {artifact.label} ({artifact.type}): {artifact.path}
            </p>
          ))}
        </div>
      )}
      {Object.keys(result.metrics).length > 0 && (
        <div>
          <h4>Metrics</h4>
          {Object.entries(result.metrics).map(([key, value]) => (
            <p key={key}>
              {key}: {String(value)}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

function FilePreviewPanel({
  error,
  preview,
  selectedFile,
  onOpenPath
}: {
  error: string;
  preview: WorkspaceFilePreview | null;
  selectedFile: FileTreeNode | null;
  onOpenPath: (filePath: string) => void;
}): JSX.Element {
  if (error) {
    return (
      <section className="file-preview-panel">
        <h2>Preview</h2>
        <p className="preview-error">{error}</p>
      </section>
    );
  }

  if (!selectedFile) {
    return (
      <section className="file-preview-panel empty">
        <h2>Preview</h2>
        <p>Select a specification, calculation report, CAD artifact, or analysis file from the project tree.</p>
      </section>
    );
  }

  if (!preview) {
    return (
      <section className="file-preview-panel">
        <h2>{selectedFile.name}</h2>
        <p>Loading preview...</p>
      </section>
    );
  }

  const isReadable = preview.kind === "markdown" || preview.kind === "text";

  return (
    <section className="file-preview-panel">
      <header className="file-preview-header">
        <div>
          <h2>{preview.name}</h2>
          <p>
            {preview.relativePath} - {formatBytes(preview.sizeBytes)}
          </p>
        </div>
        <button aria-label="Open selected file" onClick={() => onOpenPath(preview.path)} title="Open selected file">
          <ExternalLink aria-hidden="true" size={18} />
        </button>
      </header>
      {isReadable ? (
        <pre className={preview.kind === "markdown" ? "markdown-preview" : "text-preview"}>{preview.content}</pre>
      ) : (
        <div className="binary-preview">
          <strong>{preview.kind === "too_large" ? "Preview too large" : "Native artifact"}</strong>
          <p>{preview.message}</p>
        </div>
      )}
    </section>
  );
}

function formatBytes(sizeBytes: number): string {
  if (sizeBytes < 1024) {
    return `${sizeBytes} B`;
  }

  if (sizeBytes < 1024 * 1024) {
    return `${(sizeBytes / 1024).toFixed(1)} KB`;
  }

  return `${(sizeBytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatWorkflowLabel(mode: AgentWorkflowMode): string {
  return mode
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatHardwareMode(mode: AnalysisHardwareMode): string {
  return mode
    .split("_")
    .map((part) => part.toUpperCase())
    .join(" ");
}

function FileTree({
  expandedPaths,
  nodes,
  onToggleDirectory,
  onSelectFile,
  selectedPath
}: {
  expandedPaths: ReadonlySet<string>;
  nodes: FileTreeNode[];
  onToggleDirectory: (node: FileTreeNode) => void;
  onSelectFile: (node: FileTreeNode) => void;
  selectedPath?: string;
}): JSX.Element {
  return (
    <ul className="file-tree">
      {nodes.map((node) => {
        const isDirectory = node.type === "directory";
        const hasChildren = Boolean(node.children?.length);
        const isExpanded = isDirectory && expandedPaths.has(node.path);

        return (
          <li key={node.path}>
            <button
              aria-expanded={isDirectory && hasChildren ? isExpanded : undefined}
              aria-label={isDirectory ? `${isExpanded ? "Collapse" : "Expand"} folder ${node.name}` : `Open file ${node.name}`}
              className={[
                "file-node",
                isDirectory ? "directory" : "",
                isDirectory && isExpanded ? "expanded" : "",
                isDirectory && !hasChildren ? "empty-directory" : "",
                node.path === selectedPath ? "selected" : ""
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={(event) => {
                event.stopPropagation();
                if (isDirectory) {
                  onToggleDirectory(node);
                } else {
                  onSelectFile(node);
                }
              }}
              title={isDirectory ? `${isExpanded ? "Collapse" : "Expand"} folder: ${node.relativePath}` : `Open file: ${node.relativePath}`}
            >
              <span className="file-node-icon">
                {isDirectory && hasChildren ? (
                  isExpanded ? (
                    <ChevronDown aria-hidden="true" size={12} />
                  ) : (
                    <ChevronRight aria-hidden="true" size={12} />
                  )
                ) : null}
              </span>
              <span className="file-node-name">{node.name}</span>
            </button>
            {isExpanded && node.children && node.children.length > 0 && (
              <FileTree
                expandedPaths={expandedPaths}
                nodes={node.children}
                onSelectFile={onSelectFile}
                onToggleDirectory={onToggleDirectory}
                selectedPath={selectedPath}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}
