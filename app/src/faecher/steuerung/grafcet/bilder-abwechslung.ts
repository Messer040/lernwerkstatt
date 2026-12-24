// Lösungsbild zu «Abwechslung Runde 2» (22.12.2026): Grafcet mit Rücksprung und Zähler. Eigene Zeichnung.
import { blatt, C, el, line, ref, txt } from '../../../core/draw/svg';

/** Schritt 1 (Anfang), 2, 3; danach zurück zu 2, solange C < n, sonst zu 1. */
export function zaehlSchleife(n: number): SVGSVGElement {
  const s = blatt(536, 'Grafcet mit Rücksprung');
  const x = 230, Q = 48, dick = { 'stroke-width': 2 };
  const L = (a: number, b: number, c: number, d: number, o = {}) => line(s, a, b, c, d, { ...dick, ...o });
  /** Jede Aktion hat ein eigenes Feld. Gespeicherte Aktionen (:=) mit Pfeil nach oben, wie TB S. 443. */
  const schritt = (y: number, t: string, anf: boolean, akt: string[]) => {
    s.append(el('rect', { x: x - Q / 2, y, width: Q, height: Q, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
    if (anf) s.append(el('rect', { x: x - Q / 2 + 5, y: y + 5, width: Q - 10, height: Q - 10, fill: 'none', stroke: C.INK, 'stroke-width': 1.5 }));
    txt(s, x, y + 31, t, { 'font-size': 20, 'font-weight': 700, 'text-anchor': 'middle' });
    let ax = x + Q / 2 + 22;
    L(x + Q / 2, y + Q / 2, ax, y + Q / 2);
    for (const a of akt) {
      const w = a.length * 11 + 20;
      s.append(el('rect', { x: ax, y, width: w, height: Q, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
      txt(s, ax + 10, y + 31, a, { 'font-size': 18 });
      if (a.includes(':=')) L(ax + 12, y, ax + 12, y - 26, { 'marker-end': ref(s, 'D') });
      ax += w;
    }
  };
  const trans = (tx: number, y: number, t: string, links = false) => {
    L(tx - 16, y, tx + 16, y, { 'stroke-width': 4 });
    txt(s, tx + (links ? -22 : 24), y + 6, t, { 'font-size': 18, 'text-anchor': links ? 'end' : 'start' });
  };
  L(x, 78, x, 456); // Hauptlinie bis zum Ende der Auswahl
  schritt(36, '1', true, ['C:=0']);
  trans(x, 108, '–SJ1');
  schritt(170, '2', false, ['C:=C+1', '–QM1-14']);
  trans(x, 248, '–BG2');
  schritt(282, '3', false, ['–QM1-12']);
  // Verzweigung nach Schritt 3
  L(x, 358, 440, 358);
  L(440, 358, 440, 456);
  trans(x, 398, `–BG1*[C=${n}]`, false);
  trans(440, 428, `–BG1*[C<${n}]`, false);
  // Rückführung zu Schritt 1 (links) und zu Schritt 2 (rechts aussen)
  L(x, 456, x, 486); L(x, 486, 60, 486); L(60, 486, 60, 22); L(60, 22, x, 22); L(x, 22, x, 36);
  L(60, 286, 60, 256, { 'marker-end': ref(s, 'D') });
  L(440, 456, 440, 476); L(440, 476, 618, 476); L(618, 476, 618, 132); L(618, 132, x, 132);
  L(618, 316, 618, 286, { 'marker-end': ref(s, 'D') });
  txt(s, 320, 520, `C zählt die Hübe, Ende bei C = ${n}`, { 'font-size': 18, 'text-anchor': 'middle', fill: C.GRAU });
  return s;
}
