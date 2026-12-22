// Bilder zu den Aufgaben wa60 bis wa71 (Abgleich mit dem Arbeitsbuch Physik, 22.12.2026). Eigene, vereinfachte Zeichnungen.
// Referenz im Bildkatalog: K0632 (Temperaturverlauf von Wasser über der Wärme). Zum Wärmetauscher gibt es keine Referenz.
import { C, el, line, ref } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';
import { bild, FETT, KALT, mitte, pf, pfeil, pkt, re, TEMP, text, WARM } from './bilder';

type S = SVGSVGElement;

/** Massstäbliches Diagramm mit Gitter: Temperatur über der Wärme in MJ. ecken = Q an den vier Knicken in MJ, max = Ende der Q-Achse. */
export function messkurve(o: { m: string; ecken: [number, number, number, number]; max: number; marken?: [string, string] }): S {
  const s = bild('Temperatur über der Wärme, mit Gitter zum Ablesen', 440), x0 = 84, B = 510, y0 = 306, k = 2.1;
  const X = (q: number) => x0 + (q / o.max) * B, Y = (t: number) => y0 - t * k, yu = Y(-20), yo = Y(120);
  for (let i = 0; i <= 34; i++) { const x = x0 + (i / 34) * B; line(s, x, yo, x, yu, { stroke: i % 4 ? '#dfe4ea' : '#9aa5b1', 'stroke-width': i % 4 ? 1 : 1.4 }); }
  for (let t = -20; t <= 120; t += 20) { line(s, x0, Y(t), x0 + B, Y(t), { stroke: '#9aa5b1', 'stroke-width': 1.2 }); text(s, x0 - 8, Y(t) + 7, `${t < 0 ? '−' : ''}${Math.abs(t)}`, { 'text-anchor': 'end' }); }
  for (let i = 0; i <= 32; i += 4) mitte(s, x0 + (i / 34) * B, yu + 26, fmt((o.max * i) / 34));
  line(s, x0, yu, x0 + B + 24, yu, { 'stroke-width': 2, 'marker-end': ref(s, 'D') }); line(s, x0, yu, x0, 26, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  const [a, b, c, d] = o.ecken;
  s.append(el('polyline', { points: pkt([[X(0), yu], [X(a), Y(0)], [X(b), Y(0)], [X(c), Y(100)], [X(d), Y(100)], [X(o.max), Y(112)]]), fill: 'none', stroke: TEMP, 'stroke-width': 3.4, 'stroke-linejoin': 'round' }));
  text(s, x0 + 12, 32, 't in °C', FETT); text(s, x0 + B, yu + 56, 'Wärme Q in MJ', { 'text-anchor': 'end', ...FETT });
  s.append(el('rect', { x: 318, y: Y(60) - 24, width: 190, height: 34, fill: '#fff' })); mitte(s, 413, Y(60), o.m, FETT);
  if (o.marken) {
    s.append(el('rect', { x: X(b) + 26, y: Y(0) - 32, width: 214, height: 28, fill: '#fff' }), el('rect', { x: X((c + d) / 2) - 120, y: Y(100) + 8, width: 240, height: 28, fill: '#fff' }));
    for (const [q1, q2, y] of [[a, b, Y(0)], [c, d, Y(100)]]) line(s, X(q1), y, X(q2), y, { stroke: C.V, 'stroke-width': 7 });
    text(s, X(b) + 30, Y(0) - 11, o.marken[0], { fill: C.V, ...FETT }); mitte(s, X((c + d) / 2), Y(100) + 29, o.marken[1], { fill: C.V, ...FETT });
  }
  return s;
}

/** Wärmetauscher: warme Abluft strömt durch ein Gehäuse mit Rohrschlange und wird kälter. */
export function tauscher(o: { luft: string; t1: string; t2: string; phi: string }): S {
  const s = bild('Abluft gibt im Wärmetauscher Wärme ab', 330);
  s.append(el('rect', { x: 40, y: 90, width: 280, height: 110, fill: WARM }), el('rect', { x: 320, y: 90, width: 280, height: 110, fill: KALT }));
  line(s, 40, 90, 600, 90, { 'stroke-width': 3 }); line(s, 40, 200, 600, 200, { 'stroke-width': 3 });
  re(s, 236, 404, 76, 214, '#eef1f4');
  const d = 'M262,250 V112 q0,-14 14.5,-14 t14.5,14 V178 q0,14 14.5,14 t14.5,-14 V112 q0,-14 14.5,-14 t14.5,14 V178 q0,14 14.5,14 t14.5,-14 V112 V40';
  pf(s, d, { 'stroke-width': 11 }); pf(s, d, { stroke: '#7fb6dc', 'stroke-width': 7 });
  pfeil(s, 60, 145, 206, 145, 5); pfeil(s, 432, 145, 566, 145, 5);
  mitte(s, 130, 126, o.t1, { fill: TEMP, ...FETT }); mitte(s, 500, 126, o.t2, { fill: TEMP, ...FETT });
  mitte(s, 138, 66, o.luft, FETT); mitte(s, 134, 234, 'warme Abluft'); mitte(s, 502, 234, 'abgekühlte Luft');
  text(s, 396, 52, o.phi, { fill: C.V, ...FETT });
  mitte(s, 320, 296, 'Rohr mit Kältemittel der Wärmepumpe', { fill: C.GRAU });
  return s;
}
