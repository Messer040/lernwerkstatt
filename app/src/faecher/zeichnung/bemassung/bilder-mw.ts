// Bilder zu den Bemassungsaufgaben nach Machine World 9.3.19, 9.5.18, 9.5.20 (eigene Teile, eigene Masse, nichts abgezeichnet).
// Schnittflächen weiss mit 45°-Schraffur, Kanten breit, Mass- und Masshilfslinien schmal. 1 mm am Teil = k Bildeinheiten.
import { C, blatt, el, ref, strichpunkt, txt } from '../../../core/draw/svg';
import { zentrierAngabe } from '../../../core/draw/werkstueck';
import { symbol as rauheit } from '../oberflaeche/bilder';
import { massS, massW } from './bilder';

type S = SVGSVGElement;
const K = 2.6, D = 1.1, FS = 19;
const ln = (s: S, x1: number, y1: number, x2: number, y2: number, w = K, o: Record<string, string | number> = {}) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': w, ...o }));
const achse = (s: S, x1: number, y1: number, x2: number, y2: number) => ln(s, x1, y1, x2, y2, 1, { 'stroke-dasharray': strichpunkt(Math.hypot(x2 - x1, y2 - y1)) });
const pfad = (s: S, d: string, o: Record<string, string | number> = {}) =>
  s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': K, 'stroke-linejoin': 'round', ...o }));
function schraffur(s: S, abstand = 11): string {
  const id = `${s.getAttribute('data-mid')}mw`;
  s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: abstand, height: abstand, patternTransform: 'rotate(45)' },
    el('rect', { width: abstand, height: abstand, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: abstand, stroke: C.INK, 'stroke-width': 1 })));
  return `url(#${id})`;
}
const marke = (s: S, x: number, y: number, n: string, zx: number, zy: number) => {
  ln(s, x, y, zx, zy, 1.2, { stroke: C.L });
  s.append(el('circle', { cx: zx, cy: zy, r: 3.2, fill: C.L }), el('circle', { cx: x, cy: y, r: 16, fill: '#fff', stroke: C.L, 'stroke-width': 1.6 }));
  txt(s, x, y + 7, n, { 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: C.L });
};
/** Hinweislinie mit Pfeil auf (x, y), waagrechte Bezugslinie ab (kx, ky), Text darüber. */
const hin = (s: S, x: number, y: number, kx: number, ky: number, t: string, links = false, w = t.length * FS * 0.54 + 8) => {
  ln(s, kx, ky, x, y, D, { 'marker-end': ref(s, 'D') });
  ln(s, kx, ky, links ? kx - w : kx + w, ky, D);
  txt(s, links ? kx - w + 4 : kx + 4, ky - 6, t, { 'font-size': FS, fill: C.L });
};
/** Schmales Mass mit Pfeilen von aussen, Masszahl rechts auf der verlängerten Masslinie. */
const massAussen = (s: S, x1: number, x2: number, y: number, t: string, ya: number) => {
  const r = ya > y ? -6 : 6;
  ln(s, x1, ya, x1, y + r, D); ln(s, x2, ya, x2, y + r, D);
  ln(s, x1 - 30, y, x1, y, D, { 'marker-end': ref(s, 'D') });
  ln(s, x2 + 14 + t.length * 10, y, x2, y, D, { 'marker-end': ref(s, 'D') });
  txt(s, x2 + 16, y - 6, t, { 'font-size': FS, fill: C.L });
};
const komma = (x: number) => String(x).replace('.', ',');

// ============================================================ Laufrolle mit zwei Rillenkugellagern (MW 9.3.19)
export interface Rolle { D: number; B: number; s: number; d2: number; m: number }
/** Längen der Rolle in mm: Aussparung, Boden bis Lagerende, Steg. */
export const ROLLE = { aus: 10, steg: 16, rand: 6 };
/** Nutlage ab Schulter: Lagerbreite + Ringdicke (TB S. 126 gedruckt). */
export const nutlage = (p: Rolle) => p.B + p.s;

