// Bilder zu «Abwechslung Runde 2», Kapitel Kegel (kg37, kg40). Eigene Zeichnungen, Kegel steiler gezeichnet als in Wirklichkeit.
// Sinnbild der Verjüngung nach TB S. 79, Gewinde nach TB S. 91.
import { C, LB, blatt, el, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';
import { sinnbild } from './bilder';

type S = SVGSVGElement;
const B = { stroke: C.INK, 'stroke-width': LB.breit };
const poly = (s: S, pts: number[][], fill: string) => s.append(el('polygon', { points: pts.map((p) => p.map((v) => +v.toFixed(1)).join(',')).join(' '), fill, ...B, 'stroke-linejoin': 'round' }));
const BL = { 'font-size': 20, fill: C.L } as const;
const mH = (s: S, a: number, b: number, y: number, t: string, ya: number, yb: number) => { massH(s, a, b, y, '', ya, yb); txt(s, (a + b) / 2, y - 7, t, { ...BL, 'text-anchor': 'middle' }); };
const mV = (s: S, a: number, b: number, x: number, t: string, xa: number) => { massV(s, a, b, x, '', xa); const tx = x - 8, my = (a + b) / 2; txt(s, tx, my, t, { ...BL, 'text-anchor': 'middle', transform: `rotate(-90 ${tx} ${my})` }); };

/** Wellenende: Zylinder ⌀D, Kegel, Absatz, Gewindezapfen. */
export function wellenende(o: { D: string; d: string; M: string; C: string; l1: string; L: string; l3: string; ges: string }): S {
  const s = blatt(390, 'Wellenende mit Kegel und Gewindezapfen');
  const cy = 180, x0 = 110, x1 = 240, x2 = 410, x3 = 520, R = 82, r = 58, g = 38, f = 6;
  poly(s, [[x0, cy - R], [x1, cy - R], [x2, cy - r], [x2, cy - g], [x3 - f, cy - g], [x3, cy - g + f], [x3, cy + g - f], [x3 - f, cy + g], [x2, cy + g], [x2, cy + r], [x1, cy + R], [x0, cy + R]], C.STAHL);
  line(s, x1, cy - R, x1, cy + R, B);
  line(s, x2, cy - r, x2, cy + r, B);
  line(s, x3 - f, cy - g, x3 - f, cy + g, B);
  for (const v of [-1, 1]) line(s, x2, cy + v * (g - f), x3 - f, cy + v * (g - f));
  mittellinie(s, x0 - 16, cy, x3 + 16, cy);
  mV(s, cy - R, cy + R, x0 - 32, o.D, x0);
  massV(s, cy - r, cy + r, x2 - 22, '', x2);
  txt(s, x2 - 30, cy - 8, o.d, { ...BL, 'text-anchor': 'end' });
  mV(s, cy - g, cy + g, x3 + 52, o.M, x3 - f);
  mH(s, x0, x1, 308, o.l1, cy + R, cy + R);
  mH(s, x1, x2, 308, o.L, cy + R, cy + r);
  mH(s, x2, x3, 308, o.l3, cy + r, cy + g);
  mH(s, x0, x3, 356, o.ges, cy + R, cy + g);
  sinnbild(s, 330, 58, o.C, { gross: 20 });
  line(s, 330, 58, 300, cy - R + 8, { 'marker-end': ref(s, 'D') });
  return s;
}

/** Nabe (Schnitt) auf dem Wellenkegel vor dem Bund: Spalt bleibt. */
export function nabeAmBund(o: { spalt: string; C: string; weg: string; unten: string }): S {
  const s = blatt(380, 'Nabe auf dem Wellenkegel');
  const cy = 190, xb = 130, x0 = 170, x1 = 500, R = 84, k = 0.12, RB = 122, sp = 52, xn0 = x0 + sp, xn1 = 440, RN = 138;
  const y = (x: number) => R - k * (x - x0), H = ref(s, 'hat');
  poly(s, [[xb, cy - RB], [x0, cy - RB], [x0, cy - R], [x1, cy - y(x1)], [x1, cy + y(x1)], [x0, cy + R], [x0, cy + RB], [xb, cy + RB]], C.STAHL);
  line(s, x0, cy - RB, x0, cy + RB, B);
  for (const v of [-1, 1]) poly(s, [[xn0, cy + v * y(xn0)], [xn1, cy + v * y(xn1)], [xn1, cy + v * RN], [xn0, cy + v * RN]], H);
  mittellinie(s, xb - 16, cy, x1 + 16, cy);
  // Spalt zwischen Bund und Nabe
  for (const x of [x0, xn0]) line(s, x, cy - (x === x0 ? RB : RN) - 3, x, 26);
  line(s, x0, 32, xn0, 32, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  txt(s, xn0 + 10, 38, o.spalt, BL);
  // Weg der Nabe
  line(s, xn1 + 130, cy - 108, xn1 + 14, cy - 108, { stroke: C.V, 'stroke-width': 3.2, 'marker-end': ref(s, 'V') });
  txt(s, xn1 + 72, cy - 122, o.weg, { 'font-size': 19, fill: C.V, 'font-weight': 600, 'text-anchor': 'middle' });
  txt(s, 88, cy - 60, 'Bund', { 'font-size': 19, 'text-anchor': 'middle' });
  line(s, 100, cy - 54, xb + 14, cy - 40);
  txt(s, xn1 + 40, cy + 122, 'Nabe', { 'font-size': 19 });
  line(s, xn1 + 36, cy + 116, xn1 - 12, cy + 100);
  sinnbild(s, 516, cy + 74, o.C, { gross: 20 });
  line(s, 516, cy + 74, 480, cy + y(480), { 'marker-end': ref(s, 'D') });
  txt(s, 320, 364, o.unten, { 'font-size': 19, fill: C.GRAU, 'text-anchor': 'middle' });
  return s;
}
