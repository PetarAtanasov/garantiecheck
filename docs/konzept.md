# Konzept: GarantieCheck – KI-Agent für die Garantieabwicklung (v2)

Stand: 9. Dezember 2026 · Petar
Quelle: übernommen aus dem PDF „Konzept GarantieCheck – KI-Agent für die Garantieabwicklung (v2)“.

## Ausgangslage & Problem

Garantieanträge scheitern selten an der Technik, sondern an fehlenden oder unklaren Angaben. Das kenne ich aus mehreren Jahren in Werkstatt und Garantieabwicklung.

Typische Gründe, warum ein Antrag zurückkommt:

- Pflichtangaben fehlen, z. B. Kilometerstand, Erstzulassung oder Reparaturdatum
- Fehlercodes aus der Diagnose fehlen oder passen nicht zum beschriebenen Schaden
- Die Schadensursache ist zu ungenau beschrieben
- Fotos oder Belege fehlen

Jede Rückfrage kostet Zeit in Werkstatt und Verwaltung und verzögert die Vergütung.

## Ziel & Zielgruppe

GarantieCheck prüft einen Garantiefall, bevor er eingereicht wird. Ein KI-Agent erkennt fehlende oder widersprüchliche Angaben, belegt seine Hinweise mit Stellen aus den Garantiebedingungen und schreibt einen sauberen Antragsentwurf.

- **Zielgruppe:** Kfz-Mechatroniker und Garantiesachbearbeiter in markengebundenen Werkstätten
- **Nutzen:** weniger Rückfragen, schnellere Einreichung, einheitliche Dokumentation
- **Portfolio-Ziel:** zeigen, dass ich eine KI-Anwendung so baue, wie Agenturen sie für Kunden liefern: Agent mit Tool Use, RAG mit Quellenangaben, messbare Qualität durch Evals, eigener MCP-Server, kontrollierte Kosten, live deployt. Und das für ein Problem, das ich aus der Praxis kenne.

## Neu in Version 2

Version 2 erweitert das MVP um die Fähigkeiten, die in Stellenanzeigen für KI-Entwickler am häufigsten verlangt werden.

| Erweiterung | Was sie zeigt |
|---|---|
| Klare Trennung Regeln vs. KI | Ich weiß, wann ein LLM sinnvoll ist und wann normaler Code reicht |
| RAG über Garantiebedingungen | Suche in Dokumenten mit Quellenangabe, die häufigste Kundenanfrage an Agenturen |
| Evals mit 20 Testfällen | Qualität wird gemessen, nicht geschätzt |
| Eigener MCP-Server | Die Prüf-Tools laufen auch in Claude Desktop und anderen MCP-Clients |
| Kosten-Dashboard | Token und Euro pro Prüfung, wichtig für Kundengespräche |
| Foto-Analyse (Vision) | Multimodale Eingaben, nicht nur Text |

## Funktionsumfang

Das MVP umfasst fünf Funktionen, Version 2 fügt fünf weitere hinzu. Alles unter „Später“ kommt erst nach dem Live-Demo.

| Funktion | Was sie macht | Phase |
|---|---|---|
| Fall erfassen | Formular für Fahrzeugdaten, Kilometerstand, Fehlercodes, Arbeitsbeschreibung, Fotos | MVP |
| Agenten-Prüfung | Regelprüfung im Code, danach prüft Claude mit Tools auf inhaltliche Lücken und Widersprüche | MVP |
| Rückfragen | Der Agent stellt gezielte Fragen, der Nutzer ergänzt, der Agent prüft erneut | MVP |
| Antragsentwurf | Strukturierter Entwurf zum Kopieren oder als PDF | MVP |
| Fallübersicht | Dashboard aller Fälle mit Status: Entwurf, Rückfrage, Bereit | MVP |
| Evals | 20 fiktive Testfälle mit erwartetem Ergebnis, Trefferquote im Dashboard | v2 |
| Bedingungen durchsuchen (RAG) | Agent sucht in fiktiven Garantiebedingungen und zitiert die Fundstelle | v2 |
| MCP-Server | Prüf-Tools als eigener MCP-Server, nutzbar in Claude Desktop | v2 |
| Kosten-Dashboard | Token, Laufzeit und Kosten pro Prüfung | v2 |
| Foto-Analyse | Agent prüft, ob ein Foto das beschriebene Bauteil zeigt | v2 |
| Mehrsprachigkeit | Deutsch, Französisch, Italienisch | Später |
| Statistik | Häufigste Fehlerarten und Rückfragegründe | Später |

