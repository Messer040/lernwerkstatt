// Bilder zu TopDesign 15.1–15.5: Punkt im Raumeck, wahre Länge, wahre Fläche, Durchstosspunkte.
// Alle Lagen sind gerechnet. Anordnung nach Projektionsmethode 1 wie im Buch:
// x nach links, z nach oben, y in der Draufsicht nach unten und in der Seitenansicht von links nach rechts.
// Referenz: TopDesign S. 243–250 (Seitenbilder angesehen). Im Bildkatalog gibt es dazu keine Treffer.
import { C, LB, blatt, el, gross, line, massH, massV, mittellinie, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
type Pt = [number, number];
const HILF = { stroke: C.GRAU, 'stroke-width': LB.schmal } as const;
const KANTE = { 'stroke-width': LB.breit, 'stroke-linecap': 'round' } as const;
const BLAU = { stroke: C.L, 'stroke-width': 2.4 } as const;
const HELL = '#dbe9f8';

const punkt = (s: S, [x, y]: Pt, farbe: string = C.INK, r = 4.5) => s.append(el('circle', { cx: x, cy: y, r, fill: farbe }));
const wort = (s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': 19, 'text-anchor': 'middle', ...o });
const vieleck = (s: S, p: Pt[], o: Record<string, string | number> = {}) =>
  s.append(el('polygon', { points: p.map((q) => q.map((v) => v.toFixed(2)).join(',')).join(' '), fill: 'none', stroke: C.INK, 'stroke-width': LB.breit, 'stroke-linejoin': 'round', ...o }));
const poly = (s: S, p: Pt[], o: Record<string, string | number> = {}) =>
  s.append(el('polyline', { points: p.map((q) => q.map((v) => v.toFixed(2)).join(',')).join(' '), fill: 'none', stroke: C.INK, 'stroke-width': LB.breit, ...o }));
/** Kreisbogen punktweise, Winkel in Grad (Bildschirm, im Uhrzeigersinn). */
const bogen = ([cx, cy]: Pt, r: number, a0: number, a1: number, n = 40): Pt[] =>
  [...Array(n + 1)].map((_, i) => { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
/** Ellipse punktweise mit den Halbachsen a (waagrecht) und b (senkrecht). */
const ellipse = ([cx, cy]: Pt, a: number, b: number, n = 72): Pt[] =>
  [...Array(n)].map((_, i) => { const t = (2 * Math.PI * i) / n; return [cx + a * Math.cos(t), cy + b * Math.sin(t)]; });

/** Achsenkreuz mit Ursprung O und den Längen der vier Arme. */
function achsen(s: S, ox: number, oy: number, li: number, re: number, ob: number, un: number) {
  line(s, ox - li, oy, ox + re, oy); line(s, ox, oy - ob, ox, oy + un);
  const sp = (x: number, y: number, dx: number, dy: number) =>
    s.append(el('path', { d: `M${x},${y} L${x - 10 * dx - 3.5 * dy},${y - 10 * dy - 3.5 * dx} L${x - 10 * dx + 3.5 * dy},${y - 10 * dy + 3.5 * dx} Z`, fill: C.INK }));
  sp(ox - li, oy, -1, 0); sp(ox, oy - ob, 0, -1); sp(ox, oy + un, 0, 1);
  wort(s, ox - li + 4, oy - 12, 'x'); wort(s, ox + 14, oy - ob + 12, 'z'); wort(s, ox + 14, oy + un - 2, 'y');
  if (re > 40) { sp(ox + re, oy, 1, 0); wort(s, ox + re - 4, oy - 12, 'y'); }
}

// ================================================================= dg8 Punkt im Achsenkreuz
export type Xyz = [number, number, number];
/** Kandidaten für P‴ als [waagrecht, senkrecht]: richtig ist nur [y, z]. */
export const slPunkte = ([x, y, z]: Xyz): Pt[] => [[y, z], [x, z], [z, y], [y, x]];

export function punktBild(p: Xyz, o: number[], loes = false): S {
  const m = 5.8, max = 45, ox = 320, oy = 296, [x, y, z] = p;
  const s = blatt(592, 'Punkt P in Vorderansicht und Draufsicht, Seitenansicht gesucht');
  // Raster 5 mm, jede zweite Linie stärker
  for (const [sx, sy] of [[-1, -1], [-1, 1], [1, -1]] as Pt[])
    for (let i = 5; i <= max; i += 5) {
      const f = { stroke: i % 10 ? '#e6ebf0' : '#c3ccd6', 'stroke-width': 1 };
      line(s, ox + sx * i * m, oy, ox + sx * i * m, oy + sy * max * m, f);
      line(s, ox, oy + sy * i * m, ox + sx * max * m, oy + sy * i * m, f);
    }
  achsen(s, ox, oy, max * m + 22, max * m + 22, max * m + 22, max * m + 22);
  wort(s, ox - 190, 24, 'Vorderansicht', { fill: C.GRAU }); wort(s, ox + 150, 24, 'Seitenansicht von links', { fill: C.GRAU }); wort(s, ox - 190, 584, 'Draufsicht', { fill: C.GRAU });
  const V: Pt = [ox - x * m, oy - z * m], D: Pt = [ox - x * m, oy + y * m], SL: Pt = [ox + y * m, oy - z * m];
  if (loes) {
    line(s, ox, oy, ox + max * m, oy + max * m, HILF);
    wort(s, ox + max * m - 60, oy + max * m - 2, '45°', { fill: C.GRAU });
    const b = { stroke: C.L, 'stroke-width': 1.6 };
    line(s, ...V, ...D, b); line(s, ...V, ...SL, b); line(s, ...D, ox + y * m, oy + y * m, b); line(s, ox + y * m, oy + y * m, ...SL, b);
  }
  // Zahlen der Achsen zuletzt, mit weissem Rand: Raster und Hilfslinien laufen nicht durch die Ziffern
  const zf = { 'font-size': 18, fill: C.GRAU, 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 5, 'stroke-linejoin': 'round' };
  for (let i = 10; i <= 40; i += 10) {
    for (const v of [-1, 1]) { wort(s, ox + v * i * m, oy + 21, String(i), zf); txt(s, ox - 7, oy + v * i * m + 6, String(i), { ...zf, 'text-anchor': 'end' }); }
  }
  slPunkte(p).forEach(([h, v], i) => {
    const q: Pt = [ox + h * m, oy - v * m], ok = loes && i === 0;
    punkt(s, q, C.L, ok ? 7 : 5);
    txt(s, q[0] + 8, q[1] - 8, 'ABCD'[o.indexOf(i)], { 'font-size': 20, 'font-weight': 700, fill: C.L });
    if (ok) txt(s, q[0] + 9, q[1] + 22, 'P‴', { 'font-size': 20, 'font-weight': 700, fill: C.L });
  });
  punkt(s, V); txt(s, V[0] - 8, V[1] - 8, 'P″', { 'font-size': 20, 'font-weight': 700, 'text-anchor': 'end' });
  punkt(s, D); txt(s, D[0] - 8, D[1] - 8, 'P′', { 'font-size': 20, 'font-weight': 700, 'text-anchor': 'end' });
  return s;
}

// ================================================================= dg9 wahre Länge
export interface Strebe { dx: number; dy: number; w: number }
/** Länge in der Draufsicht und Höhenunterschied aus der wahren Länge. */
export const strebe = ({ dx, dy, w }: Strebe) => { const l = Math.hypot(dx, dy); return { l, dz: Math.sqrt(w * w - l * l) }; };

export function strebeBild(p: Strebe, loes = false): S {
  const m = 4, { l, dz } = strebe(p), yA = 12;
  const ox = 566, oy = 72 * m + 44;
  const s = blatt(oy + (yA + p.dy) * m + (loes ? 40 : 84), 'Strebe AB: Draufsicht gegeben, Vorderansicht gesucht');
  const xA = ox - 8 * m, xB = xA - p.dx * m, x0 = xA - l * m;
  const A1: Pt = [xA, oy + yA * m], B1: Pt = [xB, A1[1] + p.dy * m], A2: Pt = [xA, oy], B2: Pt = [xB, oy - dz * m];
  achsen(s, ox, oy, 520, 20, 72 * m + 30, (yA + p.dy) * m + 34);
  wort(s, 110, 26, 'Vorderansicht', { fill: C.GRAU });
  line(s, ...A1, ...A2, HILF); line(s, B1[0], B1[1], xB, loes ? B2[1] : 60, HILF);
  if (loes) {
    // Paralleldrehen: B′ um A′ drehen, bis A′B₀′ parallel zur x-Achse liegt
    const w0 = (Math.atan2(B1[1] - A1[1], B1[0] - A1[0]) * 180) / Math.PI;
    poly(s, bogen(A1, l * m, w0, 180), { stroke: C.L, 'stroke-width': 1.4 });
    line(s, ...A1, x0, A1[1], { ...BLAU, 'stroke-width': 1.6 });
    line(s, x0, A1[1], x0, B2[1], { stroke: C.L, 'stroke-width': 1.4 });
    line(s, x0, B2[1], ...B2, { stroke: C.L, 'stroke-width': 1.4 });
    line(s, ...A2, x0, B2[1], { ...BLAU, 'stroke-dasharray': '10 5' });
    punkt(s, [x0, A1[1]], C.L); punkt(s, [x0, B2[1]], C.L);
    txt(s, x0 - 8, A1[1] + 24, 'B₀′', { 'font-size': 20, fill: C.L, 'text-anchor': 'end' });
    txt(s, x0 - 8, B2[1] - 8, 'B₀″', { 'font-size': 20, fill: C.L, 'text-anchor': 'end' });
    const mx = xA + (x0 - xA) * 0.62, my = oy - dz * m * 0.62, wk = (Math.atan2(dz, l) * 180) / Math.PI;
    wort(s, mx - 6, my + 26, `w_L = ${p.w}`, { fill: C.L, 'font-weight': 600, transform: `rotate(${wk} ${mx} ${my})` });
    line(s, ...A2, ...B2, KANTE); punkt(s, B2);
    txt(s, xB + 8, B2[1] - 8, 'B″', { 'font-size': 20, 'font-weight': 700 });
  } else {
    s.append(el('rect', { x: xB - 26, y: 40, width: 52, height: 34, rx: 6, fill: HELL, stroke: C.L, 'stroke-dasharray': '5 4' }));
    wort(s, xB, 64, 'B″ ?', { fill: C.L, 'font-weight': 700 });
    massH(s, xB, xA, B1[1] + 42, String(p.dx), B1[1], A1[1]);
    massV(s, A1[1], B1[1], xB - 46, String(p.dy), xB);
    line(s, xB, A1[1], xA, A1[1]);
  }
  line(s, ...A1, ...B1, KANTE); punkt(s, A1); punkt(s, B1); punkt(s, A2);
  txt(s, xA + 8, A1[1] + 22, 'A′', { 'font-size': 20, 'font-weight': 700 });
  txt(s, xA + 6, oy - 10, 'A″', { 'font-size': 20, 'font-weight': 700 });
  txt(s, xB + 14, B1[1] + 20, 'B′', { 'font-size': 20, 'font-weight': 700 });
  if (!loes) wort(s, 90, B1[1] + 60, 'Draufsicht', { fill: C.GRAU });
  return gross(s, 19);
}

// ================================================================= dg10 wahre Fläche
export interface Haube { u: number; v: number; b: number; d: number }
export const haube = ({ u, v, b, d }: Haube) => { const s = Math.hypot(u, v); return { s, A: (s * b) / 100, e: (d * u) / s, eSL: (d * v) / s }; };

/** Haube mit schrägem Deckblech in V, D und SL. Das Loch liegt in der Mitte des schrägen Blechs. */
export function haubeBild(p: Haube, loes = false): S {
  const { s: sl, e, eSL } = haube(p), m = 2.15, h1 = 25, L = p.u + 28, H = h1 + p.v, gap = 26;
  const x0 = 118, y0 = 46, yB = y0 + H * m, yD = yB + gap * m, xS = x0 + (L + gap) * m;
  const s = blatt(yD + p.b * m + 60, 'Haube mit schrägem Blech in drei Ansichten');
  const X = (x: number) => x0 + x * m, Z = (z: number) => yB - z * m;
  // Vorderansicht: prismatischer Körper, Umriss genügt
  vieleck(s, [[X(0), Z(0)], [X(L), Z(0)], [X(L), Z(H)], [X(p.u), Z(H)], [X(0), Z(h1)]], { fill: '#f4f7fa' });
  const nx = -p.v / sl, nz = p.u / sl, mx = p.u / 2, mz = h1 + p.v / 2;
  mittellinie(s, X(mx - nx * 12), Z(mz - nz * 12), X(mx + nx * 12), Z(mz + nz * 12));
  // Draufsicht
  vieleck(s, [[X(0), yD], [X(L), yD], [X(L), yD + p.b * m], [X(0), yD + p.b * m]], { fill: '#f4f7fa' });
  line(s, X(p.u), yD, X(p.u), yD + p.b * m, KANTE);
  const cD: Pt = [X(mx), yD + (p.b / 2) * m];
  vieleck(s, ellipse(cD, (e / 2) * m, (p.d / 2) * m), { fill: '#fff' });
  mittellinie(s, cD[0] - (e / 2) * m - 8, cD[1], cD[0] + (e / 2) * m + 8, cD[1]); mittellinie(s, cD[0], cD[1] - (p.d / 2) * m - 8, cD[0], cD[1] + (p.d / 2) * m + 8);
  // Seitenansicht von links
  vieleck(s, [[xS, Z(0)], [xS + p.b * m, Z(0)], [xS + p.b * m, Z(H)], [xS, Z(H)]], { fill: '#f4f7fa' });
  line(s, xS, Z(h1), xS + p.b * m, Z(h1), KANTE);
  const cS: Pt = [xS + (p.b / 2) * m, Z(mz)];
  vieleck(s, ellipse(cS, (p.d / 2) * m, (eSL / 2) * m), { fill: '#fff' });
  mittellinie(s, cS[0] - (p.d / 2) * m - 8, cS[1], cS[0] + (p.d / 2) * m + 8, cS[1]); mittellinie(s, cS[0], cS[1] - (eSL / 2) * m - 8, cS[0], cS[1] + (eSL / 2) * m + 8);
  if (loes) {
    // Paralleldrehen um die obere Kante: in V waagrecht legen, in D erscheint die wahre Fläche
    const dreh: Pt = [X(p.u), Z(H)], w0 = 180 - (Math.atan2(p.v, p.u) * 180) / Math.PI, xl = X(p.u - sl);
    poly(s, bogen(dreh, sl * m, w0, 180), { stroke: C.L, 'stroke-width': 1.4 });
    line(s, X(0), Z(h1), ...dreh, BLAU);
    line(s, xl, Z(H), ...dreh, { ...BLAU, 'stroke-dasharray': '10 5' });
    line(s, xl, Z(H), xl, yD, { stroke: C.L, 'stroke-width': 1.4 });
    vieleck(s, [[xl, yD], [X(p.u), yD], [X(p.u), yD + p.b * m], [xl, yD + p.b * m]], { fill: C.L, 'fill-opacity': 0.13, stroke: C.L, 'stroke-width': 2.4 });
    vieleck(s, ellipse([X(p.u - sl / 2), cD[1]], (p.d / 2) * m, (p.d / 2) * m), { stroke: C.L, 'stroke-width': 2.4 });
    wort(s, (xl + X(p.u)) / 2, Z(H) - 12, 'w_L', { fill: C.L, 'font-weight': 600 });
    wort(s, X(p.u - sl / 2), yD + p.b * m + 28, 'wahre Fläche', { fill: C.L, 'font-weight': 600 });
  } else {
    massV(s, Z(H), Z(h1), x0 - 44, String(p.v), X(0));
    line(s, X(0), Z(H), X(p.u), Z(H));
    massH(s, X(0), X(p.u), yD + p.b * m + 36, String(p.u), yD + p.b * m);
    massH(s, xS, xS + p.b * m, yB + 36, String(p.b), yB);
  }
  return gross(s, 19);
}

// ================================================================= dg11 Durchstosspunkte
/** Quadratische Pyramide über Eck: Eckmass d, Höhe h. Gerade g: in D parallel zur x-Achse im Abstand e vor der Mitte, in V z = zc + k · x. */
export interface Stoss { d: number; h: number; e: number; zc: number; k: number }
/** Abstand der Schnittpunkte links und rechts der Mitte mit dem Dreieck, das die Ebene im Abstand e ausschneidet. */
export function stossX({ d, h, zc, k }: Stoss, e: number): [number, number] {
  const n = 2 * h / d, hs = h * (1 - (2 * e) / d) - zc;
  return [-hs / (n - k), hs / (n + k)];
}
/** Kandidaten: richtig (e), am Umriss (0), mit doppeltem Abstand (2e). */
export const stossAbstand = (p: Stoss) => [p.e, 0, 2 * p.e];

export function stossBild(p: Stoss, o: [number[], number[]], loes = false): S {
  const m = 2.7, r = p.d / 2, cx = 306, y0 = 34, yB = y0 + p.h * m, cy = yB + (16 + r) * m;
  const s = blatt(cy + r * m + 62, 'Gerade g durchstösst eine Pyramide');
  const X = (x: number) => cx + x * m, Z = (z: number) => yB - z * m, zg = (x: number) => p.zc + p.k * x, yg = cy + p.e * m;
  vieleck(s, [[X(-r), yB], [X(r), yB], [X(0), y0]], { fill: '#f4f7fa' });
  vieleck(s, [[X(-r), cy], [X(0), cy - r * m], [X(r), cy], [X(0), cy + r * m]], { fill: '#f4f7fa' });
  const [gl, gr] = stossX(p, p.e), a = r + 14;
  if (loes) {
    const hh = p.h * (1 - (2 * p.e) / p.d), bh = r - p.e;
    vieleck(s, [[X(-bh), yB], [X(bh), yB], [X(0), Z(hh)]], { fill: C.L, 'fill-opacity': 0.18, stroke: C.L, 'stroke-width': 2 });
    for (const x of [-bh, bh]) line(s, X(x), yB, X(x), yg, { stroke: C.L, 'stroke-width': 1.2 });
    for (const x of [gl, gr]) line(s, X(x), Z(zg(x)), X(x), yg, { stroke: C.L, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' });
  }
  line(s, X(0), y0, X(0), yB, KANTE);
  line(s, X(-r), cy, X(r), cy, KANTE); line(s, X(0), cy - r * m, X(0), cy + r * m, KANTE);
  const G = { stroke: C.V, 'stroke-width': 2.4 };
  if (loes) {
    line(s, X(-a), Z(zg(-a)), X(gl), Z(zg(gl)), G); line(s, X(gr), Z(zg(gr)), X(a), Z(zg(a)), G);
    line(s, X(-a), yg, X(gl), yg, G); line(s, X(gr), yg, X(a), yg, G);
  } else { line(s, X(-a), Z(zg(-a)), X(a), Z(zg(a)), G); line(s, X(-a), yg, X(a), yg, G); }
  txt(s, X(a) + 6, Z(zg(a)) + 6, 'g″', { 'font-size': 20, fill: C.V, 'font-weight': 700 });
  txt(s, X(a) + 6, yg + 16, 'g′', { 'font-size': 20, fill: C.V, 'font-weight': 700 });
  stossAbstand(p).forEach((e, i) => stossX(p, e).forEach((x, j) => {
    if (loes && i) return;
    const q: Pt = [X(x), Z(zg(x))];
    punkt(s, q, C.L, 5);
    wort(s, q[0] + (j ? 7 : -7), q[1] - 11, loes ? 'GH'[j] + '″' : ['ABC', 'DEF'][j][o[j].indexOf(i)], { 'font-size': 20, 'font-weight': 700, fill: C.L });
    if (loes) { punkt(s, [X(x), yg], C.L, 5); wort(s, X(x) + (j ? -17 : 17), yg + 23, 'GH'[j] + '′', { 'font-size': 20, 'font-weight': 700, fill: C.L }); }
  }));
  if (!loes) {
    massV(s, y0, yB, X(-r) - 44, String(p.h), X(-r)); line(s, X(-r), y0, X(0), y0);
    massH(s, X(-r), X(r), cy + r * m + 40, String(p.d), cy);
    massV(s, cy, yg, X(-r) - 44, String(p.e), X(-r) - 14); line(s, X(-r), cy, X(-r) - 14, cy);
  } else wort(s, 84, yB + 26, 'Hilfsebene', { fill: C.L });
  return gross(s, 19);
}
