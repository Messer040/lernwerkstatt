// Bilder zum Kapitel Volumen und Masse (Paket P8). Eigene Zeichnungen, massstäblich aus den Werten gerechnet.
// Ansichten mit Massen nach Norm: Masspfeile 30°, Masshilfslinien ab der Kante, Text von unten oder von rechts lesbar.
import { C, MASS, blatt, el, line, mittellinie, ref, strichpunkt, txt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';
import { textBreite } from '../formelsatz';

type S = SVGSVGElement;
type P = [number, number];
type O = Record<string, string | number>;
const FS = 21, HELL = '#cfe2f6', DUNKEL = '#86abd3', MASSE = '#f3e3b4', GLUT = '#f6c9a6';

// ---------- Grundbausteine ----------
const hatB = (s: S) => `url(#${s.getAttribute('data-mid')}schnittB)`;
const hat = (s: S) => `url(#${s.getAttribute('data-mid')}schnitt)`;
function bild(titel: string, h: number): S {
  const s = blatt(h, titel), id = s.getAttribute('data-mid');
  s.querySelector('defs')!.append(el('pattern', { id: `${id}schnitt`, patternUnits: 'userSpaceOnUse', width: 9, height: 9, patternTransform: 'rotate(45)' },
    el('rect', { width: 9, height: 9, fill: HELL }), el('line', { x1: 4.5, y1: 0, x2: 4.5, y2: 9, stroke: '#3d4b5c', 'stroke-width': 1 })),
    el('pattern', { id: `${id}schnittB`, patternUnits: 'userSpaceOnUse', width: 7, height: 7, patternTransform: 'rotate(-45)' },
      el('rect', { width: 7, height: 7, fill: '#dde2e8' }), el('line', { x1: 3.5, y1: 0, x2: 3.5, y2: 7, stroke: '#3d4b5c', 'stroke-width': 1 })));
  return s;
}
const n1 = (x: number) => x.toFixed(1);
const poly = (s: S, p: P[], fill: string, o: O = {}) => s.append(el('polygon', { points: p.map(([x, y]) => `${n1(x)},${n1(y)}`).join(' '), fill, stroke: C.INK, 'stroke-width': 2, 'stroke-linejoin': 'round', ...o }));
const re = (s: S, x1: number, y1: number, x2: number, y2: number, fill: string, o: O = {}) => poly(s, [[x1, y1], [x2, y1], [x2, y2], [x1, y2]], fill, o);
const kr = (s: S, x: number, y: number, r: number, fill: string, o: O = {}) => s.append(el('circle', { cx: n1(x), cy: n1(y), r: n1(r), fill, stroke: C.INK, 'stroke-width': 2, ...o }));
const pf = (s: S, d: string, fill = 'none', o: O = {}) => s.append(el('path', { d, fill, stroke: C.INK, 'stroke-width': 2, 'stroke-linejoin': 'round', ...o }));
const text = (s: S, x: number, y: number, t: string, o: O = {}) => txt(s, x, y, t, { 'font-size': FS, ...o });
const achse = (s: S, x1: number, y1: number, x2: number, y2: number) => mittellinie(s, x1, y1, x2, y2);
const kreuz = (s: S, x: number, y: number, r: number) => { achse(s, x - r, y, x + r, y); achse(s, x, y - r, x, y + r); };
const breite = (t: string) => textBreite(t.replace('⌀', 'O').replace('□', 'O'), FS) + 4;

/** Masslinie von a nach b. seite = 1: Text über der Linie (von unten oder rechts lesbar), −1: darunter. */
function masslinie(s: S, a: P, b: P, t: string, seite: 1 | -1 = 1) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  let w = (Math.atan2(u[1], u[0]) * 180) / Math.PI;
  if (w >= 89.9) w -= 180;
  if (w < -90.1) w += 180;
  const r = (w * Math.PI) / 180, n: P = [Math.sin(r), -Math.cos(r)], ab = seite === 1 ? 7 : -FS + 1;
  const tw = breite(t), pfeil = { 'marker-end': ref(s, 'D') };
  let m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (L >= tw + 12 && L >= 2 * MASS.pfeilL + 4) line(s, a[0], a[1], b[0], b[1], { 'marker-start': ref(s, 'D'), ...pfeil });
  else {
    // Platzmangel: Text auf der Verlängerung, rechts oder oben
    const vorn = Math.abs(u[0]) > 0.02 ? u[0] > 0 : u[1] < 0;
    const [e, f, v]: [P, P, P] = vorn ? [b, a, u] : [a, b, [-u[0], -u[1]]];
    const innen = L >= 34, lang = tw + (innen ? 10 : 26);
    const z: P = [e[0] + v[0] * lang, e[1] + v[1] * lang];
    if (innen) { line(s, a[0], a[1], b[0], b[1], { 'marker-start': ref(s, 'D'), ...pfeil }); line(s, e[0], e[1], z[0], z[1]); }
    else { line(s, a[0], a[1], b[0], b[1]); line(s, z[0], z[1], e[0], e[1], pfeil); line(s, f[0] - v[0] * 28, f[1] - v[1] * 28, f[0], f[1], pfeil); }
    const q = lang - tw / 2;
    m = [e[0] + v[0] * q, e[1] + v[1] * q];
  }
  const x = m[0] + n[0] * ab, y = m[1] + n[1] * ab;
  text(s, +n1(x), +n1(y), t, { fill: C.L, 'font-weight': 600, 'text-anchor': 'middle', ...(Math.abs(w) > 0.5 ? { transform: `rotate(${n1(w)} ${n1(x)} ${n1(y)})` } : {}) });
}
const ue = MASS.ueberstand;
/** Waagrechtes Mass auf Höhe y, Hilfslinien ab ya (links) und yb (rechts). */
function mH(s: S, x1: number, x2: number, y: number, t: string, ya: number, yb = ya) {
  line(s, x1, ya, x1, y + (y > ya ? ue : -ue)); line(s, x2, yb, x2, y + (y > yb ? ue : -ue));
  masslinie(s, [x1, y], [x2, y], t);
}
/** Senkrechtes Mass bei x, Hilfslinien ab xa (oben) und xb (unten). */
function mV(s: S, y1: number, y2: number, x: number, t: string, xa: number, xb = xa) {
  line(s, xa, y1, x + (x > xa ? ue : -ue), y1); line(s, xb, y2, x + (x > xb ? ue : -ue), y2);
  masslinie(s, [x, y1], [x, y2], t);
}
/** Mass parallel zur Strecke AB, verschoben um off. */
function mS(s: S, a: P, b: P, off: P, t: string, seite: 1 | -1 = 1) {
  const L = Math.hypot(...off), k = 1 + ue / L;
  for (const q of [a, b]) line(s, q[0], q[1], q[0] + off[0] * k, q[1] + off[1] * k);
  masslinie(s, [a[0] + off[0], a[1] + off[1]], [b[0] + off[0], b[1] + off[1]], t, seite);
}
/** Hinweislinie mit Pfeil auf p (zeigt zum Mittelpunkt) und Text auf dem Absatz. */
function hinweis(s: S, p: P, k: P, t: string) {
  const w = breite(t), re1 = k[0] >= p[0];
  line(s, k[0], k[1], p[0], p[1], { 'marker-end': ref(s, 'D') });
  line(s, k[0], k[1], k[0] + (re1 ? w : -w), k[1]);
  text(s, k[0] + (re1 ? w / 2 : -w / 2), k[1] - 6, t, { fill: C.L, 'font-weight': 600, 'text-anchor': 'middle' });
}
/** Durchmesser einer Bohrung mit Hinweislinie unter dem Winkel w (Grad, 0 = rechts, 90 = oben), Absatz auf Höhe y. */
function bohrmass(s: S, x: number, y: number, r: number, w: number, ky: number, t: string) {
  const c = Math.cos((w * Math.PI) / 180), k = Math.sin((w * Math.PI) / 180), l = (y - ky) / k;
  hinweis(s, [x + r * c, y - r * k], [x + l * c, ky], t);
}
/** Nummer im Kreis mit Linie auf ein Teil. */
function nr(s: S, n: string, x: number, y: number, tx: number, ty: number) {
  line(s, x, y, tx, ty);
  kr(s, tx, ty, 3, C.INK);
  kr(s, x, y, 17, '#fff');
  text(s, x, y + 7, n, { 'text-anchor': 'middle', 'font-weight': 600 });
}
const M = (v: number) => fmt(v);
const D = (v: number) => `⌀${fmt(v)}`;

