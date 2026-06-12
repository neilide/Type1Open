import type { ApprovalGate } from "../projectArtifacts.js";

export type ConversationalApprovalStatus = "approved" | "rejected";

export interface ConversationalApprovalIntent {
  gate: ApprovalGate;
  status: ConversationalApprovalStatus;
  label: string;
}

export function detectConversationalApproval(text: string): ConversationalApprovalIntent | null {
  const normalized = text.toLowerCase().replace(/\s+/g, " ").trim();
  const isApproval = /\b(approve|approved|yes|accept|accepted)\b/.test(normalized);
  const isRejection = /\b(reject|rejected|no|request changes|needs changes|changes needed)\b/.test(normalized);

  if (!isApproval && !isRejection) {
    return null;
  }

  const status: ConversationalApprovalStatus = isRejection ? "rejected" : "approved";
  const gates: Array<{ gate: ApprovalGate; label: string; patterns: RegExp[] }> = [
    {
      gate: "project-intent-approved",
      label: "project intent",
      patterns: [/\bproject intent\b/, /\bproject\b/]
    },
    {
      gate: "system-breakdown-approved",
      label: "system breakdown",
      patterns: [/\bsystem breakdown\b/, /\bbreakdown\b/]
    },
    {
      gate: "subsystem-plan-approved",
      label: "subsystem plan",
      patterns: [/\bsubsystem plan\b/, /\bplan\b/]
    },
    {
      gate: "specification-approved",
      label: "specification",
      patterns: [/\bspecification\b/, /\bspec\b/]
    },
    {
      gate: "calculations-approved",
      label: "calculations",
      patterns: [/\bcalculations?\b/, /\bcalcs?\b/, /\bcalculation report\b/]
    },
    {
      gate: "cad-recipe-approved",
      label: "CAD recipe",
      patterns: [/\bcad recipe\b/, /\brecipe\b/, /\bscript\b/]
    }
  ];
  const match = gates.find((gate) => gate.patterns.some((pattern) => pattern.test(normalized)));

  return match ? { gate: match.gate, label: match.label, status } : null;
}

