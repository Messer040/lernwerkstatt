// Bilder zu «Verluste in der Leitung», «Akku und Ladung», Taktung und Kleinwasserkraft. Eigene Motive.
// Referenz im Bildkatalog: K0692 (Entladestrom als Treppe), K0702 (getakteter Strom), K0693 (Entladekennlinie), K0491 (Fallhöhe).
import { C, blatt, el, line, ref, txt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';

type A = Record<string, string | number>;
const D: A = { 'stroke-width': 2 };
const FS = 21;
const mitte: A = { 'text-anchor': 'middle' };
const ende: A = { 'text-anchor': 'end' };
const T = (s: SVGSVGElement, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'font-size': FS, ...o });
const fett = (farbe: string): A => ({ fill: farbe, 'font-weight': 600 });

/** Weisser Rand um Text im Diagramm: Gitter- und Hilfslinien laufen sonst durch die Schrift. */
const HOF: A = { 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 6, 'stroke-linejoin': 'round' };

export interface DiagrammO {
  titel: string;
  /** Achsen: [von, bis, Gitterabstand, jede wievielte Gitterlinie beschriftet (Standard 1)] */
  x: [number, number, number, number?];
  y: [number, number, number, number?];
  xn: string;
  yn: string;
  /** Kurven als Punktlisten in Achsenwerten */
  kurven: { pts: [number, number][]; farbe?: string; name?: string; nx?: number; ny?: number }[];
  /** Fläche unter der ersten Kurve füllen */
  fuell?: boolean;
  /** Messpunkte mit Name und Lage der Beschriftung */
  punkte?: { x: number; y: number; n?: string; lot?: boolean; links?: boolean }[];
  h?: number;
}
/** Diagramm mit Gitter und Zahlen an den Achsen, massstäblich zum Ablesen. */
export function diagramm(o: DiagrammO) {
  const H = o.h ?? 390, s = blatt(H, o.titel);
  const X0 = 84, XE = 600, YA = 58, YE = H - 72;
  const X = (v: number) => X0 + ((v - o.x[0]) / (o.x[1] - o.x[0])) * (XE - X0);
  const Y = (v: number) => YE - ((v - o.y[0]) / (o.y[1] - o.y[0])) * (YE - YA);
  const k1 = o.kurven[0];
  if (o.fuell && k1) {
    const p = k1.pts;
    s.append(el('path', { d: `M${X(p[0][0])},${YE}` + p.map(([a, b]) => `L${X(a)},${Y(b)}`).join('') + `L${X(p[p.length - 1][0])},${YE}Z`, fill: '#fbd9c5' }));
  }
  const nx = Math.round((o.x[1] - o.x[0]) / o.x[2]), ny = Math.round((o.y[1] - o.y[0]) / o.y[2]);
  for (let i = 0; i <= nx; i++) {
    const v = +(o.x[0] + i * o.x[2]).toFixed(6);
    line(s, X(v), YA, X(v), YE, { stroke: '#c9d0d8' });
    if (i % (o.x[3] ?? 1) === 0) T(s, X(v), YE + 26, fmt(v), mitte);
  }
  for (let i = 0; i <= ny; i++) {
    const v = +(o.y[0] + i * o.y[2]).toFixed(6);
    line(s, X0, Y(v), XE, Y(v), { stroke: '#c9d0d8' });
    if (i % (o.y[3] ?? 1) === 0) T(s, X0 - 10, Y(v) + 7, fmt(v), ende);
  }
  line(s, X0, YE, XE + 26, YE, { ...D, 'marker-end': ref(s, 'D') });
  line(s, X0, YE, X0, YA - 26, { ...D, 'marker-end': ref(s, 'D') });
  T(s, X0 + 12, YA - 18, o.yn, { 'font-weight': 600 });
  T(s, XE + 20, YE + 58, o.xn, { ...ende, 'font-weight': 600 });
  for (const p of o.punkte ?? []) if (p.lot) {
    line(s, X(p.x), Y(p.y), X(p.x), YE, { stroke: C.GRAU, 'stroke-dasharray': '7 5' });
    line(s, X(p.x), Y(p.y), X0, Y(p.y), { stroke: C.GRAU, 'stroke-dasharray': '7 5' });
  }
  for (const k of o.kurven) {
    s.append(el('path', { d: k.pts.map(([a, b], i) => `${i ? 'L' : 'M'}${X(a).toFixed(1)},${Y(b).toFixed(1)}`).join(''), fill: 'none', stroke: k.farbe ?? C.M, 'stroke-width': 3, 'stroke-linejoin': 'round' }));
    if (k.name) T(s, X(k.nx!), Y(k.ny!) - 8, k.name, { ...HOF, ...fett(k.farbe ?? C.M) });
  }
  for (const p of o.punkte ?? []) {
    s.append(el('circle', { cx: X(p.x), cy: Y(p.y), r: 6, fill: '#fff', stroke: C.INK, 'stroke-width': 2.5 }));
    if (p.n) T(s, X(p.x) + (p.links ? -12 : 12), Y(p.y) - 11, p.n, { ...HOF, 'font-weight': 600, ...(p.links ? ende : {}) });
  }
  return s;
}

