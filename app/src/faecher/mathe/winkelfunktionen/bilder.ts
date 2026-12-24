// Bilder zum Kapitel Winkelfunktionen (Paket P5, 10.12.2026). Alle massstäblich aus den Werten der Aufgabe gezeichnet.
// Längen blau, gesuchte Grössen violett (wie im Formelsatz), Kräfte magenta. Rechter Winkel: Viertelkreis mit Punkt.
import { blatt, bolzen, boden, C, el, kiste, kraft, line, MASS, mittellinie, ref, seil, stab, txt, strichpunkt } from '../../../core/draw/svg';
import { textBreite } from '../formelsatz';

export type P2 = [number, number];
type Attrs = Record<string, string | number>;
type Wort = Record<string, string | number | boolean | undefined>;
const FS = 21;
const HELL = '#e3eefa';
const rad = (g: number) => (g * Math.PI) / 180;
const pfad = (ps: P2[]) => ps.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
const mitte = (...ps: P2[]): P2 => [ps.reduce((t, p) => t + p[0], 0) / ps.length, ps.reduce((t, p) => t + p[1], 0) / ps.length];

// ---------- Bausteine ----------

/** Text Schriftgrad 21, mittig. y = Textmitte. grund = Farbe des Hofs, damit Linien den Text nicht stören. */
function T(s: SVGSVGElement, x: number, y: number, t: string, o: Wort & { grund?: string } = {}) {
  const { grund, ...a } = o;
  return txt(s, x, y + 7, t, {
    'font-size': FS, 'text-anchor': 'middle',
    ...(grund ? { 'paint-order': 'stroke', stroke: grund, 'stroke-width': 7, 'stroke-linejoin': 'round' } : {}), ...(a as Attrs),
  });
}
const form = (s: SVGSVGElement, ps: P2[], o: Attrs = {}) => s.append(el('polygon', { points: pfad(ps), fill: HELL, stroke: C.INK, 'stroke-width': 2, 'stroke-linejoin': 'round', ...o }));
const kreis = (s: SVGSVGElement, x: number, y: number, r: number, o: Attrs = {}) => s.append(el('circle', { cx: x, cy: y, r, fill: '#fff', stroke: C.INK, 'stroke-width': 2, ...o }));
const farbe = (ges?: boolean) => (ges ? C.R : C.L);

/** Rechnet Masse (y nach oben) in Bildpunkte um, mittig in den Kasten eingepasst. */
function passe(ps: P2[], box: { x: number; y: number; w: number; h: number }) {
  const xs = ps.map((p) => p[0]), ys = ps.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const k = Math.min(box.w / (x1 - x0 || 1), box.h / (y1 - y0 || 1));
  const dx = box.x + (box.w - k * (x1 - x0)) / 2, dy = box.y + (box.h - k * (y1 - y0)) / 2;
  return { k, P: (p: P2): P2 => [dx + (p[0] - x0) * k, dy + (y1 - p[1]) * k] };
}

/** Rechter Winkel bei V: Viertelkreis mit Punkt. */
function rechts(s: SVGSVGElement, V: P2, P: P2, Q: P2, r = 28) {
  const a1 = Math.atan2(P[1] - V[1], P[0] - V[0]), a2 = Math.atan2(Q[1] - V[1], Q[0] - V[0]);
  const d = Math.atan2(Math.sin(a2 - a1), Math.cos(a2 - a1));
  const p = (a: number, q = r): P2 => [V[0] + q * Math.cos(a), V[1] + q * Math.sin(a)];
  s.append(el('path', { d: `M${pfad([p(a1)])} A${r},${r} 0 0 ${d > 0 ? 1 : 0} ${pfad([p(a2)])}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.4 }));
  const m = p(a1 + d / 2, r * 0.52);
  kreis(s, m[0], m[1], 2.6, { fill: C.INK, stroke: 'none' });
}

/** Winkelbogen mit Masspfeilen bei V, von der Richtung P zur Richtung Q (kleiner Winkel). lr = Abstand der Schrift vom Scheitel. */
function winkel(s: SVGSVGElement, V: P2, P: P2, Q: P2, r: number, label = '', o: { ges?: boolean; lr?: number; grund?: string; dx?: number; dy?: number } = {}) {
  const a1 = Math.atan2(P[1] - V[1], P[0] - V[0]), zu = Math.atan2(Q[1] - V[1], Q[0] - V[0]) - a1;
  const d = Math.atan2(Math.sin(zu), Math.cos(zu)), a2 = a1 + d, sg = d > 0 ? 1 : -1;
  const p = (a: number, q = r): P2 => [V[0] + q * Math.cos(a), V[1] + q * Math.sin(a)];
  const bogen = (u: number, v: number, m: Attrs) =>
    s.append(el('path', { d: `M${pfad([p(u)])} A${r},${r} 0 0 ${v > u ? 1 : 0} ${pfad([p(v)])}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.2, ...m }));
  const D = ref(s, 'D');
  if (r * Math.abs(d) >= 34) bogen(a1, a2, { 'marker-start': D, 'marker-end': D });
  else {
    const aus = 26 / r;
    bogen(a1 - sg * aus, a1, { 'marker-end': D });
    bogen(a1, a2, {});
    bogen(a2 + sg * aus, a2, { 'marker-end': D });
  }
  if (!label) return;
  const m = a1 + d / 2, w = textBreite(label, FS);
  const lr = o.lr ?? r + 8 + (Math.abs(Math.cos(m)) * w) / 2 + Math.abs(Math.sin(m)) * 10;
  T(s, V[0] + lr * Math.cos(m) + (o.dx ?? 0), V[1] + lr * Math.sin(m) + (o.dy ?? 0), label, { fill: o.ges ? C.R : C.INK, 'font-weight': o.ges ? 700 : 500, grund: o.grund });
}

/** Lesbare Drehung (von unten oder von rechts) einer Linie P–Q und «oben» der Schrift. */
function lesbar(P: P2, Q: P2) {
  let g = (Math.atan2(Q[1] - P[1], Q[0] - P[0]) * 180) / Math.PI;
  if (g > 89.9) g -= 180;
  if (g < -90.1) g += 180;
  return { g, u: [Math.sin(rad(g)), -Math.cos(rad(g))] as P2 };
}

