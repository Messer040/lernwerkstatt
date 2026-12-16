// Schaltbilder mit Bezugspfeilen (Art wie auf dem Arbeitsblatt ABE 1/14: Quelle und Widerstände senkrecht).
// Regel für alle Pfeile: Strom ausserhalb der Quelle von + nach −, Spannungspfeil von + nach − (Elektro-Rechenbuch 3.7.3, Bild 1 und 2).
import { C, blatt, el, line, ref, txt } from '../../../core/draw/svg';

const D = { 'stroke-width': 2 };
const F = 22;
/** ok = richtig, falsch = verkehrt herum, '?' = fehlt (gestrichelt ohne Spitze). Nicht genannt = ok. */
export type Art = 'ok' | 'falsch' | '?';
export type Pfeile = Partial<Record<string, Art>>;

const punkt = (s: SVGSVGElement, x: number, y: number) => s.append(el('circle', { cx: x, cy: y, r: 4.5, fill: C.INK }));

function pfeil(s: SVGSVGElement, art: Art, farbe: 'F' | 'M' | 'L', a: [number, number], b: [number, number]) {
  const [p, q] = art === 'falsch' ? [b, a] : [a, b];
  line(s, p[0], p[1], q[0], q[1], { stroke: C[farbe], 'stroke-width': 3, ...(art === '?' ? { 'stroke-dasharray': '7 5' } : { 'marker-end': ref(s, farbe) }) });
}

/** Quelle (langer Strich = Pluspol) zwischen y1 und y2. */
function quelle(s: SVGSVGElement, x: number, y1: number, y2: number, plusOben: boolean) {
  const ym = (y1 + y2) / 2, lang = plusOben ? ym - 5 : ym + 5, kurz = plusOben ? ym + 5 : ym - 5;
  line(s, x, y1, x, ym - 5, D);
  line(s, x, ym + 5, x, y2, D);
  line(s, x - 24, lang, x + 24, lang, { 'stroke-width': 2 });
  line(s, x - 12, kurz, x + 12, kurz, { 'stroke-width': 4 });
  const v = plusOben ? ['+', '−'] : ['−', '+'];
  txt(s, x - 16, ym - 14, v[0], { 'text-anchor': 'end', 'font-size': F, 'font-weight': 600 });
  txt(s, x - 16, ym + 28, v[1], { 'text-anchor': 'end', 'font-size': F, 'font-weight': 600 });
}

