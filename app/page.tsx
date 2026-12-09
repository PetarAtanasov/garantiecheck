// Home page: all cases with the result of the fixed rule check.
// Runs on the server, code only, no Claude, so it costs nothing.

import { alleFaellePruefen } from "../src/regelpruefung.ts";

export default function Fallübersicht() {
  const ergebnisse = alleFaellePruefen();
  const bereit = ergebnisse.filter((e) => e.status === "Bereit").length;

  return (
    <main className="seite">
      <header className="kopf">
        <h1>GarantieCheck</h1>
        <p className="untertitel">
          Vorprüfung von Garantiefällen, bevor sie eingereicht werden.
        </p>
        <p className="hinweis">
          Demo mit fiktiven Fällen · Stufe 1: feste Regelprüfung im Code (ohne KI)
        </p>
      </header>

      <section className="zusammenfassung">
        <div>
          <strong>{ergebnisse.length}</strong> Fälle
        </div>
        <div>
          <strong>{bereit}</strong> bereit
        </div>
        <div>
          <strong>{ergebnisse.length - bereit}</strong> mit Rückfragen
        </div>
      </section>

      <ul className="liste">
        {ergebnisse.map(({ fall, befunde, status }) => (
          <li key={fall.id} className="karte">
            <div className="karte-kopf">
              <div>
                <span className="fall-id">{fall.id}</span>
                <h2>{fall.fahrzeug.modell ?? "Modell fehlt"}</h2>
              </div>
              <span className={status === "Bereit" ? "status bereit" : "status rueckfrage"}>
                {status}
              </span>
            </div>

            <dl className="daten">
              <dt>Schadensart</dt>
              <dd>{fall.schadensart ?? "–"}</dd>
              <dt>Kilometerstand</dt>
              <dd>{fall.km_stand != null ? `${fall.km_stand.toLocaleString("de-CH")} km` : "–"}</dd>
              <dt>Erstzulassung</dt>
              <dd>{fall.erstzulassung ?? "–"}</dd>
              <dt>Reparatur</dt>
              <dd>{fall.reparaturdatum ?? "–"}</dd>
              <dt>Fehlercodes</dt>
              <dd>
                {fall.fehlercodes.length > 0
                  ? fall.fehlercodes.map((c) => c.code).join(", ")
                  : "–"}
              </dd>
            </dl>

            <p className="beschreibung">{fall.beschreibung ?? "Keine Beschreibung"}</p>

            {befunde.length > 0 ? (
              <ul className="befunde">
                {befunde.map((b, i) => (
                  <li key={i}>
                    <span className="regel">{b.regel}</span>
                    {b.text}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="ok">Keine Regelverstösse gefunden.</p>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}
