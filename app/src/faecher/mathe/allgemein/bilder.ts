// Bilder zum Kapitel «Allgemeine Berechnungen» (Paket P9, 11.12.2026). Eigene Motive, alle aus den Werten gerechnet.
// Beschriftung: Längen und Gegebenes blau, gesucht violett («?» im Text oder «*» am Anfang = Wert in der Lösung).
import { C, blatt, el, line, mittellinie, ref, strichpunkt, txt } from '../../../core/draw/svg';
import { textBreite } from '../formelsatz';
import { freieLage } from '../lage';

type S = SVGSVGElement;
export type P = [number, number];
type O = Record<string, string | number>;
const FS = 21, RAD = Math.PI / 180;
const HELL = '#dbe8f6', HELL2 = '#b9d1ee', VIO = '#e7defa', GELB = '#ffe38a', PAUSE = '#eceef1';

const add = (a: P, b: P, t = 1): P => [a[0] + b[0] * t, a[1] + b[1] * t];
/** Punkt auf dem Kreis, Winkel mathematisch (Grad, gegen den Uhrzeiger, 0° = rechts). */
const pol = (c: P, r: number, w: number): P => [c[0] + r * Math.cos(w * RAD), c[1] - r * Math.sin(w * RAD)];
const pkt = (p: P[]) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
const poly = (s: S, p: P[], fill: string, o: O = {}) => s.append(el('polygon', { points: pkt(p), fill, stroke: C.INK, 'stroke-width': 2, 'stroke-linejoin': 'round', ...o }));
const kr = (s: S, c: P, r: number, fill = '#fff', o: O = {}) => s.append(el('circle', { cx: c[0].toFixed(1), cy: c[1].toFixed(1), r: r.toFixed(1), fill, stroke: C.INK, 'stroke-width': 2, ...o }));
const pfad = (s: S, d: string, o: O = {}) => s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': 2, 'stroke-linejoin': 'round', ...o }));
const HOF = { 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 4, 'stroke-linejoin': 'round' };
const text = (s: S, x: number, y: number, t: string, o: O = {}) => txt(s, x, y, t, { 'font-size': FS, 'text-anchor': 'middle', ...HOF, ...o });
/** «*Wert» = Resultat (violett), «…?» = gesucht (violett), sonst blau. */
const farbig = (t: string): [string, string] => (t.startsWith('*') ? [t.slice(1), C.R] : [t, /\?/.test(t) ? C.R : C.L]);
function wort(s: S, x: number, y: number, t: string, o: O = {}) {
  if (!t) return;
  const [u, f] = farbig(t);
  text(s, x, y, u, { fill: f, 'font-weight': 600, ...o });
}
const breite = (t: string) => textBreite(farbig(t)[0], FS);
const gestrichelt = { stroke: C.GRAU, 'stroke-dasharray': '6 5', 'stroke-width': 1.2 };

