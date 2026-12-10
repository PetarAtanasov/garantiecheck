"use client";

// The form itself. It runs in the browser ("use client") because it needs
// state: useActionState keeps the last result of the Server Action.

import { useActionState } from "react";
// limits.ts only holds plain numbers, so it is safe to use in the browser
import { MAX_FAELLE } from "../../../src/limits.ts";
import { formularAbsenden, type PruefZustand } from "./actions.ts";

const START: PruefZustand = { werte: {}, fehler: {}, ergebnis: null, meldung: null };

function Feld({
  name,
  label,
  hinweis,
  zustand,
  children,
  breit = false,
}: {
  name: string;
  label: string;
  hinweis?: string;
  zustand: PruefZustand;
  children: React.ReactNode;
  breit?: boolean;
}) {
  const fehler = zustand.fehler[name];
  return (
    <div className={`feld ${breit ? "feld-breit" : ""} ${fehler ? "hat-fehler" : ""}`}>
      <label htmlFor={name}>{label}</label>
      {children}
      {fehler ? (
        <span className="feld-fehler" id={`${name}-fehler`}>
          {fehler}
        </span>
      ) : hinweis ? (
        <span className="feld-hinweis">{hinweis}</span>
      ) : null}
    </div>
  );
}

export function FallFormular() {
  const [zustand, aktion, laeuft] = useActionState(formularAbsenden, START);
  const w = zustand.werte;

  // Shared props for every input: keep the entered value after "Prüfen"
  const eingabe = (name: string) => ({
    id: name,
    name,
    defaultValue: w[name] ?? "",
    "aria-invalid": zustand.fehler[name] ? true : undefined,
    "aria-describedby": zustand.fehler[name] ? `${name}-fehler` : undefined,
  });

  return (
    <div className="formular-layout">
      <form action={aktion} className="formular karte-flach" noValidate>
        <fieldset>
          <legend>Fahrzeug</legend>
          <div className="felder">
            <Feld name="modell" label="Modell" zustand={zustand}>
              <input {...eingabe("modell")} placeholder="z. B. Kombi X200" />
            </Feld>
            <Feld name="fin" label="FIN (fiktiv)" zustand={zustand}>
              <input {...eingabe("fin")} placeholder="17 Zeichen" maxLength={17} />
            </Feld>
            <Feld name="erstzulassung" label="Erstzulassung" zustand={zustand}>
              <input {...eingabe("erstzulassung")} type="date" />
            </Feld>
            <Feld name="km_stand" label="Kilometerstand" zustand={zustand}>
              <input {...eingabe("km_stand")} inputMode="numeric" placeholder="z. B. 38500" />
            </Feld>
          </div>
        </fieldset>

        <fieldset>
          <legend>Schaden &amp; Reparatur</legend>
          <div className="felder">
            <Feld name="reparaturdatum" label="Reparaturdatum" zustand={zustand}>
              <input {...eingabe("reparaturdatum")} type="date" />
            </Feld>
            <Feld name="schadensart" label="Schadensart" zustand={zustand}>
              {/* key: re-create the select so it shows the kept value after a check */}
              <select key={w.schadensart ?? ""} {...eingabe("schadensart")}>
                <option value="">– bitte wählen –</option>
                <option value="elektrisch">Elektrisch</option>
                <option value="elektronik">Elektronik</option>
                <option value="mechanisch">Mechanisch</option>
                <option value="karosserie">Karosserie</option>
              </select>
            </Feld>
            <Feld
              name="fehlercodes"
              label="Fehlercodes"
              hinweis="Mehrere mit Komma trennen, z. B. P0301, B1A21"
              zustand={zustand}
            >
              <input {...eingabe("fehlercodes")} placeholder="P0301" />
            </Feld>
            <Feld
              name="anzahl_fotos"
              label="Anzahl Fotos"
              hinweis="Foto-Upload folgt später"
              zustand={zustand}
            >
              <input {...eingabe("anzahl_fotos")} inputMode="numeric" placeholder="0" />
            </Feld>
            <Feld
              name="beschreibung"
              label="Beschreibung"
              hinweis="Symptom, festgestellte Ursache und durchgeführte Arbeit"
              zustand={zustand}
              breit
            >
              <textarea {...eingabe("beschreibung")} rows={5} />
            </Feld>
          </div>
        </fieldset>

        <div className="formular-fuss">
          {/* Both buttons submit the same form; name/value tells the server which one */}
          <button
            type="submit"
            name="aktion"
            value="pruefen"
            className="knopf knopf-sekundaer"
            disabled={laeuft}
          >
            Prüfen
          </button>
          <button
            type="submit"
            name="aktion"
            value="speichern"
            className="knopf knopf-primaer"
            disabled={laeuft}
          >
            {laeuft ? "Bitte warten …" : "Speichern"}
          </button>
          {zustand.meldung ? (
            <span className="feld-fehler" role="alert">
              {zustand.meldung}
            </span>
          ) : (
            <span className="feld-hinweis">Demo: höchstens {MAX_FAELLE} Fälle insgesamt.</span>
          )}
        </div>
      </form>

      <aside className="ergebnis karte-flach" aria-live="polite">
        <h2>Ergebnis der Regelprüfung</h2>
        {Object.keys(zustand.fehler).length > 0 ? (
          <p className="ergebnis-leer">Bitte zuerst die markierten Eingaben korrigieren.</p>
        ) : zustand.ergebnis === null ? (
          <p className="ergebnis-leer">Formular ausfüllen und „Prüfen“ klicken.</p>
        ) : (
          <div className={zustand.ergebnis.status === "Bereit" ? "ist-bereit" : "ist-rueckfrage"}>
            <span className="status">
              <span className="status-punkt" />
              {zustand.ergebnis.status}
            </span>
            {zustand.ergebnis.befunde.length > 0 ? (
              <ul className="befunde ergebnis-liste">
                {zustand.ergebnis.befunde.map((b, i) => (
                  <li key={i}>
                    <span>
                      <span className="regel">{b.regel}</span>
                      {b.text}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="ok ergebnis-liste">Keine Regelverstösse gefunden.</p>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
