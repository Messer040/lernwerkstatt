# STAND Physik-Trainer (Elias) – 16.11.2026
- Quelle: /home/claude/physik/index.html (eine Datei, kein Build). Test: python3 test.py (füllt alle Lösungen ein, Screenshot full.png).
- Stil nach seinem PDF «Kraefte-Zeichnungen»: Geräte, Hebel hellblau, Kräfte magenta, Resultierende violett, Längen blau, Momente grün, Gestell schraffiert.
- Buch: Rechenbuch Metall, Technische Physik (34. Aufl. 2024 S). Reihenfolge: Kräfte (Darstellen, grafisch, rechnerisch, Beschleunigungskraft, Gewichtskraft, Drehmoment/Hebelgesetz, Lagerkräfte, Umfangskraft, Reibung) -> Arbeit, Energie, Leistung, Wirkungsgrad, Einfache Maschinen, Rollen/Flaschenzüge -> Fluidmechanik -> Werkstoffprüfung -> Festigkeitslehre.
- Fertig: Register «Kräfte addieren» (Labor + k1–k5), «Drehmoment, Hebelgesetz» (2 Labore + d1–d9).
- Aufgabenformat: {id,lvl,title,gen,draw,text,asks,hints,sol,solDraw?}; taskCard() rendert; neue Themen = neues Array + section in TOPICS.
- Nächstes Paket B: Lagerkräfte (Labor Träger mit verschiebbarer Last; Aufgaben: mittig, aussermittig, zwei Lasten, Welle mit Zahnrad, Spannpratze, Kragarm, Kran mit Laufkatze).
- Danach: Umfangskraft, Reibung, Arbeit/Energie (potenzielle Energie), Leistung/Wirkungsgrad, Flaschenzüge.

## Paket B ERLEDIGT (16.11., ~21:20)
- Register «Lagerkräfte»: Labor (verschiebbare Last) + l1–l7 (mittig, aussermittig, Welle 2 Kräfte, Kranbahn mit Masse, Spannpratze, Kragarm mit negativem F_A, Eigengewicht).
- drawBeam(p,o) mit o.segs/o.ex/o.tot/o.RA/o.RB/o.negA; drawPratze. Artifact-Slug 62f77965-996f-4840-a47b-b7b3d03046d8.
- Backup vor Paket B: index.paketA.html.
## Nächstes Paket C: Umfangskraft und Drehmoment + Reibung. Danach D: Arbeit, Energie (potenziell), Leistung, Wirkungsgrad. E: Rollen, Flaschenzüge.

## Paket C ERLEDIGT (16.11., ~21:30)
- Register «Umfangskraft» (Labor + u1–u5: Riemenscheibe, Zahnrad, Zahnradpaar, Seiltrommel+Zahnrad, Fahrradantrieb) und «Reibung» (Labor Haft/Gleit + r1–r5: Kiste, Reibungszahl, Haft/Gleit, Schraubstock 2 Flächen, Backenbremse).
- Toleranz Prüfung: 1,5 %, bei Werten < 5 mind. ±0,006. Backup: index.paketB.html. t3.py <ids> macht Einzel-Screenshots.
- Offen: Formelzeichen-Konflikt F_R (Resultierende vs. Reibung) mit Buch abgleichen.
## Nächstes Paket D: Arbeit, Energie (potenzielle Energie), Leistung, Wirkungsgrad. Dann E: Einfache Maschinen, Rollen, Flaschenzüge.

## Paket D ERLEDIGT (16.11., ~21:40) – 44 Aufgaben, 7 Register
- Kräfte addieren: + Karte «Wann Sinus, wann Kosinus?» + k6 (Winkel zur Waagrechten), k7 (Winkel zur Senkrechten).
- Register «Arbeit, Energie» (Labor Energieumwandlung + a1–a5) und «Leistung, Wirkungsgrad» (Labor + p1–p6). Farbe orange (CW) für W, P, v.
- fmt() entfernt jetzt Endnullen. Backup: index.paketC.html.
## Nächstes Paket E: Einfache Maschinen (schiefe Ebene, Keil, Schraube), Rollen und Flaschenzüge. Danach evtl. Bewegungen (v, a), Fluidmechanik (Druck, Kolben), Festigkeitslehre (Zug, Druck, Flächenpressung, Abscherung).

## Verbesserungsrunde ERLEDIGT (16.11., ~21:50)
- taskCard neu: diagnose() erkennt Faktor 1000/100/10, 3,6, 9,81, 2, 4, Vorzeichen, vertauschte Felder. Enter = Prüfen.
- Prüfungsmodus (Register «Prüfung»): 8 gemischte Aufgaben (2/4/2), keine Tipps, Auswertung mit Punkten + Lösungswegen. Exam-Karten haben id exam-<id>, schreiben nicht in __cur.
- Tabs zeigen Fortschritt n/N; Register «Einheiten»; Reset-Knopf; Handy: Zeichnungen min. 520 px breit, seitlich wischbar.
- Tests: test.py (44 ok), t4.py (Regler, Diagnose, Prüfung, Handy). Backup index.paketD.html.
- FLT-Artifact: Zähler 16, Symbolname «Zylinderform (Zylindrizität)».

