// Buchtabellen (Tabellenbuch S. 126, 287, 288; Heilige Bibliothek, Werte genau wie im Buch, Auswahl).
// Sicherungsringe DIN 471/472, Radial-Wellendichtringe DIN 3760, O-Ringe ISO 3601. Dazu eigene Einbaubilder.
import { C, blatt, el, txt, strichpunkt } from '../../../core/draw/svg';
import { tabelle } from '../passungen/bilder';

type S = SVGSVGElement;

/** Sicherungsring: Nennmass d1, Ring s, d3, d4, b; Nut d2, m (H13), n (min). */
export interface Ring { d1: number; s: number; d3: number; d4: number; b: number; d2: number; m: number; n: number }
const R = (a: number[]): Ring => ({ d1: a[0], s: a[1], d3: a[2], d4: a[3], b: a[4], d2: a[5], m: a[6], n: a[7] });

/** DIN 471, für Wellen (Buch S. 287, d1 10 … 100). */
export const DIN471: Ring[] = [
  [10, 1, 9.3, 17, 1.8, 9.6, 1.1, 0.6], [12, 1, 11, 19, 1.8, 11.5, 1.1, 0.8], [15, 1, 13.8, 22.6, 2.2, 14.3, 1.1, 1.1],
  [17, 1, 15.7, 25, 2.3, 16.2, 1.1, 1.2], [20, 1.2, 18.5, 28.4, 2.6, 19, 1.3, 1.5], [25, 1.2, 23.2, 34.2, 3, 23.9, 1.3, 1.7],
  [30, 1.5, 27.9, 40.5, 3.5, 28.6, 1.6, 2.1], [35, 1.5, 32.2, 46.8, 3.9, 33, 1.6, 3.0], [40, 1.75, 36.5, 52.6, 4.4, 37.5, 1.85, 3.8],
  [45, 1.75, 41.5, 59.1, 4.7, 42.5, 1.85, 3.8], [50, 2, 45.8, 64.5, 5.1, 47, 2.15, 4.5], [60, 2, 55.8, 75.6, 5.8, 57, 2.15, 4.5],
  [65, 2.5, 60.8, 81.4, 6.3, 62, 2.65, 4.5], [70, 2.5, 65.5, 87, 6.6, 67, 2.65, 4.5], [75, 2.5, 70.5, 92.7, 7, 72, 2.65, 4.5],
  [80, 2.5, 74.5, 98.1, 7.4, 76.5, 2.65, 5.3], [90, 3, 84.5, 108.5, 8.2, 86.5, 3.15, 5.3], [100, 3, 94.5, 120.2, 9, 96.5, 3.15, 5.3],
].map(R);

/** DIN 472, für Bohrungen (Buch S. 287, d1 30 … 100). */
export const DIN472: Ring[] = [
  [30, 1.2, 32.1, 19.9, 3, 31.4, 1.3, 2.1], [32, 1.2, 34.4, 20.6, 3.2, 33.7, 1.3, 2.6], [35, 1.5, 37.8, 23.6, 3.4, 37, 1.6, 3.0],
  [37, 1.5, 39.8, 25.4, 3.6, 39, 1.6, 3.0], [40, 1.75, 43.5, 27.8, 3.9, 42.5, 1.85, 3.8], [42, 1.75, 45.5, 29.6, 4.1, 44.5, 1.85, 3.8],
  [47, 1.75, 50.5, 33.5, 4.4, 49.5, 1.85, 3.8], [52, 2, 56.2, 37.9, 4.7, 55, 2.15, 4.5], [55, 2, 59.2, 40.7, 5, 58, 2.15, 4.5],
  [62, 2, 66.2, 46.7, 5.5, 65, 2.15, 4.5], [68, 2.5, 72.5, 51.6, 6.1, 71, 2.65, 4.5], [72, 2.5, 76.5, 55.6, 6.4, 75, 2.65, 4.5],
  [75, 2.5, 79.5, 58.6, 6.6, 78, 2.65, 4.5], [80, 2.5, 85.5, 62.1, 7, 83.5, 2.65, 5.3], [85, 3, 90.5, 66.9, 7.2, 88.5, 3.15, 5.3],
  [90, 3, 95.5, 71.9, 7.6, 93.5, 3.15, 5.3], [95, 3, 100.5, 76.5, 8.1, 98.5, 3.15, 5.3], [100, 3, 105.5, 80.6, 8.4, 103.5, 3.15, 5.3],
].map(R);

