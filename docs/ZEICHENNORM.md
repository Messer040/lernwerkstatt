# Zeichennorm für die Bauteilbilder

Regeln aus den Unterlagen, umgesetzt in `app/src/core/draw/svg.ts` (`NORM_MM`, `MM`, `LB`, `MASS`).
Werte nur aus den Quellen unten. Was dort fehlt, steht unter «Nicht in den Unterlagen».

## Quellen
- **NA** = Normen-Auszug 2018, SNV/Swissmem, 16. Auflage (Google Drive, Ordner «Schulbücher»). Seitenzahl = gedruckte Seite.
- **TB** = Tabellenbuch Metall mit Formelsammlung, 48. Auflage 2022, Europa-Lehrmittel. Seite 77 «Masseintragung in Zeichnungen» (nach DIN 406-11).
- Gelesen am 03.12.2026 über die Textsuche in Google Drive. Seit 17.12. Fig. 41/1, 59/1 und TB S. 68, 77 als Seitenbild angesehen.

## Linienarten und Linienbreiten
| Regel | Wert | Quelle |
|---|---|---|
| Volllinie breit (A): sichtbare Kanten und Umrisse | 0,5 mm (A4–A2), 0,7 mm (A1/A0) | NA S. 40, Tab. 40/1 |
| Volllinie schmal (B): Mass-, Masshilfs-, Hinweislinien, Schraffur, kurze Mittellinien | 0,25 mm (A4–A2), 0,35 mm (A1/A0) | NA S. 40, Tab. 40/1 |
| Pro Zeichnung höchstens zwei Linienbreiten | – | NA S. 40 |
| Abstand zwischen Linien | 2 × Linienbreite, mind. 0,7 mm | NA S. 40 |
| Rangordnung bei Überdeckung | 1 sichtbare Kanten, 2 verdeckte Kanten, 3 Schnittebenen, 4 Mittellinien, 5 Schwerpunktlinien, 6 Hilfslinien | NA S. 41 |
| Hinweislinie endet | mit Punkt (in der Fläche), mit Pfeil (an der Kante), ohne (an der Masslinie) | NA S. 41, Fig. 41/2–41/4 |
| Linienelemente (d = Linienbreite) | Strich 12 d (02.1, 02.2), Lücke 3 d, langer Strich 24 d (04.1, 04.2, 05.1), Punkt < 0,5 d | TB S. 68 |
| Liniengruppen (TB) | z. B. Gruppe 0,5: breit 0,5, schmal 0,25, Mass- und Toleranzangaben 0,35 mm | TB S. 69 |

## Schrift
| Regel | Wert | Quelle |
|---|---|---|
| Kleinste Schrifthöhe h | 3,5 mm (Indizes 2,5 mm) | NA S. 42 |
| Schriftform | B empfohlen, Linienbreite d = h/10 | NA S. 42, Tab. 42/1 |
| Kleinbuchstaben | c = h/√2 ≈ 0,7 h (Tabelle: 3,5 → 2,5 mm). Im Textauszug steht «h / 2», das √ ist verloren gegangen. | NA S. 42, Tab. 42/1 |
| Zeilenabstand min. | b = h · √2 ≈ 1,4 h (Tabelle: 3,5 → 5 mm). Das TB S. 64 hat drei Werte b1 bis b3 (mit und ohne diakritische Zeichen). | NA S. 42, Tab. 42/1 |
| Buchstabenabstand | a = 2 d, bei LA, TV auf d halbiert | NA S. 42, TB S. 64 |
| Neigung | senkrecht oder 15° nach rechts | NA S. 42, TB S. 64 |
| Masszahl Mindesthöhe | 3,5 mm | TB S. 77 |