## Paket E ERLEDIGT (16.11., ~22:00) – 52 Aufgaben, 8 Themen-Register + Einheiten + Prüfung
- Register «Einfache Maschinen, Flaschenzüge»: Labor goldene Regel + e1–e8 (feste Rolle, lose Rolle, Flaschenzug, mit η, Rampe, Kraft zerlegen, schiefe Ebene mit Reibung, Schraubenspindel).
- drawRolle (fest/lose/zug n), drawEbene (comp, F, FR, h, l, al), drawSpindel. Backup index.vorE.html.
- Mechanik-Kapitel «Kräfte» und «Arbeit, Energie, Leistung, Wirkungsgrad» des Rechenbuchs sind damit abgedeckt (ausser Beschleunigungskraft).
## Mögliche nächste Pakete: F Bewegungen + Beschleunigungskraft; G Fluidmechanik; H Festigkeitslehre.

## Knobelaufgaben ERLEDIGT (16.11., ~21:55) – 56 Aufgaben
- Register «Knobelaufgaben» (XTASKS): x1 Mobile (zwei Hebel), x2 Lastwagen auf Brücke (Position rückwärts), x3 Gabelstapler (Kippgrenze, Sicherheit 1,5), x4 Kugelbahn (Energie mit Verlust). Eigene Zeichnungen drawMobile, drawStapler, drawBahn.
- Elias wünscht: eigene, kreative Aufgaben statt Motive aus seinem PDF. Künftig neue Motive wählen.

