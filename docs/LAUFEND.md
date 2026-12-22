# Wer arbeitet wo? (Tafel für alle Chats)

**Jeder Chat liest diese Datei beim Start zuerst** (nach `git pull --rebase origin main`).
Regeln dazu: `CLAUDE.md`, Abschnitt «Mehrere Chats gleichzeitig». Zeit = Schweizer Zeit (`TZ=Europe/Zurich date "+%d.%m. %H:%M"`).

## Laufend
Eine Zeile pro Chat. Der Chat trägt sich beim Start ein und schreibt nach jedem fertigen Schritt den Zwischenstand nach.
Steht der Zwischenstand seit mehr als **2 Stunden** still, gilt der Punkt als **verwaist**: Der nächste Chat übernimmt ihn zuerst und macht bei «Nächster Schritt» weiter.

| Punkt | Chat-Titel | Ordner | Start | Zwischenstand (Zeit: was fertig und gepusht ist) | Nächster Schritt |
|---|---|---|---|---|---|
| S8 Fehlende Kanten in offenen Bohrungen (`docs/STIRNKANTEN.md`) | LW S8 Stirnkanten (3 Agenten) | Bilder in `maschinen/*` (Agent 1), `fertigung/*` + GPS-Kapitel (Agent 2), übrige `zeichnung/*` (Agent 3); belegte Ordner auslassen | 22.12. 12:48 | 22.12. 13:16: Agent 2 und 3 fertig (Zeichnung komplett: bemassung, GPS, bezuege, werkstatt, gewinde, normbezeichnungen, zahnrad-darstellung, zeichnungen-lesen, gestaltungstechnik, normteile); Agent 1 (maschinen) läuft | Agent 1 maschinen/*; Agent 2 zeichnung/bemassung, gps-grundsaetze, bezuege, gps-werkstatt, gewinde (+ Schnittpfeil), normbezeichnungen; Agent 3 zeichnung/zahnrad-darstellung, zeichnungen-lesen, gestaltungstechnik, normteile, volumen. Später: fertigung/bohren, umformen, urformen, physik v10 (dort arbeiten andere Chats) |

## Zuletzt fertig (geprüft und abgehakt, neueste oben, höchstens 10)
| Punkt | Chat-Titel | Fertig | Ergebnis in 1 Zeile |
|---|---|---|---|
| P61–P65 Abgleich mit dem Arbeitsbuch Physik | LW P61–P65 Abgleich Arbeitsbuch (12 Agenten) | 22.12. 13:44 | Alle Vorschläge aus `docs/NIVEAU_CHECK.md` geprüft, 163 neue Aufgaben in 30 Kapiteln (Physik, Elektro, Festigkeit, Wärme, Messen); 16 522 Tests grün, Bild-Check der 30 Kapitel ohne Funde; Reste in VERBESSERUNGEN |
| Fertigung vertiefen: Schleifen, Gewindebohren, Gewindedrehen, Wendeschneidplatten, Umformen | LW Fertigung vertiefen (5 Agenten) | 22.12. 13:14 | 90 neue Aufgaben: neues Kapitel `fertigung/schleifen` sf1–sf34, `bohren` bo45–bo58, `drehen` dr37–dr63, `umformen` um60–um74; alle Tests grün, Bild-Check ohne neue Funde |
| S5 Darstellende Geometrie (TopDesign Kap. 14–15) | LW S4+S5+S6 Elektro, Geometrie, Physik (10 Agenten) | 22.12. 12:51 | Neues Kapitel `zeichnung/darstellende-geometrie` (ID `geometrie`), dg1–dg15: Zylinder- und Kegelschnitte, Punkt, wahre Länge und Fläche, Durchstosspunkte, Durchdringung, Abwicklung; alle Tests grün, Bild-Check ohne Funde |
| S4 Elektro: Schaltung selbst skizzieren, ρ Kupfer | LW S4+S5+S6 Elektro, Geometrie, Physik (10 Agenten) | 22.12. 12:51 | r25–r27, p49–p51, st9–st11 ohne Bild (Lösungsbild zeigt den Schaltplan); ρ Kupfer überall 0,0179 (TB) aus `grundgroessen/stoffwerte.ts`, Wächter-Test `elektro-rho-kupfer`; alle Tests grün, Bild-Check ohne Funde |
| S6 Physik-Reste Druck und Leistung | LW S4+S5+S6 Elektro, Geometrie, Physik (10 Agenten) | 22.12. 12:51 | `physik/druck` dr38–dr42 (Gasflasche, Velopumpe, Schwimmerventil, Öltank, Hohlraum im Gussteil), `physik/leistung-wirkungsgrad` p47–p54 (Auswahlfragen, Pumpspeicher-Zyklus); alle Tests grün, Bild-Check ohne Funde |
| S1 Probeklausuren Passungen und Ansichten/Schnitte | LW S1 Klausuren Passungen+Ansichten | 22.12. 12:48 | pak1–pak10 und ank1–ank10 (je 30 P), von 2 Agenten gegengeprüft; Stirnkante und Schnittpfeil in `ansichten` korrigiert; Rest als S8 (`docs/STIRNKANTEN.md`) |
| Abwechslung Runde 1 Physik | LW Abwechslung Physik (4 Agenten) | 22.12. 12:45 | 50 neue Aufgaben in 8 Physik-Kapiteln (eigene Skizze, Tabelle, Wert aus dem TB, umgekehrt, Fehler finden), neue Karte «Schwerpunkt» in `physik/dreh`; 15 210 Tests grün, Bild-Check ohne Funde; Runde 2 (Elektro nach S4, übrige Kapitel) offen in VERBESSERUNGEN |
| S3 Lager im Schnitt erkennen und beurteilen | LW S3 Lager im Schnitt (2 Agenten) | 22.12. 12:42 | Neue Karte «Lager im Schnitt: Training» in `maschinen/lagerarten`: la84–la88 (3 Lager in Bohrspindel/Extruder, Fusslager A oder B, falsches Lager, Kräfte → Schnitt, Bronzebuchse oder Kugellager), la89–la93 (Aussenring halten, 4 Haltestellen, Spiel mit Nutmutter KM5–KM14, Einbaufehler, Schaden → Eigenschaft); Absatzkanten in `lagerung()` ergänzt; Tests grün, Bild-Check ohne Funde |
| S2 Probeklausuren Normbezeichnungen und Zeichnungslesen | LW S2 Klausuren Normbez+Zeichnungslesen (2 Agenten) | 22.12. 12:34 | Karte «Probeklausur» in `zeichnung/normbezeichnungen` (nbk1–nbk10, 30 P) und `zeichnung/zeichnungen-lesen` (zlk1–zlk10, 30 P, eigene Baugruppe Riemenspannrolle im Schnitt); nb21 und zsb2 korrigiert; alle Tests grün, Bild-Check ohne neue Funde |
| GPS-Probeklausur (30 P) | LW GPS-Probeklausur | 22.12. 12:30 | Karte «Probeklausur GPS (30 P)» in `gpslesen`, gpk1–gpk10 (Symbol, Lagerflansch lesen, Massarten, Position ohne ⌀, Ⓜ, Neigungswinkel, 3-2-1, Lauf, Position einer Bohrung, R/F); Werte-Test, 14 830 Tests grün, Bild-Check ohne Funde |
