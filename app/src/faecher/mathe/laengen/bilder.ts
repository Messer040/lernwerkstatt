// Bilder zum Kapitel Längen und Teilung (Paket P17, 10.12.2026). Alle aus den Werten der Aufgabe massstäblich gezeichnet.
// Längen blau, gesuchte Länge und neutrale Faser violett (neutrale Faser als Strichpunktlinie).
import { C, blatt, el, line, mittellinie, ref, strichpunkt as sp, txt } from '../../../core/draw/svg';
import { textBreite } from '../formelsatz';

type S = SVGSVGElement;
export type P = [number, number];
type O = Record<string, string | number>;
const FS = 21, RAD = Math.PI / 180;
const HELL = '#dbe8f6';

const add = (a: P, b: P, t = 1): P => [a[0] + b[0] * t, a[1] + b[1] * t];
const pol = (c: P, r: number, w: number): P => [c[0] + r * Math.cos(w * RAD), c[1] - r * Math.sin(w * RAD)];
const pkt = (p: P[]) => p.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');

// ---------- Bausteine ----------
const poly = (s: S, p: P[], fill: string, o: O = {}) => s.append(el('polygon', { points: pkt(p), fill, stroke: C.INK, 'stroke-width': 2, 'stroke-linejoin': 'round', ...o }));
const zug = (s: S, p: P[], o: O = {}) => s.append(el('polyline', { points: pkt(p), fill: 'none', stroke: C.INK, 'stroke-width': 2, 'stroke-linejoin': 'round', ...o }));
const re = (s: S, x1: number, x2: number, y1: number, y2: number, fill: string, o: O = {}) => poly(s, [[x1, y1], [x2, y1], [x2, y2], [x1, y2]], fill, o);
const kr = (s: S, c: P, r: number, fill = '#fff', o: O = {}) => s.append(el('circle', { cx: c[0].toFixed(2), cy: c[1].toFixed(2), r: r.toFixed(2), fill, stroke: C.INK, 'stroke-width': 2, ...o }));
const HOF = { 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 4, 'stroke-linejoin': 'round' };
const text = (s: S, x: number, y: number, t: string, o: O = {}) => txt(s, x, y, t, { 'font-size': FS, 'text-anchor': 'middle', ...o });
/** Gesucht: Beschriftung endet mit «?» → violett. */
const farbe = (t: string) => (/\?$/.test(t) ? C.R : C.L);
/** Neutrale Faser als Strichpunktlinie (TB S. 68), Muster über die ganze Länge des Linienzugs. */
const strichpunkt = (s: S, p: P[]) => {
  const len = p.slice(1).reduce((l, q, i) => l + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
  return zug(s, p, { stroke: C.R, 'stroke-width': 1.8, 'stroke-dasharray': sp(len, { d: 1.8 }) });
};
const bogen = (c: P, r: number, w0: number, w1: number): P[] => {
  const n = Math.max(2, Math.ceil(Math.abs(w1 - w0) / 2));
  return Array.from({ length: n + 1 }, (_, i) => pol(c, r, w0 + ((w1 - w0) * i) / n));
};
/** Schraffur für Schnittflächen, w = Winkel. */
function schraff(s: S, w: number, farbe = '#dbe8f6'): string {
  const id = `${s.getAttribute('data-mid')}sch${w < 0 ? 'm' : 'p'}`;
  if (!s.querySelector(`#${id}`)) s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 8, height: 8, patternTransform: `rotate(${w})` },
    el('rect', { width: 8, height: 8, fill: farbe }), el('line', { x1: 4, y1: 0, x2: 4, y2: 8, stroke: '#3d4b5c', 'stroke-width': 1 })));
  return `url(#${id})`;
}

/**
 * Mass zwischen A und B, parallel zur Verbindung, Abstand off (positiv = rechts von A→B im Bild, also bei A→B nach rechts: unten).
 * Reicht der Platz nicht: Pfeile von aussen, Text in der Verlängerung (vor = bei A, nach = bei B).
 */
