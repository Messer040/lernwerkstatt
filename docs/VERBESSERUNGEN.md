# Verbesserungsliste

Laufende Liste mit allem, was beim Arbeiten auffällt. Gedacht für kleine Aufgaben zwischendurch.
Regel: Wer etwas bemerkt, trägt es hier ein. Erledigtes wird abgehakt und mit Datum versehen, nicht gelöscht.

Aufwand: S = unter 30 Min., M = eine Sitzung, L = mehrere Sitzungen.

- [x] **Getriebe-Zeichenstil vereinheitlicht** (erledigt 03.12., freigegeben von Elias 02.12.): Neuer Baustein `core/draw/getriebe.ts` (`radSchnitt` mit Kopf-, Teil-, Fusskreis, `lagerX`, `wand`, `welleBalken`, `flussBand`). `uebersetzung/schema` mit Gehäuse, Lagern, Kraftfluss-Band und Schrift 18 px; Schaltgetriebe (Schieberad, Kupplung, kombiniert) mit neuen Rädern. Nach Buchabgleich: Kraftfluss magenta. Neue Kettenaufgaben u28–u31.
- [x] **Kombiniertes Kupplungs-Getriebe: z-Beschriftung nah an den Linien** (S, 03.12., erledigt 03.12.: z₁–z₆ neben die Wellen bzw. weg von den Kreislinien): In `kombiniert()` liegen z₄, z₅, z₆ knapp an den Teilkreis-/Kopflinien (seit die Räder um die Kopfhöhe grösser sind). Abstände um etwa 6 px vergrössern.
- [x] **Getriebe-Sinnbilder mit Buch abgleichen** (S, 03.12., erledigt 03.12.): Verglichen mit den Buchbildern Kupplungs-Getriebe und Getriebeplan (privat `unterlagen/bilder/2026-12-02-schaltgetriebe/`). Angepasst: Lager = kurze Striche parallel zur Welle, Gehäuse = Rechteck, Kraftfluss = magenta Linie mit Pfeil, Kraftflussbild blau. Teilkreis-Striche und Kupplungsscheiben stimmten schon.
- [x] **Kapitel Lager und Führungen** (erledigt 02.12.): Aus den Klausuren 2 «Lager» (Note 5,0, schwächstes Thema) und 3 «Führungen». neu/#/maschinen/lagerarten (21 Aufgaben), neu/#/maschinen/fuehrungen (15 Aufgaben), Wellen w22. Kapitel-ID `lagerarten`, weil `lager` schon in Physik (Lagerkräfte) vergeben ist und `BEGRIFFE`/`ERKL` nach Kapitel-ID gehen.
- [ ] **Lager im Schnitt: Kräfte selbst einzeichnen** (M, 02.12.): In der Prüfung zeichnet man Pfeile ins Lager (Nr. 9). Jetzt nur als Auswahl (la12, la13). Besser: Antwortart «Pfeil setzen» wie `setzen` in der GPS-Werkstatt (radial/axial, gross/klein antippen).
- [ ] **Fest-/Loslager-Bild am Handy klein** (S, 02.12.): `festLosLagerung` ist breit, Teile 1–4 bei 390 px klein. Lupe hilft. Evtl. nur eine Lagerstelle gross zeigen.
- [ ] **Lager-Tabelle Nr. 11: Lesart prüfen** (S, 02.12.): Die Häkchen des Lehrers bei «Rillenkugellager wartungsfrei» sind nicht ganz eindeutig. Annahme: wartungsfrei gilt fürs Rillenkugellager. Elias fragen.
- [ ] **Altes Artifact «Lager & Führungen» abschalten?** (S, 02.12.): Inhalt (Umfangslast, Luft-/Magnetlager, Bezeichnung) teils übernommen. Luft- und Magnetlager, schwimmende Lagerung, Profilschienenführung fehlen noch im neuen Kapitel.
- [x] **Formel ohne Zahlen in jeder Rechenaufgabe** (erledigt 02.12.): Wunsch Elias. Zuoberst im Lösungsweg und als Schritt in der Bild-Erklärung steht «Formel ohne Zahlen: …». Formeln pro Aufgabe in `app/src/faecher/formeln.ts`, sonst aus dem Lösungsweg gezogen (`core/formel.ts`). Test `tests/formeln.test.ts`. Im Rad-Bild (Umfangskraft) steht kein «d : 2» mehr.
- [ ] **Knopfzeile am Handy überlappt** (S, 02.12.): Bei offener Bild-Erklärung überlappen «Tipp 1 von 3» und «Bild-Erklärung schliessen» bei 390 px (z. B. physik/umfang u18). Knöpfe umbrechen lassen oder Text kürzen.
- [ ] **Neue Aufgaben: Formel eintragen** (S, 02.12.): Wer eine Rechenaufgabe ohne reine Formelzeile baut, trägt sie in `faecher/formeln.ts` ein. Sonst schlägt `tests/formeln.test.ts` fehl oder die automatisch gezogene Formel ist ungenau.
- [x] **Bild `reihe`: Beschriftung sitzt auf den Zahnspitzen** (S, 02.12., erledigt 03.12.: Abstand 16 px): In `maschinen/uebersetzung/bilder.ts` steht die Zeile «z_i = …» nur 10 px über dem Kopfkreis. Bei grossen Rädern berührt das «=» die oberste Zahnspitze (u6, u8, u9, u26, u27). Abstand auf etwa 16 px erhöhen und danach alle Aufgaben mit `reihe` als Bild prüfen, damit oben nichts abgeschnitten wird.
- [ ] **Unterrichtsaufnahmen: Tafelfotos fehlen** (S, 02.12.): Die Abschrift vom 02.12. hat sechs unklare Stellen, weil Zahlen und «von dem Rad auf das» ohne Skizze nicht zuzuordnen sind. Elias bitten, zu jeder Aufnahme ein Tafelfoto zu schicken. Liste der unklaren Stellen: privates Repo `notizen/2026-12-02-unterricht-uebersetzung-zwischenrad.md`.
- [ ] **Geotol: Prüfbilder am Handy klein** (S, 30.11.): Die Messuhr-Bilder sind breit (Stativ neben dem Teil). Bei 390 px ist die Notiz unter dem Bild etwa 7 px hoch. Lupe hilft. Besser: Notiz grösser oder Bild schmaler.
- [ ] **Geotol: Rahmen ohne Hinweislinie in den Prüfbildern** (S, 30.11.): Wie in m1–m4 steht der Rahmen frei, das tolerierte Element ist orange. Normgerecht wäre eine Hinweislinie zur Fläche. Prüfen, ob Elias das so lesen kann.
- [ ] **Geotol: Geradheit mit 3 Stellen vereinfacht** (S, 30.11.): t4 nimmt die Spannweite als Geradheitsabweichung. Genau wäre die Zone mit der kleinsten Breite (Minimum-Zone). Später eine Aufgabe «Endpunkte ausrichten» ergänzen.
- [ ] **Alter Trainer Kap. 10: zwei fachliche Fehler** (S, 30.11.): k10g nennt «Neigung» für parallele Bohrungen, k10l b) «Parallelität ⌀» einer Achse zu einer Ebene. Im neuen Kapitel korrigiert. Alter Trainer bleibt unverändert, bis er abgeschaltet wird.
- [ ] **Bilder am Handy: Schrift teils klein** (S, 26.11.): Seit dem Einpassen passt jedes Bild in die Breite. Bei 390 px ist die Schrift im Mittel 10 px, bei 108 von 416 Bildern unter 9 px (breite Bilder, z. B. Getriebearten g1, GPS g22, Beschleunigung b3). Die Lupe hilft. Besser: diese Bilder schmaler oder höher zeichnen.
- [ ] **Drehmoment d11: Bild war rechts abgeschnitten** (S, 26.11.): Inhalt reicht bis x = 703, das Blatt ist 640 breit. Durch das Einpassen jetzt sichtbar. Beim nächsten Umbau Bild ins Blatt legen.
- [x] **Parallelschaltung: Buchaufgaben einbauen** (erledigt 01.12.: Fachkunde Elektrotechnik S. 50–51 als p19–p23, neues Bild `knoten`) (S, 26.11.): Kapitel ist ohne Buchseiten geschrieben. Sobald Elias Seiten zur Parallelschaltung schickt («ergänzen»), als Buchvarianten einbauen.
- [x] **Parallelschaltung: Bild am Handy** (erledigt 26.11.: Bilder werden auf den Inhalt zugeschnitten und passen in die Breite, Antippen öffnet die Lupe) (S, 26.11.): Schaltung ist nach links gerückt, Bauteile sind bei 390 px sichtbar. Rechte Sammelleitung und U-Pfeil sieht man erst nach Wischen (gleiches Problem wie «Bilder am Handy abgeschnitten»).
- [ ] **GPS-Guide: Geometrische Tolerierung ohne Aufgaben** (L, 25.11.): S. 71–125 (Form-, Richtungs-, Orts-, Lauftoleranzen, Modifikatoren, Zusatzangaben, ISO 5458) sind meist Zeichnungen. Der Text-Auszug liefert nur Zonenarten, nicht die Namen und Symbole. Seitenbilder der PDFs ansehen und Kapitel «Geometrische Tolerierung» bauen. Auch ISO 21204 (Übergänge, S. 133–140) fehlt.
- [ ] **GPS-Guide: Unstimmigkeiten im Buch** (S, 25.11.): (1) Winkel-Beispiel SQ = 0,25879° passt zur Standardabweichung mit n im Nenner. Beim linearen Beispiel (SQ = 0,0766 mm) und in der Formel steht n − 1. (2) Winkel-Beispiel «Median, gerade Anzahl» nennt 30,115°, die Tabelle zeigt 9 Werte (bei 9 Werten ist der Median 29,98°). (3) Winkel-Beispiel SR rechnet im Text 30,25° − 29,98°, das Ergebnis 0,88° stimmt nur mit 30,43° − 29,55°. Elias beim Lehrer nachfragen oder in der Erklärung hinweisen.
- [ ] **Begriffe Guide gegen Kurs** (S, 25.11.): Der Guide nennt die Linie vom Toleranzindikator zum Element «Hinweislinie», der Kurs sagt «Bezugspfeil». Der Guide schreibt «Zylindrizität», der Kurs «Zylinderform». Elias fragen, welche Schreibweise im Test gilt. Skill `lehrmittel-formulierungen` ist ergänzt (Vorschlag).
- [ ] **SQ rechnen** (S, 25.11.): Standardabweichung als Zahlenaufgabe fehlt, weil die Anzeige-Prüfung im Test bei Resultaten wie 0,0766 nicht passt. Messwerte in µm oder eigene `tol` je Aufgabe prüfen.
- [x] **Test: Fehlwert-Prüfung nutzt jetzt `tol` der Aufgabe** (25.11.): `tests/aufgaben.test.ts` verglich mit der Standard-Toleranz, auch wenn eine Frage eine eigene hat.
- [ ] **Wissensspeicher für alle Fächer** (M, 25.11.): Seite «Nachschlagen» gibt es nur für `zeichnung`. Für Physik, Maschinen und Elektro die Formelkarten und Lehrerhinweise in `wissen.ts` übernehmen (Format siehe ARCHITEKTUR).
- [ ] **Wissen: Bilder anzeigen** (S, 25.11.): Feld `bild` (z. B. `hierarchie`) steht im Eintrag, die Seite zeigt es noch nicht. Bildfunktion pro Name abbilden und einbinden.
- [ ] **Buchbeispiel Allgemeintoleranzen prüfen** (S, 25.11.): Im Guide steht beim Grundsatz der allgemeinen Spezifikation, dass für 66 mm, 16,5 mm und 33 mm ISO 13920 (Klasse B) gilt, nicht ISO 2768 (Klasse m). Grund laut Regel: die tolerantere gilt. Ob 13920-B hier wirklich toleranter ist, ist nicht nachgerechnet. Mit den Tabellen prüfen, dann als Rechenaufgabe einbauen.
- [ ] **GPS: ISO 14405-1 Seiten 17 ff.** (M, 25.11.): Elias hat bisher nur die Übersicht (S. 16). Einzelne Modifikatoren (LP, GG, CC …) mit Bild folgen, sobald die Seiten da sind. Ebenso ISO 14405-2 und -3, 5459, 1101.
- [ ] **GPS-Kapitel: mehr Bildaufgaben** (M, 25.11.): Das Kapitel hat nur 2 Bildaufgaben. Zeichnung mit Hüllbedingung, Prüfung mit Messschieber und Lehrring (Dualität) zeichnen.

