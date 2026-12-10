// Home page: all cases from the database with the result of the fixed rule check.
// Runs on the server, code only, no Claude, so it costs nothing.

import Link from "next/link";
import { alleFaelleLaden, fallNummer } from "../src/db/faelle.ts";
import { regelnPruefen, type Pruefergebnis } from "../src/regelpruefung.ts";
import { Icon, ICONS } from "./icons.tsx";

// Render on every request (not once at build time), so new cases show up at once
export const dynamic = "force-dynamic";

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

function FallKarte({ ergebnis, istNeu }: { ergebnis: Pruefergebnis; istNeu: boolean }) {
  const { fall, befunde, status } = ergebnis;
  const bereit = status === "Bereit";

  return (
    <article className={`karte ${bereit ? "ist-bereit" : "ist-rueckfrage"} ${istNeu ? "ist-neu" : ""}`}>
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

export default async function Fallübersicht({
  searchParams,
}: {
  searchParams: Promise<{ neu?: string }>;
}) {
  const faelle = await alleFaelleLaden();
  const ergebnisse = faelle.map(regelnPruefen);

  // After saving, the form sends us to "/?neu=6": highlight that case
  const { neu } = await searchParams;
  const neueFallId = neu && /^\d+$/.test(neu) ? fallNummer(Number(neu)) : null;
  const neuGefunden = ergebnisse.some((e) => e.fall.id === neueFallId);
  const bereit = ergebnisse.filter((e) => e.status === "Bereit").length;

  return (
    <>
      <main className="seite">
        <header className="kopf kopf-mit-aktion">
          <div>
            <h1>Fallübersicht</h1>
            <p>Garantiefälle vor der Einreichung prüfen: fehlende und widersprüchliche Angaben finden.</p>
          </div>
          <Link href="/faelle/neu" className="knopf knopf-primaer">
            <Icon d={ICONS.plus} />
            Neuer Fall
          </Link>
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

        {neuGefunden && (
          <p className="erfolg" role="status">
            <Icon d={ICONS.check} />
            {neueFallId} wurde gespeichert.
          </p>
        )}

        <p className="info">
          <Icon d={ICONS.info} className="info-icon" />
          <span>
            <strong>Stufe 1:</strong> feste Regelprüfung im Code (Pflichtfelder, Garantiezeit,
            Fehlercode- und Fotopflicht). Die inhaltliche Prüfung durch die KI folgt.
          </span>
        </p>

        <section className="raster">
          {ergebnisse.map((e) => (
            <FallKarte key={e.fall.id} ergebnis={e} istNeu={e.fall.id === neueFallId} />
          ))}
        </section>
      </main>
    </>
  );
}
