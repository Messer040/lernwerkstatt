# Schnellstart: fertig geplante Aufgabenpakete

Elias schreibt im neuen Chat nur **«LW S1»** (oder S2, S3 …). Der Chat fängt sofort an, ohne Rückfragen und ohne eigene Planung.
Schreibt Elias nur «LW nächstes», nimmt der Chat das oberste offene Paket.

## Ablauf für den Chat (nur das, sonst nichts vorher lesen)
1. `git pull --rebase origin main`, `docs/LAUFEND.md` und die Paketzeile hier lesen.
2. Reservieren nach CLAUDE.md «Mehrere Chats», Schritt 3: Zeile in LAUFEND.md, Status hier auf «in Arbeit (Datum Zeit, Chat «Titel»)», sofort auf `main` pushen. Ist das Paket schon vergeben: das nächste offene nehmen und Elias das in einem Satz sagen.
3. Titel setzen: «LW S1 <Kurzname>».
4. Nur die Quellen und das Muster aus dem Paket ansehen, dann bauen. Nicht `docs/STAND_*`, `VERBESSERUNGEN.md` oder `ARCHITEKTUR.md` ganz lesen, nur gezielt mit `grep`.
5. Beim Arbeiten nur gezielt testen (`npx vitest run tests/aufgaben.test.ts -t <id>`, `npm run bildcheck -- --kapitel <id>`). Den vollen Testlauf einmal vor dem Abschluss.
6. Abschluss mit Kontrolle nach CLAUDE.md, Status hier «erledigt <Datum> (geprüft)».

Hat ein Paket zwei Teile, sind es zwei getrennte Ordner: Dafür passen 2 Agenten. Agenten sind immer erlaubt, so viele wie gut verträglich (CLAUDE.md «Agenten und Nutzungslimit»).

## Pakete (oberstes offenes zuerst)

| Nr. | Paket | Warum | Status |
|---|---|---|---|
| S1 | Probeklausuren Passungen und Ansichten/Schnitte | Teilprüfung Zeichnungstechnik | erledigt 22.12. (geprüft) |
| S2 | Probeklausuren Normbezeichnungen und Zeichnungslesen | Teilprüfung, Klasse ist bei TopDesign Kap. 9 | erledigt 22.12. (geprüft) |
| S3 | Lager im Schnitt erkennen und beurteilen | schwächste Note bisher | erledigt 22.12. (geprüft) |
| S4 | Elektro: Schaltung selbst skizzieren, ρ Kupfer nach Tabellenbuch | Test Parallelschaltung nach den Ferien | erledigt 22.12. (geprüft) |
| S5 | Darstellende Geometrie (TopDesign Kap. 14–15) | evtl. Stoff bis zur Teilprüfung | erledigt 22.12. (geprüft) |
| S6 | Physik-Reste Druck und Leistung | Lücken aus dem Niveau-Check | erledigt 22.12. (geprüft) |
| S7 | GPS-Probeklausur (30 P) | Teilprüfung, neue GPS-Kapitel üben | erledigt 22.12. (geprüft) |
| S8 | Fehlende Kanten in offenen Bohrungen (rund 17 Kapitel) | Bilder zeigen den Schnitt falsch, Teilprüfung | erledigt 22.12. (geprüft) |
| S9 | Probe-Teilprüfung: 4 Blöcke zu 2 h, auf Papier, mit Musterlösung und Punkteraster | TP-Probelauf 09.04.2027, Teilprüfung 21./22.06.2027 | erledigt 22.12. (geprüft) |
| S10 | Zeichnungs-Baukasten: selbst bemassen, Fehler antippen, Kanten ergänzen, Teilpunkte | Teilprüfung Zeichnungstechnik, mehr selber zeichnen | offen |
| S11 | Bildkontrolle mit Zufallswerten und Schrift in alten Bildern (alle Kapitel) | Bild-Check sieht bei `erst()` nur feste Werte (52 Kapitel), Schrift am Handy oft 7–9 px | Schalter fertig 22.12. 15:28 (geprüft); Rest offen, erst wenn «Abwechslung Runde 2» fertig ist; die Zeichnungskapitel erst nach «Bild-Erklärungen Etappe 2» |
| S12 | TopDesign-Lücken: Probeklausuren Oberfläche und Darstellende Geometrie, neues Kapitel CAD/CAP | Teilprüfung, evtl. Stoff bis Kap. 15 | in Arbeit (22.12. 15:23, Chat «LW S12 TopDesign-Lücken») |

Vor dem Start in LAUFEND.md prüfen, welche Ordner gerade belegt sind.

