import { describe, expect, it } from "vitest";
import {
  normalizeStudioHandoff,
  validateAndNormalizeStudioHandoff,
  validateStudioHandoff,
} from "../lib/modelingStudioBridge/handoffContract.js";

const validExtrudeDocument = {
  schemaVersion: "1.0",
  partId: "handoff_test",
  units: { length: "mm", angle: "deg" },
  coordinateSystem: { origin: "machine_center", sketchPlane: "front_xy", extrudeAxis: "z_axial" },
  material: { name: "Steel" },
  sketches: [
    {
      id: "profile_main",
      sketchType: "2d",
      support: { kind: "default_plane", planeId: "front_plane" },
      entities: [{ id: "r1", kind: "rectangle", center: [0, 0], widthMm: 20, heightMm: 10 }],
    },
  ],
  operations: [
    {
      id: "extrude_1",
      op: "sketch_extrude",
      profileRef: "profile_main",
      depthMm: 5,
      endCondition: "blind",
      boolean: "add",
    },
  ],
};

describe("Studio handoff contract", () => {
  it("passes valid sketch_extrude IR in studio mode", () => {
    const result = validateStudioHandoff(validExtrudeDocument, "studio");
    expect(result.passed).toBe(true);
  });

  it("normalizes absorbedSketchId from profileRef", () => {
    const { document, result } = validateAndNormalizeStudioHandoff(validExtrudeDocument, "studio");
    expect(result.passed).toBe(true);
    const op = (document.operations as Array<Record<string, unknown>>)[0];
    expect(op.absorbedSketchId).toBe("profile_main");
  });

  it("rejects sketch_extrude without profileRef", () => {
    const broken = structuredClone(validExtrudeDocument) as Record<string, unknown>;
    const ops = broken.operations as Array<Record<string, unknown>>;
    delete ops[0].profileRef;
    const result = validateStudioHandoff(broken, "studio");
    expect(result.passed).toBe(false);
    expect(result.errors.some((error) => error.includes("profileRef"))).toBe(true);
  });

  it("rejects Tier A macros in strict mode", () => {
    const macroDoc = {
      ...validExtrudeDocument,
      operations: [{ id: "a1", op: "annulus_extrude", innerRadiusMm: 10, outerRadiusMm: 20, thicknessMm: 1 }],
    };
    const result = validateStudioHandoff(macroDoc, "strict");
    expect(result.passed).toBe(false);
    expect(result.errors.some((error) => error.includes("annulus_extrude"))).toBe(true);
  });

  it("allows Tier A macros in kernel mode", () => {
    const macroDoc = {
      schemaVersion: "1.0",
      partId: "macro_only",
      operations: [{ id: "a1", op: "annulus_extrude", innerRadiusMm: 10, outerRadiusMm: 20, thicknessMm: 1 }],
    };
    const result = validateStudioHandoff(macroDoc, "kernel");
    expect(result.passed).toBe(true);
  });

  it("syncs features and operations arrays on normalize", () => {
    const doc = { ...validExtrudeDocument, features: validExtrudeDocument.operations };
    const normalized = normalizeStudioHandoff(doc);
    expect(normalized.operations).toEqual(normalized.features);
  });
});
