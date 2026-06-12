import { describe, expect, it } from "vitest";
import { applyAiAction, coerceAiEnvelope, parseLocalRotorPrompt } from "../lib/ai";
import { defaultRotorRequest } from "../lib/defaults";

describe("AI parameter layer", () => {
  it("rejects disallowed actions", () => {
    expect(() => coerceAiEnvelope({ action: "run_raw_cad_command" })).toThrow("not allowed");
  });

  it("parses common rotor dimensions into an allowed update action", () => {
    const envelope = parseLocalRotorPrompt(
      "Make me a 60-blade rotor with hub radius 410 mm and tip radius 630 mm",
      defaultRotorRequest
    );

    expect(envelope.action).toBe("update_stage_parameters");
    expect(envelope.parameters?.rotor?.blade_count).toBe(60);
    expect(envelope.parameters?.rotor?.hub_radius_mm).toBe(410);
    expect(envelope.parameters?.rotor?.tip_radius_mm).toBe(630);
  });

  it("does not mutate parameters for generate/export actions without updates", () => {
    const next = applyAiAction(defaultRotorRequest, { action: "generate_model" });

    expect(next).toBe(defaultRotorRequest);
  });
});
