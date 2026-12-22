// Bilder nur für die Bild-Erklärung von «GPS vertieft» (gps2). Eigene Zeichnungen, Abweichungen übertrieben.
// Begriffe und Regeln: Normen-Auszug 2.5.10–2.5.12, Swissmem ISO-GPS-Guide S. 17–70 und S. 142–147.
import { C, LB, blatt, el, line, mittellinie, ref, txt } from '../../../core/draw/svg';
import { bezug, tedMass } from '../../../core/draw/gps';
import type { Bild } from '../../../core/schritte';
import { AUFGABEN2 } from './aufgaben2';
import { AUFGABEN4 } from './aufgaben4';
import { spez } from './bilder14405';
import { poly, rect, schraffur } from './bilderGrund';

type S = SVGSVGElement;
type A = Record<string, string | number>;
export const FS = 20;
export const ROT = '#d32f2f';
export const GELB = '#ffd84d';
const FILL = '#eef2f7';
const HOF = { stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke', 'stroke-linejoin': 'round' } as const;

/** Bild der Aufgabe selbst. */
export const roh = (id: string, p: unknown): Bild => () => [...AUFGABEN2, ...AUFGABEN4].find((t) => t.id === id)!.draw!(p);
export const mal = (x: number, d = 2) => x.toFixed(d).replace('.', ',').replace('-', '−');
/** Hundertstel mm als mm mit zwei Stellen. */
export const h2 = (h: number) => mal(h / 100);

export const t = (s: S, x: number, y: number, text: string, o: A = {}) => txt(s, x, y, text, { 'font-size': FS, ...o });
export const mitte = (s: S, x: number, y: number, text: string, o: A = {}) => t(s, x, y, text, { 'text-anchor': 'middle', ...o });
export const haken = (s: S, x: number, y: number, k = 1) => s.append(el('path', { d: `M${x - 11 * k},${y} L${x - 3 * k},${y + 9 * k} L${x + 12 * k},${y - 10 * k}`, fill: 'none', stroke: C.M, 'stroke-width': 4.5 * k, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
export const kreuz = (s: S, x: number, y: number, k = 1) => s.append(el('path', { d: `M${x - 9 * k},${y - 9 * k} L${x + 9 * k},${y + 9 * k} M${x - 9 * k},${y + 9 * k} L${x + 9 * k},${y - 9 * k}`, fill: 'none', stroke: ROT, 'stroke-width': 4.5 * k, 'stroke-linecap': 'round' }));
export const doppel = (s: S, x1: number, y1: number, x2: number, y2: number, farbe: string = C.INK) => line(s, x1, y1, x2, y2, { stroke: farbe, 'stroke-width': 1.4, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
/** Gelber Marker über einem Bildbereich. */
export const marke = (s: S, x: number, y: number, w: number, h: number) => s.append(el('rect', { x, y, width: w, height: h, rx: 6, fill: GELB, 'fill-opacity': 0.14, stroke: '#e0b400', 'stroke-width': 2.4 }));
const hof = (o: A = {}): A => ({ ...HOF, ...o });
const strich = (farbe: string): A => ({ stroke: farbe, 'stroke-width': 2.6, 'stroke-dasharray': '9 6' });

// ---------------------------------------------------------------- Messreihe als Punkte

export type Linie = { v: number; t: string; farbe?: string };
/** Messwerte als Punkte über den Messstellen. abw = Abweichungen ab diesem Wert, klammer = Abstand zwischen zwei Höhen. */
export const streu = (v: number[], o: { linien?: Linie[]; mark?: number[]; abw?: number; klammer?: { a: number; b: number; t: string }; wert?: (x: number) => string; titel?: string } = {}): Bild => () => {
  const s = blatt(290, 'Messwerte als Punkte');
  const hi = Math.max(...v), lo = Math.min(...v), Y = (x: number) => 72 + ((hi - x) / Math.max(hi - lo, 1e-9)) * 150;
  const n = v.length, X = (i: number) => 62 + (i + 0.5) * (370 / n);
  t(s, 16, 24, o.titel ?? 'Messwert', { fill: C.GRAU });
  line(s, 52, 38, 52, 244, { stroke: C.GRAU, 'stroke-width': 1.4 });
  line(s, 52, 244, 440, 244, { stroke: C.GRAU, 'stroke-width': 1.4 });
  v.forEach((_, i) => mitte(s, X(i), 268, String(i + 1), { fill: C.GRAU, 'font-size': 18 }));
  t(s, 452, 268, 'Stelle', { fill: C.GRAU, 'font-size': 18 });
  if (o.abw !== undefined) v.forEach((x, i) => line(s, X(i), Y(o.abw!), X(i), Y(x), { stroke: C.V, 'stroke-width': 4 }));
  const sort = [...(o.linien ?? [])].sort((a, b) => b.v - a.v);
  let letzt = -99;
  sort.forEach((q) => {
    const y = Y(q.v), ty = Math.max(y + 7, letzt + 24), f = q.farbe ?? C.L;
    letzt = ty;
    line(s, 52, y, 446, y, strich(f));
    t(s, 454, ty, q.t, { fill: f, 'font-weight': 700 });
  });
  v.forEach((x, i) => {
    const an = o.mark?.includes(i);
    s.append(el('circle', { cx: X(i), cy: Y(x), r: an ? 10 : 6.5, fill: an ? GELB : C.L, stroke: an ? C.INK : C.L, 'stroke-width': an ? 2.4 : 1 }));
    if (an) mitte(s, X(i), Y(x) - 17, (o.wert ?? h2)(x), hof({ 'font-weight': 700, 'font-size': 19 }));
  });
  if (o.klammer) {
    const { a, b } = o.klammer;
    doppel(s, 440, Y(a), 440, Y(b), C.M);
    t(s, 454, (Y(a) + Y(b)) / 2 + 7, o.klammer.t, { fill: C.M, 'font-weight': 700 });
  }
  return s;
};

/** Sortierte Werte als Karten. weg = so viele Paare sind von aussen gestrichen, mitteAn = mittlere Karten gelb. orig = Reihe vor dem Sortieren. */
export const karten = (w: string[], o: { weg?: number; an?: number[]; orig?: string[]; leer?: boolean; seiten?: boolean; kopf?: string } = {}): Bild => () => {
  const n = w.length, g = 7, b = Math.min(92, (616 - (n - 1) * g) / n), x0 = (640 - n * b - (n - 1) * g) / 2;
  const top = o.orig ? 122 : 0;
  const s = blatt(top + 160, 'Messwerte sortieren');
  const reihe = (ws: string[], y: number, sort: boolean) => ws.forEach((z, i) => {
    const x = x0 + i * (b + g), an = sort && o.an?.includes(i), weg = sort && (i < (o.weg ?? 0) || i >= n - (o.weg ?? 0));
    s.append(el('rect', { x, y, width: b, height: 48, rx: 7, fill: an ? GELB : weg ? '#f3f3f3' : FILL, stroke: an ? '#b98a00' : C.STAHLRAND, 'stroke-width': an ? 3 : 1.4 }));
    if (!(sort && o.leer)) mitte(s, x + b / 2, y + 31, z, { 'font-weight': 600, fill: weg ? '#77828d' : C.INK, 'font-size': b < 70 ? 19 : 21 });
    if (weg) line(s, x + 6, y + 42, x + b - 6, y + 6, { stroke: ROT, 'stroke-width': 3 });
  });
  if (o.orig) {
    t(s, x0, 24, 'wie gemessen', { fill: C.GRAU });
    reihe(o.orig, 36, false);
    line(s, 320, 92, 320, 118, { stroke: C.L, 'stroke-width': 3, 'marker-end': ref(s, 'L') });
  }
  t(s, x0, top + 24, o.kopf ?? 'sortiert, klein nach gross', { fill: C.L, 'font-weight': 600 });
  reihe(w, top + 36, true);
  if (o.seiten && o.an?.length) {
    const li = o.an[0], re = n - 1 - o.an[o.an.length - 1];
    const kl = (i0: number, k: number, wo: string) => {
      const a = x0 + i0 * (b + g), e = a + k * b + (k - 1) * g;
      s.append(el('path', { d: `M${a},${top + 92} v10 H${e} v-10`, fill: 'none', stroke: C.M, 'stroke-width': 2.2 }));
      mitte(s, (a + e) / 2, top + 128, `${k} ${wo}`, { fill: C.M, 'font-weight': 600 });
    };
    kl(0, li, 'davor'); kl(n - re, re, 'danach');
  }
  return s;
};

// ---------------------------------------------------------------- Zahlengerade mit Grenzen

export type Punkt = { v: number; t: string; farbe?: string; oben?: boolean };
/** Zahlengerade mit unterer und oberer Grenze. Der erlaubte Bereich ist grün. */
export const grenzen = (o: { u?: { v: number; t: string }; o?: { v: number; t: string }; p?: Punkt[]; sicht?: [number, number]; feld?: string; ein?: string }): Bild => () => {
  const s = blatt(220, 'Zahlengerade mit Grenzen');
  const alle = o.sicht ?? [o.u, o.o, ...(o.p ?? [])].filter(Boolean).map((q) => q!.v);
  const lo = Math.min(...alle), hi = Math.max(...alle), X = (v: number) => 110 + ((v - lo) / Math.max(hi - lo, 1e-9)) * 400;
  const xu = o.u ? X(o.u.v) : 40, xo = o.o ? X(o.o.v) : 590;
  s.append(el('rect', { x: xu, y: 98, width: xo - xu, height: 24, fill: C.M, 'fill-opacity': 0.25 }));
  if (o.feld) mitte(s, (xu + xo) / 2, 88, o.feld, { fill: C.M, 'font-weight': 600 });
  line(s, 30, 110, 612, 110, { 'stroke-width': 1.8, 'marker-end': ref(s, 'D') });
  t(s, 616, 142, o.ein ?? 'mm', { fill: C.GRAU, 'text-anchor': 'end' });
  for (const q of [o.u, o.o]) if (q) {
    line(s, X(q.v), 66, X(q.v), 132, { stroke: C.M, 'stroke-width': 3.4 });
    q.t.split('|').forEach((z, i, a) => mitte(s, X(q.v), 54 - (a.length - 1 - i) * 24, z, { fill: C.M, 'font-weight': 600 }));
  }
  for (const q of o.p ?? []) {
    s.append(el('circle', { cx: X(q.v), cy: 110, r: 9, fill: q.farbe ?? C.V, stroke: '#fff', 'stroke-width': 1.5 }));
    q.t.split('|').forEach((z, i) => mitte(s, X(q.v), 166 + i * 25, z, { fill: q.farbe ?? C.V, 'font-weight': 700 }));
  }
  return s;
};

// ---------------------------------------------------------------- Material, Hülle, wirksames Mass

/** Links Maximum-Material-Zustand, rechts Minimum-Material-Zustand. wo: welche Seite hervorgehoben ist. */
export const material = (o: { bohrung?: boolean; mms: string; lms: string; wo?: 'mms' | 'lms' }): Bild => () => {
  const s = blatt(270, 'Viel und wenig Material');
  for (const i of [0, 1] as const) {
    const x = i ? 360 : 30, w = 250, cy = 135, r = (o.bohrung ? !!i : !i) ? 46 : 28;
    if (o.wo === (i ? 'lms' : 'mms')) s.append(el('rect', { x: x - 20, y: 8, width: w + 40, height: 254, rx: 10, fill: '#fff8dc', stroke: '#e0b400', 'stroke-width': 2 }));
    mitte(s, x + w / 2, 36, i ? 'wenig Material' : 'viel Material', { 'font-weight': 600 });
    if (o.bohrung) {
      schraffur(s, x, 58, w, cy - r - 58); schraffur(s, x, cy + r, w, 212 - cy - r);
      for (const q of [x, x + w]) line(s, q, cy - r, q, cy + r, { 'stroke-width': LB.breit });
    } else rect(s, x, cy - r, w, 2 * r);
    mittellinie(s, x - 12, cy, x + w + 12, cy);
    doppel(s, x + 70, cy - r, x + 70, cy + r, C.L);
    mitte(s, x + w / 2, 246, i ? o.lms : o.mms, { fill: C.L, 'font-weight': 700 });
  }
  return s;
};

/** Krumme Welle oder Bohrung (übertrieben) mit geradem Zylinder: aussen (umschrieben) oder innen (einbeschrieben). */
export const krumm = (o: { bohrung?: boolean; zyl?: 'aussen' | 'innen'; oben?: string; unten?: string; lp?: boolean; f?: string; farbe?: string; form?: 'krumm' | 'gerade' | 'duenn' }): Bild => () => {
  const s = blatt(292, o.bohrung ? 'Krumme Bohrung' : 'Krumme Welle');
  const dn = o.form === 'duenn', cy = dn ? 135 : 145, r = dn ? 38 : 48, b = o.form === 'gerade' ? 0 : dn ? 40 : 20, xa = 110, xb = 530, cx = 320, hl = 210, n = 40;
  const d = (u: number) => b * (1 - u * u);
  const ob: number[][] = [], un: number[][] = [];
  for (let i = 0; i <= n; i++) { const u = -1 + (2 * i) / n; ob.push([cx + u * hl, cy - r + d(u)]); un.push([cx + u * hl, cy + r + d(u)]); }
  if (o.bohrung) {
    for (const [kante, y] of [[ob, cy - r - 38], [un, cy + r + 58]] as [number[][], number][]) {
      const pts = [[xa, y], ...kante, [xb, y]];
      poly(s, pts);
      s.append(el('polygon', { points: pts.map((q) => q.join(',')).join(' '), fill: ref(s, 'hat'), opacity: 0.55 }));
    }
    for (const x of [xa, xb]) line(s, x, cy - r, x, cy + r, { 'stroke-width': LB.breit });
  } else poly(s, [...ob, ...[...un].reverse()]);
  if (o.lp) for (const u of [-0.6, 0.6]) {
    const x = cx + u * hl;
    doppel(s, x, cy - r + d(u), x, cy + r + d(u), C.L);
    t(s, x + 8, cy + d(u) + 7, 'LP', hof({ fill: C.L, 'font-weight': 700 }));
  }
  const fa = o.farbe ?? C.V;
  if (o.zyl) {
    const y0 = o.zyl === 'aussen' ? cy - r : cy - r + b, y1 = o.zyl === 'aussen' ? cy + r + b : cy + r;
    s.append(el('rect', { x: xa - 14, y: y0, width: xb - xa + 28, height: y1 - y0, fill: fa, 'fill-opacity': 0.1, stroke: fa, 'stroke-width': 3, 'stroke-dasharray': '10 6' }));
    if (!o.lp) doppel(s, 200, y0, 200, y1, fa);
  }
  if (o.f && b) {
    const y0 = cy - r;
    line(s, xa, y0, xb, y0, { stroke: C.M, 'stroke-dasharray': '4 3', 'stroke-width': 1.6 });
    line(s, cx, y0 - 22, cx, y0, { stroke: C.M, 'stroke-width': 1.6, 'marker-end': ref(s, 'D') });
    line(s, cx, y0 + b + 24, cx, y0 + b, { stroke: C.M, 'stroke-width': 1.6, 'marker-end': ref(s, 'D') });
    t(s, cx + 10, y0 + b + 26, o.f, hof({ fill: C.M, 'font-weight': 700 }));
  }
  if (o.oben) mitte(s, 320, 34, o.oben, { fill: fa, 'font-weight': 700 });
  if (o.unten) mitte(s, 320, 280, o.unten, { fill: C.L, 'font-weight': 600 });
  return s;
};

/** Balken aus Teilstücken, z. B. Masstoleranz + geometrische Toleranz. */
export const balken = (rows: { l: string; seg: { w: number; t: string; f: string }[]; r?: string; an?: boolean }[], o: { kopf?: string; fuss?: string; max?: number } = {}): Bild => () => {
  const top = o.kopf ? 44 : 14, s = blatt(top + rows.length * 62 + (o.fuss ? 34 : 6), 'Toleranzen als Balken');
  const max = o.max ?? Math.max(...rows.map((q) => q.seg.reduce((a, b) => a + b.w, 0)));
  if (o.kopf) mitte(s, 320, 26, o.kopf, { 'font-weight': 600 });
  rows.forEach((q, i) => {
    const y = top + i * 62;
    if (q.an) marke(s, 6, y - 3, 628, 56);
    t(s, 14, y + 32, q.l, { 'font-weight': 600 });
    let x = 150;
    for (const g of q.seg) {
      const w = (g.w / max) * 330;
      if (w <= 0) continue;
      s.append(el('rect', { x, y: y + 5, width: w, height: 40, fill: g.f, stroke: C.INK, 'stroke-width': 1.4 }));
      if (g.t) mitte(s, x + w / 2, y + 32, g.t, { 'font-weight': 600, 'font-size': 19 });
      x += w;
    }
    if (q.r) t(s, x + 10, y + 32, q.r, { fill: C.M, 'font-weight': 700 });
  });
  if (o.fuss) mitte(s, 320, top + rows.length * 62 + 20, o.fuss, { fill: C.GRAU });
  return s;
};
export const BLAU = '#bcd6f2', GRUEN = '#bfe3cc', ORANGE = '#f8d9bd', GRAUF = '#dfe3e8';

// ---------------------------------------------------------------- Querschnitt mit zugeordneten Kreisen

type Kr = { x: number; y: number; r: number };
/** Sucht den Mittelpunkt, für den die Zielfunktion am kleinsten ist (feste Schrittweiten, immer gleiches Ergebnis). */
function suche(f: (x: number, y: number) => number): [number, number] {
  let x = 0, y = 0;
  for (let h = 16; h > 0.02; h /= 2) for (let k = 0; k < 40; k++) {
    const c = [[x, y], [x + h, y], [x - h, y], [x, y + h], [x, y - h], [x + h, y + h], [x - h, y - h], [x + h, y - h], [x - h, y + h]].sort((a, b) => f(a[0], a[1]) - f(b[0], b[1]))[0];
    if (c[0] === x && c[1] === y) break;
    [x, y] = c;
  }
  return [x, y];
}
function kreis(pts: number[][], art: 'GN' | 'GX' | 'GG' | 'GC'): Kr {
  const D = (x: number, y: number) => pts.map((q) => Math.hypot(q[0] - x, q[1] - y));
  const mx = (x: number, y: number) => Math.max(...D(x, y)), mn = (x: number, y: number) => Math.min(...D(x, y));
  const mw = (x: number, y: number) => D(x, y).reduce((a, b) => a + b, 0) / pts.length;
  if (art === 'GN') { const [x, y] = suche(mx); return { x, y, r: mx(x, y) }; }
  if (art === 'GX') { const [x, y] = suche((a, b) => -mn(a, b)); return { x, y, r: mn(x, y) }; }
  if (art === 'GC') { const [x, y] = suche((a, b) => mx(a, b) - mn(a, b)); return { x, y, r: (mx(x, y) + mn(x, y)) / 2 }; }
  const [x, y] = suche((a, b) => { const m = mw(a, b); return D(a, b).reduce((q, d) => q + (d - m) ** 2, 0); });
  return { x, y, r: mw(x, y) };
}
const FARBE = { GN: C.V, GX: C.M, GG: C.R, GC: C.F } as const;
/** Realer Querschnitt (Unrundheit übertrieben) mit zugeordneten Kreisen. ausreisser = ein Punkt steht vor. */
export const quer = (o: { kreise?: ('GN' | 'GX' | 'GG' | 'GC')[]; punkte?: boolean; ausreisser?: boolean; rand?: string; flaeche?: string; gleich?: 'U' | 'A'; zweipunkt?: boolean; text: string[]; unten?: [string, string][] }): Bild => () => {
  const s = blatt(284, 'Querschnitt, Abweichung übertrieben');
  const cx = 190, cy = 142, n = 72, pts: number[][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n, q = 88 + 7 * Math.cos(2 * a + 0.6) + 5 * Math.cos(3 * a + 1);
    pts.push([q * Math.cos(a), q * Math.sin(a)]);
  }
  const mess = pts.filter((_, i) => i % 6 === 0).map((q) => [...q]);
  if (o.ausreisser) { const a = Math.atan2(mess[1][1], mess[1][0]), q = Math.hypot(mess[1][0], mess[1][1]) + 24; mess[1] = [q * Math.cos(a), q * Math.sin(a)]; }
  s.append(el('polygon', { points: pts.map(([x, y]) => `${(cx + x).toFixed(1)},${(cy + y).toFixed(1)}`).join(' '), fill: o.flaeche ?? FILL, stroke: o.rand ?? C.INK, 'stroke-width': o.rand ? 6 : LB.breit, 'stroke-linejoin': 'round' }));
  mittellinie(s, cx - 116, cy, cx + 116, cy); mittellinie(s, cx, cy - 116, cx, cy + 116);
  if (o.zweipunkt) for (const i of [4, 16, 28]) line(s, cx + pts[i][0], cy + pts[i][1], cx + pts[i + 36][0], cy + pts[i + 36][1], { stroke: C.L, 'stroke-width': 1.6, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  const fit = o.punkte || o.ausreisser ? mess : pts;
  for (const k of o.kreise ?? []) { const q = kreis(fit, k); s.append(el('circle', { cx: cx + q.x, cy: cy + q.y, r: q.r, fill: 'none', stroke: FARBE[k], 'stroke-width': 3, 'stroke-dasharray': '10 5' })); }
  if (o.gleich) {
    const A = Math.abs(pts.reduce((a, q, i) => { const w = pts[(i + 1) % n]; return a + q[0] * w[1] - w[0] * q[1]; }, 0)) / 2;
    const U = pts.reduce((a, q, i) => { const w = pts[(i + 1) % n]; return a + Math.hypot(w[0] - q[0], w[1] - q[1]); }, 0);
    s.append(el('circle', { cx, cy, r: o.gleich === 'U' ? U / (2 * Math.PI) : Math.sqrt(A / Math.PI), fill: 'none', stroke: C.V, 'stroke-width': 3, 'stroke-dasharray': '10 5' }));
  }
  if (o.punkte || o.ausreisser) mess.forEach(([x, y], i) => s.append(el('circle', { cx: cx + x, cy: cy + y, r: 6, fill: o.ausreisser && i === 1 ? ROT : C.L })));
  o.text.forEach((z, i) => t(s, 336, 60 + i * 30, z, { fill: i ? C.INK : C.L, 'font-weight': i ? 400 : 700 }));
  (o.unten ?? []).forEach(([z, f], i) => {
    line(s, 336, 194 + i * 34, 372, 194 + i * 34, strich(f));
    t(s, 382, 201 + i * 34, z, { fill: f, 'font-weight': 600 });
  });
  return s;
};

/** Zylinder mit Volumen: realer Mantel (wellig) und Ersatzzylinder mit gleichem Volumen. */
export const volumen = (ersatz: boolean): Bild => () => {
  const s = blatt(284, 'Volumenbezogener Durchmesser');
  const cx = 170, n = 40, li: number[][] = [], re: number[][] = [];
  const q = (v: number) => 88 + 8 * Math.sin(5 * v) + 4 * Math.cos(9 * v);
  let R2 = 0;
  for (let i = 0; i <= n; i++) { const v = i / n, y = 36 + v * 204; li.push([cx - q(v), y]); re.push([cx + q(v), y]); R2 += q(v) ** 2 / (n + 1); }
  poly(s, [...li, ...re.reverse()], '#cfe3f7');
  mittellinie(s, cx, 20, cx, 256);
  if (ersatz) s.append(el('rect', { x: cx - Math.sqrt(R2), y: 36, width: 2 * Math.sqrt(R2), height: 204, fill: 'none', stroke: C.V, 'stroke-width': 3, 'stroke-dasharray': '10 5' }));
  ['CV: Volumen', 'Der Raum innerhalb der', 'Fläche zählt als Ganzes.', ...(ersatz ? ['', 'Gestrichelt: Zylinder mit', 'gleichem Volumen'] : [])].forEach((z, i) => t(s, 306, 66 + i * 28, z, { fill: i ? (i > 3 ? C.V : C.INK) : C.L, 'font-weight': i ? 400 : 700 }));
  return s;
};

// ---------------------------------------------------------------- Schnitte und Teilbereiche

/** Welle in Ansicht und Stirnansicht mit den Schnitten, in denen die Angabe gilt. */
export const schnitte = (art: 'ACS' | 'ALS' | 'SCS' | '', o: { unten?: string; n?: number } = {}): Bild => () => {
  const s = blatt(278, 'Welle mit Schnitten');
  const x0 = 50, x1 = 370, cy = 130, r = 58, ex = 510;
  rect(s, x0, cy - r, x1 - x0, 2 * r);
  s.append(el('circle', { cx: ex, cy, r, fill: FILL, stroke: C.INK, 'stroke-width': LB.breit }));
  t(s, x0, 32, 'Seitenansicht', { fill: C.GRAU }); mitte(s, ex, 32, 'Stirnansicht', { fill: C.GRAU });
  const O = { stroke: C.V, 'stroke-width': 3.4 };
  if (art === 'ACS') {
    [90, 150, 225, 280, 335].slice(0, o.n ?? 5).forEach((x) => line(s, x, cy - r - 12, x, cy + r + 12, O));
    s.append(el('circle', { cx: ex, cy, r, fill: C.V, 'fill-opacity': 0.14, stroke: C.V, 'stroke-width': 3.4 }));
  }
  if (art === 'SCS') {
    line(s, 170, cy - r - 12, 170, cy + r + 44, O);
    s.append(el('circle', { cx: ex, cy, r, fill: C.V, 'fill-opacity': 0.14, stroke: C.V, 'stroke-width': 3.4 }));
    line(s, x0, cy + r + 2, x0, cy + r + 44);
    doppel(s, x0, cy + r + 38, 170, cy + r + 38);
    tedMass(s, 110, cy + r + 22, '30');
  }
  if (art === 'ALS') {
    s.append(el('rect', { x: x0, y: cy - r, width: x1 - x0, height: r, fill: C.V, 'fill-opacity': 0.14, stroke: C.V, 'stroke-width': 3.4 }));
    for (const a of [90, 25, 160, 235, 310].slice(0, o.n ?? 5)) line(s, ex, cy, ex + (r + 12) * Math.cos((a * Math.PI) / 180), cy - (r + 12) * Math.sin((a * Math.PI) / 180), O);
  }
  mittellinie(s, x0 - 16, cy, x1 + 16, cy);
  mittellinie(s, ex - r - 16, cy, ex + r + 16, cy); mittellinie(s, ex, cy - r - 16, ex, cy + r + 16);
  if (o.unten) mitte(s, art === 'SCS' ? 400 : 320, 264, o.unten, { fill: art ? C.V : C.INK, 'font-weight': 600 });
  return s;
};

/** Leiste oder Welle mit Teilstücken der Länge `len`, die überall liegen dürfen. fest = Bereich zwischen A und B. */
export const fenster = (o: { teil?: number; lagen?: number[]; len?: string; fest?: [number, number]; zweipunkt?: boolean; unten: string; mass?: string[]; farbe?: string; achse?: boolean }): Bild => () => {
  const s = blatt(262, 'Teil mit Teilbereich');
  const x0 = 70, x1 = 570, y0 = 92, y1 = 172, w = o.teil ?? 40, f = o.farbe ?? C.V;
  rect(s, x0, y0, x1 - x0, y1 - y0);
  if (o.achse) mittellinie(s, x0 - 16, (y0 + y1) / 2, x1 + 16, (y0 + y1) / 2);
  if (o.mass) spez(s, 320, 32, o.mass, { fs: 21 });
  const zone = (a: number, b: number) => s.append(el('rect', { x: a, y: y0, width: b - a, height: y1 - y0, fill: f, 'fill-opacity': 0.3, stroke: f, 'stroke-width': 2.6 }));
  (o.lagen ?? []).forEach((x) => {
    zone(x, x + w);
    if (o.len) {
      line(s, x, y0 - 4, x, y0 - 18, { stroke: f }); line(s, x + w, y0 - 4, x + w, y0 - 18, { stroke: f });
      if (w >= 34) doppel(s, x, y0 - 14, x + w, y0 - 14, f);
      mitte(s, x + w / 2, y0 - 24, o.len, { fill: f, 'font-weight': 600 });
    }
  });
  if (o.fest) {
    zone(...o.fest);
    o.fest.forEach((x, i) => { line(s, x, y1, x, y1 + 20, { stroke: f, 'stroke-width': 2.4 }); mitte(s, x, y1 + 40, 'AB'[i], { fill: f, 'font-weight': 700 }); });
  }
  if (o.zweipunkt) for (const x of [110, 235, 380, 530]) doppel(s, x, y0, x, y1, C.L);
  mitte(s, 320, 250, o.unten, { fill: f, 'font-weight': 600 });
  return s;
};

/** Bestimmter Querschnitt: TED eindeutig am Mass, oder es könnte auch zur Querbohrung gehören. */
export const scsLage = (o: { bohrung: boolean; scs?: boolean; frage?: boolean; unten: string }): Bild => () => {
  const s = blatt(300, 'Welle mit bestimmtem Querschnitt');
  const x0 = 90, x1 = 540, cy = 140, r = 48, xs = 250, xm = o.bohrung ? 420 : xs;
  rect(s, x0, cy - r, x1 - x0, 2 * r);
  mittellinie(s, x0 - 16, cy, x1 + 16, cy);
  if (o.bohrung) {
    s.append(el('circle', { cx: xs, cy, r: 18, fill: '#fff', stroke: C.INK, 'stroke-width': LB.breit }));
    mittellinie(s, xs, cy - r - 14, xs, cy + r + 8);
  }
  doppel(s, xm, cy - r, xm, cy + r);
  line(s, xm, 48, xm, cy - r);
  spez(s, xm, 38, ['⌀20 ±0,1', '(GX)', ...(o.scs ? ['SCS'] : [])], { fs: 21 });
  line(s, x0, cy + r + 2, x0, 236); line(s, xs, cy + r + 2, xs, 236);
  doppel(s, x0, 230, xs, 230);
  tedMass(s, (x0 + xs) / 2, 212, '30');
  if (!o.bohrung || o.scs) line(s, xs, cy - r - 12, xs, cy + r + 12, { stroke: C.V, 'stroke-width': 3.4 });
  if (o.frage) { t(s, xs + 26, cy + 8, '?', { fill: ROT, 'font-size': 30, 'font-weight': 700 }); t(s, xm + 14, cy + 30, '?', { fill: ROT, 'font-size': 30, 'font-weight': 700 }); }
  mitte(s, 320, 284, o.unten, { fill: o.frage ? ROT : C.V, 'font-weight': 600 });
  return s;
};

/** Welle mit n Bunden: je eine eigene Hülle, oder eine gemeinsame (CT, UF). */
export const bunde = (o: { n: 2 | 3; huelle?: 'einzeln' | 'gemeinsam'; oben?: string[]; unten: string; farbe?: string }): Bild => () => {
  const s = blatt(276, 'Welle mit mehreren Bunden');
  const cy = 140, r = 52, w = 90, x0 = 70, x1 = 570, gap = (x1 - x0 - o.n * w) / (o.n - 1);
  const xs = Array.from({ length: o.n }, (_, i) => x0 + i * (w + gap)), dy = [-5, 6, -2];
  for (let i = 0; i < o.n - 1; i++) rect(s, xs[i] + w, cy - 28, gap, 56);
  xs.forEach((x, i) => rect(s, x, cy - r + dy[i], w, 2 * r));
  mittellinie(s, x0 - 18, cy, x1 + 18, cy);
  const f = o.farbe ?? C.V, huelle = (x: number, y: number, b: number, h: number) => s.append(el('rect', { x, y, width: b, height: h, fill: f, 'fill-opacity': 0.12, stroke: f, 'stroke-width': 3, 'stroke-dasharray': '10 6' }));
  if (o.huelle === 'einzeln') xs.forEach((x, i) => huelle(x - 7, cy - r + dy[i] - 3, w + 14, 2 * r + 6));
  if (o.huelle === 'gemeinsam') huelle(x0 - 7, cy - r - 5, x1 - x0 + 14, 2 * r + 11);
  if (o.oben) spez(s, 320, 40, o.oben, { fs: 21 });
  mitte(s, 320, 258, o.unten, { fill: o.huelle ? f : C.INK, 'font-weight': 600 });
  return s;
};

/** Dünnwandiges Teil: gespannt (gerade) oder frei (verzogen), mit Messpfeilen. */
export const zustand = (o: { frei: boolean; oben: string; unten: string; kraft?: boolean }): Bild => () => {
  const s = blatt(262, o.frei ? 'Dünnes Teil im freien Zustand' : 'Dünnes Teil gespannt');
  const x0 = 90, x1 = 550, y0 = 100, n = 40, d = (u: number) => (o.frei ? 26 * (1 - u * u) : 0), ob: number[][] = [], un: number[][] = [];
  for (let i = 0; i <= n; i++) { const u = -1 + (2 * i) / n; ob.push([320 + u * 230, y0 - d(u) + (o.frei ? 26 : 0)]); un.push([320 + u * 230, y0 + 26 - d(u) + (o.frei ? 26 : 0)]); }
  line(s, 40, 180, 600, 180, { 'stroke-width': 2.4 });
  s.append(el('rect', { x: 40, y: 180, width: 560, height: 16, fill: '#c9ced6' }));
  if (!o.frei) for (const x of [150, 490]) rect(s, x - 16, y0 + 26, 32, 54, '#c9ced6', 1.4);
  else for (const x of [x0 + 8, x1 - 8]) rect(s, x - 14, y0 + 52, 28, 28, '#c9ced6', 1.4);
  poly(s, [...ob, ...un.reverse()]);
  if (!o.frei) for (const x of [150, 490]) { line(s, x, y0 - 42, x, y0 - 4, { stroke: C.F, 'stroke-width': 4, 'marker-end': ref(s, 'F') }); t(s, x + 14, y0 - 20, 'Spannkraft', { fill: C.F, 'font-weight': 600 }); }
  mitte(s, 320, 32, o.oben, { 'font-weight': 700, fill: o.frei ? C.M : C.F });
  mitte(s, 320, 240, o.unten, { fill: C.INK });
  return s;
};

// ---------------------------------------------------------------- Tafeln: Was ist ein Grössenmass?

export type Mini = 'zylinder' | 'platte' | 'stufe' | 'kegel' | 'keil' | 'geraden' | 'radius';
const MINI: Record<Mini, string[]> = { zylinder: ['Zylinder', '⌀'], platte: ['Platte', 'Dicke'], stufe: ['Stufe', 'Abstand'], kegel: ['Kegel', 'Winkel'], keil: ['Keil', 'Winkel'], geraden: ['2 Geraden', 'Winkel'], radius: ['Bogen', 'Radius'] };
function mini(s: S, art: Mini, x: number, an: boolean) {
  const f = an ? C.L : C.GRAU, w = 2.4;
  if (art === 'zylinder') { rect(s, x + 14, 52, 122, 60); mittellinie(s, x + 4, 82, x + 146, 82); doppel(s, x + 50, 52, x + 50, 112, f); }
  if (art === 'platte') { rect(s, x + 14, 58, 122, 48); doppel(s, x + 50, 58, x + 50, 106, f); }
  if (art === 'stufe') { poly(s, [[x + 14, 126], [x + 14, 84], [x + 76, 84], [x + 76, 52], [x + 138, 52], [x + 138, 126]]); line(s, x + 14, 84, x + 14, 32, { stroke: f }); line(s, x + 76, 52, x + 76, 32, { stroke: f }); doppel(s, x + 14, 38, x + 76, 38, f); }
  if (art === 'kegel' || art === 'keil') {
    poly(s, [[x + 30, 44], [x + 138, 66], [x + 138, 98], [x + 30, 120]]);
    if (art === 'kegel') mittellinie(s, x + 10, 82, x + 148, 82);
    s.append(el('path', { d: `M${x + 20},42 A190,190 0 0 0 ${x + 20},122`, fill: 'none', stroke: f, 'stroke-width': w }));
  }
  if (art === 'geraden') { line(s, x + 132, 118, x + 14, 50, { 'stroke-width': LB.breit }); line(s, x + 132, 118, x + 14, 118, { 'stroke-width': LB.breit }); s.append(el('path', { d: `M${x + 62},78 A81,81 0 0 0 ${x + 51},118`, fill: 'none', stroke: f, 'stroke-width': w })); }
  if (art === 'radius') { s.append(el('path', { d: `M${x + 30},122 V42 A80,80 0 0 1 ${x + 110},122 Z`, fill: FILL, stroke: C.INK, 'stroke-width': LB.breit })); line(s, x + 30, 122, x + 87, 65, { stroke: f, 'stroke-width': 1.6, 'marker-end': ref(s, 'D') }); }
}
/** Vier kleine Elemente nebeneinander, darunter Haken oder Kreuz. zeig = so viele Urteile sind sichtbar, an = hervorgehobenes Feld. */
export const tafel = (arten: Mini[], ok: boolean[], o: { zeig?: number; an?: number; kopf?: string } = {}): Bild => () => {
  const s = blatt(222, 'Elemente vergleichen');
  if (o.kopf) mitte(s, 320, 22, o.kopf, { 'font-weight': 600 });
  arten.forEach((a, i) => {
    const x = 8 + i * 157;
    if (o.an === i) s.append(el('rect', { x: x - 2, y: 28, width: 154, height: 190, rx: 8, fill: '#fff8dc', stroke: '#e0b400', 'stroke-width': 2 }));
    mini(s, a, x, o.an === i || i < (o.zeig ?? 0));
    mitte(s, x + 75, 152, MINI[a][0], { 'font-weight': 600 });
    mitte(s, x + 75, 176, MINI[a][1], { fill: C.GRAU });
    if (i < (o.zeig ?? 0)) (ok[i] ? haken : kreuz)(s, x + 75, 200, 0.9);
  });
  return s;
};

// ---------------------------------------------------------------- Winkel

/** Winkel mit Grenzwinkeln, übertrieben (feste Zugabe, unabhängig vom Zahlenwert). st: 0 nur Nennwinkel, 1 Höchstwinkel, 2 beide. */
export const winkelGrenzen = (a: number, texte: { n: string; o: string; u: string }, st: 0 | 1 | 2): Bild => () => {
  const s = blatt(290, 'Winkel mit Grenzwinkeln'), rad = Math.PI / 180, z = 7;
  const L = Math.min(370, 122 / Math.sin((a / 2 + z / 2) * rad)), ax = 36, ay = 145;
  const P = (w: number, R = L): [number, number] => [ax + R * Math.cos(w * rad), ay - R * Math.sin(w * rad)];
  const schenkel = (w: number, f: string, g: number, da?: string) => { for (const k of [-1, 1]) { const [x, y] = P((k * w) / 2); line(s, ax, ay, x, y, { stroke: f, 'stroke-width': g, ...(da ? { 'stroke-dasharray': da } : {}) }); } };
  const [px, py] = P(a / 2);
  s.append(el('polygon', { points: `${ax},${ay} ${px},${py} ${px},${2 * ay - py}`, fill: FILL }));
  if (st > 0) schenkel(a + z, C.V, 3, '10 6');
  if (st > 1) schenkel(a - z, C.M, 3, '10 6');
  schenkel(a, C.INK, 2.4);
  const R = Math.min(110, L * 0.6), [bx, by] = P(a / 2, R);
  s.append(el('path', { d: `M${bx},${by} A${R},${R} 0 0 1 ${bx},${2 * ay - by}`, fill: 'none', stroke: C.L, 'stroke-width': 1.8, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }));
  const zeile = (y: number, k: string, w: string, f: string) => { t(s, 442, y, k, { fill: f }); t(s, 442, y + 26, w, { fill: f, 'font-weight': 700, 'font-size': 22 }); };
  if (st > 0) zeile(46, 'Höchstwinkel', texte.o, C.V);
  zeile(128, 'Nennwinkel', texte.n, C.INK);
  if (st > 1) zeile(210, 'Mindestwinkel', texte.u, C.M);
  return s;
};

/** Reale Linie (wellig, übertrieben) und zugeordnete Gerade: C = Minimax, G = kleinste Abweichungsquadrate. */
export const ausgleich = (art: '' | 'C' | 'G' | 'CG', o: { unten: string }): Bild => () => {
  const s = blatt(270, 'Gerade an reale Linie anlegen');
  const ys = [8, -10, 4, -14, 10, 16, -6, 2, 12, 46, 6, -8], X = (i: number) => 50 + i * 49, cy = 120, n = ys.length;
  const real = ys.map((y, i) => [X(i), cy - y]);
  s.append(el('polyline', { points: real.map((q) => q.join(',')).join(' '), fill: 'none', stroke: C.INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }));
  const xm = (n - 1) / 2, ym = ys.reduce((a, b) => a + b, 0) / n;
  const kG = ys.reduce((a, y, i) => a + (i - xm) * (y - ym), 0) / ys.reduce((a, _, i) => a + (i - xm) ** 2, 0);
  let kC = 0, best = 1e9;
  for (let k = -8; k <= 8; k += 0.01) { const d = ys.map((y, i) => y - k * i), w = Math.max(...d) - Math.min(...d); if (w < best) { best = w; kC = k; } }
  const dC = ys.map((y, i) => y - kC * i), o1 = Math.max(...dC), u1 = Math.min(...dC);
  const gerade = (k: number, b: number, a: A) => line(s, X(-0.4), cy - (b - 0.4 * k), X(n - 0.6), cy - (b + (n - 0.6) * k), a);
  if (art.includes('G')) {
    if (art === 'G') ys.forEach((y, i) => line(s, X(i), cy - y, X(i), cy - (ym + kG * (i - xm)), { stroke: C.R, 'stroke-width': 3 }));
    gerade(kG, ym - kG * xm, { stroke: C.R, 'stroke-width': 3.2 });
  }
  if (art.includes('C')) {
    if (art === 'C') { gerade(kC, o1, { stroke: C.F, 'stroke-dasharray': '7 5', 'stroke-width': 1.8 }); gerade(kC, u1, { stroke: C.F, 'stroke-dasharray': '7 5', 'stroke-width': 1.8 }); }
    gerade(kC, (o1 + u1) / 2, { stroke: C.F, 'stroke-width': 3.2 });
  }
  real.forEach(([x, y]) => s.append(el('circle', { cx: x, cy: y, r: 5, fill: C.L })));
  if (art === 'CG') { t(s, 60, 214, 'G: Quadrate', { fill: C.R, 'font-weight': 700 }); t(s, 360, 214, 'C: Minimax', { fill: C.F, 'font-weight': 700 }); }
  mitte(s, 320, 252, o.unten, { fill: C.INK, 'font-weight': 600 });
  return s;
};

/** Kegel oder Keil mit Stirnansicht. L = zwei Linien in einem Schnitt, G = ganzes Element. */
export const lokalGlobal = (art: 'L' | 'G', teil: 'kegel' | 'keil', unten: string): Bild => () => {
  const s = blatt(284, 'Örtliches und globales Winkelmass');
  const xa = 60, xb = 330, cy = 130, R = 84, r = 40, ex = 490;
  const kegel = [[xa, cy - R], [xb, cy - r], [xb, cy + r], [xa, cy + R]];
  poly(s, kegel, art === 'G' ? '#f8d9bd' : FILL);
  if (teil === 'kegel') {
    s.append(el('circle', { cx: ex, cy, r: R, fill: art === 'G' ? '#f8d9bd' : FILL, stroke: C.INK, 'stroke-width': LB.breit }), el('circle', { cx: ex, cy, r, fill: '#fff', stroke: C.INK, 'stroke-width': LB.breit }));
    mittellinie(s, xa - 16, cy, xb + 16, cy); mittellinie(s, ex - R - 14, cy, ex + R + 14, cy); mittellinie(s, ex, cy - R - 14, ex, cy + R + 14);
  } else {
    rect(s, ex - 60, cy - R, 120, 2 * R, art === 'G' ? '#f8d9bd' : FILL);
    for (const y of [cy - r, cy + r]) line(s, ex - 60, y, ex + 60, y, { 'stroke-width': LB.breit });
  }
  if (art === 'L') {
    for (const k of [-1, 1]) line(s, xa, cy + k * R, xb, cy + k * r, { stroke: C.V, 'stroke-width': 5 });
    const x = teil === 'kegel' ? ex : ex - 14;
    for (const k of [-1, 1]) line(s, x, cy + k * r, x, cy + k * R, { stroke: C.V, 'stroke-width': 5 });
  }
  mitte(s, 320, 268, unten, { fill: C.V, 'font-weight': 600 });
  return s;
};

/** Kegel mit Stirnansicht: Teilbereich mit Winkelabstand (Sektor um die Achse), Mitte bei den Winkeln `lagen`. */
export const sektor = (w: number, lagen: number[], unten: string, o: { mass?: boolean; spitze?: string } = {}): Bild => () => {
  const s = blatt(300, 'Kegel mit Teilbereich');
  const xa = 60, xb = 320, cy = 140, R = 96, r = 40, ex = 480, rad = Math.PI / 180;
  poly(s, [[xa, cy - R], [xb, cy - r], [xb, cy + r], [xa, cy + R]]);
  s.append(el('circle', { cx: ex, cy, r: R, fill: FILL, stroke: C.INK, 'stroke-width': LB.breit }));
  for (const m of lagen) {
    const P = (a: number, q: number) => `${(ex + q * Math.cos(a * rad)).toFixed(1)},${(cy - q * Math.sin(a * rad)).toFixed(1)}`;
    s.append(el('path', { d: `M${P(m - w / 2, r)} L${P(m - w / 2, R)} A${R},${R} 0 0 0 ${P(m + w / 2, R)} L${P(m + w / 2, r)} A${r},${r} 0 0 1 ${P(m - w / 2, r)} Z`, fill: C.V, 'fill-opacity': 0.35, stroke: C.V, 'stroke-width': 2.6 }));
    if (o.mass) mitte(s, ex + (R + 26) * Math.cos(m * rad) + 8, cy - (R + 14) * Math.sin(m * rad), `${w}°`, { fill: C.V, 'font-weight': 700 });
    // gleicher Bereich in der Seitenansicht (nur Lage oben: von vorne sichtbar)
    if (m === 90) { const k = Math.cos((w / 2) * rad); poly(s, [[xa, cy - R], [xb, cy - r], [xb, cy - r * k], [xa, cy - R * k]], 'rgba(194,65,12,.4)', 1.2); }
  }
  s.append(el('circle', { cx: ex, cy, r, fill: '#fff', stroke: C.INK, 'stroke-width': LB.breit }));
  mittellinie(s, xa - 16, cy, xb + 16, cy); mittellinie(s, ex - R - 14, cy, ex + R + 14, cy); mittellinie(s, ex, cy - R - 14, ex, cy + R + 14);
  if (o.spitze) mitte(s, 190, cy + 8, o.spitze, hof({ fill: C.L, 'font-weight': 700 }));
  mitte(s, 320, 284, unten, { fill: lagen.length ? C.V : C.INK, 'font-weight': 600 });
  return s;
};

// ---------------------------------------------------------------- Abstände, Bohrung, Radius am realen Teil

/** Stufe mit Bezug A, theoretisch genauem Mass und Zone aus zwei parallelen Ebenen. */
export const stufeZone = (N: string, st: 1 | 2 | 3, unten: string): Bild => () => {
  const s = blatt(290, 'Stufe mit Bezug und Toleranzzone');
  poly(s, [[130, 150], [330, 150], [330, 86], [540, 86], [540, 226], [130, 226]]);
  bezug(s, 130, 190, 'A', 'left', 14);
  line(s, 130, 150, 130, 40, { stroke: C.R, 'stroke-width': 2, 'stroke-dasharray': '10 5' });
  if (st > 1) { line(s, 330, 86, 330, 40); doppel(s, 130, 48, 330, 48); tedMass(s, 230, 30, N); }
  if (st > 2) {
    s.append(el('rect', { x: 318, y: 74, width: 24, height: 88, fill: C.M, 'fill-opacity': 0.35, stroke: C.M, 'stroke-width': 2 }));
    t(s, 352, 60, 'Toleranzzone', { fill: C.M, 'font-weight': 600 });
  }
  mitte(s, 320, 272, unten, { fill: C.INK, 'font-weight': 600 });
  return s;
};

/** Platte mit schiefer Kante: Abstand der Bohrung an zwei Stellen gemessen, oder exakte Lage mit Zone. */
export const lochReal = (art: 'schief' | 'zone', unten: string): Bild => () => {
  const zone = art === 'zone', s = blatt(zone ? 330 : 310, 'Reale Platte, übertrieben');
  poly(s, zone ? [[170, 40], [520, 40], [520, 240], [170, 240]] : [[200, 40], [520, 40], [520, 240], [160, 240]]);
  const cx = 350, cy = 140;
  s.append(el('circle', { cx, cy, r: 34, fill: '#fff', stroke: C.INK, 'stroke-width': LB.breit }));
  if (zone) {
    bezug(s, 440, 240, 'A', 'down', 8); bezug(s, 170, 80, 'B', 'left', 10);
    line(s, 170, cy, cx, cy, { stroke: C.R, 'stroke-dasharray': '10 5', 'stroke-width': 1.6 }); line(s, cx, cy, cx, 240, { stroke: C.R, 'stroke-dasharray': '10 5', 'stroke-width': 1.6 });
    s.append(el('circle', { cx, cy, r: 13, fill: C.M, 'fill-opacity': 0.4, stroke: C.M, 'stroke-width': 2 }), el('circle', { cx: cx + 5, cy: cy - 6, r: 4, fill: C.V }));
    t(s, 398, 122, 'Zone für', { fill: C.M, 'font-weight': 600 }); t(s, 398, 146, 'die Achse', { fill: C.M, 'font-weight': 600 });
  } else {
    mittellinie(s, cx - 50, cy, cx + 50, cy); mittellinie(s, cx, cy - 116, cx, cy + 116);
    const xK = (y: number) => 200 - (40 * (y - 40)) / 200;
    for (const [y, n] of [[76, 'a'], [222, 'b']] as [number, string][]) { doppel(s, xK(y), y, cx, y, C.V); mitte(s, 262, y - 8, n, hof({ fill: C.V, 'font-weight': 700, 'font-size': 22 })); }
  }
  mitte(s, 320, zone ? 318 : 298, unten, { fill: zone ? C.INK : C.V, 'font-weight': 600 });
  return s;
};

/** Realer Bogen (wellig) mit zwei möglichen Kreisen, oder mit Zone des Flächenprofils (± halbe Breite). */
export const bogenReal = (art: 'offen' | 'zone', unten: string, o: { aussen?: string; innen?: string } = {}): Bild => () => {
  const s = blatt(300, 'Realer Bogen, übertrieben');
  const ox = 150, oy = 254, R = 190, P = (a: number, q: number) => [ox + q * Math.cos(a), oy - q * Math.sin(a)];
  const bogen = (q: number, a: A, x = ox, y = oy) => s.append(el('path', { d: `M${x},${y - q} A${q},${q} 0 0 1 ${x + q},${y}`, fill: 'none', ...a }));
  const pts: number[][] = [];
  for (let i = 0; i <= 40; i++) { const a = (i / 40) * (Math.PI / 2); pts.push(P(a, R + 9 * Math.sin(4 * a + 0.4) - 3)); }
  poly(s, [[ox, oy], ...pts]);
  if (art === 'zone') {
    for (const q of [R - 14, R + 14]) bogen(q, { stroke: C.M, 'stroke-width': 2.6, 'stroke-dasharray': '9 5' });
    bogen(R, { stroke: C.M, 'stroke-width': 28, opacity: 0.22 });
    bogen(R, { stroke: C.R, 'stroke-width': 1.8, 'stroke-dasharray': '12 4 3 4' });
    t(s, 356, 92, 'Zone, grün', { fill: C.M, 'font-weight': 600 }); t(s, 356, 120, o.aussen ?? '', { fill: C.M }); t(s, 356, 146, o.innen ?? '', { fill: C.M });
  } else {
    bogen(R + 7, { stroke: C.V, 'stroke-width': 2.6, 'stroke-dasharray': '9 5' }); bogen(R - 12, { stroke: C.F, 'stroke-width': 2.6, 'stroke-dasharray': '9 5' });
    t(s, 356, 92, 'aussen angelegt', { fill: C.V, 'font-weight': 600 }); t(s, 356, 120, 'innen angelegt', { fill: C.F, 'font-weight': 600 });
  }
  mitte(s, 320, 290, unten, { 'font-weight': 600 });
  return s;
};
