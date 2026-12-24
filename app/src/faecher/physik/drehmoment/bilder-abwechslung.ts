// Bilder zu «Abwechslung» im Kapitel Drehmoment (22.12.2026). Eigene Motive, schematisch, nicht massstäblich.
// Referenzen: K0460 (Seilwinde), K0467 (Winkelprofil mit Teilflächen), K0469 (Blech mit Durchbruch und Bohrung),
// K0471 (Gleichgewichtsarten). Koordinaten und Formelzeichen x_s, y_s, S wie Tabellenbuch Metall S. 28.
// Farben: Kräfte magenta, Längen blau, Momente grün, Schwerpunkt violett.
import { C, LB, blatt, boden, bolzen, el, gross, kiste, kraft, line, massH, massV, mittellinie, moment, ref, sechskant, seil, strichpunkt, txt } from '../../../core/draw/svg';
import { freistellen } from '../bild-hilfe';

type S = SVGSVGElement;
type A = Record<string, string | number>;
const HOF: A = { 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 4, 'stroke-linejoin': 'round' };
const R = (s: S, x: number, y: number, w: number, h: number, a: A = {}) =>
  s.append(el('rect', { x, y, width: w, height: h, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit, ...a }));
const K = (s: S, cx: number, cy: number, r: number, a: A = {}) =>
  s.append(el('circle', { cx, cy, r, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit, ...a }));
/** Schwerpunkt: kleiner Kreis mit S. */
function schwer(s: S, x: number, y: number, lab = 'S', dx = 10, dy = -8) {
  K(s, x, y, 5, { fill: '#fff', stroke: C.R });
  txt(s, x + dx, y + dy, lab, { fill: C.R, 'font-weight': 700, ...HOF });
}

/** Seilwinde von vorn: Seil links an der Trommel, Kurbel waagrecht nach rechts. r1 = Hebelarm bis Seilmitte. */
export function seilwinde(o: { D: string; ds: string; l: string; F1: string; F2: string; r1?: string }): S {
  const s = blatt(344, 'Seilwinde mit Kurbel von vorn');
  const cx = 230, cy = 166, rT = 62, d = 16, xS = cx - rT - d / 2, xK = 500; // rechts Platz für «F_2 = …»
  // Lagerbock
  s.append(el('polygon', { points: `${cx - 22},${cy} ${cx + 22},${cy} ${cx + 60},${cy + 130} ${cx - 34},${cy + 130}`, fill: C.GESTELL, stroke: '#555', 'stroke-width': LB.breit }));
  boden(s, cx - 60, cy + 130, 170, 12);
  // Seil auf der Trommel und ablaufend (Seildicke sichtbar)
  K(s, cx, cy, rT + d, { fill: '#d9c08a', stroke: '#7a6230', 'stroke-width': 1.5 });
  R(s, xS - d / 2, cy, d, 76, { fill: '#d9c08a', stroke: '#7a6230', 'stroke-width': 1.5 });
  K(s, cx, cy, rT);
  kiste(s, xS - 26, cy + 76, 52, 40);
  mittellinie(s, cx - rT - 24, cy, cx + rT + 24, cy);
  mittellinie(s, cx, cy - rT - 24, cx, cy + rT + 24);
  // Kurbel
  R(s, cx - 13, cy - 9, xK - cx + 26, 18, { rx: 9, fill: '#c9d6e6' });
  bolzen(s, cx, cy);
  K(s, xK, cy, 11, { fill: C.HOLZ, stroke: '#555' });
  txt(s, cx + 12, cy + 34, 'D', { 'font-weight': 700, ...HOF });
  kraft(s, xK, cy + 14, xK, cy + 84, o.F2, xK + 12, cy + 66);
  kraft(s, xS, cy + 118, xS, cy + 172, o.F1, xS - 12, cy + 160, { 'text-anchor': 'end' });
  massH(s, cx - rT, cx + rT, 62, o.D, cy, cy, { aussen: !!o.r1 }); // mit r_1: Zahl daneben, sonst liefe die Hilfslinie durch
  massH(s, cx, xK, cy + 112, o.l, cy + 12, cy + 88);
  txt(s, xS - 24, cy + 40, o.ds, { 'text-anchor': 'end', fill: C.L });
  line(s, xS - 20, cy + 34, xS - d / 2, cy + 34);
  if (o.r1) { massH(s, xS, cx, 28, o.r1, cy, cy); freistellen(s, o.r1); }
  return gross(s, 18);
}

