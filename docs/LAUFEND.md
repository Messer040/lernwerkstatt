# Wer arbeitet wo? (Tafel für alle Chats)

**Jeder Chat liest diese Datei beim Start zuerst** (nach `git pull --rebase origin main`).
Regeln dazu: `CLAUDE.md`, Abschnitt «Mehrere Chats gleichzeitig». Zeit = Schweizer Zeit (`TZ=Europe/Zurich date "+%d.%m. %H:%M"`).

## Laufend
Eine Zeile pro Chat. Der Chat trägt sich beim Start ein und schreibt nach jedem fertigen Schritt den Zwischenstand nach.
Steht der Zwischenstand seit mehr als **2 Stunden** still, gilt der Punkt als **verwaist**: Der nächste Chat übernimmt ihn zuerst und macht bei «Nächster Schritt» weiter.

| Punkt | Chat-Titel | Ordner | Start | Zwischenstand (Zeit: was fertig und gepusht ist) | Nächster Schritt |
|---|---|---|---|---|---|
| Gestaltungstechnik (Teilprüfung) | LW 4 Agenten Gestaltung P59 A5 Optik | `zeichnung/gestaltungstechnik` (neu) | 13.12. 12:25 | – | Quellen suchen (MW, FK, TopDesign), Kapitel anlegen |
| P59 MW Niet-, Press-, Klebe-, Löt-, Schweissverbindungen | LW 4 Agenten Gestaltung P59 A5 Optik | `maschinen/fuegen`, `maschinen/pressverband`, `zeichnung/schweissen` | 13.12. 12:25 | 13.12. 12:38: Teil 1 fertig (pv33–pv45 Niete und Pressverband nach MW 3.1–3.2, Blindniet NA) | Teil 2: Kleben/Löten nach MW 3.3–3.4, A5(4) TB-Zeichen Naht |
| A5 «TB rechnet, NA geht vor» angleichen (ohne Teil Fügen, der geht an P59) | LW 4 Agenten Gestaltung P59 A5 Optik | `maschinen/schrauben`, `werkstoff/werkstoffpruefung`, Karteikarte Keil, Rändel | 13.12. 12:25 | 13.12. 12:33: (1) Schrauben fertig (TB S. 232/233) | (2) Werkstoffprüfung R/e, (3) Keil β, (5) Rändel/Zentrier, (6) Sinter |
| Optik: Form und Lage fz5/fz7/fz13/fz14, Geotol-Prüfbilder, Seilwinde u24 | LW 4 Agenten Gestaltung P59 A5 Optik | `zeichnung/form-lage-zeichnungen`, `zeichnung/geometrische-tolerierung`, `physik/umfangskraft` | 13.12. 12:25 | – | Bilder bei 390 px messen |

## Zuletzt fertig (geprüft und abgehakt, neueste oben, höchstens 10)
| Punkt | Chat-Titel | Fertig | Ergebnis in 1 Zeile |
|---|---|---|---|
| P58 MW Stifte, Welle-Nabe, Kegel | LW 3 Agenten P57 P58 A6/A7 | 12.12. 18:16 | 20 neue Aufgaben (wn31–wn46 Stifte, Bolzen, Welle-Nabe nach MW 2.3–2.4; kg32–kg35 Kraftverhältnisse, HSK, Drehteil), Kegel-Begriffe nach NA/MW (Kegelverhältnis, Kegelerzeugungswinkel), Buchtests, bildcheck ohne Funde; 6 offene Punkte in VERBESSERUNGEN |
| P57 MW Gewinde und Schrauben | LW 3 Agenten P57 P58 A6/A7 | 12.12. 18:13 | 23 neue Aufgaben: Gewinde gw35–gw47 (neue Karte Gewindearten/-masse nach MW 2.1), Schrauben sv37–sv46 (MW 2.2), Widersprüche MW/FK/TB/NA in Lösungen, Buchtests, bildcheck ohne Funde |
| A6 + A7 Bezugsbuchstaben, Begriffe Toleranzrahmen | LW 3 Agenten P57 P58 A6/A7 | 12.12. 18:04 | NA S. 137: I, O, Q, X nicht als Bezug → Aufgabe b21, Karte, Nachschlagen; «Zylindrizität» statt «Zylinderform», «Hinweispfeil» im Setzen-Dialog; Skill offen (A7b) |
| Konstruktionsmethodik (TopDesign Kap. 13) | LW Konstruktionsmethodik | 12.12. 17:56 | Neues Kapitel `zeichnung/konstruktionsmethodik`: 44 Aufgaben km1–km44 (4 Phasen, IPERKA, Pflichtenheft M/W, Zeit-/Kostenplan, Brainstorming, 635, Kärtchen, morph. Kasten, Kataloge, Gestaltvariation, Black-Box, Gewichtung, Wertigkeit, S-Diagramm, Doku), 14 Karten, 12 Nachschlagen, Buchtest, bildcheck ohne Funde; offen: Gestaltungstechnik |
| A1 Normbezeichnungen NA-Schreibweise | LW A1 Normbezeichnungen | 12.12. 17:42 | Normbezeichnungen in 7 Kapiteln auf NA/TopDesign-Form («ISO 4017-M12×80-8.8»), neue Aufgabe nb27 Lang- und Kurzform, Tests grün |
| A2 Prismenführung wie Schule | LW A2 Prismenführung | 12.12. 17:41 | f15 jetzt wie QN Nr. 5: A = a · l − b · l, p = F : A (Startwerte 8,4 kN, 1,5 m, 60/8 mm → 0,108 N/mm²), neues Bild vorne/oben, Normalkraft nur als Zusatz-Hinweis, bildcheck ohne Funde |
| Fragen-Runde vorbereiten | LW Fragen-Runde vorbereiten | 12.12. 16:59 | 55 «Elias fragen»-Punkte gesichtet: 47 mit TB/NA/TopDesign/Klausuren geklärt, 5 später, 3 Fragen gestellt und beantwortet (zg13: Massstab im Schriftfeld); neue Aufgaben A1–A7 in VERBESSERUNGEN |
| F72 Netzwerk und Relais RB S. 142 | LW F72 Netzwerk und Relais RB S. 142 | 12.12. 11:27 | gm5 jetzt Buchschaltung Bild 4 (R_ges = 5/8 · R, Buch 32 Ω), neu gm29 Relaisschaltung Bild 5 (R_1 = R_2 = 3 kΩ), Knotenpotenzial-Test, bildcheck ohne neue Funde |
| P53 Grafcet und Ablaufsteuerung | LW 6 Agenten P30–P37 | 12.12. 11:03 | Neues Kapitel `steuerung/grafcet`: 45 Aufgaben gr1–gr45 (Schritte, Transitionen, Schrittentwicklung simuliert, Zeit 4s/X8, Aktionsarten, Signal-Zeit-Diagramm, alternativ/parallel, Weg-Schritt-Diagramm, Entwurf, Fehler finden, Ampel, Kaffeemaschine, Stanz-/Bohrvorrichtung), 19 Karten, 11 Nachschlagen, Buchtest, bildcheck 1–16 ohne Funde im Kapitel |
| Q2 Kontrolle nach P39–P56 | LW 6 Agenten P30–P37 | 12.12. 10:39 | Bild-Check 1–16 ohne neue Funde (3126 Bilder, 2ba3a46): fr6/fr16, bo30, d8, w6, ke4/9/11, cnc cn17–cn23 behoben; Check mit `--kapitel`/`--fach`, Screenshots je Bild, Schrift vor dem Messen geladen, Fach für Fach; Tests 4× grün, «einmal rot» = Zeitlimite unter Last (jetzt 30 s) |
