// Schaltbare Getriebe: Schieberad-Getriebe und Kupplungs-Getriebe in der Seitenansicht.
// Eigene, vereinfachte Zeichnungen (keine Buchbilder).
// Oben die Antriebswelle mit z1, z3, z5. Unten die Abtriebswelle mit z2, z4, z6 (fest auf der Welle).
// Kraftfluss magenta. Schaltweg blau. Kupplungen braun.
import { C, blatt, el, ref, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
export type Stufe3 = 1 | 2 | 3;

const YA = 150; // Antriebswelle
const YB = 280; // Abtriebswelle
const AB = YB - YA; // Achsabstand im Bild
const XS = [200, 330, 460]; // Lage der Räder auf der Abtriebswelle
const BLOCK = [0, 45, 90]; // Abstand der Räder im Schiebeblock
const KUPPL = '#b07a45', KUPPL_R = '#6e4a22';
const SUB = ['₁', '₂', '₃', '₄', '₅', '₆'];

/** Standard-Zähnezahlen: in jeder Stufe gleiche Summe, also gleicher Achsabstand. */
export const Z_STANDARD: [number, number][] = [[18, 72], [36, 54], [54, 36]];

const rect = (s: S, x: number, y: number, w: number, h: number, fill: string, stroke: string, sw = 1.3) =>
  s.append(el('rect', { x, y, width: w, height: h, fill, stroke, 'stroke-width': sw }));

/** Zahnrad in der Seitenansicht mit Zahnlücken-Strichen am Rand. */
function rad(s: S, x: number, y: number, r: number, hell = false) {
  rect(s, x - 11, y - r, 22, 2 * r, hell ? '#d6e6f7' : C.STAHL, C.STAHLRAND);
  s.append(el('line', { x1: x - 11, y1: y - r + 6, x2: x + 11, y2: y - r + 6, stroke: C.STAHLRAND, 'stroke-width': 0.8 }));
  s.append(el('line', { x1: x - 11, y1: y + r - 6, x2: x + 11, y2: y + r - 6, stroke: C.STAHLRAND, 'stroke-width': 0.8 }));
}

function welle(s: S, x1: number, x2: number, y: number) {
  rect(s, x1, y - 9, x2 - x1, 18, '#cfd6de', '#59636e');
  s.append(el('line', { x1: x1 - 12, y1: y, x2: x2 + 12, y2: y, stroke: C.GRAU, 'stroke-width': 0.8, 'stroke-dasharray': '12 3 2 3' }));
}

function rahmen(s: S, titel: string) {
  s.append(el('rect', { x: 120, y: 18, width: 470, height: 402, rx: 14, fill: 'none', stroke: '#9aa5b1', 'stroke-width': 3 }));
  // Motor links
  rect(s, 18, YA - 30, 84, 60, '#cfe3c8', '#4c7a3f', 1.5);
  for (let x = 26; x < 98; x += 8) s.append(el('line', { x1: x, y1: YA - 26, x2: x, y2: YA + 26, stroke: '#4c7a3f', 'stroke-width': 0.8 }));
  txt(s, 60, YA + 48, 'Motor', { 'font-size': 13, 'text-anchor': 'middle', fill: C.GRAU });
  txt(s, 610, YB - 20, 'Abtrieb', { 'font-size': 13, 'text-anchor': 'end', fill: C.GRAU });
  txt(s, 132, 440, titel, { 'font-size': 13, fill: C.GRAU });
}

function zLabel(s: S, n: number, x: number, y: number) {
  txt(s, x, y, 'z' + SUB[n - 1], { 'font-size': 15, 'text-anchor': 'middle', 'font-style': 'italic' });
}

function kraftfluss(s: S, xRad: number, xEin = 104) {
  const d = `M${xEin},${YA + 3} L${xRad - 4},${YA + 3} L${xRad - 4},${YB + 3} L600,${YB + 3}`;
  s.append(el('path', { d, fill: 'none', stroke: C.F, 'stroke-width': 4, 'stroke-linejoin': 'round', opacity: 0.9 }));
  s.append(el('path', { d: `M600,${YB - 4} L614,${YB + 3} L600,${YB + 10}z`, fill: C.F }));
}

/** Radien aus den Zähnezahlen: r1 + r2 = Achsabstand. */
const radien = (zs: [number, number][]) => zs.map(([a, b]) => [AB * a / (a + b), AB * b / (a + b)] as [number, number]);

/**
 * Schieberad-Getriebe: Der Räderblock z1–z3–z5 sitzt verschiebbar auf der Antriebswelle.
 * stufe = welches Radpaar im Eingriff ist. fluss: Kraftfluss zeigen. zahlen: Zähnezahlen statt nur z1…z6 anschreiben.
 */
export function schieberad(stufe: Stufe3, o: { zs?: [number, number][]; fluss?: boolean; zahlen?: boolean; titel?: string } = {}): S {
  const s = blatt(450, o.titel ?? 'Schieberad-Getriebe');
  const zs = o.zs ?? Z_STANDARD;
  const R = radien(zs);
  rahmen(s, 'Schieberad-Getriebe: Räderblock wird axial verschoben');
  welle(s, 100, 560, YA);
  welle(s, 150, 610, YB);
  // Keilwelle andeuten (Block kann gleiten)
  rect(s, 180, YA - 11, 300, 22, '#bcd9f2', '#7aa6cf', 1);
  const B = XS[stufe - 1] - BLOCK[stufe - 1];
  // Nabe des Blocks
  rect(s, B - 12, YA - 22, BLOCK[2] + 34, 44, '#9fb8d4', C.STAHLRAND);
  // Abtriebsräder (fest)
  XS.forEach((x, i) => {
    rad(s, x, YB, R[i][1]);
    zLabel(s, 2 * i + 2, x, YB + R[i][1] + 20);
    if (o.zahlen) txt(s, x + 16, YB + R[i][1] - 4, String(zs[i][1]), { 'font-size': 13, fill: C.GRAU });
  });
  // Räder im Block
  BLOCK.forEach((d, i) => {
    rad(s, B + d, YA, R[i][0]);
    zLabel(s, 2 * i + 1, B + d, YA - R[i][0] - 8);
  });
  if (o.zahlen) BLOCK.forEach((d, i) => txt(s, B + d - 14, YA - R[i][0] + 12, String(zs[i][0]), { 'font-size': 13, fill: C.GRAU, 'text-anchor': 'end' }));
  // Schaltgabel und Schaltweg
  const xm = B + BLOCK[2] + 17;
  s.append(el('line', { x1: xm, y1: YA - 22, x2: xm, y2: 34, stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('circle', { cx: xm, cy: 34, r: 6, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  [-1, 1].forEach((r) => s.append(el('line', { x1: xm + r * 8, y1: 34, x2: xm + r * 70, y2: 34, stroke: C.L, 'stroke-width': 4, 'marker-end': ref(s, 'L') })));
  if (o.fluss !== false) kraftfluss(s, XS[stufe - 1]);
  return s;
}

/**
 * Kupplungs-Getriebe: Alle Räder sind immer im Eingriff. z1, z3, z5 drehen lose auf der Antriebswelle.
 * Die geschlossene Kupplung (K1, K2 oder K3) verbindet ihr Rad mit der Welle.
 */
export function kupplung(zu: Stufe3 | null, o: { zs?: [number, number][]; fluss?: boolean; titel?: string } = {}): S {
  const s = blatt(450, o.titel ?? 'Kupplungs-Getriebe');
  const zs = o.zs ?? Z_STANDARD;
  const R = radien(zs);
  rahmen(s, 'Kupplungs-Getriebe: alle Räder immer im Eingriff · ' + (zu ? `geschlossen: K${zu}` : 'alle Kupplungen offen'));
  welle(s, 100, 560, YA);
  welle(s, 150, 610, YB);
  XS.forEach((x, i) => {
    const k = i + 1, offen = zu !== k;
    // Losrad mit Lager (heller Ring auf der Welle)
    rect(s, x - 11, YA - 12, 22, 24, '#eef3f8', '#7aa6cf', 1);
    rad(s, x, YA, R[i][0], offen);
    rect(s, x - 11, YA - 12, 22, 24, '#eef3f8', '#7aa6cf', 1);
    zLabel(s, 2 * i + 1, x, YA - R[i][0] - 8);
    rad(s, x, YB, R[i][1]);
    zLabel(s, 2 * i + 2, x, YB + R[i][1] + 20);
    // Kupplung links vom Rad: Scheibe am Rad und Scheibe auf der Welle
    const xr = x - 11;
    rect(s, xr - 8, YA - 26, 8, 52, KUPPL, KUPPL_R);
    const spalt = offen ? 9 : 0;
    rect(s, xr - 16 - spalt, YA - 26, 8, 52, KUPPL, KUPPL_R);
    rect(s, xr - 26 - spalt, YA - 12, 10, 24, '#9fb8d4', C.STAHLRAND);
    txt(s, xr - 14, YA + 46, 'K' + k, { 'font-size': 14, 'text-anchor': 'middle', 'font-weight': 600, fill: offen ? C.GRAU : KUPPL_R });
  });
  if (zu && o.fluss !== false) kraftfluss(s, XS[zu - 1]);
  return s;
}