- [x] **GPS-Werkstatt Stufe 2: Pfeil und Bezug setzen** (M, 30.11., erledigt 30.11.): Antwortart `setzen`, Orte im Bild antippen, 6 Aufgaben s1–s6. Nachtrag 30.11.: s7 gemeinsamer Bezug A-B (zwei Dreiecke), s8/s9 Rahmen ausfüllen und setzen in einer Aufgabe.
- [ ] **Rahmen-Dialog: Modifikatoren beim Bezug** (S, 30.11.): (M) und (L) wirken nur hinter dem Toleranzwert. Bezug mit (M), z. B. «A (M)», geht noch nicht. Erst bauen, wenn eine Aufgabe es braucht.
- [ ] **Rahmen-Dialog: Symbolname am Handy** (S, 30.11.): Der Name einer Kachel erscheint nur beim Darüberfahren mit der Maus. Am Handy sieht Elias nur das Bild. Überlegen, ob der Name nach dem Antippen kurz eingeblendet werden soll (verrät aber nichts, nur Lernhilfe).
- [ ] **Bild w15 Position: Schrift klein** (S, 30.11.): Breites Bild mit TED-Kästchen, ⌀12 und Rahmen. Am Handy wirkt der Rahmen in der Lösung klein. Rahmen grösser oder Teil schmaler zeichnen.
- [x] **Alte Rahmen-Aufgaben k10h–k10w** (erledigt 30.11.: beim Umzug von Kap. 10 weggelassen) (S, 30.11.): Sind jetzt als w1–w15 im neuen Format. Beim Umzug des Kapitels «Form und Lage» nicht doppelt übernehmen.

- [x] **Kombi-Aufgaben: Platzhalter nach dem Lösen füllen** (S, 30.11., erledigt 30.11. mit `fertig` im Setzen-Ask): Bei s8/s9 bleibt im Setzen-Bild der gestrichelte Rahmen «?» stehen, auch wenn alles richtig ist. Schöner: dann den ausgefüllten Rahmen zeigen.
- [x] **Breite Teile im Setzen-Bild klein** (S, 30.11., erledigt 30.11.: Welle w13/s7 kürzer gezeichnet): s7 (Welle mit zwei Lagersitzen) ist am Handy klein, Masszahlen ⌀20 kaum lesbar. Teil kürzer zeichnen oder Schrift grösser.

- [ ] **Bezüge: bewegliche Bezugsstellen und [CF] nur im Wissen** (S, 30.11.): Guide S. 68–69 zeigt bewegliche Bezugsstellen (Modifikator mit Bewegungsrichtung) und das berührende Geometrieelement [CF]. Bisher nur Wissenseintrag, keine Bildaufgabe. Zeichenbaustein für den Modifikator fehlt.
- [ ] **Setzen ohne Pfeil** (S, 30.11.): `setzen` verlangt immer einen Pfeil. Für reine «Bezugsdreieck setzen»-Aufgaben (z. B. nur A, B, C an ein Teil) `pfeilOrte` optional machen (UI, `pruefeSetzen`, Test).
- [ ] **Bezüge b1: Bild am Handy klein** (S, 30.11.): Teil auf dem Messtisch ist breit und niedrig, die Nummern sind bei 390 px klein. Teil schmaler und höher zeichnen.
- [ ] **Bezugsstellen: Kreis-Schrift klein** (S, 30.11.): «12×12» im Bezugsstellenrahmen hat 11 px. Kreis etwas grösser zeichnen.
- [ ] **Bezugsbuchstaben: welche sind verboten?** (S, 30.11.): Nicht eingebaut, weil die Regel nicht sicher belegt ist (Guide sagt nichts). Elias fragen, ob die Schule eine Regel lehrt (z. B. I, O, Q, X meiden).
- [x] **Kapitel Bezüge und Bezugssysteme** (erledigt 30.11.): neu/#/zeichnung/bezuege, 20 Aufgaben b1–b20.

## Wichtig

- [ ] **Relais: Buchwerte beim ersten Aufruf gehen verloren** (S, 02.12.): `erst()` liefert die Buchwerte nur beim ersten `gen()`. Die Vorschaubilder unter «Weitere Aufgaben» rufen `gen()` schon vorher auf. Darum zeigt re8 beim Öffnen oft Zufallswerte statt 48 V / 29 mA / 22 mA. Betrifft wohl alle Kapitel mit `erst`/`buch`. Lösung: Vorschau mit eigenem Aufruf, der den Zähler nicht verbraucht.
- [ ] **Relais: Klemmen und Symbole mit Elias abgleichen** (S, 02.12.): Kapitel nutzt Schliesser 13–14, Öffner 11–12, Spule A1–A2 und den Öffner mit Haken. Fragen, ob die Schule dieselbe Darstellung lehrt.
- [ ] **Relais: Bild `aufbau` Magnetfeld** (S, 02.12.): Die gestrichelte Feldlinie oben läuft durch den Anker. Schöner: Feldlinien durch Kern, Joch und Anker als geschlossene Schleife.
- [ ] **Relais: Wechsler und Zeitrelais fehlen** (M, 02.12.): Nur Schliesser und Öffner. Wechsler (11–12–14), Wischkontakt, ansprech-/abfallverzögerte Relais erst bauen, wenn das Buch sie bringt.

