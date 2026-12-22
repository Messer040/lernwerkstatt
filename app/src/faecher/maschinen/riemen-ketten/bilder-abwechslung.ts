// Bilder zu «Abwechslung Runde 2», Kapitel Riemen und Ketten (rk39, rk41). Eigene Motive.
// Keine passende Referenz für Synchronriemen im Bildkatalog; Bausteine aus bilder.ts (trieb).
import { C, gross, massH } from '../../../core/draw/svg';
import * as D from '../../mathe/diagramme/bilder';
import * as B from './bilder';

/** Zwei gleiche Scheiben, massstäblich: Wirkdurchmesser d und Achsabstand a in mm. */
export function gleicheScheiben(d: number, a: number, L: string) {
  const k = 480 / (a + d), r = (d / 2) * k, x1 = 320 - (a * k) / 2, x2 = 320 + (a * k) / 2, h = Math.max(260, 2 * r + 170);
  const s = B.trieb({ r1: r, r2: r, x1, x2, h, pfeil: false, oben: L });
  massH(s, x1, x2, h / 2 + r + 44, `a = ${a} mm`, h / 2);
  return gross(s, 20);
}

/** Kraft im Riemen während eines Umlaufs. Vier Abschnitte A bis D: Trum, Scheibe, Trum, Scheibe. */
export function umlauf(p: { F1: number; F2: number; zugZuerst: boolean }, loes = false) {
  const [a, b] = p.zugZuerst ? [p.F1, p.F2] : [p.F2, p.F1];
  return D.linien({
    x: { max: 100, schritt: 20, zeichen: 'Umlauf', einheit: '%', teil: 2 },
    y: { max: 700, schritt: 100, zeichen: 'F', einheit: 'N', teil: 2 },
    kurven: [{ pts: [[0, a], [30, a], [50, b], [80, b], [100, a]], farbe: C.F }],
    punkte: [
      { x: 15, y: a, t: 'A', lage: 'o' }, { x: 40, y: (a + b) / 2, t: 'B', lage: a > b ? 'or' : 'ol' }, { x: 65, y: b, t: 'C', lage: 'o' }, { x: 90, y: (a + b) / 2, t: 'D', lage: b > a ? 'or' : 'ol' },
      ...(loes ? [{ x: 30, y: a, ablesen: 'y' as const }, { x: 80, y: b, ablesen: 'y' as const }] : []),
    ],
    titel: 'Kraft im Riemen während eines Umlaufs',
  });
}
