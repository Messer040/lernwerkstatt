# Bücher durchgehen: Paketliste für viele Chats

Stand 04.12.2026. Ziel: Die Schulbücher Kapitel für Kapitel in die Lernwerkstatt bringen. Bis zu 6 Chats arbeiten gleichzeitig.
**Buchtext liegt nur privat:** Repo `Messer040/lernwerkstatt-unterlagen`, Ordner `unterlagen/buecher/` (README dort lesen). Hier stehen nur Kapitelnamen und Seiten, nie Buchtext.

## Start eines Chats (Elias fügt ein: «Lernwerkstatt: Buchpakete»)
1. `git pull --rebase origin main` in `lernwerkstatt`. Privates Repo holen (`add_repo` Messer040/lernwerkstatt-unterlagen, dann klonen oder `git pull`).
2. Diese Datei lesen. Das **oberste Paket mit Status «offen»** nehmen, dessen Spalte «nach» erledigt ist und dessen Ordner nicht bei einem anderen Paket «in Arbeit» steht.
3. **Sofort reservieren:** Status auf «in Arbeit (Datum, Zeit)», committen, `git push origin HEAD:main`. Push scheitert: `git pull --rebase origin main`, prüfen, ob das Paket schon vergeben ist, sonst das nächste nehmen.
4. Buchseiten lesen: `unterlagen/buecher/<buch>/text/sAAA-BBB.md` (Datei, deren Bereich die Seite enthält). Prüfungen dazu: `unterlagen/pruefungen/` und `UEBERSICHT.md`.
5. Arbeiten nach dem Rezept (unten). Nicht nachfragen. Unklares als Punkt in `docs/VERBESSERUNGEN.md` eintragen (mit «Elias fragen») und weitermachen.
6. Fertig: `cd app && npm test && npm run build`, Screenshot neuer Bilder (Handy 390 px), Status «erledigt <Datum>» + 1 Zeile Ergebnis, `docs/LEHRPLAN.md` Abdeckung nachführen. `git pull --rebase origin main`, bei Konflikt in `neu/` neu bauen, push auf `main`.
7. **Danach sofort das nächste Paket nehmen.** Aufhören erst, wenn kein Paket mehr frei ist oder der Chat sehr lang wird. Dann Elias in 3 Zeilen berichten.

## Rezept pro Paket
- **Neues Kapitel:** Formelkarte, Aufgaben nach Buch (eigene Werte, 3 Stufen), 4–6 kreative Aufgaben, Bauteilbild, Kapiteltest läuft mit. Muster: `app/src/faecher/elektro/spannungsteiler/`, Format `docs/ARCHITEKTUR.md`.
- **Abgleich (bestehendes Kapitel):** Buch und Tool vergleichen. Fehlende Formeln und Aufgabentypen ergänzen, Begriffe und Formelzeichen wie im Buch (bei Tabellenbuch und Normen-Auszug gilt Buchtreue, CLAUDE.md «Heilige Bibliothek»). Falsches korrigieren. Ziel: mindestens 4 neue Aufgaben oder klar begründet «nichts fehlt».
- Alle Resultate im Code rechnen und an einem Buchbeispiel prüfen.
- Aufgaben im Prüfungsstil (QN: geg / ges / lös), wenn eine Prüfung zum Thema existiert.
- Gemeinsame Dateien (`faecher/index.ts`, `formeln.ts`, `begriffe.ts`, `wissen.ts`, `docs/`) nur am Schluss und kurz ändern.

## Pakete (Reihenfolge = Vorrang: prüfungsnah zuerst)
Abkürzungen: RB = Rechenbuch Metall, TB = Tabellenbuch Metall, NA = Normen-Auszug, FK = Fachkunde Metall. S. = Buchseite.

