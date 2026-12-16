# Wer arbeitet wo? (Tafel für alle Chats)

**Jeder Chat liest diese Datei beim Start zuerst** (nach `git pull --rebase origin main`).
Regeln dazu: `CLAUDE.md`, Abschnitt «Mehrere Chats gleichzeitig». Zeit = Schweizer Zeit (`TZ=Europe/Zurich date "+%d.%m. %H:%M"`).

## Laufend
Eine Zeile pro Chat. Der Chat trägt sich beim Start ein und schreibt nach jedem fertigen Schritt den Zwischenstand nach.
Steht der Zwischenstand seit mehr als **2 Stunden** still, gilt der Punkt als **verwaist**: Der nächste Chat übernimmt ihn zuerst und macht bei «Nächster Schritt» weiter.

| Punkt | Chat-Titel | Ordner | Start | Zwischenstand (Zeit: was fertig und gepusht ist) | Nächster Schritt |
|---|---|---|---|---|---|
| P60 Machine World 5.1 und 9.1 | LW 3 Agenten P60 Zeichnung Buchbilder | `maschinen/*`, privat `aufgabenbank/machine-world/` | 16.12. 11:30 | – | Buchseiten lesen, Aufgabenbank |
| Offene Punkte Zeichnungstechnik (Teilprüfung), A4 Rest | LW 3 Agenten P60 Zeichnung Buchbilder | `zeichnung/*` | 16.12. 11:30 | – | Punkte auswählen, TB/NA lesen |
| A3 Buchbilder RB, Bild-Check cnc/kette, offene Punkte Fertigung | LW 3 Agenten P60 Zeichnung Buchbilder | `fertigung/*`, `physik/*`, `werkstoff/*`, `mathe/*` | 16.12. 11:30 | – | RB-Seiten als Bild ansehen |

