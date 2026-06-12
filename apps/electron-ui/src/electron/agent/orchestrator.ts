import type { AgentProvider } from "../../lib/agent/types.js";
import type { AgentRunRequest, AgentRunResult } from "../../lib/agent/types.js";
import { AgentProviderConfigurationError } from "../../lib/agent/provider.js";
import { loadAgentProjectContext } from "./projectContext.js";
import { writeAgentArtifacts } from "./artifactService.js";
import { prependProjectLogEntry } from "./projectLog.js";

export interface AgentOrchestratorOptions {
  provider: AgentProvider;
  sendProgress: (message: string) => void;
}

export async function runAgent(request: AgentRunRequest, options: AgentOrchestratorOptions): Promise<AgentRunResult> {
  options.sendProgress("Reading project manifest and generated artifacts.");
  const projectContext = await loadAgentProjectContext(request);

  if (!request.workspace?.rootPath) {
    return {
      status: "blocked",
      message: "Choose a project folder before I start design work so I can write specs, calculations, recipes, approvals, and BOM files.",
      artifacts: [],
      approvalRequests: [],
      manifestOperations: [],
      filesWritten: [],
      warnings: [],
      errors: ["No project workspace is selected."]
    };
  }

  try {
    options.sendProgress("Asking the TurboForge design agent to plan artifacts.");
    const plan = await options.provider.run({
      prompt: request.prompt,
      projectContext,
      attachments: request.attachments,
      signal: requestSignal(request)
    });

    options.sendProgress("Writing reviewable artifacts and updating the manifest.");
    const writeResult = await writeAgentArtifacts(request.workspace.rootPath, plan.artifacts, plan.approvalRequests);
    options.sendProgress("Updating the project log.");
    const logPath = await prependProjectLogEntry(request.workspace.rootPath, {
      prompt: request.prompt,
      message: plan.message,
      artifacts: plan.artifacts,
      approvalRequests: plan.approvalRequests,
      filesWritten: writeResult.filesWritten,
      warnings: plan.warnings
    });
    const filesWritten = [...writeResult.filesWritten, logPath];

    return {
      status: "succeeded",
      message: buildRunMessage(plan.message, filesWritten, plan.approvalRequests.length),
      artifacts: plan.artifacts,
      approvalRequests: plan.approvalRequests,
      manifestOperations: writeResult.manifestOperations,
      filesWritten,
      warnings: plan.warnings,
      errors: [],
      nextSuggestedGate: plan.approvalRequests[0]?.gate
    };
  } catch (error) {
    if (error instanceof AgentProviderConfigurationError) {
      return {
        status: "blocked",
        message:
          "The TurboForge agent is not connected to an AI provider. Set OPENAI_API_KEY to let the agent create design artifacts. You can still manually edit project files.",
        artifacts: [],
        approvalRequests: [],
        manifestOperations: [],
        filesWritten: [],
        warnings: [],
        errors: [error.message]
      };
    }

    throw error;
  }
}

function buildRunMessage(message: string, filesWritten: string[], approvalCount: number): string {
  const fileSummary = filesWritten.length > 0 ? `\n\nWrote ${filesWritten.length} project artifact(s).` : "";
  const approvalSummary = approvalCount > 0 ? `\n\nI also created ${approvalCount} approval request(s) for review.` : "";
  return `${message}${fileSummary}${approvalSummary}`;
}

function requestSignal(request: AgentRunRequest): AbortSignal {
  return request.signal ?? new AbortController().signal;
}

