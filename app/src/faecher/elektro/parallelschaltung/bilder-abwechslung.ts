// Bild zu «Abwechslung Runde 2»: Lampen an einer langen Leitung mit Unterbruch in einer Ader.
// Referenz: K0644 (Lampe als Kreis mit Kreuz, Leitungen rechtwinklig), K0668 (Knotenpunkte).
import { C, blatt, el, line, ref, txt } from '../../../core/draw/svg';

const D = { 'stroke-width': 1.8 };
const FS = 18;

/** Drei Lampen parallel. bruch = 1: Unterbruch zwischen Abzweig 1 und 2, 2: zwischen Abzweig 2 und 3. oben: Bruch im Hinleiter. */
export function leitungBruch(o: { r: string[]; i: string[]; an: boolean[]; bruch: 1 | 2; oben: boolean; U: string; I: string }) {
  const s = blatt(330, 'Drei Lampen, Leitung unterbrochen');
  const XQ = 90, YT = 80, YB = 290, YM = 185, xs = [220, 375, 530];
  const xb = (xs[o.bruch - 1] + xs[o.bruch]) / 2 + 8;
  for (const [y, hier] of [[YT, o.oben], [YB, !o.oben]] as [number, boolean][]) {
    if (!hier) { line(s, XQ, y, xs[2], y, D); continue; }
    line(s, XQ, y, xb - 16, y, D);
    line(s, xb + 16, y, xs[2], y, D);
    for (const k of [-1, 1]) line(s, xb + k * 16 - 5, y - 9, xb + k * 16 + 5, y + 9, { stroke: C.V, 'stroke-width': 3 });
    txt(s, xb, y === YT ? y - 20 : y + 30, 'Unterbruch', { 'text-anchor': 'middle', fill: C.V, 'font-weight': 600, 'font-size': FS });
  }
  line(s, XQ, YT, XQ, YM - 30, D);
  line(s, XQ, YM + 30, XQ, YB, D);
  s.append(el('rect', { x: XQ - 26, y: YM - 30, width: 52, height: 60, rx: 6, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
  txt(s, XQ, YM + 6, 'G', { 'text-anchor': 'middle', 'font-weight': 600, 'font-size': FS });
  txt(s, XQ + 10, YM - 38, '+', { 'font-size': FS, 'font-weight': 600 });
  txt(s, XQ + 10, YM + 50, '−', { 'font-size': FS, 'font-weight': 600 });
  line(s, 48, YT + 14, 48, YB - 14, { stroke: C.L, 'stroke-width': 3, 'marker-end': ref(s, 'L') });
  txt(s, 38, YM, o.U, { fill: C.L, 'font-weight': 600, 'font-size': FS, 'text-anchor': 'middle', transform: `rotate(-90 38 ${YM})` });
  line(s, XQ + 14, YT - 14, XQ + 76, YT - 14, { stroke: C.M, 'stroke-width': 3, 'marker-end': ref(s, 'M') });
  txt(s, XQ + 14, YT - 26, o.I, { fill: C.M, 'font-weight': 600, 'font-size': FS });
  xs.forEach((x, k) => {
    line(s, x, YT, x, YM - 18, D);
    line(s, x, YM + 18, x, YB, D);
    s.append(el('circle', { cx: x, cy: YM, r: 18, fill: o.an[k] ? '#ffe680' : '#e4e7ec', stroke: C.INK, 'stroke-width': 1.6 }));
    line(s, x - 12.7, YM - 12.7, x + 12.7, YM + 12.7, { 'stroke-width': 1.5 });
    line(s, x - 12.7, YM + 12.7, x + 12.7, YM - 12.7, { 'stroke-width': 1.5 });
    txt(s, x + 26, YM - 4, `L${k + 1}`, { 'font-weight': 600, 'font-size': FS });
    txt(s, x + 26, YM + 20, o.r[k], { 'font-size': FS });
    if (o.an[k]) line(s, x + 14, YT + 14, x + 14, YT + 56, { stroke: C.F, 'stroke-width': 3, 'marker-end': ref(s, 'F') });
    txt(s, x + 24, YT + 42, o.i[k], { fill: o.an[k] ? C.F : C.GRAU, 'font-weight': 600, 'font-size': FS });
    if (k < 2) for (const y of [YT, YB]) s.append(el('circle', { cx: x, cy: y, r: 4, fill: C.INK }));
  });
  return s;
}
