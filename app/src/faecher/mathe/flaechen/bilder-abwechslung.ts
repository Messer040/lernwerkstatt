// Lösungsbilder zu «Abwechslung Runde 2», Flächen und Verschnitt (fl32–fl36). Massstäblich aus den Werten, eigene Motive.
// Winkelprofil: Darstellung wie Tabellenbuch Metall S. 159 (gleichschenkliger Winkelstahl, r_1 innen, r_2 aussen an den Enden).
import { C, blatt, mittellinie } from '../../../core/draw/svg';
import { HELL, bogen, dicke, hinweis, kr, mass, poly, re, schraff, text, type P } from '../laengen/bilder';

const VIO = '#e7defa';

/** Grundplatte: links zwei Fasen c × 45°, rechts zwei Rundungen R, Bohrung in der Mitte (fl32). */
export function grundplatte(o: { l: number; b: number; c: number; R: number; d: number }) {
  const k = Math.min(400 / o.l, 230 / o.b), s = blatt(o.b * k + 170, 'Grundplatte mit Fasen, Rundungen und Bohrung'), x0 = 110, y0 = 76;
  const X = (v: number) => x0 + v * k, Y = (v: number) => y0 + v * k;
  const cr = (cy: number, w0: number, w1: number) => bogen([X(o.l - o.R), Y(cy)], o.R * k, w0, w1);
  // weggeschnittene Ecken violett
  re(s, X(0), X(o.l), Y(0), Y(o.b), VIO, { stroke: C.R, 'stroke-width': 1.2, 'stroke-dasharray': '6 4' });
  poly(s, [[X(o.c), Y(0)], ...cr(o.R, 90, 0), ...cr(o.b - o.R, 0, -90), [X(o.c), Y(o.b)], [X(0), Y(o.b - o.c)], [X(0), Y(o.c)]], HELL);
  const m: P = [X(o.l / 2), Y(o.b / 2)], r = (o.d / 2) * k;
  kr(s, m, r); mittellinie(s, m[0] - r - 12, m[1], m[0] + r + 12, m[1]); mittellinie(s, m[0], m[1] - r - 12, m[0], m[1] + r + 12);
  hinweis(s, [m[0] + r * 0.707, m[1] - r * 0.707], [m[0] + r + 20, m[1] - r - 6], `⌀${o.d}`, { fill: C.L });
  hinweis(s, [X(o.c / 2), Y(o.c / 2)], [X(o.c) + 24, 34], `${o.c} × 45°`, { fill: C.L });
  hinweis(s, [X(o.l - o.R * 0.293), Y(o.R * 0.293)], [X(o.l) + 14, 44], `R${o.R}`, { fill: C.L });
  mass(s, [X(0), Y(o.b)], [X(o.l), Y(o.b)], 44, `l = ${o.l}`);
  mass(s, [X(0), Y(o.b)], [X(0), Y(0)], -44, `b = ${o.b}`);
  return s;
}

/** Vier kleine Löcher sind gleich viel Fläche wie ein doppelt so grosses (fl33). */
export function lochVergleich(d: number) {
  const s = blatt(300, 'Vier kleine Löcher und ein grosses Loch'), r = 44;
  for (const [i, x] of [34, 346].entries()) {
    re(s, x, x + 260, 24, 220, HELL);
    const m: P = [x + 130, 122];
    if (i) { kr(s, m, 2 * r, VIO); mittellinie(s, m[0] - 2 * r - 8, m[1], m[0] + 2 * r + 8, m[1]); mittellinie(s, m[0], m[1] - 2 * r - 8, m[0], m[1] + 2 * r + 8); }
    else for (const dx of [-49, 49]) for (const dy of [-49, 49]) { const c: P = [m[0] + dx, m[1] + dy]; kr(s, c, r, VIO); mittellinie(s, c[0] - r - 4, c[1], c[0] + r + 4, c[1]); mittellinie(s, c[0], c[1] - r - 4, c[0], c[1] + r + 4); }
    text(s, m[0], 252, i ? `1 Loch ⌀${2 * d}` : `4 Löcher ⌀${d}`, { fill: C.L });
  }
  text(s, 320, 286, 'Die violette Fläche ist links und rechts gleich gross.', { fill: C.R });
  return s;
}