### S1 Probeklausuren Passungen und Ansichten/Schnitte
- **Teil a:** `faecher/zeichnung/passungen/klausur.ts`, IDs `pak1`–`pak10`, 30 P. Quelle: TopDesign Kap. 6 (S. 91–110).
- **Teil b:** `faecher/zeichnung/ansichten/klausur.ts`, IDs `ank1`–`ank10`, 30 P. Quelle: TopDesign Kap. 2–4 (S. 27–70).
- **Muster:** `faecher/zeichnung/bemassung/klausur.ts` (Karte `klausur`, Hilfen aus `maschinen/hilfe.ts`). Test: `klausur-punkte`, `zeichnung-klausuren`.
- **Inhalt:** Buchinhalt abfragen (Definitionen, Aufzählungen, Buchaufgaben), Passung rechnen (Abmasse aus dem Tabellenbuch), Schnittart erkennen, fehlende Ansicht wählen, Fehler im Schnitt finden.
- **Fertig, wenn:** beide Klausuren genau 30 P haben und nichts aus den bestehenden Aufgaben gedoppelt ist.

### S2 Probeklausuren Normbezeichnungen und Zeichnungslesen
- **Teil a:** `faecher/zeichnung/normbezeichnungen/klausur.ts`, IDs `nbk1`–`nbk10`, 30 P. Quelle: TopDesign Kap. 9 (S. 145–174). Schreibweise nach Normen-Auszug.
- **Teil b:** `faecher/zeichnung/zeichnungen-lesen/klausur.ts`, IDs `zlk1`–`zlk10`, 30 P. Quelle: TopDesign Kap. 10 (S. 175–188), z. B. Rutschkupplung S. 178.
- **Muster und Test:** wie S1.
- **Inhalt a:** Bezeichnung lesen, Bezeichnung schreiben, Fehler finden, Sinnbild zuordnen. **Inhalt b:** eine eigene Baugruppe im Schnitt, Teile benennen, Funktion, Kraftfluss, Montagereihenfolge.

### S3 Lager im Schnitt erkennen und beurteilen
- **Ordner:** `faecher/maschinen/lagerarten`, neue Karte «Lager im Schnitt: Training», 8–10 Aufgaben, neue IDs anschliessend an die bestehenden.
- **Quellen:** Schwächen Nr. 6–10 in `unterlagen/pruefungen/UEBERSICHT.md` (privat; Noten und Lehrertext nie ins öffentliche Repo), Machine World 4.2, Tabellenbuch S. 270–282, Bildkatalog `suche.py lager schnitt`.
- **Inhalt:** Lagertyp am Schnitt erkennen (Axialpendelrollenlager gegen Kegelrollenlager), welche Kräfte nimmt es auf, Bronze-Gleitlager gegen Rillenkugellager als Tabelle, wie ist der Aussenring axial gehalten, Spiel einstellen mit Nutmutter und Sicherungsblech, Eigenschaften Lagerwerkstoff.
- **Vorher prüfen:** la1–la82 und lak1–lak10, nur neue Situationen bauen. Offene Frage F16 (Pfeilrichtung) beachten.

### S4 Elektro: Schaltung selbst skizzieren, ρ Kupfer nach Tabellenbuch
- **Teil a:** je 3 Aufgaben ohne Bild in `elektro/reihenschaltung`, `parallelschaltung`, `spannungsteiler`: Text lesen, Schaltplan selbst zeichnen, rechnen, Lösungsbild zeigt den Plan.
- **Teil b:** ρ Kupfer in älteren Aufgaben von 0,0178 auf 0,0179 (Tabellenbuch) umstellen oder als Buchwert kennzeichnen, siehe `grep -n "ρ Kupfer" docs/VERBESSERUNGEN.md`. Buchtests nachführen.
- **Quellen:** Arbeitsbuch Physik S. 133–140 (`STIL.md`), Fachkunde Elektro 3.7 (`unterlagen/pdf/fachkunde-elektro-s46…s61`).
- **Muster:** `elektro/gemischt` gm30 (Schaltplan selbst zeichnen).

### S5 Darstellende Geometrie
- **Ordner:** neu `faecher/zeichnung/darstellende-geometrie`, ID `geometrie`, 12–15 Aufgaben. Quelle: TopDesign Kap. 14–15 (S. 231–256, Seitenbilder ansehen).
- **Inhalt:** Punkt und Gerade in drei Ansichten, wahre Länge, Zylinderschnitt, Schnitte am Kegel, Durchdringung, Abwicklung (rechnen mit U = π · d).
- **Muster:** `faecher/zeichnung/ansichten`. Vorher mit `grep` prüfen, was zu Abwicklung und wahrer Länge schon da ist.
- **Hinweis:** Grosses Paket. In zwei Teilen sichern: zuerst Kap. 14, dann Kap. 15.

### S6 Physik-Reste Druck und Leistung
- **Teil a:** `physik/druck`: Gasverbrauch aus dem Flaschendruck (Arbeitsbuch Physik 69/11), Auswahl Velopumpe (70/p1), Schwimmerventil mit Hebel (K0533), je 1 schwierige Aufgabe zu Schweredruck und Auftrieb.
- **Teil b:** `physik/leistung-wirkungsgrad`: Auswahlfragen-Block (43/p1–p4, 49/p1–p5), Pumpspeicher-Zyklus (48/13–14, rot).
- **Quellen:** privat `unterlagen/buecher/arbeitsbuch-physik/` (`INHALT.md`, `STIL.md`). Buchtest ergänzen.