## Masseintragung
| Regel | Wert | Quelle |
|---|---|---|
| Masslinie und Masshilfslinie | Volllinie schmal | NA S. 57, TB S. 77 |
| Masslinie parallel zur Abmessung, durchgehend | – | NA S. 57 |
| Masshilfslinie rechtwinklig zum Element | – | NA S. 58, TB S. 77 |
| Masshilfslinie über die Masslinie hinaus | ca. 8 × Linienbreite (= 2 mm bei 0,25 mm) | NA S. 58 |
| Mittel- und Umrisslinien | als Masshilfslinie erlaubt, nie als Masslinie | NA S. 58 |
| Masspfeil Länge | = Schrifthöhe h | NA S. 59, Fig. 59/1 |
| Masspfeil Winkel | 30° (TB: Schenkelwinkel 15° zwischen Schenkel und Masslinie, also gesamt 30°) | NA S. 59, TB S. 77 |
| Masspfeil Form | offen, geschlossen oder geschwärzt, alle drei erlaubt (Fig. 59/1). Die Bilder in NA (Fig. 59/2, 59/3) und TB S. 77 zeigen geschwärzte Pfeile. App: geschwärzt. | NA S. 59, Fig. 59/1 (Bild angesehen 17.12.) |
| Platzmangel | Pfeile aussen, oder Schrägstrich (Länge h) oder Punkt (Ø 0,5 h) | NA S. 59, Fig. 59/2 |
| Ursprungskreis | Ø 0,8 h | NA S. 59 |
| Masszahl | deutlich über der Masslinie, möglichst mittig, von unten oder von rechts lesbar | NA S. 60, TB S. 77 |
| Masszahl nicht durch Linien kreuzen | – | NA S. 60 |
| 6, 9, 66, 68, 86, 89, 98, 99 | Punkt dahinter, wenn verwechselbar | NA S. 60 |
| Abstand Masslinie – Körperkante | mind. 10 mm | TB S. 77 |
| Abstand Masslinie – Masslinie | mind. 7 mm | TB S. 77 |

## Widerspruch zwischen den Quellen
Regel (Elias 12.12.): **Bei Widerspruch gilt immer der Normen-Auszug.**
- **Pfeillänge:** NA sagt Pfeillänge = h (3,5 mm). TB sagt 10 × Masslinienbreite (bei 0,25 mm also 2,5 mm). Es gilt die NA-Regel.
- **Punkt:** NA sagt Ø 0,5 h (1,75 mm). TB sagt 5 × Masslinienbreite (1,25 mm). Umgesetzt: NA.

## Nicht in den Unterlagen (nicht geraten)
- Lücke zwischen Körperkante und Masshilfslinie: kein Wert in NA und TB. Die Hilfslinie beginnt an der Kante.
- Zahlenwert für «deutlicher Abstand» der Masszahl über der Masslinie: keiner. Bausteine: 6 Einheiten = 2 mm.
- Die Normschrift ISO 3098 selbst: Die App nutzt die Schrift Geist. Sie ist keine Normschrift.

## Umsetzung am Bildschirm
- 1 mm Papier = 3 Bildeinheiten (`MM`). Das Blatt ist 640 Einheiten breit.
- Masszahl: Schriftgrad 15. Geist hat die Versalhöhe 0,71 (gemessen), also h = 10,65 Einheiten = 3,55 mm.
- Masspfeil: 10,5 × 5,63 Einheiten (Länge h, 30°).
- Überstand der Masshilfslinie: 6 Einheiten (2 mm).
- Linienbreiten: schmal 1, breit 2. Genau wäre schmal 0,75. Das ist am Handy kaum sichtbar, darum aufgerundet. Das Verhältnis breit : schmal = 2 : 1 stimmt.
- Abstände für neue Bilder: `MASS.abstandKante` = 30, `MASS.abstandMasslinien` = 21.
- Farben bleiben wie in CLAUDE.md (Längen blau, Kräfte magenta usw.). Auf echten Zeichnungen ist alles schwarz.
- Kraft-, Momenten- und Bewegungspfeile sind keine Normlinien. Sie bleiben dicker.
- Strichpunktlinie (seit 17.12.): `strichpunkt(len)` in `svg.ts`, genutzt von `mittellinie()`, Teilkreis in `zahnrad()`, `radSchnitt()` und den GPS-Zweipunktlinien. d = Linienbreite im Bild (schmal 1). Langer Strich 24 d, Lücke 3 d (TB S. 68). Der Punkt ist am Bildschirm 2 Einheiten lang (Norm < 0,5 d wäre am Handy unsichtbar). Die Linie beginnt und endet mit einem Strich; die Striche werden gestreckt oder gestaucht, damit das aufgeht. So hat auch eine kurze Linie mindestens einen Punkt. Unter 12 Einheiten wird sie voll gezeichnet (TB S. 68: kurze Mittellinien als schmale Volllinie). Kreise: ganze Anzahl Folgen auf dem Umfang. NA Fig. 41/1 nennt keine Längen, zeigt aber dieselbe Form (lange Striche, kurze Punkte).

