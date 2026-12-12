# Wer arbeitet wo? (Tafel für alle Chats)

**Jeder Chat liest diese Datei beim Start zuerst** (nach `git pull --rebase origin main`).
Regeln dazu: `CLAUDE.md`, Abschnitt «Mehrere Chats gleichzeitig». Zeit = Schweizer Zeit (`TZ=Europe/Zurich date "+%d.%m. %H:%M"`).

## Laufend
Eine Zeile pro Chat. Der Chat trägt sich beim Start ein und schreibt nach jedem fertigen Schritt den Zwischenstand nach.
Steht der Zwischenstand seit mehr als **2 Stunden** still, gilt der Punkt als **verwaist**: Der nächste Chat übernimmt ihn zuerst und macht bei «Nächster Schritt» weiter.

| Punkt | Chat-Titel | Ordner | Start | Zwischenstand (Zeit: was fertig und gepusht ist) | Nächster Schritt |
|---|---|---|---|---|---|
| P57 MW Gewinde und Schrauben | LW 3 Agenten P57 P58 A6/A7 | `zeichnung/gewinde`, `maschinen/schrauben` | 12.12. 17:55 | – | MW S. 10–32 lesen, Abgleich |
| P58 MW Stifte, Welle-Nabe, Kegel | LW 3 Agenten P57 P58 A6/A7 | `maschinen/welle-nabe`, `maschinen/kegel` | 12.12. 17:55 | – | MW S. 33–59 lesen, Abgleich |
| A6 + A7 Bezugsbuchstaben, Begriffe Toleranzrahmen | LW 3 Agenten P57 P58 A6/A7 | `zeichnung/geometrische-tolerierung`, `bezuege`, `form-lage-zeichnungen`, `gps-*` | 12.12. 17:55 | 12.12. 17:56: A6 fertig (Aufgabe b21, Karte Bezugsbuchstabe, Nachschlagen) | A7 Zylinderform → Zylindrizität |
| Konstruktionsmethodik (TopDesign Kap. 13) | LW Konstruktionsmethodik | `zeichnung/konstruktionsmethodik` | 12.12. 17:45 | 12.12. 17:53: Kapitel `zeichnung/konstruktionsmethodik` mit 44 Aufgaben km1–km44, 14 Karteikarten, 12 Nachschlagen, Buchtest, Build | Bildcheck, Docs (LEHRPLAN, STAND, VERBESSERUNGEN), Abschluss |

