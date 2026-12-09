// The agent's tools.
// Each tool is a plain function: Claude decides WHICH tool it needs,
// but our code runs it. That keeps the check traceable.

import fs from "node:fs";
import path from "node:path";
import type Anthropic from "@anthropic-ai/sdk";

// ---------- Loading data ----------

export type Fall = {
  id: string;
  fahrzeug: { modell: string | null; fin: string | null };
  erstzulassung: string | null;
  km_stand: number | null;
  reparaturdatum: string | null;
  schadensart: string | null;
  beschreibung: string | null;
  fehlercodes: { code: string; beschreibung: string }[];
  fotos: string[];
};

export const FAELLE_ORDNER = path.join(process.cwd(), "daten", "faelle");
const REGELN_DATEI = path.join(process.cwd(), "rules", "pruefregeln.json");

const regeln = JSON.parse(fs.readFileSync(REGELN_DATEI, "utf8"));

export function fallLaden(id: string): Fall {
  return JSON.parse(fs.readFileSync(path.join(FAELLE_ORDNER, `${id}.json`), "utf8"));
}

// Reads a nested value such as "fahrzeug.modell" from the case object
function feldWert(fall: Fall, pfad: string): unknown {
  return pfad
    .split(".")
    .reduce<unknown>((obj, key) => (obj as Record<string, unknown> | undefined)?.[key], fall);
}

// ---------- The tools as functions ----------

export function pflichtfelderPruefen(fall: Fall) {
  const fehlend = (regeln.pflichtfelder as string[]).filter((feld) => {
    const wert = feldWert(fall, feld);
    return wert === null || wert === undefined || wert === "";
  });

  const hinweise: string[] = [];
  const text = fall.beschreibung ?? "";
  if (text.length > 0 && text.length < regeln.min_beschreibung_zeichen) {
    hinweise.push(
      `Beschreibung hat nur ${text.length} Zeichen (Minimum ${regeln.min_beschreibung_zeichen}, Regel R3).`,
    );
  }
  if (fall.km_stand !== null && fall.km_stand <= 0) {
    hinweise.push("Kilometerstand ist nicht plausibel (Regel R5).");
  }
  if (
    fall.schadensart &&
    regeln.foto_pflicht_bei.includes(fall.schadensart) &&
    fall.fotos.length === 0
  ) {
    hinweise.push("Bei dieser Schadensart ist mindestens ein Foto Pflicht (Regel R4).");
  }
  return { fehlende_pflichtfelder: fehlend, hinweise };
}

export function fehlercodesAbgleichen(fall: Fall) {
  const pflicht = fall.schadensart
    ? regeln.fehlercode_pflicht_bei.includes(fall.schadensart)
    : false;

  const codes = fall.fehlercodes.map((fc) => ({
    code: fc.code,
    beschreibung: fc.beschreibung,
    baugruppe: regeln.fehlercode_baugruppen[fc.code.slice(0, 2)] ?? "unbekannt",
  }));

  return {
    schadensart: fall.schadensart,
    fehlercode_pflicht: pflicht,
    anzahl_codes: codes.length,
    codes,
    beschreibung_des_schadens: fall.beschreibung,
  };
}

export function garantiezeitPruefen(fall: Fall) {
  if (!fall.erstzulassung || !fall.reparaturdatum) {
    return { pruefbar: false, grund: "Erstzulassung oder Reparaturdatum fehlt." };
  }
  const ez = new Date(fall.erstzulassung);
  const rep = new Date(fall.reparaturdatum);
  // Full months between first registration and repair
  const monate =
    (rep.getFullYear() - ez.getFullYear()) * 12 +
    (rep.getMonth() - ez.getMonth()) -
    (rep.getDate() < ez.getDate() ? 1 : 0);
  return {
    pruefbar: true,
    monate_seit_erstzulassung: monate,
    garantie_monate: regeln.garantie_monate,
    in_garantie: monate < regeln.garantie_monate,
  };
}

export function regelNachschlagen(thema: string) {
  const treffer = regeln.regeln.filter((r: { thema: string }) => r.thema === thema);
  return treffer.length > 0 ? treffer : { fehler: `Keine Regel zum Thema "${thema}".` };
}

// ---------- Tool descriptions for Claude ----------
// Claude only sees name, description and input schema, never our code.
// The descriptions stay German because Claude answers the user in German.

const ohneEingabe = {
  type: "object" as const,
  properties: {},
  required: [],
  additionalProperties: false,
};

export const toolDefinitionen: Anthropic.Tool[] = [
  {
    name: "pflichtfelder_pruefen",
    description:
      "Prüft, ob alle Pflichtfelder des aktuellen Garantiefalls ausgefüllt sind, und liefert Hinweise zu Beschreibung, Kilometerstand und Fotos.",
    input_schema: ohneEingabe,
    strict: true,
  },
  {
    name: "fehlercodes_abgleichen",
    description:
      "Liefert die Fehlercodes des aktuellen Falls mit ihrer Baugruppe, die Schadensart und ob ein Fehlercode Pflicht ist. Nutze das, um zu prüfen, ob Codes fehlen oder nicht zum Schaden passen.",
    input_schema: ohneEingabe,
    strict: true,
  },
  {
    name: "garantiezeit_pruefen",
    description:
      "Berechnet, wie viele Monate zwischen Erstzulassung und Reparatur liegen und ob der Fall in der Garantiezeit ist.",
    input_schema: ohneEingabe,
    strict: true,
  },
  {
    name: "regel_nachschlagen",
    description: "Liefert den Wortlaut einer Prüfregel zu einem Thema.",
    input_schema: {
      type: "object",
      properties: {
        thema: {
          type: "string",
          enum: ["garantiezeit", "fehlercode", "beschreibung", "fotos", "km_stand"],
        },
      },
      required: ["thema"],
      additionalProperties: false,
    },
    strict: true,
  },
];

// ---------- Run a tool (called by the agent loop) ----------

export function toolAusfuehren(name: string, input: unknown, fall: Fall): string {
  let ergebnis: unknown;
  switch (name) {
    case "pflichtfelder_pruefen":
      ergebnis = pflichtfelderPruefen(fall);
      break;
    case "fehlercodes_abgleichen":
      ergebnis = fehlercodesAbgleichen(fall);
      break;
    case "garantiezeit_pruefen":
      ergebnis = garantiezeitPruefen(fall);
      break;
    case "regel_nachschlagen":
      ergebnis = regelNachschlagen((input as { thema: string }).thema);
      break;
    default:
      ergebnis = { fehler: `Unbekanntes Tool: ${name}` };
  }
  return JSON.stringify(ergebnis, null, 2);
}
