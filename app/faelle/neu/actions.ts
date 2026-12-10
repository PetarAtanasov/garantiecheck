"use server";

// Server Action: runs on the server, called directly by the form.
// It validates the input with Zod and runs the rule check (code only, no Claude).
// Nothing is saved yet; the database comes in the next step.

import { fallAusFormular } from "../../../src/fall-schema.ts";
import { regelnPruefen, type Befund } from "../../../src/regelpruefung.ts";

export type PruefZustand = {
  werte: Record<string, string>;
  fehler: Record<string, string>;
  ergebnis: { status: "Bereit" | "Rückfrage"; befunde: Befund[] } | null;
};

const FELDER = [
  "modell",
  "fin",
  "erstzulassung",
  "km_stand",
  "reparaturdatum",
  "schadensart",
  "beschreibung",
  "fehlercodes",
  "anzahl_fotos",
] as const;

export async function fallPruefen(_vorher: PruefZustand, formData: FormData): Promise<PruefZustand> {
  // Read only the fields we know; everything else from the browser is ignored
  const werte: Record<string, string> = {};
  for (const feld of FELDER) {
    const wert = formData.get(feld);
    werte[feld] = typeof wert === "string" ? wert : "";
  }

  const formular = fallAusFormular(werte);
  if (!formular.ok) {
    return { werte, fehler: formular.fehler, ergebnis: null };
  }

  const { status, befunde } = regelnPruefen(formular.fall);
  return { werte, fehler: {}, ergebnis: { status, befunde } };
}
