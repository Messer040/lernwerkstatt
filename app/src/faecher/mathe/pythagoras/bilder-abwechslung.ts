// Lösungsbilder zu «Abwechslung Runde 2», Pythagoras (py29–py32). Massstäblich aus den Werten, eigene Motive.
// Passfedernut: Darstellung wie Tabellenbuch Metall S. 253 (b, t_1 ab Wellenscheitel).
import { C, blatt, el, line, mittellinie, ref } from '../../../core/draw/svg';
import { HELL, add, bogen, hinweis, kr, mass, poly, re, schraff, text, type P } from '../laengen/bilder';

type S = SVGSVGElement;
const GELB = '#ffe38a';
const achse = (s: S, a: P, b: P, t: string, x: number, y: number) => { line(s, a[0], a[1], b[0], b[1], { 'stroke-width': 1.6, 'marker-end': ref(s, 'D') }); text(s, x, y, t); };

/** Platte mit vier Bohrungen im Koordinatensystem, Dreieck P1 P2 P3 (py29). */
export function lochplatte(pt: P[], L: number, B: number) {
  const k = Math.min(440 / L, 260 / B), s = blatt(B * k + 110, 'Lochplatte mit Koordinaten'), x0 = 90, y0 = B * k + 50, X = (v: number) => x0 + v * k, Y = (v: number) => y0 - v * k;
  re(s, X(0), X(L), Y(0), Y(B), HELL);
  const q = pt.map(([x, y]): P => [X(x), Y(y)]);
  poly(s, [q[0], q[1], q[2]], GELB, { stroke: 'none', 'fill-opacity': 0.7 });
  line(s, ...q[0], ...q[1], { stroke: C.L, 'stroke-width': 2.4 }); line(s, ...q[1], ...q[2], { stroke: C.L, 'stroke-width': 2.4 }); line(s, ...q[0], ...q[2], { stroke: C.R, 'stroke-width': 2.4 });
  q.forEach((c, i) => {
    kr(s, c, 10); mittellinie(s, c[0] - 16, c[1], c[0] + 16, c[1]); mittellinie(s, c[0], c[1] - 16, c[0], c[1] + 16);
    const [dx, dy, an] = ([[-6, -20, 'end'], [18, 32, 'start'], [-20, 4, 'end'], [0, 38, 'middle']] as [number, number, string][])[i];
    text(s, c[0] + dx, c[1] + dy, `P_${i + 1}`, { 'text-anchor': an, 'font-weight': 600 });
  });
  achse(s, [X(0), Y(0)], [X(L) + 36, Y(0)], 'x', X(L) + 46, Y(0) + 7); achse(s, [X(0), Y(0)], [X(0), Y(B) - 28], 'y', X(0) - 18, Y(B) - 16);
  return s;
}

/** Drei Rundstäbe gestapelt, unten mit Spalt (py30). */
export function stapel(d: number, sp: number) {
  const h = Math.sqrt(d * d - ((d + sp) / 2) ** 2), k = 210 / d * 0.72, s = blatt((h + d) * k + 130, 'Drei gestapelte Rundstäbe'), yu = (h + d) * k + 50, xm = 290, r = (d / 2) * k, e = ((d + sp) / 2) * k;
  const A: P = [xm - e, yu - r], B: P = [xm + e, yu - r], T: P = [xm, yu - r - h * k], sch = schraff(s, 45);
  for (const c of [A, B, T]) { kr(s, c, r, sch); }
  poly(s, [A, [xm, A[1]], T], GELB, { stroke: 'none', 'fill-opacity': 0.8 });
  for (const c of [A, B, T]) { mittellinie(s, c[0] - r - 8, c[1], c[0] + r + 8, c[1]); mittellinie(s, c[0], c[1] - r - 8, c[0], c[1] + r + 8); }
  line(s, ...A, ...T, { stroke: C.L, 'stroke-width': 2.4 }); line(s, ...T, xm, A[1], { stroke: C.R, 'stroke-width': 2.4 }); line(s, ...A, xm, A[1], { stroke: C.L, 'stroke-width': 2.4 });
  const m: P = [A[0] + (T[0] - A[0]) * 0.74, A[1] + (T[1] - A[1]) * 0.74];
  text(s, m[0] - 10, m[1] - 8, 'd', { fill: C.L, 'text-anchor': 'end', 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 4 });
  text(s, xm + 9, (T[1] + A[1]) / 2 + 12, 'h', { fill: C.R, 'text-anchor': 'start', 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 4 });
  line(s, 40, yu, 560, yu, { 'stroke-width': 2 });
  mass(s, [A[0], yu], [B[0], yu], 46, 'd + s'.replace('s', `${sp}`).replace('d', `${d}`), { ha: -r });
  mass(s, [B[0], yu], [B[0], T[1] - r], r + 60, 'H', { hb: -(B[0] - T[0]) });
  return s;
}

