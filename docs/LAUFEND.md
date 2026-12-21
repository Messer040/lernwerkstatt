# Wer arbeitet wo? (Tafel für alle Chats)

**Jeder Chat liest diese Datei beim Start zuerst** (nach `git pull --rebase origin main`).
Regeln dazu: `CLAUDE.md`, Abschnitt «Mehrere Chats gleichzeitig». Zeit = Schweizer Zeit (`TZ=Europe/Zurich date "+%d.%m. %H:%M"`).

## Laufend
Eine Zeile pro Chat. Der Chat trägt sich beim Start ein und schreibt nach jedem fertigen Schritt den Zwischenstand nach.
Steht der Zwischenstand seit mehr als **2 Stunden** still, gilt der Punkt als **verwaist**: Der nächste Chat übernimmt ihn zuerst und macht bei «Nächster Schritt» weiter.

| Punkt | Chat-Titel | Ordner | Start | Zwischenstand (Zeit: was fertig und gepusht ist) | Nächster Schritt |
|---|---|---|---|---|---|
| N7 Prüfstand-Tabelle, η-Kennlinie (NIVEAU_CHECK) | LW N7+N8 Physik (2 Agenten), Agent 1 | `app/src/faecher/physik/leistung-wirkungsgrad` | 21.12. 16:36 | – | Aufgaben bauen (Tabelle η pro Zeile, Kennlinie lesen) |
| N8 Rad dreht durch, Fehler finden Lamellenkupplung (NIVEAU_CHECK) | LW N7+N8 Physik (2 Agenten), Agent 2 | `app/src/faecher/physik/reibung` | 21.12. 16:36 | – | Aufgaben bauen (rote Kombi-Aufgabe, Fehler finden) |
| A14 GPS G2 Eingeschlossene Merkmale | LW A14+A15+N9 (3 Agenten), Agent 1 | `app/src/faecher/zeichnung/geometrische-tolerierung` | 21.12. 16:40 | – | Quellen s100-1…6, s029-1 ansehen, Aufgaben bauen |
| A15 GPS G3 Lochbilder und Position | LW A14+A15+N9 (3 Agenten), Agent 2 | `app/src/faecher/zeichnung/gps-position` (neu) | 21.12. 16:40 | – | Quellen s087-2 … s124-1 ansehen, Kapitel anlegen |
| N9 Bremsanlage als Kette, Gasgesetz (NIVEAU_CHECK) | LW A14+A15+N9 (3 Agenten), Agent 3 | `app/src/faecher/physik/druck` | 21.12. 16:40 | – | Arbeitsbuch 61, 6.1 lesen, Aufgaben bauen |

