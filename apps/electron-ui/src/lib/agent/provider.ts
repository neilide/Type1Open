import type { AgentPlannedArtifact, AgentProvider, AgentProviderRequest, AgentStructuredPlan } from "./types.js";

export class AgentProviderConfigurationError extends Error {
  constructor(message = "AI provider is not configured. Set OPENAI_API_KEY to run the TurboForge design agent.") {
    super(message);
    this.name = "AgentProviderConfigurationError";
  }
}

export class OpenAiAgentProvider implements AgentProvider {
  constructor(
    private readonly options: {
      apiKey?: string;
      model?: string;
    }
  ) {}

  async run(request: AgentProviderRequest): Promise<AgentStructuredPlan> {
    if (!this.options.apiKey) {
      throw new AgentProviderConfigurationError();
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.options.apiKey}`,
        "Content-Type": "application/json"
      },
      signal: request.signal,
      body: JSON.stringify({
        model: this.options.model ?? "gpt-4o-mini",
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: buildAgentSystemPrompt() },
          { role: "user", content: buildAgentUserPrompt(request) }
        ]
      })
    });

    if (!response.ok) {
      const details = await response.text();
      throw new Error(`OpenAI agent request failed: ${response.status} ${details}`);
    }

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = payload.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error("OpenAI agent response did not include JSON content.");
    }

    return coerceAgentStructuredPlan(JSON.parse(content));
  }
}

export function coerceAgentStructuredPlan(value: unknown): AgentStructuredPlan {
  if (!isRecord(value)) {
    throw new Error("Agent response was not a JSON object.");
  }

  const message = typeof value.message === "string" ? value.message : "";
  if (!message.trim()) {
    throw new Error("Agent response must include a message.");
  }

  const artifacts = Array.isArray(value.artifacts) ? value.artifacts.map(coerceArtifact) : [];
  const approvalRequests = Array.isArray(value.approvalRequests)
    ? value.approvalRequests
        .filter(isRecord)
        .map((request) => ({
          gate: String(request.gate),
          artifactSerials: Array.isArray(request.artifactSerials) ? request.artifactSerials.map(String) : [],
          question: typeof request.question === "string" ? request.question : "Do you approve this gate?",
          notes: typeof request.notes === "string" ? request.notes : undefined
        }))
    : [];
  const warnings = Array.isArray(value.warnings) ? value.warnings.map(String) : [];

  return {
    message,
    artifacts,
    approvalRequests,
    warnings
  } as AgentStructuredPlan;
}

function coerceArtifact(value: unknown): AgentPlannedArtifact {
  if (!isRecord(value)) {
    throw new Error("Agent artifact was not a JSON object.");
  }

  const type = String(value.type);
  const title = String(value.title ?? type);
  const relativePath = String(value.relativePath ?? "");
  const content = String(value.content ?? "");
  if (!relativePath || !content) {
    throw new Error("Agent artifact must include relativePath and content.");
  }

  return {
    type: type as AgentPlannedArtifact["type"],
    title,
    relativePath,
    content,
    status: typeof value.status === "string" ? (value.status as AgentPlannedArtifact["status"]) : "ready-for-review",
    sourceSerials: Array.isArray(value.sourceSerials) ? value.sourceSerials.map(String) : [],
    description: typeof value.description === "string" ? value.description : undefined
  };
}

function buildAgentSystemPrompt(): string {
  return [
    "You are the TurboForge engineering design agent.",
    "The AI is the primary operator; the user is the navigator and gatekeeper.",
    "Do not act like a fixed wizard or oatmeal generator.",
    "Create user-editable artifacts: markdown specifications, markdown calculations, CAD or diagram recipe JSON, approval requests, and BOM CSV rows.",
    "Never execute CAD, solver, Git push, vendor download, or destructive operations.",
    "Ask for approval before any execution gate.",
    "Return only valid JSON with this shape:",
    "{",
    '  "message": "conversational response to the user",',
    '  "artifacts": [',
    '    {"type":"specification|calculation_report|cad_recipe|bom","title":"...","relativePath":"systems/general-design/...","content":"...","status":"ready-for-review","sourceSerials":["..."],"description":"..."}',
    "  ],",
    '  "approvalRequests": [{"gate":"specification-approved","artifactSerials":["..."],"question":"...","notes":"..."}],',
    '  "warnings": []',
    "}",
    "Use these approval gates when appropriate: project-intent-approved, system-breakdown-approved, subsystem-plan-approved, specification-approved, calculations-approved, cad-recipe-approved.",
    "Use project-relative paths. Prefer systems/general-design for Phase 1 unless the manifest clearly indicates another subsystem."
  ].join("\n");
}

function buildAgentUserPrompt(request: AgentProviderRequest): string {
  return [
    "User prompt:",
    request.prompt,
    "",
    "Design context:",
    JSON.stringify(request.projectContext.designContext, null, 2),
    "",
    "Project manifest summary:",
    request.projectContext.manifestSummary || "No manifest loaded.",
    "",
    "Project log summary, newest first:",
    request.projectContext.projectLogSummary || "No project log loaded.",
    "",
    "Recent artifacts:",
    request.projectContext.recentArtifactSummaries.join("\n\n") || "No recent artifacts loaded.",
    "",
    "Recent chat:",
    request.projectContext.chatSummary || "No chat context.",
    "",
    request.attachments.length > 0
      ? `The user attached ${request.attachments.length} image(s). Acknowledge them, but only use visual details if the provider supports images in this adapter.`
      : ""
  ]
    .filter(Boolean)
    .join("\n");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

