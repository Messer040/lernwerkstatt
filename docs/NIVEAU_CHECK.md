# Niveau-Check Physik, Elektro, Festigkeit, Wärme, Messen gegen das Arbeitsbuch Physik 2018

Stand 21.12.2026 (Chat «LW N1 Niveau-Check Physik», 5 Prüf-Agenten). Vergleich der App-Kapitel mit dem Arbeitsbuch Physik (AP, Europa 2018, mit Lösungsbuch), das Elias als «mein Niveau» bezeichnet.
Regeln: Basis bleibt Normen-Auszug und Tabellenbuch (Werte, Formelzeichen). AP = Vorlage für Niveau, Aufgabenlogik und Darstellung. **Abwechslung** ist erwünscht (Elias 21.12.). AP-Zitate als «Seite/Aufgabe», Bilder als Katalog-ID (privat, `katalog/` im Repo lernwerkstatt-unterlagen). Kein Buchtext in dieser Datei.

## Gesamturteil
- **Stufe 1 und 2 passen fast überall.** Bei Reihe, Parallel, Gemischt, Leistung, Übersetzung und Lagerkräften liegen wir sogar über dem AP. Rund 40 Stichproben gegen das AP-Lösungsbuch: **kein Rechenfehler in der App.**
- **Die obere Stufe fehlt oft:** rote, kombinierte AP-Aufgaben (mehrere Schritte über Kapitelgrenzen). Beispiele: Rad dreht durch (Reibung + Moment + F = m · a), Hebel hintereinander, Biegemoment mit mehreren Lasten, Energiesatz mit Reibverlust, Wärme-Mischung umgekehrt.
- **Zu gleichförmig:** Fast jede Aufgabe hat ein fertiges Bild mit allen Werten, Stoffwerte stehen immer im Text. Es fehlen: Aufgaben nur mit Text (Skizze selbst machen), Messwert-Tabellen, Kennlinien lesen, Formel herleiten, Werte aus dem Tabellenbuch holen, überflüssige Angaben, 5er-Auswahl wie die p-Aufgaben.
- **Echte Lücken (Lehrplan):** Messbereich erweitern (Vorwiderstand, Shunt), Fahrwiderstand F_A − F_R = m · a, Anhalteweg, Bremsen von v₀ auf v₁, Messabweichung in % und Fehlerfortpflanzung (Teilprüfung!), Wärmeübertragung, Temperatur-Messgeräte, Gasgesetz p · V : T, Feder (Reihe/parallel), Schwerpunkt, Weg-Zeit-Diagramm mit Begegnung, Bogenmass.
- **Kleiner Fehler in der App:** el16 c in kJ/(kg·°C) → kJ/(kg·K) (TB).
- **Fehler im AP-Lösungsbuch gefunden** (privat in INHALT.md, gut für «Fehler finden»): 41/7c (Durchmesser statt Radius: 48 statt 24 N·m), Tabelle 48/2 (Spalte P_v enthält P_zu), 108/8, 108/12, 111/18, 116/23.
- Hinweis g: Das AP rechnet mit g ≈ 10 m/s², wir mit 9,81 (richtig). Bei Aufgaben mit g immer «g = 9,81 m/s²» in den Text oder eine Rückmeldung bei 2 % Abweichung.

## Wichtigste Vorschläge (Prio 1, Reihenfolge = Vorrang)
| Nr. | Kapitel | Vorschlag | AP | Bild | Aufwand |
|---|---|---|---|---|---|
| N1 ✅ 21.12. | zeichnung/messen | Messabweichung absolut/relativ/% (± 2 % vom Messwert, Klasse 1,6), Drehmomentschlüssel ± 4 % | 12.1 | – | M |
| N2 ✅ 21.12. | zeichnung/messen | Fehlerfortpflanzung ohne Ableitung (relative Abweichungen addieren, Grenzwerte) | 207/3, 208/1 | – | M |
| N3 ✅ 21.12. (in `elektro/messen-quelle`) | elektro/reihenschaltung, parallelschaltung | Messbereich erweitern: Vorwiderstand (3 Aufg.), Shunt (2 Aufg.) | 134–137 | K0669, K0700 | M |
| N4 ✅ 21.12. | physik/beschleunigung | Karte «Fahrwiderstand»: F_A − F_R = m · a, umgekehrt, Gegenwind | 86–89 | K0594 | M |
| N5 ✅ 21.12. | physik/bewegungen | Anhalteweg (Reaktion + Bremsen), Bremsen von v₀ auf v₁ | 82, 84/13–14, 85/29 | K0586 | M |
| N6 ✅ 21.12. | werkstoff/festigkeit | Biegemoment mit 2 Lasten an Stelle x; Fehler finden Reckstange (F · l : 4 falsch) | 79–81 | K0576, K0577 | M |
| N7 ✅ 21.12. | physik/leistung-wirkungsgrad | Prüfstand-Tabelle (η pro Zeile, bestes η), η-Kennlinie lesen | 48/7–8, 49/15–16 | K0498 | M |
| N8 ✅ 21.12. | physik/reibung | Rad dreht durch (rot); Fehler finden Lamellenkupplung | 41/7, 41/8 | K0486 | M |
| N9 ✅ 21.12. | physik/druck | Bremsanlage als Kette; Gasgesetz p · V : T (isobar, kombiniert, Fehler °C statt K) | 61, 6.1 | K0523 | M |
| N10 ✅ 21.12. (wa29–wa39) | physik/waerme | Karte «Wärme übertragen» (Leitung, Konvektion, Strahlung); Temperatur-Messgeräte (Bimetall, Thermoelement) | 5.3, 5.1 | K0630 | M |
| N11 ✅ 21.12. | physik/einfache-maschinen, arbeit-energie | Schiefe Ebene abwärts mit Bremskraft; Arbeit mit schräger Kraft; Energiesatz mit Reibverlust | 42/4, 52–53, 94/17–18 | K0488, K0504, K0606 | M |
| N12 ✅ 21.12. | physik/drehmoment, bewegungen | Hebel hintereinander (Bolzenschneider); Weg-Zeit-Diagramm mit Begegnung | 27/7–8, 34–35 | K0455, K0473 | M |
| N13 ✅ 21.12. (in `elektro/grundgroessen`, `leistung`, `gemischt`) | alle Elektro | 3–4 Aufgaben ohne Bild (Skizze selbst), Leitung: Querschnitt aus Spannungsfall mit ρ aus dem TB, Formel herleiten P = U² : R | 130, 133, 139–140 | – | S–M |
| N14 ✅ 21.12. | physik/einheiten | Ausbau auf rund 20 Aufgaben (Dichte, v_c, Einheit herleiten, Auswahl) | 1.1 | – | M |

Alle weiteren Vorschläge (Prio 2–3) stehen unten in den Blockberichten.


## Stand 22.12.2026: alle Vorschläge abgeglichen (P61–P65 erledigt)
Jeder Vorschlag aus den Blöcken 1–5 wurde mit dem Code verglichen. Die Blockberichte unten sind der Stand vom 21.12. und bleiben als Quelle stehen. **Hier nichts mehr neu bauen, ohne diese Tabelle zu lesen.**

| Kapitel | War schon da | Neu 22.12. | Bewusst nicht gebaut oder offen |
|---|---|---|---|
| physik/bewegungen, umfangskraft | v54–v63, va1–va5 | v64–v74, Karte Bogenmass | offen: Überholen 83/7, 84/8; Lichtschranke 85/25; 84/12, 85/27–28 |
| physik/arbeit-energie, drehmoment, reibung | as1–as11, d27–d38, r10–r15, rd1–rd7 | as12–as17, d39–d42, r16 | weggelassen: Rotationsenergie, Tonarm 26/5, Federrate aus Masse 22/7 |
| physik/kraefte-addieren, kraefte-zerlegen, an-der-wand, einheiten, mathe/volumen | eh11–eh22 u. a. | a31–a35, z28–z31, w13, eh23, vo31–vo35 | – |
| physik/beschleunigung, lagerkraefte | bf1–bf7, b32–b37, l37–l42 | b38–b44, l43–l46 | offen: Bremsen und Anfahren am Hang 89/33–36 |
| physik/einfache-maschinen, maschinen/uebersetzung | m44–m51 | m53–m57, u52–u54 | weggelassen: Näherungsformel 53/16 |
| physik/druck, leistung-wirkungsgrad | dr38–dr42, p47–p54 | dr43–dr51, p55–p61 | offen: Flasche kühlt ab 123/1–2 (nur teilweise) |
| werkstoff/festigkeit, pruefung, beanspruchung | bm1–bm4, wp20–wp23 | f41–f50, wp59–wp60 | – |
| physik/waerme | wa29–wa45 | wa46–wa57, wa60–wa71 | weggelassen: Kalorimeter 111/15–16, 115/14 |
| elektro/grundgroessen, Schaltungen, spannungsteiler | lq1–lq4, gm30, r25–r27, p49–p51, st9–st11 | g40–g50, p52–p56, r28, st12–st14, gm31–gm32 | – |
| elektro/leistung, messen-quelle, relais | el38–el39, mb1–mb7 | el40–el50, wsq20–wsq22, mb8–mb9, re19–re20 | weggelassen: Elektrokarren 153/25–28, Zählerkonstante |
| zeichnung/messen, qualitaet, knobel, ketten | mp1–mp9 | ml4–ml5, mp10–mp14, qm29–qm30, x19–x20, ke13–ke15 | offen: Fehlerfortpflanzung bei Q = c · m · Δt (207/2) |


---

## Block 1: Grössen, Messen, Kräfte, Feder, Gewichtskraft, Hebel, Schwerpunkt, Bewegung, Reibung (AP Kap. 1 und 2.1–2.4)

### Kurzurteil (3–5 Zeilen)
- Die Kapitel zu Kräften, Hebel, Bewegungen und Reibung treffen das Niveau des AP. Sie haben genug Aufgaben und sind meist vielfältiger als das Buch. Fast alle Situationen aus AP 2.1.2 sind schon drin (Stechzirkel, Stehleiter, Gemälde, Strassenleuchte, Spannreck, Wanddrehkran).
- Die Lücken liegen am Rand des Blocks. Es fehlen: Feder (AP 2.1.3, 22 Aufgaben, bei uns 7), Schwerpunkt (2.2.3, bei uns kein Kapitel), Weg-Zeit-Diagramm und Begegnung in `physik/bewegungen` und Winkel im Bogenmass.
- `physik/einheiten` ist zu dünn: 10 Aufgaben, kein Bild, keine Stufe 3, fast alle gleich gebaut («a) … in …, b) … in …»).
- Elias hat alle drei Physik-QN mit 6,0 gemacht. Darum fehlt vor allem oben etwas: rote, kombinierte AP-Aufgaben (z. B. 24/13, 24/14, 41/8, 15/17), Formeln herleiten und Wertetabellen.

### Pro Abschnitt

#### AP 1.1 Umgang mit Grössen ↔ physik/einheiten (10, Stufen 1/2/3: 5/5/0), dazu mathe/formeln fu17–fu31
- Niveau: Für die Grundlagen passt es. Die obere Stufe fehlt. Das AP verlangt mehr: Einheit aus einer Formel herleiten (7/13–14), zusammengesetzte Einheiten umrechnen (Dichte 7/15–16, m/min → mm/s 7/17–18, km pro Tag → km/h 7/19) und mit Vorsätzen rechnen (9/1–4, z. B. ms · kA = As).
- Fehlt (Aufgabenarten): Sortieren und Zusammenfassen, welche Grössen man überhaupt addieren darf (8/5–6). Skalar oder Vektor (5/7–8). p-Auswahl zu Begriffen (5/p1–p2, 7/p3–p6: Welche Einheit ist eine Basiseinheit, was ist mehr: Ah oder kAs). Einheit aus der Formel herleiten.
- Vielfalt: Schwach. Alle 10 Aufgaben sind Text ohne Bild und sehen gleich aus. Es gibt nur je eine Aufgabe zu Fehler finden (eh9) und Schätzen (eh10). Es gibt keine Auswahlfrage, keine Tabelle und keine Aufgabe in umgekehrter Richtung.
- Fehlende Themen: Dichte kg/m³ ↔ g/cm³ ↔ kg/dm³ (wichtig für die QN Masse/F_G, TB rechnet in kg/dm³). Schnittgeschwindigkeit m/min ↔ m/s ↔ mm/s. Vorsätze µ, n, M, G mit Zehnerpotenzen (teilweise in fu17). Addition gemischter Einheiten (8/3–4).
- Vorlagen: K0405 (Pfeil mit Massstab, als Einstieg «Grösse = Zahl · Einheit»). Sonst gibt es in 1.1 kaum Bilder. Eine Tabelle als Aufgabenbild wäre neu, z. B. ein Rechteck mit gemischten Grössen wie im AP (Bild 8/1).
- Stichprobe: Zu eh1–eh10 gibt es keine direkt gleiche AP-Aufgabe. eh7 (km/h ↔ m/s, Faktor 3,6) passt zu AP 7/p2 (Lösung 4: 3,6) ✓.

#### AP 1.2 Messen ↔ zeichnung/messen, mathe/flaechen, mathe/volumen (nicht im Auftrag gezählt)
- Niveau: Messschieber und Messschraube sind in `zeichnung/messen` gut abgedeckt (mn1–mn3, ms2–ms7).
- Fehlt (Aufgabenarten): Winkel im Bogenmass aus Bogen und Radius (12/3 Steuerhebel, 12/5 Bremsbacke). Volumen durch Eintauchen (12/1). Dichte aus dem verdrängten Wasser (12/3). Flächenfehler in % bei Messabweichung (11/3). Grenzwerte einer Fläche aus Min-/Max-Massen (11/4, das ist Toleranzdenken).
- Fehlende Themen: Bogenmass (rad) fehlt überall. Es wird aber für ω (v39) und für die Bogenlänge im Segment-Schwenk aus der QN Bewegungen (v48) gebraucht.
- Vorlagen: K0403 (Steuerhebel, Bogen 60 / Radius 110), K0404 (Bremsbacke), K0395 (Zapfen auf Endmassen, Aussermittigkeit).
- Stichprobe: nicht gemacht (anderer Block).

#### AP 2.1.1 Kräfteaddition ↔ physik/kraefte-addieren (30, Stufen 1/2/3: 8/17/5)
- Niveau: Passt. Die roten AP-Aufgaben 14/7–16/22 sind meist da (Mast a7, Seilrolle a8, Hubseil a9/a11, Zerspankräfte a28, Komponenten a26). Bei uns fehlen nur noch 15/17 (drei Kräfte im Gleichgewicht, nur die Beträge sind gegeben, die Winkel sind gesucht) und 16/21 (räumlich F_H, F_V, F_R am Drehmeissel).
- Fehlt (Aufgabenarten): Wissensfragen zum Bild: Wodurch unterscheiden sich gleich grosse Kräfte (Angriffspunkt, Richtung)? Welche Beanspruchung entsteht: Zug, Druck oder Biegung (14/1–2)? Spannrolle umgekehrt (15/15: Riemenkraft gegeben, Andruckkraft und Richtung der Rolle gesucht). Allgemeine Komponentenrechnung mit drei schrägen Kräften (18/Beispiel 5, 16/18 Mast mit drei Leitungen).
- Vielfalt: Gut. rechnen 17, umgekehrt 6, Fehler finden 3, schätzen 2, Kette 2, Auswahl in a2/a13/a14/a16, Massstab-Aufgaben a17/a22/a27/a29/a30. Alle haben ein Bild ausser a25.
- Fehlende Themen: Kraftwirkungen und Beanspruchungsarten als Begriffsaufgabe. Räumliche Resultierende (√(F₁² + F₂² + F₃²)).
- Vorlagen: K0413 (drei Masten: Zug, Druck, Biegung), K0419 (Keilriementrieb mit Spannrolle), K0422 (Drehmeissel mit F_H, F_V, F_R), K0420 (Mast mit drei Leitungen, Draufsicht).
- Stichprobe: a10 (Kosinussatz) gegen AP 15/13 (30 N und 50 N). Nachgerechnet: 0° → 80 N, 60° → 70,0 N, 90° → 58,3 N, 120° → 43,6 N, 180° → 20 N. Das AP-Lösungsbuch hat 80 N, 70 N (α = 38,2°) und 58,3 N ✓. Unsere Formel √(F₁² + F₂² + 2·F₁·F₂·cos γ) stimmt.

#### AP 2.1.2 Kräftezerlegung ↔ physik/kraefte-zerlegen (26, Stufen 1/2/3: 7/13/6) + physik/an-der-wand (12, Stufen 1/2/3: 3/6/3)
- Niveau: Passt sehr gut. Fast jede AP-Aufgabe hat bei uns eine Variante, auch die roten 19/7 (z9), 19/8 (z8) und 20/15 (z10). `an-der-wand` geht über das AP hinaus (Dübel, Konsole, Leiter).
- Fehlt (Aufgabenarten): Messreihe wie AP 18/1 und 19/3: gleiche Last, Winkel 0°/60°/90°/120°, als Tabelle ausfüllen und dann erklären, was auffällt. Bei uns gibt es das nur in z15 (drei Winkel). Ein «Was wäre wenn» mit neuer Geometrie wie 20/16 (Reck niedriger) fehlt.
- Vielfalt: Gut (Fehler finden 2, schätzen, umgekehrt, was wäre wenn, begründen). Aber 19 von 26 Aufgaben sind «rechnen» und sehen gleich aus: «Berechne a) Winkel, b) Kraft». Es gibt keine Aufgabe, bei der man eine Skizze selbst machen und dann die Pfeillänge angeben muss (AP 18/2a «Fertigen Sie eine Skizze an»).
- Fehlende Themen: keine.
- Vorlagen: K0425 (Zerlegung 45°/30° zeichnerisch), K0437 (Spannreck mit zwei Ansichten), K0434 (Wanddrehkran: welche Strebe kann ein Seil sein).
- Stichprobe: z2 (Stechzirkel) gegen AP 19/3 (F_G = 5 N): F = F_G : (2 · cos(α/2)) ergibt 2,5 / 2,89 / 3,54 / 5 N. Das stimmt mit der AP-Lösung überein ✓. z4 (Gemälde) gegen AP 19/5: Bei b = L/2 ist das halbe Kräfteparallelogramm gleichseitig, F = F_G/√3 = 86,6 N. Unsere Formel sym(F_G, asin(b/L)) gibt bei L = 2 m und b = 1 m dasselbe ✓.

#### AP 2.1.3 Elastische Verformung (Feder) ↔ physik/arbeit-energie Lernkarte «feder» (7, Stufen 1/2/3: 3/4/0) + mathe/diagramme dg2, dg14, dg15
- Niveau: Zu dünn und ohne obere Stufe. Das AP hat 22 Aufgaben und 3 p-Aufgaben. Bei uns gibt es nur F = R · s, die Federrate aus zwei Messungen und die Kennlinie.
- Fehlt (Aufgabenarten):
  - Federlänge statt Federweg: L = L₀ + F : R (22/11, 22/12, 22/17, 22/18). Das ist eine typische Falle.
  - Federrate aus einer Masse (22/7: Lkw-Ladung → F_G → R).
  - Mehrere Federn tragen gemeinsam (22/8, 22/9: Kupplung mit 8 Federn).
  - Federschaltung Reihe/parallel (22/15, 22/16, 22/21, 22/22).
  - Begründen: harte und weiche Feder, Überlastung des Federkraftmessers (22/19–20).