## Bild-Erklärung ERLEDIGT (16.11., ~22:00)
- Neuer Stil (aus Elias' Führungen-Chat): stepper(frames) mit Abspielen/Schritt weiter/Von vorn + Boxen «So liest du das Bild», «Ein Bild aus dem Alltag», «Typische Falle», «Für den Test». Daten in ERKL[id](p) -> {frames,lesen,alltag,falle?,test}. Knopf «▶ Bild-Erklärung» erscheint, wenn ERKL[t.id] existiert.
- Bisher für k1–k7. drawForces(o.planN,o.showR), drawRecht(p,stufe,noNum), drawSchraeg(o.stage). Test: t5.py.
- Skill-Vorschlag «lehrmittel-formulierungen» erweitert (Führungen, Physik-Begriffe, Erklärstil) – Elias muss ihn auf der Karte speichern.
- Nächster sinnvoller Schritt: ERKL auch für Drehmoment (d1–d9) und Lagerkräfte (l1–l7).

## Bild-Erklärung Drehmoment + Lagerkräfte ERLEDIGT (16.11., ~22:10)
- momentFrames(mk): 5 Schritte (Bild lesen, Drehpunkt-Ring, Wirkungslinien + blaue Hebelarme, Drehsinn, Gleichung). Zeichenfunktionen liefern s._geo={D,F:[{p,d,n}],piv?,thru?}. ME(id,alltag,falle,test) registriert ERKL für d1–d9, l1–l7.
- Bekannt: Bei kurzen Hebelarmen liegen die Schilder «Arm F_x» eng beieinander (z. B. Seilwinde, Brechstange).
- Noch ohne Bild-Erklärung: Umfangskraft, Reibung, Arbeit/Energie, Leistung, Einfache Maschinen, Knobelaufgaben.

## Bild-Erklärung für ALLE 56 Aufgaben ERLEDIGT (16.11., ~22:20) – Version 1794862985-eaf1 + 1
- EK(id,frames,lesen,alltag,falle,test); Helfer TF (gleiche Zeichnung, Denkschritte), MF (momentFrames), kiste(), hub(), fall(), zeit(), rolle(); neue Zeichnungen drawBars, drawArea; drawRolle(o.hl), drawEbene(o.compN), drawKiste optional FG/FN; _geo für drawRad, drawBremse, drawStapler.
- Nur Denkschritte ohne Bildaufbau (TF): u3, u5, r4, p3, e8, x1.
- t5.py prüft alle Erklärungen (Schritte durchklicken). Backup index.vorStil3.html.

## Register «Kräfte zerlegen» ERLEDIGT (17.11., ~07:40) – 66 Aufgaben
- Quelle der Typen: Arbeitsblatt BBZ Baselland «Kraft/Statik» S. 7/8 und 8/8 (Aufg. 3–16). Eigene Texte, neue Zahlen.
- ZTASKS z1–z10: Schlitten (rechtwinklig), Stechzirkel, Stehleiter eben, Gemälde, Rohr am Haken, Leitungsmast, Wanddrehkran, Stehleiter geneigt, Strassenleuchte, Spannreck (räumlich).
- Zeichnungen: drawPara (Kräfteparallelogramm in 3 Stufen, für Bild-Erklärung PF), drawSpreiz, drawHang, drawMast, drawKran, drawSchief, drawLampe, drawReck.
- Nicht umgesetzt: Kranausleger Bild 20/1 (120°-Geometrie), Verständnisfrage p1 (steht als Merksatz in der Erklärkarte).
- Backup index.vorZerl.html.

## Register «An der Wand» ERLEDIGT (17.11., ~11:55) – 72 Aufgaben
- WTASKS w1 Haken schräg, w2 Konsole mit Druckstrebe, w3 angeschraubte Konsole (Kippkante), w4 Tür an Scharnieren, w5 Leiter an glatter Wand (μ min), w6 Wandausleger mit Seil + Eigengewicht.
- momentFrames: neues _geo.pivAt für eigenen Drehpunkt-Text. Backup index.vorWand.html.
- OFFEN: Elias will Aufgaben auf dem Handy OHNE Taschenrechner lösen, mit Auswahl-Optionen. Vorschläge gemacht, Antwort abwarten.

## Handy-Modus ERLEDIGT (17.11., ~12:10)
- Schalter in jeder Aufgabe: Eintippen | 4 Antworten | Ansatz wählen. MODE global, localStorage 'tp-mode', setMode() baut alle Karten neu (CARDS, c._build), Zahlen bleiben.
- 4 Antworten: distract(a,asks) = andere Teilantwort, Faktor 2 bzw. 1/2, Faktor 10/1000, 9,81, Winkel 90−α; fmtN 3 gültige Ziffern. Falsche Wahl -> diagnose() erklärt den Fehler.
- Ansatz wählen: ansatzOf(t,p) = letzter Tipp mit «=»; 2 falsche aus anderen Aufgaben desselben Registers; danach «Das Tool rechnet» mit Resultaten, zählt als gelöst. Im Prüfungsmodus wird «Ansatz» zu «4 Antworten».
- Test t6.py: 72/72 richtig mit Auswahl. Backup index.vorHandy.html.

## Probetest Kräfte ERLEDIGT (17.11., ~17:00) – 80 Aufgaben
- Register «Probetest Kräfte» (QTASKS q1–q8): Tauziehen, Kranhaken mit Hakenmasse, Schiff mit 2 Schleppern, Bus mit Anhänger (Gleichgewicht + F_R), Kräfteplan im Massstab, rechtwinklig, drei Kräfte (erst Linie, dann Pythagoras), zwei unbekannte Kräfte (Gleichungssystem).
- Test-Ablauf: «Probetest starten» -> 8 Karten ohne Tipps -> «Abgeben» -> Punkte + Note (5·P/Max+1) + Lösungswege. Darunter Einzelübung.
- Backup index.vorProbe.html.

## Register «Lagerkräfte Buch» ERLEDIGT (18.11., ~18:45) – 88 Aufgaben
- Quelle: Rechenbuch Metall, Technische Physik, Lagerkräfte (Theorieseite + Aufgaben 1–8). Texte umformuliert, Buchwerte beim ersten gen() (bk-Helfer, p.book), danach Zufallswerte.
- BTASKS b1 Wälzführung, b2 Träger, b3 Fräsdorn, b4 Umlenkrolle (Krafteck, 45°), b5 Hebel mit Feder, b6 Winkelhebel (F_A = √), b7 Containerfahrzeug (Überhang), b8 Laufkran 2 Stellungen.
- Buchresultate (eigene Rechnung): b1 251,6/198,4 N; b2 5325/5175 N; b3 1,885/1,615 kN; b4 2121 N, 45°; b5 2208/4828 N; b6 7,92/12,75 kN; b7 4,72/50,28 kN; b8 53,2/38,8 und 42,64/49,36 kN.
- Karten: 4 Schritte (ΣM_l = ΣM_r), Darstellungsmöglichkeiten (Bauteilbild, Ersatzbild, freigemachtes Bild, Krafteck).
- Neue Zeichnungen: drawUmlenk, drawHebel5, drawWinkel. Backup index.vorBuch.html.

## Neues Konzept (18.11., Sprachgespräch) – umgesetzt für Lagerkräfte + Drehmoment
- Trainer bleibt, KEIN Fortschritt mehr (updateTabs leer, kein «gelöst»). Etikett t.src («Buch …, Nr. x» / «eigene Variante zu …»).
- Pro Thema: Buchaufgaben mit Buchwerten (bk) zuerst, dann eigene Aufgaben und Varianten. Fotos sofort verarbeiten (später nicht mehr sichtbar).
- Register nach Buch geordnet; Probetest hinter Knobel. Lagerkräfte Buch in Register Lagerkräfte zusammengeführt (BEX bx1/bx2 Beispiele, BTASKS Nr.1–8, LVAR lv1–lv3).
- Drehmoment: Karte Hebelarten, DBOOK dbx/db1/db2, DVAR dv1–dv3 in TASKS. 99 Aufgaben. distract() kann Lösung 0.
- Nächste Blätter: Elias schickt sie einzeln neu (Umfangskraft, Reibung, Arbeit/Energie, Kräfte, Bewegungen, Volumen, gestreckte Längen). Mathe-Themen vor Physik einordnen.

## Paket Bewegungen (18.11.)
- Neuer Tab «Bewegungen» (vor Kräfte): Formelkarte, Buch geradlinig g1–g7, Buch kreisförmig k1b–k10b, eigene gv1, gv2, kv1, kv2.
- Bauteilbilder: drawHallenkran (Modus lager/vel), drawHebe, drawAufzug, drawWelleG, drawKasten, drawFraeser, drawBohrung, drawDisk.
- Laufkran b8: zeigt jetzt den Hallenkran, Ersatzbild in der Lösung (solDraw).
- Annahmen: g4 Nahtfolge beginnt und endet mit Naht; k2b Drehzahlen gerechnet statt aus Schaubild gelesen.
- Nächstes Paket: Mathe (gestreckte Längen, Volumen/Masse) vor Physik.

## Probe kreative Aufgaben, Lagerkräfte (18.11.)
- CTASKS c1–c6 in secs.lager, Block «Kreative Aufgaben (Probe)» zwischen Buch und Eigene.
- Arten (src-Label KR): neu (c1 Sprungbrett, c6 Anhänger), umgekehrt (c2 Hallenkran x_max, c6c), kombiniert (c3 Seilwinde: m→F→M→Lager), Fehler finden (c4), Kopfrechnen mit Anteilen (c5).
- Neue Bilder: drawSprung, drawWindeW, drawAnh, person(). drawHallenkran: o.x1lab, lange FA/FB-Labels unten.
- Wenn gut: dasselbe Muster für andere Kapitel übernehmen.

## Paket Umfangskraft (19.11.)
- secs.umf: Formelkarte «Übersetzung der Drehmomente», Buch UB (ubx Beispiel, ub1–ub7), «Kreative Aufgaben» UK (cu1 umgekehrt Räderwinde, cu2 Fehler Schnecke, cu3 kombiniert Zahnrad+Lagerkräfte, cu4 Kopfrechnen), dann eigene u1–u5.
- Bilder: gear(), pulley(), gside(); drawZP, drawZR, drawSchn, drawPresse, drawVerd, drawRW, drawPkw, drawHubw (Seitenansicht), drawZW.
- Annahmen: ub3 grosses Rad ø120 greift in Pinole und z_1 (z_2 = 48). ub6 b) nur 1. und 5. Gang abgefragt, c) nur 5. Gang.