/** Turmdrehkran: Last an der Ausladung l, Lastmoment um D. */
export function kran(o: { l: string; F: string; M: string }): S {
  const s = blatt(330, 'Turmdrehkran mit Ausladung');
  const xD = 150, yA = 90, yB = 296, xL = 500;
  boden(s, 70, yB, 500, 12);
  R(s, xD - 40, yB - 16, 80, 16, { fill: C.GESTELL, stroke: '#555' });
  // Mast und Ausleger als Fachwerk
  const gelb = { stroke: '#8a6a00', 'stroke-width': 2.5 };
  for (const x of [xD - 14, xD + 14]) line(s, x, yA, x, yB - 16, gelb);
  for (let y = yA; y < yB - 40; y += 30) { line(s, xD - 14, y, xD + 14, y + 30, gelb); }
  for (const y of [yA - 12, yA + 8]) line(s, 60, y, 580, y, gelb);
  for (let x = 60; x < 570; x += 40) { line(s, x, yA + 8, x + 20, yA - 12, gelb); line(s, x + 20, yA - 12, x + 40, yA + 8, gelb); }
  R(s, 56, yA + 8, 44, 40, { fill: '#9aa3ad', stroke: '#444' });
  bolzen(s, xD, yA);
  txt(s, xD + 24, yA + 36, 'D', { 'font-weight': 700 });
  R(s, xL - 18, yA + 8, 36, 10, { fill: C.GESTELL, stroke: '#555' });
  seil(s, xL, yA + 18, xL, yA + 80);
  kiste(s, xL - 28, yA + 80, 56, 40);
  kraft(s, xL, yA + 124, xL, yA + 182, o.F, xL - 12, yA + 168, { 'text-anchor': 'end' });
  moment(s, xD, yA, 40, true);
  txt(s, xD + 52, yA - 28, o.M, { fill: C.M, 'font-weight': 600 });
  massH(s, xD, xL, 24, o.l, yA - 14, yA - 14);
  return gross(s, 18);
}

/** Wagen wird rechts angehoben und dreht um die linke Achse D. */
export function wagen(p: { L: number; a: number }, o: { F: string; FG: string; lG: string; lF: string }): S {
  const s = blatt(330, 'Wagen wird an einem Ende angehoben');
  const k = 470 / p.L, x0 = 80, xE = x0 + p.L * k, xD = x0 + ((p.L - p.a) / 2) * k, xV = xD + p.a * k, xM = (x0 + xE) / 2, yU = 160;
  boden(s, 40, yU + 34, 560, 12);
  R(s, x0, yU - 86, xE - x0, 86, { rx: 8, fill: '#dbe6f2' });
  for (let i = 0; i < 6; i++) R(s, x0 + 24 + i * 76, yU - 72, 44, 30, { fill: '#fff', 'stroke-width': 1.5 });
  for (const x of [xD, xV]) { K(s, x, yU + 14, 20, { fill: C.GESTELL, stroke: '#444' }); K(s, x, yU + 14, 4, { fill: '#fff', stroke: '#444' }); }
  txt(s, xD - 26, yU + 28, 'D', { 'font-weight': 700, 'text-anchor': 'end' });
  schwer(s, xM, yU - 24);
  kraft(s, xM, yU - 18, xM, yU + 50, o.FG, xM + 12, yU + 24, HOF);
  kraft(s, xE, yU + 60, xE, yU + 4, o.F, xE - 12, yU + 70, { 'text-anchor': 'end', ...HOF });
  massH(s, xD, xM, 236, o.lG, yU + 14, yU + 54);
  massH(s, xD, xE, 268, o.lF, yU + 14, yU + 64);
  massH(s, xD, xV, 40, `Achsabstand ${p.a} m`, yU + 14, yU + 14);
  return gross(s, 18);
}

/** Schraube am Flansch mit Drehmomentschlüssel. */
export function anziehen(o: { M: string; F: string; l: string }): S {
  const s = blatt(300, 'Schraube am Flansch mit Schlüssel anziehen');
  const cx = 150, cy = 150, xF = 520;
  K(s, cx, cy, 84, { fill: '#dfe5ec' });
  K(s, cx, cy, 52, { fill: 'none', stroke: C.GRAU, 'stroke-width': 1, 'stroke-dasharray': strichpunkt(2 * Math.PI * 52, { zu: true }) });
  R(s, cx - 8, cy - 11, xF - cx + 34, 22, { rx: 11, fill: '#c9d6e6' });
  R(s, xF - 60, cy - 13, 100, 26, { rx: 10, fill: '#3b4654', stroke: '#222' });
  K(s, cx, cy, 34, { fill: '#c9d6e6' });
  sechskant(s, cx, cy, 22);
  bolzen(s, cx, cy);
  kraft(s, xF, cy + 16, xF, cy + 88, o.F, xF - 12, cy + 70, { 'text-anchor': 'end' });
  massH(s, cx, xF, 40, o.l, cy - 36, cy - 16);
  moment(s, cx, cy, 64, true);
  txt(s, cx + 72, cy + 66, o.M, { fill: C.M, 'font-weight': 600, ...HOF });
  return gross(s, 18);
}