export function rolle(p: Rolle, masse = false): S {
  const s = blatt(masse ? 560 : 440, masse ? 'Laufrolle im Schnitt, vollständig bemasst' : 'Laufrolle im Schnitt, ohne Masse');
  const h = schraffur(s);
  const Da = p.D + 56, df = p.D + 22, db = p.D - 12; // Aussen-Ø, Aussparung, Durchgang
  const k = 340 / Da, a = nutlage(p), sitz = a + ROLLE.rand, L = 2 * (ROLLE.aus + sitz) + ROLLE.steg;
  const x0 = 330 - (L * k) / 2, cy = masse ? 232 : 220;
  const X = (mm: number) => x0 + mm * k, R = (d: number) => (d / 2) * k;
  const g1 = ROLLE.aus, g2 = g1 + sitz, g3 = g2 + ROLLE.steg, g4 = g3 + sitz; // Boden links, Schulter links, Schulter rechts, Boden rechts
  const n1 = g2 - a, n2 = n1 + p.m, n4 = g3 + a, n3 = n4 - p.m;
  const f = 3 * k;
  for (const v of [-1, 1]) {
    const Y = (d: number) => cy + v * R(d);
    const innen = [[0, df], [g1, df], [g1, p.D], [n1, p.D], [n1, p.d2], [n2, p.d2], [n2, p.D], [g2, p.D], [g2, db], [g3, db], [g3, p.D], [n3, p.D], [n3, p.d2], [n4, p.d2], [n4, p.D], [g4, p.D], [g4, df], [L, df]];
    pfad(s, `M${X(0)},${Y(Da) - v * f} L${X(0) + f},${Y(Da)} L${X(L) - f},${Y(Da)} L${X(L)},${Y(Da) - v * f} ${innen.reverse().map(([x, d]) => `L${X(x).toFixed(1)},${Y(d).toFixed(1)}`).join(' ')} Z`, { fill: h });
  }
  // sichtbare umlaufende Kanten hinter der Schnittebene
  ln(s, X(0), cy - R(df), X(0), cy + R(df)); ln(s, X(L), cy - R(df), X(L), cy + R(df));
  for (const x of [g1, n1, n2, g2, g3, n3, n4, g4]) ln(s, X(x), cy - R(x === n1 || x === n2 || x === n3 || x === n4 ? p.d2 : p.D), X(x), cy + R(x === n1 || x === n2 || x === n3 || x === n4 ? p.d2 : p.D));
  achse(s, X(0) - 16, cy, X(L) + 16, cy);
  if (!masse) {
    marke(s, 70, 90, '1', X((n2 + g2) / 2), cy - R(p.D));
    marke(s, 560, 60, '2', X((n3 + n4) / 2), cy - R(p.d2) + 1);
    marke(s, 70, 380, '3', X(g2), cy + R(p.D) - 8);
    marke(s, 575, 380, '4', X(L - 5), cy + R(df));
    return s;
  }
  // Durchmesser
  massS(s, cy - R(p.D), cy + R(p.D), X(0) - 34, `⌀${p.D} N7`, X(g1));
  massS(s, cy - R(df), cy + R(df), X(0) - 78, `⌀${df}`, X(0));
  massS(s, cy - R(Da), cy + R(Da), X(0) - 122, `⌀${Da}`, X(0) + f);
  massS(s, cy - R(p.d2), cy + R(p.d2), X(L) + 44, `⌀${komma(p.d2)} H12`, X(n4));
  s.append(el('rect', { x: X((g2 + g3) / 2) - 14, y: cy - 32, width: 18, height: 64, fill: '#fff' })); // Mittellinie hinter der Masszahl unterbrechen
  massS(s, cy - R(db), cy + R(db), X((g2 + g3) / 2) + 10, `⌀${db}`, X((g2 + g3) / 2) + 10);
  // Längen
  const yu = cy + R(Da), y1 = yu + 36;
  massW(s, X(0), X(g1), y1, String(ROLLE.aus), cy + R(df));
  massW(s, X(n1), X(g2), y1, komma(a), cy + R(p.d2), cy + R(p.D));
  massW(s, X(g2), X(g3), y1, String(ROLLE.steg), cy + R(p.D));
  massW(s, X(g3), X(n4), y1, komma(a), cy + R(p.D), cy + R(p.d2));
  massW(s, X(g4), X(L), y1, String(ROLLE.aus), cy + R(df));
  massW(s, X(0), X(g2), y1 + 32, komma(g2), yu - f, cy + R(p.D));
  massW(s, X(0), X(L), y1 + 64, komma(L), yu - f);
  massAussen(s, X(n3), X(n4), cy - R(Da) - 26, `${komma(p.m)} H13`, cy - R(p.d2));
  hin(s, X(0) + f / 2, cy - R(Da) + f / 2, X(0) - 24, cy - R(Da) - 22, '2× 3×45°', true);
  rauheit(s, 34, 548, { art: 'spanend', ra: 'Ra 3,2', w: 20, fs: FS });
  txt(s, 170, 538, '2. Nut gleich (2×) · Allgemeintoleranzen ISO 2768-mK', { 'font-size': 17 });
  return s;
}

