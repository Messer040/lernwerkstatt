// Bilder zum Abgleich mit TB S. 264: Keilriemenscheibe im Schnitt (eine oder mehrere Rillen). Eigene Zeichnungen.
import { C, blatt, el, line, mittellinie, ref, strichpunkt, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
const FS = 21;
const PI = Math.PI;

function muster(s: S) {
  const id = s.getAttribute('data-mid');
  const p = (n: string, f: string, w: number, d: number) => el('pattern', { id: `${id}${n}`, patternUnits: 'userSpaceOnUse', width: d, height: d, patternTransform: `rotate(${w})` },
    el('rect', { width: d, height: d, fill: f }), el('line', { x1: d / 2, y1: 0, x2: d / 2, y2: d, stroke: '#3d4b5c', 'stroke-width': 1 }));
  const k = el('pattern', { id: `${id}gk`, patternUnits: 'userSpaceOnUse', width: 8, height: 8, patternTransform: 'rotate(45)' },
    el('rect', { width: 8, height: 8, fill: '#c9ab8d' }), el('path', { d: 'M4,0V8M0,4H8', stroke: '#4a3424', 'stroke-width': 0.9 }));
  s.querySelector('defs')!.append(p('st', '#bcd3ee', 45, 10), k);
  return { stahl: `url(#${id}st)`, gummi: `url(#${id}gk)` };
}
const poly = (s: S, p: [number, number][], fill: string, w = 2) =>
  s.append(el('polygon', { points: p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' '), fill, stroke: C.INK, 'stroke-width': w, 'stroke-linejoin': 'round' }));

/**
 * Kranz einer Schmalkeilriemenscheibe im Schnitt (obere Hälfte, Achse unten).
 * n Rillen mit Riemen. masse: Wirklinie, c und Rillenwinkel α wie TB S. 264.
 */
export function rillenscheibe(o: { n?: number; masse?: boolean; alpha?: string; zahl?: string } = {}): S {
  const n = o.n ?? 1, h = o.masse ? 340 : 300, s = blatt(h, 'Keilriemenscheibe im Schnitt'), M = muster(s);
  // Proportionen nach SPA: b1 12,7, e 15, f 10, t 13,8, h 10, c 2,8 (mm)
  const k = Math.min(10, 470 / (2 * 10 + (n - 1) * 15 + 12.7)), b1 = 12.7 * k, e = 15 * k, f = 10 * k, t = 13.8 * k, hb = 10 * k, c = 2.8 * k;
  const yo = o.masse ? 92 : 70, B = 2 * f + (n - 1) * e + b1, x0 = (o.masse ? 290 : 320) - B / 2, yu = yo + t + 4 * k, ya = h - 28;
  const tw = Math.tan((19 * PI) / 180), xs = (i: number) => x0 + f + b1 / 2 + i * e;
  const kranz: [number, number][] = [[x0, yo]];
  for (let i = 0; i < n; i++) { const m = xs(i), bu = b1 / 2 - t * tw; kranz.push([m - b1 / 2, yo], [m - bu, yo + t], [m + bu, yo + t], [m + b1 / 2, yo]); }
  kranz.push([x0 + B, yo], [x0 + B, yu], [x0, yu]);
  poly(s, kranz, M.stahl);
  // Nabe angedeutet und Achse
  poly(s, [[x0 + B / 2 - 40, yu], [x0 + B / 2 + 40, yu], [x0 + B / 2 + 40, ya - 12], [x0 + B / 2 - 40, ya - 12]], M.stahl);
  mittellinie(s, x0 - 30, ya, x0 + B + 30, ya);
  for (let i = 0; i < n; i++) {
    const m = xs(i);
    poly(s, [[m - b1 / 2 + 1, yo], [m + b1 / 2 - 1, yo], [m + b1 / 2 - 1 - hb * tw, yo + hb], [m - b1 / 2 + 1 + hb * tw, yo + hb]], M.gummi);
    for (let j = 0; j < 4; j++) s.append(el('circle', { cx: m - b1 / 2 + 0.24 * b1 + (j * 0.52 * b1) / 3, cy: yo + 0.25 * hb, r: 3, fill: '#fff', stroke: C.INK, 'stroke-width': 1 }));
  }
  if (o.zahl) txt(s, x0 + B / 2, 40, o.zahl, { 'text-anchor': 'middle', 'font-size': FS, 'font-weight': 600 });
  if (o.masse) {
    const m = xs(0), yw = yo + c;
    // Wirklinie (Wirkdurchmesser d_w) und Aussenkante (d_a)
    line(s, x0 - 40, yw, x0 + B + 70, yw, { stroke: C.L, 'stroke-width': 1.4, 'stroke-dasharray': strichpunkt(B + 110) });
    line(s, x0 + B, yo, x0 + B + 70, yo);
    txt(s, x0 + B + 76, yo - 2, 'd_a', { fill: C.L, 'font-size': FS, 'font-weight': 600 });
    txt(s, x0 + B + 76, yw + 22, 'd_w', { fill: C.L, 'font-size': FS, 'font-weight': 600 });
    // c als kleines Mass links, Pfeile von aussen
    const xc = x0 - 22;
    line(s, x0 - 30, yo, x0, yo);
    line(s, xc, yo - 26, xc, yo, { 'marker-end': ref(s, 'D') });
    line(s, xc, yw + 26, xc, yw, { 'marker-end': ref(s, 'D') });
    txt(s, xc - 8, yo + 8, 'c', { fill: C.L, 'font-size': FS, 'font-weight': 600, 'text-anchor': 'end' });
    // Rillenwinkel: Flanken nach unten verlängert bis zur Spitze
    const ys = yo + (b1 / 2) / tw, bu = b1 / 2 - t * tw;
    line(s, m - bu, yo + t, m, ys, { 'stroke-dasharray': '6 4' });
    line(s, m + bu, yo + t, m, ys, { 'stroke-dasharray': '6 4' });
    const R = ys - yo - t - 12, w = (19 * PI) / 180;
    s.append(el('path', { d: `M${m - R * Math.sin(w)},${ys - R * Math.cos(w)} A${R},${R} 0 0 1 ${m + R * Math.sin(w)},${ys - R * Math.cos(w)}`, fill: 'none', stroke: C.L, 'stroke-width': 1.4 }));
    // Beschriftung unter dem Kranz neben der Nabe, damit keine Kante hindurchgeht.
    txt(s, m + 56, yu + 25, o.alpha ?? 'α', { fill: C.L, 'font-size': FS, 'font-weight': 600 });
    line(s, m + 52, yu + 16, m + 7, ys - R + 2, { stroke: C.L });
  }
  return s;
}