- Vielfalt: Es gibt Kennlinie, Fehler und Umkehrung. Es fehlen Einheitenwechsel (N/cm wie bei der Sackwaage 22/12, N/m) und eine Tabelle.
- Fehlende Themen: Federschaltungen, Federlänge, plastische Verformung (Begriff: Grenze des Hooke'schen Gesetzes).
- Vorlagen: K0439 (Federanordnungen parallel, Reihe, gemischt), K0438 (harte und weiche Kennlinie).
- Stichprobe: AP 22/17: s = 320 − 200 = 120 mm, F = 10 kN/m · 0,12 m = 1,2 kN. Die AP-Lösung beginnt genauso ✓. Bei uns gibt es keine gleiche Aufgabe.

#### AP 2.1.4 Masse und Gewichtskraft ↔ mathe/volumen Lernkarte «masse» + vo16/vo17 (6, Stufen 1/2/3: 2/3/1), dazu eh4, a19, d4, r1, Erde/Mond in physik/beschleunigung
- Niveau: Die Rechnung m → F_G sitzt (QN erledigt). Die roten, kombinierten AP-Aufgaben fehlen aber. 24/13 geht vom Holzbalken über das Volumen und F_G zur Seilkraft am schrägen Seil. 24/14 geht von der Stahlkugel über das Kugelvolumen und F_G zur waagrechten Haltekraft. Dazu kommt Seileigengewicht plus Last (23/8). Die Knobelaufgaben (`knobel-rot`) gehen in diese Richtung, decken diese Fälle aber nicht ab.
- Fehlt (Aufgabenarten): Masse und Gewichtskraft begründen (23/5–6: Kraftmesser oder Balkenwaage auf dem Mond, 23/1–2: geschlossenes Gefäss). Umgekehrt: höchste Last aus der Tragkraft eines Seils (23/7). Auflagekraft bei schräger Zugkraft (24/11 Kiste, 24/12 Handwagen umgekehrt).
- Vielfalt: Gut (vo20 richtig/falsch, vo21/vo22 umgekehrt). Es fehlt eine Aufgabe, in der F_G nur ein Zwischenschritt für Kräftezerlegung oder Hebel ist.
- Fehlende Themen: Waage und Kraftmesser (Masse ≠ Gewichtskraft) als Begründungsaufgabe.
- Vorlagen: K0443 (Rammkugel ausgelenkt), K0441 (Handwagen mit Deichsel 30°), K0440 (Kiste mit schräger Kraft 60°).
- Stichprobe: AP 24/14 nachgerechnet: V = π/6 · (0,3 m)³ = 14,1 dm³, m = 7,9 kg/dm³ · 14,14 dm³ = 111,7 kg, F_G = 1117 N (mit g = 10). h = √(5² − 2²) = 4,58 m, F_waagrecht = F_G · 2/4,58 = 488 N. Die AP-Lösung hat V und m gleich (111,4 kg, gerundet) ✓. Bei uns gibt es keine gleiche Aufgabe. Hinweis: Das AP rechnet mit g = 10 N/kg. Wir bleiben bei 9,81, so wie es die QN vorgibt.

#### AP 2.2.1–2.2.2 Hebel, Hebel im Gleichgewicht ↔ physik/drehmoment (26, Stufen 1/2/3: 10/13/3)
- Niveau: Passt für die QN (Gabelschlüssel, Schubkarre, Sicherheitsventil, Winkelhebel 45°, Ansatz wählen). Oben fehlen zwei Arten:
  - Zwei Hebel hintereinander (27/7 Bolzenschneider, 27/8 Vorschneider, rot).
  - Schräge Kraft mit Vergleich in % (29/20: Pedalkraft 30° schräg, um wie viel % grösser?).
- Fehlt (Aufgabenarten):
  - Seilwinde mit Seildurchmesser: Der Hebelarm geht bis zur Seilmitte, Trommel-⌀ = 2 · r − d_Seil (28/14).
  - Einheitenfalle MNm beim Kran (25/6: zulässiges Lastmoment 2 MNm → Ausladung).
  - Umgekehrt «Wie weit muss der Hebel gekürzt werden?» (28/11: Differenz, nicht neue Länge).
  - p-Auswahl zu Hebelarten im Alltag (29/p6: Schranke, Flaschenöffner, Nussknacker).
  - Begründen, warum man den Hebel nicht mit einem Rohr verlängern darf (29/p2).
  - Entgleister Wagen mit Eigengewicht in der Mitte (28/13).
- Vielfalt: Gut. bild 3, begründen 2, umgekehrt 4, Fehler, schätzen, was wäre wenn, Versuchsreihe d24 als Tabelle. Aber nur 3 Aufgaben sind Stufe 3. Das ist zu wenig für Elias' Niveau (QN 6,0).
- Fehlende Themen: Verkettete Hebel (Bolzenschneider). Hebel mit Eigengewicht des Hebels (Tonarm 26/5, das ist ein Schwerpunkt als Kraft).
- Vorlagen: K0455 (Bolzenschneider, zwei Hebel hintereinander), K0460 (Seilwinde in Seiten- und Vorderansicht), K0462 (Bremspedal mit schräger Kolbenstange).
- Stichprobe: d9 (schräge Kraft, l = L · sin α) gegen AP 25/3: r₀ = 180 mm · sin 60° = 156 mm, F = 22 Nm : 0,156 m = 141 N. Das stimmt mit der AP-Lösung überein, gleiche Formel ✓. d7 (Seilwinde F_H = F_G · R : L) gegen AP 28/14: Das Prinzip ist gleich. Das AP rechnet aber bis zur Seilmitte (r = 37,5 mm → Trommel-⌀ 70 mm). Bei uns wird die Seildicke nie erwähnt (siehe Vorschlag).

#### AP 2.2.3 Schwerpunkt und Gleichgewichtsarten ↔ kein Kapitel (nur Kippen in knobelaufgaben und knobel-rot kn-wand2/kn-kno2)
- Niveau: Es gibt keine Aufgaben. Das AP hat 7 Aufgaben und 2 p-Aufgaben: Flächenschwerpunkt (Rechteck, Winkelstahl, Hebel mit Durchbruch, Blechteil mit Bohrung als Abzug, Buchse als Körper) und Gleichgewichtsarten.
- Fehlt (Aufgabenarten): x_s = Σ(x · A) : ΣA mit Teilflächen, auch mit negativer Fläche (Bohrung). Auswahl «Bohrung wird grösser: Wohin wandert S?» (31/p1). Standfestigkeit (31/p2).
- Vielfalt: –
- Fehlende Themen: Steht nicht ausdrücklich im Lehrplan. Man braucht es aber für Lagerkräfte mit Eigengewicht, für das Kippen und später für die Biegung. Das TB Metall hat eine Schwerpunkttabelle. Vorschlag: eine kleine Lernkarte in `physik/lagerkraefte` oder `physik/drehmoment`, kein neues Kapitel.
- Vorlagen: K0467 (Winkelstahl mit Teilflächen A₁, A₂), K0469 (Blechteil mit Langloch und Bohrung), K0471 (Gleichgewichtsarten).
- Stichprobe: AP-Beispiel Winkelstahl 60 × 40 × 10: x₀ = (3 · 6 + 0,5 · 3) : 9 = 2,17 cm und y₀ = (0,5 · 6 + 2,5 · 3) : 9 = 1,17 cm. Der OCR-Text zeigt «22» und «12», also mm ✓. Bei uns gibt es keine Aufgabe.

#### AP 2.3.1 Geradlinige Bewegung ↔ physik/bewegungen (53, Stufen 1/2/3: 16/30/7)
- Niveau: Passt, und es gibt viel mehr Aufgaben als im AP (Fertigungsbezug, QN-Aufgaben v45–v48). Die zusammengesetzte Bewegung (Fluss, Kran v29–v33) ist da.
- Fehlt (Aufgabenarten):
  - Weg-Zeit-Diagramm im Physik-Kapitel. Es gibt nur dg9/dg24 in `mathe/diagramme`. In `physik/bewegungen` fehlt es ganz. Es fehlen: Diagramm lesen (34/1–4), Diagramm mit Pause und mittlerer Geschwindigkeit (35/9–10), **Begegnung zweier Bewegungen** mit Zeit und Ort (Beispiel 34/2, 35/7–8, rot).
  - Tachometer-Anzeigefehler in % (32/5–6).
  - Geschwindigkeit in Knoten als Einheitenfalle (32/9–10).
  - p-Auswahl: Was zeigt die Steigung? Welche Form hat die Gerade bei v = 0? (35/p1–p4)
- Vielfalt: Gut (umgekehrt 13, Fehler 4, was wäre wenn 3, schätzen 2, Tabelle v51). Aber 26 von 53 Aufgaben sind «rechnen» mit derselben Form «Wie gross ist v / t / s?». Nur v32 ist ein Bild, das man deuten muss.
- Fehlende Themen: s-t-Diagramm, Begegnung, gleichförmige und ungleichförmige Bewegung unterscheiden (Begriff aus der QN «Definition gleichförmig»).
- Vorlagen: K0473 (Bewegungsdiagramm mit Begegnung), K0477 (s-t mit Pause, abschnittsweise), K0472 (s-t mit Steigungsdreieck).
- Stichprobe: v30 (Boot quer, Abtrieb = v_S · b : v_B) gegen AP 36/5: 200 m Breite, 120 m Abtrieb, v_W = 1,2 m/s → t = 100 s, v_Boot = 2 m/s, v_res = √(2² + 1,2²) = 2,33 m/s. Dieselbe Logik wie unsere Aufgabe ✓.

#### AP 2.3.2 Gleichmässige Kreisbewegung ↔ physik/bewegungen v14–v28, v39, v48, v52, v53 + physik/umfangskraft (25, Stufen 1/2/3: 10/10/5)
- Niveau: Umfangsgeschwindigkeit und Drehzahl sind stark (inkl. umgekehrt). ω und die Umlaufzeit T kommen nur in v39 vor.
- Fehlt (Aufgabenarten):
  - Formel herleiten: t aus Drehwinkel und T (39/19), φ = ω · t (39/20).
  - Begründen am rollenden Rad: Der Auflagepunkt P steht still, der oberste Punkt Q fährt mit 2v (39/21–22). Das ist ideal als Auswahl- oder Begründungsaufgabe.
  - Umlaufzeit T aus n (38/1–2).
  - Rad → Fahrzeuggeschwindigkeit plus ω (38/3–4).
- Vielfalt: In `umfangskraft` gut (Bild deuten u22, Fehler u15/u21, schätzen u17/u20, Kette u5/u12/u13). Im Kreis-Teil von `bewegungen` sehen v14–v17 fast gleich aus (d, n → v).
- Fehlende Themen: Winkelgeschwindigkeit ω als eigene Grösse (Einheit 1/s, rad), Umlaufzeit T.
- Vorlagen: K0481 (abrollendes Rad mit P und Q).
- Stichprobe: v39 gegen AP 38/Beispiel (d = 0,2 m, n = 1450/min): ω = 2π · 1450/60 = 151,8 1/s, v = ω · r = 15,18 m/s. AP-Lösung: 151,8 1/s und 15,18 m/s ✓. Unsere Formel ω = 2π · n mit n in 1/s stimmt.

#### AP 2.4 Reibung ↔ physik/reibung (28, Stufen 1/2/3: 9/15/4)
- Niveau: Passt und hat mehr Aufgaben als das AP (8 Aufgaben). Rollreibung rechnen wir mit f in mm nach TB (F_R = f · F_N : r), das AP mit einer Zahl ohne Einheit. Nach der Regel «Basis TB» ist das kein Mangel. Es fehlt die rote AP-Aufgabe 41/8: Ab welchem Moment dreht ein Antriebsrad durch, und welche Beschleunigung ist höchstens möglich? Das ist Reibung + Drehmoment + F = m · a, also genau der Stoff des 4. Semesters.
- Fehlt (Aufgabenarten):
  - Mehrscheibenkupplung mit Reibflächen zählen (41/7: 4 Scheiben × 2 Flächen = 8).
  - Scheibenbremse umgekehrt: beidseitig, F_N gesucht (41/5).
  - Kraftersparnis Gleit- gegen Wälzlager in % (40/4d).
  - Masse aus der Schiebekraft (40/3, umgekehrt bis m).
  - p-Auswahl: «µ < µ₀ < 1, welche Aussage stimmt?» und «Wovon hängt F_R ab?» (41/p3–p4). r6 deckt nur die Fläche ab.
- Vielfalt: Gut (Tabelle rt4, Fehler r7/cr3, was wäre wenn r6, umgekehrt 5, Kette 4).
- Fehlende Themen: Haftgrenze am Antriebsrad (Reibung als nützliche Kraft).
- Vorlagen: K0486 (Mehrscheibenkupplung im Halbschnitt), K0484 (Scheibenbremse beidseitig), K0485 (Friktionspresse).
- Stichprobe: AP 40/4 nachgerechnet: 0,25 · 6,4 kN = 1,6 kN, 0,15 · 6,4 = 0,96 kN, 0,002 · 6,4 kN = 12,8 N, Ersparnis 98,7 % ✓. **Fehler im AP-Lösungsbuch 41/7c (am Seitenbild geprüft, Lösungs-PDF S. 24):** Dort steht M = 384 N · 0,125 m = 48 Nm. Die Aufgabe nennt aber den mittleren *Durchmesser* 125 mm, also r = 0,0625 m und **M = 24 Nm**. In 41/7a steht «0,80» statt µ = 0,080 (das Resultat 48 N ist richtig). Das ist genau der Fehlwert, den unser rbx1 schon abfängt («Durchmesser als Hebelarm»). Er eignet sich gut als Aufgabe «Fehler finden». Kleinere Druckfehler in 41/8: «4,15 kN» statt 4,25 kN, «3,04 kN» statt 3,40 kN. Die Endwerte 1,70 kN, 459 Nm und 2,27 m/s² stimmen. Bitte in `docs/VERBESSERUNGEN.md` oder `INHALT.md` («Bekannte Fehler») nachtragen.

### Konkrete Vorschläge (priorisiert)
| Prio | Kapitel | Vorschlag (neue Aufgabe/Änderung) | AP-Vorlage | Bild-Vorlage | Aufwand S/M/L |
|---|---|---|---|---|---|
| 1 | physik/bewegungen | Neue Lernkarte «Weg-Zeit-Diagramm»: a) v aus Steigung lesen, b) Diagramm mit Pause → mittlere Geschwindigkeit, c) **Begegnung** zweier Fahrzeuge (Zeit und Ort ablesen und nachrechnen), d) Auswahl «Steigung bedeutet …». Baustein `B.linien` aus mathe/diagramme wiederverwenden. | 34/Bsp 2, 35/7, 35/8, 35/9–10, 35/p1–p4 | K0473, K0477, K0472 | M |
| 1 | physik/reibung | Rote Kette «Antriebsrad dreht durch»: Achslast → Haftreibkraft je Rad → Moment am Rad → maximale Beschleunigung (F = m · a). Mit Fehlwert «nur ein Rad». | 41/8 | – (eigenes Bild Pkw-Achse) | M |
| 1 | physik/reibung | «Fehler finden: Lamellenkupplung»: Lösungsweg mit r = Durchmesser (48 statt 24 Nm). Dazu Zwillingsaufgabe: Reibflächen zählen (4 Scheiben × 2). | 41/7 (Fehler im Lösungsbuch) | K0486 | S |
| 1 | physik/drehmoment | Zwei rote Aufgaben «Hebel hintereinander»: Bolzenschneider (zwei zweiseitige Hebel, Kraft von Hebel 1 ist Last von Hebel 2) und Vorschneider. Die Stufe 3 im Kapitel steigt damit von 3 auf 5. | 27/7, 27/8 | K0455 | M |
| 1 | physik/einheiten | Ausbau auf rund 20 Aufgaben mit Stufe 3. Neu: Dichte kg/m³ ↔ g/cm³ ↔ kg/dm³ (umgekehrt), v_c m/min ↔ mm/s, «Einheit aus Formel herleiten» (ρ = m : V, v = s : t, M = F · l), Auswahl «Welche Grössen darf man addieren?», Rechnen mit Vorsätzen (ms · kA). Mindestens 3 Auswahlfragen und 1 Tabelle. | 7/13–18, 8/3–6, 9/1–4, 7/p3–p6 | Tabelle als Bild (eigenes) | M |
| 1 | mathe/volumen oder physik/kraefte-zerlegen | Kombinierte rote Aufgaben: Holzbalken an Seilgehänge (Volumen → m → F_G → Seilkraft) und Stahlkugel am Seil ausgelenkt (Kugelvolumen → F_G → waagrechte Haltekraft). Passt zu QN «Masse, F_G» und «Kräfte». | 24/13, 24/14 | K0443 | M |
| 2 | physik/arbeit-energie (Lernkarte feder) | Federlänge: «Feder L₀ = 180 mm, R = 9 N/mm, F = 900 N → Länge?» mit Fehlwert «nur den Federweg angegeben». Zwilling: Sackwaage mit R in N/cm (Einheitenfalle). | 22/11, 22/12, 22/17, 22/18 | K0438 | S |
| 2 | physik/arbeit-energie (Lernkarte feder) | Federschaltung parallel und in Reihe (gleiche Federn): Gesamtweg bei Last. Dazu «mehrere Federn tragen gemeinsam» (Kupplung mit 8 Federn, Fahrzeugachse mit 2 Federn aus Masse). | 22/8, 22/9, 22/15, 22/16 | K0439 | M |
| 2 | physik/lagerkraefte oder physik/drehmoment | Kleine Lernkarte «Schwerpunkt»: Winkelstahl aus zwei Rechtecken, Blech mit Bohrung (negative Fläche), Auswahl «Bohrung grösser → S wandert …», Gleichgewichtsarten. Werte aus der TB-Schwerpunkttabelle. | 30/Bsp 2, 31/3–6, 31/p1–p2 | K0467, K0469, K0471 | M |
| 2 | physik/bewegungen | ω und T: «Umlaufzeit T aus n», «Rad 0,64 m bei 90 km/h → ω und n» und Formel herleiten «t aus φ und T» (Auswahl von 4 Formeln). | 38/1–3, 39/19–20, 39/p1, 39/p4 | – | S |
| 2 | physik/bewegungen | Begründen «Rollendes Rad»: Welcher Punkt steht still, welcher fährt mit 2v? Auswahl mit Bild. | 39/21–22 | K0481 | S |
| 2 | mathe/allgemein (Winkel) oder physik/bewegungen | Winkel im Bogenmass: α = b : r in rad und in Grad (Steuerhebel, Bremsbacke). Danach wiederverwenden in v48. | 12/3, 12/5, 12/Lehrteil | K0403, K0404 | S |
| 2 | physik/drehmoment | Seilwinde mit Seildicke: Hebelarm bis Seilmitte, Trommel-⌀ = 2 · r − d_Seil (umgekehrt). Dazu Kran mit zulässigem Lastmoment in MNm → Ausladung (Einheitenfalle). | 28/14, 25/6 | K0460 | S |
| 2 | physik/kraefte-addieren | Spannrolle umgekehrt: Riemenkraft und Umschlingung gegeben → Andruckkraft und Richtung der Rolle. Und drei Kräfte im Gleichgewicht, nur Beträge gegeben → Winkel gesucht (Kosinussatz umgekehrt, rot). | 15/15, 15/17 | K0419 | M |
| 2 | physik/bewegungen | Tachometer-Anzeigefehler in % (Teststrecke 1 km, Zeit gemessen) und Schiffsgeschwindigkeit in Knoten. Neue Einheit, gute Übung für Prozent. | 32/5, 32/6, 32/9 | – | S |
| 2 | physik/reibung | Auswahlfragen wie p-Aufgaben: «µ < µ₀ < 1: welche Aussage stimmt?», «Wovon hängt F_R ab?» (5 Antworten). Dazu Kraftersparnis Wälz- gegen Gleitlager in % und Masse aus der Schiebekraft (umgekehrt). | 40/3, 40/4d, 41/p3, 41/p4 | K0482 | S |
| 3 | physik/kraefte-zerlegen | Messreihe als Tabelle: Last an zwei Kraftmessern bei 0°/60°/90°/120°/170° ausfüllen, dann Auswahl «Was fällt auf?» (Kraft wächst gegen 180° stark an). | 18/1, 18/2d, 19/3 | K0425 | S |
| 3 | physik/kraefte-addieren | Begriffsaufgabe zum Bild: drei Masten mit gleich grosser Kraft → Zug, Druck oder Biegung zuordnen. Dazu räumliche Resultierende am Drehmeissel (F_H, F_V, F_R). | 14/2, 16/21 | K0413, K0422 | S |
| 3 | mathe/volumen | Begründen Masse und Gewichtskraft: Balkenwaage oder Kraftmesser auf dem Mond (Auswahl), Last aus der Seiltragkraft mit Seileigengewicht (umgekehrt). | 23/5–8 | – | S |

