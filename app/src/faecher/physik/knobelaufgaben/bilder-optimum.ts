// Bilder zur Lernkarte «Wertetabelle und Optimum». Eigene Motive, weisser Stil, feste Farben.
import { C, blatt, boden, el, gross, kiste, kraftWinkel, line, massH, massV, txt } from '../../../core/draw/svg';

/** Zuschnitt der Wanne: Ecken x · x weg (gestrichelt), Biegelinien schmale Volllinie. */
export function blechschale(o: { L: number; B: number; x: number }) {
  const s = blatt(400, 'Zuschnitt einer Blechwanne');
  const k = Math.min(400 / o.L, 250 / o.B), x0 = 140, y0 = 82, w = o.L * k, h = o.B * k, a = o.x * k, x1 = x0 + w, y1 = y0 + h;
  s.append(el('path', {
    d: `M${x0 + a},${y0} H${x1 - a} V${y0 + a} H${x1} V${y1 - a} H${x1 - a} V${y1} H${x0 + a} V${y1 - a} H${x0} V${y0 + a} H${x0 + a} Z`,
    fill: C.STAHL, stroke: C.INK, 'stroke-width': 2,
  }));
  // weggeschnittene Ecken
  for (const [x, y] of [[x0, y0], [x1 - a, y0], [x0, y1 - a], [x1 - a, y1 - a]]) s.append(el('rect', { x, y, width: a, height: a, fill: 'none', stroke: C.GRAU, 'stroke-width': 1, 'stroke-dasharray': '6 4' }));
  // Biegelinien
  s.append(el('rect', { x: x0 + a, y: y0 + a, width: w - 2 * a, height: h - 2 * a, fill: 'none', stroke: C.INK, 'stroke-width': 1 }));
  txt(s, x0 + w / 2, y0 + h / 2 + 7, 'Boden', { 'font-size': 20, 'text-anchor': 'middle' });
  massH(s, x0, x0 + a, y0 - 30, 'x', y0);
  massV(s, y0, y0 + a, x0 - 32, 'x', x0);
  massH(s, x0, x1, y1 + 42, `L = ${o.L}`, y1);
  massV(s, y0, y1, x0 - 72, `B = ${o.B}`, x0);
  return gross(s, 17);
}

/** Kiste auf dem Boden, Seil nach rechts oben unter α. */
export function kisteSeil(o: { m: string; mu: string }) {
  const s = blatt(300, 'Kiste wird am schrägen Seil gezogen');
  const yB = 236, x = 170, w = 170, h = 100, a = 28, xs = x + w, ys = yB - h / 2;
  boden(s, 50, yB, 540, 22);
  kiste(s, x, yB - h, w, h);
  txt(s, x + w / 2, yB - h / 2 + 7, o.m, { 'font-size': 19, 'text-anchor': 'middle' });
  txt(s, 64, yB - 14, o.mu, { 'font-size': 19 });
  line(s, xs, ys, xs + 210, ys, { stroke: C.GRAU, 'stroke-dasharray': '7 5' });
  kraftWinkel(s, xs, ys, a, 190, 'F', { dx: 8, dy: 4, t: { 'font-size': 20 } });
  const r = 110, g = (a * Math.PI) / 180;
  s.append(el('path', { d: `M${xs + r},${ys} A${r},${r} 0 0 0 ${xs + r * Math.cos(g)},${ys - r * Math.sin(g)}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.5 }));
  txt(s, xs + r + 10, ys - 22, 'α', { 'font-size': 21 });
  return s;
}
