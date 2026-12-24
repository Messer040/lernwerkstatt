# Bild-Erklärung im Prüfungsstil: Anleitung

Wunsch Elias (02.12.): «jede einzelne Aufgabe», «Schritt für Schritt wie an Prüfungen», das Bild baut sich mit auf.
Vorbilder: `physik/drehmoment/erklaerung.ts` (d1), `elektro/grundgroessen/aufgaben.ts` (g1–g21), `physik/kraefte-zerlegen/erklaerung.ts` (Kräfteplan).

## Wo
- Eigene Schritte stehen in `faecher/<fach>/<kapitel>/erklaerung.ts` (`export const SCHRITTE: SchrittMap = { id: (p) => E([...]) }`). Wird die Datei zu gross: `erklaerung-<teil>.ts` und zusammensetzen.
- Neues Kapitel in `faecher/schritte.ts` eintragen. `aufgaben.ts` und `index.ts` bleiben unverändert.
- Fehlt eine Aufgabe in der Liste, gilt weiter die Standard-Erklärung.

## Aufbau einer Rechenaufgabe (5–9 Schritte)
1. `gegGes(…)`: alle Angaben mit Formelzeichen und Einheit, dazu das Gesuchte. Bild: nur das Bauteil (`nurBis(b, 'bauteil')`) oder die Aufgabe.
2. **Formel ohne Zahlen: kommt automatisch** nach Schritt 1. Nicht nochmals schreiben.
3. Bild lesen: **warum** gilt diese Formel hier? Wo ist der Drehpunkt, welche Kraft dreht wohin, was ist in Reihe? Bild: nächste Schicht, wichtige Grösse mit `hebe()` gelb.
4. Umstellen: ein Satz, was auf beiden Seiten passiert.
5. Einheiten anpassen (nur wenn nötig).
6. Einsetzen mit Einheiten. Bild: `mitZeilen()`.
7. Resultat. Bild: das «?» mit `tausche()` durch den Wert ersetzen.
8. Kontrolle: rückwärts rechnen, Einheit prüfen oder abschätzen. **Eine echte Kontrolle**, nicht nur «stimmt».
Teilfragen a), b), c) der Reihe nach, jede mit Einsetzen und Resultat.

## Auswahl- und Begriffsaufgaben (3–6 Schritte)
1. Frage in eigenen Worten: Worauf musst du im Bild achten? 2. Merkmal im Bild zeigen (`hebe`, `dazu`). 3. Regel oder Definition. 4. Anwenden: Darum ist die Antwort … 5. Warum die nächste falsche Antwort nicht stimmt.
Die Antwort im Text nennen, nie «Antwort A» (die Reihenfolge wechselt).

## Bausteine (`core/schritte.ts`)
`E(paare, texte?)`, `gegGes(geg, ges)`, `nurBis(bild, schicht)`, `mitZeilen(bild, zeilen, {resultat})`, `tausche(bild, ['F = ?', 'F = 120 N'])`, `hebe(bild, 'l = 150 mm')`, `dazu(bild, s => …)`. Dazu die Bildfunktionen des Kapitels (`bilder.ts`) und `kraefteplan(…, {n})`.
Zufall gehört nur in `gen()`. Jedes Bild muss bei gleichem `p` gleich aussehen.

## Regeln
- Kurze Sätze (höchstens etwa 15 Wörter), einfache Sprache, «du», Schweizer ss. Ein Schritt = ein Gedanke, höchstens 330 Zeichen.
- Farben im Text wie im Bild: Kraft `f`, Resultierende `r`, Länge `l`, Moment `m`, Energie/Geschwindigkeit `v`.
- Werte aus `p` rechnen, nie fest hineinschreiben. Gleiche Formelzeichen und gleiche Rundung wie in `loesung`.
- Kästchen `falle` und `test` pro Aufgabe nur setzen, wenn es etwas Eigenes zu sagen gibt. Sonst gelten die Kapiteltexte.
- Aufgabe ohne Bild: ein eigenes Bild für die Erklärung zeichnen. Wo Elias selbst skizzieren soll, `draw` nicht ergänzen; das Bild erscheint nur in der Erklärung.
- Kein Buchtext, keine Noten. Normzeichnungen nach `docs/ZEICHENNORM.md`.

## Prüfen
- `KAP=dreh npx vitest run tests/erklaerung-eigen.test.ts` (Schrittzahl, Bild baut sich auf, jedes Resultat kommt vor).
- `npm run bildcheck -- --schritte --kapitel dreh [--ids d1,d2] --seeds 1,2,3 [--screens <ordner>]`, dann Screenshots 390 px ansehen. Zusätzlich mit `--zufall`: Sonst zeigt der Bild-Check oft nur die Buchwerte.
- Durchsehen im Browser: `#/galerie?kapitel=dreh&schritte=1`.