function mass(s: S, A: P, B: P, off: number, t: string, o: { lage?: 'vor' | 'nach'; ha?: number; hb?: number } = {}) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), u: P = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], n: P = [-u[1], u[0]], sg = Math.sign(off) || 1;
  const a = add(A, n, off), b = add(B, n, off), tw = textBreite(t, FS);
  if (off) {
    const p = add(A, n, o.ha ?? 3 * sg), q = add(B, n, o.hb ?? 3 * sg), p2 = add(a, n, 7 * sg), q2 = add(b, n, 7 * sg);
    line(s, p[0], p[1], p2[0], p2[1]); line(s, q[0], q[1], q2[0], q2[1]);
  }
  const D = ref(s, 'D');
  // Leserichtung: von unten oder von rechts
  let g = Math.atan2(u[1], u[0]) / RAD, um = false;
  if (g >= 89.9) { g -= 180; um = true; } else if (g < -90.1) { g += 180; um = true; }
  const auf: P = [Math.sin(g * RAD), -Math.cos(g * RAD)]; // «oben» im gedrehten Text
  const lege = (m: P, anker: string) => { const q = add(m, auf, /_/.test(t) ? 11 : 7); text(s, +q[0].toFixed(1), +q[1].toFixed(1), t, { fill: farbe(t), 'text-anchor': anker, transform: `rotate(${g.toFixed(2)} ${q[0].toFixed(1)} ${q[1].toFixed(1)})`, ...HOF }); };
  const innen = L >= 30, passt = tw + 6 <= L && !o.lage;
  if (innen) line(s, a[0], a[1], b[0], b[1], { 'marker-start': D, 'marker-end': D });
  else {
    const p = add(a, u, -22), q = add(b, u, 22);
    line(s, p[0], p[1], a[0], a[1], { 'marker-end': D }); line(s, q[0], q[1], b[0], b[1], { 'marker-end': D }); line(s, a[0], a[1], b[0], b[1]);
  }
  if (passt) lege([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], 'middle');
  else {
    const vor = o.lage === 'vor', st = vor ? a : b, r = vor ? -1 : 1, e = add(st, u, r * (tw + (innen ? 14 : 28)));
    line(s, st[0], st[1], e[0], e[1]);
    lege(add(st, u, r * (innen ? 10 : 26)), (vor ? !um : um) ? 'end' : 'start');
  }
}
/** Radius oder Durchmesser: Linie durch c unter Winkel w (Grad, math.), Text über der Linie. */
function rund(s: S, c: P, r: number, w: number, t: string, art: 'r' | 'd' = 'r', lang = 0) {
  const b = pol(c, r, w), a = art === 'd' ? pol(c, r, w + 180) : c, D = ref(s, 'D'), e = pol(c, r + lang, w);
  line(s, a[0], a[1], b[0], b[1], { 'marker-end': D, ...(art === 'd' ? { 'marker-start': D } : {}) });
  if (lang) line(s, b[0], b[1], e[0], e[1]);
  let g = -w; while (g >= 89.9) g -= 180; while (g < -90.1) g += 180;
  const auf: P = [Math.sin(g * RAD), -Math.cos(g * RAD)];
  const m: P = lang ? pol(c, r + lang - textBreite(t, FS) / 2 - 2, w) : art === 'd' ? pol(c, r * 0.6, w) : pol(c, r * 0.67, w), q = add(m, auf, 6);
  text(s, q[0], q[1], t, { fill: farbe(t), transform: `rotate(${g.toFixed(2)} ${q[0].toFixed(1)} ${q[1].toFixed(1)})`, ...HOF });
}
/** Dicke: Pfeile von aussen auf A und B, Text am Ende der Verlängerung über B hinaus. */
function dicke(s: S, A: P, B: P, t: string, lang = 34) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), u: P = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], D = ref(s, 'D');
  const p = add(A, u, -26), q = add(B, u, lang);
  line(s, p[0], p[1], A[0], A[1], { 'marker-end': D }); line(s, q[0], q[1], B[0], B[1], { 'marker-end': D }); line(s, A[0], A[1], B[0], B[1]);
  text(s, q[0] + (u[0] > 0.3 ? 5 : u[0] < -0.3 ? -5 : 0), q[1] + (u[1] > 0.5 ? 20 : u[1] < -0.5 ? -5 : 7), t, { fill: farbe(t), 'text-anchor': u[0] > 0.3 ? 'start' : u[0] < -0.3 ? 'end' : 'middle', ...HOF });
}
/** Winkelmass von w0 nach w1 (Grad, math.) auf dem Radius r. lr = Radius der Schrift. */
function winkelM(s: S, c: P, r: number, w0: number, w1: number, t: string, lr = r - 18, wt = (w0 + w1) / 2) {
  const D = ref(s, 'D'), a = pol(c, r, w0), b = pol(c, r, w1);
  s.append(el('path', { d: `M${pkt([a])} A${r},${r} 0 ${Math.abs(w1 - w0) > 180 ? 1 : 0} ${w1 > w0 ? 0 : 1} ${pkt([b])}`, fill: 'none', stroke: C.INK, 'stroke-width': 1, 'marker-start': D, 'marker-end': D }));
  const m = pol(c, lr, wt);
  text(s, m[0], m[1] + 7, t, { fill: farbe(t), ...HOF });
}
const hinweis = (s: S, zu: P, von: P, t: string, o: O = {}, anker = 'start') => {
  line(s, von[0], von[1], zu[0], zu[1]);
  kr(s, zu, 2.6, C.INK, { stroke: 'none' });
  text(s, von[0] + (anker === 'start' ? 5 : anker === 'end' ? -5 : 0), von[1] + (anker === 'middle' ? -6 : 7), t, { 'text-anchor': anker, ...HOF, ...o });
};

