# STAND – Form- und Lagetoleranzen (Projekt Elias)

## Entscheide (16.11.2026)
- Basis: BEIDE Artifacts zusammenführen.
  - Aktuell (Zeichnungs-Engine, 14 Aufgaben, Rundlauf-Erklärung): https://claude.ai/artifact/SNFLju8UN6y1WzcxgSrKkz (slug cd6bec57-f8c2-42f1-9f18-095fde8e8c57)
  - Älter (308 Fragen, Messuhr, Blaupause, MCQ/FRAMES/Fehler-Daten, ISO-2768-Tabellen T1/T2, Glossar, Quellen): https://claude.ai/artifact/AcUtx7riJjidsu6VwMVkq8 (slug 4dd678a2-…, 2449 Zeilen; Daten ab ca. Zeile 580)
- Prüfungsform: unklar (Hand oder CAD) -> beides abdecken.
- Erstes Paket: "Ganze Teile tolerieren".
- Arbeitsweise: Pakete à 15–20 Min, danach veröffentlichen + STAND aktualisieren + anhalten.

## Paket 1 – Plan "Ganze Teile tolerieren"
- Leere Werkstattzeichnung + Funktionsbeschreibung.
- Lernende klicken Hotspots (Fläche/Achse) an, wählen Symbol, ⌀ ja/nein, Wert, Bezüge; setzen Bezugsbuchstaben selbst.
- Prüfung gegen Lösungssatz mit erlaubten Alternativen und Wertebereich (z. B. 0,01–0,03).
- Danach Musterlösung als Zeichnung einblenden.
- Werte-Hilfe aus den ISO-2768-Tabellen des alten Artifacts.

## Zeichenregeln (vom Nutzer gelernt)
- Wellenabsatz: Kante immer über den vollen grösseren Durchmesser (shaft()).
- Bezugslinie startet am linken/rechten Ende des Toleranzrahmens (tol()).
- Kanten hinter der Schnittebene zeichnen; Fasenkanten sichtbar dick.
- Bezugsdreieck auf Kontur = Fläche; in Masslinie = Achse/Mittelebene.
- Parallelität-Symbol '//'; Oberflächensymbol ISO 1302 mit Balken, 60°.

## Offene Korrekturen
- t2: allgemeines Oberflächensymbol nah an Mass 12.
- t5: Masshilfslinie ⌀40 kreuzt Bezug-A-Linie.
- ISO-13715-Symbol nur angenähert.

## Neue Unterlagen (16.11., 20:06)
- KRBK2 2-19/2-20: Einbauraum O-Ring (Kolben-/Stangen-/Flanschdichtung) mit Planlauf, Rundlauf, Ebenheit 0,02 CZ, Rz-Angaben -> Vorlage Teil "Deckel mit O-Ring-Nut".
- KRBK2 2-25: Wälzlagerung Welle (Lagerdeckel, Festlager, Loslager, Sicherungsringe), Bezüge A/B an Lagersitzen -> Vorlage Teil "Getriebewelle Fest-/Loslager", Bezug A-B.
- KRBK2 2-22/2-26/2-27: Richtlinien Formgestaltung, Übungen O-Ring, RWDR, Lagerbock, Keilriemenantrieb.
- Normen-Auszug: Sicherungsringe/Nuten/Federn, Gewinde/Schrauben, Zahnräder, Dichtelemente (RWDR-Einbaumasse, O-Ring-Nuten), Kleben/Falzen.
- Screenshots: Maschinenelemente-Darstellung, Fest-/Loslager, Schrauben/Muttern, Gusslagerbock.
- RM 09 S. 273-296: Mathe (Längen, Dreiecke) -> nicht FLT, später eigenes Mathe-Modul.
- Modell: Elias bleibt bei Opus 5.5.

## Paket 1a ERLEDIGT (16.11., ~20:25) – Version 1794857144-5116
- Neuer Aufgabentyp in full.js (buildFull), eingebunden per /*@@FULL@@*/ in index.html; build.py baut index_pub.html.
- g1 Getriebewelle 2:1 (Fest-/Loslager 6205), 7 Elemente, Bezüge A/B -> A-B, Prüfung mit Varianten + Wertebereich, Musterlösung.
- frame(): Bezugsfeld wird breiter bei A-B.
- Backup: index.backup-paket0.html. Screenshot-Test: shotg.py.
## Nächste Pakete
- 1b: Deckel/Flansch mit O-Ring-Nut (KRBK2 2-19/2-20), Ebenheit, Planlauf, Position Lochkreis.
- 1c: Lagerbock (Guss) mit Bezugssystem A|B|C.
- Später: Freistiche ISO 18388 in Wellen (vereinfachte Darstellung Fig. 69/3), Zahnradkörper (Rundlauf/Planlauf, Seite 123).

## Paket 1b ERLEDIGT (16.11., ~20:33) – Version 1794857588-64fc
- g2 Lagerdeckel 1:1: Schnitt A-A + Seitenansicht (Methode 1) + Einzelheit Z (4:1) der O-Ring-Nut.
- Engine neu: Bezugssysteme X|Y (Reihenfolge zählt), datumUse, Flächen ohne Toleranz (none:true), onRedraw (Lochkreis ⌀76 wird TED, sobald Position eingetragen), diaLine() für schräge Durchmessermasse, sheet({raOnly}) ohne Klammer-Symbol.
- shotg.py <id> <index> testet Musterlösung + Screenshot.
- Hinweis: Kopfzeile «/ 16 gelöst» erst beim nächsten Build aktiv.
## Nächstes Paket 1c: Lagerbock (Guss) mit Bezugssystem A|B|C