/** Mass zwischen A und B, parallel, Abstand off (Vorzeichen = Seite). Text über der Masslinie, von unten oder rechts lesbar. */
function mass(s: S, A: P, B: P, off: number, t: string) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), u: P = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], n: P = [-u[1], u[0]], sg = Math.sign(off) || 1;
  const a = add(A, n, off), b = add(B, n, off), D = ref(s, 'D');
  const p = add(A, n, 3 * sg), q = add(B, n, 3 * sg), p2 = add(a, n, 7 * sg), q2 = add(b, n, 7 * sg);
  line(s, p[0], p[1], p2[0], p2[1]); line(s, q[0], q[1], q2[0], q2[1]);
  line(s, a[0], a[1], b[0], b[1], { 'marker-start': D, 'marker-end': D });
  let g = Math.atan2(u[1], u[0]) / RAD;
  if (g >= 89.9) g -= 180; else if (g < -90.1) g += 180;
  const auf: P = [Math.sin(g * RAD), -Math.cos(g * RAD)], m = add([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], auf, 7);
  wort(s, m[0], m[1], t, { transform: `rotate(${g.toFixed(2)} ${m[0].toFixed(1)} ${m[1].toFixed(1)})` });
}
/** Winkelbogen von w0 nach w1 (mathematisch) mit hellem Sektor und Text auf der Winkelhalbierenden. */
function winkel(s: S, c: P, r: number, w0: number, w1: number, t: string, o: { fill?: string; abstand?: number; pfeil?: boolean } = {}) {
  const a = pol(c, r, w0), b = pol(c, r, w1), gross = Math.abs(w1 - w0) > 180 ? 1 : 0, sw = w1 > w0 ? 0 : 1;
  s.append(el('path', { d: `M${pkt([c])} L${pkt([a])} A${r},${r} 0 ${gross} ${sw} ${pkt([b])} Z`, fill: o.fill ?? (farbig(t)[1] === C.R ? VIO : HELL), stroke: 'none', 'fill-opacity': 0.85 }));
  s.append(el('path', { d: `M${pkt([a])} A${r},${r} 0 ${gross} ${sw} ${pkt([b])}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.3, ...(o.pfeil ? { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') } : {}) }));
  if (!t) return;
  const wm = (w0 + w1) / 2, cw = Math.abs(Math.cos(wm * RAD)), d = o.abstand ?? r + 12 + (breite(t) / 2) * cw + 10 * (1 - cw);
  const m = pol(c, d, wm);
  wort(s, m[0], m[1] + 7, t);
}
/** Hinweislinie mit Punkt am Ziel, Text links am Ende. */
function hinweis(s: S, ziel: P, ende: P, t: string, fill: string) {
  line(s, ziel[0], ziel[1], ende[0], ende[1], { stroke: C.INK, 'stroke-width': 1.2 });
  kr(s, ziel, 3, C.INK, { stroke: 'none' });
  wort(s, ende[0] - 6, ende[1] + 7, t, { 'text-anchor': 'end', fill });
}
/** Beschriftungen ohne Überlappung in Zeilen legen. Gibt die Zeile pro Text zurück. */
function zeilen(items: { x: number; w: number }[], min = 10, max = 630): { x: number; z: number }[] {
  const belegt: [number, number][][] = [];
  return items.map(({ x, w }) => {
    const xm = Math.min(Math.max(x, min + w / 2), max - w / 2);
    let z = 0;
    while ((belegt[z] ?? []).some(([a, b]) => xm - w / 2 < b + 10 && xm + w / 2 > a - 10)) z++;
    (belegt[z] ??= []).push([xm - w / 2, xm + w / 2]);
    return { x: xm, z };
  });
}

// ================= Schlussrechnung =================
export interface DiaO {
  art: 'direkt' | 'indirekt';
  x1: number; y1: number; x2: number; y2: number;
  tx1: string; ty1: string; tx2: string; ty2: string;
  /** Achsentitel */
  ax: string; ay: string;
}
/** Proportionalitäts-Diagramm: Gerade durch null (direkt) oder Hyperbel (indirekt), mit Ausgangs- und Endpunkt. */
export function diagramm(o: DiaO): S {
  const s = blatt(410, o.art === 'direkt' ? 'Direkt proportional: Gerade' : 'Indirekt proportional: Hyperbel');
  const X0 = 110, X1 = 600, Y0 = 330, Y1 = 50;
  const xmax = Math.max(o.x1, o.x2) * 1.2, ymax = Math.max(o.y1, o.y2) * 1.2;
  const X = (x: number) => X0 + (x / xmax) * (X1 - X0 - 20), Y = (y: number) => Y0 - (y / ymax) * (Y0 - Y1 - 10);
  line(s, X0, Y0, X1, Y0, { 'stroke-width': 1.6, 'marker-end': ref(s, 'D') });
  line(s, X0, Y0, X0, Y1 - 10, { 'stroke-width': 1.6, 'marker-end': ref(s, 'D') });
  text(s, X1, Y0 + 62, o.ax, { 'text-anchor': 'end', fill: C.GRAU });
  text(s, X0 + 12, Y1 - 6, o.ay, { 'text-anchor': 'start', fill: C.GRAU });
  text(s, X0 - 10, Y0 + 24, '0', { 'text-anchor': 'end', fill: C.GRAU });
  const pts: P[] = [];
  if (o.art === 'direkt') {
    const k = o.y1 / o.x1, xe = Math.min(xmax * 0.97, (ymax * 0.97) / k);
    pts.push([X(0), Y(0)], [X(xe), Y(k * xe)]);
  } else {
    const c = o.x1 * o.y1, xa = c / (ymax * 0.97), xe = xmax * 0.97;
    for (let i = 0; i <= 80; i++) { const x = xa + ((xe - xa) * i) / 80; pts.push([X(x), Y(c / x)]); }
  }
  s.append(el('polyline', { points: pkt(pts), fill: 'none', stroke: C.L, 'stroke-width': 3, 'stroke-linejoin': 'round' }));
  const marke = (x: number, y: number, tx: string, ty: string, ty2?: number) => {
    line(s, X(x), Y(y), X(x), Y0, gestrichelt);
    line(s, X(x), Y(y), X0, Y(y), gestrichelt);
    kr(s, [X(x), Y(y)], 6, /\?/.test(tx + ty) ? C.R : C.L, { stroke: '#fff', 'stroke-width': 1.5 });
    wort(s, X(x), Y0 + 28, tx);
    if (ty2 === undefined) wort(s, X0 - 10, Y(y) + 7, ty, { 'text-anchor': 'end' });
    else wort(s, X(x) + 14, Y(y) - 12, ty, { 'text-anchor': 'start' });
  };
  marke(o.x1, o.y1, o.tx1, o.ty1);
  // Liegen die y-Werte zu nahe, steht der zweite Wert neben dem Punkt
  marke(o.x2, o.y2, o.tx2, o.ty2, Math.abs(Y(o.y1) - Y(o.y2)) < 26 ? 1 : undefined);
  return s;
}

/** Zwei kleine Diagramme: Gerade (direkt) und Hyperbel (indirekt). */
export function zweiKurven(): S {
  const s = blatt(320, 'Direkt und indirekt proportional');
  const teil = (x0: number, titel: string, art: 'direkt' | 'indirekt', unten: string) => {
    const Y0 = 240, w = 240, h = 170;
    line(s, x0, Y0, x0 + w, Y0, { 'stroke-width': 1.5, 'marker-end': ref(s, 'D') });
    line(s, x0, Y0, x0, Y0 - h - 10, { 'stroke-width': 1.5, 'marker-end': ref(s, 'D') });
    const pts: P[] = [];
    for (let i = 0; i <= 60; i++) {
      const t = 0.12 + (0.83 * i) / 60;
      pts.push(art === 'direkt' ? [x0 + (i / 60) * w * 0.9, Y0 - (i / 60) * h * 0.9] : [x0 + t * w, Y0 - (0.11 / t) * h]);
    }
    s.append(el('polyline', { points: pkt(art === 'direkt' ? [pts[0], pts[60]] : pts), fill: 'none', stroke: C.L, 'stroke-width': 3 }));
    text(s, x0 + w / 2, 34, titel, { 'font-weight': 600 });
    text(s, x0 + w / 2, Y0 + 36, unten, { fill: C.GRAU });
    // doppelt so viel: Punkte bei 1 und 2
    const xs = art === 'direkt' ? [0.3, 0.6] : [0.3, 0.6];
    for (const x of xs) {
      const p: P = art === 'direkt' ? [x0 + x * w, Y0 - x * h] : [x0 + x * w, Y0 - (0.11 / x) * h];
      line(s, p[0], p[1], p[0], Y0, gestrichelt);
      kr(s, p, 5, C.L, { stroke: '#fff', 'stroke-width': 1.5 });
    }
  };
  teil(50, 'direkt', 'direkt', 'doppelt → doppelt');
  teil(350, 'indirekt', 'indirekt', 'doppelt → halb');
  return s;
}

/** Dreisatz-Tabelle. In der Lösung: unter der Tabelle, wie jede Spalte mit der letzten zusammenhängt. */
export function dreisatz(o: { kopf: string[]; zeilen: string[][]; bezug?: ('direkt' | 'indirekt')[] }): S {
  const n = o.kopf.length, w = Math.min(190, 580 / n), x0 = 320 - (w * n) / 2, rz = o.bezug ? o.bezug.length : 0;
  const s = blatt(40 + 52 * (o.zeilen.length + 1) + 20 + rz * 36, 'Dreisatz-Tabelle');
  const y0 = 30;
  o.kopf.forEach((k, i) => {
    s.append(el('rect', { x: x0 + i * w, y: y0, width: w, height: 52, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 1.2 }));
    text(s, x0 + i * w + w / 2, y0 + 34, k, { 'font-weight': 600, fill: C.INK });
  });
  o.zeilen.forEach((z, j) => z.forEach((t, i) => {
    s.append(el('rect', { x: x0 + i * w, y: y0 + 52 * (j + 1), width: w, height: 52, fill: '#fff', stroke: C.INK, 'stroke-width': 1.2 }));
    wort(s, x0 + i * w + w / 2, y0 + 52 * (j + 1) + 34, t);
  }));
  (o.bezug ?? []).forEach((b, i) => {
    const y = y0 + 52 * (o.zeilen.length + 1) + 34 + i * 36;
    text(s, 320, y, `${o.kopf[i]} und ${o.kopf[n - 1]}: ${b} proportional`, { fill: b === 'direkt' ? C.L : C.R });
  });
  return s;
}

// ================= Prozentrechnung =================
export interface Teil { v: number; t: string; p?: string }
/** Prozentbalken: ganzer Balken = Grundwert = 100 %, Teile proportional. */
export function prozentBalken(o: { teile: Teil[]; oben: string }): S {
  const X0 = 40, X1 = 600, Y = 110, H = 56, sum = o.teile.reduce((a, t) => a + t.v, 0);
  const xs: number[] = [X0];
  o.teile.forEach((t) => xs.push(xs[xs.length - 1] + ((X1 - X0) * t.v) / sum));
  const lab = zeilen(o.teile.map((t, i) => ({ x: (xs[i] + xs[i + 1]) / 2, w: breite(t.t) })));
  const rows = Math.max(...lab.map((l) => l.z)) + 1, s = blatt(Y + H + 56 + rows * 36, 'Prozentbalken');
  mass(s, [X0, Y], [X1, Y], -34, o.oben);
  o.teile.forEach((t, i) => {
    const ges = /\?/.test(t.t) || t.t.startsWith('*');
    s.append(el('rect', { x: xs[i].toFixed(1), y: Y, width: (xs[i + 1] - xs[i]).toFixed(1), height: H, fill: ges ? VIO : i % 2 ? HELL2 : HELL, stroke: C.INK, 'stroke-width': 1.6 }));
    if (t.p && breite(t.p) + 8 < xs[i + 1] - xs[i]) text(s, (xs[i] + xs[i + 1]) / 2, Y + H / 2 + 7, t.p, { fill: C.INK });
    const l = lab[i], ty = Y + H + 40 + l.z * 36, mx = (xs[i] + xs[i + 1]) / 2;
    line(s, mx, Y + H, mx, ty - 20, { stroke: C.GRAU });
    s.append(el('circle', { cx: mx.toFixed(1), cy: (Y + H - 8).toFixed(1), r: 3, fill: C.INK }));
    wort(s, l.x, ty, t.t);
  });
  return s;
}

/** Balken untereinander: Werte vor und nach einer Änderung (vermehrter oder verminderter Grundwert). */
export function kette(o: { stufen: { v: number; t: string }[]; schritte: string[] }): S {
  const max = Math.max(...o.stufen.map((x) => x.v)), s = blatt(24 + 100 * o.stufen.length, 'Werte vor und nach der Änderung');
  const W = 540, X0 = 40, x100 = X0 + (W * o.stufen[0].v) / max;
  o.stufen.forEach((st, i) => {
    const y = 20 + 100 * i, ges = /\?/.test(st.t) || st.t.startsWith('*');
    wort(s, X0, y + 24, st.t, { 'text-anchor': 'start' });
    s.append(el('rect', { x: X0, y: y + 36, width: ((W * st.v) / max).toFixed(1), height: 30, fill: ges ? VIO : i ? HELL2 : HELL, stroke: C.INK, 'stroke-width': 1.6 }));
    if (i < o.schritte.length) { const [u, f] = farbig(o.schritte[i]); { // Gestrichelte 100-%-Linie nicht durch den Text
      const b = breite(`▼ ${u}`) * 1.05, x = x100 > 612 - b && x100 < 628 ? x100 - 10 : 620;
      text(s, x, y + 92, `▼ ${u}`, { 'text-anchor': 'end', fill: f === C.R ? C.R : C.GRAU, 'font-weight': 600 });
    } }
  });
  line(s, x100, 50, x100, 20 + 100 * o.stufen.length - 24, { stroke: C.GRAU, 'stroke-dasharray': '4 4' });
  return s;
}

// ================= Zeit =================
export interface Abschnitt { d: number; art: 'fahrt' | 'pause' | 'arbeit'; t?: string }
/** Zeitstrahl mit Abschnitten (Fahrt, Pause), Uhrzeit am Anfang und am Ende, Gesamtdauer unten. */
export function zeitstrahl(o: { teile: Abschnitt[]; links: string; rechts: string; mitte?: string }): S {
  const X0 = 60, X1 = 580, sum = o.teile.reduce((a, t) => a + t.d, 0), xs: number[] = [X0];
  o.teile.forEach((t) => xs.push(xs[xs.length - 1] + ((X1 - X0) * t.d) / sum));
  const mit = o.teile.map((t, i) => ({ t, i })).filter((x) => x.t.t);
  const lab = zeilen(mit.map(({ t, i }) => ({ x: (xs[i] + xs[i + 1]) / 2, w: breite(t.t!) })));
  const rows = Math.max(0, ...lab.map((l) => l.z + 1)), Y = 50 + rows * 34, H = 34;
  const s = blatt(Y + H + (o.mitte ? 120 : 70), 'Zeitstrahl');
  o.teile.forEach((t, i) => {
    const pause = t.art === 'pause';
    s.append(el('rect', { x: xs[i].toFixed(1), y: Y, width: Math.max(1, xs[i + 1] - xs[i]).toFixed(1), height: H, fill: pause ? PAUSE : i % 2 && o.teile.length > 3 && !o.teile.some((x) => x.art === 'pause') ? HELL2 : HELL, stroke: C.INK, 'stroke-width': pause ? 1 : 1.4, ...(pause ? { 'stroke-dasharray': '4 3' } : {}) }));
    if (pause && xs[i + 1] - xs[i] > 18) text(s, (xs[i] + xs[i + 1]) / 2, Y + H / 2 + 7, 'P', { fill: C.GRAU, 'font-weight': 700 });
  });
  mit.forEach(({ t, i }, j) => {
    const l = lab[j], ty = Y - 14 - l.z * 34, mx = (xs[i] + xs[i + 1]) / 2;
    if (l.z > 0 || Math.abs(l.x - mx) > 4) line(s, mx, Y, mx, ty + 6, { stroke: C.GRAU });
    wort(s, l.x, ty, t.t!, t.art === 'pause' ? { fill: C.GRAU } : {});
  });
  for (const [x, t, an] of [[X0, o.links, 'start'], [X1, o.rechts, 'end']] as [number, string, string][]) {
    line(s, x, Y - 6, x, Y + H + 14, { 'stroke-width': 2 });
    wort(s, x + (an === 'start' ? -30 : 30), Y + H + 40, t, { 'text-anchor': an });
  }
  if (o.mitte) mass(s, [X0, Y + H + 88], [X1, Y + H + 88], 0.001, o.mitte);
  return s;
}

/** Lupe: eine Einheit (1 h oder 1°) in 60 Teile, darunter eine Minute in 60 Teile. f1 = Minuten (dezimal). */
export function lupe(o: { art: 'zeit' | 'winkel'; f1: number; l0: string; l1: string; l2: string }): S {
  const s = blatt(330, o.art === 'zeit' ? 'Stunde und Minute in 60 Teilen' : 'Grad und Minute in 60 Teilen');
  const [E1, E2, E3] = o.art === 'zeit' ? ['h', 'min', 's'] : ['°', '′', '″'];
  const X0 = 40, X1 = 600, k = (X1 - X0) / 60;
  wort(s, 30, 32, o.l0, { 'text-anchor': 'start', fill: C.INK });
  const reihe = (y: number, titel: string, f: number, t: string) => {
    text(s, 30, y - 36, titel, { 'text-anchor': 'start', fill: C.GRAU });
    s.append(el('rect', { x: X0, y, width: X1 - X0, height: 24, fill: '#fff', stroke: C.INK, 'stroke-width': 1.4 }));
    s.append(el('rect', { x: X0, y, width: (f * k).toFixed(1), height: 24, fill: farbig(t)[1] === C.R ? VIO : HELL, stroke: 'none' }));
    for (let i = 0; i <= 60; i++) line(s, X0 + i * k, y + 24, X0 + i * k, y + 24 - (i % 10 === 0 ? 24 : i % 5 === 0 ? 14 : 7), { stroke: C.INK, 'stroke-width': i % 5 ? 0.8 : 1.3 });
    for (let i = 0; i <= 60; i += 10) text(s, X0 + i * k, y + 48, String(i), { fill: C.GRAU });
    const xm = X0 + f * k;
    line(s, xm, y - 6, xm, y + 30, { stroke: farbig(t)[1], 'stroke-width': 3 });
    wort(s, Math.min(Math.max(xm, 20 + breite(t) / 2), 620 - breite(t) / 2), y - 10, t);
  };
  const sp = o.art === 'zeit' ? ' ' : '';
  reihe(112, `1${sp}${E1} = 60${sp}${E2}`, o.f1, o.l1);
  reihe(250, `1${sp}${E2} = 60${sp}${E3}`, (o.f1 - Math.floor(o.f1 + 1e-9)) * 60, o.l2);
  return s;
}

/** Uhr mit Stunden- und Minutenzeiger, Winkel zwischen den Zeigern. */
export function uhr(o: { h: number; m: number; t?: string }): S {
  const s = blatt(400, 'Uhr'), c: P = [320, 200], R = 182;
  kr(s, c, R, '#fbfcfe', { 'stroke-width': 4 });
  for (let i = 0; i < 60; i++) {
    const a = pol(c, R - 4, 90 - i * 6), b = pol(c, R - (i % 5 ? 12 : 22), 90 - i * 6);
    line(s, a[0], a[1], b[0], b[1], { 'stroke-width': i % 5 ? 1 : 3 });
  }
  for (let i = 1; i <= 12; i++) { const p = pol(c, R - 42, 90 - i * 30); text(s, p[0], p[1] + 8, String(i), { fill: C.INK, 'font-weight': 600, stroke: 'none' }); }
  const wh = 90 - (30 * (o.h % 12) + 0.5 * o.m), wm = 90 - 6 * o.m;
  if (o.t) {
    let a = wm, b = wh;
    let d = ((b - a) % 360 + 360) % 360;
    if (d > 180) { [a, b] = [b, a]; d = 360 - d; }
    winkel(s, c, 48, a, a + d, o.t);
  }
  const zeiger = (w: number, l: number, b: number) => { const e = pol(c, l, w), z = pol(c, -18, w); line(s, z[0], z[1], e[0], e[1], { 'stroke-width': b, 'stroke-linecap': 'round' }); };
  zeiger(wh, 86, 8);
  zeiger(wm, 122, 4.5); // endet vor den Ziffern (R − 42)
  kr(s, c, 7, C.INK);
  return s;
}

// ================= Winkel =================
/** Dreieck aus drei Winkeln. Beschriftung der Winkel an den Ecken A, B, C. */
export function dreieck(o: { a: number; b: number; la: string; lb: string; lg: string }): S {
  const g = 180 - o.a - o.b, ac = Math.sin(o.b * RAD) / Math.sin(g * RAD);
  const Cm: P = [ac * Math.cos(o.a * RAD), ac * Math.sin(o.a * RAD)];
  const xmin = Math.min(0, Cm[0]), xmax = Math.max(1, Cm[0]), k = Math.min(500 / (xmax - xmin), 230 / Cm[1]);
  const x0 = 320 - ((xmax + xmin) / 2) * k, y0 = 300;
  const T = (p: P): P => [x0 + p[0] * k, y0 - p[1] * k];
  const A = T([0, 0]), B = T([1, 0]), Cc = T(Cm), s = blatt(350, 'Dreieck mit Winkeln');
  poly(s, [A, B, Cc], HELL);
  const r = Math.min(46, k * 0.18);
  // Im Bogen nur der Buchstabe, die Werte stehen links oben
  const bu = (t: string) => (farbig(t)[1] === C.R ? '*' : '') + farbig(t)[0].charAt(0);
  winkel(s, A, r, 0, o.a, bu(o.la), { abstand: r + 18 });
  winkel(s, B, r, 180 - o.b, 180, bu(o.lb), { abstand: r + 18 });
  winkel(s, Cc, r, 180 + o.a, 360 - o.b, bu(o.lg), { abstand: r + 18 });
  [o.la, o.lb, o.lg].forEach((t, i) => wort(s, 24, 36 + i * 32, t, { 'text-anchor': 'start' }));
  text(s, A[0] - 14, A[1] + 22, 'A', { fill: C.INK });
  text(s, B[0] + 14, B[1] + 22, 'B', { fill: C.INK });
  text(s, Cc[0], Cc[1] - 12, 'C', { fill: C.INK });
  return s;
}

export type WName = 'α' | 'β' | 'γ' | 'δ' | 'ε' | 'ζ' | 'η' | 'θ';
/** Zwei Parallelen g_1, g_2 mit einer schrägen Geraden. Winkel oben rechts, oben links, unten links, unten rechts. */
export function parallelen(o: { w: number; t: Partial<Record<WName, string>> }): S {
  const s = blatt(400, 'Winkel an Parallelen'), d = 70 / Math.tan(o.w * RAD);
  const S1: P = [320 + d, 130], S2: P = [320 - d, 270];
  for (const [y, n] of [[130, 'g_1'], [270, 'g_2']] as [number, string][]) {
    line(s, 40, y, 590, y, { 'stroke-width': 2.4 });
    text(s, 596, y + 7, n, { 'text-anchor': 'start', fill: C.INK });
  }
  const a = pol(S2, -110, o.w), b = pol(S1, 110, o.w);
  line(s, a[0], a[1], b[0], b[1], { 'stroke-width': 2.4 });
  const lage = (S: P, n: WName[]) => {
    const bereiche: [number, number][] = [[0, o.w], [o.w, 180], [180, 180 + o.w], [180 + o.w, 360]];
    n.forEach((name, i) => { const t = o.t[name]; if (t) winkel(s, S, 34, bereiche[i][0], bereiche[i][1], t); });
  };
  lage(S1, ['α', 'β', 'γ', 'δ']);
  lage(S2, ['ε', 'ζ', 'η', 'θ']);
  return s;
}

/** Regelmässiges Vieleck mit Mittelpunktswinkel und Eckenwinkel, oder Flansch mit Bohrungen auf dem Lochkreis. */
export function vieleck(o: { n: number; art: 'vieleck' | 'flansch'; la: string; lb?: string; k?: number }): S {
  const s = blatt(400, o.art === 'vieleck' ? 'Regelmässiges Vieleck' : 'Flansch mit Lochkreis'), c: P = [320, 200], a = 360 / o.n;
  if (o.art === 'vieleck') {
    const V = Array.from({ length: o.n }, (_, i) => pol(c, 160, 90 + i * a));
    poly(s, V, HELL);
    for (const p of [V[0], V[1]]) line(s, c[0], c[1], p[0], p[1], { stroke: C.L, 'stroke-width': 1.5 });
    if (a >= 45) winkel(s, c, 46, 90, 90 + a, o.la);
    else {
      // Schmaler Sektor: Text links daneben mit Hinweislinie
      const [, f] = farbig(o.la), z = pol(c, 34, 90 + a / 2), l = pol(c, 74, 90 + a);
      winkel(s, c, 46, 90, 90 + a, '', { fill: VIO });
      hinweis(s, z, [l[0] - 16, l[1] + 12], o.la, f);
    }
    // Eckenwinkel unten rechts, weit weg vom Mittelpunktswinkel
    const i = Math.round(210 / a) % o.n, E = V[i], Va = V[(i + 1) % o.n], Vb = V[(i + o.n - 1) % o.n];
    const w1 = Math.atan2(-(Va[1] - E[1]), Va[0] - E[0]) / RAD, w2 = Math.atan2(-(Vb[1] - E[1]), Vb[0] - E[0]) / RAD;
    let lo = Math.min(w1, w2), hi = Math.max(w1, w2);
    if (hi - lo > 180) [lo, hi] = [hi, lo + 360];
    if (o.lb) winkel(s, E, 40, lo, hi, o.lb);
    kr(s, c, 4, C.INK, { stroke: 'none' });
  } else {
    kr(s, c, 178, '#c9d7e6');
    kr(s, c, 54, '#fff');
    s.append(el('circle', { cx: c[0], cy: c[1], r: 124, fill: 'none', stroke: C.INK, 'stroke-width': 1, 'stroke-dasharray': strichpunkt(2 * Math.PI * 124, { zu: true }) }));
    mittellinie(s, c[0] - 190, c[1], c[0] + 190, c[1]);
    mittellinie(s, c[0], c[1] - 190, c[0], c[1] + 190);
    for (let i = 0; i < o.n; i++) {
      const p = pol(c, 124, 90 + i * a);
      kr(s, p, 14, '#fff');
      const q = pol(c, 124 + 34, 90 + i * a);
      text(s, q[0], q[1] + 7, String(i + 1), { fill: C.INK, 'font-size': 19 });
    }
    const k = o.k ?? 2;
    for (const i of [0, k - 1]) { const p = pol(c, 124, 90 + i * a); line(s, c[0], c[1], p[0], p[1], { stroke: C.L, 'stroke-width': 1.5 }); }
    winkel(s, c, 76, 90, 90 + (k - 1) * a, '', { fill: VIO });
    // Text ausserhalb des Flansches. Die Hinweislinie geht zwischen zwei Bohrungen durch.
    const wt = 90 + (Math.floor((k - 1) / 2) + 0.5) * a;
    hinweis(s, pol(c, 64, wt), pol(c, 192, wt), o.la, farbig(o.la)[1]);
  }
  return s;
}

/** Schneidkeil eines Drehmeissels: Freiwinkel α, Keilwinkel β, Spanwinkel γ. */
export function meissel(o: { a: number; b: number; g: number; la: string; lb: string; lg: string }): S {
  const s = blatt(360, 'Schneidkeil am Drehmeissel'), T: P = [230, 260];
  // Werkstück
  const id = `${s.getAttribute('data-mid')}ws`;
  s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 9, height: 9, patternTransform: 'rotate(45)' },
    el('rect', { width: 9, height: 9, fill: '#e6ebf1' }), el('line', { x1: 4, y1: 0, x2: 4, y2: 9, stroke: '#7d8794', 'stroke-width': 1 })));
  poly(s, [[30, 260], [610, 260], [610, 345], [30, 345]], `url(#${id})`, { stroke: 'none' });
  line(s, 30, 260, 610, 260, { 'stroke-width': 2.4 });
  text(s, 120, 312, 'Werkstück', { fill: C.INK });
  // Meissel
  const F = pol(T, 360, o.a), Sp = pol(T, 200, 90 - o.g), E: P = [F[0], Sp[1]];
  poly(s, [T, F, E, Sp], '#a9cbee');
  text(s, 470, 140, 'Drehmeissel', { fill: C.INK });
  // Span
  const s1 = pol(T, 40, 90 - o.g), s2 = pol(T, 150, 90 - o.g);
  pfad(s, `M${pkt([[T[0] - 70, 260]])} Q${pkt([[T[0] - 30, 230]])} ${pkt([s1])} L${pkt([s2])} Q${pkt([[s2[0] - 70, s2[1] - 30]])} ${pkt([[s2[0] - 110, s2[1] + 30]])} Q${pkt([[T[0] - 70, 200]])} ${pkt([[T[0] - 70, 260]])} Z`, { fill: '#f4d9b0', 'stroke-width': 1.4 });
  text(s, T[0] - 32, 176, 'Span', { fill: C.INK, stroke: 'none' });
  // Bezugslinie senkrecht
  const v = pol(T, 225, 90);
  line(s, T[0], T[1], v[0], v[1], { stroke: C.GRAU, 'stroke-dasharray': '8 5', 'stroke-width': 1.3 });
  winkel(s, T, 300, 0, o.a, o.la, { abstand: 330 + breite(o.la) / 2 });
  winkel(s, T, 80, o.a, 90 - o.g, o.lb, { abstand: 122 });
  winkel(s, T, 150, 90 - o.g, 90, o.lg, { abstand: 246 });
  return s;
}

// ================= Koordinaten =================
export interface Werk { a: number; R: number; c: number; dx: number; dy: number; l: number }
export const ecken = (w: Werk): P[] => {
  const xr = w.a + w.R, yo = w.R + w.c + w.dy;
  return [[0, 0], [w.a, 0], [xr, w.R], [xr, w.R + w.c], [xr - w.dx, yo], [xr - w.dx - w.l, yo]];
};
type MassName = 'a' | 'R' | 'c' | 'dy' | 'dx' | 'l' | 's';
/** Werkstück wie in der QN: unten gerade, Viertelkreis innen, rechts senkrecht, Schräge, oben gerade, links schräg zurück zum Nullpunkt. */
export function werkstueck(w: Werk, o: { masse?: Partial<Record<MassName, string>>; koord?: (string | null)[] } = {}): S {
  const E = ecken(w), yo = E[4][1], xr = w.a + w.R, k = Math.min(370 / xr, 240 / yo), O: P = [100, 340];
  const T = (p: P): P => [O[0] + p[0] * k, O[1] - p[1] * k], Q = E.map(T), m = o.masse ?? {};
  const s = blatt(410, 'Werkstück im Koordinatensystem');
  // Achsen
  line(s, O[0], O[1], 620, O[1], { 'stroke-width': 1.4, stroke: C.GRAU, 'marker-end': ref(s, 'D') });
  line(s, O[0], O[1], O[0], 24, { 'stroke-width': 1.4, stroke: C.GRAU, 'marker-end': ref(s, 'D') });
  text(s, 612, O[1] + 26, 'x', { fill: C.GRAU, 'font-style': 'italic' });
  text(s, O[0] - 18, 34, 'y', { fill: C.GRAU, 'font-style': 'italic' });
  const r = w.R * k;
  pfad(s, `M${pkt([Q[0]])} L${pkt([Q[1]])} A${r.toFixed(1)},${r.toFixed(1)} 0 0 0 ${pkt([Q[2]])} L${pkt([Q[3]])} L${pkt([Q[4]])} L${pkt([Q[5]])} Z`, { fill: HELL, 'stroke-width': 2.4 });
  if (m.a) mass(s, Q[0], Q[1], 44, m.a);
  if (m.c) mass(s, Q[2], Q[3], 40, m.c);
  if (m.dy) mass(s, Q[3], [Q[3][0], Q[4][1]], 40, m.dy);
  if (m.dy) { line(s, Q[4][0], Q[4][1], Q[3][0] + 47, Q[4][1]); }
  if (m.dx) mass(s, Q[4], [Q[3][0], Q[4][1]], -40, m.dx);
  if (m.dx) line(s, Q[3][0], Q[3][1] - 3, Q[3][0], Q[4][1] - 47);
  if (m.l) mass(s, Q[5], Q[4], -40, m.l);
  if (m.s) mass(s, Q[3], Q[4], 30, m.s);
  if (m.R) {
    // Radius aus dem Mittelpunkt des Viertelkreises (über P1, neben P2) bis zum Bogen
    const Z: P = [Q[1][0], Q[2][1]], p = pol(Z, r, -45);
    line(s, Z[0], Z[1], p[0], p[1], { 'marker-end': ref(s, 'D') });
    wort(s, Z[0] - 6, Z[1] + 6, m.R, { 'text-anchor': 'end' });
  }
  // Punkte
  const lage: [number, number, string][] = [[-12, 26, 'end'], [10, 26, 'start'], [10, 26, 'start'], o.koord ? [12, 26, 'start'] : [-12, 24, 'end'], [-12, -12, 'end'], [-12, -12, 'end']];
  Q.forEach((q, i) => {
    kr(s, q, 4.5, C.INK, { stroke: 'none' });
    const t = o.koord?.[i] ? `P${i} ${o.koord[i]}` : `P${i}`;
    let [dx, dy, an] = lage[i];
    const res = o.koord?.[i]?.startsWith('*');
    // P5 mit Koordinaten: links nur, wenn der Text nicht auf die y-Achse kommt, sonst innen unter der Ecke
    if (i === 5 && o.koord && q[0] - 12 - t.length * 10 < O[0] + 6) { [dx, dy, an] = [8, 26, 'start']; }
    text(s, q[0] + dx, q[1] + dy, res ? `P${i} ${o.koord![i]!.slice(1)}` : t, { 'text-anchor': an, fill: res ? C.R : C.INK, 'font-weight': 600 });
  });
  return s;
}

/** Platte mit Bohrungen im Koordinatensystem. Lösung: Weg von Bohrung zu Bohrung (inkremental) violett. */
export function bohrplan(o: { W: number; H: number; pts: P[]; namen: string[]; weg?: boolean }): S {
  const k = Math.min(420 / o.W, 250 / o.H), O: P = [90, 320], T = (p: P): P => [O[0] + p[0] * k, O[1] - p[1] * k];
  const s = blatt(380, 'Bohrplan');
  poly(s, [T([0, 0]), T([o.W, 0]), T([o.W, o.H]), T([0, o.H])], HELL);
  line(s, O[0], O[1], 620, O[1], { 'stroke-width': 1.4, stroke: C.GRAU, 'marker-end': ref(s, 'D') });
  line(s, O[0], O[1], O[0], 24, { 'stroke-width': 1.4, stroke: C.GRAU, 'marker-end': ref(s, 'D') });
  text(s, 612, O[1] + 26, 'x', { fill: C.GRAU, 'font-style': 'italic' });
  text(s, O[0] - 18, 34, 'y', { fill: C.GRAU, 'font-style': 'italic' });
  text(s, O[0] - 12, O[1] + 24, '0', { fill: C.GRAU, 'text-anchor': 'end' });
  const Q = o.pts.map(T);
  if (o.weg) for (let i = 0; i + 1 < Q.length; i++) {
    const a = Q[i], b = Q[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    const p = add(a, u, 14), q = add(b, u, -14);
    line(s, p[0], p[1], q[0], q[1], { stroke: C.R, 'stroke-width': 2.4, 'marker-end': ref(s, 'R') });
  }
  // Zuerst alle Bohrungen, dann die Namen an freien Stellen
  Q.forEach((q) => {
    kr(s, q, 11, '#fff');
    mittellinie(s, q[0] - 17, q[1], q[0] + 17, q[1]);
    mittellinie(s, q[0], q[1] - 17, q[0], q[1] + 17);
  });
  Q.forEach((q, i) => {
    const t = o.namen[i];
    const [u, f] = farbig(t);
    const l = freieLage(s, u, [{ x: q[0] + 16, y: q[1] - 16, a: 'start' }, { x: q[0] - 16, y: q[1] - 16, a: 'end' }, { x: q[0] + 16, y: q[1] + 28, a: 'start' }, { x: q[0] - 16, y: q[1] + 28, a: 'end' }, { x: q[0], y: q[1] - 24 }, { x: q[0], y: q[1] + 38 }], { gr: FS });
    text(s, l.x, l.y, u, { 'text-anchor': l.a ?? 'middle', fill: f === C.L ? C.INK : f, 'font-weight': 600 });
  });
  return s;
}

/** Platte mit Lochkreis um M. Bohrung 1 unter dem Winkel phi0, Bohrung k gesucht. Lösung: gelbes Dreieck mit r · cos φ und r · sin φ. */
export function lochkreisKoord(o: { xm: number; ym: number; d: number; n: number; phi0: number; k: number; loes?: string }): S {
  const W = 2 * o.xm, H = 2 * o.ym, k = Math.min(360 / W, 270 / H), O: P = [120, 330], T = (p: P): P => [O[0] + p[0] * k, O[1] - p[1] * k];
  const s = blatt(400, 'Lochkreis im Koordinatensystem'), M = T([o.xm, o.ym]), r = (o.d / 2) * k, a = 360 / o.n;
  poly(s, [T([0, 0]), T([W, 0]), T([W, H]), T([0, H])], HELL);
  line(s, O[0], O[1], 620, O[1], { 'stroke-width': 1.4, stroke: C.GRAU, 'marker-end': ref(s, 'D') });
  line(s, O[0], O[1], O[0], 24, { 'stroke-width': 1.4, stroke: C.GRAU, 'marker-end': ref(s, 'D') });
  text(s, 612, O[1] + 26, 'x', { fill: C.GRAU, 'font-style': 'italic' });
  text(s, O[0] - 18, 34, 'y', { fill: C.GRAU, 'font-style': 'italic' });
  s.append(el('circle', { cx: M[0], cy: M[1], r, fill: 'none', stroke: C.INK, 'stroke-width': 1, 'stroke-dasharray': strichpunkt(2 * Math.PI * r, { zu: true }) }));
  mittellinie(s, O[0] - 47, M[1], M[0] + r + 16, M[1]);
  mittellinie(s, M[0], M[1] - r - 16, M[0], O[1] + 47);
  const phi = o.phi0 + (o.k - 1) * a, Pk = pol(M, r, phi);
  if (o.loes) {
    const F: P = [Pk[0], M[1]];
    poly(s, [M, F, Pk], GELB, { stroke: 'none', 'fill-opacity': 0.85 });
    line(s, M[0], M[1], F[0], F[1], { stroke: C.L, 'stroke-width': 3 });
    line(s, F[0], F[1], Pk[0], Pk[1], { stroke: C.L, 'stroke-width': 3 });
  }
  line(s, M[0], M[1], Pk[0], Pk[1], { stroke: C.L, 'stroke-width': 1.8 });
  winkel(s, M, Math.min(34, r * 0.45), 0, phi, '');
  for (let i = 0; i < o.n; i++) {
    const p = pol(M, r, o.phi0 + i * a), q = pol(M, r + 26, o.phi0 + i * a);
    kr(s, p, Math.max(6, 4 * k), i === o.k - 1 ? VIO : '#fff');
    text(s, q[0], q[1] + 7, String(i + 1), { fill: i === o.k - 1 ? C.R : C.INK, 'font-size': 19, 'font-weight': 600 });
  }
  kr(s, M, 3.5, C.INK, { stroke: 'none' });
  // Masse: x_M unten, y_M links, Lochkreis
  mass(s, O, [M[0], O[1]], 40, `${o.xm}`);
  mass(s, [O[0], M[1]], O, 40, `${o.ym}`);
  const wd = o.phi0 + a / 2 + o.k * a, d1 = pol(M, r, wd + 180), d2 = pol(M, r, wd), rr = Math.min(34, r * 0.45);
  line(s, d1[0], d1[1], d2[0], d2[1], { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  // Texte an freie Stellen: ⌀ an einem Ende der Masslinie, φ am Bogen, M um den Mittelpunkt
  const setze = (t: string, k: P[], q: O = {}) => { const l = freieLage(s, t, k.map(([x, y]) => ({ x, y: y + 7 })), { gr: FS }); wort(s, l.x, l.y, t, q); };
  setze(`⌀${o.d}`, [30, 38, 46, 56].flatMap((e) => [0, 180, -8, 8, 172, 188].map((w) => pol(M, r + e, wd + w))));
  if (o.loes) setze('φ', [16, 24].flatMap((e) => [0.5, 0.35, 0.65, 0.2, 0.8].map((f) => pol(M, rr + e, phi * f))));
  setze('M', [22, 28, 34].flatMap((e) => Array.from({ length: 12 }, (_, i) => pol(M, e, phi / 2 + 180 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 25))), { fill: C.INK, 'font-weight': 400 });
  if (o.loes) wort(s, 630, 34, `${o.loes.startsWith('*') ? '*' : ''}Bohrung ${o.k}: ${o.loes.replace(/^\*/, '')}`, { 'text-anchor': 'end' });
  return s;
}
