# Plan: Was kommt als Nächstes?

**Jeder Chat liest zuerst `docs/LAUFEND.md` (wer arbeitet wo), dann diese Datei.** Hier steht immer die aktuelle Reihenfolge. Den nächsten offenen Punkt nehmen, nicht selbst neu planen.
Stand: 04.12.2026. Zurzeit keine Prüfungen.

Zwei Spuren, damit zwei Chats sich nicht stören. Arbeitet nur ein Chat: Spur A zuerst, dazwischen 1–2 Punkte aus Spur B.
Status: offen · in Arbeit (Datum Zeit, Chat «Titel») · erledigt (Datum, geprüft). Regeln für mehrere Chats: CLAUDE.md. Zwischenstände stehen in `docs/LAUFEND.md`.

## Nächste Schritte (Stand 12.12., nach Chat «LW 6 Agenten P30–P37»)
Buchpakete P1–P56 sind alle erledigt (P53 Grafcet 12.12.). Reihenfolge für die nächsten Chats:
1. ~~P53 Grafcet~~ erledigt 12.12. (geprüft).
2. **Q3 Schlusskontrolle** (S), wenn kein anderer Chat testet: `cd app && npm test` komplett und `npm run bildcheck` mit Startwerten 1–16 in 4er-Gruppen auf `main`. Funde beheben (Ablauf wie Q1/Q2 in VERBESSERUNGEN).
3. ~~**Fragen-Runde vorbereiten**~~ erledigt 12.12. (geprüft): `docs/FRAGEN.md` (3 Fragen), Folgeaufgaben A1–A7 oben in `VERBESSERUNGEN.md` (A1 Normbezeichnungen prüfungsnah). Alt: In `VERBESSERUNGEN.md` stehen rund 100 Punkte «Elias fragen» (viele: welche Schreibweise/welcher Wert gilt an der Prüfung, vermutete Druckfehler im gedruckten Buch prüfen). Gruppieren nach Buch und Thema in `docs/FRAGEN.md` (privat nicht nötig, keine Buchtexte), damit Elias sie gesammelt beantworten kann. Erst auf «Fragen-Runde» hin stellen.
4. ~~**Buchpakete P57–P60**~~ erledigt 16.12. (geprüft). Weiter mit den offenen Probeklausuren (Runde 16.12. in `VERBESSERUNGEN.md`).
5. Optik-Punkte aus Spur B und `VERBESSERUNGEN.md` (1–2 pro Runde).
6. **Neu 21.12.: GPS-Pakete A14 (G2) und A15 (G3)** aus dem katalogisierten ISO-GPS-Guide (Teilprüfung). Danach A16. Die 5 GPS-Fragen sind aus den Büchern beantwortet (22.12., VERBESSERUNGEN).

7. **Neu 22.12.: Startklare Pakete S1–S6** stehen in `docs/START.md` (für neue Chats, «LW S1»).

## Spur A: Inhalt (Heilige Bibliothek, Buchtreue)
Buchseiten: privates Repo `unterlagen/bilder/2026-12-04-tabellenbuch/` (INHALT.md, ausschnitte/).

