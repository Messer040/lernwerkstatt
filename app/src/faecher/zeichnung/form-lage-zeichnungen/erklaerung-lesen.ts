// Bild-Erklärung Karte «Lesen»: fz1, fz2, fz9, fz10.
import type { SchrittMap } from '../../../core/erklaerung';
import { E, type Bild } from '../../../core/schritte';
import { band, bild, blattBild, C, eben, el, gruen, kante, lageRegel, linie, lm, mantel, messuhr, mittellinie, paar, punkt, rf, rm, ROT, wo, zoneForm, type S } from './erklaerung-bilder';

const bohrungen = (o: { schieb?: boolean; ort?: boolean } = {}): Bild => bild(290, 'Zwei Bohrungen im Schnitt', (s) => {
  kante(s, 'M200,10 H440 V60 H200 Z'); kante(s, 'M200,120 H440 V190 H200 Z'); kante(s, 'M200,250 H440 V280 H200 Z');
  for (const x of [200, 440]) { linie(s, x, 60, x, 120, 2.6); linie(s, x, 190, x, 250, 2.6); }
  linie(s, 170, 220, 470, 220, 5, { stroke: C.M, 'stroke-opacity': 0.75 }); wo(s, 484, 227, 'A', C.M);
  if (!o.ort) { band(s, 180, 78, 280, 24); linie(s, 172, 97, 468, 83, 3.4, { stroke: C.R, 'stroke-dasharray': '24 4 3 4' }); wo(s, 480, 96, '⌀0,03'); }
  if (o.schieb) { linie(s, 150, 88, 150, 62, 2.4, { stroke: C.V, 'marker-end': 'url(#' + s.getAttribute('data-mid') + 'V)' }); linie(s, 150, 92, 150, 118, 2.4, { stroke: C.V, 'marker-end': 'url(#' + s.getAttribute('data-mid') + 'V)' }); wo(s, 138, 96, 'frei', C.V, 'end'); }
  if (o.ort) { mittellinie(s, 170, 90, 470, 90); linie(s, 130, 90, 130, 220, 2, { stroke: C.L, 'marker-start': 'url(#' + s.getAttribute('data-mid') + 'L)', 'marker-end': 'url(#' + s.getAttribute('data-mid') + 'L)' }); wo(s, 118, 161, '36 ±0,02', C.L, 'end'); }
});
const auflegen = (b: 'nichts' | 'A' | 'B'): Bild => bild(230, 'Platte auf A auflegen', (s) => {
  s.append(el('rect', { x: 90, y: 170, width: 460, height: 30, fill: '#c9ced6', stroke: C.INK, 'stroke-width': 2 }));
  if (b === 'B') s.append(el('rect', { x: 284, y: 96, width: 72, height: 74, fill: '#cfe4f7', stroke: C.INK, 'stroke-width': 2 }));
  const y = b === 'nichts' ? 40 : 120; kante(s, `M160,${y} H280 V${y + 50} H160 Z`); kante(s, `M360,${y} H480 V${y + 50} H360 Z`); linie(s, 280, y, 360, y, 2.4); linie(s, 280, y + 50, 360, y + 50, 2.4);
  gruen(s, 164, y + 50, 276, y + 50); gruen(s, 364, y + 50, 476, y + 50); wo(s, 500, y + 40, 'A', C.M);
  if (b === 'B') { linie(s, 320, 70, 320, 204, 5, { stroke: C.M, 'stroke-opacity': 0.75 }); wo(s, 334, 84, 'B', C.M); }
});
const zuerst = (falsch: boolean) => (s: S) => {
  const g = el('g', falsch ? { transform: 'rotate(-9 60 110)' } : {}); g.append(el('rect', { x: 60, y: 84, width: 180, height: 26, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.4 }));
  s.append(el('rect', { x: 30, y: 110, width: 240, height: 18, fill: '#c9ced6', stroke: C.INK, 'stroke-width': 1.6 }), g);
  if (falsch) { s.append(el('rect', { x: 40, y: 60, width: 20, height: 50, fill: '#c9ced6', stroke: C.INK, 'stroke-width': 1.6 })); wo(s, 160, 40, 'steht schief', ROT, 'middle'); } else gruen(s, 64, 110, 236, 110);
};

