// Bilder zur Karte «Eingeschlossene Merkmale» (GPS-Paket G2). Eigene Motive.
// Referenzen: Guide S. 100 (K0929–K0934, Tabelle), S. 99 (K0927 Gesamtlauf axial am Bund), S. 29 (K0821 Hüllbedingung).
// Darstellung nach NA 2.13 (Toleranzindikator, Hinweislinie mit Hinweispfeil, Bezugsdreieck).
import { C, el, txt } from '../../../core/draw/svg';
import { indikator, symbol } from '../../../core/draw/gps';
import { z, type GtZeile, type SymId } from '../../../core/gps';
import { Zeichnung } from '../gps-werkstatt/bilder';
import { handySchrift } from './pruefbilder';

const E = 4;

/** Platte in der Ansicht, Oberseite mit Ebenheit. */
export function platteEbenheit(t: string): SVGSVGElement {
  const d = new Zeichnung(66, 'Platte mit Ebenheit');
  d.teil([[30, 36], [130, 36], [130, 56], [30, 56]]);
  d.markiere(30, 36, 130, 36);
  d.rahmen(34, 8, [z('ebenheit', t)], [[[100, 0], [100, 36]]]);
  d.notiz(30, 63, 'Platte 200 × 100 × 20 (Ansicht)');
  return handySchrift(d.s);
}

/** Leiste mit Bezug A unten und gestapeltem Indikator auf der Oberseite. */
export function leisteGestapelt(zeilen: GtZeile[], titel = 'Führungsleiste'): SVGSVGElement {
  const d = new Zeichnung(80, titel);
  d.teil([[26, 40], [134, 40], [134, 60], [26, 60]]);
  d.markiere(26, 40, 134, 40);
  d.rahmen(30, 6, zeilen, [[[110, 0], [110, 40]]]);
  d.bezug(80, 60, 'A', 'down', 8);
  return handySchrift(d.s);
}

export interface TabZeile { sym: SymId; name: string; rechts: string }

/** Tabelle «Toleranz | schliesst mit ein» als Bild, offene Felder mit «?». */
export function einschlussTabelle(zeilen: TabZeile[]): SVGSVGElement {
  const zh = 46, kopf = 40;
  const h = kopf + zeilen.length * zh + 16;
  const d = new Zeichnung(h / E, 'Tabelle eingeschlossene Merkmale');
  const x0 = 8, xm = 318, x1 = 632, y0 = 8;
  d.s.append(el('rect', { x: x0, y: y0, width: x1 - x0, height: kopf, fill: '#e3eef9', stroke: C.L, 'stroke-width': 1.3 }));
  txt(d.s, x0 + 12, y0 + 27, 'Toleranz', { 'font-size': 19, 'font-weight': 600 });
  txt(d.s, xm + 12, y0 + 27, 'schliesst mit ein', { 'font-size': 19, 'font-weight': 600 });
  zeilen.forEach((r, i) => {
    const y = y0 + kopf + i * zh;
    d.s.append(el('rect', { x: x0, y, width: x1 - x0, height: zh, fill: '#fff', stroke: C.L, 'stroke-width': 1.1 }));
    d.s.append(el('rect', { x: x0 + 8, y: y + 7, width: 32, height: 32, fill: '#fff', stroke: C.INK, 'stroke-width': 1.2 }));
    symbol(d.s, r.sym, x0 + 24, y + 23, 22);
    txt(d.s, x0 + 50, y + 29, r.name, { 'font-size': 19 });
    const offen = r.rechts === '?';
    txt(d.s, xm + 12, y + 30, offen ? `? (${String.fromCharCode(97 + zeilen.filter((q, j) => j < i && q.rechts === '?').length)})` : r.rechts, { 'font-size': 19, fill: offen ? C.L : C.INK, 'font-weight': offen ? 600 : 400 });
  });
  d.s.append(el('line', { x1: xm, y1: y0, x2: xm, y2: y0 + kopf + zeilen.length * zh, stroke: C.L, 'stroke-width': 1.3 }));
  return d.s;
}

/**
 * Welle mit Lagersitz A links, Bund in der Mitte, Zapfen rechts.
 * Ohne Lösung: Stellen 1–3 markiert. Mit Lösung: drei Indikatoren (Lauf radial am Bund, Gesamtlauf axial an der Bundfläche, Gesamtlauf radial am Zapfen).
 */
