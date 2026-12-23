// Bilder zu «Abwechslung Runde 2», Volumen und Masse (vo36–vo39). Massstäblich aus den Werten, eigene Motive.
// Halbschnitt: untere Hälfte geschnitten, Kanten an jedem Absatz und über der offenen Bohrung (TB S. 74, docs/STIRNKANTEN.md).
import { C, blatt, line, mittellinie } from '../../../core/draw/svg';
import * as D from '../diagramme/bilder';
import { HELL, bogen, hinweis, kr, mass, poly, re, schraff, text, type P } from '../laengen/bilder';

export interface Dreh { d: [number, number, number]; l: [number, number, number]; db: number; t: number }
/** Abgesetztes Drehteil mit Grundbohrung von links, Halbschnitt (vo36). */
export function drehteil(p: Dreh) {
  const L = p.l[0] + p.l[1] + p.l[2], k = Math.min(430 / L, 210 / p.d[0]), s = blatt(p.d[0] * k + 190, 'Abgesetztes Drehteil mit Bohrung im Halbschnitt');
  const x0 = 104, ym = 60 + (p.d[0] / 2) * k, X = (v: number) => x0 + v * k, R = p.d.map((d) => (d / 2) * k), b = (p.db / 2) * k;
  const x = [0, p.l[0], p.l[0] + p.l[1], L].map(X);
  const umriss = (q: 1 | -1): P[] => [[x[0], ym], [x[0], ym + q * R[0]], [x[1], ym + q * R[0]], [x[1], ym + q * R[1]], [x[2], ym + q * R[1]], [x[2], ym + q * R[2]], [x[3], ym + q * R[2]], [x[3], ym]];
  poly(s, umriss(-1), HELL, { stroke: 'none' }); poly(s, umriss(1), schraff(s, 45), { stroke: 'none' });
  re(s, x[0], X(p.t), ym, ym + b, '#fff', { stroke: 'none' });
  // Umriss und Kanten
  const breit = { 'stroke-width': 2 };
  for (const q of [-1, 1]) { const u = umriss(q as 1 | -1); for (let i = 0; i < u.length - 1; i++) line(s, u[i][0], u[i][1], u[i + 1][0], u[i + 1][1], breit); }
  for (const i of [1, 2]) line(s, x[i], ym - R[i - 1], x[i], ym, breit); // Absatzkanten in der Ansicht
  line(s, x[0], ym + b, X(p.t), ym + b, breit); line(s, X(p.t), ym, X(p.t), ym + b, breit); // Bohrung und Grund
  mittellinie(s, x[0] - 14, ym, x[3] + 14, ym);
  const yo = ym - R[0], yu = ym + R[0];
  mass(s, [x[0], yu], [x[0], yo], -40, `⌀${p.d[0]}`);
  const m1 = (x[1] + x[2]) / 2, m2 = (x[2] + x[3]) / 2;
  mass(s, [m1, ym + R[1]], [m1, ym - R[1]], 0, `⌀${p.d[1]}`); mass(s, [m2, ym + R[2]], [m2, ym - R[2]], 0, `⌀${p.d[2]}`);
  for (let i = 0; i < 3; i++) mass(s, [x[i], yo], [x[i + 1], yo], -24, `${p.l[i]}`, { ha: i ? R[0] - R[i - 1] : 0, hb: R[0] - R[i] });
  mass(s, [x[0], yu], [X(p.t), yu], 34, `${p.t}`, { ha: 3, hb: -(R[0] - b) });
  hinweis(s, [X(p.t * 0.6), ym + b], [X(p.t) + 40, yu + 62], `Bohrung ⌀${p.db}`, { fill: C.L });
  return s;
}

