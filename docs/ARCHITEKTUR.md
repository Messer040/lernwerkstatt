# Architektur der neuen Lernwerkstatt

Stand: 19.11.2026. Plan: https://claude.ai/artifact/XpCfcASeZjhvUgjQAiqqWJ

## Entscheide
- Vite + TypeScript, Quellcode in `app/`, Build in `neu/` (wird mit committet, GitHub Pages liefert ihn direkt aus).
- Nur für Elias. Kein Konto, nichts wird gespeichert, keine Freischaltung.
- Paralleler Umbau: `physik/` und `zeichnung/` bleiben online, bis ihr Inhalt in `neu/` angekommen ist.

## Ordner
```
app/
  index.html
  src/
    main.ts                 Hash-Router (#/fach/kapitel, ?karte=…&stufe=…, /test)
    style.css               Design-System (Farben, Hell/Dunkel, Handy zuerst)
    core/
      types.ts              Fach, Kapitel, Karte, Task, Ask, Fehler, Stufe, Familie
      zahl.ts               rng, pick, fmt (Komma, 39'000), parseZahl
      pruefen.ts            Antwort prüfen, Fehlerwerte, Einheitenfehler
      text.ts               farbige Textbausteine f() l() m() r() v() eq()
      draw/svg.ts           Zeichenbausteine: blatt, kraft, kraftWinkel, kraefteplan, saeulen, massH/V, balken, bolzen, …
      ui/aufgabe.ts         Aufgabenkarte (Üben und Test)
      ui/seiten.ts          Start, Fach, Kapitel, Kapiteltest, Note
    faecher/
      index.ts              Liste aller Fächer
      physik/<kapitel>/     index.ts (Formeln, Karten), aufgaben.ts, bilder.ts
  tests/aufgaben.test.ts    jede Aufgabe 50× mit Zufallswerten
```

## Aufgabe (Task)
```
{ id, karte, stufe: 1|2|3, familie, title, src?,
  gen(), draw?(p), text(p), asks(p), fehler?(p), tipps(p), loesung(p), loesungsbild?(p) }
```
- `asks`: Zahl `{k, unit, v, tol?}` oder Auswahl `{kind:'choice', k, opts, a, why?}`.
- `fehler`: `{ask, v, msg}` = typischer Fehlwert mit Erklärung.
- **Knobelaufgaben mit rotem Punkt** (seit 02.12., wie im Rechenbuch Metall): `Task.knobel = true`, roter Punkt in Liste und Titel, Filter-Chip «● Knobel» (`?knobel=1`). 30 eigene Aufgaben in `faecher/physik/knobel-rot/` (2 pro Physik-Kapitel, verbinden das Thema mit Volumen, Dichte, Masse, F_G), eingereiht in `faecher/index.ts`. Bilder: `knobel-rot/bilder.ts` (`koerper`, `hakenZug`, `rampe`, `hebelGewicht`, `trommelHub`, `blockBoden`, `mobile`, `pumpe`, `drehteil`, `kragwelle`, `band`, `wagenLast`, `flaschenzug`, `umbenennen`). Bild-Erklärung: zuerst der Körper (Volumen → Masse), dann die Situation, dann der Lösungsweg.
- **Karteikarten** (seit 02.12.): Seite `#/<fach>/<kapitel>/karteikarten`, Knopf auf der Kapitelseite. Karten aus `Kapitel.formeln` (Formeln, auch rückwärts: Formel → Name), `Kapitel.begriffe` (Fachwörter, zentral in `faecher/begriffe.ts`) und Einträgen aus «Nachschlagen» mit `kapitel`. Gewusst/Nochmal, Nur die schwierigen. Nichts gespeichert. Test: `tests/karteikarten.test.ts` (jedes Kapitel mindestens 2 Fachwörter).
- **Formel ohne Zahlen** (seit 02.12.): `mitErklaerung` setzt bei jeder Rechenaufgabe zuoberst in den Lösungsweg die Zeile «Formel ohne Zahlen: …» (damit auch in die Bild-Erklärung). Quelle: `faecher/formeln.ts` (Schlüssel `fach/kapitel`, dann Aufgaben-ID; leere Liste = keine Formel), sonst zieht `core/formel.ts` sie aus dem Lösungsweg. Hat der Lösungsweg schon eine reine Formelzeile, kommt nichts dazu. Test: `tests/formeln.test.ts`.
- Bild-Erklärung am Handy (seit 02.12.): Der Stepper schneidet alle Schrittbilder auf einen gemeinsamen Rahmen zu (Vereinigung aller Schrittbilder, `core/ui/erklaerung.ts`). Bilder sind dadurch gross und springen nicht.
- `erklaerung` (Bild-Erklärung, Knopf «▶ Bild-Erklärung»): `{schritte: [{cap, bild?}], lesen?, alltag?, falle?, test?}`. Jede Aufgabe hat eine: Fehlt die eigene, baut `core/erklaerung.ts` sie aus Bild + Lösungsweg + Kapiteltexten; das Bild baut sich dabei in Schichten auf (`core/draw/schichten.ts`, erkannt an den festen Farben C.F/C.R/C.L/C.M/C.V — darum neue Bilder immer mit diesen Farben zeichnen) (`Kapitel.erkl`, Texte in `faecher/erkl-texte.ts`). Eigene Schritte pro Kapitel in `<kapitel>/erklaerung.ts`, angehängt mit `mitSchritten(AUFGABEN, MAP)`. Stufenbilder: `kraefteplan(…, {n})`, `wagen(…, {planN})`. Test: `tests/erklaerung.test.ts`.
- `tipps`: 3 Stufen (Prinzip, erster Schritt, ganzer Weg).