/** Treppe aus [Ende, Höhe]-Stufen ab 0. Am Schluss zurück auf null. */
export const treppe = (st: readonly (readonly [number, number])[]): [number, number][] => {
  const r: [number, number][] = [];
  let a = 0;
  for (const [e, h] of st) { r.push([a, h], [e, h]); a = e; }
  r.push([a, 0]);
  return r;
};

/** Kleinwasserkraft: Bachfassung oben, Druckleitung am Hang, Maschinenhaus mit Turbine und Generator, Leitung zur Hütte. */
export function alpstrom(o: { h: string; V: string; eta: string; U: string; P?: string }) {
  const s = blatt(360, 'Kleinwasserkraftwerk einer Alp');
  s.append(el('path', { d: 'M0,360V84H150L200,110L390,286H640V360Z', fill: '#dfe6d5', stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('path', { d: 'M0,84H128V112H20Q8,100 0,100Z', fill: '#bfe0f5', stroke: C.STAHLRAND, 'stroke-width': 2 }));
  line(s, 120, 104, 192, 104, { stroke: C.STAHLRAND, 'stroke-width': 12 });
  s.append(el('path', { d: 'M150,104H192L384,272H424', fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 14, 'stroke-linejoin': 'round' }));
  s.append(el('path', { d: 'M120,104H192L384,272H424', fill: 'none', stroke: '#bfe0f5', 'stroke-width': 8, 'stroke-linejoin': 'round' }));
  s.append(el('path', { d: 'M416,286V214L476,180L536,214V286Z', fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('circle', { cx: 446, cy: 262, r: 17, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  T(s, 446, 269, 'T', { ...mitte, 'font-weight': 600 });
  line(s, 463, 262, 489, 262, { 'stroke-width': 4 });
  s.append(el('circle', { cx: 506, cy: 262, r: 17, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  T(s, 506, 269, 'G', { ...mitte, 'font-weight': 600 });
  line(s, 536, 240, 632, 240, { stroke: C.M, 'stroke-width': 3, 'marker-end': ref(s, 'M') });
  T(s, 548, 226, o.U, fett(C.L));
  if (o.P) T(s, 548, 272, o.P, fett(C.V));
  // Fallhöhe zwischen Wasserspiegel und Turbine
  line(s, 130, 84, 300, 84, { stroke: C.L }); line(s, 262, 262, 372, 262, { stroke: C.L, 'stroke-dasharray': '6 4' });
  line(s, 284, 84, 284, 262, { stroke: C.L, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  T(s, 296, 130, o.h, fett(C.L));
  T(s, 10, 66, o.V);
  T(s, 476, 322, o.eta, mitte);
  T(s, 476, 346, 'Turbine und Generator', { ...mitte, fill: C.GRAU });
  return s;
}

/** Zwei gleiche Batterien: A) parallel, B) in Reihe. */
export function batterien(o: { Q: string; U: string }) {
  const s = blatt(330, 'Zwei Batterien, Schaltung A und Schaltung B');
  const bat = (x: number, y: number) => {
    s.append(el('rect', { x, y, width: 100, height: 72, rx: 4, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
    s.append(el('rect', { x: x + 14, y: y - 10, width: 16, height: 10, fill: C.INK }), el('rect', { x: x + 70, y: y - 10, width: 16, height: 10, fill: C.INK }));
    T(s, x + 22, y + 24, '+', { ...mitte, 'font-weight': 600 }); T(s, x + 78, y + 24, '−', { ...mitte, 'font-weight': 600 });
    T(s, x + 50, y + 58, o.Q, mitte);
  };
  const kl = (x: number, y: number, t: string) => { s.append(el('circle', { cx: x, cy: y, r: 6, fill: '#fff', stroke: C.INK, 'stroke-width': 2 })); T(s, x, y - 14, t, { ...mitte, 'font-weight': 600 }); };
  const pt = (x: number, y: number) => s.append(el('circle', { cx: x, cy: y, r: 4.5, fill: C.INK }));
  // A: Plus an Plus, Minus an Minus
  bat(40, 190); bat(170, 190);
  s.append(el('path', { d: 'M62,180V76M62,110H192V180M118,180V150H248V76M248,150V180', fill: 'none', stroke: C.INK, 'stroke-width': 2 }));
  pt(62, 110); pt(248, 150);
  kl(62, 70, '+'); kl(248, 70, '−');
  T(s, 155, 304, 'A', { ...mitte, 'font-weight': 700 });
  // B: Minus der ersten an Plus der zweiten
  bat(350, 190); bat(500, 190);
  s.append(el('path', { d: 'M372,180V76M428,180V150H522V180M578,180V76', fill: 'none', stroke: C.INK, 'stroke-width': 2 }));
  kl(372, 70, '+'); kl(578, 70, '−');
  T(s, 475, 304, 'B', { ...mitte, 'font-weight': 700 });
  T(s, 320, 26, `jede Batterie: ${o.U}`, { ...mitte, ...fett(C.L) });
  return s;
}

/** Quelle – zwei Leiter mit Widerstand – Gerät (Lösungsbild zum Leitungsverlust). */
export function zuleitung(o: { U: string; I: string; R: string; RG: string; geraet: string; Pv?: string }) {
  const s = blatt(300, 'Gerät an einer langen Leitung');
  const XL = 90, XR = 470, YT = 90, YB = 240, YM = 165;
  line(s, XL, YT, XR, YT, D); line(s, XL, YB, XR, YB, D); line(s, XL, YT, XL, YB, D); line(s, XR, YT, XR, YB, D);
  s.append(el('circle', { cx: XL, cy: YM, r: 30, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('path', { d: `M${XL - 16},${YM} q8,-15 16,0 t16,0`, fill: 'none', stroke: C.INK, 'stroke-width': 2.4 }));
  T(s, XL + 42, YM + 7, o.U, fett(C.L));
  s.append(el('rect', { x: 260, y: YT - 14, width: 84, height: 28, rx: 2, fill: '#fde3cf', stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('rect', { x: 260, y: YB - 14, width: 84, height: 28, rx: 2, fill: '#fde3cf', stroke: C.INK, 'stroke-width': 2 }));
  T(s, 326, YM - 6, `beide Leiter: ${o.R}`, mitte);
  if (o.Pv) T(s, 326, YM + 22, o.Pv, { ...mitte, ...fett(C.V) });
  T(s, 302, YT - 28, 'Hinleiter', { ...mitte, fill: C.GRAU }); T(s, 302, YB + 42, 'Rückleiter', { ...mitte, fill: C.GRAU });
  line(s, 120, YT - 16, 210, YT - 16, { stroke: C.M, 'stroke-width': 3, 'marker-end': ref(s, 'M') });
  T(s, 120, YT - 30, o.I, fett(C.M));
  s.append(el('rect', { x: XR - 18, y: YM - 42, width: 36, height: 84, rx: 2, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  T(s, XR + 28, YM - 6, o.geraet); T(s, XR + 28, YM + 22, o.RG);
  return s;
}
