// Lösungsbilder für «Masstoleranzen und Passungen», Abwechslung Runde 2 (22.12.2026). Eigenes Motiv.
import { C, blatt, el, mittellinie, ref, txt } from '../../../core/draw/svg';
import { massW } from '../bemassung/bilder';

type S = SVGSVGElement;

/** Schraffurmuster mit eigener Richtung und Dichte (verschiedene Teile verschieden schraffieren, NA 2.3.5). */
export function hatch(s: S, id: string, winkel: number, abstand = 10): string {
  const full = `${s.getAttribute('data-mid')}${id}`;
  s.querySelector('defs')!.append(el('pattern', { id: full, patternUnits: 'userSpaceOnUse', width: abstand, height: abstand, patternTransform: `rotate(${winkel})` },
    el('rect', { width: abstand, height: abstand, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: abstand, stroke: C.INK, 'stroke-width': 1.1 })));
  return `url(#${full})`;
}

/** Rolle mit zwei Distanzscheiben in einer Gabel, Schnitt durch die Achse. Alles nach links geschoben, rechts bleibt das Spiel s. */
export function gabelSpiel(o: { g: string; r: string; s: string; d: string }): S {
  const s = blatt(400, 'Rolle mit zwei Scheiben in der Gabel, Schnitt durch die Achse');
  const cy = 200, xl = 130, xr = 510;
  const box = (x: number, y: number, w: number, h: number, fill: string) =>
    s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': 2.4 }));
  const p = (d: string, fill: string) => s.append(el('path', { d, fill, stroke: C.INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }));
  p(`M70,100 H${xl} V320 H${xr} V100 H570 V360 H70 Z`, hatch(s, 'g', 45, 12)); // Gabel
  box(xl, 145, 22, 110, hatch(s, 's1', -45, 7)); // Scheibe links
  box(xl + 22, 125, 266, 150, hatch(s, 'ro', -45, 12)); // Rolle
  box(xl + 288, 145, 22, 110, hatch(s, 's2', -45, 7)); // Scheibe rechts
  box(50, cy - 20, 540, 40, '#eef2f7'); // Achse, nicht geschnitten
  mittellinie(s, 34, cy, 606, cy);
  massW(s, xl, xr, 40, o.g, 100);
  massW(s, xl + 22, xl + 288, 92, o.r, 125);
  // Spiel s rechts: Pfeile von aussen
  const xs = xl + 310, ys = 300;
  const L = (x1: number, y1: number, x2: number, y2: number, e = {}) => s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': 1.1, ...e }));
  L(xs, 255, xs, ys + 6);
  L(xs, ys, xr, ys, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  txt(s, (xs + xr) / 2, ys - 7, o.s, { 'text-anchor': 'middle', 'font-size': 20, fill: C.L, 'font-weight': 700 });
  // Scheibendicke d: Hinweislinie mit Punkt
  L(xl + 11, 240, xl + 60, 300);
  s.append(el('circle', { cx: xl + 11, cy: 240, r: 3, fill: C.INK }));
  L(xl + 60, 300, xl + 84, 300);
  txt(s, xl + 90, 306, o.d, { 'font-size': 20, fill: C.L });
  txt(s, 600, 340, 'Gabel', { 'font-size': 18, fill: C.GRAU, 'text-anchor': 'middle' });
  txt(s, 320, 150, 'Rolle', { 'font-size': 18, fill: C.INK, 'text-anchor': 'middle', stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke' });
  return s;
}
