// Lösungsbilder zu «Abwechslung Runde 2» (22.12.2026). Eigene Zeichnung.
import { blatt, C, el, gross, massH, massV, ref, txt } from '../../../core/draw/svg';

/** Zwei Flachstahl-Querschnitte (Schnittfläche schraffiert) nebeneinander: alt und neu, gleiche Breite. */
export function flachVergleich(b: number, t1: number, t2: number, n1: string, n2: string): SVGSVGElement {
  const s = blatt(220, 'Querschnitt vorher und nachher');
  const k = 210 / b;
  ([[80, t1, n1], [400, t2, n2]] as [number, number, string][]).forEach(([x, t, n]) => {
    const y = 100, h = t * k;
    s.append(el('rect', { x, y, width: b * k, height: h, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': 2 }));
    massH(s, x, x + b * k, y - 34, String(b), y);
    massV(s, y, y + h, x - 32, String(t), x);
    txt(s, x + (b * k) / 2, 200, n, { 'font-size': 18, 'font-weight': 600, 'text-anchor': 'middle' });
  });
  return gross(s, 18);
}
