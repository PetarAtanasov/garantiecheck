# GarantieCheck

Web-App, die Garantiefälle aus der Kfz-Werkstatt prüft, bevor sie eingereicht werden. Sie findet fehlende Angaben und Verstösse gegen formale Regeln. Eingereicht wird immer vom Menschen.

**Live-Demo:** https://garantiecheck.vercel.app

## Warum dieses Projekt

Garantieanträge scheitern selten an der Technik, sondern an fehlenden oder unklaren Angaben: kein Kilometerstand, kein Fehlercode, kein Foto. Das kenne ich aus meiner Arbeit in Werkstatt und Garantieabwicklung. Jede Rückfrage kostet Zeit und verzögert die Vergütung.

## Stand

Fertig:

- Fälle erfassen, speichern, ansehen und löschen
- Eingaben mit Zod prüfen (Datum, Kilometerstand, Format der Fehlercodes)
- Feste Regelprüfung im Code, ohne KI
- Fallübersicht mit Status «Bereit» oder «Rückfrage»

In Arbeit:

- KI-Agent mit der Claude API für inhaltliche Prüfungen, zum Beispiel ob ein Fehlercode zum beschriebenen Schaden passt. Die Agenten-Schleife gibt es als Kommandozeilen-Skript ([src/agent.ts](src/agent.ts)), in der Web-App ist sie noch nicht eingebaut.

Geplant sind Rückfragen, ein Antragsentwurf und die Suche in Garantiebedingungen. Mehr dazu im [Konzept](docs/konzept.md).

## Regeln im Code, Inhalt durch KI

Was sich eindeutig berechnen lässt, prüft normaler TypeScript-Code. Das ist kostenlos, liefert immer dasselbe Ergebnis und lässt sich testen. Die KI soll nur übernehmen, was Code nicht kann.

| Regel | Prüfung |
|---|---|
| Pflichtfelder | Modell, FIN, Erstzulassung, Kilometerstand, Reparaturdatum, Schadensart, Beschreibung |
| R1 | Reparatur innerhalb von 24 Monaten ab Erstzulassung |
| R2 | Fehlercode bei elektrischen und elektronischen Schäden |
| R3 | Beschreibung mit mindestens 40 Zeichen |
| R4 | Foto bei Karosserie- und mechanischen Schäden |
| R5 | Kilometerstand grösser als 0 |

Die Werte stehen in [rules/pruefregeln.json](rules/pruefregeln.json).

## Technik

- Next.js (App Router), React, TypeScript
- PostgreSQL bei Neon, Drizzle ORM
- Zod für die Validierung
- Vitest für Tests
- Anthropic TypeScript SDK für den Agenten
- Deployment auf Vercel

## Lokal starten

Entwickelt mit Node.js 24. Nötig ist eine PostgreSQL-Datenbank bei Neon.

```bash
git clone https://github.com/PetarAtanasov/garantiecheck.git
cd garantiecheck
npm install
cp .env.example .env    # DATABASE_URL eintragen
npm run db:migrate      # Tabellen anlegen
npm run db:seed         # fünf Beispielfälle laden
npm run dev             # http://localhost:3000
```

`ANTHROPIC_API_KEY` braucht nur das Agenten-Skript: `npm run pruefen -- fall-001`. Jeder Lauf verursacht API-Kosten.

Prüfungen:

```bash
npm test
npm run typecheck
npm run lint
```

## Aufbau

| Pfad | Inhalt |
|---|---|
| `app/` | Seiten, Formular und Server Actions |
| `src/regelpruefung.ts` | Feste Regelprüfung |
| `src/fall-schema.ts` | Validierung des Formulars |
| `src/tools.ts`, `src/agent.ts` | Tools und Schleife des KI-Agenten |
| `src/db/` | Schema, Abfragen und Beispieldaten laden |
| `daten/faelle/` | Fünf erfundene Beispielfälle |

## Daten

Alle Fahrzeuge, Fälle und Garantieregeln sind erfunden. Es werden keine echten Herstellerrichtlinien verwendet.
