// Bilder nur für die Bild-Erklärung: Toleranzfelder bauen sich an der Nulllinie auf (Nennmass → Bohrung → Welle → Abstände).
// Farben der Felder wie in bilder.ts. Abstände (Spiel, Übermass, Toleranz) als Masspfeile. Darstellung nach NA S. 98–100 / TB S. 104–113.
import { C, blatt, el, ref, txt } from '../../../core/draw/svg';
import { dazu, type Bild } from '../../../core/schritte';
import { FELD_B, FELD_W } from './bilder';

type S = SVGSVGElement;
export type Paar = [number, number]; // [unteres, oberes] Abmass

/** Zahl mit Vorzeichen («+21», «−7», «0»), dez = Nachkommastellen. */
export const vz = (x: number, dez = 0) => (Math.abs(x) < 1e-9 ? '0' : (x > 0 ? '+' : '−') + Math.abs(x).toFixed(dez).replace('.', ','));
/** Zahl ohne Pluszeichen, mit echtem Minus. */
export const z0 = (x: number, dez = 0) => (x < -1e-9 ? '−' : '') + Math.abs(x).toFixed(dez).replace('.', ',');

export type Feld = { n: string; lo: number; hi: number; art: 'B' | 'W'; /** Beschriftung der Ober- und Unterkante, '' = keine */ o?: string; u?: string; matt?: boolean };
/** Abstand zwischen zwei Höhen (Spiel, Übermass). zeig = false: Platz bleibt frei. */
export type Abstand = { von: number; bis: number; t: string[]; farbe: string; zeig?: boolean };
export type Plan = {
  N: string; felder: Feld[]; sicht?: number; ein?: 'µm' | 'mm'; ab?: Abstand[]; T?: string;
  /** Istmass als Linie, nur mit einem Feld */ ist?: { v: number; t: string; farbe?: string }[];
  titel?: string;
};
const PLOT = 230, OBEN = 62;

const linie = (s: S, x1: number, y1: number, x2: number, y2: number, w = 1.1, farbe: string = C.INK, o: Record<string, string | number> = {}) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: farbe, 'stroke-width': w, ...o }));
const HOF = { stroke: '#fff', 'stroke-width': 6, 'paint-order': 'stroke', 'stroke-linejoin': 'round' };

/** Masspfeil senkrecht. Bei Platzmangel zeigen die Pfeile von aussen (NA S. 59, Fig. 59/2). */
function senk(s: S, x: number, ya: number, yb: number) {
  const o = Math.min(ya, yb), u = Math.max(ya, yb), D = ref(s, 'D');
  if (u - o >= 26) linie(s, x, o, x, u, 1.1, C.INK, { 'marker-start': D, 'marker-end': D });
  else {
    linie(s, x, o - 22, x, o, 1.1, C.INK, { 'marker-end': D });
    linie(s, x, u + 22, x, u, 1.1, C.INK, { 'marker-end': D });
    if (u > o) linie(s, x, o, x, u);
  }
}