export function welleLauf(loesung: boolean, w: [string, string, string] = ['0,03', '0,02', '0,04']): SVGSVGElement {
  const d = new Zeichnung(98, 'Welle mit Lauftoleranzen');
  d.welle([[22, 38], [52, 38], [52, 28], [70, 28], [70, 34], [128, 34], [128, 56], [70, 56], [70, 62], [52, 62], [52, 52], [22, 52]]);
  d.mitte(16, 45, 134, 45);
  d.mass(34, 38, 34, 52, '⌀25');
  d.bezug(34, 52, 'A', 'down', 6);
  d.markiere(52, 28, 70, 28);
  d.markiere(70, 28, 70, 34);
  d.markiere(70, 56, 128, 56);
  if (!loesung) {
    d.stelle(61, 22, 1);
    d.stelle(76, 24, 2);
    d.stelle(100, 66, 3);
    d.notiz(16, 82, '1 = Mantel Bund, 2 = Bundfläche rechts,');
    d.notiz(16, 88, '3 = Mantel Zapfen (ganze Länge)');
  } else {
    d.rahmen(2, 4, [z('lauf', w[0], ['A'])], [[[61, 0], [61, 28]]]);
    d.rahmen(96, 4, [z('gesamtlauf', w[1], ['A'])], [[[82, 0], [82, 31], [70, 31]]]);
    d.rahmen(104, 70, [z('gesamtlauf', w[2], ['A'])], [[[98, 0], [98, 56]]]);
  }
  return handySchrift(d.s);
}

/** Platte (Draufsicht) mit Bohrung ⌀12, TED-Massen und Position. Optional zweite Zeile (Rechtwinkligkeit). */
export function plattePosition(zeilen: GtZeile[]): SVGSVGElement {
  const d = new Zeichnung(92, 'Platte mit Bohrung');
  d.teil([[30, 20], [124, 20], [124, 70], [30, 70]]);
  d.kreis(70, 45, 6);
  d.mitte(60, 45, 80, 45); d.mitte(70, 35, 70, 55);
  d.hilf(70, 52, 70, 80); d.hilf(30, 71, 30, 80); d.hilf(22, 70, 29, 70);
  d.mass(30, 78, 70, 78, '');
  d.ted(50, 78, '40');
  d.hilf(63, 45, 22, 45);
  d.mass(24, 45, 24, 70, '');
  d.ted(24, 57.5, '25');
  const k = 6 * Math.SQRT1_2;
  d.pfeilLinie([[70 - k, 45 + k], [84, 31], [104, 31]]);
  d.notiz(86, 29.5, '⌀12');
  d.markiere(70, 39, 70, 51, true);
  d.bezug(30, 30, 'B', 'left', 8);
  d.bezug(106, 70, 'C', 'down', 6);
  d.notiz(84, 66, 'A = Unterseite');
  d.rahmenUnter(84, 32, zeilen);
  return handySchrift(d.s);
}

/** Bolzen mit Bund, Zapfen ⌀20 h7 Ⓔ. */
export function bolzenHuelle(): SVGSVGElement {
  const d = new Zeichnung(80, 'Bolzen mit Hüllbedingung');
  d.welle([[24, 22], [50, 22], [50, 30], [124, 30], [124, 60], [50, 60], [50, 68], [24, 68]]);
  d.mitte(18, 45, 130, 45);
  d.mass(37, 22, 37, 68, '⌀32');
  d.mass(104, 30, 104, 60, '⌀20 h7 Ⓔ');
  d.notiz(24, 77, 'h7 bei ⌀20: es = 0, ei = −0,021 mm');
  return handySchrift(d.s);
}

/** Vier gestapelte Indikatoren, nummeriert 1–4. */
export function vierPaare(paare: GtZeile[][]): SVGSVGElement {
  const d = new Zeichnung(46, 'Vier Indikatoren');
  paare.forEach((zz, i) => {
    const x = 18 + (i % 2) * 80, y = 6 + Math.floor(i / 2) * 20;
    d.stelle(x - 8, y + 7.5, i + 1);
    indikator(d.s, x * E, y * E, zz);
  });
  return handySchrift(d.s);
}
