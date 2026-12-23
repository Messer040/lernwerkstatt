# Zeichen-Trainer: Aufgaben bauen

Kapitel `app/src/faecher/zeichnung/zeichen-trainer/` (URL `#/zeichnung/zeichen-trainer`). Elias zeichnet hier wirklich: Linien, Kreise, Schraffur, Rundungen.
Datenmodell und Prüfen: `core/zeichnen.ts`. Bilder: `core/draw/zeichenblatt.ts`. Bedienung: `core/ui/zeichnen.ts`. Muster: `schrauben.ts` (zts1 ergänzen, zts2 Fehler), `lager.ts` (ztl1), `zahlen.ts` (ztz1).

## Wichtigste Regel: Die Lösung muss stimmen
- Etappe 1 nimmt nur Aufgaben, deren Lösung vom Lehrer, aus dem Buch oder aus einer Norm kommt (`beleg`). Steht es dort nicht, gehört es nicht in die Aufgabe.
- Vor dem Bauen das Original als Bild ansehen (Bildkatalog, privates Repo). Eigenes Motiv zeichnen, nie nachzeichnen. Katalog-ID nur als Kommentar im Code.
- Zahlenwerte aus dem Tabellenbuch Metall, Darstellung nach Normen-Auszug. Gerundete oder vereinfachte Werte im `beleg.text` nennen.
- Die Aufgabe muss **eindeutig** sein: Alle Masse stehen in `daten` oder im Text. Ist eine zweite Lösung gleich gut, kommt sie in `alt` oder der Text legt sie fest.
- Was man weglassen soll (Fasen, Freistiche), steht im Text.
- Alle Kanten hinter der Schnittebene zeichnen (Stirnkanten, Lochränder, Fugen). Siehe `docs/STIRNKANTEN.md`, `docs/ZEICHENNORM.md`.

## Aufbau
`zeichenAufgabe({ id, karte, stufe, familie, title, varianten, text, blatt, tipps, fragen? })`
- `varianten`: möglichst 2 bis 4 Grössen mit echten Normwerten. Der Test prüft jede Variante.
- `blatt(p)` liefert das Zeichenblatt. Alles in mm, y zeigt nach unten.
- `box` [x, y, Breite, Höhe]: höchstens 125 breit, besser 90 bis 110. Etwas Rand für Mittellinien und Text lassen.
- `snap`: 1 (Standard), 0.5 nur wenn nötig, 5 für einfache Teile. Alle Lösungspunkte liegen auf dem Raster. Radien in 0,5-Schritten.
- `sym`: 'x' spiegelt links/rechts um x = 0, 'y' oben/unten um y = 0.
- `geg` = vorgegebene Linien. `f: i` = falsche Linie, gehört zur Gruppe i (dann `radier: true`).
- `sol` = 4 bis 10 Gruppen, je 1 Punkt. `n` kurzer Name, `w` ein bis zwei kurze Sätze Begründung.
- `s` Linien: `L(art, x1, y1, x2, y2)`, `K(x, y, r)`, `sx()/sy()` für das Spiegelbild, `zug()` für Linienzüge. Arten: b breit, s schmal, v verdeckt, m Mitte.
- **Der Text nennt alles, was Punkte gibt** (Mittellinien, verdeckte Kanten, Schraffur). Der Test prüft das, ausser bei `familie: 'fehler'`.
- `h` Schraffur: ein Punkt pro Fläche. `hg` = Name des Teils, `nicht` = Teil oder Richtung, die anders sein muss. `eng: true` = enger schraffiert (drittes Teil, das zwei andere berührt). Vorgegebene Schraffur: `gh`.
- `e` runde Ecken: [x, y, Radius], dazu `radien: [3, 6]`. Kanten eckig bis zum Schnittpunkt zeichnen, die Rundung kürzt sie selbst.
- `drei: true` bietet den ¾-Kreis an (Gewinde von vorne, offen oben rechts): `K(x, y, r, { a: 's', drei: true })`.
- `leer` + `leerT`: Flächen, die nie schraffiert werden. `schwarz`: schmale Flächen, die man schwärzen darf.
- `t` pro Linie: kleinere oder grössere Toleranz (Standard 0,5 mm). Nötig, wenn zwei Linien näher als 1 mm liegen.
- Mittellinien dürfen etwas kürzer oder bis 8 mm länger sein. `auch` = weitere erlaubte Linien.
- `fragen`: 0 bis 2 Auswahl- oder Zahlenfragen dazu (Regeln für Antworten in CLAUDE.md: gleich lang, keine Normnummer nur bei der richtigen).

## Punkte
1 P pro Gruppe. 0,5 P bei falscher Linienart, Richtung oder falschem Radius. −0,5 P pro Element zu viel, pro falsch schraffierte Zeichnung und für gelöschte richtige Linien. Nie unter 0.

## Prüfen
1. `npx vitest run tests/zeichen-trainer.test.ts` prüft jede Variante: Raster, Blattrand, Musterlösung = volle Punkte, jede Gruppe zählt, Startbild = 0 Punkte, Flächen geschlossen.
2. `npm run bildcheck -- --kapitel zeichen-trainer --ids zts1 --seeds 1 --screens <ordner>`: Startbild, Kontrolle und Lösung **ansehen** und mit dem Original vergleichen.
3. `node bildcheck/zeichnen-durchspielen.mjs --ids zts1 --screens <ordner>` zeichnet die Musterlösung jeder Variante am simulierten Handy mit Fingertipps nach. Muss «Alle richtig» melden.
4. Ein zweiter Agent löst die Aufgabe nur aus dem Text und vergleicht dann mit der Musterlösung. Abweichung = Aufgabe korrigieren oder streichen.