/** Toleranzklasse für d2 (Buch S. 287). */
export function tolD2(art: 'welle' | 'bohrung', d1: number): string {
  if (art === 'welle') return d1 <= 10 ? 'h10' : d1 <= 22 ? 'h11' : d1 <= 80 ? 'h12' : 'h13';
  return d1 <= 22 ? 'H11' : d1 <= 100 ? 'H12' : 'H13';
}

/** Radial-Wellendichtring DIN 3760 (Buch S. 288): d1 Welle, d2 Aussendurchmesser (Auswahl), b Breite, d3. */
export interface Rwdr { d1: number; d2: number[]; b: number; d3: number }
export const DIN3760: Rwdr[] = [
  { d1: 10, d2: [22, 25, 26], b: 7, d3: 8.5 }, { d1: 12, d2: [22, 25, 30], b: 7, d3: 10 }, { d1: 15, d2: [26, 30, 35], b: 7, d3: 13 },
  { d1: 18, d2: [30, 35], b: 7, d3: 16 }, { d1: 20, d2: [30, 35, 40], b: 7, d3: 18 }, { d1: 25, d2: [35, 40, 47, 52], b: 7, d3: 22.5 },
  { d1: 30, d2: [40, 42, 47, 52], b: 8, d3: 27.5 }, { d1: 35, d2: [47, 50, 52, 55], b: 8, d3: 32 }, { d1: 40, d2: [52, 55, 62], b: 8, d3: 37 },
  { d1: 45, d2: [60, 62, 65], b: 8, d3: 41.5 }, { d1: 50, d2: [65, 68, 72], b: 8, d3: 46.5 }, { d1: 55, d2: [70, 72, 80], b: 8, d3: 51 },
  { d1: 60, d2: [75, 80, 85], b: 8, d3: 56 }, { d1: 65, d2: [85, 90], b: 10, d3: 61 }, { d1: 70, d2: [90, 95], b: 10, d3: 66 },
  { d1: 75, d2: [95, 100], b: 10, d3: 70.5 }, { d1: 80, d2: [100, 110], b: 10, d3: 75.5 }, { d1: 85, d2: [110, 120], b: 12, d3: 80.5 },
  { d1: 90, d2: [110, 120], b: 12, d3: 85.5 }, { d1: 95, d2: [120, 125], b: 12, d3: 90.5 }, { d1: 100, d2: [120, 125, 130], b: 12, d3: 94.5 },
];

/** O-Ringe ISO 3601 (Buch S. 288, Auswahl): Innendurchmesser d1, Schnurstärke d2, Grössenbezeichnung. */
export interface ORing { d1: number; d2: number; g: string }
export const ISO3601: ORing[] = [
  ...([[2.57, '005'], [3.68, '007'], [5.28, '009'], [7.65, '011'], [10.82, '013'], [14, '015']] as const).map(([d1, g]) => ({ d1, d2: 1.78, g })),
  ...([[17.12, '115'], [20.29, '117'], [23.47, '119'], [26.64, '121'], [29.82, '123'], [32.99, '125']] as const).map(([d1, g]) => ({ d1, d2: 2.62, g })),
  ...([[34.52, '220'], [37.69, '222'], [40.87, '223'], [44.04, '224'], [47.22, '225'], [50.39, '226'], [53.57, '227'], [56.74, '228'], [59.92, '230']] as const).map(([d1, g]) => ({ d1, d2: 3.53, g })),
  ...([[56.52, '331'], [59.69, '332'], [62.87, '333'], [66.04, '334'], [69.22, '335'], [72.39, '336'], [75.57, '337'], [78.74, '338'], [81.92, '339'], [85.09, '340'], [88.27, '341'], [91.44, '342'], [94.62, '343'], [97.79, '344'], [100.97, '345']] as const).map(([d1, g]) => ({ d1, d2: 5.33, g })),
];

/** Einbaumasse O-Ringe bei ruhender Belastung (Buch S. 288). */
export interface ONut { d2: number; r1: string; h: number; bRad: number; bFl: number; bGas: number }
export const ONUT: ONut[] = [
  { d2: 1.78, r1: '0,2 … 0,4', h: 1.3, bRad: 2.8, bFl: 3.2, bGas: 2.9 },
  { d2: 2.62, r1: '0,2 … 0,4', h: 2.0, bRad: 3.8, bFl: 4.0, bGas: 3.6 },
  { d2: 3.53, r1: '0,4 … 0,8', h: 2.7, bRad: 5.0, bFl: 5.3, bGas: 4.8 },
  { d2: 5.33, r1: '0,4 … 0,8', h: 4.2, bRad: 7.2, bFl: 7.6, bGas: 7.0 },
  { d2: 6.99, r1: '0,8 … 1,2', h: 5.7, bRad: 9.5, bFl: 9.0, bGas: 8.5 },
];