## Paket Kap. 10 (19.11.) – Zeichnungstechnik-Trainer
- Neue Unterlagen: Kap 07 Bemassung (51 S.), 08 Schweissnahtangaben (32), 09 Masstoleranzen (19), 10 Tolerierungen (13), 11 Oberfläche (21), 12 Zeichnungen/Stücklisten (56). PDFs in /mnt/user-data/uploads (Präfixe 52ba8d89, 0f2f7d93, ffaa55e7, 10ac5dd0, 84b51687, 557b6052).
- Titel jetzt «Zeichnungstechnik-Trainer». Kapitel-Filter (KAPS, t.kap; ohne kap = 'FL'), gespeichert in localStorage 'flt-kap'.
- K10: k10a–k10n (Grundlagen, Rahmen lesen, Stichproben ⊥/—/∥/Symmetrie, Neigung rechnen, Rahmen aus Text ×3, Messmittel, Gestell-Anforderungen, kreativ umgekehrt + Fehler). Helfer svgS(), gauge(), judge(), STP(), ENT(). Zahl-Fragen haben q.tol.
- Test: tk10.py. Nächste Pakete: Kap. 9 Masstoleranzen, Kap. 11 Oberfläche, Kap. 7 Bemassung, Kap. 8 Schweissnähte, Kap. 12 Zeichnungen/Stücklisten.
## Paket Kap. 9 (19.11.)
- K9: k9a–k9n (Begriffe, Spiel, Abmasse aus Grenzmassen, Istmass Gut/Nacharbeit/Ausschuss, ISO 2768 Kette vs. Gesamt, Lochreihe, Massketten, ISO-System + Lehren, H7/g6/n6/r6 mit fitDia, Passungen anwenden, Tabellenwerte, kreativ umgekehrt/Fehler/µm). Helfer tolT, shaftS, boreS, fitDia, Q, O.
- Hinweis: CSS setzt svg text font-size; grössere Schrift nur über style:'font-size:…px'.
## Paket Kap. 12 (19.11.)
- K12: k12a–k12n (Stücklistenregeln, Normbezeichnung lesen, Normteile zuordnen, Festigkeitsklassen, Werkstoffe, 18 F8/h9, Bügel gestreckte Länge, Keiltreiber lesen, Spannvorrichtung Funktion, Axialspiel, Gewindebohrer/Rändel, kreativ Fehler Stückliste / Normbezeichnung bilden / Demontagefolge). Helfer slist(), zylS().
- Nicht übernommen (braucht Originalbilder): Projektionsaufgaben, Fehlersuche-Bildpaare, Kurbelschwinge/Ventiltrieb/Lötverschraubung-Bildfragen. Idee: später eigene Projektionsaufgaben zeichnen.
- Offen: Kap. 7 Bemassung, Kap. 8 Schweissnähte, Kap. 11 Oberfläche.
## Paket Kap. 7 + 11 (19.11.)
- K11: k11a–k11j (Grundsymbole, Rz/Rmax/Ra, N-Klassen, Symbol lesen a–e, Rillenrichtung, Text→Symbol, wo kein Symbol, Bolzen wahr/falsch, kreativ Funktion→Ra, Fehler µm/mm). Helfer sym11().
- K7: k7a–k7k (Grundregeln, Bemassungsarten, Fasen/Senkungen, Kanten ISO 13715, Teilungen + Sehne, Formsymbole, funktions/fertigungs/prüfgerecht, Blech neutrale Faser, kreativ Koordinatenabstand, Fehler, Teilung umgekehrt).
- Offen: Kap. 8 Schweissnähte.
- k11k: Fehlersuche Oberflächensymbole nach Top Design 7 S.115 (eigener Halter, 7 Regeln R11, mark()).
## Paket Maschinenelemente (19.11.)
- Neues Kapitel 'ME': me1 Schraubenarten (Icons scrIcon), me2 Muttern/Scheiben, me3 Schraubensicherungen, me4 Elemente nach Funktion, me5 Fehler (Kunststoffring 150 °C), me6 umgekehrt, me7 Formelemente (Zentrierbohrung, Freistich, Kernloch M8 6,8, Durchgang M8 mittel 9, DIN 974, Anfräsung, T-Nut).
- Kapiteltest pro Kapitel (Pseudo-Aufgabe test-<kap>, buildTest): 10 zufällige Fragen aus dem Kapitel, Tipp = falsche Antworten ausgrauen bzw. Ansatz aus why, Lösung + Erklärung sofort, Note am Schluss.
## Umzug Kap. 10 «Form und Lage: Grundlagen» (30.11.)
- Neu: neu/#/zeichnung/geotol «Geometrische Tolerierung», 13 Aufgaben t1–t13, 4 Lernkarten (Gruppen und Rahmen, Stichprobe mit der Messuhr, Abweichungen rechnen, Prüfmittel und Anforderungen).
- Alt → neu: k10a→t1, k10b→t2, k10c→t3, k10d→t4, k10e→t5, k10m→t6, k10n→t7, k10f→t8, k10g→t10, k10k→t12, k10l→t13. Neu: t9 Symmetrie Fehler finden, t11 Schätzen (1° auf 100 mm ≈ 1,75 mm). k10h–k10w nicht übernommen (sind w1–w15 / s1–s9 in der GPS-Werkstatt).
- Messwerte zufällig (Hundertstel mm), je Prüfaufgabe ein Teil gut und eines Ausschuss.
- Korrekturen gegenüber alt: k10g war «Neigung» für parallele Bohrungen (falsches Symbol) → jetzt Rechtwinkligkeit ⌀ einer Bohrung zur Unterseite A. k10l b) «Parallelität ⌀» einer Achse zu einer Ebene → ohne ⌀ (zwei Ebenen). k10l c) «Planlauf» als falsche Antwort entfernt (wäre auch vertretbar). k10a d) Mehrfachauswahl → Einzelauswahl.
## Paket Bezüge und Bezugssysteme, neu (30.11.)
- neu/#/zeichnung/bezuege: b1–b20 nach Swissmem ISO-GPS-Guide S. 65–70 (ISO 5459) und S. 152 (Invarianzklassen). Karten: Bezugselement und Bezug, Einzel/gemeinsam/System, Primär/sekundär/tertiär (3-2-1), Freiheitsgrade, Bezugsstellen.
- Rahmen-Dialog (b6, b7, b10, b20) und Setzen (b3, b4, b19) aus der GPS-Werkstatt wiederverwendet. b12 und b20 mit Zufall (Fall bzw. Buchstaben und Wert).
- Nur Wissen, noch keine Aufgabe: bewegliche Bezugsstellen, [CF].