### Wichtigste 3 Befunde
1. **Lücken in der Breite, nicht im Kern:** Kräfte, Hebel, Bewegung und Reibung sind auf AP-Niveau. Es fehlen das Weg-Zeit-Diagramm mit Begegnung (bewegungen), die Feder (nur 7 statt 22 Aufgabenideen), der Schwerpunkt (gar nichts) und das Bogenmass. `physik/einheiten` ist zu dünn und alle Aufgaben sehen gleich aus (10 Textaufgaben, kein Bild, keine Stufe 3).
2. **Die obere Stufe fehlt:** Elias hat alle Physik-QN mit 6,0 gemacht. Es fehlen die roten AP-Kombinationen: Rad dreht durch (41/8), Hebel hintereinander (27/7–8), Volumen → F_G → Seilkraft (24/13–14). In drehmoment sind nur 3 von 26 Aufgaben Stufe 3.
3. **Die Stichproben stimmen:** a10, z2, z4, d9 und v39 stimmen mit dem AP-Lösungsbuch überein. **Das Lösungsbuch selbst hat einen Fehler** in 41/7c (Mehrscheibenkupplung): Dort steht 48 Nm, richtig sind 24 Nm, weil der Durchmesser als Hebelarm genommen wurde. Ich habe das am Seitenbild geprüft. Dazu kommen Druckfehler in 41/7a und 41/8. Das eignet sich als Aufgabe «Fehler finden» und sollte unter «Bekannte Fehler» eingetragen werden.


---

## Block 2: Arbeit, Leistung, Wirkungsgrad, einfache Maschinen, Übersetzung, Druck, Strömung (AP 2.5–2.9, 4)

### Kurzurteil
- Das Niveau passt in fast allen Kapiteln. Bei Leistung und Übersetzung liegen wir sogar über dem AP (viele Ketten- und Stufe-3-Aufgaben aus RB/TB/MW).
- Die Vielfalt ist schon gut: Fehler finden, Umgekehrt, Schätzen, Was wäre wenn, Bild deuten. Drei AP-Aufgabenarten fehlen aber fast überall: **Wertetabelle oder Kennlinie auswerten**, **Formel herleiten** und **p-Aufgaben mit 5 Antworten zu Einheiten und Formeln**.
- Die grösste Lücke ist **Druck**. Schweredruck, Auftrieb und Boyle-Mariotte haben zusammen nur 5 Aufgaben (AP: über 70). Es fehlen Kombi-Aufgaben wie Bremsanlage oder Schwimmerventil. Druck kommt im Lehrplan im 5. Semester.
- **Schiefe Ebene und Keil:** Es fehlen die Abwärtsbewegung (Bremskraft), der symmetrische Spaltkeil mit Selbsthemmung und der Schraubenflaschenzug.
- Prüfungsnah ist zuerst W, P, η (4. Semester). Dort fehlen nur Tabelle/Kennlinie, Herleiten und Arbeit mit schräger Kraft.

### Pro Abschnitt

#### AP 2.5.1 Arbeit ↔ physik/arbeit-energie (32 Aufgaben, Stufen 1/2/3: 13/14/5)
- Niveau: passt. AP 2.5.1 ist leicht (Kraft mal Weg, Hubarbeit, Wassermenge im Pumpspeicherwerk). Unsere Aufgaben gehen mit Feder und Energie (das ist AP 3.3) weiter.
- Fehlt (Aufgabenarten):
  - Arbeit mit **schräger Kraft**, W = F · s · cos α (AP 42/4 Schlepplift). Das Wort cos kommt im Kapitel nicht vor.
  - **Vorzeichen der Arbeit:** zugeführt oder abgegeben, Bremsarbeit (AP 43/9–10).
  - **Formel herleiten:** W = M · 2π · n_z (AP 43/15–16). Arbeit bei Drehbewegung fehlt ganz.
  - Umgekehrt beim Pumpspeicherwerk: aus kWh das Wasservolumen oder die Fallhöhe (AP 43/13–14). Unser ab7 rechnet nur vorwärts.
  - p-Aufgaben zu Einheiten: 1 J = 1 W·s = 1 N·m (AP 43/p1–p4).
- Vielfalt: gut (Fehler finden a7, af3, ca3; Kennlinie af4; Schätzen ca5). Es gibt nur ein Diagramm.
- Fehlende Themen: Arbeit mit schräger Kraft, Arbeit bei Drehung.
- Vorlagen: K0488 (Schlepplift, schräge Kraft), K0489 (Zug: Zugkraft gegen Bremskraft), K0491 (Pumpspeicherwerk).
- Stichprobe: AP 42 Beispiel Hubstapler (20 kN · 2 m = 40 kJ) und AP 42/5 (250 kg · 10 · 1,7 = 4,25 kJ). Gleicher Weg wie a2/abx1. Bei uns g = 9,81 (TB), das ist korrekt. Keine Abweichung.

#### AP 2.5.2 Leistung + 2.5.3 Wirkungsgrad ↔ physik/leistung-wirkungsgrad (46 Aufgaben, 10/23/13)
- Niveau: passt bis sehr gut. Rote AP-Aufgaben wie 49/17 (Drehmaschine mit Kette) oder 49/18 (Lok mit Fahrwiderstand) haben bei uns Gegenstücke (p15, p28, p37, p41, p46).
- Fehlt (Aufgabenarten):
  - **Messwert-Tabelle auswerten** (AP 48/7, 48/8): P_zu und η pro Zeile rechnen, dann «Bei welcher Drehzahl ist η am grössten?». Das steht in STIL.md als Stufe 5 und fehlt komplett.
  - **η-Kennlinie lesen** (AP 49/3 mit 49/15–16): Leistung ablesen, dann Arbeit über den Tag und mittleren Wirkungsgrad rechnen.
  - **Formel herleiten:** η aus P_ab und P_v (AP 47/5–6), P = M · n : 9550 aus P = M · ω (AP 45/24). p20 benutzt die Formel nur. In p1 steht die Herleitung nur im Lösungsweg.
  - **Arbeitswirkungsgrad über einen Zyklus**, z. B. Pumpspeicher: Speichern und Entladen (AP 48/13–14, rot).
  - Auswahl mit 5 Antworten zu Formeln und Einheiten (AP 46/p1–p4, 49/p1–p5). Wir haben p45 und p24, das ist wenig.
  - Erklären: «Wie ändert sich P, wenn n steigt und M gleich bleibt?» (AP 45/15, 45/16).
- Vielfalt: hoch. Viele Ketten sehen aber gleich aus (Blockbild `fluss` mit 2–3 Kästchen). Tabelle und Diagramm fehlen als Darstellung.
- Fehlende Themen: keine grossen. Leistung an Kupplungen (AP 46/25–29) gehört zu Reibung/Festigkeit, nicht zwingend hierhin.
- Vorlagen: K0498 (Kennlinie η über P_ab), K0496 (Wasserkraftwerk mit Wirkungsgradkette), K0497 (Pumpstation), K0499 (Drehvorgang mit Schnittkraft), K0492 (Motorbremse).
- Stichprobe:
  - AP 47 Beispiel 2 (7,5 kW, η 0,85 · 0,65 → 4,14 kW): gleicher Weg wie p6, stimmt.
  - AP 49/17: v = π · 0,18 m · 200/min = 1,885 m/s, P_ab = 1131 W, P_zu = 1131 : (0,9 · 0,8) = 1571 W. Lösungsbuch: 1,57 kW. Stimmt.
  - **Buchfehler gefunden:** In Tabelle 48/2 heisst die mittlere Spalte «Verlustleistung P_v», die Werte sind aber die Leistungsaufnahme. Das Lösungsbuch kommt mit η = 1/2 = 0,5 nur so zum Ergebnis. In seiner Zeile «Leistungsaufnahme» stehen dafür die Verlustleistungen (1, 3, 5 …). Am Seitenbild geprüft (PDF S. 45). Das taugt als Aufgabe «Fehler finden». Bitte in INHALT.md bei «Bekannte Fehler» nachtragen.

#### AP 2.6 Schiefe Ebene, Keil + 2.7.1–2.7.2 Rollen, Flaschenzüge ↔ physik/einfache-maschinen (43 Aufgaben, 15/23/5)
- Niveau: passt bei Rollen und Flaschenzug. Bei der schiefen Ebene mit Reibung ist es etwas zu leicht: Es gibt nur m12, und m12 fragt nur nach F_H, F_R und F_Z. AP 52/5–6 und 53/11–12 fragen zusätzlich Arbeit, Reibarbeit, Gesamtreibzahl und Zugleistung. Stufe 3 gibt es nur 5-mal, davon 4 bei Schrauben.
- Fehlt (Aufgabenarten):
  - **Abwärtsbewegung und Bremskraft:** F_Z = F_G · (μ · cos α − sin α) (AP 52/3–4, 52/9–10). Die Formel fehlt ganz.
  - **Grenzfälle α = 0° und α = 90° einsetzen** und erklären (AP 53/13–14).
  - **Herleiten:** F_H : F_N = tan α (AP 51/16), tan ρ = μ (AP 53/15), «gleiche Arbeit wie senkrecht heben» beweisen (AP 51/15; m43 deckt das nur teilweise ab).
  - Begründen: Passstrasse mit Kehren (AP 51/13), Körper bleibt liegen oder rutscht bei F_R gegen F_H (AP 53/17).
  - Umgekehrt mit Verhältnissen: «F_N = 99 % von F_G, wie gross ist α?» (AP 51/17–18).
- Vielfalt: gut (Bild deuten m5, Fehler finden m6/m31/m42, Schätzen m8/m19, Was wäre wenn m20/m23, Kraft-Weg-Diagramm m43).
- Fehlende Themen:
  - **Symmetrischer Spaltkeil:** F_N = F : (2 · sin(β/2)) und Selbsthemmung tan(β/2) < μ (AP 54/1–8). Bei uns gibt es nur Stellkeil und Keiltrieb (m21, m22, m37).
  - **Schraubenflaschenzug:** F_1 = F_2 · d_2 · z_1 : (2 · d_1 · z_2) (AP 56/3, 57/9–10). Die Wörter Haspel und Kettennuss kommen im Kapitel nicht vor. Das passt gut zu Schnecke (u32/u33) und ist Konstrukteur-nah.
- Vorlagen: K0504 (Abwärtsbewegung mit Reibung), K0505 und K0506 (Spaltkeil mit Kraftecken), K0511 (Schraubenflaschenzug), K0512 (Sechsrollen-Flaschenzug).
- Stichprobe:
  - AP 52/5 (300 kg, s = 3 m, h = 1 m, μ = 0,5): α = 19,47°, F_Z = 3 kN · (0,5 · 0,9428 + 0,333) = 2,414 kN, W = 7,24 kN·m, W_R = 4,24 kN·m. Der Weg in m12 ist identisch (F_H + μ · F_G · cos α). Es fehlen nur die Arbeitsteile.
  - AP 57/1 (112 kg, 4 tragende Seile, 0,6 m → 280 N und 2,4 m): Weg wie m3, stimmt.

#### AP 2.7.3 Riemen- und Zahnradtriebe ↔ maschinen/uebersetzung (51 Aufgaben inkl. MW/RB, 12/25/14; Physik-Teil ≈ u1–u35)
- Niveau: deutlich über dem AP (zwei- und dreistufig, Zahnstange, Schnecke, Ketten bis zur Last). Das passt.
- Fehlt (Aufgabenarten):
  - **Riementrieb mit Durchmessern** (d_1 · n_1 = d_2 · n_2, AP 58/1–2) gibt es in diesem Kapitel nicht. Nur rk19 im Kapitel Riemen und Ketten rechnet so.
  - **Höchstdrehzahl aus v_max** rückwärts: Winkelpolierer, v ≤ 26 m/s → zulässige Motordrehzahl (AP 58/6). Wichtig für Schleifscheiben.
  - **Velo bis zur Fahrgeschwindigkeit** und Gänge vergleichen (AP 58/7–8). u35 endet bei n_2 und hat kein Bild.
- Vielfalt: sehr gut (Drehsinn, Schema lesen, Fehler finden, Kontrolle n_1 : n_2 = z_2 : z_1).
- Fehlende Themen: keine.
- Vorlagen: K0513 (Riementrieb treibend/getrieben), K0419 (Keilriementrieb mit Spannrolle).
- Stichprobe:
  - AP 58/1 (80/200 mm, 1440/min → n_2 = 576/min, i = 2,5): Weg wie rk19, stimmt.
  - AP 58/7 (40/24 Zähne → i = 0,60): gleiche Definition i = z_2 : z_1 wie u35, stimmt.
  - AP 58/6 selbst nachgerechnet: n_2 = 26 : (π · 0,176) = 47/s = 2820/min, n_1 ≈ 23 000/min. Stimmt mit dem Lösungsbuch.

#### AP 2.8 Auflagedruck ↔ werkstoff/festigkeit (Teil Flächenpressung, ca. 8 Aufgaben)
- Niveau und Arten passen (QN-nah, Kreisfläche geübt). Was fehlt, ist klein: Druckeinheiten-Auswahl (AP 59/p1) und Körner oder Zirkelspitze als «riesiger Druck auf kleiner Fläche» (AP 59/3–4) zum Schätzen. Kein Handlungsbedarf.
- Vorlagen: K0515 (Führungslager), K0516 (Balkenlager).

#### AP 2.9 Statik der Flüssigkeiten und Gase ↔ physik/druck (28 Aufgaben, 7/15/6)
- Niveau:
  - **Stempeldruck, Presse, Zylinder:** passt. dr16 entspricht AP 61/16. Im AP kommen dazu die Hübe und W_1 = W_2.
  - **Schweredruck (dr6, dr8), Auftrieb (dr7) und Boyle-Mariotte (dr26):** zu dünn. Dort fehlen die Stufen 2–3 ganz.
- Fehlt (Aufgabenarten):
  - **Bremsanlage als Kette:** Pedalhebel → Hauptzylinder → Druck → Radzylinder (AP 61/1, 61/3, 61/7–10). Diese Kette Hebel + Druck ist prüfungsnah, und es gibt keine einzige Aufgabe mit «Brems».
  - **Schweredruck umgekehrt und mit Kraft:** Leck im Boot (F = p · A, AP 62/7), Taucherglocke mit p_abs (AP 62/4), Hausleitung: Manometer im Keller und im 2. OG (AP 62/3), Spundwand mit Druck in mittlerer Tiefe (AP 62/10, rot).
  - **Auftrieb messen:** Kraftmesser in Luft, Wasser und Öl → Volumen und Dichte (AP 65/9–10). **Schwimmen und Eintauchtiefe** (Ponton, Boot, AP 66/19–20).
  - **Schwimmerventil** mit Hebel + Auftrieb + Zuflussdruck (AP 65/11–12, rot). Eine ideale Konstrukteur-Kombiaufgabe.
  - **Boyle-Mariotte:** Gasverbrauch aus dem Flaschendruck (AP 69/11), Reifen, Auswahlfrage Velopumpe (AP 70/p1, gute Falle Überdruck oder absolut), Messreihe auswerten mit Fehler in Prozent (AP 70/19).
  - Begründen: Warum Öl und nicht Luft in der Presse (AP 68/1), hydrostatisches Paradoxon (dr8 vorhanden).
  - Druckeinheiten mit hPa, mbar, mm Hg (AP 62/2). dr2 deckt nur bar, Pa, N/cm² und mbar ab.
- Vielfalt: bei Kolben/Presse gut, bei Schweredruck, Auftrieb und Gas fehlt sie (je 1 Aufgabe, nur vorwärts).
- Fehlende Themen: siehe oben. Boyle-Mariotte steht nur in maschinen/fuegen (Gasvorrat).
- Vorlagen: K0523 (Flüssigkeitsbremsanlage), K0521 (Bremszylinder mit Pedalhebel), K0533 (Schwimmerventil mit Hebel 70/105/280), K0532 (Körper am Kraftmesser), K0539 (Plattenfeder-Manometer), K0537 (V-p-Diagramm).
- Stichprobe:
  - AP 61/12 (F_2 = 120 N · 180/6 = 3600 N): Weg wie dr14, stimmt.
  - AP 68 Beispiel 1 (absoluter Druck 0,3 MPa → V_2 = 0,33 l): gleiche Logik wie dr26 (p_e + 1 bar), stimmt.
  - AP 69/11: (58 − 52) bar · 40 l = 240 l. Stimmt mit dem Lösungsbuch.

#### AP 4 Strömung ↔ physik/druck (Karte strom, dr19–dr22; Stufen 0/3/1)
- Niveau: Die Kontinuitätsgleichung passt. Die Bernoulli-Gleichung (AP 4.2) ist nicht im TB und nicht im Lehrplan. Sie ist nur als Vertiefung möglich.
- Fehlt (Aufgabenarten):
  - **Massenstrom** ṁ = ρ · V̇ (AP 103 Beispiel, Ölbrenner 103/1–3, mit Einheiten l/h, kg/h und Gallonen). Kommt bei uns nicht vor.
  - **Behälter füllen:** Steiggeschwindigkeit und Füllzeit (AP 103/4–5). Das ist eine schöne Kette Q = A · v → v_Becken → t.
- Vorlagen: K0618 (Strömung durch Rohr, A · s), K0619 (Rohrverengung Ø100 auf Ø50).
- Stichprobe: AP 103 Beispiel (Ø100 auf Ø50, v_1 = 0,5 m/s → v_2 = 2 m/s): gleiches Prinzip wie dr20/dr22 (halber Durchmesser, vierfache Geschwindigkeit). Stimmt.

