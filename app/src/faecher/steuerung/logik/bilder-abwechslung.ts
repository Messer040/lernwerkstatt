// Lösungsbild zu «Abwechslung Runde 2» (23.12.2026): Messstelle mit Kennbuchstaben. Eigene Zeichnung, Darstellung nach TB S. 458.
import { blatt, C, el, line, txt } from '../../../core/draw/svg';

/** Oval mit drei Buchstaben (g, I, f) an einer Rohrleitung, aussen rechts der Grenzwert a, dazu die Bedeutungen. */
export function messstelle(g: string, f: string, a: string, tg: string, tf: string, ta: string): SVGSVGElement {
  const s = blatt(330, 'Messstelle mit Kennbuchstaben');
  const cx = 170, y1 = 120, h = 84, w = 180;
  s.append(el('rect', { x: cx - w / 2, y: y1, width: w, height: h, rx: h / 2, fill: '#fff', stroke: C.INK, 'stroke-width': 2.5 }));
  [g, 'I', f].forEach((b, i) => txt(s, cx + (i - 1) * 42, y1 + 53, b, { 'font-size': 32, 'font-weight': 700, 'text-anchor': 'middle' }));
  txt(s, cx + w / 2 + 6, y1 + 6, a, { 'font-size': 24, 'font-weight': 700, fill: C.V });
  // Messleitung und Rohrleitung
  line(s, cx, y1 + h, cx, 278, { 'stroke-width': 1.5 });
  line(s, 40, 278, 330, 278, { 'stroke-width': 4 });
  txt(s, 40, 306, 'Rohrleitung', { 'font-size': 18, fill: C.GRAU });
  // Bedeutungen
  const lbl = (x: number, y: number, xt: number, yt: number, t: string, c: string = C.INK) => {
    s.append(el('polyline', { points: `${x},${y} ${x},${yt} ${xt - 6},${yt}`, fill: 'none', stroke: c, 'stroke-width': 1.2 }));
    txt(s, xt, yt + 6, t, { 'font-size': 18, 'font-weight': 600, fill: c });
  };
  lbl(cx - 42, y1 + 24, 190, 26, `${g} = ${tg}`);
  lbl(cx, y1 + 24, 200, 56, 'I = anzeigen');
  lbl(cx + 42, y1 + 24, 240, 86, `${f} = ${tf}`);
  txt(s, 310, y1 + 5, `= ${ta}`, { 'font-size': 18, 'font-weight': 600, fill: C.V });
  return s;
}