- [ ] **Festigkeit: Prismenführung und Abscherung mit Buch prüfen** (S, 02.12.): f15 rechnet F_N = F : (2 · sin(α : 2)) (physikalisch richtig, aber nicht aus Elias' Unterlagen). Abscherung f18–f22 ohne Buchseiten geschrieben, τ_a zul steht im Aufgabentext. Falls die Schule anders rechnet (z. B. nur F : 2 bei 90°), angleichen. Buchseiten zu Abscherung erbitten («ergänzen»).
- [ ] **Festigkeit: breite Bilder `bolzen`** (S, 02.12.): Kräfte laufen fast über das ganze Blatt. Am Handy ist die Schrift dort nur etwa 10 px. Pfeile kürzer zeichnen.
- [ ] **Bild-Erklärung im Prüfungsstil für alle Kapitel** (L, 02.12., Elias: «muss wirklich sehr ausgebaut sein, Schritt für Schritt wie an Prüfungen»): Vorbild `elektro/grundgroessen` (Gegeben/Gesucht → Formel → Umstellen → Einsetzen mit Einheiten → Resultat → Kontrolle, Bild baut sich mit auf). Ältere Kapitel mit Standard-Erklärung nach und nach umbauen. Bei neuen Kapiteln Pflicht.
- [ ] **Schrift in alten Bildern zu klein für den Stepper** (M, 02.12.): Viele Kapitel zeichnen mit 12–14 px. Nach dem Zuschneiden am Handy oft nur 7–9 px. Neue Bilder mit 15–21 px zeichnen (wie Grundgrössen), alte schrittweise anheben.
- [ ] **Grundgrössen: ρ Aluminium prüfen** (S, 02.12.): Kapitel rechnet mit ρ_Al = 0,028 und ρ_Konstantan = 0,49 Ω · mm²/m (steht im Aufgabentext). Mit Elias' Tabellenbuch vergleichen (je nach Buch 0,0278 bis 0,0286).

- [ ] **Knobelaufgaben: Dichten mit Tabellenbuch abgleichen** (S, 02.12.): Stahl 7,85, Grauguss 7,25, Alu 2,7, Messing 8,5, Kupfer 8,9, Beton 2,4 kg/dm³ (stehen jeweils im Aufgabentext). Elias' Tabellenbuch prüfen.
- [ ] **Knobelaufgaben auch in Zeichnung, Maschinen, Elektro, Werkstoff** (M, 02.12.): Bisher nur Physik (30). Idee: Passungen + Temperatur (Schrumpfen), Zahnrad + Masse, Widerstand + Drahtlänge und Querschnitt.
- [ ] **Knobel-Chip am Handy versteckt** (S, 02.12.): Der Chip «● Knobel» steht am Ende der Stufen-Zeile und ist erst nach Wischen sichtbar. Eigene Zeile oder nach vorne.
- [ ] **Wellen und Achsen: mit Buch 4.1 abgleichen** (S, 02.12.): Kerben-Reihenfolge, Zapfennamen (Laufzapfen/Ruhezapfen) und Beispiele aus dem alten Artifact übernommen. Mit Elias' Buch prüfen. Buchaufgaben 4.1.1–4.1.8 noch nicht einzeln als Aufgaben.
- [ ] **Wellen: Hohlwellen-Rechnung vereinfacht** (S, 02.12.): Festigkeit ~ (D⁴ − d⁴) : D ist eine Proportion, kein Buchwert. Falls die Schule mit W = π · D³ : 32 rechnet, Formel angleichen.
- [ ] **Wellgetriebe: Begriffe der Schule prüfen** (S, 02.12.): Die App sagt Wellengenerator, Flexspline, Circular Spline (Herstellerbegriffe). Elias fragen, ob das Buch andere Wörter nutzt (z. B. «Spannungswellengetriebe»). Herkunft des Bilds unbekannt.
- [ ] **Karteikarten: Fachwörter mit Büchern abgleichen und ausbauen** (M, 02.12.): `faecher/begriffe.ts` hat 2–13 Fachwörter pro Kapitel, in eigenen Worten nach Skill lehrmittel-formulierungen. Wenig bei Ketten, Knobel, Masche, GPS vertieft. Neue Begriffe aus Unterlagen («ergänzen») immer auch hier eintragen.
- [ ] **Karteikarten pro Fach** (S, 02.12.): Idee: alle Karten eines Fachs gemischt (z. B. vor einer Prüfung).

- [ ] **Tafel 02.12.: Buchstaben bei tan α** (S, 02.12.): An der Tafel steht «tan α = A : G = 1200 mm : 1600 mm». Die Zahlen sind Gegenkathete : Ankathete (G : A). Die Buchstaben scheinen vertauscht. Elias fragen, ob der Lehrer es so meint. In der App steht tan α = Höhe : halber Abstand.
- [ ] **Kräftemassstab: N/cm (Tafel) oder N/mm (App)?** (S, 02.12.): Der Lehrer schreibt M_F in N/cm (50 N ≙ 1 cm) und M_z für Längen. Die App nennt den Kräftemassstab M_k in N/mm (Kapitel Kräfte addieren, a6/a17). Vereinheitlichen auf die Schreibweise des Lehrers?
- [ ] **Schreibweise des Lehrers überall** (M, 02.12.): Lehrer schreibt ΣM↻ = ΣM↺, ↑F = ↓F, Hebelarme l_A, l_1, l_G ab dem Drehpunkt, beim Drehmoment r und r'. Die App nutzt ΣM_l = ΣM_r und l. In Lösungen und Erklärungen schrittweise angleichen (zuerst Lagerkräfte und Drehmoment).

- [ ] **Bild-Erklärung: 114 Aufgaben ohne Bild** (L, 02.12., Elias: «jede einzelne Aufgabe»): Diese Aufgaben haben kein `draw`, die Erklärung ist nur Text. Je Kapitel eigene Bilder zeichnen: zeichnung/gps2 (41), zeichnung/gps (22), werkstoff/korrosion (13), werkstoff/beanspruchung (9), zeichnung/werkstatt (9), werkstoff/vergueten (7), werkstoff/haerten (6), zeichnung/bezuege (4; b3/b4/b19 haben das Bild im Setzen-Feld), elektro/masche (2), physik/biegen (1). Reihenfolge mit Elias abmachen.
- [ ] **Bild-Erklärung: eigene Schritte für alle Kapitel** (L, 02.12., Elias: «komplett wie der alte»): Seit 02.12. baut sich jedes Bauteilbild automatisch in Schichten auf (`core/draw/schichten.ts`: Bauteil → Masse → Kräfte → Resultierende → Momente → Energie, erkannt an den festen Farben), danach folgt der Lösungsweg. Echte aufbauende Bilder (wie alter Trainer) bisher nur bei Kräfte addieren (a1–a8, a10, a12–a15, a17) und Kräfte zerlegen (z1–z7, z11, z16, z19, z22). Reihenfolge: An der Wand (alt w1–w6), Lagerkräfte (alt momentFrames für l*, b*, c*, lv*), Drehmoment (dbx, db*, dv*), Umfangskraft, Reibung, Arbeit, Leistung (p1–p6), Einfache Maschinen (e1–e8), Knobel (x1–x4), Bewegungen (g7, Kreis), Ketten, dann Zeichnung/Elektro/Werkstoff. Pro Sitzung 1–2 Kapitel.
- [ ] **Bild-Erklärung Kräfte: Rest** (M, 02.12.): Noch Standard-Erklärung bei a9, a11, a16 (Hubseil: Bild mit Winkel-Stufen fehlt), z8–z10, z12–z15, z17, z18, z20, z21. Stufenbilder für Keil, Kniehebel, V-Führung, Schrägstirnrad, Lampe, Reck bauen.
- [x] **Stepper-Bilder nicht zugeschnitten** (erledigt 02.12.: gemeinsamer Rahmen aller Schrittbilder, gilt für alle Kapitel; Lupe im Stepper fehlt noch) (S, 02.12.): Bilder in der Bild-Erklärung laufen nicht durch `einpassen()`, sonst springt der Ausschnitt von Schritt zu Schritt. Idee: Rahmen aus dem letzten Schritt berechnen und für alle Schritte setzen. Dann auch Lupe ermöglichen.

- [ ] **Passungen: ISO-Tabellenwerte prüfen** (S, 01.12.): Die Abmasse in `passungen/aufgaben.ts` (H6–H8, f7, g6, h6, k6, n6, p6, r6 für 18–30 und 30–50 mm, IT6–IT8) sind aus ISO 286-2 nach bestem Wissen eingetragen, nicht aus Elias' Tabellenbuch. Mit dem Kap.-09-PDF «Masstoleranzen» (19 S., siehe STAND_zeichnung) im privaten Repo oder dem Tabellenbuch vergleichen.
- [ ] **Passungen: mehr Nennmassbereiche** (S, 01.12.): Nur 18–30 und 30–50 mm. Bereiche 10–18 und 50–80 ergänzen, sobald die Tabellenseite da ist.
- [ ] **Passungen: Passungssystem und Rachenlehre als Bild** (S, 01.12.): Grenzrachenlehre ist nur als Frage drin, ohne Bild. Ebenso fehlt ein Bild «Einheitsbohrung gegen Einheitswelle».
- [ ] **Passungen: Begriffe mit Buch abgleichen** (S, 01.12.): Im Kapitel stehen «Übermasspassung», «Toleranzgrad», «Grundabmass», «Höchstmass/Mindestmass». Elias fragen, ob die Schule «Presspassung», «Qualität», «Grösstmass/Kleinstmass» sagt.
- [ ] **Zahlenanzeige: feste Stellen** (S, 01.12.): `fmt()` streicht Endnullen (24,1 statt 24,10). Bei Abmassen verlangt ISO 129-1 gleich viele Stellen. Im Kapitel Passungen gelöst mit eigenem `fx()`. Prüfen, ob andere Kapitel (Bemassung, GPS) das auch brauchen.

- [ ] **Werkstoff: Vergütungsschaubild nur linear** (S, 01.12.): Die Kurven R_m, R_e, A sind vereinfacht als Geraden zwischen 450 °C und 700 °C, Werte grob aus dem Buchbild. Für C45E ist R_e bei 550 °C ≈ 390 statt ≈ 400 N/mm². Später mit Tabellenbuch-Werten genauer machen (Elias fragen, welches Tabellenbuch).
- [ ] **Werkstoff: Linie GS aus Stützpunkten** (S, 01.12.): Härtetemperatur = GS + 40 °C mit eigenen Stützpunkten (z. B. 0,45 % C → 815 °C). Toleranz in h9 ist ± 3 %. Mit Tabellenbuch vergleichen (C45: 820–860 °C).
- [ ] **Werkstoff: weitere Kapitel** (M, 01.12.): Fe-C-Diagramm (alter Eisen-Kohlenstoff-Trainer umziehen), Werkstoffbezeichnungen, Härteprüfung (HRC, HB, HV), Festigkeitslehre als Repetition.
- [ ] **Buchseite Härteverzug: zweimal «Phase 1»** (S, 01.12.): Im Buch heisst der zweite Absatz auch «Phase 1». Gemeint ist Phase 2. In h17 erwähnt.

- [x] **Test r2 (Reihenschaltung) schlug manchmal fehl** (erledigt 25.11.): Die angezeigte Lösung für I war auf 2 Stellen gerundet. Jetzt tol 0,03 für I.
- [ ] **Probeprüfung Maschinentechnik** (M, 25.11.): Bilder aus `getriebearten/bilder.ts` und `zahnrad/bilder.ts` wiederverwenden (siehe ARCHITEKTUR «Wiederverwendbare Bilder»).
- [x] **Zahnräder: Übersetzung und Getriebe** (erledigt 25.11.): Kapitel neu/#/maschinen/uebersetzung, 21 Aufgaben.
- [x] **Bilder am Handy abgeschnitten** (erledigt 26.11.: `einpassen()` schneidet jedes Bild auf den Inhalt zu, kein `min-width` mehr, Antippen öffnet die Lupe. Vorher mussten alle 416 Bilder bei 390 px gewischt werden, jetzt keines) (S, 25.11.): `.blatt .bild svg` hat `min-width: 520px`, bei 390 px Breite ist rechts ein Teil nur mit Wischen sichtbar. Beschriftungen rechts (z. B. n_ab, Seiltrommel im Getriebeschema, d_a/d/d_f beim Zahnrad) sieht Elias zuerst nicht. Hinweis «wischen» zeigen oder Bilder schmaler zeichnen.
- [ ] **Übersetzung: Kegelrad und Schnecke** (M, 25.11.): Schnecke i = z_2 : Gangzahl, Kegelrad und Kettentrieb fehlen noch. Getriebeschema `schema` kann nur Stirnräder.
- [ ] **Übersetzung: Buchaufgaben einbauen** (S, 25.11.): Kapitel ist ohne Buchseiten geschrieben. Sobald Elias Aufgaben zur Übersetzung schickt («ergänzen»), als Buchvarianten einbauen.
- [ ] **GPS-Werkstatt als eigener Teil** (L, 24.11., Wunsch Elias; Stufe 1–3 erledigt 30.11.: neu/#/zeichnung/werkstatt, Dialog wie SolidWorks w1–w15, Pfeil und Bezug setzen s1–s9; Stufe 4 «Rahmen lesen» l1–l6 erledigt 30.11.; Stufe 5 «Fehler finden» f1–f8 erledigt 30.11.; Stufe 6 «Prüfen mit der Messuhr» m1–m4 erledigt 30.11. (neue Bausteine messtisch, prisma, messuhr in gps-werkstatt/bilder.ts); Stufe 7 Baukasten z1/z2 erledigt 30.11. (Zufall aus 10 Grundteilen, Wert, Buchstabe, Fehlerart). Ausbau später: neue Teilformen, Lesen und Setzen im Baukasten): Die Aufgaben «Rahmen aus Text» und «Rahmen setzen» zu einem eigenen Werkzeug im neuen Format ausbauen. Stufen: 1 Rahmen aus Text (Symbole antippen statt Listen), 2 Pfeil setzen, 3 Bezug setzen, 4 Rahmen lesen (umgekehrt), 5 Fehler finden, 6 Prüfen mit Messuhr, 7 Baukasten mit Zufallsteilen. Erster Test im alten Trainer: k10s–k10w (25.11.).
- [ ] **Rahmen setzen: Masspfeil durch Bezugsdreieck ersetzen** (S, 25.11.): Bei k10v sitzt das Dreieck auf dem Masspfeil der Masslinie 80, der Pfeil bleibt aber gezeichnet. Beim Ersetzen den Masspfeil ausblenden.
- [ ] **Rahmen setzen: Antipp-Punkte am Handy klein** (S, 25.11.): Die Zeichnung ist am Handy schmal, die Punkte sind gut 1 cm gross. Zoom oder grössere Zeichnung prüfen.
- [x] **Messuhr-Zeichnungen überarbeiten (Form und Lage)** (erledigt 30.11. beim Umzug nach neu/#/zeichnung/geotol: Messtisch mit «Bezug A», gefüllte Teile, eine Uhr pro Bild mit passendem Zeiger, liegende Uhr für Rechtwinkligkeit, Leiste auf zwei Auflagen statt Messschiene; der alte Trainer bleibt unverändert) (M, 24.11., Kontrolle nach Hinweis von Elias): Betrifft k10c, k10d, k10e, k10m, k10n. Fehler: 1. Bezug A und Messtisch fehlen (k10c, k10e, k10m, k10n). 2. Teile sind nur Linien oder leere Rechtecke, ohne Material (k10e Z-Profil, k10d Leisten). 3. Zeiger stehen bei allen Uhren gleich, egal welcher Wert angezeigt wird. 4. k10m: Text sagt «eine Messuhr wandert», Bild zeigt zwei Uhren. 5. k10d: unklar, was Leiste und was Messschiene ist, Taster ragen in die Leiste. Lösung: Hilfsfunktion `messuhr(...)` (gibt es seit 30.11. in `gps-werkstatt/bilder.ts`, beim Umzug von Kap. 10 nutzen) mit Messtisch, Bezug A, gefülltem Teil, Taster bis zur Fläche, Zeiger passend zum Wert.
- [x] **Messuhr-Bilder: Taster ragt in die Leiste** (erledigt 30.11. im neuen Kapitel geotol: Taster endet auf der Fläche, Werte in einer Tabelle) (S, 24.11.): Bei Geradheit (k10d) und Parallelität zeigt der Taster von oben, ragt aber 2 Einheiten in die Leiste hinein. Taster bis zur Oberkante zeichnen. Ausserdem stehen die Werte der nächsten Zeile sehr nah an der Leiste darüber.
- [x] Messuhr bei Rechtwinkligkeit zeigte nach unten statt waagerecht an die Fläche (24.11., Elias bemerkt): behoben, k10c und Aufgabe «Kollege».
- [ ] **Zeichnungstechnik: Antworten abwechslungsreicher machen, für alle Fragen** (L, 24.11.): Test gemacht bei Aufgabe me2 «Muttern und Scheiben» (24.11., Elias prüft). Standard für alle ca. 197 Fragen: 1. Anzahl Antworten je nach Frage (3 bis 5), nicht immer 3. 2. Falsche Antworten sind Fachwörter, die der richtigen Antwort nah sind: gleiche Familie (andere Mutter, andere Sicherung) oder ähnlich klingend (Nutmutter, Nutenstein, Schlitzmutter, Kronenmutter). Keine offensichtlich fremden Teile wie Kegelstift bei einer Mutterfrage (zu leicht, Elias 24.11.). Nicht immer die gleichen Wörter. 3. Die richtige Antwort steht an wechselnden Stellen. Heute steht sie fast überall an erster Stelle (`a:0`). 4. Keine Normnummern in den Antworten (nur in der Erklärung), nie erfundene Nummern, Antworten gleich lang (siehe CLAUDE.md «Regel für Antworten»). 5. Aufpassen: Keine falsche Antwort darf auch richtig sein (z. B. Sicherungsring DIN 471 beim Wälzlager). Vorgehen: ein Kapitel pro Sitzung. Reihenfolge: Maschinenelemente (7 Aufgaben), Bemassung, Masstoleranzen, Form und Lage, Oberfläche, Zeichnungen.
- [ ] **Zeichnungstechnik: Bild zur Frage («Bild zeigen»)** (M, 24.11.): Pro Frage ein Knopf, der eine kleine Zeichnung zum Problem zeigt. Das Bild bleibt nach der Antwort stehen. Mechanismus: Feld `fig` pro Frage (S). Dann Kapitel für Kapitel Bilder zeichnen, zuerst Bemassung. Beispiele von Elias: «Steigende Bemassung erkennt man an …» (Kreis am Ursprung, Masszahlen an den Masshilfslinien) und «Fase 30° statt 45°: Wie bemassen?» (Länge und Winkel getrennt, im Vergleich zu 2 × 45°). Reine Wissensfragen brauchen kein Bild.
- [ ] **Zeichnungstechnik: Erklärung zur gewählten falschen Antwort** (M, 24.11.): Die Sofort-Rückmeldung zeigt die Erklärung zur richtigen Antwort. Besser: pro falsche Option ein eigener Satz «Warum nicht?». Braucht neue Daten (`whyNot`) in den Fragen.
- [ ] **Zeichnungstechnik: Sofort-Rückmeldung auch bei Mehrfach- und Zahlenfragen** (S, 24.11.): Bisher nur bei Fragen mit einer Antwort.
- [ ] **Bruchdarstellung für lange Bilder** (M, Wunsch 19.11.): Lange Teile nach ISO 128 mit Bruchlinie verkürzt zeichnen, Masslinie durchgehend, Mass = wahre Länge (ISO 129). Damit passen Bilder aufs Handy. Baustein in `core/draw/svg.ts`, Regel in `docs/UMZUG.md`.
- [ ] **Formel-Check beim Prüfen** (M, Wunsch 20.11.): Jede Aufgabe listet ihre nötigen Formeln. Nach «Antwort prüfen» anzeigen. Ins Task-Format und als Pflicht in `docs/UMZUG.md`.
- [ ] **Prüfungsnah mischen** (M, Wunsch 20.11.): Wie BBZ-Prüfungen: mit Bild, Strichskizze, reiner Text, Auswahl a–e, Punkte (2 P / 4 P). Vorlagen: privates Repo `unterlagen/bilder/2026-11-20-pruefungen/`.
- [ ] **Drehmoment: Aufgaben vom BBZ-Blatt** (M, 20.11.): Riemenscheibe, Knebel, Pronyscher Zaum, Zahnradtrieb (Moment am grossen Rad = F · r₂), Kragträger mit zwei Kräften. Fehlerwerte: M : r₂ statt F · r₂, mm statt m.

- [ ] **Tür- und Leiterbild nicht massstäblich** (S, 20.11.): Die Tür ist im Bild mindestens 230 px breit, damit die Beschriftungen Platz haben. Leiter: Werte stehen im Infoblock oben links, am Pfeil nur das Symbol. Beim Baustein «Wand» (`boden` mit 30 px) einen eigenen Baustein `wand()` in `core/draw/svg.ts` anlegen, wenn weitere Kapitel (Lagerkräfte, Kettenaufgaben) Wandbilder brauchen.
- [ ] **Kraftpfeil-Beschriftung** (S, 20.11.): Pfeilspitzen sind etwa 16 px breit. Beschriftung neben senkrechten Pfeilen mindestens 16 px versetzen, sonst überlappt die Spitze die Schrift. Im Baustein `kraft` als Parameter abfangen.

- [x] **Bilder am Handy** (M, neu) (erledigt 26.11.: Bilder werden auf den Inhalt zugeschnitten und passen in die Breite, Antippen öffnet die Lupe): Die SVGs haben 520 px Mindestbreite, am Handy muss man seitlich wischen. Möglichkeiten: grössere Schrift im Bild bei schmalem Bildschirm, Hochformat-Varianten oder Zoom per Antippen.
- [ ] **Physik umziehen** (L, neu): ~~An der Wand~~ (erledigt 20.11.), Beschleunigung, ~~Lagerkräfte~~ (erledigt 21.11.), ~~Kettenaufgaben~~ (erledigt 22.11.), ~~Umfangskraft~~, ~~Reibung~~ (erledigt 24.11.), ~~Arbeit, Energie~~ (erledigt 24.11.), ~~Leistung~~ (erledigt 24.11.), ~~Einfache Maschinen~~ (erledigt 24.11.), ~~Beschleunigung~~ (erledigt 24.11.), ~~Bewegungen~~ (erledigt 24.11.), ~~Biegen~~ (erledigt 24.11.), ~~Knobel~~ (erledigt 25.11.), Einheiten. Pro Kapitel Fehlerwerte und 3 Tipps ergänzen.
- [ ] **Labor «Wann rutscht die Kiste?»** (M, 24.11.): Der alte Trainer hat im Tab Reibung einen Schieberegler-Versuch (Zugkraft, F_N, μ₀). Im neuen Format gibt es noch keinen Laborbaustein. Erst bauen, wenn mehrere Kapitel Labore brauchen (auch Hebel, Flaschenzug).
- [ ] **Labor «Energie wandelt sich um»** (M, 24.11.): Der alte Trainer hat im Tab Arbeit einen Schieberegler-Versuch (Kugel fällt, W_pot und W_kin als Balken). Fehlt im neuen Format, wie das Reibungs-Labor.
- [ ] **Feder-Bild: Kraft-Weg-Diagramm nur schematisch** (S, 24.11.): Das Dreieck zeigt immer dieselbe Form und nicht die Werte der Aufgabe. Achsen mit F_max und s beschriften.
- [ ] **Ct-Preisfrage ca1** (S, 24.11.): Die Rappen-Frage ergab Werte unter 1 Rp. (Anzeige mit 2 Stellen zu ungenau). Ersetzt durch «Wie oft Treppe steigen für 1 Fr.». Bei kleinen Resultaten künftig so umformulieren.
- [ ] **F_R doppelt belegt** (S, 24.11.): F_R heisst im Kapitel Reibung Reibungskraft, in Kräfte addieren Resultierende (R). Im Buch abgleichen und einheitlich benennen.
- [ ] **Labor «Gleiche Arbeit, andere Zeit»** (M, 24.11.): Der alte Tab Leistung hat Schieberegler für Hubzeit und η mit Leistungsfluss. Fehlt im neuen Format, wie die anderen Labore.
- [x] (02.12.) **Bild-Erklärung (Stepper) fehlt im neuen Format** (M, 24.11.): Der alte Trainer hat für p1–p6 Schritt-für-Schritt-Erklärungen (EK). Im neuen Format gibt es keinen Stepper-Baustein.
- [ ] **Doppelte Grundaufgaben Elektro** (S, 24.11.): Kapitel Masche hat noch e1–e3 zur Reihenschaltung. Jetzt gibt es ein eigenes Kapitel. Prüfen, ob e1–e3 dort bleiben oder ins Kapitel Reihenschaltung wandern.
- [ ] **Buchwerte-Helfer in den Kern** (S, 24.11.): `buch(b, zufall)` in `elektro/reihenschaltung/aufgaben.ts` liefert beim ersten Mal die Buchwerte. Nach `core/` verschieben und auch in Masche nutzen.
- [ ] **Labor «Goldene Regel am Flaschenzug»** (M, 24.11.): Der alte Trainer hat Schieberegler für n und m (Kraft sinkt, Seilweg wächst, Arbeit bleibt). Fehlt im neuen Format, wie die anderen Labore.
- [ ] **Bild-Erklärung Einfache Maschinen fehlt** (M, 24.11.): Im alten Trainer gab es Schritte für alle Aufgaben (EK). Neu nur Tipps und Lösungen.
- [ ] **Spindelpresse: Beschriftung F_2 nahe am Pfosten** (S, 24.11.): Bei langem Text («F_2 = 12 kN») endet die Schrift am rechten Pfosten. Pfeil weiter links setzen oder Text kleiner.
- [ ] **Scheren-Wagenheber nicht massstäblich** (S, 24.11.): Rhombus mit Faktor 0,45 gezeichnet, damit Beschriftungen Platz haben.
- [ ] **Buchwerte-Helfer `buch` doppelt** (S, 24.11.): Jetzt auch in `einfache-maschinen/aufgaben.ts`. Nach `core/zahl.ts` verschieben (siehe Punkt «Buchwerte-Helfer in den Kern»).
- [ ] **Zeichnungstechnik umziehen** (L, neu): Kap. 7, 9, ~~10~~ (erledigt 30.11.: geotol), 11, 12, FL, ME ins neue Format.
- [ ] **Prüfungssimulation über mehrere Kapitel** (M, neu): 15–20 gemischte Aufgaben, Zeitlimit, keine Tipps, Note und Auswertung pro Kapitel.

- [ ] **Elektrotechnik: weitere Kapitel** (L, 24.11.): ~~Reihenschaltung~~ (erledigt 24.11.), Parallelschaltung, gemischte Schaltungen, Spannungsteiler, elektrische Leistung. Das Kapitel `elektro/masche` ist der Anfang (Fach `elektro`).
- [ ] **Elektrotechnik: Labor «Quelle umpolen»** (M, 24.11.): Schieberegler für U02 und R3 mit Schalter gleich/entgegengesetzt, Strompfeil wird dicker oder dünner. Der Prototyp lag als Chat-Grafik vor. Braucht den Laborbaustein (siehe Labor Reibung).
- [ ] **Elektrotechnik: Pfeilrichtung im Buch abgleichen** (S, 24.11.): Im Bild zeigt der blaue Pfeil die Antriebsrichtung der Quelle (Strom raus am Pluspol). Prüfen, ob das Buch den Pfeil gleich zeichnet, und im Zweifel anpassen.
- [ ] **Elektrotechnik: Begriff «Teilspannung»** (S, 24.11.): Im Kapitel heissen U1 bis U3 durchgehend Teilspannung, U01 und U02 Erzeugerspannung. Mit dem Buch abgleichen (Begriff Spannungsabfall).

### Elektro-Schwerpunkt (geplant 01.12., Wunsch Elias: Reihen- und Parallelschaltung werden ein grosses Thema, Relais aus Buch Nr. 14 kommt sicher)
Grundlage: Buch 3.7.1 (Seiten im privaten Repo `unterlagen/bilder/2026-11-24-reihenschaltung/`). Alle 15 Buchaufgaben sind schon als r1–r18 bzw. e5 eingebaut. Noch nichts umsetzen, nur geplant.
- [x] **r13 Relais: Text und Bild falsch** (erledigt 02.12.: Text beschreibt jetzt die Selbsthaltung, Bild `selbsthaltung` aus `elektro/relais/bilder.ts`) (S, 01.12.): Die Aufgabe sagt, K1 überbrücke Rv beim Anziehen und öffne danach. Im Buch (Bild 4) ist es umgekehrt: Eine Selbsthaltung. S1 (Öffner) = Aus, S2 (Schliesser) = Ein. S2 liegt parallel zum Zweig «Kontakt K1 + Rv». Ablauf: S2 drücken → Spule an 48 V, 29 mA → K1 schliesst → S2 loslassen → Strom fliesst über K1 und Rv, 22 mA. Die Zahlen stimmen (R_Spule ≈ 1655 Ω, Rv ≈ 527 Ω, U_Spule ≈ 36,4 V). Text, Tipps und Bild (`reihe` mit `schalter` über Rv) korrigieren.
- [x] **Neues Kapitel «Relais und Selbsthaltung»** (erledigt 02.12.: neu/#/elektro/relais, 18 Aufgaben re1–re18, 4 Lernkarten, jede mit Bild-Erklärung im Prüfungsstil) (L, 01.12.): Route `elektro/relais`. Lernkarten: 1 Relais-Aufbau (Spule, Kontakt, Schliesser, Öffner), 2 Anzugstrom und Haltestrom, 3 Sparwiderstand (Vorwiderstand) rechnen, 4 Selbsthaltung Schritt für Schritt, 5 Fehler und Grenzfälle. Aufgabenideen (ca. 15–18):
  - Buch Nr. 14 mit Zufallswerten (Spannung 12/24/48 V, Anzug- und Haltestrom).
  - Ablauf ordnen: «S2 drücken, Spule zieht an, K1 schliesst, S2 loslassen, Relais hält, S1 drücken, Relais fällt ab».
  - Bild deuten: Welcher Strom fliesst in welchem Schaltzustand? (S1/S2 gedrückt oder nicht, K1 offen oder zu.)
  - Was wäre wenn: Rv zu gross → Haltestrom zu klein → Relais fällt ab. Rv = 0 → Spule wird warm. S1 und S2 gleichzeitig gedrückt → Aus hat Vorrang.
  - Grenzwert: grösster zulässiger Rv, damit der Haltestrom noch reicht (Ungleichung).
  - Energie: Leistung der Spule beim Anziehen und beim Halten, Wärme in Rv, Ersparnis in % (Verknüpfung mit «elektrische Leistung»).
  - Fehler finden: Elias nimmt U : I_halt als Rv (vergisst die Spule).
  - Praxis: Not-Aus als Öffner, warum Selbsthaltung nach Stromausfall nicht von allein wieder anläuft (Sicherheit).
  Neues Bild `selbsthaltung` in `faecher/elektro/relais/bilder.ts`: senkrechter Stromlaufplan wie im Buch, Schaltzustand pro Aufgabe (Kontakte offen/zu, Stromweg farbig). In ARCHITEKTUR «Wiederverwendbare Bilder» eintragen. Später nützlich für Steuerungstechnik (4. Sem.: el. Steuerungen).
- [ ] **Labor «Selbsthaltung»** (M, 01.12.): Taster S1 und S2 antippen, Kontakte schalten sichtbar, Stromweg leuchtet, Anzeige I und U_Spule. Braucht den Laborbaustein (siehe Labor Reibung).
- [ ] **Kapitel «Gemischte Schaltungen»** (L, 01.12.): Reihe + parallel zusammen. Ersatzwiderstand Schritt für Schritt (Teilschaltungen zusammenfassen), Ströme und Spannungen pro Zweig. Messschaltung mit überbrückenden Schaltern (wie Buch Bild 2, Nr. 11) als Brücke von der Reihen- zur gemischten Schaltung.
- [ ] **Kapitel «Spannungsteiler»** (M, 01.12.): Unbelastet und belastet, Potentiometer. Anknüpfen an Buch Nr. 12 (10 messbare Teilspannungen) und Nr. 13 (Verhältnis der Teilspannungen).
- [ ] **Reihenschaltung: mehr Aufgaben** (M, 01.12.): Ergänzen zu r1–r18: Teilspannungen messen (welche Punkte, welcher Wert), Lampenkette mit Drahtbrücken als Prozentaufgabe mit Zufall, Vorwiderstand für LED (eine LED, Normreihe E12 wählen), Fehlersuche «eine Lampe brennt durch» (alle aus).
- [ ] **Wissensspeicher Elektro** (M, 01.12.): `app/src/faecher/elektro/wissen.ts` mit Formeln Reihe (R = R1 + R2 + …, U = U1 + U2 + …, U1 : U2 = R1 : R2, n gleiche Widerstände), Maschenregel (ΣU = 0, vorzeichenrichtig), Vorwiderstand Rv = (U − U_Last) : I, Relais (Anzugstrom, Haltestrom, Schliesser, Öffner, Selbsthaltung), Parallelschaltung. Seite «Nachschlagen» für Elektro bauen (siehe «Wissensspeicher für alle Fächer»).
- [ ] **Buch Fachkunde Elektrotechnik S. 46–61: Rest einbauen** (L, 01.12.): Seiten liegen im privaten Repo (`unterlagen/bilder/2026-12-01-elektro-grundschaltungen/`, PDFs in `unterlagen/pdf/`). Inhalt steht schon im Wissensspeicher Elektro. Aufgaben fehlen noch für:
  - S. 46–47 Reihenschaltung: Buchbeispiel 24 Ω / 72 Ω an 24 V als Variante in `reihe`, Heissleiter in der Lichterkette als Begründen-Aufgabe.
  - S. 48 Vorwiderstand: LED mit Kennlinie (U_F ablesen), Wahl nach Reihe E12, kleinster zulässiger Rv bei I_F,max, Verlustleistung im Rv. Messbereich eines Spannungsmessers erweitern.
  - S. 49 Spannungsfall an Leitungen: R_Ltg = 2 · l : (γ · A), ΔU, Δu in %, Pv. Eigenes Kapitel oder Karte in `reihe`. Wiederholungsfragen 1–9 als Begründen-Aufgaben.
  - S. 52–53 Gemischte Schaltungen und Spannungsteiler (siehe Punkt oben): Buchbeispiel 100/220/47/560 Ω → 96 Ω, Spannungsteiler 82/220 Ω an 40 V, belastet mit Querstromverhältnis q, Arbeitspunkt zeichnerisch.
  - S. 54–55 Brückenschaltung: abgeglichen (R1 : R2 = R3 : R4), Messbrücke Rx, nicht abgeglichen U_AB = U2 − U4, NTC-Temperaturmessung. Neues Kapitel `bruecke`, Bild Brücke.
  - S. 56 Widerstand messen: Spannungs- und Stromfehlerschaltung mit Korrektur. Neues Kapitel `messen`, Wiederholungsfragen 1–4.
  - S. 57–59 Spannungsquelle: Leerlauf, Kurzschluss, Ri aus zwei Messungen, U = U0 − I · Ri, Anpassungen, P_max = U0² : (4 · Ri). Neues Kapitel `quelle`, Bild U-I-Kennlinie mit Lastgerade.
  - S. 61 Galvanische Elemente: Spannungsreihe (U0 aus zwei Potenzialen), Primär/Sekundär/Brennstoffzelle als Auswahlfragen.
  - Seite 60 (Schaltung von Spannungsquellen) fehlt in der Sendung. Bei Elias nachfragen.
- [ ] **Wissen Elektro: eigene Bilder** (M, 01.12.): Die Einträge verweisen noch auf kein Bild. Für Masche, Knoten, gemischte Schaltung (3 Schritte), Spannungsteiler, Brücke, Spannungs-/Stromfehlerschaltung, Ersatzschaltbild Quelle und U-I-Kennlinie eigene SVG zeichnen und anzeigen (siehe «Wissen: Bilder anzeigen»).
- [ ] **Bild `parallel`: Lampenwert nahe am Namen** (S, 01.12.): Bei p20 steht «12 V / 0,1 A» knapp über «E1». Wert links oder Name rechts versetzen.
- [ ] **Prüfungssimulation Elektro** (M, 01.12.): Gemischt aus Reihe, Parallel, Masche, Relais, ohne Tipps, Note pro Thema. Erst nach dem Kapitel Relais.

## Mittel

- [ ] **Neue Kapitel aus BBZ-Prüfungen** (L, 20.11.): Druckfestigkeit/Flächenpressung, Zugfestigkeit/Beanspruchungsarten, Mathematik-Repetition (Gewichtskraft, Pythagoras, Anschnittlänge 118°, gestreckte Länge, Flächen).

- [ ] **Offline-App** (M, neu): Service Worker, damit `neu/` ohne Netz läuft. `manifest.webmanifest` auf `neu/` zeigen lassen, sobald neu der Hauptweg ist.
- [ ] **Lernkarten-Hinweis «hilfreich» anzeigen** (S, neu): Das Feld `hilfreich` ist in den Daten, wird aber noch nicht angezeigt. Als Links unter dem Ziel zeigen.
- [ ] **Neue Aufgabentypen Physik** (L, neu): Pfeil setzen, Freikörperbild, Kräfteplan, im Bild tippen (Plan, Abschnitt «Aufgabentypen pro Fach»).
- [ ] **Zeichnungs-Baukasten** (L, neu): Bemassen, Toleranzrahmen bauen, Bezüge setzen, Fehler in Zeichnung antippen, Teilpunkte pro Element.
- [ ] **Papier-Modus / Drucken** (M, neu): Test als druckbare Seite mit Lösungen hinten.
- [ ] **Suche über alle Aufgaben** (M, neu): nach Stichwort, z. B. «Zahnrad» oder «Passung».
- [ ] **Bild-Beschreibungen** (S, neu): `blatt(h, titel)` bekommt heute meist einen allgemeinen Titel. Pro Aufgabe einen genaueren Titel für Screenreader setzen.
- [ ] **Bildtest automatisch** (M, neu): Playwright-Test, der jedes Bild bei 390 px aufnimmt und überlappende Beschriftungen meldet (Textboxen gegeneinander prüfen).

## Klein

- [ ] **Vorschau: Bilder mit festen Zufallswerten** (S, neu): Die Vorschaubilder ziehen bei jedem Laden neue Zahlen. Für ein ruhigeres Bild die Werte der Vorschau fest halten (z. B. Mitte der Bereiche).

- [x] 30.11.2026: **Design: Schriftfeld am Handy**: drei gleiche Spalten (Aufgabe, Stufe, Art). Lernkarte und Massstab erst ab 601 px.
- [ ] **Vorschau «Weitere Aufgaben»: Bild bleibt leer** (S, 30.11.): In GPS-Grundsätze ist das Vorschaubild der Aufgabe «Regel von oben nach unten» leer (Aufgabe ohne Bild oder einpassen() schneidet weg). Prüfen.
- [ ] **Design: Formelkarte auf der Aufgabenseite am Handy** (S, neu): Sie steht unter der Aufgabe und ist zugeklappt. Besser wäre ein Knopf «Formeln» oben, der sie als Blatt öffnet.
- [ ] **Design: Inspector-Warnung «rainbow-chart»** (–, bewusst): Die Bauteilbilder nutzen 5 feste Farben (Kraft, Länge, Moment, Resultierende, Energie). Das ist der Farbcode des Trainers und bleibt.

- [ ] **Schubkarre: Label F_G liegt auf der Kiste** (S, neu, Bild `schubkarre`): lesbar, aber Label besser rechts neben den Pfeil ausserhalb der Kiste.
- [ ] **Formelkarte als eigene Seite** (S, neu): heute nur aufklappbar im Kapitel. Zusätzlich eine Seite mit allen Formeln eines Fachs.
- [ ] **CI-Prüfung «neu/ aktuell»** (S, neu): Der Workflow vergleicht den Build mit `neu/`. Falls das wegen anderer Hashes einmal falsch Alarm schlägt, Schritt entfernen und stattdessen per Action bauen und veröffentlichen.
- [ ] **Aufräumen im Repo-Ordner** (S, alt): `full.png`, `m_bau.png`, `m_wahl.png` liegen ungetrackt im Hauptordner. Löschen oder nach `docs/` verschieben.
- [ ] **Tiefgestellte Zeichen vereinheitlichen** (S, alt): Im Text mal `F₁`, mal `F_1`. Eine Schreibweise festlegen.
- [ ] **Tausender-Apostroph im alten Physik-Trainer** (S, alt): Neu zeigt 39'000, alt 39000. Erledigt sich mit dem Umzug.

- [ ] **Formelzeichen F_R bei Reibung** (S, neu): Im Kapitel «Kräfte addieren» heisst die Resultierende durchgehend F_r. Im Kapitel Reibung F_R für die Reibkraft beibehalten oder zu F_Reib ändern.
- [ ] **Bilder am Handy scrollen waagrecht** (S, neu): `.blatt .bild svg` hat `min-width: 520px`. Prüfen, ob schmalere Bilder mit grösserer Schrift besser lesbar wären.
- [ ] **Lagerkräfte: Labor und Bild-Erklärung fehlen** (M, 21.11.): Im alten Trainer gab es ein Labor «Last verschieben» (Regler, F_A und F_B als Balken) und Schritt-Bilder pro Aufgabe. Neu gibt es nur Tipps und Lösungsbilder. Labor als eigene Karte oder Baustein nachbauen.
- [ ] **Lagerkräfte: Vorzeichen statt Betrag** (S, 21.11.): Negative Lagerkräfte werden als Betrag plus Auswahl «nach oben/unten» gefragt (l16, l17), weil der Test nur positive Zahlen zulässt. Prüfen, ob Eingabe mit Minus besser lernt.
- [ ] **Lagerkräfte: Hallenkran und Anhänger** (S, 21.11.): Bild l21 (Anhänger) hat enge Bemassung unten (l und x-Mass übereinander) und «B» liegt auf dem Rad. Hallenkran l31: Katze im Fragebild bei 0,8 · l, damit die Beschriftung F_2 nicht das Seil kreuzt.
- [ ] **Zerlegen: Erklärschritte fehlen** (M, neu): Im alten Trainer führten Schritt-Bilder (Kräfteparallelogramm, `drawPara`/`PF`) durch jede Zerlegung. Neu gibt es nur Tipps und ein Lösungsbild bei z1 und z15. Parallelogramm-Bild als Baustein in `svg.ts` nachbauen.
- [ ] **Schrift auf Schraffur: Halo als Baustein** (S, neu): In `kraefte-zerlegen/bilder.ts` steht lokal `HALO` (weisser Rand um Schrift). Als Option von `txt()` nach `svg.ts` verschieben und bei V-Führung, Keil, Schrägrad nutzen.
- [ ] **Zerlegen: Stehleiter-Label bei engem Winkel** (S, neu): `spreiz` setzt α neben die Spitze, wenn α < 80°. Bei sehr engem Winkel (< 20°) prüfen, ob F₁/F₂ noch Platz haben.
- [ ] **Hubseil-Bild: F_max-Label** (S, neu, Bild `hubseil`): Label «F_max» liegt dicht am Strang. Beim nächsten Seil-Kapitel prüfen.

- [ ] **Kettenaufgaben: Zwischenwerte als Auswahl** (M, 22.11.): Bei langen Ketten (ke1: 7 Teilfragen) hilft ein «Zwischenergebnis prüfen»-Knopf pro Teilfrage. Heute gibt es nur Prüfen am Ende.
- [ ] **Kettenaufgaben: Bild-Erklärung fehlt** (M, 22.11.): Im alten Trainer gab es Schritt-Bilder (Dominokette). Neu nur Lösungsbild bei ke1–ke4, ke6.

- [ ] **Umfangskraft: Labor fehlt** (M, 24.11.): Das alte Labor «Gleiches Drehmoment, anderer Durchmesser» (zwei Schieberegler) ist noch nicht im neuen Trainer. Neue Kapitel haben noch keinen Platz für interaktive Labore.
- [ ] **Umfangskraft: Buchwerte nicht fest** (S, 24.11.): Im alten Trainer kam die erste Aufgabe mit den Buchwerten (bk). Neu sind alle Werte zufällig. Bei Bedarf die Buchwerte als erste Ziehung ergänzen.
- [ ] **Umfangskraft: Seiltrommel-Bild nicht massstäblich** (S, 24.11.): Zähnezahl im Bild nur Optik (8 bis 46 Zähne). Bei der Montagepresse ist z_2 = 48 fest gezeichnet.

- [ ] **Festigkeitslehre rechnen umziehen** (M, 01.12.): Altes Artifact «Festigkeitslehre Repetition» hat Zug (7 Buchaufgaben) und Druck (4 Aufgaben) mit Lösungen. Als eigenes Kapitel oder als Karte in `werkstoff/beanspruchung` umziehen, dazu Abscherung und Flächenpressung.
- [ ] **Korrosion: Normalpotenziale gegen Buchtabelle prüfen** (S, 01.12.): Die Werte in `korrosion/daten.ts` sind übliche Tabellenwerte. Das Buch zeigt die Reihe nur als Grafik. Mit Tabellenbuch abgleichen (v. a. Cr, Mn, Pt).
- [ ] **Korrosion: Spannungsrisskorrosion als Bild** (S, 01.12.): `korrArt` zeichnet 8 Arten, Spannungsriss- und Schwingungsrisskorrosion fehlen als Bild.

## Erledigt

- [x] 24.11.2026: Kapitel «Umfangskraft» umgezogen (u1–u22: 17 alte Aufgaben + 5 neue: Was wäre wenn u18, Umgekehrt u19, Schätzen u20, Fehler finden u21, Bild deuten u22). Dabei gefunden und behoben: Alte Aufgabe cu3 (Zahnrad auf der Welle) erlaubte a = l : 2. Dann sind F_A und F_B gleich gross und ein vertauschter Hebelarm bleibt unbemerkt. Neu: l aus 400, 500, 600 mm. Alte Aufgabe cu2 hatte einen orangen Kasten in der Oberfläche. Neu: Zeilen mit Formelfarbe. Neue Bausteine in `svg.ts`: `zahnrad`, `scheibe`, `radSeite`, `geschw`, `mittellinie`.

- [x] 22.11.2026: Kapitel «Kettenaufgaben» umgezogen (ke1–ke12: 6 alte + 6 neue: Schätzen ke7, Umgekehrt ke8, Was wäre wenn ke9, Fehler finden ke10–ke12). Dabei gefunden und behoben: Alte Aufgabe ke1 (Wandkonsole) erlaubte a = l. Dann ist F_Sy = F und F_Ay = 0, und die Antwort 0 ist nicht prüfbar. Neu: a höchstens 0,75 · l. Alte Aufgaben ke3 und ke5 hatten bei a = l : 2 gleich grosse Lagerkräfte F_A und F_B. Neu: dieser Fall wird ausgeschlossen. Alte Aufgabe ke6 erlaubte β = 45°, dann sind sin β und cos β gleich und der Fehlwert fällt mit der richtigen Antwort zusammen. Neu: β aus 30°, 40°, 50°, 60°.

- [x] 21.11.2026: Kapitel «Lagerkräfte» umgezogen (l1–l32: 26 alte Aufgaben aus Register, Kreativ und Buch + 6 neue: Fehler finden l13 und l29, Was wäre wenn l14, Umgekehrt l15, Schätzen l22, Begründen l23). Dabei gefunden: Alte Aufgabe «Träger mit Kragarm» hatte ein negatives F_A als Antwort. Neu: Betrag plus Richtung. Alte Feder-Aufgabe (b5) erlaubte Fehlwerte, die zu nah an der richtigen Antwort lagen. F_3 jetzt 200 bis 500 N.

- [x] 20.11.2026: Kapitel «Kräfte zerlegen» umgezogen (z1–z22, 18 alte + 4 neue: Schätzen z19, Fehler finden z22, Umgekehrt z20, Was wäre wenn z21). Dabei gefunden und behoben: Im alten Trainer standen die Normalkraft-Pfeile der V-Führung (zb5) und der Keilspanner-Pfeil F_NB nicht senkrecht zur Fläche. Neu gezeichnet. Der alte Trainer bleibt unverändert. Neuer Baustein `stab` in `svg.ts`, `ref` wird exportiert.

- [x] 19.11.2026: Kapitel «Kräfte addieren» umgezogen (a1–a17). Dabei gefunden und behoben: Alte Aufgabe «Hubseil: Wie gross darf α sein?» (ck2) gab bei F = 8 kN und F_G = 18 kN NaN, weil F_G > 2 · F. Neu: F ab 10 kN. Neue Bausteine in `svg.ts`: `kraftWinkel`, `seil`, `kraefteplan`, `saeulen`.

- [x] 19.11.2026: Vorschau «Weitere Aufgaben» unter der Formelkarte: zugeschnittene Bauteilbilder, Stufe, aktuelle Aufgabe markiert. Handy: waagrechter Streifen. Dabei behoben: rechte Spalte lief am Handy über den Rand.

- [x] 30.11.2026: Kap. 7 «Bemassung» umgezogen (16 Aufgaben). Alte Frage «Teilungsmass nur bei Verwechslungsgefahr, Kreisteilung 2, 3, 4, 6, 8 eindeutig» nicht übernommen: Regel nicht sicher belegt.
- [ ] **Bemassung: Kantensymbol ISO 13715 zeichnen** (S, 30.11.): Im Bild bm4 steht nur der Wert an der Hinweislinie, das Symbol fehlt. Symbol nach Normen-Auszug zeichnen, sobald die Seite vorliegt.
- [ ] **Bemassung: Abstand der Masslinien** (S, 30.11.): Der alte Trainer nannte «im Kurs mindestens 15 mm». Neu steht nur der Richtwert etwa 10 mm. Mit Elias' Kursunterlage prüfen.
- [ ] **Bemassung: Bild Teilung mit vielen Bohrungen** (S, 30.11.): Bei n = 17 ist das Bild breit und die Masszahl wirkt klein. Eventuell unterbrochene Darstellung (ISO 128) mit nur 4 Bohrungen.
- [x] 30.11.2026: Fehler am Handy (Elias, Foto): Bei langen Bezeichnungen («b) Breite der Toleranzzone») war das Zahlenfeld nur noch ein Strich. Jetzt rutscht das Feld unter die Bezeichnung und ist mindestens 9em breit.
- [x] 30.11.2026: Hell/Dunkel-Knopf oben rechts (Sonne/Mond). Start wie am Handy eingestellt. Nur diese Wahl wird im Browser gemerkt (`localStorage` «lw-modus»), sonst wird weiterhin nichts gespeichert. Das Zeichnungsblatt bleibt im dunklen Modus weiss. Startseite am Handy: ein Fach pro Zeile, damit «Maschinentechnik» nicht getrennt wird.
- [x] 30.11.2026: Optik überarbeitet (Elias: «Startseite zu lang, Aufgabenseite unruhig»). Startseite: ein Feld pro Fach statt aller Kapitel, Kapitel über die Fachseite. Aufgabenseite: Indizes tiefgestellt (F_A → F mit tiefem A, Helfer `tiefstellen` in `dom.ts`, gilt für alle Seiten, nicht in SVG), Antwortzeile «F_A = [ ] kN» auf einer Zeile, «Prüfen» breit, darunter Tipp, Lösung, Neue Zahlen gleich gross, Untertitel nur noch Lernkarte, «Grösse = Zahl Einheit» bricht nicht um, Tippabzug mit Dezimalkomma.
- [x] 19.11.2026: Neues Design (Stil «Achromatic ledger», Schrift Geist): farblose Oberfläche, Farbe nur in Bildern und Formeln, Zeichnungsblatt mit Schriftfeld, Aufgabenliste plus Einzelansicht mit Blättern, kommende Kapitel als «folgt». Inspector: vorher 2 FAIL / 5 WARN, nachher 0 FAIL.
- [x] 19.11.2026: Auswahl-Optionen werden gemischt.

- [x] 19.11.2026: Neues Gerüst Vite + TypeScript, Kapitel Drehmoment umgezogen, Fehlerwerte, 3-stufige Tipps, Kapiteltest mit Note.
- [x] 19.11.2026: Schweizer Tausender-Apostroph in `fmt()`.
- [x] 19.11.2026: Label «m = … kg» in der Schubkarre überlappte die Kistenkante.
- [ ] **Labor «Kraft, Masse, Beschleunigung»** (M, 24.11.): Der alte Tab hat nur Aufgaben, aber ein Schieberegler-Versuch (m und a ändern, F wächst) würde F = m · a zeigen. Braucht den Laborbaustein.
- [ ] **Aufzug-Bild nicht massstäblich** (S, 24.11.): Schacht und Kabine sind schematisch. Kraftpfeile haben immer dieselbe Länge, auch wenn F_S grösser oder kleiner als F_G ist. Pfeillängen aus den Werten ableiten.
- [ ] **Heben-Bild: Label F_G berührt Pfeilspitze** (S, 24.11.): Im Bild `heben` (Aufgabe b14) steht F_G direkt an der Pfeilspitze. Siehe Punkt «Kraftpfeil-Beschriftung».
- [ ] **Bewegungen: Bilder nicht massstäblich** (S, 24.11.): Hallenkran-Pfeile mit Faktor 5 px je m/min, Förderband und Hebebühne ohne Massstab. Am Handy muss man seitlich wischen (siehe «Bilder am Handy»).
- [ ] **Bewegungen: alter Hallenkran im Lager-Modus** (S, 24.11.): Der alte `drawHallenkran` hatte einen Modus mit Lagerkräften (Aufgabe b8). Im neuen Kapitel gibt es nur den Geschwindigkeits-Modus. Prüfen, ob das Kapitel Lagerkräfte den Kran schon eigen zeichnet.
- [ ] **Bewegungen: Bild-Erklärung (Stepper) fehlt** (M, 24.11.): Der alte Trainer hatte für g7 und die Kreisaufgaben Schritt-für-Schritt-Bilder. Neu nur Tipps, Lösung und ein Lösungsbild bei v29.
- [ ] **Bewegungen: Buch-Schaubild Drehzahl** (S, 24.11.): Buchaufgabe 2 liest die Drehzahlen aus einem Schaubild. Im Kapitel (v20) rechnet man sie. Ein Schaubild-Baustein mit Ablesen fehlt.
- [ ] **Biegen: Radius im Bild nicht gezeichnet** (S, 24.11.): Die Bilder zeigen Schenkel mit runden Ecken, aber nicht den Innenradius r. Nur als Zahl im Infofeld.
- [ ] **Biegen: Faustregel v ≈ 2·s nur bei r ≈ s** (S, 24.11.): Bei r = 4·s liegt v schon 40 % darüber. Aufgabe b4 nennt das, die Formelkarte warnt. Im Buch die Gültigkeit der Faustregel abgleichen.
- [ ] **Biegen: Winkel über 165°** (S, 24.11.): Die Formel setzt v = 0 ab β = 165°. Aufgaben nutzen höchstens 160°. Im Buch prüfen, ob die Grenze so gilt.
- [ ] **Knobel: Stapler-Bild nicht massstäblich** (S, 25.11.): Bei x10 wird b aus dem Resultat gezeichnet, a höchstens 1100 mm, sonst läuft die Last aus dem Bild. Bei sehr grossem a Massstab k anpassen.
- [ ] **Knobel: Kapiteltest mischt 4 Themen** (S, 25.11.): Der Test zieht 8 von 18 Aufgaben zufällig. Prüfen, ob jede Lernkarte vorkommt.
- [ ] **Schaltgetriebe: Bild-Erklärung (Stepper) fehlt** (S, 02.12.): g12–g18 haben Lösungsbilder, aber keine Schritt-Erklärung, die den Block Stufe für Stufe verschiebt oder die Kupplungen nacheinander schliesst.
- [ ] **Schaltgetriebe: Drehrichtungsumkehr fehlt** (M, 02.12.): Die Buchseite nennt auch die Drehrichtung. Ein Rücklauf mit Zwischenrad ist noch nicht gezeichnet und nicht geübt.
- [ ] **Planetengetriebe: Animation** (M, 02.12.): Drehender Steg und abrollende Planeten würden die Schaltzustände viel klarer zeigen als Standbilder.
- [ ] **Differential: Kurvenbild** (S, 02.12.): Draufsicht Auto in der Kurve mit innerem und äusserem Radweg fehlt noch.
- [ ] **Zusammenstellung: Stückliste ausfüllen** (M, 02.12.): Aufgabe, in der man zu den Positionen eine ganze Stücklistenzeile (Menge, Benennung, Normbezeichnung, Werkstoff) zusammensetzt.
- [ ] **Sechskantmutter zeichnen** (S, 02.12.): Die Mutter (ausführlich/vereinfacht mit Teilschnitt) ist noch nicht gezeichnet, nur in Text und Formelkarte.
- [ ] **Gewinde: Schnitt A-A und Durchgangsgewinde** (S, 02.12.): Querschnitt durch ein Innengewinde und eine Durchgangsbohrung mit Gewinde fehlen noch. Schraube eingeschraubt: erledigt 02.12. (gw15, gw16).
- [ ] **Englisch: Bohrertyp und Schnittdaten** (M, 02.12.): Aufgaben wie Test unit Nr. 3 und 6 mit Tabellenwerten (Bohrertyp N/H/W, v_c, f für 18CrMo4 und Automatenstahl). Braucht ein Foto der Tabellenbuchseiten, nicht aus dem Gedächtnis.
- [ ] **Englisch: Antworten selbst schreiben** (M, 02.12.): Im Test schreibt man die Antwort auf Englisch. Eine Antwortart mit Freitext und Liste erlaubter Schreibweisen fehlt.
- [ ] **Fertigungstechnik auf Deutsch** (L, 02.12.): Fach fehlt noch. Spanen mit v_c, n, f, Arbeitsplan auf Deutsch.
- [x] **Begriff Ausgleichswert** (S, erledigt 02.12.): Karteikarte sagte «L = a + b + v», das Kapitel rechnet «L = a + b − v». Vereinheitlicht.