## Umzug Kap. 9 ins neue Format (01.12.)
- neu/#/zeichnung/passungen: 22 Aufgaben pa1–pa22 in 5 Lernkarten (Abmasse und Grenzmasse, Istmass beurteilen, ISO-Toleranzsystem, Passungen, Allgemeintoleranz und Massketten).
- Alle 16 alten Aufgaben k9a–k9p übernommen (k9h und k9m in pa7/pa8 aufgeteilt), 6 neu: pa10 Was wäre wenn (IT-Tabelle), pa15 Passungsart auf einen Blick, pa16 Spiel falsch gepaart, pa17 Kette Tabelle → Passungsart, pa18 Allgemeintoleranz ablesen, pa22 Abmass-Schreibweise.
- Kern: `NumAsk.d` und `NumAsk.neg`. Test: `LAEUFE=1000 npx vitest run` für mehr Zufallsläufe.

## Neues Kapitel «Messen und Prüfen» (03.12.)
- neu/#/zeichnung/messen: 13 Aufgaben in 3 Lernkarten. Messschraube ms1–ms6 (ablesen, Skalenwert P : n, Hülse/Trommel umgekehrt, Fehler finden, Ratsche, Messbereich 25–50), Messuhr mu1–mu4 (Vergleichsmessung, Zeiger mit Vorzeichen ablesen, umgekehrt, gut/Ausschuss), Messregeln mr1–mr3 (Wärmedehnung Δl = α · l · ΔT, Messmittel wählen, Regeln).
- Bilder im Stil Blueprint aus `faecher/zeichnung/messtechnik.ts`. `messuhrVergleich` zeigt jetzt auch negative Abweichungen.

## Umzug abgeschlossen (03.12. nachts)
- Kap. 11 → `oberflaeche` (ob1–ob11), Kap. 12 → `stueckliste` (sl1–sl15), FL → `flzeichnung` (fz1–fz14, alte A4-Blätter über `core/draw/alt.ts`), ME → `normteile` (nt1–nt7).
- Startseite `index.html` leitet auf `neu/`. Alte Trainer nur noch Archiv.
- Karteikarten Elektro und Werkstoff als Prüfungsfragen. Optik: Messbilder, Messschraube, Grössenmassmerkmale grösser.

## Neues Kapitel «Schweissnähte» (04.12.)
- neu/#/zeichnung/schweissen: 19 Aufgaben sw1–sw19 in 4 Lernkarten (Grundbegriffe/Pfeil- und Gegenseite, Grundsymbole, Zusatzsymbole und Gabel, Bemassung a/z/unterbrochen). Quelle: Tabellenbuch S. 127–130 (Heilige Bibliothek, Begriffe wie im Buch). Klebe-, Falz-, Druckfügeverbindungen (S. 130) noch offen (A6).
- Rechnen: a = z : √2, z = a · √2, L = v + n · l + (n − 1) · e, Schweissgut A = a² (Knobel sw18). Buchbeispiele geprüft: a5 2×20 (10), v 30 → Nahtende bei 80 mm.
- Bilder in `faecher/zeichnung/schweissen/bilder.ts`: `naht()` (Pfeillinie, Volllinie, Strichlinie, Gabel, ringsum, Baustelle, Gegenlage, Wurzel), `symbol()` mit 19 Grundsymbolen, `tstoss`, `hvNaht`, `kehlnaht`, `unterbrochen`, `gabelBild`, `symbolTafel`.

## Wälzlager darstellen und auswählen (04.12.2026, PLAN A3)
- Im Kapitel `maschinen/lagerarten` zwei neue Karten: «Wälzlager darstellen (S. 124)» und «Wälzlager auswählen (S. 280)», Aufgaben la22–la36 (`aufgaben-buch.ts`, Bilder `sinnbild.ts`).
- S. 124 (DIN ISO 8826): Sinnbild lesen, Sinnbild wählen (A–D), Elemente, Anzahl Reihen, Darstellungsart, Fehler finden, Problem → Element, Vorderansicht.
- S. 280: Einteilung nach Belastungsart, Anwendung → Lager, Eignung ablesen, Auswahl nach Anforderung (Profil eindeutig, Test `waelzlager-buch.test.ts`), Innen-Ø, Fehler finden, Kugel-/Rollenlager.
- Tabellenwerte genau aus dem Foto (12 Zeilen). Legende unten abgeschnitten: nur ● ◕ ◑ benannt (siehe VERBESSERUNGEN).

## Normteile mit Buchtabellen (04.12.)
- neu/#/zeichnung/normteile: neu nt8–nt16 in 2 Lernkarten «Sicherungsringe nach Tabelle» und «Wellendichtringe und O-Ringe nach Tabelle». Quelle: Tabellenbuch S. 126, 287, 288 (Heilige Bibliothek, Werte genau wie im Buch).
- Daten in `faecher/zeichnung/normteile/tabellen.ts`: DIN 471 (d1 10–100), DIN 472 (d1 30–100), Toleranzklassen d2, DIN 3760 (d1 10–100), ISO 3601 (Auswahl 005–345), O-Ring-Nut ruhend. Bilder: `ringTabelle`, `rwdrTabelle`, `oringTabelle`, `onutTabelle`, `wellenNut`, `rwdrEinbau`, `oringNut`.
- Rechnen: a = B + s (Buch S. 126), Tiefe = b + 0,3, zylindrische Länge 0,85 · b, Verpressung = (d2 − h) : d2 · 100 %.

