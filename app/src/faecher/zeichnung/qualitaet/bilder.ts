// Bilder zum Kapitel Qualitätsmanagement: eigene Diagramme (Regelkarte, Pareto, Histogramm, Ishikawa,
// Fähigkeit, Normalverteilung, Fehlersammelkarte, Leittabelle, Zehnerregel, Prüfplan).
// Farben: Messwerte und Längen blau, Eingriffsgrenzen und Toleranzgrenzen magenta, Warngrenzen orange,
// Mittellinie grün, Resultat violett. Schrift mindestens 17 (am Handy ≥ 9 px).
import { C, LB, blatt, el, line, txt, strichpunkt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';
import { AQL, EG, LEITTABELLE, LOSE, WG } from './rechnen';

type S = SVGSVGElement;
type O = Record<string, string | number>;
const FS = 18;
const HELL = '#eef3f9';
const t = (s: S, x: number, y: number, w: string, o: O = {}) => txt(s, x, y, w, { 'font-size': FS, ...o });
const rect = (s: S, x: number, y: number, w: number, h: number, o: O = {}) =>
  s.append(el('rect', { x: x.toFixed(1), y: y.toFixed(1), width: Math.max(0, w).toFixed(1), height: Math.max(0, h).toFixed(1), fill: '#fff', stroke: C.INK, 'stroke-width': LB.schmal, ...o }));
const pfad = (s: S, d: string, o: O = {}) => s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': LB.breit, ...o }));
const STRICH = '9 5';

/** Waagrechter Massbalken mit Pfeilen an beiden Enden und Text darüber. */
function spanne(s: S, x1: number, x2: number, y: number, w: string, farbe: string = C.L, o: O = {}) {
  const a = 7;
  line(s, x1, y, x2, y, { stroke: farbe, 'stroke-width': 2 });
  pfad(s, `M${x1 + a},${y - a / 1.6}L${x1},${y}L${x1 + a},${y + a / 1.6}`, { stroke: farbe, 'stroke-width': 2 });
  pfad(s, `M${x2 - a},${y - a / 1.6}L${x2},${y}L${x2 - a},${y + a / 1.6}`, { stroke: farbe, 'stroke-width': 2 });
  // Text breiter als die Spanne: daneben schreiben, sonst liegt er auf den Grenzlinien
  const b = w.length * 9.6, eng = x2 - x1 < b, rechts = x2 + 10 + b <= 636, daneben = eng && (rechts || x1 - 10 - b >= 4);
  t(s, daneben ? (rechts ? x2 + 10 + b / 2 : x1 - 10 - b / 2) : (x1 + x2) / 2, daneben ? y + 6 : y - 7, w, { 'text-anchor': 'middle', fill: farbe, 'font-weight': 600, 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 4, ...o });
}

// ---------- Qualitätsregelkarte ----------
export interface RegelOpt {
  /** Werte in Vielfachen von s um die Mittellinie (0). */
  werte: number[];
  /** Beschriftung der Linien: Kurzzeichen, Buchstaben A–C (Frage) oder keine. */
  namen?: 'kurz' | 'buchstaben';
  /** Linien ± s zeigen (für Middle Third). */
  sLinien?: boolean;
  /** Spur, z. B. «x̄-Spur». */
  spur?: string;
  /** Punkt hervorheben (Index). */
  hervor?: number;
  /** Warngrenzen zeichnen (Standard ja). */
  warn?: boolean;
}
export function regelkarte(o: RegelOpt): S {
  const s = blatt(380, 'Qualitätsregelkarte');
  const X0 = 96, X1 = 548, Y0 = 34, Y1 = 316, lim = 3.3;
  const y = (v: number) => Y0 + ((lim - v) / (2 * lim)) * (Y1 - Y0);
  const n = o.werte.length, dx = (X1 - X0 - 20) / Math.max(1, n - 1), x = (i: number) => X0 + 10 + i * dx;
  rect(s, X0, Y0, X1 - X0, Y1 - Y0, { fill: '#fbfcfe', stroke: C.GRAU });
  const buch = o.namen === 'buchstaben';
  const lab = (yy: number, w: string, links: boolean, farbe: string) =>
    t(s, links ? X0 - 8 : X1 + 8, yy + 6, w, { 'text-anchor': links ? 'end' : 'start', fill: farbe, 'font-weight': 600 });
  if (o.sLinien) {
    s.append(el('rect', { x: X0, y: y(1), width: X1 - X0, height: y(-1) - y(1), fill: '#e6f4ea' }));
    for (const v of [1, -1]) { line(s, X0, y(v), X1, y(v), { stroke: C.M, 'stroke-dasharray': '3 4' }); lab(y(v), v > 0 ? '+s' : '−s', false, C.M); }
  }
  line(s, X0, y(0), X1, y(0), { stroke: C.M, 'stroke-width': 2, 'stroke-dasharray': strichpunkt(Math.abs(X1 - X0), { d: 2 }) });
  lab(y(0), buch ? 'B' : 'M', true, C.M);
  if (o.warn !== false) for (const v of [WG, -WG]) {
    line(s, X0, y(v), X1, y(v), { stroke: C.V, 'stroke-width': 2, 'stroke-dasharray': STRICH });
    lab(y(v), buch ? (v > 0 ? 'C' : '') : v > 0 ? 'OWG' : 'UWG', false, C.V);
  }
  for (const v of [EG, -EG]) {
    line(s, X0, y(v), X1, y(v), { stroke: C.F, 'stroke-width': 3.5 });
    lab(y(v), buch ? (v > 0 ? 'A' : '') : v > 0 ? 'OEG' : 'UEG', true, C.F);
  }
  const pts = o.werte.map((v, i) => `${x(i).toFixed(1)},${y(Math.max(-lim + 0.1, Math.min(lim - 0.1, v))).toFixed(1)}`).join(' ');
  s.append(el('polyline', { points: pts, fill: 'none', stroke: C.L, 'stroke-width': 2 }));
  o.werte.forEach((v, i) => {
    const vv = Math.max(-lim + 0.1, Math.min(lim - 0.1, v));
    const aus = Math.abs(v) > EG, h = o.hervor === i;
    s.append(el('circle', { cx: x(i).toFixed(1), cy: y(vv).toFixed(1), r: h ? 8 : 5.5, fill: h ? C.R : aus ? C.F : C.L, stroke: '#fff', 'stroke-width': 1.5 }));
  });
  for (let i = 0; i < n; i += n > 12 ? 4 : 1) t(s, x(i), Y1 + 24, String(i + 1), { 'text-anchor': 'middle', fill: C.GRAU });
  t(s, X1, Y1 + 50, 'Stichprobe Nr.', { 'text-anchor': 'end', fill: C.GRAU });
  t(s, X0, Y1 + 50, o.spur ?? 'x̄-Spur', { fill: C.GRAU, 'font-weight': 600 });
  return s;
}

// ---------- Pareto-Diagramm ----------
export interface ParetoOpt {
  /** Fehler, schon nach Häufigkeit sortiert. */
  rows: { k: string; n: number }[];
  /** Summenlinie in % zeigen. */
  summe?: boolean;
  /** Balken hervorheben (Index). */
  hervor?: number[];
}
export function pareto(o: ParetoOpt): S {
  const s = blatt(360, 'Pareto-Diagramm');
  const X0 = 70, X1 = 560, Y0 = 40, Y1 = 290;
  const ges = o.rows.reduce((a, r) => a + r.n, 0), max = Math.max(...o.rows.map((r) => r.n));
  const top = Math.ceil((o.summe ? ges : max * 1.15) / 5) * 5;
  const y = (v: number) => Y1 - (v / top) * (Y1 - Y0);
  const bw = (X1 - X0) / o.rows.length;
  line(s, X0, Y0 - 10, X0, Y1, { 'stroke-width': 2 });
  line(s, X0, Y1, X1, Y1, { 'stroke-width': 2 });
  t(s, X0 - 8, y(0) + 6, '0', { 'text-anchor': 'end', fill: C.GRAU });
  t(s, X0 - 8, y(top) + 6, String(top), { 'text-anchor': 'end', fill: C.GRAU });
  t(s, X0 + 6, Y0 - 16, 'Anzahl', { fill: C.GRAU });
  o.rows.forEach((r, i) => {
    const x = X0 + i * bw + 8, h = o.hervor?.includes(i);
    rect(s, x, y(r.n), bw - 16, Y1 - y(r.n), { fill: h ? '#d9c9f2' : C.STAHL, stroke: h ? C.R : C.STAHLRAND, 'stroke-width': 1.5 });
    t(s, x + (bw - 16) / 2, y(r.n) - 8, String(r.n), { 'text-anchor': 'middle', 'font-weight': 600 });
    t(s, x + (bw - 16) / 2, Y1 + 26, r.k, { 'text-anchor': 'middle', 'font-weight': 600 });
  });
  if (o.summe) {
    line(s, X1, Y0 - 10, X1, Y1, { stroke: C.R, 'stroke-width': 2 });
    for (const p of [50, 100]) {
      const yy = Y1 - (p / 100) * (Y1 - Y0) * (ges / top);
      line(s, X1, yy, X1 + 6, yy, { stroke: C.R, 'stroke-width': 2 });
      t(s, X1 + 10, yy + 6, `${p} %`, { fill: C.R });
    }
    let kum = 0;
    const pts = o.rows.map((r, i) => { kum += r.n; return [X0 + (i + 1) * bw, y(kum)] as [number, number]; });
    s.append(el('polyline', { points: [[X0, Y1], ...pts].map((p) => p.join(',')).join(' '), fill: 'none', stroke: C.R, 'stroke-width': 2.5 }));
    pts.forEach(([px, py]) => s.append(el('circle', { cx: px, cy: py, r: 5, fill: C.R })));
  }
  t(s, X0, Y1 + 56, 'Fehlerart, nach Häufigkeit geordnet', { fill: C.GRAU });
  return s;
}

// ---------- Histogramm mit Toleranzgrenzen ----------
export interface HistoOpt {
  /** Klassengrenzen (k + 1 Werte) und Häufigkeiten (k Werte). */
  grenzen: number[];
  n: number[];
  ugw?: number;
  ogw?: number;
  einheit: string;
  /** Nachkommastellen der Achsenbeschriftung. */
  d?: number;
  /** Glockenkurve über die Balkenmitten. */
  kurve?: boolean;
}
export function histogramm(o: HistoOpt): S {
  const s = blatt(360, 'Histogramm');
  const X0 = 60, X1 = 600, Y0 = 50, Y1 = 286;
  const lo = Math.min(o.grenzen[0], o.ugw ?? Infinity), hi = Math.max(o.grenzen[o.grenzen.length - 1], o.ogw ?? -Infinity);
  const pad = (hi - lo) * 0.06;
  const x = (v: number) => X0 + ((v - lo + pad) / (hi - lo + 2 * pad)) * (X1 - X0);
  const max = Math.max(...o.n), y = (v: number) => Y1 - (v / (max * 1.12)) * (Y1 - Y0);
  line(s, X0, Y1, X1, Y1, { 'stroke-width': 2 });
  o.n.forEach((c, i) => { if (c > 0) rect(s, x(o.grenzen[i]), y(c), x(o.grenzen[i + 1]) - x(o.grenzen[i]), Y1 - y(c), { fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }); });
  if (o.kurve) {
    const pts = o.n.map((c, i) => `${((x(o.grenzen[i]) + x(o.grenzen[i + 1])) / 2).toFixed(1)},${y(c).toFixed(1)}`).join(' ');
    s.append(el('polyline', { points: pts, fill: 'none', stroke: C.R, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }));
  }
  // Achse: nur jede zweite Grenze, wenn eng
  const schritt = o.grenzen.length > 8 ? 2 : 1, d = o.d ?? 2;
  o.grenzen.forEach((g, i) => {
    line(s, x(g), Y1, x(g), Y1 + 6, { 'stroke-width': 1.5 });
    if (i % schritt === 0) t(s, x(g), Y1 + 26, fmt(g, d), { 'text-anchor': 'middle', 'font-size': 17, fill: C.GRAU });
  });
  for (const [g, w] of [[o.ugw, 'UGW'], [o.ogw, 'OGW']] as [number | undefined, string][]) {
    if (g === undefined) continue;
    line(s, x(g), Y0 - 22, x(g), Y1 + 8, { stroke: C.F, 'stroke-width': 3, 'stroke-dasharray': STRICH });
    t(s, x(g) + (w === 'UGW' ? 6 : -6), Y0 - 8, w, { 'text-anchor': w === 'UGW' ? 'start' : 'end', fill: C.F, 'font-weight': 600 });
  }
  if (o.ugw !== undefined && o.ogw !== undefined) {
    const m = (o.ugw + o.ogw) / 2;
    line(s, x(m), Y0 - 22, x(m), Y1, { stroke: C.M, 'stroke-width': 1.5, 'stroke-dasharray': strichpunkt(Math.abs(Y1 - Y0 + 22), { d: 1.5 }) });
    t(s, x(m) + 6, Y0 - 8, 'M', { fill: C.M, 'font-weight': 600 });
  }
  // Anzahl zuletzt und mit Hof: Glockenkurve und Mittellinie laufen nicht durch die Zahl
  o.n.forEach((c, i) => { if (c > 0) t(s, (x(o.grenzen[i]) + x(o.grenzen[i + 1])) / 2, y(c) - 8, String(c), { 'text-anchor': 'middle', 'font-size': 17, 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 5 }); });
  t(s, X1, Y1 + 58, `Messwert in ${o.einheit}`, { 'text-anchor': 'end', fill: C.GRAU });
  t(s, X0, Y1 + 58, 'Höhe = Anzahl Teile', { fill: C.GRAU });
  return s;
}

// ---------- Ursache-Wirkungs-Diagramm (Ishikawa) ----------
export interface IshiOpt {
  wirkung: [string, string];
  /** Hauptäste: Name und bis zu 2 Ursachen. Oben 3, unten der Rest. */
  aeste: { name: string; u: string[] }[];
}
export function ishikawa(o: IshiOpt): S {
  const s = blatt(440, 'Ursache-Wirkungs-Diagramm');
  const Y = 230, XK = 470;
  line(s, 16, Y, XK, Y, { 'stroke-width': 4 });
  pfad(s, `M${XK - 14},${Y - 9}L${XK},${Y}L${XK - 14},${Y + 9}`, { 'stroke-width': 4 });
  rect(s, XK + 6, Y - 46, 152, 92, { fill: '#fdecef', stroke: C.F, 'stroke-width': 2, rx: 6 });
  t(s, XK + 82, Y - 8, o.wirkung[0], { 'text-anchor': 'middle', 'font-weight': 700, fill: C.F });
  t(s, XK + 82, Y + 18, o.wirkung[1], { 'text-anchor': 'middle', 'font-weight': 700, fill: C.F });
  const oben = o.aeste.slice(0, 3), unten = o.aeste.slice(3);
  const ast = (a: { name: string; u: string[] }, i: number, n: number, up: boolean) => {
    const x0 = (n === 2 ? [140, 320] : n === 1 ? [240] : [88, 243, 398])[i];
    const n2 = Math.min(2, a.u.length), yA = up ? 60 + n2 * 26 : Y + 116;
    line(s, x0, yA, x0 + 60, Y, { 'stroke-width': 2.5, stroke: C.L });
    t(s, x0, up ? 40 : yA + 26, a.name, { 'text-anchor': 'middle', 'font-weight': 700, fill: C.L });
    a.u.slice(0, 2).forEach((u, j) => t(s, x0, (up ? 40 : yA + 26) + 26 * (j + 1), u, { 'text-anchor': 'middle', 'font-size': 17, fill: C.INK }));
  };
  oben.forEach((a, i) => ast(a, i, oben.length, true));
  unten.forEach((a, i) => ast(a, i, unten.length, false));
  return s;
}

// ---------- Fähigkeit: Verteilung im Toleranzfeld ----------
export interface FaehigOpt {
  ugw: number;
  ogw: number;
  x: number;
  s: number;
  einheit: string;
  d?: number;
  /** Was eingezeichnet wird. */
  zeige?: { T?: boolean; dkrit?: boolean; sechs?: boolean };
  /** Beschriftungen ohne Zahlen (Kurzzeichen). */
  ohneZahlen?: boolean;
}
export function faehigkeit(o: FaehigOpt): S {
  const s = blatt(380, 'Fähigkeit');
  const X0 = 30, X1 = 610, Y0 = 70, Y1 = 270;
  const lo = Math.min(o.ugw, o.x - 3.6 * o.s), hi = Math.max(o.ogw, o.x + 3.6 * o.s), pad = (hi - lo) * 0.08;
  const x = (v: number) => X0 + ((v - lo + pad) / (hi - lo + 2 * pad)) * (X1 - X0);
  const d = o.d ?? 3, z = o.zeige ?? { T: true, dkrit: true, sechs: true };
  const g = (v: number) => Math.exp(-0.5 * ((v - o.x) / o.s) ** 2);
  const pts: string[] = [];
  for (let i = 0; i <= 120; i++) { const v = o.x - 3.6 * o.s + (7.2 * o.s * i) / 120; pts.push(`${x(v).toFixed(1)},${(Y1 - g(v) * (Y1 - Y0 - 30)).toFixed(1)}`); }
  s.append(el('polygon', { points: `${x(o.x - 3.6 * o.s).toFixed(1)},${Y1} ${pts.join(' ')} ${x(o.x + 3.6 * o.s).toFixed(1)},${Y1}`, fill: '#dbe8f7', stroke: C.L, 'stroke-width': 2.5 }));
  line(s, X0, Y1, X1, Y1, { 'stroke-width': 2 });
  for (const [v, w] of [[o.ugw, 'UGW'], [o.ogw, 'OGW']] as [number, string][]) {
    line(s, x(v), Y0 - 40, x(v), Y1 + 60, { stroke: C.F, 'stroke-width': 3 });
    t(s, x(v), Y0 - 46, w, { 'text-anchor': 'middle', fill: C.F, 'font-weight': 700 });
  }
  line(s, x(o.x), Y0 - 6, x(o.x), Y1 + 4, { stroke: C.L, 'stroke-width': 1.5, 'stroke-dasharray': strichpunkt(Math.abs(Y1 + 4 - (Y0 - 6)), { d: 1.5 }) });
  if (z.dkrit) line(s, x(o.x), Y1 + 34, x(o.x), Y1 + 60, { stroke: C.L, 'stroke-width': 1.5 });
  t(s, x(o.x) + 6, Y0 + 8, 'x̄', { fill: C.L, 'font-weight': 700, 'font-size': 20 });
  const zahl = (v: number) => `${fmt(v, d)} ${o.einheit}`;
  if (z.T) spanne(s, x(o.ugw), x(o.ogw), Y0 - 16, o.ohneZahlen ? 'T' : `T = ${zahl(o.ogw - o.ugw)}`, C.L);
  if (z.sechs) spanne(s, x(o.x - 3 * o.s), x(o.x + 3 * o.s), Y1 + 26, o.ohneZahlen ? '6 · s' : `6 · s = ${zahl(6 * o.s)}`, C.L, { 'font-size': 17 });
  if (z.dkrit) {
    const oben = o.ogw - o.x < o.x - o.ugw, ziel = oben ? o.ogw : o.ugw;
    spanne(s, Math.min(x(o.x), x(ziel)), Math.max(x(o.x), x(ziel)), Y1 + 54, o.ohneZahlen ? 'Δkrit' : `Δkrit = ${zahl(Math.abs(ziel - o.x))}`, C.R, { 'font-size': 17 });
  }
  return s;
}

// ---------- Normalverteilung ----------
export function normalverteilung(zahlen = true): S {
  const s = blatt(400, 'Normalverteilung');
  const X0 = 40, X1 = 600, Y0 = 40, Y1 = 230, xm = (X0 + X1) / 2, sp = (X1 - X0) / 8;
  const x = (u: number) => xm + u * sp;
  const g = (u: number) => Math.exp(-0.5 * u * u);
  const kurve = (a: number, b: number) => { const p: string[] = []; for (let i = 0; i <= 60; i++) { const u = a + ((b - a) * i) / 60; p.push(`${x(u).toFixed(1)},${(Y1 - g(u) * (Y1 - Y0)).toFixed(1)}`); } return p.join(' '); };
  for (const [k, f] of [[3, '#eef3f9'], [2, '#dbe8f7'], [1, '#bcd5f0']] as [number, string][]) s.append(el('polygon', { points: `${x(-k)},${Y1} ${kurve(-k, k)} ${x(k)},${Y1}`, fill: f }));
  s.append(el('polyline', { points: kurve(-3.8, 3.8), fill: 'none', stroke: C.L, 'stroke-width': 2.5 }));
  line(s, X0, Y1, X1, Y1, { 'stroke-width': 2 });
  for (let k = -3; k <= 3; k++) {
    line(s, x(k), Y1, x(k), Y1 + 6, { 'stroke-width': 1.5 });
    t(s, x(k), Y1 + 26, k === 0 ? 'x̄' : `${k > 0 ? '+' : '−'}${Math.abs(k)}s`, { 'text-anchor': 'middle', fill: k === 0 ? C.L : C.GRAU, 'font-weight': k === 0 ? 700 : 400 });
  }
  line(s, x(0), Y0 - 10, x(0), Y1, { stroke: C.L, 'stroke-dasharray': strichpunkt(Math.abs(Y1 - (Y0 - 10))) });
  spanne(s, x(-1), x(1), Y1 + 64, zahlen ? '68,27 %' : '± 1 s');
  spanne(s, x(-2), x(2), Y1 + 100, zahlen ? '95,45 %' : '± 2 s');
  spanne(s, x(-3), x(3), Y1 + 136, zahlen ? '99,73 %' : '± 3 s');
  return s;
}

// ---------- Fehlersammelkarte ----------
export interface KarteOpt {
  /** Fehlerart (Kurzname) und Anzahl je Stichprobe. */
  arten: { k: string; name: string; n: number[] }[];
  /** Stichprobenumfang. */
  n: number;
}
function zaehlstriche(s: S, x0: number, y0: number, n: number) {
  for (let i = 0; i < n; i++) {
    const g = Math.floor(i / 5), j = i % 5, x = x0 + g * 26 + j * 5;
    if (j < 4) line(s, x, y0 - 13, x, y0 + 5, { 'stroke-width': 1.8 });
    else line(s, x0 + g * 26 - 3, y0 + 2, x0 + g * 26 + 18, y0 - 10, { 'stroke-width': 1.8 });
  }
}
export function fehlersammelkarte(o: KarteOpt): S {
  const m = o.arten[0].n.length, hz = 42, h = 110 + (o.arten.length + 1) * hz;
  const s = blatt(h, 'Fehlersammelkarte');
  const X0 = 14, wK = 46, wN = 150, wSum = 56, wS = Math.min(52, (626 - X0 - wK - wN - wSum) / m);
  const xs = [X0, X0 + wK, X0 + wK + wN];
  const xSum = xs[2] + m * wS, X1 = xSum + wSum;
  t(s, X0, 30, `Stichprobenumfang n = ${o.n} Teile · ${m} Stichproben`, { 'font-weight': 600 });
  const Y0 = 48;
  rect(s, X0, Y0, X1 - X0, (o.arten.length + 2) * hz, { 'stroke-width': 1.5 });
  const kopf = ['Nr.', 'Fehlerart', ...Array.from({ length: m }, (_, i) => `${i + 1}`), 'Σ'];
  const xk = [xs[0], xs[1], ...Array.from({ length: m }, (_, i) => xs[2] + i * wS), xSum];
  const wk = [wK, wN, ...Array(m).fill(wS), wSum];
  s.append(el('rect', { x: X0, y: Y0, width: X1 - X0, height: hz, fill: HELL }));
  kopf.forEach((w, i) => t(s, xk[i] + wk[i] / 2, Y0 + 27, w, { 'text-anchor': 'middle', 'font-weight': 700 }));
  xk.slice(1).forEach((x) => line(s, x, Y0, x, Y0 + (o.arten.length + 2) * hz));
  o.arten.forEach((a, r) => {
    const yy = Y0 + (r + 1) * hz;
    line(s, X0, yy, X1, yy);
    t(s, xk[0] + wK / 2, yy + 27, a.k, { 'text-anchor': 'middle', 'font-weight': 600 });
    t(s, xk[1] + 6, yy + 27, a.name, { 'font-size': 17 });
    a.n.forEach((c, j) => { if (c > 0) zaehlstriche(s, xk[2 + j] + 8, yy + 26, c); });
    t(s, xSum + wSum / 2, yy + 27, String(a.n.reduce((p, c) => p + c, 0)), { 'text-anchor': 'middle', 'font-weight': 700 });
  });
  const yS = Y0 + (o.arten.length + 1) * hz;
  line(s, X0, yS, X1, yS, { 'stroke-width': 1.5 });
  t(s, xk[1] + 6, yS + 27, 'je Stichprobe', { 'font-size': 17 });
  for (let j = 0; j < m; j++) t(s, xk[2 + j] + wS / 2, yS + 27, String(o.arten.reduce((p, a) => p + a.n[j], 0)), { 'text-anchor': 'middle' });
  t(s, xSum + wSum / 2, yS + 27, String(o.arten.reduce((p, a) => p + a.n.reduce((q, c) => q + c, 0), 0)), { 'text-anchor': 'middle', 'font-weight': 700, fill: C.R });
  return s;
}

// ---------- Leittabelle AQL (Auszug) ----------
export interface AqlOpt {
  /** Zeilen (Index in LOSE) und Spalten (Index in AQL). */
  zeilen: number[];
  spalten: number[];
  /** Feld hervorheben [Zeile, Spalte] (Indizes in LOSE/AQL). */
  mark?: [number, number];
}
export function aqlTabelle(o: AqlOpt): S {
  const hz = 40, h = 112 + (o.zeilen.length + 1) * hz;
  const s = blatt(h, 'Leittabelle AQL');
  const X0 = 14, wL = 150, wA = Math.min(94, (612 - wL) / o.spalten.length), X1 = X0 + wL + wA * o.spalten.length, Y0 = 44;
  t(s, X0, 28, 'Leittabelle, normale Prüfung (Auszug)', { 'font-weight': 600 });
  s.append(el('rect', { x: X0, y: Y0, width: X1 - X0, height: hz, fill: HELL }));
  t(s, X0 + 8, Y0 + 27, 'Losgrösse', { 'font-weight': 700 });
  o.spalten.forEach((c, i) => t(s, X0 + wL + (i + 0.5) * wA, Y0 + 27, fmt(AQL[c], 3), { 'text-anchor': 'middle', 'font-weight': 700 }));
  o.zeilen.forEach((z, r) => {
    const yy = Y0 + (r + 1) * hz;
    line(s, X0, yy, X1, yy);
    const [a, b] = LOSE[z];
    t(s, X0 + 8, yy + 27, `${a} … ${b}`);
    o.spalten.forEach((c, i) => {
      const p = LEITTABELLE[z][c], xm = X0 + wL + (i + 0.5) * wA, mk = o.mark && o.mark[0] === z && o.mark[1] === c;
      if (mk) s.append(el('rect', { x: xm - wA / 2 + 2, y: yy + 2, width: wA - 4, height: hz - 4, fill: '#d9c9f2', rx: 4 }));
      t(s, xm, yy + 27, p ? `${p[0]} | ${p[1]}` : '↓', { 'text-anchor': 'middle', fill: p ? C.INK : C.GRAU, 'font-weight': mk ? 700 : 400 });
    });
  });
  rect(s, X0, Y0, X1 - X0, (o.zeilen.length + 1) * hz, { fill: 'none', 'stroke-width': 1.5 });
  line(s, X0 + wL, Y0, X0 + wL, Y0 + (o.zeilen.length + 1) * hz);
  const yu = Y0 + (o.zeilen.length + 1) * hz;
  t(s, X0, yu + 26, 'AQL oben · Feld: n | Ac', { fill: C.GRAU });
  t(s, X0, yu + 48, 'n = Stichprobe, Ac = Annahmezahl, ↓ = Feld darunter', { fill: C.GRAU, 'font-size': 17 });
  return s;
}

// ---------- Zehnerregel ----------
export function zehnerregel(stufen = ['Entwicklung', 'Fertigung', 'Endprüfung', 'beim Kunden'], k0 = 1, zahlen = true): S {
  const s = blatt(360, 'Zehnerregel der Fehlerkosten');
  const X0 = 30, Y1 = 280, bw = 122, hs = 56, gap = 32;
  stufen.forEach((w, i) => {
    const x = X0 + i * (bw + gap), h = 40 + i * hs;
    rect(s, x, Y1 - h, bw, h, { fill: i === stufen.length - 1 ? '#fdecef' : C.STAHL, stroke: i === stufen.length - 1 ? C.F : C.STAHLRAND, 'stroke-width': 1.5 });
    t(s, x + bw / 2, Y1 - h - 10, zahlen || i === 0 ? `${fmt(k0 * 10 ** i, 0)} CHF` : '?', { 'text-anchor': 'middle', 'font-weight': 700, fill: C.V });
    t(s, x + bw / 2, Y1 + 26, w, { 'text-anchor': 'middle', 'font-size': 17 });
    if (i > 0) t(s, x - gap / 2, Y1 - (40 + (i - 1) * hs) - 10, '×10', { 'text-anchor': 'middle', fill: C.GRAU, 'font-size': 17, 'font-weight': 600 });
  });
  line(s, X0 - 10, Y1, X0 + stufen.length * (bw + gap) - gap + 10, Y1, { 'stroke-width': 2 });
  t(s, X0 - 10, Y1 + 60, 'Fehler entdeckt in der Stufe …', { fill: C.GRAU });
  return s;
}

// ---------- Prüfplan (Auszug) ----------
export interface PlanZeile { merkmal: string; mittel: string; n: string; methode: string; zeit: string }
export function pruefplan(zeilen: PlanZeile[], titel = 'Prüfplan Buchse'): S {
  const hz = 40, h = 70 + (zeilen.length + 1) * hz;
  const s = blatt(h, titel);
  const w = [150, 150, 50, 92, 170], X0 = 14, Y0 = 44;
  const xs = w.reduce<number[]>((a, v, i) => [...a, (a[i] ?? X0) + v], [X0]);
  t(s, X0, 28, titel, { 'font-weight': 600 });
  s.append(el('rect', { x: X0, y: Y0, width: xs[5] - X0, height: hz, fill: HELL }));
  ['Merkmal', 'Prüfmittel', 'n', 'Methode', 'Zeitpunkt'].forEach((k, i) => t(s, xs[i] + 6, Y0 + 27, k, { 'font-weight': 700, 'font-size': 17 }));
  zeilen.forEach((z, r) => {
    const yy = Y0 + (r + 1) * hz;
    line(s, X0, yy, xs[5], yy);
    [z.merkmal, z.mittel, z.n, z.methode, z.zeit].forEach((k, i) => t(s, xs[i] + 6, yy + 27, k, { 'font-size': 17 }));
  });
  rect(s, X0, Y0, xs[5] - X0, (zeilen.length + 1) * hz, { fill: 'none', 'stroke-width': 1.5 });
  xs.slice(1, 5).forEach((x) => line(s, x, Y0, x, Y0 + (zeilen.length + 1) * hz));
  return s;
}

// ---------- Arbeitsbereiche des QM ----------
export function bereiche(): S {
  const s = blatt(300, 'Arbeitsbereiche des Qualitätsmanagements');
  const B = [
    ['Qualitätsplanung', 'vor der Fertigung:', 'Ziele, Abläufe, Mittel'],
    ['Qualitätslenkung', 'während der Fertigung:', 'überwachen, Ursachen weg'],
    ['Qualitätssicherung', 'Nachweis und Vertrauen:', 'Forderungen erfüllt'],
    ['Qualitätsverbesserung', 'immer weiter:', 'kleine Schritte, Kunde'],
  ];
  B.forEach((b, i) => {
    const x = 14 + (i % 2) * 310, y = 20 + Math.floor(i / 2) * 140;
    rect(s, x, y, 300, 124, { fill: i === 3 ? '#e6f4ea' : HELL, stroke: C.STAHLRAND, 'stroke-width': 1.5, rx: 8 });
    t(s, x + 14, y + 34, b[0], { 'font-weight': 700, 'font-size': 20 });
    t(s, x + 14, y + 70, b[1], { fill: C.GRAU });
    t(s, x + 14, y + 100, b[2]);
  });
  return s;
}