## Ein neues Kapitel
1. Ordner `app/src/faecher/<fach>/<kapitel>/` mit `bilder.ts`, `aufgaben.ts`, `index.ts`.
2. In `app/src/faecher/index.ts` eintragen.
3. `cd app && npm test && npm run build`.
4. Screenshot bei 390 px prüfen, committen, pushen.

## Prüfungen
- `npm test`: Typen, IDs, Karten, 50 Zufallsläufe pro Aufgabe, Musterlösung richtig, Fehlwerte falsch und mit eigener Meldung, keine NaN/undefined in Text und Bild.
- GitHub Actions (`.github/workflows/pruefen.yml`) läuft bei jedem Push.

## Umgezogen
| Kapitel | alt | neu |
| --- | --- | --- |
| Kräfte addieren | physik/ Tab «Kräfte addieren» (k1–k5, Buch-Aufgaben KB, kreative KK) | neu/#/physik/addieren (a1–a17, 4 Lernkarten, Fehlerwerte) |
| Kräfte zerlegen | physik/ Tab «Kräfte zerlegen» (z1–z10, Buch-Aufgaben ZB, kreative ZK) | neu/#/physik/zerlegen (22 Aufgaben z1–z22, 5 Lernkarten, Fehlerwerte) |
| Drehmoment, Hebelgesetz | physik/ Tab «Drehmoment» (d1–d9) | neu/#/physik/dreh (d1–d13, mit Fehlerwerten) |
| An der Wand | physik/ Tab «An der Wand» (w1–w6) | neu/#/physik/wand (12 Aufgaben w1–w12, 4 Lernkarten, Fehlerwerte) |
| Lagerkräfte | physik/ Tab «Lagerkräfte» (l1–l7, lv1–lv3, c1–c6, Buch b1–b8, bx1–bx2) | neu/#/physik/lager (32 Aufgaben l1–l32, 4 Lernkarten, Fehlerwerte) |
| Kettenaufgaben | physik/ Tab «Kettenaufgaben» (ke1–ke6) | neu/#/physik/kette (12 Aufgaben ke1–ke12, 4 Lernkarten, Fehlerwerte) |
| Umfangskraft | physik/ Tab «Umfangskraft» (u1–u5, Buch ubx, ub1–ub7, kreativ cu1–cu4) | neu/#/physik/umfang (22 Aufgaben u1–u22, 4 Lernkarten, Fehlerwerte) |
| Reibung | physik/ Tab «Reibung» (r1–r5, Buch rbx1–rbx3, rb1–rb7, kreativ cr1–cr5) | neu/#/physik/reibung (22 Aufgaben, 4 Lernkarten, Fehlerwerte; neu r6 Was wäre wenn, r7 Fehler finden) |
| Arbeit, Energie | physik/ Tab «Arbeit, Energie» (a1–a5, Buch abx1–abx5, ab1–ab10, kreativ ca1–ca5) | neu/#/physik/arbeit (28 Aufgaben, 4 Lernkarten, Fehlerwerte; neu a6 Was wäre wenn Feder, a7 Fehler finden Hubarbeit, a8 Was wäre wenn Fallhöhe) |
| Leistung, Wirkungsgrad | physik/ Tab «Leistung, Wirkungsgrad» (p1–p6) | neu/#/physik/leistung (17 Aufgaben p1–p17, 4 Lernkarten, Fehlerwerte; neu Fehler finden p7/p12, Schätzen p8, Umgekehrt p9/p10/p16, Kette mit 3 Gliedern p15, Stromkosten p13/p17) |
| Masche mit mehreren Quellen (Elektrotechnik) | neu geschrieben (Buchaufgabe 7, Bild 2, S. 49 als e5) | neu/#/elektro/masche (12 Aufgaben e1–e12, 4 Lernkarten, Fehlerwerte; Bild `schaltung` in `faecher/elektro/masche/bilder.ts`) |
| Einfache Maschinen, Flaschenzüge | physik/ Tab «Einfache Maschinen» (e1–e8, Buch mb1–mb11, mbx, kreativ cm1–cm5) | neu/#/physik/maschinen (32 Aufgaben m1–m32, 4 Lernkarten, Fehlerwerte; neu m5 Bild deuten, m6/m31 Fehler finden, m7 Umgekehrt, m8 Schätzen, m9 Begründen, m20/m23 Was wäre wenn; Bilder `rolle`, `keil`, `spindelpresse`, `abzieher`, `wagenheber`, `hebelSpindel` in `faecher/physik/einfache-maschinen/bilder.ts`, Ebene aus Reibung) |
| Grundgrössen (Elektrotechnik) | neu geschrieben nach QN «Stromstärke, Stromdichte, Leitwert, Widerstand» (3. Sem., privates Repo `unterlagen/pruefungen/`) | neu/#/elektro/grundgroessen (21 Aufgaben g1–g21, 4 Lernkarten, Fehlerwerte; **jede Aufgabe mit eigener Bild-Erklärung im Prüfungsstil**: Gegeben/Gesucht → Formel → Umstellen → Einsetzen mit Einheiten → Resultat → Kontrolle, Bild baut sich mit auf; Bilder `ringe`, `draht`, `leitung`, `zweiQuerschnitte`, `zweiDraehte`, `kreis`, `akku`, `einheiten`, `netzteil`, `kehrwert` in `faecher/elektro/grundgroessen/bilder.ts`, Schrift 15–21 px für das Handy) |
| Reihenschaltung (Elektrotechnik) | neu geschrieben nach Buch 3.7.1, Aufgaben 1–15 (Fotos im privaten Repo `unterlagen/bilder/2026-11-24-reihenschaltung/`) | neu/#/elektro/reihe (18 Aufgaben r1–r18, 5 Lernkarten, Fehlerwerte; Buch Nr. 7 steht als e5 im Kapitel Masche; Bild `reihe` in `faecher/elektro/reihenschaltung/bilder.ts`) |
| Beschleunigungs- und Gewichtskraft | physik/ Tab «Beschleunigungs- und Gewichtskraft» (bb1–bb11, kreativ cb1–cb5) | neu/#/physik/beschleunigung (23 Aufgaben b1–b23, 4 Lernkarten, Fehlerwerte; neu b6/b20 Was wäre wenn, b12 Begründen, b14/b18/b21 Umgekehrt, b17 Bild deuten, b23 Fehler finden; Bilder `wagen`, `zug`, `schlitten`, `ball`, `aufzug`, `ladung`, `vt` in `faecher/physik/beschleunigung/bilder.ts`) |
| Bewegungen | physik/ Tab «Bewegungen» (g1–g7, k1b–k10b, gv1, gv2, kv1, kv2) | neu/#/physik/bewegungen (33 Aufgaben v1–v33, 5 Lernkarten, Fehlerwerte; neu v5/v13/v33 Umgekehrt, v6/v18 Schätzen, v7/v11/v28 Fehler finden, v12/v19 Was wäre wenn, v31 Begründen, v32 Bild deuten; Zeiten bei v4, v10 in s statt min, damit die Anzeige genau genug bleibt; Bilder `hebebuehne`, `aufzugSchacht`, `welle`, `kasten`, `fraeser`, `bohrung`, `rund`, `hallenkran`, `foerderband`, `fluss` in `faecher/physik/bewegungen/bilder.ts`) |
| Biegen: Zuschnitt | physik/ Tab «Biegen: Zuschnitt» (gb1–gb5, cg1–cg3) | neu/#/physik/biegen (18 Aufgaben b1–b18, 4 Lernkarten, Fehlerwerte; neu b3 Bild deuten, b4 Schätzen (Faustregel v ≈ 2·s), b8/b17 Was wäre wenn, b9/b18 Begründen, b11 Fehler finden, b12 Wellenprofil, b15 Fehler finden, b16 Umgekehrt; Bilder `winkel`, `profil`, `rueckfeder` in `faecher/physik/biegen/bilder.ts`) |
| Parallelschaltung (Elektrotechnik) | neu geschrieben (keine Buchseiten vorhanden; alter Strom-Trainer deckt Parallel nicht ab) | neu/#/elektro/parallel (18 Aufgaben p1–p18, 4 Lernkarten, Fehlerwerte; Familien Rechnen, Umgekehrt, Schätzen/Kopfrechnen, Fehler finden, Bild deuten, Was wäre wenn, Begründen, Kette; Praxis: Steckdosenleiste mit Sicherung, Kurzschluss, Heizlüfter 3 Stufen; 01.12.: p19–p23 nach Fachkunde Elektrotechnik S. 50–51 (Leitwerte, Lampen, Stromteiler, Knotenpunkt, Begründen), erster Aufruf mit Buchwerten; Bilder `parallel` und `knoten` in `faecher/elektro/parallelschaltung/bilder.ts` mit Typen R, lampe, heiz, draht, offen) |
| Zahnräder: Masse berechnen (Maschinentechnik, neues Fach `maschinen`) | neu geschrieben nach Buch 4.5.7–4.5.9 und Formeltabelle aus dem Unterricht (Fotos im privaten Repo `unterlagen/bilder/2026-11-25-zahnraeder/`) | neu/#/maschinen/zahnrad (19 Aufgaben z1–z19, 4 Lernkarten, Fehlerwerte; Bilder `rad`, `zahn`, `paar` in `faecher/maschinen/zahnrad/bilder.ts`) |
| Gewinde darstellen (Zeichnungstechnik) | neu geschrieben nach Buch 9.2.1/9.2.2 und Hinweis Lehrer 0,8 · d (Foto im privaten Repo `unterlagen/bilder/2026-12-02-maschinenelemente/`) | neu/#/zeichnung/gewinde (16 Aufgaben gw1–gw16, 6 Lernkarten; Buch 9.2.3 Einschraubtiefe, Freistiche, 9.2.5 Baugruppen seit 02.12.; Bilder `freistich`, `baugruppe`) |
| Zusammenstellung lesen (Zeichnungstechnik) | neu geschrieben nach Buchseiten Maschinenelemente (Fotos im privaten Repo `unterlagen/bilder/2026-12-02-maschinenelemente/`) | neu/#/zeichnung/zusammen (16 Aufgaben zs1–zs16, 4 Lernkarten) |
| Getriebearten (Maschinentechnik) | neu geschrieben nach Buch 4.5.4 (Foto im privaten Repo `unterlagen/bilder/2026-11-25-zahnraeder/`) | neu/#/maschinen/getriebe (35 Aufgaben g1–g35, 9 Lernkarten; Planetengetriebe g28–g32, Differential g33–g35; seit 02.12. Wellgetriebe g9–g11, schaltbare Getriebe g12–g18, kombiniertes Kupplungs-Getriebe g19–g22, Getriebeplan/Drehzahlbild/Kraftflussbild g23–g27 nach Buchseite Schieberad-/Kupplungs-Getriebe, Fotos im privaten Repo `unterlagen/bilder/2026-12-02-schaltgetriebe/`) |
| Zahnräder: Übersetzung und Getriebe (Maschinentechnik) | neu geschrieben (Übersetzung bisher nur als Drehmoment-Aufgaben in Physik «Umfangskraft») | neu/#/maschinen/uebersetzung (27 Aufgaben u1–u27, 4 Lernkarten, Fehlerwerte; seit 02.12. u22/u24–u27 aus dem Unterricht (gleiche Welle = gleiche Drehzahl, Stufen und Wellen zählen, Kontrolle n_1 : n_2 = z_2 : z_1, grösseres Zwischenrad); Familien Rechnen, Umgekehrt, Schätzen, Fehler finden, Bild deuten, Was wäre wenn, Begründen, Kette; Bilder `reihe` (Räder in einer Reihe mit Drehsinn, greifen echt ineinander) und `schema` (Getriebeschema Seitenansicht, 1–3 Stufen, optional Seiltrommel) in `faecher/maschinen/uebersetzung/bilder.ts`; neuer Baustein `drehsinn` in `core/draw/svg.ts`) |
| Wellen und Achsen (Maschinentechnik) | altes Artifact «Wellen und Achsen» (Buch Kap. 4.1) | neu/#/maschinen/wellen (22 Aufgaben w1–w22, 4 Lernkarten; Welle/Achse, Belastungsfälle I–III, Kerbwirkung, Hohlwelle rechnen, Wellenarten, Kurbelwelle, Zapfen, Fest-/Loslager mit Δl = α·l·ΔT) |
| Lager: Gleit- und Wälzlager (Maschinentechnik) | alte Artifacts «Lager & Führungen», «Lernstation Wälz- und Gleitlager»; Klausur 2 «Lager» (korrigiert, privat) | neu/#/maschinen/lagerarten (21 Aufgaben la1–la21, 4 Lernkarten; Kapitel-ID `lagerarten`, weil `lager` in Physik vergeben ist; Einteilung, Gleitlagerwerkstoffe, Bronze vs. Rillenkugellager, 8 Lager im Schnitt mit Kraftaufnahme, Bohrungskennzahl, Fest-/Loslager mit Sicherungselementen, O/X-Anordnung, Schmierung, Umfangslast) |
| Führungen (Maschinentechnik) | altes Artifact «Übung Führungen»; Klausur 3 «Führungen» (korrigiert, privat) | neu/#/maschinen/fuehrungen (15 Aufgaben fu1–fu15, 3 Lernkarten; Eigenschaften, Stick-Slip auch gerechnet (μ_H, μ_G), Führungsformen, Schwalbenschwanz mit Keilleiste, Prisma, Schmierung, hydrodynamisch/hydrostatisch, Kugelbüchse, Kugelgewindetrieb mit v_f = n · P) |
| Knobelaufgaben | physik/ Tab «Knobelaufgaben» (x1–x4: Mobile, Lastwagen auf Brücke, Gabelstapler, Kugelbahn) | neu/#/physik/knobel (18 Aufgaben x1–x18, 4 Lernkarten, Fehlerwerte; neu x2/x8/x12/x17 Fehler finden, x3/x10/x14 Umgekehrt, x4/x7/x11/x18 Was wäre wenn, x6/x16 Schätzen, x15 Begründen; Bilder `mobile`, `stapler`, `bahn` in `faecher/physik/knobelaufgaben/bilder.ts`, Brücke nutzt `traeger` aus Lagerkräfte) |
| GPS-Grundsätze und Grössenmass (Zeichnungstechnik, neues Fach `zeichnung`) | neu geschrieben nach Swissmem ISO-GPS-Guide S. 5–16 (PDFs im privaten Repo `unterlagen/pdf/swissmem-iso-gps-guide-*.pdf`) | neu/#/zeichnung/gps (24 Aufgaben g1–g24, 3 Lernkarten, nur Auswahlfragen mit Erklärung pro falscher Antwort; Bilder `hierarchie`, `massmerkmale` in `faecher/zeichnung/gps-grundsaetze/bilder.ts`) |
| GPS vertieft (Zeichnungstechnik) | neu geschrieben nach Swissmem ISO-GPS-Guide S. 17–70, 100–147 (gleiche PDFs) | neu/#/zeichnung/gps2 (41 Aufgaben m1–m41, 9 Lernkarten; Zahlenaufgaben m1–m7, m11, m12, m30 mit Messwerten auf 0,01 mm und eigener Toleranz `tol: 0,0004`; sonst Auswahlfragen) |
| GPS-Werkstatt: Rahmen ausfüllen (Zeichnungstechnik) | zeichnung/ Kap. 10 «Rahmen aus Text» und «Rahmen setzen» (k10h–k10w, Listen statt Dialog) | neu/#/zeichnung/werkstatt (44 Aufgaben: z1/z2 Baukasten mit Zufall, m1–m4 Prüfen mit der Messuhr (Messwerte zufällig, gut oder Ausschuss, Rundlauf gegen Gesamtlauf), f1–f8 Fehler finden (roter Rahmen korrigieren, Pfeil/Bezug am falschen Ort benennen), w1–w15 Rahmen ausfüllen, s1–s9 Pfeil und Bezug setzen, s8/s9 beides kombiniert, l1–l6 Rahmen lesen (Bild ohne orange Markierung), 9 Lernkarten; Antwortart `rahmen`: Dialog wie SolidWorks mit Symbol-Kacheln, ⌀/S⌀, (M)(L)(P)(F), Primär/Sekundär/Tertiär, 2. Zeile, Live-Vorschau; neu w2 Zylinderform, w3/w10 Fehler finden, w13 Gesamtlauf A-B, w14 gestapelt, w15 Position (M) A B C) |
| Geometrische Tolerierung (Zeichnungstechnik) | zeichnung/ Kap. 10 «Form und Lage: Grundlagen» (k10a–k10g, k10k–k10n; k10h–k10w sind schon in der Werkstatt) | neu/#/zeichnung/geotol (13 Aufgaben t1–t13, 4 Lernkarten, Fehlerwerte; Messwerte zufällig; neu t9 Fehler finden Symmetrie, t11 Schätzen; Bilder in `faecher/zeichnung/geometrische-tolerierung/bilder.ts` mit `messtisch`, `messuhr`, neu `messuhrSeite` (liegende Uhr für Rechtwinkligkeit) und `weg` aus `gps-werkstatt/bilder.ts`) |
| Bezüge und Bezugssysteme (Zeichnungstechnik) | neu geschrieben nach Swissmem ISO-GPS-Guide S. 65–70 und 152 (ISO 5459, Invarianzklassen) | neu/#/zeichnung/bezuege (20 Aufgaben b1–b20, 5 Lernkarten; Antwortarten Auswahl, Zahl (Freiheitsgrade), Rahmen-Dialog (b6 A-B, b7 nicht alphabetisch, b10 Fehler finden, b20 Baukasten mit Zufallsbuchstaben) und Setzen (b3, b4, b19 kombiniert mit A und B); `rahmenAufgabe`/`setzenAufgabe` aus der Werkstatt exportiert, `SetzenDef.teil` darf eine Funktion sein, `weitere` für mehr Bezugsdreiecke; Bilder `bezugElement`, `indikatorTeile`, `dreiRahmen`, `aufnahme321` (isometrisch 3-2-1), `freiheitsgrade`, `bezugsstellen`, `nurRichtung`, `platteDraufsicht` in `faecher/zeichnung/bezuege/bilder.ts`) |
| Bemassung (Zeichnungstechnik) | zeichnung/ Kap. 7 «Bemassung» (k7a–k7k) | neu/#/zeichnung/bemassung (16 Aufgaben bm1–bm16, 4 Lernkarten; alle Rechnungen mit Zufallswerten und Fehlerwerten; neu: Toleranzsumme Reihe/parallel, steigend → Einzelmasse, Lochkreis-Sehne, Schätzen Abstand, Fehlerbild mit 4 nummerierten Massen, Zuschnitt-Fehler; Bilder in `faecher/zeichnung/bemassung/bilder.ts`, Masszahlen 20 px) |
| Masstoleranzen und Passungen (Zeichnungstechnik) | zeichnung/ Kap. 9 «Masstoleranzen, Passungen» (k9a–k9p) | neu/#/zeichnung/passungen (22 Aufgaben pa1–pa22, 5 Lernkarten, Fehlerwerte; neu: Zufallswerte überall, Antworten in µm, ISO-Tabellen 18–30 und 30–50 mm im Code (`ISO`), Allgemeintoleranz-Tabelle (`AT`), Passungsart auf einen Blick, Fehler finden (Abmass-Schreibweise, Lehrdorn, Spiel falsch gepaart), Kette Tabelle → Passungsart; `NumAsk` hat neu `d` (Stellen der Musterlösung) und `neg` (negative Lösung erlaubt), Helfer `mm()`/`um()` in `passungen/aufgaben.ts`; Bilder `bohrungWelle`, `felder`, `esEi`, `isoAngabe`, `lehrdorn`, `tabelle`, `absatzWelle`, `masskette`, `lagerstelle` in `faecher/zeichnung/passungen/bilder.ts`) |
| Glühen und Härten (Werkstofftechnik, neues Fach `werkstoff`) | neu geschrieben nach Buch Wärmebehandlung, Wiederholungsfragen 1–7 (Fotos im privaten Repo `unterlagen/bilder/2026-12-01-waermebehandlung/`) | neu/#/werkstoff/haerten (18 Aufgaben h1–h18, 3 Lernkarten, Fehlerwerte; Härtetemperatur aus eigener Linie GS mit Stützpunkten in `faecher/werkstoff/daten.ts`) |
| Vergüten und Oberflächenhärten (Werkstofftechnik) | neu geschrieben nach Buch Vergüten 1–11 (gleiche Fotos) | neu/#/werkstoff/vergueten (19 Aufgaben v1–v19, 4 Lernkarten; v3 und v8 beim ersten Aufruf mit Buchwerten 34Cr4/550 °C und C80U/60 HRC; Vergütungsschaubild vereinfacht linear) |
| Korrosion und Schadensanalyse (Werkstofftechnik) | neu geschrieben nach Buch S. 508–515, Wiederholungsfragen 1–5 (PDFs und Bilder im privaten Repo `unterlagen/bilder/2026-12-01-korrosion-festigkeit/`) | neu/#/werkstoff/korrosion (31 Aufgaben k1–k31, 5 Lernkarten, Fehlerwerte; k6 beim ersten Aufruf Buchbeispiel Zn/Cu 1,10 V; Normalpotenziale und Beständigkeitstabelle in `werkstoff/korrosion/daten.ts`) |
| Beanspruchung und zulässige Spannung (Werkstofftechnik) | neu geschrieben nach Buch S. 516–517, Wiederholungsfragen 1–4; Formeln Zug aus altem Artifact «Festigkeitslehre Repetition» | neu/#/werkstoff/beanspruchung (20 Aufgaben b1–b20, 4 Lernkarten, Fehlerwerte; b14 beim ersten Aufruf Buchbeispiel 540 N/mm² : 1,8 = 300 N/mm²) |
| Production engineering (Englisch, neues Fach `englisch`) | neu geschrieben nach Übungsseite «Test unit for Production engineering» S. 45 (Foto im privaten Repo `unterlagen/bilder/2026-12-02-englisch-fertigung/`) | neu/#/englisch/fertigung (17 Aufgaben e1–e17, 4 Lernkarten; Wortschatz `VOKABELN` in `aufgaben.ts`, auch Quelle für das Nachschlagen; Bilder `drehen(art)` und `tafel(reihe)` in `faecher/englisch/fertigung/bilder.ts`). Buchaufgabe Nr. 4 als b19 in Physik «Biegen» (vier Biegestellen, zwei Radien; `profil` hat neu `rText`) |

