// Bilder zu «Abwechslung Runde 2» (22.12.2026). Eigene Zeichnungen im weissen Normstil.
// Referenz Darstellung: Normen-Auszug (Wellenzeichnung, steigende Bemassung), Tabellenbuch S. 387 (Biegeteil im Schnitt).
import { C, blatt, el, gross, line, massH, massV, mittellinie, ref } from '../../../core/draw/svg';

type S = SVGSVGElement;
const B = 2.4;

/** Abgesetzte Welle in der Ansicht. x = Lage der Absätze ab der linken Stirnfläche (letzter Wert = Gesamtlänge), d = Durchmesser. */
export function welleSteigend(x: number[], d: number[]): S {
  const L = x[x.length - 1], k = 440 / L, dm = Math.max(...d), ya = 62 + (dm / 2) * k, x0 = 90, X = (v: number) => x0 + v * k;
  const yu = ya + (dm / 2) * k, s = blatt(yu + 34 + x.length * 36, 'Abgesetzte Welle mit Massen ab der linken Stirnfläche');
  const xs = [0, ...x];
  d.forEach((q, i) => s.append(el('rect', { x: X(xs[i]), y: ya - (q / 2) * k, width: (xs[i + 1] - xs[i]) * k, height: q * k, fill: '#fff' })));
  d.forEach((q, i) => { for (const v of [-1, 1]) line(s, X(xs[i]), ya + v * (q / 2) * k, X(xs[i + 1]), ya + v * (q / 2) * k, { 'stroke-width': B, 'stroke-linecap': 'square' }); });
  // Körperkanten: Stirnflächen und an jedem Absatz über den ganzen grösseren Durchmesser
  xs.forEach((v, i) => { const g = Math.max(d[i - 1] ?? 0, d[i] ?? 0) / 2; line(s, X(v), ya - g * k, X(v), ya + g * k, { 'stroke-width': B, 'stroke-linecap': 'square' }); });
  mittellinie(s, x0 - 18, ya, X(L) + 18, ya);
  x.forEach((v, i) => massH(s, X(0), X(v), yu + 40 + i * 36, String(v), ya + (d[0] / 2) * k, ya + (Math.max(d[i], d[i + 1] ?? 0) / 2) * k));
  d.forEach((q, i) => {
    const xm = (X(xs[i]) + X(xs[i + 1])) / 2, t = el('text', { x: xm, y: 32, 'font-size': 20, fill: C.L, 'text-anchor': 'middle' });
    t.textContent = `⌀${q}`; s.append(t);
    line(s, xm, 38, xm, ya - (q / 2) * k, { 'marker-end': ref(s, 'D') });
  });
  return gross(s, 19);
}

/** U-Profil aus Blech im Schnitt mit Aussenmassen a, b, c. */
export function uBlech(o: { a: number; b: number; c: number; s: number; r: number }): S {
  const k = 300 / Math.max(o.b, o.a * 1.3), x0 = 320 - (o.b * k) / 2, x1 = x0 + o.b * k, yu = 40 + Math.max(o.a, o.c) * k, t = o.s * k, ri = o.r * k, ra = ri + t;
  const s = blatt(yu + 70, 'U-Profil aus Blech im Schnitt'), yl = yu - o.a * k, yr = yu - o.c * k;
  s.append(el('path', {
    d: `M${x0},${yl} L${x0},${yu - ra} A${ra},${ra} 0 0 0 ${x0 + ra},${yu} L${x1 - ra},${yu} A${ra},${ra} 0 0 0 ${x1},${yu - ra} L${x1},${yr} L${x1 - t},${yr} L${x1 - t},${yu - ra} A${ri},${ri} 0 0 1 ${x1 - ra},${yu - t} L${x0 + ra},${yu - t} A${ri},${ri} 0 0 1 ${x0 + t},${yu - ra} L${x0 + t},${yl} Z`,
    fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': B, 'stroke-linejoin': 'round',
  }));
  massV(s, yl, yu, x0 - 40, `a = ${o.a}`, x0); massV(s, yr, yu, x1 + 56, `c = ${o.c}`, x1); massH(s, x0, x1, yu + 42, `b = ${o.b}`, yu);
  return gross(s, 20);
}