// ---------- Teilung gerader Längen ----------
export interface LeisteO {
  l: number; a: number; p: number; n: number;
  /** Beschriftung (leer = kein Mass) */
  tl?: string; ta?: string; tb?: string; tp?: string;
  /** Löcher oder Gitterstäbe */
  art?: 'loch' | 'stab';
  /** Gitter ohne Wände links und rechts */
  frei?: boolean;
  /** Stabdicke für die lichte Weite (Zeichnung massstäblich) und deren Beschriftung */
  d?: number; tx?: string;
  /** Mass von der linken Kante bis zum Loch k */
  bis?: { k: number; t: string };
}
function leisteIn(s: S, y: number, o: LeisteO): number {
  const x0 = 108, k = 424 / o.l, X = (v: number) => x0 + v * k, xs = Array.from({ length: o.n }, (_, i) => X(o.a + i * o.p));
  const stab = o.art === 'stab', h = stab ? 120 : 64, yu = y + h;
  if (stab) {
    const b = Math.max(3.5, (o.d ?? 0) * k);
    for (const x of xs) re(s, x - b / 2, x + b / 2, y + 10, yu - 10, HELL, { 'stroke-width': 1.4 });
    for (const yy of [y, yu - 12]) re(s, X(0), X(o.l), yy, yy + 12, C.STAHL);
    const w = schraff(s, 45, '#e3e3e3');
    if (!o.frei) for (const [x1, x2] of [[X(0) - 13, X(0)], [X(o.l), X(o.l) + 13]]) { s.append(el('rect', { x: x1, y: y - 14, width: x2 - x1, height: h + 28, fill: w })); }
    if (!o.frei) for (const x of [X(0), X(o.l)]) line(s, x, y - 14, x, yu + 14, { 'stroke-width': 2 });
    for (const x of xs) mittellinie(s, x, y - 8, x, yu + 8);
    if (o.tx) { const i = Math.floor(o.n / 2) - 1; mass(s, [xs[i] + b / 2, y + 10], [xs[i + 1] - b / 2, y + 10], -44, o.tx); }
  } else {
    re(s, X(0), X(o.l), y, yu, HELL);
    const rand = Math.min(o.a, o.l - o.a - (o.n - 1) * o.p) * k, r = Math.max(3, Math.min(9, o.p * k * 0.26, rand * 0.6)), ym = y + h / 2;
    mittellinie(s, X(0) - 9, ym, X(o.l) + 9, ym);
    for (const x of xs) { kr(s, [x, ym], r, '#fff', { 'stroke-width': 1.8 }); mittellinie(s, x, ym - r - 7, x, ym + r + 7); }
  }
  const z = (x1: number, x2: number, d: number, t: string, lage?: 'vor' | 'nach') => mass(s, [x1, yu], [x2, yu], d, t, { lage, ha: 3, hb: 3 });
  const y1 = stab ? 46 : 42, i = Math.floor(o.n / 2) - 1, n = o.n - 1;
  if (o.ta) z(X(0), xs[0], y1, o.ta, (xs[0] - X(0)) < textBreite(o.ta, FS) + 6 ? 'vor' : undefined);
  if (o.tp) z(xs[i], xs[i + 1], y1, o.tp);
  if (o.tb) z(xs[n], X(o.l), y1, o.tb);
  let t = y1;
  if (o.bis) { t += 38; z(X(0), xs[o.bis.k - 1], t, o.bis.t); }
  if (o.tl) { t += 38; z(X(0), X(o.l), t, o.tl); }
  return yu + t + 16;
}
export function leiste(o: LeisteO, titel = 'Flachstahl mit Löchern'): S {
  const oben = o.tx ? 78 : 30, h = (o.art === 'stab' ? 120 + 46 : 64 + 42) + (o.bis ? 38 : 0) + (o.tl ? 38 : 0) + 18 + oben;
  const s = blatt(h, titel);
  leisteIn(s, oben, o);
  return s;
}
/** Zwei Leisten mit gleich vielen Löchern: Randabstand ungleich p (1) und gleich p (2). */
export function zweiLeisten(n: number): S {
  const s = blatt(330, 'Zwei gelochte Flachstähle');
  text(s, 60, 68, '①', { 'font-size': 30 });
  text(s, 60, 228, '②', { 'font-size': 30 });
  leisteIn(s, 28, { l: (n - 1) * 100 + 90, a: 45, p: 100, n, ta: 'a', tb: 'b', tp: 'p' });
  leisteIn(s, 188, { l: (n + 1) * 100, a: 100, p: 100, n, ta: 'p', tb: 'p', tp: 'p' });
  return s;
}
/** Blechtafel mit Lochreihe ringsum. nx, ny = Anzahl Felder. */
export function tafel(o: { a: number; p: number; nx: number; ny: number }): S {
  const L = 2 * o.a + o.nx * o.p, B = 2 * o.a + o.ny * o.p, k = Math.min(400 / L, 260 / B), x0 = 60, y0 = 66, w = L * k, h = B * k, s = blatt(y0 + h + 100, 'Blechtafel mit Löchern ringsum');
  re(s, x0, x0 + w, y0, y0 + h, HELL);
  const X = (i: number) => x0 + (o.a + i * o.p) * k, Y = (i: number) => y0 + h - (o.a + i * o.p) * k;
  for (const i of [0, o.ny]) mittellinie(s, X(0) - 14, Y(i), X(o.nx) + 14, Y(i));
  for (const i of [0, o.nx]) mittellinie(s, X(i), Y(0) + 14, X(i), Y(o.ny) - 14);
  const r = Math.max(3.5, o.p * k * 0.2);
  for (let i = 0; i <= o.nx; i++) for (let j = 0; j <= o.ny; j++) if (!i || !j || i === o.nx || j === o.ny) {
    kr(s, [X(i), Y(j)], r, '#fff', { 'stroke-width': 1.6 });
    if (i && i < o.nx) mittellinie(s, X(i), Y(j) - r - 5, X(i), Y(j) + r + 5);
    if (j && j < o.ny) mittellinie(s, X(i) - r - 5, Y(j), X(i) + r + 5, Y(j));
  }
  const yu = y0 + h;
  mass(s, [X(1), Y(0)], [X(2), Y(0)], yu - Y(0) + 38, `p = ${o.p}`, { ha: r + 3, hb: r + 3 });
  mass(s, [x0, yu], [x0 + w, yu], 76, `l = ${L}`);
  const xr = x0 + w;
  mass(s, [xr, yu], [xr, Y(0)], 38, `${o.a}`);
  mass(s, [xr, yu], [xr, y0], 82, `b = ${B}`);
  mass(s, [xr, Y(o.ny)], [xr, y0], 38, `${o.a}`);
  mass(s, [x0, yu], [X(0), yu], 38, `${o.a}`, (o.a * k < 34 ? { lage: 'vor' } : {}));
  return s;
}