/** Wellenquerschnitt mit Passfedernut (py31). */
export function passfedernut(d: number, b: number, t1: number) {
  const k = 300 / d, s = blatt(440, 'Wellenquerschnitt mit Passfedernut'), m: P = [270, 252], r = 150, hb = (b / 2) * k, w = Math.asin(hb / r) * (180 / Math.PI), yr = m[1] - Math.cos((w * Math.PI) / 180) * r, yg = m[1] - r + t1 * k;
  poly(s, [...bogen(m, r, 90 - w, -270 + w), [m[0] - hb, yg], [m[0] + hb, yg]], schraff(s, 45));
  poly(s, [m, [m[0], yr], [m[0] + hb, yr]], GELB, { stroke: 'none', 'fill-opacity': 0.85 });
  s.append(el('path', { d: `M${m[0] - hb},${yr} A${r},${r} 0 0 1 ${m[0] + hb},${yr}`, fill: 'none', stroke: C.GRAU, 'stroke-width': 1.4, 'stroke-dasharray': '6 4' }));
  mittellinie(s, m[0] - r - 14, m[1], m[0] + r + 14, m[1]); mittellinie(s, m[0], m[1] - r - 14, m[0], m[1] + r + 14);
  line(s, ...m, m[0] + hb, yr, { stroke: C.L, 'stroke-width': 2.4 }); line(s, m[0], yr, m[0] + hb, yr, { stroke: C.L, 'stroke-width': 2.4 });
  text(s, m[0] + hb * 0.55 + 12, m[1] - r * 0.4, 'd : 2', { fill: C.L, 'text-anchor': 'start', 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 4 });
  mass(s, [m[0] - hb, yr], [m[0] + hb, yr], -62, `b = ${b}`);
  const xl = m[0] - r - 40;
  mass(s, [xl, yg], [xl, m[1] - r], 0, 't_1', { lage: 'nach' });
  line(s, xl - 7, yg, m[0] - hb - 3, yg); line(s, xl - 7, m[1] - r, m[0] - 12, m[1] - r);
  const xr = m[0] + r + 40;
  mass(s, [xr, yg], [xr, yr], 0, 'h_s', { lage: 'nach' });
  line(s, m[0] + hb + 3, yg, xr + 7, yg); line(s, m[0] + hb + 3, yr, xr + 7, yr);
  text(s, m[0], m[1] + 90, `⌀${d}`, { fill: C.L, 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 4 });
  return s;
}

/** Kiste mit Bodendiagonale e und Raumdiagonale (py32). */
export function kiste(l: number, b: number, h: number) {
  const s = blatt(400, 'Kiste mit Diagonalen'), k = 340 / (l + 0.5 * b), q = (x: number, y: number, z: number): P => [100 + (x + 0.5 * y) * k, 310 - (z + 0.36 * y) * k];
  const A = q(0, 0, 0), B = q(l, 0, 0), D = q(l, b, 0), E = q(0, b, 0), z: P = [0, -h * k], o = [A, B, D, E].map((c) => add(c, z));
  poly(s, [A, B, D, E], HELL, { stroke: 'none' }); poly(s, [A, D, o[2]], GELB, { stroke: 'none', 'fill-opacity': 0.7 });
  const st = { 'stroke-dasharray': '7 5', 'stroke-width': 1.4 };
  line(s, ...A, ...E, st); line(s, ...E, ...D, st); line(s, ...E, ...o[3], st);
  for (const [a, c] of [[A, B], [B, D], [A, o[0]], [B, o[1]], [D, o[2]], [o[0], o[1]], [o[1], o[2]], [o[2], o[3]], [o[3], o[0]]] as [P, P][]) line(s, ...a, ...c, { 'stroke-width': 2 });
  line(s, ...A, ...D, { stroke: C.L, 'stroke-width': 2.6 }); line(s, ...A, ...o[2], { stroke: C.R, 'stroke-width': 3 });
  mass(s, A, B, 36, `l = ${l}`); mass(s, B, D, 34, `b = ${b}`); mass(s, A, o[0], -36, `h = ${h}`);
  hinweis(s, [A[0] + (D[0] - A[0]) * 0.7, A[1] + (D[1] - A[1]) * 0.7], [A[0] + (D[0] - A[0]) * 0.7 - 30, 374], 'e', { fill: C.L }, 'end');
  const p: P = [A[0] + (o[2][0] - A[0]) * 0.72, A[1] + (o[2][1] - A[1]) * 0.72];
  hinweis(s, p, [o[3][0] + 160, o[3][1] - 26], 'Raumdiagonale', { fill: C.R }, 'end');
  return s;
}
