// Bilder zum Kapitel Pythagoras. Eigene Zeichnungen, alle massstäblich aus den Werten gerechnet.
// Beschriftung: '*x = …' = gesuchte Grösse, violett (nur in Lösungsbildern). Gelb = rechtwinkliges Hilfsdreieck der Lösung.
import { C, LB, MASS, blatt, el, kraft, geschw, line, massH, massV, mittellinie, ref, resultierende, stab, txt, strichpunkt } from '../../../core/draw/svg';

type S = SVGSVGElement;
export type P = [number, number];
type O = Record<string, string | number>;
const PI = Math.PI;
const FS = 21;
const GELB = '#ffe38a';
const H3 = Math.sqrt(3) / 2;

// ---------- Grundformen ----------
const add = (a: P, b: P, k = 1): P => [a[0] + k * b[0], a[1] + k * b[1]];
const len = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const richtung = (a: P, b: P): P => { const l = len(a, b); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
const pkt = (p: P[]) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
const poly = (s: S, p: P[], fill: string = C.STAHL, o: O = {}) => s.append(el('polygon', { points: pkt(p), fill, stroke: C.INK, 'stroke-width': LB.breit, 'stroke-linejoin': 'round', ...o }));
const kr = (s: S, x: number, y: number, r: number, fill = '#fff', o: O = {}) => s.append(el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: r.toFixed(1), fill, stroke: C.INK, 'stroke-width': LB.breit, ...o }));
const pf = (s: S, d: string, o: O = {}) => s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': LB.breit, 'stroke-linejoin': 'round', ...o }));
const kante = (s: S, a: P, b: P, o: O = {}) => line(s, a[0], a[1], b[0], b[1], { 'stroke-width': LB.breit, ...o });
/** Strich-Zweipunktlinie (Lichtkante, ehemalige Kontur) der Länge len, Muster nach TB S. 68. */
const strichzwei = (len: number) => ({ 'stroke-dasharray': strichpunkt(len, { punkte: 2 }), stroke: C.GRAU, 'stroke-width': LB.schmal });

