// Bilder nur für die Bild-Erklärung: Markierungen auf den Kupplungsbildern aus bilder.ts, Kraftfluss, Tafel der Kürzel.
// Gelb = hierhin schauen, grün = Weg des Drehmoments, magenta = Kraft, blau = Bewegung.
import { C, blatt, el, ref, txt } from '../../../core/draw/svg';
import { dazu, type Bild } from '../../../core/schritte';
import * as B from './bilder';
import type { Art } from './bilder';

type S = SVGSVGElement;
export type P = [number, number];
/** Stelle im Bild: Mitte und Halbachsen. */
export type Ort = [x: number, y: number, rx: number, ry: number];
const GELB = '#f0b400';
export const ROT = '#d32f2f';
const HOF = { stroke: '#fff', 'stroke-width': 6, 'paint-order': 'stroke', 'stroke-linejoin': 'round' };

/** Gelbe Ringe um Stellen (dunkler Rand, damit man sie auf jeder Farbe sieht). */
export const ring = (b: Bild, ...o: Ort[]): Bild => dazu(b, (s) => {
  for (const [cx, cy, rx, ry] of o) for (const [stroke, w] of [[C.INK, 7], [GELB, 4.5]] as const)
    s.append(el('ellipse', { cx, cy, rx, ry, fill: 'none', stroke, 'stroke-width': w }));
});
/** Gelber Rahmen um einen Bereich. */
export const rahmen = (b: Bild, x: number, y: number, width: number, height: number): Bild => dazu(b, (s) => {
  for (const [stroke, w] of [[C.INK, 7], [GELB, 4.5]] as const) s.append(el('rect', { x, y, width, height, rx: 8, fill: 'none', stroke, 'stroke-width': w }));
});
/** Text mit weissem Rand. */
export const wort = (b: Bild, x: number, y: number, t: string, farbe: string = C.INK, anker: 'start' | 'middle' | 'end' = 'middle'): Bild =>
  dazu(b, (s) => txt(s, x, y, t, { 'font-size': 21, 'text-anchor': anker, fill: farbe, 'font-weight': 700, ...HOF }));
/** Pfeil in einer festen Farbe: F Kraft, L Bewegung, M Moment, V Geschwindigkeit. */
export const pfeil = (b: Bild, f: 'F' | 'L' | 'M' | 'V', ...z: [number, number, number, number][]): Bild => dazu(b, (s) => {
  for (const [x1, y1, x2, y2] of z) {
    s.append(el('line', { x1, y1, x2, y2, stroke: '#fff', 'stroke-width': 7 }));
    s.append(el('line', { x1, y1, x2, y2, stroke: C[f], 'stroke-width': 3.6, 'marker-end': ref(s, f) }));
  }
});
/** Bogen mit Pfeil an beiden Enden oder nur am Schluss: erlaubte Schräglage, Drehung. Winkel in Grad, 0 = rechts. */
export const bogen = (b: Bild, cx: number, cy: number, r: number, a1: number, a2: number, f: 'L' | 'M' | 'V' | 'F' = 'L', beide = false): Bild => dazu(b, (s) => {
  const q = (a: number) => `${(cx + r * Math.cos((a * Math.PI) / 180)).toFixed(1)},${(cy + r * Math.sin((a * Math.PI) / 180)).toFixed(1)}`;
  const zug = (von: number, bis: number) => {
    const d = `M${q(von)} A${r},${r} 0 ${Math.abs(bis - von) > 180 ? 1 : 0} ${bis > von ? 1 : 0} ${q(bis)}`;
    s.append(el('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': 7 }));
    s.append(el('path', { d, fill: 'none', stroke: C[f], 'stroke-width': 3.6, 'marker-end': ref(s, f) }));
  };
  if (beide) { const m = (a1 + a2) / 2; zug(m, a1); zug(m, a2); } else zug(a1, a2);
});
/** Haken oder Kreuz. */
export const marke = (b: Bild, x: number, y: number, gut: boolean, r = 13): Bild => dazu(b, (s) => {
  const d = gut ? `M${x - r},${y} L${x - r * 0.3},${y + r * 0.7} L${x + r},${y - r * 0.8}` : `M${x - r},${y - r} L${x + r},${y + r} M${x + r},${y - r} L${x - r},${y + r}`;
  for (const [stroke, w] of [['#fff', 10], [gut ? C.M : ROT, 5]] as const) s.append(el('path', { d, fill: 'none', stroke, 'stroke-width': w, 'stroke-linecap': 'round' }));
});
/** Weg des Drehmoments als grüne Linie mit Pfeil. */
export const fluss = (b: Bild, p: P[]): Bild => dazu(b, (s) => {
  const points = p.map((q) => q.join(',')).join(' ');
  s.append(el('polyline', { points, fill: 'none', stroke: '#fff', 'stroke-width': 9, 'stroke-linejoin': 'round' }));
  s.append(el('polyline', { points, fill: 'none', stroke: C.M, 'stroke-width': 5, 'stroke-linejoin': 'round', 'marker-end': ref(s, 'M') }));
});

