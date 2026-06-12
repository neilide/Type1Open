import type { AgentChat, AgentDesignContext, ChatImageAttachment, ChatMessage, ProjectWorkspace } from "../types.js";
import type { ApprovalGate, ArtifactStatus, ArtifactType, ProjectManifestEntry } from "../projectArtifacts.js";

export type AgentRunStatus = "succeeded" | "failed" | "blocked";

export interface AgentRunRequest {
  runId: string;
  prompt: string;
  workspace: ProjectWorkspace | null;
  designContext: AgentDesignContext;
  contextMessages: ChatMessage[];
  archivedChats: AgentChat[];
  attachments: ChatImageAttachment[];
  selectedFileRelativePath?: string;
  signal?: AbortSignal;
}

export interface AgentProgressEvent {
  runId: string;
  message: string;
  createdAt: string;
}

export interface AgentPlannedArtifact {
  type: ArtifactType;
  title: string;
  relativePath: string;
  content: string;
  status?: ArtifactStatus;
  sourceSerials?: string[];
  description?: string;
}

export interface AgentApprovalRequest {
  gate: ApprovalGate;
  artifactSerials: string[];
  question: string;
  notes?: string;
}

export interface AgentManifestOperation {
  operation: "upsert";
  entry: ProjectManifestEntry;
}

export interface AgentStructuredPlan {
  message: string;
  artifacts: AgentPlannedArtifact[];
  approvalRequests: AgentApprovalRequest[];
  warnings: string[];
}

export interface AgentRunResult {
  status: AgentRunStatus;
  message: string;
  artifacts: AgentPlannedArtifact[];
  approvalRequests: AgentApprovalRequest[];
  manifestOperations: AgentManifestOperation[];
  filesWritten: string[];
  warnings: string[];
  errors: string[];
  nextSuggestedGate?: ApprovalGate;
}

export interface AgentProjectContext {
  workspaceRoot?: string;
  projectJson?: string;
  manifestJson?: string;
  manifestSummary: string;
  projectLogSummary: string;
  recentArtifactSummaries: string[];
  chatSummary: string;
  designContext: AgentDesignContext;
}

export interface AgentProviderRequest {
  prompt: string;
  projectContext: AgentProjectContext;
  attachments: ChatImageAttachment[];
  signal: AbortSignal;
}

export interface AgentProvider {
  run(request: AgentProviderRequest): Promise<AgentStructuredPlan>;
}

