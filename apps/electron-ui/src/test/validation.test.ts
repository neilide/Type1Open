import { describe, expect, it } from "vitest";
import { defaultRotorRequest } from "../lib/defaults";
import { validateRotorRequest } from "../lib/validation";

describe("validateRotorRequest", () => {
  it("accepts the first-pass sample rotor and calculates derived values", () => {
    const result = validateRotorRequest(defaultRotorRequest);

    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.derived?.blade_height_mm).toBe(200);
    expect(result.derived?.mean_radius_mm).toBe(520);
    expect(result.derived?.twist_deg).toBe(28);
    expect(result.warnings[0]).toContain("Solidity estimate");
  });

  it("rejects impossible rotor radii before CAD execution", () => {
    const result = validateRotorRequest({
      ...defaultRotorRequest,
      rotor: {
        ...defaultRotorRequest.rotor,
        tip_radius_mm: 300
      }
    });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain("Tip radius must be greater than hub radius.");
  });

  it("rejects blade thickness greater than chord", () => {
    const result = validateRotorRequest({
      ...defaultRotorRequest,
      rotor: {
        ...defaultRotorRequest.rotor,
        blade: {
          ...defaultRotorRequest.rotor.blade,
          tip_thickness_mm: 100,
          tip_chord_mm: 50
        }
      }
    });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain("Tip thickness must be less than tip chord.");
  });
});
