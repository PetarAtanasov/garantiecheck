// Prints the tool results WITHOUT Claude (free, no API key needed).
// Run:  npm run tools-testen

import { alleFallIds } from "./regelpruefung.ts";
import {
  fallLaden,
  fehlercodesAbgleichen,
  garantiezeitPruefen,
  pflichtfelderPruefen,
} from "./tools.ts";

for (const id of alleFallIds()) {
  const fall = fallLaden(id);
  console.log(`\n===== ${id} =====`);
  console.log("Pflichtfelder:", pflichtfelderPruefen(fall));
  console.log("Fehlercodes:  ", fehlercodesAbgleichen(fall));
  console.log("Garantiezeit: ", garantiezeitPruefen(fall));
}
