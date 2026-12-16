// Wiederverwendbare Bilder zu ISO GPS (eigene Zeichnungen, keine Buchbilder).
// hierarchie(): die drei Stufen der GPS-Normen. massmerkmale(): die vier Gruppen der Grössenmassmerkmale.
import { C, blatt, el, txt } from '../../../core/draw/svg';

const box = (s: SVGSVGElement, x: number, y: number, w: number, h: number, fill = '#f2f4f7', stroke = C.STAHLRAND) =>
  s.append(el('rect', { x, y, width: w, height: h, rx: 4, fill, stroke, 'stroke-width': 1.4 }));

/** Drei Stufen der GPS-Normenhierarchie. `fragen` ersetzt Namen durch Fragezeichen. */
export function hierarchie(fragen = false): SVGSVGElement {
  const s = blatt(252, 'Hierarchie der GPS-Normen');
  const stufen = [
    ['1. Stufe', 'Fundamentale GPS-Normen', 'Grundsätze und Regeln'],
    ['2. Stufe', 'Allgemeine GPS-Normen', 'Tolerierung im Allgemeinen'],
    ['3. Stufe', 'Komplementäre GPS-Normen', 'Zusatz für Verfahren und Werkstoffe'],
  ];
  stufen.forEach(([st, name, wie], i) => {
    const y = 20 + i * 70;
    box(s, 130, y, 380, 54, i === 0 ? '#dbe8f6' : '#f2f4f7');
    txt(s, 320, y + 22, fragen ? '?' : name, { 'text-anchor': 'middle', 'font-weight': 600, 'font-size': 18 });
    txt(s, 320, y + 45, fragen ? '' : wie, { 'text-anchor': 'middle', 'font-size': 17, fill: C.GRAU });
    txt(s, 14, y + 32, st, { 'font-size': 17, fill: C.L });
    if (i < 2) {
      s.append(el('line', { x1: 320, y1: y + 54, x2: 320, y2: y + 70, stroke: C.INK, 'stroke-width': 1.4, 'marker-end': `url(#${s.getAttribute('data-mid')}D)` }));
    }
  });
  txt(s, 320, 240, 'Regeln der höheren Stufe gelten auch unten', { 'text-anchor': 'middle', 'font-size': 17, fill: C.GRAU });
  return s;
}

/** Die vier Gruppen der Grössenmassmerkmale mit Symbolen. */
export function massmerkmale(): SVGSVGElement {
  const s = blatt(490, 'Grössenmassmerkmale nach Gruppen');
  const spalten: [string, string[]][] = [
    ['Örtliches Grössenmass', ['LP Zweipunkt', 'LS sphärisch', 'ACS Querschnitt', 'CC umfangsbezogen', 'CA flächenbezogen']],
    ['Globales Grössenmass', ['GG Abw.quadrate', 'GC Minimax', 'GX einbeschrieben', 'GN umschrieben', 'CV volumenbezogen']],
    ['Kombination', ['E Hüllbedingung']],
    ['Rangordnung', ['SX grösstes', 'SN kleinstes', 'SA mittleres', 'SM Median', 'SD Mittel Min/Max', 'SR Spanne', 'SQ Standardabw.']],
  ];
  // 2 × 2 Gruppen, damit die Schrift am Handy gross bleibt
  const w = 308, rh = 32;
  const pos: [number, number][] = [[8, 10], [324, 10], [8, 222], [324, 222]];
  spalten.forEach(([kopf, zeilen], i) => {
    const [x, y0] = pos[i];
    box(s, x, y0, w, 36, '#dbe8f6');
    txt(s, x + w / 2, y0 + 25, kopf, { 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 600 });
    zeilen.forEach((z, j) => {
      const y = y0 + 42 + j * rh;
      box(s, x, y, w, rh - 4);
      const [sym, ...rest] = z.split(' ');
      txt(s, x + 8, y + 20, sym, { 'font-size': 17.5, 'font-weight': 700, fill: C.L });
      txt(s, x + 62, y + 20, rest.join(' '), { 'font-size': 17.5, fill: C.INK });
    });
  });
  return s;
}

/** GPS-Matrix (eigene Darstellung): neun geometrische Merkmale × sieben Kettenglieder. `luecke` = Zeile mit «?». */
export const MERKMALE9 = ['Grössenmass', 'Abstand', 'Form', 'Richtung', 'Ort', 'Lauf', 'Oberflächenbeschaffenheit Profil', 'Oberflächenbeschaffenheit Fläche', 'Oberflächenunvollkommenheit'];
export function matrix(luecke = -1): SVGSVGElement {
  const s = blatt(430, 'GPS-Matrix');
  const x0 = 8, wN = 300, x1 = x0 + wN + 6, wz = 44, rh = 38, y0 = 50;
  txt(s, x0, 22, 'Merkmal', { 'font-size': 18, 'font-weight': 600 });
  txt(s, x1, 22, 'Kettenglied 1 bis 7', { 'font-size': 18, 'font-weight': 600 });
  for (let j = 0; j < 7; j++) txt(s, x1 + j * wz + (wz - 6) / 2, 44, String(j + 1), { 'text-anchor': 'middle', 'font-size': 18, fill: C.L });
  MERKMALE9.forEach((m, i) => {
    const y = y0 + i * rh;
    box(s, x0, y, wN, rh - 6, i === luecke ? '#fff3e0' : '#dbe8f6');
    txt(s, x0 + 10, y + 22, i === luecke ? '?' : m, { 'font-size': 17, fill: i === luecke ? C.V : C.INK, 'font-weight': i === luecke ? 700 : 400 });
    for (let j = 0; j < 7; j++) box(s, x1 + j * wz, y, wz - 6, rh - 6);
  });
  txt(s, x0, y0 + 9 * rh + 18, 'Jede Zeile = eine Normenkette', { 'font-size': 18, fill: C.GRAU });
  return s;
}