## Buchdaten Reibung (Fotos 19.11.)
Bsp1 Rutschkupplung FN 2,4 kN, μ 0,67, ø160 (r 80), 2 Reibflächen → FR 1608 N, M 257 N·m. Bsp2 Förderband FG 120 N, α 25°, μ 0,6 → FN 108,8, FR 65,3 N. Bsp3 Kranlaufrad d 280, FN 38 kN, f 0,5 mm → 136 N.
1 Ladestation FG 3500, μ0 0,15 / μ 0,08. 2 Kupplung FN 125, μ 0,62, ø85. 3 Maschinenschlitten FG 450, Abstände 82 / 104, μ 0,005. 4 Schweissmaschine FN 2 kN, f 0,6 cm, ø120 (untere angetrieben). 5 Schraubenverbindung Flachstäbe 80×12, F 3,2 kN, μ 0,2, 2 Schrauben. 6 Bohreinheit FG 1500, Ff 1800, 30°, μ 0,07, d 142. 7 Getriebewelle F1 18, F2 13,5 kN, 450/680/1580, Zapfen A ø100, B ø125, μ 0,06.
## Buchdaten Arbeit/Energie
Bsp: 2000 N·1,5 m; m 300 kg μ 0,08 s 1,5 m; Feder 150 N/60 mm; R 9,25 s 25; Standuhr 45 N 1,6 m; Fallhammer 250 kg 6 m/s, 5 mm.
1 Aufzug 11200 N 12,5 m. 2 Betonpumpe 5 m³ ρ 2,45 h 11,5. 3 Zylinder l 1,5 m d 435 ρ 7,25 h 0,8. 4 Vorschubeinheit 3250 N s 430 μ 0,08. 5 Feder R 24,5 s 23. 6 Drehversuch Fc 650, l 425, d 85, f 0,5 (W in W·h). 7 Pumpspeicher 0,32 km × 85 m × 16,5 m, h 283. 8 Schleifscheibe 80 m/s 12 g, 1,5 mm. 9 Pkw 1200 kg 60/120 km/h. 10 Pendelschlagwerk 21,735 kg, 1407 mm, Steighöhe 220 mm.

## Paket Reibung + Arbeit/Energie (19.11.)
- secs.reib: Formelkarte, Buch RB (rbx1–3, rb1–rb7), Kreativ RK (cr1 Lieferwagen Rampe, cr2 Grenzwinkel, cr3 Fehler Rutschkupplung, cr4 Schiebetor Lager+Rollreibung, cr5 Kopf).
- secs.arb: Formelkarte, Buch AB (abx1–5, ab1–ab10), Kreativ AK (ca1 Treppe/Strompreis, ca2 Puffer auslegen, ca3 Fehler km/h, ca4 Bremsweg, ca5 v²-Kopf).
- Konstante G9 = 9.81 (g war belegt).
- Annahmen: rb2 eine Reibfläche; rb4 beide Rollen zählen (M = 2·F_R·r); rb5 eine Reibfläche; rb6 Einheit fährt hoch, F_f parallel; ab7 Fallhöhe für alles Wasser gleich.

## Paket Kräfte nach Buch (19.11.)
- secs.kraft: Karte «5 Schritte», Buch KB (kbx Spannzylinder, kb1 Mast, kb2 Seilrolle, kb4 Hubseil), Kreativ KK (ck1 zwei Personen, ck2 Hubseil α_max, ck3 3-4-5).
- secs.zerl: Karte Zerlegen, Buch ZB (zb3 Diesel, zb5 V-Führung, zb6 Schrägstirnrad, zb7 Keilspanner, zb8 Kniehebel), Kreativ ZK (cz1 Wäscheleine, cz2 Schrägstirnrad aus M, cz3 Fehler Pleuel).
- Helfer: dg(), fA(), drawPlan() (Kräfteplan A→E mit violetter Resultierender), drawMastB, drawSeilR, drawHubseil, drawDiesel, drawVF, drawSStirn, drawKeil, drawKnie, drawLeine, drawSpZyl.
- Neue Arbeitsweise: Buchtreue unwichtig; Annahmen in Aufgabentext; nicht nachfragen.

