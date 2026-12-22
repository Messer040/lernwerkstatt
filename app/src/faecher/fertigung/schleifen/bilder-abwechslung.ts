// Lösungsbilder zu «Abwechslung Runde 2», Kapitel Schleifen (sf35). Eigenes Motiv: Leisten auf dem Magnettisch von oben.
// Längen blau, Bewegungen orange. Anfangs- und Endlage der Scheibe: Strich-Zweipunktlinie.
import { C, blatt, el, gross, line, massH, massV, ref, strichpunkt, txt } from '../../../core/draw/svg';

/** k Leisten nebeneinander, Scheibe in der ersten und letzten Bahn (sf35). */
export function leistenTisch(o: { l: number; b: number; k: number; bs: number; la: number; L: string; B: string }) {
  const s = blatt(470, 'Leisten auf dem Magnettisch von oben');
  const kx = 300 / o.l, ky = 210 / (o.k * o.b), w = 300, h = 210, x = 190, y = 100, bs = o.bs * ky, sw = 54;
  s.append(el('rect', { x: x - 80, y: y - 44, width: w + 160, height: h + 88, rx: 6, fill: '#e3e7ee', stroke: C.GRAU, 'stroke-width': 1.5 }));
  for (let i = 0; i < o.k; i++) s.append(el('rect', { x, y: y + i * o.b * ky, width: w, height: o.b * ky, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
  // Scheibe von oben: erste Bahn oben (steht b_s : 3 über), letzte Bahn unten
  const y1 = y - bs / 3, y2 = y + h + bs / 3 - bs, la = Math.max(o.la * kx, 24), xs = x - la, xe = x + w + la;
  const g = { fill: '#e2bfa8', 'fill-opacity': 0.7, stroke: '#6b3f2a', 'stroke-width': 1.6 };
  s.append(el('rect', { x: xs - sw / 2, y: y1, width: sw, height: bs, ...g }));
  s.append(el('rect', { x: xe - sw / 2, y: y2, width: sw, height: bs, ...g, 'stroke-dasharray': strichpunkt(2 * (sw + bs), { punkte: 2, zu: true }) }));
  line(s, xs, y1 + bs / 2, xe, y1 + bs / 2, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
  txt(s, x + w / 2, y + h + 34, 'Hub', { fill: C.V, 'text-anchor': 'middle', 'font-weight': 600 });
  line(s, x + w / 2 + 30, y + h + 28, x + w / 2 + 90, y + h + 28, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
  massH(s, x, x + w, 34, `l = ${o.l}`, y);
  massH(s, xs, xe, y + h + 90, o.L, y + h + 48);
  massV(s, y1 + bs / 2, y2 + bs / 2, 84, o.B, xs - sw / 2);
  massV(s, y, y + h, 606, `b = ${o.k} · ${o.b} = ${o.k * o.b}`, x + w);
  txt(s, 320, 452, 'Scheibe: links erste Bahn, rechts letzte Bahn', { 'text-anchor': 'middle' });
  return gross(s, 19);
}
