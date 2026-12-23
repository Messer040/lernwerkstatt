// Bilder zum Kapitel «Dioden und Gleichrichter». Eigene Zeichnungen, Schaltzeichen wie im Automatiker-Lehrgang.
// Referenz: Automatiker-Lehrgang s069-1 bis s082-1, Katalog K0659 (Kennlinie Z-Diode).
// Farben: Spannung blau (C.L), Strom grün (C.M), Stromweg und 24 V orange (C.V), Ergebnis violett (C.R).
import { C, blatt, el, line, ref, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
type A = Record<string, string | number>;
const D = { 'stroke-width': 2 };
const FS = 20;
export const T = (s: S, x: number, y: number, t: string, a: A = {}) => txt(s, x, y, t, { 'font-size': FS, ...a });
const M = { 'text-anchor': 'middle' }, E = { 'text-anchor': 'end' }, B = { 'font-weight': 600 };
const punkt = (s: S, x: number, y: number) => s.append(el('circle', { cx: x, cy: y, r: 4, fill: C.INK }));
const klemme = (s: S, x: number, y: number) => s.append(el('circle', { cx: x, cy: y, r: 5, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
const zug = (s: S, pts: number[][], o: A = {}) => s.append(el('polyline', { points: pts.map((p) => p.join(',')).join(' '), fill: 'none', stroke: C.INK, 'stroke-width': 2, 'stroke-linejoin': 'round', ...o }));
const pfeil = (s: S, farbe: 'L' | 'M' | 'V', x1: number, y1: number, x2: number, y2: number) => line(s, x1, y1, x2, y2, { stroke: C[farbe], 'stroke-width': 3, 'marker-end': ref(s, farbe) });
const spannung = (s: S, x: number, y1: number, y2: number, t: string, links = false) => {
  pfeil(s, 'L', x, y1, x, y2);
  T(s, x + (links ? -10 : 10), (y1 + y2) / 2 + 7, t, { fill: C.L, ...B, 'text-anchor': links ? 'end' : 'start' });
};
/** Orange Leitung = hier fliesst Strom (liegt unter den Bauteilen). Pfeilspitzen bei pf = [x, y, Grad], sonst eine in der Mitte der längsten Strecke. */
const weg = (s: S, pts: number[][], pf?: number[][]) => {
  zug(s, pts, { stroke: C.V, 'stroke-width': 6, opacity: 0.85 });
  const spitze = (x: number, y: number, w: number) => s.append(el('path', { d: 'M-9,-11 L11,0 L-9,11 Z', fill: C.V, stroke: '#fff', 'stroke-width': 1.5, transform: `translate(${x} ${y}) rotate(${w})` }));
  if (pf) { pf.forEach(([x, y, w]) => spitze(x, y, w)); return; }
  let b = 0, l = 0;
  pts.slice(1).forEach((p, i) => { const d = Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]); if (d > l) { l = d; b = i; } });
  const [x1, y1] = pts[b], [x2, y2] = pts[b + 1], w = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  spitze((x1 + x2) / 2, (y1 + y2) / 2, w);
};

/** Diode. Mitte (x, y), w = Richtung der Spitze in Grad (0 = rechts, −90 = oben). z = Z-Diode. */
export function diode(s: S, x: number, y: number, w: number, o: { z?: boolean; k?: number; farbe?: string } = {}) {
  const st = { stroke: o.farbe ?? C.INK, 'stroke-width': 2.2 / (o.k ?? 1) };
  const g = el('g', { transform: `translate(${x} ${y}) rotate(${w}) scale(${o.k ?? 1})` });
  g.append(el('polygon', { points: '-11,-12 -11,12 11,0', fill: '#fff', ...st }));
  g.append(el('path', { d: `M-11,0 H11 M11,-12 V12${o.z ? ' H4' : ''}`, fill: 'none', ...st }));
  s.append(g);
}
const lampe = (s: S, x: number, y: number, an = false) => {
  s.append(el('circle', { cx: x, cy: y, r: 17, fill: an ? '#ffd84d' : '#fff', stroke: C.INK, 'stroke-width': 2 }));
  line(s, x - 12, y - 12, x + 12, y + 12, D); line(s, x + 12, y - 12, x - 12, y + 12, D);
};
const rV = (s: S, x: number, y: number, h = 60, o: A = {}) => s.append(el('rect', { x: x - 13, y: y - h / 2, width: 26, height: h, fill: '#fff', stroke: C.INK, 'stroke-width': 2, ...o }));
const messer = (s: S, x: number, y: number, t: string, r = 22) => { s.append(el('circle', { cx: x, cy: y, r, fill: '#fff', stroke: C.INK, 'stroke-width': 2 })); T(s, x, y + 7, t, { ...M, ...B }); };
/** Kondensator in senkrechter Leitung, plus = Pluszeichen (Elko) oben bzw. unten. */
const kondensator = (s: S, x: number, y1: number, y2: number, plus: 'o' | 'u' | '' = '') => {
  const m = (y1 + y2) / 2;
  line(s, x, y1, x, m - 5, D); line(s, x, m + 5, x, y2, D);
  line(s, x - 19, m - 5, x + 19, m - 5, { 'stroke-width': 3 }); line(s, x - 19, m + 5, x + 19, m + 5, { 'stroke-width': 3 });
  if (plus) T(s, x + 14, plus === 'o' ? m - 12 : m + 25, '+', { ...B, ...M });
};
/** Transformator: zwei Wicklungen mit Eisenkern, Leitungen oben und unten. */
function trafo(s: S, x: number, y1: number, y2: number) {
  const n = 4, h = (y2 - y1) / n;
  const w = (xx: number, r: number) => s.append(el('path', { d: `M${xx},${y1} ` + Array.from({ length: n }, (_, i) => `A${h / 2},${h / 2} 0 0 ${r} ${xx},${y1 + (i + 1) * h}`).join(' '), fill: 'none', stroke: C.INK, 'stroke-width': 2 }));
  w(x - 26, 1); w(x + 26, 0);
  line(s, x, y1 - 4, x, y2 + 4, { 'stroke-width': 3 });
  line(s, x - 26, y1, x - 50, y1, D); line(s, x - 26, y2, x - 50, y2, D);
}

// ---------- Diode ----------
/** Schaltzeichen und Bauteil. kehr = nach links gedreht. frage: Anschlüsse nur mit 1 und 2 beschriftet. */
export function symbolBild(o: { kehr?: boolean; frage?: boolean; weg?: boolean; z?: boolean } = {}) {
  const s = blatt(270, 'Diode: Schaltzeichen und Bauteil');
  const X = 320, Y = 85, r = o.kehr ? -1 : 1;
  line(s, 160, Y, 480, Y, { 'stroke-width': 2.4 });
  if (o.weg) weg(s, o.kehr ? [[480, Y], [350, Y]] : [[160, Y], [290, Y]]);
  diode(s, X, Y, o.kehr ? 180 : 0, { k: 2.4, z: o.z });
  const [li, re] = o.frage ? ['1', '2'] : o.kehr ? ['Kathode', 'Anode'] : ['Anode', 'Kathode'];
  T(s, 145, Y + 7, li, { ...E, ...B }); T(s, 495, Y + 7, re, B);
  T(s, X, 32, 'Schaltzeichen', { ...M, fill: C.GRAU });
  // Bauteil mit Ring auf der Kathodenseite
  const y = 200;
  line(s, 170, y, 470, y, { 'stroke-width': 4, stroke: '#8a939d' });
  s.append(el('rect', { x: 255, y: y - 24, width: 130, height: 48, rx: 7, fill: '#2d333b', stroke: C.INK, 'stroke-width': 1.5 }));
  s.append(el('rect', { x: X + r * 42 - 8, y: y - 24, width: 16, height: 48, fill: '#d7dbe2' }));
  T(s, X, 252, 'Bauteil mit Ring', { ...M, fill: C.GRAU });
  return s;
}

/** Zweige für «Welche Leuchte leuchtet?»: v = Spitze nach unten, s = Spitze nach oben, je von oben nach unten. par = zwei Dioden parallel. */
export type Zweig = 'v' | 's' | 'vv' | 'vs' | 'sv' | 'par';
export const leitet = (z: Zweig) => z === 'v' || z === 'vv' || z === 'par';
export function lampenBild(z: Zweig[], o: { an?: boolean; nur?: number } = {}) {
  const s = blatt(330, 'Vier Leuchten mit Dioden an 24 V');
  const X = (i: number) => 150 + i * 130, YO = 40, YU = 300;
  const xe = X(z.length - 1) + 50;
  z.forEach((a, i) => { // Stromweg zuunterst
    if (!o.an || !leitet(a) || (o.nur !== undefined && o.nur !== i)) return;
    if (a === 'par') { zug(s, [[X(i), YO], [X(i), 80], [X(i) - 26, 80], [X(i) - 26, 180], [X(i), 180]], { stroke: C.V, 'stroke-width': 6, opacity: 0.85 }); weg(s, [[X(i), 180], [X(i), YU]]); }
    else weg(s, [[X(i), YO], [X(i), YU]]);
  });
  line(s, 90, YO, xe, YO, { 'stroke-width': 2.4 }); line(s, 90, YU, xe, YU, { 'stroke-width': 2.4 });
  T(s, 82, YO + 7, '+24 V', { ...E, ...B }); T(s, 82, YU + 7, '0 V', { ...E, ...B });
  z.forEach((a, i) => {
    const x = X(i);
    punkt(s, x, YO); punkt(s, x, YU);
    if (a === 'par') {
      line(s, x, YO, x, 80, D); line(s, x, 180, x, YU, D);
      zug(s, [[x, 80], [x - 26, 80], [x - 26, 180], [x + 26, 180], [x + 26, 80], [x, 80]]);
      punkt(s, x, 80); punkt(s, x, 180);
      diode(s, x - 26, 130, 90); diode(s, x + 26, 130, -90);
    } else {
      line(s, x, YO, x, YU, D);
      const d = [...a];
      d.forEach((c, k) => diode(s, x, d.length === 1 ? 130 : 100 + k * 60, c === 'v' ? 90 : -90));
    }
    lampe(s, x, 235, !!o.an && leitet(a) && (o.nur === undefined || o.nur === i));
    T(s, x + 24, 242, `–PF${i + 1}`, B);
  });
  return s;
}

/** Ganze Kennlinie mit Sperr- und Durchlassbereich (nicht massstäblich). nr: Nummern 1–4 statt Namen. an: Bereich hervorgehoben. */
export function bereiche(o: { nr?: boolean; an?: number } = {}) {
  const s = blatt(400, 'Kennlinie einer Siliziumdiode');
  const X = 370, Y = 200;
  const farbe = (n: number) => (o.an === n ? { stroke: C.V, 'stroke-width': 7 } : { stroke: C.INK, 'stroke-width': 3.4 });
  line(s, 60, Y, 590, Y, { 'stroke-width': 1.6, 'marker-end': ref(s, 'D') });
  line(s, X, 380, X, 20, { 'stroke-width': 1.6, 'marker-end': ref(s, 'D') });
  T(s, X - 12, 34, 'I_F', { ...E, ...B, fill: C.M }); T(s, 590, Y - 14, 'U_F', { ...E, ...B, fill: C.L });
  const p = (d: string, n: number) => s.append(el('path', { d, fill: 'none', 'stroke-linecap': 'round', ...farbe(n) }));
  p('M130,360 L148,235 Q152,206 172,203', 4);
  p(`M172,203 L${X},${Y}`, 1);
  p(`M${X},${Y} L400,${Y} Q418,198 424,170`, 2);
  p('M424,170 L460,45', 3);
  const n = ['Sperrbereich', 'Schleusenspannung', 'Durchlassbereich', 'Durchbruch'];
  const ort: [number, number, number, number, string][] = [[255, 165, 255, 196, 'middle'], [440, 250, 412, 204, 'start'], [464, 110, 446, 96, 'start'], [172, 310, 144, 300, 'start']];
  ort.forEach(([x, y, zx, zy, a], i) => {
    line(s, zx, zy, x + (a === 'start' ? -4 : 0), y + (i === 0 ? 4 : i === 1 ? -14 : -6), { 'stroke-width': 1.2, stroke: C.GRAU });
    if (o.nr) {
      const cx = x + (a === 'start' ? 12 : 0), cy = y - (i === 0 ? 12 : 4);
      s.append(el('circle', { cx, cy, r: 16, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
      T(s, cx, cy + 7, String(i + 1), { ...M, ...B });
    } else T(s, x, y, n[i], { 'text-anchor': a, ...B, ...(o.an === i + 1 ? { fill: C.V } : {}) });
  });
  return s;
}

/** Durchlassspannung der gezeichneten Kennlinie bei I_F in A. Bei 1, 2 und 3 A genau 0,8 / 0,9 / 1,0 V. */
export const uF = (i: number) => 0.6 + 0.1 * i + 0.1 * (1 - Math.exp(-i / 0.12));
/** Durchlasskennlinie mit Raster. I = Arbeitspunkt, zeig = Ableselinien, wert = Beschriftung U_F. */
export function kennlinie(o: { I?: number; zeig?: 0 | 1 | 2; pv?: string } = {}) {
  const s = blatt(400, 'Durchlasskennlinie einer Siliziumdiode');
  const X0 = 100, Y0 = 330, X = (u: number) => X0 + u * 400, Y = (i: number) => Y0 - i * 85;
  for (let k = 0; k <= 12; k++) line(s, X(k / 10), Y0, X(k / 10), Y(3.4), { 'stroke-width': k % 2 ? 0.7 : 1.2, stroke: '#b8c0c9' });
  for (let k = 0; k <= 6; k++) line(s, X0, Y(k / 2), X(1.2), Y(k / 2), { 'stroke-width': k % 2 ? 0.7 : 1.2, stroke: '#b8c0c9' });
  if (o.I && o.pv) s.append(el('rect', { x: X0, y: Y(o.I), width: X(uF(o.I)) - X0, height: Y0 - Y(o.I), fill: '#fde7d6', opacity: 0.8 }));
  line(s, X0, Y0, X(1.28), Y0, { 'stroke-width': 1.8, 'marker-end': ref(s, 'D') });
  line(s, X0, Y0, X0, 25, { 'stroke-width': 1.8, 'marker-end': ref(s, 'D') });
  for (let k = 0; k <= 12; k += 2) T(s, X(k / 10), Y0 + 25, k ? (k / 10).toFixed(1).replace('.', ',') : '0', M);
  for (let k = 1; k <= 3; k++) T(s, X0 - 12, Y(k) + 7, String(k), E);
  T(s, X0 - 12, 34, 'I_F in A', { ...E, ...B, fill: C.M, 'font-size': 18 });
  T(s, X(1.28), Y0 + 52, 'U_F in V', { ...E, ...B, fill: C.L });
  const pts = [[X0, Y0], [X(0.55), Y0]];
  for (let i = 0; i <= 3.3; i += i < 0.4 ? 0.02 : 0.1) pts.push([X(uF(i)), Y(i)]);
  zug(s, pts, { 'stroke-width': 3.6 });
  if (o.I && o.zeig) {
    line(s, X0, Y(o.I), X(uF(o.I)), Y(o.I), { stroke: C.M, 'stroke-width': 3, 'stroke-dasharray': '9 5' });
    if (o.zeig > 1) line(s, X(uF(o.I)), Y(o.I), X(uF(o.I)), Y0, { stroke: C.L, 'stroke-width': 3, 'stroke-dasharray': '9 5' });
    s.append(el('circle', { cx: X(uF(o.I)), cy: Y(o.I), r: 6, fill: C.V }));
  }
  if (o.pv && o.I) T(s, (X0 + X(uF(o.I))) / 2, (Y0 + Y(o.I)) / 2 + 8, o.pv, { ...M, ...B, fill: C.V });
  return s;
}

/** Diodentest: drei Dioden, je zwei Messungen (rot an Anode, rot an Kathode). */
export function testBild(w: [string, string][], o: { an?: number } = {}) {
  const s = blatt(330, 'Diodentest mit dem Multimeter');
  const X = [265, 385, 505];
  T(s, 205, 52, 'Diode', { ...E, ...B });
  [['rot an Anode,', 'schwarz an Kathode'], ['rot an Kathode,', 'schwarz an Anode']].forEach((z, k) => {
    T(s, 205, 138 + k * 100, z[0], { ...E, 'font-size': 18 }); T(s, 205, 161 + k * 100, z[1], { ...E, 'font-size': 18 });
  });
  w.forEach((v, i) => {
    if (o.an === i) s.append(el('rect', { x: X[i] - 54, y: 22, width: 108, height: 285, rx: 8, fill: '#fde7d6', stroke: C.V, 'stroke-width': 2 }));
    T(s, X[i], 52, 'ABC'[i], { ...M, ...B, 'font-size': 24 });
    line(s, X[i] - 34, 78, X[i] + 34, 78, D); diode(s, X[i], 78, 0);
    v.forEach((t, k) => {
      const y = 118 + k * 100;
      s.append(el('rect', { x: X[i] - 46, y, width: 92, height: 66, rx: 8, fill: '#33414f', stroke: C.INK, 'stroke-width': 1.5 }));
      s.append(el('rect', { x: X[i] - 38, y: y + 10, width: 76, height: 46, rx: 3, fill: '#d6e3cf' }));
      T(s, X[i], y + 41, t, { ...M, ...B, 'font-size': 23 });
    });
  });
  return s;
}

// ---------- Gleichrichter ----------
export interface BO {
  /** Namen der Dioden: oben rechts, unten rechts, unten links, oben links */
  namen?: string[];
  /** Index der verkehrt gezeichneten Diode */
  falsch?: number;
  /** Index der unterbrochenen Diode (rotes Kreuz) */
  defekt?: number;
  /** Halbwelle: 1 = oben plus, 2 = unten plus. pol zeigt nur die Vorzeichen, weg auch den Strom */
  pol?: 1 | 2; weg?: 1 | 2;
  /** Kurzschlussweg durch zwei Dioden an der Last vorbei (zur verkehrten Diode) */
  kurz?: boolean;
  us?: string; ul?: string; rl?: string; il?: string;
  /** Kondensator parallel zur Last, Pluszeichen oben oder unten */
  c?: string; cplus?: 'o' | 'u';
  /** Messstellen 1–3 */
  stellen?: boolean; geraete?: [string, string, string]; an?: number;
  titel?: string;
}
/** Lage der Dioden im Bild (für «Fehler antippen»). */
export const RAUTE = { x: 230, y: 160, r: 95 };
export const DIODEN: [number, number][] = [[1, -1], [1, 1], [-1, 1], [-1, -1]].map(([a, b]) => [RAUTE.x + (a * RAUTE.r) / 2, RAUTE.y + (b * RAUTE.r) / 2]);
const RICHTUNG = [45, -45, 45, -45];
export const NAMEN = ['–R1', '–R2', '–R3', '–R4'];

/** Zweipuls-Brückenschaltung B2. */
export function b2Bild(o: BO = {}) {
  const s = blatt(330, o.titel ?? 'Zweipuls-Brückenschaltung B2');
  const { x, y, r } = RAUTE, O = [x, y - r], R = [x + r, y], U = [x, y + r], L = [x - r, y];
  const XT = 60, YP = 40, YM = 300, XK = 385, XC = 455, XL = 550, XS = XT + 26;
  if (o.weg) weg(s, o.weg === 1
    ? [[XS, O[1]], O, R, [R[0], YP], [XL, YP], [XL, YM], [L[0], YM], L, U, [XS, U[1]]]
    : [[XS, U[1]], U, R, [R[0], YP], [XL, YP], [XL, YM], [L[0], YM], L, O, [XS, O[1]]],
    // Hinweg am Transformator, oben, durch die Last nach unten, Rückweg
    [[(XS + O[0]) / 2 + 10, o.weg === 1 ? O[1] : U[1], 0], [505, YP, 0], [XL, 100, 90], [(L[0] + XK) / 2, YM, 180], [(XS + O[0]) / 2 + 10, o.weg === 1 ? U[1] : O[1], 180]]);
  if (o.kurz) { const p = [[XS, O[1]], O, (o.falsch ?? 0) < 2 ? R : L, U, [XS, U[1]]]; weg(s, o.pol === 2 ? p.reverse() : p); }
  trafo(s, XT, O[1], U[1]);
  zug(s, [[XS, O[1]], O]); zug(s, [[XS, U[1]], U]);
  zug(s, [O, R, U, L, O]);
  zug(s, [R, [R[0], YP], [XL, YP], [XL, YM], [L[0], YM], L]);
  [O, R, U, L].forEach((p) => punkt(s, p[0], p[1]));
  DIODEN.forEach(([dx, dy], i) => {
    diode(s, dx, dy, RICHTUNG[i] + (o.falsch === i ? 180 : 0));
    if (o.defekt === i) { line(s, dx - 17, dy - 17, dx + 17, dy + 17, { stroke: '#c62828', 'stroke-width': 4 }); line(s, dx + 17, dy - 17, dx - 17, dy + 17, { stroke: '#c62828', 'stroke-width': 4 }); }
    T(s, x + (dx > x ? 26 : -26), dy > y ? y + 28 : y - 14, (o.namen ?? NAMEN)[i], { ...M, ...B, 'font-size': 19 });
  });
  if (o.pol ?? o.weg) {
    const a = (o.pol ?? o.weg) === 1;
    T(s, XS + 22, O[1] - 12, a ? '+' : '−', { ...M, ...B, 'font-size': 26, fill: C.V }); T(s, XS + 22, U[1] + 28, a ? '−' : '+', { ...M, ...B, 'font-size': 26, fill: C.V });
  }
  klemme(s, XK, YP); klemme(s, XK, YM);
  T(s, XK, YP - 13, '+', { ...M, ...B }); T(s, XK, YM + 24, '−', { ...M, ...B });
  if (o.stellen) {
    line(s, 116, O[1], 116, U[1], D); punkt(s, 116, O[1]); punkt(s, 116, U[1]);
    line(s, XC, YP, XC, YM, D); punkt(s, XC, YP); punkt(s, XC, YM);
    const g = o.geraete ?? ['1', '2', '3'];
    ([[116, 108], [XC + 48, YP], [XC, 170]] as const).forEach(([a, b], i) => {
      messer(s, a, b, g[i]);
      if (o.an === i) s.append(el('circle', { cx: a, cy: b, r: 29, fill: 'none', stroke: C.V, 'stroke-width': 4 }));
    });
  } else {
    if (o.us) { pfeil(s, 'L', XS + 16, O[1] + 18, XS + 16, U[1] - 18); T(s, 8, U[1] + 48, o.us, { ...B, fill: C.L }); }
    if (o.ul) { pfeil(s, 'L', XK, YP + 16, XK, YM - 18); T(s, XK + (o.c ? -10 : 10), o.c ? 235 : 178, o.ul, { ...(o.c ? E : {}), ...B, fill: C.L }); }
  }
  if (o.c) { kondensator(s, XC, YP, YM, o.cplus ?? 'o'); punkt(s, XC, YP); punkt(s, XC, YM); T(s, XC + 26, 178, o.c, B); }
  rV(s, XL, 170, 70);
  T(s, XL + 20, 177, o.rl ?? 'R_L', B);
  if (o.il) { pfeil(s, 'M', 470, YP + 14, 525, YP + 14); T(s, 498, YP + 38, o.il, { ...M, ...B, fill: C.M }); }
  return s;
}

/** Einpuls-Einwegschaltung E1. */
export function e1Bild(o: { weg?: boolean; pol?: 1 | 2; us?: string; ul?: string; rl?: string } = {}) {
  const s = blatt(300, 'Einpuls-Einwegschaltung E1');
  const XT = 110, XS = 136, YP = 60, YM = 240, XL = 500;
  if (o.weg) weg(s, [[XS, YP], [XL, YP], [XL, YM], [XS, YM]]);
  trafo(s, XT, YP, YM);
  zug(s, [[XS, YP], [XL, YP], [XL, YM], [XS, YM]]);
  diode(s, 270, YP, 0); T(s, 270, YP - 22, '–R1', { ...M, ...B });
  klemme(s, 370, YP); klemme(s, 370, YM); T(s, 370, YP - 14, '+', { ...M, ...B }); T(s, 370, YM + 26, '−', { ...M, ...B });
  if (o.pol) { T(s, 168, YP - 10, o.pol === 1 ? '+' : '−', { ...M, ...B, 'font-size': 26, fill: C.V }); T(s, 168, YM + 28, o.pol === 1 ? '−' : '+', { ...M, ...B, 'font-size': 26, fill: C.V }); }
  spannung(s, 170, YP + 18, YM - 18, o.us ?? 'U_S'); spannung(s, 370, YP + 18, YM - 18, o.ul ?? 'U_L');
  rV(s, XL, 150, 70); T(s, XL + 22, 157, o.rl ?? 'R_L', B);
  return s;
}

export type Kurve = 'AC' | 'E1' | 'B2' | 'C' | 'DC';
const TAU = 0.9; // geglättete Spannung fällt zwischen den Spitzen linear auf diesen Anteil … (nur Darstellung)
/** Momentanwert als Anteil des Scheitelwerts; t in Perioden. tief = Anteil am Ende der Entladung (nur bei C). */
export function kurvenwert(k: Kurve, t: number, tief = 0.76): number {
  const u = Math.sin(2 * Math.PI * t);
  if (k === 'AC') return u;
  if (k === 'E1') return Math.max(0, u);
  if (k === 'B2') return Math.abs(u);
  if (k === 'DC') return 0.62;
  const h = (((t - 0.25) % 0.5) + 0.5) % 0.5; // Zeit seit der letzten Spitze
  const ab = 1 - ((1 - tief) * h) / (0.5 * TAU);
  return t < 0.25 ? Math.abs(u) : Math.max(Math.abs(u), ab);
}
function verlauf(s: S, k: Kurve, x0: number, y0: number, w: number, h: number, o: { per?: number; tief?: number; von?: number } = {}) {
  const n = 160, per = o.per ?? 2, von = o.von ?? 0;
  zug(s, Array.from({ length: n + 1 }, (_, i) => [x0 + (w * i) / n, +(y0 - h * kurvenwert(k, von + (per * i) / n, o.tief)).toFixed(1)]), { stroke: C.L, 'stroke-width': 3.4 });
}
/** Zeit vom Scheitel bis zum Tal (in Perioden): Dort trifft die Entladung auf die nächste Halbwelle. */
export function tal(tief = 0.76): number {
  let h = 0.25;
  while (h < 0.5 && Math.cos(2 * Math.PI * (0.5 - h)) < 1 - ((1 - tief) * h) / (0.5 * TAU)) h += 0.001;
  return h;
}
/** Vier Kurven A–D. */
export function kurvenBild(k: Kurve[], o: { an?: number } = {}) {
  const s = blatt(390, 'Vier Spannungsverläufe');
  k.forEach((a, i) => {
    const x0 = 50 + (i % 2) * 300, yo = 20 + Math.floor(i / 2) * 185, y0 = a === 'AC' ? yo + 82 : yo + 140, h = a === 'AC' ? 58 : 108;
    if (o.an === i) s.append(el('rect', { x: x0 - 40, y: yo - 8, width: 290, height: 170, rx: 8, fill: '#fde7d6', stroke: C.V, 'stroke-width': 2 }));
    line(s, x0, yo + 150, x0, yo + 4, { 'stroke-width': 1.6, 'marker-end': ref(s, 'D') });
    line(s, x0, y0, x0 + 236, y0, { 'stroke-width': 1.6, 'marker-end': ref(s, 'D') });
    T(s, x0 - 14, yo + 22, 'ABCD'[i], { ...M, ...B, 'font-size': 26 });
    T(s, x0 + 234, y0 + 21, 't', { ...M, 'font-size': 18 });
    verlauf(s, a, x0, y0, 205, h, a === 'C' ? { von: 0.25 } : {});
  });
  return s;
}
/** Ein Verlauf gross. mittel = Beschriftung der Mittelwertlinie, dach = Scheitelwert, du = Welligkeit. */
export function verlaufBild(k: Kurve, o: { mittel?: string; dach?: string; du?: string; tief?: number; phasen?: 'nr' | 'name'; an?: 1 | 2; tp?: string; zeit?: string } = {}) {
  const s = blatt(330, 'Spannungsverlauf');
  const X0 = 90, Y0 = 270, W = 430, H = 190, per = 1.5;
  const x = (t: number) => X0 + (W * t) / per;
  if (k === 'C') zug(s, Array.from({ length: 151 }, (_, i) => [X0 + (W * i) / 150, +(Y0 - H * kurvenwert('B2', (per * i) / 150)).toFixed(1)]), { stroke: '#8a939d', 'stroke-width': 1.8, 'stroke-dasharray': '6 5' });
  if (k === 'E1' && o.mittel) zug(s, Array.from({ length: 151 }, (_, i) => [X0 + (W * i) / 150, +(Y0 - H * kurvenwert('B2', (per * i) / 150)).toFixed(1)]), { stroke: '#b8c0c9', 'stroke-width': 1.4, 'stroke-dasharray': '4 5' });
  line(s, X0, Y0, 560, Y0, { 'stroke-width': 1.8, 'marker-end': ref(s, 'D') }); line(s, X0, Y0, X0, 25, { 'stroke-width': 1.8, 'marker-end': ref(s, 'D') });
  T(s, X0 - 12, 38, 'u_L', { ...E, ...B, fill: C.L }); T(s, 558, Y0 + 26, 't', { ...M, ...B });
  verlauf(s, k, X0, Y0, W, H, { per, tief: o.tief });
  if (o.dach) { line(s, X0 - 6, Y0 - H, x(0.25), Y0 - H, { 'stroke-width': 1.2, stroke: C.GRAU }); T(s, X0 - 12, Y0 - H + 7, o.dach, { ...E, fill: C.L }); }
  if (o.mittel) {
    const m = k === 'E1' ? 1 / Math.PI : k === 'B2' ? 2 / Math.PI : (1 + (o.tief ?? 0.76)) / 2;
    line(s, X0, Y0 - m * H, 530, Y0 - m * H, { stroke: C.R, 'stroke-width': 2.6, 'stroke-dasharray': '10 6' });
    T(s, 536, Y0 - m * H + 7, o.mittel, { fill: C.R, ...B });
  }
  if (o.du) {
    const lo = Y0 - H * kurvenwert('C', 0.75 + tal(o.tief), o.tief), hi = Y0 - H;
    line(s, x(0.75 + tal(o.tief)), lo, 548, lo, { 'stroke-width': 1.2, stroke: C.GRAU }); line(s, x(1.25), hi, 548, hi, { 'stroke-width': 1.2, stroke: C.GRAU });
    line(s, 540, hi - 24, 540, hi, { stroke: C.V, 'stroke-width': 2.4, 'marker-end': ref(s, 'V') }); line(s, 540, lo + 24, 540, lo, { stroke: C.V, 'stroke-width': 2.4, 'marker-end': ref(s, 'V') });
    T(s, 552, (lo + hi) / 2 + 7, o.du, { ...B, fill: C.V });
  }
  if (o.phasen) {
    const a = 0.25 + tal(o.tief), b = 0.75, c = b + tal(o.tief);
    const n = o.phasen === 'nr' ? ['1', '2'] : ['Laden', 'Entladen'];
    for (const t of [a, b, c]) line(s, x(t), 48, x(t), Y0, { 'stroke-width': 1.2, stroke: C.GRAU });
    if (o.an) s.append(el('rect', { x: x(o.an === 1 ? a : b), y: 48, width: x(o.an === 1 ? b : c) - x(o.an === 1 ? a : b), height: Y0 - 48, fill: C.V, opacity: 0.22 }));
    T(s, o.phasen === 'nr' ? (x(a) + x(b)) / 2 + 5 : x(b), 40, n[0], { ...E, ...B, fill: C.V }); T(s, (x(b) + x(c)) / 2 + 12, 40, n[1], { ...M, ...B, fill: C.V });
  }
  if (o.zeit) { line(s, x(0.75), Y0 + 20, x(1.25), Y0 + 20, { 'stroke-width': 1.6, 'marker-end': ref(s, 'D') }); line(s, x(1.0), Y0 + 20, x(0.75), Y0 + 20, { 'stroke-width': 1.6, 'marker-end': ref(s, 'D') }); T(s, x(1), Y0 + 44, o.zeit, M); }
  return s;
}

/** Belastungskennlinie U über I aus Messpunkten. tab = Punkte [mA, V]. */
export function lastlinie(p: [number, number][], o: { U0?: number; Ri?: string; n?: number } = {}) {
  const s = blatt(360, 'Belastungskennlinie des Gleichrichters');
  const X0 = 110, Y0 = 290, im = 60, um = Math.max(...p.map((q) => q[1])), uo = Math.ceil(um + 0.7), uu = uo - 4;
  const X = (i: number) => X0 + (i * 420) / im, Y = (u: number) => Y0 - ((u - uu) * 230) / 4;
  for (let i = 10; i <= im; i += 10) { line(s, X(i), Y0, X(i), Y(uo), { stroke: '#b8c0c9', 'stroke-width': 1 }); T(s, X(i), Y0 + 25, String(i), M); }
  for (let u = uu; u <= uo; u++) { line(s, X0, Y(u), X(im), Y(u), { stroke: '#b8c0c9', 'stroke-width': 1 }); T(s, X0 - 12, Y(u) + 7, String(u), E); }
  line(s, X0, Y0, X(im) + 25, Y0, { 'stroke-width': 1.8, 'marker-end': ref(s, 'D') }); line(s, X0, Y0, X0, 25, { 'stroke-width': 1.8, 'marker-end': ref(s, 'D') });
  T(s, X(im) + 20, Y0 + 52, 'I_L in mA', { ...E, ...B, fill: C.M }); T(s, X0 + 12, 32, 'U_L in V', { ...B, fill: C.L });
  const q = p.slice(0, o.n ?? p.length);
  if (q.length > 1) zug(s, q.map(([i, u]) => [X(i), Y(u)]), { stroke: C.L, 'stroke-width': 3 });
  q.forEach(([i, u]) => { line(s, X(i) - 7, Y(u) - 7, X(i) + 7, Y(u) + 7, { 'stroke-width': 2.6 }); line(s, X(i) - 7, Y(u) + 7, X(i) + 7, Y(u) - 7, { 'stroke-width': 2.6 }); });
  return s;
}

// ---------- Relaisspule ----------
const oeffner = (s: S, x: number, y: number, auf: boolean, n = '–SF1') => { // Taster (Öffner), 60 hoch
  line(s, x, y, x, y + 16, D); line(s, x, y + 16, x + 14, y + 16, D); line(s, x, y + 60, x, y + 44, D);
  const ex = auf ? x + 24 : x + 15;
  line(s, x, y + 44, ex, auf ? y + 22 : y + 12, { 'stroke-width': 2.4 });
  line(s, x - 34, y + 32, x + (ex - x) * 0.4, y + 32, { 'stroke-dasharray': '5 4', 'stroke-width': 1.5 });
  line(s, x - 34, y + 23, x - 34, y + 41, D); line(s, x - 34, y + 23, x - 27, y + 23, D); line(s, x - 34, y + 41, x - 27, y + 41, D);
  if (n) T(s, x - 42, y + 38, n, { ...E, ...B });
};
const spule = (s: S, x: number, y: number, n: string, an = false, dy = 7) => {
  s.append(el('rect', { x: x - 22, y: y - 15, width: 44, height: 30, fill: an ? '#fde7d6' : '#fff', stroke: C.INK, 'stroke-width': 2 }));
  if (n) T(s, x - 30, y + dy, n, { ...E, ...B });
};
const varistor = (s: S, x: number, y: number) => { rV(s, x, y, 50); line(s, x - 24, y + 24, x - 10, y + 24, D); line(s, x - 10, y + 24, x + 22, y - 26, D); T(s, x - 30, y + 24, 'U', { ...E, 'font-size': 18 }); };
export type Schutz = 'ohne' | 'gut' | 'verpolt' | 'reihe' | 'varistor';
/** Ein Strompfad: Taster –SF1 (Öffner), Spule –KF1 und Schutzbauteil. zustand: ein = Betrieb, aus = kurz nach dem Öffnen. */
function pfad(s: S, x: number, art: Schutz, o: { zustand?: 'ein' | 'aus'; namen?: boolean } = {}) {
  const YO = 60, YU = 330, YK = 245, x2 = x + 76, auf = o.zustand === 'aus', nm = o.namen !== false;
  const frei = auf && (art === 'gut' || art === 'varistor');
  if (o.zustand === 'ein') weg(s, art === 'verpolt' ? [[x, YO], [x, 185], [x2, 185], [x2, 290], [x, 290], [x, YU]] : [[x, YO], [x, YU]], art === 'verpolt' ? [[x + 38, 185, 0], [x + 38, 290, 180]] : undefined);
  if (frei) weg(s, [[x, 205], [x, 290], [x2, 290], [x2, 185], [x, 185], [x, 210]], [[x, 209, 90], [x + 38, 290, 0], [x + 38, 185, 180]]);
  line(s, x, YO, x, 85, D); punkt(s, x, YO); punkt(s, x, YU);
  oeffner(s, x, 85, auf, nm ? '–SF1' : '');
  line(s, x, 145, x, YU, D);
  spule(s, x, YK, nm ? '–KF1' : '', o.zustand === 'ein' && art !== 'verpolt');
  if (art === 'reihe') diode(s, x, 185, 90);
  else if (art !== 'ohne') {
    zug(s, [[x, 185], [x2, 185], [x2, 290], [x, 290]]); punkt(s, x, 185); punkt(s, x, 290);
    if (art === 'varistor') varistor(s, x2, 238); else diode(s, x2, 238, art === 'gut' ? -90 : 90);
  }
  if (art !== 'ohne' && nm) T(s, art === 'reihe' ? x + 22 : x2 + 20, art === 'reihe' ? 192 : 245, '–R1', B);
}
const schienen = (s: S, x1: number, x2: number) => {
  for (const [y, t] of [[60, '+24 V'], [330, '0 V']] as const) { line(s, x1, y, x2, y, { 'stroke-width': 2.4 }); T(s, x1 - 8, y + 7, t, { ...E, ...B }); }
};
export function schutzBild(art: Schutz, o: { zustand?: 'ein' | 'aus' } = {}) {
  const s = blatt(360, 'Relaisspule mit Taster');
  schienen(s, 140, 460); pfad(s, 270, art, o); return s;
}
/** Mehrere Schaltungen nebeneinander, mit A, B, C. */
export function schutzReihe(arten: Schutz[], o: { zustand?: 'ein' | 'aus'; an?: number; titel?: string[] } = {}) {
  const s = blatt(370, 'Relaisspule: Schaltungen im Vergleich');
  const d = arten.length === 3 ? 165 : 230, X = (i: number) => (arten.length === 3 ? 165 : 185) + i * d;
  if (o.an !== undefined) s.append(el('rect', { x: X(o.an) - 48, y: 4, width: d - 10, height: 352, rx: 8, fill: '#fff6e8', stroke: C.V, 'stroke-width': 2.5 }));
  schienen(s, 95, X(arten.length - 1) + 100);
  arten.forEach((a, i) => { pfad(s, X(i), a, { zustand: o.zustand, namen: false }); T(s, X(i) + 28, 36, o.titel?.[i] ?? 'ABC'[i], { ...M, ...B, 'font-size': o.titel ? 20 : 26 }); });
  return s;
}
/** Spule mit Leuchte parallel. zustand wie oben, frei = zusätzlich Freilaufdiode. */
export function leuchteBild(o: { zustand?: 'ein' | 'aus'; frei?: boolean; rs?: string; rl?: string; ul?: string; uk?: string; is?: string } = {}) {
  const s = blatt(370, 'Relaisspule mit Leuchte parallel');
  const x = 250, x2 = 350, x3 = 450, YO = 60, YU = 330, auf = o.zustand === 'aus';
  if (o.zustand === 'ein') { weg(s, [[x, 175], [x2, 175], [x2, 300], [x, 300]]); weg(s, [[x, YO], [x, YU]]); }
  if (auf) { const r = o.frei ? x3 : x2; weg(s, [[x, 215], [x, 300], [r, 300], [r, 175], [x, 175], [x, 220]], [[x, 198, 90], [x + 50, 300, 0], [x + 50, 175, 180]]); }
  schienen(s, 120, 520);
  line(s, x, YO, x, 80, D); oeffner(s, x, 80, auf); line(s, x, 140, x, YU, D); punkt(s, x, YO); punkt(s, x, YU);
  zug(s, [[x, 175], [x2, 175], [x2, 300], [x, 300]]); punkt(s, x, 175); punkt(s, x, 300);
  spule(s, x, 238, '–KF1', o.zustand === 'ein', o.rs ? -4 : 7); if (o.rs) T(s, x - 30, 259, o.rs, E);
  lampe(s, x2, 238, o.zustand === 'ein' || (auf && !o.frei)); T(s, x2 + 24, 236, '–PF1', B); if (o.rl) T(s, x2 + 24, 260, o.rl);
  if (o.frei) { zug(s, [[x2, 175], [x3, 175], [x3, 300], [x2, 300]]); punkt(s, x2, 175); punkt(s, x2, 300); diode(s, x3, 238, -90); T(s, x3 + 20, 245, '–R1', B); }
  if (o.ul) spannung(s, (o.frei ? x3 : x2) + 100, auf ? 296 : 180, auf ? 180 : 296, o.ul);
  if (o.uk) T(s, x + 38, 118, o.uk, { ...B, fill: C.L });
  if (o.is) T(s, x + 10, 287, o.is, { ...B, fill: C.M });
  return s;
}

// ---------- Stabilisieren ----------
/** Z-Diode mit Vorwiderstand. */
export function zBild(o: { UE?: string; RV?: string; UZ?: string; RL?: string; last?: boolean; I?: string; IZ?: string; IL?: string; UA?: string; verpolt?: boolean } = {}) {
  const s = blatt(370, 'Spannung stabilisieren mit Z-Diode');
  const XE = 90, X = 270, XA = 400, XL = 500, YO = 50, YK = 180, YU = 330;
  zug(s, [[XE, YO], [X, YO], [X, YU], [XE, YU]]); klemme(s, XE, YO); klemme(s, XE, YU);
  T(s, XE - 14, YO + 7, '+', { ...E, ...B }); T(s, XE - 14, YU + 7, '−', { ...E, ...B });
  spannung(s, XE, YO + 16, YU - 18, o.UE ?? 'U_E');
  rV(s, X, 110, 62); T(s, X - 24, o.RV ? 103 : 117, '–R1', { ...E, ...B }); if (o.RV) T(s, X - 24, 128, o.RV, E);
  diode(s, X, 262, o.verpolt ? 90 : -90, { z: true, k: 1.15 }); T(s, X - 24, o.UZ ? 258 : 269, '–R2', { ...E, ...B }); if (o.UZ) T(s, X - 24, 282, o.UZ, E);
  zug(s, [[X, YK], [XA, YK]]); zug(s, [[X, YU], [XA, YU]]); punkt(s, X, YK); punkt(s, X, YU);
  if (o.last) { zug(s, [[XA, YK], [XL, YK], [XL, YU], [XA, YU]]); rV(s, XL, 256, 62); T(s, XL + 22, o.RL ? 250 : 263, 'R_L', B); if (o.RL) T(s, XL + 22, 275, o.RL); }
  klemme(s, XA, YK); klemme(s, XA, YU);
  spannung(s, XA, YK + 16, YU - 18, o.UA ?? 'U_A');
  if (o.I) { pfeil(s, 'M', X + 26, 72, X + 26, 125); T(s, X + 38, 106, o.I, { ...B, fill: C.M }); }
  if (o.IZ) { pfeil(s, 'M', X + 24, 200, X + 24, 236); T(s, X + 36, 224, o.IZ, { ...B, fill: C.M }); }
  if (o.IL) { pfeil(s, 'M', XA + 20, YK - 14, XA + 72, YK - 14); T(s, XA + 46, YK - 26, o.IL, { ...B, ...M, fill: C.M }); }
  return s;
}
/** Belastungskennlinie der Stabilisierung: flach bei UZ, dann Gerade bis zum Kurzschlussstrom. */
export function zKennlinie(p: { UE: number; UZ: number; RV: number }, o: { knick?: boolean; ik?: boolean; gerade?: boolean; an?: 1 | 2 } = {}) {
  const s = blatt(400, 'Belastungskennlinie der Stabilisierung mit Z-Diode');
  const ik = (p.UE / p.RV) * 1000, il = ((p.UE - p.UZ) / p.RV) * 1000, im = Math.ceil((ik + 1) / 10) * 10, um = o.gerade ? Math.ceil((p.UE + 1) / 2) * 2 : 14;
  const X0 = 90, Y0 = 330, X = (i: number) => X0 + (i * 450) / im, Y = (u: number) => Y0 - (u * 280) / um;
  const st = im > 40 ? 10 : 5;
  for (let i = 0; i <= im; i += st / 5) line(s, X(i), Y0, X(i), Y(um), { stroke: i % st ? '#dde2e7' : '#aab3bd', 'stroke-width': i % st ? 0.8 : 1.2 });
  for (let u = 0; u <= um; u++) line(s, X0, Y(u), X(im), Y(u), { stroke: u % 2 ? '#dde2e7' : '#aab3bd', 'stroke-width': u % 2 ? 0.8 : 1.2 });
  for (let i = 0; i <= im; i += st) T(s, X(i), Y0 + 25, String(i), M);
  for (let u = 2; u <= um; u += 2) T(s, X0 - 12, Y(u) + 7, String(u), E);
  line(s, X0, Y0, X(im) + 25, Y0, { 'stroke-width': 1.8, 'marker-end': ref(s, 'D') }); line(s, X0, Y0, X0, 26, { 'stroke-width': 1.8, 'marker-end': ref(s, 'D') });
  T(s, X(im) + 22, Y0 + 52, 'I_L in mA', { ...E, ...B, fill: C.M }); T(s, X0 + 14, 34, 'U_A in V', { ...B, fill: C.L });
  if (o.an) s.append(el('rect', { x: X(o.an === 1 ? 0 : il), y: Y(um), width: X(o.an === 1 ? il : ik) - X(o.an === 1 ? 0 : il), height: Y0 - Y(um), fill: C.V, opacity: 0.18 }));
  if (o.gerade) line(s, X0, Y(p.UE), X(il), Y(p.UZ), { stroke: C.GRAU, 'stroke-width': 2, 'stroke-dasharray': '7 5' });
  zug(s, [[X0, Y(p.UZ)], [X(il), Y(p.UZ)], [X(ik), Y0]], { stroke: C.L, 'stroke-width': 4 });
  if (o.knick) { line(s, X(il), Y(p.UZ), X(il), Y0, { stroke: C.M, 'stroke-width': 2.6, 'stroke-dasharray': '8 5' }); s.append(el('circle', { cx: X(il), cy: Y(p.UZ), r: 7, fill: C.V })); }
  if (o.ik) s.append(el('circle', { cx: X(ik), cy: Y0, r: 7, fill: C.V }));
  return s;
}
/** Festspannungsregler mit zwei Kondensatoren. */
export function reglerBild(o: { UE?: string; UA?: string; IL?: string; typ?: string; PV?: string } = {}) {
  const s = blatt(320, 'Festspannungsregler');
  const YO = 90, YU = 280, XE = 60, XA = 455, XL = 555;
  zug(s, [[XE, YO], [XL, YO], [XL, YU], [XE, YU]]);
  line(s, 285, YO, 285, YU, D); punkt(s, 285, YU);
  s.append(el('rect', { x: 230, y: 58, width: 110, height: 64, fill: o.PV ? '#fde7d6' : '#fff', stroke: C.INK, 'stroke-width': 2.2 }));
  T(s, 285, 84, o.typ ?? '7805', { ...M, ...B }); T(s, 236, 110, 'IN', { 'font-size': 17 }); T(s, 334, 110, 'OUT', { ...E, 'font-size': 17 }); T(s, 292, 146, 'GND', { 'font-size': 17 });
  for (const [x, n] of [[190, '–C1'], [380, '–C2']] as const) { kondensator(s, x, YO, YU); punkt(s, x, YO); punkt(s, x, YU); T(s, x + 22, 222, n, B); }
  for (const x of [XE, XA]) { klemme(s, x, YO); klemme(s, x, YU); }
  T(s, XE - 12, YO + 7, '+', { ...E, ...B }); T(s, XE - 12, YU + 7, '−', { ...E, ...B });
  spannung(s, XE, YO + 16, YU - 18, o.UE ?? 'U_E'); spannung(s, XA, YO + 16, YU - 18, o.UA ?? 'U_A');
  rV(s, XL, 185, 64); T(s, XL + 20, 192, 'R_L', B);
  if (o.IL) { pfeil(s, 'M', 470, YO - 16, 530, YO - 16); T(s, 500, YO - 28, o.IL, { ...M, ...B, fill: C.M }); }
  if (o.PV) T(s, 285, 44, o.PV, { ...M, ...B, fill: C.V });
  return s;
}
export const BLOECKE = ['Transformator', 'Gleichrichter', 'Kondensator', 'Spannungsregler'];
/** Netzteil als Kette von vier Blöcken, dahinter je der Spannungsverlauf. kurven = Verlauf nach Block 1–4. */
export function netzteilBild(o: { namen?: boolean; an?: number; kurven?: Kurve[] } = {}) {
  const s = blatt(410, 'Netzteil: vier Blöcke');
  const k = o.kurven ?? ['AC', 'B2', 'C', 'DC'];
  const ort = [[30, 20], [330, 20], [30, 215], [330, 215]];
  zug(s, [[190, 52], [330, 52]], { 'marker-end': ref(s, 'D') }); zug(s, [[490, 52], [600, 52], [600, 198], [14, 198], [14, 247], [30, 247]], { 'marker-end': ref(s, 'D') }); zug(s, [[190, 247], [330, 247]], { 'marker-end': ref(s, 'D') });
  ort.forEach(([x, y], i) => {
    s.append(el('rect', { x, y, width: 160, height: 64, rx: 6, fill: o.an === i ? '#fde7d6' : '#fff', stroke: o.an === i ? C.V : C.INK, 'stroke-width': o.an === i ? 3 : 2 }));
    T(s, x + 80, y + 39, o.namen ? BLOECKE[i] : `Block ${i + 1}`, { ...M, ...B, 'font-size': o.namen ? 18 : 20 });
    const x0 = x + 20, y0 = k[i] === 'AC' ? y + 122 : y + 158, h = k[i] === 'AC' ? 34 : 68;
    line(s, x0, y + 164, x0, y + 78, { 'stroke-width': 1.4, 'marker-end': ref(s, 'D') }); line(s, x0, y0, x0 + 215, y0, { 'stroke-width': 1.4, 'marker-end': ref(s, 'D') });
    verlauf(s, k[i], x0, y0, 190, h, k[i] === 'C' ? { von: 0.25 } : {});
  });
  return s;
}
/** Schaltzeichen-Übersicht: Diode, Z-Diode, Varistor. */
export function zeichenBild() {
  const s = blatt(170, 'Schaltzeichen Diode, Z-Diode, Varistor');
  [['Diode', 110], ['Z-Diode', 320], ['Varistor', 530]].forEach(([n, x], i) => {
    const X = x as number;
    line(s, X - 60, 60, X + 60, 60, D);
    if (i < 2) diode(s, X, 60, 0, { k: 1.6, z: i === 1 });
    else { s.append(el('rect', { x: X - 32, y: 46, width: 64, height: 28, fill: '#fff', stroke: C.INK, 'stroke-width': 2 })); line(s, X - 44, 86, X - 26, 86, D); line(s, X - 26, 86, X + 28, 34, D); T(s, X - 56, 94, 'U', { ...M, 'font-size': 18 }); }
    T(s, X, 135, n as string, { ...M, ...B });
  });
  return s;
}

// Bausteine für «Brücke selbst verdrahten» (verdrahten.ts)
export const TEILE = { trafo, rV, punkt, klemme };
