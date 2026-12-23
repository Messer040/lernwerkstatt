// Lösungsbild zu «Abwechslung Runde 2», Kapitel Werkstoffe-Grundlagen (wg57). Eigenes Motiv.
// Referenz Langloch und Mittellinien: K0469.
import { blatt, C, el, LB, line, massH, mittellinie, txt } from '../../../core/draw/svg';

/** Platte auf Rahmen, warm: links Fixschraube, rechts Langloch (Spiel gross gezeichnet). */
export function platteAufRahmen(o: { platte: string; rahmen: string; l: string; dl: string }) {
  const s = blatt(360, 'Platte auf Rahmen nach dem Erwärmen'), y = 150, x1 = 130, x2 = 490;
  s.append(el('rect', { x: 40, y: y - 84, width: 550, height: 168, fill: '#d5dbe3', stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  s.append(el('rect', { x: 80, y: y - 50, width: 470, height: 100, fill: '#eef3f9', stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  // Langloch: nach dem Erwärmen steht die Schraube am linken Ende
  s.append(el('rect', { x: x2 - 15, y: y - 15, width: 52, height: 30, rx: 15, fill: '#d5dbe3', stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  for (const x of [x1, x2]) {
    s.append(el('circle', { cx: x, cy: y, r: 13, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
    mittellinie(s, x, y - 34, x, y + 34);
  }
  mittellinie(s, 60, y, 570, y);
  txt(s, 310, y - 18, o.platte, { 'font-size': 20, 'font-weight': 600, 'text-anchor': 'middle' });
  txt(s, 52, y - 60, o.rahmen, { 'font-size': 20 });
  txt(s, x1 - 40, y + 42, 'fest', { 'font-size': 18, fill: C.GRAU });
  massH(s, x1, x2, 282, '', y + 36);
  txt(s, (x1 + x2) / 2, 308, o.l, { 'font-size': 20, fill: C.L, 'text-anchor': 'middle' });
  line(s, x2 + 24, y + 22, x2 + 24, 318, { stroke: C.R, 'stroke-width': 1.5 });
  txt(s, 600, 340, o.dl, { 'font-size': 20, 'font-weight': 600, fill: C.R, 'text-anchor': 'end' });
  return s;
}