## Zuletzt fertig (geprüft und abgehakt, neueste oben, höchstens 10)
| Punkt | Chat-Titel | Fertig | Ergebnis in 1 Zeile |
|---|---|---|---|
| A12 Probeklausuren MW 4.5–4.10 | LW A12 Probeklausuren Zahnräder Getriebe | 13.12. 13:31 | Karte «Probeklausur (30 P)» im Lehrer-Stil (Buchinhalt MW) in 6 Kapiteln: Zahnräder zk1–zk10, Getriebe gk1–gk9, Kupplungen kk1–kk10, Federn fdk1–fdk10, Dämpfung dk1–dk10, Dichtungen dik1–dik10; Tests grün, bildcheck ohne neue Funde |
| Gestaltungstechnik (Teilprüfung) | LW 4 Agenten Gestaltung P59 A5 Optik | 13.12. 13:00 | Neues Kapitel `zeichnung/gestaltungstechnik`: 48 Aufgaben gt1–gt48 in 8 Karten (Grundregeln, guss-, umform-, dreh/fräs/bohrgerecht, Kerbwirkung/Kraftfluss, Lager/RWDR/Klemmlänge, schweiss/kleb/lötgerecht, montage/prüfgerecht), 38 Motive gut ↔ schlecht untereinander, σ_GW nach TB S. 49/50, Formschräge TB S. 175, L_k ≥ 5d NA S. 248; 13 Karten, 9 Nachschlagen, Buchtest, bildcheck ohne Funde |
| P59 MW Niet-, Press-, Klebe-, Löt-, Schweissverbindungen | LW 4 Agenten Gestaltung P59 A5 Optik | 13.12. 12:53 | 26 neue Aufgaben (pv33–pv45 Niete/Pressverband nach MW 3.1–3.2 und NA Blindniete, fg42–fg52 Kleben/Löten/Schweissen MW 3.3–3.5, sw22–sw23), A5(4) Naht t/b nach TB, Widersprüche in Lösungen, Buchtests, bildcheck ohne Funde; 4 offene Punkte in VERBESSERUNGEN |
| A5 «TB rechnet, NA geht vor» angleichen | LW 4 Agenten Gestaltung P59 A5 Optik | 13.12. 12:52 | Schrauben F_V/M_A nach TB S. 232 (alle μ), Flächenpressung p_vorh/p_max/S_P mit p_G TB S. 233, RB-Tabelle nur in Buchaufgaben (Buchwert); Werkstoffprüfung R und e (FK σ_z/ε daneben); Karteikarte Keil β; SINT-D10, Rändel ISO 13444/Zentrier ISO 6411 als Hauptform; Teil (4) Fügen bei P59 |
| Optik: Form und Lage fz5/fz7/fz13/fz14, Geotol-Prüfbilder, Seilwinde u24 | LW 4 Agenten Gestaltung P59 A5 Optik | 13.12. 12:45 | Schrift bei 390 px: fz5/7/13/14 6,3–6,6 → 9,3–9,4 px (Teil kleiner gezeichnet, Zonen darunter), Geotol-Prüfbilder 6,9–8,0 → 9,3–10,7 px, u24 «i» neben dem Seil; bildcheck 1–16 ohne Funde; offen: fz2/3/8/9/10 |
| P58 MW Stifte, Welle-Nabe, Kegel | LW 3 Agenten P57 P58 A6/A7 | 12.12. 18:16 | 20 neue Aufgaben (wn31–wn46 Stifte, Bolzen, Welle-Nabe nach MW 2.3–2.4; kg32–kg35 Kraftverhältnisse, HSK, Drehteil), Kegel-Begriffe nach NA/MW (Kegelverhältnis, Kegelerzeugungswinkel), Buchtests, bildcheck ohne Funde; 6 offene Punkte in VERBESSERUNGEN |
| P57 MW Gewinde und Schrauben | LW 3 Agenten P57 P58 A6/A7 | 12.12. 18:13 | 23 neue Aufgaben: Gewinde gw35–gw47 (neue Karte Gewindearten/-masse nach MW 2.1), Schrauben sv37–sv46 (MW 2.2), Widersprüche MW/FK/TB/NA in Lösungen, Buchtests, bildcheck ohne Funde |
| A6 + A7 Bezugsbuchstaben, Begriffe Toleranzrahmen | LW 3 Agenten P57 P58 A6/A7 | 12.12. 18:04 | NA S. 137: I, O, Q, X nicht als Bezug → Aufgabe b21, Karte, Nachschlagen; «Zylindrizität» statt «Zylinderform», «Hinweispfeil» im Setzen-Dialog; Skill offen (A7b) |
| Konstruktionsmethodik (TopDesign Kap. 13) | LW Konstruktionsmethodik | 12.12. 17:56 | Neues Kapitel `zeichnung/konstruktionsmethodik`: 44 Aufgaben km1–km44 (4 Phasen, IPERKA, Pflichtenheft M/W, Zeit-/Kostenplan, Brainstorming, 635, Kärtchen, morph. Kasten, Kataloge, Gestaltvariation, Black-Box, Gewichtung, Wertigkeit, S-Diagramm, Doku), 14 Karten, 12 Nachschlagen, Buchtest, bildcheck ohne Funde; offen: Gestaltungstechnik |
| A1 Normbezeichnungen NA-Schreibweise | LW A1 Normbezeichnungen | 12.12. 17:42 | Normbezeichnungen in 7 Kapiteln auf NA/TopDesign-Form («ISO 4017-M12×80-8.8»), neue Aufgabe nb27 Lang- und Kurzform, Tests grün |
| A2 Prismenführung wie Schule | LW A2 Prismenführung | 12.12. 17:41 | f15 jetzt wie QN Nr. 5: A = a · l − b · l, p = F : A (Startwerte 8,4 kN, 1,5 m, 60/8 mm → 0,108 N/mm²), neues Bild vorne/oben, Normalkraft nur als Zusatz-Hinweis, bildcheck ohne Funde |
