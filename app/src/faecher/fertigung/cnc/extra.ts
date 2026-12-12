// Einträge für «Nachschlagen» und deren Bilder zum Kapitel «CNC-Grundlagen» (Paket P54). Eigene Worte, nur Werte aus den Büchern.
import type { Wissen } from '../../../core/types';
import * as B from './bilder';

const w = (id: string, thema: string, art: Wissen['art'], titel: string, text: string, quelle: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `cn-${id}`, thema, art, titel, text, kapitel: 'cnc', quelle: `${quelle}, 12.12.2026`, datum: '2026-12-12', ...o,
});
const RB = (s: string) => `Rechenbuch Metall S. ${s}`;
const TB = (s: string) => `Tabellenbuch Metall S. ${s}`;
const FK = (s: string) => `Fachkunde Metall S. ${s}`;
const T1 = 'CNC: Maschine und Achsen', T2 = 'CNC: Koordinaten', T3 = 'CNC: Programmieren';

export const WISSEN: Wissen[] = [
  w('arten', T1, 'begriff', 'NC, CNC, DNC', 'NC: durch Zahlen gesteuert. CNC: NC-Steuerung mit Computer, Programme an der Maschine änderbar und speicherbar. DNC: Ein Zentralrechner verwaltet die Programme mehrerer Maschinen. Vorteile der CNC-Fertigung: gleich bleibende Genauigkeit, kurze Fertigungszeit, komplizierte Formen, einfache Wiederholung, hohe Flexibilität.', FK('275, 278')),
  w('wegmessung', T1, 'merksatz', 'Wegmessung', 'Direkt: Strichmassstab am Schlitten, am genauesten, muss gut abgedeckt sein. Indirekt: Drehgeber an der Kugelgewindespindel, Weg = Umdrehungen · Steigung, gut gekapselt. Inkremental: Schritte zählen, nach dem Einschalten Referenzpunkt anfahren. Absolut: codierte Spuren, Position sofort bekannt.', FK('276–277'), { bild: 'cn-weg' }),
  w('achsen', T1, 'merksatz', 'Koordinatenachsen', 'Z liegt in Richtung der Hauptspindel. +Z: Das Werkzeug entfernt sich vom Werkstück. X, Y, Z wie Daumen, Zeigefinger, Mittelfinger der rechten Hand. Drehachsen: A um X, B um Y, C um Z; positiv im Uhrzeigersinn, wenn man vom Nullpunkt in +Achsrichtung blickt. Programmiert wird immer die Bewegung des Werkzeugs, auch wenn sich der Tisch bewegt. Drehen: +X zeigt zum Werkzeug, X als Durchmesser.', `${TB('357')}, ${FK('279')}`, { bild: 'cn-achsen' }),
  w('nullpunkte', T1, 'begriff', 'Null- und Bezugspunkte', 'M Maschinennullpunkt: vom Hersteller, unveränderlich. W Werkstücknullpunkt: vom Programmierer, möglichst viele Masse direkt aus der Zeichnung. R Referenzpunkt: zum Nullsetzen der inkrementalen Wegmessung. T Werkzeugträger-Bezugspunkt: Anschlagfläche der Werkzeugaufnahme. Nicht genormt: Programmnullpunkt P0 (Start) und Werkzeugwechselpunkt WWP. Abstand M → W = Nullpunktverschiebung (X_MW, Y_MW, Z_MW).', `${TB('357')}, ${FK('280')}`, { bild: 'cn-np' }),
  w('steuerung', T1, 'begriff', 'Steuerungsarten', 'Punktsteuerung: anfahren im Eilgang, dann bearbeiten (Bohren, Stanzen, Punktschweissen). Streckensteuerung: nur achsparallel im Vorschub. Bahnsteuerung: Achsen gleichzeitig, der Interpolator rechnet Zwischenpunkte. 2D: zwei Achsen. 2½D: zwei von drei Achsen, Ebene mit G17 (XY), G18 (ZX), G19 (YZ) wählbar. 3D: alle drei Achsen gleichzeitig.', FK('281'), { bild: 'cn-bahn' }),
  w('absolut', T2, 'formel', 'Absolut- und Kettenmass', 'G90 Absolutmass: alle Masse ab W; eine Änderung beeinflusst die anderen Punkte nicht. G91 Kettenmass (inkremental): Zuwachs ab dem vorherigen Punkt mit Vorzeichen. Beispiel Rechenbuch (Passplatte): P3 X90 Y15 absolut, X55 Y15 als Kettenmass ab P2 (X35 Y0).', `${RB('233–234')}, ${FK('285')}`, { formel: 'X_Kette = X_Ziel − X_Start' }),
  w('polar', T2, 'formel', 'Polarkoordinaten', 'Punkt = Radius R ab dem Pol und Winkel. Winkel ab +X, gegen den Uhrzeigersinn positiv. X = R · cos φ, Y = R · sin φ. Fachkunde schreibt φ, Rechenbuch den Richtungswinkel C um die Z-Achse (R30 C45). Beispiel Fachkunde: Lochkreis R50 mit 35°, 90°, 130° und −30° (= 330°).', `${FK('286')}, ${RB('233')}`, { formel: 'X = R · cos φ', bild: 'cn-polar' }),
  w('kontur', T2, 'merksatz', 'Konturpunkte berechnen', 'Fehlende Punkte mit Hilfsdreiecken: Pythagoras, Winkelfunktionen, Strahlensatz, Winkelsumme 180°. Am Übergang Kreis–Gerade bilden Mittelpunkt, Übergangspunkt und Radius ein rechtwinkliges Dreieck. Beim Drehen: Kegel Δz = (d₁ − d₂) : (2 · tan α), X als Durchmesser. Als Koordinate die Toleranzmitte angeben.', `${RB('231–236')}, ${FK('286')}`),
  w('kreis', T3, 'formel', 'Kreisinterpolation G02, G03', 'G02 im Uhrzeigersinn, G03 gegen den Uhrzeigersinn. Nötig: Ebene, Drehsinn, Zielpunkt (immer alle Koordinaten) und Mittelpunkt mit I, J, K (inkremental ab Kreisanfang) oder Radius R. Mit I, J, K erkennt die Steuerung einen falschen Zielpunkt. Beispiel Tabellenbuch (Fräsen): G02 X32 Y38 I26 J−10.392. Drehen: I im Radius, z. B. G02 X100 Z−60 I20 K0 ab X60 Z−40.', `${TB('360–361')}, ${FK('286–287')}`, { formel: 'I = X_M − X_Start', bild: 'cn-kreis' }),
  w('korrektur', T3, 'merksatz', 'Werkzeugkorrektur', 'Jedes Werkzeug wird vermessen (Voreinstellgerät extern oder intern in der Maschine). Drehen: Querablage Q (X), Längenkorrektur L (Z), Schneidenradius r_ε, Lage-Kennziffer 1 … 8 des Schneidenpunkts P zum Mittelpunkt M (1 rechts oben, 2 links oben, 3 links unten, 4 rechts unten, 5 rechts, 6 oben, 7 links, 8 unten). Fräsen: Länge Z und Radius R. Beispiel Tabellenbuch: Q 72, L 53, r_ε 0,8, Lage 3.', `${TB('358')}, ${FK('282, 290')}`, { bild: 'cn-lagen' }),
  w('bahn', T3, 'merksatz', 'Bahnkorrektur G41, G42, G40', 'In Vorschubrichtung gesehen: Werkzeug links der Kontur = G41, rechts = G42. G40 hebt die Korrektur auf. Die Steuerung verschiebt die Mittelpunktsbahn um den Radius R. Bei rechtsdrehender Spindel gibt G41 Gleichlauf-, G42 Gegenlauffräsen. Ohne Korrektur wird eine Aussenkontur um den Fräserdurchmesser zu klein.', TB('358'), { bild: 'cn-g41' }),
  w('programm', T3, 'begriff', 'Programmaufbau nach DIN 66025', 'Programm = Programmnummer (z. B. %1000) und Sätze. Satz = Satznummer N und Wörter (Adressbuchstabe + Zahl): G Wegbedingung, X Y Z Ziel, I J K Mittelpunkt, F Vorschub, S Spindel, T Werkzeug, M Zusatzfunktion. Gespeichert (modal) wirkende Befehle gelten, bis ein Befehl der gleichen Gruppe kommt. Sätze in Sprüngen nummerieren (N5, N10 …), damit man einfügen kann.', `${TB('359')}, ${FK('284–285')}`, { bild: 'cn-satz' }),
  w('codes', T3, 'merksatz', 'Wichtige G- und M-Funktionen', 'G00 Eilgang, G01 Gerade, G02/G03 Kreis, G17/G18/G19 Ebene, G40/G41/G42 Bahnkorrektur, G53 Verschiebung aufheben, G54 … G59 Verschiebung, G90/G91 absolut/inkremental, G94 mm/min, G95 mm je Umdrehung, G96 konstante Schnittgeschwindigkeit, G97 konstante Drehzahl. M03 Spindel rechts, M04 links, M05 halt, M06 Werkzeugwechsel, M08/M09 Kühlschmiermittel ein/aus, M17 Unterprogrammende, M30 Programmende mit Rücksetzen.', `${TB('359')}, ${FK('284, 289')}`),
  w('zyklen', T3, 'begriff', 'Zyklen und Unterprogramme', 'Zyklus: vom Steuerungshersteller gespeicherter Ablauf (Bohren, Gewindebohren, Taschenfräsen, Abspanen) mit Parametern; erst definieren, dann aufrufen. Unterprogramm: vom Programmierer für wiederkehrende Formen, meist in Kettenmass (G91), damit es an jeder Stelle passt; Ende mit M17. Unterprogramme lassen sich schachteln.', FK('289')),
  w('verweis', T1, 'merksatz', 'Mehr dazu in anderen Kapiteln', 'Schnittdaten (v_c, f, f_z, n): Fertigungstechnik › Drehen und Fräsen. Koordinaten und Lochkreis rechnen: Mathematik › Allgemein. Winkelfunktionen und Pythagoras: Mathematik.', 'Lernwerkstatt'),
];

export const BILDER: Record<string, () => SVGSVGElement> = {
  'cn-weg': () => B.wegmessung('indirekt'),
  'cn-achsen': () => B.kartesisch({ ebenen: true }),
  'cn-np': () => B.nullpunkteDrehen(),
  'cn-bahn': () => B.steuerung('bahn'),
  'cn-polar': () => B.polar({ R: 50, phi: 35, kreis: true, xy: true }),
  'cn-kreis': () => B.kontur([{ p: [6, 4], name: 'P1' }, { p: [6, 20.392], name: 'P2' }, { p: [32, 38], name: 'P3', M: [32, 10], cw: true }, { p: [40, 38], name: 'P4' }], { offen: true, mitte: true, radien: true, masse: true }),
  'cn-lagen': () => B.lagen(),
  'cn-g41': () => B.bahnkorrektur({ seite: 'links', richtung: 'rechts', zeige: true }),
  'cn-satz': () => B.satz(['N30', 'G96', 'G00', 'X14', 'Z2', 'F0.15', 'S300', 'T01', 'M04', 'M08']),
};
