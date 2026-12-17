// Bauteilbilder für das Kapitel «Geometrische Tolerierung». Eigene Zeichnungen.
// Baut auf der Klasse Zeichnung der GPS-Werkstatt auf (1 E = 4 px): messtisch, messuhr, messuhrSeite, stelle, weg.
// Regeln (aus VERBESSERUNGEN «Messuhr-Zeichnungen überarbeiten»):
// immer Messtisch, Bezug am Tisch beschriftet, Teile gefüllt, Taster endet auf der Fläche,
// eine Messuhr pro Bild, ihr Zeiger passt zum Wert, der in der Notiz steht.
import { C, el, ref, txt } from '../../../core/draw/svg';
import { indikator, symbol } from '../../../core/draw/gps';
import { SYMBOLE, z, type SymId } from '../../../core/gps';
import { Zeichnung } from '../gps-werkstatt/bilder';
import { hs } from '../gps-werkstatt/aufgaben';
import { handySchrift } from './pruefbilder';

const E = 4;

/** Text unter dem Bild: welche Anzeige die Uhr gerade zeigt. */
const uhrNotiz = (d: Zeichnung, x: number, y: number, teil: number, stelle: string, wert: number) =>
  d.notiz(x, y, `Uhr im Bild: ${teil ? `Teil ${teil}, ` : ''}${stelle}, Anzeige ${hs(wert)} mm`, true);

/** Zwölf Symbole in fester, gemischter Reihenfolge, ohne Gruppen (sonst verrät das Bild die Lösung). */
export function symbolTafel(): SVGSVGElement {
  const reihe: SymId[] = ['parallelitaet', 'rundheit', 'position', 'lauf', 'geradheit', 'symmetrie', 'neigung', 'zylinderform', 'gesamtlauf', 'ebenheit', 'koaxialitaet', 'rechtwinkligkeit'];
  const d = new Zeichnung(62, 'Zwölf Symbole');
  reihe.forEach((k, i) => {
    const x = 8 + (i % 3) * 212, y = 16 + Math.floor(i / 3) * 56;
    d.s.append(el('rect', { x, y, width: 36, height: 36, fill: '#fff', stroke: C.INK, 'stroke-width': 1.3 }));
    symbol(d.s, k, x + 18, y + 18, 24);
    txt(d.s, x + 44, y + 24, SYMBOLE[k].n, { 'font-size': 17 });
  });
  return d.s;
}

/** Winkelstück mit Bezug A unten und Rechtwinkligkeit an der senkrechten Fläche. */
export function winkelRahmen(wert: string): SVGSVGElement {
  const d = new Zeichnung(92, 'Winkelstück');
  d.teil([[40, 24], [50, 24], [50, 62], [112, 62], [112, 72], [40, 72]]);
  d.markiere(50, 24, 50, 62);
  d.bezug(84, 72, 'A', 'down');
  d.rahmen(62, 34, [z('rechtwinkligkeit', wert, ['A'])], [[[50, 0]]]);
  return d.s;
}

/** Winkel auf dem Messtisch, liegende Messuhr an der senkrechten Fläche. */
export function winkelPruefen(tol: string, wert: number, teil: number, oben: boolean): SVGSVGElement {
  const d = new Zeichnung(98, 'Rechtwinkligkeit prüfen');
  // Hinweispfeil auf die Verlängerung der tolerierten Fläche (NA 2.13.3.1), über dem Teil
  d.hilf(48, 23, 48, 7);
  d.rahmen(60, 6, [z('rechtwinkligkeit', tol, ['A'])], [[[48, 0]]]);
  d.messtisch(22, 138, 80, 'Messtisch = Bezug A');
  d.teil([[40, 24], [48, 24], [48, 72], [100, 72], [100, 80], [40, 80]]);
  d.markiere(48, 24, 48, 72);
  d.stelle(44, 64, 1);
  d.stelle(44, 34, 2);
  d.messuhrSeite(48, oben ? 34 : 64, wert / 100, 80, 120);
  d.weg(92, 64, 92, 40, '');
  d.notiz(94, 54, 'Uhr fährt');
  d.notiz(94, 58, 'nach oben');
  uhrNotiz(d, 22, 96, teil, oben ? 'Stelle 2 (oben)' : 'Stelle 1 (unten)', wert);
  return handySchrift(d.s);
}