/** Mast mit zwei Antennen im Wind. h1 = Mass zwischen den Antennen, h2 = Mass bis zur unteren Antenne. */
export function mast(o: { h1: string; h2: string; F1: string; F2: string; M: string; ges?: string }): S {
  const s = blatt(400, 'Antennenmast mit zwei Windkräften');
  const x = 330, yT = 60, y2 = 160, yE = 340;
  boden(s, 230, yE, 200, 26);
  R(s, x - 6, yT - 14, 12, yE - yT + 14, { fill: '#c9d6e6' });
  // obere Antenne: kurzer Stab, untere Antenne: Rechen
  R(s, x - 10, yT - 34, 20, 50, { rx: 6, fill: C.GESTELL, stroke: '#555' });
  line(s, x - 14, y2, x + 110, y2, { stroke: '#555', 'stroke-width': 5 });
  for (let i = 0; i < 5; i++) line(s, x + 26 + i * 20, y2 - 22 + i * 2, x + 26 + i * 20, y2 + 22 - i * 2, { stroke: '#555', 'stroke-width': 3 });
  bolzen(s, x, yE);
  txt(s, x + 16, yE - 10, 'E', { 'font-weight': 700 });
  kraft(s, x - 90, yT, x - 14, yT, o.F1, x - 96, yT + 6, { 'text-anchor': 'end' });
  kraft(s, x - 90, y2, x - 14, y2, o.F2, x - 96, y2 + 6, { 'text-anchor': 'end' });
  massV(s, yT, y2, x + 160, o.h1, x + 12);
  massV(s, y2, yE, x + 160, o.h2, x + 112);
  if (o.ges) massV(s, yT, yE, x + 200, o.ges, x + 12);
  moment(s, x, yE, 46, true);
  txt(s, x - 56, yE - 18, o.M, { fill: C.M, 'font-weight': 600, 'text-anchor': 'end' });
  return gross(s, 18);
}

/** Winkelprofil im Koordinatensystem mit Teilflächen A_1 (unten) und A_2 (oben). */
export function winkel(p: { b: number; h: number; t: number }, o: { s?: { x: number; y: number; lx: string; ly: string } } = {}): S {
  const s = blatt(410, 'Winkelprofil mit zwei Teilflächen');
  const k = Math.min(330 / p.b, 230 / p.h), x0 = 190, y0 = 310, X = (v: number) => x0 + v * k, Y = (v: number) => y0 - v * k;
  R(s, X(0), Y(p.t), p.b * k, p.t * k, { fill: '#cfe3f5' });
  R(s, X(0), Y(p.h), p.t * k, (p.h - p.t) * k, { fill: '#e4d9f3' });
  const achse = { stroke: C.INK, 'stroke-width': LB.schmal, 'marker-end': ref(s, 'D') };
  line(s, x0, y0, X(p.b) + 80, y0, achse);
  line(s, x0, y0, x0, Y(p.h) - 44, achse);
  txt(s, X(p.b) + 84, y0 + 6, 'x');
  txt(s, x0 - 8, Y(p.h) - 30, 'y', { 'text-anchor': 'end' });
  txt(s, X(p.b * 0.72), Y(p.t / 2) + 6, 'A_1', { 'font-weight': 700, 'text-anchor': 'middle' });
  txt(s, X(p.t / 2), Y(p.h * 0.72), 'A_2', { 'font-weight': 700, 'text-anchor': 'middle' });
  massH(s, X(0), X(p.b), y0 + 46, String(p.b), y0 + 2);
  massH(s, X(0), X(p.t), Y(p.h) - 22, String(p.t), Y(p.h), Y(p.h), { aussen: true });
  massV(s, Y(p.h), Y(0), x0 - 50, String(p.h), x0 - 2);
  massV(s, Y(p.t), Y(0), X(p.b) + 46, String(p.t), X(p.b) + 2);
  if (o.s) {
    const { x, y, lx, ly } = o.s;
    schwer(s, X(x), Y(y));
    line(s, X(x), Y(y) + 5, X(x), y0, { stroke: C.R, 'stroke-dasharray': '6 4' });
    line(s, X(x) - 5, Y(y), x0, Y(y), { stroke: C.R, 'stroke-dasharray': '6 4' });
    txt(s, X(p.t) + 60, Y(p.h * 0.8), lx, { fill: C.R, 'font-weight': 600 });
    txt(s, X(p.t) + 60, Y(p.h * 0.8) + 28, ly, { fill: C.R, 'font-weight': 600 });
  }
  return gross(s, 18);
}

