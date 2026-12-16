// Antriebe mit Wechsel zwischen zwei Wegen: Tischantrieb Motor oder Handkurbel, Schieberad mit zwei Gängen.
// Aufgabenart nach Rechenbuch Metall S. 178 Nr. 6 und S. 180 Nr. 2. Eigene Situationen, Werte und Bilder.
import { task, type Task } from '../../../../core/types';
import { C, blatt, el, geschw, line, mittellinie, txt } from '../../../../core/draw/svg';
import { eq, l, v } from '../../../../core/text';
import { fmt, pick } from '../../../../core/zahl';
import { ord, sauber, W } from '../../hilfe';

const RB = 'Aufgabenart wie Rechenbuch Metall S. ';
type S = SVGSVGElement;
const FS = 20;
const rpm = (x: number, d?: number) => fmt(x, d) + ' /min';
const teil = (s: S, x: number, y: number, w: number, h: number, fill: string = C.STAHL) => s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': 2 }));
const mitte = { 'font-size': FS, 'text-anchor': 'middle' };
/** Rad von der Seite, x = Mitte, r = Radius. */
const rad = (s: S, x: number, y: number, r: number, fill = '#bcd3ee', b = 26) => teil(s, x - b / 2, y - r, b, 2 * r, fill);
const lagerbock = (s: S, x: number, y: number, r: number) => { for (const u of [-1, 1]) teil(s, x - 12, u < 0 ? y - r - 14 : y + r, 24, 14, C.GESTELL); };

export interface Tisch { n1: number; z1: number; z2: number; z3: number; z4: number; P: number; s: number }
/** Spindeldrehzahl, Vorschub, Zeit in s, Umdrehungen der Spindel und der Kurbel für den Weg s. */
export function tischantrieb(p: Tisch) {
  const n = (p.n1 * p.z1) / p.z2, vf = n * p.P, us = p.s / p.P;
  return { n, vf, t: (p.s / vf) * 60, us, uk: (us * p.z4) / p.z3 };
}

export function tischBild(p: Tisch): S {
  const s = blatt(350, 'Tischantrieb: links Motor mit Zahnriemen, rechts Handkurbel mit Zahnradpaar'), y = 120, k = 0.75;
  const yM = 270, yK = y + (p.z3 + p.z4) * k;
  teil(s, 60, y - 9, 480, 18); // Spindel
  for (let x = 176; x < 448; x += 12) line(s, x, y - 9, x + 6, y + 9);
  teil(s, 250, y - 26, 110, 52, '#e0b26a'); teil(s, 210, y - 62, 190, 36, '#e3e8ee');
  txt(s, 305, y - 37, 'Tisch', mitte); txt(s, 305, y - 5, 'Mutter', mitte);
  lagerbock(s, 140, y, 9); lagerbock(s, 462, y, 9);
  // Zahnriemen
  teil(s, 68, y, 24, yM - y, '#8a8f98'); teil(s, 80, yM - 8, 60, 16); teil(s, 136, yM - 36, 110, 72, '#b9cbb4');
  rad(s, 80, y, p.z2 * k); rad(s, 80, yM, p.z1 * k);
  txt(s, 191, yM + 7, 'Motor', mitte); txt(s, 14, y - p.z2 * k - 12, `z_2 = ${p.z2}`, { 'font-size': FS }); txt(s, 14, yM + p.z1 * k + 28, `z_1 = ${p.z1}`, { 'font-size': FS });
  txt(s, 106, (y + yM) / 2 + 8, 'Zahnriemen', { 'font-size': FS });
  // Zahnradpaar und Kurbel
  teil(s, 490, yK - 8, 100, 16); rad(s, 510, y, p.z4 * k); rad(s, 510, yK, p.z3 * k, '#e0b26a');
  teil(s, 584, yK - 12, 14, 90); teil(s, 598, yK + 58, 36, 16, '#f3d98b');
  txt(s, 532, y - p.z4 * k + 4, `z_4 = ${p.z4}`, { 'font-size': FS }); txt(s, 478, yK + 8, `z_3 = ${p.z3}`, { 'font-size': FS, 'text-anchor': 'end' });
  txt(s, 634, yK + 102, 'Handkurbel', { 'font-size': FS, 'text-anchor': 'end' });
  mittellinie(s, 44, y, 556, y);
  txt(s, 305, y + 56, `Spindel, P = ${p.P} mm`, mitte);
  return s;
}

