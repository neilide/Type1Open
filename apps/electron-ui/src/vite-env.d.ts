/// <reference types="vite/client" />

declare global {
  interface TurboForgeApi {
    loadRequest: () => Promise<string | null>;
    saveRequest: (json: string) => Promise<string>;
    loadResult: () => Promise<string | null>;
    loadWorkspace: () => Promise<unknown>;
    selectWorkspace: () => Promise<unknown>;
    refreshWorkspace: (rootPath: string) => Promise<unknown>;
    previewWorkspaceFile: (rootPath: string, filePath: string) => Promise<unknown>;
    connectGitRepository: (rootPath: string, remoteUrl: string) => Promise<unknown>;
    getGitStatus: (rootPath: string) => Promise<unknown>;
    commitGitChanges: (rootPath: string, message: string) => Promise<unknown>;
    pushGitRepository: (rootPath: string) => Promise<unknown>;
    pullGitRepository: (rootPath: string) => Promise<unknown>;
    initializeDesignFoundation: (rootPath: string, projectName: string, designContext: unknown) => Promise<unknown>;
    recordApproval: (rootPath: string, gate: string, status: string, notes: string) => Promise<unknown>;
    loadChats: () => Promise<unknown>;
    saveChats: (chats: unknown) => Promise<string>;
    runAgent: (request: unknown) => Promise<unknown>;
    cancelAgentRun: (runId: string) => Promise<boolean>;
    onAgentProgress: (callback: (event: unknown) => void) => () => void;
    interpretPrompt: (
      text: string,
      currentRequest: unknown,
      contextMessages?: unknown[],
      archivedChats?: unknown[],
      workspace?: unknown,
      designContext?: unknown,
      options?: unknown
    ) => Promise<unknown>;
    cancelInterpretPrompt: (runId: string) => Promise<boolean>;
    onAiProgress: (callback: (event: unknown) => void) => () => void;
    listAnalysisPlugins: () => Promise<unknown>;
    listAnalysisJobs: () => Promise<unknown>;
    createAnalysisJob: (pluginId: string, geometry: unknown, options?: unknown) => Promise<unknown>;
    runAnalysisJob: (jobId: string) => Promise<unknown>;
    loadAnalysisJob: (jobId: string) => Promise<unknown>;
    cancelAnalysisJob: (jobId: string) => Promise<unknown>;
    runDriver: () => Promise<{
      exitCode: number | null;
      stdout: string;
      stderr: string;
    }>;
    testSolidWorksConnection: () => Promise<{
      exitCode: number | null;
      stdout: string;
      stderr: string;
    }>;
    openOutputFolder: (folderPath: string) => Promise<void>;
  }

  interface Window {
    turboforge?: TurboForgeApi;
  }
}

export {};