## Toleranzindikator (geometrische Tolerierung)
- `core/gps.ts`: Symbole (ISO 1101) mit Art und Bezugsregel, `GtZeile` (sym, zone, wert, mod, bezug[3]), `z()` als Kurzform, `pruefeRahmen()` nennt alle Fehler mit Grund (Formtoleranz mit Bezug, ⌀ fehlt, Bezüge vertauscht, A-B, gestapelt vertauscht).
- Antwortart `{ kind: 'rahmen', k, soll: GtZeile[], start?, hilfe? }`. `start` füllt den Dialog vor (für «Fehler finden»).
- `core/ui/rahmenDialog.ts`: Dialog wie SolidWorks. Im EFZ seltene Knöpfe (S, T, ST, U, ▷) sind sichtbar, aber ausgegraut.
- Antwortart `{ kind: 'setzen', k, basis, vorschau, pfeilOrte, pfeil, bezuege: [{ name, orte, richtig }] }` (mehrere Bezüge möglich, z. B. A und B für A-B): Orte im Bild antippen (`core/ui/setzen.ts`). Das Bild steht in der Antwort, nicht in `.bild`, damit Antippen nicht die Lupe öffnet. Jeder falsche Ort hat eine eigene Meldung (`msg`).
- `core/draw/gps.ts`: Symbole werden gezeichnet (Handys kennen ⏥ ⌭ ⌯ ⌰ oft nicht), `indikator`, `hinweislinie`, `bezug`, `tedMass`. Bezugsstellen (ISO 5459): `stellenKreuz`, `stellenLinie`, `stellenFlaeche`, `stellenRahmen` (Kreis, oben Grösse, unten A1).
- `faecher/zeichnung/gps-werkstatt/bilder.ts`: Klasse `Zeichnung` mit Raster 1 E = 4 px (Koordinaten aus dem alten Trainer), `rahmen()` setzt Rahmen und Hinweislinien. Messen: `messtisch`, `prisma`, `messuhr` (Taster von oben), `messuhrSeite` (Taster waagrecht), `weg`, `stelle`. Regel: eine Messuhr pro Bild, Zeiger = Wert in der Notiz darunter.

