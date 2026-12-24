// Bilder zu ap.ts (Abgleich Arbeitsbuch Physik, 22.12.2026). Eigene Motive, schematisch.
// Referenzen im Bildkatalog: K0605 (Fadenpendel mit α und h).
import { C, blatt, boden, el, geschw, gross, kraft, line, massH, massV, mittellinie, txt } from '../../../core/draw/svg';
import { breite } from '../bild-hilfe';

type S = SVGSVGElement;
type A = Record<string, string | number>;
const T = 18;
const HALO = { stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' };
const mitte = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'text-anchor': 'middle', 'font-size': T, ...o });
const kreis = (s: S, cx: number, cy: number, r: number, o: A = {}) =>
  s.append(el('circle', { cx, cy, r, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2, ...o }));
const rechteck = (s: S, x: number, y: number, width: number, height: number, o: A = {}) =>
  s.append(el('rect', { x, y, width, height, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2, ...o }));

/** Druckfeder als Zickzack-Sinnbild von (x1|y1) nach (x2|y2). */
function feder(s: S, x1: number, y1: number, x2: number, y2: number, b = 12, n = 8) {
  const L = Math.hypot(x2 - x1, y2 - y1), e = [(x2 - x1) / L, (y2 - y1) / L];
  const P = (t: number, w: number) => `${x1 + e[0] * t - e[1] * w},${y1 + e[1] * t + e[0] * w}`;
  const p = [P(0, 0)];
  for (let i = 0; i < n; i++) p.push(P((L * (i + 0.5)) / n, i % 2 ? b : -b));
  p.push(P(L, 0));
  s.append(el('polyline', { points: p.join(' '), fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }));
}

/** n gleiche Druckfedern nebeneinander zwischen Deckel und Druckplatte. */
export function federnGemeinsam(n: number, o: { F: string; Fe: string; s: string }): S {
  const s = blatt(300, `${n} gleiche Druckfedern drücken gemeinsam auf eine Platte`), x0 = 90, x1 = 510;
  rechteck(s, x0, 50, x1 - x0, 20, { fill: C.GESTELL, stroke: '#555' });
  txt(s, x0, 38, 'Deckel (fest)', { 'font-size': T });
  const d = (x1 - x0) / n;
  for (let i = 0; i < n; i++) feder(s, x0 + d * (i + 0.5), 70, x0 + d * (i + 0.5), 160, Math.min(14, d * 0.3), 8);
  rechteck(s, x0, 160, x1 - x0, 20);
  txt(s, x1 + 10, 176, 'Platte', { 'font-size': T });
  kraft(s, x0 + d / 2, 182, x0 + d / 2, 216, o.Fe, x0 + d / 2 - 14, 240);
  kraft(s, (x0 + x1) / 2 + 20, 182, (x0 + x1) / 2 + 20, 246, o.F, (x0 + x1) / 2 + 32, 238);
  txt(s, x1 + 10, 120, o.s, { fill: C.L, 'font-size': T });
  mitte(s, 320, 284, `jede Feder trägt ein ${n === 6 ? 'Sechstel' : n === 8 ? 'Achtel' : 'Neuntel'} der Kraft`, {});
  return gross(s, T);
}

