# Wer arbeitet wo? (Tafel für alle Chats)

**Jeder Chat liest diese Datei beim Start zuerst** (nach `git pull --rebase origin main`).
Regeln dazu: `CLAUDE.md`, Abschnitt «Mehrere Chats gleichzeitig». Zeit = Schweizer Zeit (`TZ=Europe/Zurich date "+%d.%m. %H:%M"`).

## Laufend
Eine Zeile pro Chat. Der Chat trägt sich beim Start ein und schreibt nach jedem fertigen Schritt den Zwischenstand nach.
Steht der Zwischenstand seit mehr als **2 Stunden** still, gilt der Punkt als **verwaist**: Der nächste Chat übernimmt ihn zuerst und macht bei «Nächster Schritt» weiter.

| Punkt | Chat-Titel | Ordner | Start | Zwischenstand (Zeit: was fertig und gepusht ist) | Nächster Schritt |
|---|---|---|---|---|---|
| V1 Pendelrollenlager 22312 Breite B, Bild-Check-Funde 12.12. | LW Verbesserungen 3 Agenten (Agent 1) | `faecher/maschinen/lagerarten`, Bild-Check | 17.12. 09:35 | 17.12. 11:16: 22312 geprüft (B in keinem Buch, notiert) | Bild-Check werkstoffpruefung, fraesen, bohren |
| V2 Optik: Bilder nach Schriftladen einpassen, Überstrich in Antwortknöpfen | LW Verbesserungen 3 Agenten (Agent 2) | `core/ui`, `faecher/steuerung` (lo-Aufgaben) | 17.12. 09:35 | – | einpassen nach fonts.ready |
| V3 Umformen ISO 9013, Kunststoffe Schreibweise | LW Verbesserungen 3 Agenten (Agent 3) | `faecher/fertigung/umformen`, `faecher/werkstoff/kunststoffe` | 17.12. 09:35 | – | NA S. 199–204 lesen |

## Zuletzt fertig (geprüft und abgehakt, neueste oben, höchstens 10)
| Punkt | Chat-Titel | Fertig | Ergebnis in 1 Zeile |
|---|---|---|---|
| Verbesserungen S-Punkte | LW Verbesserungen S-Punkte | 17.12. | hilfe.ts-Kopien in 6 Klausuren ersetzt, kn-wand2/kn-rei1 F_G im Block, 219 Klausuraufgaben bei 390 px durchgeklickt ohne Funde |
| Probeklausuren MW, Kupplungen, Kegelrad/Schnecke | LW 3 Agenten Elektro Klausuren Zeichnung | 16.12. | 6 Klausuren (lak, fuk, wk, kgk, pvk, fgk), Kupplungen ku38–ku46, la78, z47–z52 |
| Elektro für den Test nach den Ferien, Biegen | LW 3 Agenten Elektro Klausuren Zeichnung | 16.12. | 3 Probetests (ptr, pt, ptg), p34–p48, Kapitel messen-quelle (wsq1–wsq19), b20–b26, Bild-Erklärung Einfache Maschinen |
| Zeichnungstechnik: Klausuren und offene Punkte | LW 3 Agenten Elektro Klausuren Zeichnung | 16.12. | 4 Klausuren (ntk, gtk, kmk, bmk), bm33–bm35, sw24–sw25, nt18–nt19, gw54–gw59, mq1–mq5, w16–w18, sl16 |
| P60 Machine World Kap. 5 und 9, drei Probeklausuren | LW 3 Agenten P60 Zeichnung Buchbilder | 16.12. | 103 Buchaufgaben privat erfasst, neue Aufgaben in `maschinen/*`, Probeklausuren (30 P) rkk, svk, wnk; ganze Testsuite und Bild-Check grün |
| Zeichnungstechnik (Teilprüfung), A4 Rest | LW 3 Agenten P60 Zeichnung Buchbilder | 16.12. | gw48–gw53, bm32, pa33–pa35, gt49–gt52, we43–we44, zs17–zs21; Werte nach NA/TB berichtigt; alle Bilder des Fachs ab 9 px; A4 noch teilweise offen |
| A3 Buchbilder RB, offene Punkte Fertigung | LW 3 Agenten P60 Zeichnung Buchbilder | 16.12. | l35, v53, rb7, wp27, a27 berichtigt; neue Aufgaben Fräsen, Bohren, Drehen, Umformen, Fe-C, Werkstoffprüfung, Urformen; Drehsinn und F_c in Bildern berichtigt |
| A12 Probeklausuren MW 4.5–4.10 | LW A12 Probeklausuren Zahnräder Getriebe | 13.12. 13:31 | Karte «Probeklausur (30 P)» im Lehrer-Stil (Buchinhalt MW) in 6 Kapiteln: Zahnräder zk1–zk10, Getriebe gk1–gk9, Kupplungen kk1–kk10, Federn fdk1–fdk10, Dämpfung dk1–dk10, Dichtungen dik1–dik10; Tests grün, bildcheck ohne neue Funde |
| Gestaltungstechnik (Teilprüfung) | LW 4 Agenten Gestaltung P59 A5 Optik | 13.12. 13:00 | Neues Kapitel `zeichnung/gestaltungstechnik`: 48 Aufgaben gt1–gt48 in 8 Karten (Grundregeln, guss-, umform-, dreh/fräs/bohrgerecht, Kerbwirkung/Kraftfluss, Lager/RWDR/Klemmlänge, schweiss/kleb/lötgerecht, montage/prüfgerecht), 38 Motive gut ↔ schlecht untereinander, σ_GW nach TB S. 49/50, Formschräge TB S. 175, L_k ≥ 5d NA S. 248; 13 Karten, 9 Nachschlagen, Buchtest, bildcheck ohne Funde |
| P59 MW Niet-, Press-, Klebe-, Löt-, Schweissverbindungen | LW 4 Agenten Gestaltung P59 A5 Optik | 13.12. 12:53 | 26 neue Aufgaben (pv33–pv45 Niete/Pressverband nach MW 3.1–3.2 und NA Blindniete, fg42–fg52 Kleben/Löten/Schweissen MW 3.3–3.5, sw22–sw23), A5(4) Naht t/b nach TB, Widersprüche in Lösungen, Buchtests, bildcheck ohne Funde; 4 offene Punkte in VERBESSERUNGEN |
