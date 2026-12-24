// Bilder zum Kapitel «Relais- und Schützsteuerungen»: Funktionsdiagramm, Hauptstromkreis, Wendeschaltung, Bedienstellen.
// Referenz: Automatiker-Lehrgang s091-3, s091-4 (Diagramm), s096-1 (Hauptstromkreis), s086-1 (Bedienstellen). Eigene Darstellung.
import { C, blatt, el, line, ref, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
type A = Record<string, string | number>;
const FS = 18, FETT = { 'font-weight': 600 }, MITTE = { 'text-anchor': 'middle' }, ENDE = { 'text-anchor': 'end' };
const T = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'font-size': FS, ...o });
const L = (s: S, x1: number, y1: number, x2: number, y2: number, o: A = {}) => line(s, x1, y1, x2, y2, { 'stroke-width': 2, ...o });
const P = (s: S, d: string, o: A = {}) => s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': 2, 'stroke-linejoin': 'round', ...o }));
const R = (s: S, x: number, y: number, w: number, h: number, o: A = {}) => s.append(el('rect', { x, y, width: w, height: h, fill: '#fff', stroke: C.INK, 'stroke-width': 2, ...o }));
const K = (s: S, cx: number, cy: number, r: number, fill = '#fff', o: A = {}) => s.append(el('circle', { cx, cy, r, fill, stroke: C.INK, 'stroke-width': 2, ...o }));
const punkt = (s: S, x: number, y: number) => K(s, x, y, 4, C.INK);