/** Winkelstahl a × a × t, für die eigene Rechnung in zwei Rechtecke geteilt (fl34). */
export function winkelstahl(a: number, t: number) {
  const s = blatt(350, 'Querschnitt eines Winkelstahls'), k = 230 / a, x0 = 190, yu = 280, X = (v: number) => x0 + v * k, Y = (v: number) => yu - v * k, r1 = t, r2 = t / 2;
  const sch = schraff(s, 45);
  poly(s, [[X(0), Y(0)], [X(a), Y(0)], ...bogen([X(a - r2), Y(t - r2)], r2 * k, 0, 90), ...bogen([X(t + r1), Y(t + r1)], r1 * k, 270, 180), ...bogen([X(t - r2), Y(a - r2)], r2 * k, 0, 90), [X(0), Y(a)]], sch);
  // Rechtecke der eigenen Rechnung
  poly(s, [[X(0), Y(0)], [X(t), Y(0)], [X(t), Y(a)], [X(0), Y(a)]], 'none', { stroke: C.R, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' });
  poly(s, [[X(t), Y(0)], [X(a), Y(0)], [X(a), Y(t)], [X(t), Y(t)]], 'none', { stroke: C.R, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' });
  mass(s, [X(0), Y(0)], [X(0), Y(a)], -46, `a = ${a}`);
  mass(s, [X(0), Y(0)], [X(a), Y(0)], 44, `a = ${a}`);
  dicke(s, [X(0), Y(a * 0.75)], [X(t), Y(a * 0.75)], `t = ${t}`, 40);
  hinweis(s, [X(t + r1 * 0.22), Y(t + r1 * 0.22)], [X(a * 0.45), Y(a * 0.5)], 'Rundung r_1: mehr Fläche', { fill: C.R });
  hinweis(s, [X(a - r2 * 0.15), Y(t - r2 * 0.15)], [X(a) + 26, Y(a * 0.28)], 'r_2: weniger', { fill: C.R });
  return s;
}

export interface Tafel35 { n1: number; l1: number; h1: number; np: number; c: number; nd: number; d: number }
/** Schnittplan auf der Blechtafel 2000 × 1000: Rechtecke, Dreieckpaare, Ronden (fl35). */
export function blechplan(p: Tafel35) {
  const s = blatt(390, 'Schnittplan auf der Blechtafel'), k = 540 / 2000, x0 = 80, y0 = 56, X = (v: number) => x0 + v * k, Y = (v: number) => y0 + v * k;
  re(s, X(0), X(2000), Y(0), Y(1000), '#dfe2e6');
  for (let i = 0; i < p.n1; i++) { re(s, X(i * p.l1), X((i + 1) * p.l1), Y(0), Y(p.h1), HELL); text(s, X((i + 0.5) * p.l1), Y(p.h1 / 2) + 7, '1'); }
  for (let i = 0; i < p.np; i++) {
    const a = i * p.c, e = a + p.c, o = p.h1, q = o + p.c;
    poly(s, [[X(a), Y(o)], [X(e), Y(o)], [X(a), Y(q)]], '#b9d1ee'); poly(s, [[X(e), Y(o)], [X(e), Y(q)], [X(a), Y(q)]], '#b9d1ee');
    text(s, X(a + p.c * 0.3), Y(o + p.c * 0.3) + 7, '2'); text(s, X(a + p.c * 0.7), Y(o + p.c * 0.7) + 7, '2');
  }
  for (let i = 0; i < p.nd; i++) { const c: P = [X(p.np * p.c + (i + 0.5) * p.d), Y(p.h1 + p.d / 2)]; kr(s, c, (p.d / 2) * k, VIO); text(s, c[0], c[1] + 7, '3'); }
  mass(s, [X(0), Y(0)], [X(2000), Y(0)], -28, '2000');
  mass(s, [X(0), Y(1000)], [X(0), Y(0)], -36, '1000');
  text(s, 80, 366, 'Grau: Verschnitt', { 'text-anchor': 'start', fill: C.GRAU });
  return s;
}

/** Quadratnetz: doppelter Durchmesser, vierfache Fläche (fl36). */
export function doppelt() {
  const s = blatt(290, 'Kreis mit doppeltem Durchmesser'), a = 54;
  for (const [x, n] of [[90, 1], [230, 2], [420, 3]]) {
    const y = 210;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) re(s, x + i * a, x + (i + 1) * a, y - (j + 1) * a, y - j * a, '#fff', { stroke: C.GRAU, 'stroke-width': 1 });
    kr(s, [x + (n * a) / 2, y - (n * a) / 2], (n * a) / 2, HELL, { 'fill-opacity': 0.75 });
    text(s, x + (n * a) / 2, y + 30, n > 1 ? `${n} · d` : 'd', { fill: C.L });
    text(s, x + (n * a) / 2, y + 60, n > 1 ? `${n * n} · A` : 'A', { fill: C.R });
  }
  return s;
}