// ---------- Trennen ----------
/** Vergrösserter Sägeschnitt im Kreis, Hinweislinie vom Schnitt. */
function schnittDetail(s: S, zu: P, c: P, t: string) {
  const r = 46, g = 13;
  const id = `${s.getAttribute('data-mid')}clip`;
  s.querySelector('defs')!.append(el('clipPath', { id }, el('circle', { cx: c[0], cy: c[1], r })));
  const w = Math.atan2(zu[1] - c[1], zu[0] - c[0]);
  line(s, c[0] + r * Math.cos(w), c[1] + r * Math.sin(w), zu[0], zu[1] + 7);
  kr(s, zu, 7, 'none', { 'stroke-width': 1 });
  const q = el('g', { 'clip-path': `url(#${id})` });
  for (const [x1, x2] of [[c[0] - 70, c[0] - g], [c[0] + g, c[0] + 70]]) q.append(el('rect', { x: x1, y: c[1] - 22, width: x2 - x1, height: 70, fill: HELL, stroke: C.INK, 'stroke-width': 2 }));
  s.append(q);
  kr(s, c, r, 'none', { 'stroke-width': 1 });
  const re_ = c[0] < 330;
  mass(s, [c[0] - g, c[1] - 22], [c[0] + g, c[1] - 22], -38, t, { lage: re_ ? 'nach' : 'vor' });
  text(s, c[0] + (re_ ? 1 : -1) * (r + 12), c[1] + 22, 'ein Schnitt, vergrössert', { 'text-anchor': re_ ? 'start' : 'end', fill: C.GRAU });
}
/** Stab, von dem z gleiche Stücke abgesägt werden. ohneLetzten: nach dem letzten Stück folgt kein Schnitt. */
export function saegen(o: { l: number; ls: number; s: number; z: number; tl: string; ts: string; tr?: string; tls: string; gleich?: boolean }): S {
  const s = blatt(322, 'Stab mit Sägeschnitten'), x0 = 46, k = 540 / o.l, X = (v: number) => x0 + v * k, y = 72, h = 48;
  re(s, X(0), X(o.l), y, y + h, HELL);
  const m = o.gleich ? o.z - 1 : o.z, e = m * (o.ls + o.s);
  if (!o.gleich && o.l - e > 0) re(s, X(e), X(o.l), y, y + h, '#eef0f2');
  for (let i = 1; i <= m; i++) { const x = X(i * (o.ls + o.s) - o.s / 2); line(s, x, y - 5, x, y + h + 5, { 'stroke-width': Math.max(1.6, o.s * k) }); }
  mass(s, [X(0), y], [X(o.l), y], -34, o.tl);
  mass(s, [X(0), y + h], [X(o.ls), y + h], 40, o.tls);
  if (o.tr) mass(s, [X(e), y + h], [X(o.l), y + h], 40, o.tr, { lage: (o.l - e) * k < textBreite(o.tr, FS) + 6 ? 'vor' : undefined });
  const xs = X(Math.ceil(m * 0.55) * (o.ls + o.s) - o.s / 2);
  schnittDetail(s, [xs, y + h], [xs, 262], o.ts);
  return s;
}
/** Stab aus verschiedenen Stücken, unten die Nummern. rest = Reststück, schnitt = Beschriftung für den Schnitt. */
export function stuecke(ls: number[], o: { l: string; rest?: number; ts?: string; namen?: string[] }): S {
  const s = blatt(o.ts ? 322 : 190, 'Stab aus mehreren Stücken'), sum = ls.reduce((a, b) => a + b, 0) + (o.rest ?? 0), x0 = 46, k = 540 / sum, y = 72, h = 48;
  let v = 0;
  ls.forEach((q, i) => {
    const a = x0 + v * k, b = x0 + (v + q) * k;
    re(s, a, b, y, y + h, i % 2 ? '#c4d9f0' : HELL);
    mass(s, [a, y + h], [b, y + h], 40, o.namen?.[i] ?? `l_${i + 1}`);
    v += q;
  });
  if (o.rest) { re(s, x0 + v * k, x0 + sum * k, y, y + h, '#eef0f2'); mass(s, [x0 + v * k, y + h], [x0 + sum * k, y + h], 40, 'l_R = ?'); }
  mass(s, [x0, y], [x0 + sum * k, y], -34, o.l);
  if (o.ts) { const xs = x0 + (ls[0] + ls[1] + ls[2]) * k; schnittDetail(s, [xs, y + h], [xs, 262], o.ts); }
  return s;
}

// ---------- Schraubenschlüssel ----------
export function schluessel(mm: number, sw: number, t: string): S {
  const s = blatt(300, 'Sechskant im Gabelschlüssel'), k = 130 / sw, c: P = [270, 178], a = (sw * k) / 2, b = (mm * k) / 2;
  // Gabelschlüssel: Kopf mit offenem Maul nach links, Griff nach rechts
  const R = a + 52, w0 = Math.asin(a / R) / RAD, g = 34, wg = Math.asin(g / R) / RAD;
  const p: P[] = [[c[0] - R * Math.cos(w0 * RAD), c[1] - a], [c[0] + b + 12, c[1] - a], [c[0] + b + 26, c[1] - a * 0.5], [c[0] + b + 26, c[1] + a * 0.5], [c[0] + b + 12, c[1] + a], [c[0] - R * Math.cos(w0 * RAD), c[1] + a]];
  p.push(...bogen(c, R, 180 + w0 + 4, 360 - wg), [610, c[1] + g], [610, c[1] - g], ...bogen(c, R, wg, 180 - w0 - 4));
  poly(s, p, '#cfd6de');
  const e = b / Math.cos(30 * RAD);
  poly(s, [0, 60, 120, 180, 240, 300].map((w) => pol(c, e, w)), HELL);
  kr(s, c, b * 0.55, '#fff', { 'stroke-width': 1.6 });
  mittellinie(s, c[0] - e - 12, c[1], c[0] + e + 10, c[1]);
  mittellinie(s, c[0], c[1] - b - 10, c[0], c[1] + b + 10);
  mass(s, [c[0] - e / 2, c[1] + b], [c[0] - e / 2, c[1] - b], -(150 - e / 2), t);
  text(s, 520, c[1] + 8, String(sw), { 'font-weight': 600 });
  return s;
}