export interface Gang { n1: number; z: [number, number, number, number, number, number] }
/** i_1 fest, dann schneller Gang z_4 : z_3 oder langsamer Gang z_6 : z_5. */
export function schieberad(p: Gang) {
  const [z1, z2, z3, z4, z5, z6] = p.z, i1 = z2 / z1, a = z4 / z3, b = z6 / z5;
  return { i1, schnell: a, langsam: b, nMax: p.n1 / (i1 * Math.min(a, b)), nMin: p.n1 / (i1 * Math.max(a, b)) };
}
/** Zähnezahlen mit z_3 + z_4 = z_5 + z_6 (gleicher Achsabstand, gleicher Modul). */
export const GAENGE: Gang['z'][] = [[12, 48, 28, 42, 20, 50], [15, 60, 26, 39, 15, 50], [14, 49, 30, 45, 20, 55], [12, 54, 28, 35, 18, 45], [16, 56, 32, 40, 18, 54]];

export function schieberadBild(z: Gang['z']): S {
  const k = 1.1, y3 = 104, y2 = y3 + (z[2] + z[3]) * k, y1 = y2 + (z[0] + z[1]) * k;
  const s = blatt(Math.round(y1 + z[0] * k + 42), 'Schaltgetriebe mit Schieberadblock auf der Spindel');
  teil(s, 14, y3 - 10, 430, 20, '#e7b7a0'); teil(s, 130, y2 - 8, 440, 16, '#e7b7a0'); teil(s, 500, y1 - 8, 66, 16, '#e7b7a0'); teil(s, 562, y1 - 30, 72, 60, '#b9cbb4');
  lagerbock(s, 110, y3, 10); lagerbock(s, 432, y3, 10); lagerbock(s, 150, y2, 8); lagerbock(s, 562, y2, 8);
  rad(s, 200, y3, z[5] * k); rad(s, 260, y3, z[3] * k); teil(s, 213, y3 - 18, 34, 36, '#bcd3ee');
  s.append(el('rect', { x: 387, y: y3 - z[3] * k, width: 26, height: 2 * z[3] * k, fill: 'none', stroke: C.GRAU, 'stroke-width': 2, 'stroke-dasharray': '7 5' }));
  rad(s, 200, y2, z[4] * k, '#e0b26a'); rad(s, 400, y2, z[2] * k, '#e0b26a'); rad(s, 520, y2, z[1] * k); rad(s, 520, y1, z[0] * k, '#e0b26a');
  geschw(s, 290, y3 - 26, 374, y3 - 26);
  mittellinie(s, 4, y3, 456, y3); mittellinie(s, 118, y2, 584, y2);
  const t = (i: number, x: number, y: number) => txt(s, x, y, `z_${i + 1} = ${z[i]}`, mitte);
  t(5, 176, y3 - z[5] * k - 10); t(3, 296, y3 - z[3] * k - 10); t(4, 200, y2 + z[4] * k + 24); t(2, 400, y2 + z[2] * k + 24);
  t(1, 520, y2 - z[1] * k - 10); t(0, 520, y1 + z[0] * k + 24);
  txt(s, 598, y1 + 7, 'Motor', mitte); txt(s, 14, y3 - 22, 'Spindel', { 'font-size': FS }); txt(s, 14, y2 + 44, 'Zwischenwelle', { 'font-size': FS });
  return s;
}

