// Reading cases from the database.
// Turns database rows into the same `Fall` type that the rule check uses,
// so regelpruefung.ts does not need to know where the data comes from.

import { asc, count, eq } from "drizzle-orm";
import { istBeispielfall } from "../limits.ts";
import type { Fall } from "../tools.ts";
import { getDb } from "./client.ts";
import { attachments, cases, faultCodes } from "./schema.ts";

// 1 -> "fall-001", same look as the old JSON file names
export function fallNummer(id: number): string {
  return `fall-${String(id).padStart(3, "0")}`;
}

// "fall-006" -> 6 (used for links like /faelle/6)
export function idAusFallNummer(nummer: string): number {
  return Number(nummer.replace("fall-", ""));
}

type FallZeile = typeof cases.$inferSelect;
type CodeZeile = typeof faultCodes.$inferSelect;
type AnhangZeile = typeof attachments.$inferSelect;

// Builds one Fall from its database rows
function zeileZuFall(zeile: FallZeile, codes: CodeZeile[], anhaenge: AnhangZeile[]): Fall {
  return {
    id: fallNummer(zeile.id),
    fahrzeug: { modell: zeile.modell, fin: zeile.fin },
    erstzulassung: zeile.erstzulassung,
    km_stand: zeile.km_stand,
    reparaturdatum: zeile.reparaturdatum,
    schadensart: zeile.schadensart,
    beschreibung: zeile.beschreibung,
    fehlercodes: codes
      .filter((c) => c.case_id === zeile.id)
      .map((c) => ({ code: c.code, beschreibung: c.beschreibung })),
    fotos: anhaenge.filter((a) => a.case_id === zeile.id && a.typ === "Foto").map((a) => a.url),
  };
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

  return fallZeilen.map((zeile) => zeileZuFall(zeile, codeZeilen, anhangZeilen));
}

// One case with its creation time, or null if the id does not exist
export async function fallLadenNachId(
  id: number,
): Promise<{ fall: Fall; erstelltAm: Date } | null> {
  const db = getDb();

  const [fallZeilen, codeZeilen, anhangZeilen] = await Promise.all([
    db.select().from(cases).where(eq(cases.id, id)),
    db.select().from(faultCodes).where(eq(faultCodes.case_id, id)).orderBy(asc(faultCodes.id)),
    db.select().from(attachments).where(eq(attachments.case_id, id)).orderBy(asc(attachments.id)),
  ]);

  const zeile = fallZeilen[0];
  if (!zeile) return null;
  return { fall: zeileZuFall(zeile, codeZeilen, anhangZeilen), erstelltAm: zeile.erstellt_am };
}

export async function anzahlFaelle(): Promise<number> {
  const [{ anzahl }] = await getDb().select({ anzahl: count() }).from(cases);
  return anzahl;
}

// Stores a case with its fault codes and photos. Returns the new id.
export async function fallSpeichern(fall: Fall, status: string): Promise<number> {
  const db = getDb();

  const [neu] = await db
    .insert(cases)
    .values({
      modell: fall.fahrzeug.modell,
      fin: fall.fahrzeug.fin,
      erstzulassung: fall.erstzulassung,
      km_stand: fall.km_stand,
      reparaturdatum: fall.reparaturdatum,
      schadensart: fall.schadensart,
      beschreibung: fall.beschreibung,
      status,
    })
    .returning({ id: cases.id });

  if (fall.fehlercodes.length > 0) {
    await db.insert(faultCodes).values(
      fall.fehlercodes.map((fc) => ({ case_id: neu.id, code: fc.code, beschreibung: fc.beschreibung })),
    );
  }

  if (fall.fotos.length > 0) {
    await db
      .insert(attachments)
      .values(fall.fotos.map((datei) => ({ case_id: neu.id, typ: "Foto", url: datei })));
  }

  return neu.id;
}

// Deletes one case. Returns false if it is protected or does not exist.
// Its fault codes and attachments go with it (onDelete: "cascade" in schema.ts).
export async function fallLoeschen(id: number): Promise<boolean> {
  // Checked here and not only in the UI: anyone can call a Server Action directly
  if (istBeispielfall(id)) return false;

  const geloescht = await getDb()
    .delete(cases)
    .where(eq(cases.id, id))
    .returning({ id: cases.id });
  return geloescht.length > 0;
}