/** Beschriftung eines Masses: blau, gesuchte Grösse in der Lösung violett. */
function wort(s: S, x: number, y: number, t: string, o: O = {}) {
  if (!t) return;
  const res = t.startsWith('*');
  txt(s, x, y, res ? t.slice(1) : t, { 'font-size': FS, 'text-anchor': 'middle', fill: res ? C.R : C.L, 'font-weight': 600, 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 4, ...o });
}
/** Geschätzte Textbreite bei Schriftgrösse FS. */
const breite = (t: string) => t.replace(/[*_]/g, '').length * 12;
/** Waagrechtes Mass mit massH, Masszahl in gut lesbarer Grösse. */
function mH(s: S, x1: number, x2: number, y: number, t: string, ya: number, yb = ya) {
  massH(s, x1, x2, y, '', ya, yb);
  // Platzmangel: Masszahl in der Verlängerung der Masslinie
  if (breite(t) > x2 - x1 - 4) wort(s, x2 + 12, y + 7, t, { 'text-anchor': 'start' });
  else wort(s, (x1 + x2) / 2, y - 8, t);
}
/** Senkrechtes Mass mit massV, Masszahl links der Masslinie, von rechts lesbar. */
function mV(s: S, y1: number, y2: number, x: number, t: string, xa: number, xb = xa) {
  const nah = Math.abs(xa - x) < Math.abs(xb - x) ? xa : xb;
  massV(s, y1, y2, x, '', nah);
  if (xa !== nah) line(s, xa, y1, nah, y1);
  if (xb !== nah) line(s, xb, y2, nah, y2);
  const my = (y1 + y2) / 2, tx = x - 8;
  wort(s, tx, my, t, { transform: `rotate(-90 ${tx.toFixed(1)} ${my.toFixed(1)})` });
}
/** Kleines senkrechtes Mass: Pfeile von aussen, Masszahl daneben. */
function mVklein(s: S, y1: number, y2: number, x: number, t: string, xa: number, xb: number) {
  line(s, xa, y1, x + MASS.ueberstand, y1);
  line(s, xb, y2, x + MASS.ueberstand, y2);
  line(s, x, y1 - 30, x, y1, { 'marker-end': ref(s, 'D') });
  line(s, x, y2 + 30, x, y2, { 'marker-end': ref(s, 'D') });
  line(s, x, y1, x, y2);
  wort(s, x + 14, (y1 + y2) / 2 + 7, t, { 'text-anchor': 'start' });
}
/** Schräg liegender Text, immer von unten oder rechts lesbar. off = Abstand über der Linie. */
function schraeg(s: S, m: P, u: P, off: number, t: string) {
  let g = (Math.atan2(u[1], u[0]) * 180) / PI;
  if (g > 89.9) g -= 180;
  if (g <= -90.1) g += 180;
  const a = (g * PI) / 180, x = m[0] + off * Math.sin(a), y = m[1] - off * Math.cos(a);
  wort(s, x, y, t, { transform: `rotate(${g.toFixed(2)} ${x.toFixed(1)} ${y.toFixed(1)})` });
}
/** Schräges Mass parallel zu A–B im Abstand off (Vorzeichen = Seite). */
function mS(s: S, a: P, b: P, off: number, t: string) {
  const u = richtung(a, b), n: P = [-u[1], u[0]], z = off + Math.sign(off) * MASS.ueberstand;
  const a1 = add(a, n, off), b1 = add(b, n, off), a2 = add(a, n, z), b2 = add(b, n, z);
  line(s, a[0], a[1], a2[0], a2[1]);
  line(s, b[0], b[1], b2[0], b2[1]);
  line(s, a1[0], a1[1], b1[0], b1[1], { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  schraeg(s, [(a1[0] + b1[0]) / 2, (a1[1] + b1[1]) / 2], u, 8, t);
}
/** Durchmesser: Masslinie durch die Mitte unter dem Winkel grad. Der Text steht auf der Verlängerung aussen. */
function mD(s: S, m: P, r: number, grad: number, t: string, aus = 84) {
  const a = (grad * PI) / 180, u: P = [Math.cos(a), -Math.sin(a)];
  const p = add(m, u, -r), q = add(m, u, r), e = add(m, u, r + aus);
  line(s, p[0], p[1], q[0], q[1], { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  line(s, q[0], q[1], e[0], e[1]);
  schraeg(s, add(m, u, r + aus - breite(t) / 2 - 4), u, 8, t);
}
/** Rechter Winkel: Viertelkreis mit Punkt. u, v = Richtungen der Schenkel. */
function rechts(s: S, p: P, u: P, v: P, r = 26, punkt: P = [u[0] + v[0], u[1] + v[1]]) {
  const a = add(p, u, r), b = add(p, v, r), w = u[0] * v[1] - u[1] * v[0] > 0 ? 1 : 0;
  const l = Math.hypot(...punkt), c = add(p, punkt, (r * 0.58) / l);
  pf(s, `M${a[0].toFixed(1)},${a[1].toFixed(1)} A${r},${r} 0 0 ${w} ${b[0].toFixed(1)},${b[1].toFixed(1)}`, { 'stroke-width': 1.4 });
  s.append(el('circle', { cx: c[0].toFixed(1), cy: c[1].toFixed(1), r: 2.4, fill: C.INK }));
}
/** Beschriftung neben der Seite P–Q, auf der Seite, die von `weg` abgewandt ist. */
function seite(s: S, p: P, q: P, weg: P, t: string, o: O = {}) {
  if (!t) return;
  const u = richtung(p, q), m: P = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  let n: P = [-u[1], u[0]];
  if ((weg[0] - m[0]) * n[0] + (weg[1] - m[1]) * n[1] > 0) n = [-n[0], -n[1]];
  const halb = t.length * 5.6, anker = n[0] > 0.45 ? 'start' : n[0] < -0.45 ? 'end' : 'middle';
  const off = 13 + (anker === 'middle' ? Math.abs(n[0]) * halb : 0), z = add(m, n, off);
  wort(s, z[0], z[1] + 7 + n[1] * 8, t, { 'text-anchor': anker, ...o });
}
interface DreiO { kat1?: string; kat2?: string; hyp?: string; ges?: 'kat1' | 'kat2' | 'hyp'; fuell?: boolean; r?: number }
/** Rechtwinkliges Hilfsdreieck der Lösung. W = Ecke mit dem rechten Winkel. kat1 = W–A, kat2 = W–B. */
function hilfe(s: S, W: P, A: P, B: P, o: DreiO = {}) {
  if (o.fuell !== false) poly(s, [W, A, B], GELB, { 'stroke-width': 0, 'fill-opacity': 0.8 });
  const z = (a: P, b: P, k: DreiO['ges']) => line(s, a[0], a[1], b[0], b[1], { stroke: o.ges === k ? C.R : C.L, 'stroke-width': 3, 'stroke-linecap': 'round' });
  z(W, A, 'kat1'); z(W, B, 'kat2'); z(A, B, 'hyp');
  rechts(s, W, richtung(W, A), richtung(W, B), o.r ?? Math.min(22, len(W, A) * 0.45, len(W, B) * 0.45));
  if (o.kat1) seite(s, W, A, B, o.kat1);
  if (o.kat2) seite(s, W, B, A, o.kat2);
  if (o.hyp) seite(s, A, B, W, o.hyp);
}
const pfeilKreuz = (s: S, x: number, y: number, r: number) => { mittellinie(s, x - r, y, x + r, y); mittellinie(s, x, y - r, x, y + r); };
/** Schraffierte Fläche (geschnitten) mit Umriss. */
function schnitt(s: S, d: string) {
  const id = s.getAttribute('data-mid') + 'py';
  if (!s.querySelector(`#${id}`)) s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 10, height: 10, patternTransform: 'rotate(45)' },
    el('rect', { width: 10, height: 10, fill: '#d6e3f1' }), el('line', { x1: 5, y1: 0, x2: 5, y2: 10, stroke: '#3d4b5c', 'stroke-width': 1 })));
  pf(s, d, { fill: `url(#${id})` });
}
/** Wand: Schraffur hinter einer breiten Linie. seite = wohin die Schraffur zeigt. */
function wand(s: S, x1: number, y1: number, x2: number, y2: number, tief: P) {
  const l = Math.hypot(x2 - x1, y2 - y1), u: P = [(x2 - x1) / l, (y2 - y1) / l];
  for (let t = 6; t < l; t += 13) line(s, x1 + u[0] * t, y1 + u[1] * t, x1 + u[0] * t + tief[0], y1 + u[1] * t + tief[1], { stroke: C.GRAU });
  kante(s, [x1, y1], [x2, y2]);
}

// ---------- Dreieck allgemein ----------
export interface DreieckO {
  a: number; b: number;
  /** Drehung in Grad */
  rot?: number;
  /** Beschriftung: Kathete a, Kathete b, Hypotenuse */
  la?: string; lb?: string; lc?: string;
  /** Quadrate über den Seiten */
  quadrate?: [string, string, string];
  farben?: boolean;
}
export function dreieck(o: DreieckO): S {
  const w = ((o.rot ?? 0) * PI) / 180, c = Math.cos(w), k = Math.sin(w);
  const dreh = ([x, y]: P): P => [x * c - y * k, x * k + y * c];
  // Ecke W im Ursprung, a nach rechts, b nach oben
  const roh: P[] = ([[0, 0], [o.a, 0], [0, -o.b]] as P[]).map(dreh);
  const n: P = [o.b, -o.a]; // nach aussen über der Hypotenuse (Länge = c)
  const q: P[][] = o.quadrate ? [
    [[0, 0], [o.a, 0], [o.a, o.a], [0, o.a]],
    [[0, 0], [0, -o.b], [-o.b, -o.b], [-o.b, 0]],
    [[o.a, 0], [0, -o.b], [n[0], -o.b + n[1]], [o.a + n[0], n[1]]],
  ].map((f) => (f as P[]).map(dreh)) : [];
  const alle = [...roh, ...q.flat()], xs = alle.map((p) => p[0]), ys = alle.map((p) => p[1]);
  const bx = Math.max(...xs) - Math.min(...xs), by = Math.max(...ys) - Math.min(...ys);
  const m = o.quadrate ? Math.min(520 / bx, 400 / by) : Math.min(330 / bx, 230 / by), h = by * m + (o.quadrate ? 30 : 84);
  const s = blatt(Math.round(h), 'Rechtwinkliges Dreieck');
  const x0 = 320 - ((Math.max(...xs) + Math.min(...xs)) / 2) * m, y0 = h / 2 - ((Math.max(...ys) + Math.min(...ys)) / 2) * m;
  const z = ([x, y]: P): P => [x0 + x * m, y0 + y * m];
  const [W, A, B] = roh.map(z);
  q.forEach((f, i) => {
    const ff = f.map(z);
    poly(s, ff, ['#cfe3f7', '#d3e6cd', '#e3d8f5'][i]);
  });
  poly(s, [W, A, B], o.quadrate ? '#fff' : '#eaf2fb');
  q.forEach((f, i) => {
    const ff = f.map(z), t = o.quadrate![i], fx = ff.map((p) => p[0]), fy = ff.map((p) => p[1]), mitte = (v: number[]) => (Math.min(...v) + Math.max(...v)) / 2;
    // Kleines Quadrat: Text daneben, sonst geht er über die Kanten (über a: rechts, über b: darunter)
    const eng = i < 2 && len(ff[0], ff[1]) < breite(t) + 6;
    if (eng && i === 0) wort(s, Math.max(...fx) + 10, mitte(fy) + 7, t, { fill: C.INK, 'text-anchor': 'start' });
    else if (eng) wort(s, Math.min(Math.min(...fx), 630 - breite(t)), Math.max(...fy) + 26, t, { fill: C.INK, 'text-anchor': 'start' });
    else wort(s, mitte(fx), mitte(fy) + 7, t, { fill: C.INK, 'stroke-width': 0 });
  });
  rechts(s, W, richtung(W, A), richtung(W, B), Math.min(30, len(W, A) * 0.45, len(W, B) * 0.45));
  if (!o.quadrate) {
    seite(s, W, A, B, o.la ?? '');
    seite(s, W, B, A, o.lb ?? '');
    seite(s, A, B, W, o.lc ?? '');
  }
  return s;
}

// ---------- Rahmen mit Strebe ----------
/** a = Breite, b = Höhe. e = gemessene Diagonale: Dann ist der Rahmen so schief gezeichnet wie gemessen. */
export function rahmen(o: { a: number; b: number; la: string; lb: string; le: string; e?: number; strebe?: boolean; loes?: boolean }): S {
  const m = Math.min(380 / o.a, 230 / o.b), a = o.a * m, b = o.b * m;
  // Winkel an der Ecke unten rechts aus den drei Seiten (Kosinussatz nur fürs Zeichnen)
  const cosW = o.e ? (o.a ** 2 + o.b ** 2 - o.e ** 2) / (2 * o.a * o.b) : 0, dx = -b * cosW, dy = b * Math.sqrt(1 - cosW ** 2);
  const s = blatt(Math.round(dy + 130), 'Rahmen mit Diagonale'), x = 145, y = dy + 40;
  const U: P = [x, y], V: P = [x + a, y], X: P = [x + a + dx, y - dy], Y: P = [x + dx, y - dy];
  if (o.strebe) stab(s, U[0], U[1], X[0], X[1], 12);
  for (const [f, w] of [[C.STAHLRAND, 18], [C.STAHL, 14]] as const) s.append(el('polygon', { points: pkt([U, V, X, Y]), fill: 'none', stroke: f, 'stroke-width': w, 'stroke-linejoin': 'miter' }));
  for (const [p, q] of [[U, V], [V, X], [X, Y], [Y, U]]) mittellinie(s, p[0], p[1], q[0], q[1]);
  if (o.strebe) mittellinie(s, U[0], U[1], X[0], X[1]);
  if (o.loes) hilfe(s, V, U, X, { ges: o.le.startsWith('*') ? 'hyp' : undefined });
  else if (!o.strebe) line(s, U[0], U[1], X[0], X[1], { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  mH(s, U[0], V[0], y + 55, o.la, y);
  mV(s, Y[1], U[1], x - 50, o.lb, Math.min(Y[0], U[0]));
  schraeg(s, [(U[0] + X[0]) / 2, (U[1] + X[1]) / 2], richtung(U, X), 14, o.le);
  return s;
}

// ---------- Quader ----------
export function quader(o: { a: number; b: number; c: number; la: string; lb: string; lc: string; l1: string; l2: string; loes?: boolean }): S {
  const t = 0.5 * Math.SQRT1_2; // Tiefe unter 45°, halb verkürzt
  const m = Math.min(360 / (o.a + t * o.b), 240 / (o.c + t * o.b)), a = o.a * m, b = o.b * m * t, c = o.c * m;
  const h = c + b + 110, s = blatt(Math.round(h), 'Quader'), x = 320 - (a + b) / 2, y = h - 66;
  const p = (i: number, j: number, k: number): P => [x + i * a + j * b, y - j * b - k * c];
  poly(s, [p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1)], '#dbe9f8');
  poly(s, [p(1, 0, 0), p(1, 1, 0), p(1, 1, 1), p(1, 0, 1)], '#a9cbee');
  poly(s, [p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1)], '#c4dcf5');
  if (o.loes) hilfe(s, p(1, 1, 0), p(0, 0, 0), p(1, 1, 1), { ges: 'hyp' });
  const v = { 'stroke-dasharray': '8 4', 'stroke-width': LB.schmal };
  kante(s, p(0, 0, 0), p(0, 1, 0), v); kante(s, p(0, 1, 0), p(1, 1, 0), v); kante(s, p(0, 1, 0), p(0, 1, 1), v);
  if (!o.loes) {
    const d = (q: P) => line(s, p(0, 0, 0)[0], p(0, 0, 0)[1], q[0], q[1], { stroke: C.L, 'stroke-width': 3 });
    d(p(1, 1, 0)); d(p(1, 1, 1));
  }
  const mi = (q: P, f = 0.5): P => add(p(0, 0, 0), [q[0] - p(0, 0, 0)[0], q[1] - p(0, 0, 0)[1]], f);
  schraeg(s, mi(p(1, 1, 0), 0.62), richtung(p(0, 0, 0), p(1, 1, 0)), -22, o.l1);
  schraeg(s, mi(p(1, 1, 1), 0.48), richtung(p(0, 0, 0), p(1, 1, 1)), 9, o.l2);
  mH(s, x, x + a, y + 48, o.la, y);
  mV(s, y - c, y, x - 42, o.lc, x);
  mS(s, p(1, 0, 0), p(1, 1, 0), 34, '');
  const q = add(p(1, 0.5, 0), [34 * Math.SQRT1_2 + 10, 34 * Math.SQRT1_2 + 18]);
  wort(s, q[0], q[1], o.lb, { 'text-anchor': 'start' });
  return s;
}

// ---------- Gleichschenkliges Dreieck: Dachbinder, Platte, Kegel ----------
export function gleich(o: { art: 'binder' | 'platte' | 'kegel'; b: number; h: number; lb: string; ls: string; lh: string; loes?: string }): S {
  const m = Math.min(380 / o.b, 250 / o.h), b = o.b * m, h = o.h * m;
  const s = blatt(Math.round(h + 135), o.art === 'kegel' ? 'Kegel von vorne' : 'Gleichschenkliges Dreieck'), x = 330, y = h + 45;
  const A: P = [x - b / 2, y], B: P = [x + b / 2, y], S0: P = [x, y - h], M: P = [x, y];
  if (o.art === 'binder') {
    for (const [p, q] of [[A, B], [A, S0], [B, S0], [M, S0]]) stab(s, p[0], p[1], q[0], q[1], 13);
    for (const p of [A, B, S0, M]) kr(s, p[0], p[1], 4.5);
  } else poly(s, [A, B, S0], o.art === 'kegel' ? C.STAHL : '#dbe9f8');
  if (o.loes) hilfe(s, M, A, S0, { kat1: '', ges: 'kat2' });
  if (o.art !== 'binder') mittellinie(s, x, y - h - 14, x, y + 14);
  mH(s, A[0], B[0], y + 60, o.lb, y + (o.art === 'binder' ? 9 : 0));
  mS(s, S0, B, -38, o.ls);
  mV(s, y - h, y, A[0] - 34, o.lh, x, A[0]);
  if (o.loes) wort(s, x - b / 4, y - 10, o.loes);
  return s;
}

// ---------- Kegelstumpf (Trichter) ----------
export function stumpf(o: { D: number; d: number; h: number; lD: string; ld: string; lh: string; ls: string; loes?: string }): S {
  const m = Math.min(330 / o.D, 220 / o.h), R = (o.D * m) / 2, r = (o.d * m) / 2, h = o.h * m;
  const s = blatt(Math.round(h + 165), 'Kegelstumpf von vorne'), x = 315, y = h + 75;
  const A: P = [x - R, y], B: P = [x + R, y], E: P = [x + r, y - h], F: P = [x - r, y - h];
  poly(s, [A, B, E, F]);
  if (o.loes) { hilfe(s, [x + r, y], B, E, { ges: 'hyp' }); wort(s, x + (r + R) / 2, y + 24, o.loes); }
  mittellinie(s, x, y - h - 14, x, y + 14);
  mH(s, A[0], B[0], y + 56, o.lD, y);
  mH(s, F[0], E[0], y - h - 36, o.ld, y - h);
  mS(s, E, B, -38, o.ls);
  mV(s, y - h, y, A[0] - 36, o.lh, F[0], A[0]);
  return s;
}

// ---------- Pyramidenstumpf ----------
export function pyramide(o: { a1: number; a2: number; h: number; l1: string; l2: string; lh: string; ll: string; loes?: string }): S {
  const t = 0.5 * Math.SQRT1_2, m = Math.min(300 / (o.a1 * (1 + t)), 250 / (o.h + o.a1 * t)), a1 = o.a1 * m, a2 = o.a2 * m, h = o.h * m, g = (a1 - a2) / 2;
  const H = h + a1 * t + 150, s = blatt(Math.round(H), 'Pyramidenstumpf'), x = 190, y = H - 68;
  const p = (i: number, j: number, k: number): P => [x + i + j * t, y - j * t - k];
  const u = [p(0, 0, 0), p(a1, 0, 0), p(a1, a1, 0), p(0, a1, 0)], q = [p(g, g, h), p(g + a2, g, h), p(g + a2, g + a2, h), p(g, g + a2, h)];
  poly(s, [u[0], u[1], q[1], q[0]], '#dbe9f8'); poly(s, [u[1], u[2], q[2], q[1]], '#a9cbee'); poly(s, q, '#c4dcf5');
  const v = { 'stroke-dasharray': '8 4', 'stroke-width': LB.schmal };
  kante(s, u[0], u[3], v); kante(s, u[3], u[2], v); kante(s, u[3], q[3], v);
  const mu = p(a1 / 2, a1 / 2, 0), mo = p(a1 / 2, a1 / 2, h);
  // Diagonalen unten und oben: Dort liegt das Hilfsdreieck
  if (o.loes) {
    line(s, u[0][0], u[0][1], u[2][0], u[2][1], { stroke: C.GRAU, 'stroke-dasharray': '6 4' });
    line(s, q[0][0], q[0][1], q[2][0], q[2][1], { stroke: C.GRAU, 'stroke-dasharray': '6 4' });
    hilfe(s, p(g, g, 0), u[0], q[0], { ges: 'hyp', r: 12 });
    const f = p(g * 0.6, g * 0.6, 0);
    line(s, f[0], f[1], f[0] + 14, y + 12, { stroke: C.L });
    wort(s, f[0] + 20, y + 25, o.loes, { 'text-anchor': 'start' });
  }
  const xr = u[2][0] + 46;
  mittellinie(s, mo[0] - a2 * 0.75, mo[1], mo[0] + a2 * 0.75, mo[1]);
  mittellinie(s, mo[0], mo[1] - 12, mu[0], mu[1] + 12);
  mV(s, mo[1], mu[1], xr, o.lh, mo[0], mu[0]);
  mH(s, u[0][0], u[1][0], y + 52, o.l1, y);
  mH(s, q[3][0], q[2][0], q[2][1] - 34, o.l2, q[2][1]);
  mS(s, u[0], q[0], -34, o.ll);
  return s;
}

// ---------- Lochkreis ----------
export function lochkreis(o: { d: number; loch: number; aussen: number; ld: string; lx: string; loes?: string }): S {
  const m = 250 / o.aussen, R = (o.d * m) / 2, r = Math.max(8, (o.loch * m) / 2), s = blatt(365, 'Flansch mit vier Bohrungen'), x = 290, y = 168;
  kr(s, x, y, 125, C.STAHL);
  s.append(el('circle', { cx: x, cy: y, r: R, fill: 'none', stroke: C.GRAU, 'stroke-dasharray': strichpunkt(2 * Math.PI * R, { zu: true }) }));
  const L: P[] = [[x + R, y], [x, y + R], [x - R, y], [x, y - R]];
  for (const p of L) kr(s, p[0], p[1], r);
  if (o.loes) hilfe(s, [x, y], L[0], L[1], { ges: 'hyp' });
  pfeilKreuz(s, x, y, 136);
  if (o.loes) { wort(s, x + R / 2 - 4, y - 9, o.loes); wort(s, x - 9, y + R / 2 + 7, o.loes, { 'text-anchor': 'end' }); }
  mD(s, [x, y], R, 135, o.ld, 125 - R + 80);
  mS(s, L[1], L[0], 96, o.lx);
  return s;
}

// ---------- Vierkant und Sechskant am Rundstahl ----------
export function vierkant(o: { ld: string; lsw: string; loes?: boolean }): S {
  const s = blatt(390, 'Vierkant am Bolzen'), x = 300, y = 185, R = 112, a = R * Math.SQRT1_2;
  kr(s, x, y, R, '#e6edf5');
  poly(s, [[x - a, y - a], [x + a, y - a], [x + a, y + a], [x - a, y + a]]);
  if (o.loes) hilfe(s, [x + a, y + a], [x - a, y + a], [x + a, y - a], {});
  pfeilKreuz(s, x, y, R + 13);
  mH(s, x - a, x + a, y + R + 42, o.lsw, y + a);
  mH(s, x - R, x + R, y - R - 30, o.ld, y);
  return s;
}
export function sechskant(o: { ld: string; lsw: string; loes?: [string, string, string] }): S {
  const s = blatt(390, 'Sechskant am Bolzen'), x = 320, y = 160, R = 118, h = R * H3;
  kr(s, x, y, R, '#e6edf5');
  poly(s, [0, 1, 2, 3, 4, 5].map((i): P => [x + R * Math.cos((i * PI) / 3), y + R * Math.sin((i * PI) / 3)]));
  if (o.loes) hilfe(s, [x, y - h], [x + R / 2, y - h], [x, y], {});
  pfeilKreuz(s, x, y, R + 13);
  if (o.loes) {
    line(s, x + R / 4, y - h, x + R / 2 + 20, y - h - 30, { stroke: C.L });
    wort(s, x + R / 2 + 24, y - h - 28, o.loes[0], { 'text-anchor': 'start' });
    wort(s, x - 9, y - h / 2 + 7, o.loes[1], { 'text-anchor': 'end' });
    wort(s, x + R * 0.2 + 12, y - h * 0.4 + 16, o.loes[2], { 'text-anchor': 'start' });
  }
  mH(s, x - R, x + R, y + R + 62, o.ld, y);
  mV(s, y - h, y + h, x - R - 44, o.lsw, x - R / 2);
  return s;
}

// ---------- Welle mit Abflachung ----------
export function abflachung(o: { d: number; t: number; ld: string; lt: string; lx: string; loes?: [string, string, string] }): S {
  const R = 118, m = (2 * R) / o.d, t = o.t * m, s = blatt(385, 'Welle mit Abflachung'), x = 300, y = 195, yf = y - R + t, hb = Math.sqrt(R * R - (R - t) ** 2);
  pf(s, `M${x - hb},${yf} A${R},${R} 0 ${t < R ? 1 : 0} 0 ${x + hb},${yf} Z`, { fill: C.STAHL });
  pf(s, `M${x - hb},${yf} A${R},${R} 0 0 1 ${x + hb},${yf}`, strichzwei(2 * R * Math.asin(Math.min(1, hb / R))));
  if (o.loes) hilfe(s, [x, yf], [x + hb, yf], [x, y], { ges: 'kat1' });
  pfeilKreuz(s, x, y, R + 13);
  if (o.loes) {
    wort(s, x + hb / 2 + 12, y - (R - t) / 2 + 20, o.loes[0], { 'text-anchor': 'start' });
    wort(s, x - 9, (y + yf) / 2 + 7, o.loes[1], { 'text-anchor': 'end' });
  }
  mH(s, x - hb, x + hb, y - R - 32, o.lx, yf);
  mH(s, x - R, x + R, y + R + 48, o.ld, y);
  mVklein(s, y - R, yf, x + R + 40, o.lt, x, x + hb);
  return s;
}

// ---------- Kugelzapfen ----------
export function kugelzapfen(o: { D: number; d: number; L: number; lD: string; ld: string; lL: string; la: string; loes?: [string, string, string] }): S {
  const m = Math.min(380 / (o.L + o.D / 2), 190 / o.D), R = (o.D * m) / 2, r = (o.d * m) / 2, L = o.L * m, a1 = Math.sqrt(R * R - r * r);
  const s = blatt(Math.round(2 * R + 150), 'Kugelzapfen'), x = 120 + R, y = R + 70;
  pf(s, `M${x + a1},${y - r} A${R},${R} 0 1 0 ${x + a1},${y + r} L${x + L},${y + r} L${x + L},${y - r} Z`, { fill: C.STAHL });
  kante(s, [x + a1, y - r], [x + a1, y + r]);
  if (o.loes) hilfe(s, [x + a1, y], [x, y], [x + a1, y - r], { ges: 'kat1' });
  mittellinie(s, x - R - 13, y, x + L + 13, y);
  mittellinie(s, x, y - R - 13, x, y + R + 13);
  if (o.loes) {
    wort(s, x + a1 / 2, y + 22, o.loes[0]);
    wort(s, x + a1 + 9, y - r / 2 + 7, o.loes[1], { 'text-anchor': 'start' });
    wort(s, x + a1 / 2 - 14, y - r / 2 - 8, o.loes[2], { 'text-anchor': 'end' });
  }
  mH(s, x + a1, x + L, y - Math.max(r, R * 0.6) - 34, o.la, y - r);
  mH(s, x, x + L, y + R + 46, o.lL, y, y + r);
  mV(s, y - r, y + r, x + L + 46, o.ld, x + L);
  mV(s, y - R, y + R, x - R - 40, o.lD, x);
  return s;
}

// ---------- Brinell ----------
export function brinell(o: { D: number; d: number; lD: string; ld: string; lh: string; loes?: [string, string, string] }): S {
  const s = blatt(412, 'Kugeleindruck im Schnitt'), R = 120, m = (2 * R) / o.D, e = (o.d * m) / 2, u = Math.sqrt(R * R - e * e), x = 280, y = 175, ys = y + u;
  schnitt(s, `M${x - 170},${ys} L${x - e},${ys} A${R},${R} 0 0 0 ${x + e},${ys} L${x + 170},${ys} L${x + 170},${ys + 70} L${x - 170},${ys + 70} Z`);
  s.append(el('circle', { cx: x, cy: y, r: R, fill: '#eef1f5', stroke: C.INK, 'stroke-width': LB.breit }));
  if (o.loes) hilfe(s, [x, ys], [x + e, ys], [x, y], { ges: 'kat2', r: 16 });
  pfeilKreuz(s, x, y, R + 12);
  if (o.loes) {
    wort(s, x + e / 2 + 14, y + u / 2 + 4, o.loes[0], { 'text-anchor': 'start' });
    wort(s, x - 9, y + u / 2 + 12, o.loes[2], { 'text-anchor': 'end' });
  }
  mD(s, [x, y], R, 35, o.lD, 100);
  mH(s, x - e, x + e, ys + 112, o.ld, ys);
  mVklein(s, ys, y + R, x + 205, o.lh, x + 170, x);
  return s;
}

// ---------- Scheibenfräser ----------
export function fraeser(o: { d: number; a: number; ld: string; la: string; ls: string; loes?: [string, string, string] }): S {
  const R = 130, m = (2 * R) / o.d, a = o.a * m, l = Math.sqrt(a * (2 * R - a)), s = blatt(400, 'Scheibenfräser im Eingriff'), x = 330, y = 160, yb = y + R, yo = yb - a;
  poly(s, [[90, yo], [x - l, yo], ...Array.from({ length: 13 }, (_, i): P => {
    const w0 = Math.atan2(yo - y, -l), w = w0 + ((PI / 2 - w0) * i) / 12;
    return [x + R * Math.cos(w), y + R * Math.sin(w)];
  }), [520, yb], [520, yb + 44], [90, yb + 44]], '#dbe9f8');
  const z: P[] = [];
  for (let i = 0; i < 22; i++) { const w = (i * 2 * PI) / 22 + PI / 2; z.push([x + R * Math.cos(w), y + R * Math.sin(w)], [x + (R - 13) * Math.cos(w + 0.05), y + (R - 13) * Math.sin(w + 0.05)]); }
  poly(s, z, '#cfd6de', { 'stroke-width': 1.4 });
  kr(s, x, y, 20);
  s.append(el('circle', { cx: x, cy: y, r: R, fill: 'none', stroke: C.GRAU, 'stroke-dasharray': strichpunkt(2 * Math.PI * R, { punkte: 2, zu: true }) }));
  if (o.loes) hilfe(s, [x, yo], [x - l, yo], [x, y], { ges: 'kat1', r: 16 });
  line(s, x - l, yo, 520, yo, strichzwei(520 - (x - l)));
  pfeilKreuz(s, x, y, R + 12);
  if (o.loes) {
    wort(s, x - l / 2 - 14, (y + yo) / 2 - 4, o.loes[0], { 'text-anchor': 'end' });
    wort(s, x + 9, (y + yo) / 2 + 7, o.loes[1], { 'text-anchor': 'start' });
  }
  mD(s, [x, y], R, 15, o.ld, 92);
  mH(s, x - l, x, yb + 82, o.ls, yo, yb);
  mVklein(s, yo, yb, 550, o.la, 520, 520);
  return s;
}

// ---------- Lochabstand schräg ----------
export function lochung(o: { u: number; v: number; d: number; lu: string; lv: string; ld: string; lx: string; loes?: string }): S {
  const m = Math.min(300 / o.u, 170 / o.v), u = o.u * m, v = o.v * m, r = (o.d * m) / 2, s = blatt(Math.round(v + 222), 'Platte mit zwei Bohrungen');
  const x = 320 - u / 2, y = 100 + v, A: P = [x, y], B: P = [x + u, y - v], rand = 46;
  poly(s, [[x - rand, y - v - rand], [x + u + rand, y - v - rand], [x + u + rand, y + rand], [x - rand, y + rand]]);
  kr(s, A[0], A[1], r); kr(s, B[0], B[1], r);
  if (o.loes) hilfe(s, [B[0], A[1]], A, B, { ges: 'hyp' });
  pfeilKreuz(s, A[0], A[1], r + 11); pfeilKreuz(s, B[0], B[1], r + 11);
  if (!o.loes) line(s, A[0], A[1], B[0], B[1], { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  schraeg(s, [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], richtung(A, B), 9, o.lx);
  mH(s, A[0], B[0], y + rand + 48, o.lu, A[1], B[1]);
  mV(s, B[1], A[1], x - rand - 36, o.lv, B[0], A[0]);
  mD(s, B, r, 30, o.ld, rand * 1.16 + 98 - r);
  return s;
}

// ---------- Zahntrieb ----------
export function zahntrieb(o: { D: number; d: number; h: number; lD: string; ld: string; lh: string; lx: string; loes?: string }): S {
  const c = (o.D + o.d) / 2, b = Math.sqrt(c * c - o.h * o.h), m = Math.min(380 / (b + c), 250 / Math.max(o.D, o.h + c));
  const R = (o.D * m) / 2, r = (o.d * m) / 2, h = o.h * m, w = b * m;
  const x1 = 100 + r, x2 = x1 + w, y2 = Math.max(R, r - h) + 62, y1 = y2 + h, yu = Math.max(y1 + r, y2 + R), s = blatt(Math.round(yu + 90), 'Zahntrieb: zwei Teilkreise');
  for (const [x, y, q] of [[x1, y1, r], [x2, y2, R]]) {
    s.append(el('circle', { cx: x, cy: y, r: q, fill: '#eef4fb', stroke: C.GRAU, 'stroke-dasharray': strichpunkt(2 * Math.PI * q, { zu: true, d: 1.4 }), 'stroke-width': 1.4 }));
    kr(s, x, y, 13);
  }
  if (o.loes) hilfe(s, [x2, y1], [x1, y1], [x2, y2], { ges: 'kat1', r: 16 });
  pfeilKreuz(s, x1, y1, r + 12); pfeilKreuz(s, x2, y2, R + 12);
  if (o.loes) schraeg(s, [(x1 + x2) / 2, (y1 + y2) / 2], richtung([x1, y1], [x2, y2]), 9, o.loes);
  mD(s, [x1, y1], r, 125, o.ld, 78);
  mD(s, [x2, y2], R, 55, o.lD, 78);
  mH(s, x1, x2, yu + 56, o.lx, y1, y2);
  mV(s, y2, y1, x2 + R + 48, o.lh, x2, x1);
  return s;
}

// ---------- Ausleger mit Druckstrebe ----------
export function ausleger(o: { l: number; v: number; s: number; ll: string; lv: string; ls: string; lh: string; loes?: string }): S {
  const a = o.l - o.v, h = Math.sqrt(o.s ** 2 - a ** 2), m = Math.min(400 / o.l, 230 / h), A = a * m, H = h * m, L = o.l * m;
  const s = blatt(Math.round(H + 205), 'Ausleger mit Druckstrebe'), x = 130, y = 70, K: P = [x + A, y], U: P = [x, y + H];
  wand(s, 106, 22, 106, y + H + 34, [-16, 14]);
  for (const p of [[x, y], U] as P[]) poly(s, [[106, p[1] - 17], [106, p[1] + 17], [p[0] + 4, p[1] + 9], [p[0] + 4, p[1] - 9]], C.GESTELL, { 'stroke-width': 1.4 });
  stab(s, U[0], U[1], K[0], K[1], 15);
  stab(s, x, y, x + L, y, 17);
  kr(s, x + L, y, Math.min(24, o.v * m * 0.72), '#cfd6de'); kr(s, x + L, y, 7);
  if (o.loes) hilfe(s, [x, y], K, U, { ges: 'kat2' });
  for (const p of [[x, y], U, K] as P[]) kr(s, p[0], p[1], 5);
  if (o.loes) wort(s, x + A / 2, y - 18, o.loes);
  mS(s, U, K, 36, o.ls);
  mH(s, K[0], x + L, y + H + 48, o.lv, y + 8, y + 24);
  mH(s, x, x + L, y + H + 96, o.ll, U[1], y + 24);
  mV(s, y, y + H, 56, o.lh, x);
  return s;
}

// ---------- Leiter ----------
export function leiter(o: { l: number; a: number; a2?: number; ll: string; la: string; lh: string; l2?: string; loes?: boolean }): S {
  const m = 330 / o.l, h = Math.sqrt(o.l ** 2 - o.a ** 2) * m, w = Math.max(o.a2 ?? 0, o.a) * m, s = blatt(455, 'Leiter an der Wand'), x = 395, y = 360;
  wand(s, x, 18, x, y, [16, 14]);
  wand(s, x - Math.max(w, 150) - 60, y, x + 30, y, [-14, 16]);
  const eine = (a: number, hell: boolean) => {
    const F: P = [x - a * m, y], O: P = [x, y - Math.sqrt(o.l ** 2 - a ** 2) * m], u = richtung(F, O), n: P = [-u[1], u[0]];
    if (hell) { line(s, F[0], F[1], O[0], O[1], { stroke: C.GRAU, 'stroke-width': 2.5, 'stroke-dasharray': '9 5' }); return; }
    for (let t = 0.07; t < 0.97; t += 0.085) { const p = add(F, [O[0] - F[0], O[1] - F[1]], t); line(s, p[0] - n[0] * 3, p[1] - n[1] * 3, p[0] + n[0] * 3, p[1] + n[1] * 3, { stroke: C.INK, 'stroke-width': 2 }); }
    stab(s, F[0], F[1], O[0], O[1], 8);
  };
  if (o.a2) eine(o.a2, true);
  eine(o.a, false);
  const F: P = [x - o.a * m, y], T: P = [x, y - h];
  if (o.loes) hilfe(s, [x, y], F, T, { ges: 'kat2' });
  mH(s, F[0], x, y + 44, o.la, y);
  if (o.a2) mH(s, x - o.a2 * m, x, y + 82, o.l2 ?? '', y);
  if (o.a2) { const F2: P = [x - o.a2 * m, y], T2: P = [x, y - Math.sqrt(o.l ** 2 - o.a2 ** 2) * m]; schraeg(s, [(F2[0] + T2[0]) / 2, (F2[1] + T2[1]) / 2], richtung(F2, T2), 12, o.ll); }
  else mS(s, F, T, -34, o.ll);
  mV(s, T[1], y, x + 78, o.lh, x);
  return s;
}

// ---------- Kräfte oder Geschwindigkeiten ----------
export function zeiger(o: { art: 'kraft' | 'v'; x: number; y: number; lx: string; ly: string; lr: string; loes?: boolean }): S {
  const m = 250 / Math.max(o.x, o.y), w = Math.max(o.x * m, 62), h = o.y * m, v = o.art === 'v', s = blatt(Math.round(h + 115), v ? 'Last am Kran' : 'Kräfte am Drehmeissel');
  const X = v ? 200 : 360, Y = v ? h + 60 : 50, ex = v ? X + w : X - w, ey = v ? Y - h : Y + h;
  if (v) s.append(el('rect', { x: X - 34, y: Y - 30, width: 68, height: 60, rx: 3, fill: C.HOLZ, stroke: '#555', 'stroke-width': 1.4, 'fill-opacity': 0.8 }));
  else poly(s, [[X, Y], [X + 60, Y], [X + 150, Y + 0], [X + 150, Y + 46], [X + 26, Y + 46]], C.GESTELL);
  line(s, ex, Y, ex, ey, { stroke: C.GRAU, 'stroke-dasharray': '6 4' });
  line(s, X, ey, ex, ey, { stroke: C.GRAU, 'stroke-dasharray': '6 4' });
  const pfeil = v ? geschw : kraft;
  if (v) {
    pfeil(s, X, Y, ex, Y, o.lx, ex + 12, Y + 7, { 'font-size': FS });
    pfeil(s, X, Y, X, ey, o.ly, X - 12, (Y - 30 + ey) / 2, { 'font-size': FS, 'text-anchor': 'end' });
  } else {
    pfeil(s, X, Y, ex, Y, o.lx, ex - 12, Y + 7, { 'font-size': FS, 'text-anchor': 'end' });
    pfeil(s, X, Y, X, ey, o.ly, X + 12, ey - 24, { 'font-size': FS });
  }
  // Punkt in die grössere Lücke neben der Resultierenden
  const u: P = [Math.sign(ex - X), 0], w2: P = [0, Math.sign(ey - Y)], d = richtung([X, Y], [ex, ey]), g = w > h ? w2 : u;
  rechts(s, [X, Y], u, w2, v ? 50 : 34, [d[0] + g[0], d[1] + g[1]]);
  if (v) line(s, X, Y, ex, ey, { stroke: C.V, 'stroke-width': 4, 'marker-end': ref(s, 'V') });
  else resultierende(s, X, Y, ex, ey);
  txt(s, ex + (v ? 10 : -10), ey + 7, o.lr, { 'font-size': FS, fill: v ? C.V : C.R, 'font-weight': 600, 'text-anchor': v ? 'start' : 'end' });
  return s;
}

// ---------- Zwei Dreiecke mit gemeinsamer Höhe (Sheddach) ----------
export function shed(o: { s1: number; s2: number; h: number; l1: string; l2: string; lh: string; ll: string; loes?: [string, string] }): S {
  const x1 = Math.sqrt(o.s1 ** 2 - o.h ** 2), x2 = Math.sqrt(o.s2 ** 2 - o.h ** 2), m = Math.min(420 / (x1 + x2), 220 / o.h), a = x1 * m, b = x2 * m, h = o.h * m;
  const s = blatt(Math.round(h + 150), 'Dachbinder mit zwei verschiedenen Schrägen'), x = 100, y = h + 62, A: P = [x, y], M: P = [x + a, y], B: P = [x + a + b, y], T: P = [x + a, y - h];
  for (const [p, q] of [[A, B], [A, T], [B, T], [M, T]]) stab(s, p[0], p[1], q[0], q[1], 13);
  if (o.loes) { hilfe(s, M, A, T, { ges: 'kat1' }); hilfe(s, M, B, T, { ges: 'kat1' }); }
  for (const p of [A, B, T, M]) kr(s, p[0], p[1], 4.5);
  if (!o.loes) rechts(s, M, [-1, 0], [0, -1], 30);
  if (o.loes) { wort(s, x + a * 0.5, y - 14, o.loes[0]); wort(s, x + a + b * 0.45, y - 14, o.loes[1]); }
  mS(s, A, T, -36, o.l1);
  mS(s, T, B, -36, o.l2);
  mH(s, A[0], B[0], y + 62, o.ll, y + 8);
  schraeg(s, [T[0], y - h * 0.52], [0, -1], 12, o.lh);
  return s;
}
