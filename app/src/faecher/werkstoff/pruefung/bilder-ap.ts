// Bild zu wp59 (Abgleich Arbeitsbuch Physik, 22.12.2026): Messpunkte im Kraft-Verlängerungs-Diagramm. Referenz: K0573.
import { blatt, C, el, line, txt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';

/** Messpunkte [ΔL in mm, F in kN]. Bis Index n liegen sie auf der Geraden durch 0 (orange), danach darunter. */
export function messpunkte(o: { pkt: [number, number][]; n: number }) {
  const s = blatt(360, 'Kraft-Verlängerungs-Diagramm aus den Messwerten');
  const x0 = 76, x1 = 560, y0 = 290, y1 = 46, FS = 18;
  const letzter = o.pkt[o.pkt.length - 1];
  const stufe = (max: number, n: number) => { const r = max / n, p = 10 ** Math.floor(Math.log10(r)); return [1, 2, 2.5, 5, 10].map((q) => q * p).find((q) => q >= r - 1e-12)!; };
  const dx = stufe(letzter[0], 5), dy = stufe(letzter[1], 4), xm = Math.ceil(letzter[0] / dx) * dx, ym = Math.ceil(letzter[1] / dy) * dy;
  const X = (v: number) => x0 + (v / xm) * (x1 - x0), Y = (v: number) => y0 - (v / ym) * (y0 - y1);
  for (let v = 0; v <= xm + 1e-9; v += dx) { line(s, X(v), y0, X(v), y1, { stroke: '#e3e6ea' }); txt(s, X(v), y0 + 22, fmt(v, 3), { 'font-size': FS, 'text-anchor': 'middle', fill: C.GRAU }); }
  for (let v = 0; v <= ym + 1e-9; v += dy) { line(s, x0, Y(v), x1, Y(v), { stroke: '#e3e6ea' }); txt(s, x0 - 8, Y(v) + 6, fmt(v, 1), { 'font-size': FS, 'text-anchor': 'end', fill: C.GRAU }); }
  line(s, x0, y0, x1, y0, { 'stroke-width': 1.5 });
  line(s, x0, y0, x0, y1, { 'stroke-width': 1.5 });
  txt(s, 24, 26, 'F in kN', { 'font-size': FS, fill: C.F, 'font-weight': 600 });
  txt(s, x1, y0 + 50, 'ΔL in mm', { 'font-size': FS, 'text-anchor': 'end', fill: C.L, 'font-weight': 600 });
  // Hooke-Gerade, gestrichelt verlängert bis zum oberen Rand
  const [xe, ye] = o.pkt[o.n], k = ye / xe, xo = Math.min(xm, ym / k);
  line(s, X(0), Y(0), X(xe), Y(ye), { stroke: C.V, 'stroke-width': 3 });
  line(s, X(xe), Y(ye), X(xo), Y(k * xo), { stroke: C.V, 'stroke-width': 1.5, 'stroke-dasharray': '7 5' });
  s.append(el('polyline', { points: o.pkt.slice(o.n).map(([a, b]) => `${X(a)},${Y(b)}`).join(' '), fill: 'none', stroke: C.R, 'stroke-width': 3 }));
  o.pkt.forEach(([a, b], i) => s.append(el('circle', { cx: X(a), cy: Y(b), r: 5, fill: i <= o.n ? C.V : C.R })));
  txt(s, X(xe) + 14, Y(ye) + 34, 'Ende der Geraden', { 'font-size': FS, fill: C.V, 'font-weight': 600 });
  return s;
}
