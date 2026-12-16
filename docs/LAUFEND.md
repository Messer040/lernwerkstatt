# Wer arbeitet wo? (Tafel für alle Chats)

**Jeder Chat liest diese Datei beim Start zuerst** (nach `git pull --rebase origin main`).
Regeln dazu: `CLAUDE.md`, Abschnitt «Mehrere Chats gleichzeitig». Zeit = Schweizer Zeit (`TZ=Europe/Zurich date "+%d.%m. %H:%M"`).

## Laufend
Eine Zeile pro Chat. Der Chat trägt sich beim Start ein und schreibt nach jedem fertigen Schritt den Zwischenstand nach.
Steht der Zwischenstand seit mehr als **2 Stunden** still, gilt der Punkt als **verwaist**: Der nächste Chat übernimmt ihn zuerst und macht bei «Nächster Schritt» weiter.

| Punkt | Chat-Titel | Ordner | Start | Zwischenstand (Zeit: was fertig und gepusht ist) | Nächster Schritt |
|---|---|---|---|---|---|
| Probeklausuren MW (Lager, Führungen, Wellen, Kegel, Pressverband, Fügen), Kupplungen-Bilder, K-F40 | LW 3 Agenten Elektro Klausuren Zeichnung | `maschinen/*` | 16.12. 13:35 | – | Kupplungen zuerst |
| Parallelschaltung und Grundschaltungen (Test nach den Ferien), K-F25 Biegen | LW 3 Agenten Elektro Klausuren Zeichnung | `elektro/*`, `physik/*` | 16.12. 13:35 | – | Blätter ABE 1/14 und Buch S. 46–61 lesen |
| Zeichnungstechnik: MW-Bemassung, Gewinde-Reste, Prüfen, Form/Lage Kap. 8; fr22/fr27 | LW 3 Agenten Elektro Klausuren Zeichnung | `zeichnung/*`, `fertigung/fraesen` | 16.12. 13:35 | – | MW-Bemassungsaufgaben lesen |

## Zuletzt fertig (geprüft und abgehakt, neueste oben, höchstens 10)
| Punkt | Chat-Titel | Fertig | Ergebnis in 1 Zeile |
|---|---|---|---|
| P60 Machine World Kap. 5 und 9, drei Probeklausuren | LW 3 Agenten P60 Zeichnung Buchbilder | 16.12. | 103 Buchaufgaben privat erfasst, neue Aufgaben in `maschinen/*`, Probeklausuren (30 P) rkk, svk, wnk; ganze Testsuite und Bild-Check grün |
| Zeichnungstechnik (Teilprüfung), A4 Rest | LW 3 Agenten P60 Zeichnung Buchbilder | 16.12. | gw48–gw53, bm32, pa33–pa35, gt49–gt52, we43–we44, zs17–zs21; Werte nach NA/TB berichtigt; alle Bilder des Fachs ab 9 px; A4 noch teilweise offen |
| A3 Buchbilder RB, offene Punkte Fertigung | LW 3 Agenten P60 Zeichnung Buchbilder | 16.12. | l35, v53, rb7, wp27, a27 berichtigt; neue Aufgaben Fräsen, Bohren, Drehen, Umformen, Fe-C, Werkstoffprüfung, Urformen; Drehsinn und F_c in Bildern berichtigt |
| A12 Probeklausuren MW 4.5–4.10 | LW A12 Probeklausuren Zahnräder Getriebe | 13.12. 13:31 | Karte «Probeklausur (30 P)» im Lehrer-Stil (Buchinhalt MW) in 6 Kapiteln: Zahnräder zk1–zk10, Getriebe gk1–gk9, Kupplungen kk1–kk10, Federn fdk1–fdk10, Dämpfung dk1–dk10, Dichtungen dik1–dik10; Tests grün, bildcheck ohne neue Funde |
| Gestaltungstechnik (Teilprüfung) | LW 4 Agenten Gestaltung P59 A5 Optik | 13.12. 13:00 | Neues Kapitel `zeichnung/gestaltungstechnik`: 48 Aufgaben gt1–gt48 in 8 Karten (Grundregeln, guss-, umform-, dreh/fräs/bohrgerecht, Kerbwirkung/Kraftfluss, Lager/RWDR/Klemmlänge, schweiss/kleb/lötgerecht, montage/prüfgerecht), 38 Motive gut ↔ schlecht untereinander, σ_GW nach TB S. 49/50, Formschräge TB S. 175, L_k ≥ 5d NA S. 248; 13 Karten, 9 Nachschlagen, Buchtest, bildcheck ohne Funde |
| P59 MW Niet-, Press-, Klebe-, Löt-, Schweissverbindungen | LW 4 Agenten Gestaltung P59 A5 Optik | 13.12. 12:53 | 26 neue Aufgaben (pv33–pv45 Niete/Pressverband nach MW 3.1–3.2 und NA Blindniete, fg42–fg52 Kleben/Löten/Schweissen MW 3.3–3.5, sw22–sw23), A5(4) Naht t/b nach TB, Widersprüche in Lösungen, Buchtests, bildcheck ohne Funde; 4 offene Punkte in VERBESSERUNGEN |
| A5 «TB rechnet, NA geht vor» angleichen | LW 4 Agenten Gestaltung P59 A5 Optik | 13.12. 12:52 | Schrauben F_V/M_A nach TB S. 232 (alle μ), Flächenpressung p_vorh/p_max/S_P mit p_G TB S. 233, RB-Tabelle nur in Buchaufgaben (Buchwert); Werkstoffprüfung R und e (FK σ_z/ε daneben); Karteikarte Keil β; SINT-D10, Rändel ISO 13444/Zentrier ISO 6411 als Hauptform; Teil (4) Fügen bei P59 |
| Optik: Form und Lage fz5/fz7/fz13/fz14, Geotol-Prüfbilder, Seilwinde u24 | LW 4 Agenten Gestaltung P59 A5 Optik | 13.12. 12:45 | Schrift bei 390 px: fz5/7/13/14 6,3–6,6 → 9,3–9,4 px (Teil kleiner gezeichnet, Zonen darunter), Geotol-Prüfbilder 6,9–8,0 → 9,3–10,7 px, u24 «i» neben dem Seil; bildcheck 1–16 ohne Funde; offen: fz2/3/8/9/10 |
| P58 MW Stifte, Welle-Nabe, Kegel | LW 3 Agenten P57 P58 A6/A7 | 12.12. 18:16 | 20 neue Aufgaben (wn31–wn46 Stifte, Bolzen, Welle-Nabe nach MW 2.3–2.4; kg32–kg35 Kraftverhältnisse, HSK, Drehteil), Kegel-Begriffe nach NA/MW (Kegelverhältnis, Kegelerzeugungswinkel), Buchtests, bildcheck ohne Funde; 6 offene Punkte in VERBESSERUNGEN |
| P57 MW Gewinde und Schrauben | LW 3 Agenten P57 P58 A6/A7 | 12.12. 18:13 | 23 neue Aufgaben: Gewinde gw35–gw47 (neue Karte Gewindearten/-masse nach MW 2.1), Schrauben sv37–sv46 (MW 2.2), Widersprüche MW/FK/TB/NA in Lösungen, Buchtests, bildcheck ohne Funde |