## Wiederverwendbare Bilder (für Probeprüfungen)
- `faecher/maschinen/getriebearten/wellgetriebe.ts`: `wellSchnitt(nummern)` Wellgetriebe im Schnitt mit Nummern 1–6, `wellFront(winkel, {pfeil})` Stirnansicht mit wanderndem Zahneingriff.
- `faecher/physik/lagerkraefte/bilder.ts`: `ersatzbildB(p, {stufe, FA, FB})` Ersatzbild wie an der Tafel (Drehpunkt B, Hebelarme ab B; stufe 0–2 für die Bild-Erklärung). `faecher/physik/drehmoment/bilder.ts`: `schraegZerlegt(p, zeigeTeile)` schräge Kraft mit F_x und F_y am Hebel.
- `faecher/werkstoff/bilder.ts`: `fec({baender, frage, c, zeigeH})` Stahlecke Fe-C mit Glüh- und Härtebereichen, `verlauf(art, {frage, ohneTitel})` Temperaturverlauf (`haerten`, `vergueten`, `direkt`, `einfach`, `isotherm`), `gefuege({frage})` grob → fein, `verzug(1|2)` Querschnitt beim Abschrecken, `schaubild(stahl, {t})` Vergütungsschaubild C35E, C45E, 34Cr4, 30CrNiMo8, `tabelle(hervor)` Kaltarbeitsstähle C45U–C105U, `flamm()` Flammhärten mit Nummern 1–4.
- `faecher/werkstoff/korrosion/bilder.ts`: `spannungsreihe({hervor, ohneWerte})` Zahlengerade mit allen Metallen, `element(a, b, {rollen, U})` galvanisches Element, `tropfen({frage})` Sauerstoffkorrosion, `korrArt(art, {frage})` acht Korrosionsarten im Schnitt, `kathodisch('opfer'|'fremd', {frage})`, `bestaendigkeit({hervor})` Tabelle mit Viertelkreisen.
- `faecher/werkstoff/beanspruchung/bilder.ts`: `beanspruchung(art, {frage})` Zug, Druck, Abscherung, Biegung, Torsion, Knickung, Flächenpressung, `belastungsfall(fall, {frage})` Spannung über Zeit (I, II, III, allgemein), `kerbe('ohne'|'eckig'|'rund')` Kraftlinien, `zugstab(d, F, {kerbe})`.
- `faecher/maschinen/getriebearten/bilder.ts`: `getriebe(art)` zeichnet ein Getriebe gross, `getriebeUebersicht(reihe)` alle vier mit Nummern 1–4 in frei wählbarer Reihenfolge. `art` = `stirn` | `kegel` | `schraube` | `schnecke`. `ART[art]` liefert Name und Lage der Wellen. Eigene Zeichnungen, keine Buchbilder.
- `faecher/maschinen/getriebearten/schaltgetriebe.ts`: `schieberad(stufe, {zs?, fluss?, zahlen?})` Schieberad-Getriebe in der Seitenansicht mit Räderblock, Schaltweg und Kraftfluss; `kupplung(zu, {zs?, fluss?})` Kupplungs-Getriebe mit Losrädern und Kupplungen K1–K3 (zu = geschlossene Kupplung oder null). Radgrössen aus den Zähnezahlen, gleicher Achsabstand. `kombiniert(zu, {z?, zahlen?})` kombiniertes Kupplungs-Getriebe mit Motor, Riemen, Zwischenwelle, Scheibenbremse. `darstellung(art, zs, {zeige?, nA?, werte?})` Getriebeplan, Drehzahlbild (log. Massstab) und Kraftflussbild eines zweistufigen Getriebes.
- `faecher/maschinen/getriebearten/planeten.ts`: `planet({fest?, an?, dreh?, nummern?})` Planetengetriebe von vorne (fest grau, angetrieben grün, Drehsinn orange); `differential()` Differential im Schnitt mit Antriebskegelrad, Tellerrad, Käfig, Ausgleichs- und Achswellenrädern.
- `faecher/zeichnung/zusammenstellung/bilder.ts`: `winkelgetriebe(zeige)` Kegelradgetriebe im Schnitt mit Positionsnummern (eigene Schraffurmuster pro Teil), `welle(zeige)` Welle mit Freistich, Passfedernut, Zentrierbohrung. `normteile.ts`: `schraubenDarstellung(raten)`, `sicherungsring('welle'|'bohrung')`, `passfederBild(keil)`, `rwdrSymbol(pfeil)`, `oringBild()`.
- `faecher/zeichnung/gewinde/bilder.ts`: `aussengewinde({m, b})`, `innengewinde({m, b, t, verdeckt, falsch, ansicht})` Grundloch im Schnitt mit Seitenansicht, `vierKreise(reihe)` vier Seitenansichten A–D (innen, aussen, beideVoll, vertauscht).
- `faecher/englisch/fertigung/bilder.ts`: `drehen(art, beschriften?)` ein Drehverfahren (facing, longitudinal, parting, internal) mit Vorschub orange, `tafel(reihe)` vier Drehverfahren a–d.
- `faecher/maschinen/zahnrad/bilder.ts`: `rad`, `zahn`, `paar`, `kranz` (Zahnkranz mit echter Verzahnung).
- `faecher/maschinen/uebersetzung/bilder.ts`: `reihe({zs, cw, frage?})` Räderzug mit Drehsinn-Pfeilen und «?», `schema({stufen, namen?, an?, ab?, trommel?})` Getriebeschema.
- `faecher/maschinen/wellen/bilder.ts`: `szene(typ)` Welle / feststehende / umlaufende Achse, `lastfall(1|2|3)` Kraft-Zeit-Verlauf, `kerben(reihe)` vier Einstiche A–D, `gelenkwelle({teleskop})`, `querschnitte({D,d})` Voll-/Hohlwelle, `zapfenWelle()`, `kurbelwelle()` mit Nummern, `festLos({L,dl})`.
- `faecher/maschinen/lagerarten/bilder.ts`: `lagerSchnitt(typ, {kraefte, name, pfeile})` 8 Wälzlager im Schnitt (rille, zylinder, nadel, kegel, schraeg, pendelrolle, axialrille, axialpendel) mit Kraftpfeilen nach Tragfähigkeit (`KRAFT`, `MERKMAL`), `waelzkoerper(art)`, `festLosLagerung({frage, nummern})` Welle mit Los- und Festlager und Sicherungsteilen 1–4, `anordnung('O'|'X')` Kegelrollenlager mit Drucklinien und Stützbasis H.
- `faecher/maschinen/fuehrungen/bilder.ts`: `fuehrungQuer(form, {kraefte, name, leiste})` Flach-, Prismen-, Schwalbenschwanz-, Rundführung im Querschnitt, `kugelbuechse()`, `kugelgewinde({P})`, `schmierkeil({druck})`, `stickSlip({werte})`.
- `faecher/zeichnung/gps-grundsaetze/bilder.ts`: `hierarchie(fragen?)` (drei Stufen der GPS-Normen), `massmerkmale()` (vier Gruppen der Grössenmassmerkmale).

