// Bild zu «Abwechslung Runde 2», Kapitel Formeln (fu34): Fass und Auffangwanne im Schnitt mit Ölstand.
import { C, LB, blatt, el, gross, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';

/** d = Fass innen, h1 = Ölstand im Fass, l = Wannenlänge innen, h2 = Ölstand in der Wanne, hw = Wannenhöhe (mm). */
export function fassUndWanne(o: { d: number; h1: number; l: number; h2: number; hw: number; t1: string; t2: string }) {
  const k = 0.3, y0 = 250, hF = Math.max(o.h1 + 90, 560) * k, s = blatt(320, 'Fass und Auffangwanne im Schnitt'), w = 7;
  const becken = (x: number, b: number, h: number, voll: number) => {
    s.append(el('rect', { x, y: y0 - voll, width: b, height: voll, fill: '#f0d58a', stroke: 'none' }));
    s.append(el('line', { x1: x, y1: y0 - voll, x2: x + b, y2: y0 - voll, stroke: '#a67c1a', 'stroke-width': LB.breit }));
    s.append(el('line', { x1: x, y1: y0 - h, x2: x + b, y2: y0 - h, stroke: C.INK, 'stroke-width': LB.breit })); // hinterer Rand, sichtbar hinter dem Schnitt
    s.append(el('path', { d: `M${x},${y0 - h} V${y0} H${x + b} V${y0 - h} H${x + b + w} V${y0 + w} H${x - w} V${y0 - h} Z`, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': LB.breit, 'stroke-linejoin': 'round' }));
  };
  const xF = 100, xW = 330;
  becken(xF, o.d * k, hF, o.h1 * k);
  becken(xW, o.l * k, o.hw * k, o.h2 * k);
  mittellinie(s, xF + (o.d * k) / 2, y0 - hF - 12, xF + (o.d * k) / 2, y0 + w + 6);
  massH(s, xF, xF + o.d * k, y0 + 44, `⌀${o.d}`, y0 + w);
  massH(s, xW, xW + o.l * k, y0 + 44, `${o.l}`, y0 + w);
  massV(s, y0 - o.h1 * k, y0, xF - 42, o.t1, xF - w);
  massV(s, y0 - o.h2 * k, y0, xW - 42, o.t2, xW - w);
  txt(s, xF + (o.d * k) / 2, y0 - hF - 20, 'Fass', { 'text-anchor': 'middle' });
  txt(s, xW + (o.l * k) / 2, y0 - o.hw * k - 20, 'Wanne', { 'text-anchor': 'middle' });
  return gross(s, 20);
}
