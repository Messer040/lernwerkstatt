# Wer arbeitet wo? (Tafel für alle Chats)

**Jeder Chat liest diese Datei beim Start zuerst** (nach `git pull --rebase origin main`).
Regeln dazu: `CLAUDE.md`, Abschnitt «Mehrere Chats gleichzeitig». Zeit = Schweizer Zeit (`TZ=Europe/Zurich date "+%d.%m. %H:%M"`).

## Laufend
Eine Zeile pro Chat. Der Chat trägt sich beim Start ein und schreibt nach jedem fertigen Schritt den Zwischenstand nach.
Steht der Zwischenstand seit mehr als **2 Stunden** still, gilt der Punkt als **verwaist**: Der nächste Chat übernimmt ihn zuerst und macht bei «Nächster Schritt» weiter.

| Punkt | Chat-Titel | Ordner | Start | Zwischenstand (Zeit: was fertig und gepusht ist) | Nächster Schritt |
|---|---|---|---|---|---|
| Y1 Letzte feste Strichpunkt-Muster (Zeichnung, Physik biegen) | LW Verbesserungen 3 Agenten (Agent 1) | `faecher/zeichnung/*` (nur Linienmuster), `faecher/physik/biegen` | 18.12. 06:40 | – | Stellen mit grep sammeln |
| Y2 Lager im Schnitt: Kräfte selbst einzeichnen; Luft-/Magnetlager, Profilschienenführung | LW Verbesserungen 3 Agenten (Agent 2) | `faecher/maschinen/lagerarten`, `mw-lager`, `fuehrungen` | 18.12. 06:40 | – | la58 ansehen |
| Y3 GPS: ISO 14405-2/-3, SQ rechnen, Allgemeintoleranzen-Beispiel | LW Verbesserungen 3 Agenten (Agent 3) | `faecher/zeichnung/gps-grundsaetze`, `gps-werkstatt`, `passungen` | 18.12. 06:40 | – | NA 2.5.9–2.5.12 lesen |

## Zuletzt fertig (geprüft und abgehakt, neueste oben, höchstens 10)
| Punkt | Chat-Titel | Fertig | Ergebnis in 1 Zeile |
|---|---|---|---|
| X2b Zeichennorm: feste Strichpunkt-Muster in Maschinen, Werkstoff, Pneumatik, Englisch | LW Verbesserungen 3 Agenten (Agent 2) | 17.12. 13:45 | 31 Stellen in 18 Dateien auf `strichpunkt()` (Mittellinien, Teilkreise, Lager-Kreuze, Wärmebehandlungs-Angabe breit, Rahmen Wartungseinheit); Bild-Check 1682 Bilder ohne Funde; Rest Zeichnung/Physik bleibt im Punkt offen |
| X1 Optik: Schrift unter 9 px in Physik (B3) | LW Verbesserungen 3 Agenten (Agent 1) | 17.12. 13:15 | Fach Physik (598 Bilder, Startwerte 1–4) ohne Schrift unter 9 px: vorher 88 Bilder (knobel 18, lager 13, bewegungen 10 …; kleinster 7,1 px), nachher 0; Ausnahmeliste jetzt leer |
| X3c Zeichnungstechnik: Antworten abwechslungsreicher (Form und Lage) | LW Verbesserungen 3 Agenten (Agent 3) | 17.12. 13:11 | 22 Urteilsfragen (geotol 19, gps-werkstatt 3) mit 4. Antwort; Rest hatte schon 4; Punkt «Antworten abwechslungsreicher» ganz abgehakt |
| X3b Zeichnungstechnik: Antworten abwechslungsreicher (Oberfläche, Schweissen, Stückliste) | LW Verbesserungen 3 Agenten (Agent 3) | 17.12. 13:05 | 43 Auswahlfragen: Oberfläche 11, Schweissen 11, Stückliste 21 (nähere Antworten, meist 4); F15 Kunststoffring-Temperatur in FRAGEN.md; offen Form und Lage |
| X2 Optik: Schrift unter 9 px Elektro/Korrosion, w28, letzte Strichpunkt-Muster | LW Verbesserungen 3 Agenten (Agent 2) | 17.12. 12:58 | 104 Bilder (reihe, masche, teiler, relais, korrosion, Englisch e14; Startwerte 1–4): vorher 53 unter 9 px (kleinster 7,2 px), nachher 0; w28 ohne Überstand; Pythagoras, Flächen, Längen, Riemen, Allgemein, Grundrechnen, Ersatzquelle mit `strichpunkt()`; 55 Ausnahmezeilen gelöscht |
| X3 Zeichnungstechnik: Antworten abwechslungsreicher (Normteile, Bemassung, Passungen) | LW Verbesserungen 3 Agenten (Agent 3) | 17.12. 12:55 | 58 Auswahlfragen: Normteile 49 (meist 4 nähere Antworten), Bemassung 8, Passungen 1; Mischen macht die App schon; offen Form/Lage, Oberfläche, Zeichnungen, Stückliste, Schweissen |
| W2b Optik: Schrift unter 9 px in Maschinentechnik (B3) | LW Verbesserungen 3 Agenten (Agent 2) | 17.12. 12:10 | Fach Maschinen (896 Bilder, Startwerte 1–4) ohne Schrift unter 9 px: vorher 21 Bilder (getriebe 19, zahnrad zk1, uebersetzung u11; kleinster 7,5 px), nachher 0; Ausnahmezeilen gelöscht |
| W1 Zeichennorm: Masspfeil, Mittellinie | LW Verbesserungen 3 Agenten (Agent 1) | 17.12. 12:04 | Masspfeil passt zu NA Fig. 59/1 (geschwärzt erlaubt); `strichpunkt()` nach TB S. 68 (24 d / 3 d, endet mit Strich) für Mittellinien, Teilkreise, GPS; 17.12. 12:14: auch Zeichnung-Kapitel, Volumen, Längen, Werkstoff, CNC umgestellt; Rest (Pythagoras-Konstante, Flächen, Riemen) als offener Punkt |
| W3 Form und Lage: fz6, Geotol Hinweislinie, Geradheit | LW Verbesserungen 3 Agenten (Agent 3) | 17.12. 12:02 | fz6 war schon behoben; Hinweislinie mit Hinweispfeil in t3–t7, t10 (NA 2.13.3.1); neue Aufgabe t14 «Endpunkte ausrichten», t4 nennt die Vereinfachung |
| W2 Optik: Schrift unter 9 px in Zeichnungstechnik (B3) | LW Verbesserungen 3 Agenten (Agent 2) | 17.12. 11:58 | Fach Zeichnung (853 Bilder, Startwerte 1–8) ohne Schrift unter 9 px; vorher 3 Funde (Messuhr mu1/mu2/mu4, 8,9 px), Bild vergrössert; Ausnahmeliste hatte keine Zeichnung-Zeilen mehr |
