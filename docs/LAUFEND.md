# Wer arbeitet wo? (Tafel für alle Chats)

**Jeder Chat liest diese Datei beim Start zuerst** (nach `git pull --rebase origin main`).
Regeln dazu: `CLAUDE.md`, Abschnitt «Mehrere Chats gleichzeitig». Zeit = Schweizer Zeit (`TZ=Europe/Zurich date "+%d.%m. %H:%M"`).

## Laufend
Eine Zeile pro Chat. Der Chat trägt sich beim Start ein und schreibt nach jedem fertigen Schritt den Zwischenstand nach.
Steht der Zwischenstand seit mehr als **2 Stunden** still, gilt der Punkt als **verwaist**: Der nächste Chat übernimmt ihn zuerst und macht bei «Nächster Schritt» weiter.

| Punkt | Chat-Titel | Ordner | Start | Zwischenstand (Zeit: was fertig und gepusht ist) | Nächster Schritt |
|---|---|---|---|---|---|
| X1 Optik: Schrift unter 9 px in Physik (knobel, lager, bewegungen, arbeit, umfang, reibung, zerlegen, addieren …) | LW Verbesserungen 3 Agenten (Agent 1) | `faecher/physik/*`, `bildcheck/ausnahmen.json` (nur Physik-Zeilen) | 17.12. 12:15 | 17.12. 13:03: knobel, lager, umfang, bewegungen, arbeit, reibung, zerlegen, leistung ohne Schrift unter 9 px (88 → 15 Physik-Funde) | addieren, beschleunigung, wand, dreh; dann ganze Physik prüfen |
| X2b Zeichennorm: feste Strichpunkt-Muster in Maschinen, Werkstoff, Pneumatik, Englisch | LW Verbesserungen 3 Agenten (Agent 2) | `faecher/maschinen/*`, `faecher/werkstoff/*`, `faecher/steuerung/pneumatik`, `faecher/englisch/*`, `faecher/fertigung/urformen` (nur Strichpunkt) | 17.12. 13:05 | 17.12. 13:35: 31 Stellen in Maschinen, Werkstoff, Pneumatik, Englisch, Urformen umgestellt, Bild-Check ohne Funde | Tests auf Endstand, abschliessen |
| X3c Zeichnungstechnik: Antworten abwechslungsreicher (Form und Lage: geotol, flzeichnung) | LW Verbesserungen 3 Agenten (Agent 3) | `faecher/zeichnung/geometrische-tolerierung`, `form-lage-zeichnungen` (nur Auswahlfragen) | 17.12. | – | geotol sichten |

## Zuletzt fertig (geprüft und abgehakt, neueste oben, höchstens 10)
| Punkt | Chat-Titel | Fertig | Ergebnis in 1 Zeile |
|---|---|---|---|
| X3b Zeichnungstechnik: Antworten abwechslungsreicher (Oberfläche, Schweissen, Stückliste) | LW Verbesserungen 3 Agenten (Agent 3) | 17.12. 13:05 | 43 Auswahlfragen: Oberfläche 11, Schweissen 11, Stückliste 21 (nähere Antworten, meist 4); F15 Kunststoffring-Temperatur in FRAGEN.md; offen Form und Lage |
| X2 Optik: Schrift unter 9 px Elektro/Korrosion, w28, letzte Strichpunkt-Muster | LW Verbesserungen 3 Agenten (Agent 2) | 17.12. 12:58 | 104 Bilder (reihe, masche, teiler, relais, korrosion, Englisch e14; Startwerte 1–4): vorher 53 unter 9 px (kleinster 7,2 px), nachher 0; w28 ohne Überstand; Pythagoras, Flächen, Längen, Riemen, Allgemein, Grundrechnen, Ersatzquelle mit `strichpunkt()`; 55 Ausnahmezeilen gelöscht |
| X3 Zeichnungstechnik: Antworten abwechslungsreicher (Normteile, Bemassung, Passungen) | LW Verbesserungen 3 Agenten (Agent 3) | 17.12. 12:55 | 58 Auswahlfragen: Normteile 49 (meist 4 nähere Antworten), Bemassung 8, Passungen 1; Mischen macht die App schon; offen Form/Lage, Oberfläche, Zeichnungen, Stückliste, Schweissen |
| W2b Optik: Schrift unter 9 px in Maschinentechnik (B3) | LW Verbesserungen 3 Agenten (Agent 2) | 17.12. 12:10 | Fach Maschinen (896 Bilder, Startwerte 1–4) ohne Schrift unter 9 px: vorher 21 Bilder (getriebe 19, zahnrad zk1, uebersetzung u11; kleinster 7,5 px), nachher 0; Ausnahmezeilen gelöscht |
| W1 Zeichennorm: Masspfeil, Mittellinie | LW Verbesserungen 3 Agenten (Agent 1) | 17.12. 12:04 | Masspfeil passt zu NA Fig. 59/1 (geschwärzt erlaubt); `strichpunkt()` nach TB S. 68 (24 d / 3 d, endet mit Strich) für Mittellinien, Teilkreise, GPS; 17.12. 12:14: auch Zeichnung-Kapitel, Volumen, Längen, Werkstoff, CNC umgestellt; Rest (Pythagoras-Konstante, Flächen, Riemen) als offener Punkt |
| W3 Form und Lage: fz6, Geotol Hinweislinie, Geradheit | LW Verbesserungen 3 Agenten (Agent 3) | 17.12. 12:02 | fz6 war schon behoben; Hinweislinie mit Hinweispfeil in t3–t7, t10 (NA 2.13.3.1); neue Aufgabe t14 «Endpunkte ausrichten», t4 nennt die Vereinfachung |
| W2 Optik: Schrift unter 9 px in Zeichnungstechnik (B3) | LW Verbesserungen 3 Agenten (Agent 2) | 17.12. 11:58 | Fach Zeichnung (853 Bilder, Startwerte 1–8) ohne Schrift unter 9 px; vorher 3 Funde (Messuhr mu1/mu2/mu4, 8,9 px), Bild vergrössert; Ausnahmeliste hatte keine Zeichnung-Zeilen mehr |
| V3 Umformen ISO 9013, Kunststoffe Schreibweise | LW Verbesserungen 3 Agenten (Agent 3) | 17.12. 11:35 | Karte «Schnittqualität» um55–um59 (u, Rz5, Bereich, Wasserstrahl Q1–Q5, Grenzabmass TK1), NA/TB-Widersprüche als Hinweis; Kunststoffe-Schreibweise geprüft, ks11 mit TB-Hinweis |
| V2 Optik: Schrift und Überstrich | LW Verbesserungen 3 Agenten (Agent 2) | 17.12. | Bilder nach Schriftladen neu eingepasst; Antwortknöpfe mit HTML (`ChoiceAsk.html`), Überstrich per CSS in Logik und Grafcet |
| V1 Pendelrollenlager 22312, Bild-Check-Funde 12.12. | LW Verbesserungen 3 Agenten (Agent 1) | 17.12. | 22312: B in keinem Buch (TB, NA, FK, RB, MW), Suche notiert; Bild-Check werkstoffpruefung/fraesen/bohren Startwerte 1–8 ohne Funde |
