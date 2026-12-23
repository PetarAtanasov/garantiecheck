// List of rule check findings, used on the overview cards and the detail page.

import type { Befund } from "../src/regelpruefung.ts";
import { Icon, ICONS } from "./icons.tsx";

export function BefundListe({ befunde }: { befunde: Befund[] }) {
  if (befunde.length === 0) {
    return (
      <p className="ok">
        <Icon d={ICONS.check} className="befund-icon" />
        Keine Regelverstösse gefunden.
      </p>
    );
  }

  return (
    <ul className="befunde">
      {befunde.map((b, i) => (
        <li key={i}>
          <Icon d={ICONS.alert} className="befund-icon" />
          <span>
            <span className="regel">{b.regel}</span>
            {b.text}
          </span>
        </li>
      ))}
    </ul>
  );
}