## Paket Beschleunigung + Biegen (19.11.)
- Spannrolle drawZR: drückt jetzt von aussen auf den Riemen.
- Neuer Tab «Beschleunigungs- und Gewichtskraft» (bkraft, nach «An der Wand»): BB bb1–bb11, BK cb1 Aufzug, cb2 Linearantrieb max Masse, cb3 Ladung bremsen (Reibung), cb4 Fehler Einheiten, cb5 Mond Kopf. drawVT (v-t-Diagramm), drawLinear, drawBall, drawHubZ, drawAufzugA. GM = 1.62.
- Neuer Mathe-Tab «Biegen: Zuschnitt» (biege, ganz vorne): Formeln DIN 6935, GB gb1–gb5 (Tabellenwert, k und v, U-Profil, β > 90°, Rückfederung), GK cg1–cg3. kKor(), vAus(), drawBieg, drawRueck.

## Paket Schiefe Ebene, Keil, Schraube (19.11.)
- secs.masch: Karte «Goldene Regel», MB (mb1–mb5 schiefe Ebene, mb6–mb7 Keil, mbx + mb8–mb11 Schraube inkl. Wagenheber), MK (cm1 Rollstuhlrampe 6 %, cm2 Steigung P gesucht, cm3 Fehler Abzieher, cm4 Schraubstock + Reibung, cm5 Kopf).
- Bilder: ebD (drawEbene aus h und s), drawKeilW, drawSpPr, drawAbz, drawWHeber.
- Keil Nr. 6: Keilfläche 30° zur Senkrechten ⇒ F_2 = F_1 : tan 30°.

## Paket Kettenaufgaben (19.11.)
- Neuer Tab «Kettenaufgaben» (kette, nach Lagerkräfte): KETTE ke1 Wandkonsole mit Zugstab (nur Winkel), ke2 Schwenkkran Wand (oberes Lager Zug, Schrauben), ke3 Zahnradwelle M→F_u→F_r→F_n→Lager, ke4 Riemenscheibe fliegend (F_A Gegenrichtung), ke5 Seilwinde an Rampe (m→F_S→M→Lager), ke6 Hebel mit schrägem Zug (r_1 = l_1 · sin β → F_2 → F_D).
- Bilder: wallV, drawKonsoleK, drawSchwenk, drawZWelle, drawRiemen, drawRampW, drawHebelS.
- Fix dunkler Modus: button/input color explizit (beide Trainer).
- Zeichnungstechnik: Navigation neu (Kapitel-Chips ohne Kap.-Nummern, horizontal scrollbar; Leiste ◀ x/n Titel ▶; Liste aufklappbar; Nummern pro Kapitel).
- Kapiteltest am Ende jedes Tabs (addKapTest, taskCard opt.test: Tipp nehmen, Antwort prüfen, Lösungsweg + 'Für den Test', Auswertung mit Note). Ausgenommen: Prüfung, Probetest, Einheiten.

## Drehmoment: Aufgaben vom BBZ-Blatt (03.12., neu/#/physik/dreh)
- d14 Riemenscheibe (r = d : 2), d15 Knebel (Kräftepaar, F = M : L), d16 Pronyscher Zaum, d17 Zahnradtrieb (F = M₁ : r₁, M₂ = F · r₂), d18 Kragträger mit zwei Kräften. Eigene Werte, Fehlwerte mm statt m, d statt r, M : r₂.
- Elektro Reihenschaltung r19–r22: Voltmeter zwischen Messpunkten A–E (`reihe({punkte, messen})`), LED-Vorwiderstand mit E12, Fehlersuche durch Halbieren, Kopfrechnen am Spannungsteiler.
- Suche über alle Aufgaben: Startseite und #/suche.

