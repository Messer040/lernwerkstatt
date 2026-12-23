// Bilder und Rechnungen zum Paket «Zahnräder und Schneckentrieb» (23.12.2026).
// Eigene Teile mit eigenen Massen. Darstellung wie im Normen-Auszug 2022:
// S. 521 Kegelrad (K1105), S. 522 Planetenrad (K1106), S. 524 Schneckenrad (K1107), S. 525 Schneckenwelle (K1108).
import { C, LB, MASS, blatt, el, line, massH, ref, strichpunkt, txt } from '../../../core/draw/svg';
import { bezug, hinweislinie, indikator } from '../../../core/draw/gps';
import { z as gz } from '../../../core/gps';
import { fmt } from '../../../core/zahl';
import { ORANGE, marke, mitte, schraffur } from '../zeichnungen-lesen/bilder';

type S = SVGSVGElement;
type P2 = [number, number];
const K = LB.breit + 0.2, G = Math.PI / 180, FS = 19;
const breit = (s: S, x1: number, y1: number, x2: number, y2: number) => line(s, x1, y1, x2, y2, { 'stroke-width': K, 'stroke-linecap': 'round' });
const pfad = (pts: P2[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' ');
const flaeche = (s: S, pts: P2[], fill: string, sw: number = K) =>
  s.append(el('path', { d: pfad(pts) + ' Z', fill, stroke: sw ? C.INK : 'none', 'stroke-width': sw, 'stroke-linejoin': 'round' }));

/** Masszahl, wahlweise im Rechteck (theoretisch genaues Mass) und um 90° gedreht. */
function zahl(s: S, x: number, y: number, t: string, o: { ted?: boolean; dreh?: boolean; fs?: number } = {}) {
  const fs = o.fs ?? FS, w = [...t.replace(/_/g, '')].reduce((a, c) => a + (',.()'.includes(c) ? 0.32 : c === ' ' ? 0.3 : 0.6), 0) * fs + 10, h = fs + 6;
  const g = el('g', o.dreh ? { transform: `rotate(-90 ${x} ${y})` } : {});
  g.append(el('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, fill: '#fff', stroke: o.ted ? C.INK : 'none', 'stroke-width': 1.1 }));
  s.append(g);
  g.append(txt(s, x, y + fs * 0.36, t, { 'text-anchor': 'middle', 'font-size': fs, fill: C.L }));
}
/** Senkrechtes Mass mit Hilfslinien von xa1/xa2 her. */
function massS(s: S, x: number, y1: number, y2: number, xa1: number, xa2: number, t: string, ted = false, yt = (y1 + y2) / 2) {
  const d = (xa: number) => (x < xa ? -MASS.ueberstand : MASS.ueberstand);
  line(s, xa1, y1, x + d(xa1), y1); line(s, xa2, y2, x + d(xa2), y2);
  line(s, x, y1, x, y2, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  zahl(s, x, yt, t, { ted, dreh: true });
}

// ================================================================= Kegelrad

export interface KegelV { m: number; z1: number; z2: number; b: number; dB: number; dN: number }
/** Zeichenbare Kegelräder. z1 : z2 = 3 : 4 gibt glatte Werte (sin δ = 0,6, cos δ = 0,8). */
export const KEGEL: KegelV[] = [
  { m: 3, z1: 24, z2: 32, b: 18, dB: 25, dN: 44 },
  { m: 5, z1: 18, z2: 24, b: 22, dB: 30, dN: 55 },
  { m: 3, z1: 27, z2: 36, b: 20, dB: 30, dN: 50 },
  { m: 3, z1: 27, z2: 27, b: 16, dB: 30, dN: 50 },
  { m: 4, z1: 21, z2: 28, b: 20, dB: 30, dN: 50 },
  { m: 4, z1: 24, z2: 32, b: 22, dB: 35, dN: 60 },
];
/** Masse am Kegelrad, Achsenwinkel 90° (TB S. 268). h_f = 1,2 · m wie im Beispiel NA 2022 S. 521. */
export function kegelMasse(v: Pick<KegelV, 'm' | 'z1' | 'z2' | 'b'>) {
  const delta = Math.atan(v.z1 / v.z2), d = v.m * v.z1, R = d / (2 * Math.sin(delta)), hf = 1.2 * v.m;
  const da = d + 2 * v.m * Math.cos(delta), k = (R - v.b) / R;
  return { d, delta: delta / G, R, hf, da, di: da * k, deltaF: (delta - Math.atan(hf / R)) / G };
}

export type KegelMarke = 'zahn' | 'teilkegel' | 'spitze' | 'nabe' | 'nut' | 'fase';
export type KegelFehler = 'zahn' | 'teilkegel' | 'kante' | 'dia';
export interface KegelOpt { marken?: KegelMarke[]; fehler?: KegelFehler[]; masse?: boolean; da?: string; haerte?: string[]; zeig?: ('R' | 'delta' | 'fuss')[]; hervor?: KegelMarke[] }

/** Lage der wichtigen Punkte im Bild (für Bild und Tippstellen). */
export function kegelLage(v: KegelV) {
  const w = kegelMasse(v), k = 280 / 98, ax = 408, ay = 188, de = w.delta * G;
  const X = (x: number) => ax + k * x, si = Math.sin(de), co = Math.cos(de);
  const punkt = (h: number, f: number): P2 => [(-w.R * co + h * si) * f, (w.R * si + h * co) * f];
  const f = (w.R - v.b) / w.R;
  const Ta = punkt(v.m, 1), Fa = punkt(-w.hf, 1), Ti = punkt(v.m, f), Fi = punkt(-w.hf, f), Pa = punkt(0, 1), Pi = punkt(0, f);
  const rN = v.dN / 2, rB = v.dB / 2, rS = rB + 3.3, e = 5;
  const xH = Ta[0] - ((Ta[1] - rN) * si) / co, xL = xH - 11, xF = Ti[0] - e, rF = Ti[1] - (e * co) / si;
  return { w, k, ax, ay, X, Ta, Fa, Ti, Fi, Pa, Pi, rN, rB, rS, xH, xL, xF, rF, de };
}

/** Kegelrad im Vollschnitt: oben mit Nabennut, unten ohne. Kegelspitze rechts. */
export function kegelrad(v: KegelV, o: KegelOpt = {}): S {
  const s = blatt(o.haerte ? 382 : 380, 'Kegelrad im Schnitt');
  const q = kegelLage(v), { X, ay, k, Ta, Fa, Ti, Fi, rN, rB, rS, xH, xL, xF, rF } = q;
  const hat = schraffur(s, 'kr', 45, 9), ff = new Set(o.fehler ?? []);
  const fa = 1.5; // Fase der Bohrung
  for (const u of [1, -1]) { // 1 = obere Hälfte
    const Y = (r: number) => ay - u * k * r, p = (x: number, r: number): P2 => [X(x), Y(r)];
    const innen = u === 1 ? rS : rB;
    // ganzer Querschnitt weiss mit Umriss, darüber die Schraffur ohne Zahn
    flaeche(s, [...(u === 1 ? [p(xL, innen)] : [p(xL + fa, rB), p(xL, rB + fa)]), p(xL, rN), p(xH, rN), p(...Ta), p(...Ti), p(xF, rF), p(xF, innen)], '#fff');
    const kern: P2[] = [p(xL, innen), p(xL, rN), p(xH, rN), p(...Fa), p(...Fi), p(xF, rF), p(xF, innen)];
    if (u === -1) kern.splice(0, 1, p(xL + fa, rB), p(xL, rB + fa));
    flaeche(s, ff.has('zahn') ? [...kern.slice(0, u === 1 ? 3 : 4), p(...Ta), p(...Ti), ...kern.slice(-2)] : kern, hat);
    if (ff.has('zahn')) breit(s, ...p(...Fa), ...p(...Fi));
    // Hilfslinien zur Kegelspitze
    const Y0 = ay;
    if (u === 1) { line(s, ...p(...Ti), X(0), Y0); line(s, ...p(...Fi), X(0), Y0); }
    const f1 = 1.05, tp: [number, number, number, number] = [X(0), Y0, X(q.Pa[0] * f1), Y(q.Pa[1] * f1)];
    if (ff.has('teilkegel')) breit(s, ...tp); else mitte(s, ...tp);
  }
  // Nut oben: Kante der Bohrung unter der Nut
  const yo = ay - k * rB, yu = ay + k * rB;
  breit(s, X(xL + fa), yo, X(xF), yo);
  breit(s, X(xL), yo - fa * k, X(xL + fa), yo);
  // sichtbare Kanten in der offenen Bohrung
  breit(s, X(xF), ay - k * rS, X(xF), yu);
  if (!ff.has('kante')) { breit(s, X(xL), ay - k * rS, X(xL), yu + fa * k); breit(s, X(xL + fa), yo, X(xL + fa), yu); }
  breit(s, X(Ti[0]), ay - k * Ti[1], X(Ti[0]), ay + k * Ti[1]);
  mitte(s, X(xL) - 16, ay, X(0) + 18, ay);
  if (o.masse !== false) {
    massS(s, X(xL) - 40, ay - k * rN, ay + k * rN, X(xL), X(xL), `${ff.has('dia') ? '' : '⌀'}${v.dN}`, true);
    massS(s, 480, ay - k * Ti[1], ay + k * Ti[1], X(Ti[0]), X(Ti[0]), `⌀${fmt(q.w.di, 2)}`, true);
    massS(s, 534, ay - k * Ta[1], ay + k * Ta[1], X(Ta[0]), X(Ta[0]), o.da ?? `⌀${fmt(q.w.da, 2)}`, true);
  }
  const zeig = new Set(o.zeig ?? []);
  if (zeig.has('delta')) {
    const r = 62, w = q.de;
    s.append(el('path', { d: `M${X(0) - r},${ay} A${r},${r} 0 0 1 ${X(0) - r * Math.cos(w)},${ay - r * Math.sin(w)}`, fill: 'none', stroke: C.INK, 'stroke-width': 1, 'marker-end': ref(s, 'D') }));
    txt(s, X(0) - r * 0.68, ay - r * 0.68 * Math.tan(w / 2) + 7, 'δ', { 'font-size': 18, 'text-anchor': 'middle', fill: C.L });
  }
  if (zeig.has('R')) { // Teilkegellänge unten, parallel zur Teilkegellinie
    const n: P2 = [Math.sin(q.de) * 40, Math.cos(q.de) * 40], A: P2 = [X(q.Pa[0]), ay + k * q.Pa[1]], B: P2 = [X(0), ay];
    line(s, ...A, A[0] + n[0] * 1.15, A[1] + n[1] * 1.15); line(s, ...B, B[0] + n[0] * 1.15, B[1] + n[1] * 1.15);
    line(s, A[0] + n[0], A[1] + n[1], B[0] + n[0], B[1] + n[1], { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    zahl(s, (A[0] + B[0]) / 2 + n[0], (A[1] + B[1]) / 2 + n[1], 'R', { fs: 22 });
  }
  if (zeig.has('fuss')) {
    s.append(el('path', { d: pfad([[X(Fa[0]), ay - k * Fa[1]], [X(0), ay]]), stroke: ORANGE, 'stroke-width': 3, fill: 'none' }));
  }
  if (o.haerte) {
    // breite Strichpunktlinie ausserhalb der Kontur (NA S. 325: Bereich muss wärmebehandelt sein)
    const a = 6, si = Math.sin(q.de), co = Math.cos(q.de), Y = (r: number) => ay + k * r;
    const wa = Math.tan(q.de / 2) * a;
    const tip: P2 = [X(Ta[0]), Y(Ta[1])], tii: P2 = [X(Ti[0]), Y(Ti[1])];
    const al = Math.atan2(tii[1] - tip[1], tii[0] - tip[0]);
    const nk: P2 = [-Math.sin(al) * a, Math.cos(al) * a], nr: P2 = [-co * a, si * a], ni: P2 = [co * a, -si * a];
    const pts: P2[] = [[X(xL), Y(rN) + a], [X(xH) - wa, Y(rN) + a], [tip[0] + nr[0] + nk[0], tip[1] + nr[1] + nk[1]], [tii[0] + ni[0] + nk[0], tii[1] + ni[1] + nk[1]], [X(xF) + a, Y(rF) - 3], [X(xF) + a, Y(rB)]];
    const len = pts.slice(1).reduce((u, p, i) => u + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
    s.append(el('path', { d: pfad(pts), fill: 'none', stroke: C.INK, 'stroke-width': K + 0.6, 'stroke-dasharray': strichpunkt(len, { d: 1.2 }) }));
    line(s, 404, 310, 474, 310, { 'stroke-width': K + 0.6, 'stroke-dasharray': strichpunkt(70, { d: 1.2 }) });
    o.haerte.forEach((t, i) => txt(s, 488, 316 + i * 26, t, { 'font-size': FS }));
  }
  const ORT: Record<KegelMarke, [number, number, number, number]> = {
    zahn: [X(Ta[0]) + 86, 30, X((Ta[0] + Fi[0]) / 2) + 2, ay - k * (Ta[1] + Fi[1]) / 2],
    teilkegel: [X(0) + 6, ay + 100, X(q.Pi[0] * 0.55), ay + k * q.Pi[1] * 0.55],
    spitze: [X(0) + 28, ay - 66, X(0), ay],
    nabe: [X(xL) - 20, ay + k * rN + 60, X(xL) + 14, ay + k * (rN + rB) / 2],
    nut: [X(xL) - 78, ay - 88, X(xL) + 20, ay - k * (rB + 1.7)],
    fase: [X(xL) - 88, ay + 60, X(xL) + 2, yu + 2],
  };
  (o.marken ?? []).forEach((n, i) => marke(s, ORT[n][0], ORT[n][1], String(i + 1), { zu: [ORT[n][2], ORT[n][3]] }));
  (o.hervor ?? []).forEach((n) => s.append(el('circle', { cx: ORT[n][2], cy: ORT[n][3], r: 20, fill: 'none', stroke: ORANGE, 'stroke-width': 3 })));
  return s;
}

// ================================================================= Tabelle Verzahnungsdaten

/** Verzahnungsdaten wie auf der Zeichnung: Grösse, Zeichen, Wert (ein oder zwei Blätter). hell = Zeilen gelb. */
export function daten(titel: string, zeilen: string[][], o: { kopf?: string[]; hell?: number[] } = {}): S {
  const zwei = zeilen[0].length === 4, h = 33, xs = zwei ? [16, 236, 316, 472] : [60, 380, 460];
  const alle = zeilen.length + (o.kopf ? 1 : 0), s = blatt(58 + alle * h, titel);
  txt(s, xs[0], 32, titel, { 'font-size': 21, 'font-weight': 700 });
  const x0 = xs[0] - 10, w = 640 - 2 * x0;
  if (o.kopf) o.kopf.forEach((t, i) => txt(s, xs[i], 46 + 22, t, { 'font-size': 18, fill: C.GRAU }));
  zeilen.forEach((r, i) => {
    const y = 46 + (i + (o.kopf ? 1 : 0)) * h;
    if (o.hell?.includes(i)) s.append(el('rect', { x: x0, y, width: w, height: h, fill: '#fff3bf' }));
    r.forEach((t, j) => txt(s, xs[j], y + 22, t, { 'font-size': FS, ...(t === '?' ? { fill: C.L, 'font-weight': 700 } : {}) }));
    line(s, x0, y + h, x0 + w, y + h, { stroke: '#c9ced6' });
  });
  s.append(el('rect', { x: x0, y: 46, width: w, height: alle * h, fill: 'none', stroke: C.INK, 'stroke-width': 1.4 }));
  return s;
}

// ================================================================= Nabenbohrung mit Nut

export interface NutV { d: number; b: number; t2: number; tol: number }
/** Nabennuten nach TB S. 253 (DIN 6885-1). Zulässige Abweichung von t_2 bei d_1 über 22 bis 130: +0,2. */
export const NUTEN: NutV[] = [
  { d: 25, b: 8, t2: 3.3, tol: 0.2 }, { d: 30, b: 8, t2: 3.3, tol: 0.2 }, { d: 35, b: 10, t2: 3.3, tol: 0.2 },
  { d: 40, b: 12, t2: 3.3, tol: 0.2 }, { d: 45, b: 14, t2: 3.8, tol: 0.2 },
];
export const nutTed = (v: NutV) => v.d / 2 + v.t2 + v.tol / 2;

/** Bohrung mit Nabennut (nur Kontur, wie auf den Blättern der Räder). zone = Toleranzzone am Nutgrund übertrieben zeigen. */
export function nabe(v: NutV, o: { ted?: string; zone?: boolean; rahmen?: boolean } = {}): S {
  const s = blatt(410, 'Bohrung mit Nabennut');
  const k = 96 / (v.d / 2), cx = 220, cy = 236, r = 96, hb = (v.b / 2) * k, yN = cy - (v.d / 2 + v.t2) * k, ye = cy - Math.sqrt(r * r - hb * hb);
  s.append(el('path', { d: `M${cx + hb},${ye} A${r},${r} 0 1 1 ${cx - hb},${ye} L${cx - hb},${yN} L${cx + hb},${yN} Z`, fill: '#fff', stroke: C.INK, 'stroke-width': K, 'stroke-linejoin': 'round' }));
  mitte(s, cx - r - 20, cy, cx + r + 20, cy); mitte(s, cx, yN - 16, cx, cy + r + 18);
  // Nutbreite mit Symmetrie und Bezug B
  const yb = yN - 34;
  line(s, cx - hb, yN, cx - hb, yb - 8); line(s, cx + hb, yN, cx + hb, yb - 8);
  line(s, cx - hb, yb, cx + hb, yb, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  bezug(s, cx - hb, yb, 'B', 'left', 14);
  line(s, cx + hb, yb, cx + hb + 26, yb);
  if (o.rahmen !== false) indikator(s, cx + hb + 26, yb - 15, [gz('symmetrie', '0,05', ['A'])]);
  txt(s, cx + hb + 28, yb - 24, `${v.b} P9`, { 'font-size': FS, fill: C.L });
  // Theoretisch genaues Mass Mitte – Nutgrund
  const xm = cx + r + 60;
  massS(s, xm, yN, cy, cx + hb, cx + r + 20, o.ted ?? fmt(nutTed(v), 1), true);
  if (o.rahmen !== false) {
    const xi = xm + 40, i = indikator(s, xi + 26, cy - 40, [gz('flaechenprofil', fmt(v.tol, 1), ['A', 'B'])]);
    hinweislinie(s, [[i.x, i.ym], [xi, i.ym], [xi, yN]]); line(s, xm, yN, xi + 8, yN);
  }
  if (o.zone) { s.append(el('rect', { x: cx - hb, y: yN - 7, width: 2 * hb, height: 14, fill: '#ffd84d', 'fill-opacity': 0.7, stroke: ORANGE, 'stroke-width': 1.4 })); breit(s, cx - hb, yN, cx + hb, yN); }
  // Bohrung mit Bezug A
  const yd = cy + r + 34;
  line(s, cx - r, cy, cx - r, yd + 6); line(s, cx + r, cy, cx + r, yd + 6);
  line(s, cx - r, yd, cx + r, yd, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  bezug(s, cx - r, yd, 'A', 'left', 14);
  zahl(s, cx, yd, `⌀${v.d} H7`);
  s.append(el('circle', { cx: cx + r + 26, cy: yd, r: 11, fill: '#fff', stroke: C.INK, 'stroke-width': 1.2 }));
  txt(s, cx + r + 26, yd + 6, 'E', { 'font-size': 18, 'text-anchor': 'middle' });
  line(s, cx + r, yd, cx + r + 15, yd);
  return s;
}

// ================================================================= Planetenrad

export interface PlanetV { z: number; n: number }
/** Zähnezahl z, zwischen zwei Bohrungen liegen n Teilungen. z ist nicht durch 3 teilbar. */
export const PLANET: PlanetV[] = [{ z: 20, n: 7 }, { z: 22, n: 7 }, { z: 23, n: 8 }, { z: 25, n: 8 }, { z: 26, n: 9 }];
export const planetWinkel = (v: PlanetV) => { const t = 360 / v.z; return { t, a: v.n * t, c: (v.z - 2 * v.n) * t, nc: v.z - 2 * v.n }; };

/** Zahnkranz im Querschnitt. Oben liegt eine Zahnlücke, mit zahnOben ein Zahn. */
function kranz(s: S, cx: number, cy: number, z: number, ra: number, rb: number, hat: string, zahnOben = false) {
  const m = ra / (z / 2 + 1), rt = (m * z) / 2, rf = rt - 1.25 * m, T = (2 * Math.PI) / z, pt = (r: number, a: number): P2 => [cx + r * Math.sin(a), cy - r * Math.cos(a)];
  const pts: P2[] = [];
  for (let i = 0; i < z; i++) {
    const a = (i + (zahnOben ? 0 : 0.5)) * T; // Zahnmitte
    ([[rf, -0.34], [rf + 0.35 * m, -0.31], [rt, -0.25], [rt + 0.55 * m, -0.185], [ra, -0.11], [ra, 0.11], [rt + 0.55 * m, 0.185], [rt, 0.25], [rf + 0.35 * m, 0.31], [rf, 0.34]] as P2[]).forEach(([r, u]) => pts.push(pt(r, a + u * T)));
  }
  s.append(el('path', { d: `${pfad(pts)} Z M${cx + rb},${cy} A${rb},${rb} 0 1 0 ${cx - rb},${cy} A${rb},${rb} 0 1 0 ${cx + rb},${cy} Z`, 'fill-rule': 'evenodd', fill: hat, stroke: C.INK, 'stroke-width': K - 0.2, 'stroke-linejoin': 'round' }));
  s.append(el('circle', { cx, cy, r: rt, fill: 'none', stroke: C.INK, 'stroke-width': 1, 'stroke-dasharray': strichpunkt(2 * Math.PI * rt, { zu: true }) }));
  return { rf, rt, pt };
}

/** Schnitt A-A: drei Bohrungen in Zahnlücken, Winkel im Rechteck. a, c = Beschriftung der Winkel. */
export function planetQuer(v: PlanetV, o: { a?: string; c?: string; rahmen?: boolean; bereich?: boolean; teilung?: boolean } = {}): S {
  const dy = o.rahmen ? 70 : 0, s = blatt(400 + dy, 'Planetenrad, Schnitt A-A');
  const w = planetWinkel(v), cx = 262, cy = 206 + dy, ra = 138, rb = 74;
  const { rf, pt } = kranz(s, cx, cy, v.z, ra, rb, schraffur(s, 'pl', 45, 9));
  const winkel = [0, w.a, -w.a].map((x) => x * G), h = 5.5;
  for (const a of winkel) {
    const c = Math.cos(a), si = Math.sin(a), q = (r: number, t: number): P2 => { const [x, y] = pt(r, a); return [x + t * c, y + t * si]; };
    flaeche(s, [q(rb - 1.5, -h), q(rf + 1, -h), q(rf + 1, h), q(rb - 1.5, h)], '#fff', 0);
    breit(s, ...q(rb, -h), ...q(rf, -h)); breit(s, ...q(rb, h), ...q(rf, h));
    mitte(s, ...pt(rb - 14, a), ...pt(ra + 42, a));
  }
  s.append(el('circle', { cx, cy, r: rb, fill: 'none', stroke: C.INK, 'stroke-width': K }));
  mitte(s, cx - 86, cy, cx + 86, cy); mitte(s, cx, cy - 58, cx, cy + 86);
  const R = ra + 32;
  const bogen = (a1: number, a2: number, t: string) => {
    const A = pt(R, a1), B = pt(R, a2);
    s.append(el('path', { d: `M${A[0]},${A[1]} A${R},${R} 0 ${a2 - a1 > Math.PI ? 1 : 0} 1 ${B[0]},${B[1]}`, fill: 'none', stroke: C.INK, 'stroke-width': 1, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }));
    const M = pt(R, (a1 + a2) / 2), aus = t.length > 3 && Math.abs(M[0] - cx) > 9 ? 28 * Math.sign(M[0] - cx) : 0; zahl(s, M[0] + aus, M[1], t, { ted: true });
  };
  bogen(0, winkel[1], o.a ?? `${fmt(w.a, 3)}°`);
  bogen(winkel[2] , 0, o.a ?? `${fmt(w.a, 3)}°`);
  bogen(winkel[1], 2 * Math.PI + winkel[2], o.c ?? `${fmt(w.c, 3)}°`);
  if (o.teilung) { // Teilungswinkel zwischen zwei Lücken hervorheben
    const T = w.t * G, A = pt(ra - 2, 0), B = pt(ra - 2, T);
    s.append(el('path', { d: `M${cx},${cy} L${A[0]},${A[1]} A${ra - 2},${ra - 2} 0 0 1 ${B[0]},${B[1]} Z`, fill: '#ffd84d', 'fill-opacity': 0.55, stroke: ORANGE, 'stroke-width': 2 }));
  }
  if (o.bereich) for (const a of winkel) { const A = pt((rb + rf) / 2, a); s.append(el('circle', { cx: A[0], cy: A[1], r: 26, fill: 'none', stroke: ORANGE, 'stroke-width': 3 })); }
  if (o.rahmen) {
    // Mass der oberen Bohrung mit Position; Pfeil in der Verlängerung der Masslinie = Achse
    const yo = cy - ra - 58;
    line(s, cx - h, cy - rf, cx - h, yo - 8); line(s, cx + h, cy - rf, cx + h, yo - 8);
    hinweislinie(s, [[cx - h - 30, yo], [cx - h, yo]]); hinweislinie(s, [[cx + 90, yo], [cx + h, yo]]);
    indikator(s, cx + 90, yo - 15, [gz('position', '⌀0,2 CZ', ['A', 'B'])]);
    txt(s, cx + 92, yo - 24, '3× ⌀4', { 'font-size': FS, fill: C.L });
    bezug(s, cx - h - 28, yo, 'C', 'left', 10); txt(s, cx - h - 110, yo + 6, '3×', { 'font-size': FS });
  }
  return s;
}

/** Planetenrad im Längsschnitt (oben Zahn geschnitten = Ausnahme, unten Regel) und daneben im Querschnitt. */
export function planetLaengs(o: { nr?: boolean; hell?: 'oben' | 'unten' | 'quer' } = {}): S {
  const s = blatt(350, 'Planetenrad im Längsschnitt und im Querschnitt');
  const hat = schraffur(s, 'pq', 45, 9), x1 = 84, x2 = 224, cy = 186, ra = 124, z = 18, m = ra / (z / 2 + 1), rt = ra - m, rf = rt - 1.25 * m, rb = 62;
  const R = (y: number, h: number, f: string) => s.append(el('rect', { x: x1, y, width: x2 - x1, height: h, fill: f, stroke: C.INK, 'stroke-width': K }));
  R(cy - ra, ra - rb, hat);           // oben: durchgehend schraffiert
  R(cy + rb, ra - rb, '#fff'); R(cy + rb, rf - rb, hat); // unten: Zahn frei
  breit(s, x1, cy - rb, x1, cy + rb); breit(s, x2, cy - rb, x2, cy + rb);
  mitte(s, x1 - 14, cy, x2 + 14, cy); mitte(s, x1 - 10, cy - rt, x2 + 10, cy - rt); mitte(s, x1 - 10, cy + rt, x2 + 10, cy + rt);
  const cx = 452; kranz(s, cx, cy, z, ra, rb, hat, true);
  mitte(s, cx - ra - 12, cy, cx + ra + 12, cy); mitte(s, cx, cy - ra - 12, cx, cy + ra + 12);
  txt(s, (x1 + x2) / 2, 38, 'B-B', { 'font-size': 21, 'text-anchor': 'middle' }); txt(s, cx, 38, 'A-A', { 'font-size': 21, 'text-anchor': 'middle' });
  const ORT = { oben: [270, 84, x2 - 26, cy - (ra + rf) / 2], unten: [270, 296, x2 - 26, cy + (ra + rf) / 2], quer: [cx + 110, 60, cx + ((ra + rf) / 2) * Math.sin(40 * G), cy - ((ra + rf) / 2) * Math.cos(40 * G)] };
  if (o.nr) (['oben', 'unten', 'quer'] as const).forEach((n, i) => marke(s, ORT[n][0], ORT[n][1], String(i + 1), { zu: [ORT[n][2], ORT[n][3]] }));
  if (o.hell) { const q = ORT[o.hell]; s.append(el('circle', { cx: q[2], cy: q[3], r: 24, fill: 'none', stroke: ORANGE, 'stroke-width': 3 })); }
  return s;
}

// ================================================================= Schneckentrieb

export interface SchneckeV { m: number; dm: number; z1: number; z2: number }
/** Zylinderschneckentrieb, Achsenwinkel 90° (TB S. 268, Schreibweise der Tabelle NA 2022 S. 524/525). */
export function trieb(v: SchneckeV) {
  const gamma = Math.atan((v.z1 * v.m) / v.dm), d = v.m * v.z2;
  return { d, gamma: gamma / G, mn: v.m * Math.cos(gamma), a: (v.dm + d) / 2, pz: Math.PI * v.m * v.z1, da1: v.dm + 2 * v.m, da2: d + 2 * v.m, dA: d + 3 * v.m, rk: v.dm / 2 - v.m };
}
export const gms = (x: number) => { let t = Math.round(x * 3600); const h = Math.floor(t / 3600); t -= h * 3600; return `${h}°${String(Math.floor(t / 60)).padStart(2, '0')}'${String(t % 60).padStart(2, '0')}"`; };

export type RadMarke = 'mitten' | 'zahn' | 'kehle' | 'flanken' | 'nut';
/** Schneckenrad im Halbschnitt: oben Schnitt, unten Ansicht. Darüber der Mittenkreis der Schnecke. */
export function schneckenrad(v: SchneckeV, o: { marken?: RadMarke[]; a?: string; dm?: string; d?: string; ohneMasse?: boolean; hell?: RadMarke } = {}): S {
  const t = trieb(v), k = 236 / (t.a + v.dm / 2), b = 0.6 * v.dm, xm = 250, yW = 22 + (k * v.dm) / 2, ay = yW + k * t.a;
  const s = blatt(ay + (k * t.dA) / 2 + 26, 'Schneckenrad im Halbschnitt');
  const X = (x: number) => xm + k * x, w = b / 2, rk = t.rk * k, rh = (v.dm / 2) * k, rfu = (v.dm / 2 + 1.25 * v.m) * k;
  const rA = (t.dA / 2) * k, rN = 0.19 * t.d * k + 12, rB = 0.11 * t.d * k + 6, xl = X(-w) - 9, xr = X(w) + 26, tn = 9;
  const dy = ay - rA - yW, xk = Math.sqrt(rk * rk - dy * dy); // Schulter der Kehle
  const yF = yW + Math.sqrt(rfu * rfu - (w * k) ** 2), hat = schraffur(s, 'sr', 45, 9);
  // obere Hälfte: Schnitt
  const oben = (y: number) => `M${xl},${ay - rB - tn} L${xl},${ay - rN} L${X(-w)},${ay - rN} L${X(-w)},${y}`;
  const unten = `L${X(w)},${ay - rN} L${xr},${ay - rN} L${xr},${ay - rB - tn} Z`;
  s.append(el('path', { d: `${oben(ay - rA)} L${xm - xk},${ay - rA} A${rk},${rk} 0 0 0 ${xm + xk},${ay - rA} L${X(w)},${ay - rA} ${unten}`, fill: '#fff', stroke: C.INK, 'stroke-width': K, 'stroke-linejoin': 'round' }));
  s.append(el('path', { d: `${oben(yF)} A${rfu},${rfu} 0 0 0 ${X(w)},${yF} ${unten}`, fill: hat, stroke: C.INK, 'stroke-width': K, 'stroke-linejoin': 'round' }));
  // Nut und Bohrung bis zur Achse
  breit(s, xl, ay - rB, xr, ay - rB); breit(s, xl, ay - rB - tn, xl, ay); breit(s, xr, ay - rB - tn, xr, ay);
  // untere Hälfte: Ansicht
  const u = (r: number) => ay + r;
  s.append(el('path', { d: `M${xl},${ay} L${xl},${u(rN)} L${X(-w)},${u(rN)} L${X(-w)},${u(rA)} L${xm - xk},${u(rA)} A${rk},${rk} 0 0 1 ${xm + xk},${u(rA)} L${X(w)},${u(rA)} L${X(w)},${u(rN)} L${xr},${u(rN)} L${xr},${ay}`, fill: '#fff', stroke: C.INK, 'stroke-width': K, 'stroke-linejoin': 'round' }));
  for (const x of [X(-w), xm - xk, xm + xk, X(w)]) breit(s, x, ay, x, u(rA));
  // Flankenrichtung links: drei schmale Volllinien, nach rechts steigend
  for (const i of [0, 1, 2]) line(s, xm - xk + 3, ay + 20 + i * 8, xm + xk - 3, ay + 14 + i * 8);
  // Teilkreis (gebogen) und Mittenkreis der Schnecke
  s.append(el('circle', { cx: xm, cy: yW, r: rh, fill: 'none', stroke: C.INK, 'stroke-width': 1, 'stroke-dasharray': strichpunkt(2 * Math.PI * rh, { zu: true }) }));
  const xb = w * k + 5, yb = 2 * ay - (yW + Math.sqrt(rh * rh - Math.min(xb, rh - 2) ** 2)), xx = Math.min(xb, rh - 2);
  s.append(el('path', { d: `M${xm - xx},${yb} A${rh},${rh} 0 0 1 ${xm + xx},${yb}`, fill: 'none', stroke: C.INK, 'stroke-width': 1, 'stroke-dasharray': strichpunkt(2.3 * xx) }));
  mitte(s, xl - 16, ay, xr + 16, ay); mitte(s, xm, 6, xm, ay - rN + 6); mitte(s, xm - rh - 12, yW, xm + rh + 12, yW);
  if (!o.ohneMasse) {
    const yh = ay - (t.da2 / 2) * k;
    massS(s, 110, yh, 2 * ay - yh, xm, xm, `⌀${fmt(t.da2, 1)} h9`);
    massS(s, 420, ay - rA, u(rA), X(w), X(w), `⌀${fmt(t.dA, 1)}`);
    const wi = 62 * G; line(s, xm, yW, xm - rk * Math.cos(wi), yW + rk * Math.sin(wi), { 'marker-end': ref(s, 'D') });
    line(s, xm, yW, xm + rh + 26, yW - 30); txt(s, xm + rh + 30, yW - 24, `(R${fmt(t.rk, 1)})`, { 'font-size': FS, fill: C.L });
  }
  if (o.a) { massS(s, 520, yW, ay, xm + rh + 12, xr + 16, o.a); }
  if (o.dm) txt(s, xm + rh + 10, yW - 12, o.dm, { 'font-size': FS, fill: C.L });
  if (o.d) { const yt = ay - (t.d / 2) * k; massS(s, 90, yt, 2 * ay - yt, xm, xm, o.d); }
  const ORT: Record<RadMarke, [number, number, number, number]> = {
    mitten: [xm + rh + 54, 28, xm + rh * 0.8, yW - rh * 0.6],
    zahn: [X(-w) - 76, yF - 26, X(-w) + 9, (yF + ay - rA) / 2],
    kehle: [X(w) + 74, yF - 26, xm + xk * 0.35, yW + rk * 0.99],
    flanken: [xl - 64, ay + 62, xm - 2, ay + 26],
    nut: [xr + 64, ay - rB - 60, xr - 14, ay - rB - tn / 2],
  };
  (o.marken ?? []).forEach((n, i) => marke(s, ORT[n][0], ORT[n][1], String(i + 1), { zu: [ORT[n][2], ORT[n][3]] }));
  if (o.hell) { const q = ORT[o.hell]; s.append(el('circle', { cx: q[2], cy: q[3], r: 20, fill: 'none', stroke: ORANGE, 'stroke-width': 3 })); }
  return s;
}

export interface WelleV { m: number; dm: number; l: [number, number, number, number, number] }
/** Längen: Zapfen, Lager A, Bund, Schnecke, Lager B. */
export const WELLEN: WelleV[] = [
  { m: 4, dm: 40, l: [35, 30, 12, 58, 40] }, { m: 4, dm: 50, l: [40, 28, 10, 60, 36] },
  { m: 3, dm: 45, l: [36, 32, 14, 52, 38] }, { m: 5, dm: 50, l: [38, 34, 15, 60, 42] },
];
export const wellenSummen = (v: WelleV) => { const [a, b, c, d, e] = v.l; return { links: a + b, mitte: c + d, total: a + b + c + d + e }; };

/** Schneckenwelle in der Ansicht. f1–f3 = Beschriftung der drei Hilfsmasse, da = Kopfkreis. */
export function schneckenwelle(v: WelleV, o: { f?: [string, string, string]; da?: string; hell?: number } = {}): S {
  const s = blatt(400, 'Schneckenwelle, Ansicht');
  const W = wellenSummen(v), k = 556 / W.total, x0 = 42, y = 112, da = v.dm + 2 * v.m, kd = 128 / da;
  const D = [0.4, 0.5, 0.66, 1, 0.56].map((f) => Math.round(da * f)), r = D.map((x) => (x / 2) * kd), xs = [x0];
  v.l.forEach((l) => xs.push(xs[xs.length - 1] + l * k));
  const f = 5, c = 9;
  const ob: P2[] = [[xs[0], r[0] - f], [xs[0] + f, r[0]], [xs[1], r[0]], [xs[1], r[1]], [xs[2], r[1]], [xs[2], r[2]], [xs[3], r[2]], [xs[3], r[3] - c], [xs[3] + c / 2, r[3]], [xs[4] - c / 2, r[3]], [xs[4], r[3] - c], [xs[4], r[4]], [xs[5] - f, r[4]], [xs[5], r[4] - f]];
  flaeche(s, [...ob.map(([a, b]): P2 => [a, y - b]), ...ob.map(([a, b]): P2 => [a, y + b]).reverse()], '#fff');
  const kante = (x: number, R: number) => breit(s, x, y - R, x, y + R);
  kante(xs[0] + f, r[0]); kante(xs[1], r[1]); kante(xs[2], r[2]); kante(xs[3], r[3] - c); kante(xs[3] + c / 2, r[3]); kante(xs[4] - c / 2, r[3]); kante(xs[4], r[3] - c); kante(xs[5] - f, r[4]);
  // Teilzylinder und Gangrichtung links (drei schmale Volllinien)
  const rt = (v.dm / 2) * kd; for (const u of [-1, 1]) mitte(s, xs[3] - 10, y + u * rt, xs[4] + 10, y + u * rt);
  const xg = (xs[3] + xs[4]) / 2 - 32; for (const i of [0, 1, 2]) line(s, xg + i * 7 - 6, y + r[3], xg + i * 7 + 6, y - r[3]);
  mitte(s, xs[0] - 16, y, xs[5] + 16, y);
  // Kopfkreis in der Schnecke
  const xd = (xs[3] + xs[4]) / 2 + 38;
  line(s, xd, y - r[3], xd, y + r[3], { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  zahl(s, xd, y, o.da ?? `⌀${fmt(da)} h9`, { dreh: true });
  // Längen wie auf dem Blatt: Kette, Gruppen, gesamt
  const [f1, f2, f3] = o.f ?? [`(${v.l[0]})`, `(${v.l[2]})`, `(${v.l[4]})`];
  const M = (a: number, b: number, yy: number, t: string, ra: number, rb: number) => { massH(s, xs[a], xs[b], yy, '', y + ra, y + rb); zahl(s, (xs[a] + xs[b]) / 2, yy - 14, t); };
  const y1 = 236, y2 = 292, y3 = 348;
  M(0, 1, y1, f1, r[0] - f, r[1]); M(1, 2, y1, String(v.l[1]), r[1], r[2]); M(2, 3, y1, f2, r[2], r[3] - c); M(3, 4, y1, String(v.l[3]), r[3] - c, r[3] - c);
  const e = y1 - y; M(0, 2, y2, String(W.links), e, e); M(2, 4, y2, String(W.mitte), e, e); M(4, 5, y2, f3, e, r[4] - f);
  M(0, 5, y3, String(W.total), y2 - y, y2 - y);
  if (o.hell !== undefined) { const [a, b] = ([[0, 1], [2, 3], [4, 5]] as P2[])[o.hell]; s.append(el('rect', { x: xs[a], y: y - 60, width: xs[b] - xs[a], height: 120, fill: '#ffd84d', 'fill-opacity': 0.35, stroke: ORANGE, 'stroke-width': 2 })); }
  return s;
}
