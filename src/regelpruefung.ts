// The fixed rule check: code only, NO Claude.
// It costs nothing, always gives the same result and can be tested.
// Claude is added later only for what code cannot do
// (e.g. "Is the cause described well enough?").

import fs from "node:fs";
import {
  FAELLE_ORDNER,
  fallLaden,
  fehlercodesAbgleichen,
  garantiezeitPruefen,
  pflichtfelderPruefen,
  type Fall,
} from "./tools.ts";

export type Befund = { regel: string; text: string };

export type Pruefergebnis = {
  fall: Fall;
  befunde: Befund[];
  status: "Bereit" | "Rückfrage";
};

// Lists all case files in daten/faelle (fall-001, fall-002, ...)
export function alleFallIds(): string[] {
  return fs
    .readdirSync(FAELLE_ORDNER)
    .filter((datei) => datei.endsWith(".json"))
    .map((datei) => datei.replace(".json", ""))
    .sort();
}

export function regelnPruefen(fall: Fall): Pruefergebnis {
  const befunde: Befund[] = [];

  // Required fields, R3, R4, R5
  const pflicht = pflichtfelderPruefen(fall);
  for (const feld of pflicht.fehlende_pflichtfelder) {
    befunde.push({ regel: "Pflichtfeld", text: `Angabe fehlt: ${feld}` });
  }
  for (const hinweis of pflicht.hinweise) {
    const regel = hinweis.match(/R\d/)?.[0] ?? "Hinweis";
    befunde.push({ regel, text: hinweis });
  }

  // R2: fault code required for electrical damage
  const codes = fehlercodesAbgleichen(fall);
  if (codes.fehlercode_pflicht && codes.anzahl_codes === 0) {
    befunde.push({
      regel: "R2",
      text: "Bei diesem Schaden ist mindestens ein Fehlercode aus der Diagnose Pflicht.",
    });
  }

  // R1: warranty period
  const zeit = garantiezeitPruefen(fall);
  if (zeit.pruefbar && !zeit.in_garantie) {
    befunde.push({
      regel: "R1",
      text: `Ausserhalb der Garantiezeit: ${zeit.monate_seit_erstzulassung} Monate seit Erstzulassung (erlaubt: ${zeit.garantie_monate}).`,
    });
  }

  return { fall, befunde, status: befunde.length === 0 ? "Bereit" : "Rückfrage" };
}

export function alleFaellePruefen(): Pruefergebnis[] {
  return alleFallIds().map((id) => regelnPruefen(fallLaden(id)));
}
