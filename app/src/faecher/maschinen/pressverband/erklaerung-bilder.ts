// Bilder nur für die Bild-Erklärung «Pressverband und Nieten»: Temperaturskala, Δd-Balken, Grenzmasse, Fase, Nietverfahren in drei Bildern.
// Eigene Motive. Darstellung nach Machine World S. 61–73 (Nietverfahren, Einpressen, Schnappen), Schnitt und Schraffur wie bilder.ts.
import { C, blatt, el, geschw, kraft, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';
import { dazu, type Bild } from '../../../core/schritte';
import { ring } from '../../zeichnung/passungen/erklaerung-bilder';
import * as B from './bilder';

export type S = SVGSVGElement;
type A = Record<string, string | number>;
export const WARM = '#fde2cc', KALT = '#d6ecf7', ROT = '#d32f2f', KUNST = '#d9cdf0';
const DORN = '#cfd8e3', WZ = '#dfe4ea', KA = 2.2;

export const bild = (h: number, titel: string, z: (s: S) => void): Bild => () => { const s = blatt(h, titel); z(s); return s; };
const rect = (s: S, x: number, y: number, w: number, h: number, fill: string, sw = KA, o: A = {}) => s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': sw, ...o }));
const pfad = (s: S, d: string, fill: string, sw = KA, o: A = {}) => s.append(el('path', { d, fill, stroke: C.INK, 'stroke-width': sw, 'stroke-linejoin': 'round', ...o }));
export const wort = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'font-size': 19, 'text-anchor': 'middle', ...o });
const mH = (s: S, x1: number, x2: number, y: number, t: string, ya: number, yb?: number) => { massH(s, x1, x2, y, '', ya, yb); wort(s, (x1 + x2) / 2, y - 8, t, { fill: C.L }); };
const mV = (s: S, y1: number, y2: number, x: number, t: string, xa: number) => { massV(s, y1, y2, x, '', xa); const m = (y1 + y2) / 2; wort(s, x - 9, m, t, { fill: C.L, transform: `rotate(-90 ${x - 9} ${m})` }); };

// ---------- bestehende Bilder mit Fasenkante (Drehteil: Kante über den ganzen Durchmesser) ----------
export const wn = (o: Parameters<typeof B.welleNabe>[0]): Bild => dazu(() => B.welleNabe(o), (s) => {
  const h = o.zustand === 'kuehlen' || o.zustand === 'beide' ? 44 : 64;
  line(s, 228, 150 - h, 228, 150 + h, { 'stroke-width': KA });
});
export const einpr = (frage = false): Bild => dazu(() => B.einpressen({ frage }), (s) => line(s, 334, 104, 334, 216, { 'stroke-width': KA }));

/** Welle sitzt in der Nabe. druck: Die Nabe presst rundum auf die Welle (magenta). */
export const gefuegt = (o: { druck?: boolean; text?: string; namen?: [string, string] } = {}): Bild => bild(300, 'Welle und Nabe nach dem Fügen', (s) => {
  const cy = 140;
  for (const y of [cy - 112, cy + 56]) rect(s, 230, y, 180, 56, ref(s, 'hat'));
  pfad(s, `M80,${cy - 56} H528 L540,${cy - 46} V${cy + 46} L528,${cy + 56} H80 Z`, C.STAHL);
  line(s, 528, cy - 56, 528, cy + 56, { 'stroke-width': KA });
  mittellinie(s, 60, cy, 570, cy);
  if (o.druck) for (const x of [262, 320, 378]) { kraft(s, x, cy - 100, x, cy - 58); kraft(s, x, cy + 100, x, cy + 58); }
  wort(s, 150, cy + 84, o.namen?.[0] ?? 'Welle'); wort(s, 480, cy - 84, o.namen?.[1] ?? 'Nabe');
  if (o.text) wort(s, 320, 285, o.text, { fill: o.druck ? C.F : C.INK });
});

