// Bild zu «Abwechslung Runde 2», Kapitel Brücke, Messen, Spannungsquelle (wsq26). Aufbau wie in bilder.ts.
import { C, blatt, el, line, ref, txt } from '../../../core/draw/svg';

const T = { 'font-size': 22 };
const D = { 'stroke-width': 2 };

/** Spannungsteiler R_1 über R_2, Spannungsmesser mit Innenwiderstand R_iV parallel zu R_2. */
export function teilerMitMesser(o: { U: string; R1: string; R2: string; RiV: string; U2: string }) {
  const s = blatt(360, 'Spannungsmesser am Spannungsteiler'), X = 260, XV = 470, YT = 36, YM = 180, YB = 326;
  line(s, 90, YT, X, YT, D); line(s, 90, YB, XV, YB, D); line(s, X, YT, X, YB, D);
  line(s, X, YM, XV, YM, D); line(s, XV, YM, XV, YB, D);
  for (const y of [YT, YB]) s.append(el('circle', { cx: 86, cy: y, r: 5, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  for (const y of [YM, YB]) s.append(el('circle', { cx: X, cy: y, r: 4.5, fill: C.INK }));
  ([[72, 'R_1', o.R1], [218, 'R_2', o.R2]] as const).forEach(([y, n, w]) => {
    s.append(el('rect', { x: X - 14, y, width: 28, height: 70, rx: 2, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
    txt(s, X - 24, y + 28, n, { ...T, 'text-anchor': 'end', 'font-weight': 600 });
    txt(s, X - 24, y + 54, w, { ...T, 'text-anchor': 'end' });
  });
  s.append(el('circle', { cx: XV, cy: 253, r: 25, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  txt(s, XV, 261, 'V', { ...T, 'text-anchor': 'middle', 'font-weight': 600 });
  txt(s, XV + 36, 244, 'R_iV', { ...T, 'font-weight': 600 });
  txt(s, XV + 36, 270, o.RiV, T);
  const p = (x: number, y1: number, y2: number) => line(s, x, y1, x, y2, { stroke: C.L, 'stroke-width': 3, 'marker-end': ref(s, 'L') });
  p(100, YT + 14, YB - 14); txt(s, 112, 186, o.U, { ...T, fill: C.L, 'font-weight': 600 });
  p(302, 212, 300); txt(s, 314, 262, o.U2, { ...T, fill: C.L, 'font-weight': 600 });
  return s;
}