## Wissensspeicher (Nachschlagen)
- Pro Fach optional `wissen: Wissen[]` in `faecher/index.ts` (Typ `Wissen` in `core/types.ts`). Datei `faecher/<fach>/wissen.ts`.
- Seite `#/<fach>/wissen`, Knopf «Nachschlagen» auf der Fachseite. Einträge nach Thema gruppiert, mit Link zum Kapitel und Quelle.
- Neue Unterlagen: bestehende Einträge ergänzen, nicht doppelt anlegen. Fächer mit Wissen: `zeichnung`, `elektro`, `werkstoff` (01.12., 20 Einträge Wärmebehandlung, dazu 21 Einträge Korrosion, Schadensanalyse, Beanspruchung) (01.12., 41 Einträge aus Fachkunde Elektrotechnik S. 46–61).

## Bilder am Handy
- `core/draw/einpassen.ts`: `einpassen(svg)` setzt die viewBox auf den Inhalt plus 14 Einheiten Rand (Blatt-Hintergrund zählt nicht). Braucht ein Bild im Dokument.
- `core/ui/lupe.ts`: `bilderBeobachten(main)` passt jedes neue Bild in `.blatt .bild` und `.loesung .bild` automatisch ein und macht es antippbar (Lupe, 1,2-fach, wischen erlaubt).
- Kapitel müssen dafür nichts tun. Das Blatt bleibt 640 breit. Inhalt nicht über den Rand zeichnen.

## Design
- Stil «Achromatic ledger» (Design-Skill, Seed 1226934261): Oberfläche ohne Farbe, Hauptknopf fast schwarz, Grund blaugrau #f2f4f7 (Zeichenpapier). Farbe nur auf Daten: Bauteilbilder, Formeln, richtig/falsch.
- Schrift Geist (lokal gebündelt über @fontsource), Geist Mono nur für IDs.
- Erkennungsmerkmal: Jedes Bild steht auf einem weissen Zeichnungsblatt mit Schriftfeld (Aufgabe, Stufe, Art, Lernkarte, Massstab).
- Seiten: Kapitel = Liste nach Lernkarten + Formelkarte rechts; Aufgabe = Einzelansicht mit Vorherige/Nächste; Test = alle Aufgaben untereinander.
- Prüfen: `node <skill>/scripts/inspect.mjs --app <url>` (Ziel 0 FAIL).