| Nr. | Paket | Quelle | Ordner (`app/src/faecher/…`) | nach | Status |
|---|---|---|---|---|---|
| P1 | **Fach «Mathematik» anlegen** (Eintrag in `faecher/index.ts`, Karteikarten, Wissen) + Kapitel «Formeln umstellen, Grössen, Einheiten» | RB S. 24–34, Prüfung QN Gleichungen | `mathe/formeln` | – | erledigt 05.12. (geprüft): 31 Aufgaben fu1–fu31 (QN Gleichungen, Umstellen, Einheiten, Rechnen mit Grössen), 13 Karten, 19 Wissen, Aufgabenbank `formeln-groessen-einheiten.json` (51 Einträge); Prüfer: Zufallswerte ohne Zahlengleichheit der falschen Umstellungen, fu3-Text, offen: Elias fragen fu18 ml/mbar. Nachprüfung 05.12.: Dichten fu22 nur aus RB S. 55 (Messing, PVC raus, Grauguss → Gusseisen 7,3); Karten/Wissen gegen RB S. 24–34 geprüft (Pico p statt P, Zahlenwert/Kennzahl, Vorsatzzeichen, Quellen); Antwortlängen fu10/fu18/fu19 gemessen und behoben; fu29 und 8m ohne Beleg, bleiben «Elias fragen» |
| P2 | Neues Kapitel «Zeichnungsgrundlagen»: Papierformate, Massstäbe, Linienarten und -breiten, Normschrift, Schriftfeld, Normzahlen | TB S. 64–69, NA S. 8–30 und 39–44, 85–86; Prüfung Klausur 1 Zeichnungstechnik ohne Unterlagen | `zeichnung/grundlagen` | – | erledigt 05.12. (geprüft): 46 Aufgaben, 9 Formeln, 9 Begriffe, 7 Wissen-Einträge gegen TB und NA geprüft, 9 Korrekturen (Antwortlängen, Formulierungen, Toleranzen, Bildschrift); offene Fragen «Elias fragen» in VERBESSERUNGEN |
| P3 | Neues Kapitel «Kegel»: Kegelverhältnis C, Kegelwinkel, Einstellwinkel, Morse- und Steilkegel, Kegelprüfung | FK S. 70; Prüfung Klausur 1 MT Kegel | `maschinen/kegel` | – | erledigt 05.12. (geprüft): neu/#/maschinen/kegel, 29 Aufgaben kg1–kg29 (RB S. 212–213, Klausur Kegel, FK S. 70), 8 Bilder, Aufgabenbank `rechenbuch-metall/kegelmasse.json` |
| P4 | Mathe: Pythagoras | RB S. 35–37; Prüfung QN Pythagoras | `mathe/pythagoras` | P1 | erledigt 10.12. (28 Aufgaben py1–py28) |
| P5 | Mathe: Winkelfunktionen (rechtwinklig, Sinus- und Kosinussatz) | RB S. 38–43; Prüfung QN Winkelfunktionen | `mathe/winkelfunktionen` | P1 | erledigt 10.12. (28 Aufgaben wf1–wf28) |
| P6 | Neues Kapitel «Pressverband und Nieten»: Übermass, Fügetemperatur, Längenausdehnung, Nietarten | TB S. 51 (Längenänderung), NA S. 95–125 (Passungen); Prüfung Klausur 1 MT Niet- und Pressverbindung | `maschinen/pressverband` | – | erledigt 05.12. (geprüft): pv1–pv32 alle gegen Buch und eigene Nachrechnung (400 Zufallsfälle je Aufgabe) in Ordnung; NA 106/1, 107/1, RB-α-Werte stimmen. 9 Korrekturen (negatives Übermass NA-Hinweis, Wortwahl Werkstoff/Antworten, Tipp-Texte). Doppelt: pv4/pv5 nahe an wellen und messen, bewusst belassen |
| P7 | Mathe: Flächen und Verschnitt | RB S. 48–53, TB S. 22–24; Prüfung QN Flächen, Volumen | `mathe/flaechen` | P1 | erledigt 10.12. (31 Aufgaben fl1–fl31) |
| P8 | Mathe: Volumen, Masse, Gewichtskraft, Volumen beim Umformen | RB S. 54–60, TB S. 25–27 | `mathe/volumen` | P1 | erledigt 10.12. (30 Aufgaben vo1–vo30) |
| P9 | Mathe: Schluss-, Prozent-, Zeit- und Winkelrechnung, Koordinaten | RB S. 19–23; Prüfung QN Koordinaten, Zeit- und Winkelberechnungen | `mathe/allgemein` | P1 | in Arbeit (11.12., 11:00, übernommen 11.12.) |
| P10 | Neues Kapitel «Ansichten und Schnitte»: Projektionsmethoden, Ansichten, Schnittarten, Schraffuren | TB S. 70–76, NA S. 45–54 | `zeichnung/ansichten` | – | erledigt 11.12. (geprüft): Prüfung (05.12.): 36 Aufgaben av1–av36, 9 Formeln, 12 Begriffe; Ansichten und Schnitte aus einem Körpermodell gerechnet (fluchten, verdeckt/sichtbar im Test geprüft); offene Fragen «Elias fragen» in VERBESSERUNGEN; Prüfer 11.12.: Ansichten, Schnitte und Bilder gegen TB S. 70–76 und NA S. 45–54 geprüft (Lichtkante, Rändel, örtliche Ansicht, Pfeilmethode, Schraffur stimmen); nur av3 Lösungstext (Grammatik) korrigiert |
| P11 | Abgleich Messen und Prüfen: Grundbegriffe, Messabweichungen, Prüfmittel, Koordinatenmessgerät | FK S. 13–42 | `zeichnung/messen` | – | erledigt 11.12. (geprüft): Prüfung (05.12.) – 26 neue Aufgaben (mg1–3, ma1–6, ml1–3, mn1–5, ms7, mu5–6, mw1–3, mk1–2, mr4), 39 total, 9 Karten; mr1/mr2/Endmass 2,5 korrigiert, Begriffe wie FK (Skw, Unterschiedsmessung, Bezugstemperatur); Aufgabenbank `fachkunde-metall/messen-pruefen.json` (25 Einträge); Prüfer 11.12.: Antwortlängen ms5, ms7, mu4, mw2, mr4 angeglichen; mr4 Rechnung mit 2 Stellen (32,13 − 16,07), mk1 Minuszeichen; Schrift ≥ 9 px in mk2 (Taster) und mw1 (Luftmessung), ms5/ms7 grösser |
| P12 | Abgleich Toleranzen und Passungen: ISO-Toleranzsystem, Passungsauswahl, Allgemeintoleranzen | NA S. 95–125, FK S. 47–54, TB S. 81–82 | `zeichnung/passungen` | – | erledigt 11.12.: 10 neue Aufgaben pa23–pa32, Begriffe nach Buch (Höchstspiel P_SH statt Grösstspiel, Übermass negativ), Passtoleranz und IT = k · i in der Formelkarte |
| P13 | Abgleich Physik-Formelkarten: Bewegungen, Kräfte, Drehmoment, Arbeit, einfache Maschinen, Leistung, Reibung (Formelzeichen und Namen wie TB) | TB S. 30–38 | `physik/` (nur bestehende Kapitel) | – | erledigt 11.12. (geprüft): Prüfung (05.12.): Formelkarten von 11 Kapiteln mit TB-Namen und -Zeichen, 39 neue Aufgaben (davon 21 TB-Beispiele), Buchwerte im Test `physik-tb-buch.test.ts`, Aufgabenbank `rechenbuch-metall/beschleunigte-bewegungen.json`; 5 Punkte in VERBESSERUNGEN (3 «Elias fragen»); Prüfer 11.12.: Buchwerte TB S. 30–38 nachgerechnet (Reibungszahlen, Wirkungsgrade stimmen); Kreisbahn-Bild b24–b28 ohne Überlappung (Radius senkrecht, F_z unter dem Pfeil), Drehmoment p19–p21 nicht mehr auf den Speichen, rt1 «bis dreimal so gross» |
| P14 | Abgleich Festigkeitslehre: Zug, Druck, Flächenpressung, Abscherung, Biegung, Torsion, Sicherheit | TB S. 41–49 | `werkstoff/festigkeit`, `werkstoff/beanspruchung` | – | erledigt 11.12. (geprüft): Prüfung (05.12.): 18 neue Aufgaben f23–f40 (Vordimensionierung, Guss, Biegung, Torsion), 4 neue b21–b24, Formelzeichen wie TB, Bilder 390 px, Buchtest `festigkeit-buch.test.ts`, Aufgabenbank `festigkeitslehre.json` (41 Aufgaben RB S. 121–129); Prüfer 11.12.: f23–f40, b21–b24 gegen TB S. 41–45 nachgerechnet (Grenzspannungen, Sicherheitszahlen stimmen); b3 Antwort «Torsion» statt «Verdrehung (Torsion)» (Länge verriet die Lösung) |
| P15 | Abgleich Elektro: Ohmsches Gesetz, Leiterwiderstand, Stromdichte, Schaltungen, Leistung | TB S. 53–56 | `elektro/` | – | erledigt 10.12. (31 Aufgaben el1–el31, dazu g22–g34 und p24–p26) |
| P16 | Abgleich Oberflächen: Rauheit, Kenngrössen, Angaben in Zeichnungen | NA S. 87–94, FK S. 43–46, TB S. 98 nicht lesbar | `zeichnung/oberflaeche` | – | erledigt 11.12.: 10 neue Aufgaben ob12–ob21, Symbol mit Positionen a–e wie NA (ob4), Blechteil = Kreis (ob5), Karte «Messen und prüfen», 6 neue Bilder |
| P17 | Mathe: Längen, Teilung, Kreisumfang, gestreckte Länge | RB S. 44–47, TB S. 20–21 | `mathe/laengen` | P1 | erledigt 10.12. (29 Aufgaben lg1–lg29) |
| P18 | Abgleich Bemassung: Masslinien, Bemassungsregeln, Massarten, Zeichnungsvereinfachung | NA S. 55–81, TB S. 77–84 | `zeichnung/bemassung` | A7 (PLAN.md) | offen |
| P19 | Abgleich ISO GPS und Form- und Lageprüfung | NA S. 31–38, FK S. 55–69 | `zeichnung/gps-grundsaetze`, `zeichnung/geometrische-tolerierung` | – | offen |
| P20 | Abgleich Gewinde darstellen und bemassen | NA S. 82–84 | `zeichnung/gewinde` | – | offen |
| P21 | Mathe: Grundrechnen, Brüche, Potenzen, Wurzeln, Zahlensysteme | RB S. 9–18 | `mathe/grundrechnen` | P1 | offen |
| P22 | Neues Kapitel «Druck und Hydraulik» (5. Sem.): Druck, Kolbenkraft, hydraulische Presse, Durchfluss | TB S. 39–40 | `physik/druck` | – | erledigt 10.12. (28 Aufgaben dr1–dr28) |
| P23 | Neues Kapitel «Wärme» (5. Sem.): Längenänderung, Wärmemenge, Schwindung | TB S. 51–52 | `physik/waerme` | – | erledigt 10.12. (28 Aufgaben wa1–wa28) |
| P24 | Neues Kapitel «Qualitätsmanagement» (Wissen und Begriffe, wenig Rechnen) | FK S. 72–92 | `zeichnung/qualitaet` | – | offen |
| P25 | Mathe: Diagramme und Funktionen | RB S. 61–62, TB S. 58–59 | `mathe/diagramme` | P1 | offen |

## Rechenbuch Metall: jetzt ganz lesbar (04.12.)
Elias hat das ganze RB hochgeladen (S. 1–333, Seiten genau, Text in `unterlagen/buecher/rechenbuch-metall/text/`). Inhaltsverzeichnis mit allen Abschnitten: `INHALT.md` dort. Neue Pakete für RB ab S. 63 (Physik, Toleranzen, Maschinenelemente, Fertigung) können jetzt eingetragen werden.
**Aufgabenbank:** privat `aufgabenbank/` (README dort). Jedes Paket aus dem RB legt seine Buchaufgaben dort als JSON ab (Probekapitel: Zahnradmasse S. 172–175).

## Noch nicht lesbar (braucht Elias)
Rest der Bücher (TB ab S. 86, NA ab S. 126, FK ab S. 105) und alle Elektrotechnik-Bücher. Grund: Google Drive liefert nur den Anfang jeder Datei, die Elektro-PDFs sind Scans ohne Text. Sobald Elias die PDFs aufgeteilt hochlädt, kommen neue Pakete dazu.