// ---------- Kreis ----------
/** Kreis mit Mittelpunktswinkel. Bogen und Sehne wahlweise beschriftet. */
export function kreis(o: { w: number; tw: string; tb?: string; ts?: string; td?: string; tr?: string }): S {
  const s = blatt(o.ts ? 372 : 346, 'Kreis mit Mittelpunktswinkel'), r = 118, c: P = [310, o.ts ? 218 : 192], w0 = 90 - o.w / 2, w1 = 90 + o.w / 2;
  kr(s, c, r, HELL);
  mittellinie(s, c[0] - r - 14, c[1], c[0] + r + 14, c[1]); mittellinie(s, c[0], c[1] - r - 14, c[0], c[1] + r + 14);
  const A = pol(c, r, w1), B = pol(c, r, w0);
  for (const q of [A, B]) line(s, c[0], c[1], q[0], q[1], { 'stroke-width': 1.4 });
  if (o.tb) zug(s, bogen(c, r, w0, w1), { stroke: C.R, 'stroke-width': 4 });
  if (o.ts) { line(s, A[0], A[1], B[0], B[1], { stroke: C.L, 'stroke-width': 4 }); mass(s, A, B, -(A[1] - (c[1] - r) + 34), o.ts, { ha: -5, hb: -5 }); }
  if (o.ts) winkelM(s, c, 30, w0, w1, o.tw, 46, 112);
  else winkelM(s, c, 46, w0, w1, o.tw, o.w > 70 ? 70 : 78, 90 + Math.min(24, o.w / 6));
  if (o.tb) hinweis(s, pol(c, r, w0 + o.w * 0.22), add(pol(c, r + 44, Math.max(12, w0 + o.w * 0.1)), [24, 0]), o.tb, { fill: C.R });
  if (o.td) rund(s, c, r, Math.abs(145 - w1) < 10 ? -25 : -35, o.td, 'd');
  if (o.tr) rund(s, c, r, -35, o.tr, 'r');
  return s;
}
function lochkreisIn(s: S, c: P, r: number, n: number, o: { tb?: string; ts?: string; tw?: string; td?: string }) {
  const w = 360 / n;
  kr(s, c, r * 1.28, HELL);
  kr(s, c, r * 0.4, '#fff');
  s.append(el('circle', { cx: c[0], cy: c[1], r, fill: 'none', stroke: C.GRAU, 'stroke-width': 1, 'stroke-dasharray': sp(2 * Math.PI * r, { zu: true }) }));
  mittellinie(s, c[0] - r * 1.28 - 12, c[1], c[0] + r * 1.28 + 12, c[1]); mittellinie(s, c[0], c[1] - r * 1.28 - 12, c[0], c[1] + r * 1.28 + 12);
  const rl = Math.min(13, (Math.PI * r) / n * 0.5);
  for (let i = 0; i < n; i++) {
    const q = 90 - w / 2 - i * w, p = pol(c, r, q), a = pol(c, r - rl - 7, q), b = pol(c, r + rl + 7, q);
    kr(s, p, rl, '#fff', { 'stroke-width': 1.8 });
    mittellinie(s, a[0], a[1], b[0], b[1]);
  }
  const A = pol(c, r, 90 + w / 2), B = pol(c, r, 90 - w / 2);
  zug(s, bogen(c, r, 90 - w / 2, 90 + w / 2), { stroke: C.R, 'stroke-width': 3.5 });
  line(s, A[0], A[1], B[0], B[1], { stroke: C.L, 'stroke-width': 3.5 });
  if (o.tw) { for (const q of [A, B]) line(s, c[0], c[1], q[0], q[1]); winkelM(s, c, r * 0.6, 90 - w / 2, 90 + w / 2, '', 0); const m = pol(c, r * 0.6, 90 - w / 4); hinweis(s, m, [c[0] + r * 1.28 + 30, c[1] - r * 0.5], o.tw, { fill: C.L }); }
  if (o.tb) hinweis(s, pol(c, r, 90 - w * 0.28), [c[0] + r * 0.95, c[1] - r * 1.28 - 8], o.tb, { fill: C.R });
  if (o.ts) hinweis(s, add(pol(c, r * Math.cos((w / 2) * RAD), 90), [-Math.sin((w / 2) * RAD) * r * 0.45, 0]), [c[0] - r * 0.95, c[1] - r * 1.28 - 8], o.ts, { fill: C.L }, 'end');
  if (o.td) {
    // Masslinie zwischen den Löchern durchführen (beide Enden), möglichst nahe bei −30°
    const cand = Array.from({ length: n }, (_, i) => 90 - i * w + (n % 2 ? w / 4 : 0)), a = cand.reduce((x, y) => (Math.abs(y + 30) < Math.abs(x + 30) ? y : x));
    rund(s, c, r, a, o.td, 'd', r * 0.28 + 92);
  }
}
export function lochkreis(n: number, o: { tb?: string; ts?: string; tw?: string; td?: string }): S {
  const s = blatt(396, 'Flansch mit Lochkreis');
  lochkreisIn(s, [310, 212], 122, n, o);
  return s;
}
/** Zwei Flansche mit gleichem Lochkreis und verschieden vielen Löchern. */
export function zweiLochkreise(n1: number, n2: number): S {
  const s = blatt(352, 'Zwei Flansche mit gleichem Lochkreis');
  lochkreisIn(s, [160, 160], 96, n1, {}); lochkreisIn(s, [480, 160], 96, n2, {});
  text(s, 160, 334, `${n1} Löcher`); text(s, 480, 334, `${n2} Löcher`);
  return s;
}
export function umfang(td: string, tu: string): S {
  const s = blatt(292, 'Rohr mit Messband'), c: P = [210, 150], r = 100;
  kr(s, c, r + 7, '#f3d98b', { 'stroke-width': 1.2 });
  kr(s, c, r, schraff(s, 45));
  kr(s, c, r - 18, '#fff');
  mittellinie(s, c[0] - r - 22, c[1], c[0] + r + 22, c[1]); mittellinie(s, c[0], c[1] - r - 22, c[0], c[1] + r + 22);
  mass(s, [c[0] + 4, c[1] + r], [c[0] + 4, c[1] - r], 176, td);
  hinweis(s, pol(c, r + 4, 128), [100, 30], tu, { fill: farbe(tu) }, 'end');
  return s;
}
export function bandsaege(d: number, a: number): S {
  const k = 330 / (a + d), r = (d * k) / 2, s = blatt(412, 'Bandsäge mit zwei Rollen'), c1: P = [270, 34 + r], c2: P = [270, 34 + r + a * k], yt = c1[1] + a * k * 0.56;
  re(s, 110, c1[0] - r - 9, yt, yt + 14, '#cfd6de'); re(s, c1[0] - r + 9, c1[0] + r - 16, yt, yt + 14, '#cfd6de');
  const x1 = c1[0] - r, x2 = c1[0] + r;
  s.append(el('path', { d: `M${x1},${c1[1]} A${r},${r} 0 0 1 ${x2},${c1[1]} L${x2},${c2[1]} A${r},${r} 0 0 1 ${x1},${c2[1]} z`, fill: 'none', stroke: C.R, 'stroke-width': 6 }));
  for (const c of [c1, c2]) { kr(s, c, r - 3, HELL); kr(s, c, 11, '#fff'); mittellinie(s, c[0] - r - 12, c[1], c[0] + r + 12, c[1]); mittellinie(s, c[0], c[1] - r - 12, c[0], c[1] + r + 12); }
  mass(s, [c1[0], c2[1]], [c1[0], c1[1]], r + 66, `a = ${a}`, { ha: r + 12, hb: r + 12 });
  rund(s, c2, r - 3, -33, `d = ${d}`, 'd', 96);
  hinweis(s, [x2, (c1[1] + c2[1]) / 2 - 20], [c1[0] + r + 120, c1[1] - 18], 'Sägeblatt L = ?', { fill: C.R });
  return s;
}
export function segment(R: number, r: number, w: number): S {
  const k = 250 / R, s = blatt(336, 'Kreisringsegment'), c: P = [320, 296], Ra = R * k, ri = r * k, w0 = 90 - w / 2, w1 = 90 + w / 2;
  poly(s, [...bogen(c, Ra, w0, w1), ...bogen(c, ri, w1, w0)], HELL, { stroke: C.R, 'stroke-width': 3 });
  for (const q of [w0, w1]) { const a = pol(c, ri - 4, q); line(s, c[0], c[1], a[0], a[1]); }
  mittellinie(s, c[0], c[1] + 10, c[0], c[1] - Ra - 14);
  winkelM(s, c, Math.min(70, ri - 26), w0, w1, `α = ${w}°`, Math.min(70, ri - 26) + 18, 90);
  const a = pol(c, Ra, w1 + 14), b = pol(c, ri, w0 - 14);
  // Masslinien neben dem Teil: Bogen als schmale Hilfslinie verlängert
  zug(s, bogen(c, Ra, w1, w1 + 17), { 'stroke-width': 1 }); zug(s, bogen(c, ri, w0, w0 - 17), { 'stroke-width': 1 });
  line(s, c[0], c[1], a[0], a[1], { 'marker-end': ref(s, 'D') }); line(s, c[0], c[1], b[0], b[1], { 'marker-end': ref(s, 'D') });
  const e1 = pol(c, Ra + 74, w1 + 14), e2 = pol(c, ri + 74, w0 - 14);
  line(s, a[0], a[1], e1[0], e1[1]); line(s, b[0], b[1], e2[0], e2[1]);
  const t = (q: P, g0: number, tt: string) => { const g = -g0, auf: P = [Math.sin(g * RAD), -Math.cos(g * RAD)], m = add(q, auf, 6); text(s, m[0], m[1], tt, { fill: C.L, transform: `rotate(${g} ${m[0]} ${m[1]})` }); };
  t(pol(c, Ra + 38, w1 + 14), w1 + 14 - 180, `R${R}`); t(pol(c, ri + 38, w0 - 14), w0 - 14, `R${r}`);
  return s;
}