## Klebe-, Falz-, Druckfügeverbindungen (04.12.2026, PLAN A6)
- Quelle: Tabellenbuch S. 130 (DIN EN ISO 15785), Heilige Bibliothek: Namen wie im Buch (Flächennaht, Schrägnaht, Falznaht, Druckfügeverbindung).
- Nachschlagen, Thema «Kleben, Falzen, Druckfügen»: 5 Einträge (Übersicht + je ein Bild mit Symbol, Bedeutung, Zeichnungsangabe). Buchwerte: 5×20, 6×7, 5×4 (Ø5, Höhe 4).
- Bilder in `faecher/zeichnung/schweissen/fuegen.ts`: `fuegeSymbol`, `fuegeBild`, `fuegeTafel`. Im Kapitel Schweissnähte 2 neue Aufgaben sw20 (Symbol wählen), sw21 (Angabe lesen).
- Fussnote 1) auf dem Foto nicht lesbar (siehe VERBESSERUNGEN).

## Schrauben, Federn, Keilwellen (04.12.2026, PLAN A5)
- Gewinde: neue Karte «Schraubenverbindungen (S. 121)», gw17–gw23 (`gewinde/aufgaben-s121.ts`, Bilder `bilder-s121.ts`): Masse h₁/h₂/h₃/e/s/d, Zeichenmasse rechnen und rückwärts, Zeichenmass vs. Normmass, Verbindungsarten A–D, Freistich DIN 76-A/-D bildlich/sinnbildlich, Fehler finden.
- Neues Kapitel `zeichnung/federn-keilwellen` (fk1–fk11): Federsinnbilder, Ansicht/Schnitt/Sinnbild, ⌀/□, Tellerfederpakete, Feder wählen, Profilsymbol, Teilkreis bei Zahnwelle, Bezeichnung ISO 14, Fehler finden, Zweck.
- Sicherungsringe (oberer Teil S. 126) gehören zu A4 (Normteile).

## Konturpunkte berechnen (04.12.2026, PLAN A7)
- Im Kapitel `zeichnung/bemassung` 5 neue Aufgaben (Idee: Blatt «Übergangspunkte Konturerstellung», privat `unterlagen/bilder/2026-11-17/`, eigene einfachere Bauteile):
  - bm17 Konturpunkte an der Fase c × 45°, bm18 Mittelpunkt und Übergangspunkte am Radius, bm19 umgekehrt: R und M aus der Punktetabelle (plus «Fase oder Radius?»), bm20 Fehler finden: Punkt in der Bogenmitte von der Ecke statt von M gerechnet (Karte «pruefen»), bm21 Knobel: Hebel mit Tangente an zwei Bogen (sin β = (R1 − R2) : L).
- Bilder `konturEcke()` und `hebelKontur()` in `bemassung/bilder.ts`: Nullpunkt unten links, Konturpunkte orange, Koordinatentabelle unter dem Teil (am Handy Schrift 11–16 px).
- Formelkarte: 4 neue Zeilen (Fase, Radius, Punkt auf dem Bogen, Tangente).

