# Zeichnungs-Baukasten: Aufgaben zum Tippen bauen

Kapitel `app/src/faecher/zeichnung/baukasten/` (URL `#/zeichnung/zeichnungs-baukasten`). Muster: `beispiel.ts` (be1 Masse, be2 Fehler, be3 Kanten).
Die drei Antwortarten sind normale Teilfragen (`asks`). Jedes Kapitel kann sie nutzen. Man kann sie mit Auswahl- und Zahlenfragen mischen.
Typen: `core/types.ts`. Prüfen und Punkte: `core/baukasten.ts`. Bedienung: `core/ui/baukasten.ts`. Regeltest: `tests/baukasten-pruefung.ts` (läuft für jede Aufgabe automatisch).

## 1. `kind: 'masse'` – Masse am richtigen Ort setzen
- `basis()` = Zeichnung ohne die gesuchten Masse. Schon vorhandene Masse dürfen drin sein.
- `orte` = mögliche Masslinien (`lage`: `h` wie `massH`, `v` wie `massV`, `frei` mit eigener `zeichne(s, label)` für Radius, Winkel, ⌀ mit Hinweislinie). Alle Orte sind blass sichtbar. Es braucht mehr Orte als Masse (falsche Orte mit guter `msg`).
- `masse` = Knöpfe. `richtig` = ids der richtigen Orte. `richtig: []` = überflüssiges Mass, muss weggelassen werden (im Text ankündigen).
- Gute falsche Orte: an der verdeckten Kante statt an der sichtbaren, zu nahe an der Kante, falsche Ansicht, Masslinie im Teil statt ausserhalb, falsche Bezugskante, kleines Mass aussen.
- Alle richtigen Masse müssen zusammen ohne Überlappung Platz haben (Lösungsbild ansehen).

## 2. `kind: 'fehlerbild'` – Fehler antippen
- `basis()` = fehlerhafte Zeichnung, `korrigiert()` = gleiche Zeichnung ohne Fehler (am besten eine Funktion mit Schalter).
- `stellen` = alles Antippbare, auch das Richtige (mindestens doppelt so viele richtige wie falsche). `name` ist neutral und verrät nichts. `x2/y2` für Linien. `auch: [[x, y], [x1, y1, x2, y2]]` = weitere Orte für dieselbe Stelle (z. B. beide Lochränder).
- `gruende` = eine gemeinsame Liste mit 4–6 kurzen Gründen, gleich lang, mindestens 2 davon nicht zutreffend.
- Die Anzahl Fehler steht im Text und automatisch unter dem Titel.
- Nur echte Fehler nach Norm. Nichts Strittiges. Keine unbeabsichtigten weiteren Fehler im Bild.

## 3. `kind: 'kanten'` – fehlende Kanten ergänzen
- `punkte` = Punkte zum Antippen (Endpunkte der Lösung und falsche Punkte). `soll` = gesuchte Kanten mit `name` und `warum`.
- `arten: ['breit', 'strich', 'mitte']` bietet die Linienart an. `kreis: true` bietet den Kreis an (Mittelpunkt, dann Punkt).
- `vorhanden` = alle schon gezeichneten Strecken zwischen Punkten. Nachziehen ist dann kein Fehler.
- In Stücken zeichnen ist erlaubt. Richtige Lage mit falscher Linienart gibt einen halben Punkt.
- Alle Kanten, die nach Norm nötig sind, müssen entweder in der `basis` oder in `soll` stehen. Fällt eine verdeckte mit einer sichtbaren Kante zusammen, gilt die sichtbare.

## Punkte
- Masse 1 P pro Mass, Fehler 1 P + 1 P Grund, Kanten 1 P pro Kante. Mit `punkte` (Kanten: `punkteTotal`) auf eine feste Zahl skalieren.
- Zu viel Markiertes oder Gezeichnetes: −0,5 P. Nie unter 0. Abgerundet auf halbe Punkte.
- Auch Rahmen, Setzen und Pfeile geben jetzt halbe Punkte, wenn mindestens die Hälfte stimmt (Maximum bleibt 1 P).
- Das genaue Punkteschema des Lehrers ist nicht bekannt. Das hier ist eine eigene Annahme.

## Handy
- Inhalt höchstens etwa 460 Einheiten breit (samt Massen), sonst wird die Schrift unter 9 px klein. Schrift in der `basis` mindestens 18.
- Tippziele mindestens 30 Einheiten auseinander, besser 36.
- Bild-Check: `npm run bildcheck -- --kapitel zeichnungs-baukasten --ids be1,be2 --seeds 1,2 --screens <ordner>`. Er zeigt pro Teilfrage 3 Bilder: Ausgangsbild, Kontrolle (alle Orte, rot = Fehler) und Lösung.
