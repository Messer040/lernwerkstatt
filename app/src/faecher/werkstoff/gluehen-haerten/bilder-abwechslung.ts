// Lösungsbild zu «Abwechslung Runde 2» (22.12.2026): Streubereiche der Härte als Balken. Eigene Zeichnung.
import { blatt, C, el, line, txt } from '../../../core/draw/svg';

/** Waagrechte Balken von … bis je Zeile, dazu eine senkrechte Grenzlinie (Forderung). */
export function bereiche(titel: string, z: { n: string; von: number; bis: number }[], grenze: number, einheit: string): SVGSVGElement {
  const s = blatt(100 + z.length * 62, titel);
  txt(s, 320, 26, titel, { 'font-size': 18, 'font-weight': 600, 'text-anchor': 'middle' });
  const X = (v: number) => 130 + ((v - 20) / 50) * 470, y1 = 62, y2 = y1 + z.length * 62 - 6;
  for (let v = 20; v <= 70; v += 10) {
    line(s, X(v), y1, X(v), y2, { stroke: '#dfe4ea' });
    txt(s, X(v), y2 + 24, v === 70 ? `70 ${einheit}` : String(v), { 'font-size': 18, 'text-anchor': 'middle', fill: C.GRAU });
  }
  z.forEach((a, i) => {
    const y = y1 + 12 + i * 62, ok = a.von >= grenze;
    s.append(el('rect', { x: X(a.von), y, width: X(a.bis) - X(a.von), height: 32, fill: ok ? '#bfe0cb' : '#d9dee5', stroke: ok ? C.M : C.GRAU, 'stroke-width': 2 }));
    txt(s, 118, y + 22, a.n, { 'font-size': 18, 'font-weight': 600, 'text-anchor': 'end' });
    txt(s, (X(a.von) + X(a.bis)) / 2, y + 22, `${a.von} … ${a.bis}`, { 'font-size': 18, 'text-anchor': 'middle' });
  });
  line(s, X(grenze), y1 - 8, X(grenze), y2, { stroke: C.V, 'stroke-width': 2.5, 'stroke-dasharray': '8 5' });
  txt(s, X(grenze), y1 - 14, `verlangt ${grenze}`, { 'font-size': 18, 'text-anchor': 'middle', fill: C.V, 'font-weight': 600 });
  return s;
}
