# Wer arbeitet wo? (Tafel für alle Chats)

**Jeder Chat liest diese Datei beim Start zuerst** (nach `git pull --rebase origin main`).
Regeln dazu: `CLAUDE.md`, Abschnitt «Mehrere Chats gleichzeitig». Zeit = Schweizer Zeit (`TZ=Europe/Zurich date "+%d.%m. %H:%M"`).

## Laufend
Eine Zeile pro Chat. Der Chat trägt sich beim Start ein und schreibt nach jedem fertigen Schritt den Zwischenstand nach.
Steht der Zwischenstand seit mehr als **2 Stunden** still, gilt der Punkt als **verwaist**: Der nächste Chat übernimmt ihn zuerst und macht bei «Nächster Schritt» weiter.

| Punkt | Chat-Titel | Ordner | Start | Zwischenstand (Zeit: was fertig und gepusht ist) | Nächster Schritt |
|---|---|---|---|---|---|
| Z1 Karteikarten Zeichnung als Prüfungsfragen (alte Zeichnungskapitel) | LW Verbesserungen 3 Agenten (Agent 1) | neu `faecher/zeichnung/karteikarten.ts`, `faecher/begriffe.ts` (nur Zeichnung) | 18.12. 09:05 | 18.12. 09:10: Paket 1–3 fertig (Bemassung 8, Passungen 8, Zusammenstellung 7, GPS 8, GPS vertieft 7, Geotol 8, GPS-Werkstatt 5, Bezüge 8 Karten in `zeichnung/karteikarten.ts`) | Paket 4: gewinde, federn-keilwellen (Begriffe im index.ts) |
| Z2b Wärmedehnung: α_l nach TB in Lager (Formelkarte, la63) und Pressverband | LW Verbesserungen 3 Agenten (Agent 2) | `faecher/maschinen/lagerarten`, `faecher/maschinen/pressverband` | 18.12. 09:17 | – | Stellen mit α = 0,000012 umstellen |