/** Toleranzfelder an der Nulllinie. Der Massstab bleibt gleich, auch wenn erst `sicht` Felder gezeigt werden. */
export function plan(p: Plan): S {
  const alle = [0, ...p.felder.flatMap((f) => [f.lo, f.hi]), ...(p.ist ?? []).map((i) => i.v)];
  const max = Math.max(...alle), min = Math.min(...alle), k = PLOT / Math.max(max - min, 1e-6);
  const y = (v: number) => OBEN + (max - v) * k;
  const h = OBEN + PLOT + 40, einzeln = p.felder.length === 1;
  const s = blatt(h, p.titel ?? 'Toleranzfelder an der Nulllinie');
  // unsichtbarer Rahmen: Der Ausschnitt bleibt in allen Schritten gleich
  s.append(el('rect', { x: 8, y: 6, width: 624, height: h - 10, fill: 'transparent' }));
  txt(s, 10, 26, `Abmasse in ${p.ein ?? 'µm'}`, { 'font-size': 19, fill: C.GRAU });
  const fx = einzeln ? [116] : [98, 292], bw = einzeln ? 110 : 82;
  const ab = p.ab ?? [];
  const lang = ab.length > 1 && Math.abs(ab[1].von - ab[1].bis) > Math.abs(ab[0].von - ab[0].bis) ? 1 : 0;
  const ax = (i: number) => (ab.length > 1 && i === lang ? 480 : 520);
  // Masshilfslinien zu den Abständen hinter den Feldern
  ab.forEach((a, i) => {
    if (a.zeig === false) return;
    for (const v of [a.von, a.bis]) {
      const j = p.felder.findIndex((f) => Math.abs(f.lo - v) < 1e-9 || Math.abs(f.hi - v) < 1e-9);
      linie(s, fx[Math.max(j, 0)] + bw, y(v), ax(i) + 7, y(v));
    }
  });
  linie(s, 10, y(0), einzeln ? 620 : 632, y(0), 2.6);
  txt(s, 10, y(0) - 8, 'Nulllinie', { 'font-size': 19, fill: C.GRAU });
  txt(s, 10, y(0) + 24, p.N, { 'font-size': 20, fill: C.L, 'font-weight': 600 });
  p.felder.slice(0, p.sicht ?? p.felder.length).forEach((f, i) => {
    const x = fx[i], yh = y(f.hi), yl = y(f.lo);
    s.append(el('rect', { x, y: yh, width: bw, height: Math.max(3, yl - yh), fill: f.art === 'B' ? FELD_B : FELD_W, stroke: C.INK, 'stroke-width': 1.6 }));
    if (yl - yh >= 22) txt(s, x + bw / 2, p.ist ? yl - 8 : (yh + yl) / 2 + 7, f.n, { 'font-size': einzeln ? 22 : 19, 'text-anchor': 'middle', 'font-weight': 600 });
    const oo = f.o ?? `${f.art === 'B' ? 'ES' : 'es'} = ${vz(f.hi)}`, uu = f.u ?? `${f.art === 'B' ? 'EI' : 'ei'} = ${vz(f.lo)}`;
    const xt = x + bw + 8;
    if (einzeln) for (const v of [f.hi, f.lo]) linie(s, x + bw, y(v), p.T !== undefined ? 582 : 400, y(v));
    // Liegt das Istmass knapp ausserhalb, rückt die Beschriftung auf die Innenseite der Kante
    const nah = (a: number, b: number) => (p.ist ?? []).some((q) => y(q.v) > a && y(q.v) < b), fs = einzeln ? 21 : 20;
    if (oo) txt(s, xt, nah(yh - 26, yh - 1) ? yh + 20 : yh - 6, oo, { 'font-size': fs, fill: C.L, ...HOF });
    if (uu) txt(s, xt, nah(yl + 1, yl + 26) ? yl - 6 : yl + 21, uu, { 'font-size': fs, fill: C.L, ...HOF });
    if (einzeln && p.T !== undefined) {
      senk(s, 575, yh, yl);
      const ym = (yh + yl) / 2;
      txt(s, 566, (Math.abs(ym - y(0)) < 14 ? ym - 24 : ym) + 7, p.T, { 'font-size': 21, 'text-anchor': 'end', fill: C.M, 'font-weight': 600, ...HOF });
    }
  });
  (p.ist ?? []).forEach((i) => {
    const fa = i.farbe ?? C.F;
    linie(s, fx[0] - 12, y(i.v), 438, y(i.v), 3, fa);
    txt(s, 446, y(i.v) + 7, i.t, { 'font-size': 21, fill: fa, 'font-weight': 700, ...HOF });
  });
  ab.forEach((a, i) => {
    if (a.zeig === false) return;
    const x = ax(i), ya = y(a.von), yb = y(a.bis), m = (ya + yb) / 2;
    senk(s, x, ya, yb);
    const st = { fill: a.farbe, 'font-weight': 600, ...HOF };
    if (x === 480) txt(s, 0, 0, a.t.join(' ').replace('- ', ''), { 'font-size': 18, 'text-anchor': 'middle', transform: `translate(500 ${m}) rotate(-90)`, ...st });
    else a.t.forEach((t, j) => txt(s, 534, m + 7 + (j - (a.t.length - 1) / 2) * 22, t, { 'font-size': 19, ...st }));
  });
  return s;
}