// ---------- Biegeteile entlang der neutralen Faser ----------
export type Teil = { g: number } | { r: number; w: number };
interface Bahn { mid: P[]; nor: P[]; teile: { von: number; bis: number; c?: P }[] }
/** Läuft in Werkstückmassen (y nach oben): g = gerade, r/w = Bogen (Radius der neutralen Faser, Winkel, + = links herum). */
function bahn(start: P, richtung: number, teile: Teil[]): Bahn {
  let [x, y] = start, h = richtung;
  const mid: P[] = [], nor: P[] = [], out: Bahn['teile'] = [];
  const setze = () => { mid.push([x, y]); nor.push([-Math.sin(h * RAD), Math.cos(h * RAD)]); };
  setze();
  for (const t of teile) {
    const von = mid.length - 1;
    if ('g' in t) { x += t.g * Math.cos(h * RAD); y += t.g * Math.sin(h * RAD); setze(); out.push({ von, bis: mid.length - 1 }); } else {
      const sg = Math.sign(t.w), c: P = [x - sg * t.r * Math.sin(h * RAD), y + sg * t.r * Math.cos(h * RAD)], n = Math.ceil(Math.abs(t.w) / 2);
      for (let i = 1; i <= n; i++) { const q = richtungNach(h, t.w, i / n); x = c[0] + sg * t.r * Math.sin(q * RAD); y = c[1] - sg * t.r * Math.cos(q * RAD); const hh = h; h = q; setze(); h = hh; }
      h += t.w;
      out.push({ von, bis: mid.length - 1, c });
    }
  }
  return { mid, nor, teile: out };
}
const richtungNach = (h: number, w: number, t: number) => h + w * t;
interface Bieg { k: number; X: (p: P) => P; L: P[]; R: P[]; M: P[]; nor: P[]; c: (i: number) => P; b: Bahn }
/** Zeichnet das Biegeteil in den Kasten. Danach kann mit X bemasst werden. */
function biegeteil(s: S, b: Bahn, dick: number, box: { x: number; y: number; w: number; h: number }, o: { fill?: string; kmax?: number; faser?: boolean } = {}): Bieg {
  const L0 = b.mid.map((p, i) => add(p, b.nor[i], dick / 2)), R0 = b.mid.map((p, i) => add(p, b.nor[i], -dick / 2)), all = [...L0, ...R0];
  const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const k = Math.min(box.w / (x1 - x0), box.h / (y1 - y0), o.kmax ?? 99);
  const dx = box.x + (box.w - k * (x1 - x0)) / 2, dy = box.y + (box.h - k * (y1 - y0)) / 2;
  const X = (p: P): P => [dx + (p[0] - x0) * k, dy + (y1 - p[1]) * k];
  const L = L0.map(X), R = R0.map(X), M = b.mid.map(X);
  poly(s, [...L, ...[...R].reverse()], o.fill ?? C.STAHL);
  const n = M.length - 1, r = (a: P, c: P): P => { const l = Math.hypot(a[0] - c[0], a[1] - c[1]); return add(a, [(a[0] - c[0]) / l, (a[1] - c[1]) / l], 10); };
  if (o.faser !== false) strichpunkt(s, [r(M[0], M[1]), ...M, r(M[n], M[n - 1])]);
  return { k, X, L, R, M, nor: b.nor, c: (i) => X(b.teile[i].c!), b };
}
const faserText = (s: S, zu: P, von: P, anker = 'start') => hinweis(s, zu, von, 'neutrale Faser', { fill: C.R }, anker);