const k = (x: number) => String(x).replace('.', ',');

// ---------------- Tabellenbilder (Ausschnitte wie im Buch) ----------------
/** Ausschnitt aus DIN 471/472: drei bis vier Zeilen um d1, Zeile d1 markiert, wenn hervor. */
export function ringTabelle(art: 'welle' | 'bohrung', d1: number, hervor = false): S {
  const T = art === 'welle' ? DIN471 : DIN472;
  const i = T.findIndex((r) => r.d1 === d1);
  const a = Math.max(0, Math.min(T.length - 4, i - 1));
  const rows = T.slice(a, a + 4);
  const kopf = ['d1', 's', 'd3', 'd4', 'b ≈', 'd2', 'm H13', 'n min'];
  const z = [kopf, ...rows.map((r) => [r.d1, r.s, r.d3, r.d4, r.b, r.d2, r.m, r.n].map(k))];
  return tabelle(`Sicherungsringe ${art === 'welle' ? 'für Wellen DIN 471' : 'für Bohrungen DIN 472'} (Auswahl)`, z, [70, 66, 76, 76, 66, 76, 86, 76], hervor ? rows.indexOf(T[i]) + 1 : undefined);
}

export function rwdrTabelle(d1: number, hervor = false): S {
  const i = DIN3760.findIndex((r) => r.d1 === d1);
  const a = Math.max(0, Math.min(DIN3760.length - 4, i - 1));
  const rows = DIN3760.slice(a, a + 4);
  const z = [['d1', 'd2', 'b', 'd3'], ...rows.map((r) => [k(r.d1), r.d2.join(' · '), k(r.b), k(r.d3)])];
  return tabelle('Radial-Wellendichtringe DIN 3760 (Auswahl)', z, [80, 220, 80, 100], hervor ? rows.indexOf(DIN3760[i]) + 1 : undefined);
}

export function oringTabelle(d2: number, hervorG?: string, markieren = true): S {
  const rows = ISO3601.filter((o) => o.d2 === d2).slice(0, 6);
  const sel = hervorG ? ISO3601.filter((o) => o.d2 === d2) : rows;
  const j = hervorG ? sel.findIndex((o) => o.g === hervorG) : -1;
  const a = j < 0 ? 0 : Math.max(0, Math.min(sel.length - 5, j - 2));
  const show = sel.slice(a, a + 5);
  const z = [['d1', 'd2', 'Grösse'], ...show.map((o) => [k(o.d1), k(o.d2), o.g])];
  return tabelle('O-Ringe ISO 3601 (Auswahl)', z, [140, 120, 140], hervorG && markieren ? show.findIndex((o) => o.g === hervorG) + 1 : undefined);
}

export function onutTabelle(hervor?: number): S {
  const z = [['d2', 'r1', 'h', 'b radial', 'b Flüss.', 'b Gase'], ...ONUT.map((o) => [k(o.d2), o.r1, ...[o.h, o.bRad, o.bFl, o.bGas].map((x) => x.toFixed(1).replace('.', ','))])];
  const hl = hervor === undefined ? undefined : ONUT.findIndex((o) => o.d2 === hervor) + 1;
  return tabelle('O-Ring-Nut, ruhende Belastung', z, [76, 120, 66, 110, 110, 96], hl);
}