// ============================================================ Wellenansatz (MW 9.5.18)
export interface Ansatz { d: number; l: number; fs: string; f: number; zb: string }
export function ansatz(p: Ansatz, masse = false): S {
  const s = blatt(350, masse ? 'Wellenansatz, vollständig bemasst' : 'Wellenansatz, ohne Masse');
  const k = 2.9, xb = 190, cy = 180, r = (p.d / 2) * k, rb = r + 10 * k, xe = xb + p.l * k, f = 2 * k;
  const xl = 90;
  pfad(s, `M${xl},${cy - rb} L${xb},${cy - rb} L${xb},${cy - r} L${xe - f},${cy - r} L${xe},${cy - r + f} L${xe},${cy + r - f} L${xe - f},${cy + r} L${xb},${cy + r} L${xb},${cy + rb} L${xl},${cy + rb}`, { fill: '#fff' });
  pfad(s, `M${xl},${cy - rb} C${xl - 12},${cy - rb / 2} ${xl + 12},${cy - rb / 3} ${xl},${cy} S${xl - 10},${cy + rb / 2} ${xl},${cy + rb}`, { 'stroke-width': D });
  ln(s, xb, cy - r, xb, cy + r); ln(s, xe - f, cy - r, xe - f, cy + r);
  ln(s, xb + p.f * k, cy - r, xb + p.f * k, cy + r); // Ende des Freistichs (vereinfacht, NA 2022 Fig. 69/3)
  achse(s, xl - 14, cy, xe + (masse ? 6 : 16), cy);
  if (!masse) {
    marke(s, (xb + xe) / 2 + 10, 34, '1', (xb + xe) / 2 + 10, cy - r);
    marke(s, 250, 318, '2', xb + p.f * k, cy + r - 12);
    marke(s, 560, 270, '3', xe, cy);
    return s;
  }
  // Ø-Mass im Ansatz, Mittellinie unterbrochen
  const xd = xb + p.l * k * 0.62, my = cy, b = 90;
  s.append(el('rect', { x: xd - 27, y: my - b / 2, width: 23, height: b, fill: '#fff' }));
  massS(s, cy - r, cy + r, xd, `⌀${p.d} h9`, xd);
  massW(s, xb, xe, cy + rb + 30, String(p.l), cy + rb, cy + r - f);
  hin(s, xb + p.f * k, cy - r + 14, xb + 34, 28, p.fs);
  hin(s, xe - f / 2, cy - r + f / 2, Math.max(xe + 26, xb + 34 + p.fs.length * FS * 0.54 + 18), cy - r - 26, '2×45°'); // rechts neben der Freistich-Angabe
  zentrierAngabe(s, xe, cy, 'muss', p.zb, { farbe: C.L });
  rauheit(s, xb + p.l * k * 0.36, cy - r, { art: 'spanend', ra: 'Ra 3,2', w: 20, fs: 17, k: 3 });
  return s;
}