## Warum KI – und wo nicht

Feste Regeln prüft normaler Code, Claude übernimmt nur, was Code nicht kann. So bleibt die Prüfung nachvollziehbar, günstig und testbar.

| Prüfung | Wer prüft | Beispiel |
|---|---|---|
| Pflichtfelder vorhanden | Code | Kilometerstand fehlt |
| Garantiefrist | Code | Erstzulassung älter als 2 Jahre |
| Formale Pflicht je Schadensart | Code | Elektrischer Schaden ohne Fehlercode |
| Fehlercode passt zum Schaden | Claude | P0300 (Zündaussetzer) bei beschriebenem Getriebeschaden |
| Ursache ausreichend beschrieben | Claude | „Motor defekt“ ohne Befund und Messwerte |
| Passende Stelle in den Bedingungen | Claude + RAG | Turbolader-Schaden erfordert Foto des Bauteils, Abschnitt 4.2 |
| Gezielte Rückfragen formulieren | Claude | „Welche Messwerte hatte der Ladedruck?“ |
| Antragsentwurf schreiben | Claude | Strukturierter Text aus allen Angaben |

Im Interview ist das die Antwort auf die wichtigste Frage: „Wozu brauchst du dafür ein LLM?“

## Ablauf eines Falls

Der Agent prüft so lange, bis keine Lücken mehr offen sind. Erst dann entsteht der Entwurf, und eingereicht wird immer vom Menschen.

```
Fall erfassen → Regelprüfung (Code, JSON-Regeln) → Agenten-Prüfung (Claude, Tools, RAG)
                      ↑                                        │
                      │                                 Lücken offen?
                      │                          ja ↙                ↘ nein
          Nutzer ergänzt ← Rückfragen (Agent)          Antragsentwurf (Status: Bereit)
          (höchstens 3 Runden)                                  │
                                                     Mensch reicht ein (nie automatisch)
```

Die Schleife über Rückfragen ist auf 3 Runden begrenzt, damit Kosten und Wartezeit kalkulierbar bleiben.

## Architektur & Tech-Stack

Claude entscheidet, welches Tool als Nächstes gebraucht wird; das Backend führt es aus und speichert jedes Ergebnis mit Token und Kosten in `agent_runs`.

Web-App und MCP-Server nutzen dieselben Prüf-Tools:

- Werkstatt-Nutzer im Browser → Next.js Frontend → API Routes (Agent-Schleife, Rate Limit) ↔ Claude API (Tool Use, Vision)
- Claude Desktop oder anderer MCP-Client → MCP-Server `garantiecheck-mcp`
- Beide → gemeinsame Prüf-Tools: `pflichtfelder_pruefen` · `fehlercodes_abgleichen` · `bedingungen_suchen` · `fall_laden`
- Prüf-Tools → PostgreSQL mit pgvector (Fälle, agent_runs, Dokumente, Embeddings, Evals) und Prüfregeln (JSON-Datei im Projekt)

Tech-Stack:

- **Frontend & Backend:** Next.js mit API Routes in Node.js, TypeScript
- **KI:** Claude API mit Tool Use und Vision, Prompt Caching für Systemprompt und Regeln
- **Datenbank:** PostgreSQL mit pgvector, gehostet z. B. bei Neon oder Supabase
- **MCP:** eigener Server mit dem offiziellen TypeScript-SDK
- **Tests:** Eval-Skript mit 20 Testfällen, dazu Unit-Tests für die Regelprüfung
- **Deployment:** Vercel, Code auf GitHub, Evals laufen bei jedem Push über GitHub Actions

## Datenmodell

Sieben Tabellen in PostgreSQL decken MVP und Version 2 ab; die ersten vier entsprechen dem ursprünglichen MVP.

