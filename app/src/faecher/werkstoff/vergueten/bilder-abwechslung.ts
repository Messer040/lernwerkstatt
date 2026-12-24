// Lösungsbild zu «Abwechslung Runde 2» (22.12.2026): Randschicht eines einsatzgehärteten Bolzens im Längsschnitt, stark vergrössert.
// Eigene Zeichnung. Tiefenmasse blau, abgeschliffene Schicht gestrichelt.
import { blatt, C, el, gross, line, massV, ref, txt } from '../../../core/draw/svg';

/** e = Härtetiefe am fertigen Teil, a = Schleifaufmass pro Seite (mm). */
export function randschicht(e: number, a: number, tE: string, tA: string, tG: string): SVGSVGElement {
  const s = blatt(330, 'Randschicht vor und nach dem Schleifen');
  const k = 160, x1 = 110, x2 = 400, y0 = 56, yF = y0 + a * k, yH = yF + e * k, yU = 300;
  txt(s, 20, 26, 'Randschicht im Schnitt, stark vergrössert', { 'font-size': 18, 'font-weight': 600 });
  s.append(el('rect', { x: x1, y: yH, width: x2 - x1, height: yU - yH, fill: ref(s, 'hat') }));
  s.append(el('rect', { x: x1, y: yF, width: x2 - x1, height: yH - yF, fill: '#7f97b0' }));
  s.append(el('rect', { x: x1, y: yF, width: x2 - x1, height: yH - yF, fill: ref(s, 'hat'), opacity: 0.4 })); // gleiches Teil, gleiche Schraffur
  s.append(el('rect', { x: x1, y: y0, width: x2 - x1, height: yF - y0, fill: '#fde3d0', stroke: C.V, 'stroke-width': 1.5, 'stroke-dasharray': '6 4' }));
  line(s, x1, yF, x2, yF, { 'stroke-width': 2.5 });
  line(s, x1, yH, x2, yH, { 'stroke-dasharray': '8 5' });
  massV(s, y0, yH, 52, tG, x1);
  massV(s, yF, yH, 92, tE, x1);
  const lbl = (y: number, t: string, u: string, f: string) => {
    line(s, x2, y, 432, y, { stroke: f });
    txt(s, 438, y + 6, t, { 'font-size': 18, 'font-weight': 600, fill: f });
    txt(s, 438, y + 27, u, { 'font-size': 18, fill: C.GRAU });
  };
  lbl((y0 + yF) / 2, `Aufmass ${tA}`, 'wird abgeschliffen', C.V);
  lbl((yF + yH) / 2 + 14, 'hart', 'bleibt am Teil', C.INK);
  lbl(Math.min((yH + yU) / 2, yU - 30) + 6, 'zäher Kern', 'nicht gehärtet', C.GRAU);
  return gross(s, 18);
}
