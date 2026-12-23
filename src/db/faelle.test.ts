// Only tests code that needs no database connection.
import { describe, expect, it } from "vitest";
import { istBeispielfall } from "../limits.ts";
import { fallLoeschen, fallNummer, idAusFallNummer } from "./faelle.ts";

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

describe("deleting cases", () => {
  it("protects only the five example cases", () => {
    expect([1, 5].map(istBeispielfall)).toEqual([true, true]);
    expect([6, 20].map(istBeispielfall)).toEqual([false, false]);
  });

  it("refuses to delete an example case before touching the database", async () => {
    // Tests have no DATABASE_URL, so reaching the database would throw here
    await expect(fallLoeschen(1)).resolves.toBe(false);
    await expect(fallLoeschen(5)).resolves.toBe(false);
  });
});