### Konkrete Vorschläge (priorisiert)
| Prio | Kapitel | Vorschlag (neue Aufgabe/Änderung) | AP-Vorlage | Bild-Vorlage | Aufwand S/M/L |
|---|---|---|---|---|---|
| 1 | leistung-wirkungsgrad | Prüfstand-Tabelle: 5–6 Messpunkte (n, P_v, P_ab). Pro Zeile P_zu und η rechnen, dann die Drehzahl mit dem besten η wählen | 48/7, 48/8 | eigene HTML-Tabelle | M |
| 1 | leistung-wirkungsgrad | η-Kennlinie lesen: η bei zwei Lasten ablesen, Arbeit pro Tag und mittleren Wirkungsgrad rechnen (rot) | 49/15–16 | K0498 | M |
| 1 | druck | Bremsanlage als Kette: Pedalhebel → Hauptzylinder → p → Radzylinder, dazu Was wäre wenn mit grösserem Hauptzylinder | 61/1, 61/3, 61/8 | K0523, K0521 | M |
| 1 | arbeit-energie | Arbeit mit schräger Kraft (Schlepplift, Wagen an der Deichsel): F_s = F · cos α, umgekehrt die Seilkraft aus der Arbeit | 42/4 | K0488 | S |
| 1 | einfache-maschinen | Schiefe Ebene abwärts: Bremskraft für Lkw/Kiste mit F_Z = F_G · (μ · cos α − sin α); Auswahl «rutscht / bleibt / gleichmässig» | 52/3–4, 52/9, 53/17 | K0504 | M |
| 1 | einfache-maschinen | m12 erweitern oder Zwilling: mit s und h gegeben, zusätzlich W, W_R und Zugleistung bei v | 52/5–6, 53/12 | K0503 | S |
| 2 | druck | Schwimmerventil: Auftrieb + Hebel + Zuflussdruck → Eintauchtiefe (rot, Konstrukteur-Bezug) | 65/11–12 | K0533, K0534 | L |
| 2 | druck | Auftrieb messen: Kraftmesser in Luft, Wasser, Öl → V und ρ, umgekehrt fragen; dazu Eintauchtiefe eines Pontons | 65/9, 66/20 | K0532 | M |
| 2 | druck | Schweredruck-Familie: Leck im Boot (Kraft), Hausleitung im OG, Taucherglocke mit p_abs | 62/3, 62/4, 62/7 | K0539 | M |
| 2 | druck | Boyle-Mariotte: Gasflasche nach dem Schweissen (verbrauchte Liter), Auswahlfrage Velopumpe (Falle Überdruck) | 69/11, 70/p1 | K0537 | S |
| 2 | einfache-maschinen | Spaltkeil: F_N = F : (2 · sin(β/2)) für Axt/Meissel, Selbsthemmung tan(β/2) < μ (umgekehrt: grösster Keilwinkel) | 54/1–8 | K0505, K0506 | M |
| 2 | einfache-maschinen | Schraubenflaschenzug: Haspelkraft und umgekehrt die Gangzahl der Schnecke; Auswahl «welche Teile sitzen auf einer Achse» | 57/9–10, 57/p2 | K0511 | M |
| 2 | uebersetzung | Winkelschleifer: aus v_max die zulässige Motordrehzahl über das Kegelradpaar (umgekehrt, Sicherheit) | 58/6 | K0513 | S |
| 2 | leistung-wirkungsgrad, arbeit-energie | «Formel herleiten» als Auswahl oder Lückenschritt: η aus P_ab und P_v; P = M · n : 9550 aus P = M · ω; W = M · 2π · n_z | 47/5–6, 45/24, 43/15 | – | M |
| 2 | leistung-wirkungsgrad | p-Aufgaben-Block mit 5 Antworten: Einheitengleichungen (1 J = 1 W·s, 1000 N·m/s = 1 kW), Begriff Verlustleistung, η im Leerlauf | 43/p1–p4, 46/p2, 49/p2–p5 | – | S |
| 2 | leistung-wirkungsgrad | Fehler finden in einer Tabelle: falsch beschriftete Spalte erkennen (P_v statt P_zu), nach dem echten Buchfehler in Tabelle 48/2 | 48/8 | Tabelle | S |
| 3 | druck | Massenstrom und Behälter füllen: Ölbrenner in kg/h ↔ l/h; Steiggeschwindigkeit und Füllzeit eines Tanks oder Beckens | 103/2–5 | K0618, K0619 | M |
| 3 | uebersetzung | u35 zur Kette erweitern: Velo mit Bild, Fahrgeschwindigkeit, Berg- gegen Schnellgang vergleichen | 58/7–8 | K0513 (Stil) | S |
| 3 | einfache-maschinen | Begründen/Grenzfälle: α = 0° und 90° in die Formeln einsetzen; Passstrasse mit Kehren; F_H : F_N = tan α herleiten | 51/13, 51/16, 53/13–14 | K0500 | S |
| 3 | leistung-wirkungsgrad | Pumpspeicher-Zyklus: nachts pumpen, tags abfahren → Wirkungsgrad Speichern-Entladen (rot, Vertiefung) | 48/13–14 | K0491, K0496 | M |

### Wichtigste 3 Befunde
1. **Es fehlen Tabellen und Kennlinien.** Diese Aufgabenart (STIL.md Stufe 5) gibt es im ganzen Block nicht. Schon zwei Aufgaben in leistung-wirkungsgrad (AP 48/7, 49/15) würden die Lücke im prüfungsnahen Thema W, P, η schliessen.
2. **Druck ist ausser bei Kolben und Presse zu dünn.** Schweredruck, Auftrieb und Gas haben zusammen 5 Aufgaben, alle vorwärts gerechnet. Bremsanlage und Schwimmerventil fehlen als Konstrukteur-Ketten.
3. **Bei der schiefen Ebene und beim Keil fehlen ganze Formeln:** Abwärtsbewegung/Bremskraft, Spaltkeil mit Selbsthemmung, Schraubenflaschenzug. Dazu kommt der Buchfehler in Tabelle 48/2 (Spalte «P_v» enthält in Wahrheit P_zu). Er taugt als Aufgabe «Fehler finden» und gehört in INHALT.md.


---

## Block 3: Technische Mechanik (AP 3.1–3.3: Auflagerkräfte, Fachwerk, Festigkeitslehre, beschleunigte Bewegung, F = m · a, Kreisbewegung, mechanische Energie)

### Kurzurteil (3–5 Zeilen)
- Das Grundniveau passt. Stufe 1–2 der App liegen auf der Höhe der leichten und mittleren AP-Aufgaben. Die Lösungswege rechnen richtig: Stichproben mit 72/6, 81/6, 81/7, 78/7 und 93/4 stimmen.
- Die obere Stufe fehlt in drei Bereichen: **Biegemoment bei mehreren Lasten**, **F = m · a mit Fahrwiderstand bzw. Reibgrenze** und **Energiesatz mit Reibverlust oder Anfangsgeschwindigkeit**. Gerade dort hat das AP die roten Aufgaben.
- Vielfalt: Die Fragefamilien sind gut gemischt (umgekehrt, Fehler finden, Was wäre wenn). In der Form sind die Aufgaben aber gleich. Fast jede Aufgabe hat ein Bild mit den fertigen Werten. Es fehlen Aufgaben **nur mit Text und eigener Skizze**, **Messwert-Tabellen**, **gemischte Einheiten** (daN, cm, MN im selben Bild) und **überflüssige Angaben**.
- Zuordnung in `INHALT.md` korrigieren: Die Kinematik aus AP 3.2.1 (v = a · t, s = a · t² : 2) steht in `physik/bewegungen` (Karte «beschleunigt», 8 Aufgaben), nicht in `physik/beschleunigung`. E-Modul und Hooke stehen in `werkstoff/pruefung` (Karte «hooke»). `physik/biegen` ist **Blechbiegen** (Zuschnitt, Ausgleichswert v, Rückfederung) und passt nicht zu AP 3.1.3.4 Biegemoment. Biegemoment und Widerstandsmoment stehen in `werkstoff/festigkeit` (Karte «biegung», f28–f33).

### Pro Abschnitt

#### AP 3.1.1 Auflagerkräfte (S. 71–73, 18 Aufg. + p1) ↔ physik/lagerkraefte (35 Aufgaben, Stufen 1/2/3: 11/15/9)
- **Niveau:** Passt gut, oben sogar etwas über dem AP. l30 (Laufkran in zwei Stellungen), l31 (Wie weit darf die Katze fahren?), l32 (Seilwinde kombiniert) und l35 (Gabelstapler-Kipplast) entsprechen den roten AP-Aufgaben 72/11, 73/12 und 73/18. Eine Lücke gibt es: Wellen mit Lasten in **zwei Ebenen**. Bei AP 72/7b greifen die Riemenzüge waagrecht an und die Gewichtskräfte senkrecht. Dann muss man F_A = √(F_AH² + F_AV²) rechnen. Das ist eine typische Kombi aus Lagerkraft und Pythagoras, und sie fehlt bei uns.
- **Fehlt (Aufgabenarten):**
  - Text ohne Bild mit dem Auftrag «Fertige zuerst eine Skizze an» (AP 72/4, 72/5). Bei uns hat jede Aufgabe ein fertiges Bild.
  - Rückwärts aus Messwerten: Ein Fahrzeug steht mit der Vorderachse und dann mit der Hinterachse auf der Waage. Gesucht sind die Schwerpunktlage und die Gesamtlast (AP 73/18). Dazu passt der Schwerpunkt der Pleuelstange über eine Waage (73/17).
  - Ersatzkraft zweier paralleler Kräfte: Betrag und Lage (73/15, 73/16).
  - Gemischte Einheiten in einer Aufgabe: daN, N und kN zusammen (72/7). Bei uns kommt daN nie vor.
- **Vielfalt:** Die Familien sind gut gemischt (rechnen, schätzen, fehler, waswaere, umgekehrt, begründen, kette). Die Darstellung ist aber fast immer gleich: Balken mit Pfeilen und Massen in mm. Es gibt keine Tabelle, zum Beispiel «Katze an 5 Stellen → F_A, F_B, wo ist F_B maximal?». Es gibt auch keine Personen- oder Alltagsmotive wie Leiter, Tragbrett oder Gerüst.
- **Fehlende Themen:** Kippen als Ja/Nein-Entscheid mit Begründung (AP p1 zu 72/4) ist nur in l35 gerechnet, nicht als Auswahlfrage. Der Schwerpunkt fehlt ganz. INHALT nennt «2.2.3 kein Kapitel», aber über Lagerkräfte liesse er sich einbauen.
- **Vorlagen:** K0550 (Welle mit zwei Riemenscheiben, daN), K0553 (Laufkran, Katzenstellung als Tabelle), K0556 (Pleuelstange auf Waage → Schwerpunkt), K0548 (Leiter, Text mit eigener Skizze).
- **Stichprobe:** AP 72/6 (Brücke 16 m, Lasten 15 kN bei 3 m, 25 kN bei 6,5 m, 96 kN bei 8 m). Selbst gerechnet: F_A = (45 + 162,5 + 768) kN·m : 16 m = 60,97 kN, F_B = 136 − 60,97 = 75,03 kN. Das stimmt mit der AP-Lösung überein. Unser l6 rechnet mit dem gleichen Ansatz (Summe der Momente um A, dann F_A = ΣF − F_B). Die Fehler-Rückmeldung zum Hebelarm l − c ist sinnvoll. Keine Abweichung.

#### AP 3.1.2 Stabkräfte im Fachwerk (S. 74–75, 6 Aufg. + p1) ↔ kein Kapitel
- **Niveau:** Der Cremonaplan ist zeichnerisch und aufwendig (Stufe 3–4). Im Lehrplan steht nur «geschlossenes Krafteck bei schneidenden Kräften» (XXF4.2.1, E). Ein Fachwerk wird nicht verlangt.
- **Fehlt:** Ein einzelner Knoten mit zwei Stäben würde reichen: Krafteck zeichnen, dann «Zug oder Druck?» bestimmen. Das wäre eine gute Brücke von `kraefte-zerlegen` zur Statik und kein neues Kapitel.
- **Vielfalt / fehlende Themen:** Ganzes Fachwerk nur als Vertiefung. Die p1 (Rollenlager → senkrechte Lagerkraft) ist eine gute Auswahlfrage für `lagerkraefte` oder `maschinen/lagerarten` (Fest-/Loslager).
- **Vorlagen:** K0557 (Cremonaplan, nur Knoten A als Einstieg), K0559 / K0561 (gleicher Träger oben und unten: Welcher Gurt hat Zug?).
- **Stichprobe:** entfällt (kein App-Gegenstück).

#### AP 3.1.3.1–3.1.3.3 Spannung, Dehnung, E-Modul (S. 76–78, 14 + 4 + 8 Aufg.) ↔ werkstoff/festigkeit (Zug, Druck, Flächenpressung, Abscherung: 27 Aufgaben) + werkstoff/pruefung (Hooke/E-Modul: ca. 9 Aufgaben) + werkstoff/beanspruchung (24 Aufgaben, 8/13/3)
- **Niveau:** Passt. f4 (Drahtseil), f22 (Was hält weniger?), f23/f24 (Vordimensionierung) und f27 liegen auf der Höhe der roten AP-Aufgaben 77/11, 78/7 und 78/8. Die Sicherheitszahl kommt bei uns sogar mehr vor als im AP, so wie im Tabellenbuch.
- **Fehlt (Aufgabenarten):**
  - **Stanzen/Lochen:** Scherfläche ist der Umfang mal die Dicke (AP 76/7, 77/13 mit Halbkreis-Kontur). Bei uns steht das nur in `fertigung/umformen`. In `festigkeit` fehlt es, obwohl die Abscherung dort steht. Typischer Fehler: Kreisfläche statt Mantelfläche.
  - **Ringfläche mit Bedingung** d1 = 2 · d2 (77/11): Formel umstellen mit einer Nebenbedingung.
  - **Kombi Lagerkraft → Flächenpressung** (77/12: zuerst Auflagerkräfte, dann die Länge der Auflageplatte).
  - **Kombi Leistung → Umfangskraft → Stiftdurchmesser** (77/14, Überlastkupplung). f37 geht nur bis zur Torsion, nicht bis zur Abscherung.
  - **Messwert-Tabelle Zugversuch** (78/3, 78/4): Aus 8 Wertepaaren F/Δl werden σ und ε pro Zeile gerechnet, dann E bestimmt und abgelesen, wo die Gerade endet. In `werkstoff/pruefung` gibt es keine einzige Tabelle.
  - Gummi mit grosser Dehnung (78/5, 78/6: ε > 100 %). Das ist eine gute Falle «Dehnung als Zahl oder in %».
- **Vielfalt:** `beanspruchung` ist stark auf Begriffe ausgerichtet (8 × begründen, 3 × bild) und passt so zu den p-Aufgaben. In `festigkeit` sehen viele Zug- und Druckaufgaben gleich aus: Stab mit d, F gegeben, σ gesucht. Die Darstellung wechselt kaum. Es fehlt eine Aufgabe, in der man die Fläche selbst im Bild markiert oder wählt (K0563).
- **Fehlende Themen:** keine weiteren. Druck/Flächenpressung ist abgedeckt (QN 3. Sem.).
- **Vorlagen:** K0566 (Stanze, Mantelfläche), K0570 (Stanzteil mit Halbkreis: Umfang aus Bemassung), K0573 (Kraft-Verlängerungs-Diagramm mit leeren Punkten 1–3 zum Zuordnen), K0571 (Überlastkupplung).
- **Stichprobe:** AP 78/7 (Kranseil, F = 64 kN, Draht 1,2 mm, σ_zul = 160 N/mm², l = 14 m). Selbst gerechnet: n = 64 000 : (160 · 1,131) = 353,7 → 354 Drähte. ΔL = 160 · 14 000 : 210 000 = 10,67 mm. Das stimmt mit der AP-Lösung überein. Unser wp22 (Hubseil, `werkstoff/pruefung`) rechnet mit dLelast = F · L0 : (S0 · E) gleich. Einziger Hinweis: wp22 nennt die Zugspannung «R» (wie RB). Im Tabellenbuch heisst sie σ_z. Kein Rechenfehler.

#### AP 3.1.3.4–3.1.3.5 Biegemoment, Widerstandsmoment (S. 79–81, 8 + 8 Aufg. + 2 p) ↔ werkstoff/festigkeit, Karte «biegung» (f28–f33: 6 Aufgaben, Stufen 2/3/1); physik/biegen = Blechbiegen (26 Aufgaben, kein Gegenstück)
- **Niveau:** **Zu schmal.** Bei uns gibt es nur drei Fälle mit einer Last: Kragträger M_b = F · l, Mitte F · l : 4 und aussermittig F · a · b : l. Das AP verlangt Biegemomente bei **zwei oder mehr Lasten** und an einer **beliebigen Schnittstelle** x (79/1, 80/2, 80/3 Radsatzachse, 80/4 Reckstange mit zwei Händen). Der Lehrplan KPF1.4.3 deckt das ab: «Biegung zweifach gelagert, ohne Streckenlast». Mit 6 Aufgaben ist Biegung das dünnste Thema im Block.
- **Fehlt (Aufgabenarten):**
  - M_b aus Lagerkraft mal Abstand minus Last mal Abstand an einer Schnittstelle (Kombi mit `lagerkraefte`).
  - Wo ist M_b maximal? Diagramm lesen (Querkraft wechselt dort das Vorzeichen) oder Auswahl zwischen drei M_b-Verläufen.
  - Rohr gegen Vollquerschnitt bei gleicher Fläche (AP p1 S. 81, Rohrmast 81/8 mit W = π · (D⁴ − d⁴) : (32 · D)).
  - Querschnitt quadratisch oder h : b = 2 : 1 gesucht (81/3, 81/4): umstellen mit Nebenbedingung.
- **Vielfalt:** Flach gegen hochkant ist gut gelöst (f28, f29, f33). Es fehlt ein Bild «Welle mit zwei Zahnrädern → M_b unter jedem Rad».
- **Fehlende Themen:** Querkraft und Reine Biegung als Begriffe (Auswahlfrage). Den Querkraftverlauf zu zeichnen gehört eher zur Vertiefung.
- **Vorlagen:** K0576 (reine Biegung, zwei symmetrische Lasten), K0578 (Radsatzachse), K0575 (Fq- und Mb-Verlauf mit einer Last), K0583 (Kreisring).
- **Stichprobe:** AP 81/7 (Reckstange 2,4 m, Schüler 800 N, Hände 0,5 m auseinander, σ_zul = 220 N/mm²). Selbst gerechnet: M_b = 400 N · 1,2 m − 400 N · 0,25 m = 380 N·m. W = 380 000 : 220 = 1727 mm³, d = ∛(32 · 1727 : π) = 26,0 mm. Das stimmt mit dem AP überein. Unser f30 (eine Last in der Mitte, M_b = F · l : 4) gäbe hier 480 N·m und d = 28,0 mm, also zu dick. Unsere Formeln sind richtig. Die Aufgabe zeigt aber genau die Lücke: Mit nur einer Formelkarte würde Elias M_b = F · l : 4 auch bei zwei Lasten nehmen. Ausserdem AP 81/6: σ_b = 10,4 · 10⁶ N·mm : 331 340 mm³ = 31,4 N/mm². Das stimmt mit dem AP überein.

