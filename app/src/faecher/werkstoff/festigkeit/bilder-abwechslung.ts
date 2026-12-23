// Lösungsbild zu «Abwechslung Runde 2», Kapitel Festigkeit (f54). Eigenes Motiv.
import { blatt, C, el, kraft, LB, line, massH, mittellinie, moment, txt } from '../../../core/draw/svg';

const T = { 'font-size': 20 }, FETT = { 'font-size': 20, 'font-weight': 600 }, MITTE = { 'text-anchor': 'middle' };
const ST = { fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit };

/** T-Schlüssel: links von der Seite, rechts von oben mit den zwei Handkräften. */
export function tSchluessel(o: { F: string; L: string; d: string; tau: string; sigma: string }) {
  const s = blatt(400, 'T-Schlüssel von der Seite und von oben');
  // von der Seite
  txt(s, 20, 30, 'von der Seite', { ...T, fill: C.GRAU });
  s.append(el('rect', { x: 113, y: 86, width: 14, height: 170, ...ST }));
  s.append(el('rect', { x: 40, y: 72, width: 160, height: 14, rx: 7, ...ST }));
  s.append(el('rect', { x: 104, y: 256, width: 32, height: 44, rx: 3, ...ST }));
  line(s, 104, 268, 136, 268, { stroke: C.STAHLRAND, 'stroke-width': LB.breit });
  mittellinie(s, 120, 58, 120, 316);
  txt(s, 206, 86, 'Quergriff', T);
  txt(s, 138, 150, 'Schaft', T); txt(s, 138, 176, o.d, { ...T, fill: C.L });
  // von oben
  const cx = 440, y = 150, x1 = 320, x2 = 560;
  txt(s, 290, 30, 'von oben', { ...T, fill: C.GRAU });
  s.append(el('rect', { x: x1 - 14, y: y - 8, width: x2 - x1 + 28, height: 16, rx: 8, ...ST }));
  s.append(el('circle', { cx, cy: y, r: 8, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.schmal, 'stroke-dasharray': '4 3' }));
  mittellinie(s, cx, y - 26, cx, y + 26);
  kraft(s, x1, y + 72, x1, y + 12, o.F, x1 + 12, y + 66, FETT);
  kraft(s, x2, y - 72, x2, y - 12, o.F, x2 - 12, y - 56, { ...FETT, 'text-anchor': 'end' });
  moment(s, cx, y, 44, true);
  txt(s, cx - 30, y - 50, 'M_t', { ...FETT, fill: C.M, 'text-anchor': 'end' });
  massH(s, x1, x2, 262, '', y + 78, y + 10);
  txt(s, cx, 288, o.L, { ...T, ...MITTE, fill: C.L });
  txt(s, 20, 350, o.tau, { ...FETT, fill: C.R });
  txt(s, 20, 380, o.sigma, { ...FETT, fill: C.R });
  return s;
}
