# Wer arbeitet wo? (Tafel für alle Chats)

**Jeder Chat liest diese Datei beim Start zuerst** (nach `git pull --rebase origin main`).
Regeln dazu: `CLAUDE.md`, Abschnitt «Mehrere Chats gleichzeitig». Zeit = Schweizer Zeit (`TZ=Europe/Zurich date "+%d.%m. %H:%M"`).

## Laufend
Eine Zeile pro Chat. Der Chat trägt sich beim Start ein und schreibt nach jedem fertigen Schritt den Zwischenstand nach.
Steht der Zwischenstand seit mehr als **2 Stunden** still, gilt der Punkt als **verwaist**: Der nächste Chat übernimmt ihn zuerst und macht bei «Nächster Schritt» weiter.

| Punkt | Chat-Titel | Ordner | Start | Zwischenstand (Zeit: was fertig und gepusht ist) | Nächster Schritt |
|---|---|---|---|---|---|
| Q1 Kontrolle nach P30–P38: Tests stabil (sv32), Bild-Check-Funde in fertigen Kapiteln (zlesen, normbezeichnungen, fe-c, lagerarten la35) | LW 6 Agenten P30–P37 | nur fertige Kapitel: `zeichnung/zeichnungen-lesen`, `normbezeichnungen`, `werkstoff/fe-c`, `bezeichnung`, `maschinen/lagerarten`, `schrauben` | 11.12. 23:31 | – | Funde sammeln |
| P50 Werkstückelemente | LW 6 Agenten P30–P37 | `zeichnung/werkstueckelemente` | 11.12. 23:34 | 00:14: Kapitel mit 42 Aufgaben we1–we42, Bausteine `core/draw/werkstueck.ts`, Buchtest (a95deb7) | Bildcheck, Screenshots, Docs, Abschluss |
| P43 Bohren, Senken, Reiben | LW 6 Agenten P30–P37 | `fertigung/bohren` | 11.12. 23:59 | – | siehe BUECHER.md |
| P44 Fräsen | LW 6 Agenten P30–P37 | `fertigung/fraesen` | 11.12. 00:07 | – | siehe BUECHER.md |
| P51 Fach Steuerungstechnik + Logik | LW 6 Agenten P30–P37 | `steuerung/logik` (+ `faecher/index.ts`) | 11.12. 00:11 | – | siehe BUECHER.md |
| P49 Kunststoffe und Verbundwerkstoffe | LW 6 Agenten P30–P37 | `werkstoff/kunststoffe` | 12.12. 00:12 | – | siehe BUECHER.md |

## Zuletzt fertig (geprüft und abgehakt, neueste oben, höchstens 10)
| Punkt | Chat-Titel | Fertig | Ergebnis in 1 Zeile |
|---|---|---|---|
| P48 Nichteisenmetalle und Sinterwerkstoffe | LW 6 Agenten P30–P37 | 12.12. 00:10 | Neues Kapitel `werkstoff/ne-metalle`: 45 Aufgaben nm1–nm45, 14 Bauteilbilder mit Werkstoffschild, Bezeichnungen farbig zerlegt, 16 Karteikarten, 12 Nachschlagen, Buchtest; bildcheck ohne Funde im Kapitel |
| P39 Wärmebehandlung (Abgleich) | LW 6 Agenten P30–P37 | 12.12. 00:10 | Härtetemperatur aus `fe-c/diagramm.ts`, Vergütungsschaubild mit FK-Kurven, Tabellen TB S. 168–169, 16 neue Aufgaben h19–h26, v20–v27, Buchtest, bildcheck ohne neue Funde |
| P45 Fügen: Schweissen, Löten, Kleben | LW 6 Agenten P30–P37 | 12.12. 00:06 | Neues Kapitel `maschinen/fuegen`: 41 Aufgaben, Formelkarte, Gasflaschen-Kennfarben nach TB, 2 Blueprint-Bilder, Buchtest, Aufgabenbank 12 Einträge, bildcheck ohne Funde |
| P42 Fach Fertigungstechnik + Drehen | LW 6 Agenten P30–P37 | 11.12. 23:57 | Neues Fach `fertigung` mit Kapitel Drehen: 34 Aufgaben dr1–dr34, 19 Karten, 15 Nachschlagen, Buchtest, Aufgabenbank 24 Einträge, bildcheck ohne neue Funde (bca1725) |
| P40 Zahnräder und Übersetzung (Abgleich RB) | LW 6 Agenten P30–P37 | 11.12. 23:33 | 19 neue Aufgaben z35–z45, u42–u49 (Schrägverzahnung, Innenverzahnung, Zahnstange, n_a/n_e), Buchtest, Aufgabenbank Übersetzungen (21) |
| P28 Arbeit, Energie, Leistung, einfache Maschinen | LW 6 Agenten P30–P37 | 11.12. 23:30 | 31 neue Aufgaben (m33–m43, p27–p46, alle RB-Aufgaben S. 84–94, 263 mit Buchtest), 5 Bilder, Aufgabenbank 58 Einträge; bildcheck ohne neue Funde (bca1725) |
| P37 Zeichnungen lesen | LW 6 Agenten P30–P37 | 11.12. 23:29 | Neues Kapitel `zeichnung/zlesen`: 34 Aufgaben, 5 Karten (Welle, Schriftfeld, Bohrvorrichtung, Schwenkhebel, Blechhebel), 10 Karteikarten, Buchtest, bildcheck ohne neue Funde (3f9e0f9) |
| P36 Welle-Nabe-Verbindungen und Stifte | LW 6 Agenten P30–P37 | 11.12. 23:24 | 30 Aufgaben wn1–wn30 (Passfeder-Tabelle, l_tr/h_tr, Spannungsnachweis RB S. 181–182 und 289, Keil, Profile, Spannelemente, Stifte, Scherung), Buchtest, Aufgabenbank 7 Einträge |
| P38 Eisen-Kohlenstoff-Diagramm und Gefüge | LW 6 Agenten P30–P37 | 11.12. 23:24 | Neues Kapitel `werkstoff/fe-c`: 43 Aufgaben, Diagrammdaten für P39 (`fe-c/diagramm.ts`), 9 Bildarten, Buchtest, bildcheck ohne Funde |
| P41 Riemen, Ketten, Kupplungen, Wellen (Abgleich) | LW 6 Agenten P30–P37 | 11.12. 23:21 | 11 neue Aufgaben rk30–rk35, ku29–ku30, w31–w33, Formelkarten und Begriffe nach FK/TB, Buchtest, bildcheck ohne neue Funde (02f1f0a) |