/** Name des Abstands je nach Vorzeichen: gross = ES − ei, klein = EI − es. */
export const NAME = (v: number, gross: boolean) => (gross ? (v >= 0 ? 'Höchstspiel' : 'Mindestübermass') : v >= 0 ? 'Mindestspiel' : 'Höchstübermass');
const TEIL = (v: number, gross: boolean) => (gross ? (v >= 0 ? ['Höchst-', 'spiel'] : ['Mindest-', 'übermass']) : v >= 0 ? ['Mindest-', 'spiel'] : ['Höchst-', 'übermass']);

/** Passung Schritt für Schritt: nur Nulllinie (0), Bohrung (1), Bohrung und Welle (2). g/k = Abstand ES−ei / EI−es: 0 weg, 1 Name, 2 mit Wert. */
export type PasStand = { sicht?: number; g?: 0 | 1 | 2; k?: 0 | 1 | 2 };
export type Pas = { N: string; bn: string; B: Paar; wn: string; W: Paar; ein?: 'µm' | 'mm'; dez?: number; bl?: [string, string]; wl?: [string, string] };
export const passung = (q: Pas) => (st: PasStand = {}): Bild => () => {
  const d = q.dez ?? 0, G = q.B[1] - q.W[0], K = q.B[0] - q.W[1];
  const ab = (v: number, von: number, bis: number, gross: boolean, zeig: number): Abstand => ({
    von, bis, farbe: v >= 0 ? C.M : C.F, zeig: zeig > 0, t: [...TEIL(v, gross), ...(zeig > 1 ? [`${z0(v, d)} ${q.ein ?? 'µm'}`] : [])],
  });
  return plan({
    N: q.N, ein: q.ein, sicht: st.sicht ?? 2,
    felder: [
      { n: q.bn, lo: q.B[0], hi: q.B[1], art: 'B', o: q.bl?.[0] ?? `ES = ${vz(q.B[1], d)}`, u: q.bl?.[1] ?? `EI = ${vz(q.B[0], d)}` },
      { n: q.wn, lo: q.W[0], hi: q.W[1], art: 'W', o: q.wl?.[0] ?? `es = ${vz(q.W[1], d)}`, u: q.wl?.[1] ?? `ei = ${vz(q.W[0], d)}` },
    ],
    ab: [ab(G, q.B[1], q.W[0], true, st.g ?? 0), ab(K, q.B[0], q.W[1], false, st.k ?? 0)],
  });
};

/** Zelle oder Zeile einer Tabelle (bilder.ts tabelle) gelb hervorheben. c = undefined: ganze Zeile. Kopf = Zeile 0. */
export const zelle = (b: Bild, breiten: number[], ...z: [r: number, c?: number][]): Bild => dazu(b, (s) => {
  const x0 = Math.max(10, (640 - breiten.reduce((a, w) => a + w, 0)) / 2);
  for (const [r, c] of z) {
    const x = c === undefined ? x0 : x0 + breiten.slice(0, c).reduce((a, w) => a + w, 0);
    const w = c === undefined ? breiten.reduce((a, v) => a + v, 0) : breiten[c];
    s.append(el('rect', { x, y: 20 + r * 34, width: w, height: 34, fill: '#ffe98a', style: 'mix-blend-mode:multiply', stroke: '#e0b400', 'stroke-width': 2.5 }));
  }
});

/** Haken (gut) oder Kreuz (falsch) an einer Stelle. */
export const marke = (s: S, x: number, y: number, gut: boolean, r = 11) => s.append(el('path', {
  d: gut ? `M${x - r},${y} L${x - r * 0.3},${y + r * 0.7} L${x + r},${y - r * 0.8}` : `M${x - r},${y - r} L${x + r},${y + r} M${x + r},${y - r} L${x - r},${y + r}`,
  fill: 'none', stroke: gut ? C.M : '#d32f2f', 'stroke-width': 4, 'stroke-linecap': 'round',
}));

/** Gelber Ring um eine Stelle: «hierhin schauen». */
export const ring = (b: Bild, x: number, y: number, rx = 24, ry = rx): Bild => dazu(b, (s) => s.append(el('ellipse', { cx: x, cy: y, rx, ry, fill: 'none', stroke: '#e0b400', 'stroke-width': 4 })));
