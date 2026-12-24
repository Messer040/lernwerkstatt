// Bilder zum Kapitel «Diagramme und Funktionen» (Paket P25, 11.12.2026). Eigene Diagramme, alle aus den Werten gerechnet.
// Darstellung nach Tabellenbuch Metall S. 58–59: Pfeilspitzen an den Achsen, Formelzeichen mit Einheit an der Pfeilspitze,
// Netzlinien : Achsen : Kennlinien = 1 : 2 : 4. Gegebenes blau, Gesuchtes violett («?» im Text, «*» am Anfang = Resultat).
import { C, blatt, el, line, ref, txt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';
import { textBreite } from '../formelsatz';
import { freieLage, type Lage } from '../lage';

type S = SVGSVGElement;
export type P = [number, number];
type O = Record<string, string | number>;
const FS = 20, FK = 18, RAD = Math.PI / 180;
const NETZ = 1, ACHSE = 2, KENN = 4;
const HOF = { 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 4, 'stroke-linejoin': 'round' };
const HELL = '#dbe8f6', VIO = '#e7defa';
/** Farben für mehrere Kennlinien (Tabellenbuch: unterschiedliche Farben oder Linienarten). */
export const FARBEN = [C.L, C.V, C.M, C.F];

const text = (s: S, x: number, y: number, t: string, o: O = {}) => txt(s, x, y, t, { 'font-size': FS, 'text-anchor': 'middle', ...HOF, ...o });
const farbig = (t: string): [string, string] => (t.startsWith('*') ? [t.slice(1), C.R] : [t, /\?/.test(t) ? C.R : C.L]);
function wort(s: S, x: number, y: number, t: string, o: O = {}) {
  if (!t) return;
  const [u, f] = farbig(t);
  text(s, x, y, u, { fill: f, 'font-weight': 600, ...o });
}
export const breite = (t: string, gr = FS) => textBreite(farbig(t)[0], gr);
const pkt = (p: P[]) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
const gestrichelt = { stroke: C.GRAU, 'stroke-dasharray': '6 5', 'stroke-width': 1.4 };

// ================= Koordinatensystem =================
export interface Achse {
  /** grösster Wert der Teilung */
  max: number;
  /** Abstand der beschrifteten Teilstriche */
  schritt: number;
  /** Formelzeichen, z. B. «F» */
  zeichen: string;
  einheit: string;
  /** Netzlinien zwischen zwei Teilstrichen (Standard 1 = nur an den Teilstrichen) */
  teil?: number;
  /** Nachkommastellen der Teilung */
  d?: number;
  /** eigene Beschriftung der Teilstriche (gleichmässig verteilt), z. B. für «Fehler finden» */
  marken?: string[];
}
export interface Kurve {
  f?: (x: number) => number;
  pts?: P[];
  von?: number;
  bis?: number;
  farbe?: string;
  /** Name an der Kennlinie, rechts oben am Ende */
  name?: string;
  strich?: boolean;
  /** Messpunkte zeichnen */
  marken?: boolean;
}
export interface Punkt {
  x: number;
  y: number;
  /** Name neben dem Punkt, z. B. «A» oder «P1» */
  t?: string;
  /** Hilfslinien zu den Achsen: 'x' nur senkrecht, 'y' nur waagrecht, true beide */
  ablesen?: boolean | 'x' | 'y';
  /** Text an der x-Achse und an der y-Achse (überschreibt die Teilung an dieser Stelle) */
  tx?: string;
  ty?: string;
  /** Lage des Namens */
  lage?: 'or' | 'ol' | 'ur' | 'ul' | 'o' | 'r';
  farbe?: string;
}
export interface Dia {
  x: Achse;
  y: Achse;
  h?: number;
  titel?: string;
  kurven?: Kurve[];
  punkte?: Punkt[];
  /** Steigungsdreieck zwischen zwei Punkten mit Texten für Δx und Δy */
  dreieck?: { a: P; b: P; tx: string; ty: string };
  /** Fehler einbauen: Achsen ohne Einheit */
  ohneEinheit?: boolean;
  /** Fläche unter der Kennlinie füllen (z. B. Weg im v-t-Diagramm) */
  flaeche?: { pts: P[]; t: string };
}

/** Rahmen eines Diagramms: Grenzen in Bildeinheiten und Umrechnung. */
export interface Rahmen { s: S; X: (x: number) => number; Y: (y: number) => number; X0: number; X1: number; Y0: number; Y1: number }

/** Leeres Koordinatensystem mit Netz, Teilung, Pfeilspitzen und Achsenbeschriftung. */
export function achsen(d: Dia, frei: { x: number[]; y: number[] } = { x: [], y: [] }): Rahmen {
  const h = d.h ?? 400, s = blatt(h, d.titel ?? 'Diagramm');
  const X0 = 96, X1 = 590, Y0 = h - 62, Y1 = 58;
  const nx = d.x.marken ? d.x.marken.length - 1 : Math.round(d.x.max / d.x.schritt), ny = d.y.marken ? d.y.marken.length - 1 : Math.round(d.y.max / d.y.schritt);
  const X = (x: number) => X0 + (x / d.x.max) * (X1 - X0), Y = (y: number) => Y0 - (y / d.y.max) * (Y0 - Y1);
  // Netzlinien
  const tx = d.x.teil ?? 1, ty = d.y.teil ?? 1;
  for (let i = 1; i <= nx * tx; i++) { const x = X0 + ((X1 - X0) * i) / (nx * tx); line(s, x, Y0, x, Y1, { stroke: i % tx ? '#e6eaf0' : '#cfd6df', 'stroke-width': NETZ }); }
  for (let i = 1; i <= ny * ty; i++) { const y = Y0 - ((Y0 - Y1) * i) / (ny * ty); line(s, X0, y, X1, y, { stroke: i % ty ? '#e6eaf0' : '#cfd6df', 'stroke-width': NETZ }); }
  // Achsen mit Pfeilspitzen
  line(s, X0, Y0, X1 + 34, Y0, { 'stroke-width': ACHSE, 'marker-end': ref(s, 'D') });
  line(s, X0, Y0, X0, Y1 - 34, { 'stroke-width': ACHSE, 'marker-end': ref(s, 'D') });
  // Teilung
  for (let i = 0; i <= nx; i++) {
    const x = X0 + ((X1 - X0) * i) / nx, t = d.x.marken ? d.x.marken[i] : fmt(i * d.x.schritt, d.x.d ?? 0);
    line(s, x, Y0, x, Y0 + 6, { 'stroke-width': ACHSE });
    const besetzt = frei.x.some((v) => Math.abs(X(v) - x) < 44);
    if ((i > 0 || d.x.marken) && !besetzt) text(s, x, Y0 + 26, t, { 'font-size': FK, fill: C.GRAU });
  }
  for (let i = 0; i <= ny; i++) {
    const y = Y0 - ((Y0 - Y1) * i) / ny, t = d.y.marken ? d.y.marken[i] : fmt(i * d.y.schritt, d.y.d ?? 0);
    line(s, X0 - 6, y, X0, y, { 'stroke-width': ACHSE });
    const besetzt = frei.y.some((v) => Math.abs(Y(v) - y) < 24);
    if ((i > 0 || d.y.marken) && !besetzt) text(s, X0 - 10, y + 6, t, { 'font-size': FK, fill: C.GRAU, 'text-anchor': 'end' });
  }
  if (!d.x.marken && !d.y.marken) text(s, X0 - 10, Y0 + 26, '0', { 'font-size': FK, fill: C.GRAU, 'text-anchor': 'end' });
  // Formelzeichen und Einheit an den Pfeilspitzen (Tabellenbuch: Abszisse unter der Spitze, Ordinate links daneben)
  const ex = d.ohneEinheit || !d.x.einheit ? '' : ` in ${d.x.einheit}`, ey = d.ohneEinheit || !d.y.einheit ? '' : ` in ${d.y.einheit}`;
  text(s, X1 + 40, Y0 + 50, `${d.x.zeichen}${ex}`, { 'text-anchor': 'end', fill: C.INK, 'font-style': 'italic' });
  text(s, X0 - 12, Y1 - 36, `${d.y.zeichen}${ey}`, { 'text-anchor': breite(`${d.y.zeichen}${ey}`) > 84 ? 'start' : 'end', fill: C.INK, 'font-style': 'italic', ...(breite(`${d.y.zeichen}${ey}`) > 84 ? { x: 12 } : {}) });
  return { s, X, Y, X0, X1, Y0, Y1 };
}

/** Kennlinie zeichnen (Funktion oder Punkte). */
export function kurve(r: Rahmen, k: Kurve, xmax: number, ymax: number) {
  const { s, X, Y } = r;
  let pts: P[] = [];
  if (k.f) {
    const a = k.von ?? 0, b = k.bis ?? xmax;
    for (let i = 0; i <= 120; i++) { const x = a + ((b - a) * i) / 120, y = k.f(x); if (y >= -1e-9 && y <= ymax * 1.0001) pts.push([x, y]); }
  } else pts = k.pts ?? [];
  const f = k.farbe ?? C.L;
  s.append(el('polyline', { points: pkt(pts.map(([x, y]) => [X(x), Y(y)])), fill: 'none', stroke: f, 'stroke-width': KENN, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', ...(k.strich ? { 'stroke-dasharray': '14 8' } : {}) }));
  if (k.marken) for (const [x, y] of k.pts ?? []) s.append(el('circle', { cx: X(x).toFixed(1), cy: Y(y).toFixed(1), r: 5, fill: '#fff', stroke: f, 'stroke-width': 2.5 }));
  if (k.name && pts.length) { const [x, y] = pts[pts.length - 1]; text(s, X(x) + 6, Y(y) - 12, k.name, { fill: f, 'font-weight': 700, 'text-anchor': 'end' }); }
}

/** Punkt mit Name und Hilfslinien zum Ablesen. */
export function punkt(r: Rahmen, p: Punkt, teil: 'alles' | 'linien' | 'marke' | 'name' = 'alles') {
  const { s, X, Y, X0, Y0 } = r, x = X(p.x), y = Y(p.y);
  const frage = /\?/.test(`${p.t ?? ''}${p.tx ?? ''}${p.ty ?? ''}`) || p.tx?.startsWith('*') || p.ty?.startsWith('*');
  if (teil === 'alles' || teil === 'linien') {
  if (p.ablesen === true || p.ablesen === 'x') line(s, x, y, x, Y0, gestrichelt);
  if (p.ablesen === true || p.ablesen === 'y') line(s, x, y, X0, y, gestrichelt);
  }
  if (teil === 'alles' || teil === 'marke') {
  if (p.tx) { s.append(el('rect', { x: x - breite(farbig(p.tx)[0], FK) / 2 - 4, y: Y0 + 9, width: breite(farbig(p.tx)[0], FK) + 8, height: 23, fill: '#fff' })); wort(s, x, Y0 + 27, p.tx, { 'font-size': FK }); }
  if (p.ty) { const b = breite(farbig(p.ty)[0], FK); s.append(el('rect', { x: X0 - 14 - b, y: y - 11, width: b + 8, height: 22, fill: '#fff' })); wort(s, X0 - 10, y + 6, p.ty, { 'font-size': FK, 'text-anchor': 'end' }); }
  s.append(el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 6.5, fill: p.farbe ?? (frage ? C.R : C.L), stroke: '#fff', 'stroke-width': 1.5 }));
  }
  if (p.t && (teil === 'alles' || teil === 'name')) {
    let l = p.lage ?? 'ol';
    const bt = breite(p.t);
    if (l.includes('r') && x + 12 + bt > 628) l = l === 'r' ? 'ol' : (l.replace('r', 'l') as Punkt['lage'] & string);
    else if (l.includes('l') && x - 12 - bt < 12) l = l.replace('l', 'r') as Punkt['lage'] & string;
    const dx = l.includes('r') ? 12 : l === 'o' ? 0 : -12, dy = l.startsWith('u') ? 26 : l === 'r' ? 7 : -12;
    // Gewünschte Lage zuerst, sonst eine Stelle ohne Kennlinie und Hilfslinie
    const k: Lage[] = [{ x: x + dx, y: y + dy, a: dx > 0 ? 'start' : dx < 0 ? 'end' : 'middle' }];
    for (const [ex, ey] of [[12, 12], [16, 20], [24, 28]]) for (const [sx, sy] of [[-1, -1], [1, 1], [1, -1], [-1, 1]]) k.push({ x: x + sx * ex, y: y + (sy < 0 ? -ey : ey + 14), a: sx > 0 ? 'start' : 'end' });
    const f = freieLage(s, p.t, k, { gr: FS });
    wort(s, f.x, f.y, p.t, { 'text-anchor': f.a!, fill: p.farbe ?? (frage ? C.R : C.INK) });
  }
}

/** Vollständiges Liniendiagramm. */
export function linien(d: Dia): S {
  const pu = d.punkte ?? [];
  const r = achsen(d, { x: pu.filter((p) => p.tx).map((p) => p.x), y: pu.filter((p) => p.ty).map((p) => p.y) });
  let flaechenText = () => {};
  if (d.flaeche) {
    r.s.append(el('polygon', { points: pkt(d.flaeche.pts.map(([x, y]) => [r.X(x), r.Y(y)])), fill: '#fde3cf', stroke: 'none' }));
    const cx = d.flaeche.pts.reduce((a, q) => a + q[0], 0) / d.flaeche.pts.length, cy = d.flaeche.pts.reduce((a, q) => a + q[1], 0) / d.flaeche.pts.length;
    flaechenText = () => {
      const fl = d.flaeche!, x = r.X(cx), y = r.Y(cy) + 7, xr = Math.max(...fl.pts.map((q) => r.X(q[0]))), fill = farbig(fl.t)[1] === C.R ? C.R : C.V;
      const l = freieLage(r.s, fl.t, [{ x, y }, { x, y: y + 16 }, { x: x + 10, y: y + 16 }, { x: xr + 26, y, a: 'start' }, { x: xr + 26, y: y - 24, a: 'start' }], { gr: FS });
      // Schmale Fläche: Text rechts daneben mit Hinweislinie
      if (l.a === 'start') { line(r.s, x, y - 7, l.x - 6, l.y - 7, { stroke: C.INK, 'stroke-width': 1.2 }); r.s.append(el('circle', { cx: x.toFixed(1), cy: (y - 7).toFixed(1), r: 3, fill: C.INK })); }
      wort(r.s, l.x, l.y, fl.t, { fill, 'text-anchor': l.a ?? 'middle' });
    };
  }
  for (const k of d.kurven ?? []) kurve(r, k, d.x.max, d.y.max);
  for (const p of pu) punkt(r, p, 'linien');
  if (d.dreieck) {
    const { a, b, tx, ty } = d.dreieck, A: P = [r.X(a[0]), r.Y(a[1])], B: P = [r.X(b[0]), r.Y(b[1])], E: P = [B[0], A[1]];
    r.s.append(el('polygon', { points: pkt([A, E, B]), fill: VIO, 'fill-opacity': 0.55, stroke: 'none' }));
    line(r.s, A[0], A[1], E[0], E[1], { stroke: C.R, 'stroke-width': 2 });
    line(r.s, E[0], E[1], B[0], B[1], { stroke: C.R, 'stroke-width': 2 });
    const unten = B[1] < A[1], aufAchse = A[1] >= r.Y0 - 30;
    const mx = (A[0] + E[0]) / 2, my = A[1] + (unten && !aufAchse ? 26 : -12), qx = Math.abs(E[0] - A[0]) / 5;
    const lx = freieLage(r.s, tx, [0, 1, -1, 2, -2, 3].map((i) => ({ x: mx + i * qx, y: my })), { gr: FS });
    wort(r.s, lx.x, lx.y, tx);
    const rechts = E[0] + 10 + breite(ty) < 628;
    const ym = (E[1] + B[1]) / 2 + 7, ly = freieLage(r.s, ty, [0, 12, -12, 22, -22].map((v) => ({ x: rechts ? E[0] + 10 : E[0] - 10, y: ym + v, a: rechts ? 'start' as const : 'end' as const })), { gr: FS });
    wort(r.s, ly.x, ly.y, ty, { 'text-anchor': ly.a! });
  }
  for (const p of pu) punkt(r, p, 'marke');
  flaechenText();
  for (const p of pu) punkt(r, p, 'name');
  return r.s;
}

// ================= Säulen, Pareto, Histogramm =================
export interface Saeule { t: string; v: number; /** Text über der Säule (Wert oder «?») */ w?: string; farbe?: string }
/** Säulendiagramm. summe: Summenlinie in % mit zweiter Achse rechts (Paretodiagramm). luecke: false = Säulen ohne Abstand (Histogramm). */
export function saeulen(o: { s: Saeule[]; y: Achse; titel?: string; summe?: boolean; luecke?: boolean; xName?: string; h?: number; ungleich?: boolean; grenzen?: string[] }): S {
  const h = o.h ?? 420, s = blatt(h, o.titel ?? 'Säulendiagramm');
  const X0 = 96, X1 = o.summe ? 548 : 600, Y0 = h - 96, Y1 = 58, n = o.s.length;
  const Y = (y: number) => Y0 - (y / o.y.max) * (Y0 - Y1), ny = Math.round(o.y.max / o.y.schritt);
  const ty = o.y.teil ?? 1;
  for (let i = 1; i <= ny * ty; i++) { const y = Y((i * o.y.schritt) / ty); line(s, X0, y, X1, y, { stroke: i % ty ? '#e6eaf0' : '#cfd6df', 'stroke-width': NETZ }); }
  const feld = (X1 - X0) / n, bw = o.luecke === false ? feld : feld * 0.62;
  o.s.forEach((q, i) => {
    const w = o.ungleich ? bw * (i % 2 ? 0.55 : 1) : bw, x = X0 + feld * i + (feld - w) / 2;
    const frage = /\?/.test(q.w ?? '') || q.w?.startsWith('*');
    s.append(el('rect', { x: x.toFixed(1), y: Y(q.v).toFixed(1), width: w.toFixed(1), height: (Y0 - Y(q.v)).toFixed(1), fill: q.farbe ?? (frage ? VIO : HELL), stroke: frage ? C.R : C.L, 'stroke-width': 2 }));
    if (q.w && !o.summe) wort(s, x + w / 2, Y(q.v) - 9, q.w, { 'font-size': FK });
    // Namen unter den Säulen: zweizeilig, wenn sie zu breit sind
    if (!o.grenzen) q.t.split('|').forEach((z, j) => text(s, X0 + feld * (i + 0.5), Y0 + 24 + j * 21 + (n > 5 ? (i % 2) * 24 : 0), z, { 'font-size': FK, fill: C.INK }));
  });
  // Histogramm: Klassengrenzen an den Säulenkanten, abwechselnd in zwei Zeilen
  o.grenzen?.forEach((g, i) => { const x = X0 + feld * i; line(s, x, Y0, x, Y0 + (i % 2 ? 30 : 8), { stroke: C.GRAU, 'stroke-width': 1 }); text(s, x, Y0 + (i % 2 ? 50 : 27), g, { 'font-size': FK, fill: C.INK }); });
  line(s, X0, Y0, X1 + 24, Y0, { 'stroke-width': ACHSE });
  line(s, X0, Y0, X0, Y1 - 34, { 'stroke-width': ACHSE, 'marker-end': ref(s, 'D') });
  for (let i = 0; i <= ny; i++) { const y = Y(i * o.y.schritt); line(s, X0 - 6, y, X0, y, { 'stroke-width': ACHSE }); text(s, X0 - 10, y + 6, fmt(i * o.y.schritt, o.y.d ?? 0), { 'font-size': FK, fill: C.GRAU, 'text-anchor': 'end' }); }
  const yl = `${o.y.zeichen}${o.y.einheit ? ` in ${o.y.einheit}` : ''}`;
  text(s, 12, Y1 - 36, yl, { 'text-anchor': 'start', fill: C.INK, 'font-style': o.y.zeichen.length <= 2 ? 'italic' : 'normal' });
  if (o.xName) text(s, (X0 + X1) / 2, h - 12, o.xName, { fill: C.GRAU });
  if (o.summe) {
    // zweite Achse rechts: 0 bis 100 %
    const tot = o.s.reduce((a, q) => a + q.v, 0), Yp = (p: number) => Y0 - (p / 100) * (Y0 - Y1);
    line(s, X1, Y0, X1, Y1 - 34, { 'stroke-width': ACHSE, 'marker-end': ref(s, 'D') });
    for (let p = 0; p <= 100; p += 20) { line(s, X1, Yp(p), X1 + 6, Yp(p), { 'stroke-width': ACHSE }); text(s, X1 + 10, Yp(p) + 6, `${p}`, { 'font-size': FK, fill: C.GRAU, 'text-anchor': 'start' }); }
    text(s, 628, Y1 - 36, 'Summe in %', { 'text-anchor': 'end', fill: C.V });
    let acc = 0;
    const pts: P[] = [[X0, Y0]];
    o.s.forEach((q, i) => { acc += q.v; pts.push([X0 + feld * (i + 1), Yp((acc / tot) * 100)]); });
    s.append(el('polyline', { points: pkt(pts), fill: 'none', stroke: C.V, 'stroke-width': 3 }));
    for (const q of pts.slice(1)) s.append(el('circle', { cx: q[0].toFixed(1), cy: q[1].toFixed(1), r: 4.5, fill: C.V }));
    // Werte erst jetzt: über der Säule, oder in der Säule, wenn dort die Summenlinie durchgeht
    o.s.forEach((q, i) => {
      if (!q.w) return;
      const x = X0 + feld * (i + 0.5), y = Y(q.v), l = freieLage(s, q.w, [-9, 22, 34, 46, -30].filter((v) => v < 0 || y + v < Y0 - 6).map((v) => ({ x, y: y + v })), { gr: FK });
      wort(s, x, l.y, q.w, { 'font-size': FK });
    });
  }
  return s;
}

// ================= Kreisdiagramm =================
export interface Stueck { t: string; p: number; /** Text im oder am Stück (z. B. «36 %» oder «α = ?») */ w?: string }
const KF = ['#b9d1ee', '#f6d2b8', '#cfe8d6', '#f9d3e0', '#f5e3a3', '#dde1e7'];
/** Kreisflächendiagramm: 100 % = 360°, erstes Stück ab 90° (oben), im Uhrzeigersinn. Legende rechts. */
export function kreis(o: { st: Stueck[]; titel?: string; hervor?: number }): S {
  const h = Math.max(330, 70 + o.st.length * 46), s = blatt(h, o.titel ?? 'Kreisdiagramm'), c: P = [170, h / 2], R = 132;
  let w0 = 90;
  o.st.forEach((q, i) => {
    const dw = (q.p / 100) * 360, w1 = w0 - dw;
    const a: P = [c[0] + R * Math.cos(w0 * RAD), c[1] - R * Math.sin(w0 * RAD)], b: P = [c[0] + R * Math.cos(w1 * RAD), c[1] - R * Math.sin(w1 * RAD)];
    const hv = o.hervor === i;
    s.append(el('path', { d: `M${pkt([c])} L${pkt([a])} A${R},${R} 0 ${dw > 180 ? 1 : 0} 1 ${pkt([b])} Z`, fill: hv ? VIO : KF[i % KF.length], stroke: '#fff', 'stroke-width': 2.5 }));
    if (hv) {
      const r2 = 46, a2: P = [c[0] + r2 * Math.cos(w0 * RAD), c[1] - r2 * Math.sin(w0 * RAD)], b2: P = [c[0] + r2 * Math.cos(w1 * RAD), c[1] - r2 * Math.sin(w1 * RAD)];
      s.append(el('path', { d: `M${pkt([a2])} A${r2},${r2} 0 ${dw > 180 ? 1 : 0} 1 ${pkt([b2])}`, fill: 'none', stroke: C.R, 'stroke-width': 2.5 }));
    }
    if (q.w && dw >= 24) {
      const wm = (w0 + w1) / 2, m: P = [c[0] + R * 0.66 * Math.cos(wm * RAD), c[1] - R * 0.66 * Math.sin(wm * RAD)];
      wort(s, m[0], m[1] + 7, q.w, { 'font-size': FK, fill: farbig(q.w)[1] === C.R ? C.R : C.INK });
    }
    w0 = w1;
  });
  s.append(el('circle', { cx: c[0], cy: c[1], r: R, fill: 'none', stroke: C.INK, 'stroke-width': 2 }));
  // Legende
  o.st.forEach((q, i) => {
    const y = h / 2 - ((o.st.length - 1) * 46) / 2 + i * 46;
    s.append(el('rect', { x: 340, y: y - 15, width: 24, height: 24, rx: 3, fill: o.hervor === i ? VIO : KF[i % KF.length], stroke: C.GRAU }));
    const zusatz = q.w && (q.p / 100) * 360 < 24 ? ` (${farbig(q.w)[0]})` : '';
    text(s, 374, y + 4, `${q.t}${zusatz}`, { 'text-anchor': 'start', 'font-size': FK, fill: /\?/.test(zusatz) || zusatz.includes('*') ? C.R : C.INK });
  });
  return s;
}

// ================= Mehrere Geraden zum Zuordnen =================
/** Drei Geraden a, b, c im Netz (x und y von −ganz bis ganz möglich). */
export function geraden(o: { g: { m: number; b: number; name: string }[]; xmax: number; ymax: number; ymin?: number }): S {
  const h = 420, s = blatt(h, 'Geraden zuordnen');
  const X0 = 80, X1 = 560, Yo = 50, Yu = h - 64, ymin = o.ymin ?? 0;
  const X = (x: number) => X0 + (x / o.xmax) * (X1 - X0), Y = (y: number) => Yu - ((y - ymin) / (o.ymax - ymin)) * (Yu - Yo);
  for (let x = 1; x <= o.xmax; x++) line(s, X(x), Yu, X(x), Yo, { stroke: '#cfd6df', 'stroke-width': NETZ });
  for (let y = Math.ceil(ymin); y <= o.ymax; y++) if (y !== 0) line(s, X0, Y(y), X1, Y(y), { stroke: '#cfd6df', 'stroke-width': NETZ });
  line(s, X0, Y(0), X1 + 34, Y(0), { 'stroke-width': ACHSE, 'marker-end': ref(s, 'D') });
  line(s, X0, Yu, X0, Yo - 26, { 'stroke-width': ACHSE, 'marker-end': ref(s, 'D') });
  for (let x = 1; x <= o.xmax; x++) text(s, X(x), Y(0) + 24, `${x}`, { 'font-size': FK, fill: C.GRAU });
  for (let y = Math.ceil(ymin); y <= o.ymax; y++) if (y !== 0 && y % 2 === 0) text(s, X0 - 10, Y(y) + 6, `${y}`.replace('-', '−'), { 'font-size': FK, fill: C.GRAU, 'text-anchor': 'end' });
  text(s, X0 - 10, Y(0) + 24, '0', { 'font-size': FK, fill: C.GRAU, 'text-anchor': 'end' });
  text(s, X1 + 40, Y(0) + 40, 'x', { 'text-anchor': 'end', 'font-style': 'italic' });
  text(s, X0 - 14, Yo - 14, 'y', { 'text-anchor': 'end', 'font-style': 'italic' });
  // sichtbare Stücke der Geraden im Feld
  const linienPx = o.g.map((g) => {
    const pts: P[] = [];
    for (let k = 0; k <= 200; k++) { const x = (o.xmax * k) / 200, y = g.m * x + g.b; if (y >= ymin - 1e-9 && y <= o.ymax + 1e-9) pts.push([X(x), Y(y)]); }
    return pts;
  });
  // Schnittpunkte der Geraden im Feld: Dort soll kein Name stehen.
  const schnitte: P[] = [];
  o.g.forEach((g, i) => o.g.slice(i + 1).forEach((h) => {
    if (g.m === h.m) return;
    const x = (h.b - g.b) / (g.m - h.m), y = g.m * x + g.b;
    if (x >= 0 && x <= o.xmax && y >= ymin && y <= o.ymax) schnitte.push([X(x), Y(y)]);
  }));
  const kaesten: [number, number, number, number][] = [];
  o.g.forEach((g, i) => {
    const pts = linienPx[i];
    if (pts.length < 2) return;
    s.append(el('polyline', { points: pkt(pts), fill: 'none', stroke: FARBEN[i], 'stroke-width': KENN, 'stroke-linecap': 'round' }));
  });
  o.g.forEach((g, i) => {
    const pts = linienPx[i];
    if (pts.length < 2) return;
    const bw = breite(g.name, 24);
    // Kandidaten entlang der Geraden, vom Ende her. Name oberhalb, steigend links, fallend rechts der Geraden.
    let best: { x: number; y: number; links: boolean; wert: number } | null = null;
    for (let f = 0.92; f >= 0.08; f -= 0.04) {
      const e = pts[Math.round((pts.length - 1) * f)];
      for (const links of g.m >= 0 ? [true, false] : [false, true]) {
        const x0 = links ? e[0] - 12 - bw : e[0] + 12, x1 = x0 + bw, y1 = e[1] - 8, y0 = y1 - 22;
        if (x0 < X0 + 8 || x1 > 630 || y0 < Yo - 30 || y1 > Yu) continue;
        const mitte: P = [(x0 + x1) / 2, (y0 + y1) / 2];
        let wert = Math.min(80, ...schnitte.map((q) => Math.hypot(q[0] - mitte[0], q[1] - mitte[1])));
        // andere Geraden und andere Namen dürfen den Kasten nicht berühren
        const trifft = linienPx.some((l, j) => { const m = j === i ? 0 : 4; return l.some(([px, py]) => px > x0 - m && px < x1 + m && py > y0 - m && py < y1 + m); });
        const deckt = kaesten.some(([a0, b0, a1, b1]) => x0 < a1 + 6 && x1 > a0 - 6 && y0 < b1 + 6 && y1 > b0 - 6);
        if (trifft || deckt) wert -= 100;
        if (!best || wert > best.wert + 0.5) best = { x: links ? x1 : x0, y: y1 - 4, links, wert };
      }
      if (best && best.wert >= 80) break;
    }
    if (!best) return;
    kaesten.push(best.links ? [best.x - bw, best.y - 18, best.x, best.y + 4] : [best.x, best.y - 18, best.x + bw, best.y + 4]);
    wort(s, best.x, best.y, g.name, { fill: FARBEN[i], 'font-size': 24, 'text-anchor': best.links ? 'end' : 'start' });
  });
  return s;
}

// ================= Kleine Bausteine =================
/** Wertetabelle als Bild (Kopf links, Werte rechts). */
export function tabelle(o: { zeilen: [string, string[]][]; titel?: string; frage?: [number, number][] }): S {
  const n = o.zeilen[0][1].length, kw = 150, w = Math.min(84, (600 - kw) / n), h = 20 + o.zeilen.length * 46, s = blatt(h, o.titel ?? 'Wertetabelle');
  const x0 = (640 - kw - n * w) / 2;
  o.zeilen.forEach(([kopf, werte], z) => {
    const y = 10 + z * 46;
    s.append(el('rect', { x: x0, y, width: kw, height: 46, fill: '#eef1f5', stroke: C.GRAU, 'stroke-width': 1 }));
    text(s, x0 + kw / 2, y + 30, kopf, { 'font-size': FK, fill: C.INK, 'font-weight': 600 });
    werte.forEach((v, i) => {
      const fr = o.frage?.some(([a, b]) => a === z && b === i) || /\?/.test(v) || v.startsWith('*');
      s.append(el('rect', { x: x0 + kw + i * w, y, width: w, height: 46, fill: fr ? VIO : '#fff', stroke: C.GRAU, 'stroke-width': 1 }));
      wort(s, x0 + kw + i * w + w / 2, y + 30, v, { 'font-size': FK, fill: fr ? C.R : C.INK, 'font-weight': fr ? 700 : 500 });
    });
  });
  return s;
}

/** Senkrechte Liste mit Kopfzeile (z. B. Fehlersammelliste). */
export function liste(o: { kopf: string[]; zeilen: string[][]; titel?: string }): S {
  const n = o.kopf.length, w = [300, ...Array(n - 1).fill(130)], b = w.reduce((a, x) => a + x, 0), x0 = (640 - b) / 2, h = 20 + (o.zeilen.length + 1) * 40, s = blatt(h, o.titel ?? 'Liste');
  [o.kopf, ...o.zeilen].forEach((z, r) => {
    let x = x0;
    z.forEach((v, c) => {
      s.append(el('rect', { x, y: 10 + r * 40, width: w[c], height: 40, fill: r === 0 ? '#eef1f5' : '#fff', stroke: C.GRAU, 'stroke-width': 1 }));
      text(s, c === 0 ? x + 12 : x + w[c] / 2, 10 + r * 40 + 27, v, { 'font-size': FK, fill: C.INK, 'font-weight': r === 0 ? 700 : 500, 'text-anchor': c === 0 ? 'start' : 'middle' });
      x += w[c];
    });
  });
  return s;
}

/** Diagramm mit einem Fehler: Teilung, Einheit, vertauschte Koordinaten oder ungleich breite Säulen. */
export type FehlerArt = 'teilung' | 'einheit' | 'vertauscht' | 'saeulen';
export function fehlerBild(art: FehlerArt, p: { a: number; b: number }): S {
  if (art === 'saeulen') return saeulen({ s: [{ t: 'Mo', v: 12 }, { t: 'Di', v: 18 }, { t: 'Mi', v: 9 }, { t: 'Do', v: 15 }, { t: 'Fr', v: 6 }], y: { max: 20, schritt: 5, zeichen: 'Ausschuss', einheit: 'Stück' }, ungleich: true, titel: 'Ausschuss pro Tag' });
  const pts: P[] = [[1, p.a], [2, 2 * p.a], [3, 3 * p.a], [4, 4 * p.a]];
  if (art === 'teilung') return linien({ x: { max: 4, schritt: 1, zeichen: 't', einheit: 'h' }, y: { max: 5 * p.a, schritt: p.a, zeichen: 's', einheit: 'km', marken: ['0', `${p.a}`, `${2 * p.a}`, `${4 * p.a}`, `${6 * p.a}`, `${8 * p.a}`] }, kurven: [{ pts: [[0, 0], ...pts], marken: true }], titel: 'Weg-Zeit-Diagramm' });
  if (art === 'einheit') return linien({ x: { max: 4, schritt: 1, zeichen: 't', einheit: 'h' }, y: { max: 5 * p.a, schritt: p.a, zeichen: 's', einheit: 'km' }, kurven: [{ pts: [[0, 0], ...pts], marken: true }], ohneEinheit: true, titel: 'Weg-Zeit-Diagramm' });
  // vertauscht: Punkt (b|a) statt (a|b)
  return linien({ x: { max: 6, schritt: 1, zeichen: 'x', einheit: 'cm' }, y: { max: 6, schritt: 1, zeichen: 'y', einheit: 'cm' }, punkte: [{ x: p.b, y: p.a, t: `P (${p.a}|${p.b})`, ablesen: true, lage: 'or' }], titel: 'Punkt eintragen' });
}