## Drehteile in der Ansicht: Kante an jedem Absatz (Elias 21.12., Fehler kam mehrmals vor)
- Eine abgesetzte Welle (Bolzen, Zapfen, Werkzeugschaft) hat an jedem Absatz eine ebene Ringfläche, die Schulter.
- In der Ansicht ist die Schulter eine **sichtbare Körperkante: breite Volllinie über den ganzen grösseren Durchmesser**, von Mantellinie zu Mantellinie, quer durch das Teil.
- Falsch: nur den Umriss als ein Polygon zeichnen. Dann fehlen die Kanten innen.
- Umsetzung: Wellen in der Zeichnungstechnik mit `d.welle(punkte)` zeichnen (`zeichnung/gps-werkstatt/bilder.ts`). Die Methode ergänzt die Kanten selbst. In anderen Bildern nach dem Umriss eine `line()` pro Absatz setzen.
- Gilt nicht für prismatische Teile (Platten, Nuten, Stufen in einem Block): Dort ist der Umriss allein richtig.
- Der Bild-Check (Punkt 4) findet fehlende Absatzkanten automatisch.

## Bild-Check
`cd app && npm run bildcheck` öffnet die Galerie (`#/galerie`) in Chromium mit den Startwerten 1, 2 und 3. Er prüft:
1. **Überlappung:** Zwei Texte überlappen, wenn ihre Rahmen sich mehr als 12 % der kleineren Fläche decken. Gemessen wird ohne den Leerraum über und unter der Schrift (je 15 % der Zeilenhöhe, bei gedrehtem Text links und rechts). So gelten zweizeilige Texte nicht als Fehler.
2. **Schrift am Handy:** Bei 390 px Breite muss jeder Text mindestens 9 px Schriftgrad haben (≈ 6,4 px Versalhöhe). Grund: Der Fliesstext hat 15–16 px. Unter 9 px liest man am Handy nur mit der Lupe.
3. **Ausserhalb:** Kein Element ragt über das Blatt 640 × h (Toleranz 1 Einheit).
4. **Absatzkante (seit 21.12.):** Ein Umriss-Polygon, das symmetrisch zu einer Mittellinie liegt und in einem Bild mit ⌀ steht, gilt als Drehteil. An jedem Absatz muss eine Volllinie über den ganzen grösseren Durchmesser stehen. Sonst meldet der Check «absatzkante».

Bekannte Funde stehen in `app/bildcheck/ausnahmen.json`. Nur neue Funde lassen den Check scheitern. Wer ein Bild repariert, löscht die Zeile. Der Check meldet behobene Zeilen selbst.
Der Check läuft nicht in `npm test` und nicht in GitHub, weil er einen Browser braucht. `tests/zeichennorm.test.ts` prüft die Normwerte ohne Browser und läuft in `npm test` mit.

## Hohle Teile im Schnitt (22.12.)
- An jeder Stirnseite und an jedem Absatz der Bohrung läuft eine breite Volllinie über die offene Bohrung (TB S. 74, TopDesign S. 49). Im Halbschnitt bis zur Mittellinie. Eine eingesteckte Welle verdeckt die Kante.
- Schnittpfeil: Die Spitze berührt die Schnittlinie, der Schaft liegt auf der Seite des Betrachters (NA Fig. 50/1).