// ============================================================ Lagerdeckel mit Radial-Wellendichtring (MW 9.5.20)
export interface Deckel { d1: number; d2: number; b: number }
/** Tiefe der Aufnahmebohrung b + 0,5: mit ISO 2768-m (±0,2) bleibt sie mindestens b + 0,3 (TB S. 280). */
export const tiefe = (p: Deckel) => p.b + 0.5;
export const deckelMasse = (p: Deckel) => ({ Da: p.d2 + 76, dz: p.d2 + 22, lk: p.d2 + 48, dd: p.d1 + 6, L: p.b + 14, fl: p.b + 4 });

export function deckel(p: Deckel, masse = false): S {
  const s = blatt(masse ? 520 : 420, masse ? 'Lagerdeckel im Schnitt, vollständig bemasst' : 'Lagerdeckel im Schnitt, ohne Masse');
  const h = schraffur(s, 10), m = deckelMasse(p), t = tiefe(p);
  const k = 340 / m.Da, xr = masse ? 300 : 300, cy = masse ? 226 : 210;
  // rechts aussen: Flansch und Aufnahmebohrung (Dichtring von aussen); links: Zentrieransatz
  const X = (mm: number) => xr - mm * k * 1, R = (d: number) => (d / 2) * k;
  const cyl = 0.85 * p.b, fa = (t - cyl) * Math.tan(Math.PI / 12); // Einführfase 15°
  const rl = 4.5; // Durchgangsloch ⌀9
  for (const v of [-1, 1]) {
    const Y = (d: number) => cy + v * R(d), P = (a: [number, number][]) => a.map(([x, d], i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)},${Y(d).toFixed(1)}`).join(' ') + ' Z';
    pfad(s, P([[0, m.Da], [m.fl, m.Da], [m.fl, m.lk + 2 * rl], [0, m.lk + 2 * rl]]), { fill: h });
    pfad(s, P([[0, m.lk - 2 * rl], [m.fl, m.lk - 2 * rl], [m.fl, m.dz], [m.L, m.dz], [m.L, m.dd], [t, m.dd], [t, p.d2], [t - cyl, p.d2], [0, p.d2 + 2 * fa]]), { fill: h });
    ln(s, X(0), Y(m.lk - 2 * rl), X(0), Y(m.lk + 2 * rl)); ln(s, X(m.fl), Y(m.lk - 2 * rl), X(m.fl), Y(m.lk + 2 * rl));
    achse(s, X(m.fl) - 10, Y(m.lk), X(0) + 10, Y(m.lk));
  }
  ln(s, X(0), cy - R(p.d2 + 2 * fa), X(0), cy + R(p.d2 + 2 * fa)); ln(s, X(t - cyl), cy - R(p.d2), X(t - cyl), cy + R(p.d2));
  ln(s, X(t), cy - R(p.d2), X(t), cy + R(p.d2)); ln(s, X(m.L), cy - R(m.dd), X(m.L), cy + R(m.dd));
  achse(s, X(m.L) - 16, cy, X(0) + 16, cy);
  // Einzelheit X (Ecke der Aufnahmebohrung oben)
  const ex = 590, ey = masse ? 250 : 230, q = 5 * k; // Einzelheit 5 : 1 gegenüber dem Schnitt
  const EX = (mm: number) => ex - mm * q, EY = (mm: number) => ey - mm * q; // y = Abstand von der Bohrungswand nach aussen
  const kreisR = 20;
  s.append(el('circle', { cx: X(t / 2), cy: cy - R(p.d2), r: kreisR, fill: 'none', stroke: C.INK, 'stroke-width': D }));
  txt(s, X(0) + 14, cy - R(p.d2) + 34, 'X', { 'font-size': 21, 'font-weight': 700 });
  txt(s, EX(t / 2), ey - 112, 'X (5:1)', { 'font-size': FS, 'text-anchor': 'middle', 'font-weight': 600 });
  const r5 = 0.5 * q;
  const kontur = `M${ex},${EY(5)} L${ex},${EY(fa)} L${EX(t - cyl)},${ey} L${EX(t) + r5},${ey} Q${EX(t)},${ey} ${EX(t)},${ey + r5} L${EX(t)},${ey + 34}`;
  pfad(s, `${kontur} L${EX(t + 4)},${ey + 34} L${EX(t + 4)},${EY(5)} Z`, { fill: h, stroke: 'none' });
  pfad(s, kontur);
  if (!masse) {
    marke(s, 440, 60, '1', X(t - cyl / 2 - 1), cy - R(p.d2));
    marke(s, 560, 372, '2', EX((t - cyl) / 2), EY(fa / 2) + 1);
    marke(s, 440, 372, '3', EX(t) + 2, ey + 3);
    marke(s, 70, 60, '4', X(m.L) + 8, cy - R(m.dz));
    return s;
  }
  // Durchmesser links: Ansatz, Durchgang, Lochkreis, Flansch; rechts: Aufnahmebohrung
  massS(s, cy - R(m.dd), cy + R(m.dd), X(m.L) - 30, `⌀${m.dd}`, X(m.L));
  massS(s, cy - R(m.dz), cy + R(m.dz), X(m.L) - 68, `⌀${m.dz} f7`, X(m.L));
  massS(s, cy - R(m.lk), cy + R(m.lk), X(m.L) - 106, `⌀${m.lk}`, X(m.fl) - 10);
  massS(s, cy - R(m.Da), cy + R(m.Da), X(m.L) - 144, `⌀${m.Da}`, X(m.fl));
  massS(s, cy - R(p.d2), cy + R(p.d2), X(0) + 58, `⌀${p.d2} H8`, X(t - cyl));
  hin(s, X(m.fl / 2), cy - R(m.lk) - R(2 * rl) / 1, X(0) + 30, 30, '6×⌀9');
  const yu = cy + R(m.Da);
  massW(s, X(m.fl), X(0), yu + 34, String(m.fl), yu);
  massW(s, X(m.L), X(0), yu + 68, String(m.L), cy + R(m.dz), yu);
  // Einzelheit: Tiefe, Länge der zylindrischen Fläche, Fase, Radius
  massW(s, EX(t), EX(t - cyl), ey + 54, `min ${komma(cyl)}`, ey + 34, ey);
  massW(s, EX(t), ex, ey + 92, komma(t), ey + 34, EY(fa));
  hin(s, EX(t) + 2, ey + 2, EX(t) - 14, ey + 78, 'R0,5 max', true, 94);
  // Winkel der Fase
  const w = Math.PI / 12, xs = EX(t - cyl), ra = 52;
  ln(s, xs, ey, xs + ra + 12, ey, D); ln(s, ex, EY(fa), xs + (ra + 12) * Math.cos(w), ey - (ra + 12) * Math.sin(w), D);
  s.append(el('path', { d: `M${xs + ra},${ey} A${ra},${ra} 0 0 0 ${xs + ra * Math.cos(w)},${ey - ra * Math.sin(w)}`, fill: 'none', stroke: C.INK, 'stroke-width': D }));
  txt(s, 637, ey - 24, '15°', { 'font-size': FS, fill: C.L, 'text-anchor': 'end' });
  rauheit(s, 380, 506, { art: 'spanend', ra: 'Ra 3,2', w: 20, fs: 17, k: 3 });
  txt(s, 466, 500, 'ISO 2768-mK', { 'font-size': 17 });
  return s;
}