/** Lange Leiste auf zwei gleich hohen Auflagen, Messuhr fährt über die Oberkante. */
export function leistePruefen(tol: string, wert: number, teil: number): SVGSVGElement {
  const d = new Zeichnung(92, 'Geradheit prüfen');
  d.rahmen(4, 42, [z('geradheit', tol)], [[[32, 0], [32, 58]]]);
  d.messtisch(8, 152, 76, 'Messtisch');
  d.teil([[24, 68], [32, 68], [32, 76], [24, 76]]);
  d.teil([[128, 68], [136, 68], [136, 76], [128, 76]]);
  d.teil([[14, 58], [146, 58], [146, 68], [14, 68]]);
  d.markiere(14, 58, 146, 58);
  [22, 80, 138].forEach((x, i) => d.stelle(x, 63, i + 1));
  d.notiz(50, 52, 'Leiste 2000 mm (verkürzt gezeichnet)');
  d.notiz(40, 73.5, 'gleich hohe Auflagen');
  d.messuhr(138, 58, wert / 100, 76, 152);
  uhrNotiz(d, 8, 89, teil, 'Stelle 3', wert);
  return handySchrift(d.s);
}

/** Leiste auf fester Auflage (links) und Stellschraube (rechts), Enden ausgerichtet. Uhr an Stelle 3, wert in Hundertstel. */
export function leisteAusrichten(tol: string, wert: number): SVGSVGElement {
  const d = new Zeichnung(94, 'Endpunkte ausrichten');
  d.rahmen(4, 42, [z('geradheit', tol)], [[[36, 0], [36, 58]]]);
  d.messtisch(8, 156, 76, 'Messtisch');
  d.teil([[24, 68], [32, 68], [32, 76], [24, 76]]);
  // Stellschraube: Fuss, Spindel mit Gewinde, Kopf unter der Leiste
  d.teil([[126, 72], [138, 72], [138, 76], [126, 76]]);
  d.s.append(el('rect', { x: 130.5 * E, y: 68 * E, width: 3 * E, height: 4 * E, fill: '#c9ced6', stroke: C.INK, 'stroke-width': 1.2 }));
  for (const y of [69, 70, 71]) d.linie(130.5, y, 133.5, y - 0.6, 1);
  d.s.append(el('line', { x1: 142 * E, y1: 75 * E, x2: 142 * E, y2: 67 * E, stroke: C.GRAU, 'stroke-width': 1.4, 'marker-start': ref(d.s, 'D'), 'marker-end': ref(d.s, 'D') }));
  d.teil([[14, 58], [146, 58], [146, 68], [14, 68]]);
  d.markiere(14, 58, 146, 58);
  [22, 51, 80, 109, 138].forEach((x, i) => d.stelle(x, 63, i + 1));
  d.notiz(35, 74, 'feste Auflage');
  d.notiz(91, 74, 'Stellschraube');
  d.messuhr(80, 58, wert / 100, 76, 152);
  d.notiz(8, 91, `Uhr ausgerichtet, Stelle 3: ${hs(wert)} mm`, true);
  return handySchrift(d.s);
}

/** Z-Profil liegt mit der unteren Fläche A auf dem Tisch, Messuhr tastet die obere Fläche. */
export function zProfilPruefen(tol: string, wert: number, teil: number): SVGSVGElement {
  const d = new Zeichnung(98, 'Parallelität prüfen');
  d.rahmen(4, 30, [z('parallelitaet', tol, ['A'])], [[[76, 0], [76, 50]]]);
  d.messtisch(16, 146, 80, 'Messtisch = Bezug A');
  d.teil([[30, 75], [57, 75], [57, 50], [114, 50], [114, 55], [62, 55], [62, 80], [30, 80]]);
  d.markiere(57, 50, 114, 50);
  [72, 90, 108].forEach((x, i) => d.stelle(x, 61, i + 1));
  d.messuhr(108, 50, wert / 100, 80, 132);
  uhrNotiz(d, 16, 94, teil, 'Stelle 3', wert);
  return handySchrift(d.s);
}

/** Eine Messuhr wandert über eine Platte: Start bekannt, Ende «?». */
export function platteWandern(tol: string, start: number): SVGSVGElement {
  const d = new Zeichnung(96, 'Eine Messuhr wandert');
  d.rahmen(122, 40, [z('parallelitaet', tol, ['A'])], [[[116, 0], [116, 62]]]);
  d.messtisch(18, 142, 78, 'Messtisch = Bezug A');
  d.teil([[28, 62], [122, 62], [122, 78], [28, 78]]);
  d.markiere(28, 62, 122, 62);
  d.stelle(38, 70, 'S');
  d.stelle(112, 70, '?');
  d.messuhr(38, 62, start / 100, 78, 22);
  d.weg(50, 57, 110, 57, 'Messuhr fährt über die Fläche');
  d.notiz(18, 92, `Uhr im Bild: am Start (S), Anzeige ${hs(start)} mm`, true);
  return handySchrift(d.s);
}