| Nr. | Punkt | Ordner | Status |
|---|---|---|---|
| A1 | Kapitel «Schweissnähte» (S. 127–130): Begriffe, Grundsymbole, Pfeil-/Gegenseite, Zusatzsymbole, Bemassung a/z, unterbrochene Nähte | `faecher/zeichnung/schweissen` | erledigt 04.12. |
| A2 | Zahnräder darstellen und bemassen (S. 122–123) | `faecher/zeichnung/zahnrad-darstellung` | erledigt 04.12. |
| A3 | Wälzlager darstellen (S. 124) und auswählen (S. 280) | `faecher/maschinen/lagerarten` | erledigt 04.12. |
| A4 | Normteile mit Buchtabellen: Sicherungsringe, RWDR, O-Ringe (S. 126, 287, 288) | `faecher/zeichnung/normteile` | erledigt 04.12. |
| A5 | Gewinde und Schrauben darstellen, Federn, Keilwellen (S. 121, 126) | `faecher/zeichnung/gewinde` | erledigt 04.12. (Sicherungsringe von S. 126 bei A4) |
| A6 | Klebe-, Falz-, Druckfügeverbindungen (S. 130), als Nachschlagen | `faecher/zeichnung/wissen.ts` | erledigt 04.12. |
| A7 | Übung «Konturpunkt berechnen» (Fase/Radius, X/Y), aus VERBESSERUNGEN | `faecher/zeichnung/bemassung` | erledigt 04.12. |
| A8 | Getriebearten ergänzen: stufenlose Getriebe, Hauptspindel-Kennlinie, Kupplungsarten (Buchseiten 10.12.) | `faecher/maschinen/getriebearten` | erledigt 10.12. (g36–g47) |
| A9 | Machine World Kap. 4.6 bis 4.10: neue Kapitel Kupplungen, Federn, Dämpfungselemente, Dichtungen und Getriebe-Lücken aus 4.6 | `faecher/maschinen/kupplungen`, `federn`, `daempfung`, `dichtungen`, `getriebearten/mw` | erledigt 10.12. |
| A10 | Machine World Kap. 4.1 bis 4.5: neues Kapitel Riemen und Ketten, Lücken bei Wellen, Lagern, Führungen und Zahnrädern | `faecher/maschinen/riemen-ketten`, `mw-lager`, `zahnrad/mw` | erledigt 10.12. |
| A11 | Korrekturen aus der Buchklärung 11.12. (K1–K16 in VERBESSERUNGEN): Kegel h_s, Keil h, Sinnbild Methode 3, «A-A», Lücke Masshilfslinie, Linien C/D/K, Übermass-Wörter, Harmonic Drive, Morsekegel-Tabelle, Wälzlager-Stufen u. a. | mehrere: `mathe/pythagoras`, `physik/einfache-maschinen`, `zeichnung/ansichten`, `zeichnung/bemassung`, `zeichnung/grundlagen`, `maschinen/pressverband`, `maschinen/getriebearten`, `maschinen/kegel`, `maschinen/lagerarten` | erledigt 11.12., geprüft (K1–K16; K7 nur Wörter, Vorzeichen-Frage an Elias, siehe VERBESSERUNGEN) |
| A12 | Probeklausuren im Lehrer-Stil: Zahnräder (MW 4.5), Getriebe (4.6), dazu Kupplungen, Federn, Dämpfung, Dichtungen (4.7–4.10), Tests bald (Elias 13.12.) | `faecher/maschinen/zahnrad`, `getriebearten`, `kupplungen`, `federn`, `daempfung`, `dichtungen` | erledigt 13.12. (geprüft) |
| A13 | Fall-Aufgaben: eine Baugruppe durch mehrere Kapitel (Drehmoment → Passfeder → Lager → Toleranz → Schrauben), Teilfragen bauen aufeinander auf; Idee aus der Roloff/Matek-Aufgabensammlung (Projektaufgabe), eigene Motive (Elias 21.12.) | `faecher/maschinen/fall-aufgaben` | erledigt 21.12. (geprüft): fa1–fa4 |
| A14 | **GPS-Paket G2 «Eingeschlossene Merkmale»** (6–8 Aufgaben, prüfungsnah, Teilprüfung): Was begrenzt Ebenheit/Parallelität/Position/Gesamtlauf mit? Tabelle, Fehler finden (unnötige Zusatztoleranz), umgekehrt gefragt. Quellen privat: `unterlagen/buecher/iso-gps-guide/` KATALOG.json, Einträge s100-1…6, s029-1 (Bilder ansehen). Begriffe nach Normen-Auszug (VERGLEICH-BUECHER.md). | `faecher/zeichnung/geometrische-tolerierung` | erledigt 21.12. (geprüft): Karte «Eingeschlossene Merkmale» ei1–ei8 in `geotol` |
| A15 | **GPS-Paket G3 «Lochbilder und Position»** (8–10 Aufgaben, prüfungsnah): n× mit TED, CZ vs SZ (Lochkreis zu Bezugsachse), SIM, Position ohne ⌀ (rechteckige Zone), Lochabstand ± vs Position. Quellen: s087-2, s088-1, s101-1, s102-1, s102-3, s120-2, s122-1…3, s123-1…2, s124-1. | `faecher/zeichnung/gps-position` | erledigt 21.12. (geprüft): neues Kapitel `zeichnung/gps-position` «GPS: Lochbilder und Position», po1–po10, Formelkarte, 4 Begriffe, 2 Wissen-Einträge, eigene Bilder (Lochplatte, Flansch, Deckel, Lagerwand, Anschlagleiste); Tests grün, Bild-Check ohne Funde |
| A16 | Weitere GPS-Pakete G4–G8 (VERBESSERUNGEN, Abschnitt «ISO-GPS-Guide katalogisiert»). **G1 Oberfläche ist frei (22.12.):** abgefragt wird ISO 1302 (NA, TB), ISO 21920 nur als Hinweis «neu». | siehe LAUFEND | **G1, G4–G7 erledigt 22.12. (geprüft)**: 51 neue Aufgaben. G8 (Modelle, Rest-Modifikatoren) offen, tiefe Priorität |
| A17 | **Zeichen-Trainer** (Elias 23.12.): selbst zeichnen mit Finger, Stift, Maus; Teile ergänzen, Fehler korrigieren, nach Zahlen zeichnen. Lösungen nur aus Lehrerlösung, Buch oder Norm. Etappe 1: Gewinde/Schrauben, Lager, Bolzen sichern, gussgerecht | `faecher/zeichnung/zeichen-trainer` | Etappe 1 erledigt 23.12. (geprüft), 34 Aufgaben. Etappe 2 (O-Ring, Bemassung, offene Aufgaben) erst nach dem Handy-Test von Elias, siehe VERBESSERUNGEN |