| Tabelle | Wichtige Felder | Phase |
|---|---|---|
| cases | id, fahrzeug (Modell, FIN fiktiv), erstzulassung, km_stand, reparaturdatum, beschreibung, status | MVP |
| fault_codes | id, case_id, code, beschreibung | MVP |
| attachments | id, case_id, typ (Foto, Beleg), url | MVP |
| agent_runs | id, case_id, ergebnis (Lücken, Widersprüche), fragen, entwurf, input_tokens, output_tokens, kosten_eur, dauer_ms, erstellt_am | MVP, Kosten in v2 |
| documents | id, titel, abschnitt, text | v2 |
| document_chunks | id, document_id, text, embedding (pgvector) | v2 |
| eval_runs | id, testfall, erwartet, gefunden, bestanden, modell, erstellt_am | v2 |

Die festen Prüfregeln liegen als JSON-Datei im Projekt (`rules/pruefregeln.json`) und lassen sich ohne Codeänderung anpassen.

## RAG über Garantiebedingungen

Der Agent belegt jeden Hinweis mit einer Fundstelle aus fiktiven Garantiebedingungen, z. B. „Abschnitt 4.2: Bei Turbolader-Schäden ist ein Foto des Bauteils Pflicht“.

1. Ich schreibe 15 bis 20 Seiten eigene, erfundene Garantiebedingungen und Reparaturhinweise.
2. Die Texte werden nach Abschnitten zerlegt und als Embeddings in PostgreSQL mit pgvector gespeichert. Eine eigene Vektordatenbank ist nicht nötig.
3. Claude ruft das Tool `bedingungen_suchen` auf, bekommt die passendsten Abschnitte und zitiert Titel und Abschnittsnummer.
4. Im Ergebnis ist jede Fundstelle anklickbar und zeigt den Originaltext.

Warum das zählt: „KI, die auf unsere Dokumente antwortet“ ist die häufigste Anfrage, die Agenturen von Kunden bekommen. Quellenangaben zeigen, dass ich Halluzinationen ernst nehme.

## Evals

Ziel: mindestens 18 von 20 Testfällen bestehen, und die Trefferquote steht sichtbar im Dashboard und im README.

- 20 fiktive Fälle als JSON, jeder mit erwartetem Ergebnis, z. B. „Kilometerstand fehlt“, „Fehlercode passt nicht“ oder „Fall ist vollständig“
- Mischung: 8 Fälle mit Regelverstößen, 8 mit inhaltlichen Widersprüchen, 4 vollständige Fälle als Gegenprobe
- Ein Skript (`npm run eval`) lässt alle Fälle durch den Agenten laufen und speichert das Ergebnis in `eval_runs`
- Bewertung: Regelprüfungen exakt, inhaltliche Prüfungen per Abgleich der erwarteten Stichworte
- Jede Änderung am Prompt oder Modell wird mit einem neuen Eval-Lauf verglichen

Im Interview kann ich dann mit echten Zahlen erzählen, welche Prompt-Änderung die Trefferquote von X auf Y verbessert hat.

## MCP-Server

Die Prüf-Tools gibt es zusätzlich als eigenen MCP-Server, damit sie auch in Claude Desktop oder anderen MCP-Clients laufen.

- Paket `garantiecheck-mcp` mit dem offiziellen TypeScript-SDK
- Tools: `pflichtfelder_pruefen`, `fehlercodes_abgleichen`, `bedingungen_suchen`, `fall_laden`
- Dieselbe Logik wie in der Web-App, nur über eine zweite Schnittstelle erreichbar
- Im README: Konfiguration für Claude Desktop und ein kurzes GIF, wie ein Fall direkt im Chat geprüft wird

Warum das zählt: Viele Agenturen bauen inzwischen MCP-Server für Kunden. Ein eigener Server zeigt, dass ich die aktuelle Entwicklung kenne.

## Kosten, Sicherheit & Betrieb

Das Live-Demo ist öffentlich, also müssen Kosten und Missbrauch begrenzt sein.