#### AP 3.2.1 Beschleunigte geradlinige Bewegung (S. 82–85, 29 Aufg. + p1–p4) ↔ physik/bewegungen Karte «beschleunigt» (8 Aufgaben) + physik/beschleunigung Karte «vt» (b16, b17, b29–b31)
- **Niveau:** **Zu leicht und zu eng.** Bei uns gilt alles nur «aus dem Stand» oder «bis zum Stand» (v = a · t, s = v · t : 2, v = √(2 · a · s)). Im AP gibt es viele Aufgaben **mit Anfangsgeschwindigkeit v0 ≠ 0** (Beispiel 2 S. 82, 84/13, 84/14, 85/28). Dazu kommen **Reaktionsweg + Bremsweg = Anhalteweg** (85/29) und **mehrteilige Fahrten** (84/17 Zug mit Halt, 84/18 Strassenbahn). Die Mehrphasen-Fahrt ist bei uns mit den RB-Aufgaben Bohreinheit und Maschinentisch abgedeckt. Anhalteweg und v0 fehlen. Der Lehrplan will «Verzögerung in praktischen Aufgaben berechnen» (Profil E), und genau dort ist der Anhalteweg ein Klassiker.
- **Fehlt (Aufgabenarten):**
  - **Faustregel prüfen:** Welche Verzögerung steckt in «Bremsweg = (Tacho : 10)²»? (84/11, Schätzen und Herleiten).
  - **s-t-Diagramm deuten:** Welche Form hat der Graph beim Bremsen? (85/p3, p4 als Auswahl).
  - **Zwei Körper im Diagramm** (83/5, 83/6: Wo ist wer wann?).
  - **Weg als Fläche unter der v-t-Kurve** bei 4 Abschnitten (85/23).
- **Vielfalt:** Die Diagrammaufgaben (b16, b17, b29, b31) sind gut. Es fehlt ein s-t-Diagramm für beschleunigte Bewegung (Parabel) und eine Zuordnung «Diagramm ↔ Beschreibung».
- **Fehlende Themen:** Der waagrechte Wurf (83/3, 84/19–22) steht nicht im Lehrplan, höchstens als Vertiefung (Späne, Kühlmittelstrahl, Förderband).
- **Vorlagen:** K0590 (v-t mit 4 Abschnitten, Fläche = Weg), K0586 (gebremstes Fahrzeug v-t und s-t), K0588 (zwei Körper im s-t-Diagramm), K0591 (s-t: Anfahren, Fahren, Bremsen).
- **Stichprobe:** AP 85/29a (50 km/h, Reaktionszeit 0,2 s, a = 6 m/s²). Selbst gerechnet: 13,89 · 0,2 = 2,78 m, 13,89² : 12 = 16,08 m, Anhalteweg 18,9 m. Das stimmt mit dem AP überein. In der App gibt es keine Gegenaufgabe, das ist die Lücke. v34 (Bremsweg mit s = v² : (2 · a)) ist richtig.

#### AP 3.2.2–3.2.3 Kraft und Bewegung, Kraft und Drehbewegung (S. 86–91, 40 + 16 Aufg. + p1) ↔ physik/beschleunigung (31 Aufgaben, Stufen 1/2/3: 9/18/4)
- **Niveau:** Stufe 1–2 passt (b1–b15). Oben fehlt viel. Das AP hat 40 Aufgaben zu F = m · a, davon etwa 20 rot oder kombiniert. Bei uns sind es 4 Aufgaben auf Stufe 3, und die drehen sich fast alle um den Aufzug (b20, b21) oder die Ladung (b22). Diese Arten fehlen:
  - **Antriebskraft − Fahrwiderstand = m · a** (Beispiel 2 S. 86, 87/19, 88/20 mit Gegenwind). Das ist der Kern von 3.2.2 und fehlt ganz. In `physik/beschleunigung` kommt Fahrwiderstand nicht vor.
  - **Reibung begrenzt die Beschleunigung:** Antriebsräder mit 40 % Last (87/8, 89/40), maximale Bremsverzögerung = μ · g (88/21, 88/22). b22 rechnet vorwärts. Umgekehrt «Wie stark darf er höchstens bremsen?» fehlt.
  - **Verhältnis-Fragen ohne Zahlen:** «Wievielfacher Bremsweg bei Eis (μ auf 1/5)?», «Masse +10 %, was passiert mit dem Bremsweg?» (88/23, 88/24). Das sind gute Begründen-Aufgaben.
  - **Zwei verbundene Massen** (Wagen + Hängemasse, Atwood: 88/27, 88/29). Das passt zu einem Linearantrieb mit Gegengewicht.
  - **Mittlere Kraft aus Weg statt Zeit** (87/13 Wurf, 87/15 Hammer und Nagel, 87/16 Knautschzone): Zuerst a = v² : (2 · s), dann F. Das ist eine Kombi mit Kinematik.
  - **Kupplungskraft** im Anhänger beim Anfahren oder Bremsen (86/1, 86/2).
  - **F-t- ↔ v-t-Diagramm umwandeln** (87/17, 87/18).
- **Kreisbewegung (3.2.3):** b24–b28 passen (Fliehkraftbremse, Unwucht, doppelte Drehzahl, Planscheibe). Die AP-Aufgaben 91/11 und 91/12 (Unwucht Rad und Läufer) sind auf gleichem Niveau. Es fehlen Kurvenfahrt mit Haftreibung (90/5: μ ≥ v² : (r · g)) und Kippen in der Kurve (91/8). Das ist eine Vertiefung.
- **Vielfalt:** Familien gut gemischt (umgekehrt 6, waswaere 3, fehler 3). Die Motive wiederholen sich aber: Wagen, Aufzug, Ball. Werkstatt-Bezug haben nur b4 und b5 (Linearantrieb) und b24–b28. Tabelle und Text ohne Bild fehlen.
- **Fehlende Themen:** Impuls und Kraftstoss (3.4) sowie Trägheitsmoment (3.5) nur als Vertiefung. Eine einzelne Aufgabe «Hammer treibt Nagel» lässt sich ohne Impuls über a = v² : (2 · s) lösen.
- **Vorlagen:** K0594 / K0595 (Wagen + Hängemasse), K0597 (Fallmaschine → Aufzug mit Gegengewicht), K0592 / K0593 (F-t- und v-t-Diagramm als Paar), K0601 (Kurvenfahrt).
- **Stichprobe:** AP 88/21 (Kiste, μ = 0,6). Selbst gerechnet: a_max = μ · g = 0,6 · 9,81 = 5,89 m/s². Das AP rechnet mit g ≈ 10 und kommt auf 6,0 m/s². Unser b22 rechnet F_R,max = μ · m · 9,81 richtig. Hinweis: Das AP nimmt oft g ≈ 10 m/s². Wir nehmen 9,81 (Tabellenbuch, richtig so). Die Toleranz von 1,5 % lehnt aber ein Resultat mit g = 10 ab (2 % daneben). Darum in Aufgaben mit g immer «g = 9,81 m/s²» in den Text schreiben oder eine Fehler-Rückmeldung «mit g = 10 gerechnet?» ergänzen.

#### AP 3.3 Mechanische Energie (S. 92–94, 20 Aufg. + p1, p2) ↔ physik/arbeit-energie, Karten «energie» und «erhaltung» (14 Aufgaben, Stufen 1/2/3: 3/7/4); Feder: Karte «feder» (6)
- **Niveau:** Grundaufgaben passen (a3, a4, abx4, ab9). Oben gibt es gute Kombis: ca2 Federpuffer, ca4 Bremsweg aus Reibung, ab10 Pendelschlagwerk. Diese Arten aus dem AP fehlen:
  - **Energiesatz mit Anfangsgeschwindigkeit und Höhenunterschied** (93/11 Rollbahn A → B → C, 93/12 Auto rollt auf eine Rampe): W_k1 + W_p1 = W_k2 + W_p2. Bei uns startet jede Erhaltungsaufgabe aus der Ruhe oder endet in der Ruhe.
  - **Energiesatz mit Reibverlust:** Energiedifferenz = Reibarbeit, daraus μ (94/17 Schlitten, 94/18 Puck, 94/19 und 94/20 Feder → Gleitstrecke → schiefe Ebene, rot).
  - **Energie → Wärme:** Bremsscheiben erwärmen sich (93/13), Wasserfall (94/14). Das ist eine Brücke zu `physik/waerme` und steht im Lehrplan («Energieform Wärme, Energieformen unterscheiden»).
  - **Feder → Höhe** senkrecht (93/10, Beispiel 4).
  - **Pendel mit h = l · (1 − cos α)** (94/15, 94/16): Trigonometrie-Kombi.
- **Vielfalt:** Gut gemischt (umgekehrt, schätzen «doppelt so schnell», fehler, waswaere). Es fehlt eine Darstellung als Energie-Balken (W_p / W_k an den Punkten A, B, C), und es fehlt eine Tabelle.
- **Fehlende Themen:** Rotationsenergie (3.5) nur als Vertiefung (Schwungrad).
- **Vorlagen:** K0604 (Rollbahn A–B–C), K0606 (Schlittenbahn mit Reibung), K0605 (Fadenpendel ↔ Pendelschlagwerk), K0603 (Schrägaufzug: Weglänge spielt keine Rolle).
- **Stichprobe:** AP 93/4 (1000 kg, 54 km/h). Selbst gerechnet: W_k = 0,5 · 1000 · 15² = 112,5 kJ, h = v² : (2 · g) = 11,47 m mit g = 9,81 (AP: 11,25 m mit g = 10). Unser a4 rechnet kin(m, km/h) = m · (v : 3,6)² : 2, also richtig. Auch AP 93/9 (Puffer, 1250 J, Δs = 5,0 cm) passt zur Logik von ca2. Keine Abweichung.

### Konkrete Vorschläge (priorisiert)

| Prio | Kapitel | Vorschlag (neue Aufgabe/Änderung) | AP-Vorlage | Bild-Vorlage | Aufwand S/M/L |
|---|---|---|---|---|---|
| 1 | werkstoff/festigkeit (biegung) | Welle mit zwei Zahnrädern auf zwei Lagern: zuerst F_A und F_B, dann M_b unter jedem Rad. Gesucht ist das grössere M_b, dann d_erf. Neue Formelkarte «M_b an der Stelle x = F_A · x − Σ F_i · (x − x_i)» | 80/2, 79 Beisp. 1, 72/3 | K0577, K0551 | M |
| 1 | werkstoff/festigkeit (biegung) | Fehler finden: Reckstange mit zwei Händen. Lisa rechnet M_b = F · l : 4. Richtig ist F_A · l/2 − F/2 · a (380 statt 480 N·m) | 80/4, 81/7 | K0576 | S |
| 1 | physik/beschleunigung | Neue Karte «Fahrwiderstand»: F_A − F_R = m · a (Lkw fährt an, mit Gegenwind als zweitem Teil), dazu umgekehrt: F_A gesucht für a gegeben | 86 Beisp. 2, 87/19, 88/20, 89/37 | K0594 (als Fahrbahn) | M |
| 1 | physik/bewegungen (beschleunigt) | Anhalteweg = Reaktionsweg + Bremsweg, mit Teil b): Reaktionszeit 0,8 s statt 0,2 s, wie schnell beim Hindernis? Gemischt: Text ohne Bild | 85/29 | K0586 | M |
| 1 | physik/bewegungen (beschleunigt) | Bremsen von v0 auf v1 (nicht bis zum Stand): v = v0 − a · t, s = v0 · t − a · t² : 2. Vorwärts und umgekehrt (Verzögerung aus v0, v1, t) | 82 Beisp. 2, 84/13, 84/14 | K0586 | S |
| 1 | physik/arbeit-energie (erhaltung) | Energiesatz mit Reibverlust: Kiste rutscht eine Rutsche hinab (h, v unten gemessen) → Reibarbeit → F_R → μ. Kombiniert mit `reibung` | 94/17, 94/18 | K0606 | M |
| 2 | physik/beschleunigung | Reibgrenze umgekehrt: Wie stark darf der Lkw höchstens bremsen, damit die Kiste nicht rutscht (a = μ · g)? Dazu Auswahl: Wievielfacher Bremsweg bei μ : 5? Masse +10 %? | 88/21–24 | – (Text ohne Bild) | S |
| 2 | physik/beschleunigung | Mittlere Kraft aus dem Bremsweg: Knautschzone/Gurt oder Hammer auf Nagel. Zuerst a = v² : (2 · s), dann F = m · a | 87/15, 87/16 | – | S |
| 2 | physik/beschleunigung | Zwei verbundene Massen: Linearschlitten mit Gegengewicht über Rolle, a = (m_H · g − F_R) : (m_W + m_H). Umgekehrt: Hängemasse für a = 0,5 m/s² | 88/27, 88/29, 89/30 | K0595, K0597 | M |
| 2 | physik/lagerkraefte | Welle mit Riemenzug waagrecht und Gewichten senkrecht: F_AH, F_AV getrennt, dann F_A = √(…). Einheiten gemischt (daN, N, kN) | 72/7, 72/8 | K0550 | M |
| 2 | physik/lagerkraefte | Umgekehrt aus Waagen-Messung: Vorderachse 5,6 kN, Hinterachse 9,2 kN → Gesamtlast prüfen und Schwerpunktlage; Werkstattversion: Schwerpunkt eines Bauteils auf zwei Waagen | 73/17, 73/18 | K0556 | S |
| 2 | physik/arbeit-energie (erhaltung) | Rollbahn A → B → C mit Anfangsgeschwindigkeit: v in B und C. Darstellung als Energie-Balken pro Punkt (Auswahl: welcher Balken passt?) | 93/11, 93/12 | K0604 | M |
| 2 | werkstoff/festigkeit (scher) | Stanzen: Schneidkraft F = U · s · τ_aB. Kontur mit Halbkreis, Umfang aus der Bemassung. Fehler-Rückmeldung «Kreisfläche statt Mantel». Verweis auf `fertigung/umformen` | 76/7, 77/13 | K0566, K0570 | S |
| 2 | werkstoff/pruefung (hooke) | Messwert-Tabelle Zugversuch (8 Zeilen F/Δl): σ und ε für 2–3 Zeilen rechnen, E bestimmen, Auswahl: ab welcher Zeile ist es nicht mehr elastisch? | 78/3, 78/4 | K0573 | M |
| 2 | physik/lagerkraefte | Text ohne Bild «Fertige zuerst eine Skizze an» (Balken von Arbeitern getragen, Fahrzeug mit Radstand), dazu Auswahl zwischen 3 Skizzen, nur eine stimmt | 72/4, 72/5 | K0548 | S |
| 3 | physik/arbeit-energie | Energie → Wärme: Vollbremsung, kinetische Energie geht in 4 Bremsscheiben, ΔT = W : (m · c). Kombi mit `physik/waerme` | 93/13, 94/14 | – | S |
| 3 | werkstoff/festigkeit (biegung) | Auswahl wie AP p1 S. 81: Rohr und Rundstahl mit gleicher Fläche. Welches W ist grösser? Dazu Rohr-W nach TB | 81/p1, 81/8 | K0583 | S |
| 3 | physik/kraefte-zerlegen | Ein Knoten eines Dachbinders: zwei Stäbe, Krafteck zeichnen, Zug oder Druck? (Fachwerk nur als Einstieg/Vertiefung) | 74 Beisp., 75/2 | K0557, K0559 | M |
| 3 | physik/bewegungen | Auswahl-Paket «Graph-Form»: Welcher s-t- oder v-t-Graph gehört zu gleichmässig gebremst bzw. beschleunigt? Zuordnung von 4 Diagrammen | 85/p3, p4, 83/5 | K0591, K0588 | S |
| 3 | docs (INHALT.md) | Zuordnung korrigieren: 3.2.1 → physik/bewegungen (Karte beschleunigt); 3.1.3.2–3 → werkstoff/pruefung; 3.1.3.4–5 → werkstoff/festigkeit (Karte biegung), nicht physik/biegen | – | – | S |

### Wichtigste 3 Befunde
1. **Biegemoment ist zu schmal** (6 Aufgaben, nur je eine Last). Im AP und im Lehrplan stehen Biegemomente bei mehreren Lasten an einer Schnittstelle. Mit einer Fehler-Aufgabe zur Reckstange zeigt sich die Falle F · l : 4 sofort. `physik/biegen` ist Blechbiegen und hilft hier nicht.
2. **F = m · a ohne Fahrwiderstand und ohne Reibgrenze:** Der Kern von AP 3.2.2 (F_A − F_R = m · a, a_max = μ · g, Bremsweg-Verhältnisse) fehlt. Das ist prüfungsnah (4. Sem.: F = m · a). Auch die Kinematik kennt nur «aus dem Stand / bis zum Stand». v0 ≠ 0 und Anhalteweg fehlen.
3. **Energiesatz nur ohne Verluste und aus der Ruhe:** Es fehlen Aufgaben mit Anfangsgeschwindigkeit, mit Reibverlust (→ μ) und mit Umwandlung in Wärme. Allgemein sehen die Aufgaben in der Form gleich aus (immer Bild mit fertigen Werten). Text mit eigener Skizze, Messwert-Tabellen und gemischte Einheiten (daN) würden die Abwechslung bringen, die Elias will. Rechenfehler: keine gefunden (Stichproben 72/6, 78/7, 81/6, 81/7, 85/29, 88/21, 93/4). Hinweis g ≈ 10 (AP) gegen 9,81 (App, Toleranz 1,5 %).


---

## Block 4: Wärme, Gase, Messfehler und Messreihen, erneuerbare Energien, Projektideen (AP Kap. 5, 6, 12)

### Kurzurteil
- **Wärme (physik/waerme, 28 Aufgaben) trifft das AP-Niveau beim Rechnen gut.** Die Aufgaben sind sauber, und es gibt viele typische Fehler mit Meldung. Es fehlen aber die schweren AP-Aufgaben (rot): mehrere Werkstoffe mit verschiedenem α, Ausdehnung mit Pythagoras, Mischung umgekehrt, drei Phasen, Leistung statt Energie.
- **Lehrplanlücken in Wärme:** Wärmeübertragung (Leitung, Konvektion, Strahlung an Beispielen), Temperatur-Messgeräte und Gase (isobar, kombiniert p·V/T) fehlen ganz. Alle drei stehen im Schullehrplan (XXF4.4.1, 4.4.2, 4.4.5).
- **Vielfalt in Wärme:** Es gibt keine Aufgabe der Familien «Begründen» oder «Schätzen», und alle 28 Aufgaben haben ein Bild. Das AP hat dagegen viele Erklär-Aufgaben (5.1/25–26, 5.2/23–26, 5.4/1–6) und p-Aufgaben zu Einheiten.
- **Messen/Qualität:** Statistik (x̄, s, Normalverteilung, C_m) ist breiter als im AP. Es fehlen aber die relative und die prozentuale Messabweichung (AP 12.1) und eine einfache Fehlerfortpflanzung (AP 12.2–12.3). Messfehler sind im Lehrplan T (KPF2.2.1), also vor der Teilprüfung fällig.
- **Knobel-Kapitel** (Knobelaufgaben, Kettenaufgaben, Knobel-rot) sind stark bei Statik und Energie. Wärme und Druck haben dort keine einzige Aufgabe.

### Pro Abschnitt

#### AP 5.1 Ausdehnung ↔ physik/waerme, Karten temperatur, dehnung, schwindung (14 Aufgaben wa1–wa14, Stufen 1/2/3: 4/7/3)
- **Niveau:** Leicht und mittel passen (wa4 ≈ AP 108/1, 2, 6, 7; wa6 ≈ 108/13, 14; wa8 ≈ Messen warm). Die obere Stufe fehlt teilweise. Bei uns sind wa7 (Tor) und wa14 (Fehler finden) Stufe 3. Im AP gibt es dazu rote Aufgaben:
  - 108/9–10: Ring und Zylinder aus verschiedenen Werkstoffen, wie viel Spiel bleibt?
  - 108/11–12: Seil mit Durchhang, Pythagoras plus Ausdehnung.
  - 109/17–18: Ventilspiel aus vier Teilen mit eigenem α und eigener Temperatur (Kettenmass).
  - 109/22: Tank und Benzin dehnen sich beide aus. Bei welcher Temperatur läuft es über?
