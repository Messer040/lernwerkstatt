// Kleine Hilfen für lesbare Beschriftung in den Physik-Bildern.
import { C, line, MASS, ref, txt } from '../../core/draw/svg';

type A = Record<string, string | number>;
/** Weisser Rand um eine Schrift, die über einer schmalen Linie steht. */
export const RAND: A = { stroke: '#fff', 'stroke-width': 4, 'stroke-linejoin': 'round', 'paint-order': 'stroke' };

/** Text wie im Bild gelesen («F_A» → «FA»). */
const kern = (t: string) => t.replace(/[_​]/g, '');

/** Ungefähre Breite einer Beschriftung in Bildeinheiten. */
export const breite = (t: string, fs: number) => kern(t).length * fs * 0.55;

/** Holt Beschriftungen nach vorn und gibt ihnen einen weissen Rand, damit keine Linie durch die Schrift läuft. */
export function freistellen(s: SVGSVGElement, ...texte: (string | RegExp)[]): SVGSVGElement {
  for (const t of Array.from(s.querySelectorAll('text'))) {
    const w = kern(t.textContent ?? '');
    if (w && texte.some((x) => (typeof x === 'string' ? w === kern(x) : x.test(w)))) {
      for (const [a, v] of Object.entries(RAND)) t.setAttribute(a, String(v));
      s.append(t);
    }
  }
  return s;
}

/** Waagrechtes Mass bei wenig Platz: Masszahl links neben der Masslinie. */
export function massLinks(s: SVGSVGElement, x1: number, x2: number, y: number, label: string, ya: number, yb = ya, o: A = {}) {
  const d = y < ya ? -MASS.ueberstand : MASS.ueberstand;
  line(s, x1, ya, x1, y + d);
  line(s, x2, yb, x2, y + d);
  line(s, x1, y, x2, y, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  txt(s, Math.min(x1, x2) - 8, y + 6, label, { fill: C.L, 'text-anchor': 'end', ...o });
}

/** Senkrechtes Mass bei wenig Platz: Masszahl waagrecht neben der Masslinie («l» links oder «r» rechts). */
export function massVNeben(s: SVGSVGElement, y1: number, y2: number, x: number, label: string, xa: number, seite: 'l' | 'r' = 'l', o: A = {}) {
  const d = x < xa ? -MASS.ueberstand : MASS.ueberstand, r = seite === 'r';
  line(s, xa, y1, x + d, y1);
  line(s, xa, y2, x + d, y2);
  line(s, x, y1, x, y2, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  txt(s, x + (r ? 8 : -8), (y1 + y2) / 2 + 6, label, { fill: C.L, 'text-anchor': r ? 'start' : 'end', ...o });
}
