# Wer arbeitet wo? (Tafel für alle Chats)

**Jeder Chat liest diese Datei beim Start zuerst** (nach `git pull --rebase origin main`).
Regeln dazu: `CLAUDE.md`, Abschnitt «Mehrere Chats gleichzeitig». Zeit = Schweizer Zeit (`TZ=Europe/Zurich date "+%d.%m. %H:%M"`).

## Laufend
Eine Zeile pro Chat. Der Chat trägt sich beim Start ein und schreibt nach jedem fertigen Schritt den Zwischenstand nach.
Steht der Zwischenstand seit mehr als **2 Stunden** still, gilt der Punkt als **verwaist**: Der nächste Chat übernimmt ihn zuerst und macht bei «Nächster Schritt» weiter.

| Punkt | Chat-Titel | Ordner | Start | Zwischenstand (Zeit: was fertig und gepusht ist) | Nächster Schritt |
|---|---|---|---|---|---|
| P56 Werkstoffprüfung | LW 6 Agenten P30–P37 | `werkstoff/pruefung` | 12.12. 00:32 | 12.12. 09:54: Kapitel `werkstoff/werkstoffpruefung` mit 56 Aufgaben, Formelkarte, Karten, Nachschlagen, Buchtest (Tests grün) | Screenshots 390 px, Bild-Check, Aufgabenbank RB S. 114–119, Abschluss |
| P46 Urformen und additive Fertigung | LW 6 Agenten P30–P37 | `fertigung/urformen` | 12.12. 00:37 | 12.12. 09:47: Kapitel `fertigung/urformen` mit 47 Aufgaben ur1–ur47, 9 Formeln, 17 Karten, 14 Nachschlagen, Buchtest gepusht (b75614b) | Aufgabenbank RB S. 252–256, Antwortlängen, Bild-Check 16 Startwerte, Docs (BUECHER, LEHRPLAN, VERBESSERUNGEN) |
| P52 Pneumatik | LW 6 Agenten P30–P37 | `steuerung/pneumatik` | 12.12. 09:32 | – | siehe BUECHER.md |
| P47 Umformen und Schneiden | LW P47 Umformen | `fertigung/umformen` | 12.12. 09:36 | 12.12. 09:58: Kapitel `fertigung/umformen` mit 48 Aufgaben um1–um48, Bildern, Karteikarten, Nachschlagen, Buchtest gepusht | Screenshots 390 px, bildcheck, Antwortlängen, Docs (LEHRPLAN, STAND, ARCHITEKTUR) |
| P54 CNC-Grundlagen | LW P54 CNC | `fertigung/cnc` | 12.12. 09:37 | 12.12. 10:05: Kapitel mit 44 Aufgaben cn1–cn44 (8 Karten), Formelkarte, Bilder, 18 Karteikarten, 15 Nachschlagen, Buchtest; Tests grün | Bild-Check ohne Funde, Docs (LEHRPLAN, BUECHER, VERBESSERUNGEN), abhaken |
| Q2 Kontrolle nach P39–P55: Bild-Check-Funde in fertigen Kapiteln (u. a. logik/lo8), Tests stabil | LW 6 Agenten P30–P37 | nur fertige Kapitel (nicht fertigung/urformen, werkstoff/kunststoffe, werkstoff/pruefung, steuerung/pneumatik) | 12.12. 09:35 | 12.12. 09:54: Bild-Check `--kapitel`/`--fach`/`--alle`, Screenshots je Bild, Wartezeit 240 s; fr6, fr16, bo30, d8, w6 behoben (ac974b6) | Tests LAEUFE=1000, dann Bild-Check 1–16 auf neuem main |

