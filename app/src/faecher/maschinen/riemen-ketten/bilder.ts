// Bilder zum Kapitel Riemen und Ketten. Eigene, vereinfachte Zeichnungen (keine Buchbilder).
// Riemen und Kette laufen immer genau tangential: Der Weg wird aus den Scheiben gerechnet (bahn).
import { C, blatt, drehsinn, el, kraft, line, mittellinie, ref, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
type P = [number, number];
type O = Record<string, string | number>;
const PI = Math.PI;
const FS = 21;
const RIEMEN = '#6b4a35', NABE = '#cfd6de';

const mu = (s: S, n: string) => `url(#${s.getAttribute('data-mid')}m${n})`;
function bild(titel: string, h = 300): S {
  const s = blatt(h, titel), id = s.getAttribute('data-mid');
  const ein = (n: string, f: string, w: number, d = 10) => el('pattern', { id: `${id}m${n}`, patternUnits: 'userSpaceOnUse', width: d, height: d, patternTransform: `rotate(${w})` },
    el('rect', { width: d, height: d, fill: f }), el('line', { x1: d / 2, y1: 0, x2: d / 2, y2: d, stroke: '#3d4b5c', 'stroke-width': 1 }));
  s.querySelector('defs')!.append(
    ein('A', '#bcd3ee', 45), ein('B', '#d3e6cd', -45), ein('E', '#f3e3b4', -45, 5), ein('L', '#dde2e8', 45, 5),
    el('pattern', { id: `${id}mK`, patternUnits: 'userSpaceOnUse', width: 8, height: 8, patternTransform: 'rotate(45)' },
      el('rect', { width: 8, height: 8, fill: '#c9ab8d' }), el('path', { d: 'M4,0V8M0,4H8', stroke: '#4a3424', 'stroke-width': 0.9 })));
  return s;
}
const pkt = (p: P[]) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
const poly = (s: S, p: P[], fill: string, w = 1.6) => s.append(el('polygon', { points: pkt(p), fill, stroke: C.INK, 'stroke-width': w, 'stroke-linejoin': 'round' }));
const re = (s: S, x1: number, x2: number, y1: number, y2: number, fill: string, w = 1.6) => poly(s, [[x1, y1], [x2, y1], [x2, y2], [x1, y2]], fill, w);
const kr = (s: S, x: number, y: number, r: number, fill: string, w = 1.6) => s.append(el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r, fill, stroke: C.INK, 'stroke-width': w }));
const pf = (s: S, d: string, o: O = {}) => s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': 1.6, 'stroke-linejoin': 'round', ...o }));
const text = (s: S, x: number, y: number, t: string, o: O = {}) => txt(s, x, y, t, { 'font-size': FS, ...o });
const mitte = (s: S, x: number, y: number, t: string, o: O = {}) => text(s, x, y, t, { 'text-anchor': 'middle', ...o });
function nr(s: S, n: string, x: number, y: number, tx: number, ty: number) {
  line(s, x, y, tx, ty);
  kr(s, tx, ty, 2.8, C.INK);
  kr(s, x, y, 16, '#fff');
  mitte(s, x, y + 7, n, { 'font-weight': 600 });
}
function mH(s: S, x1: number, x2: number, y: number, t: string, ya: number) {
  for (const x of [x1, x2]) line(s, x, ya, x, y + (y > ya ? 6 : -6));
  line(s, x1, y, x2, y, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  mitte(s, (x1 + x2) / 2, y > ya ? y + 24 : y - 8, t, { fill: C.L, 'font-weight': 600 });
}

// ---------- Weg um mehrere Scheiben ----------
/** s = +1: im Uhrzeigersinn umlaufen, −1: im Gegenuhrzeigersinn (Rolle drückt von aussen oder Riemen gekreuzt). r = bis Mitte Riemen. */
interface Rad { x: number; y: number; r: number; s: 1 | -1 }
interface Bahn { ein: P[]; aus: P[]; winkel: number[]; laenge: number; d: string; ort: (t: number) => { p: P; n: P } }
export function bahn(R: Rad[]): Bahn {
  const N = R.length, ein: P[] = [], aus: P[] = [], u: P[] = [], gerade: number[] = [];
  for (let i = 0; i < N; i++) {
    const a = R[i], b = R[(i + 1) % N], D: P = [b.x - a.x, b.y - a.y], L = Math.hypot(...D);
    const w = Math.asin(-(b.s * b.r - a.s * a.r) / L), c = Math.cos(w), k = Math.sin(w), e: P = [D[0] / L, D[1] / L];
    u[i] = [e[0] * c - e[1] * k, e[0] * k + e[1] * c];
    const n: P = [-u[i][1], u[i][0]];
    aus[i] = [a.x - a.s * a.r * n[0], a.y - a.s * a.r * n[1]];
    ein[(i + 1) % N] = [b.x - b.s * b.r * n[0], b.y - b.s * b.r * n[1]];
    gerade[i] = L * c;
  }
  const w1 = R.map((q, i) => Math.atan2(ein[i][1] - q.y, ein[i][0] - q.x)), w2 = R.map((q, i) => Math.atan2(aus[i][1] - q.y, aus[i][0] - q.x));
  const winkel = R.map((q, i) => (((q.s * (w2[i] - w1[i])) % (2 * PI)) + 2 * PI) % (2 * PI));
  const laenge = gerade.reduce((a, b) => a + b, 0) + R.reduce((a, q, i) => a + q.r * winkel[i], 0);
  let d = `M${aus[0].map((v) => v.toFixed(2)).join(',')}`;
  for (let i = 1; i <= N; i++) {
    const j = i % N, q = R[j];
    d += ` L${ein[j].map((v) => v.toFixed(2)).join(',')} A${q.r},${q.r} 0 ${winkel[j] > PI ? 1 : 0} ${q.s > 0 ? 1 : 0} ${aus[j].map((v) => v.toFixed(2)).join(',')}`;
  }
  /** Punkt nach der Strecke t ab dem Ablaufpunkt der ersten Scheibe, n zeigt nach innen. */
  const ort = (t: number) => {
    t = ((t % laenge) + laenge) % laenge;
    for (let i = 0; i < N; i++) {
      if (t <= gerade[i]) return { p: [aus[i][0] + u[i][0] * t, aus[i][1] + u[i][1] * t] as P, n: [-u[i][1], u[i][0]] as P };
      t -= gerade[i];
      const j = (i + 1) % N, q = R[j], b = q.r * winkel[j];
      if (t <= b) { const g = w1[j] + (q.s * t) / q.r, e: P = [Math.cos(g), Math.sin(g)]; return { p: [q.x + q.r * e[0], q.y + q.r * e[1]] as P, n: [-q.s * e[0], -q.s * e[1]] as P }; }
      t -= b;
    }
    return { p: aus[0], n: [0, 1] as P };
  };
  return { ein, aus, winkel, laenge, d: d + 'z', ort };
}

function scheibe(s: S, x: number, y: number, r: number, fill: string = C.STAHL) {
  kr(s, x, y, r, fill, 2);
  kr(s, x, y, Math.min(13, r * 0.4), NABE);
  mittellinie(s, x - r - 9, y, x + r + 9, y);
  mittellinie(s, x, y - r - 9, x, y + r + 9);
}
/** Winkelbogen mit zwei Pfeilen. von → um grad im Uhrzeigersinn (Bogenmass). */
function winkel(s: S, x: number, y: number, r0: number, R: number, von: number, um: number, t: string, tx = 0, ty = 0) {
  const p = (w: number, r: number): P => [x + r * Math.cos(w), y + r * Math.sin(w)];
  for (const w of [von, von + um]) { const a = p(w, r0), b = p(w, R + 8); line(s, x, y, a[0], a[1], { stroke: C.L }); line(s, a[0], a[1], b[0], b[1], { stroke: C.L }); }
  const a = p(von, R), b = p(von + um, R), m = p(von + um / 2, R + 12);
  pf(s, `M${a[0]},${a[1]} A${R},${R} 0 ${um > PI ? 1 : 0} 1 ${b[0]},${b[1]}`, { stroke: C.L, 'stroke-width': 1.2, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  const c = Math.cos(von + um / 2);
  text(s, m[0] + tx, m[1] + 7 + ty, t, { fill: C.L, 'font-weight': 600, 'text-anchor': c < -0.3 ? 'end' : c > 0.3 ? 'start' : 'middle' });
}

// ---------- Riementrieb ----------
export interface TriebO {
  r1?: number; r2?: number; x1?: number; x2?: number; h?: number;
  gekreuzt?: boolean;
  /** Spannrolle drückt von aussen auf das obere oder untere Trum */
  rolle?: 'oben' | 'unten';
  /** treibende Scheibe und ihr Drehsinn */
  treiber?: 1 | 2; cw?: boolean; pfeil?: boolean;
  /** Drehsinn auch an der getriebenen Scheibe */
  beide?: boolean;
  /** Beschriftung der Umschlingungswinkel */
  a1?: string; a2?: string;
  /** Text am oberen und unteren Trum */
  oben?: string; unten?: string;
  /** Text unter den Scheiben */
  t1?: string; t2?: string;
  /** Wellenbelastung als Kraftpfeile */
  welle?: string;
  zusatz?: string;
}
const rk = (o: TriebO): { R: Rad[]; a: number; b: number } => {
  const { r1 = 45, r2 = 90, x1 = 180, x2 = 450, h = 300 } = o, cy = h / 2, f = 3.5;
  const A: Rad = { x: x1, y: cy, r: r1 + f, s: 1 }, B: Rad = { x: x2, y: cy, r: r2 + f, s: o.gekreuzt ? -1 : 1 };
  const t = (r1 + 52) / (x2 - x1), yl = r1 + (r2 - r1) * t, ro = 19;
  const Q: Rad = { x: x1 + r1 + 52, y: o.rolle === 'unten' ? cy + yl - 33 + ro : cy - yl + 33 - ro, r: ro + f, s: -1 };
  if (o.rolle === 'oben') return { R: [A, Q, B], a: 0, b: 2 };
  if (o.rolle === 'unten') return { R: [A, B, Q], a: 0, b: 1 };
  return { R: [A, B], a: 0, b: 1 };
};
/** Umschlingungswinkel der kleinen Scheibe in Grad (aus der gezeichneten Geometrie). */
export const alpha1 = (o: TriebO) => (bahn(rk(o).R).winkel[0] * 180) / PI;
export function trieb(o: TriebO = {}): S {
  const { r1 = 45, r2 = 90, x1 = 180, x2 = 450, h = 300 } = o, cy = h / 2, f = 3.5;
  const s = bild('Riementrieb von vorne', h), { R, a, b } = rk(o), w = bahn(R);
  scheibe(s, x1, cy, r1); scheibe(s, x2, cy, r2);
  if (o.rolle) { const q = R.find((x, i) => i !== a && i !== b)!; scheibe(s, q.x, q.y, q.r - f, '#f3e3b4'); }
  pf(s, w.d, { stroke: C.INK, 'stroke-width': 2 * f + 1.6 });
  pf(s, w.d, { stroke: RIEMEN, 'stroke-width': 2 * f - 1 });
  const T = o.treiber ?? 1, cw = o.cw ?? true;
  const dreh = (i: 1 | 2) => drehsinn(s, i === 1 ? x1 : x2, cy, (i === 1 ? r1 : r2) * 0.68, i === 2 && o.gekreuzt ? !cw : cw, -90, 110);
  if (o.pfeil !== false) { dreh(T); if (o.beide) dreh(T === 1 ? 2 : 1); }
  const an = (q: Rad, p: P) => Math.atan2(p[1] - q.y, p[0] - q.x);
  if (o.a1) winkel(s, x1, cy, r1 + 10, r1 + 34, an(R[a], w.ein[a]), w.winkel[a], o.a1);
  if (o.a2) { const i = b; winkel(s, x2, cy, r2 + 10, r2 + 30, o.gekreuzt ? an(R[i], w.aus[i]) : an(R[i], w.ein[i]), w.winkel[i], o.a2); }
  const mx = (x1 + x2) / 2 + (o.rolle ? 45 : 0), my = r1 + ((r2 - r1) * (mx - x1)) / (x2 - x1);
  if (o.oben) mitte(s, mx - (o.oben.length > 3 ? 34 : 6), cy - my - 24, o.oben, { 'font-weight': 600 });
  if (o.unten) mitte(s, mx - (o.unten.length > 3 ? 34 : 6), cy + my + 38, o.unten, { 'font-weight': 600 });
  const u = (x: number, r: number, t?: string) => t && mitte(s, x, cy + r + 38, t, { 'font-weight': 600, fill: C.V });
  u(x1, r1, o.t1); u(x2, r2, o.t2);
  if (o.welle) {
    kraft(s, x1, cy, x1 + 88, cy, o.welle, x1 + 62, cy - 12, { 'font-size': FS });
    kraft(s, x2, cy, x2 - 88, cy, o.welle, x2 - 72, cy - 12, { 'font-size': FS });
  }
  if (o.zusatz) mitte(s, 320, h - 10, o.zusatz);
  return s;
}
/** Riementrieb massstäblich: d_1, d_2 und a in mm. */
export function massstab(d1: number, d2: number, a: number, o: { a1?: string } = {}): S {
  const k = Math.min(0.62, 430 / (a + d2 / 2 + d1 / 2)), r1 = (d1 / 2) * k, r2 = (d2 / 2) * k, L = a * k, x1 = 330 - (L + r2 - r1) / 2, x2 = x1 + L;
  const h = Math.max(300, 2 * r2 + 130), s = trieb({ r1, r2, x1, x2, h, pfeil: false, a1: o.a1 });
  mH(s, x1, x2, h / 2 + r2 + 30, `a = ${a} mm`, h / 2);
  return s;
}

/** Kräfte zwischen Riemen und Scheibe. */
export function reibung(o: { FN?: string; FR?: string } = {}): S {
  const s = bild('Riemen auf einer Scheibe mit Kräften', 372), x = 280, y = 160, r = 78, f = 4;
  const w2 = (120 * PI) / 180, p2: P = [x + (r + f) * Math.cos(w2), y + (r + f) * Math.sin(w2)], d2: P = [Math.sin(w2), -Math.cos(w2)];
  scheibe(s, x, y, r);
  const d = `M${x + 190},${y - r - f} H${x} A${r + f},${r + f} 0 0 0 ${p2[0]},${p2[1]} L${p2[0] + d2[0] * 190},${p2[1] + d2[1] * 190}`;
  pf(s, d, { stroke: C.INK, 'stroke-width': 2 * f + 1.6 }); pf(s, d, { stroke: RIEMEN, 'stroke-width': 2 * f - 1 });
  kraft(s, x + 195, y - r - f, x + 300, y - r - f, 'F_1', x + 255, y - r - 20, { 'font-size': FS });
  kraft(s, p2[0] + d2[0] * 195, p2[1] + d2[1] * 195, p2[0] + d2[0] * 260, p2[1] + d2[1] * 260, 'F_2', p2[0] + d2[0] * 250, p2[1] + d2[1] * 250 - 20, { 'font-size': FS });
  const g = (205 * PI) / 180, q: P = [Math.cos(g), Math.sin(g)];
  kraft(s, x + q[0] * (r + 62), y + q[1] * (r + 62), x + q[0] * (r + 2), y + q[1] * (r + 2), o.FN ?? 'F_N', x + q[0] * (r + 62) - 8, y + q[1] * (r + 62) - 12, { 'font-size': FS, 'text-anchor': 'end' });
  const g2 = (190 * PI) / 180, b: P = [x + (r - 9) * Math.cos(g2), y + (r - 9) * Math.sin(g2)];
  kraft(s, b[0], b[1], b[0] - Math.sin(g2) * 52, b[1] + Math.cos(g2) * 52, o.FR ?? 'F_R', b[0] + 14, b[1] - 8, { 'font-size': FS });
  drehsinn(s, x, y, 40, false, 60, 100);
  const R = r + 88, e: P = [x + R * Math.cos(w2), y + R * Math.sin(w2)];
  line(s, x, y - r - 12, x, 160 - R + 20, { stroke: C.L });
  line(s, x, y, e[0] - Math.cos(w2) * 12, e[1] - Math.sin(w2) * 12, { stroke: C.L });
  const R2 = r + 64, a1: P = [x, y - R2], a2: P = [x + R2 * Math.cos(w2), y + R2 * Math.sin(w2)];
  pf(s, `M${a1[0]},${a1[1]} A${R2},${R2} 0 0 0 ${a2[0]},${a2[1]}`, { stroke: C.L, 'stroke-width': 1.2, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  text(s, x - R2 - 20, y + 45, 'α', { fill: C.L, 'font-weight': 600 });
  return s;
}

// ---------- Riemenprofile ----------
export type Profil = 'flach' | 'rund' | 'keil' | 'verbund' | 'polyv' | 'zahn';
const cord = (s: S, x1: number, x2: number, y: number, n: number) => { for (let i = 0; i < n; i++) kr(s, x1 + ((x2 - x1) * i) / (n - 1), y, 3.4, '#fff', 1.2); };
export function profil(a: Profil): S {
  const s = bild('Riemen im Querschnitt und von der Seite', 230), xm = 165;
  mitte(s, xm, 36, 'Querschnitt'); mitte(s, 455, 36, 'von der Seite');
  const seite = (y1: number, y2: number) => {
    const h = (y2 - y1) / 4, b = (x: number) => `q7,${h} 0,${2 * h} q-7,${h} 0,${2 * h}`;
    pf(s, `M320,${y1} H590 ${b(590)} H320 q-7,${-h} 0,${-2 * h} q7,${-h} 0,${-2 * h}z`, { fill: '#c9ab8d' });
  };
  if (a === 'flach') {
    re(s, xm - 100, xm + 100, 104, 114, mu(s, 'L')); re(s, xm - 100, xm + 100, 114, 126, mu(s, 'K')); re(s, xm - 100, xm + 100, 126, 138, mu(s, 'E'));
    seite(104, 138); line(s, 322, 114, 592, 114); line(s, 318, 126, 588, 126);
  } else if (a === 'rund') {
    kr(s, xm, 125, 38, mu(s, 'K'), 2); kr(s, xm, 125, 8, '#fff'); seite(87, 163);
  } else if (a === 'keil') {
    poly(s, [[xm - 62, 80], [xm + 62, 80], [xm + 62 - 92 * Math.tan(PI / 9), 172], [xm - 62 + 92 * Math.tan(PI / 9), 172]], mu(s, 'K'), 2.4);
    cord(s, xm - 42, xm + 42, 98, 7); seite(80, 172);
  } else if (a === 'verbund' || a === 'polyv') {
    const n = a === 'verbund' ? 3 : 7, B = 210, t = B / n, x0 = xm - B / 2, v = a === 'verbund', yo = 100, yu = v ? 162 : 128, g = Math.tan(PI / 9) * (yu - yo), lu = v ? 7 : 1;
    const p: P[] = [[x0, 80], [x0 + B, 80]];
    p.push([x0 + B, yo]);
    for (let i = n - 1; i >= 0; i--) { const l = x0 + i * t, r = l + t; p.push([r - lu, yo], [r - lu - g, yu], [l + lu + g, yu], [l + lu, yo]); }
    p.push([x0, yo]);
    poly(s, p, mu(s, 'K'), 2);
    cord(s, x0 + 12, x0 + B - 12, 90, v ? 12 : 14); seite(80, yu); line(s, 323, yo, 593, yo);
  } else {
    re(s, xm - 70, xm + 70, 118, 150, '#e4d3c0'); re(s, xm - 70, xm + 70, 90, 118, mu(s, 'K')); cord(s, xm - 56, xm + 56, 107, 9);
    const t = 45, p: P[] = [[320, 90], [590, 90], [590, 118]];
    for (let i = 5; i >= 0; i--) { const x = 320 + i * t; p.push([x + 39, 118], [x + 31, 150], [x + 14, 150], [x + 6, 118]); }
    p.push([320, 118]);
    poly(s, p, '#c9ab8d');
  }
  return s;
}

// ---------- Keilriemen in der Rille ----------
export type Rille = 'flanke' | 'grund' | 'hoch';
const TW = Math.tan((19 * PI) / 180);
/** Scheibenkranz mit einer Keilrille (Rillenwinkel 38°) und Riemen. xm Mitte, yo Oberkante, k Massstab. */
function kranzRille(s: S, xm: number, yo: number, v: Rille, k = 1) {
  const B = 50 * k, T = 104 * k, bu = B - T * TW, H = 138 * k, W = 82 * k;
  poly(s, [[xm - W, yo], [xm - B, yo], [xm - bu, yo + T], [xm + bu, yo + T], [xm + B, yo], [xm + W, yo], [xm + W, yo + H], [xm - W, yo + H]], mu(s, 'A'), 2);
  // Riemen: obere halbe Breite b, Oberkante yr, Höhe h
  const h = 72 * k, [b, yr] = v === 'flanke' ? [B + 3 * k * TW, yo - 3 * k] : v === 'grund' ? [bu + h * TW - 7 * k, yo + T - h] : [B + 34 * k * TW, yo - 34 * k];
  poly(s, [[xm - b, yr], [xm + b, yr], [xm + b - h * TW, yr + h], [xm - b + h * TW, yr + h]], mu(s, 'K'), 2);
  cord(s, xm - b + 16 * k, xm + b - 16 * k, yr + 15 * k, 6);
  return { yr, h };
}
export function rillen(r: Rille[]): S {
  const s = bild('Keilriemen in der Rille, Schnitt', 250);
  r.forEach((v, i) => { const x = 115 + i * 205; kranzRille(s, x, 88, v); mitte(s, x, 34, 'ABC'[i], { 'font-weight': 700 }); });
  return s;
}
/** Kräfte am Keil (Parallelogramm, Winkel echt) und zum Vergleich am Flachriemen. */
export function keilkraft(o: { F?: string; FN?: boolean; flach?: boolean } = {}): S {
  const s = bild('Riemen in der Scheibe mit Kräften, Schnitt', 290), x = o.flach === false ? 320 : 440, yo = 78, c: P = [x, yo + 30];
  kranzRille(s, x, yo, 'flanke', 1.25);
  const F = 84, N = F / (2 * Math.sin((19 * PI) / 180)), dx = N * Math.cos((19 * PI) / 180), dy = F / 2;
  if (o.FN !== false) {
    for (const k of [-1, 1]) {
      line(s, c[0] + k * dx, c[1] + dy, c[0], c[1] + F, { stroke: C.F, 'stroke-dasharray': '5 4' });
      kraft(s, c[0], c[1], c[0] + k * dx, c[1] + dy, k < 0 ? 'F_N1' : 'F_N2', c[0] + k * (dx + 16), c[1] + dy + 4, { 'font-size': FS, 'text-anchor': k < 0 ? 'end' : 'start' });
    }
  }
  kraft(s, c[0], c[1], c[0], c[1] + F);
  kr(s, c[0], c[1], 4, '#fff');
  mitte(s, x, 34, o.F ?? 'F', { fill: C.F, 'font-weight': 600 });
  line(s, x, 40, x, c[1] - 8, { stroke: C.F, 'stroke-dasharray': '5 4' });
  if (o.flach !== false) {
    const X = 140, b = 78;
    pf(s, `M${X - b},90 Q${X},78 ${X + b},90 V${yo + 60} H${X - b}z`, { fill: mu(s, 'A'), 'stroke-width': 2 });
    pf(s, `M${X - 66},${88.2 - 14} Q${X},${78.2 - 14} ${X + 66},${88.2 - 14} V88 Q${X},78 ${X - 66},88z`, { fill: mu(s, 'K'), 'stroke-width': 2 });
    kraft(s, X, 76, X, 76 + F); kr(s, X, 76, 4, '#fff');
    mitte(s, X, 34, o.FN === false ? o.F ?? 'F' : 'F = F_N', { fill: C.F, 'font-weight': 600 });
    line(s, X, 42, X, 68, { stroke: C.F, 'stroke-dasharray': '5 4' });
    mitte(s, X, 278, 'Flachriemen'); mitte(s, x, 278, 'Keilriemen');
  }
  return s;
}

// ---------- Zahnriemen und Kette: Räder und Glieder passen genau ineinander ----------
/** Räder mit z Zähnen und Teilung t, letztes Rad waagrecht verschoben, bis n Teilungen genau aufgehen. */
function teilen(R: (x2: number) => Rad[], t: number, n: number) {
  let a = 200, b = 620;
  for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (bahn(R(m)).laenge < n * t) a = m; else b = m; }
  const r = R(a), w = bahn(r);
  const orte = Array.from({ length: n }, (_, i) => w.ort(i * t));
  /** Winkel einer Zahnlücke je Rad: ein Glied, das auf diesem Rad liegt */
  const lage = r.map((q) => { const o = orte.find(({ p, n: v }) => Math.abs(Math.hypot(p[0] - q.x, p[1] - q.y) - q.r) < 0.05 && Math.abs((p[0] - q.x) * v[1] - (p[1] - q.y) * v[0]) < 0.5)!; return Math.atan2(o.p[1] - q.y, o.p[0] - q.x); });
  return { r, w, orte, lage };
}
function kettenrad(s: S, q: Rad, t: number, g: number, rr: number, fill: string = C.STAHL) {
  const z = Math.round((2 * PI * q.r) / t), D = (2 * PI) / z, k = rr / q.r, pt = (w: number, r: number) => `${(q.x + r * Math.cos(w)).toFixed(1)},${(q.y + r * Math.sin(w)).toFixed(1)}`;
  let d = '';
  for (let i = 0; i < z; i++) {
    const w = g + i * D;
    d += `${i ? 'L' : 'M'}${pt(w - k, q.r)} A${rr},${rr} 0 0 0 ${pt(w + k, q.r)} L${pt(w + D / 2 - 0.1 * D, q.r + 8)} L${pt(w + D / 2 + 0.1 * D, q.r + 8)} `;
  }
  pf(s, d + 'z', { fill, 'stroke-width': 1.8 });
  kr(s, q.x, q.y, Math.min(13, q.r * 0.38), NABE);
  mittellinie(s, q.x - q.r - 16, q.y, q.x + q.r + 16, q.y); mittellinie(s, q.x, q.y - q.r - 16, q.x, q.y + q.r + 16);
}
export interface KettenO { treiber?: 1 | 2; cw?: boolean; oben?: string; unten?: string; spanner?: 'oben' | 'unten'; t1?: string; t2?: string; pfeil?: boolean; schiene?: boolean; nummern?: boolean }
/** Kettentrieb mit 13 und 23 Zähnen. Der Spanner hat 9 Zähne und drückt von aussen. */
export function kettentrieb(o: KettenO = {}): S {
  const s = bild('Kettentrieb von vorne', 310), t = 22, cy = 150, rr = 6, rz = (z: number) => (z * t) / (2 * PI), x1 = 150;
  const R = (x2: number): Rad[] => {
    const A: Rad = { x: x1, y: cy, r: rz(13), s: 1 }, B: Rad = { x: x2, y: cy, r: rz(23), s: 1 };
    if (!o.spanner) return [A, B];
    const Q: Rad = { x: x1 + 130, y: o.spanner === 'oben' ? cy - 70 : cy + 70, r: rz(9), s: -1 };
    return o.spanner === 'oben' ? [A, Q, B] : [A, B, Q];
  };
  const { r, orte, lage, w } = teilen(R, t, 46);
  r.forEach((q, i) => kettenrad(s, q, t, lage[i], rr, q.s < 0 ? '#f3e3b4' : C.STAHL));
  if (o.schiene) {
    const a = w.ein[0], b = w.aus[r.length - 1], d: P = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(...d), e: P = [d[0] / L, d[1] / L], n: P = [-e[1], e[0]];
    const p = (u: number, v: number): P => [a[0] + e[0] * u + n[0] * v, a[1] + e[1] * u + n[1] * v];
    poly(s, [p(L * 0.25, 8), p(L * 0.78, 8), p(L * 0.75, 20), p(L * 0.28, 20)], '#9ccf8f');
  }
  orte.forEach(({ p }, i) => {
    const q = orte[(i + 1) % orte.length].p;
    const strich = (f: string, b: number) => line(s, p[0], p[1], q[0], q[1], { stroke: f, 'stroke-width': b, 'stroke-linecap': 'round' });
    if (i % 2) { strich(C.INK, 13); strich('#e9eef4', 10.4); }
  });
  orte.forEach(({ p }, i) => {
    const q = orte[(i + 1) % orte.length].p;
    if (!(i % 2)) { line(s, p[0], p[1], q[0], q[1], { stroke: C.INK, 'stroke-width': 13, 'stroke-linecap': 'round' }); line(s, p[0], p[1], q[0], q[1], { stroke: '#9fb0c2', 'stroke-width': 10.4, 'stroke-linecap': 'round' }); }
  });
  orte.forEach(({ p }) => kr(s, p[0], p[1], 2.7, '#fff', 1.1));
  const A = r[0], B = r[o.spanner === 'oben' ? 2 : 1], T = o.treiber ?? 1, cw = o.cw ?? true, D = T === 1 ? A : B;
  if (o.pfeil !== false) drehsinn(s, D.x, D.y, D.r * 0.62, cw, -90, 110);
  const mx = (A.x + B.x) / 2 + (o.spanner ? 50 : -6), my = A.r + ((B.r - A.r) * (mx - A.x)) / (B.x - A.x);
  if (o.oben) mitte(s, mx - 10, cy - my - 24, o.oben, { 'font-weight': 600 });
  if (o.unten) mitte(s, mx - 10, cy + my + 42, o.unten, { 'font-weight': 600 });
  if (o.t1) mitte(s, A.x, cy + A.r + 44, o.t1, { fill: C.V, 'font-weight': 600 });
  if (o.t2) mitte(s, B.x, cy + B.r + 44, o.t2, { fill: C.V, 'font-weight': 600 });
  if (o.nummern) {
    nr(s, '1', 60, 260, A.x - 14, cy + 22);
    const q = r[1]; nr(s, '2', q.x + 60, 24, q.x + 6, q.y - 18);
    const e = w.ein[0], b = w.aus[2];
    nr(s, '3', 330, 286, e[0] + (b[0] - e[0]) * 0.5, e[1] + (b[1] - e[1]) * 0.5 + 14);
  }
  return s;
}
/** Zahnriementrieb mit 14 und 26 Zähnen. */
export function zahnriemen(o: { t1?: string; t2?: string; pfeil?: boolean } = {}): S {
  const s = bild('Riementrieb mit Zähnen von vorne', 300), t = 20, cy = 140, rz = (z: number) => (z * t) / (2 * PI), hz = 8;
  const { r, w, orte, lage } = teilen((x2) => [{ x: 160, y: cy, r: rz(14), s: 1 }, { x: x2, y: cy, r: rz(26), s: 1 }], t, 50);
  r.forEach((q, i) => {
    const z = Math.round((2 * PI * q.r) / t), D = (2 * PI) / z, ra = q.r - 2.5, rf = ra - hz - 1, p: P[] = [];
    const e = (g: number, a: number): P => [q.x + a * Math.cos(g), q.y + a * Math.sin(g)];
    for (let k = 0; k < z; k++) { const g = lage[i] + k * D; p.push(e(g - 0.3 * D, ra), e(g - 0.2 * D, rf), e(g + 0.2 * D, rf), e(g + 0.3 * D, ra)); }
    poly(s, p, C.STAHL, 1.8); kr(s, q.x, q.y, 13, NABE);
    mittellinie(s, q.x - q.r - 12, q.y, q.x + q.r + 12, q.y); mittellinie(s, q.x, q.y - q.r - 12, q.x, q.y + q.r + 12);
  });
  orte.forEach(({ p, n }) => {
    const u: P = [n[1], -n[0]], q = (a: number, b: number): P => [p[0] + u[0] * a + n[0] * b, p[1] + u[1] * a + n[1] * b];
    poly(s, [q(-5.6, 1), q(-3.8, 2.5 + hz), q(3.8, 2.5 + hz), q(5.6, 1)], RIEMEN, 0.8);
  });
  pf(s, w.d, { stroke: C.INK, 'stroke-width': 6.4 }); pf(s, w.d, { stroke: RIEMEN, 'stroke-width': 4.6 });
  if (o.pfeil !== false) drehsinn(s, r[0].x, cy, 25, true, -90, 110);
  if (o.t1) mitte(s, r[0].x, cy + r[0].r + 38, o.t1, { fill: C.V, 'font-weight': 600 });
  if (o.t2) mitte(s, r[1].x, cy + r[1].r + 38, o.t2, { fill: C.V, 'font-weight': 600 });
  return s;
}

// ---------- Rollenkette ----------
/** Lasche (Form einer Acht) zwischen zwei Gelenken. */
const lasche = (s: S, x1: number, x2: number, y: number, r: number, t: number, fill: string) => {
  const m = (x1 + x2) / 2, g = (x2 - x1) * 0.28;
  pf(s, `M${x1},${y - r} C${x1 + g},${y - r} ${m - g * 0.7},${y - t} ${m},${y - t} C${m + g * 0.7},${y - t} ${x2 - g},${y - r} ${x2},${y - r} A${r},${r} 0 0 1 ${x2},${y + r} C${x2 - g},${y + r} ${m + g * 0.7},${y + t} ${m},${y + t} C${m - g * 0.7},${y + t} ${x1 + g},${y + r} ${x1},${y + r} A${r},${r} 0 0 1 ${x1},${y - r}z`, { fill });
};
export function rollenkette(o: { nummern?: boolean; teil?: number } = {}): S {
  const s = bild('Rollenkette in zwei Ansichten, unten im Schnitt', 385), X = [125, 255, 385, 515], y1 = 98, y2 = 238, rl = 34;
  // gleiche Farben wie im Schnitt: Innenlasche blau, Aussenlasche grün
  lasche(s, X[0], X[1], y1, rl, 23, '#bcd3ee'); lasche(s, X[2], X[3], y1, rl, 23, '#bcd3ee');
  for (const x of [X[0], X[3]]) { kr(s, x, y1, 17, '#f3e3b4'); kr(s, x, y1, 11.5, '#fff'); }
  lasche(s, X[1], X[2], y1, rl, 23, '#d3e6cd');
  for (const x of [X[1], X[2]]) kr(s, x, y1, 11, NABE);
  mittellinie(s, 78, y1, 562, y1);
  for (const x of X) { mittellinie(s, x, y1 - 42, x, y1 + 42); }
  mH(s, X[1], X[2], 46, o.nummern ? '6' : 'p', y1 - 14);
  // Schnitt durch die Bolzenachsen
  const pl = (a: number, b: number, v: number, w: number, f: string) => { for (const k of [-1, 1]) re(s, a - rl, b + rl, y2 + k * v, y2 + k * w, f); };
  pl(X[0], X[1], 31, 43, mu(s, 'A')); pl(X[2], X[3], 31, 43, mu(s, 'A')); pl(X[1], X[2], 45, 57, mu(s, 'B'));
  for (const x of X) {
    re(s, x - 17, x + 17, y2 - 43, y2 + 43, '#fff');
    for (const k of [-1, 1]) { re(s, x + k * 11, x + k * 17, y2 - 43, y2 + 43, mu(s, 'E'), 1.2); re(s, x + k * 18, x + k * 27, y2 - 29, y2 + 29, mu(s, 'L'), 1.2); }
  }
  for (const x of [X[1], X[2]]) pf(s, `M${x - 10.5},${y2 - 63} q0,-4 4,-4 h13 q4,0 4,4 V${y2 + 63} q0,4 -4,4 h-13 q-4,0 -4,-4z`, { fill: NABE });
  for (const x of X) mittellinie(s, x, y2 - 76, x, y2 + 76);
  mittellinie(s, 78, y2, 562, y2);
  if (o.nummern) {
    const T: [string, number, number, number, number][] = [['2', 170, 352, 178, y2 + 37], ['1', 290, 352, 305, y2 + 51], ['3', 385, 352, 385, y2 + 56], ['4', 470, 352, X[3] - 14, y2 + 37], ['5', 590, 352, X[3] + 22.5, y2 + 22]];
    for (const [n, a, b, c, d] of T) if (!o.teil || o.teil === +n) nr(s, n, a, b, c, d);
  }
  return s;
}
export type Bolzen = 'zahn' | 'flyer' | 'gall';
/** Bolzenketten: oben Ansicht auf die Laschen, unten Blick auf die Bolzen von der Seite. */
export function bolzenkette(a: Bolzen): S {
  const s = bild('Kette in zwei Ansichten', 330), X = [155, 265, 375, 485], y1 = 85, y2 = 230, HELL = '#d7e3f1';
  if (a === 'zahn') {
    const L = (x: number, f: string) => poly(s, [[-22, -24], [132, -24], [138, 4], [122, 52], [106, 52], [78, 8], [32, 8], [4, 52], [-12, 52], [-28, 4]].map(([u, v]) => [x + u, y1 + v] as P), f);
    L(X[1], HELL); L(X[0], C.STAHL); L(X[2], C.STAHL);
  } else {
    const r = a === 'gall' ? 28 : 30, t = a === 'gall' ? 19 : 24;
    lasche(s, X[1], X[2], y1, r, t, HELL); lasche(s, X[0], X[1], y1, r, t, C.STAHL); lasche(s, X[2], X[3], y1, r, t, C.STAHL);
  }
  for (const x of X) kr(s, x, y1, a === 'gall' ? 9 : 12, NABE);
  const d = 13, r = a === 'zahn' ? 28 : a === 'gall' ? 28 : 30;
  const lagen: [number, number, 0 | 1][] = [];
  if (a === 'gall') for (const k of [-1, 1]) { lagen.push([k * 34, k * (34 + d), 1], [k * (35 + d), k * (35 + 2 * d), 0]); }
  else { const n = a === 'zahn' ? 6 : 7, D = (n * (d + 1)) / 2; for (let i = 0; i < n; i++) lagen.push([-D + i * (d + 1), -D + i * (d + 1) + d, (i % 2) as 0 | 1]); }
  const h = Math.max(...lagen.map((l) => Math.abs(l[1]))) + 10;
  X.forEach((x) => re(s, x - (a === 'gall' ? 9 : 12), x + (a === 'gall' ? 9 : 12), y2 - h, y2 + h, NABE));
  if (a === 'gall') X.forEach((x) => re(s, x - 15, x + 15, y2 - 34, y2 + 34, NABE));
  for (const [v, w, p] of lagen) for (let i = p; i < 3; i += 2) re(s, X[i] - r, X[i + 1] + r, y2 + v, y2 + w, p ? HELL : C.STAHL);
  X.forEach((x) => { mittellinie(s, x, y1 - 36, x, y1 + (a === 'zahn' ? 62 : 36)); mittellinie(s, x, y2 - h - 8, x, y2 + h + 8); });
  mittellinie(s, 108, y1, 532, y1);
  return s;
}

// ---------- Vergleich ----------
export const VGL: [string, string[]][] = [['Schlupf', ['ja', 'ja', 'nein', 'nein']], ['Dämpfung', ['+', '+', '+', '–']], ['Schmierung', ['nein', 'nein', 'nein', 'ja']], ['Geräusch', ['klein', 'klein', 'klein', 'gross']]];
export function tabelle(voll: boolean): S {
  const s = bild('Tabelle mit vier Hülltrieben', 290), x0 = 14, b0 = 152, b = 115, y0 = 14, h = 52;
  const zelle = (x: number, y: number, w: number, t: string, f: string, o: O = {}) => { s.append(el('rect', { x, y, width: w, height: h, fill: f, stroke: C.GRAU, 'stroke-width': 1 })); mitte(s, x + w / 2, y + 33, t, o); };
  zelle(x0, y0, b0, '', '#e2e7ee');
  ['Flach', 'Keil', 'Zahn', 'Kette'].forEach((t, i) => zelle(x0 + b0 + i * b, y0, b, t, '#e2e7ee', { 'font-weight': 600 }));
  VGL.forEach(([n, w], j) => {
    zelle(x0, y0 + (j + 1) * h, b0, n, '#e2e7ee', { 'font-weight': 600 });
    w.forEach((t, i) => zelle(x0 + b0 + i * b, y0 + (j + 1) * h, b, voll ? t : '?', '#fff', voll ? {} : { fill: C.GRAU }));
  });
  return s;
}

// ---------- PIV-Getriebe ----------
/** Laufradius der oberen Scheiben, wenn unten der Radius r gilt und die Kette gleich lang bleibt. */
const gegen = (r: number, a: number) => {
  const L = (p: number, q: number) => bahn([{ x: 0, y: 0, r: p, s: 1 }, { x: 0, y: a, r: q, s: 1 }]).laenge, soll = L(42, 42);
  let u = 5, o = 80;
  for (let i = 0; i < 40; i++) { const m = (u + o) / 2; if (L(m, r) < soll) u = m; else o = m; }
  return u;
};
/** Kegelscheiben mit Lamellenkette. r = Laufradius am Antrieb (unten), 26 bis 58. */
export function piv(r: number): S {
  const s = bild('Stufenloses Getriebe mit Kette, Schnitt und Vorderansicht', 380), yo = 100, yu = 268, R = 70, b = 34, TG = Math.tan((14 * PI) / 180), xs = 200, xv = 500;
  const q = gegen(r, yu - yo);
  re(s, xs - b / 2, xs + b / 2, yo, yu, '#d9c9b8', 1);
  for (const [y, rr, au] of [[yo, q, -1], [yu, r, 1]] as const) {
    const f = (w: number) => b / 2 + (w - rr) * TG;
    re(s, 72, 328, y - 11, y + 11, NABE);
    for (const k of [-1, 1]) for (const v of [-1, 1]) {
      const xo = f(R) + 9;
      poly(s, [[xs + k * Math.max(1, f(11)), y + v * 11], [xs + k * f(R), y + v * R], [xs + k * xo, y + v * R], [xs + k * xo, y + v * 26], [xs + k * (xo + 22), y + v * 26], [xs + k * (xo + 22), y + v * 11]], mu(s, k < 0 ? 'A' : 'B'));
    }
    const yk = y + au * rr, c = 7;
    poly(s, [[xs - f(rr - c), y + au * (rr - c)], [xs + f(rr - c), y + au * (rr - c)], [xs + f(rr + c), yk + au * c], [xs - f(rr + c), yk + au * c]], mu(s, 'K'));
    mittellinie(s, 60, y, 340, y);
  }
  const w = bahn([{ x: xv, y: yo, r: q, s: 1 }, { x: xv, y: yu, r, s: 1 }]);
  for (const y of [yo, yu]) {
    kr(s, xv, y, R, C.STAHL, 2);
    for (let i = 0; i < 40; i++) { const g = (i * PI) / 20; line(s, xv + 18 * Math.cos(g), y + 18 * Math.sin(g), xv + R * Math.cos(g), y + R * Math.sin(g), { stroke: C.STAHLRAND, 'stroke-width': 0.9 }); }
    kr(s, xv, y, 11, NABE);
  }
  pf(s, w.d, { stroke: C.INK, 'stroke-width': 15 }); pf(s, w.d, { stroke: '#c9ab8d', 'stroke-width': 12 });
  pf(s, w.d, { stroke: C.INK, 'stroke-width': 12, 'stroke-dasharray': '1.2 8' });
  for (const y of [yo, yu]) { mittellinie(s, xv - 80, y, xv + 80, y); }
  mittellinie(s, xv, 20, xv, 350);
  mitte(s, 380, yo - 18, 'Abtrieb', { 'font-weight': 600, fill: C.V }); mitte(s, 380, yu + 38, 'Antrieb', { 'font-weight': 600, fill: C.V });
  return s;
}
/** Blick auf die Kette zwischen den Scheiben: Die Lamellen schieben sich in die Rillen. */
export function pivDetail(): S {
  const s = bild('Lamellen zwischen zwei gerillten Scheiben', 300), y0 = 22, t = 64, n = 4, xl = 220, xr = 420, g = 20;
  const L: P[] = [[90, y0]], R: P[] = [[550, y0]];
  for (let i = 0; i < n; i++) {
    const y = y0 + i * t, o = i ? y + 3 : y, u = i < n - 1 ? y + t - 3 : y + t;
    L.push([xl, o], [xl, y + t / 2 - 3], [xl - g, y + t / 2 + 3], [xl - g, u]);
    R.push([xr + g, o], [xr + g, y + t / 2 - 3], [xr, y + t / 2 + 3], [xr, u]);
  }
  L.push([90, y0 + n * t]); R.push([550, y0 + n * t]);
  poly(s, L, C.STAHL, 2); poly(s, R, C.STAHL, 2);
  for (let i = 0; i < 2 * n; i++) {
    const links = i % 2 === 1, yy = y0 + (i * t) / 2;
    for (let k = 0; k < 4; k++) re(s, (links ? xl - g : xl) + 1.5, (links ? xr : xr + g) - 1.5, yy + 4.5 + k * 6, yy + 10 + k * 6, '#e8d3ba', 1);
  }
  mitte(s, 148, 155, 'Scheibe'); mitte(s, 496, 155, 'Scheibe');
  return s;
}
