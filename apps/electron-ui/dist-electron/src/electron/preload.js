import { contextBridge, ipcRenderer } from "electron";
const api = {
    loadRequest: () => ipcRenderer.invoke("project:loadRequest"),
    saveRequest: (json) => ipcRenderer.invoke("project:saveRequest", json),
    loadResult: () => ipcRenderer.invoke("project:loadResult"),
    loadWorkspace: () => ipcRenderer.invoke("workspace:load"),
    selectWorkspace: () => ipcRenderer.invoke("workspace:select"),
    refreshWorkspace: (rootPath) => ipcRenderer.invoke("workspace:refresh", rootPath),
    previewWorkspaceFile: (rootPath, filePath) => ipcRenderer.invoke("workspace:previewFile", rootPath, filePath),
    connectGitRepository: (rootPath, remoteUrl) => ipcRenderer.invoke("git:connectRepository", rootPath, remoteUrl),
    getGitStatus: (rootPath) => ipcRenderer.invoke("git:status", rootPath),
    commitGitChanges: (rootPath, message) => ipcRenderer.invoke("git:commitAll", rootPath, message),
    pushGitRepository: (rootPath) => ipcRenderer.invoke("git:push", rootPath),
    pullGitRepository: (rootPath) => ipcRenderer.invoke("git:pull", rootPath),
    initializeDesignFoundation: (rootPath, projectName, designContext) => ipcRenderer.invoke("project:initializeDesignFoundation", rootPath, projectName, designContext),
    recordApproval: (rootPath, gate, status, notes) => ipcRenderer.invoke("project:recordApproval", rootPath, gate, status, notes),
    loadChats: () => ipcRenderer.invoke("chat:loadAll"),
    saveChats: (chats) => ipcRenderer.invoke("chat:saveAll", chats),
    runAgent: (request) => ipcRenderer.invoke("agent:run", request),
    cancelAgentRun: (runId) => ipcRenderer.invoke("agent:cancelRun", runId),
    onAgentProgress: (callback) => {
        const listener = (_event, payload) => callback(payload);
        ipcRenderer.on("agent:progress", listener);
        return () => ipcRenderer.removeListener("agent:progress", listener);
    },
    interpretPrompt: (text, currentRequest, contextMessages = [], archivedChats = [], workspace = null, designContext = null, options = {}) => ipcRenderer.invoke("ai:interpret", text, currentRequest, contextMessages, archivedChats, workspace, designContext, options),
    cancelInterpretPrompt: (runId) => ipcRenderer.invoke("ai:cancelInterpret", runId),
    onAiProgress: (callback) => {
        const listener = (_event, payload) => callback(payload);
        ipcRenderer.on("ai:progress", listener);
        return () => ipcRenderer.removeListener("ai:progress", listener);
    },
    listAnalysisPlugins: () => ipcRenderer.invoke("analysis:listPlugins"),
    listAnalysisJobs: () => ipcRenderer.invoke("analysis:listJobs"),
    createAnalysisJob: (pluginId, geometry, options = {}) => ipcRenderer.invoke("analysis:createJob", pluginId, geometry, options),
    runAnalysisJob: (jobId) => ipcRenderer.invoke("analysis:runJob", jobId),
    loadAnalysisJob: (jobId) => ipcRenderer.invoke("analysis:loadJob", jobId),
    cancelAnalysisJob: (jobId) => ipcRenderer.invoke("analysis:cancelJob", jobId),
    runDriver: () => ipcRenderer.invoke("project:runDriver"),
    testSolidWorksConnection: () => ipcRenderer.invoke("project:testSolidWorksConnection"),
    openOutputFolder: (folderPath) => ipcRenderer.invoke("project:openOutputFolder", folderPath)
};
contextBridge.exposeInMainWorld("turboforge", api);