/** Block mit Nut, Wandstärken x und y, Bezug A = Mittelebene des Blocks. */
export function nutSymmetrie(tol: string, x?: string, y?: string): SVGSVGElement {
  const d = new Zeichnung(96, 'Symmetrie einer Nut');
  d.rahmen(128, 4, [z('symmetrie', tol, ['A'])], [[[124, 0], [124, 24], [93.3, 24]]]);
  const l = 66.7, r = 93.3;
  d.teil([[40, 40], [l, 40], [l, 58], [r, 58], [r, 40], [120, 40], [120, 76], [40, 76]]);
  d.mitte(80, 34, 80, 82);
  d.markiere(80, 36, 80, 62, true);
  // Nutbreite 15 (Pfeil rechts wird durch die Hinweislinie ersetzt)
  d.hilf(l, 20, l, 39); d.hilf(r, 20, r, 39); d.hilf(40, 28, 40, 39); d.hilf(120, 28, 120, 39);
  d.pfeilLinie([[l, 24], [r, 24]]);
  txt(d.s, 80 * E, 24 * E - 6, '15', { 'text-anchor': 'middle', fill: C.L });
  d.mass(40, 32, l, 32, x ?? 'x');
  d.mass(r, 32, 120, 32, y ?? 'y');
  // Breite 45 mit Bezugsdreieck statt rechtem Masspfeil
  d.hilf(40, 77, 40, 87); d.hilf(120, 77, 120, 87);
  d.pfeilLinie([[40, 84], [120, 84]]);
  txt(d.s, 70 * E, 84 * E - 6, '45', { 'text-anchor': 'middle', fill: C.L });
  d.bezug(120, 84, 'A', 'right', 10);
  return d.s;
}

/** Platte im Schnitt, Bohrung schief gebohrt (stark überhöht). */
export function bohrungSchief(tol: string, t: string, alpha: string): SVGSVGElement {
  const d = new Zeichnung(92, 'Schiefe Bohrung');
  d.schnitt([[30, 40], [72, 40], [77, 66], [30, 66]]);
  d.schnitt([[86, 40], [130, 40], [130, 66], [91, 66]]);
  d.linie(72, 40, 86, 40); d.linie(77, 66, 91, 66);
  // Toleriert ist die Achse: Hinweislinie in Verlängerung der Masslinie ⌀10 (NA 2.13.3.1)
  d.hilf(72, 39, 72, 26.5); d.hilf(86, 39, 86, 26.5);
  d.mass(72, 29.75, 86, 29.75, '⌀10');
  d.rahmen(4, 26, [z('rechtwinkligkeit', tol, ['A'], { zone: '⌀' })], [[[72, 0]]]);
  d.mitte(79, 32, 79, 74);
  d.markiere(79, 36, 84.8, 70, true);
  d.notiz(92, 36, `Ist-Achse, ${alpha} schief`);
  // Versatz GK unten
  d.hilf(79, 75, 79, 82); d.hilf(84, 69, 84, 82);
  d.s.append(el('line', { x1: 66 * E, y1: 80 * E, x2: 79 * E, y2: 80 * E, stroke: C.INK, 'stroke-width': 1 }));
  d.pfeilLinie([[84, 80], [96, 80]]);
  d.pfeilLinie([[79, 80], [66, 80]]);
  txt(d.s, 98 * E, 80 * E + 5, 'GK', { fill: C.L });
  // Dicke t
  d.hilf(131, 40, 142, 40); d.hilf(131, 66, 142, 66);
  d.mass(140, 40, 140, 66, t);
  d.bezug(52, 66, 'A', 'down', 10);
  d.notiz(88, 90, 'Winkel stark überhöht gezeichnet');
  return handySchrift(d.s);
}

/** Anschlag auf dem Tisch, Vorderfläche um α geneigt (oben steht sie vor), Höhe L. */
export function anschlagSchief(L: string, alpha: string): SVGSVGElement {
  const d = new Zeichnung(90, 'Schiefer Anschlag');
  d.messtisch(20, 140, 78, 'Messtisch');
  d.teil([[40, 78], [40, 30], [58, 30], [52, 78]]);
  d.mitte(52, 24, 52, 78);
  d.markiere(58, 30, 52, 78);
  d.notiz(62, 50, `Fläche ${alpha} schief`);
  d.notiz(62, 54, '(stark überhöht)');
  d.hilf(36, 30, 26, 30); d.hilf(36, 78, 26, 78);
  d.mass(30, 30, 30, 78, L);
  // Δ oben: zwischen Lot (strichpunktiert) und Vorderkante
  d.hilf(58, 29, 58, 18);
  d.pfeilLinie([[58, 20], [70, 20]]);
  d.pfeilLinie([[52, 20], [42, 20]]);
  txt(d.s, 72 * E, 20 * E + 5, 'Δ = ?', { fill: C.L });
  return d.s;
}

