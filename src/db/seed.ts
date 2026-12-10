// Seed: loads the fictional example cases from daten/faelle/*.json into the database.
// Run:  npm run db:seed
//
// Safe by design: it never deletes anything. If the cases table already has
// rows, it stops, so running it twice does not create duplicates.

import { alleFallIds, regelnPruefen } from "../regelpruefung.ts";
import { fallLaden } from "../tools.ts";
import { anzahlFaelle, fallSpeichern } from "./faelle.ts";

// tsx does not read .env by itself
try {
  process.loadEnvFile();
} catch {
  // No .env file: use the real environment variables
}

const anzahl = await anzahlFaelle();
if (anzahl > 0) {
  console.log(`Die Tabelle "cases" hat schon ${anzahl} Fälle. Seed wird nicht ausgeführt.`);
  process.exit(0);
}

for (const id of alleFallIds()) {
  const fall = fallLaden(id);
  // The status comes from the same rule check that the website uses
  const { status } = regelnPruefen(fall);
  const neueId = await fallSpeichern(fall, status);
  console.log(`${id} -> Fall #${neueId} (${status})`);
}

console.log("Fertig.");
