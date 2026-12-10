// Seed: loads the fictional example cases from daten/faelle/*.json into the database.
// Run:  npm run db:seed
//
// Safe by design: it never deletes anything. If the cases table already has
// rows, it stops, so running it twice does not create duplicates.

import { count } from "drizzle-orm";
import { alleFallIds, regelnPruefen } from "../regelpruefung.ts";
import { fallLaden } from "../tools.ts";
import { getDb } from "./client.ts";
import { attachments, cases, faultCodes } from "./schema.ts";

// tsx does not read .env by itself
try {
  process.loadEnvFile();
} catch {
  // No .env file: use the real environment variables
}

const db = getDb();

const [{ anzahl }] = await db.select({ anzahl: count() }).from(cases);
if (anzahl > 0) {
  console.log(`Die Tabelle "cases" hat schon ${anzahl} Fälle. Seed wird nicht ausgeführt.`);
  process.exit(0);
}

for (const id of alleFallIds()) {
  const fall = fallLaden(id);
  // The status comes from the same rule check that the website uses
  const { status } = regelnPruefen(fall);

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
      fall.fehlercodes.map((fc) => ({
        case_id: neu.id,
        code: fc.code,
        beschreibung: fc.beschreibung,
      })),
    );
  }

  if (fall.fotos.length > 0) {
    await db.insert(attachments).values(
      fall.fotos.map((datei) => ({ case_id: neu.id, typ: "Foto", url: datei })),
    );
  }

  console.log(`${id} -> Fall #${neu.id} (${status})`);
}

console.log("Fertig.");