// ---------- Temperatur und Δd ----------
/** Temperaturskala waagrecht: Pfeil von t_1 nach t_2. marken = Kühlmittel o. ä. (Name in zwei Zeilen). */
export const skala = (o: { von: number; bis: number; tv: string; tb: string; dt: string; marken?: [number, string, string, boolean?][]; null0?: boolean }): Bild => bild(o.marken ? 250 : 190, 'Temperaturskala', (s) => {
  const w = [o.von, o.bis, ...(o.marken ?? []).map((m) => m[0]), ...(o.null0 ? [0] : [])];
  const a = Math.min(...w), b = Math.max(...w), x = (t: number) => 80 + ((t - a) / (b - a)) * 480;
  const kalt = o.bis < o.von, x1 = x(o.von), x2 = x(o.bis), l = Math.min(x1, x2);
  rect(s, 40, 104, 560, 26, '#f4f6f8', 1.4);
  rect(s, l, 104, Math.abs(x2 - x1), 26, kalt ? KALT : WARM, 1.4);
  geschw(s, x1, 74, x2 + (kalt ? 4 : -4), 74, o.dt, (x1 + x2) / 2, 60, { 'font-size': 20, 'text-anchor': 'middle' });
  for (const X of [x1, x2]) line(s, X, 66, X, 138, { 'stroke-width': 1.6 });
  wort(s, x1, 160, o.tv, { fill: C.V, 'font-weight': 600 }); wort(s, x2, 160, o.tb, { fill: C.V, 'font-weight': 700 });
  if (o.null0 && Math.abs(x(0) - x1) > 14) { line(s, x(0), 104, x(0), 130, { 'stroke-dasharray': '4 3' }); wort(s, x(0), 123, '0', { 'font-size': 18, fill: C.GRAU, dx: -9 }); }
  (o.marken ?? []).forEach(([t, n1, n2, gelb]) => {
    line(s, x(t), 130, x(t), 184, { 'stroke-dasharray': '5 4', stroke: C.GRAU });
    if (gelb) s.append(el('rect', { x: x(t) - 58, y: 184, width: 116, height: 52, rx: 6, fill: '#fff3bf', stroke: '#e0b400', 'stroke-width': 1.6 }));
    wort(s, x(t), 204, n1, { 'font-size': 18 }); wort(s, x(t), 227, n2, { 'font-size': 18, fill: C.V });
  });
});
/** Δd als Balken aus Teilen. Teile ohne Text bleiben leer. */
export const balken = (teile: { v: number; t: string; f?: string }[], ges: string, n = teile.length, titel = 'Durchmesseränderung zusammensetzen'): Bild => bild(170, titel, (s) => {
  const sum = teile.reduce((a, q) => a + q.v, 0);
  let x = 50;
  const F = ['#f6c1d5', '#c9e4d2'];
  teile.forEach((q, i) => {
    const w = (q.v / sum) * 540;
    if (i < n) {
      rect(s, x, 76, w, 40, q.f ?? F[i % 2], 1.8);
      txt(s, i === 0 ? 50 : 590, 144, q.t, { 'font-size': 19, 'text-anchor': i === 0 ? 'start' : 'end', 'font-weight': 600 });
    } else rect(s, x, 76, w, 40, '#fff', 1.2, { 'stroke-dasharray': '5 4' });
    x += w;
  });
  mH(s, 50, 590, 44, ges, 76);
});
/** Grenzmasse als Band, dazu Messwerte (Strich mit Text). Alles in mm. */
export const band = (o: { lo: number; hi: number; tl: string; th: string; ist: { v: number; t: string; farbe?: string }[] }): Bild => bild(240, 'Mass und Grenzmasse vergleichen', (s) => {
  const alle = [o.lo, o.hi, ...o.ist.map((i) => i.v)], a = Math.min(...alle), b = Math.max(...alle), x = (v: number) => 110 + ((v - a) / (b - a)) * 420;
  line(s, 30, 140, 610, 140, { 'stroke-width': 1.6 });
  rect(s, x(o.lo), 116, x(o.hi) - x(o.lo), 48, '#d3ecd9', 1.8);
  const nah = x(o.hi) - x(o.lo) < 190;
  wort(s, x(o.lo), 190, o.tl, { fill: C.L }); wort(s, x(o.hi), nah ? 214 : 190, o.th, { fill: C.L });
  if (nah) line(s, x(o.hi), 164, x(o.hi), 196);
  o.ist.forEach((i, j) => {
    const X = x(i.v), y = 40 + j * 32, r = X > 400;
    line(s, X, y - 14, X, 164, { stroke: i.farbe ?? C.F, 'stroke-width': 3 });
    txt(s, X + (r ? -8 : 8), y, i.t, { 'font-size': 19, fill: i.farbe ?? C.F, 'font-weight': 600, 'text-anchor': r ? 'end' : 'start' });
  });
});
/** Rohr oder Bohrung von vorne: vorher (voll) und nachher (gestrichelt), stark überzeichnet. */
export const kreisWachs = (o: { d: string; dd: string; teil: string; loch?: boolean }): Bild => bild(270, 'Durchmesser vor und nach der Erwärmung', (s) => {
  const cx = 230, cy = 140;
  if (o.loch) {
    s.append(el('circle', { cx, cy, r: 104, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': KA }));
    s.append(el('circle', { cx, cy, r: 74, fill: WARM, stroke: C.V, 'stroke-width': 2, 'stroke-dasharray': '7 5' }));
    s.append(el('circle', { cx, cy, r: 60, fill: '#fff', stroke: C.INK, 'stroke-width': KA }));
  } else {
    s.append(el('circle', { cx, cy, r: 100, fill: WARM, stroke: C.V, 'stroke-width': 2, 'stroke-dasharray': '7 5' }));
    s.append(el('circle', { cx, cy, r: 82, fill: C.STAHL, stroke: C.INK, 'stroke-width': KA }));
  }
  mittellinie(s, cx - 116, cy, cx + 116, cy); mittellinie(s, cx, cy - 116, cx, cy + 116);
  txt(s, 370, 84, `voll: ${o.d}`, { 'font-size': 20, fill: C.L, 'font-weight': 600 });
  txt(s, 370, 124, 'gestrichelt: warm', { 'font-size': 19, fill: C.V });
  txt(s, 370, 164, o.dd, { 'font-size': 20, fill: C.L, 'font-weight': 700 });
  txt(s, 370, 204, o.teil, { 'font-size': 19, fill: C.GRAU });
});

// ---------- Einpressen ----------
/** Wellenende gross: flache Fase, steile Fase oder scharfe Kante vor der Nabe (obere Hälfte). */
export const fase = (art: 'flach' | 'steil' | 'ohne', o: { mass?: boolean; oel?: boolean; v?: boolean } = {}): Bild => bild(270, 'Wellenende vor der Nabe, obere Hälfte vergrössert', (s) => {
  const x0 = art === 'flach' ? 320 : art === 'steil' ? 448 : 462, y1 = art === 'ohne' ? 116 : 130;
  s.append(el('rect', { x: 478, y: 34, width: 130, height: 87, fill: ref(s, 'hat') }));
  line(s, 478, 34, 478, 222, { 'stroke-width': KA }); line(s, 478, 121, 608, 121, { 'stroke-width': KA });
  s.append(el('path', { d: `M40,116 H${x0} L462,${y1} V222 H40 Z`, fill: C.STAHL }));
  s.append(el('path', { d: `M40,116 H${x0} L462,${y1} V222 M${x0},116 V222`, fill: 'none', stroke: C.INK, 'stroke-width': KA }));
  mittellinie(s, 24, 222, 620, 222);
  wort(s, 150, o.v ? 160 : 180, 'Welle'); wort(s, 543, 84, 'Nabe', { 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 6 });
  if (o.mass) { mH(s, x0, 462, 70, '2 … 3 mm', 116, y1); wort(s, 400, 162, '≈ 5°', { fill: C.L }); }
  if (o.oel) line(s, 60, 111, x0, 111, { stroke: '#e0b400', 'stroke-width': 6, 'stroke-linecap': 'round' });
  if (o.oel) wort(s, 180, 92, 'sauber und geölt', { fill: '#8a6d00' });
  if (o.v) geschw(s, 230, 196, 330, 196, 'v ≤ 2 mm/s', 226, 202, { 'font-size': 19, 'text-anchor': 'end' });
  if (art !== 'flach') s.append(el('circle', { cx: 470, cy: 118, r: 17, fill: 'none', stroke: ROT, 'stroke-width': 4 }));
  wort(s, 320, 258, art === 'flach' ? 'Die Fase führt die Welle in die Bohrung.' : art === 'steil' ? 'steile Fase: schabt Werkstoff ab' : 'scharfe Kante: schabt Werkstoff ab', { fill: art === 'flach' ? C.M : ROT });
});
/** Querschnitt mit und ohne Nut: Kerbwirkung. */
export const nut = (n = 2): Bild => bild(270, 'Passfedernut und Pressverbindung im Vergleich', (s) => {
  const r = 78, y = 120;
  [160, 480].slice(0, n).forEach((cx, i) => {
    if (i === 0) {
      pfad(s, `M${cx - 16},${y - 76.3} A${r},${r} 0 1 0 ${cx + 16},${y - 76.3} V${y - 44} H${cx - 16} Z`, ref(s, 'hat'));
      for (const d of [-16, 16]) s.append(el('circle', { cx: cx + d, cy: y - 44, r: 9, fill: 'none', stroke: ROT, 'stroke-width': 3.5 }));
    } else s.append(el('circle', { cx, cy: y, r, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': KA }));
    mittellinie(s, cx - 94, y, cx + 94, y); mittellinie(s, cx, y - 94, cx, y + 94);
    wort(s, cx, 238, i ? 'Pressverbindung:' : 'mit Passfedernut:'); wort(s, cx, 262, i ? 'keine Nut, keine Kerbe' : 'Kerben an den Ecken', { fill: i ? C.M : ROT });
  });
});

// ---------- Nietverfahren in drei Bildern ----------
export type Verfahren = 'hammer' | 'blind' | 'stanz' | 'clinch' | 'mutter' | 'thermo' | 'ring';
const CX = [110, 320, 530], Y0 = 120, T = 22;
const paar = (s: S, x: number, o: { t?: number; unten?: string } = {}) => { const t = o.t ?? T; rect(s, x - 82, Y0, 164, t, ref(s, 'hat'), 1.6); rect(s, x - 82, Y0 + t, 164, t, o.unten ?? ref(s, 'hat'), 1.6); };
const kopf = (s: S, x: number, y: number, oben: boolean, k = 26, h = 19, f: string = C.STAHL) => pfad(s, `M${x - k},${y} A${k},${h} 0 0 ${oben ? 1 : 0} ${x + k},${y} Z`, f, 2);
const auf = (s: S, x: number, y: number, l: number) => kraft(s, x, y, x, y - l, 'F', x + 12, y - l + 14, { 'font-size': 20 });
const ab = (s: S, x: number, y: number, l: number) => kraft(s, x, y, x, y + l, 'F', x + 12, y + 20, { 'font-size': 20 });
const PH: Record<Verfahren, { t: [string, string, string]; z: ((s: S, x: number) => void)[] }> = {
  hammer: { t: ['einstecken', 'schlagen', 'Schliesskopf'], z: [
    (s, x) => { paar(s, x); rect(s, x - 14, Y0, 28, 2 * T + 30, C.STAHL, 2); kopf(s, x, Y0, true); },
    (s, x) => { paar(s, x); rect(s, x - 14, Y0, 28, 2 * T + 20, C.STAHL, 2); kopf(s, x, Y0, true); pfad(s, `M${x - 38},50 H${x + 38} V${Y0 - 6} H${x + 28} A28,20 0 0 0 ${x - 28},${Y0 - 6} H${x - 38} Z`, WZ, 1.8); rect(s, x - 34, Y0 + 2 * T + 20, 68, 22, WZ, 1.8); auf(s, x, 246, 36); },
    (s, x) => { paar(s, x); rect(s, x - 14, Y0, 28, 2 * T, C.STAHL, 2); kopf(s, x, Y0, true); kopf(s, x, Y0 + 2 * T, false); },
  ] },
  blind: { t: ['einstecken', 'Dorn ziehen', 'Dorn reisst ab'], z: [
    (s, x) => { paar(s, x); rect(s, x - 15, Y0, 30, 2 * T + 28, C.STAHL, 2); rect(s, x - 32, Y0 - 9, 64, 9, C.STAHL, 2); rect(s, x - 5, 50, 10, Y0 + 2 * T + 28 - 50, DORN, 1.6); s.append(el('ellipse', { cx: x, cy: Y0 + 2 * T + 34, rx: 13, ry: 9, fill: DORN, stroke: C.INK, 'stroke-width': 1.6 })); },
    (s, x) => { paar(s, x); pfad(s, `M${x - 15},${Y0} H${x + 15} V${Y0 + 2 * T} L${x + 24},${Y0 + 2 * T + 10} L${x + 15},${Y0 + 2 * T + 20} H${x - 15} L${x - 24},${Y0 + 2 * T + 10} L${x - 15},${Y0 + 2 * T} Z`, C.STAHL, 2); rect(s, x - 32, Y0 - 9, 64, 9, C.STAHL, 2); rect(s, x - 5, 80, 10, Y0 + 2 * T + 20 - 80, DORN, 1.6); s.append(el('ellipse', { cx: x, cy: Y0 + 2 * T + 25, rx: 13, ry: 9, fill: DORN, stroke: C.INK, 'stroke-width': 1.6 })); auf(s, x, 82, 38); },
    (s, x) => { paar(s, x); rect(s, x - 15, Y0, 30, 2 * T, C.STAHL, 2); kopf(s, x, Y0 + 2 * T, false, 29, 17); rect(s, x - 32, Y0 - 9, 64, 9, C.STAHL, 2); rect(s, x - 5, Y0 - 9, 10, 2 * T + 18, DORN, 1.6); rect(s, x + 38, 44, 10, 44, DORN, 1.6); },
  ] },
  stanz: { t: ['kein Loch', 'Niet stanzt', 'Niet spreizt'], z: [
    (s, x) => { paar(s, x); pfad(s, `M${x - 26},72 H${x + 26} L${x + 16},80 V110 H${x + 9} V88 H${x - 9} V110 H${x - 16} V80 Z`, C.STAHL, 2); },
    (s, x) => { paar(s, x); rect(s, x - 28, 60, 56, 40, WZ, 1.8); rect(s, x - 50, Y0 + 2 * T, 100, 34, WZ, 1.8); pfad(s, `M${x - 26},100 H${x + 26} L${x + 16},108 V134 H${x + 9} V118 H${x - 9} V134 H${x - 16} V108 Z`, C.STAHL, 2); ab(s, x, 26, 30); },
    (s, x) => { rect(s, x - 82, Y0, 164, T, ref(s, 'hat'), 1.6); pfad(s, `M${x - 82},${Y0 + T} H${x + 82} V${Y0 + 2 * T} H${x + 38} L${x + 30},${Y0 + 2 * T + 10} H${x - 30} L${x - 38},${Y0 + 2 * T} H${x - 82} Z`, ref(s, 'hat'), 1.6); pfad(s, `M${x - 26},${Y0} H${x + 26} L${x + 16},${Y0 + 8} V${Y0 + 26} L${x + 27},${Y0 + 40} L${x + 20},${Y0 + 43} L${x + 7},${Y0 + 24} H${x - 7} L${x - 20},${Y0 + 43} L${x - 27},${Y0 + 40} L${x - 16},${Y0 + 26} V${Y0 + 8} Z`, C.STAHL, 2); },
  ] },
  clinch: { t: ['kein Niet', 'eindrücken', 'Hinterschnitt'], z: [
    (s, x) => { paar(s, x, { t: 16, unten: '#d5dbe3' }); pfad(s, `M${x - 26},46 H${x + 26} V80 H${x + 13} V106 H${x - 13} V80 H${x - 26} Z`, WZ, 1.8); pfad(s, `M${x - 52},162 H${x - 32} V178 H${x + 32} V162 H${x + 52} V206 H${x - 52} Z`, WZ, 1.8); },
    (s, x) => { clinchBlech(s, x); pfad(s, `M${x - 26},72 H${x + 26} V104 H${x + 13} V143 H${x - 13} V104 H${x - 26} Z`, WZ, 1.8); pfad(s, `M${x - 56},152 H${x - 39} V171 H${x + 39} V152 H${x + 56} V206 H${x - 56} Z`, WZ, 1.8); ab(s, x, 36, 32); },
    (s, x) => clinchBlech(s, x),
  ] },
  mutter: { t: ['einstecken', 'stauchen', 'schrauben'], z: [
    (s, x) => { rect(s, x - 82, Y0, 164, 20, ref(s, 'hat'), 1.6); huelse(s, x, false); },
    (s, x) => { rect(s, x - 82, Y0, 164, 20, ref(s, 'hat'), 1.6); huelse(s, x, true); rect(s, x - 11, 72, 22, 122, DORN, 1.6); auf(s, x, 74, 36); },
    (s, x) => { rect(s, x - 82, Y0, 164, 20, ref(s, 'hat'), 1.6); huelse(s, x, true); rect(s, x - 82, Y0 - 24, 164, 16, '#d5dbe3', 1.6); rect(s, x - 11, Y0 - 24, 22, 100, DORN, 1.6); rect(s, x - 22, Y0 - 42, 44, 18, DORN, 1.8); for (const d of [-8, 8]) line(s, x + d, Y0 + 20, x + d, Y0 + 75); },
  ] },
  thermo: { t: ['Zapfen', 'warm formen', 'Kopf hält'], z: [
    (s, x) => { zapfen(s, x); rect(s, x - 13, Y0 - 38, 26, 38 + T, KUNST, 2); },
    (s, x) => { zapfen(s, x); rect(s, x - 13, Y0 - 12, 26, 12 + T, KUNST, 2); pfad(s, `M${x - 32},54 H${x + 32} V${Y0 - 4} H${x + 26} A26,18 0 0 0 ${x - 26},${Y0 - 4} H${x - 32} Z`, WARM, 1.8); ab(s, x, 20, 30); },
    (s, x) => { zapfen(s, x); rect(s, x - 13, Y0, 26, T, KUNST, 2); kopf(s, x, Y0, true, 28, 18, KUNST); },
  ] },
  ring: { t: ['Ring aufschieben', 'spannen', 'Bolzen reisst'], z: [
    (s, x) => { paar(s, x); bolz(s, x, 236); for (const d of [-26, 14]) rect(s, x + d, 200, 12, 22, '#f3d98b', 1.8); },
    (s, x) => { paar(s, x); bolz(s, x, 226); for (const d of [-28, 14]) rect(s, x + d, Y0 + 2 * T, 14, 24, '#f3d98b', 1.8); ab(s, x, 226, 30); },
    (s, x) => { paar(s, x); bolz(s, x, Y0 + 2 * T + 28); for (const d of [-26, 12]) rect(s, x + d, Y0 + 2 * T, 14, 24, '#f3d98b', 1.8); },
  ] },
};
function clinchBlech(s: S, x: number) {
  pfad(s, `M${x - 82},136 H${x - 24} L${x - 29},158 H${x + 29} L${x + 24},136 H${x + 82} V152 H${x + 36} L${x + 38},171 H${x - 38} L${x - 36},152 H${x - 82} Z`, '#d5dbe3', 1.6);
  pfad(s, `M${x - 82},120 H${x - 13} L${x - 17},143 H${x + 17} L${x + 13},120 H${x + 82} V136 H${x + 24} L${x + 29},158 H${x - 29} L${x - 24},136 H${x - 82} Z`, ref(s, 'hat'), 1.6);
}
function huelse(s: S, x: number, wulst: boolean) {
  for (const k of [-1, 1]) {
    const X = (d: number) => x + k * d;
    pfad(s, `M${X(11)},${Y0 - 8} H${X(34)} V${Y0} H${X(21)} V${Y0 + 20} ${wulst ? `L${X(34)},${Y0 + 26} L${X(21)},${Y0 + 34} V${Y0 + 68}` : `V${Y0 + 82}`} H${X(11)} Z`, C.STAHL, 2);
    line(s, X(15), Y0 + 38, X(15), Y0 + (wulst ? 68 : 82));
  }
  line(s, x - 11, Y0 - 8, x + 11, Y0 - 8, { 'stroke-width': 2 });
}
const zapfen = (s: S, x: number) => { rect(s, x - 82, Y0, 164, T, ref(s, 'hat'), 1.6); rect(s, x - 82, Y0 + T, 164, 32, KUNST, 1.6); };
function bolz(s: S, x: number, ye: number) {
  rect(s, x - 12, Y0, 24, ye - Y0, C.STAHL, 2);
  for (let y = Y0 + 2 * T + 6; y < ye - 4; y += 8) line(s, x - 12, y, x + 12, y, { 'stroke-width': 1.2 });
  kopf(s, x, Y0, true, 28, 18);
}
/** Verfahren in drei Bildern, die ersten n sichtbar. gelb = Nummer des hervorgehobenen Bilds. */
export const ablauf = (v: Verfahren, n = 3, gelb?: number): Bild => bild(300, 'Nietverfahren in drei Bildern', (s) => {
  CX.forEach((x, i) => {
    s.append(el('rect', { x: x - 100, y: 6, width: 200, height: 288, rx: 8, fill: gelb === i + 1 ? '#fff8dc' : '#fff', stroke: gelb === i + 1 ? '#e0b400' : '#d6d9dd', 'stroke-width': gelb === i + 1 ? 3 : 1.4 }));
    if (i >= n) { wort(s, x, 160, '?', { 'font-size': 34, fill: C.GRAU }); return; }
    txt(s, x - 88, 34, String(i + 1), { 'font-size': 22, 'font-weight': 700 });
    PH[v].z[i](s, x);
    mittellinie(s, x, v === 'hammer' && i === 1 ? 40 : 60, x, 214);
    wort(s, x, 280, PH[v].t[i]);
  });
});
/** Je ein fertiges Bild aus mehreren Verfahren nebeneinander, mit Namen. */
export const reihe = (v: { v: Verfahren; n: string; ph?: number }[], gelb?: number): Bild => bild(250, 'Nietverfahren im Vergleich', (s) => {
  const b = 632 / v.length, k = Math.min(1, (b - 8) / 172);
  v.forEach((q, i) => {
    const cx = 4 + b * (i + 0.5);
    s.append(el('rect', { x: cx - b / 2 + 3, y: 6, width: b - 6, height: 238, rx: 8, fill: gelb === i ? '#fff8dc' : '#fff', stroke: gelb === i ? '#e0b400' : '#d6d9dd', 'stroke-width': gelb === i ? 3 : 1.4 }));
    const vor = s.childNodes.length;
    PH[q.v].z[q.ph ?? 2](s, 0);
    const g = el('g', { transform: `translate(${cx} ${120 - 140 * k}) scale(${k.toFixed(3)})` });
    g.append(...Array.from(s.childNodes).slice(vor));
    s.append(g);
    q.n.split('|').forEach((t, j, a) => wort(s, cx, (a.length > 1 ? 210 : 222) + j * 22, t, { 'font-size': 18 }));
  });
});

/** Sollbruchstelle, Wasser und Rost: gleiche oder verschiedene Metalle. */
const METALL: Record<string, string> = { Kupfer: '#dd9a72', Aluminium: '#e3e7ec', Stahl: '#a9bccf' };
export const galvanik = (blech: string, niet: string, o: { nass?: boolean; rost?: 'blech' | 'niet' } = {}): Bild => bild(260, 'Niet und Blech bei Feuchtigkeit', (s) => {
  for (const y of [100, 134]) rect(s, 90, y, 460, 34, METALL[blech], 1.8);
  rect(s, 304, 100, 32, 68, METALL[niet], 2); kopf(s, 320, 100, true, 44, 30, METALL[niet]); kopf(s, 320, 168, false, 44, 30, METALL[niet]);
  mittellinie(s, 320, 56, 320, 212);
  if (o.nass) for (const [x, y] of [[250, 78], [390, 78], [276, 44], [364, 44]]) pfad(s, `M${x},${y - 14} q12,16 0,24 q-12,-8 0,-24 Z`, '#7cc4ee', 1.4);
  if (o.rost === 'blech') for (const x of [258, 364]) pfad(s, `M${x - 12},100 h30 l-6,10 l-8,-2 l-6,8 l-8,-6 Z`, '#a34a16', 1);
  if (o.rost === 'niet') for (const x of [288, 332]) pfad(s, `M${x},92 l10,-10 l10,4 l4,10 l-8,4 Z`, '#a34a16', 1);
  txt(s, 96, 200, `Bleche: ${blech}`, { 'font-size': 20 }); txt(s, 380, 200, `Niet: ${niet}`, { 'font-size': 20 });
  if (o.rost) wort(s, 320, 244, `${o.rost === 'blech' ? blech : niet} ist unedler und wird zerfressen`, { fill: ROT });
  else if (o.nass) wort(s, 320, 244, 'gleiches Metall: kein galvanisches Element', { fill: C.M });
});

/** Schnappverbindung: Kappe mit zwei federnden Haken in einem Blech. */
export const schnapp = (n = 3, gelb?: number): Bild => bild(270, 'Schnappverbindung in drei Bildern', (s) => {
  CX.forEach((x, i) => {
    s.append(el('rect', { x: x - 100, y: 6, width: 200, height: 258, rx: 8, fill: gelb === i + 1 ? '#fff8dc' : '#fff', stroke: gelb === i + 1 ? '#e0b400' : '#d6d9dd', 'stroke-width': gelb === i + 1 ? 3 : 1.4 }));
    if (i >= n) { wort(s, x, 140, '?', { 'font-size': 34, fill: C.GRAU }); return; }
    txt(s, x - 88, 34, String(i + 1), { 'font-size': 22, 'font-weight': 700 });
    for (const k of [-1, 1]) rect(s, k < 0 ? x - 84 : x + 34, 130, 50, 20, ref(s, 'hat'), 1.6);
    const y = [58, 92, 116][i], b = i === 1 ? 10 : 0;
    for (const k of [-1, 1]) { const X = (d: number) => x + k * d; pfad(s, `M${X(20)},${y + 12} H${X(31)} L${X(31 - b)},${y + 36} L${X(43 - b)},${y + 40} L${X(24 - b)},${y + 66} L${X(16 - b)},${y + 62} Z`, KUNST, 2); }
    pfad(s, `M${x - 52},${y + 13} Q${x},${y - 14} ${x + 52},${y + 13} Z`, KUNST, 2);
    if (i === 1) { for (const k of [-1, 1]) geschw(s, x + k * 66, 176, x + k * 34, 176); }
    if (i < 2) kraft(s, x, y - 36, x, y - 6);
    wort(s, x, 248, ['Haken zu breit', 'Haken federn', 'eingerastet'][i]);
  });
});

/** Gebots-, Warn- und Verbotszeichen (ISO-Formen). n = wie viele zeigen, gelb = hervorgehoben. */
export type Zeichen = 'gebot' | 'warn' | 'verbot';
export const zeichen = (gelb?: Zeichen, o: { namen?: boolean; farbe?: boolean } = {}): Bild => bild(230, 'Formen der Sicherheitszeichen', (s) => {
  const fa = o.farbe !== false;
  (['gebot', 'warn', 'verbot'] as const).forEach((z, i) => {
    const x = CX[i], y = 96;
    if (gelb === z) s.append(el('rect', { x: x - 96, y: 8, width: 192, height: 214, rx: 8, fill: '#fff8dc', stroke: '#e0b400', 'stroke-width': 3 }));
    if (z === 'gebot') {
      s.append(el('circle', { cx: x, cy: y, r: 64, fill: fa ? '#0b5fa5' : '#fff', stroke: fa ? '#0b5fa5' : C.INK, 'stroke-width': 3 }));
      if (fa) pfad(s, `M${x - 22},${y + 40} V${y + 8} L${x - 34},${y - 8} L${x - 27},${y - 15} L${x - 14},${y - 3} V${y - 36} H${x - 5} V${y - 42} H${x + 5} V${y - 38} H${x + 14} V${y - 30} H${x + 23} V${y + 40} Z`, '#fff', 0);
    } else if (z === 'warn') {
      pfad(s, `M${x},${y - 66} L${x + 72},${y + 58} H${x - 72} Z`, fa ? '#ffd400' : '#fff', fa ? 9 : 3);
      if (fa) for (const a of [0, 60, 120]) { const r = (a * Math.PI) / 180, dx = 25 * Math.sin(r), dy = 25 * Math.cos(r); line(s, x - dx, y + 18 - dy, x + dx, y + 18 + dy, { 'stroke-width': 5 }); }
    } else {
      s.append(el('circle', { cx: x, cy: y, r: 60, fill: '#fff', stroke: fa ? ROT : C.INK, 'stroke-width': fa ? 11 : 3 }));
      if (fa) { pfad(s, `M${x - 20},${y - 26} H${x + 16} L${x + 10},${y + 30} H${x - 14} Z`, '#fff', 4); line(s, x - 42, y - 42, x + 42, y + 42, { stroke: ROT, 'stroke-width': 10 }); }
    }
    if (o.namen !== false) wort(s, x, 208, ['Gebot', 'Warnung', 'Verbot'][i], { 'font-weight': 600 });
  });
});

// ---------- Flächen am Niet ----------
/** Projektionsfläche d · s: links Blick auf das Loch, rechts das gedrückte Rechteck. */
export const projektion = (o: { d: string; s: string; A?: string; voll?: boolean; satz?: [string, string] }): Bild => bild(280, 'Gedrückte Fläche an der Lochwand', (s) => {
  const cx = 150, cy = 130;
  rect(s, 40, 40, 220, 180, '#e3e7ec', 1.8);
  s.append(el('circle', { cx, cy, r: 56, fill: C.STAHL, stroke: C.INK, 'stroke-width': KA }));
  s.append(el('path', { d: `M${cx},${cy - 59} A59,59 0 0 1 ${cx},${cy + 59}`, fill: 'none', stroke: C.F, 'stroke-width': 6 }));
  mittellinie(s, 60, cy, 240, cy); mittellinie(s, cx, 56, cx, 204);
  wort(s, cx, 250, 'Blick auf das Loch', { 'font-size': 18, fill: C.GRAU });
  if (o.voll === false) { (o.satz ?? ['Die Lochwand', 'drückt auf den Schaft']).forEach((t, i) => wort(s, 440, 122 + i * 26, t, { fill: C.F })); return; }
  for (const y of [cy - 56, cy + 56]) line(s, cx, y, 470, y, { 'stroke-dasharray': '6 4', stroke: C.GRAU });
  rect(s, 470, cy - 56, 90, 112, '#f9d7e4', 2, { stroke: C.F });
  mV(s, cy - 56, cy + 56, 430, o.d, 470); mH(s, 470, 560, 50, o.s, cy - 56);
  if (o.A) wort(s, 515, cy + 7, o.A, { fill: C.F, 'font-weight': 700, 'font-size': 18 });
  wort(s, 500, 250, 'Rechteck d · s', { 'font-size': 18, fill: C.GRAU });
});
/** n Scherflächen (Kreise), einschnittig. */
export const scherKreise = (n: number, d: string, S1?: string): Bild => bild(200, 'Scherflächen der Niete', (s) => {
  const r = Math.min(40, 250 / n), dx = 600 / n;
  for (let i = 0; i < n; i++) {
    const x = 20 + dx * (i + 0.5);
    s.append(el('circle', { cx: x, cy: 90, r, fill: '#f9d7e4', stroke: C.F, 'stroke-width': 3 }));
    mittellinie(s, x - r - 8, 90, x + r + 8, 90); mittellinie(s, x, 90 - r - 8, x, 90 + r + 8);
  }
  wort(s, 320, 28, `${n} Niete, jeder ${d}`, { fill: C.L });
  if (S1) wort(s, 320, 180, S1, { fill: C.F, 'font-weight': 600, 'font-size': 20 });
});
/** Halbrundniet: Zug im Schaft und Druck der Köpfe auf die Bleche (Koordinaten von nietTeile). */
export const nietZug = (o: { zug?: boolean; druck?: boolean; dl?: string; temp?: string } = {}): Bild => dazu(() => B.nietTeile(undefined, { temp: o.temp }), (s) => {
  if (o.dl) { line(s, 246, 98, 246, 202, { stroke: C.V, 'stroke-width': 4 }); line(s, 294, 98, 294, 202, { stroke: C.V, 'stroke-width': 4 }); txt(s, 440, 226, o.dl, { 'font-size': 20, fill: C.L, 'font-weight': 600 }); }
  if (o.zug) { kraft(s, 270, 142, 270, 106); kraft(s, 270, 158, 270, 194); }
  if (o.druck) for (const x of [226, 314]) { kraft(s, x, 62, x, 97); kraft(s, x, 238, x, 203); }
});
export { ring };
