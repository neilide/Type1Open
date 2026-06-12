import { contextBridge, ipcRenderer } from "electron";

const api = {
  loadRequest: () => ipcRenderer.invoke("project:loadRequest") as Promise<string | null>,
  saveRequest: (json: string) => ipcRenderer.invoke("project:saveRequest", json) as Promise<string>,
  loadResult: () => ipcRenderer.invoke("project:loadResult") as Promise<string | null>,
  loadWorkspace: () => ipcRenderer.invoke("workspace:load") as Promise<unknown>,
  selectWorkspace: () => ipcRenderer.invoke("workspace:select") as Promise<unknown>,
  refreshWorkspace: (rootPath: string) => ipcRenderer.invoke("workspace:refresh", rootPath) as Promise<unknown>,
  previewWorkspaceFile: (rootPath: string, filePath: string) =>
    ipcRenderer.invoke("workspace:previewFile", rootPath, filePath) as Promise<unknown>,
  connectGitRepository: (rootPath: string, remoteUrl: string) =>
    ipcRenderer.invoke("git:connectRepository", rootPath, remoteUrl) as Promise<unknown>,
  getGitStatus: (rootPath: string) => ipcRenderer.invoke("git:status", rootPath) as Promise<unknown>,
  commitGitChanges: (rootPath: string, message: string) =>
    ipcRenderer.invoke("git:commitAll", rootPath, message) as Promise<unknown>,
  pushGitRepository: (rootPath: string) => ipcRenderer.invoke("git:push", rootPath) as Promise<unknown>,
  pullGitRepository: (rootPath: string) => ipcRenderer.invoke("git:pull", rootPath) as Promise<unknown>,
  initializeDesignFoundation: (rootPath: string, projectName: string, designContext: unknown) =>
    ipcRenderer.invoke("project:initializeDesignFoundation", rootPath, projectName, designContext) as Promise<unknown>,
  recordApproval: (rootPath: string, gate: string, status: string, notes: string) =>
    ipcRenderer.invoke("project:recordApproval", rootPath, gate, status, notes) as Promise<unknown>,
  loadChats: () => ipcRenderer.invoke("chat:loadAll") as Promise<unknown>,
  saveChats: (chats: unknown) => ipcRenderer.invoke("chat:saveAll", chats) as Promise<string>,
  runAgent: (request: unknown) => ipcRenderer.invoke("agent:run", request) as Promise<unknown>,
  cancelAgentRun: (runId: string) => ipcRenderer.invoke("agent:cancelRun", runId) as Promise<boolean>,
  onAgentProgress: (callback: (event: unknown) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, payload: unknown) => callback(payload);
    ipcRenderer.on("agent:progress", listener);
    return () => ipcRenderer.removeListener("agent:progress", listener);
  },
  interpretPrompt: (
    text: string,
    currentRequest: unknown,
    contextMessages: unknown[] = [],
    archivedChats: unknown[] = [],
    workspace: unknown = null,
    designContext: unknown = null,
    options: unknown = {}
  ) =>
    ipcRenderer.invoke("ai:interpret", text, currentRequest, contextMessages, archivedChats, workspace, designContext, options) as Promise<unknown>,
  cancelInterpretPrompt: (runId: string) => ipcRenderer.invoke("ai:cancelInterpret", runId) as Promise<boolean>,
  onAiProgress: (callback: (event: unknown) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, payload: unknown) => callback(payload);
    ipcRenderer.on("ai:progress", listener);
    return () => ipcRenderer.removeListener("ai:progress", listener);
  },
  listAnalysisPlugins: () => ipcRenderer.invoke("analysis:listPlugins") as Promise<unknown>,
  listAnalysisJobs: () => ipcRenderer.invoke("analysis:listJobs") as Promise<unknown>,
  createAnalysisJob: (pluginId: string, geometry: unknown, options: unknown = {}) =>
    ipcRenderer.invoke("analysis:createJob", pluginId, geometry, options) as Promise<unknown>,
  runAnalysisJob: (jobId: string) => ipcRenderer.invoke("analysis:runJob", jobId) as Promise<unknown>,
  loadAnalysisJob: (jobId: string) => ipcRenderer.invoke("analysis:loadJob", jobId) as Promise<unknown>,
  cancelAnalysisJob: (jobId: string) => ipcRenderer.invoke("analysis:cancelJob", jobId) as Promise<unknown>,
  runDriver: () =>
    ipcRenderer.invoke("project:runDriver") as Promise<{
      exitCode: number | null;
      stdout: string;
      stderr: string;
    }>,
  testSolidWorksConnection: () =>
    ipcRenderer.invoke("project:testSolidWorksConnection") as Promise<{
      exitCode: number | null;
      stdout: string;
      stderr: string;
    }>,
  openOutputFolder: (folderPath: string) => ipcRenderer.invoke("project:openOutputFolder", folderPath) as Promise<void>
};

contextBridge.exposeInMainWorld("turboforge", api);

export type TurboForgeApi = typeof api;