## Zeichnungsgrundlagen (05.12.2026, Buchpaket P2)
- Neues Kapitel `zeichnung/grundlagen` (neu/#/zeichnung/grundlagen): 46 Aufgaben zg1–zg46 in 6 Lernkarten (Normung, Formate und Schriftfeld, Massstäbe, Linien, Normschrift, Normzahlen). Kreativ: zg6, zg15, zg20, zg28, zg30, zg37.
- Quellen: TB S. 64–69, NA S. 8–30 (Normung), 39–44 (Grundanforderungen, Linien, Schrift, Formate, Massstäbe), 85–86 (Normzahlen). Prüfung: Klausur 1 Zeichnungstechnik ohne Unterlagen.
- Buchdaten in `grundlagen/daten.ts` mit Seitenangabe. Test `tests/grundlagen-buch.test.ts` rechnet nach: A0 = 1 m², Halbieren, Rand 30/20 mm, 15 Massstäbe, Liniengruppen 2 : 1 und 1 : √2, Form B (d = h/10, a = 2 d, c ≈ h/√2), römische Zahlen 1687/1999/2017, R5/R10, Stufensprung, Behälter Tab. 85/1 (≈ 1, 2, 4, 8 L), Radien.
- Offene Fragen (Elias fragen): Massstab im Schriftfeld, DIN-Wortlaut, Zeilenabstand NA/TB, Linienbuchstaben C/D/E, kleinste Schrift auf A0/A1. Siehe `VERBESSERUNGEN.md`.

## ISO GPS und Form- und Lageprüfung (11.12.2026, Buchpaket P19)
- `zeichnung/geometrische-tolerierung`: 2 neue Lernkarten «Prüfverfahren» und «Rundheit, Rundlauf, Koaxialität» mit 11 Aufgaben p1–p11 (`pruefung.ts`, Bilder `pruefbilder.ts`): Kurzzeichen t/f mit Index wie FK, Gleichdick aus dem Dreibackenfutter, Geradheit nach der Minimumbedingung (Lösungsbild mit Zone), Planglas-Streifen, Richtwaage, Rundheit im Prisma f_K = (A_max − A_min) : k, Rundlauf in drei Messebenen, Koaxialität ersatzweise (Versatz ≈ f_L : 2), Aufnahme in Prismen vs. Spitzen, Formmessgerät (LSCI Standard, kippen vor zentrieren), Ersatzprüfung. Formelkarte +7 Zeilen.
- `zeichnung/gps`: neue Karte «GPS-System und Operatoren», g25–g30 (`aufgaben3.ts`, Bild `matrix()`): 9 Merkmale × 7 Kettenglieder, Winkel/Radien, Grundannahmen (100 % / 0 %), Operatorkonzept und Funktionsbeherrschung, abgewandelter Standard (AD), «ergänzend» (FK) = «komplementär» (NA). Formelkarte +4 Zeilen.
- Optik: Bilder `hierarchie()` und `symbolTafel()` mit grösserer Schrift (Bild-Check: gps/g3 und geotol/t1 jetzt ohne Ausnahme). Quellen: NA S. 31–38, FK S. 55–69.

## Gewinde darstellen und bemassen (11.12.2026, Buchpaket P20)
- Abgleich `zeichnung/gewinde` mit NA S. 82–84 (Gewindedarstellung ISO 6410-1/-2), NA S. 234 (Bezeichnung, Feingewinde), NA S. 239 (Eingriff Le), TB S. 90 (Gewindefreistiche DIN 76-1), TB S. 121, TB S. 214 (Regelgewinde).
- 11 neue Aufgaben gw24–gw34 (`gewinde/aufgaben-na.ts`, Bilder `bilder-na.ts`: `stutzen`, `verdecktKreise`, `durchgang`, `drehteil`). Kreativ: gw28 umgekehrt (Bohrer → Gewinde), gw31 Prüfungsstil (Gewindelänge nicht doppelt bemassen, wie Klausur Bemassung), gw32 Fehler finden, gw25 Linienabstand rechnen.
- Buchdaten mit Seite in `gewinde/daten.ts` (Kernlochbohrer und SW TB S. 214, Feingewinde NA Tab. 234/1, Freistich Form A/C TB S. 90). Test `tests/gewinde-buch.test.ts`: D_B = d − P, M16 ⌀13 h13×4,5×R1 und ⌀16,5 H13×8×R1, Freistich kleiner als Kern, Linienabstand M10/M6/M20.
- Formelkarte: Schraffur, Linienabstand, verdeckt, Weglassen, Bezeichnung, Freistich TB S. 90; Kernloch mit Tabellenwerten. 6 neue Begriffe (Bolzengewinde wie TB S. 121, Stirndarstellung, Feingewinde, Linksgewinde, Durchgangsgewinde, Gewindeeinsatz aus Draht).
- Nichts Falsches gefunden. Offen: Einschraubtiefe Buch 9.2.3 gegen NA S. 239 (Elias fragen), Fig. 83/5 und 84/4–6 nur als Nummer, Sechskantmutter ausführlich, Rohrgewinde.

## Qualitätsmanagement (11.12.2026, Buchpaket P24)
- Neues Kapitel `zeichnung/qualitaet` (neu/#/zeichnung/qualitaet): 28 Aufgaben qm1–qm28 in 5 Lernkarten: QM, Normen, Audit (qm1–qm4), Merkmale, Fehler, Prüfplanung (qm5–qm10), Qualitätswerkzeuge (qm11–qm16), Kennwerte und Fähigkeit (qm17–qm23), Regelkarte und Stichprobe (qm24–qm28). Kreativ: qm4 Stimmt das?, qm16 Histogramm deuten, qm21 umgekehrt s_max, qm22 Fehler finden C_mk, qm23 Lackierroboter zentrieren, qm26 Werkstatt: eingreifen?
- Quellen: FK S. 72–92, TB S. 286–294 (Seitenversatz +6). Formeln und Faktorentabelle (DGQ, n = 2–10) und Leittabelle AQL in `qualitaet/rechnen.ts`. Prozessverläufe (Run, Trend, Middle Third, Perioden, Überschreiten) werden zufällig erzeugt und vom Code nachgeprüft (genau ein Muster).
- Buchtest `tests/qualitaet-buch.test.ts`: FK S. 81 (x̄ 80,43, x̃ 80,44, R 0,21, s 0,077), TB S. 289–290 (40 Werte: x̄ 8,00225, s 0,02348, D 7,99, k 6, w 0,018), TB S. 288 (P 2,5 %), FK S. 74 (37 %), FK S. 82 (60 Teile), TB S. 291 (C_m 1,85, C_mk 1,74), FK S. 84–85 (C_m 1,82, C_mk 1,18), TB S. 293 (s-Karte), TB S. 294 (0,67 %, 40 %, 74 %, Leittabelle).
- Bilder in `qualitaet/bilder.ts`: `regelkarte`, `pareto`, `histogramm`, `ishikawa`, `faehigkeit`, `normalverteilung`, `fehlersammelkarte`, `aqlTabelle`, `zehnerregel`, `pruefplan`, `bereiche`. Nachschlagen: 13 Einträge (Thema «Qualitätsmanagement»).
- Nicht gebaut: PDCA (steht nicht im FK-Text), W-Netz zeichnen (nur Ergebnisse genutzt). Offene Fragen in VERBESSERUNGEN.


## Buchklärung 11.12. eingebaut (A11)
- Ansichten: Sinnbild Methode 3 korrigiert (Kreise links, Kegelstumpf rechts, TB S. 71). av28 Vollschnitt mit Seitenansicht, Schnittverlauf und «A-A» (NA 2.4.3.2).
- Bemassung: Masshilfslinie ohne Lücke (NA Fig. 57/1, TB S. 77).
- Grundlagen: Linienbuchstaben C, D und neue Linie K Punktlinie breit (07.2) nach NA Tab. 22/1 (gedruckt). Neue Aufgaben zg47, zg48.
- Geometrische Tolerierung: Ersatzprüfung nach FK S. 67 Tabelle 1 (p11 angepasst, neu p12 mit Tabellenbild `ersatzTabelle`).
- Messen: Messschieber mit cm-Zahlen als Variante (FK S. 26, Bild 2).
- Kleben: Fussnote «Klebemittel wird nicht dargestellt» im Nachschlagen.
- Maschinen: Wälzlager 5 Eignungsstufen + Fussnoten 2)/3) (TB S. 280), Harmonic-Drive-Getriebe/Wave Generator (FK), Morsekegel d_1 und α/2 (TB S. 254, kg30), RB S. 213 Nr. 6 (kg31), Pressverband Höchst-/Mindestübermass.
- Mathe/Physik: Kegel Mantelhöhe h_s (py12, py13), Keil F_1 · s_1 = F_2 · h (m21–m23).