// ---------------- Einbaubilder ----------------
const sch = (s: S, id: string, w = 45) => {
  const full = `${s.getAttribute('data-mid')}${id}`;
  s.querySelector('defs')!.append(el('pattern', { id: full, patternUnits: 'userSpaceOnUse', width: 9, height: 9, patternTransform: `rotate(${w})` },
    el('rect', { width: 9, height: 9, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 9, stroke: C.INK, 'stroke-width': 0.9 })));
  return `url(#${full})`;
};
const poly = (s: S, p: number[][], fill: string, w = 2) => s.append(el('polygon', { points: p.map((q) => q.join(',')).join(' '), fill, stroke: C.INK, 'stroke-width': w, 'stroke-linejoin': 'round' }));
const mitte = (s: S, x1: number, y1: number, x2: number, y2: number) => s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': 0.9, 'stroke-dasharray': strichpunkt(Math.hypot(x2 - x1, y2 - y1)) }));
const fs = 19;
/** Mass waagrecht mit Pfeilen, Text blau. */
function mw(s: S, x1: number, x2: number, y: number, t: string, ya?: number, yb?: number) {
  const st = { stroke: C.INK, 'stroke-width': 1 };
  if (ya !== undefined) s.append(el('line', { x1, y1: ya, x2: x1, y2: y + (y > ya ? 6 : -6), ...st }));
  if (yb !== undefined) s.append(el('line', { x1: x2, y1: yb, x2, y2: y + (y > yb ? 6 : -6), ...st }));
  s.append(el('line', { x1, y1: y, x2, y2: y, ...st }));
  for (const [px, d] of [[x1, 1], [x2, -1]] as const) s.append(el('polygon', { points: `${px},${y} ${px + d * 10},${y - 3.5} ${px + d * 10},${y + 3.5}`, fill: C.INK }));
  txt(s, (x1 + x2) / 2, y - 7, t, { 'text-anchor': 'middle', 'font-size': fs, fill: C.L, 'font-weight': 600 });
}
/** Mass senkrecht (Durchmesser), Text gedreht. */
function ms(s: S, y1: number, y2: number, x: number, t: string, my = (y1 + y2) / 2, rand: Record<string, string | number> = {}) {
  s.append(el('line', { x1: x, y1, x2: x, y2, stroke: C.INK, 'stroke-width': 1 }));
  for (const [py, d] of [[y1, 1], [y2, -1]] as const) s.append(el('polygon', { points: `${x},${py} ${x - 3.5},${py + d * 10} ${x + 3.5},${py + d * 10}`, fill: C.INK }));
  txt(s, x - 8, my, t, { 'text-anchor': 'middle', 'font-size': fs, fill: C.L, 'font-weight': 600, ...rand, transform: `rotate(-90 ${x - 8} ${my})` });
}

