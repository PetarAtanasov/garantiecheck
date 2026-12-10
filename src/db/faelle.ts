// Reading cases from the database.
// Turns database rows into the same `Fall` type that the rule check uses,
// so regelpruefung.ts does not need to know where the data comes from.

import { asc } from "drizzle-orm";
import type { Fall } from "../tools.ts";
import { getDb } from "./client.ts";
import { attachments, cases, faultCodes } from "./schema.ts";

// 1 -> "fall-001", same look as the old JSON file names
export function fallNummer(id: number): string {
  return `fall-${String(id).padStart(3, "0")}`;
}

export async function alleFaelleLaden(): Promise<Fall[]> {
  const db = getDb();

  // Three simple queries instead of one big join: easy to read, and with
  // a handful of demo cases the extra round trips do not matter.
  const [fallZeilen, codeZeilen, anhangZeilen] = await Promise.all([
    db.select().from(cases).orderBy(asc(cases.id)),
    db.select().from(faultCodes).orderBy(asc(faultCodes.id)),
    db.select().from(attachments).orderBy(asc(attachments.id)),
  ]);

  return fallZeilen.map((zeile) => ({
    id: fallNummer(zeile.id),
    fahrzeug: { modell: zeile.modell, fin: zeile.fin },
    erstzulassung: zeile.erstzulassung,
    km_stand: zeile.km_stand,
    reparaturdatum: zeile.reparaturdatum,
    schadensart: zeile.schadensart,
    beschreibung: zeile.beschreibung,
    fehlercodes: codeZeilen
      .filter((c) => c.case_id === zeile.id)
      .map((c) => ({ code: c.code, beschreibung: c.beschreibung })),
    fotos: anhangZeilen
      .filter((a) => a.case_id === zeile.id && a.typ === "Foto")
      .map((a) => a.url),
  }));
}
