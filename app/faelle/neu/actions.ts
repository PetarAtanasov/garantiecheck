"use server";

// Server Action: runs on the server, called directly by the form.
// Both buttons ("Prüfen" and "Speichern") send the form here; the button's
// value tells us which one was clicked.

import { redirect } from "next/navigation";
import { anzahlFaelle, fallSpeichern } from "../../../src/db/faelle.ts";
import { fallAusFormular } from "../../../src/fall-schema.ts";
import { MAX_FAELLE } from "../../../src/limits.ts";
import { regelnPruefen, type Befund } from "../../../src/regelpruefung.ts";

export type PruefZustand = {
  werte: Record<string, string>;
  fehler: Record<string, string>;
  ergebnis: { status: "Bereit" | "Rückfrage"; befunde: Befund[] } | null;
  // Message about saving (limit reached, database error)
  meldung: string | null;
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

export async function formularAbsenden(
  _vorher: PruefZustand,
  formData: FormData,
): Promise<PruefZustand> {
  // Read only the fields we know; everything else from the browser is ignored
  const werte: Record<string, string> = {};
  for (const feld of FELDER) {
    const wert = formData.get(feld);
    werte[feld] = typeof wert === "string" ? wert : "";
  }

  const formular = fallAusFormular(werte);
  if (!formular.ok) {
    return { werte, fehler: formular.fehler, ergebnis: null, meldung: null };
  }

  const ergebnis = regelnPruefen(formular.fall);
  const zustand: PruefZustand = {
    werte,
    fehler: {},
    ergebnis: { status: ergebnis.status, befunde: ergebnis.befunde },
    meldung: null,
  };

  if (formData.get("aktion") !== "speichern") {
    return zustand;
  }

  // ----- Save -----
  let neueId: number;
  try {
    if ((await anzahlFaelle()) >= MAX_FAELLE) {
      return {
        ...zustand,
        meldung: `Demo-Limit erreicht: höchstens ${MAX_FAELLE} Fälle. Prüfen geht weiterhin.`,
      };
    }
    neueId = await fallSpeichern(formular.fall, ergebnis.status);
  } catch (fehler) {
    console.error("Speichern fehlgeschlagen:", fehler);
    return { ...zustand, meldung: "Speichern fehlgeschlagen. Bitte später erneut versuchen." };
  }

  // redirect() works by throwing, so it must stay outside the try/catch
  redirect(`/?neu=${neueId}`);
}