export const ANTRIEBE: Task[] = sauber([
  task({
    id: 'u50', karte: 'mehrstufig', stufe: 3, familie: 'kette', src: RB + '178, Aufgabe 6',
    title: 'Tischantrieb: Motor oder Handkurbel',
    gen: () => {
      const [z1, z2] = pick([[18, 45], [20, 50], [20, 40], [16, 48], [24, 60]]), [z3, z4] = pick([[20, 60], [24, 60], [25, 50], [20, 50], [30, 45]]), P = pick([4, 5, 6, 8]);
      return { n1: pick([600, 750, 900, 1200]), z1, z2, z3, z4, P, s: P * pick([30, 40, 50, 60]), o: ord(3) };
    },
    draw: (p) => tischBild(p),
    text: (p) => `Den Tisch einer Maschine bewegt eine Gewindespindel mit der Steigung ${l(`P = ${p.P} mm`)}. Im Eilgang treibt der Motor mit ${v(`n_1 = ${rpm(p.n1)}`)} über den Zahnriemen. Zum Einrichten dreht man an der Handkurbel. Der Tisch fährt ${l(`s = ${p.s} mm`)}. a) Wie schnell dreht die Spindel mit dem Motor? b) Wie gross ist die Tischgeschwindigkeit? c) Wie lange dauert der Weg? d) Wie viele Kurbelumdrehungen braucht es für den gleichen Weg? e) Warum hat das Rad an der Kurbel weniger Zähne als das Rad an der Spindel?`,
    asks: (p) => {
      const r = tischantrieb(p);
      return [
        { k: 'a) n_Sp', unit: '1/min', v: r.n }, { k: 'b) v_f', unit: 'mm/min', v: r.vf }, { k: 'c) t', unit: 's', v: r.t }, { k: 'd) Kurbelumdrehungen', unit: '', v: r.uk },
        W('e) Grund', p.o[0], 'Man kurbelt leichter und kann den Tisch feiner einstellen.', [
          ['Man kurbelt weniger oft und der Tisch fährt schneller.', 'Umgekehrt: Die Spindel dreht langsamer als die Kurbel. Man kurbelt öfter.'],
          ['Die Spindel dreht dadurch in die gleiche Richtung wie die Kurbel.', 'Zwei Räder im Eingriff drehen immer gegeneinander, egal wie viele Zähne sie haben.'],
        ]),
      ];
    },
    fehler: (p) => {
      const r = tischantrieb(p);
      return [
        { ask: 0, v: (p.n1 * p.z2) / p.z1, msg: 'Das grosse Rad an der Spindel dreht langsamer als der Motor: n_Sp = n_1 · z_1 : z_2.' },
        { ask: 2, v: r.t / 60, msg: 'Das ist die Zeit in Minuten. Rechne mal 60.' },
        { ask: 3, v: r.us, msg: 'So oft dreht die Spindel. Die Kurbel dreht öfter: mal z_4 : z_3.' },
        { ask: 3, v: (r.us * p.z3) / p.z4, msg: 'Das kleine Rad an der Kurbel dreht öfter als das grosse an der Spindel.' },
      ];
    },
    tipps: () => ['Es gibt zwei getrennte Wege zur Spindel: links der Motor (z_1, z_2), rechts die Kurbel (z_3, z_4).', 'Eine Spindelumdrehung schiebt den Tisch um P. Also v_f = n_Sp · P.', 'd) Zuerst die Spindelumdrehungen s : P, dann mal z_4 : z_3.'],
    loesung: (p) => {
      const r = tischantrieb(p);
      return [
        `a) ${eq(`${v('n_Sp')} = ${v('n_1')} · z_1 : z_2 = ${rpm(p.n1)} · ${p.z1} : ${p.z2} = ${v(rpm(r.n, 1))}`)}`,
        `b) ${eq(`${v('v_f')} = ${v('n_Sp')} · ${l('P')} = ${rpm(r.n, 1)} · ${p.P} mm = ${v(`${fmt(r.vf, 1)} mm/min`)}`)}`,
        `c) ${eq(`t = ${l('s')} : ${v('v_f')} = ${p.s} mm : ${fmt(r.vf, 1)} mm/min = ${fmt(r.t / 60, 4)} min = ${fmt(r.t, 2)} s`)}`,
        `d) Spindel: ${eq(`u_Sp = ${l('s')} : ${l('P')} = ${p.s} mm : ${p.P} mm = ${fmt(r.us)}`)}. Kurbel: ${eq(`u_K = u_Sp · z_4 : z_3 = ${fmt(r.us)} · ${p.z4} : ${p.z3} = ${fmt(r.uk, 1)}`)}`,
        `e) Die Übersetzung geht ins Langsame: ${eq(`i = z_4 : z_3 = ${fmt(p.z4 / p.z3, 2)}`)}. Das Drehmoment an der Spindel wird um diesen Faktor grösser (ohne Reibung).`,
      ];
    },
  }),
  task({
    id: 'u51', karte: 'mehrstufig', stufe: 3, familie: 'bild', src: RB + '180, Aufgabe 2',
    title: 'Schieberad: zwei Gänge lesen und rechnen',
    gen: () => ({ n1: pick([2800, 3600, 4800, 6000, 9000]), z: pick(GAENGE), o: ord(3) }),
    draw: (p) => schieberadBild(p.z),
    text: (p) => `Ein Bohrantrieb hat zwei Gänge. Der Motor dreht mit ${v(`n_1 = ${rpm(p.n1)}`)}. Die Räder z_4 und z_6 bilden einen Block. Man schiebt ihn auf der Spindel hin und her. Gestrichelt ist die andere Stellung von z_4. a) Wie gross ist i_1 der ersten Stufe? b) Wie gross ist i_2 in der gezeichneten Stellung? c) Wie gross ist i_2, wenn der Block rechts steht? d) Wie gross ist die höchste Spindeldrehzahl? e) Warum ist z_3 + z_4 gleich gross wie z_5 + z_6?`,
    asks: (p) => {
      const r = schieberad(p);
      return [
        { k: 'a) i_1', unit: '', v: r.i1 }, { k: 'b) i_2 gezeichnet', unit: '', v: r.langsam }, { k: 'c) i_2 rechts', unit: '', v: r.schnell }, { k: 'd) n_max', unit: '1/min', v: r.nMax },
        W('e) Gleiche Summe', p.o[0], 'Beide Radpaare sitzen auf den gleichen zwei Wellen, der Achsabstand ist gleich.', [
          ['Beide Radpaare haben die gleiche Übersetzung, die Drehzahl ist gleich.', 'Die Übersetzungen sind verschieden. Nur darum gibt es zwei Gänge.'],
          ['Beide Radpaare sind immer gleichzeitig im Eingriff, die Kraft teilt sich auf.', 'Es greift immer nur ein Paar. Beide zusammen würden das Getriebe sperren.'],
        ]),
      ];
    },
    fehler: (p) => {
      const r = schieberad(p);
      return [
        { ask: 1, v: r.schnell, msg: 'Gezeichnet greifen z_5 und z_6. Das Rad z_3 läuft leer mit.' },
        { ask: 2, v: r.langsam, msg: 'Rechts greifen z_3 und z_4.' },
        { ask: 3, v: r.nMin, msg: 'Das ist der langsame Gang. Das kleinere i_2 gibt die höhere Drehzahl.' },
        { ask: 3, v: p.n1 / (r.i1 + r.schnell), msg: 'Stufen hintereinander multipliziert man: i = i_1 · i_2.' },
        { ask: 3, v: p.n1 / r.i1, msg: 'Das ist erst die Zwischenwelle. Teile noch durch i_2.' },
      ];
    },
    tipps: () => ['Folge dem Weg: Motor z_1 → z_2 auf der Zwischenwelle → Rad auf der Zwischenwelle → Rad auf der Spindel.', 'Übersetzung einer Stufe: getriebenes Rad durch treibendes Rad.', 'Schnell heisst kleine Übersetzung: Nimm für d) das kleinere i_2.'],
    loesung: (p) => {
      const r = schieberad(p), [z1, z2, z3, z4, z5, z6] = p.z;
      return [
        `a) ${eq(`i_1 = z_2 : z_1 = ${z2} : ${z1} = ${fmt(r.i1, 3)}`)}. Diese Stufe ist immer im Eingriff.`,
        `b) ${eq(`i_2 = z_6 : z_5 = ${z6} : ${z5} = ${fmt(r.langsam, 3)}`)} (langsamer Gang)`,
        `c) ${eq(`i_2 = z_4 : z_3 = ${z4} : ${z3} = ${fmt(r.schnell, 3)}`)} (schneller Gang)`,
        `d) ${eq(`${v('n_max')} = ${v('n_1')} : (i_1 · i_2) = ${rpm(p.n1)} : (${fmt(r.i1, 3)} · ${fmt(r.schnell, 3)}) = ${v(rpm(r.nMax, 0))}`)}`,
        `Im langsamen Gang dreht die Spindel mit ${v(rpm(r.nMin, 0))}. Dafür ist das Drehmoment grösser.`,
        `e) ${eq(`${l('a')} = ${l('m')} · (z_3 + z_4) : 2 = ${l('m')} · (z_5 + z_6) : 2`)}. Hier: ${z3} + ${z4} = ${z5} + ${z6} = ${z3 + z4} (gleicher Modul).`,
      ];
    },
  }),
]);
