// Lösungsbild zu «Abwechslung Runde 2» (22.12.2026): isolierte Schraubenverbindung Aluminium auf Stahl im Schnitt.
// Eigenes Motiv. Darstellung (Schraube und Mutter nicht geschnitten, Schraffur gegengleich) nach Referenz: K0157.
import { blatt, C, el, gross, line, massV, ref, strichpunkt, txt } from '../../../core/draw/svg';

let nr = 0;

/** t = Alublech, h = Träger, u = Scheibe (mm). Hülse, Folie und Isolierscheibe sind 1 mm dick. */
export function isoliert(t: number, h: number, u: number): SVGSVGElement {
  const s = blatt(390, 'Isolierte Verschraubung im Schnitt');
  const k = 11, cx = 300, x1 = 110, x2 = 490, r = 4 * k; // Schraube M8
  const ISO = '#f3c98b', id = `alu${++nr}`, ALU = `url(#${id})`;
  // Gegengleiche Schraffur für das Alublech
  s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 9, height: 9, patternTransform: 'rotate(-45)' },
    el('rect', { width: 9, height: 9, fill: '#eef1f4' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 9, stroke: '#6b7280', 'stroke-width': 1.5 })));
  const y0 = 84, yS = y0 + u * k, yI = yS + k, yA = yI + t * k, yF = yA + k, yT = yF + h * k; // Lagen von oben nach unten
  const block = (a: number, b: number, y: number, z: number, fill: string) => s.append(el('rect', { x: a, y, width: b - a, height: z - y, fill, stroke: C.INK, 'stroke-width': 2 }));
  const bAl = r + k, bT = r + 0.5 * k; // Bohrung im Blech (mit Hülse) und im Träger
  // Scheiben
  for (const g of [-1, 1]) {
    const q = (a: number, b: number): [number, number] => (g < 0 ? [cx - b, cx - a] : [cx + a, cx + b]);
    block(...q(r, 8 * k), y0, yS, ref(s, 'hat'));
    block(...q(r, 9.5 * k), yS, yI, ISO);
    const aussen = g < 0 ? cx - x1 : x2 - cx;
    block(...q(bAl, aussen), yI, yA, ALU);
    block(...q(r, bAl), yI, yA, ISO);
    block(...q(r, aussen), yA, yF, ISO);
    block(...q(bT, aussen), yF, yT, ref(s, 'hat'));
  }
  // Schraube und Mutter in Ansicht (übereck: zwei Kanten)
  const eck = (y: number, z: number) => {
    block(cx - 7.2 * k, cx + 7.2 * k, y, z, C.STAHL);
    for (const g of [-1, 1]) line(s, cx + g * 3.6 * k, y, cx + g * 3.6 * k, z, { 'stroke-width': 2 });
  };
  s.append(el('rect', { x: cx - r, y: y0, width: 2 * r, height: yT - y0, fill: C.STAHL }));
  for (const g of [-1, 1]) line(s, cx + g * r, y0, cx + g * r, yT, { 'stroke-width': 2 });
  eck(y0 - 5.3 * k, y0);
  const yM = yT + 6.8 * k;
  eck(yT, yM);
  block(cx - r, cx + r, yM, yM + 2 * k, C.STAHL);
  for (const g of [-1, 1]) line(s, cx + g * 3.3 * k, yM, cx + g * 3.3 * k, yM + 2 * k);
  line(s, cx, 14, cx, yM + 34, { 'stroke-dasharray': strichpunkt(yM + 20) });
  massV(s, y0, yT, 60, 'l', cx - 8 * k);
  const lbl = (y: number, z: number, x: number, t: string, f: string = C.INK) => {
    line(s, x, y, 512, z, { stroke: f }); txt(s, 518, z + 6, t, { 'font-size': 18, fill: f });
  };
  lbl((y0 + yS) / 2, 44, cx + 7.6 * k, 'Scheibe');
  lbl((yS + yI) / 2, 80, cx + 9 * k, 'Isolierung', C.V);
  lbl((yI + yA) / 2, (yI + yA) / 2 + 4, x2 - 20, 'Alu');
  lbl((yA + yF) / 2, (yA + yF) / 2 + 26, x2 - 12, 'Isolierung', C.V);
  lbl((yF + yT) / 2 + 20, (yF + yT) / 2 + 34, x2 - 20, 'Stahl');
  txt(s, 14, 26, 'l = Klemmlänge', { 'font-size': 18, fill: C.L });
  return gross(s, 18);
}