### S7 GPS-Probeklausur
- **Ordner:** `faecher/zeichnung/gps-zeichnung-lesen/klausur.ts`, Karte `klausur`, IDs `gpk1`–`gpk10`, 30 P.
- **Inhalt:** gemischt aus `geotol`, `bezuege`, `position`, `gpslesen`, `gpsmaterial` (nur Ⓜ), `richtungort`: Symbole und Namen, Fläche oder Achse, Rahmen ausfüllen, Fehler finden, Positionsabweichung und Ⓜ rechnen, ISO 2768-mK. Nur Stoff, der im Normen-Auszug oder in TopDesign Kap. 8 (S. 121–144) steht, kein reiner Guide-Stoff.
- **Muster und Test:** wie S1. Neue Teile zeichnen, keine Aufgabe doppeln.

### S8 Fehlende Kanten in offenen Bohrungen
- **Arbeitsliste:** `docs/STIRNKANTEN.md` (Regel, Funktionen, Aufgaben-IDs). Nur Bilder ändern, keine neuen Aufgaben.
- **Ordner:** mehrere. Belegte Ordner laut LAUFEND.md auslassen und später nachholen. Gut teilbar auf 3 Agenten: Maschinen, Fertigung + GPS, übrige Zeichnung.
- **Fertig, wenn** alle Punkte unter «Sicher» und «Schnittpfeil» abgehakt sind und jedes geänderte Bild per Screenshot geprüft ist.

### S9 Probe-Teilprüfung
- **Ordner (privat):** `unterlagen/pruefungen/probetests/teilpruefung/`, Bauplan `BAUPLAN.md`, Übersicht `LIESMICH.md`. Nicht in der App.
- **Weitere Serie bauen:** gleiche Regeln, neue Leitteile. Erst, wenn Elias die erste Serie gelöst hat.

### S10 Zeichnungs-Baukasten
- **Ordner:** neu `faecher/zeichnung/baukasten`, ID `baukasten`; neue Antwortarten in `core/` (Typen, Prüfen, `core/ui/`). Fremde Kapitel nicht ändern.
- **Schon da, wiederverwenden:** `setzen` (Pfeil und Bezug antippen, `core/ui/setzen.ts`), `pfeile` (`core/ui/pfeile.ts`), Rahmen-Dialog (`core/ui/rahmenDialog.ts`), Kapitel `gps-werkstatt`. Beschrieben in `docs/ARCHITEKTUR.md` (grep `Antwortart`).
- **Neue Antwortarten:** 1. Mass setzen (zwei Kanten antippen, Lage und Eintrag wählen). 2. Fehler antippen (Stelle in der Zeichnung, danach Grund). 3. Kante ergänzen (Linie und Linienart: breit, gestrichelt, Mittellinie). Alle mit Teilpunkten pro Element und Rückmeldung, was fehlt, zu viel oder doppelt ist.
- **Ablauf:** Zuerst allein die Bausteine mit Tests und je 1 Musteraufgabe bauen, am Handy (390 px) prüfen und pushen. Trefferflächen gross genug für den Finger. Erst danach Agenten: je einer für Bemassen Drehteil, Bemassen Platte/Frästeil, Fehler finden, Kanten in Ansichten, Kanten in Schnitten; je 6–8 Aufgaben. Dann 2 Kontroll-Agenten.
- **Quellen:** TopDesign Kap. 2–5, Normen-Auszug (Bemassung, Schnitte), `docs/ZEICHENNORM.md`, `docs/STIRNKANTEN.md`. Stil der Lehrer-Klausur Bemassung: privat `unterlagen/pruefungen/`. Keine Aufgabe aus der Probe-Teilprüfung (S9) verraten.

### S11 Bildkontrolle und Schrift
- **Vorher:** LAUFEND.md prüfen. Laufen «Abwechslung Runde 2» oder «Bild-Erklärungen» noch, nicht beginnen.
- **Teil a:** Schalter ist fertig: `npm run bildcheck -- --zufall --seeds 1,2,3` (alle Kapitel in etwa 1 Minute, bis 4 Läufe gleichzeitig). Fundliste mit 14 Aufgaben: `grep -n "S11 Teil a" docs/VERBESSERUNGEN.md`. Nach «Abwechslung Runde 2» neu laufen lassen, Funde beheben.
- **Teil b:** Schrift in alten Bildern bei 390 px messen, Liste der Bilder unter 9 px, von der kleinsten an anheben (Ziel 15–21 px im Bild). Agenten nach Fach aufteilen, nie zwei im gleichen Kapitel.
- **Einzelheiten:** `grep -n "erst()\|Schrift in alten Bildern" docs/VERBESSERUNGEN.md`.
