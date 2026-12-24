// Bild zu «Abwechslung Runde 2», Kapitel Elektrische Leistung und Arbeit (el55).
import { C, el, line, txt } from '../../../core/draw/svg';
import { trafo } from './bilder';

/** Transformator wie in bilder.ts, dazu eine Hilfsspule auf dem oberen Joch. */
export function trafoHilfsspule(o: Parameters<typeof trafo>[0] & { NH: string; UH: string }) {
  const s = trafo(o), d = { stroke: '#9a5426', 'stroke-width': 5, 'stroke-linecap': 'round' };
  [296, 312, 328, 344].forEach((x) => line(s, x, 53, x, 113, d));
  for (const x of [296, 344]) {
    line(s, x, 53, x, 34, { stroke: '#9a5426', 'stroke-width': 2.4 });
    s.append(el('circle', { cx: x, cy: 30, r: 5, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  }
  txt(s, 282, 37, o.NH, { 'font-size': 22, 'font-weight': 600, 'text-anchor': 'end' });
  txt(s, 358, 37, o.UH, { 'font-size': 22, 'font-weight': 600, fill: C.L });
  return s;
}