- **Fehlt (Aufgabenarten):**
  - α aus einem Versuch bestimmen und daraus den Werkstoff erkennen (108/3, 108/4). Gut als Wertetabelle mit 3 Stäben.
  - Zwei Werkstoffe gegeneinander (Spiel ändert sich). Die Fügetemperatur deckt `maschinen/pressverband` ab, in waerme selbst fehlt das.
  - Erklären (Bimetall 5.1/25, Festlager an einem Wellenende 5.1/26) und Auswahlfragen p1–p2 (Bimetall, Dehnfuge).
- **Vielfalt:** Gut gemischt (Rechnen, Bild, Fehler, Was wäre wenn, Umgekehrt). Es fehlen eine Aufgabe ohne Bild und eine «Begründen»-Aufgabe.
- **Fehlende Themen:**
  - Temperatur-Messgeräte (Flüssigkeitsthermometer, Bimetall, Thermoelement). Das ist Lehrplan XXF4.4.1, im AP nur p1.
  - Gase bei konstantem Druck (AP 5.1 Beispiel 3, 5.1/23–24).
- **Vorlagen:** K0626 (Ventilsteuerung mit Längen 15/50/185 und Spiel 0,250: Kettenmass mit vier α), K0627 + K0629 (Strassenlampe: halbes Seil als Hypotenuse).
- **Stichprobe:**
  - AP 108/1 nachgerechnet: 23·10⁻⁶ · 780 mm · 160 K = 2,87 mm, stimmt mit der AP-Lösung überein. Unser wa4 rechnet gleich, aber mit α aus dem TB.
  - **AP-Lösung 108/8 falsch:** richtig ist 11,5·10⁻⁶ · 30 m · 97 K = 33,47 mm, die Lösung nennt 33,94 mm.
  - **AP-Lösung 108/12 stark rundungsabhängig:** Mit gerundeten Zwischenwerten (39,981 m und 39,975 m) kommt man auf d = 0,346 m. Ungerundet gibt es d = 0,336 m und eine Änderung des Durchhangs von 0,364 m statt 0,354 m. Das ist eine gute Vorlage für «Zwischenresultate nicht runden».
  - Unser wa6 (Dehnfuge, zwei halbe Schienen) und wa7 (Tor) sind richtig nachgerechnet.

#### AP 5.2 Wärme und Wärmekapazität (mit Heizwert) ↔ physik/waerme, Karten menge, heizwert (8 Aufgaben wa15–wa20, wa27, wa28; Stufen 2/3/3)
- **Niveau:**
  - Vorwärts rechnen passt (wa15 ≈ 111/1–3, wa18 ≈ 111/11, wa19 ≈ 111/18, wa28 ≈ 112/34).
  - Umgekehrt fehlt Folgendes: Mischung mit unbekannter Anfangstemperatur (111/13 Meissel: Härtetemperatur aus der Erwärmung des Wassers), Mischung mit unbekannter Menge (111/12, 111/17: Liter heisses und kaltes Wasser, zwei Unbekannte) sowie «Wie viele Werkstücke darf man ins Bad legen?» (112/21) und «Wie viel Öl braucht das Bad?» (112/22).
  - Wärmeleistung statt Wärmemenge fehlt: 112/27–28 (Wärmepumpe, Luftstrom in m³/s gibt kW), 112/31–33 (Schwimmbad 5 kW Verlust gibt m³ Gas pro Stunde, Kohlekraftwerk 750 MW).
- **Fehlt (Aufgabenarten):**
  - Wärmekapazität C eines Körpers in J/K (111/7–8, Kühlkörper), als Vorstufe zu c.
  - Begründen: 112/23 (Schamotteofen bleibt länger warm), 112/24 (Meeresklima), 112/26 (Lüften im Winter).
  - p-Aufgaben Einheiten zuordnen (112/p1–p4: J, J/K, J/(kg·K), Nm, Js).
  - Einheiten-Falle: c in J/(kg·K) und Wasser in m³ (111/6 Schwimmbecken 2000 m³). Bei uns steht c immer in kJ/(kg·°C) und Wasser immer in Litern.
- **Vielfalt:** Gut: Boiler mit Zeit (wa16), «Was wäre wenn» (wa17), Kette Spritzgiessen (wa20). Gleichförmig: Wasser fast immer in Litern, c immer im Text, nie aus dem Tabellenbuch zu holen.
- **Fehlende Themen:** Wärmeerzeugung (Lehrplan XXF4.4.3): Reibung, Strom (W = U·I·t wird Wärme) und Verbrennung als Energieformen nennen. Verbrennung ist da, Strom zu Wärme nur in wa16.
- **Vorlagen:** K0642 (Zylinder mit Heizwendel: 6 V, 5 A, 1 s gibt Wärme, die das Gas erwärmt). Zu 5.2 gibt es sonst kein AP-Bild, also eigene Bilder (Härtebad mit vielen Teilen, Mischbatterie).
- **Stichprobe:**
  - **AP-Lösung 111/18 weicht ab:** Mit 8 % Verlust (0,92 · Q_ab = Q_zu) und c_Stahl = 460, c_Öl = 1800 J/(kg·K) ergibt sich t_m = 20,17 °C (Anstieg 2,17 K). Die Lösung nennt 20,35 °C. Das ist genau der Wert ohne Verlust.
  - Unser wa19 (Buchwerte 800 l Öl, 18 kg Stahl von 780 °C) gibt t_M = 25,1 °C. Nachgerechnet, stimmt.
  - AP 112/34: 24 kW · 1 h : 0,9 : 38 000 kJ/m³ = 2,53 m³, gleich wie die Lösung. Unser wa28 rechnet gleich (H_i 36 MJ/m³ nach RB, das ist kein Mangel).

#### AP 5.3 Wärmeleitung und Wärmewiderstand ↔ physik/waerme, Karte strom (3 Aufgaben wa24–wa26; Stufen 1/1/1)
- **Niveau:** Zu dünn. Das AP hat 14 Aufgaben, wir 3.
  - λ aus einer Messung bestimmen (114/1–2) fehlt.
  - Wärme in einer Stunde, Q = Φ · t (114/5–6), fehlt.
  - Heizleistung eines Thermostatgehäuses (114/7) und Innentemperatur aus der Verlustleistung (114/8) fehlen. wa24 b ist ähnlich, aber mit k statt λ.
- **Fehlt (Aufgabenarten):** Diagramm quantitativ lesen (Bild 113/2: R_thK über Kantenlänge). Wärmewiderstände in Reihe wie Widerstände in Reihe (Analogie zu Elektro).
- **Vielfalt:** wa25 (Temperaturverlauf in der Wand deuten) ist eine gute, AP-fremde Bildaufgabe.
- **Fehlende Themen:** Konvektion und Strahlung (Lehrplan XXF4.4.5 «an Beispielen»): Kühlrippen, Lüfter, schwarze und blanke Flächen, Thermoskanne. Das fehlt im ganzen Fach Physik.
- **Vorlagen:** K0631 (Wärmewiderstände in Reihe: Sperrschicht, Gehäuse, Kühlkörper, Umgebung), K0630 (Diagramm R_thK über Kantenlänge senkrechter Al-Bleche).
- **Stichprobe:** AP 114/3: s = 0,04 · 0,01 · 50 : 0,5 = 0,040 m = 40 mm, gleich wie die Lösung. Unser wa26 nutzt dieselbe Umstellung. Richtig.

#### AP 5.4 Schmelz- und Verdampfungswärme ↔ physik/waerme, Karte umwandlung (3 Aufgaben wa21–wa23; Stufen 1/1/1)
- **Niveau:**
  - Zwei Phasen passen (wa22 Schrott einschmelzen, wa23 Wasser verdampfen).
  - Drei Phasen mit Eis fehlen: 116/23 Schnee von −10 °C wird Kaffeewasser von 70 °C, 116/24 Wasser von 18 °C wird Eis von −10 °C (Abkühlen, Wärme entziehen).
  - Leistung und Zeit beim Verdampfen fehlen (116/19–20: Tauchsieder 1 kW während 5 min, wie viel verdampft?).
- **Fehlt (Aufgabenarten):**
  - Diagramm quantitativ lesen: Bild 116/1, aus den waagrechten Stücken q und r ablesen und in kWh umrechnen (116/25–26). Unser wa21 liest nur qualitativ.
  - Erklären: Kühlschrank-Verdampfer, Schwitzen, Frostschutzberegnung, Raureif an der Flüssiggasflasche (115/1–6).
  - kWh-Umrechnung umgekehrt (115/14, 115/16: wie viel kg Eis schmilzt 1 kWh?).
- **Vielfalt:** wa21 (Bild, Abschnitt wählen) ist gut. Abkühlen bzw. Erstarren als Fragerichtung fehlt, alle Aufgaben gehen nur «nach oben».
- **Fehlende Themen:** Erstarrungswärme im Giessprozess (115/10: Gussteil 40 kg Gusseisen). Passt gut zur Karte schwindung (Konstrukteur-Bezug).
- **Vorlagen:** K0632 (Temperaturverlauf von Wasser, ϑ über Q für 1 kg, mit Q-Achse in MJ).
- **Stichprobe:**
  - **AP 116/23 ist im Buch widersprüchlich:** Die Aufgabe gibt c_Eis = 2,5 kJ/(kg·K), die Lösung rechnet mit 2,05. Mit 2,5 gibt es Q = 195,9 kJ und b) 0,720 kg. Die Lösung nennt 194,6 kJ und 0,715 kg.
  - Unser wa23 (Buchwerte 1,7 kg, 20 °C, 1000 kJ): Q_1 = 568,5 kJ, verdampft 0,191 kg. Nachgerechnet, stimmt.

#### AP 6 Gasgesetze, Gastheorie, 1. Hauptsatz ↔ physik/druck, Karte gas (dr26–dr28; nicht in meinem Block, nur Abgleich)
- **Lehrplan:** XXF4.4.2 Profil E nennt «Druck, Temperatur und Volumen bei Gasen». Teil des Lehrplans ist also nur p·V/T = konstant (AP 6.1, Beispiel 1 und Aufgaben 1–5). Stoffmenge, Gaskonstante, kinetische Gastheorie (6.2) und der 1. Hauptsatz mit mol (6.3) sind nur Vertiefung.
- **Bei uns:** Boyle-Mariotte (dr26, isotherm) und «Gasflasche in der Sonne» (dr27, isochor). Es fehlen isobar (V : T, AP 117/1–2 «bei welcher Temperatur 20 % mehr Volumen») und kombiniert (117/5 Ballon in der Höhe).
- **Begründen fehlt:** AP 123/1 (Fahrradpumpe wird beim Verdichten warm), 123/2 (Flasche kühlt beim Öffnen ab). Das passt zu Verdichter (KPF4.4.3) und Pneumatik.
- **Einheiten-Falle:** T in Kelvin statt °C einsetzen. Das ist die wichtigste Falle bei p·V/T und bei uns noch nicht als Fehlermeldung abgefangen, weil es kein p·V/T gibt.
- **Vorlagen:** K0638 + K0639 (Bildpaar: Kolben oben bzw. unten, p = p_Luft ± F_G : A), K0637 (zwei Behälter mit Hahn, Druckausgleich), K0635 (p-V-Isotherme, Fläche = Arbeit).

#### AP 12.1–12.3 Messfehler, Toleranz, Fehlerfortpflanzung ↔ zeichnung/messen, Karte abweichung (6 Aufgaben ma1–ma6, dazu mr1, mr4; Stufen 1/4/1 bei ma)
- **Niveau:** Unsere Messtechnik (A_s, K, y, U = 2 · u_c, U_zul = 0,1 · T) ist fachlich anspruchsvoller als AP 12.1. Es fehlen aber die einfachen Grundformen aus dem AP:
  - absolute Abweichung Δx = x_m − x_w,
  - relative und prozentuale Abweichung (AP 205/1–3),
  - Toleranzgrenzen aus einer Toleranz in % (Kraftmesser ± 0,05 N, Tachometer ± 2 %, E-Reihe ± 5 %/10 %, AP 205/2, 205/3, 205/6).
- **Fehlt (Aufgabenarten):**
  - Fehlerfortpflanzung ohne Ableitung: Bei Produkt und Quotient addieren sich die relativen Abweichungen, beim Quadrat verdoppeln sie sich. Vorlagen: AP 208/1 (M = F · r mit F = 75 N ± 3 N und r = 250 mm ± 10 mm gibt ± 8 %), 207/2 (Q = c · m · Δt mit Δt ± 0,5 K), 207/3 (P = R · I²: 5 % auf I gibt 10 % auf P), 208/3 (v = s : t).
  - Alternative ohne Rechenregel: Grenzwerte (min/max) einsetzen.
  - Die AP-Ableitungsformeln (12.2, Tabelle 206/1) liegen über dem Lehrplan. Nicht übernehmen.
- **Vielfalt:** Die Karte abweichung ist textlastig (1 Bild in 6 Aufgaben). Prozent-Darstellung und eine Skizze mit Toleranzband (Nennwert, ± T, Messwert) fehlen.
- **Fehlende Themen:** Genauigkeitsklasse in % (Manometer Kl. 1,6 vom Skalenendwert, Drehmomentschlüssel ± 4 %). Das liegt nahe am Konstrukteur-Alltag und ist im AP als Typ 205/2–3 angelegt.
- **Vorlagen:** Im AP gibt es dazu keine Bilder. Eigenes Bild: Zahlenstrahl mit Nennwert, Toleranzband und Messpunkt (Stil wie das Histogramm in qm16).
- **Stichprobe:** AP 205/2 (1,20 N ± 0,05 N gibt 1,15 N bis 1,25 N, relativ höchstens 4,2 %) nachgerechnet, die Lösung stimmt. Bei uns gibt es keine vergleichbare Aufgabe.

#### AP 12.4 Zufallsstreuung bei Messreihen ↔ zeichnung/qualitaet, Karte statistik (qm15–qm23, ca. 9 Aufgaben; Stufen 1/5/3), dazu messen ma3
- **Niveau:** passt bis zu hoch. x̄, x̃, R, s (qm17) entsprechen AP 209/1–4. C_m, C_mk und die Regelkarte gehen weiter als das AP.
- **Fehlt (Aufgabenarten):**
  - Längere Messreihe als Tabelle (AP: 13 bzw. 10 Werte, Tabelle 209/2 und 209/3). Bei uns haben qm17 und ma3 je 5 Werte in einer Zeile.
  - Einfluss der Anzahl n: AP 209/5 «nur die ersten 6 Werte» gegen 209/6 «alle 13». Daraus wird eine gute «Was wäre wenn»-Aufgabe: Mehr Messungen geben einen engeren Bereich für den Mittelwert, s bleibt ungefähr gleich.
  - Vertrauensbereich x̄ ± (t/√n) · s mit t-Tabelle: Das steht nicht im TB-Stil und ist nur Vertiefung. Bei uns gibt es nur U = 2 · u_c.
- **Vielfalt:** Gut: Histogramm, Regelkarte und Pareto als Bilder.
- **Fehlende Themen:** keine im Lehrplan.
- **Vorlagen:** keine AP-Bilder. Tabelle 209/3 (Federdehnung, 10 Werte) als Muster für eine eigene Wertetabelle.
- **Stichprobe:** AP 209/1–9 mit dem gleichen Rechenweg wie unser `stdAbw` (Nenner n − 1) nachgerechnet:
  - x̄₁₀ = 695,0 mm, s₁₀ = 6,633 mm,
  - x̄₁₃ = 696,0 mm, s₁₃ = 6,19 mm,
  - x̄₆ = 694,5 mm, s₆ = 7,18 mm,
  - Feder x̄ = 82,0 mm, s = 0,913 mm, ± 0,65 mm.
  
  Alles stimmt mit der AP-Lösung überein. Unser Rechenweg ist gleich.

#### AP 12.5–12.6 Wärmeschutz, erneuerbare Energien ↔ physik/waerme (strom), physik/leistung-wirkungsgrad (p40, p42)
- **Wärmeschutz:**
  - R = d : λ, U = 1 : R, Schichten addieren und gleichwertige Dämmdicke (210/5b, 211/6c) fehlen bei uns. Wir haben nur Φ = k · A · Δt und λ · A · Δt : s.
  - Energie über Zeit (210, Beispiel 2: Fenster, kWh pro Tag; 211/8: wie lange bis 1 kWh) fehlt. Das ist eine einfache Kombi Leistung · Zeit.
- **Erneuerbare Energien:**
  - Wasserkraft P = η · ṁ · g · h gibt es als p40 (Wasserturbine, RB). Umgekehrt (Fallhöhe oder Wirkungsgrad gesucht, 212/3–6) fehlt. Gut ist 212/6 «Reicht das? Begründen mit Rechnung».
  - Wind P = η · ½ · ρ · A · v³ fehlt. Damit lässt sich ein starkes «Was wäre wenn» bauen: doppelte Windgeschwindigkeit gibt 8-fache Leistung.
  - Photovoltaik P = η · E · A und Wp fehlen (213/13–17, mit Elektro P = U · I und Parallelschaltung).
- **Niveau:** leicht bis mittel, gut für Kombi mit Leistung/η (4. Semester).
- **Vorlagen:** keine AP-Bilder. Vorhandene App-Bilder `B.wasser` und `B.windrad` (leistung-wirkungsgrad) wiederverwenden.
- **Stichprobe:** AP 212/5: h = 10 000 W : (0,7 · 50 kg/s · 9,81) = 29,1 m, gleich wie die Lösung. AP 211, Beispiel 2 (Windrad 60 m, 8,5 m/s, 40 %) gibt 427 kW, stimmt.

#### AP 12.7–12.9 Projekte, Simulation, Kräfteskizzen ↔ Ideen für physik/knobelaufgaben (18; 2/11/5), physik/kettenaufgaben (12; 1/6/5), physik/knobel-rot (30; 0/0/30)
- **Niveau unserer Knobel-Kapitel:** hoch und gut gemischt (Fehler, Umgekehrt, Schätzen, Was wäre wenn). Knobel-rot besteht fast nur aus Ketten (26 von 30 «kette»). Dort fehlen «Fehler finden», «Schätzen» und «Begründen».
- **Ideen aus 12.7–12.9:**
  - **Kräfteskizze nach Herkunft (12.9):** Jede Kraft kommt von einem anderen Körper. Erde: senkrecht nach unten. Stange: Zug oder Druck. Seil: nur Zug. Glatte Unterlage: senkrecht zur Fläche. Reibung: gegen die Bewegung. Daraus wird eine Freikörperbild-Aufgabe mit dem vorhandenen `PfeileAsk` (bisher nur in lagerarten genutzt).
  - **Waagrecht statt parallel ziehen (216/2):** Fass auf der Rampe, F = F_G · tan α. Gibt es bei uns nicht.
  - **Bildpaar Reklameschild (216/3, 216/4):** gleiche Masse, Strebe oben bzw. unten. Zug und Druck tauschen.
  - **Wertetabelle und Optimum (12.7/2 Kugelstoss):** Werte in 1°-Schritten rechnen, Optimum einschachteln, Graph zeichnen. Die Aufgabenart «Wertetabelle rechnen und Optimum suchen» fehlt im ganzen Fach Physik. Übertragbar auf Lehrplan-Themen, z. B. Dämmdicke gegen Wärmestrom oder Wirkungsgrad gegen Drehzahl.
  - **Messunsicherheit im Projekt (12.7/1i):** h₀ ± 0,1 m, kleinste und grösste Weite. Das ist die Grenzwertmethode in einer Anwendung.
  - **Waagrechter Wurf** (Weitsprung, «Teil fällt vom Förderband»): fehlt, nur Vertiefung.
  - **Simulation in Tabellenkalkulation (12.8):** nur Vertiefung. Informatik hatte im 2. Semester Tabellenkalkulation.