/** Quelle und drei Widerstände parallel mit allen Bezugspfeilen: I, I1 bis I3, U, U1 bis U3. */
export function bezug(plusOben: boolean, pf: Pfeile = {}, titel = 'Parallelschaltung mit Bezugspfeilen') {
  const s = blatt(330, titel);
  const XQ = 70, YT = 70, YB = 300, XR = [260, 400, 540];
  const a = (n: string): Art => pf[n] ?? 'ok';
  line(s, XQ, YT, XR[2], YT, D);
  line(s, XQ, YB, XR[2], YB, D);
  quelle(s, XQ, YT, YB, plusOben);
  // Gesamtstrom in der oberen Leitung
  const [i1, i2]: [number, number][] = plusOben ? [[120, YT - 16], [195, YT - 16]] : [[195, YT - 16], [120, YT - 16]];
  pfeil(s, a('I'), 'M', i1, i2);
  txt(s, 157, YT - 28, 'I', { 'text-anchor': 'middle', fill: C.M, 'font-weight': 600, 'font-size': F });
  const senkrecht = (n: string, farbe: 'F' | 'L', x: number, y1: number, y2: number) =>
    pfeil(s, a(n), farbe, [x, plusOben ? y1 : y2], [x, plusOben ? y2 : y1]);
  senkrecht('U', 'L', XQ + 42, 115, 255);
  txt(s, XQ + 54, 192, 'U', { fill: C.L, 'font-weight': 600, 'font-size': F });
  XR.forEach((x, k) => {
    line(s, x, YT, x, YB, D);
    s.append(el('rect', { x: x - 14, y: 160, width: 28, height: 66, rx: 2, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
    txt(s, x - 22, 200, `R${k + 1}`, { 'text-anchor': 'end', 'font-size': F, 'font-weight': 600 });
    senkrecht(`I${k + 1}`, 'F', x - 16, 88, 138);
    txt(s, x - 26, 121, `I${k + 1}`, { 'text-anchor': 'end', fill: C.F, 'font-weight': 600, 'font-size': F });
    senkrecht(`U${k + 1}`, 'L', x + 32, 115, 255);
    txt(s, x + 42, 192, `U${k + 1}`, { fill: C.L, 'font-weight': 600, 'font-size': F });
    if (k < 2) { punkt(s, x, YT); punkt(s, x, YB); }
  });
  return s;
}

/**
 * Gleichstrommotor an zwei Quellen. G1 ist fertig angeschlossen (+ oben). G2 hat die Klemmen A (oben) und B (unten).
 * fertig = false: G2 ist noch offen und die gesuchten Pfeile fehlen.
 */
export function zweiQuellen(plusOben2: boolean, fertig: boolean, t: { i1: string; i2: string; im: string }) {
  const s = blatt(390, 'Motor an zwei Spannungsquellen');
  const X1 = 110, X2 = 280, XM = 520, YT = 60, YB = 350, A = 130, B = 280;
  line(s, X1, YT, XM, YT, D);
  line(s, X1, YB, XM, YB, D);
  quelle(s, X1, YT, YB, true);
  quelle(s, X2, A, B, plusOben2);
  if (fertig) {
    if (plusOben2) {
      line(s, X2, A, X2, YT, D); line(s, X2, B, X2, YB, D);
      punkt(s, X2, YT); punkt(s, X2, YB);
    } else {
      // A (−) links hinunter zur unteren Leitung, B (+) rechts hinauf zur oberen Leitung
      for (const [x1, y1, x2, y2] of [[X2, A, 215, A], [215, A, 215, YB], [X2, B, 405, B], [405, B, 405, YT]]) line(s, x1, y1, x2, y2, D);
      punkt(s, 215, YB); punkt(s, 405, YT);
    }
  }
  for (const [y, n] of [[A, 'A'], [B, 'B']] as const) {
    s.append(el('circle', { cx: X2, cy: y, r: 6, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
    txt(s, X2 + (n === 'A' ? 14 : -14), y + (n === 'A' ? 8 : 10), n, { 'text-anchor': n === 'A' ? 'start' : 'end', 'font-size': F, 'font-weight': 600 });
  }
  // Motor
  line(s, XM, YT, XM, YB, D);
  s.append(el('circle', { cx: XM, cy: 205, r: 32, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  txt(s, XM, 212, 'M', { 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 600 });
  line(s, XM - 11, 220, XM + 11, 220, { 'stroke-width': 2 });
  const art: Art = fertig ? 'ok' : '?';
  // in der Quelle fliesst der Strom vom Minuspol zum Pluspol
  pfeil(s, 'ok', 'F', [X1 - 20, 152], [X1 - 20, 88]);
  txt(s, X1 - 32, 126, t.i1, { 'text-anchor': 'end', fill: C.F, 'font-weight': 600, 'font-size': F });
  const x2 = X2 + 34;
  pfeil(s, art, 'F', [x2, plusOben2 ? 240 : 170], [x2, plusOben2 ? 170 : 240]);
  txt(s, x2 + 10, 190, t.i2, { fill: C.F, 'font-weight': 600, 'font-size': F });
  pfeil(s, art, 'M', [XM - 18, 80], [XM - 18, 145]);
  txt(s, XM - 28, 120, t.im, { 'text-anchor': 'end', fill: C.M, 'font-weight': 600, 'font-size': F });
  pfeil(s, art, 'L', [XM + 52, 140], [XM + 52, 270]);
  txt(s, XM + 64, 212, 'U', { fill: C.L, 'font-weight': 600, 'font-size': F });
  return s;
}

/** Quelle und zwei Widerstände in Reihe mit den Bezugspfeilen I, U, U1, U2. */
export function bezugReihe(plusOben: boolean, pf: Pfeile = {}, titel = 'Reihenschaltung mit Bezugspfeilen') {
  const s = blatt(310, titel);
  const XQ = 70, YT = 90, YB = 285, XE = 570;
  const a = (n: string): Art => pf[n] ?? 'ok';
  line(s, XQ, YT, XE, YT, D);
  line(s, XE, YT, XE, YB, D);
  line(s, XQ, YB, XE, YB, D);
  quelle(s, XQ, YT, YB, plusOben);
  const waag = (n: string, farbe: 'F' | 'M' | 'L', x1: number, x2: number, y: number) => pfeil(s, a(n), farbe, [plusOben ? x1 : x2, y], [plusOben ? x2 : x1, y]);
  waag('I', 'M', 110, 190, YT - 16);
  txt(s, 150, YT - 28, 'I', { 'text-anchor': 'middle', fill: C.M, 'font-weight': 600, 'font-size': F });
  pfeil(s, a('U'), 'L', [XQ + 46, plusOben ? 125 : 250], [XQ + 46, plusOben ? 250 : 125]);
  txt(s, XQ + 58, 195, 'U', { fill: C.L, 'font-weight': 600, 'font-size': F });
  [280, 450].forEach((x, k) => {
    s.append(el('rect', { x: x - 38, y: YT - 14, width: 76, height: 28, rx: 2, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
    txt(s, x, YT - 26, `R${k + 1}`, { 'text-anchor': 'middle', 'font-size': F, 'font-weight': 600 });
    waag(`U${k + 1}`, 'L', x - 55, x + 55, YT + 38);
    txt(s, x, YT + 68, `U${k + 1}`, { 'text-anchor': 'middle', fill: C.L, 'font-weight': 600, 'font-size': F });
  });
  return s;
}