## Zuletzt fertig (geprüft und abgehakt, neueste oben, höchstens 10)
| Punkt | Chat-Titel | Fertig | Ergebnis in 1 Zeile |
|---|---|---|---|
| GPS-Guide katalogisieren (privat) | LW GPS-Guide Katalog | 21.12. 16:36 | Farbscan, Seitenbilder 600 ppi, 276 Einträge K0778–K1053 (je Tabellenzeile, gegengeprüft), Lexikon 125 Zeichen, Abgleich App, Buchvergleich NA/TopDesign/TB; m34 korrigiert; G1–G8 und Lehrerfragen in VERBESSERUNGEN, G2/G3 in PLAN |
| Absatzkanten Wellen + Bezugsbuchstaben I, O, Q, X + Wurzelzeichen | LW Absatzkanten + Bezugsbuchstaben | 21.12. 16:45 | `d.welle()` und 12 Wellenbilder mit Absatzkante, Regel in CLAUDE.md/ZEICHENNORM, Bild-Check «absatzkante»; echtes Wurzelzeichen in `wurzel()`; Bezüge b22–b24 (Weiterzählen, Verwechslung, Fehler finden) mit 2 neuen Bildern; Tests grün (bf1 einmal zufällig rot, notiert), Bild-Check ohne Funde |
| N6 Biegemoment mit zwei Lasten | LW N1 Niveau-Check Physik | 21.12. 13:24 | Karte «biegung» in `werkstoff/festigkeit` + bm1–bm4 (Welle mit zwei Zahnrädern: F_A, F_B, M_b1, M_b2, d_erf (rot); Fehler finden Reckstange F · l : 4 → AP 80/4 = 380 N·m; M_b an der Stelle x ohne Bild; Begründen Momentenverlauf), Formel, Bild `achse2` (kompakt, Schrift ≥ 9 px); Tests grün, Bild-Check ohne Funde |
| N5 Anhalteweg, Bremsen von v₀ auf v₁ | LW N1 Niveau-Check Physik | 21.12. 12:27 | Karte «beschleunigt» in `physik/bewegungen` + va1–va6 (v₀ → v₁ mit Trapezfläche, Verzögerung umgekehrt ohne Bild, Anhalteweg AP 85/29a, Hindernis zu spät erkannt AP 85/29b (rot), Faustregel (Tacho : 10)², Strassenbahn im v-t-Diagramm), 2 Formeln; Werte mit Lösungsbuch geprüft; Tests grün (gr1 einmal zufällig rot, notiert), Bild-Check ohne Funde |
| N4 Fahrwiderstand und Reibgrenze | LW N1 Niveau-Check Physik | 21.12. 12:04 | Neue Karte «Fahrwiderstand und Reibgrenze» in `physik/beschleunigung`: bf1–bf7 (F_A − F_R = m · a mit Gegenwind, AP 88/20 nachgerechnet; Antriebskraft umgekehrt ohne Bild; a_max = μ_H · g mit überflüssiger Masse; Bremsweg-Verhältnisse; mittlere Kraft aus Bremsweg; Schlitten mit Gegengewicht; Antriebsachse), 4 Formeln, Bilder `fahrt` und `gegengewicht`; Tests grün, Bild-Check ohne Funde |
| N3 Messbereich erweitern | LW N1 Niveau-Check Physik | 21.12. 11:53 | Neue Karte «Messbereich erweitern» in `elektro/messen-quelle`: mb1–mb7 (Vorwiderstand nach FKE S. 48 mit AP-Buchwerten 2485 kΩ, umgekehrt ohne Bild, Shunt 137/15 = 1,26 Ω, Mehrbereich R_1–R_3 Stufe 3, Begründen, Fehler finden, Skalenkonstante), 3 Formeln, neue Schaltbilder `messbereich`, `mehrbereich`; Tests grün, Bild-Check ohne Funde |
| N1/N2 Messabweichung in % und Fehlerfortpflanzung | LW N1 Niveau-Check Physik | 21.12. 11:39 | Neue Karte `zeichnung/messen` «Abweichung in Prozent und Fehlerfortpflanzung»: mp1–mp9 (A und A_rel, ± % Drehmomentschlüssel, Manometer-Klasse, G aus TB S. 284 holen, Fehler finden, Kettenmass, M = F · r, Würfel-Dichte mit a³, Kopfrechnen), 5 Formeln, 4 Begriffe, Bilder Manometer (Blueprint) und Absatzwelle; Tests grün, Bild-Check ohne Funde |
| N1 Niveau-Check Physik/Elektro/Festigkeit/Wärme/Messen gegen Arbeitsbuch Physik | LW N1 Niveau-Check Physik | 21.12. 11:35 | `docs/NIVEAU_CHECK.md`: Stufe 1–2 passen, ~40 Stichproben ohne Fehler; obere Stufe, Abwechslung (Text ohne Bild, Tabellen, Kennlinien) und Lücken (Messbereich, Fahrwiderstand, Messabweichung %, Wärmeübertragung, Gasgesetz) fehlen; 14 Prio-1-Vorschläge N1–N14, Listen pro Paket P61–P65 |
| A13 Fall-Aufgaben: Baugruppe durch mehrere Kapitel | LW A13 Fall-Aufgaben | 21.12. 10:15 | Neues Kapitel Maschinentechnik «Fall-Aufgaben» fa1 Förderband-Antrieb, fa2 Seilwinde, fa3 Getriebewelle (Lagerkräfte, M_b), fa4 Scheibenkupplung (F_V, Gewinde, M_A); eigene Bilder nach Referenzen aus dem Bildkatalog; Tests grün (je 2000 Läufe), Bild-Check ohne Funde |
| R1 Bild-Erklärung: Aufgaben ohne Bild in GPS-Grundsätze (gps) und GPS vertieft (gps2) | LW Verbesserungen 3 Agenten (Agent 1) | 18.12. 14:51 | 68 Aufgaben bekamen ein eigenes Bild (gps 25 → 0, gps2 43 → 0 ohne Bild): Zeichnungsblatt mit Schriftfeld, Welle/Bohrung mit Mass-Spezifikation und Indikator, Messreihe, Spanne, Lochbild, Bezugssystem u. a. in `bilderGrund.ts`/`bilderVertieft.ts`; Bild-Check (1–4) ohne Funde; Rest anderer Kapitel bleibt im Punkt offen |
