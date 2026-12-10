// Validation of the "Fall erfassen" form with Zod.
//
// Zod only checks the FORMAT of the input (is the mileage a number, is the
// date a real date, does a fault code look like "P0301").
// Empty fields are allowed on purpose: finding MISSING data is the job of the
// rule check (regelpruefung.ts), which then reports it as a finding.

import { z } from "zod";
import type { Fall } from "./tools.ts";

export const SCHADENSARTEN = ["elektrisch", "elektronik", "mechanisch", "karosserie"] as const;

// Turns "" (an empty form field) into null, so "empty" and "missing" mean the same
const leerZuNull = (wert: unknown) =>
  typeof wert === "string" && wert.trim() === "" ? null : wert;

const text = (max: number) => z.preprocess(leerZuNull, z.string().trim().max(max).nullable());

const datum = z.preprocess(
  leerZuNull,
  z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Datum im Format JJJJ-MM-TT eingeben.")
    // Round trip catches dates like 2026-02-31, which JavaScript would roll over to March
    .refine((wert) => {
      const d = new Date(wert);
      return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === wert;
    }, "Kein gültiges Datum.")
    .nullable(),
);

const ganzeZahl = (feld: string, max: number) =>
  z.preprocess(
    leerZuNull,
    z
      .string()
      .trim()
      .regex(/^\d+$/, `${feld} muss eine ganze Zahl sein.`)
      .transform(Number)
      .refine((zahl) => zahl <= max, `${feld} ist zu gross (max. ${max}).`)
      .nullable(),
  );

// "P0301, b1a21" -> ["P0301", "B1A21"]
const fehlercodes = z.preprocess(
  (wert) =>
    typeof wert === "string"
      ? wert
          .split(/[\s,;]+/)
          .filter(Boolean)
          .map((code) => code.toUpperCase())
      : [],
  z.array(
    z.string().regex(/^[PBCU][0-9A-F]{4}$/, "Fehlercodes wie P0301 eingeben, getrennt mit Komma."),
  ),
);

export const fallFormularSchema = z.object({
  modell: text(80),
  fin: text(17),
  erstzulassung: datum,
  km_stand: ganzeZahl("Kilometerstand", 2_000_000),
  reparaturdatum: datum,
  schadensart: z.preprocess(leerZuNull, z.enum(SCHADENSARTEN).nullable()),
  beschreibung: text(2000),
  fehlercodes,
  anzahl_fotos: ganzeZahl("Anzahl Fotos", 20),
});

export type FallFormular = z.infer<typeof fallFormularSchema>;

export type FormularErgebnis =
  | { ok: true; fall: Fall }
  | { ok: false; fehler: Record<string, string> };

// Validates raw form values and turns them into a Fall for the rule check
export function fallAusFormular(rohdaten: Record<string, unknown>): FormularErgebnis {
  const ergebnis = fallFormularSchema.safeParse(rohdaten);

  if (!ergebnis.success) {
    // Keep the first error message per field, e.g. { km_stand: "..." }
    const fehler: Record<string, string> = {};
    for (const issue of ergebnis.error.issues) {
      const feld = String(issue.path[0] ?? "formular");
      fehler[feld] ??= issue.message;
    }
    return { ok: false, fehler };
  }

  const d = ergebnis.data;
  return {
    ok: true,
    fall: {
      id: "neu",
      fahrzeug: { modell: d.modell, fin: d.fin },
      erstzulassung: d.erstzulassung,
      km_stand: d.km_stand,
      reparaturdatum: d.reparaturdatum,
      schadensart: d.schadensart,
      beschreibung: d.beschreibung,
      // The form has no field for the code description yet
      fehlercodes: d.fehlercodes.map((code) => ({ code, beschreibung: "" })),
      // Photo upload comes later; for now we only know how many there are
      fotos: Array.from({ length: d.anzahl_fotos ?? 0 }, (_, i) => `foto-${i + 1}`),
    },
  };
}
