# Wer arbeitet wo? (Tafel für alle Chats)

**Jeder Chat liest diese Datei beim Start zuerst** (nach `git pull --rebase origin main`).
Regeln dazu: `CLAUDE.md`, Abschnitt «Mehrere Chats gleichzeitig». Zeit = Schweizer Zeit (`TZ=Europe/Zurich date "+%d.%m. %H:%M"`).

## Laufend
Eine Zeile pro Chat. Der Chat trägt sich beim Start ein und schreibt nach jedem fertigen Schritt den Zwischenstand nach.
Steht der Zwischenstand seit mehr als **2 Stunden** still, gilt der Punkt als **verwaist**: Der nächste Chat übernimmt ihn zuerst und macht bei «Nächster Schritt» weiter.

| Punkt | Chat-Titel | Ordner | Start | Zwischenstand (Zeit: was fertig und gepusht ist) | Nächster Schritt |
|---|---|---|---|---|---|
| X1 Optik: Schrift unter 9 px in Physik (knobel, lager, bewegungen, arbeit, umfang, reibung, zerlegen, addieren …) | LW Verbesserungen 3 Agenten (Agent 1) | `faecher/physik/*`, `bildcheck/ausnahmen.json` (nur Physik-Zeilen) | 17.12. 12:15 | 17.12. 12:55: knobel, lager, umfang ohne Schrift unter 9 px (39 Zeilen gelöscht, 88 → 49 Physik-Funde) | bewegungen, arbeit, reibung, zerlegen |
| X2 Optik: Schrift unter 9 px Elektro/Korrosion, w28 ausserhalb, letzte Strichpunkt-Muster | LW Verbesserungen 3 Agenten (Agent 2) | `faecher/elektro/*`, `faecher/werkstoff/korrosion`, `faecher/fertigung`, `maschinen/wellen`, `maschinen/riemen-ketten`, `faecher/mathe/*` | 17.12. 12:15 | – | reihe messen |
| X3b Zeichnungstechnik: Antworten abwechslungsreicher (Oberfläche, Schweissen, Stückliste/Zeichnungen) | LW Verbesserungen 3 Agenten (Agent 3) | `faecher/zeichnung/*` (nur Auswahlfragen, ohne Form und Lage) | 17.12. 13:00 | – | Oberfläche sichten |

## Zuletzt fertig (geprüft und abgehakt, neueste oben, höchstens 10)
| Punkt | Chat-Titel | Fertig | Ergebnis in 1 Zeile |
|---|---|---|---|
| X3 Zeichnungstechnik: Antworten abwechslungsreicher (Normteile, Bemassung, Passungen) | LW Verbesserungen 3 Agenten (Agent 3) | 17.12. 12:55 | 58 Auswahlfragen: Normteile 49 (meist 4 nähere Antworten), Bemassung 8, Passungen 1; Mischen macht die App schon; offen Form/Lage, Oberfläche, Zeichnungen, Stückliste, Schweissen |
| W2b Optik: Schrift unter 9 px in Maschinentechnik (B3) | LW Verbesserungen 3 Agenten (Agent 2) | 17.12. 12:10 | Fach Maschinen (896 Bilder, Startwerte 1–4) ohne Schrift unter 9 px: vorher 21 Bilder (getriebe 19, zahnrad zk1, uebersetzung u11; kleinster 7,5 px), nachher 0; Ausnahmezeilen gelöscht |
| W1 Zeichennorm: Masspfeil, Mittellinie | LW Verbesserungen 3 Agenten (Agent 1) | 17.12. 12:04 | Masspfeil passt zu NA Fig. 59/1 (geschwärzt erlaubt); `strichpunkt()` nach TB S. 68 (24 d / 3 d, endet mit Strich) für Mittellinien, Teilkreise, GPS; 17.12. 12:14: auch Zeichnung-Kapitel, Volumen, Längen, Werkstoff, CNC umgestellt; Rest (Pythagoras-Konstante, Flächen, Riemen) als offener Punkt |
| W3 Form und Lage: fz6, Geotol Hinweislinie, Geradheit | LW Verbesserungen 3 Agenten (Agent 3) | 17.12. 12:02 | fz6 war schon behoben; Hinweislinie mit Hinweispfeil in t3–t7, t10 (NA 2.13.3.1); neue Aufgabe t14 «Endpunkte ausrichten», t4 nennt die Vereinfachung |
| W2 Optik: Schrift unter 9 px in Zeichnungstechnik (B3) | LW Verbesserungen 3 Agenten (Agent 2) | 17.12. 11:58 | Fach Zeichnung (853 Bilder, Startwerte 1–8) ohne Schrift unter 9 px; vorher 3 Funde (Messuhr mu1/mu2/mu4, 8,9 px), Bild vergrössert; Ausnahmeliste hatte keine Zeichnung-Zeilen mehr |
| V3 Umformen ISO 9013, Kunststoffe Schreibweise | LW Verbesserungen 3 Agenten (Agent 3) | 17.12. 11:35 | Karte «Schnittqualität» um55–um59 (u, Rz5, Bereich, Wasserstrahl Q1–Q5, Grenzabmass TK1), NA/TB-Widersprüche als Hinweis; Kunststoffe-Schreibweise geprüft, ks11 mit TB-Hinweis |
| V2 Optik: Schrift und Überstrich | LW Verbesserungen 3 Agenten (Agent 2) | 17.12. | Bilder nach Schriftladen neu eingepasst; Antwortknöpfe mit HTML (`ChoiceAsk.html`), Überstrich per CSS in Logik und Grafcet |
| V1 Pendelrollenlager 22312, Bild-Check-Funde 12.12. | LW Verbesserungen 3 Agenten (Agent 1) | 17.12. | 22312: B in keinem Buch (TB, NA, FK, RB, MW), Suche notiert; Bild-Check werkstoffpruefung/fraesen/bohren Startwerte 1–8 ohne Funde |
| Verbesserungen S-Punkte | LW Verbesserungen S-Punkte | 17.12. | hilfe.ts-Kopien in 6 Klausuren ersetzt, kn-wand2/kn-rei1 F_G im Block, 219 Klausuraufgaben bei 390 px durchgeklickt ohne Funde |
| Probeklausuren MW, Kupplungen, Kegelrad/Schnecke | LW 3 Agenten Elektro Klausuren Zeichnung | 16.12. | 6 Klausuren (lak, fuk, wk, kgk, pvk, fgk), Kupplungen ku38–ku46, la78, z47–z52 |