/** Platte mit gefräster Tasche: Draufsicht und Schnitt (vo38). */
export function tasche(o: { L: number; B: number; H: number; l: number; b: number; R: number; t: number }) {
  const k = Math.min(400 / o.L, 210 / o.B), s = blatt((o.B + 2 * o.H) * k + 200, 'Platte mit Tasche, Draufsicht und Schnitt'), x0 = 110, y0 = 30, X = (v: number) => x0 + v * k, Y = (v: number) => y0 + v * k;
  const a = (o.L - o.l) / 2, c = (o.B - o.b) / 2, r = o.R;
  re(s, X(0), X(o.L), Y(0), Y(o.B), HELL);
  const ecke = (x: number, y: number, w: number) => bogen([X(x), Y(y)], r * k, w, w - 90);
  poly(s, [...ecke(a + o.l - r, c + r, 90), ...ecke(a + o.l - r, c + o.b - r, 0), ...ecke(a + r, c + o.b - r, -90), ...ecke(a + r, c + r, 180)], '#fff');
  mittellinie(s, X(0) - 12, Y(o.B / 2), X(o.L) + 12, Y(o.B / 2)); mittellinie(s, X(o.L / 2), Y(0) - 12, X(o.L / 2), Y(o.B) + 12);
  mass(s, [X(a), Y(c + o.b * 0.3)], [X(a + o.l), Y(c + o.b * 0.3)], 0, `${o.l}`);
  mass(s, [X(a + o.l * 0.25), Y(c + o.b)], [X(a + o.l * 0.25), Y(c)], 0, `${o.b}`);
  mass(s, [X(0), Y(o.B)], [X(0), Y(0)], -42, `${o.B}`);
  hinweis(s, [X(a + o.l - r * 0.293), Y(c + r * 0.293)], [X(o.L) + 20, Y(c) + 8], `R${String(o.R).replace('.', ',')}`, { fill: C.L });
  // Schnitt durch die Mitte
  const y1 = Y(o.B) + 56, Q = (v: number) => y1 + v * k * 1.6;
  poly(s, [[X(0), Q(0)], [X(a), Q(0)], [X(a), Q(o.t)], [X(a + o.l), Q(o.t)], [X(a + o.l), Q(0)], [X(o.L), Q(0)], [X(o.L), Q(o.H)], [X(0), Q(o.H)]], schraff(s, 45));
  line(s, X(a), Q(0), X(a + o.l), Q(0), { 'stroke-width': 2 }); // hintere Oberkante der Tasche
  mass(s, [X(o.L * 0.56), Q(o.t)], [X(o.L * 0.56), Q(0)], 0, 't', o.t * k * 1.6 < 34 ? { lage: 'nach' } : {});
  mass(s, [X(o.L), Q(o.H)], [X(o.L), Q(0)], 40, `${o.H}`);
  mass(s, [X(0), Q(o.H)], [X(o.L), Q(o.H)], 40, `${o.L}`);
  text(s, X(o.L), Q(o.H) + 76, 'Schnitt, Höhe 1,6-fach gezeichnet', { 'text-anchor': 'end', fill: C.GRAU });
  return s;
}

/** Füllkurve: Volumen über der Füllhöhe (vo39). loes: Steigungen eingezeichnet. */
export function fuellkurve(o: { h1: number; V1: number; h2: number; V2: number; loes?: boolean }) {
  return D.linien({
    x: { max: o.h1 + o.h2 + 100, schritt: 100, zeichen: 'h', einheit: 'mm', teil: 1 },
    y: { max: Math.ceil((o.V1 + o.V2) / 10) * 10, schritt: 10, zeichen: 'V', einheit: 'l', teil: 5 },
    kurven: [{ pts: [[0, 0], [o.h1, o.V1], [o.h1 + o.h2, o.V1 + o.V2]], farbe: C.L }],
    punkte: [{ x: o.h1, y: o.V1, t: 'K', lage: 'ur', ablesen: o.loes }, { x: o.h1 + o.h2, y: o.V1 + o.V2, t: 'E', lage: 'ol', ablesen: o.loes }],
  });
}

