// Bilder zu «Abwechslung Runde 2», Kapitel Kupplungen (ku47, ku49). Eigene Motive.
// Keine passende Referenz zum Wellenversatz im Bildkatalog; Darstellung wie bilder.ts (versatz).
import { C, blatt, el, gross, line, massV, mittellinie, ref, txt } from '../../../core/draw/svg';
import * as D from '../../mathe/diagramme/bilder';

/** Zwei Wellenenden über einer Grundplatte, Achshöhen bemasst. Der Versatz ist stark übertrieben gezeichnet. */
export function achshoehen(p: { d1: number; d2: number; tief: 1 | 2 }, o: { h1: string; h2: string; v: string }) {
  const s = blatt(330, 'Zwei Wellenenden über der Grundplatte'), y0 = 280, tief = 150, hoch = 118;
  const y1 = p.tief === 1 ? tief : hoch, y2 = p.tief === 2 ? tief : hoch, r1 = p.d1 * 1.1, r2 = p.d2 * 1.1;
  s.append(el('rect', { x: 40, y: y0, width: 560, height: 26, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': 2 }));
  const w = (x: number, y: number, r: number, b: number, f: string) => s.append(el('rect', { x, y: y - r, width: b, height: 2 * r, fill: f, stroke: C.INK, 'stroke-width': 2 }));
  w(130, y1, r1, 170, '#bcd7f2'); w(340, y2, r2, 170, '#cfe6c9');
  mittellinie(s, 100, y1, 420, y1); mittellinie(s, 220, y2, 540, y2);
  massV(s, y1, y0, 80, o.h1, 130); massV(s, y2, y0, 566, o.h2, 510);
  // Versatz: Pfeile von aussen an die zwei Achsen, im Spalt
  const a = Math.min(y1, y2), b = Math.max(y1, y2), L = { stroke: C.L, 'stroke-width': 1.5, 'marker-end': ref(s, 'D') };
  line(s, 320, a - 34, 320, a, L); line(s, 320, b + 34, 320, b, L);
  txt(s, 320, b + 72, o.v, { 'font-size': 20, 'text-anchor': 'middle', fill: C.L, 'font-weight': 600 });
  txt(s, 215, 56, 'Motor', { 'font-size': 20, 'text-anchor': 'middle' }); txt(s, 425, 56, 'Pumpe', { 'font-size': 20, 'text-anchor': 'middle' });
  txt(s, 320, 24, 'Versatz stark vergrössert', { 'font-size': 20, 'text-anchor': 'middle', fill: C.GRAU });
  return gross(s, 20);
}

/** Übertragbares Moment einer Fliehkraftkupplung über der Drehzahl, dazu das Lastmoment. */
export function fliehKennlinie(p: { n0: number; k: number; ML: number; nB: number }, loes = false) {
  const M = (n: number) => p.k * ((n / 1000) ** 2 - (p.n0 / 1000) ** 2), nL = 1000 * Math.sqrt(p.ML / p.k + (p.n0 / 1000) ** 2);
  return D.linien({
    x: { max: 4000, schritt: 1000, zeichen: 'n', einheit: '1/min', teil: 4 },
    y: { max: 80, schritt: 20, zeichen: 'M', einheit: 'Nm', teil: 4 },
    kurven: [
      { pts: [[0, p.ML], [4000, p.ML]], farbe: C.INK, name: 'Last', strich: true },
      { f: M, von: p.n0, bis: Math.min(3700, 1000 * Math.sqrt(78 / p.k + (p.n0 / 1000) ** 2)), farbe: C.M, name: 'Kupplung' },
    ],
    punkte: loes ? [{ x: p.n0, y: 0, t: 'a', lage: 'ol' }, { x: nL, y: p.ML, t: 'b', lage: 'ol', ablesen: 'x' }, { x: p.nB, y: M(p.nB), t: 'c', lage: 'ol', ablesen: true }] : [],
    titel: 'Drehmoment der Fliehkraftkupplung über der Drehzahl',
  });
}