/** Gespannte Feder im Rohr mit Kugel, daneben Kugel auf Zwischenhöhe und ganz oben. */
export function federschuss(p: { h: number; h1: number }, o: { s: string; h: string; h1: string; v: string }): S {
  const s = blatt(400, 'Kugel wird von einer Feder senkrecht hochgeschleudert'), y0 = 320, H = 250;
  const Y = (h: number) => y0 - (h / p.h) * H, xs = [140, 330, 500];
  boden(s, 40, 370, 560, 14);
  // links: gespannte Feder
  feder(s, xs[0], 370, xs[0], y0 + 14, 15, 7);
  kreis(s, xs[0], y0, 14);
  txt(s, 40, 300, 'gespannt', { 'font-size': T });
  txt(s, xs[0] + 26, 356, o.s, { fill: C.L, 'font-size': T });
  // Mitte: auf Zwischenhöhe, rechts: ganz oben
  for (const x of xs.slice(1)) feder(s, x, 370, x, y0 - 22, 15, 7);
  kreis(s, xs[1], Y(p.h1), 14);
  geschw(s, xs[1], Y(p.h1) - 16, xs[1], Y(p.h1) - 62, o.v, xs[1] + 12, Y(p.h1) - 36, { 'font-size': T });
  kreis(s, xs[2], Y(p.h), 14);
  mitte(s, xs[2], Y(p.h) - 26, 'v = 0', { fill: C.V, 'font-weight': 600 });
  line(s, xs[0] + 16, y0, 600, y0, { stroke: '#777', 'stroke-dasharray': '6 4' });
  massV(s, Y(p.h1), y0, 260, o.h1, xs[1] - 14);
  massV(s, Y(p.h), y0, 590, o.h, xs[2] + 14);
  return gross(s, T);
}