/** Stufenbehälter im Schnitt (vo39). */
export function stufenbehaelter(o: { d1: number; h1: number; d2: number; h2: number }) {
  const s = blatt(400, 'Stufenbehälter im Schnitt'), k = Math.min(300 / (o.h1 + o.h2), 330 / o.d2), xm = 310, yu = 350, X = (v: number) => xm + v * k, Y = (v: number) => yu - v * k, w = 5;
  const a = o.d1 / 2, b = o.d2 / 2, H = o.h1 + o.h2;
  poly(s, [[X(-a), Y(0)], [X(a), Y(0)], [X(a), Y(o.h1)], [X(b), Y(o.h1)], [X(b), Y(H)], [X(-b), Y(H)], [X(-b), Y(o.h1)], [X(-a), Y(o.h1)]], '#cfe6f5', { stroke: 'none' });
  const wand: P[] = [[X(-b), Y(H) - 14], [X(-b), Y(o.h1)], [X(-a), Y(o.h1)], [X(-a), Y(0)], [X(a), Y(0)], [X(a), Y(o.h1)], [X(b), Y(o.h1)], [X(b), Y(H) - 14]];
  for (let i = 0; i < wand.length - 1; i++) line(s, wand[i][0], wand[i][1], wand[i + 1][0], wand[i + 1][1], { 'stroke-width': w, 'stroke-linecap': 'square' });
  line(s, X(-b), Y(H), X(b), Y(H), { stroke: C.L, 'stroke-width': 1.5 });
  line(s, X(-a), Y(o.h1), X(a), Y(o.h1), { stroke: C.GRAU, 'stroke-dasharray': '6 4' });
  mittellinie(s, xm, Y(H) - 26, xm, yu + 12);
  mass(s, [X(-a), Y(o.h1 * 0.4)], [X(a), Y(o.h1 * 0.4)], 0, 'd_1');
  mass(s, [X(-b), Y(o.h1 + o.h2 * 0.45)], [X(b), Y(o.h1 + o.h2 * 0.45)], 0, 'd_2');
  mass(s, [X(b), Y(o.h1)], [X(b), Y(H)], 40, `${o.h2}`);
  mass(s, [X(a), Y(0)], [X(a), Y(o.h1)], 40 + (b - a) * k, `${o.h1}`);
  kr(s, [X(-a), Y(o.h1)], 5, C.R, { stroke: 'none' }); text(s, X(-a) - 14, Y(o.h1) + 28, 'Knick K', { 'text-anchor': 'end', fill: C.R });
  return s;
}

/** Halbzeuge der Materialliste: Rundstab, Vierkantstab, Blech (vo37). */
export function halbzeuge(o: { d: number; a: number; s: number }) {
  const s = blatt(230, 'Querschnitte: Rundstab, Vierkantstab, Blech'), k = 110 / Math.max(o.d, o.a), sch = schraff(s, 45), y = 100;
  const c: P = [110, y], r = (o.d / 2) * k, h = (o.a / 2) * k;
  kr(s, c, r, sch); mittellinie(s, c[0] - r - 10, y, c[0] + r + 10, y); mittellinie(s, c[0], y - r - 10, c[0], y + r + 10);
  re(s, 300 - h, 300 + h, y - h, y + h, sch); mittellinie(s, 300 - h - 10, y, 300 + h + 10, y); mittellinie(s, 300, y - h - 10, 300, y + h + 10);
  re(s, 430, 610, y - 5, y + 5, sch);
  for (const [x, t, e] of [[110, `⌀${o.d}`, 'm′ in kg/m'], [300, `□${o.a}`, 'm′ in kg/m'], [520, `s = ${o.s}`, 'm″ in kg/m²']] as [number, string, string][]) { text(s, x, 190, t, { fill: C.L }); text(s, x, 216, e, { fill: C.GRAU }); }
  return s;
}