export interface Blech { L: number; b: number; xn: number; ln: number; bn: number; xd: number; d: number }
/** Blechstreifen mit rechteckigem Durchbruch und Bohrung. */
export function blech(p: Blech, o: { xs?: number; lab?: string } = {}): S {
  const s = blatt(390, 'Blechstreifen mit Durchbruch und Bohrung');
  const k = 440 / p.L, x0 = 110, yM = 160, X = (v: number) => x0 + v * k, hb = (p.b * k) / 2;
  R(s, x0, yM - hb, p.L * k, 2 * hb, { fill: '#c6d3e2' });
  R(s, X(p.xn), yM - (p.bn * k) / 2, p.ln * k, p.bn * k, { fill: '#fff' });
  K(s, X(p.xd), yM, (p.d * k) / 2, { fill: '#fff' });
  mittellinie(s, x0 - 14, yM, X(p.L) + 14, yM);
  mittellinie(s, X(p.xd), yM - (p.d * k) / 2 - 10, X(p.xd), yM + (p.d * k) / 2 + 10);
  massH(s, X(p.xd - p.d / 2), X(p.xd + p.d / 2), yM - hb - 32, `⌀ ${p.d}`, yM, yM);
  massV(s, yM - hb, yM + hb, x0 - 46, String(p.b), x0 - 2);
  massV(s, yM - (p.bn * k) / 2, yM + (p.bn * k) / 2, X(p.xn) - 22, String(p.bn), X(p.xn) - 2);
  const y1 = yM + hb + 40;
  massH(s, x0, X(p.xn), y1, String(p.xn), yM + hb, yM + (p.bn * k) / 2);
  massH(s, X(p.xn), X(p.xn + p.ln), y1, String(p.ln), yM + (p.bn * k) / 2, yM + (p.bn * k) / 2);
  massH(s, x0, X(p.xd), y1 + 32, String(p.xd), yM + hb, yM);
  massH(s, x0, X(p.L), y1 + 64, String(p.L), yM + hb);
  if (o.xs) {
    schwer(s, X(o.xs), yM, 'S', 10, -12);
    line(s, X(o.xs), yM - 5, X(o.xs), yM - hb - 30, { stroke: C.R, 'stroke-dasharray': '6 4' });
    txt(s, X(o.xs), yM - hb - 38, o.lab ?? '', { fill: C.R, 'font-weight': 600, 'text-anchor': 'middle' });
  }
  return gross(s, 18);
}

export type Lage = 'stabil' | 'labil' | 'indifferent';
/** Drei Felder mit Kugel: Mulde (stabil), Kuppe (labil), Ebene (indifferent). */
export function kugeln(r: Lage[], namen = false): S {
  const s = blatt(namen ? 220 : 190, 'Kugel in drei Lagen');
  r.forEach((art, i) => {
    const cx = 115 + i * 205, y = 120, w = 78;
    const d = art === 'indifferent' ? `M${cx - w},${y} L${cx + w},${y}` : art === 'labil' ? `M${cx - w},${y + 34} Q${cx},${y - 34} ${cx + w},${y + 34}` : `M${cx - w},${y - 34} Q${cx},${y + 34} ${cx + w},${y - 34}`;
    s.append(el('path', { d: `${d} L${cx + w},${y + 48} L${cx - w},${y + 48} z`, fill: '#e2d9c8', stroke: 'none' }));
    s.append(el('path', { d, fill: 'none', stroke: '#6b5a3a', 'stroke-width': 3 }));
    K(s, cx, y - 27, 26);
    K(s, cx, y - 27, 3.5, { fill: '#fff', stroke: C.R });
    txt(s, cx - w, 40, `Bild ${i + 1}`, { 'font-weight': 700 });
    if (namen) txt(s, cx, 204, art, { 'text-anchor': 'middle', fill: C.R, 'font-weight': 600 });
  });
  return gross(s, 18);
}