## Runde 2 am 03.12. abends
- Prüfungssimulation pro Fach (#/<fach>/pruefung), Formel-Check nach dem Prüfen.
- Elektro: Kapitel Spannungsteiler (st1–st8). Maschinen: Schnecke, Kegelrad, Kette (u32–u35).
- Optik/Komfort: Messuhr mit Lupe, Suche springt zum Nachschlagen-Eintrag, Knobel-Chip vorne.
- Labore mit Schiebereglern gestrichen (Wunsch Elias). Reihenfolge der Liste in CLAUDE.md festgehalten.

## Abgleich Rechenbuch «Bewegungen und Kräfte» (P27, 11.12.2026)
- Quelle: RB S. 65–83 (33. Aufl.), Teil B S. 261–262, Teil C S. 277; QN Bewegungen, QN Geradlinige gleichförmige Bewegung, QN Kräfte/Drehmoment/Hebelgesetz. Neue Aufgaben je Kapitel in `rb.ts` (an AUFGABEN angehängt), Bilder in `bewegungen/rb-bilder.ts` (fahrt, brennschneiden, band, rampe, segment, bohreinheit, hobeltisch, bandZweiRaeder, diagramm, tabelle) bzw. lokal in `rb.ts`. Helfer `physik/rb-hilfe.ts` (W = Auswahl mit fester Reihenfolge aus p.o, st = Nachkommastellen).
- Bewegungen v44–v53: Kilometerstand (RB S. 65), Brennschneiden, Abstand auf dem Band, Transportanlage 15° (QN), Segment R180/50° (QN), Bohreinheit (S. 71 Nr. 7), Langhobeltisch (Nr. 6), Tabelle a–d (Nr. 1, `spalte()`), Drehscheibe, Förderband zwei Räder (S. 261).
- Beschleunigung b29–b31: Bremsversuche aus v-t-Diagramm, Rennwagen (S. 71 Nr. 2), a aus Schaubild (QN Nr. 6).
- Kräfte a28–a30 (Zerspankräfte S. 277, Traktoren QN Nr. 6 mit M_F in kN/cm, Fehler Pfeillänge), z25–z27 (Kranausleger S. 73/74, Tragkette S. 277, Ansatz Tragseil QN Nr. 7).
- Drehmoment d21–d26: Kettentrieb (S. 76 Nr. 1), Zange und Nussknacker (S. 262), Versuchsreihe (S. 262 Nr. 2), Winkelhebel Lage a/b (S. 76 Bsp), Ansatz wählen (QN Nr. 5). Formelkarte: ΣM↺ = ΣM↻, Hebelarten.
- Lagerkräfte l35 (Gabelstapler S. 277, Radstand 2300 mm angenommen), l36 (Getriebewelle S. 78 mit Ansatz ΣM↻ = ΣM↺). Umfangskraft u24 (Seilwinde mit Kurbel S. 277), u25 (umgekehrt M_max); u6–u13 starten mit RB-Werten. Reibung r8 (Rollreibungszahl umgekehrt), r9 (Federkraft Rutschkupplung umgekehrt).
- Buchresultate (gerechnet): Bohreinheit t = 0,991 s; Hobeltisch 4,1 s; Tabelle a 3 m/s², 486 m · b 34,64 m/s, 6,93 s · c 0,4 s, 120 mm · d 0,072 m/s, 0,144 m/s²; Rennwagen 11,57 m/s², 33,3 m, 41,7 km/h; Kranausleger 2419 N / 2100 N (Buch 2422/2104 mit α gerundet); Tragkette 24,5 / 14,16 kN; Getriebewelle 2,854 / 2,246 kN; Seilwinde n_K 40,4 1/min, M_T 185,4 N·m, F 222,5 N.
- Nicht übernommen: RB S. 77 Nr. 2–10 (Masse nur im Bild), S. 279 (Deckenschwenkkran, Greifbacke). Siehe VERBESSERUNGEN.

## N7 Prüfstand und Kennlinie (21.12.2026, neu/#/physik/leistung)
- Karte «Prüfstand: Messwerte und Kennlinie» (`app/src/faecher/physik/leistung-wirkungsgrad/pruefstand.ts`): pw1 Getriebe-Tabelle (P_1 = P_2 + P_V, η pro Zeile, bestes η; AP 48/7), pw2 Prüfprotokoll mit Rechenfehler (AP 48/8), pw3 Motor-Kennlinie lesen (eigene Kurve, max. 0,9 bei 8 kW), pw4 Turbine zwei Lasten pro Tag, mittleres η = W_2 : W_1 (rot, AP 49/15–16), pw5 nur P_2 und P_V gemessen (ohne Bild, Formel aufstellen AP 47/5–6, P_V,max umgekehrt), pw6 Leerlauf/Teillast (AP 49/p5), pw7 Motorprüfstand mit Bremse M · 2 · π · n (rot).
- Buchresultate (Test `app/tests/leistung-pruefstand-buch.test.ts`): 48/7 η 0,682 / 0,744 / 0,846 / 0,952 / 0,909 (bestes 2000 1/min); 48/8 bei 1500 1/min η 0,810; 49/15 W_2 380 kWh, W_1 510,7 kWh (Buch 510,5, gerundet), η 0,744; 49/16 420 / 800 kWh, η 0,525.
- Formeln neu: Wirkungsgrad aus Messwerten, mittlerer Wirkungsgrad. Bilder `kennlinie()` (Catmull-Rom durch Messpunkte, Ablese-Linien im Lösungsbild) und `pruefstand()`.

## N8 Rad dreht durch, Lamellenkupplung (21.12.2026, neu/#/physik/reibung)
- Karte «Rad dreht durch, Lamellenkupplung» (`app/src/faecher/physik/reibung/durchdrehen.ts`): rd1 Lamellenkupplung im Öl, Bild mit Werten (Reibflächen zählen, AP 41/7), rd2 Fehler finden: Musterlösung mit Durchmesser als Hebelarm (wie Lösungsbuch 41/7c), ohne Bild, rd3 umgekehrt: wie viele Innenlamellen (aufrunden), ohne Bild, rd4 Reibradgetriebe Gummi/Gusseisen, μ_H = 0,50 aus TB S. 38, rd5 rot: Antriebsrad dreht durch (Reibung + Moment + F = m · a, AP 41/8), rd6 Rangierlok Stahl/Stahl μ aus TB (0,25 trocken, 0,10 geschmiert), Text ohne Bild, rd7 Was wäre wenn (Raddurchmesser, nasse Strasse, Last auf Antriebsachse).
- Buchresultate (Test `app/tests/reibung-durchdrehen-buch.test.ts`): 41/7 F_R1 48 N, 8 Flächen, 384 N, **M_R 24 N·m** (Lösungsbuch 48 N·m falsch, Durchmesser statt Radius); 41/8 F_N 4,25 kN, F_R0 1,70 kN, M 459 N·m, a 2,27 m/s².
- μ Reifen/Strasse und Lamellen im Öl stehen nicht im TB: als Wert aus der Aufgabe gekennzeichnet. Formeln neu: Lamellenkupplung, Antriebsrad (Grenze Durchdrehen). Bilder `lamellen()` (Halbschnitt, Referenz K0486, K0190), `antriebsrad()`, `reibrad()` (Referenz K0485).

## N12 Hebel hintereinander, Weg-Zeit-Diagramm mit Begegnung (21.12.2026, neu/#/physik/dreh und neu/#/physik/bewegungen)
- Karte «Hebel hintereinander» (`app/src/faecher/physik/drehmoment/verkettet.ts`, Bild `bolzenschneider()` in `bilder-verkettet.ts`, Referenz K0455): d27 Bolzenschneider (rot, Mass ab Gelenk G, r₁ = 660 − 20 mm), d28 Vorschneider ohne Bild, Skizze selbst (rot), d29 umgekehrt: Grifflänge aus Schnittkraft, d30 Fehler finden (r₃/r₄ vertauscht) und begründen (Übersetzungen multiplizieren sich).
- Karte «Weg-Zeit-Diagramm und Begegnung» (`app/src/faecher/physik/bewegungen/st-diagramm.ts`, Diagramm-Baustein aus `mathe/diagramme`, Referenz K0473, K0477): v54 Velokurier mit Pause (v pro Abschnitt, v_m mit Pause), v55 Lieferwagen und Werkbus (Begegnung ablesen und rechnen), v56 Monteure am Berg ohne Bild (rot), v57 Graphen deuten (Stillstand, ungleichförmig, Steigung = v).
- Buchresultate (Test `app/tests/hebel-kette.test.ts`): 27/7 F₃ 9,6 kN, F₄ 28,8 kN; 27/8 F₃ 680 N, F₂ 1360 N; 35/7 8.24 h, 21,5 km; 35/8 16.44 h, 520 m; 35/9–10 18 km/h, 36 km/h, 14 km/h. Alle stimmen mit dem Lösungsbuch.

## N10 Wärme übertragen, Temperatur messen (21.12.2026, neu/#/physik/waerme)
- Neue Karten «Wärme übertragen» (wa29–wa35) und «Temperatur messen» (wa36–wa39) in `app/src/faecher/physik/waerme/aufgaben-uebertragen.ts`, Bilder in `bilder-uebertragen.ts` (Blueprint: `wege`, `thermoskanne`, `messgeraete`, `bimetall`; weiss: `platte`, `staebe`, `kennlinie`, `thermometer`; Referenz K0630, K0631).
- Formel Wärmeleitung nach TB S. 52, λ nach TB S. 124–125 (Kupfer 384, Aluminium 204, CuZn 105, Gusseisen 58, Stahl legiert 14 W/(m · K)); α_V Spiritus 0,0011 1/K und Gefriertemperaturen (Hg −39 °C, Spiritus −114 °C) nach TB S. 125. Bimetall nach Fachkunde S. 396, Thermoelement (aktiver Sensor, Eisen–Konstantan) nach Fachkunde S. 582.
- Buchwert geprüft: AP 113 Beispiel 1 (Aluminium 3 mm, 100 cm², 0,5 K) gibt Φ = 340 W (wa30 erster Aufruf). AP 114/2 rechnet mit Glas λ = 0,6; das TB hat 0,8 … 1,0. Darum wa31 mit Metallen aus dem TB.
- Annahme: Thermoelement-Kennlinie linear 0,05 mV/K (vereinfacht, steht als Annahme im Code; das TB hat keine Thermoelement-Tabelle). Widerstandsthermometer nur qualitativ (TB hat keinen Temperaturbeiwert für Platin).

## N11 Schiefe Ebene abwärts, schräge Kraft, Energiesatz mit Reibung (21.12.2026, neu/#/physik/maschinen und neu/#/physik/arbeit)
- Einfache Maschinen, Karte «Schiefe Ebene» (`app/src/faecher/physik/einfache-maschinen/abwaerts.ts`, Bild `abwaerts()` nach Referenz K0504): m44 Kiste am Seil die Rampe hinunterziehen (F_Z = F_R − F_H), m45 Bremskraft bergab ohne Bild, Skizze selbst, kN → N, m46 Fehler finden (Aufwärts-Formel für abwärts) + Grenzwinkel tan α = μ. Formel «Schiefe Ebene mit Reibung» hinauf/hinunter.
- Arbeit, Energie (`app/src/faecher/physik/arbeit-energie/reibverlust.ts`, Bilder `deichsel()` nach K0488, `rutsche()` nach K0606): as1 Rollwagen mit schräger Deichsel (F_s = F · cos α), as2 Schlepplift umgekehrt aus kW·s, as3 Rutsche W_p = W_k + W_R → F_R → μ, as4 (rot) Werkstück rutscht und gleitet aus, μ = 0,15 aus TB S. 38 (Stahl/Stahl, Gleitreibung trocken), überflüssige Masse nur für W_R, as5 Fehler finden (km/h nicht umgerechnet) + v nach halber Strecke = v : √2. Formeln «Arbeit mit schräger Kraft», «Energiesatz mit Reibung».
- Buchresultate (Test `app/tests/physik-n11-buch.test.ts`, g = 9,81 statt 10): 52/4 63,9 N; 52/9 614 N (Buch 613 N, Rundung sin 2,5°); 52/7 1,718°; 42/4 140 N, 198 N; 94/17 μ = 0,430 (Buch 0,43); 94/20 2,97 m/s (Buch 3,0), 3,00 m; 94/18 μ = 0,229 (Buch 0,225 mit g = 10), 10,6 m/s. Alle stimmen mit dem Lösungsbuch.

## Abwechslung Runde 1 (22.12.2026, 8 Physik-Kapitel, 50 Aufgaben)
- Je Kapitel `abwechslung.ts` und `bilder-abwechslung.ts`: waerme wa40–wa45, bewegungen v58–v63, arbeit as6–as11, beschleunigung b32–b37, dreh d31–d38 (neue Karte «Schwerpunkt», Formel Flächenschwerpunkt nach TB S. 28), lager l37–l42, reibung r10–r15, maschinen m47–m52.
- Formen: nur Text mit eigener Skizze (Lösungsbild erst in der Lösung), HTML-Tabelle, Wert aus dem Tabellenbuch (z. B. M_A S. 232, IPE m′ S. 160), umgekehrt, Fehler finden, Auswahl der richtigen Skizze.
- Buchresultate in `app/tests/abwechslung-*-buch.test.ts`; Abweichungen (g = 9,81 statt 10, TB-Werte) stehen dort als Kommentar.
- S6 (22.12.): `druck/flasche-schwimmer.ts` dr38–dr40, `druck/schwer-auftrieb.ts` dr41–dr42, `leistung-wirkungsgrad/auswahl.ts` p47–p52 (neue Karte «Auswahlfragen»), `pumpspeicher.ts` p53–p54. Buchtests `druck-s6`, `druck-schwer`, `leistung-s6`, `pumpspeicher`.

## Abwechslung Runde 2 (23.12.2026, alle Fächer, 319 Aufgaben)
Pro Kapitel 3–5 Aufgaben: nur Text mit eigener Skizze, Tabelle oder Kennlinie, Wert aus dem Tabellenbuch. Jedes Paket von einem zweiten Agenten geprüft. Buchtests: `tests/abwechslung2-*-buch.test.ts`.
- **elektro:** gemischt gm33–gm36, grundgroessen g51–g53, leistung el51–el55, masche e13–e16, messen-quelle wsq23–wsq26, parallelschaltung p57–p60, reihenschaltung r29–r32, relais re21–re25, sicherheit si31–si34, spannungsteiler st15–st18
- **fertigung:** bohren bo59–bo61, cnc cn45–cn49, drehen dr64–dr67, fraesen fr45–fr48, schleifen sf35–sf37, umformen um75–um78, urformen ur49–ur52
- **maschinen:** daempfung dm22–dm26, dichtungen di28–di31, federn fe29–fe33, fuegen fg56–fg59, fuehrungen fu34–fu38, getriebearten g60–g64, kegel kg37–kg40, kupplungen ku47–ku50, lagerarten la94–la97, pressverband pv47–pv51, riemen-ketten rk39–rk43, schrauben sv50–sv54, uebersetzung u55–u59, welle-nabe wn51–wn54, wellen w39–w43, zahnrad z53–z56
- **mathe:** allgemein ag31–ag33, diagramme dg28–dg31, flaechen fl32–fl36, formeln fu32–fu34, grundrechnen gr31–gr33, laengen lg30–lg34, pythagoras py29–py32, volumen vo36–vo39, winkelfunktionen wf29–wf33
- **physik:** an-der-wand w14–w17, biegen b27–b31, einheiten eh24–eh26, kettenaufgaben ke16–ke19, kraefte-addieren a36–a39, kraefte-zerlegen z32–z35, leistung-wirkungsgrad p62–p64, umfangskraft u26–u29
- **werkstoff:** beanspruchung b25–b29, festigkeit f51–f54, grundlagen wg55–wg59, kunststoffe ks52–ks56, ne-metalle nm46–nm49, pruefung wp61–wp65
- **zeichnung:** ansichten av37–av40, bemassung bm36–bm39, gestaltungstechnik gt53–gt56, gewinde gw60–gw63, konstruktionsmethodik km45–km48, messen ma7–ms8, normbezeichnungen nb28–nb30, normteile nt20–nt22, oberflaeche ob35–ob38, passungen pa36–pa40, stueckliste sl17–sl19, werkstueckelemente we45–we48, zeichnungen-lesen zl12–zb6
- **steuerung:** grafcet gr46–gr49, logik lo44–lo48, pneumatik pn46–pn49
- **werkstoff (Stahl):** bezeichnung bz43–bz46, fe-c fc46–fc49, gluehen-haerten h27–h30, korrosion k32–k35, vergueten v28–v31