const kb = (a: Art): Bild => () => B.kupplungsbild(a);
/** Erkennungsmerkmal jeder Kupplung (gelb). */
const MERK: Record<Art, Ort[]> = {
  flansch: [[320, 80, 68, 28]], schalen: [[225, 105, 28, 32], [281, 105, 28, 32], [359, 105, 28, 32], [415, 105, 28, 32]], huelse: [[340, 80, 30, 28]],
  wulst: [[320, 60, 76, 42]], bogenzahn: [[280, 88, 34, 26], [360, 88, 34, 26]], kreuzgelenk: [[320, 165, 34, 88]], oldham: [[510, 165, 100, 100]],
  balg: [[320, 100, 66, 36]], topfgelenk: [[316, 109, 28, 26]], scheibe: [[320, 69, 24, 40]], kegelhuelse: [[205, 126, 66, 24], [435, 126, 66, 24]],
  gelenkwelle: [[150, 120, 30, 64], [491, 189, 30, 64]], metallfeder: [[383, 208, 44, 34]], kette: [[320, 65, 50, 28]], stahlband: [[320, 79, 48, 20]],
  klauen: [[307, 165, 32, 96]], kegel: [[316, 61, 66, 34]], einscheiben: [[243, 83, 24, 40]], doppel: [[316, 72, 38, 46]], lamellen: [[298, 100, 48, 50]],
  rutsch: [[266, 100, 36, 38]], brechbolzen: [[320, 80, 26, 24]], flieh: [[127, 175, 40, 100], [333, 175, 40, 100]], freilauf: [[267, 271, 32, 30]], stroemung: [[320, 93, 88, 64]],
};
/** Bild einer Kupplung mit gelb markiertem Erkennungsmerkmal. */
export const merk = (a: Art): Bild => ring(kb(a), ...MERK[a]);
/** Wege des Drehmoments (obere Hälfte). */
const WEG: Partial<Record<Art, P[]>> = {
  scheibe: [[100, 165], [236, 165], [236, 122], [284, 112], [284, 74], [356, 74], [356, 112], [404, 122], [404, 165], [540, 165]],
  huelse: [[100, 165], [230, 165], [230, 128], [298, 128], [298, 80], [342, 80], [342, 128], [410, 128], [410, 165], [540, 165]],
  flansch: [[100, 165], [230, 165], [230, 128], [298, 128], [298, 80], [342, 80], [342, 128], [410, 128], [410, 165], [540, 165]],
  bogenzahn: [[100, 165], [210, 165], [210, 128], [280, 112], [280, 70], [360, 70], [360, 112], [430, 128], [430, 165], [540, 165]],
  topfgelenk: [[100, 165], [300, 165], [316, 134], [316, 90], [410, 90], [440, 126], [440, 165], [540, 165]],
  kegelhuelse: [[100, 165], [210, 165], [210, 132], [430, 132], [430, 165], [540, 165]],
  gelenkwelle: [[45, 120], [150, 120], [491, 189], [610, 189]],
  balg: [[100, 165], [215, 165], [215, 125], [250, 112], [390, 112], [425, 125], [425, 165], [540, 165]],
};
export const weg = (a: Art): Bild => {
  if (a === 'metallfeder') return bogen(wort(kb(a), 320, 322, 'Nase → Feder → Nase', C.M), 320, 165, 76, 0, 58, 'M');
  return fluss(kb(a), WEG[a]!);
};

/** Tafel der Kürzel zu Aufgabe 4.7.1. an = gelb, falsch = rot durchgestrichen. */
export const TAFEL: [string, [string, string][]][] = [
  ['Bauart', [['S', 'starr'], ['D', 'drehstarr'], ['E', 'elastisch']]],
  ['Kraftübertragung', [['F', 'formschlüssig'], ['K', 'kraftschlüssig']]],
  ['Besonders', [['V', 'dämpft'], ['T', 'hohe Temp.']]],
];
export const tafel = (an: string[] = [], o: { spalte?: number; rot?: string[] } = {}): Bild => () => {
  const s: S = blatt(250, 'Kürzel zu Aufgabe 4.7.1');
  TAFEL.forEach(([kopf, z], i) => {
    const x = 10 + i * 210;
    if (o.spalte === i) s.append(el('rect', { x: x - 2, y: 8, width: 204, height: 234, rx: 8, fill: 'none', stroke: GELB, 'stroke-width': 4.5 }));
    txt(s, x + 100, 38, kopf, { 'font-size': 21, 'text-anchor': 'middle', 'font-weight': 700 });
    z.forEach(([k, t], j) => {
      const y = 54 + j * 62, r = o.rot?.includes(k);
      s.append(el('rect', { x: x + 6, y, width: 188, height: 52, rx: 6, fill: r ? '#fbd5d5' : an.includes(k) ? '#fff3bf' : '#eef1f5', stroke: r ? ROT : C.INK, 'stroke-width': r || an.includes(k) ? 2.6 : 1.4 }));
      txt(s, x + 18, y + 35, k, { 'font-size': 27, 'font-weight': 700 });
      txt(s, x + 46, y + 34, t, { 'font-size': 21 });
    });
  });
  return s;
};
/** Kärtchen mit einem Wort und zwei Fragen. */
export const karte = (t: string, fragen: string[]): Bild => () => {
  const s = blatt(90 + fragen.length * 40, 'Fachwort');
  s.append(el('rect', { x: 60, y: 14, width: 520, height: 56, rx: 8, fill: '#fff3bf', stroke: C.INK, 'stroke-width': 1.6 }));
  txt(s, 320, 51, t, { 'font-size': 27, 'text-anchor': 'middle', 'font-weight': 700 });
  fragen.forEach((q, i) => txt(s, 320, 106 + i * 38, q, { 'font-size': 23, 'text-anchor': 'middle' }));
  return s;
};