/** Offener Ring. aussen: D bemasst, sonst Innendurchmesser d. */
export function ring(o: { dm: number; s: number; w: number; aussen: boolean; td: string; ts: string; tw: string }): S {
  const s = blatt(380, 'Gebogener Ring');
  // Öffnung symmetrisch unten: Start bei −90° + halbe Öffnung, Lauf gegen den Uhrzeigersinn
  const w0 = -90 + (360 - o.w) / 2, rm = o.dm / 2;
  const b = bahn([rm * Math.cos(w0 * RAD), rm * Math.sin(w0 * RAD)], w0 + 90, [{ r: rm, w: o.w }]);
  const D = o.dm + o.s, k = 250 / D, c: P = [290, 222], ri = (rm - o.s / 2) * k, ra = (rm + o.s / 2) * k;
  // Kasten so wählen, dass die Ringmitte auf c liegt
  const ys = b.mid.map((p, i) => p[1] - Math.abs(b.nor[i][1]) * o.s / 2), tief = Math.min(...ys, ...b.mid.map((p, i) => p[1] + b.nor[i][1] * o.s / 2));
  biegeteil(s, b, o.s, { x: c[0] - ra, y: c[1] - ra, w: 2 * ra, h: (D / 2 - tief) * k }, { kmax: k + 1e-9 });
  mittellinie(s, c[0] - ra - 12, c[1], c[0] + ra + 12, c[1]); mittellinie(s, c[0], c[1] - ra - 12, c[0], c[1] + 46);
  if (o.tw) {
    for (const w of [w0, w0 + o.w]) { const p = pol(c, ri - 3, w); line(s, c[0], c[1], p[0], p[1]); }
    winkelM(s, c, o.aussen ? 38 : 22, w0, w0 + o.w, o.tw, o.aussen ? 62 : 50, 115);
  }
  if (o.aussen) mass(s, [c[0] - ra, c[1]], [c[0] + ra, c[1]], -(ra + 38), o.td, { ha: -6, hb: -6 });
  else rund(s, c, ri, o.tw ? 12 : 35, o.td, 'd');
  const wd = o.aussen ? 20 : o.tw ? 38 : 8;
  dicke(s, pol(c, ri, wd), pol(c, ra, wd), o.ts, 40);
  faserText(s, pol(c, rm * k, -18), [c[0] + ra + 34, c[1] + 78]);
  return s;
}
/** Behälter von oben im Schnitt: Verstärkungsring aussen (links) und innen (rechts). */
export function behaelter(D: number, t: number, sr: number): S {
  const s = blatt(330, 'Behälterwand mit Ring aussen und innen'), k = 112 / (D / 2 + sr), A = schraff(s, 45), B = schraff(s, -45, '#f3e3b4');
  for (const [cx, aussen, n] of [[160, true, '①'], [478, false, '②']] as [number, boolean, string][]) {
    const c: P = [cx, 142], ra = (D / 2) * k, ri = (D / 2 - t) * k;
    if (aussen) { kr(s, c, ra + sr * k, B); kr(s, c, ra, A); kr(s, c, ri); } else { kr(s, c, ra, A); kr(s, c, ri, B); kr(s, c, ri - sr * k); }
    const rm = aussen ? ra + (sr * k) / 2 : ri - (sr * k) / 2;
    s.append(el('circle', { cx, cy: 142, r: rm, fill: 'none', stroke: C.R, 'stroke-width': 1.8, 'stroke-dasharray': sp(2 * Math.PI * rm, { d: 1.8, zu: true }) }));
    mittellinie(s, cx - 124, 142, cx + 124, 142); mittellinie(s, cx, 18, cx, 266);
    text(s, cx, 306, n, { 'font-size': 30 });
  }
  hinweis(s, pol([160, 142], (D / 2 + sr / 2) * k, 35), [292, 34], 'Ring', {}, 'start');
  hinweis(s, pol([160, 142], (D / 2 - t / 2) * k, -35), [290, 262], 'Wand', {}, 'start');
  return s;
}
/** U-Bügel: zwei Schenkel und ein Halbkreis. */
export function buegel(o: { r: number; s: number; g: number; tr: string; ts: string; th: string }): S {
  const s = blatt(400, 'Bügel aus Rundstahl'), rm = o.r + o.s / 2;
  const q = biegeteil(s, bahn([rm, 0], 90, [{ g: o.g }, { r: rm, w: 180 }, { g: o.g }]), o.s, { x: 150, y: 34, w: 270, h: 290 });
  const c = q.c(1), n = q.M.length - 1, xr = Math.max(q.L[0][0], q.R[0][0]), yu = q.M[0][1], yo = c[1] - (rm + o.s / 2) * q.k;
  mittellinie(s, c[0] - (rm + o.s / 2) * q.k - 12, c[1], c[0] + (rm + o.s / 2) * q.k + 12, c[1]); mittellinie(s, c[0], yo - 12, c[0], yu);
  rund(s, c, o.r * q.k, 130, o.tr, 'r');
  mass(s, [xr, yu], [xr, yo], 56, o.th, { hb: -(rm + o.s / 2) * q.k + 4 });
  dicke(s, [q.R[n][0] < q.L[n][0] ? q.L[n][0] : q.R[n][0], yu - 34], [q.R[n][0] < q.L[n][0] ? q.R[n][0] : q.L[n][0], yu - 34], o.ts, 34);
  faserText(s, q.M[Math.round(n * 0.62)], [c[0] - 90, 22], 'end');
  return s;
}
/** Haken: gerader Schaft, Bogen mit Biegewinkel w, gerades Ende. */
export function haken(o: { r: number; s: number; w: number; g1: number; g2: number; t1: string; t2: string; tr: string; ts: string; tw: string }): S {
  const s = blatt(400, 'Haken aus Rundstahl'), rm = o.r + o.s / 2;
  const q = biegeteil(s, bahn([0, 0], 90, [{ g: o.g1 }, { r: rm, w: -o.w }, { g: o.g2 }]), o.s, { x: 130, y: 60, w: 370, h: 300 });
  const c = q.c(1), n = q.M.length - 1, m = q.b.teile[1], wE = 180 - o.w;
  const links = (i: number): P => q.L[i]; // Aussenseite
  mittellinie(s, c[0] - (rm + o.s) * q.k - 8, c[1], c[0] + 26, c[1]);
  { const e = pol(c, (rm + o.s) * q.k + 8, wE); mittellinie(s, c[0], c[1], e[0], e[1]); }
  rund(s, c, o.r * q.k, 180 - o.w * 0.2, o.tr, 'r');
  winkelM(s, c, 24, wE, 180, o.tw, 47, wE + o.w * 0.3);
  mass(s, [links(0)[0], links(0)[1]], links(m.von), -48, o.t1);
  mass(s, links(m.bis), links(n), -44, o.t2);
  const h = (q.M[0][1] + c[1]) / 2 + 20;
  dicke(s, [q.L[0][0], h], [q.R[0][0], h], o.ts, 40);
  faserText(s, q.M[Math.round(m.von + (m.bis - m.von) * 0.3)], [q.M[m.von][0] + 4, 30], 'end');
  return s;
}
/** Blechwinkel 90° im Schnitt. */
export function blechwinkel(o: { l1: number; l2: number; r: number; s: number }): S {
  const s = blatt(380, 'Blechwinkel im Schnitt'), rm = o.r + o.s / 2, g1 = o.l1 - o.r - o.s, g2 = o.l2 - o.r - o.s;
  const q = biegeteil(s, bahn([0, 0], -90, [{ g: g1 }, { r: rm, w: 90 }, { g: g2 }]), o.s, { x: 150, y: 34, w: 360, h: 250 }, { fill: schraff(s, 45), kmax: 14, faser: false });
  const c = q.c(1), n = q.M.length - 1, xl = q.R[0][0], yo = q.R[0][1], yu = q.R[n][1], xr = q.R[n][0];
  mass(s, [xl, yu], [xl, yo], -44, `l_1 = ${o.l1}`);
  mass(s, [xl, yu], [xr, yu], 44, `l_2 = ${o.l2}`);
  const a = pol(c, o.r * q.k, 225), e: P = [c[0] + 60, c[1] - 60];
  line(s, e[0], e[1], a[0], a[1], { 'marker-end': ref(s, 'D') });
  text(s, e[0] + 5, e[1] + 4, `R${String(o.r).replace('.', ',')}`, { fill: C.L, 'text-anchor': 'start' });
  dicke(s, [xr - 40, yu], [xr - 40, yu - o.s * q.k], `s = ${String(o.s).replace('.', ',')}`, 34);
  return s;
}
/** Druckfeder von der Seite. i = federnde Windungen, dazu je eine anliegende Endwindung. */
export function feder(o: { D: number; d: number; i: number; tD: string; td: string }): S {
  const s = blatt(330, 'Druckfeder'), Dm = o.D - o.d, st = o.d * 2.7, len = o.i * st + 2 * o.d + o.d, k = Math.min(430 / len, 170 / o.D), n = o.i + 2;
  const c: P = [320 - (len * k) / 2 + 10, 178], z = (t: number) => (t < 1 ? t * o.d : t > n - 1 ? o.d + o.i * st + (t - (n - 1)) * o.d : o.d + (t - 1) * st);
  const ort = (t: number): P => [c[0] + (z(t) + o.d / 2) * k, c[1] - (Dm / 2) * k * Math.cos(t * 2 * Math.PI)];
  const dr = o.d * k;
  const halb = (vorn: boolean) => {
    for (let h = 0; h < n * 2; h++) {
      if ((h % 2 === 0) !== vorn) continue;
      const a = h / 2, b = Math.min(n, (h + 1) / 2), p = Array.from({ length: 19 }, (_, j) => ort(a + ((b - a) * j) / 18));
      zug(s, p, { 'stroke-width': dr + 1.6, 'stroke-linecap': 'round' });
      zug(s, p, { 'stroke-width': Math.max(1, dr - 1.6), 'stroke-linecap': 'round', stroke: vorn ? C.STAHL : '#7f9bb8' });
    }
  };
  halb(false); halb(true);
  mittellinie(s, c[0] - 16, c[1], c[0] + len * k + 16, c[1]);
  const xl = c[0] + (o.d / 2) * k, ya = c[1] - (o.D / 2) * k, yb = c[1] + (o.D / 2) * k;
  mass(s, [xl, yb], [xl, ya], -62, o.tD, { ha: -6, hb: -6 });
  // Drahtdurchmesser an einer federnden Windung oben
  const w = ort(Math.floor(n / 2) + 1);
  dicke(s, [w[0], w[1] + dr / 2], [w[0], w[1] - dr / 2], o.td, 26);
  const xa = c[0] + (o.d * 1.5) * k, xb = c[0] + (o.d * 1.5 + o.i * st) * k;
  mass(s, [xa, yb], [xb, yb], 46, `i = ${String(o.i).replace('.', ',')}`);
  return s;
}

// Bausteine für die Abwechslungs-Bilder der Geometrie-Kapitel (Längen, Flächen, Volumen, Pythagoras, Winkelfunktionen)
export { FS, HELL, HOF, add, bogen, dicke, hinweis, kr, mass, pol, poly, re, rund, schraff, text, winkelM, zug };
