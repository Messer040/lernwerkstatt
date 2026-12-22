# Auftrag «Abwechslung Runde 2» (für alle Bau-Agenten)

Ziel (Elias, 21.12.): Er soll das Prinzip lernen, nicht ein Muster. Fast alle Aufgaben haben heute ein Bild mit fertigen Werten. Es fehlen andere Formen.

## Dein Arbeitsordner
- Nur in deinem Worktree arbeiten: `W` = Pfad aus deinem Auftrag. Er ist ein eigener git-Zweig. Nie in `/home/user/lernwerkstatt` schreiben. Privates Repo `/home/user/lernwerkstatt-unterlagen` (= `P`): nur lesen.
- **Nur in deinen Kapitelordnern** ändern: neu `abwechslung.ts` (bei Bedarf `bilder-abwechslung.ts`) und die Einbindung in `index.ts` des Kapitels (`...ABWECHSLUNG`). Gibt es `abwechslung.ts` schon: neue Datei `abwechslung2.ts`, Export `ABWECHSLUNG2`. Dazu ein Test pro Agent: `app/tests/abwechslung2-<deinname>-buch.test.ts`.
- Nicht ändern: `core/`, `faecher/index.ts`, `formeln.ts`, `exakt.ts`, `begriffe.ts`, `docs/`, `neu/`, `bildcheck/ausnahmen.json`, bestehende Aufgaben. Findest du dort einen Fehler: nur im Schlussbericht melden.
- Kein `npm run build`, kein Push. Am Schluss (und nach jedem fertigen Kapitel) in deinem Worktree committen: kurze deutsche Nachricht, Schlusszeilen
  `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>` und `Claude-Session: https://claude.ai/code/session_01JnffDyw1mCzx1dg9uBWB6V`.
- Keine weiteren Agenten starten. Der Rechner hat nur 4 Kerne für 13 Agenten: nur gezielt testen, nichts wiederholt im Vollauf.

## Zuerst lesen
`W/CLAUDE.md` (gilt ganz, vor allem «Rezept pro Kapitel», «Regel für Antworten», Farben), `P/unterlagen/buecher/arbeitsbuch-physik/STIL.md`, Muster `W/app/src/faecher/physik/reibung/abwechslung.ts` mit `bilder-abwechslung.ts`. Dann pro Kapitel: die bestehenden Aufgaben (Titel und Texte, damit nichts doppelt ist), `index.ts` (Karten), Bausteine in `bilder.ts`.

## Pro Kapitel bauen (4–5 Aufgaben, wenn im Auftrag nichts anderes steht)
1. **Mindestens 2 nur mit Text** (kein `draw`): Der Text beschreibt die Situation so vollständig, dass man die Skizze eindeutig selbst machen kann, und sagt «Mach zuerst eine Skizze». Das Bild kommt erst in der Lösung (`loesungsbild`). In Theorie-Kapiteln geht statt Rechnen auch: selbst skizzieren und dann Fragen zur Skizze beantworten (Lage, Anzahl, Reihenfolge, Masse).
2. **Mindestens 1 Tabelle oder Kennlinie**: Messwerte, Wertetabelle oder Diagramm auswerten (HTML-Tabelle `class="tabelle"` wie im Muster).
3. **Mindestens 1 «Wert aus dem Tabellenbuch holen»**: Der Text nennt, was fehlt und wo man sucht (Tabelle, Stichwort), aber nicht den Wert. Der Wert ist eine eigene Teilfrage. Wert nur nehmen, wenn du ihn im Buch selbst gesehen hast.
4. Dazu Familien mischen: umgekehrt, Fehler finden, abschätzen, was wäre wenn, überflüssige Angaben, gemischte Einheiten. Nicht jede Aufgabe gleich aufbauen. Stufen 1–3 mischen.
Passt eine Form in einem Kapitel wirklich nicht, lass sie weg und melde es. Keine erzwungenen Aufgaben: Lieber 3 gute als 5 schwache. Jede Aufgabe muss für einen Konstrukteur-Lernenden sinnvoll und fachlich realistisch sein.