## Spur B: Optik (Handy)
| Nr. | Punkt | Status |
|---|---|---|
| B1 | Tabellenbilder Korrosion/Vergüten: Schrift grösser | erledigt 04.12. |
| B2 | Knopfzeile am Handy überlappt (Tipp / Bild-Erklärung schliessen) | erledigt 04.12. |
| B3 | Bilder am Handy: Schrift unter 9 px, die schlimmsten zuerst (Teil 1 erledigt 04.12., Rest siehe VERBESSERUNGEN) | erledigt 17.12. (geprüft): ganze App ohne Schrift unter 9 px (3852 Bilder) |
| B4 | Form und Lage fz1–fz14: Blätter am Handy zu klein | erledigt 04.12. (Schrift 4–5 px → 7–12 px; Rest siehe VERBESSERUNGEN) |
| B5 | Antworten fz1–fz14 gleich lang | erledigt 05.12. |
| B6 | Kleine Beschriftungen: Schubkarre F_G, Parallelschaltung p20 | erledigt 04.12. |
| B7 | Getriebe g24/g26: Getriebeplan und Drehzahlbild untereinander statt nebeneinander (`faecher/maschinen/getriebearten/schaltgetriebe.ts`) | erledigt 05.12. |
| B8 | Kleine Bildfehler: la29 «?» oben aus dem Blatt, Drehmoment d11 rechts abgeschnitten, Festigkeit `bolzen` Pfeile kürzer (aus VERBESSERUNGEN) | erledigt 04.12. |
| B9 | Bild-Check: Text ragt aus dem Blatt (Reibung cr1/rb7, Maschinen m15–m20, Stückliste sl1/sl13, Flächen fl2; ohne Oberflächen, P16) | erledigt 11.12. (10 von 11 Bildern; ob4 gehört zu P16) |

**Spur C: Buchpakete P1–P56 (P26–P56 geplant 11.12.)** (für viele Chats gleichzeitig): `docs/BUECHER.md`. Chats mit «Lernwerkstatt: Buchpakete» arbeiten nur dort.

Alles Weitere: `docs/VERBESSERUNGEN.md`. Wenn eine Spur leer ist, die nächsten Punkte von dort hier eintragen.