/** Prisma in Schrägansicht: Vorderfläche pts (Bildpunkte), Tiefe als Vektor off (nach rechts oben). */
function prisma(s: S, pts: P[], off: P) {
  const fl = pts.reduce((a, p, i) => { const q = pts[(i + 1) % pts.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0);
  const k = fl > 0 ? pts : [...pts].reverse();
  const seiten = k.map((p, i) => {
    const q = k[(i + 1) % k.length], n: P = [q[1] - p[1], p[0] - q[0]], L = Math.hypot(...n) || 1;
    return { p, q, n: [n[0] / L, n[1] / L] as P, t: ((p[0] + q[0]) / 2) * off[0] + ((p[1] + q[1]) / 2) * off[1] };
  }).filter((f) => f.n[0] * off[0] + f.n[1] * off[1] > 1e-6).sort((a, b) => a.t - b.t);
  for (const { p, q, n } of seiten) poly(s, [p, q, [q[0] + off[0], q[1] + off[1]], [p[0] + off[0], p[1] + off[1]]], n[1] < -0.5 ? HELL : DUNKEL);
  poly(s, k, C.STAHL);
}
const TIEFE = 0.5, W45 = Math.SQRT1_2;
/** Tiefe im Bild: halbe Länge unter 45° (Kabinettprojektion). */
const tiefe = (b: number, sc: number): P => [b * sc * TIEFE * W45, -b * sc * TIEFE * W45];

// ---------- Körper räumlich (senkrechte Achse) ----------
const K = 0.28;
const zyl = (s: S, x: number, y: number, r: number, h: number) => {
  pf(s, `M${x - r},${y - h} V${y} A${r},${r * K} 0 0 0 ${x + r},${y} V${y - h}z`, C.STAHL);
  s.append(el('ellipse', { cx: x, cy: y - h, rx: r, ry: r * K, fill: HELL, stroke: C.INK, 'stroke-width': 2 }));
};
const stumpf = (s: S, x: number, y: number, R: number, r: number, h: number) => {
  const H = (h * R) / (R - r), k = -(R * K) / H, c = Math.sqrt(1 - k * k);
  const p = (q: number, yy: number, z: 1 | -1) => `${n1(x + z * q * c)},${n1(yy + q * K * k)}`;
  if (r < 0.5) { pf(s, `M${x},${y - h} L${p(R, y, 1)} A${R},${R * K} 0 1 1 ${p(R, y, -1)}z`, C.STAHL); return; }
  pf(s, `M${p(r, y - h, 1)} L${p(R, y, 1)} A${R},${R * K} 0 1 1 ${p(R, y, -1)} L${p(r, y - h, -1)}z`, C.STAHL);
  s.append(el('ellipse', { cx: x, cy: y - h, rx: r, ry: r * K, fill: HELL, stroke: C.INK, 'stroke-width': 2 }));
};
/** Pyramide oder Pyramidenstumpf in Schrägansicht, x = Mitte der Vorderkante unten, Verhältnis k = Deckkante : Grundkante (0 = Spitze). */
const pyr = (s: S, x: number, y: number, a: number, b: number, h: number, a2: number, b2: number) => {
  const t = (v: number): P => [v * TIEFE * W45, -v * TIEFE * W45], T = t(b), T2 = t((b - b2) / 2), T3 = t((b + b2) / 2);
  const u: P[] = [[x - a / 2, y], [x + a / 2, y], [x + a / 2 + T[0], y + T[1]]];
  const o: P[] = [[x - a2 / 2 + T2[0], y - h + T2[1]], [x + a2 / 2 + T2[0], y - h + T2[1]], [x + a2 / 2 + T3[0], y - h + T3[1]], [x - a2 / 2 + T3[0], y - h + T3[1]]];
  poly(s, [u[1], u[2], o[2], o[1]], DUNKEL);
  poly(s, [u[0], u[1], o[1], o[0]], C.STAHL);
  if (a2 > 0) poly(s, o, HELL);
};
const kugelRund = (s: S, x: number, y: number, r: number) => {
  kr(s, x, y, r, C.STAHL);
  s.append(el('ellipse', { cx: x - r * 0.32, cy: y - r * 0.38, rx: r * 0.3, ry: r * 0.2, fill: '#fff', opacity: 0.55, transform: `rotate(-35 ${x - r * 0.32} ${y - r * 0.38})` }));
  pf(s, `M${x - r},${y} A${r},${r * K} 0 0 0 ${x + r},${y}`, 'none', { 'stroke-width': 1 });
};
const kappe = (s: S, x: number, y: number, R: number, h: number) => {
  const a = Math.sqrt(h * (2 * R - h));
  pf(s, `M${n1(x - a)},${y} A${R},${R} 0 ${h > R ? 1 : 0} 1 ${n1(x + a)},${y} A${n1(a)},${n1(a * K)} 0 0 1 ${n1(x - a)},${y}z`, C.STAHL);
};
export type Koerper = 'prisma' | 'zylinder' | 'pyramide' | 'kegel' | 'kegelstumpf' | 'pyramidenstumpf' | 'kugel' | 'kugelabschnitt';
function zeichne(s: S, art: Koerper, x: number, y: number, g: number) {
  const zug: Record<Koerper, () => void> = {
    prisma: () => prisma(s, [[x - 0.4 * g, y - g], [x + 0.2 * g, y - g], [x + 0.2 * g, y], [x - 0.4 * g, y]], [0.25 * g, -0.25 * g]),
    zylinder: () => zyl(s, x, y - 0.1 * g, 0.38 * g, g),
    pyramide: () => pyr(s, x - 0.12 * g, y, 0.75 * g, 0.75 * g, 1.1 * g, 0, 0),
    kegel: () => stumpf(s, x, y - 0.1 * g, 0.42 * g, 0, 1.1 * g),
    kegelstumpf: () => stumpf(s, x, y - 0.1 * g, 0.45 * g, 0.24 * g, g),
    pyramidenstumpf: () => pyr(s, x - 0.12 * g, y, 0.8 * g, 0.8 * g, 0.85 * g, 0.42 * g, 0.42 * g),
    kugel: () => kugelRund(s, x, y - 0.5 * g, 0.5 * g),
    kugelabschnitt: () => kappe(s, x, y - 0.1 * g, 0.62 * g, 0.5 * g),
  };
  zug[art]();
}
/** Ein Körper ohne Namen. */
export function koerper(art: Koerper): S {
  const s = bild('Ein Körper in räumlicher Darstellung', 272);
  zeichne(s, art, 320, 248, 190);
  return s;
}
/** Übersicht der Grundkörper mit Namen. */
export function uebersicht(): S {
  const s = bild('Grundkörper: gleichdick, spitz, abgestumpft, rund', 560);
  const R: [Koerper, string][][] = [[['prisma', 'Prisma'], ['zylinder', 'Zylinder'], ['kugel', 'Kugel']], [['pyramide', 'Pyramide'], ['kegel', 'Kegel'], ['kugelabschnitt', 'Kugelabschnitt']], [['pyramidenstumpf', 'Pyramidenstumpf'], ['kegelstumpf', 'Kegelstumpf']]];
  R.forEach((z, j) => z.forEach(([a, t], i) => {
    const x = z.length === 3 ? 115 + i * 205 : 190 + i * 250, y = 140 + j * 185;
    zeichne(s, a, x, y, 110);
    text(s, x, y + 32, t, { 'text-anchor': 'middle' });
  }));
  return s;
}

// ---------- Gleichdicke Körper ----------
export function bolzen(p: { d: number; h: number }, sym = false): S {
  const s = bild('Bolzen: Ansicht von vorne und von der Seite', 290), sc = Math.min(350 / p.h, 140 / p.d, 475 / (p.h + p.d)), cy = 120, r = (p.d * sc) / 2, x0 = 85, x1 = x0 + p.h * sc, xk = x1 + 60 + r;
  re(s, x0, cy - r, x1, cy + r, C.STAHL);
  achse(s, x0 - 12, cy, x1 + 12, cy);
  kr(s, xk, cy, r, C.STAHL);
  kreuz(s, xk, cy, r + 12);
  mV(s, cy - r, cy + r, x0 - 36, sym ? 'd' : D(p.d), x0);
  mH(s, x0, x1, cy + r + 42, sym ? 'h' : M(p.h), cy + r);
  return s;
}
export interface Quader { l: number; b: number; h: number }
/** Quader in Schrägansicht. t = eigene Masstexte [l, b, h]. */
export function quader(p: Quader, t?: [string, string, string], fill?: string): S {
  const s = bild('Quader in Schrägansicht', 320), f = TIEFE * W45;
  const sc = Math.min(400 / (p.l + p.b * f), 200 / (p.h + p.b * f)), o = tiefe(p.b, sc);
  const x0 = 120, y1 = 250, x1 = x0 + p.l * sc, y0 = y1 - p.h * sc, T = t ?? [M(p.l), M(p.b), M(p.h)];
  prisma(s, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], o);
  if (fill) re(s, x0, y0, x1, y1, fill);
  mH(s, x0, x1, y1 + 42, T[0], y1);
  mV(s, y0, y1, x0 - 40, T[2], x0);
  mS(s, [x1, y1], [x1 + o[0], y1 + o[1]], [36, 0], T[1], -1);
  return s;
}
export function gefaess(p: { d: number; h: number }, sym = false): S {
  const s = bild('Zylindrisches Gefäss im Schnitt', 340), sc = Math.min(260 / p.d, 220 / p.h), r = (p.d * sc) / 2, x = 330, y0 = 40, y1 = y0 + p.h * sc, w = 7;
  re(s, x - r, y0, x + r, y1, '#eef4fa', { 'stroke-width': 1 });
  pf(s, `M${x - r - w - 8},${y0} H${x - r} V${y1} H${x + r} V${y0} H${x + r + w + 8} V${y0 + w} H${x + r + w} V${y1 + w} H${x - r - w} V${y0 + w} H${x - r - w - 8}z`, hat(s));
  achse(s, x, y0 - 14, x, y1 + w + 12);
  mV(s, y0, y1, x - r - 60, sym ? 'h' : M(p.h), x - r - w - 8, x - r);
  mH(s, x - r, x + r, y1 + 50, sym ? 'd' : D(p.d), y1);
  return s;
}
export function hydraulik(p: { D: number; d: number; s: number }): S {
  const s = bild('Hydraulikzylinder im Schnitt, Kolben in beiden Endlagen', 330);
  const sc = Math.min(130 / p.D, 250 / p.s), R = (p.D * sc) / 2, r = (p.d * sc) / 2, H = p.s * sc, cy = 135, x0 = 130, kb = 30, e = 24, k0 = x0 + e, x1 = k0 + kb + H + e, w = 14, kopf = 26;
  const oel = '#f7e2b8';
  re(s, x0, cy - R, x1, cy + R, oel, { stroke: 'none' });
  // Boden, Rohr, Kopf geschnitten
  re(s, x0 - 18, cy - R - w, x0, cy + R + w, hat(s));
  for (const z of [-1, 1]) {
    re(s, x0, cy + z * R, x1 + kopf, cy + z * (R + w), hatB(s));
    re(s, x1, cy + z * r, x1 + kopf, cy + z * R, hat(s));
  }
  // Anschlüsse
  for (const [x, t] of [[x0 + 12, 'ein'], [x1 - 12, 'aus']] as [number, string][]) {
    re(s, x - 5, cy - R - w - 8, x + 5, cy - R, oel, { 'stroke-width': 1.4 });
    line(s, x - 5, cy - R, x + 5, cy - R, { stroke: oel, 'stroke-width': 3 });
    text(s, x, cy - R - w - 14, t === 'ein' ? 'A' : 'B', { 'text-anchor': 'middle', 'font-weight': 600 });
  }
  // Kolben mit Stange (eingefahren)
  re(s, k0 + kb, cy - r, x1 + kopf + 62, cy + r, C.STAHL);
  re(s, k0, cy - R, k0 + kb, cy + R, C.STAHL);
  // Endlage ausgefahren: Strich-Zweipunktlinie
  re(s, k0 + H, cy - R + 1, k0 + H + kb, cy + R - 1, 'none', { 'stroke-width': 1.2, 'stroke-dasharray': strichpunkt(2 * (kb + 2 * R - 2), { d: 1.2, punkte: 2, zu: true }) });
  achse(s, x0 - 30, cy, x1 + kopf + 76, cy);
  mV(s, cy - R, cy + R, x0 - 52, D(p.D), x0);
  mV(s, cy - r, cy + r, x1 + kopf + 100, D(p.d), x1 + kopf + 62);
  mH(s, k0 + kb, k0 + kb + H, cy + R + w + 46, M(p.s), cy + R, cy + R);
  return s;
}
export function hohl(p: { D: number; d: number; h: number }, sym = false): S {
  const s = bild('Hohlzylinder im Schnitt und von der Seite', 310), sc = Math.min(225 / p.h, 160 / p.D), cy = 130, R = (p.D * sc) / 2, r = (p.d * sc) / 2, x0 = 130, x1 = x0 + p.h * sc, xk = x1 + 100 + R;
  re(s, x0, cy - r, x1, cy + r, '#fff');
  re(s, x0, cy - R, x1, cy - r, hat(s)); re(s, x0, cy + r, x1, cy + R, hat(s));
  achse(s, x0 - 12, cy, x1 + 12, cy);
  kr(s, xk, cy, R, C.STAHL); kr(s, xk, cy, r, '#fff'); kreuz(s, xk, cy, R + 12);
  mV(s, cy - R, cy + R, x0 - 46, sym ? 'D' : D(p.D), x0);
  mV(s, cy - r, cy + r, x1 + 46, sym ? 'd' : D(p.d), x1);
  mH(s, x0, x1, cy + R + 44, sym ? 'h' : M(p.h), cy + R);
  return s;
}
/** Zwei Zylinder A und B im gleichen Massstab. fd, fh = Faktoren für Durchmesser und Höhe von B. */
export function vergleich(fd: number, fh: number): S {
  const s = bild('Zylinder A und Zylinder B im gleichen Massstab', 350), r = fd > 1 ? 45 : 70, h = fh > 1 ? 200 / fh : 160, y = 250;
  const t = (f: number, z: string) => (f === 1 ? z : f < 1 ? `${z} : ${fmt(1 / f)}` : `${fmt(f)} · ${z}`);
  for (const [x, a, b, n, td, th] of [[190, 1, 1, 'A', 'd', 'h'], [465, fd, fh, 'B', t(fd, 'd'), t(fh, 'h')]] as [number, number, number, string, string, string][]) {
    const R = r * a, H = h * b;
    zyl(s, x, y, R, H);
    mV(s, y - H, y, x - R - 36, th, x - R);
    mH(s, x - R, x + R, y + R * K + 38, td, y);
    text(s, x, y - H / 2 + R * K + 9, n, { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 26 });
  }
  return s;
}

// ---------- Spitze und abgestumpfte Körper, Kugel ----------
export function kegel(p: { d: number; h: number }, sym = false): S {
  const s = bild('Kegel, Ansicht von vorne', 350), sc = Math.min(240 / p.d, 230 / p.h), r = (p.d * sc) / 2, x = 320, y1 = 270, y0 = y1 - p.h * sc;
  poly(s, [[x - r, y1], [x, y0], [x + r, y1]], C.STAHL);
  achse(s, x, y0 - 14, x, y1 + 12);
  mH(s, x - r, x + r, y1 + 46, sym ? 'd' : D(p.d), y1);
  mV(s, y0, y1, x - r - 44, sym ? 'h' : M(p.h), x, x - r);
  const L = Math.hypot(r, y1 - y0);
  mS(s, [x, y0], [x + r, y1], [((y1 - y0) / L) * 34, (-r / L) * 34], 'h_s');
  return s;
}
export function formnest(p: { a: number; t: number }): S {
  const sc = 130 / p.a, x0 = 200, x1 = 330, xm = 265, y = 70, yt = y + p.t * sc, yb = yt + 34;
  const s = bild('Formnest: Schnitt und Draufsicht, vergrössert', Math.max(400, Math.ceil(yb + 34 + 184)));
  poly(s, [[120, y], [x0, y], [xm, yt], [x1, y], [410, y], [410, yb], [120, yb]], hat(s));
  line(s, x0, y, x1, y, { 'stroke-width': 2 });
  mV(s, y, yt, 470, `t = ${M(p.t)}`, 410, xm);
  const v = yb + 34;
  re(s, 120, v, 410, v + 170, C.STAHL);
  re(s, x0, v + 20, x1, v + 150, HELL);
  line(s, x0, v + 20, x1, v + 150, { 'stroke-width': 2 }); line(s, x1, v + 20, x0, v + 150, { 'stroke-width': 2 });
  achse(s, xm, y - 12, xm, v + 160);
  mV(s, v + 20, v + 150, 470, M(p.a), x1);
  mH(s, x0, x1, 38, M(p.a), y);
  return s;
}
export interface Trichter { D: number; d: number; h1: number; h2: number }
export function trichter(p: Trichter): S {
  const s = bild('Einfülltrichter im Schnitt', 420), sc = Math.min(260 / p.D, 250 / (p.h1 + p.h2)), R = (p.D * sc) / 2, r = (p.d * sc) / 2, x = 290, y0 = 105, y1 = y0 + p.h1 * sc, y2 = y1 + p.h2 * sc, w = 6, ya = y0 - 42;
  poly(s, [[x - R, y0], [x + R, y0], [x + r, y1], [x + r, y2], [x - r, y2], [x - r, y1]], MASSE, { 'stroke-width': 1 });
  for (const z of [-1, 1]) poly(s, [[x + z * R, ya], [x + z * R, y0], [x + z * r, y1], [x + z * r, y2], [x + z * (r + w), y2], [x + z * (r + w), y1 + 1], [x + z * (R + w), y0 + 1], [x + z * (R + w), ya]], C.INK, { 'stroke-width': 1 });
  achse(s, x, ya - 10, x, y2 + 12);
  mH(s, x - R, x + R, ya - 18, D(p.D), ya);
  mH(s, x - r, x + r, y2 + 42, D(p.d), y2);
  const xm = x + R + 60;
  mV(s, y0, y1, xm, M(p.h1), x + R + w, x + r + w);
  mV(s, y1, y2, xm, M(p.h2), x + r + w, x + r + w);
  return s;
}
export interface Stumpf { l1: number; b1: number; l2: number; b2: number; h: number }
export function pyramidenstumpf(p: Stumpf, sym = false): S {
  const s = bild('Pyramidenstumpf: Vorderansicht, Draufsicht und räumliches Bild', 480), sc = Math.min(200 / p.l1, 150 / p.h, 130 / p.b1);
  const x = 230, L = (p.l1 * sc) / 2, l = (p.l2 * sc) / 2, B = (p.b1 * sc) / 2, b = (p.b2 * sc) / 2, y0 = 80, y1 = y0 + p.h * sc, cy = y1 + 40 + B;
  const T = (a: string, v: number) => (sym ? a : M(v));
  poly(s, [[x - l, y0], [x + l, y0], [x + L, y1], [x - L, y1]], C.STAHL);
  re(s, x - L, cy - B, x + L, cy + B, C.STAHL);
  re(s, x - l, cy - b, x + l, cy + b, HELL);
  for (const i of [-1, 1]) for (const j of [-1, 1]) line(s, x + i * L, cy + j * B, x + i * l, cy + j * b, { 'stroke-width': 2 });
  achse(s, x, y0 - 12, x, cy + B + 12); achse(s, x - L - 12, cy, x + L + 12, cy);
  mH(s, x - l, x + l, y0 - 34, T('l_2', p.l2), y0);
  mV(s, y0, y1, x - L - 44, T('h', p.h), x - l, x - L);
  mH(s, x - L, x + L, cy + B + 44, T('l_1', p.l1), cy + B);
  mV(s, cy - B, cy + B, x - L - 44, T('b_1', p.b1), x - L);
  mV(s, cy - b, cy + b, x + L + 40, T('b_2', p.b2), x + l);
  const q = 150 / Math.max(p.l1, p.h);
  pyr(s, 500, 220, p.l1 * q, p.b1 * q, p.h * q * 0.95, p.l2 * q, p.b2 * q);
  return s;
}
export function kugelabschnitt(p: { d: number; h: number }, sym = false): S {
  const s = bild('Kugelabschnitt, Ansicht von vorne', 330), R = 100, sc = (2 * R) / p.d, h = p.h * sc, x = 320, cy = 150, y0 = cy - R, y1 = y0 + h, a = Math.sqrt(h * (2 * R - h));
  kr(s, x, cy, R, 'none', { 'stroke-width': 1.2, 'stroke-dasharray': strichpunkt(2 * Math.PI * R, { d: 1.2, punkte: 2, zu: true }) });
  pf(s, `M${n1(x - a)},${n1(y1)} A${R},${R} 0 ${h > R ? 1 : 0} 1 ${n1(x + a)},${n1(y1)}z`, C.STAHL);
  kreuz(s, x, cy, R + 12);
  mV(s, y0, y1, x + R + 50, sym ? 'h' : M(p.h), x, x + a);
  mH(s, x - R, x + R, cy + R + 44, sym ? 'd' : D(p.d), cy);
  return s;
}
export function gasbehaelter(t: string): S {
  const s = bild('Kugelförmiger Gasbehälter auf Stützen', 340), x = 320, cy = 150, R = 115, yb = 300;
  for (const z of [-1, -0.45, 0.45, 1]) line(s, x + z * 104, cy + (Math.abs(z) === 1 ? 45 : 60), x + z * 104, yb, { 'stroke-width': 8, stroke: '#5a6673' });
  line(s, x - 104, 250, x + 104, 278, { 'stroke-width': 2, stroke: '#5a6673' }); line(s, x + 104, 250, x - 104, 278, { 'stroke-width': 2, stroke: '#5a6673' });
  kr(s, x, cy, R, C.STAHL);
  s.append(el('ellipse', { cx: x - 40, cy: cy - 48, rx: 36, ry: 22, fill: '#fff', opacity: 0.55, transform: `rotate(-35 ${x - 40} ${cy - 48})` }));
  line(s, x - 190, yb, x + 190, yb, { 'stroke-width': 2 });
  kreuz(s, x, cy, R + 12);
  mV(s, cy - R, cy + R, x - R - 60, t, x);
  return s;
}

// ---------- Zusammengesetzte Körper ----------
export interface Pratze { l1: number; l2: number; b: number; d: number; h: number }
export function pratze(p: Pratze): S {
  const s = bild('Spannpratze, Draufsicht', 370), sc = Math.min(350 / (p.l1 + p.l2), 170 / p.b), x0 = 150, x1 = x0 + p.l1 * sc, x2 = x1 + p.l2 * sc, cy = 160, B = (p.b * sc) / 2, r = (p.d * sc) / 2, xb = x0 + p.b * sc * 0.55;
  poly(s, [[x0, cy - B], [x1, cy - B], [x2, cy], [x1, cy + B], [x0, cy + B]], C.STAHL);
  kr(s, xb, cy, r, '#fff');
  achse(s, x0 - 12, cy, x2 + 12, cy); achse(s, xb, cy - r - 12, xb, cy + r + 12);
  mV(s, cy - B, cy + B, x0 - 46, M(p.b), x0);
  mH(s, x0, x1, cy + B + 42, M(p.l1), cy + B);
  mH(s, x0, x2, cy + B + 80, M(p.l1 + p.l2), cy + B, cy);
  bohrmass(s, xb, cy, r, 60, 38, D(p.d));
  text(s, x2 - 10, cy - B + 8, `t = ${M(p.h)}`, { fill: C.L, 'font-weight': 600 });
  return s;
}
export interface Gabel { a: number; lb: number; d2: number; l2: number; d3: number; l3: number; db: number }
export function gabel(p: Gabel, teile = false): S {
  const s = bild('Drehteil mit Vierkantkopf und Querbohrung', 390), G = p.lb + p.l2 + p.l3, sc = Math.min(380 / G, 170 / p.a), cy = 150;
  const x0 = 105, x1 = x0 + p.lb * sc, x2 = x1 + p.l2 * sc, x3 = x2 + p.l3 * sc, A = (p.a * sc) / 2, r2 = (p.d2 * sc) / 2, r3 = (p.d3 * sc) / 2, rb = (p.db * sc) / 2, xb = (x0 + x1) / 2;
  re(s, x0, cy - A, x1, cy + A, C.STAHL); re(s, x1, cy - r2, x2, cy + r2, C.STAHL); re(s, x2, cy - r3, x3, cy + r3, C.STAHL);
  line(s, x0, cy - A, x1, cy + A); line(s, x0, cy + A, x1, cy - A);
  kr(s, xb, cy, rb, '#fff');
  achse(s, x0 - 12, cy, x3 + 12, cy); achse(s, xb, cy - rb - 12, xb, cy + rb + 12);
  if (teile) {
    nr(s, '1', x0 + 22, 28, x0 + 14, cy - A + 24); nr(s, '2', (x1 + x2) / 2, 28, (x1 + x2) / 2, cy - r2 / 2); nr(s, '3', (x2 + x3) / 2, 28, (x2 + x3) / 2, cy - r3 / 2); nr(s, '4', x1 + 8, 28, xb + rb * 0.3, cy - rb * 0.4);
    return s;
  }
  mV(s, cy - A, cy + A, x0 - 40, `□${M(p.a)}`, x0);
  mV(s, cy - r3, cy + r3, x3 + 46, D(p.d3), x3);
  mV(s, cy - r2, cy + r2, x3 + 92, D(p.d2), x2);
  const yu = cy + A;
  mH(s, x2, x3, yu + 40, M(p.l3), cy + r3);
  mH(s, x1, x3, yu + 80, M(p.l2 + p.l3), yu, cy + r3);
  mH(s, x0, x3, yu + 120, M(G), yu, cy + r3);
  bohrmass(s, xb, cy, rb, 62, 34, D(p.db));
  return s;
}
export interface Schiene { B: number; H1: number; H: number; a: number; c: number; b2: number; h2: number; L: number }
/** Profil als Punktliste (Millimeter, y nach oben), Mitte x = 0. */
const schiene = (p: Schiene): P[] => [[-p.B / 2, 0], [-p.b2 / 2, 0], [-p.b2 / 2, p.h2], [p.b2 / 2, p.h2], [p.b2 / 2, 0], [p.B / 2, 0], [p.B / 2, p.H1], [p.c / 2, p.H1], [p.a / 2, p.H], [-p.a / 2, p.H], [-p.c / 2, p.H1], [-p.B / 2, p.H1]];
export function fuehrung(p: Schiene, teile = false): S {
  const s = bild('Schwalbenschwanzführung: Vorderansicht und räumliches Bild', 360), sc = Math.min(260 / p.B, 150 / p.H), x = 242, y1 = 235;
  const q = (u: number, v: number): P => [x + u * sc, y1 - v * sc], P2 = schiene(p).map(([u, v]) => q(u, v));
  poly(s, P2, C.STAHL);
  if (teile) {
    line(s, ...q(-p.b2 / 2, 0), ...q(p.b2 / 2, 0), { 'stroke-dasharray': '6 4' }); line(s, ...q(-p.c / 2, p.H1), ...q(p.c / 2, p.H1), { 'stroke-dasharray': '6 4' });
    nr(s, '1', 50, 150, ...q(-p.B / 2 + 12, p.H1 * 0.6)); nr(s, '2', 225, 290, ...q(0, p.h2 / 2)); nr(s, '3', 225, 30, ...q(0, (p.H + p.H1) / 2));
  } else {
    achse(s, ...q(0, p.H + 8), ...q(0, p.H1 - 2)); achse(s, ...q(0, p.h2 + 10), ...q(0, -4));
    const [xl] = q(-p.B / 2, 0), [xr] = q(p.B / 2, 0);
    mH(s, ...([q(-p.a / 2, 0)[0], q(p.a / 2, 0)[0]] as P), q(0, p.H)[1] - 32, M(p.a), q(0, p.H)[1]);
    mH(s, ...([q(-p.c / 2, 0)[0], q(p.c / 2, 0)[0]] as P), q(0, p.H1)[1] + 30, M(p.c), q(0, p.H1)[1]);
    mH(s, ...([q(-p.b2 / 2, 0)[0], q(p.b2 / 2, 0)[0]] as P), y1 + 40, M(p.b2), y1);
    mH(s, xl, xr, y1 + 80, M(p.B), y1);
    line(s, ...q(-p.b2 / 2, 0), ...q(p.b2 / 2, 0));
    masslinie(s, q(p.b2 * 0.26, p.h2), q(p.b2 * 0.26, 0), M(p.h2));
    mV(s, q(0, p.H1)[1], y1, xl - 36, M(p.H1), xl);
    mV(s, q(0, p.H)[1], y1, xl - 76, M(p.H), q(-p.a / 2, 0)[0], xl);
  }
  const k = Math.min(150 / (p.B + p.L * TIEFE * W45), 170 / (p.H + p.L * TIEFE * W45)) * 1.1, o = tiefe(p.L, k), xx = 412, yy = 250;
  const R = schiene(p).map(([u, v]): P => [xx + (u + p.B / 2) * k, yy - v * k]);
  prisma(s, R, o);
  mS(s, [xx + p.B * k, yy], [xx + p.B * k + o[0], yy + o[1]], [26, 0], M(p.L), -1);
  return s;
}
export interface Plan { zapfen: 'zylinder' | 'kegelstumpf'; nr: [number, number, number] }
/** Platte (nr[0]) mit Zapfen (nr[1]) und Bohrung (nr[2]) im Schnitt, nur nummeriert. */
export function plan(p: Plan): S {
  const s = bild('Werkstück im Schnitt mit drei nummerierten Teilkörpern', 290), y0 = 140, y1 = 220, x0 = 130, x1 = 510;
  const z: P[] = p.zapfen === 'zylinder' ? [[190, 50], [270, 50], [270, y0], [190, y0]] : [[205, 50], [255, 50], [290, y0], [170, y0]];
  poly(s, [[x0, y0], z[3], z[0], z[1], z[2], [x1, y0], [x1, y1], [x0, y1]], hat(s));
  re(s, 385, y0, 445, y1, '#fff');
  line(s, z[3][0], y0, z[2][0], y0, { 'stroke-dasharray': '7 4', 'stroke-width': 1.6 });
  achse(s, 230, 36, 230, y1 + 14); achse(s, 415, y0 - 14, 415, y1 + 14);
  nr(s, String(p.nr[0]), 60, 245, 165, 190); nr(s, String(p.nr[1]), 330, 45, 245, 90); nr(s, String(p.nr[2]), 500, 80, 400, 175);
  return s;
}

// ---------- Dichte, Masse ----------
/** Würfel 1 dm³ und 1 cm³ im richtigen Grössenverhältnis (Kanten 10 : 1). */
export function wuerfel(gross: string, klein: string): S {
  const s = bild('Würfel mit 1 dm und mit 1 cm Kantenlänge aus Stahl', 300), a = 150, x = 90, y = 240, o: P = [53, -53];
  prisma(s, [[x, y - a], [x + a, y - a], [x + a, y], [x, y]], o);
  text(s, x + a / 2, y - a / 2 + 2, '1 dm³', { 'text-anchor': 'middle', 'font-weight': 700 });
  text(s, x + a / 2, y + 34, gross, { 'text-anchor': 'middle', 'font-weight': 600 });
  prisma(s, [[440, y - 15], [455, y - 15], [455, y], [440, y]], [5.3, -5.3]);
  text(s, 450, y - 40, '1 cm³', { 'text-anchor': 'middle', 'font-weight': 700 });
  text(s, 450, y + 34, klein, { 'text-anchor': 'middle', 'font-weight': 600 });
  return s;
}
function waage(s: S, x: number, y: number, w: number, anzeige: string) {
  re(s, x - w / 2, y, x + w / 2, y + 12, '#cfd6de');
  poly(s, [[x - w / 2 + 14, y + 12], [x + w / 2 - 14, y + 12], [x + w / 2, y + 74], [x - w / 2, y + 74]], '#e7ebf0');
  re(s, x - 74, y + 26, x + 74, y + 60, '#1f3a2c', { 'stroke-width': 1.2 });
  text(s, x, y + 51, anzeige, { 'text-anchor': 'middle', fill: '#b9f2c8', 'font-weight': 600 });
}
export function probe(p: { d: number; h: number; m: number }): S {
  const s = bild('Zylindrische Probe auf der Waage', 340), sc = Math.min(160 / p.d, 160 / p.h), r = (p.d * sc) / 2, x = 320, y = 240, y0 = y - p.h * sc;
  waage(s, x, y, 260, `${M(p.m)} g`);
  re(s, x - r, y0, x + r, y, '#d9dde3');
  achse(s, x, y0 - 12, x, y - 1);
  mH(s, x - r, x + r, y0 - 30, D(p.d), y0);
  mV(s, y0, y, x - r - 70, M(p.h), x - r);
  return s;
}
export function kugeln(p: { d: number; m: number }): S {
  const s = bild('Stahlkugeln auf der Waage und eine Kugel vergrössert', 310), x = 210, y = 200, r = 9;
  waage(s, x, y, 280, `${M(p.m)} g`);
  pf(s, `M${x - 110},${y - 46} Q${x - 100},${y} ${x - 60},${y} H${x + 60} Q${x + 100},${y} ${x + 110},${y - 46}`, '#f2f5f8');
  for (const [n, yy] of [[7, 0], [8, 1], [9, 2], [8, 3], [5, 4], [2, 5]]) for (let i = 0; i < n; i++) kr(s, x + (i - (n - 1) / 2) * 2 * r, y - r - 3 - yy * r * 1.74, r, '#dfe5ec', { 'stroke-width': 1.2 });
  const xk = 500, yk = 120, R = 55;
  kugelRund(s, xk, yk, R); achse(s, xk, yk - R - 12, xk, yk + R + 12);
  mH(s, xk - R, xk + R, yk + R + 46, D(p.d), yk);
  return s;
}

// ---------- Tabellenwerte ----------
export type Stab = 'rund' | 'rohr' | 'winkel';
/** Regalebene mit n Stäben, Blick auf die Stirnseiten. */
export function regal(p: { art: Stab; n: number; l: string }): S {
  const s = bild('Regalebene mit Stäben, Blick auf die Stirnseiten', 260), y = 170;
  for (const x of [70, 550]) re(s, x, 24, x + 20, 235, '#b9c0ca');
  re(s, 90, y, 550, y + 16, '#b9c0ca');
  const g = p.art === 'rund' ? 46 : p.art === 'rohr' ? 78 : 66, st = p.art === 'winkel' ? g + 12 : g + 4, x0 = 320 - ((p.n - 1) * st) / 2;
  for (let i = 0; i < p.n; i++) {
    const x = x0 + i * st;
    if (p.art === 'winkel') poly(s, [[x - 18, y - g], [x - 12, y - g], [x - 12, y - 6], [x + 15, y - 6], [x + 15, y], [x - 18, y]], C.STAHL);
    else { kr(s, x, y - g / 2, g / 2, C.STAHL); if (p.art === 'rohr') kr(s, x, y - g / 2, g / 2 - 5, '#fff'); }
  }
  text(s, 320, 48, `${p.n} Stück, je l = ${p.l}`, { 'text-anchor': 'middle', fill: C.L, 'font-weight': 600 });
  return s;
}
export function draht(p: { d: number; m: string }): S {
  const s = bild('Drahtbund und Drahtquerschnitt vergrössert', 300), x = 190, y = 150;
  kr(s, x, y, 112, '#c9d3de'); kr(s, x, y, 66, '#fff');
  for (let r = 71; r < 112; r += 6) kr(s, x, y, r, 'none', { 'stroke-width': 0.9, stroke: '#4c5b6b' });
  for (const w of [30, 150, 270]) { const c = Math.cos((w * Math.PI) / 180), k = Math.sin((w * Math.PI) / 180); line(s, x + 62 * c, y - 62 * k, x + 116 * c, y - 116 * k, { 'stroke-width': 7, stroke: '#7a5b3a' }); }
  text(s, x, y + 8, p.m, { 'text-anchor': 'middle', 'font-weight': 600 });
  const xk = 480, yk = 120, R = 50;
  kr(s, xk, yk, R, hat(s)); kreuz(s, xk, yk, R + 12);
  mH(s, xk - R, xk + R, yk + R + 44, D(p.d), yk);
  return s;
}
/** Blechtafel 1 m × 1 m mit Dicke s (Dicke übertrieben gezeichnet). */
export function tafel(t: string): S {
  const s = bild('Blechtafel mit 1 m Länge und 1 m Breite', 250), y = 170, x = 90, a = 330, o: P = [117, -117], h = 9;
  prisma(s, [[x, y], [x + a, y], [x + a, y + h], [x, y + h]], o);
  mH(s, x, x + a, y + 56, '1 m', y + h);
  mS(s, [x + a, y + h], [x + a + o[0], y + h + o[1]], [34, 0], '1 m', -1);
  mV(s, y, y + h, x - 24, t, x);
  return s;
}

// ---------- Umformen ----------
/** Ausgangsstange (glühend) mit gesuchter Länge. */
export function nockenwelle(p: { d: number; l: number }, grat = true): S {
  const s = bild('Ausgangsstab und geschmiedete Nockenwelle', 390), sc = Math.min(430 / p.l, 60 / p.d), L = p.l * sc, r = (p.d * sc) / 2, x0 = 110, cy = 100;
  re(s, x0, cy - r, x0 + L, cy + r, GLUT); achse(s, x0 - 12, cy, x0 + L + 12, cy);
  mV(s, cy - r, cy + r, x0 - 40, D(p.d), x0);
  mH(s, x0, x0 + L, cy + r + 44, 'l_1 = ?', cy + r);
  const y = 290, w = 13, X: P[] = [[130, 0], [160, 0], [160, 1], [185, 1], [185, 0], [235, 0], [235, 2], [260, 2], [260, 0], [330, 0], [330, 1], [355, 1], [355, 0], [405, 0], [405, 2], [430, 2], [430, 0], [500, 0]];
  const ob = [0, 34, 8], un = [0, 8, 34], o = X.map(([x, k]): P => [x, y - w - ob[k]]), u = X.map(([x, k]): P => [x, y + w + un[k]]).reverse();
  if (grat) poly(s, [...o.map(([x, v]): P => [x, v - 7]), ...u.map(([x, v]): P => [x, v + 7])], '#f3d9c2', { 'stroke-width': 1, stroke: '#9a6a44' });
  poly(s, [...o, ...u], C.STAHL);
  achse(s, 112, y, 518, y);
  if (grat) { line(s, 560, 245, 432, y - w - 12); text(s, 562, 240, 'Grat', { 'font-weight': 600 }); }
  return s;
}
export interface Zapfen { b: number; h: number; d: number; l2: number; l1: number }
const bruchlinie = (s: S, x: number, y0: number, y1: number) => {
  const m = (y0 + y1) / 2;
  line(s, x, y0, x, y1, { stroke: '#fff', 'stroke-width': 4 });
  pf(s, `M${x},${y0 - 5} V${m - 8} L${x - 7},${m - 3} L${x + 7},${m + 3} L${x},${m + 8} V${y1 + 5}`, 'none', { 'stroke-width': 1 });
};
export function zapfen(p: Zapfen, sym = false): S {
  const s = bild('Flachstahl vor und nach dem Anschmieden des Zapfens', 400), sc = Math.min(180 / p.l2, 110 / p.b), B = (p.b * sc) / 2, r = (p.d * sc) / 2, x0 = 120, x1 = 250;
  let cy = 30 + B;
  re(s, x0, cy - B, x1, cy + B, C.STAHL); re(s, x1, cy - B, x1 + p.l1 * sc, cy + B, GLUT); bruchlinie(s, x0, cy - B, cy + B);
  mH(s, x1, x1 + p.l1 * sc, cy + B + 32, sym ? 'l_1' : 'l_1 = ?', cy + B);
  text(s, 420, cy + 7, 'vor dem Schmieden', { fill: C.GRAU });
  cy += 2 * B + 84;
  const x2 = x1 + p.l2 * sc, xk = x2 + 70 + (p.h * sc) / 2, H = (p.h * sc) / 2;
  re(s, x0, cy - B, x1, cy + B, C.STAHL); re(s, x1, cy - r, x2, cy + r, C.STAHL); bruchlinie(s, x0, cy - B, cy + B);
  achse(s, x0 - 12, cy, x2 + 12, cy);
  re(s, xk - H, cy - B, xk + H, cy + B, C.STAHL); kr(s, xk, cy, r, HELL); achse(s, xk - H - 10, cy, xk + H + 10, cy); achse(s, xk, cy - B - 10, xk, cy + B + 10);
  mV(s, cy - B, cy + B, x0 - 40, sym ? 'b' : M(p.b), x0);
  mH(s, x1, x2, cy + B + 40, sym ? 'l_2' : M(p.l2), cy + B, cy + r);
  mH(s, xk - H, xk + H, cy + B + 40, sym ? 'h' : M(p.h), cy + B);
  mV(s, cy - r, cy + r, xk + H + 50, sym ? 'd' : D(p.d), xk);
  return s;
}
export type Kopfform = 'zyl' | 'vier' | 'sechs';
export interface Kopf { art: Kopfform; d: number; D: number; k: number; l1: number }
export function kopf(p: Kopf): S {
  const s = bild('Rundstahl vor und nach dem Anstauchen des Kopfes', 440), sc = Math.min(130 / p.D, 250 / p.l1), r = (p.d * sc) / 2, R = (p.D * sc) / 2, x1 = 250, x0 = 130;
  let cy = 30 + r;
  re(s, x0, cy - r, x1, cy + r, C.STAHL); re(s, x1, cy - r, x1 + p.l1 * sc, cy + r, GLUT); bruchlinie(s, x0, cy - r, cy + r); achse(s, x0 - 12, cy, x1 + p.l1 * sc + 12, cy);
  mH(s, x1, x1 + p.l1 * sc, cy + r + 34, 'l_1 = ?', cy + r);
  cy = cy + r + 74 + R;
  const x2 = x1 + p.k * sc, xk = 460;
  re(s, x0, cy - r, x1, cy + r, C.STAHL); re(s, x1, cy - R, x2, cy + R, C.STAHL); bruchlinie(s, x0, cy - r, cy + r);
  if (p.art === 'sechs') line(s, x1, cy, x2, cy, { 'stroke-width': 2 });
  achse(s, x0 - 12, cy, p.art === 'sechs' ? x1 : x2 + 12, cy);
  mV(s, cy - r, cy + r, x0 - 46, D(p.d), x0);
  mH(s, x1, x2, cy + R + 40, M(p.k), cy + R);
  if (p.art === 'zyl') kr(s, xk, cy, R, C.STAHL);
  if (p.art === 'vier') re(s, xk - R, cy - R, xk + R, cy + R, C.STAHL);
  const E = R / Math.cos(Math.PI / 6);
  if (p.art === 'sechs') poly(s, [0, 1, 2, 3, 4, 5].map((i): P => [xk + E * Math.cos((i * Math.PI) / 3), cy + E * Math.sin((i * Math.PI) / 3)]), C.STAHL);
  kreuz(s, xk, cy, E + 10);
  mV(s, cy - R, cy + R, xk + E + 42, p.art === 'zyl' ? D(p.D) : `SW ${M(p.D)}`, p.art === 'vier' ? xk + R : p.art === 'sechs' ? xk + E / 2 : xk);
  return s;
}
export interface Ventil { D: number; h1: number; h2: number; d: number; h3: number; d0: number; l0: number }
export function ventil(p: Ventil): S {
  const s = bild('Ausgangsstück und fliessgepresstes Ventil', 330), sc = Math.min(290 / (p.h1 + p.h2 + p.h3), 130 / p.D), cy = 130, R = (p.D * sc) / 2, r = (p.d * sc) / 2, r0 = (p.d0 * sc) / 2;
  const a = 90, b = a + p.l0 * sc;
  re(s, a, cy - r0, b, cy + r0, GLUT); achse(s, a - 12, cy, b + 12, cy);
  mV(s, cy - r0, cy + r0, a - 34, D(p.d0), a); mH(s, a, b, cy + r0 + 40, 'l_1 = ?', cy + r0);
  const x0 = 250, x1 = x0 + p.h1 * sc, x2 = x1 + p.h2 * sc, x3 = x2 + p.h3 * sc;
  poly(s, [[x0, cy - R], [x1, cy - R], [x2, cy - r], [x3, cy - r], [x3, cy + r], [x2, cy + r], [x1, cy + R], [x0, cy + R]], C.STAHL);
  line(s, x1, cy - R, x1, cy + R, { 'stroke-width': 2 }); line(s, x2, cy - r, x2, cy + r, { 'stroke-width': 1 });
  achse(s, x0 - 12, cy, x3 + 12, cy);
  mV(s, cy - R, cy + R, x0 - 30, D(p.D), x0);
  mV(s, cy - r, cy + r, x3 + 42, D(p.d), x3);
  mH(s, x0, x1, cy - R - 34, M(p.h1), cy - R);
  mH(s, x0, x2, cy + R + 42, M(p.h1 + p.h2), cy + R, cy + r);
  mH(s, x0, x3, cy + R + 82, M(p.h1 + p.h2 + p.h3), cy + R, cy + r);
  return s;
}
/** Schema: Rohteil = Fertigteil + Zugabe. */
export function zugabe(): S {
  const s = bild('Anfangsvolumen als Summe aus Endvolumen und Zuschlag', 220);
  re(s, 80, 40, 500, 90, GLUT); text(s, 290, 73, 'V_a', { 'text-anchor': 'middle', 'font-weight': 700 });
  re(s, 80, 120, 430, 170, C.STAHL); text(s, 255, 153, 'V_e', { 'text-anchor': 'middle', 'font-weight': 700 });
  re(s, 430, 120, 500, 170, '#f3d9c2'); text(s, 512, 153, 'q · V_e', { 'font-weight': 700 });
  text(s, 80, 203, 'Fertigteil', { fill: C.GRAU }); text(s, 420, 203, 'Grat, Abbrand', { fill: C.GRAU });
  return s;
}
