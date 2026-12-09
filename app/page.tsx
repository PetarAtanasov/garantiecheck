// Home page: all cases with the result of the fixed rule check.
// Runs on the server, code only, no Claude, so it costs nothing.

import { alleFaellePruefen, type Pruefergebnis } from "../src/regelpruefung.ts";

// ---------- Small inline SVG icons (no icon library needed) ----------

function Icon({ d, className }: { d: string; className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

const ICONS = {
  shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z M9 12l2 2 4-4",
  folder: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  check: "M20 6 9 17l-5-5",
  alert: "M12 9v4 M12 17h.01 M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z",
  info: "M12 16v-4 M12 8h.01 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z",
};

// ---------- Helpers ----------

function datum(wert: string | null): string {
  if (!wert) return "–";
  return new Date(wert).toLocaleDateString("de-CH");
}

const SCHADENSART: Record<string, string> = {
  elektrisch: "Elektrisch",
  elektronik: "Elektronik",
  mechanisch: "Mechanisch",
  karosserie: "Karosserie",
};

// ---------- Components ----------

function Kennzahl({
  icon,
  wert,
  text,
  ton,
}: {
  icon: string;
  wert: number;
  text: string;
  ton: "neutral" | "gruen" | "orange";
}) {
  return (
    <div className={`kennzahl ton-${ton}`}>
      <span className="kennzahl-icon">
        <Icon d={icon} />
      </span>
      <div>
        <div className="kennzahl-wert">{wert}</div>
        <div className="kennzahl-text">{text}</div>
      </div>
    </div>
  );
}

function FallKarte({ ergebnis }: { ergebnis: Pruefergebnis }) {
  const { fall, befunde, status } = ergebnis;
  const bereit = status === "Bereit";

  return (
    <article className={`karte ${bereit ? "ist-bereit" : "ist-rueckfrage"}`}>
      <header className="karte-kopf">
        <div>
          <span className="fall-id">{fall.id}</span>
          <h2>{fall.fahrzeug.modell ?? "Modell fehlt"}</h2>
        </div>
        <span className="status">
          <span className="status-punkt" />
          {status}
        </span>
      </header>

      <dl className="daten">
        <div>
          <dt>Schadensart</dt>
          <dd>{fall.schadensart ? (SCHADENSART[fall.schadensart] ?? fall.schadensart) : "–"}</dd>
        </div>
        <div>
          <dt>Kilometerstand</dt>
          <dd>{fall.km_stand != null ? `${fall.km_stand.toLocaleString("de-CH")} km` : "–"}</dd>
        </div>
        <div>
          <dt>Erstzulassung</dt>
          <dd>{datum(fall.erstzulassung)}</dd>
        </div>
        <div>
          <dt>Reparatur</dt>
          <dd>{datum(fall.reparaturdatum)}</dd>
        </div>
        <div className="daten-breit">
          <dt>Fehlercodes</dt>
          <dd>
            {fall.fehlercodes.length > 0
              ? fall.fehlercodes.map((c) => (
                  <code key={c.code} className="code" title={c.beschreibung}>
                    {c.code}
                  </code>
                ))
              : "–"}
          </dd>
        </div>
      </dl>

      <p className="beschreibung">{fall.beschreibung ?? "Keine Beschreibung"}</p>

      <div className="befunde-bereich">
        {befunde.length > 0 ? (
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
        ) : (
          <p className="ok">
            <Icon d={ICONS.check} className="befund-icon" />
            Keine Regelverstösse gefunden.
          </p>
        )}
      </div>
    </article>
  );
}

// ---------- Page ----------

export default function Fallübersicht() {
  const ergebnisse = alleFaellePruefen();
  const bereit = ergebnisse.filter((e) => e.status === "Bereit").length;

  return (
    <>
      <nav className="leiste">
        <div className="leiste-inhalt">
          <span className="marke">
            <Icon d={ICONS.shield} className="marke-icon" />
            GarantieCheck
          </span>
          <span className="demo-badge">Demo · fiktive Daten</span>
        </div>
      </nav>

      <main className="seite">
        <header className="kopf">
          <h1>Fallübersicht</h1>
          <p>Garantiefälle vor der Einreichung prüfen: fehlende und widersprüchliche Angaben finden.</p>
        </header>

        <section className="kennzahlen" aria-label="Zusammenfassung">
          <Kennzahl icon={ICONS.folder} wert={ergebnisse.length} text="Fälle" ton="neutral" />
          <Kennzahl icon={ICONS.check} wert={bereit} text="Bereit" ton="gruen" />
          <Kennzahl
            icon={ICONS.alert}
            wert={ergebnisse.length - bereit}
            text="Mit Rückfragen"
            ton="orange"
          />
        </section>

        <p className="info">
          <Icon d={ICONS.info} className="info-icon" />
          <span>
            <strong>Stufe 1:</strong> feste Regelprüfung im Code (Pflichtfelder, Garantiezeit,
            Fehlercode- und Fotopflicht). Die inhaltliche Prüfung durch die KI folgt.
          </span>
        </p>

        <section className="raster">
          {ergebnisse.map((e) => (
            <FallKarte key={e.fall.id} ergebnis={e} />
          ))}
        </section>
      </main>
    </>
  );
}