- **API-Schlüssel** nur auf dem Server, nie im Browser
- **Rate Limiting:** z. B. 10 Prüfungen pro Besucher und Tag, dazu ein festes Monatsbudget beim API-Anbieter
- **Demo-Modus:** 5 vorbereitete Fälle, die man ohne Anmeldung prüfen kann
- **Schleifen-Limit:** höchstens 8 Tool-Aufrufe pro Prüfung und 3 Rückfrage-Runden pro Fall
- **Fehlerbehandlung:** Zeitüberschreitung, API-Fehler und unvollständige Antworten werden abgefangen und verständlich angezeigt
- **Kosten-Dashboard:** Durchschnitt pro Prüfung in Token und Euro, Vergleich zweier Modelle (z. B. ein schnelles günstiges und ein stärkeres)
- **Prompt Caching** für Systemprompt und Regeln, um Kosten zu senken

## Abgrenzung & Datenschutz

Das Projekt nutzt ausschliesslich erfundene Daten und eigene, vereinfachte Regeln.

- Keine Daten, Dokumente oder internen Richtlinien von früheren Arbeitgebern oder Herstellern
- Fahrzeuge, Kunden, Fahrgestellnummern und Garantiebedingungen sind fiktiv
- Keine Herstellerlogos oder Markennamen in der Oberfläche
- Kein Anspruch, echte Herstellerportale zu ersetzen: GarantieCheck ist eine Vorprüfung vor der Einreichung
- Der Agent entscheidet nichts allein; der Mensch prüft und reicht ein

## Roadmap in 8 Wochenenden

Nach drei Wochenenden steht das MVP live, nach acht das vollständige Portfolio-Projekt. Wenn es länger dauert, ist das normal: Die Reihenfolge ist wichtiger als das Tempo.

1. **Grundgerüst:** Next.js-Projekt, PostgreSQL-Schema, Formular „Fall erfassen“, Fallübersicht, 5 fiktive Beispielfälle
2. **Agent:** Regelprüfung im Code, Claude API mit Tool Use, Ergebnis mit Lücken und Widersprüchen anzeigen
3. **Dialog & Entwurf:** Rückfragen-Schleife mit Limit, Antragsentwurf, Status im Dashboard, Rate Limiting, Deployment auf Vercel (MVP live)
4. **Evals:** 20 Testfälle, Eval-Skript, Trefferquote im Dashboard, erste Prompt-Verbesserungen messen
5. **RAG Teil 1:** fiktive Garantiebedingungen schreiben, in Abschnitte zerlegen, Embeddings mit pgvector
6. **RAG Teil 2:** Tool `bedingungen_suchen`, Quellenangaben im Ergebnis, Evals um Fundstellen erweitern
7. **MCP & Kosten:** MCP-Server mit den Prüf-Tools, Kosten-Dashboard, Prompt Caching, Foto-Analyse als einfache Version
8. **Feinschliff:** README mit Screenshots und Architektur-Skizze, 2-Minuten-Video, Projektkarte im Portfolio

## Präsentation im Portfolio & Interview

Das Projekt verbindet meine Werkstatt-Erfahrung mit KI-Entwicklung, und genau das soll die Präsentation zeigen.

- **Portfolio-Karte:** ein Satz zum Problem, ein Satz zur Lösung, Tags Next.js · TypeScript · PostgreSQL · pgvector · Claude API · MCP, Links zu Live-Demo und GitHub
- **README:** Problem, Screenshots, Architektur-Skizze, Abschnitt „Warum KI – und wo nicht“, Eval-Ergebnis, Kosten pro Prüfung, lokaler Start
- **Video (2 Minuten):** ein unvollständiger Fall wird erfasst, der Agent findet die Lücken und zitiert die Bedingungen, nach der Ergänzung entsteht der Entwurf; zum Schluss kurz Eval-Ergebnis und MCP in Claude Desktop
- **Zielgruppe für Bewerbungen:** KI-Agenturen, Anbieter von Software für Autohäuser und Werkstätten, Versicherer und Anbieter von Garantieverlängerungen, IT-Abteilungen von Autohausgruppen

Satz fürs Interview: „Ich habe in der Garantieabwicklung gesehen, wie viel Zeit fehlende Angaben kosten. Deshalb habe ich einen Agenten gebaut, der genau das vor der Einreichung prüft, seine Hinweise mit Quellen belegt und dessen Trefferquote ich messe.“
