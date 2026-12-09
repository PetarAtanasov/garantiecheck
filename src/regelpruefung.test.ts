// Tests for the fixed rule check, one per example case.
// Run:  npm test

import { describe, expect, it } from "vitest";
import { regelnPruefen } from "./regelpruefung.ts";
import { fallLaden } from "./tools.ts";

// Returns only the rule ids of the findings, e.g. ["Pflichtfeld", "R3", "R2"]
function regelnVon(id: string): string[] {
  return regelnPruefen(fallLaden(id)).befunde.map((b) => b.regel);
}

describe("regelnPruefen", () => {
  it("fall-001: missing mileage, short description, no fault code", () => {
    expect(regelnVon("fall-001")).toEqual(["Pflichtfeld", "R3", "R2"]);
  });

  it("fall-002: outside the warranty period", () => {
    // The wrong fault code (engine vs. lighting) is a content issue for Claude,
    // so the rule check only finds the warranty period here.
    expect(regelnVon("fall-002")).toEqual(["R1"]);
  });

  it("fall-003: complete case has no findings (counter check)", () => {
    const ergebnis = regelnPruefen(fallLaden("fall-003"));
    expect(ergebnis.befunde).toEqual([]);
    expect(ergebnis.status).toBe("Bereit");
  });

  it("fall-004: photo missing for mechanical damage", () => {
    // The vague cause ("Turbolader defekt") is left for Claude.
    expect(regelnVon("fall-004")).toEqual(["R4"]);
  });

  it("fall-005: outside the warranty period", () => {
    const ergebnis = regelnPruefen(fallLaden("fall-005"));
    expect(regelnVon("fall-005")).toEqual(["R1"]);
    expect(ergebnis.status).toBe("Rückfrage");
  });
});
