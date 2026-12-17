# Wer arbeitet wo? (Tafel für alle Chats)

**Jeder Chat liest diese Datei beim Start zuerst** (nach `git pull --rebase origin main`).
Regeln dazu: `CLAUDE.md`, Abschnitt «Mehrere Chats gleichzeitig». Zeit = Schweizer Zeit (`TZ=Europe/Zurich date "+%d.%m. %H:%M"`).

## Laufend
Eine Zeile pro Chat. Der Chat trägt sich beim Start ein und schreibt nach jedem fertigen Schritt den Zwischenstand nach.
Steht der Zwischenstand seit mehr als **2 Stunden** still, gilt der Punkt als **verwaist**: Der nächste Chat übernimmt ihn zuerst und macht bei «Nächster Schritt» weiter.

| Punkt | Chat-Titel | Ordner | Start | Zwischenstand (Zeit: was fertig und gepusht ist) | Nächster Schritt |
|---|---|---|---|---|---|
| W1 Zeichennorm: Masspfeil gefüllt/offen (NA Fig. 59/1), Mittellinie Strichlängen (TB S. 68) | LW Verbesserungen 3 Agenten (Agent 1) | `core/draw` (Masspfeil, `mittellinie()`), `docs/ZEICHENNORM.md` | 17.12. 10:45 | 11:40: Masspfeil geprüft (passt, Doku) | `mittellinie()` auf 24 d / 3 d anpassen, Screenshots |
| W3 Form und Lage: fz6 «2× ⌀9», Geotol Hinweislinie, Geradheit Minimum-Zone | LW Verbesserungen 3 Agenten (Agent 3) | `faecher/zeichnung/geometrische-tolerierung`, `faecher/zeichnung/form-lage-zeichnungen` | 17.12. 10:45 | 11:54: fz6 schon behoben (Bild-Check ohne Funde); Hinweislinien in t3–t6, t10 | Aufgabe «Endpunkte ausrichten», t4-Hinweis |
| W2b Optik: Schrift unter 9 px in Maschinentechnik (B3) | LW Verbesserungen 3 Agenten (Agent 2) | `faecher/maschinen/*` (getriebearten, zahnrad, uebersetzung), `bildcheck/ausnahmen.json` | 17.12. 12:10 | – | getriebe: 19 Bilder (g1–g35, gk8) |

## Zuletzt fertig (geprüft und abgehakt, neueste oben, höchstens 10)
| Punkt | Chat-Titel | Fertig | Ergebnis in 1 Zeile |
|---|---|---|---|
| W2 Optik: Schrift unter 9 px in Zeichnungstechnik (B3) | LW Verbesserungen 3 Agenten (Agent 2) | 17.12. 11:58 | Fach Zeichnung (853 Bilder, Startwerte 1–8) ohne Schrift unter 9 px; vorher 3 Funde (Messuhr mu1/mu2/mu4, 8,9 px), Bild vergrössert; Ausnahmeliste hatte keine Zeichnung-Zeilen mehr |
| V3 Umformen ISO 9013, Kunststoffe Schreibweise | LW Verbesserungen 3 Agenten (Agent 3) | 17.12. 11:35 | Karte «Schnittqualität» um55–um59 (u, Rz5, Bereich, Wasserstrahl Q1–Q5, Grenzabmass TK1), NA/TB-Widersprüche als Hinweis; Kunststoffe-Schreibweise geprüft, ks11 mit TB-Hinweis |
| V2 Optik: Schrift und Überstrich | LW Verbesserungen 3 Agenten (Agent 2) | 17.12. | Bilder nach Schriftladen neu eingepasst; Antwortknöpfe mit HTML (`ChoiceAsk.html`), Überstrich per CSS in Logik und Grafcet |
| V1 Pendelrollenlager 22312, Bild-Check-Funde 12.12. | LW Verbesserungen 3 Agenten (Agent 1) | 17.12. | 22312: B in keinem Buch (TB, NA, FK, RB, MW), Suche notiert; Bild-Check werkstoffpruefung/fraesen/bohren Startwerte 1–8 ohne Funde |
| Verbesserungen S-Punkte | LW Verbesserungen S-Punkte | 17.12. | hilfe.ts-Kopien in 6 Klausuren ersetzt, kn-wand2/kn-rei1 F_G im Block, 219 Klausuraufgaben bei 390 px durchgeklickt ohne Funde |
| Probeklausuren MW, Kupplungen, Kegelrad/Schnecke | LW 3 Agenten Elektro Klausuren Zeichnung | 16.12. | 6 Klausuren (lak, fuk, wk, kgk, pvk, fgk), Kupplungen ku38–ku46, la78, z47–z52 |
| Elektro für den Test nach den Ferien, Biegen | LW 3 Agenten Elektro Klausuren Zeichnung | 16.12. | 3 Probetests (ptr, pt, ptg), p34–p48, Kapitel messen-quelle (wsq1–wsq19), b20–b26, Bild-Erklärung Einfache Maschinen |
| Zeichnungstechnik: Klausuren und offene Punkte | LW 3 Agenten Elektro Klausuren Zeichnung | 16.12. | 4 Klausuren (ntk, gtk, kmk, bmk), bm33–bm35, sw24–sw25, nt18–nt19, gw54–gw59, mq1–mq5, w16–w18, sl16 |
| P60 Machine World Kap. 5 und 9, drei Probeklausuren | LW 3 Agenten P60 Zeichnung Buchbilder | 16.12. | 103 Buchaufgaben privat erfasst, neue Aufgaben in `maschinen/*`, Probeklausuren (30 P) rkk, svk, wnk; ganze Testsuite und Bild-Check grün |
| Zeichnungstechnik (Teilprüfung), A4 Rest | LW 3 Agenten P60 Zeichnung Buchbilder | 16.12. | gw48–gw53, bm32, pa33–pa35, gt49–gt52, we43–we44, zs17–zs21; Werte nach NA/TB berichtigt; alle Bilder des Fachs ab 9 px; A4 noch teilweise offen |