- **Vorlagen:** K0774 (Kräfteskizze schiefe Ebene mit F_U und Resultierender), K0775 (Zerlegung mit Δs und Δh), K0776 + K0777 (Bildpaar Reklameschild), K0771 + K0773 (Weitsprung: v0 zerlegt, Höhen h_A, h_L), K0772 (Differenzsprungtest).
- **Stichprobe:** AP 216/1 (800 N, 25°): F = 800 N · sin 25° = 338 N, nachgerechnet. AP 216/2 waagrecht: 800 N · tan 25° = 373 N. Eine vergleichbare Aufgabe gibt es bei uns (kraefte-zerlegen, Schiefe Ebene am Schluss) nur parallel zur Ebene.

### Konkrete Vorschläge (priorisiert)

| Prio | Kapitel | Vorschlag (neue Aufgabe/Änderung) | AP-Vorlage | Bild-Vorlage | Aufwand S/M/L |
|---|---|---|---|---|---|
| 1 | zeichnung/messen (abweichung) | Absolute, relative und prozentuale Messabweichung. Messgerät mit Angabe «± 2 % vom Messwert» bzw. «Klasse 1,6 vom Skalenendwert», Bereich des wahren Werts angeben. Zwillingsaufgabe: Drehmomentschlüssel ± 4 %, liegt M_A im Soll? | 205/1–3, 205/6 | eigenes Bild: Zahlenstrahl mit Nennwert, Toleranzband und Messpunkt | S |
| 1 | zeichnung/messen (abweichung) | Fehlerfortpflanzung ohne Ableitung, Stufe 3: M = F · r mit F ± 3 N und r ± 10 mm. a) relative Abweichungen, b) Summe für M, c) Kontrolle mit Grenzwerten min/max. Fehlermeldung, wenn absolute statt relative Werte addiert werden. Zwilling: P = R · I² (Quadrat verdoppelt). | 208/1, 207/3, 208/3 | – (Text und Tabelle, bewusst ohne Bild) | M |
| 1 | physik/waerme (neue Karte «Wärme übertragen») | Leitung, Konvektion, Strahlung an Beispielen (Lehrplan XXF4.4.5): Kühlrippen, Lüfter im Schaltschrank, schwarzer und blanker Kühlkörper, Thermoskanne, Heizkörper. Auswahl mit 5 Antworten wie die p-Aufgaben, dazu eine «Begründen»-Aufgabe. | 112/23, 112/26, 5.3 Lehrteil | K0631 (Wärmeweg Sperrschicht–Gehäuse–Kühlkörper–Luft) | M |
| 1 | physik/waerme (temperatur) | Temperatur-Messgeräte (Lehrplan XXF4.4.1): Flüssigkeitsthermometer, Bimetall (Aufbau erklären, Zuordnung Temperaturregler), Thermoelement, Infrarot. Begründen: Warum biegt sich der Bimetallstreifen? | 5.1/25, 5.1/p1 | eigenes Bild Bimetallstreifen kalt/warm (Stil wie `B.stab`) | S |
| 1 | physik/druck (gas) | p·V/T: a) isobar «Bei welcher Temperatur hat die Luft 20 % mehr Volumen?», b) kombiniert p₁V₁/T₁ = p₂V₂/T₂. Fehlermeldung, wenn °C statt K eingesetzt wird. Dazu Begründen: Pumpe wird beim Verdichten warm, Flasche kühlt beim Entleeren ab. | 117/1, 117/2, 117/5, 123/1–2 | K0638 + K0639 (Bildpaar Kolben oben/unten) | M |
| 2 | physik/waerme (menge) | Mischung umgekehrt, Stufe 3, Werkstatt: Meissel in 8 l Wasser abgeschreckt, Wasser von 18 °C auf 29 °C. Wie heiss war der Meissel? Zwilling: Alu-Teil in Wasser (111/14). | 111/13, 111/14 | eigenes Bild Härteeimer (Variante von `B.oelbad`) | S |
| 2 | physik/waerme (menge) | Härtebad, Anzahl gesucht: Wie viele Stahlbolzen (Masse aus Ø, l, ρ) darf man abschrecken, damit das Öl höchstens 32 °C erreicht, bei 11 % Verlust? Ganzzahl abrunden und begründen. Passt auch als knobel-rot «kn-wae1» (Volumen/Dichte + Wärme). | 112/21, 112/22, 111/18 | `B.oelbad` mit Teilezeichnung | M |
| 2 | physik/waerme (dehnung) | Ventilspiel als Kettenmass, Stufe 3: Motorblock aus Al, Stössel, Stange, Ventil mit eigenem α und eigener Temperatur. Spiel warm aus Spiel kalt, Zwilling umgekehrt (Spiel kalt, damit warm 0). Gleichförmige Teil-Längen als Werte im Bild. | 109/17, 109/18 | K0626 | L |
| 2 | physik/waerme (dehnung) | Zwei Werkstoffe: Messingring auf Stahlzylinder mit Spiel. Bei welcher Temperaturzunahme hat der Ring ein bestimmtes Spiel? Dazu Bimetall-Logik «Welcher dehnt sich mehr?» | 108/9, 108/10 | eigenes Bild Ring/Zylinder im Schnitt (wie `B.loch`) | M |
| 2 | physik/waerme (dehnung) | Versuch als Wertetabelle: 3 Stäbe je 720 mm von 24 °C auf 98 °C, Δl = 0,48/0,64/0,89 mm. α berechnen und Werkstoff aus dem TB zuordnen (umgekehrt, Werte aus der Tabelle, Werkstoff nachschlagen). | 108/3, 108/4 | – (Tabelle statt Bild) | S |
| 2 | physik/waerme (umwandlung) | Diagramm quantitativ: Aus Bild «Temperatur über Q» Schmelz- und Verdampfungswärme ablesen und in kWh umrechnen. Zwilling: Leistung und Zeit (Tauchsieder 1 kW, 5 min, wie viel Wasser verdampft?). | 116/25, 116/26, 116/19, 116/20 | K0632 | M |
| 2 | physik/waerme (umwandlung) | Drei Phasen mit Abkühlen: 0,25 kg Wasser von 18 °C wird Eis von −10 °C (c_Eis im Text). Fragerichtung «Wärme entziehen». Fehler-Meldung bei fehlender Erstarrungswärme. | 116/23, 116/24 | `B.kurve` rückwärts gelesen | M |
| 2 | physik/waerme (strom, heizwert) | Leistung statt Energie: Schwimmbad verliert 5 kW, Kessel η = 88 %, wie viel m³ Gas pro Stunde? Und Schaltschrank Φ in W, dann kWh pro Tag (Q = Φ · t). Einheiten: kJ/s = kW. | 112/31, 112/32, 114/5, 210 Beispiel 2 | `B.wand`, `B.brenner` | S |
| 2 | physik/waerme (alle Karten) | Vielfalt: 2–3 Aufgaben ohne Bild (nur Text). Eine Aufgabe mit c in J/(kg·K) und Wasser in m³ (Schwimmbecken 2000 m³), Q in MJ und kWh. Eine Schätzaufgabe («Wie viele kWh braucht 1 Badewanne?»). Eine Auswahlaufgabe Einheiten zuordnen (J, J/K, J/(kg·K), W, W/(m·K)). | 111/6, 112/p1–p4, 114/p1–p2 | – | M |
| 2 | physik/kraefte-zerlegen oder knobelaufgaben | Kräfte nach Herkunft einzeichnen (Freikörperbild) mit `PfeileAsk`: Fass auf Rampe, waagrecht gehalten (F = F_G · tan α). Bildpaar Reklameschild: Zug und Druck tauschen («Was wäre wenn die Strebe unten ist?»). | 216/1–4 | K0774, K0776 + K0777 | M |
| 3 | physik/leistung-wirkungsgrad | Wind und Sonne: P = η · ½ · ρ · A · v³ («Was wäre wenn v doppelt?» gibt 8-fach) und PV P = η · E · A, Strom bei 850 W/m² und 37 V. Wasserkraft umgekehrt: «Reicht der Bach? Begründe mit Rechnung.» | 212/5–8, 213/13–16, 212/6 | `B.windrad`, `B.wasser` | M |
| 3 | zeichnung/qualitaet (statistik) | Messreihe mit 10–13 Werten als Tabelle, x̄ und s, dann «nur die ersten 6 Werte»: Was ändert sich am Mittelwert, an s, am Vertrauen? Begründen statt rechnen. | 209/1–6, Tabelle 209/3 | – (Tabelle) | S |
| 3 | physik/knobelaufgaben | Neue Aufgabenart «Wertetabelle und Optimum»: Dämmdicke 20…120 mm gegen Wärmestrom und Kosten, oder Wirkungsgrad gegen Last. Einschachteln, Graph lesen, Ergebnis begründen (abnehmender Nutzen). | 12.7/2 (Kugelstoss b–d) | eigenes Diagramm | M |
| 3 | physik/waerme (dehnung) | Seil mit Durchhang, Stufe 3: halbe Seillänge mit Pythagoras, Ausdehnung, neuer Durchhang. Lehrpunkt «Zwischenresultate nicht runden» als Fehler-finden-Zwilling (die AP-Lösung 108/12 zeigt das Problem selbst). | 108/11, 108/12 | K0627 + K0629 | M |
| 3 | physik/waerme (strom) | Wärmewiderstand in Reihe wie Ohm (Δt = P · R_th), Kühlkörper-Diagramm lesen: Welche Blechgrösse braucht ein Bauteil mit 10 W? Kombi mit elektro/reihenschaltung. | 114/11–14, 113 Beispiel 2 | K0631, K0630 | M |

Neue Abweichungen im AP-Lösungsbuch (für `docs/VERBESSERUNGEN.md` bzw. «Bekannte Fehler im Buch»):
- 108/8: richtig 33,47 mm, nicht 33,94 mm.
- 108/12: mit ungerundeten Zwischenwerten d = 0,336 m und Δd = 0,364 m. Die Lösung rundet zu früh (0,346 m / 0,354 m).
- 111/18: Die Lösung 20,35 °C entspricht der Rechnung ohne Verlust. Mit 8 % Verlust gibt es 20,17 °C.
- 116/23: Die Aufgabe gibt c_Eis = 2,5, die Lösung rechnet mit 2,05 kJ/(kg·K). Mit 2,5 gibt es 195,9 kJ und 0,720 kg.

### Wichtigste 3 Befunde
1. **Lehrplanlücken in Wärme:** Wärmeübertragung (Leitung, Konvektion, Strahlung), Temperatur-Messgeräte und p·V/T (isobar, kombiniert) fehlen ganz. Dazu kommen 0 «Begründen»- und 0 «Schätzen»-Aufgaben in waerme, obwohl das AP und der Lehrplan («Wärmeausdehnung begründen») viel Erklären verlangen.
2. **Die obere AP-Stufe fehlt in waerme:** Mischung umgekehrt, Anzahl Teile im Härtebad, zwei Werkstoffe oder Ventilspiel (Kettenmass), drei Phasen mit Abkühlen und Wärmeleistung statt Wärmemenge. Wärmeleitung (3 Aufgaben) und Umwandlung (3 Aufgaben) sind dünn. Knobel-rot hat keine Wärme- und keine Druckaufgabe.
3. **Messen (Lehrplan T, vor der Teilprüfung):** Relative und prozentuale Abweichung, Toleranz in % und einfache Fehlerfortpflanzung (relative Abweichungen addieren, Grenzwerte) fehlen. Das sind schnelle, prüfungsnahe Ergänzungen. Die AP-Lösungen enthalten 4 neue Rechenfehler bzw. Widersprüche (108/8, 108/12, 111/18, 116/23), gut für «Fehler finden».


---

## Block 5: Elektrizitätslehre (AP Kap. 7, Vertiefung 8.2 Magnetfeld)

### Kurzurteil
- Die Schaltungskapitel (Reihe, Parallel, Gemischt) sind breiter und oft schwerer als das AP. Sie haben viele Aufgabenarten (Fehler finden, Schätzen, Was wäre wenn, Probetests). Das Niveau passt.
- Lücken gibt es bei den Rand-Themen des AP: Messbereich erweitern (Vorwiderstand am Messwerk, Shunt), Vielfachmessgerät (Skala, Klasse, Eigenverbrauch), Kennlinien ablesen (NTC/PTC mit Log-Achse, I-t-Fläche), Leitungsverlust, kombinierte Aufgaben mechanisch → elektrisch.
- Grundgrössen und Spannungsteiler haben zu wenig obere Stufe (4 von 39 bzw. 1 von 8 auf Stufe 3).
- Vielfalt: Alle 294 Aufgaben haben ein Bild (Ausnahme: 2 in «Masche»). Es gibt keine Aufgabe nur mit Text, bei der Elias die Skizze selbst macht. Es gibt keine «Formel herleiten»-Aufgabe. ρ, α und c stehen immer im Text, nie «aus dem Tabellenbuch holen».

Zählung App (Skript über `task({…})`): grundgroessen 39 (16/19/4), leistung 37 (9/18/10), reihenschaltung 34 (12/16/6), masche 12 (5/5/2), parallelschaltung 58 (25/25/8), gemischt 39 (12/14/13), spannungsteiler 8 (4/3/1), messen-quelle 19 (7/10/2), relais 18 (6/9/3), sicherheit 30 (12/14/4). Total 294.

### Pro Abschnitt

#### 7.1.1 Stromkreis, Spannung ↔ grundgroessen (g1, g4–g6, g23, g35) und reihe/parallel-Probetests
- Niveau: passt. Das AP ist hier leicht (Einheiten, Schaltplan zeichnen, Bedeutung des Vorzeichens).
- Fehlt (Aufgabenarten): Schaltplan nach Textbeschreibung selbst zeichnen (AP 124/3–4, 125/5–6, 125/10). Vorzeichen eines Stroms, wenn der Bezugspfeil umgedreht wird (AP 124/7–8). Stromarten liest g23 schon aus einem Diagramm.
- Vielfalt: gut (Bild, Auswahl, Begründen).
- Fehlende Themen: weite Einheiten-Vorsätze (fA, kA, µV, kV). Bei uns gibt es nur mA/A/µA (g1).
- Vorlagen: K0644 (Schaltplan offen/betätigt), K0646 (Laden/Entladen mit Bezugspfeil und I-t-Diagramm), K0651 (Akku laden mit Messgeräten).
- Stichprobe: keine Rechenaufgabe vergleichbar.

#### 7.1.2 Widerstand und Leitwert ↔ grundgroessen (g10–g17, g26–g28)
- Niveau: passt für die Stufen 1–2. Die schweren AP-Aufgaben fehlen: Rundspule (Drahtlänge aus Windungen und mittlerem Durchmesser, dann R; AP 127/13–14), Formel herleiten R = 4·ρ·l/(π·d²) (AP 127/19–20), Leitwert-Formel aus ρ, l, A (AP 127/17–18).
- Fehlt (Aufgabenarten): Formel herleiten. Einheiten-Falle Ω·mm²/m ↔ Ω·cm (AP 127/15–16). Stoffwert selbst aus der Tabelle holen (AP 127/21–22 lesen ρ aus einem Diagramm ab, bei uns steht ρ immer im Text). Auswahl mit 5 Antworten «doppelter Durchmesser → R?» (AP 127/p1; g9/g17 sind ähnlich als Schätzen).
- Vielfalt: gut (Fehler finden g14, umgekehrt g11/g16, was wäre wenn g13).
- Fehlende Themen: Isolator und Elektrolyt (Widerstand in Ω·cm). Das ist nur «nice to have».
- Vorlagen: K0653 (Rundspule im Schnitt mit Formeln), K0652 (Balkendiagramm spezifischer Widerstand, log).
- Stichprobe: g16 Alu statt Kupfer ↔ AP 127/11 (A_Al/A_Cu = ρ_Al/ρ_Cu = 1,56). Die Logik ist gleich. Bei uns ist ρ_Al = 0,028, im AP 0,0278. Der Wert hält sich an die TB-Rundung, kein Fehler.

#### 7.1.3 Widerstand und Temperatur ↔ grundgroessen (g30–g34)
- Niveau: passt (g31 Temperatur rückwärts, g32 Werkstoff aus α erkennen = AP 128/3–4 als Kette).
- Fehlt (Aufgabenarten): Kennlinie lesen. Das AP liest PTC/NTC-Werte aus Diagrammen mit logarithmischer R-Achse (AP 128/5–8). g33 fragt nur qualitativ «Was sind A und B?». Es fehlen auch die Umkehrfragen «Bei welcher Erwärmung steigt R um 5 %?» (AP 128/9–10) und «R_20 aus R bei 70 °C» (AP 128/11–12).
- Vielfalt: mittel. Drei von fünf Aufgaben sind dieselbe Formel vorwärts oder rückwärts.
- Fehlende Themen: keine.
- Vorlagen: K0655 (NTC, log), K0663 (PTC 0–100 °C, log), K0654 (lineares R-ϑ + PTC).
- Stichprobe: g30 ↔ AP 128/1. Gerechnet: Mit AP-Werten 800 Ω, 65 °C ergibt sich R = 800 · (1 + 0,0039 · 45) = 940,4 Ω, gleich wie im AP-Lösungsbuch. Mit den App-Buchwerten 120 Ω und 65 °C: ΔR = 21,06 Ω, R_t = 141,06 Ω. Formel und Fehlwerte (Δt vergessen, ΔR statt R_t) sind richtig.

#### 7.1.4 Ohm'sches Gesetz ↔ grundgroessen (g24, g25, g29, g36, g38)
- Niveau: eher leicht. Die AP-Aufgaben mit Bereich oder Toleranz fehlen: zulässiger Spannungsbereich zwischen Ansprech- und Maximalstrom (AP 129/8–9), Strom-Abweichung in % bei Toleranz +6 %/−4 % (AP 129/11–12), Glühlampe kalt/heiss mit mittlerem α (AP 130/15), Mindestquerschnitt aus zulässigem Spannungsfall (AP 130/19–20).
- Fehlt (Aufgabenarten): Bereich (min/max) statt einer Zahl. Prozent-Abweichung. Nichtlineare Kennlinie (VDR, Z-Diode, Glühlampe; AP 130/16–18) als Kontrast zur Geraden. Umgekehrte Leitungsaufgabe (A gesucht, dann Normquerschnitt wählen). g29 und g15 rechnen nur vorwärts.
- Vielfalt: g36 (Versuchstabelle) und g25 (Schaubild) sind gut.
- Fehlende Themen: Spannungsabfall am Messgerät selbst (AP 130/13–14; passt zu 7.4).
- Vorlagen: K0656 (I-U-Geraden 2/10/20 Ω), K0658 (VDR-Kennlinie), K0659 (Z-Diode).
- Stichprobe: AP 129/5 (50 mA bei 40 V → 800 Ω) entspricht si1/si3 in «sicherheit». Die Logik ist gleich und richtig.

#### 7.1.5 Leistung, 7.5 Ladung, 7.6 Arbeit ↔ leistung (37) und grundgroessen g2/g3
- Niveau: passt, teils höher (Wechselstrom, Drehstrom, Trafo und Momentanwert kommen aus RB/TB und gehen über das AP hinaus). 10 Aufgaben auf Stufe 3.
- Fehlt (Aufgabenarten):
  - Formel herleiten P = U²/R und P = I²·R (AP 133/27–28). Nach STIL.md ausdrücklich erwünscht.
  - Begründen mit Auswahl: hohe Übertragungsspannung, 24 V im Lastwagen, 48 V im E-Auto (AP 133/29–34, p2, p4).
  - Diagrammfläche: Ladung in Ah aus einer I-t-Treppe (AP 150/8), Arbeit eines getakteten Lötkolbens (AP 154/37–38), Pulsbreite gesucht (AP 154/40).
  - Entladekapazität aus der U-t-Kennlinie (AP 150/9).
