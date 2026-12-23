// Detail page of one case: /faelle/6
// The folder name [id] means: any value can stand here, Next.js passes it as params.id.

import Link from "next/link";
import { notFound } from "next/navigation";
import { fallLadenNachId } from "../../../src/db/faelle.ts";
import { istBeispielfall } from "../../../src/limits.ts";
import { regelnPruefen } from "../../../src/regelpruefung.ts";
import { BefundListe } from "../../BefundListe.tsx";
import { datum, kilometer, schadensart } from "../../format.ts";
import { Icon, ICONS } from "../../icons.tsx";
import { LoeschenKnopf } from "./LoeschenKnopf.tsx";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

// Only whole positive numbers are valid ids; anything else is "not found"
function idLesen(text: string): number | null {
  return /^\d{1,9}$/.test(text) ? Number(text) : null;
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  return { title: `Fall ${id} · GarantieCheck` };
}

export default async function FallDetail({ params }: Props) {
  const id = idLesen((await params).id);
  if (id === null) notFound();

  const geladen = await fallLadenNachId(id);
  if (!geladen) notFound();

  const { fall, erstelltAm } = geladen;
  const { status, befunde } = regelnPruefen(fall);
  const bereit = status === "Bereit";

  return (
    <main className="seite">
      <Link href="/" className="zurueck">
        ← Zur Fallübersicht
      </Link>

      <header className="kopf kopf-mit-aktion">
        <div>
          <span className="fall-id">{fall.id}</span>
          <h1>{fall.fahrzeug.modell ?? "Modell fehlt"}</h1>
          <p>Erfasst am {erstelltAm.toLocaleString("de-CH", { dateStyle: "medium", timeStyle: "short" })}</p>
        </div>
        <div className="detail-aktionen">
          <span className={`status ${bereit ? "ist-bereit" : "ist-rueckfrage"}`}>
            <span className="status-punkt" />
            {status}
          </span>
          {!istBeispielfall(id) && <LoeschenKnopf id={id} />}
        </div>
      </header>

      <div className="detail-layout">
        <div className="detail-haupt">
          <section className="karte-flach detail-block">
            <h2>Fahrzeug &amp; Schaden</h2>
            <dl className="daten">
              <div>
                <dt>FIN (fiktiv)</dt>
                <dd className="mono">{fall.fahrzeug.fin ?? "–"}</dd>
              </div>
              <div>
                <dt>Schadensart</dt>
                <dd>{schadensart(fall.schadensart)}</dd>
              </div>
              <div>
                <dt>Erstzulassung</dt>
                <dd>{datum(fall.erstzulassung)}</dd>
              </div>
              <div>
                <dt>Reparatur</dt>
                <dd>{datum(fall.reparaturdatum)}</dd>
              </div>
              <div>
                <dt>Kilometerstand</dt>
                <dd>{kilometer(fall.km_stand)}</dd>
              </div>
              <div>
                <dt>Fotos</dt>
                <dd>{fall.fotos.length}</dd>
              </div>
            </dl>
          </section>

          <section className="karte-flach detail-block">
            <h2>Beschreibung</h2>
            <p className="beschreibung detail-text">{fall.beschreibung ?? "Keine Beschreibung"}</p>
          </section>

          <section className="karte-flach detail-block">
            <h2>Fehlercodes</h2>
            {fall.fehlercodes.length > 0 ? (
              <ul className="code-liste">
                {fall.fehlercodes.map((c) => (
                  <li key={c.code}>
                    <code className="code">{c.code}</code>
                    <span>{c.beschreibung || "Keine Beschreibung"}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="ergebnis-leer">Keine Fehlercodes erfasst.</p>
            )}
          </section>
        </div>

        <aside className="detail-seite">
          <section className="karte-flach detail-block">
            <h2>Regelprüfung</h2>
            <BefundListe befunde={befunde} />
          </section>

          <section className="karte-flach detail-block ki-platzhalter">
            <h2>
              <Icon d={ICONS.info} /> KI-Prüfung
            </h2>
            <p className="ergebnis-leer">
              Folgt in Schritt 2: Claude prüft, ob Fehlercode und Beschreibung zusammenpassen
              und formuliert Rückfragen.
            </p>
          </section>
        </aside>
      </div>
    </main>
  );
}
