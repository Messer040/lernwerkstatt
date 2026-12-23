# Fachwörter-Trainer (Wunsch Elias 22.12.2026)

Elias: «Ich will etwas, wo alles an Fachwörtern abgefragt wird. Der Wortschatz ist wichtig für eine effiziente Kommunikation und um Aufgaben zu verstehen und auszuführen. Fachwörter von meinen Büchern.»

## Aufbau
- Fach **«Fachwörter»** (`#/fachwoerter`), ein Kapitel pro Gebiet (ID `fw-<gebiet>`).
- Code: `app/src/faecher/fachwoerter/`. `bau.ts` baut aus den Wortlisten die Aufgaben und Karteikarten. `index.ts` listet die Gebiete. Pro Gebiet eine Datei `<gebiet>.ts` mit `GRUPPEN`.
- Jede Gruppe (Thema, 8–20 Wörter) gibt 3 Aufgaben:
  - **Was bedeutet das Wort?** (Wort → 4 Bedeutungen)
  - **Wie heisst das Fachwort?** (Bedeutung → 4 Wörter)
  - **Satz ergänzen** (Werkstatt- oder Prüfungssatz mit Lücke → 4 Wörter)
- Jede Aufgabe zieht bei jedem Aufruf ein anderes Wort der Gruppe. Die falschen Antworten sind nahe Verwandte (`nah`) und Wörter derselben Gruppe mit ähnlicher Länge.
- Karteikarten (mit «Abfragen (4 Antworten)»), Kapiteltest und Prüfungssimulation über alle Gebiete laufen automatisch mit.
- Test: `app/tests/fachwoerter.test.ts`.

## Ein Wort
```ts
{ w: 'Vergüten',
  e: 'Härten und danach bei hoher Temperatur anlassen, damit der Stahl fest und zugleich zäh wird.',
  q: 'FK S. 312',
  s: 'Die Welle aus 42CrMo4 wird durch ___ fest und zäh.',
  nah: ['Härten', 'Normalglühen'],
  falle: 'Härten allein macht spröde; Vergüten macht zäh.',
  auch: 'Vergütung', en: 'quenching and tempering' }
```
- `w` **Fachwort genau wie im Buch.** Begriffe und Schreibweise nach Normen-Auszug, Zahlenwerte nach Tabellenbuch (CLAUDE.md). ⌭ heisst «Zylindrizität». «Toleranzrahmen» bleibt.
- `e` **Bedeutung in eigenen Worten**, 1 Satz, 8–25 Wörter (Test: 4–30). Darf das Wort und seinen Stamm nicht enthalten (sonst verrät es sich). Nie Buchtext abschreiben (nie mehr als 5 Wörter am Stück aus dem Buch). Genau genug, dass sie nur auf dieses Wort passt und nicht auf ein Wort daneben.
- `q` Quelle mit Seite: `FK S. 312`, `TB S. 120`, `NA 2.13.3`, `RB S. 88`, `RBE S. 12`, `MW S. 40`, `TD S. 120`, `AP S. 47`, `GPS-Guide S. 25`, `RM S. 10`. Seiten = PDF-Seiten. Beim Normen-Auszug lieber die Abschnittsnummer (Elias' gedrucktes Buch hat andere Seiten).
- `s` Satz mit genau einer Lücke `___`. Ein Satz, wie er in Werkstatt, Zeichnung oder Prüfung vorkommt. Er darf das Wort nicht schon enthalten. Mindestens die Hälfte der Wörter hat einen Satz.
- `nah` 1–3 Wörter, die man leicht verwechselt. **Nie Synonyme** (sonst sind zwei Antworten richtig). Am besten Wörter derselben Gruppe.
- `falle` (optional) Unterschied zum Verwechslungswort in einem Satz.
- `auch` (optional) andere Schreibweise, Schulwort, Buchwort aus einem anderen Buch oder veralteter Buchbegriff («im Buch: …»). Wird nie als falsche Antwort gezeigt.
- `en` (optional) englisches Wort, nur wenn sicher.

## Gruppen
- Thematisch eng (z. B. «Glühverfahren», «Lagerbauarten»). Dann sind die falschen Antworten nahe Verwandte, und die Frage prüft das genaue Wissen.
- Keine Synonyme in derselben Gruppe. Doppelte Wörter im selben Gebiet sind verboten (Test). Über Gebiete hinweg nur, wenn das Wort wirklich in beide gehört.
- Gruppen-ID: kleine Buchstaben, Ziffern, Bindestrich.

## Quellen (privates Repo `lernwerkstatt-unterlagen`, `unterlagen/buecher/`)
| Kürzel | Buch | Ordner | Wortliste |
|---|---|---|---|
| FK | Fachkunde Metall | `fachkunde-metall/text/` | Sachwortverzeichnis S. 683–704 |
| TB | Tabellenbuch Metall | `tabellenbuch-metall/text/` | Sachwortverzeichnis ab S. 474 |
| NA | Normen-Auszug (Swissmem) | `normen-auszug/text/` | Stichwortverzeichnis S. 525 |
| RB | Rechenbuch Metall | `rechenbuch-metall/text/` | |
| RBE | Rechenbuch Elektrotechnik | `rechenbuch-elektrotechnik/text/` | |
| MW | Machine World | `machine-world/text/` | |
| TD | TopDesign | `topdesign/text/` | |
| AP | Arbeitsbuch Physik 2018 | `arbeitsbuch-physik/text/` | |
| GPS-Guide | ISO-GPS-Guide | `iso-gps-guide/` | `LEXIKON.md`, `BEGRIFFE.md` |
| RM | Roloff/Matek Aufgabensammlung | `roloff-matek-aufgabensammlung/text/` | |
Je `INHALT.md` zeigt die Kapitel mit Seiten. Vorrang beim Auswählen: Stoff der Teilprüfung (TopDesign, Machine World Kap. 1–4), Schulstoff nach `docs/LEHRPLAN.md`, dann der Rest der Bücher. Ganz seltene Wörter weglassen.

## Gebiete
| Datei | Gebiet |
|---|---|
| `werkstoffe.ts` | Werkstoffe und Wärmebehandlung |
| `pruefen.ts` | Werkstoffprüfung, Messen und Qualität |
| `spanen.ts` | Spanende Fertigung |
| `formen.ts` | Urformen, Umformen, Trennen und Fügen |
| `verbindungen.ts` | Maschinenelemente: Verbindungen |
| `antrieb.ts` | Maschinenelemente: Lagerung und Antrieb |
| `zeichnen.ts` | Technisches Zeichnen: Darstellung und Bemassung |
| `toleranzen.ts` | Toleranzen, Passungen, GPS und Oberflächen |
| `konstruktion.ts` | Konstruieren und Gestalten |
| `physik.ts` | Physik und Mechanik |
| `elektro.ts` | Elektrotechnik |
| `steuerung.ts` | Steuerungs- und Automatisierungstechnik |
| `betrieb.ts` | Betrieb, Sicherheit und Umwelt |
| `aufgaben.ts` | Aufgaben verstehen und Rechnen (Aufgabenwörter, Mathe-Wörter) |
Der genaue Umfang steht oben in jeder Datei.

## Prüfen
`cd app && npx vitest run tests/fachwoerter.test.ts && npm run build`.
