// Lösungsbild zu «Abwechslung Runde 2» (22.12.2026): Grafcet mit Rücksprung und Zähler. Eigene Zeichnung.
import { blatt, C, el, line, ref, txt } from '../../../core/draw/svg';

/** Schritt 1 (Anfang), 2, 3; danach zurück zu 2, solange C < n, sonst zu 1. */
export function zaehlSchleife(n: number): SVGSVGElement {
  const s = blatt(500, 'Grafcet mit Rücksprung');
  const x = 230, Q = 48, dick = { 'stroke-width': 2 };
  const L = (a: number, b: number, c: number, d: number, o = {}) => line(s, a, b, c, d, { ...dick, ...o });
  const schritt = (y: number, t: string, anf: boolean, akt?: string) => {
    s.append(el('rect', { x: x - Q / 2, y, width: Q, height: Q, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
    if (anf) s.append(el('rect', { x: x - Q / 2 + 5, y: y + 5, width: Q - 10, height: Q - 10, fill: 'none', stroke: C.INK, 'stroke-width': 1.5 }));
    txt(s, x, y + 31, t, { 'font-size': 20, 'font-weight': 700, 'text-anchor': 'middle' });
    if (akt) {
      L(x + Q / 2, y + Q / 2, x + Q / 2 + 22, y + Q / 2);
      s.append(el('rect', { x: x + Q / 2 + 22, y, width: akt.length * 11 + 20, height: Q, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
      txt(s, x + Q / 2 + 32, y + 31, akt, { 'font-size': 18 });
    }
  };
  const trans = (tx: number, y: number, t: string, links = false) => {
    L(tx - 16, y, tx + 16, y, { 'stroke-width': 4 });
    txt(s, tx + (links ? -22 : 24), y + 6, t, { 'font-size': 18, 'text-anchor': links ? 'end' : 'start' });
  };
  L(x, 66, x, 420); // Hauptlinie bis zum Ende der Auswahl
  schritt(24, '1', true);
  trans(x, 96, '–SJ1');
  schritt(134, '2', false, '–QM1-14, C := C + 1');
  trans(x, 212, '–BG2');
  schritt(246, '3', false, '–QM1-12');
  // Verzweigung nach Schritt 3
  L(x, 322, 440, 322);
  L(440, 322, 440, 420);
  trans(x, 362, `–BG1*[C=${n}]`, false);
  trans(440, 392, `–BG1*[C<${n}]`, false);
  // Rückführung zu Schritt 1 (links) und zu Schritt 2 (rechts aussen)
  L(x, 420, x, 450); L(x, 450, 60, 450); L(60, 450, 60, 12); L(60, 12, x, 12); L(x, 12, x, 24);
  L(60, 250, 60, 220, { 'marker-end': ref(s, 'D') });
  L(440, 420, 440, 440); L(440, 440, 618, 440); L(618, 440, 618, 118); L(618, 118, x, 118);
  L(618, 280, 618, 250, { 'marker-end': ref(s, 'D') });
  txt(s, 320, 484, `C zählt die Hübe, Ende bei C = ${n}`, { 'font-size': 18, 'text-anchor': 'middle', fill: C.GRAU });
  return s;
}
