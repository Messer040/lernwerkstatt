# Schaltpläne zum Verbinden bauen (Pneumatik, Elektropneumatik)

Antwortart `kind: 'schaltplan'`: Der Lernende tippt zwei Anschlüsse an, die Leitung entsteht. Eine **Simulation** spielt den Plan durch. Darum gilt jeder Plan, der richtig funktioniert, nicht nur die Musterlösung.
Kapitel: `app/src/faecher/steuerung/pneumatik-baukasten/`, `elektropneumatik/`. Bausteine: `steuerung/schaltung/` (`teile.ts` Bauteile, `sim.ts` Simulation, `plan.ts` Zusammenbau). Kern: `core/schaltplan.ts`, `core/ui/schaltplan.ts`.
**Muster:** `pneumatik-baukasten/einstieg.ts` (pb1, pb2), `elektropneumatik/einstieg.ts` (ep1). Zuerst ansehen.

## Plan beschreiben (`PlanDef`)
- `teile`: Bauteile mit Lage (`x`, `y`). Felder und Bezugspunkt stehen in `teile.ts` bei jedem Typ: `zyl`, `ventil`, `kh` (Wechsel-/Zweidruckventil), `drossel`, `quelle`, `netz` (24 V / 0 V), `kontakt`, `last` (Relais, Zeitrelais, Magnet, Leuchte).
- Kommt ein Name mehrmals vor (Kontakte eines Relais), braucht jedes Teil eine eigene `id`. Gleicher Name `n` = gleiche Betätigung.
- Endlagen: `bg: ['–BG1', '–BG2']` am Zylinder. Kontakte oder Rollenventile mit diesem Namen schalten dann von selbst.
- `fest`: schon gezeichnete Leitungen. `soll`: gesuchte Leitungen, je mit Begründung. Form `'–SJ1.2 > –QM1.L'`.
- Anschlüsse: Zylinder `.A` (Kolbenseite) `.B` (Stangenseite) · Ventil `.1 .2 .4`, `.L` = Steueranschluss links (14, bei 3/2: 12), `.R` rechts · `kh` `.l .r .a` · Drossel, Kontakt, Verbraucher `.o .u` · Schienen `P`, `+`, `-`.
- `plaetze`: leerer Platz mit Auswahl. `aendert` setzt Felder des Bauteils (`{ art: 'o' }`). Jede falsche Option braucht `msg` und muss im Probelauf auffallen. Die Anschlüsse müssen bei allen Optionen gleich sein.
- `faelle`: Probelauf. Jeder Fall startet in der Grundstellung. `druecke` (halten), `los`, `tippe` (kurz), `dann` (Endzustand), `vorZeit` (wie `dann`, aber unmittelbar bevor das erste Zeitrelais abläuft), `weg` (z. B. `[0, 1, 0]`), `gedrosselt`. Genug Fälle schreiben, damit jeder falsche Plan auffällt: auch «nur eine Taste» und «losgelassen».
- `zustandsbild(plan, schritte)` = fertiger Plan im gewünschten Zustand, orange = Druck bzw. 24 V. Gut für `loesungsbild` und Lesen-Aufgaben. `planBild(plan)` = fertiger Plan schwarz.

## Regeln
- 4 bis 8 gesuchte Leitungen pro Aufgabe. Unwichtiges ist schon verbunden (`fest`).
- Pläne von unten nach oben: Versorgung, Signalglieder, Verknüpfung, Stellglied, Antrieb. Signalglieder gleich hoch. Stromlaufplan: jeder Strompfad senkrecht, Nummern von links nach rechts.
- Kennzeichnung nach DIN EN 81346 (TB S. 432): –MM1 Zylinder, –QM1 Stellglied, –SJ1 handbetätigtes Ventil, –SF1 elektrischer Taster, –BG1 Endlage, –KH1 Verknüpfung, –RZ1 Drosselrückschlagventil, –KF1 Relais, –MB1 Magnet, –PF1 Leuchte.
- Handy: Inhalt höchstens 560 breit (Schrift 18 bleibt über 9 px). Anschlüsse mindestens 28 Einheiten auseinander. Zwischen Signalventilen etwa 60 Platz lassen, zwischen Ventilreihen 80, zwischen Strompfaden 110.
- Leitungen führt der Router selbst. Kreuzt oder zwängt sich eine Leitung, Bauteile verschieben.
- Nicht erlaubt: Schaltung, die nur «zufällig» funktioniert. Öffner für AUS, damit ein Drahtbruch sicher abschaltet.

## Prüfen
```
npx vitest run tests/aufgaben.test.ts tests/schaltplan-sim.test.ts -t "<Kapiteltitel>"
npm run bildcheck -- --kapitel elektropneumatik --ids ep21,ep22 --seeds 1,7 --screens <ordner>   (1 und 7: beide Varianten bei «Math.random() < 0.5»)
```
Der Test prüft: Musterlösung läuft, ohne jede einzelne Leitung läuft sie nicht, falsche Bauteile fallen auf, jede Leitung hat einen freien Weg.

## In Grundstellung betätigt
Der Zylinder steht am Anfang hinten, darum ist –BG1 schon betätigt. So zeichnet es auch die Fachkunde (S. 574) und das Tabellenbuch (S. 446, 450):
- Elektrik: `betaetigt: true` am Kontakt. Der Schliesser erscheint geschlossen mit Haken und Doppelpfeil.
- Pneumatik: `betaetigt: true` am Rollenventil –BG1. Die Anschlüsse sitzen dann am **linken** Rechteck, also um eine Ventilbreite (50) weiter links. Meist passt `x` + 50.

Steuerleitungen (gestrichelt) erkennt `plan.ts` selbst, auch bei Signalventilen in Reihe.

## Neu seit 23.12. (Relaissteuerung)
- Kontakt `bet: 'thermo'` = Motorschutz 95–96. Die Funktionen für Zustandsbilder haben eine Option `vorZeit`: Bild, solange die Zeit noch läuft. `zeitLaeuft: true` im Schritt: Er endet, solange die Zeit noch läuft (prüft vorzeitiges AUS).
- Die Prüfung meldet überbrückte (kurzgeschlossene) Kontakte. Ein anderer Plan, der funktioniert, gibt volle Punkte und wird grün gezeigt.