## Werkstückelemente (11.12.2026, Buchpaket P50)
- Neues Kapitel `zeichnung/werkstueckelemente` (neu/#/zeichnung/werkstueckelemente): 42 Aufgaben we1–we42 in 6 Lernkarten (Kanten, Zentrierbohrungen, Freistiche, Rändel und Butzen, Neigung, Bezeichnung lesen und eintragen), 14 Karteikarten, Formelkarte.
- Quellen: NA S. 221–232 (Neigung ISO 2538 Tab. 222/1, Rändel ISO 13444 Tab. 223/1, Zentrierbohrung ISO 6411 Tab. 224/1 und 224/2, DIN 332-2 Tab. 225/1, Freistich: seit 23.12.2026 ISO 18388 nach NA 2022 S. 68–69, früher DIN 509 Tab. 226/1, Werkstückkanten ISO 13715 S. 228–232), TB S. 89 (Butzen DIN 6785, Kanten), S. 92 (DIN 332-1 Formen R/A/B/C, Rändel DIN 82), S. 93 (Freistiche).
- Beide Schreibweisen: NA «ISO 13444-A p0,8» und TB «DIN 82-RGE 0,8»; NA Formen A/B/R, TB zusätzlich C.
- Zeichenbausteine für alle Kapitel in `app/src/core/draw/werkstueck.ts`: `kantenSymbol` (Felder a₁–a₃, Klammer, Kreis), `sammelangabe`, `zentrierAngabe` (muss/darf/darf nicht), `zentrierSchnitt` (Form A/B/R), `freistichDetail`/`freistichVereinfacht` (Form E/F), `butzenAngabe`, `neigungSymbol`, `hinweis`.
- Buchtest `tests/werkstueckelemente-buch.test.ts`. Abweichung im NA: 1 : 7,142857 gibt gerechnet 7° 58' 11" (Buch 7° 58' 16").
- 12.12.: Normbezeichnungen nach Normen-Auszug und TopDesign («Sechskantschraube ISO 4017-M12×80-8.8», Kurzform «6kt-Schr»), auch Sicherungsring, RWDR, O-Ring. Neue Aufgabe nb27. TB-Form nur als Hinweis.

## Konstruktionsmethodik (12.12.2026, Chat «LW Konstruktionsmethodik»)
- Neues Kapitel `zeichnung/konstruktionsmethodik` (neu/#/zeichnung/konstruktionsmethodik): 44 Aufgaben km1–km44 in 6 Lernkarten (Prozess und IPERKA, Planen, intuitive Lösungssuche, systematische Lösungssuche, Entscheiden und bewerten, Ausarbeiten und Dokumentation), 7 Formeln, 14 Karteikarten, 12 Nachschlagen. Prüfungsblock «Konstruktionsmethodik» der Teilprüfung 21./22.06.2027.
- Quelle: TopDesign Kap. 13 (Buchseiten 213–230), Seiten als Bild angesehen. Eigene Worte und eigene Beispiele (Velohalter, Spannvorrichtung, Bohrmaschine, Händetrockner), Buchbeispiele Lampen-Drehgelenk und Kaffeemaschine gekennzeichnet.
- Bilder `bilder.ts`: Phasentreppe, IPERKA-Kreis, Pflichtenheft-Stern, Zeitplan (Soll blau, Ist orange), morphologischer Kasten mit Lösungslinie, Black-Box, S-Diagramm mit Feldern 1–4, Bewertungstabelle, Gestaltvariation, Dokumentations-Ordner, Formular 635, Pinnwand.
- Wertigkeit wie Tabelle S. 229: x = Σ(g · n) : (5 · Σg). Buchtest `tests/konstruktionsmethodik-buch.test.ts` (44/69 von 100 → 0,44/0,69; 54/60 von 95 → 0,57/0,63; 6 · 3 · 6 = 108).
- Buch-Ungereimtheiten (in VERBESSERUNGEN): Text S. 229 «durch die Summe der Gewichtungsfaktoren teilen» vs. Tabelle «Gesamtwert : Idealwert»; «einfacher Zusammenbau» g = 2 (S. 228) vs. g = 3 (S. 229).

## Gewinde und Schrauben nach Machine World 2.1–2.2 (12.12.2026, Buchpaket P57)
- `zeichnung/gewinde`: neue Karte «Gewindearten und Gewindemasse (MW 2.1)», 13 Aufgaben gw35–gw47 (Schraubenlinie und Steigungswinkel, Bezeichnungen d/d₂/d₃/h₃/P, Gewindemasse nach TB S. 214, Passgrössen, Herstellung spanend/spanlos, Linksgewinde am Fahrradpedal, Gangzahl Tr40×14 (P7), Gewindearten M/Tr/S/Rd/G mit Profilbildern, Rohrgewinde G/R/Rp, Befestigung vs. Bewegung, Sägengewinde, Regel- vs. Feingewinde, Sackloch M24×33/46). 4 Formeln, 6 Begriffe. Bilder `bilder-mw.ts`.
- `maschinen/schrauben`: 10 Aufgaben sv37–sv46 (Kraftverteilung in der Mutter 32/25 %, Aufbau der Schraube und Torx, Schraubenart und Normbezeichnung, Masse ISO 4762, Festigkeitsklassen-Tabelle MW mit Mutter und Beanspruchung, Ringschraube DIN 580, Durchgangsloch/Scheibe/Mutter zur ISO 4014, Innengewinde in Aluguss, Grundsätze richtig/falsch, gerollte Schrauben). 3 Formeln, 2 Karteikarten. Bilder `bilder-mw.ts`.
- Widersprüche (in den Lösungen gezeigt): Mehrgängig NA/MW «Tr48×16 (P8)», FK «Tr 32 x 18 P6», TB «M 16 x Ph 3 P 1,5»; Linksgewinde NA «M10-LH», TB «M 30 LH»; Steigungswinkel MW/FK α, TB φ, FK-Beispiel Tr20×4 mit d statt d₂ gerechnet (3,64° statt 4,05°); MW R_p0,2 ab 8.8, TB S. 220 nennt alles R_e; Einziehschraube (MW, FK) = Kopfschraube.
- Buchtests: `gewinde-buch.test.ts` (Formeln TB S. 214 gegen Tabelle, Gangzahl, Zoll-Steigungen, Flankenwinkel), `schrauben-buch.test.ts` (MW 2.2.10, 2.2.11, 2.2.16, Darstellung S. 22).

## Niet-, Press-, Klebe-, Löt- und Schweissverbindungen nach Machine World 3.1–3.5 (13.12.2026, Buchpaket P59)
- `maschinen/pressverband`: 13 Aufgaben pv33–pv45 in `mw.ts` (Nietsysteme, Kalt-/Warmnietung, Vorlochen und Zugang, Blindniet-Bezeichnung ISO 15973/15974/15977/15978 und Schaftlänge nach NA Tab. 276/2, h = L − x − 1, Abscheren τ_a = F : S nach TB S. 44, Nietverfahren wählen, MW 3.2.1/3.2.4/3.2.8, Kühlmittel −30/−79/−196 °C, Sicherheitszeichen, Längs-/Querpress). Neue Bilder `kaltWarm`, `blindniet`. Daten `BLIND_15977`, `BLIND_LOCH`, `KUEHLMITTEL` in `daten.ts`.
- `maschinen/fuegen`: 11 Aufgaben fg42–fg52 in `mw.ts` (Kleben, Löten, Schweissen nach MW). Neue Bilder `glasScheibe`, `verzug`. V-/I-/X-Naht jetzt mit t und b (TB S. 402).
- `zeichnung/schweissen`: sw22 (MW-Nahtnamen → Sinnbild, X-Naht = DV-Naht), sw23 (Schweissstösse, Bild `stoesse`).
- Buchtests: `pressverband-buch.test.ts` (MW 3.2.1, 3.2.4, 3.2.8, NA Tab. 276/2, TB S. 44), `fuegen-buch.test.ts` (MW 3.3.8, 3.4.4, V-Naht t/b).

## Gestaltungstechnik (13.12.2026, Chat «LW 4 Agenten Gestaltung P59 A5 Optik»)
- Neues Kapitel `zeichnung/gestaltungstechnik` (neu/#/zeichnung/gestaltungstechnik): 48 Aufgaben gt1–gt48 in 8 Lernkarten (Grundregeln, gussgerecht, umformgerecht, dreh-/fräs-/bohrgerecht, Kerbwirkung und Kraftfluss, Maschinenelemente einbauen, schweiss-/klebe-/lötgerecht, montage- und prüfgerecht), 7 Formeln, 13 Karteikarten, 9 Nachschlagen. Prüfungsblock «Gestaltungstechnik» der Teilprüfung 21./22.06.2027.
- Bilder: 38 Motive mit ungünstiger und besserer Variante (`bilder.ts`, `MOTIVE`), A oben, B unten (Handy). Lösungsbild: ✗/✓, orange Schwachstelle, grün gute Lösung. Aufgabenarten «besser + warum» (4 Antworten: Variante × Grund), «Regel verletzt», «Folge», «Massnahme».
- Quellen: FK S. 103 (Gussfehler), 113 (Biegen), 119 (Faserverlauf), 249 (Schweissstelle), 465 (Wellen), 508 (Montage), 538 (Korrosionsschutz), 544 (Kerbwirkung); TB S. 49/50 (β_k, σ_GW), 175 (Formschräge), 277 (r_as), 280 (RWDR); NA S. 224, 226, 238/239, 248, 468; MW S. 77, 85; TopDesign S. 73. Kein Buch hat ein eigenes Kapitel Gestaltungstechnik; allgemeine Regeln als «Gestaltungsregel (eigenes Beispiel)» gekennzeichnet.
- Buchtest `tests/gestaltungstechnik-buch.test.ts`: TB S. 50 235 · 0,88 · 0,88 : 1,8 = 101,1 N/mm², σ_zul = 67,4 N/mm²; β_k Sicherungsring 2,2 … 3,5; Formschräge H 100 mm Maschine 2,5 mm → 1,43°; L_k ≥ 5d.

## GPS-Paket G2 «Eingeschlossene Merkmale» (21.12.2026, Chat «LW A14+A15+N9 (3 Agenten)», Agent 1)
- `zeichnung/geotol` neue Karte «Eingeschlossene Merkmale» (`eingeschlossen.ts`, Bilder `bilderEingeschlossen.ts`): ei1 Ebenheit ⊃ Geradheit (Platte), ei2 Tabelle ergänzen (Tabellenbild, 4 von 6 Zeilen zufällig: Zylinderform, Parallelität, Position, Koaxialität, Einfacher Lauf axial, Gesamtlauf axial), ei3 zusätzliche Ebenheit unter Parallelität nötig oder überflüssig (Werte zufällig grösser/kleiner), ei4 umgekehrt: welche Lauftoleranz an Bund, Bundfläche, Zapfen (Lösungsbild mit 3 Indikatoren), ei5 Position schliesst Rechtwinkligkeit ein, engere ⊥ als zweite Zeile, ei6 Ⓔ begrenzt Geradheit, nicht Koaxialität zum Bund (f = Höchstmass − Zweipunktmass), ei7 Prüfprotokoll mit unmöglicher Zeile f_E > f_P (Knobel), ei8 Fehler finden: überflüssige untere Zeile in 4 Indikatoren. Formel «Ort ⊃ Richtung ⊃ Form».
- Quellen: Guide S. 100 (K0929–K0934), S. 99 (K0927), S. 29 (K0821); NA 2.13.1.4–2.13.1.6 (Anmerkungen). Namen nach NA S. 127: Zylinderform, Einfacher Lauf, Gesamtlauf (Guide-Namen in der Lösung).

## GPS-Paket G3 «Lochbilder und Position» (21.12.2026, Chat «LW A14+A15+N9 (3 Agenten)», Agent 2)
- Neues Kapitel `zeichnung/gps-position` (ID `position`, Route `#/zeichnung/position`), 3 Lernkarten (lesen, zone, gruppe), 11 Formeln, 4 Begriffe (TED, CZ, SZ, SIM), Wissen `pos-lochbild`, `pos-cz-sz-sim`.
- po1 Lochplatte: n× und TED lesen (Sollabstand aus TED-Kette, Zonenform) · po8 Fehler finden (TED mit ±, Mass ohne Rechteck, n× fehlt, ⌀ fehlt; Folge wählen; Indikator im Dialog) · po2 ± gegen Position (Quadrat 2a, Ecke a√2, ⌀ = 2a√2, +57 % Fläche) · po3 umgekehrt: sicheres ± = t : (2√2), Δx > ± aber im Kreis = gut · po4 Messprotokoll (Tabelle, f = 2√(Δx² + Δy²), 3-4-5-Grenzfall, Ecke Ausschuss) · po5 Lagerwand: Position ohne ⌀ mit Orientierungsebenen-Indikator, rechteckige Zone, CZ in der Höhe · po6 Flansch-Lochkreis SZ/CZ zu Bezugsachse A (Radius, Sehne, Drehlage frei) · po9 Indikator nach Funktion zuordnen (A|B|C, CZ|A, SZ|A, CZ ohne Bezug) + Rahmen ausfüllen · po7 Deckel mit SIM (6 Zonen, ohne SIM verschiebbar, Abstand Stift–Schraube) · po10 Position zweier Flächen 0,05 CZ mit TED gegen ±-Mass (L ± t, Parallelität).
- Quellen: Guide S. 42 (K0840), 87 (K0910), 88 (K0911), 101–102 (K0935, K0937, K0939), 120 (K0970), 122–124 (K0972–K0977). Begriffe nach NA S. 127, 132, 134, 138 («theoretisch genaues Mass»). SIM und Orientierungsebenen-Indikator nur im Guide.
- Bilder `gps-position/bilder.ts`: `lochplatte`, `zonenVergleich`, `flansch`, `deckel`, `lagerwand`, `rechteckZone`, `anschlag`, `indikatorTafel`. Bild-Check (5 Startwerte) ohne Funde, Screenshots 390 px angesehen.

## GPS-Pakete G1, G4–G7 (22.12.2026, Chat «LW A16 GPS G1+G4–G7 (5 Agenten)»)
- **G4 Ganze Zeichnung lesen:** Neues Kapitel `zeichnung/gps-zeichnung-lesen` (ID `gpslesen`), gz1–gz8: Lagerflansch, Welle, Konsole (Fläche oder Achse, Art des Masses, ISO 2768-mK, Funktion → Angabe, Fehler finden, Messprotokoll rot, Skizze selbst).
- **Probeklausur GPS (30 P)** (22.12.): Karte `klausur` in `gpslesen`, gpk1–gpk10 über alle GPS-Kapitel (Symbol und Art, Lagerflansch, Massarten, Position ohne ⌀, Ⓜ mit MMVS, Neigungswinkel, Bezugssystem 3-2-1, Lauf aus Messprotokoll, Position einer Bohrung, Richtig/Falsch). Bilder aus den GPS-Kapiteln wiederverwendet.
- **G5 Materialbedingungen:** Neues Kapitel `zeichnung/gps-material` (ID `gpsmaterial`), mx1–mx9: Ⓜ mit MMS/MMVS, Zusatztoleranz, Funktionslehre, Messprotokoll; Zusatz ⌀0 CZ Ⓜ, Ⓡ, Ⓛ, Position ebener Flächen (G3 Rest).
- **G1 Oberfläche:** `zeichnung/oberflaeche` ob22–ob34 (Positionen a–e, Rillenrichtung, Sammelangabe, x/y, 16%-Regel, Verfahren–Ra) und Karte «Alt und neu: ISO 1302 und ISO 21920»; Hinweise «neu» in ob2/4/5/12/15/16, zwei Leerzeichen «Ra  3,2» nach NA S. 88.
- **G6 Richtung und Ort:** Neues Kapitel `zeichnung/gps-richtung-ort` (ID `richtungort`), ro1–ro10: Parallelität, ⊥ zu A/A|B, Neigungswinkel, Profile, Einfacher Lauf/Gesamtlauf, Koaxialität; Namen «Neigungswinkel», «Einfacher Lauf» in der App nach NA.
- **G7 Ringsum und Ebenen-Indikatoren:** Neues Kapitel `zeichnung/gps-ebenen` (ID `ebenen`), eb1–eb11: ringsum/rundherum, SZ/CZ/UF, vier Indikatoren, Linienelemente, UF K ↔ L, Strichpunktlinie, 0,08 über 0,04/200.
- Quellen: GPS-Guide K0794–K0803, K0829, K0884–K0936, K0956–K1005, K1020–K1031; NA S. 73–74, 87–94, 101, 113–121, 126–142; NA 2022 S. 186, 202, 204, 209, 210; TB S. 99–102, 111, 112, 116–119.
- Buchfehler beachtet: Guide s143-1 (LMVS Aussenmass = LMS − t), s143-2 (Bezug ohne Toleranz). Buchtests: `g1-buch`, `g4-buch`, `gps-material-buch`, `g6-buch`, `ebenen-buch`.
- Probeklausuren (22.12., S1): Passungen pak1–pak10 (30 P, TopDesign Kap. 6), Ansichten und Schnitte ank1–ank10 (30 P, Kap. 2–4). Stirnkanten und Schnittpfeile in `ansichten` nach TB S. 74 korrigiert.
- Darstellende Geometrie (22.12., S5): Kapitel `geometrie`, Dateien `kap14`, `kap14b`, `kap15`, `kap15b` (je mit `bilder…`), dg1–dg15 nach TopDesign S. 231–266. Kurven punktweise gerechnet. Buchtests `geometrie14/14b/15/15b-buch`. Name überall «Durchdringungskurve».

## Musterzeichnungen (23.12.2026)
- Kapitel `zeichnung/musterzeichnungen` (Route `#/zeichnung/muster`): 112 Aufgaben nach den Zeichnungsbeispielen im Normen-Auszug 2022 Kap. 8. Eigene Motive und Masse, Buchwerte nur in den Tests.
- Karten: Welle (mzw), Zahnräder und Schneckentrieb (mzr), Vorrichtung (mzb), Einzelteile (mze), Guss (mzg), Schweissgruppe (mzs), Kunststoff und Blech (mzk), Getriebe (mzl).
- Freistich in der ganzen App nach ISO 18388. Belegt durch die Beispiele der Ausgabe 2022 sind nur drei Grössen, die übrigen Zahlen stammen aus dem Tabellenbuch S. 93.
