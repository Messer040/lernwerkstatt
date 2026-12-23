# Auftrag: Musterzeichnungen (Normen-Auszug 2022, Kap. 8)

Ziel (Elias 23.12.): Der Lehrer verweist bei Fragen zu Zeichnungen auf diese Seiten. Elias soll ein solches Blatt ganz lesen, erklären und nachrechnen können. Nächste Prüfung: TP-Probelauf 09.04.2027.

## Zuerst lesen (nur das Nötige)
1. `CLAUDE.md` (App-Repo): Rezept, Regel für Antworten, Bücher, Abwechslung.
2. Privat `/home/user/lernwerkstatt-unterlagen/unterlagen/pdf/normen-auszug-2022-kap8/INHALT.md`: Übersicht, **Buchfehler**, geprüfte Rechnungen. Buchfehler nie als richtig übernehmen.
3. Die Bilder deines Pakets in `…/unterlagen/bilder/2026-12-23-normen-auszug-2022-kap8/` wirklich ansehen (Read), Details vergrössern (`pdftocairo -r 400`, Ausschnitt).
4. Bestehendes Kapitel `zeichnung/zeichnungen-lesen/` (Muster für Code und Ton; **nichts doppelt**), `docs/ZEICHENNORM.md`, `docs/BAUKASTEN.md`, `docs/BILD_ERKLAERUNG.md`, `docs/ARCHITEKTUR.md` (Aufgabe, Wiederverwendbare Bilder).

## Dein Paket
- Nur deine Dateien in `app/src/faecher/zeichnung/musterzeichnungen/`: `<paket>.ts`, `<paket>-bilder.ts` (neu), `<paket>-erklaerung.ts`; dazu `app/tests/muster-<paket>-buch.test.ts`. Andere Dateien nicht ändern (Wünsche in den Bericht).
- 10 bis 14 Aufgaben, ids fortlaufend mit deinem Präfix. Grössere Blätter: zuerst Überblick, dann Ausschnitte.
- Mischung: Überblick (Was ist das? Schriftfeld, Ansichten), Teile und Funktion, Masse nachrechnen, Passung oder Toleranz, GPS und Oberfläche deuten, Schnitt zuordnen, Fehler finden, umgekehrt gefragt, 1–2 Aufgaben zum Tippen (Fehlerbild, Masse setzen oder Kanten), wo es passt. Mindestens 2 Aufgaben im Prüfungsstil (mehrere Teilfragen, die aufeinander aufbauen).
- 1–3 Formeln, 1–4 Begriffe (nur neue Wörter, vorher suchen).
- Für **jede** Aufgabe eigene Schritte in `<paket>-erklaerung.ts`.

## Inhalt
- **Eigenes Motiv**: ähnliches Teil mit eigenen, runden und technisch sinnvollen Massen. Darstellung, Schreibweise und Symbole genau wie im Normen-Auszug. Nichts 1:1 nachzeichnen, kein Buchtext. Katalog-IDs als Code-Kommentar.
- Quelle: `src: 'nach NA 2022 S. 529 (eigene Zeichnung)'`.
- Zahlenwerte (Abmasse, DIN 6885, Werkstoffe) nach dem Tabellenbuch Metall (privat `unterlagen/buecher/tabellenbuch-metall/text/`), Normen und Begriffe nach dem Normen-Auszug. Vorhandene Helfer für Abmasse benutzen. Keine Normnummer erfinden.
- Freistich: ISO 18388, z. B. `ISO 18388-F 0,4×0,2` (nicht DIN 509). GPS-Namen «Zylindrizität» und «Toleranzrahmen» so lassen.
- Zufallswerte müssen immer zeichenbare, sinnvolle Teile geben. Resultate im Code rechnen.
- Antworten gleich lang und gleich genau, falsche Antworten nahe verwandt, je mit Begründung. Die Frage oder das Bild darf die Lösung nicht verraten.

## Bilder
- Handy 390 px: Text nie unter 9 px, nichts überlappt. Lieber gute Ausschnitte als ein ganzes winziges Blatt.
- Drehteile: Volllinie an jedem Absatz. Schnitte: Kanten in offenen Bohrungen, Schraffur 45°, Normteile, Wellen, Rippen und Zähne nicht längs geschnitten. Gewinde nach Norm. Mittellinien überall.
- Jeden Screenshot selbst ansehen und mit der Vorlage vergleichen.

## Prüfen und abgeben
- `cd app`, dann (immer nur ein schwerer Prozess): `npx tsc --noEmit -p .`, `KAP=muster npx vitest run tests/erklaerung-eigen.test.ts tests/muster-<paket>-buch.test.ts`, `npx vitest run tests/aufgaben.test.ts -t "Musterzeichnungen"` (Name prüfen), `tests/fachwoerter.test.ts`, `tests/formeln.test.ts`, `npm run -s bildcheck -- --kapitel muster --ids … --seeds 1,2,3 --screens <ordner>` und dasselbe mit `--schritte`.
- **Nicht** `neu/` bauen, nicht pushen, nicht auf `main`. Nach jedem fertigen Teil im eigenen Worktree committen (deutsche Nachricht, Endzeilen wie im letzten Commit).
- Bericht (höchstens 15 Zeilen): was gebaut, Testergebnis, Fehler in Vorlagen, Offenes. Ehrlich, was nicht geprüft ist.