/** Normale der Strecke P–Q, die vom Punkt I wegzeigt. */
function weg(P: P2, Q: P2, I: P2): P2 {
  const l = Math.hypot(Q[0] - P[0], Q[1] - P[1]) || 1;
  const n: P2 = [-(Q[1] - P[1]) / l, (Q[0] - P[0]) / l], m = mitte(P, Q);
  return (m[0] - I[0]) * n[0] + (m[1] - I[1]) * n[1] < 0 ? [-n[0], -n[1]] : n;
}

/** Mass parallel zur Strecke P–Q, auf der Seite, die von I wegzeigt. Kurze Masse: Pfeile von aussen, Zahl neben Q. */
function mass(s: SVGSVGElement, P: P2, Q: P2, I: P2, ab: number, label: string, o: { ges?: boolean; aussen?: boolean; grund?: string } = {}) {
  const n = weg(P, Q, I), l = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
  const e: P2 = [(Q[0] - P[0]) / l, (Q[1] - P[1]) / l];
  const a: P2 = [P[0] + n[0] * ab, P[1] + n[1] * ab], b: P2 = [Q[0] + n[0] * ab, Q[1] + n[1] * ab], D = ref(s, 'D');
  const ue = MASS.ueberstand;
  line(s, P[0], P[1], a[0] + n[0] * ue, a[1] + n[1] * ue);
  line(s, Q[0], Q[1], b[0] + n[0] * ue, b[1] + n[1] * ue);
  const { g, u } = lesbar(P, Q);
  const st: Attrs = { fill: farbe(o.ges), 'font-weight': o.ges ? 700 : 500 };
  if (!o.aussen && l >= 34) {
    line(s, a[0], a[1], b[0], b[1], { 'marker-start': D, 'marker-end': D });
    const m = mitte(a, b);
    const tx = m[0] + u[0] * 7, ty = m[1] + u[1] * 7;
    T(s, tx, ty - 7, label, { ...st, grund: o.grund, transform: `rotate(${g.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)})` });
    return;
  }
  line(s, a[0] - e[0] * 24, a[1] - e[1] * 24, a[0], a[1], { 'marker-end': D });
  line(s, b[0] + e[0] * 24, b[1] + e[1] * 24, b[0], b[1], { 'marker-end': D });
  line(s, a[0], a[1], b[0], b[1]);
  const w = textBreite(label, FS) / 2 + 30;
  T(s, b[0] + e[0] * (Math.abs(e[0]) > 0.5 ? w : 38), b[1] + e[1] * (Math.abs(e[0]) > 0.5 ? w : 38), label, { ...st, grund: o.grund });
}

/** Beschriftung entlang der Strecke P–Q, auf der Seite weg von I. */
function laengs(s: SVGSVGElement, P: P2, Q: P2, I: P2, ab: number, label: string, o: Wort & { ges?: boolean; grund?: string } = {}) {
  const { ges, grund, ...a } = o;
  if (label.length < 3) return neben(s, P, Q, I, label, { ges, grund, ab: ab + 2 });
  const n = weg(P, Q, I), m = mitte(P, Q), { g, u } = lesbar(P, Q);
  // Schriftmitte liegt um ab + 10 neben der Linie
  const cx = m[0] + n[0] * (ab + 10) - u[0] * 8, cy = m[1] + n[1] * (ab + 10) - u[1] * 8;
  T(s, cx, cy - 7, label, { fill: farbe(ges), 'font-weight': ges ? 700 : 500, grund, transform: `rotate(${g.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})`, ...a });
}

/** Waagrechte Beschriftung neben der Strecke P–Q, auf der Seite weg von I. */
function neben(s: SVGSVGElement, P: P2, Q: P2, I: P2, label: string, o: { ges?: boolean; ab?: number; grund?: string } = {}) {
  const n = weg(P, Q, I), m = mitte(P, Q), w = textBreite(label, FS);
  const d = (o.ab ?? 10) + (Math.abs(n[0]) * w) / 2 + Math.abs(n[1]) * 11;
  T(s, m[0] + n[0] * d, m[1] + n[1] * d, label, { fill: farbe(o.ges), 'font-weight': o.ges ? 700 : 500, grund: o.grund });
}
const masslinie = (s: SVGSVGElement, P: P2, Q: P2) => line(s, P[0], P[1], Q[0], Q[1], { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });

// ---------- Dreiecke ----------

export interface DreieckOpt {
  /** Winkel bei A in Grad. Der rechte Winkel liegt bei C, c ist die Hypotenuse, a liegt A gegenüber. */
  alpha: number;
  /** Drehung des ganzen Dreiecks in Grad, gespiegelt ja/nein */
  rot?: number; spiegel?: boolean;
  a?: string; b?: string; c?: string;
  /** Beschriftung der Winkel bei A und B */
  A?: string; B?: string;
  /** gesuchte Grössen: violett */
  ges?: ('a' | 'b' | 'c' | 'A' | 'B')[];
  titel?: string;
}

/** Rechtwinkliges Dreieck, beliebig gedreht. */
export function dreieck(o: DreieckOpt): SVGSVGElement {
  const h = 350, s = blatt(h, o.titel ?? 'Rechtwinkliges Dreieck');
  const dreh = ([x, y]: P2): P2 => {
    const q = rad(o.rot ?? 0), X = o.spiegel ? -x : x;
    return [X * Math.cos(q) - y * Math.sin(q), X * Math.sin(q) + y * Math.cos(q)];
  };
  const roh: P2[] = ([[0, 0], [Math.cos(rad(o.alpha)), Math.sin(rad(o.alpha))], [Math.cos(rad(o.alpha)), 0]] as P2[]).map(dreh);
  const platz = Math.max(150, 32 + Math.max(...[o.a, o.b, o.c].map((t) => textBreite(t ?? '', FS))));
  const { P } = passe(roh, { x: platz, y: 48, w: 640 - 2 * platz, h: h - 96 });
  const [A, B, Z] = roh.map(P), I = mitte(A, B, Z);
  form(s, [A, B, Z]);
  const kurz = Math.min(Math.hypot(A[0] - Z[0], A[1] - Z[1]), Math.hypot(B[0] - Z[0], B[1] - Z[1]));
  rechts(s, Z, A, B, Math.min(32, kurz * 0.34));
  const g = new Set(o.ges ?? []);
  if (o.a) neben(s, B, Z, I, o.a, { ges: g.has('a') });
  if (o.b) neben(s, A, Z, I, o.b, { ges: g.has('b') });
  if (o.c) neben(s, A, B, I, o.c, { ges: g.has('c') });
  // schmale Winkel brauchen einen grösseren Bogen
  const r = (w: number) => Math.max(46, Math.min(80, 1500 / w));
  if (o.A) winkel(s, A, Z, B, r(o.alpha), o.A, { ges: g.has('A') });
  if (o.B) winkel(s, B, Z, A, r(90 - o.alpha), o.B, { ges: g.has('B') });
  return s;
}

