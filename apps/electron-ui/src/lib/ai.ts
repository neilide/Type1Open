import type { AgentDesignContext, AiAction, AiActionEnvelope, RotorBuildRequest } from "./types.js";

export const allowedAiActions: AiAction[] = [
  "create_project",
  "update_machine_parameters",
  "update_stage_parameters",
  "generate_model",
  "export_model",
  "summarize_current_design"
];

export function buildAiSystemPrompt(
  currentRequest: RotorBuildRequest,
  chatContext = "",
  designContext?: AgentDesignContext
): string {
  const designTarget = formatDesignTarget(designContext);
  const workflowMode = designContext?.workflowMode ?? "model";

  return [
    "You are the HEERO TurboForge design agent.",
    `Current design target: ${designTarget}.`,
    `Current workflow mode: ${workflowMode}.`,
    "Specification mode develops a detailed markdown specification for the selected design target.",
    "Calculation mode develops a detailed markdown calculation report from first principles.",
    "Model mode prepares validated build intent for the SolidWorks driver after specification and calculation context exists.",
    "Convert user intent into JSON actions and parameter updates only.",
    "Never output CAD commands, code, SolidWorks API calls, or geometry instructions.",
    `Allowed actions: ${allowedAiActions.join(", ")}.`,
    "Return a single JSON object with action, parameters, and message.",
    "Use millimeters and degrees. Fill only values the user specified or safe defaults already present in current parameters.",
    chatContext ? "Relevant chat context follows. Use it only to understand user intent and prior design decisions." : "",
    chatContext,
    "Current request JSON:",
    JSON.stringify(currentRequest)
  ]
    .filter(Boolean)
    .join("\n");
}

function formatDesignTarget(designContext?: AgentDesignContext): string {
  if (!designContext) {
    return "compressor";
  }

  if (designContext.designTarget === "custom") {
    return designContext.customDesignTarget?.trim() || "custom design";
  }

  return designContext.designTarget.replace(/_/g, " ");
}

export function coerceAiEnvelope(value: unknown): AiActionEnvelope {
  if (!value || typeof value !== "object") {
    throw new Error("AI response was not a JSON object.");
  }

  const envelope = value as AiActionEnvelope;
  if (!allowedAiActions.includes(envelope.action)) {
    throw new Error(`AI action '${String(envelope.action)}' is not allowed.`);
  }

  return envelope;
}

export function mergeRotorRequest(current: RotorBuildRequest, update: Partial<RotorBuildRequest>): RotorBuildRequest {
  return {
    ...current,
    ...update,
    units: {
      ...current.units,
      ...update.units
    },
    solidworks: {
      ...current.solidworks,
      ...update.solidworks
    },
    rotor: {
      ...current.rotor,
      ...update.rotor,
      blade: {
        ...current.rotor.blade,
        ...update.rotor?.blade
      }
    }
  };
}

export function applyAiAction(current: RotorBuildRequest, envelope: AiActionEnvelope): RotorBuildRequest {
  if (!envelope.parameters) {
    return current;
  }

  if (envelope.action === "generate_model" || envelope.action === "export_model" || envelope.action === "summarize_current_design") {
    return current;
  }

  return mergeRotorRequest(current, envelope.parameters);
}

export function parseLocalRotorPrompt(text: string, current: RotorBuildRequest): AiActionEnvelope {
  const lower = text.toLowerCase();
  const update: Partial<RotorBuildRequest> = {};
  const rotorUpdate: Partial<RotorBuildRequest["rotor"]> = {};
  const bladeUpdate: Partial<RotorBuildRequest["rotor"]["blade"]> = {};

  const projectMatch = text.match(/project\s+(?:named|called)\s+([A-Za-z0-9_.-]+)/i);
  if (projectMatch) {
    update.project_name = projectMatch[1];
  }

  const bladeCountMatch = text.match(/(\d+)\s*[- ]?blade/i);
  if (bladeCountMatch) {
    rotorUpdate.blade_count = Number(bladeCountMatch[1]);
  }

  const hubMatch = lower.match(/hub(?:\s+radius)?(?:\s+of|\s+is|=)?\s*(\d+(?:\.\d+)?)\s*mm/);
  if (hubMatch) {
    rotorUpdate.hub_radius_mm = Number(hubMatch[1]);
  }

  const tipMatch = lower.match(/tip(?:\s+radius)?(?:\s+of|\s+is|=)?\s*(\d+(?:\.\d+)?)\s*mm/);
  if (tipMatch) {
    rotorUpdate.tip_radius_mm = Number(tipMatch[1]);
  }

  const boreMatch = lower.match(/(?:shaft\s+)?bore(?:\s+radius)?(?:\s+of|\s+is|=)?\s*(\d+(?:\.\d+)?)\s*mm/);
  if (boreMatch) {
    rotorUpdate.shaft_bore_radius_mm = Number(boreMatch[1]);
  }

  const diskMatch = lower.match(/disk\s+thickness(?:\s+of|\s+is|=)?\s*(\d+(?:\.\d+)?)\s*mm/);
  if (diskMatch) {
    rotorUpdate.disk_thickness_mm = Number(diskMatch[1]);
  }

  const rootChordMatch = lower.match(/root\s+chord(?:\s+of|\s+is|=)?\s*(\d+(?:\.\d+)?)\s*mm/);
  if (rootChordMatch) {
    bladeUpdate.root_chord_mm = Number(rootChordMatch[1]);
  }

  const tipChordMatch = lower.match(/tip\s+chord(?:\s+of|\s+is|=)?\s*(\d+(?:\.\d+)?)\s*mm/);
  if (tipChordMatch) {
    bladeUpdate.tip_chord_mm = Number(tipChordMatch[1]);
  }

  const rootStaggerMatch = lower.match(/root\s+stagger(?:\s+of|\s+is|=)?\s*(-?\d+(?:\.\d+)?)\s*(?:deg|degrees)/);
  if (rootStaggerMatch) {
    bladeUpdate.root_stagger_deg = Number(rootStaggerMatch[1]);
  }

  const tipStaggerMatch = lower.match(/tip\s+stagger(?:\s+of|\s+is|=)?\s*(-?\d+(?:\.\d+)?)\s*(?:deg|degrees)/);
  if (tipStaggerMatch) {
    bladeUpdate.tip_stagger_deg = Number(tipStaggerMatch[1]);
  }

  if (Object.keys(bladeUpdate).length > 0) {
    rotorUpdate.blade = {
      ...current.rotor.blade,
      ...bladeUpdate
    };
  }

  if (Object.keys(rotorUpdate).length > 0) {
    update.rotor = {
      ...current.rotor,
      ...rotorUpdate
    };
  }

  if (lower.includes("export")) {
    return {
      action: "export_model",
      parameters: update,
      message: "Prepared export action from local parsing."
    };
  }

  if (lower.includes("build") || lower.includes("generate")) {
    return {
      action: Object.keys(update).length > 0 ? "update_stage_parameters" : "generate_model",
      parameters: update,
      message: "Prepared generation action from local parsing."
    };
  }

  return {
    action: Object.keys(update).length > 0 ? "update_stage_parameters" : "summarize_current_design",
    parameters: update,
    message: Object.keys(update).length > 0 ? "Updated parameters from local parsing." : "No parameter changes detected."
  };
}
