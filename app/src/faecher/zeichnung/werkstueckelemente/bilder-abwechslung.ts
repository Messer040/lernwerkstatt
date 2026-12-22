// Bilder zu «Abwechslung Runde 2» (22.12.2026). Eigene Zeichnungen.
// Referenz Darstellung: Tabellenbuch S. 157 (U-Profil DIN 1026-1, t bei b/2 gemessen), S. 23 (Schlüsselweite), S. 74 (Schnitt).
import { C, blatt, el, gross, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';
import { linie } from '../grundlagen/bilder';
import { fz } from './tabellen';

type S = SVGSVGElement;
const B = 2.4;

/** Oberer Flansch eines U-Stahls im Schnitt (Rundungen weggelassen). Masse in mm. */
export function uFlansch(o: { b: number; s: number; t: number; spitze: number; steg: number }): S {
  const s = blatt(330, 'Flansch eines U-Stahls im Schnitt');
  const k = 330 / o.b, x0 = 130, y0 = 90, X = (v: number) => x0 + v * k, Y = (v: number) => y0 + v * k;
  const yu = 268;
  s.append(el('path', { d: `M${X(0)},${yu} L${X(0)},${Y(0)} L${X(o.b)},${Y(0)} L${X(o.b)},${Y(o.spitze)} L${X(o.s)},${Y(o.steg)} L${X(o.s)},${yu}`, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': B, 'stroke-linejoin': 'round' }));
  linie(s, 'freihand', X(0), yu, X(o.s), yu);
  massH(s, X(0), X(o.b), 40, `b = ${fz(o.b)}`, Y(0));
  // Messstelle b/2
  massH(s, X(o.b / 2), X(o.b), 200, 'b/2', Y(o.t), Y(o.spitze));
  line(s, X(o.b / 2), Y(0), X(o.b / 2), Y(o.t), { stroke: C.L, 'stroke-width': 3 });
  txt(s, X(o.b / 2) + 10, Y(o.t) + 28, `t = ${fz(o.t)}`, { fill: C.L, 'font-size': 20 });
  massV(s, Y(0), Y(o.spitze), X(o.b) + 60, fz(+o.spitze.toFixed(2)), X(o.b));
  txt(s, X(o.s) + 12, 262, `am Steg ${fz(+o.steg.toFixed(2))}`, { fill: C.L, 'font-size': 20 });
  line(s, X(o.s) + 40, 244, X(o.s) + 2, Y(o.steg) + 2, { stroke: C.L });
  txt(s, X(0) - 12, 190, 'Steg', { 'text-anchor': 'end', 'font-size': 20 });
  txt(s, 320, 312, 'Innenfläche 8 % geneigt', { 'text-anchor': 'middle', 'font-size': 20 });
  return gross(s, 19);
}

/** Angefräste Schlüsselflächen am Rundstahl, Blick in Achsrichtung: links Sechskant, rechts Vierkant. */
export function schluesselflaechen(o: { sw: number; roh: number }): S {
  const s = blatt(330, 'Sechskant und Vierkant am Rundstahl');
  const k = 180 / o.roh, R = 90, h = (o.sw / 2) * k, y = 150;
  const hat = '#fff';
  for (const [x, n, name] of [[160, 6, 'Sechskant'], [480, 4, 'Vierkant']] as const) {
    s.append(el('circle', { cx: x, cy: y, r: R, fill: hat, stroke: C.INK, 'stroke-width': B }));
    const E = h / Math.cos(Math.PI / n), dreh = n === 6 ? 0 : Math.PI / 4;
    const p = Array.from({ length: n }, (_, i) => [x + E * Math.cos(dreh + (2 * Math.PI * i) / n), y + E * Math.sin(dreh + (2 * Math.PI * i) / n)]);
    if (E <= R) s.append(el('polygon', { points: p.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' '), fill: 'none', stroke: C.INK, 'stroke-width': B }));
    else {
      // Vierkant: Die Ecken liegen ausserhalb des Rundstahls. Sichtbar sind nur die vier Flächen als Sehnen.
      const c = Math.sqrt(R * R - h * h);
      line(s, x - c, y - h, x + c, y - h, { 'stroke-width': B }); line(s, x - c, y + h, x + c, y + h, { 'stroke-width': B });
      line(s, x - h, y - c, x - h, y + c, { 'stroke-width': B }); line(s, x + h, y - c, x + h, y + c, { 'stroke-width': B });
      s.append(el('polygon', { points: p.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' '), fill: 'none', stroke: C.V, 'stroke-width': 1.4, 'stroke-dasharray': '7 5' }));
    }
    mittellinie(s, x - 105, y, x + 105, y); mittellinie(s, x, y - 105, x, y + 105);
    txt(s, x, 32, name, { 'text-anchor': 'middle', 'font-size': 21, 'font-weight': 700 });
  }
  massV(s, y - h, y + h, 34, `SW ${o.sw}`, 160 - h * Math.tan(Math.PI / 6));
  massH(s, 480 - R, 480 + R, 288, `⌀${o.roh}`, y);
  txt(s, 160, 300, 'Ecken ganz', { 'text-anchor': 'middle', 'font-size': 20, fill: C.M });
  txt(s, 480, 318, 'Ecken fehlen', { 'text-anchor': 'middle', 'font-size': 20, fill: C.V });
  return gross(s, 19);
}