// ---------- Funktionsdiagramm ----------
export interface Band { n: string; an?: [number, number][]; frage?: boolean }
export interface Dia { titel: string; max: number; baender: Band[]; skala?: number; zeit?: { t1: number; t2: number; band: number; text: string }[]; hilfe?: number[] }
const X0 = 120, X1 = 590, ZH = 54, BH = 28;
/** Jede Zeile ist ein Band: gefüllt = Kontakt geschlossen bzw. Lampe leuchtet. */
export function funktionsdiagramm(o: Dia): S {
  const s = blatt(20 + o.baender.length * ZH + 46, o.titel), x = (t: number) => X0 + ((X1 - X0) * t) / o.max, y = (i: number) => 14 + i * ZH;
  const unten = y(o.baender.length - 1) + BH + 14;
  o.baender.forEach((b, i) => {
    for (const [a, e] of b.an ?? []) if (e > a) s.append(el('rect', { x: x(a), y: y(i), width: x(e) - x(a), height: BH, fill: '#f6c7a6', stroke: C.V, 'stroke-width': 2 }));
    L(s, X0, y(i), X1, y(i), { 'stroke-width': 1 }); L(s, X0, y(i) + BH, X1, y(i) + BH, { 'stroke-width': 1 });
    T(s, X0 - 12, y(i) + 20, b.n, { ...ENDE, ...FETT });
    if (b.frage) T(s, (X0 + X1) / 2, y(i) + 21, '?', { ...MITTE, 'font-weight': 700, fill: C.V, 'font-size': 22, 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 6 });
  });
  for (const t of o.hilfe ?? []) L(s, x(t), 6, x(t), unten, { 'stroke-width': 1, stroke: C.GRAU, 'stroke-dasharray': '5 4' });
  for (const z of o.zeit ?? []) {
    const yy = y(z.band) + BH + 13;
    L(s, x(z.t1), yy, x(z.t2), yy, { stroke: C.L, 'stroke-width': 1.5, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    T(s, x(z.t2) + 8, yy + 6, z.text, { fill: C.L, ...FETT });
  }
  L(s, X0, unten, X1 + 6, unten, { 'stroke-width': 1.5 });
  if (o.skala) for (let t = 0; t <= o.max; t += o.skala) { L(s, x(t), unten - 5, x(t), unten + 5, { 'stroke-width': 1.5 }); T(s, x(t), unten + 24, String(t), { ...MITTE, fill: C.GRAU }); }
  T(s, X1 + 14, unten + 24, o.skala ? 's' : 't', { fill: C.GRAU, 'font-style': o.skala ? 'normal' : 'italic' });
  return s;
}

// ---------- Hauptstromkreis ----------
/** Hervorheben: Farbe Orange für Leiter und Bauteil */
type Farbe = string;
const pol = (s: S, x: number, y: number, zu: boolean, f: Farbe) => { L(s, x, y, x, y + 16, { stroke: f }); L(s, x, y + 44, x, y + 60, { stroke: f }); L(s, x, y + 44, zu ? x : x - 13, zu ? y + 14 : y + 18, { stroke: f }); };
const nr = (s: S, x: number, y: number, a: string, b: string) => { T(s, x + 7, y + 12, a); T(s, x + 7, y + 62, b); };
function schienen(s: S, xs: [number, number], y0: number, namen = ['L1', 'L2', 'L3', 'N', 'PE']) {
  namen.forEach((n, i) => { const y = y0 + i * 26; L(s, xs[0], y, xs[1], y); T(s, xs[0] - 10, y + 6, n, { ...ENDE, ...FETT }); });
  const yN = y0 + 3 * 26, yP = y0 + 4 * 26, x = xs[0] + 34;
  if (namen.includes('N')) { L(s, x - 6, yN + 8, x + 6, yN - 8); K(s, x + 7, yN - 9, 3, C.INK); }
  if (namen.includes('PE')) { L(s, x - 6, yP + 8, x + 6, yP - 8); L(s, x, yP - 9, x + 12, yP - 9); }
}
const motor = (s: S, x: number, y: number, name: string) => {
  K(s, x, y, 44); T(s, x, y - 2, 'M', { ...MITTE, ...FETT, 'font-size': 22 }); T(s, x, y + 22, '3 ~', { ...MITTE, ...FETT });
  T(s, x - 56, y + 6, name, { ...ENDE, ...FETT });
};
/** Überlastauslöser eines Pols im Motorschutzrelais */
const thermoPol = (s: S, x: number, y: number, h: number, f: Farbe) => P(s, `M${x},${y} v${(h - 16) / 2} h-12 v16 h12 v${(h - 16) / 2}`, { stroke: f });
const ziffer = (s: S, x: number, y: number, n: number) => { K(s, x, y, 15, '#fff3bf', { stroke: C.V }); T(s, x, y + 6, String(n), { ...MITTE, 'font-weight': 700, fill: C.V }); };

export type Teilname = 'FC1' | 'QA1' | 'FC2' | 'MA1';
export const REIHE: Teilname[] = ['FC1', 'QA1', 'FC2', 'MA1'];
export interface HauptO { titel?: string; nummern?: boolean; ein?: boolean; zeige?: Teilname; fehlt?: 0 | 1 | 2 }
/** Hauptstromkreis Direktanlauf. nummern: Kreise 1–4 statt Namen. ein: Schütz geschlossen, Strom orange. zeige: ein Bauteil gelb hinterlegt. fehlt: dieser Aussenleiter ist unterbrochen. */
export function hauptkreis(o: HauptO = {}): S {
  const s = blatt(556, o.titel ?? 'Hauptstromkreis eines Drehstrommotors'), X = [270, 340, 410], y0 = 24, PEx = 500;
  const f = (i: number) => (o.ein && o.fehlt !== i ? C.V : C.INK), name = (t: Teilname, x: number, y: number) => (o.nummern ? ziffer(s, x - 24, y - 6, REIHE.indexOf(t) + 1) : T(s, x, y, `–${t}`, { ...ENDE, ...FETT }));
  const gelb = { stroke: 'none', fill: '#fff3bf', rx: 8 };
  if (o.zeige === 'FC1') R(s, 222, 150, 226, 68, gelb);
  if (o.zeige === 'QA1') R(s, 222, 234, 226, 68, gelb);
  if (o.zeige === 'FC2') R(s, 222, 316, 226, 60, gelb);
  if (o.zeige === 'MA1') R(s, 270, 420, 140, 112, gelb);
  schienen(s, [120, 540], y0);
  X.forEach((x, i) => {
    punkt(s, x, y0 + i * 26);
    if (o.fehlt === i) { L(s, x, y0 + i * 26, x, 128); L(s, x, 142, x, 152); L(s, x - 9, 126, x + 9, 144, { stroke: C.F, 'stroke-width': 3 }); L(s, x + 9, 126, x - 9, 144, { stroke: C.F, 'stroke-width': 3 }); }
    else L(s, x, y0 + i * 26, x, 152, { stroke: f(i) });
    // Leitungsschutzschalter: thermischer und magnetischer Auslöser am Schaltarm
    pol(s, x, 152, !!o.ein, f(i)); const xa = o.ein ? x : x - 9; P(s, `M${x - 34},178 h7 v-8 h8 v8 H${xa}`, { 'stroke-width': 1.5 }); P(s, `M${o.ein ? x : x - 5},187 H${x - 34} m6,-4 l-6,4 l6,4`, { 'stroke-width': 1.5 });
    nr(s, x, 152, String(2 * i + 1), String(2 * i + 2));
    L(s, x, 212, x, 236, { stroke: f(i) }); pol(s, x, 236, !!o.ein, f(i)); nr(s, x, 236, String(2 * i + 1), String(2 * i + 2));
    L(s, x, 296, x, 324, { stroke: f(i) });
  });
  L(s, 256, 268, 396, 268, { 'stroke-width': 1.5, 'stroke-dasharray': '7 5' });
  L(s, 269, 194, 409, 194, { 'stroke-width': 1.5, 'stroke-dasharray': '7 5' });
  R(s, 240, 324, 190, 44);
  X.forEach((x, i) => { thermoPol(s, x, 324, 44, f(i)); const mx = 340 + (i - 1) * 30, my = i === 1 ? 432 : 444; P(s, `M${x},368 V400 L${mx},${my - 18} V${my}`, { stroke: f(i) }); T(s, x + (i === 0 ? -8 : 8), 396, ['U1', 'V1', 'W1'][i], i === 0 ? ENDE : {}); });
  motor(s, 340, 476, o.nummern ? '' : '–MA1');
  if (o.nummern) ziffer(s, 266, 470, 4);
  punkt(s, PEx, y0 + 4 * 26); P(s, `M${PEx},${y0 + 4 * 26} V476 H384`, { stroke: C.M, 'stroke-dasharray': '12 4 3 4' }); punkt(s, 384, 476); T(s, 440, 500, 'PE', { ...MITTE, fill: C.M, ...FETT });
  name('FC1', 212, 188); name('QA1', 232, 272); name('FC2', 230, 352);
  return s;
}

/** Wendeschaltung. an[i]: Aussenleiter an U1, V1, W1, wenn –QA2 schliesst. ein: geschlossenes Schütz, beide = Kurzschluss. */
export function wende(an: [number, number, number], ein?: 'QA1' | 'QA2' | 'beide', titel = 'Hauptstromkreis mit zwei Schützen'): S {
  const s = blatt(500, titel), X1s = [150, 210, 270], X2s = [420, 480, 540], y0 = 24;
  const e1 = ein === 'QA1' || ein === 'beide', e2 = ein === 'QA2' || ein === 'beide', f1 = e1 ? C.V : C.INK, f2 = e2 ? C.V : C.INK;
  schienen(s, [90, 590], y0, ['L1', 'L2', 'L3']);
  for (const [X, zu, f, n] of [[X1s, e1, f1, '–QA1'], [X2s, e2, f2, '–QA2']] as const) {
    X.forEach((x, i) => { punkt(s, x, y0 + i * 26); L(s, x, y0 + i * 26, x, 120, { stroke: f }); pol(s, x, 120, zu, f); nr(s, x, 120, String(2 * i + 1), String(2 * i + 2)); });
    L(s, X[0] - 14, 152, X[2] - 14, 152, { 'stroke-width': 1.5, 'stroke-dasharray': '7 5' });
    T(s, X[0] - 30, 158, n, { ...ENDE, ...FETT });
  }
  const m = 210, yk = (i: number) => 226 + i * 32;
  // Ausgang von –QA2 zum Motorleiter i kommt vom Aussenleiter an[i]
  X1s.forEach((x, i) => {
    const q = X2s[an[i]], f = e1 || e2 ? C.V : C.INK;
    P(s, `M${q},180 V${yk(i)} H${x}`, { stroke: f2 });
    L(s, x, 180, x, yk(i), { stroke: f1 }); punkt(s, x, yk(i));
    P(s, `M${x},${yk(i)} V350 L${m + (i - 1) * 30},${i === 1 ? 370 : 374} V${i === 1 ? 384 : 396}`, { stroke: f });
    T(s, x + (i === 0 ? -8 : 8), 344, ['U1', 'V1', 'W1'][i], i === 0 ? ENDE : {});
  });
  motor(s, m, 428, '–MA1');
  T(s, 330, 410, 'Sicherung, Motorschutz und', { fill: C.GRAU }); T(s, 330, 432, 'PE nicht gezeichnet', { fill: C.GRAU });
  return s;
}

/** Leistungsschild eines Drehstrommotors (vereinfacht). Der Strom fehlt, er ist gesucht. */
export function leistungsschild(P2: string, eta: string, cos: string): S {
  const s = blatt(236, 'Leistungsschild des Motors'), X = 90, W = 460;
  R(s, X, 14, W, 208, { rx: 10, fill: '#eef2f7' });
  for (const [x, y] of [[X + 16, 30], [X + W - 16, 30], [X + 16, 206], [X + W - 16, 206]]) K(s, x, y, 5, '#cfd6de', { 'stroke-width': 1.5 });
  T(s, X + W / 2, 44, 'Drehstrommotor  3 ~', { ...MITTE, ...FETT });
  const feld = (x: number, y: number, w: number, a: string, b: string, o: A = {}) => { R(s, x, y, w, 64, { 'stroke-width': 1.5 }); T(s, x + 10, y + 22, a, { fill: C.GRAU }); T(s, x + w - 12, y + 51, b, { ...ENDE, ...FETT, 'font-size': 22, ...o }); };
  feld(X + 34, 60, 190, 'Leistung P₂', `${P2} kW`); feld(X + 236, 60, 190, 'Spannung U', '400 V');
  feld(X + 34, 132, 123, 'η', eta); feld(X + 169, 132, 123, 'cos φ', cos); feld(X + 304, 132, 122, 'Strom I', '? A', { fill: C.V });
  return s;
}

/** Zwei Bedienstellen als Gerät: AUS rot, EIN grün. */
export function bedienstellen(marke?: string): S {
  const s = blatt(210, 'Zwei Bedienstellen einer Absaugung');
  ([['Bedienstelle Halle', 60, '–SF1', '–SF2'], ['Bedienstelle Büro', 350, '–SF3', '–SF4']] as const).forEach(([t, x, aus, ein]) => {
    R(s, x, 14, 230, 182, { rx: 16, fill: '#eef2f7' }); T(s, x + 115, 42, t, { ...MITTE, ...FETT });
    ([['AUS', aus, 82, '#d64545'], ['EIN', ein, 148, '#3c9a5f']] as const).forEach(([w, n, y, f]) => {
      K(s, x + 115, y, 25, '#cfd6de'); K(s, x + 115, y, 19, f); if (marke === n) K(s, x + 115, y, 30, 'none', { stroke: C.V, 'stroke-width': 4 });
      T(s, x + 75, y + 6, w, { ...ENDE, ...FETT }); T(s, x + 154, y + 6, n, FETT);
    });
  });
  return s;
}