/** Fadenpendel: Start bei α_0, Zwischenlage α_1, tiefster Punkt A. */
export function pendel(p: { a0: number; a1: number }, o: { l: string; a0: string; a1: string; h0?: string; h1?: string }): S {
  const s = blatt(390, 'Fadenpendel mit Startlage, Zwischenlage und tiefstem Punkt A'), cx = 330, cy = 44, L = 270;
  const P = (a: number, r = L): [number, number] => [cx - r * Math.sin((a * Math.PI) / 180), cy + r * Math.cos((a * Math.PI) / 180)];
  boden(s, cx - 70, 24, 140, 16);
  const [x0, y0] = P(p.a0), [x1, y1] = P(p.a1), [, yA] = P(0);
  s.append(el('path', { d: `M${x0},${y0} A${L},${L} 0 0 0 ${cx},${yA}`, fill: 'none', stroke: C.GRAU, 'stroke-width': 1.2, 'stroke-dasharray': '8 5' }));
  mittellinie(s, cx, cy, cx, yA + 40);
  line(s, cx, cy, x0, y0, { stroke: '#444', 'stroke-width': 2.2 });
  line(s, cx, cy, x1, y1, { stroke: '#888', 'stroke-width': 1.6, 'stroke-dasharray': '6 4' });
  // Winkelbogen
  const bog = (a: number, r: number) => {
    const [xa, ya] = P(a, r), [xb, yb] = P(0, r);
    s.append(el('path', { d: `M${xa},${ya} A${r},${r} 0 0 0 ${xb},${yb}`, fill: 'none', stroke: C.L, 'stroke-width': 1.4 }));
  };
  bog(p.a1, 90); bog(p.a0, 150);
  txt(s, cx + 10, cy + 92, o.a1, { fill: C.L, 'font-size': T });
  txt(s, cx + 10, cy + 152, o.a0, { fill: C.L, 'font-size': T });
  s.append(el('circle', { cx, cy, r: 4.5, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  if (o.h0) {
    massV(s, y0, yA, 60, '', x0);
    txt(s, 16, yA + 26, o.h0, { fill: C.L, 'font-size': T });
    line(s, x0, yA, cx, yA, { stroke: '#777', 'stroke-dasharray': '6 4' });
  }
  if (o.h1) {
    massV(s, y1, yA, 405, '', x1);
    txt(s, 416, (y1 + yA) / 2 + 6, o.h1, { fill: C.L, 'font-size': T, ...HALO });
  }
  kreis(s, x0, y0, 15);
  kreis(s, x1, y1, 15, { fill: '#e4edf7', 'stroke-dasharray': '5 3' });
  kreis(s, cx, yA, 15, { fill: '#e4edf7', 'stroke-dasharray': '5 3' });
  txt(s, cx + 22, yA + 24, 'A', { 'font-weight': 700, 'font-size': 20 });
  txt(s, x0 - 24, y0 - 18, 'Start', { 'font-size': T, 'text-anchor': 'end' });
  massV(s, cy, yA, 560, o.l, cx + 6);
  return gross(s, T);
}

/** Wasserfall: Lageenergie oben, Wärme unten. */
export function wasserfall(o: { W: string; Q: string; h: string }): S {
  const s = blatt(300, 'Wasserfall: Lageenergie wird zu Wärme');
  s.append(el('polygon', { points: '20,80 230,80 246,250 246,284 20,284', fill: '#c9c2b4', stroke: '#555', 'stroke-width': 2 }));
  s.append(el('path', { d: 'M20,60 H226 Q282,62 290,250 H262 Q252,96 222,80 H20 Z', fill: '#a9d4ee', stroke: '#3c7fb0', 'stroke-width': 1.5 }));
  s.append(el('rect', { x: 246, y: 250, width: 330, height: 34, fill: '#a9d4ee', stroke: '#3c7fb0', 'stroke-width': 1.5 }));
  [[276, 244], [300, 240], [322, 246], [258, 238]].forEach(([x, y]) => kreis(s, x, y, 9, { fill: '#fff', stroke: '#3c7fb0', 'stroke-width': 1 }));
  txt(s, 30, 46, o.W, { fill: C.V, 'font-weight': 600, 'font-size': T });
  txt(s, 350, 236, o.Q, { fill: C.V, 'font-weight': 600, 'font-size': T });
  line(s, 232, 60, 300, 60);
  massV(s, 60, 250, 520, o.h, 300);
  return gross(s, T);
}

/** Feder schiesst einen Klotz über eine waagrechte Strecke auf eine Rampe. */
export function federRampe(al: number, o: { R: string; s1: string; al: string; mu: string; h?: string }): S {
  const s = blatt(300, 'Feder, waagrechte Gleitstrecke und Rampe'), yG = 230, xR = 400, a = (al * Math.PI) / 180, Lr = Math.min(200, 170 / Math.sin(a));
  const xE = xR + Lr * Math.cos(a), yE = yG - Lr * Math.sin(a);
  s.append(el('polygon', { points: `20,${yG} ${xR},${yG} ${xE},${yE} ${xE},${yG + 16} 20,${yG + 16}`, fill: '#e9e2d3', stroke: '#555', 'stroke-width': 1.5 }));
  rechteck(s, 20, yG - 56, 16, 56, { fill: C.GESTELL, stroke: '#555' });
  feder(s, 36, yG - 20, 100, yG - 20, 14, 8);
  rechteck(s, 100, yG - 40, 46, 40);
  txt(s, 24, 154, o.R, { 'font-size': T });
  massH(s, 146, xR, yG + 46, o.s1, yG, yG + 16);
  txt(s, 230, yG - 14, o.mu, { 'font-size': T });
  // Winkel
  line(s, xR, yG, xR + 78, yG, { stroke: '#777', 'stroke-dasharray': '5 4' });
  s.append(el('path', { d: `M${xR + 60},${yG} A60,60 0 0 0 ${xR + 60 * Math.cos(a)},${yG - 60 * Math.sin(a)}`, fill: 'none', stroke: C.L, 'stroke-width': 1.4 }));
  txt(s, xR + 68, yG - 10, o.al, { fill: C.L, 'font-size': T, ...HALO });
  // Endlage auf der Rampe
  const t = Lr * 0.72, xk = xR + t * Math.cos(a), yk = yG - t * Math.sin(a);
  const g = el('g', { transform: `translate(${xk} ${yk}) rotate(${-al})` });
  g.append(el('rect', { x: -23, y: -40, width: 46, height: 40, fill: '#e4edf7', stroke: C.STAHLRAND, 'stroke-width': 2, 'stroke-dasharray': '5 3' }));
  s.append(g);
  txt(s, xk - 40, yk - 34, 'v = 0', { fill: C.V, 'font-weight': 600, 'font-size': T, 'text-anchor': 'end' });
  if (o.h) {
    const eng = yG - yk < breite(o.h, T) + 6; // kleine Höhe: Zahl unter das Mass
    massV(s, yk, yG, 620, eng ? '' : o.h, xk);
    if (eng) txt(s, 636, yG + 40, o.h, { fill: C.L, 'font-size': T, 'text-anchor': 'end' });
  }
  return gross(s, T);
}
