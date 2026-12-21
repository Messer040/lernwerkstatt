// Bild «Bolzenschneider» für Hebel hintereinander (Niveau-Check N12, 21.12.2026).
// Referenz: K0455 (Arbeitsbuch Physik Bild 27/4). Eigenes Motiv: Draufsicht, Backen links, Griffe rechts,
// Hebelarme waagrecht bemasst, weil alle Kräfte senkrecht wirken. Die Lage ist schematisch, nicht massstäblich.
// Farben: Kräfte magenta, Längen blau, Momente grün.
import { C, blatt, bolzen, el, gross, kraft, line, massH, mittellinie, moment, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;

/** Beschriftungen der vier Hebelarme und der Kräfte. vonGelenk: Griffmass vom Laschengelenk aus (wie im Buch, Falle r₁ = Mass − r₂). */
export interface Bolzen {
  r1: string; r2: string; r3: string; r4: string;
  F1: string; F3?: string; F4: string;
  vonGelenk?: boolean;
  momente?: boolean;
}

export function bolzenschneider(o: Bolzen): S {
  const s = blatt(330, 'Bolzenschneider: zwei Hebel hintereinander');
  const yc = 160, xS = 78, xB = 150, xG = 300, xD = 340, xF = 590;
  mittellinie(s, 40, yc, 620, yc);
  // Grundplatte mit den beiden Backengelenken
  s.append(el('rect', { x: xB - 26, y: yc - 52, width: 52, height: 104, rx: 10, fill: C.GESTELL, stroke: '#555', 'stroke-width': 2 }));
  // Backen oben und unten (Hebel 2)
  for (const sg of [-1, 1]) {
    const y = (d: number) => yc + sg * d;
    s.append(el('polygon', {
      points: `${xS - 22},${y(3)} ${xS - 24},${y(30)} ${xB},${y(44)} ${xG + 10},${y(38)} ${xG + 10},${y(16)} ${xB + 30},${y(10)} ${xS + 8},${y(3)}`,
      fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2, 'stroke-linejoin': 'round',
    }));
    // Schneide
    line(s, xS - 22, y(3), xS + 8, y(3), { stroke: C.STAHLRAND, 'stroke-width': 3 });
  }
  // Bolzen, der geschnitten wird
  s.append(el('circle', { cx: xS - 6, cy: yc, r: 9, fill: '#8a8f98', stroke: '#444', 'stroke-width': 1.5 }));
  // Griffe (Hebel 1): Lasche vom Gelenk G zum Mittelgelenk D₁, dann langer Griff mit Hülle
  for (const sg of [-1, 1]) {
    const y = (d: number) => yc + sg * d;
    s.append(el('polygon', {
      points: `${xG - 10},${y(18)} ${xG - 10},${y(36)} ${xD + 20},${y(30)} ${xD + 18},${y(2)} ${xD - 14},${y(2)}`,
      fill: '#c9d6e6', stroke: C.STAHLRAND, 'stroke-width': 2, 'stroke-linejoin': 'round',
    }));
    s.append(el('polygon', {
      points: `${xD + 10},${y(14)} ${xF - 70},${y(70)} ${xF - 70},${y(86)} ${xD + 6},${y(30)}`,
      fill: '#c9d6e6', stroke: C.STAHLRAND, 'stroke-width': 2, 'stroke-linejoin': 'round',
    }));
    s.append(el('polygon', {
      points: `${xF - 76},${y(66)} ${xF + 8},${y(68)} ${xF + 8},${y(90)} ${xF - 76},${y(90)}`,
      fill: '#f2a184', stroke: '#9c4a2c', 'stroke-width': 1.5, 'stroke-linejoin': 'round',
    }));
    bolzen(s, xB, y(28));
    bolzen(s, xG, y(27));
  }
  bolzen(s, xD, yc);
  // Gelenke benennen
  const HOF = { 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 4, 'stroke-linejoin': 'round', 'font-weight': 700, 'font-size': 17 };
  txt(s, xD + 10, yc + 6, 'D₁', { ...HOF, 'text-anchor': 'start' });
  txt(s, xB, yc + 6, 'D₂', { ...HOF, 'text-anchor': 'middle' });
  txt(s, xG - 10, yc + 6, 'G', { ...HOF, 'text-anchor': 'end' });
  // Kräfte
  kraft(s, xF - 20, yc - 140, xF - 20, yc - 92, o.F1, xF - 30, yc - 98, { 'text-anchor': 'end' });
  kraft(s, xF - 20, yc + 140, xF - 20, yc + 92);
  kraft(s, xS - 6, yc - 72, xS - 6, yc - 12, o.F4, xS + 4, yc - 62, { 'text-anchor': 'start', 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 4 });
  if (o.F3) kraft(s, xG, yc - 76, xG, yc - 30, o.F3, xG - 8, yc - 60, { 'text-anchor': 'end', 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 4 });
  if (o.momente) {
    moment(s, xD, yc, 30, true);
    moment(s, xB, yc - 28, 34, false);
  }
  // Masse: unten die Backe, oben der Griff
  const yU = 300;
  massH(s, xS - 6, xB, yU, o.r4, yc + 14, yc + 40);
  massH(s, xB, xG, yU, o.r3, yc + 40, yc + 40);
  const yO = 30;
  massH(s, xG, xD, yO + 34, o.r2, yc - 40, yc - 10);
  if (o.vonGelenk) massH(s, xG, xF - 20, yO, o.r1, yc - 40, yc - 92);
  else massH(s, xD, xF - 20, yO, o.r1, yc - 10, yc - 92);
  return gross(s, 17);
}
