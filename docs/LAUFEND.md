# Wer arbeitet wo? (Tafel für alle Chats)

**Jeder Chat liest diese Datei beim Start zuerst** (nach `git pull --rebase origin main`).
Regeln dazu: `CLAUDE.md`, Abschnitt «Mehrere Chats gleichzeitig». Zeit = Schweizer Zeit (`TZ=Europe/Zurich date "+%d.%m. %H:%M"`).

## Laufend
Eine Zeile pro Chat. Der Chat trägt sich beim Start ein und schreibt nach jedem fertigen Schritt den Zwischenstand nach.
Steht der Zwischenstand seit mehr als **2 Stunden** still, gilt der Punkt als **verwaist**: Der nächste Chat übernimmt ihn zuerst und macht bei «Nächster Schritt» weiter.

| Punkt | Chat-Titel | Ordner | Start | Zwischenstand (Zeit: was fertig und gepusht ist) | Nächster Schritt |
|---|---|---|---|---|---|
| P42 Fach Fertigungstechnik + Drehen | LW 6 Agenten P30–P37 | `fertigung/drehen` (+ `faecher/index.ts`) | 11.12. 23:22 | 11.12. 23:41: Fach `fertigung` + Kapitel Drehen mit 34 Aufgaben dr1–dr34, Bilder, 19 Karteikarten, 15 Nachschlagen, Buchtest gepusht (2c2eb5c) | Screenshots 390 px, bildcheck, Aufgabenbank-JSON, Docs |
| P39 Wärmebehandlung (Abgleich) | LW 6 Agenten P30–P37 | `werkstoff/gluehen-haerten`, `werkstoff/vergueten` | 11.12. 23:25 | 11.12. 23:55: daten.ts und fec() auf fe-c/diagramm.ts umgestellt, Vergütungsschaubild mit FK-Kurven, Tabellen TB S. 168–169, 16 neue Aufgaben h19–h26, v20–v27, Buchtest | Antwortlängen, bildcheck, Docs, Abschluss |
| P45 Fügen: Schweissen, Löten, Kleben | LW 6 Agenten P30–P37 | `maschinen/fuegen` | 11.12. 23:29 | – | siehe BUECHER.md |
| Q1 Kontrolle nach P30–P38: Tests stabil (sv32), Bild-Check-Funde in fertigen Kapiteln (zlesen, normbezeichnungen, fe-c, lagerarten la35) | LW 6 Agenten P30–P37 | nur fertige Kapitel: `zeichnung/zeichnungen-lesen`, `normbezeichnungen`, `werkstoff/fe-c`, `bezeichnung`, `maschinen/lagerarten`, `schrauben` | 11.12. 23:31 | – | Funde sammeln |
| P48 Nichteisenmetalle und Sinterwerkstoffe | LW 6 Agenten P30–P37 | `werkstoff/ne-metalle` | 11.12. 23:33 | – | siehe BUECHER.md |
| P50 Werkstückelemente | LW 6 Agenten P30–P37 | `zeichnung/werkstueckelemente` | 11.12. 23:34 | – | siehe BUECHER.md |

## Zuletzt fertig (geprüft und abgehakt, neueste oben, höchstens 10)
| Punkt | Chat-Titel | Fertig | Ergebnis in 1 Zeile |
|---|---|---|---|
| P40 Zahnräder und Übersetzung (Abgleich RB) | LW 6 Agenten P30–P37 | 11.12. 23:33 | 19 neue Aufgaben z35–z45, u42–u49 (Schrägverzahnung, Innenverzahnung, Zahnstange, n_a/n_e), Buchtest, Aufgabenbank Übersetzungen (21) |
| P28 Arbeit, Energie, Leistung, einfache Maschinen | LW 6 Agenten P30–P37 | 11.12. 23:30 | 31 neue Aufgaben (m33–m43, p27–p46, alle RB-Aufgaben S. 84–94, 263 mit Buchtest), 5 Bilder, Aufgabenbank 58 Einträge; bildcheck ohne neue Funde |
| P37 Zeichnungen lesen | LW 6 Agenten P30–P37 | 11.12. 23:29 | Neues Kapitel `zeichnung/zlesen`: 34 Aufgaben, 5 Karten (Welle, Schriftfeld, Bohrvorrichtung, Schwenkhebel, Blechhebel), 10 Karteikarten, Buchtest, bildcheck ohne neue Funde (3f9e0f9) |
| P36 Welle-Nabe-Verbindungen und Stifte | LW 6 Agenten P30–P37 | 11.12. 23:24 | 30 Aufgaben wn1–wn30 (Passfeder-Tabelle, l_tr/h_tr, Spannungsnachweis RB S. 181–182 und 289, Keil, Profile, Spannelemente, Stifte, Scherung), Buchtest, Aufgabenbank 7 Einträge |
| P38 Eisen-Kohlenstoff-Diagramm und Gefüge | LW 6 Agenten P30–P37 | 11.12. 23:24 | Neues Kapitel `werkstoff/fe-c`: 43 Aufgaben, Diagrammdaten für P39 (`fe-c/diagramm.ts`), 9 Bildarten, Buchtest, bildcheck ohne Funde |
| P41 Riemen, Ketten, Kupplungen, Wellen (Abgleich) | LW 6 Agenten P30–P37 | 11.12. 23:21 | 11 neue Aufgaben rk30–rk35, ku29–ku30, w31–w33, Formelkarten und Begriffe nach FK/TB, Buchtest, bildcheck ohne neue Funde (02f1f0a) |
| P35 Schraubenverbindungen | LW 6 Agenten P30–P37 | 11.12. 22:45 | neu/#/maschinen/schrauben: 36 Aufgaben sv1–sv36, Buchtest, Aufgabenbank 9 Einträge, 3 Fragen an Elias (a589007) |
| P33 Stahl und Gusseisen: Bezeichnungen | LW 6 Agenten P30–P37 | 11.12. 22:44 | Neues Kapitel werkstoff/bezeichnung: 42 Aufgaben, 16 Karteikarten, 12 Nachschlagen, Buchtest |
| P34 Normbezeichnungen Schrauben, Muttern, Stifte | LW 6 Agenten P30–P37 | 11.12. 22:43 | Neues Kapitel `zeichnung/normbezeichnungen`: 26 Aufgaben, 13 Bilder, Buchtest, bildcheck ohne neue Funde |
| P32 Elektrische Sicherheit | LW 6 Agenten P30–P37 | 11.12. 22:41 | Neues Kapitel elektro/sicherheit: 30 Aufgaben si1–si30, 9 Bilder (2 Blueprint), 12 Karteikarten, 9 Nachschlagen, Buchtest; bildcheck ohne neue Funde |
| P31 Elektrische Leistung und Arbeit | LW 6 Agenten P30–P37 | 11.12. 22:20 | 6 neue Aufgaben el32–el37, Formeln Momentanwert, Buchtest (f2b03a8) |
