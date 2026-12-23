// Bilder zu «Abwechslung Runde 2», Kapitel Zahnräder (z53–z56). Eigene Motive.
// Referenzen: K0139 (Zahnradpumpe), K0028 (Zahnstange und Ritzel).
import { C, blatt, el, gross, massH, massV, ref, txt } from '../../../core/draw/svg';
import * as D from '../../mathe/diagramme/bilder';
import { kranz } from './bilder';

/** Zahnradpumpe von vorne, Deckel weg: zwei gleiche Räder in der Kammer (Lösungsbild z53). */
export function zahnradpumpe(p: { z: number }, o: { B: string; a: string; L: string }) {
  const s = blatt(410, 'Zahnradpumpe von vorne ohne Deckel'), k = 108 / (p.z + 2), r = p.z * k, ra = r + 2 * k;
  // k = halber Modul im Bild: Teilkreisradius r = z · k, Kopfkreisradius r_a = (z + 2) · k
  const cx = 335, cy = 200, x1 = cx - r, x2 = cx + r, w = 30, ap = (2 * Math.PI) / p.z;
  const lang = (q: number) => `M${x1},${cy - q} L${x2},${cy - q} A${q},${q} 0 0 1 ${x2},${cy + q} L${x1},${cy + q} A${q},${q} 0 0 1 ${x1},${cy - q}z`;
  s.append(el('path', { d: `${lang(ra + w)} ${lang(ra)}`, 'fill-rule': 'evenodd', fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': 2 }));
  kranz(s, x1, cy, r, p.z, '#cfe0f3', { echt: true, phase: Math.PI / 2 - 0.25 * ap });
  kranz(s, x2, cy, r, p.z, C.STAHL, { echt: true, phase: (3 * Math.PI) / 2 - 0.75 * ap });
  massH(s, x1, x2, cy - ra - w - 24, o.a, cy);
  massH(s, x1 - ra, x2 + ra, cy + ra + w + 40, o.L, cy);
  massV(s, cy - ra, cy + ra, x1 - ra - w - 24, o.B, x1);
  return gross(s, 20);
}

/** Zahnstange mit Messstrecke über n Teilungen (Lösungsbild z55). */
export function zahnstange(p: { n: number }, o: { L: string; p: string }) {
  const s = blatt(270, 'Zahnstange mit Messstrecke'), t = 540 / (p.n + 1), m = t / Math.PI, T = Math.tan((20 * Math.PI) / 180);
  const yT = 120, yK = yT - m, yF = yT + 1.25 * m, x0 = 50, q = t / 4, pt: number[][] = [[x0, yF]];
  for (let i = 0; i <= p.n; i++) {
    const x = x0 + t * (i + 0.5);
    pt.push([x - q - 1.25 * m * T, yF], [x - q + m * T, yK], [x + q - m * T, yK], [x + q + 1.25 * m * T, yF]);
    txt(s, x, yF + 32, String(i + 1), { 'text-anchor': 'middle', 'font-weight': 600 });
  }
  pt.push([x0 + t * (p.n + 1), yF], [x0 + t * (p.n + 1), yF + 46], [x0, yF + 46]);
  const poly = el('polygon', { points: pt.map((a) => a.map((c) => c.toFixed(1)).join(',')).join(' '), fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 });
  s.insertBefore(poly, s.querySelector('text'));
  const xl = x0 + t / 2 - q;
  massH(s, xl, xl + p.n * t, 50, o.L, yT);
  massH(s, xl, xl + t, yF + 78, '', yT);
  txt(s, xl + t + 12, yF + 84, o.p, { fill: C.L });
  return gross(s, 20);
}

/** Kopfkreis über der Zähnezahl für zwei Moduln (z56). */
export function kopfkreisDiagramm(p: { mA: number; mB: number; z?: number }, loes = false) {
  const g = (m: number) => (z: number) => m * (z + 2);
  return D.linien({
    x: { max: 50, schritt: 10, zeichen: 'z', einheit: '', teil: 5 },
    y: { max: 160, schritt: 20, zeichen: 'd_a', einheit: 'mm', teil: 2 },
    kurven: [
      { f: g(p.mA), von: 12, bis: 50, farbe: C.L, name: 'A' },
      { f: g(p.mB), von: 12, bis: 50, farbe: C.V, name: 'B' },
      ...(loes ? [{ f: g(p.mA), von: 0, bis: 12, farbe: C.L, strich: true }, { f: g(p.mB), von: 0, bis: 12, farbe: C.V, strich: true }] : []),
    ],
    punkte: [
      ...[18, 38].flatMap((z) => [{ x: z, y: p.mA * (z + 2), farbe: C.L, ablesen: loes }, { x: z, y: p.mB * (z + 2), farbe: C.V, ablesen: loes }]),
    ],
    titel: 'Kopfkreisdurchmesser über der Zähnezahl',
  });
}
