// Bilder zu ap.ts (Abgleich mit dem Arbeitsbuch Physik, 22.12.2026). Eigene Motive, schematisch.
// Referenzen im Bildkatalog: K0601 (Kurvenfahrt), K0594 (Fahrbahn). Kräfte magenta, Bewegung orange, Längen blau.
import { C, blatt, boden, el, geschw as geschw0, gross, kraft as kraft0, line, massH, massV, mittellinie, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
type A = Record<string, string | number>;
const T = 18;
const HALO = { stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' };
const kraft = (s: S, a: number, b: number, c: number, d: number, t = '', x = 0, y = 0, o: A = {}) => kraft0(s, a, b, c, d, t, x, y, { 'font-size': T, ...HALO, ...o });
const geschw = (s: S, a: number, b: number, c: number, d: number, t = '', x = 0, y = 0, o: A = {}) => geschw0(s, a, b, c, d, t, x, y, { 'font-size': T, ...o });
const rad = (s: S, x: number, y: number, r = 15) => { s.append(el('circle', { cx: x, cy: y, r, fill: '#444' })); s.append(el('circle', { cx: x, cy: y, r: r * 0.35, fill: '#ccc' })); };
const F = { stroke: C.STAHLRAND, 'stroke-width': 2 };

/** Pkw mit Anhänger, der Anhänger freigemacht. bremst = Kupplungskraft auf den Anhänger zeigt nach hinten. */
export function gespann(o: { m: string; F: string; a: string; bremst: boolean }) {
  const s = blatt(270, 'Pkw mit freigemachtem Anhänger');
  boden(s, 20, 210, 600, 12);
  s.append(el('rect', { x: 60, y: 120, width: 170, height: 68, rx: 4, fill: C.HOLZ, stroke: '#555', 'stroke-width': 2 }));
  rad(s, 145, 194);
  txt(s, 145, 160, o.m, { 'text-anchor': 'middle', 'font-size': T });
  line(s, 230, 182, 268, 182, { 'stroke-width': 5, stroke: '#555' });
  line(s, 370, 182, 408, 182, { 'stroke-width': 5, stroke: '#555' });
  s.append(el('path', { d: 'M408,190 V150 H440 L464,112 H546 L570,150 H604 V190 Z', fill: C.STAHL, ...F, 'stroke-linejoin': 'round' }));
  s.append(el('path', { d: 'M452,148 L470,120 H502 V148 Z M510,120 H540 L558,148 H510 Z', fill: '#fff', stroke: C.STAHLRAND }));
  rad(s, 446, 194); rad(s, 566, 194);
  if (o.bremst) kraft(s, 352, 182, 280, 182, o.F, 319, 164, { 'text-anchor': 'middle' });
  else kraft(s, 272, 182, 344, 182, o.F, 319, 164, { 'text-anchor': 'middle' });
  if (o.bremst) geschw(s, 200, 90, 110, 90, o.a, 216, 96);
  else geschw(s, 110, 90, 200, 90, o.a, 216, 96);
  geschw(s, 440, 60, 540, 60, 'v', 424, 66, { 'text-anchor': 'end' });
  txt(s, 320, 254, 'Kraft der Kupplung auf den Anhänger', { 'text-anchor': 'middle', 'font-size': T });
  return gross(s, T);
}

/** Auto in der Kurve, Draufsicht: v tangential, Haftreibkraft = Zentripetalkraft zum Mittelpunkt. */
export function kurve(o: { r: string; v: string; F: string }) {
  const s = blatt(380, 'Auto in der Kurve von oben'), cx = 270, cy = 330, r = 210, w = 34;
  const bogen = (q: number) => `M${cx - q},${cy} A${q},${q} 0 0 1 ${cx + q},${cy}`;
  s.append(el('path', { d: `${bogen(r + w)} L${cx + r - w},${cy} A${r - w},${r - w} 0 0 0 ${cx - r + w},${cy} Z`, fill: '#e2e5ea', stroke: '#777', 'stroke-width': 1.5 }));
  const a = (-38 * Math.PI) / 180, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
  const u = [Math.cos(a), Math.sin(a)], t = [-u[1], u[0]]; // Fahrt im Uhrzeigersinn
  mittellinie(s, cx - 24, cy, cx + 24, cy); mittellinie(s, cx, cy - 24, cx, cy + 24);
  txt(s, cx + 12, cy + 26, 'M', { 'font-weight': 700, 'font-size': T });
  // Radius an einer freien Stelle
  const b = (-130 * Math.PI) / 180, rx = cx + r * Math.cos(b), ry = cy + r * Math.sin(b);
  line(s, cx, cy, rx, ry, { stroke: C.L, 'stroke-width': 2 });
  txt(s, (cx + rx) / 2 + 12, (cy + ry) / 2 - 2, o.r, { fill: C.L, 'font-weight': 600, 'font-size': T });
  const g = el('g', { transform: `translate(${x} ${y}) rotate(${(Math.atan2(t[1], t[0]) * 180) / Math.PI})` });
  g.append(el('rect', { x: -34, y: -17, width: 68, height: 34, rx: 9, fill: C.STAHL, ...F }));
  g.append(el('rect', { x: -14, y: -13, width: 32, height: 26, rx: 5, fill: '#fff', stroke: C.STAHLRAND }));
  s.append(g);
  kraft(s, x - u[0] * 20, y - u[1] * 20, x - u[0] * 120, y - u[1] * 120, o.F, x - u[0] * 120 + 14, y - u[1] * 120 + 30);
  geschw(s, x + t[0] * 38, y + t[1] * 38, x + t[0] * 118, y + t[1] * 118, o.v, x + t[0] * 100 + 26, y + t[1] * 60);
  return gross(s, T);
}

/** Stapler von hinten in einer Linkskurve. kraefte = Lösungsbild mit F_G und F_z im Schwerpunkt S. */
export function staplerHinten(o: { b: string; h: string; kraefte?: boolean }) {
  const s = blatt(370, 'Stapler von hinten in der Linkskurve'), x = 320, y = 290, hb = 105, hs = 150;
  boden(s, 60, y, 520, 12);
  s.append(el('path', { d: `M${x - 78},${y - 150} V${y - 262} H${x + 78} V${y - 150}`, fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 8 }));
  s.append(el('rect', { x: x - 92, y: y - 172, width: 184, height: 146, rx: 14, fill: '#f0c987', stroke: '#8a6a3a', 'stroke-width': 2 }));
  for (const d of [-1, 1]) s.append(el('rect', { x: x + d * hb - 17, y: y - 62, width: 34, height: 62, rx: 6, fill: '#444', stroke: '#222' }));
  mittellinie(s, x, y - 280, x, y + 14);
  s.append(el('circle', { cx: x, cy: y - hs, r: 6, fill: '#fff', stroke: C.R, 'stroke-width': 2 }));
  txt(s, x - 12, y - hs + 26, 'S', { fill: C.R, 'font-weight': 700, 'font-size': T, 'text-anchor': 'end' });
  massH(s, x - hb, x + hb, y + 52, o.b, y + 2);
  massV(s, y - hs, y, x - 190, o.h, x - 8);
  s.append(el('circle', { cx: x + hb, cy: y, r: 5, fill: C.M }));
  txt(s, x + hb + 24, y - 12, 'K', { fill: C.M, 'font-weight': 700, 'font-size': T });
  if (o.kraefte) {
    kraft(s, x + 8, y - hs, x + 118, y - hs, 'F_z', x + 124, y - hs + 6);
    kraft(s, x, y - hs + 8, x, y - hs + 100, 'F_G', x + 12, y - hs + 84);
  }
  geschw(s, 170, 62, 80, 62, 'zur Kurvenmitte', 62, 44);
  return gross(s, T);
}
