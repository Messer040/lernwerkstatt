// Bilder zu «Abwechslung Wärme» (Aufgaben wa40 bis wa45, 22.12.2026). Eigene, vereinfachte Zeichnungen.
// Referenz im Bildkatalog: K0632 (Temperaturverlauf von Wasser über der Wärme). Zum Härtebad gibt es keine Referenz im Katalog.
import { C, blatt, el, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
type O = Record<string, string | number>;
const FS = 21, FETT = { 'font-weight': 600 };
const HEISS = '#ee9d6c', TEMP = '#b3261e', WASSER = '#b9dcf2', OEL = '#ead08a';
const text = (s: S, x: number, y: number, t: string, o: O = {}) => txt(s, x, y, t, { 'font-size': FS, ...o });
const mitte = (s: S, x: number, y: number, t: string, o: O = {}) => text(s, x, y, t, { 'text-anchor': 'middle', ...o });

function gefaess(s: S, x1: number, x2: number, y1: number, y2: number, yf: number, fill: string) {
  s.append(el('rect', { x: x1, y: yf, width: x2 - x1, height: y2 - yf, fill }));
  line(s, x1, yf, x2, yf, { 'stroke-width': 1.6 });
  s.append(el('path', { d: `M${x1},${y1} V${y2} H${x2} V${y1}`, fill: 'none', stroke: C.INK, 'stroke-width': 4 }));
}

/** Meissel im Wassereimer (Lösungsskizze). */
export function meissel(o: { wasser: string; tw: string; teil: string; t1: string }): S {
  const s = blatt(330, 'Skizze: heisser Meissel im Wasser');
  gefaess(s, 60, 330, 120, 300, 156, WASSER);
  // Meissel: Schaft (Achtkant, vereinfacht) mit Keil-Schneide, unten glühend
  s.append(el('path', { d: 'M178,30 H212 V190 H178 z', fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('path', { d: 'M178,190 H212 L199,268 H191 z', fill: HEISS, stroke: C.INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }));
  mittellinie(s, 195, 18, 195, 280);
  for (const [x1, x2] of [[172, 116], [218, 274]]) line(s, x1, 226, x2, 226, { stroke: C.V, 'stroke-width': 4, 'marker-end': ref(s, 'V') });
  mitte(s, 100, 212, 'Q', { fill: C.V, ...FETT }); mitte(s, 292, 212, 'Q', { fill: C.V, ...FETT });
  text(s, 356, 60, o.teil, FETT); text(s, 356, 92, o.t1, { fill: TEMP, ...FETT });
  text(s, 356, 196, o.wasser, FETT); text(s, 356, 228, o.tw);
  text(s, 356, 278, 'Q ab = Q auf', { fill: C.V, ...FETT });
  return s;
}

/** Härtebad mit Bolzen, daneben ein Bolzen mit Massen (d und l in mm). */
export function haertebad(o: { oel: string; t: string; tm: string; d: number; l: number; teil: string }): S {
  const s = blatt(370, 'Härtebad und Bolzen mit Massen');
  gefaess(s, 30, 300, 80, 290, 120, OEL);
  for (const [x, y] of [[92, 262], [128, 262], [164, 262], [110, 231], [146, 231]] as [number, number][]) s.append(el('circle', { cx: x, cy: y, r: 16, fill: HEISS, stroke: C.INK, 'stroke-width': 1.8 }));
  mitte(s, 165, 160, o.oel, FETT); mitte(s, 165, 192, o.t);
  mitte(s, 165, 326, o.tm, { fill: TEMP, ...FETT });
  const k = Math.min(170 / o.l, 100 / o.d), L = o.l * k, D = o.d * k, x0 = 430, yc = 170;
  s.append(el('rect', { x: x0, y: yc - D / 2, width: L, height: D, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
  mittellinie(s, x0 - 14, yc, x0 + L + 14, yc);
  massV(s, yc - D / 2, yc + D / 2, x0 - 34, `Ø${o.d}`, x0);
  massH(s, x0, x0 + L, yc + D / 2 + 44, String(o.l), yc + D / 2);
  s.querySelectorAll('text').forEach((t) => { if (Number(t.getAttribute('font-size')) < FS) t.setAttribute('font-size', String(FS)); });
  mitte(s, x0 + 85, 60, 'ein Bolzen, Masse in mm', { 'font-size': 19 });
  mitte(s, x0 + 85, 326, o.teil, { fill: C.V, ...FETT });
  return s;
}

/** Abkühlkurve: Temperatur über der entzogenen Wärme, drei Abschnitte massstäblich aus den Werten. */
export function abkuehlen(o: { t1: number; tE: number; Q: [number, number, number]; namen: [string, string, string] }): S {
  const s = blatt(380, 'Temperatur beim Gefrieren über der entzogenen Wärme');
  const x0 = 100, B = 470, sum = o.Q[0] + o.Q[1] + o.Q[2], y0 = 190, k = Math.min(110 / o.t1, 110 / -o.tE);
  const X = (q: number) => x0 + (q / sum) * B, Y = (t: number) => y0 - t * k;
  const xa = X(o.Q[0]), xb = X(o.Q[0] + o.Q[1]), xc = X(sum), yu = 320;
  line(s, x0, yu, 622, yu, { 'stroke-width': 2, 'marker-end': ref(s, 'D') }); line(s, x0, yu, x0, 30, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  for (const x of [xa, xb, xc]) line(s, x, 60, x, yu, { stroke: '#c3cad2', 'stroke-dasharray': '6 4' });
  line(s, x0, y0, 600, y0, { stroke: '#9aa5b1', 'stroke-dasharray': '6 4' });
  s.append(el('polyline', { points: [[x0, Y(o.t1)], [xa, y0], [xb, y0], [xc, Y(o.tE)]].map((p) => p.map((z) => z.toFixed(1)).join(',')).join(' '), fill: 'none', stroke: TEMP, 'stroke-width': 4, 'stroke-linejoin': 'round' }));
  for (const t of [o.t1, 0, o.tE]) text(s, x0 - 10, Y(t) + 7, `${t < 0 ? '−' : ''}${Math.abs(t)} °C`, { 'text-anchor': 'end' });
  text(s, x0 + 12, 38, 't', FETT); text(s, 620, 350, 'entzogene Wärme', { 'text-anchor': 'end', ...FETT });
  // Abschnitt 1 und 3 sind schmal: Text daneben auf freier Fläche
  text(s, xa + 10, 94, `1: ${o.namen[0]}`, { fill: C.V, ...FETT });
  mitte(s, (xa + xb) / 2, y0 - 16, `2: ${o.namen[1]}`, { fill: C.V, ...FETT });
  text(s, xb - 10, Y(o.tE) - 8, `3: ${o.namen[2]}`, { fill: C.V, 'text-anchor': 'end', ...FETT });
  return s;
}