## Zuletzt fertig (geprüft und abgehakt, neueste oben, höchstens 10)
| Punkt | Chat-Titel | Fertig | Ergebnis in 1 Zeile |
|---|---|---|---|
| A1 Normbezeichnungen NA-Schreibweise | LW A1 Normbezeichnungen | 12.12. 17:42 | Normbezeichnungen in 7 Kapiteln auf NA/TopDesign-Form («ISO 4017-M12×80-8.8»), neue Aufgabe nb27 Lang- und Kurzform, Tests grün |
| A2 Prismenführung wie Schule | LW A2 Prismenführung | 12.12. 17:41 | f15 jetzt wie QN Nr. 5: A = a · l − b · l, p = F : A (Startwerte 8,4 kN, 1,5 m, 60/8 mm → 0,108 N/mm²), neues Bild vorne/oben, Normalkraft nur als Zusatz-Hinweis, bildcheck ohne Funde |
| Fragen-Runde vorbereiten | LW Fragen-Runde vorbereiten | 12.12. 16:59 | 55 «Elias fragen»-Punkte gesichtet: 47 mit TB/NA/TopDesign/Klausuren geklärt, 5 später, 3 Fragen gestellt und beantwortet (zg13: Massstab im Schriftfeld); neue Aufgaben A1–A7 in VERBESSERUNGEN |
| F72 Netzwerk und Relais RB S. 142 | LW F72 Netzwerk und Relais RB S. 142 | 12.12. 11:27 | gm5 jetzt Buchschaltung Bild 4 (R_ges = 5/8 · R, Buch 32 Ω), neu gm29 Relaisschaltung Bild 5 (R_1 = R_2 = 3 kΩ), Knotenpotenzial-Test, bildcheck ohne neue Funde |
| P53 Grafcet und Ablaufsteuerung | LW 6 Agenten P30–P37 | 12.12. 11:03 | Neues Kapitel `steuerung/grafcet`: 45 Aufgaben gr1–gr45 (Schritte, Transitionen, Schrittentwicklung simuliert, Zeit 4s/X8, Aktionsarten, Signal-Zeit-Diagramm, alternativ/parallel, Weg-Schritt-Diagramm, Entwurf, Fehler finden, Ampel, Kaffeemaschine, Stanz-/Bohrvorrichtung), 19 Karten, 11 Nachschlagen, Buchtest, bildcheck 1–16 ohne Funde im Kapitel |
| Q2 Kontrolle nach P39–P56 | LW 6 Agenten P30–P37 | 12.12. 10:39 | Bild-Check 1–16 ohne neue Funde (3126 Bilder, 2ba3a46): fr6/fr16, bo30, d8, w6, ke4/9/11, cnc cn17–cn23 behoben; Check mit `--kapitel`/`--fach`, Screenshots je Bild, Schrift vor dem Messen geladen, Fach für Fach; Tests 4× grün, «einmal rot» = Zeitlimite unter Last (jetzt 30 s) |
| P52 Pneumatik | LW 6 Agenten P30–P37 | 12.12. 10:32 | Neues Kapitel `steuerung/pneumatik`: 45 Aufgaben pn1–pn45, Schaltzeichen nach TB S. 428–429, Schaltpläne mit Druckweg, 19 Karten, 13 Nachschlagen, Buchtest, Aufgabenbank 28 Einträge, bildcheck 1–16 ohne Funde im Kapitel |
| P56 Werkstoffprüfung | LW 6 Agenten P30–P37 | 12.12. 10:26 | Neues Kapitel `werkstoff/werkstoffpruefung`: 56 Aufgaben wp1–wp56 (Zugversuch, σ-ε-Diagramm, R_p0,2, Hooke/E-Modul, Kerbschlag, Wöhler, HBW/HV/HRC, Umwertung, ZfP), 18 Formeln, 18 Karteikarten, 15 Nachschlagen, Buchtest, Aufgabenbank RB S. 114–119 (16), bildcheck Startwerte 1–16 ohne Funde im Kapitel |
| P46 Urformen und additive Fertigung | LW 6 Agenten P30–P37 | 12.12. 10:11 | Neues Kapitel `fertigung/urformen`: 47 Aufgaben ur1–ur47 (Sandform, Modellfarben, Schwindmass, Formschräge, Rohgussmass, Giessverfahren, Gussfehler, Extruder, Spritzgiessen, Kühlzeit, Dosierung, Zuhaltekraft, SL/FLM/3D-Printing/Laserschmelzen), Buchtest, Aufgabenbank 14 Einträge, bildcheck 1–16 ohne Funde im Kapitel |
| P54 CNC-Grundlagen | LW P54 CNC | 12.12. 10:09 | Neues Kapitel `fertigung/cnc`: 44 Aufgaben cn1–cn44 (Achsen, M/W/R/T, Absolut-/Kettenmass, Polarkoordinaten, Konturpunkte, G02/G03 mit I/J/K, Korrekturen Q/L/Lage, G41/G42, Programmaufbau, G90/G91 verfolgen), 18 Karteikarten, 15 Nachschlagen, Buchtest, bildcheck 6 Startwerte ohne Funde |
| P47 Umformen und Schneiden | LW P47 Umformen | 12.12. 10:04 | Neues Kapitel `fertigung/umformen`: 48 Aufgaben um1–um48 (Biegen, Tiefziehen, Schneidkraft, Pressen, Schneidspalt, Streifen, Strahlschneiden), 13 Karten, 21 Nachschlagen, Buchtest, bildcheck ohne Funde |
| P49 Kunststoffe und Verbundwerkstoffe | LW 6 Agenten P30–P37 | 12.12. 09:35 | Neues Kapitel `werkstoff/kunststoffe`: 51 Aufgaben ks1–ks51, Molekülbilder, Bauteile mit Werkstoffschild, Faserverbund/Laminat, Kurzzeichen farbig zerlegt, 17 Karteikarten, 12 Nachschlagen, Buchtest; bildcheck ohne Funde im Kapitel |
| P55 Werkstoffe: Übersicht und Eigenschaften | LW 6 Agenten P30–P37 | 12.12. 09:35 | Neues Kapitel `werkstoff/grundlagen`: 54 Aufgaben wg1–wg54 (Einteilung, Stoffwerte TB S. 124–125, ρ, Δl, Q, R, R_e/R_m/A, Fertigungseigenschaften, Hochofen und Konverter im Blueprint-Stil, GHS-Piktogramme als eigene SVG, H-/P-Sätze, Etiketten TB S. 419, Schutz- und Abfall-Rangfolge, Recycling-Energie), 22 Karteikarten, 10 Nachschlagen, Buchtest, bildcheck ohne Funde im Kapitel |
| P44 Fräsen | LW 6 Agenten P30–P37 | 12.12. 09:35 | Neues Kapitel `fertigung/fraesen`: 40 Aufgaben fr1–fr40 (Gleich-/Gegenlauf, Schnittdaten, F_c, φ, P_c, Vorschubweg nach Lage, t_h), Buchtest, Aufgabenbank 15 Einträge, bildcheck (Startwerte 1–4) ohne Funde im Kapitel |
