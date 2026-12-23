// Vorgang am Motiv: was bei der ungünstigen (s) und bei der guten (g) Form passiert. Wird in mehreren Erklärungen
// gebraucht (Einzelaufgabe, Regel zuordnen, Klausur).
import type { Bild } from '../../../core/schritte';
import { el } from '../../../core/draw/svg';
import type { MotivName } from './bilder';
import { FARBE, M, R, dopp, linie, oval, pf, pfBogen, ring, solo, strich, ton, wort, type S, type Z } from './erklaerung-bilder';

const punkt = (g: S, x: number, y: number, r: number, art: 'weg' | 'gut') => g.append(el('circle', { cx: x, cy: y, r, fill: 'none', stroke: FARBE[art], 'stroke-width': 2.6, 'stroke-dasharray': '5 4' }));
const eckRest = (g: S) => { for (const [x, y, a, b] of [[220, 48, 1, 1], [500, 48, -1, 1], [220, 148, 1, -1], [500, 148, -1, -1]]) ton(g, `M${x},${y + b * 30} A30,30 0 0 ${a * b > 0 ? 1 : 0} ${x + a * 30},${y} H${x} Z`, FARBE.weg, 0.9); };

export const VG: Partial<Record<MotivName, { s: Z; g: Z }>> = {
  nahtKreuzung: {
    s: (g) => { for (const [x, y, n] of [[366, 112, '1'], [410, 138, '2'], [300, 142, '3']] as const) wort(g, x, y, n, 'weg', { 'font-size': 23 }); ring(g, 346, 146, 24, 'weg'); wort(g, 600, 60, 'drei Nähte im Eck', 'weg', R); },
    g: (g) => { ring(g, 356, 140, 24, 'gut'); wort(g, 600, 60, 'Nähte getrennt', 'gut', R); },
  },
  zugaenglich: {
    s: (g) => { ring(g, 312, 144, 17, 'weg'); ring(g, 418, 131, 17, 'weg'); wort(g, 140, 100, 'Wurzel frei', 'weg'); pf(g, 246, 106, 294, 134, 'weg', 2); wort(g, 610, 116, 'steckt fest', 'weg', R); },
    g: (g) => { ring(g, 324, 144, 17, 'gut'); wort(g, 284, 116, 'Wurzel erreicht', 'gut', R); },
  },
  kleben: {
    s: (g) => { strich(g, 'M332,88 V117', 'weg', 9); wort(g, 332, 148, 'Klebefläche: nur die Blechdicke', 'weg', M); wort(g, 332, 72, 'Zug reisst sie auseinander', 'kraft', M); },
    g: (g) => { strich(g, 'M300,100 H400', 'gut', 7); pf(g, 372, 88, 312, 88); pf(g, 328, 112, 388, 112); wort(g, 350, 152, 'Klebefläche: ganze Überlappung', 'gut', M); wort(g, 350, 64, 'Abscherung', 'kraft', M); },
  },
  spalt: {
    s: (g) => { strich(g, 'M304,108 H440', 'blau', 5); for (const [x, y] of [[458, 116], [474, 130], [450, 136]]) oval(g, x, y, 5, 6, FARBE.blau); wort(g, 490, 142, 'Wasser', 'blau'); strich(g, 'M308,106 H418 M308,110 H418', 'weg', 2.4); wort(g, 350, 66, 'Rost im Spalt', 'weg', M); pf(g, 350, 72, 360, 100, 'weg', 2); },
    g: (g) => { ring(g, 424, 114, 20, 'gut'); wort(g, 456, 146, 'Spalt zu', 'gut'); },
  },
  lagerMontage: {
    s: (g) => { strich(g, 'M184,75 H580 M184,135 H580', 'weg', 6); wort(g, 600, 192, 'klemmt auf dem ganzen Weg', 'weg', R); },
    g: (g) => { strich(g, 'M184,75 H250 M184,135 H250', 'gut', 6); wort(g, 415, 72, 'hier noch lose', 'grau', M); wort(g, 215, 192, 'klemmt nur hier', 'gut', M); },
  },
  schluessel: {
    s: (g) => { ton(g, 'M170,45 A74,74 0 0 0 170,165 Z', FARBE.weg, 0.7); wort(g, 600, 180, 'stösst an die Wand', 'weg', R); },
    g: (g) => { pfBogen(g, 'M520,126 A192,192 0 0 1 490,190', 'gut'); dopp(g, 170, 105, 256, 105); wort(g, 213, 94, 'frei', 'gut', M); wort(g, 470, 186, 'dreht sich', 'gut', R); },
  },
  verwechslung: {
    s: (g) => { punkt(g, 350, 145, 9, 'weg'); wort(g, 350, 106, 'um 180° gedreht: passt auch', 'weg', M); wort(g, 368, 158, 'dann hier', 'weg'); },
    g: (g) => { punkt(g, 490, 145, 13, 'weg'); punkt(g, 250, 65, 13, 'weg'); wort(g, 350, 106, 'gedreht: zwei Löcher daneben', 'gut', M); },
  },
  fase: {
    s: (g) => { ring(g, 316, 82, 22, 'weg'); wort(g, 350, 150, 'Kante stösst auf Kante', 'weg'); },
    g: (g) => { strich(g, 'M290,84 L302,96 M330,68 L342,80', 'gut', 5); wort(g, 356, 150, 'Schrägen führen', 'gut'); pf(g, 304, 116, 360, 116, 'gut'); },
  },
  sackloch: {
    s: (g) => { ring(g, 325, 130, 24, 'weg'); wort(g, 362, 26, 'zweites Werkzeug nötig', 'weg'); },
    g: (g) => { ring(g, 325, 134, 24, 'gut'); wort(g, 362, 26, 'Bohrspitze bleibt', 'gut'); },
  },
  bohreransatz: {
    s: (g) => { pf(g, 402, 58, 352, 64); wort(g, 410, 46, 'F nur von rechts', 'kraft'); pf(g, 308, 64, 262, 64, 'weg'); wort(g, 252, 70, 'läuft weg', 'weg', R); },
    g: (g) => { pf(g, 286, 58, 316, 70, 'gut'); pf(g, 374, 58, 344, 70, 'gut'); wort(g, 384, 48, 'fasst gleichzeitig', 'gut'); },
  },
  innenecke: {
    s: (g) => { eckRest(g); wort(g, 360, 176, 'Rest bleibt in jeder Ecke', 'weg', M); },
    g: (g) => { for (const [x, y] of [[250, 78], [470, 78], [250, 118], [470, 118]]) punkt(g, x, y, 30, 'gut'); wort(g, 360, 176, 'Fräser füllt jede Ecke', 'gut', M); },
  },
  gleicheHoehe: {
    s: (g) => { linie(g, 144, 50, 570, 50, 1.6, { stroke: FARBE.weg, 'stroke-dasharray': '8 5' }); dopp(g, 520, 50, 520, 74); linie(g, 482, 74, 526, 74, 1.1); wort(g, 532, 70, 'Luft', 'weg'); wort(g, 350, 146, 'zwei Einstellungen', 'weg', M); },
    g: (g) => { linie(g, 144, 50, 570, 50, 2, { stroke: FARBE.gut, 'stroke-dasharray': '8 5' }); wort(g, 350, 146, 'ein Durchgang', 'gut', M); },
  },
};
/** Motiv mit Vorgang, sonst mit der Markierung vom Motiv. */
export const vor = (m: MotivName, gut: boolean, b?: string): Bild => solo(m, gut, { b, u: true, z: VG[m]?.[gut ? 'g' : 's'], zeigen: !VG[m] });