## Zuletzt fertig (geprüft und abgehakt, neueste oben, höchstens 10)
| Punkt | Chat-Titel | Fertig | Ergebnis in 1 Zeile |
|---|---|---|---|
| Z2 Wellen und Achsen: MW 4.1, Hohlwelle, Wärmedehnung | LW Verbesserungen 3 Agenten (Agent 2) | 18.12. 09:12 | MW 4.1 abgeglichen (w16 Kurbelwellen-Namen, w7 Buchbeispiele Fall I/II), Buchaufgaben 4.1.1/4.1.5–4.1.8 neu als w34–w38 mit 4 neuen Bildern (4.1.2–4.1.4 waren w23–w25, Probeklausur wk gab es schon), w12 Hohlwelle mit W = π · (D⁴ − d⁴) : (32 · D) nach TB S. 46, w20 α_l = 0,0000119 nach TB; Bild-Check wellen (1–4) ohne Funde; Rest α in Lager/Pressverband als neuer Punkt |
| Z3 GPS: mehr Bildaufgaben (Hüllbedingung, Messschieber/Lehrring), w15, b1 | LW Verbesserungen 3 Agenten (Agent 3) | 18.12. 09:10 | GPS-Grundsätze: neue Karte «Hüllbedingung prüfen» g31–g36 mit eigenen Bildern (Ⓔ deuten, Messschieber/Lehrring, Prüfprotokoll Gut/Ausschuss, Bohrung mit Grenzlehrdorn, Taylor, zulässige Krümmung); w15 und b1 bei 390 px schon gut, abgehakt; Bezug-Modifikator im Rahmen-Dialog braucht keine Aufgabe; Bild-Check ohne Funde |
| Y3 GPS: ISO 14405-2/-3, SQ rechnen, Allgemeintoleranzen-Beispiel | LW Verbesserungen 3 Agenten (Agent 3) | 18.12. 06:57 | GPS vertieft m50–m57: SQ rechnen (µm, n − 1), ISO 13920-B gegen 2768-m (Buchbeispiel stimmt: B toleranter), Mass-Spezifikation nach Tab. 70/1, ±-Abstand/Bohrung/Radius mehrdeutig mit Lösungsbild, Winkelgrössenmass Tab. 79/1–79/2, keine Hülle bei Winkeln; Guide-Fehler S. 54–55 bestätigt (Hinweis in m50/Wissen); Bild-Check gps/gps2/werkstatt ohne Funde |
| Y2 Lager im Schnitt: Kräfte selbst einzeichnen; Luftlager, Profilschienenführung | LW Verbesserungen 3 Agenten (Agent 2) | 18.12. 06:53 | Neue Antwortart «pfeile» (Lager antippen, Radial-/Axialpfeil mit Richtung und Grösse): la79 ein Lager, la80 Prüfung Nr. 9, la81 Fest-/Loslager, la82 O/X; neue Bilder Luftlager (la83) und Profilschienenführung (fu32, fu33, Karteikarte, 2× Nachschlagen); Tests grün, Bild-Check 114 Bilder ohne Funde |
| Y1 Letzte feste Strichpunkt-Muster (Zeichnung, Physik biegen) | LW Verbesserungen 3 Agenten (Agent 1) | 18.12. 06:50 | Zeichnung 46 Stellen in 27 Dateien und Physik biegen 3 Stellen auf `strichpunkt()`/`mittellinie()` (Mittellinien, Teilkreise, Bereich breit, Zweipunktlinie); Bild-Check Zeichnung 855 + biegen 30 Bilder ohne Funde; Punkt abgehakt |
| X2b Zeichennorm: feste Strichpunkt-Muster in Maschinen, Werkstoff, Pneumatik, Englisch | LW Verbesserungen 3 Agenten (Agent 2) | 17.12. 13:45 | 31 Stellen in 18 Dateien auf `strichpunkt()` (Mittellinien, Teilkreise, Lager-Kreuze, Wärmebehandlungs-Angabe breit, Rahmen Wartungseinheit); Bild-Check 1682 Bilder ohne Funde; Rest Zeichnung/Physik bleibt im Punkt offen |
| X1 Optik: Schrift unter 9 px in Physik (B3) | LW Verbesserungen 3 Agenten (Agent 1) | 17.12. 13:15 | Fach Physik (598 Bilder, Startwerte 1–4) ohne Schrift unter 9 px: vorher 88 Bilder (knobel 18, lager 13, bewegungen 10 …; kleinster 7,1 px), nachher 0; Ausnahmeliste jetzt leer |
| X3c Zeichnungstechnik: Antworten abwechslungsreicher (Form und Lage) | LW Verbesserungen 3 Agenten (Agent 3) | 17.12. 13:11 | 22 Urteilsfragen (geotol 19, gps-werkstatt 3) mit 4. Antwort; Rest hatte schon 4; Punkt «Antworten abwechslungsreicher» ganz abgehakt |
| X3b Zeichnungstechnik: Antworten abwechslungsreicher (Oberfläche, Schweissen, Stückliste) | LW Verbesserungen 3 Agenten (Agent 3) | 17.12. 13:05 | 43 Auswahlfragen: Oberfläche 11, Schweissen 11, Stückliste 21 (nähere Antworten, meist 4); F15 Kunststoffring-Temperatur in FRAGEN.md; offen Form und Lage |
| X2 Optik: Schrift unter 9 px Elektro/Korrosion, w28, letzte Strichpunkt-Muster | LW Verbesserungen 3 Agenten (Agent 2) | 17.12. 12:58 | 104 Bilder (reihe, masche, teiler, relais, korrosion, Englisch e14; Startwerte 1–4): vorher 53 unter 9 px (kleinster 7,2 px), nachher 0; w28 ohne Überstand; Pythagoras, Flächen, Längen, Riemen, Allgemein, Grundrechnen, Ersatzquelle mit `strichpunkt()`; 55 Ausnahmezeilen gelöscht |
