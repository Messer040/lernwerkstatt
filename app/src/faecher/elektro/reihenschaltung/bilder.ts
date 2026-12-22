// Schaltbilder für das Kapitel Reihenschaltung.
// Farben: Gesamtspannung blau, Teilspannung magenta, Strom grün.
import { C, blatt, el, line, ref, txt } from '../../../core/draw/svg';

export type Typ = 'R' | 'lampe' | 'spule' | 'led';
export interface Teil {
  name: string;
  /** Wert über dem Bauteil, z. B. «470 Ω» */
  wert?: string;
  /** Teilspannung unter dem Bauteil, z. B. «U1 = ?» */
  u?: string;
  typ?: Typ;
  /** Schalter parallel zum Bauteil (überbrückt es, wenn zu) */
  schalter?: string;
}

const XL = 130, XR = 590, YT = 100, YB0 = 250, X0 = 205, X1 = 580;
const draht = { 'stroke-width': 1.8 };

function bauteil(s: SVGSVGElement, cx: number, t: Teil, fs = 15) {
  const typ = t.typ ?? 'R';
  if (typ === 'lampe') {
    s.append(el('circle', { cx, cy: YT, r: 16, fill: '#fff6c8', stroke: C.INK, 'stroke-width': 1.6 }));
    line(s, cx - 11, YT - 11, cx + 11, YT + 11, { 'stroke-width': 1.4 });
    line(s, cx - 11, YT + 11, cx + 11, YT - 11, { 'stroke-width': 1.4 });
    line(s, cx - 30, YT, cx - 16, YT, draht);
    line(s, cx + 16, YT, cx + 30, YT, draht);
    txt(s, cx, YT - 22, t.name, { 'text-anchor': 'middle', 'font-size': fs, 'font-weight': 600 });
    return;
  }
  if (typ === 'led') {
    s.append(el('rect', { x: cx - 30, y: YT - 16, width: 60, height: 32, rx: 4, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
    s.append(el('polygon', { points: `${cx - 8},${YT - 9} ${cx - 8},${YT + 9} ${cx + 7},${YT}`, fill: C.INK }));
    line(s, cx + 8, YT - 9, cx + 8, YT + 9, { 'stroke-width': 2 });
    line(s, cx + 14, YT - 4, cx + 24, YT - 12, { 'stroke-width': 1.2, 'marker-end': ref(s, 'D') });
    txt(s, cx, YT - 24, t.name, { 'text-anchor': 'middle', 'font-size': fs, 'font-weight': 600 });
    return;
  }
  const spule = typ === 'spule';
  s.append(el('rect', { x: cx - 30, y: YT - 13, width: 60, height: 26, rx: 3, fill: spule ? '#d7dbe2' : '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
  txt(s, cx, YT + 5, t.name, { 'text-anchor': 'middle', 'font-weight': 600, 'font-size': fs + 1 });
}

/** Reihenschaltung: Quelle links, bis 4 Bauteile oben, Gesamtspannung unten. */
/** Messpunkte A, B, C … auf der oberen Leitung: vor dem ersten Bauteil, zwischen den Bauteilen, nach dem letzten. */
export const PUNKTE = 'ABCDEF';

export function reihe(teile: Teil[], o: { U?: string; I?: string; titel?: string; zellen?: string; punkte?: boolean; messen?: [number, number]; gross?: boolean; pol?: boolean; spannen?: { von: number; bis: number; text: string }[] } = {}) {
  const fs = o.gross ? 17 : 15;
  // spannen: gemessene Spannung über mehreren Bauteilen (Nummern ab 0), je eine Zeile unter den Teilspannungen
  const zeilen = o.spannen?.length ?? 0, YB = YB0 + zeilen * 44, q = zeilen * 22;
  const s = blatt(50 + YB, o.titel ?? 'Reihenschaltung');
  const n = teile.length, d = (X1 - X0) / n;
  const xs = teile.map((_, i) => X0 + (i + 0.5) * d);

  // Leitungen
  line(s, XL, YT, xs[0] - 30, YT, draht);
  xs.forEach((x, i) => line(s, x + 30, YT, i < n - 1 ? xs[i + 1] - 30 : XR, YT, draht));
  line(s, XR, YT, XR, YB, draht);
  line(s, XL, YB, XR, YB, draht);
  line(s, XL, YT, XL, 145 + q, draht);
  line(s, XL, 205 + q, XL, YB, draht);

  // Quelle
  s.append(el('rect', { x: XL - 26, y: 145 + q, width: 52, height: 60, rx: 6, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
  txt(s, XL, 181 + q, 'G', { 'text-anchor': 'middle', 'font-weight': 600, 'font-size': 18 });
  if (o.pol) {
    txt(s, XL - 12, 137 + q, '+', { 'text-anchor': 'end', 'font-size': fs, 'font-weight': 600 });
    txt(s, XL - 12, 223 + q, '−', { 'text-anchor': 'end', 'font-size': fs, 'font-weight': 600 });
  }
  if (o.zellen) txt(s, XL + 34, 181, o.zellen, { 'font-size': fs });

  teile.forEach((t, i) => {
    const x = xs[i];
    bauteil(s, x, t, fs);
    if (t.schalter) {
      line(s, x - 38, YT, x - 38, YT - 40, draht);
      line(s, x + 38, YT, x + 38, YT - 40, draht);
      line(s, x - 38, YT - 40, x - 12, YT - 40, draht);
      line(s, x - 12, YT - 40, x + 10, YT - 54, { 'stroke-width': 2 });
      line(s, x + 14, YT - 40, x + 38, YT - 40, draht);
      [x - 38, x + 38].forEach((cx) => s.append(el('circle', { cx, cy: YT, r: 3, fill: C.INK })));
      txt(s, x, YT - 62, t.schalter, { 'text-anchor': 'middle', 'font-size': fs });
    } else if (t.wert) {
      txt(s, x, (t.typ ?? 'R') === 'R' || t.typ === 'spule' ? YT - 22 : YT - 44, t.wert, { 'text-anchor': 'middle', 'font-size': fs });
    }
    if (t.u) {
      line(s, x - 28, YT + 28, x + 28, YT + 28, { stroke: C.F, 'stroke-width': 3, 'marker-end': ref(s, 'F') });
      txt(s, x, YT + 50 + (fs - 13), t.u, { 'text-anchor': 'middle', fill: C.F, 'font-weight': 600, 'font-size': fs });
    }
  });

  o.spannen?.forEach((m, i) => {
    const y = YT + 84 + i * 44, xa = xs[m.von] - 34, xb = xs[m.bis] + 34;
    line(s, xa, y, xb, y, { stroke: C.F, 'stroke-width': 3, 'marker-end': ref(s, 'F') });
    txt(s, (xa + xb) / 2, y + 22, m.text, { 'text-anchor': 'middle', fill: C.F, 'font-weight': 600, 'font-size': fs });
  });

  // Messpunkte A, B, C … (unter der Leitung) und optional ein Voltmeter zwischen zwei Punkten
  if (o.punkte) {
    const px = [xs[0] - 42, ...xs.slice(0, -1).map((x, i) => (x + xs[i + 1]) / 2), xs[n - 1] + 42];
    px.forEach((x, i) => {
      s.append(el('circle', { cx: x, cy: YT, r: 4, fill: C.INK }));
      txt(s, x, YT + 24, PUNKTE[i], { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 16 });
    });
    if (o.messen) {
      const [a, b] = o.messen, xa = px[a], xb = px[b], ym = YT + 78, xm = (xa + xb) / 2;
      line(s, xa, YT + 30, xa, ym, { stroke: C.GRAU, 'stroke-dasharray': '4 3' });
      line(s, xb, YT + 30, xb, ym, { stroke: C.GRAU, 'stroke-dasharray': '4 3' });
      line(s, xa, ym, xm - 18, ym, { stroke: C.GRAU });
      line(s, xm + 18, ym, xb, ym, { stroke: C.GRAU });
      s.append(el('circle', { cx: xm, cy: ym, r: 17, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
      txt(s, xm, ym + 6, 'V', { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 17 });
    }
  }

  // Strom oben links
  if (o.I) {
    line(s, XL + 8, YT - 12, xs[0] - (teile[0].schalter ? 50 : 38), YT - 12, { stroke: C.M, 'stroke-width': 3, 'marker-end': ref(s, 'M') });
    txt(s, XL + 2, YT - 22, o.I, { fill: C.M, 'font-weight': 600, 'font-size': fs });
  }
  // Gesamtspannung unten
  if (o.U) {
    line(s, X0, YB - 32, X1, YB - 32, { stroke: C.L, 'stroke-width': 3, 'marker-end': ref(s, 'L') });
    txt(s, (X0 + X1) / 2, YB + 26, o.U, { 'text-anchor': 'middle', fill: C.L, 'font-weight': 600, 'font-size': fs + 1 });
  }
  return s;
}