/** Drei Rahmen nebeneinander, nummeriert. */
export function dreiRahmen(): SVGSVGElement {
  const d = new Zeichnung(22, 'Drei Toleranzen');
  const r = [z('ebenheit', '0,05'), z('parallelitaet', '0,01', ['A']), z('rechtwinkligkeit', '0,02', ['A'])];
  r.forEach((zz, i) => {
    const x = 20 + i * 210;
    txt(d.s, x, 28, `${i + 1})`, { 'font-size': 16 });
    indikator(d.s, x + 26, 8, [zz]);
  });
  return d.s;
}

/** Gussgestell mit vier Auflagestellen (A), Bohrung ⌀60H7 (B), Planfläche D und Stiftloch (C). */
export function gestell(): SVGSVGElement {
  const d = new Zeichnung(92, 'Gussgestell');
  d.teil([[20, 30], [140, 30], [140, 66], [20, 66]]);
  [30, 60, 100, 130].forEach((x) => d.teil([[x - 5, 66], [x + 5, 66], [x + 5, 71], [x - 5, 71]]));
  d.kreis(80, 46, 10);
  d.mitte(66, 46, 94, 46); d.mitte(80, 32, 80, 60);
  d.kreis(116, 38, 1.6);
  d.mitte(112, 38, 120, 38); d.mitte(116, 34, 116, 42);
  d.pfeilLinie([[87.1, 38.9], [100, 20], [112, 20]]);
  d.notiz(101, 18.5, '⌀60H7 = Bezug B');
  d.pfeilLinie([[117.2, 36.8], [128, 26]]);
  d.notiz(124, 24.5, '⌀4H7 = Bezug C');
  d.notiz(22, 26, 'Planfläche D = Stirnseite um die Bohrung');
  d.bezug(60, 71, 'A', 'down', 10);
  d.notiz(70, 82, '4 Auflagestellen bilden A');
  return d.s;
}

/** Fachkunde Metall S. 67, Tabelle 1: zusammengesetzte Toleranzen und ihre ersatzweise prüfbaren Komponenten. */
export const ERSATZ: { name: string; sym: SymId; komp: string[] }[] = [
  { name: 'Ebenheit', sym: 'ebenheit', komp: ['Geradheit'] },
  { name: 'Parallelität', sym: 'parallelitaet', komp: ['Geradheit', 'Ebenheit'] },
  { name: 'Zylindrizität', sym: 'zylinderform', komp: ['Geradheit', 'Rundheit', 'Parallelität'] },
  { name: 'Koaxialität', sym: 'koaxialitaet', komp: ['Rundlauf', 'Gesamtrundlauf'] },
  { name: 'Gesamtrundlauf', sym: 'gesamtlauf', komp: ['Geradheit', 'Rundheit', 'Rundlauf'] },
  { name: 'Gesamtplanlauf', sym: 'gesamtlauf', komp: ['Rechtwinkligkeit', 'Planlauf', 'Ebenheit'] },
];

/** Tabelle «Zusammengesetzte Toleranzen → ersatzweise prüfbare Komponenten». frage = Zeile mit «?» statt Komponenten. */
export function ersatzTabelle(frage?: number): SVGSVGElement {
  const zh = 50, kopf = 56, y0 = 8;
  const s = new Zeichnung((y0 + kopf + ERSATZ.length * zh + 10) / E, 'Ersatzweise prüfbare Komponenten').s;
  const xa = 8, xb = 250, xc = 632;
  s.append(el('rect', { x: xa, y: y0, width: xc - xa, height: kopf, fill: '#eef1f5', stroke: C.INK, 'stroke-width': 1.2 }));
  txt(s, xa + 10, y0 + 24, 'Zusammengesetzte', { 'font-size': 18, 'font-weight': 600 });
  txt(s, xa + 10, y0 + 46, 'Toleranz', { 'font-size': 18, 'font-weight': 600 });
  txt(s, xb + 12, y0 + 34, 'Ersatzweise prüfbare Komponenten', { 'font-size': 18, 'font-weight': 600 });
  ERSATZ.forEach((r, i) => {
    const y = y0 + kopf + i * zh;
    s.append(el('rect', { x: xa, y, width: xc - xa, height: zh, fill: i === frage ? '#e3edf9' : '#fff', stroke: C.INK, 'stroke-width': 1 }));
    s.append(el('rect', { x: xa + 8, y: y + 8, width: 34, height: 34, fill: '#fff', stroke: C.INK, 'stroke-width': 1.2 }));
    symbol(s, r.sym, xa + 25, y + 25, 22);
    txt(s, xa + 52, y + 31, r.name, { 'font-size': 18 });
    txt(s, xb + 12, y + 31, i === frage ? '?' : r.komp.join(', '), { 'font-size': 18, fill: i === frage ? C.L : C.INK, 'font-weight': i === frage ? 700 : 400 });
  });
  s.append(el('line', { x1: xb, y1: y0, x2: xb, y2: y0 + kopf + ERSATZ.length * zh, stroke: C.INK, 'stroke-width': 1.2 }));
  return s;
}