- Kombiniert: Leitungsverlust in % → Querschnitt (AP 133/22), Motor über langes Kabel (AP 133/21), Energieverlust der Zuleitung pro Jahr (AP 153/31–32), Wasserkraft (Gefälle, Volumenstrom, η → P_el, kWh; AP 133/23–24, 153/29–30), Elektrokarren und Kran (AP 153/25–27; bei uns nur el28 Lastenaufzug), Wirkungsgrad eines Akkus aus Laden und Entladen (AP 153/33–34).
- Vielfalt: Rechnen überwiegt (14 von 37). Kein Diagramm mit Fläche. Mit el4 (Hyperbel) und el20 (Oszillogramm) gibt es aber gute Bildaufgaben.
- Fehlende Themen: Batterien parallel und in Reihe (Spannung und Ah; AP 150/10; FK S. 60 fehlt laut VERBESSERUNGEN), Elektronenzahl aus der Elementarladung (AP 149/5–6), Zählerkonstante (AP 154/35–36; veraltet, darum nur Prio 3).
- Vorlagen: K0692 (Entladestrom als Treppe), K0702 (getakteter Strom), K0693 (Entladekennlinie 12-V-Akku), K0698 (Dreitaktschaltung Heizung, für Arbeit mit Schaltern AP 152/17–18).
- Stichprobe: el16 Schnellkocher ↔ AP 151/11 (gleiche Logik Q = c·m·Δϑ, W = Q/η). Mit AP-Werten (1 kg, 12 → 95 °C, 2 kW, 4 min): Q = 347,8 kJ, W = 480 kJ, η = 0,72. Der App-Code rechnet richtig. Kleinigkeit: Die App schreibt c in kJ/(kg · °C). Nach Norm/TB ist es kJ/(kg · K), bitte angleichen. c = 4,18 (TB) statt 4,19 (AP) ist in Ordnung.

#### 7.2.1 Reihenschaltung ↔ reihenschaltung (34), masche (12)
- Niveau: passt. Vorwiderstand (r11, r12, r20, ptr8) entspricht AP 135/5–8.
- Fehlt (Aufgabenarten): **Messbereich eines Spannungsmessers erweitern** (Vorwiderstand vor dem Messwerk; AP 134 Beispiel 2, 135/9–10, Mehrbereich 135/11–12 als Stufe 3). Das steht auch in FK Elektro S. 48 (wissen.ts `vw-messbereich`) und in VERBESSERUNGEN als offen. Es gibt keine einzige Aufgabe dazu. Es fehlt auch Auswahl p5 «Durch welche Widerstände fliesst der Messstrom bei Stellung 60 V?» (Bild lesen).
- Vielfalt: gut (Fehler finden, Schätzen, Fehlersuche mit Voltmeter, Probetest).
- Fehlende Themen: Verlustleistung im Vorwiderstand (AP 135/7b, 8b) ist nur in leistung/relais versteckt.
- Vorlagen: K0665 (Rv vor Messwerk Rm), K0667 (Mehrbereich-Spannungsmesser mit Stufenschalter), K0666 (Reihe in Mäanderform; ein anderes Bildlayout für Abwechslung).
- Stichprobe: r11 ↔ AP 135/6. Mit AP-Werten 6 V/0,4 A an 9 V: Rv = 3 V / 0,4 A = 7,5 Ω. Formel und Fehlwerte der App sind richtig.

#### 7.2.2 Parallelschaltung ↔ parallelschaltung (58)
- Niveau: passt, sehr breit (Leitwerte, n gleiche, R4 für einen gewünschten Ersatzwiderstand = AP 137/7–8, Lampen = AP 137/13–14).
- Fehlt (Aufgabenarten): **Shunt / Nebenwiderstand** am Strommesser (AP 136 Beispiel 2, 137/15–16). Belastbarkeit einer Parallelschaltung aus Nennwerten R/P → U_max und P_ges (AP 138/24, schön als Stufe 3). R2 für eine gewünschte Leistung (AP 138/23).
- Vielfalt: sehr gut.
- Fehlende Themen: NTC parallel zur Lampe in der Lichterkette als Rechenkette (AP 137/11). In wissen.ts ist es nur Text.
- Vorlagen: K0669 (Shunt 1,5 A / 10 mA / 6 Ω), K0670 (Lampe mit parallelem NTC), K0700 (Spannungsmesser mit Rv und Strommesser mit Shunt).
- Stichprobe: Shunt nach AP 136 Beispiel 2 nachgerechnet: U = 10 mA · 6 Ω = 60 mV, I_p = 1,49 A, R_p = 40,3 mΩ (AP rundet auf 40 mΩ). Bei uns gibt es keine Aufgabe zum Vergleich.

#### 7.2.3 Gemischte Schaltungen ↔ gemischt (39)
- Niveau: passt oder liegt über dem AP (13 auf Stufe 3, Schalter, Zuleitung, Relais).
- Fehlt (Aufgabenarten): «Zuerst den Schaltplan mit Strom- und Spannungspfeilen aus dem Text zeichnen, dann rechnen» (AP 139/7a, 140/8a, 140/14a). Bei uns ist das Bild immer schon da. «Ersatzwiderstand auf zwei Wegen und vergleichen» (aus R und aus U/I; AP 139/7e–f) dient als Selbstkontrolle.
- Vielfalt: sehr gut.
- Fehlende Themen: keine.
- Vorlagen: K0674, K0675, K0678 (Netzwerke mit nur einer Teilspannung gegeben, z. B. «U4 = 60 V», rückwärts).
- Stichprobe: AP 139/7 selbst gerechnet: U1 = 8 V, I1 = 0,4 A, I3 = 0,3 A, I = 0,7 A, R = 34,3 Ω (zwei Wege gleich). Die Logik entspricht gm11/ptg7. Kein Widerspruch.

#### 7.2.4 Spannungsteiler und Brücke ↔ spannungsteiler (8), gm19–gm23, wsq1–wsq5
- Niveau: Zusammen mit gm19–23 und wsq1–5 passt es. Das Kapitel «spannungsteiler» allein ist dünn (8 Aufgaben, 1 auf Stufe 3).
- Fehlt (Aufgabenarten): Wertetabelle «U2 für R2 = 0 / 0,5 / 10 kΩ» am Stellwiderstand (AP 141/3–4). Strom in der Zuleitung einer abgeglichenen Brücke (AP 142/11). Auswahl «U_L steigt/sinkt mit R_L» (AP 142/p1; st6 fragt es schon offen).
- Vielfalt: mittel (8 Aufgaben, alle mit demselben Bildtyp).
- Fehlende Themen: Basisspannungsteiler am Transistor (AP 142/7–8). Für Konstrukteure ist das weniger wichtig. Der Gedanke «Querstrom = k · Laststrom» steckt schon in st7/gm21.
- Vorlagen: K0679, K0680 (belastet mit R2L-Ersatzbild), K0682 (Brücke mit Punkten C/D).
- Stichprobe: st5 ↔ AP 142/5. Mit AP-Werten 100 k/55 k/R_L 60 k an 24 V: R2L = 28,7 kΩ, U_L = 5,35 V, gleich wie im AP-Lösungsbuch. Die App-Formel ist gleich. wsq3 ↔ AP 142/9: 180 · 1000 / 600 = 300 Ω (AP 300 Ω). Die App-Formel R_x = R_3 · R_2 : R_1 stimmt mit ihrer eigenen Benennung.

#### 7.3 Spannungserzeuger ↔ messen-quelle (wsq10–wsq19)
- Niveau: passt (Ri aus zwei Messungen = AP 143/2, Leistungsanpassung über AP).
- Fehlt (Aufgabenarten): Belastungskennlinie aus zwei Punkten mit Massstab zeichnen bzw. ablesen und daraus U0, Ik, Ri bestimmen (AP 143/3–4). Klemmenspannung für einen dritten Strom extrapolieren (AP 144/6). Autobatterie mit Anlasser: P im Anlasser und P im Innenwiderstand (AP 144/5).
- Vielfalt: gut.
- Fehlende Themen: Solarmodul mit Kennlinienschar, MPP, Wirkungsgrad (AP 144/7–12). Das ist Prio 3 (passt zu 12.6 erneuerbare Energien).
- Vorlagen: K0684 (Belastungskennlinie mit Leistungsfläche), K0683 (Ersatzschaltung), K0686 (Solar-Kennlinienschar).
- Stichprobe: wsq12 ↔ AP 143/2. Mit AP-Werten: Ri = 0,18 V / 20 mA = 9,0 Ω, Ik = 1,016 A (AP gleich). Die App-Formel ist gleich.

#### 7.4 Messgeräte und Messschaltungen ↔ messen-quelle (wsq6–wsq9)
- Niveau: 7.4.3 passt (Korrektur von Strom- und Spannungsfehler wie AP 147 Beispiele, 148/1–4). 7.4.1 und 7.4.2 fehlen ganz.
- Fehlt (Aufgabenarten): Skalenkonstante, Messwert ablesen, gleicher Wert in einem anderen Bereich (AP 145/1–12). Klasse und Anzeigefehler in % (AP 146/1–6; gutes Begründen «unteres Skalendrittel vermeiden»). Eigenverbrauch mit Kenngrösse r_K in Ω/V (AP 146/9–10, 148/5–6). Leistungsmesser-Grenzen (AP 148/11–12). Begründen «Warum geht die Stromfehlerschaltung bei kleinen R ohne Korrektur?» (AP 148/13–14; wsq9 deckt das teilweise ab).
- Vielfalt: 4 Aufgaben, vorhanden aber knapp.
- Fehlende Themen: Vielfachmessgerät analog. Das verbindet sich gut mit zeichnung/messen (Messfehler, Ablesen).
- Vorlagen: K0687 (Mehrbereichs-Messgerät mit zwei Skalen), K0689/K0690 (Fehlerschaltungen mit I − I_V bzw. U − U_A), K0691 (Leistungsmesser).
- Stichprobe: wsq8 Stromfehler ↔ AP 147 Beispiel 1. Logik R = U/(I − I_V). AP-Werte: 10 V/(5,1 − 0,1) mA = 2,0 kΩ. Der App-Code (`rStromfehler`) und der Fehlwert (I_V addiert statt abgezogen) sind richtig.

#### 8.2 Magnetfeld (Vertiefung) ↔ relais (18)
- Niveau: Das Relais erklärt den Elektromagneten nur qualitativ (Spule, Kern, Anker). Das reicht für den Lehrplan.
- Fehlt (Aufgabenarten, nur Vertiefung): Feldlinien und Pole einer Spule mit der Handregel bestimmen, Kraft auf einen stromdurchflossenen Leiter (Richtung qualitativ, Betrag F = B · I · l), Flussdichte einer langen Spule (AP 161/1–8).
- Vielfalt: gut (Bild deuten, Selbsthaltung).
- Fehlende Themen: Motorprinzip und Lautsprecher (Konstrukteur-Bezug: Hubmagnet, Elektromotor). Nur als Vertiefung.
- Vorlagen: K0708 (Stabmagnet mit Kompassnadeln), K0709 (Feldlinien um Leiter, Strom hinein/heraus), K0710 (Rechteckspule im Spulenfeld), K0711 (Lautsprecher im Schnitt).
- Stichprobe: entfällt (keine Rechenaufgabe bei uns).

#### Sicherheit ↔ (im AP kein Abschnitt)
- Nur AP 129/5 (Körperwiderstand) und 133/29 (Begründen 230 V statt 24 V) berühren das Thema. Beides ist in si1/si3/si22 abgedeckt. Kein Handlungsbedarf.

### Konkrete Vorschläge (priorisiert)
| Prio | Kapitel | Vorschlag (neue Aufgabe/Änderung) | AP-Vorlage | Bild-Vorlage | Aufwand S/M/L |
|---|---|---|---|---|---|
| 1 | reihenschaltung | 3 Aufgaben «Messbereich erweitern»: Messwerkstrom aus Rm und Endwert, Rv für einen neuen Bereich (Stufe 1–2), Mehrbereich mit Stufenschalter R1–R3 (Stufe 3), dazu Auswahl «Durch welche Widerstände fliesst der Strom bei Stellung …?» | 134 Bsp 2, 135/9–12, 135/p4–p5 | K0665, K0667 | M |
| 1 | parallelschaltung | 2 Aufgaben Shunt: Spannung am Messwerk bei Vollausschlag → I_p → R_p (in mΩ), Fehlwert «I statt I − I_m» | 136 Bsp 2, 137/15–16 | K0669, K0700 | M |
| 1 | gemischt, parallel, reihe | 3–4 Aufgaben **ohne Bild**: Situation nur im Text, «Skizziere zuerst den Schaltplan mit Pfeilen», Antworten als Zahl, Bild erst in der Lösung. Mindestens eine mit überflüssiger Angabe | 139/7, 140/8, 140/14 | K0672, K0673 (für das Lösungsbild) | M |
| 1 | grundgroessen | Umgekehrte Leitungsaufgabe: zulässiger Spannungsfall (in V oder %) → Mindestquerschnitt → Normquerschnitt aus dem Tabellenbuch wählen. ρ nicht im Text, Elias holt ihn aus dem TB | 130/19–20, 133/22 | eigenes Bild `leitung` | S |
| 1 | leistung | «Formel herleiten»: aus U = R · I und P = U · I die Formeln P = U²/R und P = I² · R herleiten (Auswahl der richtigen Zwischenschritte), dazu Auswahl mit 5 Formeln «Welche ist richtig?» | 133/27–28, 133/p1, 154/p1 | – (Text) | S |
| 1 | grundgroessen | Ohm mit Bereich und Toleranz: Farbcode-Widerstand (g18-Bild) an fester Spannung, Strombereich und %-Abweichung. Zweite Aufgabe: Relaisspule, zulässiger Spannungsbereich zwischen Ansprech- und Maximalstrom | 129/8–9, 129/11–12 | K0656 | M |
| 2 | grundgroessen | PTC/NTC-Kennlinie mit Log-Achse ablesen: «Auf das Wievielfache steigt R?», «Bei welcher Temperatur ist R zehnmal so gross?». Kombi: PTC-Leistung bei 20 °C/50 °C | 128/5–8, 132/17–18 | K0655, K0663 | M |
| 2 | grundgroessen | Stufe 3: Glühlampe kalt/heiss (R aus zwei Messungen, Verhältnis, mittleres α). Umkehrfrage «Bei welcher Erwärmung +5 %?» | 130/15, 128/9–12 | K0654 | S |
| 2 | grundgroessen | Stufe 3 Konstrukteur-Kette: Rundspule mit Abmessungen → Lagen, Windungen je Lage, mittlerer Durchmesser, Drahtlänge, R. Dazu «Formel R = 4ρl/(πd²) herleiten» | 127/13–14, 127/19–20 | K0653 | M |
| 2 | leistung | Leitungsverlust: Heizofen an Verlängerung (P_v, ΔU), Motor über langes Kabel, Energieverlust der Zuleitung pro Jahr in kWh und Fr. | 132/19–20, 133/21–22, 153/31–32 | K0699 | M |
| 2 | leistung | Kombiniert mechanisch → elektrisch (Lehrplan 4. Sem. W, P, η): Kleinwasserkraft an der Alm (Gefälle, Volumenstrom, η → P_el, kWh in 4 Monaten, Strom) und Kran mit Hubzeit | 153/27, 153/29–30, 133/23–24 | – (eigenes Bild Druckleitung) | M |
| 2 | leistung / grundgroessen | Fläche unter dem Diagramm: Starterbatterie-Treppe → Ah; getakteter Lötkolben → W in 120 s; umgekehrt Pulsbreite für eine verlangte Energie | 150/8, 154/37–40 | K0692, K0702 | M |
| 2 | leistung | Begründen mit 5 Antworten: Warum hohe Übertragungsspannung? Warum 24 V im Lastwagen, 48 V im E-Antrieb? | 133/29–34, 133/p2, 133/p4 | – | S |
| 2 | messen-quelle | Belastungskennlinie aus zwei Messpunkten zeichnen bzw. ablesen (Massstab im Bild), U0, Ik, Ri bestimmen, dritten Punkt extrapolieren. Autobatterie: P im Anlasser und P im Ri | 143/3–4, 144/5–6 | K0684, K0683 | M |
| 2 | messen-quelle | Vielfachmessgerät: Skalenkonstante und Messwert ablesen, Bereich wechseln. Klasse → Anzeigefehler in %, «Warum den Bereich so wählen, dass der Zeiger im oberen Drittel steht?» | 145/1–12, 146/1–6, 146/p1 | K0687 | M |
| 2 | spannungsteiler | Ausbauen auf 12–14 Aufgaben: Wertetabelle am Stellwiderstand, Strom in der Zuleitung der abgeglichenen Brücke, Auswahl «U_L und R_L» mit 5 Antworten, eine Stufe-3-Kette | 141/3–4, 142/11, 142/p1 | K0679, K0680, K0682 | M |
| 2 | leistung | Akku: Wirkungsgrad aus Laden/Entladen. Zwei Batterien parallel bzw. in Reihe (U und Ah). Das schliesst die Lücke FK S. 60 | 153/33–34, 154/34, 150/10 | K0693 | S |
| 3 | relais (Vertiefung) | Lernkarte «Elektromagnet»: Pole einer Spule mit Handregel, Feldlinien um den Leiter, Kraftrichtung auf den Leiter (Motorprinzip) qualitativ, optional F = B · I · l | 160–161, 161/1–8 | K0708, K0709, K0710, K0711 | M |
| 3 | messen-quelle | Solarmodul: U_MPP und I_MPP aus der Kennlinienschar, P_MPP, R_L, Wirkungsgrad | 144/7–12 | K0685, K0686 | M |
| 3 | grundgroessen | Einheiten-Vorsätze breit: fA, kA, µV, kV, MΩ und Ω·mm²/m ↔ Ω·cm (exakt-Aufgabe) | 124/5–6, 125/3–4, 127/15–16 | – | S |

### Wichtigste 3 Befunde
1. **Messbereich erweitern fehlt ganz** (Vorwiderstand am Spannungsmesser, Shunt am Strommesser). Es steht im AP und in Elias' Fachkunde S. 48 und ist in VERBESSERUNGEN als offen notiert. Prio 1.
2. **Gleichförmige Darstellung:** Fast jede Aufgabe hat ein fertiges Bild, Stoffwerte stehen immer im Text. Es fehlen Aufgaben nur mit Text (Skizze selbst machen), «Formel herleiten», Werte aus dem Tabellenbuch, überflüssige Angaben und Kennlinien mit Log-Achse oder Fläche unter I-t.
3. **Obere Stufe dünn in Grundgrössen (4/39) und Spannungsteiler (1/8).** Kombinierte AP-Aufgaben fehlen: Rundspule, Glühlampe kalt/heiss, Toleranzbereich, Leitungsverlust, Wasserkraft mechanisch → elektrisch. Die Stichproben (g30, st5, wsq3, wsq8, wsq12, r11, el16) stimmen alle mit dem AP überein. Einziger Hinweis: Die Einheit von c in el16 ist °C statt K.
