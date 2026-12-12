# Wer arbeitet wo? (Tafel für alle Chats)

**Jeder Chat liest diese Datei beim Start zuerst** (nach `git pull --rebase origin main`).
Regeln dazu: `CLAUDE.md`, Abschnitt «Mehrere Chats gleichzeitig». Zeit = Schweizer Zeit (`TZ=Europe/Zurich date "+%d.%m. %H:%M"`).

## Laufend
Eine Zeile pro Chat. Der Chat trägt sich beim Start ein und schreibt nach jedem fertigen Schritt den Zwischenstand nach.
Steht der Zwischenstand seit mehr als **2 Stunden** still, gilt der Punkt als **verwaist**: Der nächste Chat übernimmt ihn zuerst und macht bei «Nächster Schritt» weiter.

| Punkt | Chat-Titel | Ordner | Start | Zwischenstand (Zeit: was fertig und gepusht ist) | Nächster Schritt |
|---|---|---|---|---|---|
| P44 Fräsen | LW 6 Agenten P30–P37 | `fertigung/fraesen` | 12.12. 00:07 | – | siehe BUECHER.md |
| P51 Fach Steuerungstechnik + Logik | LW 6 Agenten P30–P37 | `steuerung/logik` (+ `faecher/index.ts`) | 12.12. 00:11 | 12.12. 00:32: Fach `steuerung` + Kapitel Logik mit 43 Aufgaben lo1–lo43, 9 Formeln, 22 Karten, 12 Nachschlagen, Buchtest gepusht (b5fc66b) | Kontrolle: bildcheck, Antwortlängen, Docs (BUECHER, LEHRPLAN, VERBESSERUNGEN) |
| P49 Kunststoffe und Verbundwerkstoffe | LW 6 Agenten P30–P37 | `werkstoff/kunststoffe` | 12.12. 00:12 | – | siehe BUECHER.md |
| P55 Werkstoffe: Übersicht und Eigenschaften | LW 6 Agenten P30–P37 | `werkstoff/grundlagen` | 12.12. 00:20 | 12.12. 09:23: Kapitel mit 54 Aufgaben, Bildern, Begriffen, Nachschlagen, Buchtest gepusht (037c97b) | Bildcheck, Screenshots 390 px, Antwortlängen, Docs |
| P56 Werkstoffprüfung | LW 6 Agenten P30–P37 | `werkstoff/pruefung` | 12.12. 00:32 | – | siehe BUECHER.md |
| P46 Urformen und additive Fertigung | LW 6 Agenten P30–P37 | `fertigung/urformen` | 12.12. 00:37 | – | siehe BUECHER.md |

## Zuletzt fertig (geprüft und abgehakt, neueste oben, höchstens 10)
| Punkt | Chat-Titel | Fertig | Ergebnis in 1 Zeile |
|---|---|---|---|
| P43 Bohren, Senken, Reiben | LW 6 Agenten P30–P37 | 12.12. 00:33 | Neues Kapitel `fertigung/bohren`: 39 Aufgaben bo1–bo39, 13 Karten, 12 Nachschlagen, Buchtest, Aufgabenbank 16 Einträge, bildcheck ohne Funde im Kapitel |
| Q1 Kontrolle nach P28–P48 | LW 6 Agenten P30–P37 | 12.12. 00:35 | Tests 3× grün, sv32 behoben (Generator), Zeitlimite für LAEUFE-Stresstest, Bild-Check Startwerte 1–16 ohne neue Funde (la35, ke6, z9, w1, v3/v4, Biegen Schrift 16), 18 Ausnahmen gelöscht; Ursache der Widersprüche in VERBESSERUNGEN |
| P50 Werkstückelemente | LW 6 Agenten P30–P37 | 12.12. 00:19 | Neues Kapitel `zeichnung/werkstueckelemente`: 42 Aufgaben we1–we42 (Kanten ISO 13715, Zentrierbohrung ISO 6411/DIN 332, Freistich DIN 509, Rändel, Butzen, Neigung), Bausteine `core/draw/werkstueck.ts`, Buchtest, bildcheck ohne Funde |
| P48 Nichteisenmetalle und Sinterwerkstoffe | LW 6 Agenten P30–P37 | 12.12. 00:10 | Neues Kapitel `werkstoff/ne-metalle`: 45 Aufgaben nm1–nm45, 14 Bauteilbilder mit Werkstoffschild, Bezeichnungen farbig zerlegt, 16 Karteikarten, 12 Nachschlagen, Buchtest; bildcheck ohne Funde im Kapitel |
| P39 Wärmebehandlung (Abgleich) | LW 6 Agenten P30–P37 | 12.12. 00:10 | Härtetemperatur aus `fe-c/diagramm.ts`, Vergütungsschaubild mit FK-Kurven, Tabellen TB S. 168–169, 16 neue Aufgaben h19–h26, v20–v27, Buchtest, bildcheck ohne neue Funde |
| P45 Fügen: Schweissen, Löten, Kleben | LW 6 Agenten P30–P37 | 12.12. 00:06 | Neues Kapitel `maschinen/fuegen`: 41 Aufgaben, Formelkarte, Gasflaschen-Kennfarben nach TB, 2 Blueprint-Bilder, Buchtest, Aufgabenbank 12 Einträge, bildcheck ohne Funde |
| P42 Fach Fertigungstechnik + Drehen | LW 6 Agenten P30–P37 | 11.12. 23:57 | Neues Fach `fertigung` mit Kapitel Drehen: 34 Aufgaben dr1–dr34, 19 Karten, 15 Nachschlagen, Buchtest, Aufgabenbank 24 Einträge, bildcheck ohne neue Funde (bca1725) |
| P40 Zahnräder und Übersetzung (Abgleich RB) | LW 6 Agenten P30–P37 | 11.12. 23:33 | 19 neue Aufgaben z35–z45, u42–u49 (Schrägverzahnung, Innenverzahnung, Zahnstange, n_a/n_e), Buchtest, Aufgabenbank Übersetzungen (21) |
| P28 Arbeit, Energie, Leistung, einfache Maschinen | LW 6 Agenten P30–P37 | 11.12. 23:30 | 31 neue Aufgaben (m33–m43, p27–p46, alle RB-Aufgaben S. 84–94, 263 mit Buchtest), 5 Bilder, Aufgabenbank 58 Einträge; bildcheck ohne neue Funde (bca1725) |
| P37 Zeichnungen lesen | LW 6 Agenten P30–P37 | 11.12. 23:29 | Neues Kapitel `zeichnung/zlesen`: 34 Aufgaben, 5 Karten (Welle, Schriftfeld, Bohrvorrichtung, Schwenkhebel, Blechhebel), 10 Karteikarten, Buchtest, bildcheck ohne neue Funde (3f9e0f9) |