export const LESEN: SchrittMap = {
  fz1: () => {
    const b = blattBild(1);
    return E([
      ['Lies jede Angabe in zwei Schritten: Worauf zeigt der Pfeil? Und steht ein Bezugsbuchstabe im Rahmen? Ohne Buchstaben geht es nur um die Form.', rm(rm(b, 86, 67, 5), 162, 70, 5)],
      ['Frage 1: Der Rahmen hat keinen Buchstaben. Der Pfeil zeigt auf den Mantel ⌀16. Zylindrizität fragt: Ist der Mantel ein sauberer Zylinder?', rf(lm(b, C.V, [71, 67, 135, 67], [71, 83, 135, 83]), 92, 36, '0,01', 0, 1)],
      ['<b>Die Mantelfläche liegt zwischen zwei koaxialen Zylindern im Abstand 0,01.</b> Wie dick der Zapfen ist, sagt das nicht. Dafür gibt es ⌀16 h9.', mantel('0,01')],
      ['Frage 2: Das Dreieck sitzt genau dort, wo die Masslinie ⌀16 weiterläuft. Dann ist nicht der Mantel gemeint: <b>Die Achse des Durchmessers 16.</b>', rm(b, 58, 60, 6.5, 10)],
      ['Merke dir den Unterschied: Am Mass gilt die Achse, daneben auf der Kante gilt die Fläche.', lageRegel()],
      ['Frage 3: Lauf mit Bezug A. Spann das Teil am ⌀16 ein und dreh es. Die Uhr steht am ⌀10 still. <b>Beim Drehen um die Achse A schlägt die Messuhr am ⌀10 höchstens 0,05 aus.</b>', messuhr()],
      ['Ist damit nur der Versatz der Achsen gemeint? Nein. Die Uhr schlägt auch aus, wenn der ⌀10 unrund ist. Sie zeigt beides zusammen.', mantel('unrund', true)],
    ]);
  },
  fz2: () => {
    const b = blattBild(2);
    return E([
      ['Frag bei jedem Rahmen: Hat er einen Bezug oder keinen? Und steht vor dem Wert ein ⌀? Diese zwei Dinge entscheiden fast alles.', rf(rf(b, 76, 150.8, '0,02', 0, 1), 38, 8, '⌀0,2', 1, 2, 3)],
      ['Frage 1: Ebenheit vergleicht die Fläche nur mit sich selbst. Ist sie flach oder wellig? Dazu braucht es keine zweite Fläche.', eben('0,02')],
      ['Darum: <b>Eine Formtoleranz prüft nur das Element selbst. Sie braucht keinen Bezug.</b> Die Unterseite ist zwar selbst Bezug A, aber für andere Angaben.', rm(rf(b, 76, 150.8, '0,02', 0, 1), 62, 150, 6, 9)],
      ['Frage 2: Lies die Buchstaben von links nach rechts wie eine Anleitung. Zuerst A: Die Platte liegt satt auf. Jetzt kippt nichts mehr.', auflegen('A')],
      ['Dann B: Die Bohrung sitzt auf einem Dorn. Jetzt steht die Mitte fest. Also: <b>A ist der Primärbezug. Das Teil wird zuerst auf A ausgerichtet.</b>', auflegen('B')],
      ['Frage 3: Das ⌀ beschreibt nicht das Loch, sondern die Zone. Ohne ⌀ wäre sie nur in einer Richtung begrenzt. Mit ⌀ ist sie rundum gleich gross.', zoneForm('⌀0,2')],
      ['Also: <b>Die Toleranzzone ist ein Zylinder mit ⌀0,2 um die ideale Soll-Achse.</b> Wie gross das Loch ist, steht über dem Rahmen: 4× ⌀9.', rm(rf(b, 38, 8, '⌀0,2', 1), 65, 45, 7)],
    ]);
  },
  fz9: () => {
    const b = blattBild(9);
    return E([
      ['Such zuerst die zwei Partner: Welches Element ist toleriert (Pfeil) und welches ist der Bezug (Dreieck A)? Schau, ob beide am Mass stehen.', rm(rm(b, 159, 46, 5, 7), 159, 107, 6, 9)],
      ['Frage 1: Der Pfeil trifft die verlängerte Masslinie ⌀12 H7. Am Mass gilt immer die Mitte: <b>Die Achse der Bohrung ⌀12.</b>', lm(rm(b, 159, 46, 5, 7), C.R, [129, 54, 148, 54])],
      ['Stünde der Pfeil neben dem Mass auf der Kante, wäre die Wandfläche gemeint. Hier geht es aber um die Mitte der Bohrung, denn dort läuft die Welle.', lageRegel(true)],
      ['Frage 2: Vor 0,03 steht ⌀, die Zone ist also ein Zylinder. Parallelität gibt ihm nur die Richtung: <b>Ein Zylinder mit ⌀0,03, der parallel zur Bezugsachse A liegt.</b>', bohrungen()],
      ['Liegt der Zylinder auf der Achse A? Nein. Das wäre Koaxialität. Hier sind es zwei verschiedene Bohrungen, 36 mm auseinander.', rm(lm(b, C.M, [129, 90, 148, 90]), 43, 72, 5, 11)],
      ['Frage 3: Den Zylinder darfst du nach oben und unten schieben, er bleibt parallel. Den Abstand begrenzt er also nicht.', bohrungen({ schieb: true })],
      ['Dafür steht ein eigenes Mass da. <b>Nein. Sie begrenzt nur die Richtung. Für den Abstand gilt 36 ±0,02.</b>', bohrungen({ ort: true })],
    ]);
  },
  fz10: () => {
    const b = blattBild(10), ted: [number, number, number, number][] = [[58, 89, 5, 4], [82, 89, 5, 4], [114, 89, 5, 4], [38.5, 77.2, 4, 5], [38.5, 62, 4, 5]];
    const alle = ted.reduce((q, [x, y, rx, ry]) => rm(q, x, y, rx, ry), b);
    return E([
      ['Vergleich die Masse: Einige stehen in einem Rechteck, 120 und 50 nicht. Frag dich: Wer sagt bei den eingerahmten, wie viel Abweichung erlaubt ist?', alle],
      ['Frage 1: Die eingerahmten Masse führen zum perfekten Ort jeder Bohrung. <b>Es sind theoretisch exakte Masse. Sie legen die ideale Lage fest.</b> Hilfsmasse stünden in runden Klammern.', rm(lm(rm(rm(b, 58, 89, 5, 4), 38.5, 77.2, 4, 5), C.L, [50, 72.4, 66, 72.4], [66, 72.4, 66, 82]), 66, 72.4, 3)],
      ['Frage 2: Um den idealen Ort liegt ein Zylinder ⌀0,1. Nur er sagt, wie weit die Achse weg sein darf. Eine zweite Grenze am Mass gäbe Streit.', bild(220, 'Zone am idealen Ort', (s) => { s.append(el('circle', { cx: 330, cy: 110, r: 78, fill: '#fbd5bd', stroke: C.V, 'stroke-width': 2 })); mittellinie(s, 220, 110, 440, 110); mittellinie(s, 330, 16, 330, 204); punkt(s, 330, 110, C.L, 6); punkt(s, 366, 78, C.R, 7); wo(s, 420, 60, '⌀0,1'); wo(s, 212, 116, 'idealer Ort', C.L, 'end'); wo(s, 420, 166, 'violett: echte Achse', C.R); })],
      ['Also: <b>Nein. Es ist exakt. Die Abweichung begrenzt die Position ⌀0,1.</b> Eine Allgemeintoleranz gilt nur für 120, 50 und 10.', rm(rm(rm(rf(b, 112, 22, '⌀0,1', 0, 1), 98, 98, 7, 5), 153, 62, 5, 6), 170, 89, 5, 5)],
      ['Frage 3: Leg die Platte zum Prüfen hin. Auf der grossen Fläche A liegt sie ruhig. Beginnst du mit einer schmalen Kante, steht sie leicht schief.', paar({ t: 'zuerst Fläche A', gut: true, z: zuerst(false) }, { t: 'zuerst die Kante', gut: false, z: zuerst(true) }, 145)],
      ['Darum ist A der erste Bezug: <b>Weil die Platte beim Prüfen mit der grossen Fläche A aufliegt.</b> Das Alphabet spielt keine Rolle, nur die Stelle im Rahmen.', rm(rf(b, 112, 22, '⌀0,1', 2), 180, 62, 7, 6)],
    ]);
  },
};