export interface SchiefOpt {
  /** Seite b, Seite c und Winkel α legen das Dreieck fest (nur das Verhältnis zählt). */
  b: number; c: number; alpha: number;
  la?: string; lb?: string; lc?: string;
  wa?: string; wb?: string; wg?: string;
  ges?: ('a' | 'b' | 'c' | 'α' | 'β' | 'γ')[];
}

/** Schiefwinkliges Dreieck: A links unten, B rechts unten, C oben. a liegt A gegenüber usw. */
export function schief(o: SchiefOpt): SVGSVGElement {
  const h = 340, s = blatt(h, 'Schiefwinkliges Dreieck');
  const roh: P2[] = [[0, 0], [o.c, 0], [o.b * Math.cos(rad(o.alpha)), o.b * Math.sin(rad(o.alpha))]];
  const { P } = passe(roh, { x: 130, y: 50, w: 380, h: h - 115 });
  const [A, B, K] = roh.map(P), I = mitte(A, B, K);
  form(s, [A, B, K]);
  const g = new Set(o.ges ?? []);
  ([[A, 'A'], [B, 'B'], [K, 'C']] as [P2, string][]).forEach(([p, t]) => {
    const dx = p[0] - I[0], dy = p[1] - I[1], l = Math.hypot(dx, dy);
    T(s, p[0] + (dx / l) * 20, p[1] + (dy / l) * 18, t, { fill: C.GRAU });
  });
  if (o.la) neben(s, B, K, I, o.la, { ges: g.has('a') });
  if (o.lb) neben(s, A, K, I, o.lb, { ges: g.has('b') });
  if (o.lc) neben(s, A, B, I, o.lc, { ges: g.has('c') });
  const gr = (V: P2, p: P2, q: P2) => {
    const d = Math.abs(Math.atan2(p[1] - V[1], p[0] - V[0]) - Math.atan2(q[1] - V[1], q[0] - V[0])), w = (Math.min(d, 2 * Math.PI - d) * 180) / Math.PI;
    return Math.max(34, Math.min(74, 2100 / w));
  };
  if (o.wa) winkel(s, A, B, K, gr(A, B, K), o.wa, { ges: g.has('α') });
  // stumpfer Winkel: Schrift innerhalb des Bogens
  if (o.wb) winkel(s, B, A, K, K[0] > B[0] ? 40 : gr(B, A, K), o.wb, { ges: g.has('β'), ...(K[0] > B[0] ? { lr: 21 } : {}) });
  if (o.wg) winkel(s, K, A, B, gr(K, A, B), o.wg, { ges: g.has('γ') });
  return s;
}

