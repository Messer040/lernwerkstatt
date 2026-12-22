// Lösungsbilder zu «Abwechslung Runde 2», Kapitel CNC (cn47, cn48). Eigene Motive.
// Längen blau. Welle: an jedem Absatz und an der Fase eine Volllinie über den ganzen Durchmesser.
import { C, blatt, el, gross, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';
import { symbol } from './bilder';

/** Drehteil aus Konturpunkten [Z, X als Durchmesser], W rechts auf der Drehachse (cn47). */
export function drehteil(o: { pts: [number, number][]; winkel: string }) {
  const s = blatt(430, 'Drehteil aus dem Programm');
  const zmin = o.pts[o.pts.length - 1][0], dmax = Math.max(...o.pts.map((p) => p[1])), k = Math.min(420 / -zmin, 190 / dmax), y = 180;
  const X = (z: number) => 500 + z * k, R = (d: number) => (d / 2) * k;
  const oben = o.pts.map(([z, d]) => `${X(z).toFixed(1)},${(y - R(d)).toFixed(1)}`), unten = [...o.pts].reverse().map(([z, d]) => `${X(z).toFixed(1)},${(y + R(d)).toFixed(1)}`);
  s.append(el('polygon', { points: [...oben, ...unten].join(' '), fill: C.STAHL, stroke: C.INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }));
  // Kanten: Fase, Schulter (grösserer Durchmesser), Ende des Kegels
  for (let i = 1; i < o.pts.length - 1; i++) {
    const [z, d] = o.pts[i];
    if (o.pts[i + 1][0] === z) continue; // Schulter: die Kante gehört zum grösseren Durchmesser
    line(s, X(z), y - R(d), X(z), y + R(d), { 'stroke-width': 2.4 });
  }
  mittellinie(s, X(zmin) - 24, y, X(0) + 70, y);
  symbol(s, X(0), y, 'W');
  // Durchmesser neben der Mittellinie
  const [, p2, , p4, p5] = o.pts, dm = (z: number, d: number) => {
    const x = X(z);
    line(s, x, y - R(d), x, y + R(d), { stroke: C.INK, 'stroke-width': 1, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    const my = y + Math.max(R(d) * 0.5, 34);
    txt(s, x - 6, my, `⌀${d}`, { 'text-anchor': 'middle', fill: C.L, transform: `rotate(-90 ${x - 6} ${my})` });
  };
  dm((p2[0] + p4[0]) / 2, p2[1]);
  dm((p5[0] + zmin) / 2, p5[1]);
  line(s, X(p4[0]), y - R(p4[1]), X(p4[0]) - 14, y - R(p4[1]) - 30, { stroke: C.GRAU, 'stroke-width': 1 });
  txt(s, X(p4[0]) + 6, y - R(p5[1]) - 20, `⌀${p4[1]}`, { fill: C.L });
  // Längen ab W
  [p4[0], p5[0], zmin].forEach((z, i) => massH(s, X(z), X(0), y + R(dmax) + 44 + i * 38, `${-z}`, y + R(z === p4[0] ? p4[1] : p5[1]), y + R(o.pts[0][1])));
  txt(s, (X(p4[0]) + X(p5[0])) / 2, 34, `Kegel ${o.winkel}`, { 'text-anchor': 'middle', fill: C.M });
  return gross(s, 19);
}

/** Platte mit vier Löchern, Nullpunkt an der Ecke und in der Mitte (cn48). */
export function lochbild(o: { L: number; B: number; a: number; d: number }) {
  const s = blatt(430, 'Lochbild mit zwei möglichen Nullpunkten');
  const k = Math.min(360 / o.L, 230 / o.B), w = o.L * k, h = o.B * k, x = 320 - w / 2, y = 90, X = (q: number) => x + q * k, Y = (q: number) => y + h - q * k, r = Math.max((o.d / 2) * k, 9);
  s.append(el('rect', { x, y, width: w, height: h, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2.4 }));
  const L: [number, number, string][] = [[o.a, o.a, '1'], [o.L - o.a, o.a, '2'], [o.L - o.a, o.B - o.a, '3'], [o.a, o.B - o.a, '4']];
  for (const [px, py, n] of L) {
    s.append(el('circle', { cx: X(px), cy: Y(py), r, fill: '#fff', stroke: C.INK, 'stroke-width': 2.4 }));
    mittellinie(s, X(px) - r - 9, Y(py), X(px) + r + 9, Y(py)); mittellinie(s, X(px), Y(py) - r - 9, X(px), Y(py) + r + 9);
    txt(s, X(px) + (px < o.L / 2 ? r + 12 : -r - 12), Y(py) + (py < o.B / 2 ? -r - 6 : r + 20), n, { 'text-anchor': px < o.L / 2 ? 'start' : 'end', 'font-weight': 700 });
  }
  symbol(s, X(0), Y(0), 'W', 11, false); symbol(s, X(o.L / 2), Y(o.B / 2), 'W', 11, false);
  txt(s, X(0) - 18, Y(0) + 28, 'a) b)', { 'text-anchor': 'end' });
  txt(s, X(o.L / 2) + 20, Y(o.B / 2) - 14, 'c) d)');
  massH(s, X(0), X(o.L), 36, `${o.L}`, y);
  massV(s, Y(o.B), Y(0), x - 64, `${o.B}`, x);
  massH(s, X(0), X(o.a), Y(0) + 56, `${o.a}`, Y(0) + 16, Y(o.a) + r + 9, { aussen: true });
  massV(s, Y(o.a), Y(0), X(o.L) + 40, `${o.a}`, X(o.L - o.a) + r + 9);
  return gross(s, 19);
}