/** Wellenende mit Wälzlager und Sicherungsring (Halbschnitt oben). Masse a, m, d1, d2. Wie Buch S. 126. */
export function wellenNut(o: { a?: string; m?: string; d1?: string; d2?: string; B?: string; frage?: 'a' | 'd2' | 'm' } = {}): S {
  const s = blatt(330, 'Wellenende mit Wälzlager und Sicherungsring');
  const cy = 230, r1 = 70, r2 = 60, xs = 420, x0 = 120; // Schulter bei xs, Wellenende bei x0
  const xn1 = 205, xn2 = 222; // Nut
  // Welle (Ansicht), Absatz rechts grösser
  poly(s, [[x0, cy - r1], [xn1, cy - r1], [xn1, cy - r2], [xn2, cy - r2], [xn2, cy - r1], [xs, cy - r1], [xs, cy - 100], [560, cy - 100], [560, cy + 30], [x0, cy + 30]], '#e9eef5');
  s.append(el('line', { x1: x0 + 8, y1: cy - r1, x2: x0, y2: cy - r1 + 8, stroke: C.INK, 'stroke-width': 2 }));
  mitte(s, 90, cy, 590, cy);
  // Wälzlager (Schnitt) zwischen Nut und Schulter
  const lb = sch(s, 'lb');
  poly(s, [[xn2 + 2, cy - r1], [xs, cy - r1], [xs, cy - 140], [xn2 + 2, cy - 140]], lb, 2);
  s.append(el('circle', { cx: (xn2 + xs) / 2, cy: cy - 105, r: 24, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  // Sicherungsring im Schnitt (schwarz) in der Nut
  poly(s, [[xn1 + 2, cy - r2], [xn2 - 1, cy - r2], [xn2 - 1, cy - r1 - 22], [xn1 + 2, cy - r1 - 22]], C.INK, 1);
  // Masse
  if (o.a) mw(s, xn1 + 2, xs, 40, o.a, cy - r1 - 30, cy - 145);
  if (o.B) mw(s, xn2 + 2, xs, 300, o.B, cy + 2, cy + 32);
  if (o.m) mw(s, xn1, xn2, 300 - (o.B ? 34 : 0), o.m, cy - r2 + 2, cy - r2 + 2);
  if (o.d1) ms(s, cy - r1, cy + r1 - 40, 62, o.d1);
  if (o.d2) ms(s, cy - r2, cy + r2 - 30, 100, o.d2);
  txt(s, (xn2 + xs) / 2, cy - 150, 'Wälzlager', { 'text-anchor': 'middle', 'font-size': 17, fill: C.GRAU });
  txt(s, xn1 - 10, cy - r1 - 30, 'Sicherungsring', { 'text-anchor': 'end', 'font-size': 17, fill: C.GRAU });
  return s;
}

/** Gehäusebohrung mit Radial-Wellendichtring (Form A) im Schnitt, Einbaumasse wie Buch S. 288. */
export function rwdrEinbau(o: { d1?: string; d2?: string; b?: string; tiefe?: string; zyl?: string } = {}): S {
  const s = blatt(330, 'Radial-Wellendichtring im Gehäuse');
  const cy = 300, yW = 210, yB = 120, xg = 260, bb = 90; // Wellenoberkante, Bohrung, Gehäusekante links
  const gh = sch(s, 'gh');
  // Gehäuse oben (Schnitt): Bohrung mit Fase links
  poly(s, [[xg, 40], [560, 40], [560, yB - 36], [xg + bb + 26, yB - 36], [xg + bb + 26, yB], [xg + 12, yB], [xg, yB - 12]], gh);
  // Bohrungskanten im Spalt zwischen Gehäuse und Welle (TB S. 74): Fasenkanten links, Absatz und Stirnseite rechts
  for (const [x, y] of [[xg, yB - 12], [xg + 12, yB], [xg + bb + 26, yB], [560, yB - 36]])
    s.append(el('line', { x1: x, y1: y, x2: x, y2: yW, stroke: C.INK, 'stroke-width': 2 }));
  // Welle
  poly(s, [[90, yW + 10], [110, yW], [600, yW], [600, cy + 20], [90, cy + 20]], '#e9eef5');
  mitte(s, 70, cy + 10, 620, cy + 10);
  // Dichtring (Schnitt): Metallkäfig schwarz, Gummi grau
  poly(s, [[xg + 12, yB], [xg + 12 + bb, yB], [xg + 12 + bb, yB + 16], [xg + 30, yB + 16], [xg + 30, yW - 22], [xg + 12, yW - 22]], '#5b6470', 1.5);
  poly(s, [[xg + 34, yB + 20], [xg + 12 + bb, yB + 20], [xg + 12 + bb, yW - 20], [xg + bb - 14, yW], [xg + bb - 30, yW], [xg + 34, yW - 26]], '#9aa3ad', 1.5);
  s.append(el('circle', { cx: xg + bb - 8, cy: yW - 30, r: 7, fill: '#fff', stroke: C.INK, 'stroke-width': 1.5 }));
  if (o.tiefe) mw(s, xg, xg + bb + 26, 26, o.tiefe, 38, yB - 38);
  if (o.d2) ms(s, yB, cy + 10, 200, o.d2, (yB + yW) / 2); // Zahl über der Welle, nicht auf ihrer Kante
  if (o.d1) ms(s, yW, cy + 10, 150, o.d1);
  txt(s, 552, yB + 20, 'Gehäuse', { 'text-anchor': 'end', 'font-size': 17, fill: C.GRAU });
  txt(s, 590, yW + 28, 'Welle', { 'text-anchor': 'end', 'font-size': 17, fill: C.GRAU });
  return s;
}

/** O-Ring in einer Nut (axial dichtend, Deckel auf Gehäuse), Nuttiefe h und Nutbreite b. */
export function oringNut(o: { h?: string; b?: string; d2?: string; verpresst?: boolean } = {}): S {
  const s = blatt(300, 'O-Ring in der Nut, axial dichtend');
  const yF = 140, h = 64, b = 110, xN = 250, r = 40;
  const g1 = sch(s, 'g1'), g2 = sch(s, 'g2', -45);
  // Deckel oben, Gehäuse unten mit Nut
  poly(s, [[80, 50], [560, 50], [560, yF], [80, yF]], g1);
  poly(s, [[80, yF], [xN, yF], [xN, yF + h], [xN + b, yF + h], [xN + b, yF], [560, yF], [560, 260], [80, 260]], g2);
  if (o.verpresst) s.append(el('ellipse', { cx: xN + b / 2, cy: yF + h / 2, rx: r + 6, ry: h / 2, fill: '#e8684f', stroke: C.INK, 'stroke-width': 1.5 }));
  else s.append(el('circle', { cx: xN + b / 2, cy: yF + h - r, r, fill: '#e8684f', stroke: C.INK, 'stroke-width': 1.5 }));
  if (o.h) ms(s, yF, yF + h, xN + b + 40, o.h, yF + h / 2, { 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 5, 'stroke-linejoin': 'round' });
  if (o.b) mw(s, xN, xN + b, 290 - 4, o.b, yF + h + 2, yF + h + 2);
  if (o.d2) txt(s, xN + b / 2, yF - 50, o.d2, { 'text-anchor': 'middle', 'font-size': fs, fill: C.L, 'font-weight': 600 });
  txt(s, 100, 80, 'Deckel', { 'font-size': 17, fill: C.GRAU });
  txt(s, 100, 240, 'Gehäuse', { 'font-size': 17, fill: C.GRAU });
  return s;
}