## Regeln, die oft verletzt werden
- Zahlenwerte zu Werkstoffen/Stoffen/Normteilen nur aus dem Tabellenbuch Metall; Begriffe, Darstellung, Zeichnungsnormen nach dem Normen-Auszug. Bücher als Text: `P/unterlagen/buecher/<buch>/text/`; Seitenbild zur Kontrolle über `INHALT.md`/`README.md` im jeweiligen Ordner bzw. `P/unterlagen/pdf/`. Der OCR-Text ist unsicher: jeden Tabellenwert im Seitenbild prüfen. Findest du einen Wert nicht: andere Aufgabe bauen. Nie Werte, Normnummern oder Buchstellen erfinden. `src` nur setzen, wenn die Stelle wirklich die Vorlage ist; sonst weglassen oder «eigene Aufgabe» so, wie es im Kapitel üblich ist.
- **Gedruckte Seitenzahlen von Elias weichen von den PDFs ab**: Im Aufgabentext Tabelle oder Stichwort nennen, Seite so angeben, wie es das Kapitel schon tut.
- Kein Buchtext und kein Buchbild ins Repo. Keine Noten, keine Lehrertexte, nichts Privates.
- Texte: einfaches klares Deutsch, kurze Sätze, ss statt ß, «Warnung:» vor gefährlichen Handlungen. Rechnet eine Aufgabe mit g, steht g = 9,81 m/s² im Text. Annahmen stehen im Text.
- Auswahlfragen: Antworten gleich lang und gleich genau, nahe Verwandte, richtige Antwort gemischt (`W(...)`/`ord`), keine Normnummer in Antworten, jede falsche Antwort mit eigener Erklärung, keine zweite Antwort darf auch stimmen.
- `exakt: true` für Anzahl, Tabellenwert, Zähnezahl, Umwandlung. Bei Tabellenwerten `d` setzen. 1,5 % Toleranz sonst.
- `gen`: Zufallswerte müssen immer realistisch sein (Extremfälle prüfen). `erst(...)` für den ersten Aufruf mit Buchwerten.
- `fehler`: 2–4 typische Fehlwerte mit hilfreicher Meldung. `tipps`: 3 Stufen. `loesung`: erste Zeile «Formel ohne Zahlen: …», dann Formel → umstellen → einsetzen mit Einheiten → Resultat fett.
- Bilder: `docs/ZEICHENNORM.md` beachten. Wellen in der Ansicht mit Volllinie an jedem Absatz, offene Bohrungen im Schnitt mit Kanten (`docs/STIRNKANTEN.md`), Mittellinien, Schraffur. Feste Farben. Vorhandene Bausteine zuerst wiederverwenden. Referenz im Bildkatalog: `cd P && python3 katalog/werkzeug/suche.py <wörter>`, IDs im Kommentar nennen.
- **Lösungsbild verrät die Lösung nicht im Aufgabentext**; wenn `draw` da ist, darf es kein gesuchtes Resultat zeigen.
- IDs: an die letzte ID des Kapitels anschliessen (gleiches Präfix, vorher mit grep prüfen, dass die ID im Kapitel und als Präfix frei ist).

## Prüfen (Pflicht, pro Kapitel)
In `W/app`:
- `npx tsc --noEmit`
- `npx vitest run tests/aufgaben.test.ts -t "<Kapiteltitel>"` und am Schluss einmal mit `LAEUFE=500` für dein Kapitel; dazu `npx vitest run tests/formeln.test.ts tests/erst.test.ts tests/exakt.test.ts tests/erklaerung.test.ts tests/zeichennorm.test.ts`. Verlangt ein Test einen Eintrag in einer gemeinsamen Datei: lieber so formulieren, dass er nicht nötig ist; sonst melden.
- `npm run bildcheck -- --kapitel <id,id>`. Kommen Lösungsbilder in der Galerie nicht vor, prüfe sie selbst auf Überlappung.
- **Jedes neue Bild (auch Lösungsbilder) bei 390 px als Screenshot ansehen** und korrigieren (Überlappung, abgeschnittener Text, fachliche Fehler). Screenshots nach `/tmp/claude-0/s/092312792346/scratchpad/shots/<deinname>/`.
- Jede Rechnung im Buchtest mit von Hand (bzw. unabhängig, z. B. Python) gerechneten Werten festhalten, für mindestens den ersten Wertesatz jeder Rechenaufgabe.

## Schlussbericht (kurz, höchstens 40 Zeilen)
Pro Kapitel: IDs, je 5–10 Wörter Inhalt, Form (Text/Tabelle/TB/…), benutzte Buchstelle mit TB-Wert. Dann: weggelassene Formen mit Grund, Unsicherheiten ehrlich nennen, gefundene Fehler in bestehenden Dateien, Commit-Hash.

## Hinweis paralleler Chat
Ein anderer Chat ändert gleichzeitig `erklaerung*.ts` und die Einbindung `mitSchritten` in `index.ts`. Diese Dateien nicht anfassen. In `index.ts` nur 1 Import-Zeile und 1 Eintrag in `aufgaben: [...]` ergänzen.

## Fortsetzung nach Unterbruch (22.12. 15:10)
- Alle Agenten wurden durch ein Nutzungslimit gestoppt. Dein Stand ist im Worktree als «Zwischenstand» committet. Zuerst `git status` und `git log`, dann dort weitermachen. Nichts neu anfangen, keine zusätzlichen Aufgaben über den Auftrag hinaus.
- Nach JEDEM fertigen Kapitel committen. Sparsam arbeiten: keine grossen Dateien nochmals ganz lesen.
- Es laufen nur noch 6–7 Agenten gleichzeitig. Unabhängige Prüfungen im selben Aufruf parallel starten (höchstens 2). `LAEUFE=500` nur mit `-t` auf dein Kapitel.
- Hilfsskripte nicht committen, am Schluss löschen (nur deine eigenen).
- Nachtrag: Es laufen jetzt doch wieder bis zu 13 Agenten (Wunsch Elias). Pro Agent nur 1 schwerer Prozess (vitest, tsc, bildcheck) gleichzeitig. Schlägt ein Test nur wegen Zeitüberschreitung fehl, einzeln wiederholen.