## Zuletzt fertig (geprüft und abgehakt, neueste oben, höchstens 10)
| Punkt | Chat-Titel | Fertig | Ergebnis in 1 Zeile |
|---|---|---|---|
| P49 Kunststoffe und Verbundwerkstoffe | LW 6 Agenten P30–P37 | 12.12. 09:35 | Neues Kapitel `werkstoff/kunststoffe`: 51 Aufgaben ks1–ks51, Molekülbilder, Bauteile mit Werkstoffschild, Faserverbund/Laminat, Kurzzeichen farbig zerlegt, 17 Karteikarten, 12 Nachschlagen, Buchtest; bildcheck ohne Funde im Kapitel |
| P55 Werkstoffe: Übersicht und Eigenschaften | LW 6 Agenten P30–P37 | 12.12. 09:35 | Neues Kapitel `werkstoff/grundlagen`: 54 Aufgaben wg1–wg54 (Einteilung, Stoffwerte TB S. 124–125, ρ, Δl, Q, R, R_e/R_m/A, Fertigungseigenschaften, Hochofen und Konverter im Blueprint-Stil, GHS-Piktogramme als eigene SVG, H-/P-Sätze, Etiketten TB S. 419, Schutz- und Abfall-Rangfolge, Recycling-Energie), 22 Karteikarten, 10 Nachschlagen, Buchtest, bildcheck ohne Funde im Kapitel |
| P44 Fräsen | LW 6 Agenten P30–P37 | 12.12. 09:35 | Neues Kapitel `fertigung/fraesen`: 40 Aufgaben fr1–fr40 (Gleich-/Gegenlauf, Schnittdaten, F_c, φ, P_c, Vorschubweg nach Lage, t_h), Buchtest, Aufgabenbank 15 Einträge, bildcheck (Startwerte 1–4) ohne Funde im Kapitel |
| P51 Fach Steuerungstechnik + Logik | LW 6 Agenten P30–P37 | 12.12. 09:26 | Neues Fach `steuerung` mit Kapitel «Steuern, Regeln, Logik»: 43 Aufgaben lo1–lo43, 22 Karten, 12 Nachschlagen, Logik im Code, Buchtest, Aufgabenbank 19 Einträge, bildcheck ohne neue Funde |
| P43 Bohren, Senken, Reiben | LW 6 Agenten P30–P37 | 12.12. 00:33 | Neues Kapitel `fertigung/bohren`: 39 Aufgaben bo1–bo39, 13 Karten, 12 Nachschlagen, Buchtest, Aufgabenbank 16 Einträge, bildcheck ohne Funde im Kapitel |
| Q1 Kontrolle nach P28–P48 | LW 6 Agenten P30–P37 | 12.12. 00:35 | Tests 3× grün, sv32 behoben (Generator), Zeitlimite für LAEUFE-Stresstest, Bild-Check Startwerte 1–16 ohne neue Funde (la35, ke6, z9, w1, v3/v4, Biegen Schrift 16), 18 Ausnahmen gelöscht; Ursache der Widersprüche in VERBESSERUNGEN |
| P50 Werkstückelemente | LW 6 Agenten P30–P37 | 12.12. 00:19 | Neues Kapitel `zeichnung/werkstueckelemente`: 42 Aufgaben we1–we42 (Kanten ISO 13715, Zentrierbohrung ISO 6411/DIN 332, Freistich DIN 509, Rändel, Butzen, Neigung), Bausteine `core/draw/werkstueck.ts`, Buchtest, bildcheck ohne Funde |
| P48 Nichteisenmetalle und Sinterwerkstoffe | LW 6 Agenten P30–P37 | 12.12. 00:10 | Neues Kapitel `werkstoff/ne-metalle`: 45 Aufgaben nm1–nm45, 14 Bauteilbilder mit Werkstoffschild, Bezeichnungen farbig zerlegt, 16 Karteikarten, 12 Nachschlagen, Buchtest; bildcheck ohne Funde im Kapitel |
| P39 Wärmebehandlung (Abgleich) | LW 6 Agenten P30–P37 | 12.12. 00:10 | Härtetemperatur aus `fe-c/diagramm.ts`, Vergütungsschaubild mit FK-Kurven, Tabellen TB S. 168–169, 16 neue Aufgaben h19–h26, v20–v27, Buchtest, bildcheck ohne neue Funde |
| P45 Fügen: Schweissen, Löten, Kleben | LW 6 Agenten P30–P37 | 12.12. 00:06 | Neues Kapitel `maschinen/fuegen`: 41 Aufgaben, Formelkarte, Gasflaschen-Kennfarben nach TB, 2 Blueprint-Bilder, Buchtest, Aufgabenbank 12 Einträge, bildcheck ohne Funde |