/** Taschenrechner: Anzeige mit Winkelmodus (D = Grad, R = Bogenmass). */
export function rechner(eingabe: string, anzeige: string, modus: 'D' | 'R'): SVGSVGElement {
  const s = blatt(270, 'Taschenrechner');
  s.append(el('rect', { x: 130, y: 20, width: 380, height: 230, rx: 18, fill: '#3b4654', stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('rect', { x: 152, y: 42, width: 336, height: 112, rx: 6, fill: '#dfe9d6', stroke: '#1e252d', 'stroke-width': 2 }));
  s.append(el('rect', { x: 164, y: 50, width: 28, height: 26, rx: 4, fill: C.INK }));
  T(s, 178, 63, modus, { fill: '#dfe9d6', 'font-weight': 700, 'font-size': 20 });
  txt(s, 166, 108, eingabe, { 'font-size': 24, 'font-family': 'monospace' });
  txt(s, 476, 143, anzeige, { 'font-size': 26, 'font-family': 'monospace', 'text-anchor': 'end' });
  ['SHIFT', 'sin', 'cos', 'tan', '='].forEach((t, i) => {
    const x = 152 + i * 68.5;
    s.append(el('rect', { x, y: 180, width: 62, height: 44, rx: 8, fill: i === 0 ? '#f0c95a' : i === 4 ? '#8fb7e6' : '#f4f6f8', stroke: '#1e252d', 'stroke-width': 1 }));
    T(s, x + 31, 202, t, { 'font-size': 20 });
  });
  return s;
}

/** Rampe mit Steigung: Höhe, waagrechte Länge, Neigungswinkel. */
export function rampe(p: { h: number; l: number; lh: string; ll: string; w: string; ges?: ('h' | 'w')[] }): SVGSVGElement {
  const L = 420, H = (L * p.h) / p.l, yb = 70 + H, s = blatt(yb + 90, 'Rampe');
  const A: P2 = [90, yb], Z: P2 = [90 + L, yb], B: P2 = [90 + L, yb - H], I = mitte(A, B, Z);
  boden(s, 40, yb, 560, 14);
  form(s, [A, Z, B], { fill: C.STAHL });
  if (H > 60) rechts(s, Z, A, B, 24);
  const g = new Set(p.ges ?? []);
  mass(s, A, Z, [I[0], 0], 52, p.ll);
  mass(s, B, Z, I, 44, p.lh, { ges: g.has('h') });
  winkel(s, A, Z, B, 190, p.w, { ges: g.has('w'), grund: C.STAHL, ...(H < 75 ? { lr: 150, dy: -28 - (150 * H) / L / 2, grund: '#fff' } : {}) });
  return s;
}

// ---------- Prüfungsaufgaben ----------

/** Seilbahn: Seil (Hypotenuse), waagrechter Abstand, Winkel oben zwischen Senkrechter und Seil. */
export function seilbahn(p: { s: number; b: number }): SVGSVGElement {
  const hoch = Math.sqrt(p.s ** 2 - p.b ** 2), h = 400, s = blatt(h, 'Seilbahn');
  const { P } = passe([[0, 0], [p.b, hoch]], { x: 110, y: 70, w: 400, h: 240 });
  const O = P([0, hoch]), U = P([p.b, 0]), Z = P([0, 0]), I = mitte(O, U, Z);
  form(s, [O, U, Z], { fill: '#eef3ea' });
  rechts(s, Z, O, U, 26);
  for (const q of [O, U]) kreis(s, q[0], q[1], 6);
  mass(s, O, U, I, 34, `${p.s} m`);
  mass(s, Z, U, I, 34, `${p.b} m`);
  winkel(s, O, Z, U, 52, 'α', { ges: true });
  return s;
}

/** Wandschwenkkran: waagrechter Ausleger, Stütze von unten zur Spitze, Winkel an der Spitze. */
export function schwenkkran(p: { A: number; w: number }, texte: { A: string; w: string }): SVGSVGElement {
  const L = 290, H = L * Math.tan(rad(p.w)), y0 = 92, s = blatt(y0 + H + 60, 'Wandschwenkkran');
  const O: P2 = [170, y0], T1: P2 = [170 + L, y0], U: P2 = [170, y0 + H], I = mitte(O, T1, U);
  boden(s, 84, y0 - 40, 24, H + 80);
  // Lager an der Wand, Säule dreht um ihre Achse
  for (const y of [y0 - 22, y0 + H + 22]) line(s, 108, y, 170, y, { 'stroke-width': 6, stroke: C.STAHLRAND });
  stab(s, 170, y0 - 22, 170, y0 + H + 22, 11);
  stab(s, ...O, ...T1, 9);
  stab(s, ...U, ...T1, 9);
  seil(s, T1[0], T1[1], T1[0], T1[1] + 100);
  kiste(s, T1[0] - 24, T1[1] + 100, 48, 40);
  bolzen(s, ...O); bolzen(s, ...U); bolzen(s, ...T1);
  rechts(s, O, T1, U, 30);
  mass(s, O, T1, I, 46, texte.A);
  winkel(s, T1, O, U, 92, texte.w);
  laengs(s, U, T1, I, 8, 'l', { ges: true });
  return s;
}

/** Deckel mit gedrehter quadratischer Öffnung. Achse der Öffnung trifft die Oberkante im Abstand x von der Mitte. */
export function deckel(p: { D: number; q: number; w: number }): SVGSVGElement {
  const S = 300, k = S / p.D, cx = 320, cy = 250, s = blatt(490, 'Deckel mit Öffnung');
  s.append(el('rect', { x: cx - S / 2, y: cy - S / 2, width: S, height: S, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
  const a = (p.q * k) / 2, w = rad(-p.w);
  const d = (x: number, y: number): P2 => [cx + x * Math.cos(w) - y * Math.sin(w), cy + x * Math.sin(w) + y * Math.cos(w)];
  form(s, [d(-a, -a), d(a, -a), d(a, a), d(-a, a)], { fill: '#fff' });
  const xp = (S / 2) * Math.tan(rad(p.w)), M: P2 = [cx, cy], O: P2 = [cx, cy - S / 2], X: P2 = [cx - xp, cy - S / 2];
  mittellinie(s, cx - S / 2 - 16, cy, cx + S / 2 + 16, cy);
  mittellinie(s, cx, cy - S / 2 - 16, cx, cy + S / 2 + 16);
  const ver: P2 = [cx + (X[0] - cx) * -1.06, cy + (X[1] - cy) * -1.06];
  mittellinie(s, X[0], X[1], ver[0], ver[1]);
  rechts(s, O, X, M, 20);
  mass(s, X, O, M, 40, 'x', { ges: true });
  mass(s, [cx - S / 2, cy + S / 2], [cx + S / 2, cy + S / 2], M, 46, `${p.D}`);
  mass(s, [cx - S / 2, cy - S / 2], [cx - S / 2, cy + S / 2], M, 46, `${p.D}`);
  winkel(s, M, O, X, 78, '', {});
  T(s, cx + 46, cy - 66, `${p.w}°`, { grund: '#fff' });
  T(s, cx + 52, cy + 40, `${p.q}`, { fill: C.L, grund: '#fff' });
  s.append(el('rect', { x: cx + 14, y: cy + 33, width: 14, height: 14, fill: '#fff', stroke: C.L, 'stroke-width': 1.8 }));
  return s;
}

/** Drehkran: Gelenk auf der Höhe e, Ausleger L unter α, Haken k unter der Spitze. Gesucht: Hubhöhe h. */
export function drehkran(p: { e: number; L: number; w: number; k: number }, t: { e: string; L: string; w: string; k: string }): SVGSVGElement {
  const hoch = p.e + p.L * Math.sin(rad(p.w)), k = 350 / hoch, yb = 410, s = blatt(446, 'Drehkran');
  const G: P2 = [250, yb - p.e * k], S: P2 = [250 + p.L * Math.cos(rad(p.w)) * k, yb - hoch * k], H: P2 = [S[0], S[1] + p.k * k];
  boden(s, 90, yb, 480, 16);
  // Unterwagen mit Rädern, Drehsäule
  for (const x of [G[0] - 46, G[0] - 4, G[0] + 38]) kreis(s, x, yb - 9, 9, { fill: C.GESTELL });
  form(s, [[G[0] - 66, yb - 18], [G[0] + 58, yb - 18], [G[0] + 34, yb - 44], [G[0] - 42, yb - 44]], { fill: C.GESTELL });
  s.append(el('rect', { x: G[0] - 20, y: G[1] - 2, width: 32, height: yb - 44 - G[1] + 2, fill: C.GESTELL, stroke: C.INK, 'stroke-width': 1.5 }));
  stab(s, ...G, ...S, 11);
  seil(s, S[0], S[1], H[0], H[1] - 8);
  s.append(el('path', { d: `M${H[0]},${H[1] - 10} v5 a7,7 0 1 1 -7,7`, fill: 'none', stroke: C.INK, 'stroke-width': 3 }));
  bolzen(s, ...G); bolzen(s, ...S);
  line(s, G[0], G[1], G[0] + 150, G[1], { stroke: C.GRAU, 'stroke-dasharray': '6 4' });
  winkel(s, G, [G[0] + 100, G[1]], S, 56, t.w, {});
  laengs(s, G, S, [G[0] + 300, G[1]], 10, t.L);
  const xm = S[0] + 92;
  mass(s, S, H, [0, H[1]], 92, t.k);
  line(s, H[0] + 8, H[1], xm + 6, H[1]);
  masslinie(s, [xm, H[1]], [xm, yb]);
  T(s, xm - 16, (H[1] + yb) / 2, 'h', { fill: C.R, 'font-weight': 700 });
  mass(s, G, [G[0], yb], [600, yb], 116, t.e, {});
  return s;
}

/** Träger an der Wand: Punkt U unten, M um u höher, Strebe s von M zur Spitze T (Winkel zur Wand nach unten gemessen), Träger l von U nach T. */
export function traeger(p: { u: number; s: number; w: number }, t: { u: string; s: string; w: string }): SVGSVGElement {
  const q = rad(180 - p.w), Tp: P2 = [p.s * Math.sin(q), p.u + p.s * Math.cos(q)], h = 440, s = blatt(h, 'Stahlkonstruktion');
  const { P } = passe([[0, 0], Tp], { x: 180, y: 60, w: 300, h: 320 });
  const U = P([0, 0]), M = P([0, p.u]), S = P(Tp);
  boden(s, U[0] - 34, 34, 26, h - 60);
  line(s, U[0] - 4, 34, U[0] - 4, h - 26, { 'stroke-width': 7, stroke: C.STAHLRAND });
  stab(s, ...M, ...S, 9);
  stab(s, ...U, ...S, 9);
  kraft(s, S[0], S[1], S[0], S[1] + 84, 'F', S[0] + 12, S[1] + 70, { 'font-size': FS });
  bolzen(s, ...U); bolzen(s, ...M); bolzen(s, ...S);
  // Winkelzahl rechts vom unteren Träger, mit Hinweislinie zum Bogen
  winkel(s, M, U, S, 38, '', {});
  const yw = M[1] + 14, xl = U[0] + ((U[1] - yw) / (U[1] - S[1])) * (S[0] - U[0]);
  line(s, M[0] + Math.sqrt(38 * 38 - 14 * 14), yw, xl + 18, yw);
  txt(s, xl + 22, yw + 7, t.w, { 'font-size': FS, 'font-weight': 500 });
  laengs(s, M, S, [S[0], U[1]], 9, t.s);
  neben(s, U, [U[0] + (S[0] - U[0]) * 0.46, U[1] + (S[1] - U[1]) * 0.46], [U[0], S[1]], 'l', { ges: true, ab: 12 });
  mass(s, M, U, [600, U[1]], 62, t.u);
  return s;
}

// ---------- Technik ----------

/** Platte mit Nullpunkt unten links und drei Bohrungen auf dem Lochkreis. φ = Winkel von P1 zur X-Achse. */
export function lochkreis(p: { xm: number; ym: number; R: number; phi: number }): SVGSVGElement {
  const B = 2 * p.xm, H = 2 * p.ym, s = blatt(440, 'Platte mit Lochkreis');
  const { P, k } = passe([[0, 0], [B, H]], { x: 120, y: 36, w: 420, h: 310 });
  const O = P([0, 0]), E = P([B, H]), M = P([p.xm, p.ym]), r = p.R * k;
  s.append(el('rect', { x: O[0], y: E[1], width: E[0] - O[0], height: O[1] - E[1], fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('circle', { cx: M[0], cy: M[1], r, fill: 'none', stroke: C.GRAU, 'stroke-dasharray': strichpunkt(2 * Math.PI * r, { zu: true }) }));
  mittellinie(s, M[0] - r - 24, M[1], M[0] + r + 24, M[1]);
  mittellinie(s, M[0], M[1] - r - 24, M[0], M[1] + r + 24);
  const pt = (g: number, q = r): P2 => [M[0] + q * Math.cos(rad(g)), M[1] - q * Math.sin(rad(g))];
  [0, 120, 240].forEach((d, i) => {
    const a = p.phi + d, q = pt(a), q1 = pt(a, r - 20), q2 = pt(a, r + 20);
    kreis(s, q[0], q[1], 12);
    mittellinie(s, q1[0], q1[1], q2[0], q2[1]);
    const l: P2 = i === 2 ? [q[0] - 34, q[1]] : pt(a, r + 36);
    T(s, l[0], l[1], `P_${i + 1}`, { 'font-weight': 600, grund: C.STAHL });
  });
  const q = pt(p.phi);
  line(s, M[0], M[1], q[0], q[1], { 'marker-end': ref(s, 'D') });
  winkel(s, M, pt(0), q, 62, '', {});
  T(s, M[0] + 33, M[1] + 22, `${p.phi}°`, { grund: C.STAHL });
  const rl = pt(p.phi + 24, r * 0.58);
  T(s, rl[0], rl[1], `R${p.R}`, { fill: C.L, grund: C.STAHL });
  // Nullpunkt der Maschine
  kreis(s, O[0], O[1], 10);
  s.append(el('path', { d: `M${O[0]},${O[1]} v-10 a10,10 0 0 1 10,10 z M${O[0]},${O[1]} v10 a10,10 0 0 1 -10,-10 z`, fill: C.INK }));
  mass(s, O, [M[0], O[1]], [O[0], 0], 46, `${p.xm}`);
  line(s, M[0], M[1] + r + 24, M[0], O[1]);
  mass(s, [O[0], M[1]], O, [600, O[1]], 46, `${p.ym}`);
  line(s, O[0], M[1], M[0] - r - 24, M[1]);
  T(s, E[0] + 40, O[1], '+X', { fill: C.GRAU });
  T(s, O[0], E[1] - 14, '+Y', { fill: C.GRAU });
  return s;
}

/** Sinuslineal auf der Messplatte: Zylinderabstand L, Endmass E, Winkel α. Werkstück mit waagrechter Oberseite. */
export function sinuslineal(p: { L: number; w: number }, t: { L: string; w: string; E: string; ges: 'E' | 'w' }): SVGSVGElement {
  const L = 330, r = 22, a = rad(p.w), E = L * Math.sin(a), yb = 110 + E + 2 * r + 60, s = blatt(yb + 40, 'Sinuslineal');
  const A: P2 = [130, yb - r], B: P2 = [130 + L * Math.cos(a), yb - r - E];
  // Punkt auf dem Lineal: u entlang, v rechtwinklig nach oben
  const q = (u: number, v: number): P2 => [A[0] + u * Math.cos(a) - v * Math.sin(a), A[1] - u * Math.sin(a) - v * Math.cos(a)];
  boden(s, 50, yb, 540, 16);
  // Werkstück: Unterseite schräg auf dem Lineal, Oberseite waagrecht
  const w1 = q(50, 46), w2 = q(L - 20, 46), yo = w2[1] - 14;
  form(s, [w1, w2, [w2[0], yo], [w1[0], yo]], { fill: '#f3e2c0' });
  form(s, [q(-34, 10), q(L + 34, 10), q(L + 34, 46), q(-34, 46)], { fill: C.STAHL });
  s.append(el('rect', { x: B[0] - 24, y: yb - E, width: 48, height: E, fill: '#d9c7e8', stroke: C.INK, 'stroke-width': 2 }));
  for (const z of [A, B]) { kreis(s, z[0], z[1], r, { fill: C.GESTELL }); kreis(s, z[0], z[1], 2.4, { fill: C.INK, stroke: 'none' }); }
  mittellinie(s, A[0] + r, A[1], A[0] + L * 0.66, A[1]);
  mittellinie(s, ...A, ...B);
  laengs(s, q(100, 28), q(L + 60, 28), q(0, 28 + 200), -10, t.L, { grund: C.STAHL });
  mass(s, [B[0] + 24, yb - E], [B[0] + 24, yb], [0, yb], 46, t.E, { ges: t.ges === 'E' });
  winkel(s, A, [A[0] + 100, A[1]], B, 168, t.w, { ges: t.ges === 'w', lr: 128, grund: '#fff' });
  return s;
}

export interface Schwalbe { w: number; h: number; n: number; d: number; alpha: number }
/** Schwalbenschwanzführung im Schnitt mit zwei Prüfzylindern. w = Öffnung, n = senkrechter Absatz, h = ganze Tiefe. */
export function schwalbe(p: Schwalbe, o: { ges?: boolean } = {}): SVGSVGElement {
  const b = p.w + (2 * (p.h - p.n)) / Math.tan(rad(p.alpha)), k = 300 / b, s = blatt(420, 'Schwalbenschwanzführung');
  const cx = 300, y0 = 100, yu = y0 + p.h * k, yn = y0 + p.n * k, X = (x: number) => cx + x * k;
  form(s, [[70, y0], [X(-p.w / 2), y0], [X(-p.w / 2), yn], [X(-b / 2), yu], [X(b / 2), yu], [X(p.w / 2), yn], [X(p.w / 2), y0], [530, y0], [530, yu + 60], [70, yu + 60]], { fill: ref(s, 'hat') });
  const e = p.d / 2 / Math.tan(rad(p.alpha / 2)), r = (p.d / 2) * k, zl = X(-b / 2 + e), zr = X(b / 2 - e), yz = yu - r;
  for (const x of [zl, zr]) {
    kreis(s, x, yz, r, { fill: '#e6e0f2' });
    mittellinie(s, x, yz - r - 8, x, yz + r + 8);
  }
  T(s, zl, yz, `⌀${p.d}`, { fill: C.L, 'font-size': 20, grund: '#e6e0f2' });
  mittellinie(s, zr - r - 8, yz, zr + r + 8, yz);
  // x zwischen den Zylindern
  if (zr - r - (zl + r) >= 34) masslinie(s, [zl + r, yz], [zr - r, yz]);
  T(s, (zl + zr) / 2, yz - 18, 'x', { fill: C.R, 'font-weight': 700 });
  mass(s, [X(-p.w / 2), y0], [X(p.w / 2), y0], [cx, yu], 40, `${p.w}`);
  mass(s, [X(-b / 2), yu], [X(b / 2), yu], [cx, 0], 96, 'b', { ges: o.ges !== false });
  mass(s, [530, y0], [530, yu], [0, yu], 40, `${p.h}`);
  line(s, X(b / 2), yu, 530, yu, { stroke: C.INK, 'stroke-width': 1 });
  // Absatz n links, Pfeile von aussen
  const xn = 46;
  line(s, 70, y0, xn - 6, y0); line(s, xn - 6, yn, X(-p.w / 2), yn);
  line(s, xn, y0 - 26, xn, y0, { 'marker-end': ref(s, 'D') }); line(s, xn, yn + 26, xn, yn, { 'marker-end': ref(s, 'D') }); line(s, xn, y0, xn, yn);
  T(s, xn, y0 - 38, `${p.n}`, { fill: C.L });
  const V: P2 = [X(p.w / 2), yn];
  line(s, V[0], V[1], V[0] + 96, V[1]);
  winkel(s, V, [V[0] + 50, V[1]], [X(b / 2), yu], 70, `${p.alpha}°`, { grund: '#d6d6d6' });
  return s;
}

/** Drehteil mit Kegel: Zylinder ⌀D links, Kegel bis ⌀d rechts, Kegellänge l. */
export function drehteil(p: { D: number; d: number; l: number }): SVGSVGElement {
  const k = Math.min(250 / p.l, 190 / p.D), s = blatt(390, 'Drehteil mit Kegel'), y = 180;
  const x0 = 150, x1 = 250, x2 = x1 + p.l * k, R = (p.D / 2) * k, r = (p.d / 2) * k;
  form(s, [[x0, y - R], [x1, y - R], [x1, y + R], [x0, y + R]], { fill: C.STAHL });
  form(s, [[x1, y - R], [x2, y - r], [x2, y + r], [x1, y + R]], { fill: '#c5dcf4' });
  mittellinie(s, x0 - 20, y, x2 + 24, y);
  const spitze = x1 + (p.l * k * p.D) / (p.D - p.d), m = x1 + (x2 - x1) * 0.5, rb = spitze - m;
  winkel(s, [spitze, y], [x1, y - R], [x1, y + R], rb, '', {});
  T(s, m - 24, y, 'α', { fill: C.R, 'font-weight': 700, grund: '#c5dcf4' });
  mass(s, [x0, y - R], [x0, y + R], [400, y], 42, `⌀${p.D}`);
  mass(s, [x2, y - r], [x2, y + r], [0, y], 60, `⌀${p.d}`);
  line(s, x2, y + r, x2, y + R);
  mass(s, [x1, y + R], [x2, y + R], [x1, 0], 46, `${p.l}`);
  return s;
}

/** Schrägstirnrad in der Draufsicht: Achse waagrecht, Zahnflanken unter β zur Achse. */
export function schraegrad(p: { beta: number }, lw: string): SVGSVGElement {
  const s = blatt(330, 'Schrägverzahntes Stirnrad'), cx = 320, cy = 165, W = 230, H = 250, b = rad(p.beta);
  s.append(el('rect', { x: cx - W / 2 - 70, y: cy - 30, width: W + 98, height: 60, fill: C.GESTELL, stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('rect', { x: cx - W / 2, y: cy - H / 2, width: W, height: H, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
  mittellinie(s, cx - W / 2 - 92, cy, cx + W / 2 + 40, cy);
  for (const y of [cy - H / 2 + 14, cy + H / 2 - 14]) mittellinie(s, cx - W / 2 - 12, y, cx + W / 2 + 12, y);
  // drei schmale Linien zeigen die Richtung der Zahnflanken
  for (const v of [-22, 0, 22]) {
    const dx = W / 2 - 12;
    line(s, cx - dx, cy + v + dx * Math.tan(b), cx + dx, cy + v - dx * Math.tan(b), { 'stroke-width': v ? 1 : 1.6 });
  }
  const V: P2 = [cx - 103, cy + 103 * Math.tan(b)];
  line(s, V[0], V[1], V[0] + 270, V[1], { stroke: C.GRAU });
  line(s, ...V, V[0] + 270 * Math.cos(b), V[1] - 270 * Math.sin(b), { stroke: C.GRAU });
  winkel(s, V, [V[0] + 100, V[1]], [cx, cy], 262, lw, { lr: 262 + 14 + textBreite(lw, FS) / 2, dy: 2, grund: '#fff' });
  return s;
}

/** Schlitten, an dem eine schräge Kraft zieht. Kräfteparallelogramm massstäblich. */
export function schraegkraft(p: { F: number; w: number }, t: { F: string; w: string }): SVGSVGElement {
  const L = 220, a = rad(p.w), yb = 270, s = blatt(310, 'Schräge Kraft am Schlitten');
  boden(s, 60, yb, 520, 16);
  s.append(el('rect', { x: 110, y: yb - 76, width: 150, height: 76, rx: 4, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
  const O: P2 = [260, yb - 46], E: P2 = [O[0] + L * Math.cos(a), O[1] - L * Math.sin(a)];
  line(s, E[0], E[1], E[0], O[1], { stroke: C.F, 'stroke-dasharray': '5 4' });
  line(s, E[0], E[1], O[0], E[1], { stroke: C.F, 'stroke-dasharray': '5 4' });
  kraft(s, O[0], O[1], E[0], O[1]);
  kraft(s, O[0], O[1], O[0], E[1]);
  kraft(s, O[0], O[1], E[0], E[1]);
  T(s, (O[0] + E[0]) / 2 + 10, O[1] + 20, 'F_x', { fill: C.F, 'font-weight': 700 });
  T(s, O[0] - 22, (O[1] + E[1]) / 2 - 14, 'F_y', { fill: C.F, 'font-weight': 700 });
  txt(s, E[0] + 10, E[1] - 4, t.F, { fill: C.F, 'font-size': FS, 'font-weight': 600 });
  winkel(s, O, [E[0], O[1]], E, 74, t.w, { grund: '#fff' });
  bolzen(s, ...O);
  return s;
}

// ---------- Schiefwinklig ----------

/** Wandausleger aus zwei Trägern: x oben, y unten, Winkel zur Wand. */
export function ausleger(p: { h: number; o: number; u: number }, t: { h: string; o: string; u: string; L?: string }): SVGSVGElement {
  const g = 180 - p.o - p.u, y = (p.h * Math.sin(rad(p.o))) / Math.sin(rad(g)), Tp: P2 = [y * Math.sin(rad(p.u)), y * Math.cos(rad(p.u))];
  const hB = 450, s = blatt(hB, 'Wandausleger');
  const { P } = passe([[0, 0], [0, p.h], Tp], { x: 170, y: 50, w: 320, h: 290 });
  const U = P([0, 0]), O = P([0, p.h]), S = P(Tp), I = mitte(U, O, S);
  boden(s, U[0] - 44, O[1] - 24, 22, U[1] - O[1] + 48);
  for (const q of [U, O]) form(s, [[q[0] - 22, q[1] - 16], q, [q[0] - 22, q[1] + 16]], { fill: C.GESTELL });
  line(s, ...U, ...O, { stroke: C.GRAU, 'stroke-dasharray': strichpunkt(Math.hypot(O[0] - U[0], O[1] - U[1])) });
  stab(s, ...O, ...S, 9); stab(s, ...U, ...S, 9);
  bolzen(s, ...U); bolzen(s, ...O); bolzen(s, ...S);
  winkel(s, O, U, S, 40, t.o); winkel(s, U, O, S, 40, t.u);
  laengs(s, O, S, I, 9, 'x', { ges: true });
  laengs(s, U, S, I, 9, 'y');
  mass(s, O, U, I, 74, t.h);
  line(s, S[0], S[1] + 8, S[0], U[1] + 62); line(s, U[0], U[1] + 8, U[0], U[1] + 62);
  masslinie(s, [U[0], U[1] + 56], [S[0], U[1] + 56]);
  T(s, (U[0] + S[0]) / 2, U[1] + 40, 'l', { fill: C.R, 'font-weight': 700 });
  return s;
}

/** Symmetrischer Dachbinder: äusserer Stab s, innerer Stab i, Winkel δ dazwischen, gesucht Stab a (Spitze – Knoten). */
export function fachwerk(p: { s: number; i: number; w: number }, t: { s: string; i: string; w: string }): SVGSVGElement {
  const e = 42, s = blatt(390, 'Dachbinder');
  const S0: P2 = [p.s * Math.cos(rad(e)), p.s * Math.sin(rad(e))], N0: P2 = [p.i * Math.cos(rad(e - p.w)), p.i * Math.sin(rad(e - p.w))];
  const { P } = passe([[0, 0], [2 * S0[0], S0[1]]], { x: 70, y: 46, w: 500, h: 290 });
  const A = P([0, 0]), B = P([2 * S0[0], 0]), S = P(S0), N = P(N0), M = P([2 * S0[0] - N0[0], N0[1]]);
  for (const q of [A, B]) {
    boden(s, q[0] - 34, q[1] + 24, 68, 12);
    form(s, [q, [q[0] - 16, q[1] + 24], [q[0] + 16, q[1] + 24]], { fill: C.GESTELL });
  }
  mittellinie(s, S[0], S[1] - 20, S[0], A[1] + 10);
  for (const [u, v] of [[A, S], [B, S], [A, N], [B, M], [N, M], [M, S]] as [P2, P2][]) stab(s, ...u, ...v, 8);
  stab(s, ...N, ...S, 8);
  for (const q of [A, B, S, N, M]) bolzen(s, ...q);
  winkel(s, A, S, N, 96, t.w, {});
  laengs(s, A, S, [A[0] + 300, A[1]], 10, t.s);
  laengs(s, [A[0] + (N[0] - A[0]) * 0.36, A[1] + (N[1] - A[1]) * 0.36], N, S, 10, t.i);
  neben(s, N, S, [S[0] + 80, (N[1] + S[1]) / 2], 'a', { ges: true, ab: 9 });
  return s;
}

/** Grundplatte mit drei Bohrungen. P3 links, P2 rechts (Abstand e), P1 darunter mit den Abständen f (zu P3) und g (zu P2). */
export function grundplatte(p: { e: number; f: number; g: number }): SVGSVGElement {
  const cd = (p.e ** 2 + p.g ** 2 - p.f ** 2) / (2 * p.e * p.g), x = p.g * cd, y = p.g * Math.sqrt(1 - cd * cd);
  const s = blatt(400, 'Grundplatte');
  const { P } = passe([[0, 0], [p.e, -y]], { x: 170, y: 120, w: 300, h: 200 });
  const A = P([0, 0]), B = P([p.e, 0]), K = P([p.e - x, -y]);
  s.append(el('rect', { x: A[0] - 50, y: A[1] - 44, width: B[0] - A[0] + 100, height: K[1] - A[1] + 92, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
  mittellinie(s, A[0] - 24, A[1], B[0] + 24, B[1]);
  line(s, ...A, ...K, { stroke: C.L }); line(s, ...B, ...K, { stroke: C.L });
  for (const q of [A, B, K]) { kreis(s, q[0], q[1], 14); mittellinie(s, q[0] - 22, q[1], q[0] + 22, q[1]); mittellinie(s, q[0], q[1] - 22, q[0], q[1] + 22); }
  T(s, A[0] - 28, A[1] - 22, 'P_3', { 'font-weight': 600 });
  T(s, B[0] + 28, B[1] - 22, 'P_2', { 'font-weight': 600 });
  T(s, K[0] - 34, K[1] + 24, 'P_1', { 'font-weight': 600 });
  laengs(s, A, K, B, 6, `${p.f}`, { grund: C.STAHL });
  laengs(s, B, K, A, 6, `${p.g}`, { grund: C.STAHL });
  mass(s, A, B, K, 78, `${p.e}`);
  winkel(s, B, A, K, 48, 'β', { ges: true });
  const xr = B[0] + 92, yo = K[1] + 78;
  line(s, B[0] + 22, B[1], xr + 6, B[1]); line(s, K[0] + 22, K[1], xr + 6, K[1]);
  masslinie(s, [xr, B[1]], [xr, K[1]]);
  T(s, xr - 16, (B[1] + K[1]) / 2, 'y', { fill: C.R, 'font-weight': 700 });
  line(s, K[0], K[1] + 22, K[0], yo + 6); line(s, B[0], B[1] + 22, B[0], yo + 6);
  if (B[0] - K[0] >= 34) masslinie(s, [K[0], yo], [B[0], yo]);
  T(s, (K[0] + B[0]) / 2, yo - 15, 'x', { fill: C.R, 'font-weight': 700 });
  return s;
}

/** Kurbeltrieb: Kurbel r unter φ, Kurbelstange L, Winkel β, Restweg x bis zum oberen Totpunkt. */
export function kurbeltrieb(p: { r: number; L: number; w: number }, t: { w: string }): SVGSVGElement {
  const b = Math.asin((p.r * Math.sin(rad(p.w))) / p.L), k = 400 / (p.r + p.L), y = 160, M: P2 = [158, y], R = p.r * k;
  const Z: P2 = [M[0] + R * Math.cos(rad(p.w)), y - R * Math.sin(rad(p.w))], K: P2 = [Z[0] + p.L * k * Math.cos(b), y], OT = M[0] + (p.r + p.L) * k;
  const s = blatt(310, 'Kurbeltrieb');
  kreis(s, M[0], M[1], R, { fill: HELL, 'stroke-width': 1.5 });
  // Zylinder im Schnitt, Kolben
  const xz = Math.min(K[0] - 46, M[0] + R + 120);
  boden(s, xz, y - 52, OT + 44 - xz, 14); boden(s, xz, y + 38, OT + 44 - xz, 14);
  s.append(el('rect', { x: K[0] - 30, y: y - 38, width: 50, height: 76, fill: C.GESTELL, stroke: C.INK, 'stroke-width': 2 }));
  mittellinie(s, M[0] - R - 16, y, OT + 60, y);
  stab(s, ...M, ...Z, 10); stab(s, ...Z, ...K, 9);
  bolzen(s, ...M); bolzen(s, ...Z); bolzen(s, ...K);
  winkel(s, M, [M[0] + 50, y], Z, Math.min(46, R * 0.5), t.w, { grund: HELL });
  winkel(s, K, M, Z, 150, '', {});
  const ml: P2 = [K[0] - 118 * Math.cos(b / 2), y - 118 * Math.sin(b / 2)];
  T(s, ml[0], ml[1], 'β', { fill: C.R, 'font-weight': 700 });
  laengs(s, [M[0] + (Z[0] - M[0]) * 0.4, M[1] + (Z[1] - M[1]) * 0.4], Z, K, 8, 'r');
  laengs(s, Z, [Z[0] + (K[0] - Z[0]) * 0.5, Z[1] + (y - Z[1]) * 0.5], [Z[0], 400], 10, 'L');
  const ym = y + 96;
  line(s, K[0], y + 8, K[0], ym + 6); line(s, OT, y, OT, ym + 6);
  if (OT - K[0] >= 34) masslinie(s, [K[0], ym], [OT, ym]);
  else {
    line(s, K[0] - 24, ym, K[0], ym, { 'marker-end': ref(s, 'D') }); line(s, OT + 24, ym, OT, ym, { 'marker-end': ref(s, 'D') }); line(s, K[0], ym, OT, ym);
  }
  T(s, (K[0] + OT) / 2, ym + 22, 'x', { fill: C.R, 'font-weight': 700 });
  T(s, OT + 26, y + 74, 'OT', { fill: C.GRAU });
  return s;
}
