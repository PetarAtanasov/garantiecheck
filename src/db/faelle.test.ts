// Only tests the pure helper; no database connection is made here.
import { describe, expect, it } from "vitest";
import { fallNummer, idAusFallNummer } from "./faelle.ts";

describe("fallNummer", () => {
  it("pads the id to three digits like the old file names", () => {
    expect(fallNummer(1)).toBe("fall-001");
    expect(fallNummer(42)).toBe("fall-042");
    expect(fallNummer(1234)).toBe("fall-1234");
  });
});

describe("idAusFallNummer", () => {
  it("is the reverse of fallNummer", () => {
    expect(idAusFallNummer("fall-006")).toBe(6);
    expect(idAusFallNummer(fallNummer(42))).toBe(42);
  });
});
