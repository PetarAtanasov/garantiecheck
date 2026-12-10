import { describe, expect, it } from "vitest";
import { fallAusFormular } from "./fall-schema.ts";
import { regelnPruefen } from "./regelpruefung.ts";

// A complete, valid form (same data as fall-003)
const gueltig = {
  modell: "Kombi X200",
  fin: "DEMO0000000000003",
  erstzulassung: "2025-08-01",
  km_stand: "21400",
  reparaturdatum: "2026-11-25",
  schadensart: "elektrisch",
  beschreibung:
    "Bremslicht links leuchtet nicht. Befund: Lampenträger hat Kontaktfehler. Lampenträger ersetzt.",
  fehlercodes: "b1a21",
  anzahl_fotos: "1",
};

describe("fallAusFormular", () => {
  it("turns a valid form into a case that passes the rule check", () => {
    const ergebnis = fallAusFormular(gueltig);
    expect(ergebnis.ok).toBe(true);
    if (!ergebnis.ok) return;

    expect(ergebnis.fall.km_stand).toBe(21400);
    expect(ergebnis.fall.fehlercodes).toEqual([{ code: "B1A21", beschreibung: "" }]);
    expect(ergebnis.fall.fotos).toHaveLength(1);
    expect(regelnPruefen(ergebnis.fall).status).toBe("Bereit");
  });

  it("accepts empty fields and lets the rule check report them", () => {
    const ergebnis = fallAusFormular({ ...gueltig, km_stand: "", modell: "  " });
    expect(ergebnis.ok).toBe(true);
    if (!ergebnis.ok) return;

    const regeln = regelnPruefen(ergebnis.fall).befunde.map((b) => b.text);
    expect(regeln).toContain("Angabe fehlt: km_stand");
    expect(regeln).toContain("Angabe fehlt: fahrzeug.modell");
  });

  it("rejects a mileage that is not a whole number", () => {
    const ergebnis = fallAusFormular({ ...gueltig, km_stand: "abc" });
    expect(ergebnis).toEqual({
      ok: false,
      fehler: { km_stand: "Kilometerstand muss eine ganze Zahl sein." },
    });
  });

  it("rejects an invalid date", () => {
    const ergebnis = fallAusFormular({ ...gueltig, reparaturdatum: "2026-13-45" });
    expect(ergebnis.ok).toBe(false);
    if (ergebnis.ok) return;
    expect(ergebnis.fehler.reparaturdatum).toBe("Kein gültiges Datum.");
  });

  it("rejects a fault code with the wrong format", () => {
    const ergebnis = fallAusFormular({ ...gueltig, fehlercodes: "P0301, XYZ" });
    expect(ergebnis.ok).toBe(false);
    if (ergebnis.ok) return;
    expect(ergebnis.fehler.fehlercodes).toMatch(/P0301/);
  });
});
