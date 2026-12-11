// Aufgaben nach Rechenbuch Metall S. 80 (Umfangskraft und Drehmoment) und S. 277 (Teil C Nr. 5, Seilwinde)
// — Abgleich P27, 11.12.2026. Nur Kräfte, Drehmomente und Drehzahlen; Arbeit und Leistung kommen in P28.
import { task, type Task } from '../../../core/types';
import { eq, f, l, m, v as w } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import * as B from './bilder';
import { C, gross, txt } from '../../../core/draw/svg';

const G = 9.81;

export const RB: Task[] = [
  task({
    id: 'u24', karte: 'mehrstufig', stufe: 3, familie: 'kette', src: 'nach Rechenbuch S. 277, Teil C Nr. 5',
    title: 'Seilwinde mit Kurbel: Drehzahl und Handkraft',
    gen: erst({ m: 120, v: 12, dT: 315, z1: 12, z2: 40, lK: 250 }, () => ({ m: pick([80, 100, 120, 150]), v: pick([8, 10, 12, 15]), dT: pick([250, 280, 315]), z1: pick([12, 15]), z2: pick([36, 40, 45]), lK: pick([250, 300]) })),
    draw: (p) => gross(B.winde({ dT: p.dT, i: p.z2 / p.z1, l1: p.lK }, { F1: 'F = ?', FG: `m = ${p.m} kg` }), 16), // Schrift 16: am Handy sonst unter 9 px
    text: (p) => `Eine Last mit ${'m = ' + p.m + ' kg'} wird mit ${w('v = ' + p.v + ' m/min')} gehoben. Das Seil läuft auf eine Trommel mit ${l('d = ' + p.dT + ' mm')}. Die Kurbel (${l('l = ' + p.lK + ' mm')}) treibt ein Ritzel mit z_1 = ${p.z1} Zähnen, das Trommelrad hat z_2 = ${p.z2} Zähne. Reibung und Wirkungsgrad bleiben weg. Berechne a) die nötigen Kurbelumdrehungen pro Minute, b) das Drehmoment an der Trommel und c) die Handkraft F an der Kurbel.`,
    asks: (p) => {
      const nT = p.v / (Math.PI * (p.dT / 1000)), MT = (p.m * G * p.dT) / 2000;
      return [
        { k: 'a) n_K', unit: '1/min', v: (nT * p.z2) / p.z1 },
        { k: 'b) M_T', unit: 'N·m', v: MT },
        { k: 'c) F', unit: 'N', v: (MT * p.z1) / p.z2 / (p.lK / 1000) },
      ];
    },
    fehler: (p) => {
      const nT = p.v / (Math.PI * (p.dT / 1000)), MT = (p.m * G * p.dT) / 2000;
      return [
        { ask: 0, v: (nT * p.z1) / p.z2, msg: 'Verkehrt übersetzt. Das kleine Ritzel muss schneller drehen als das grosse Trommelrad: n_K = n_T · z_2 : z_1.' },
        { ask: 1, v: 2 * MT, msg: 'Das Seil greift am Radius an, nicht am Durchmesser: M = F_G · d : 2.' },
        { ask: 2, v: MT / (p.lK / 1000), msg: 'Du hast das Trommelmoment direkt an die Kurbel gesetzt. Das Zahnradpaar teilt es durch z_2 : z_1.' },
      ];
    },
    tipps: () => [
      'Trommel: n_T = v : (π · d). Kurbel und Ritzel drehen gleich schnell: n_K = n_T · z_2 : z_1.',
      'M_T = F_G · d : 2 mit F_G = m · g.',
      'Moment an der Kurbel: M_K = M_T · z_1 : z_2. Handkraft F = M_K : l.',
    ],
    loesung: (p) => {
      const nT = p.v / (Math.PI * (p.dT / 1000)), nK = (nT * p.z2) / p.z1, FG = p.m * G, MT = (FG * p.dT) / 2000, MK = (MT * p.z1) / p.z2;
      return [
        `geg: m = ${p.m} kg, ${w('v = ' + p.v + ' m/min')}, ${l('d = ' + p.dT + ' mm')}, z_1 = ${p.z1}, z_2 = ${p.z2}, ${l('l = ' + p.lK + ' mm')}. ges: n_K, M_T, F`,
        `Formel: ${eq('n_T = ' + w('v') + ' : (π · ' + l('d') + ')')}, ${eq(m('M_T') + ' = ' + f('F_G') + ' · ' + l('d') + ' : 2')}, ${eq(f('F') + ' = ' + m('M_K') + ' : ' + l('l'))}`,
        `a) ${eq('n_T = ' + p.v + ' m/min : (π · ' + fmt(p.dT / 1000, 3) + ' m) = ' + fmt(nT, 2) + ' 1/min')}, ${eq('n_K = ' + fmt(nT, 2) + ' · ' + p.z2 + ' : ' + p.z1 + ' = ' + fmt(nK, 1) + ' 1/min')}`,
        `b) ${eq(f('F_G') + ' = ' + p.m + ' kg · 9,81 m/s² = ' + fmt(FG, 1) + ' N')}, ${eq(m('M_T') + ' = ' + fmt(FG, 1) + ' N · ' + fmt(p.dT / 2000, 4) + ' m = ' + m(fmt(MT, 1) + ' N·m'))}`,
        `c) ${eq(m('M_K') + ' = ' + fmt(MT, 1) + ' N·m · ' + p.z1 + ' : ' + p.z2 + ' = ' + fmt(MK, 2) + ' N·m')}, ${eq(f('F') + ' = ' + fmt(MK, 2) + ' N·m : ' + fmt(p.lK / 1000, 2) + ' m = ' + f(fmt(MK / (p.lK / 1000), 1) + ' N'))}`,
        'Mit Reibung (Wirkungsgrad) wird die Handkraft grösser. Das kommt im Kapitel Leistung und Wirkungsgrad.',
      ];
    },
  }),

  task({
    id: 'u25', karte: 'getriebe', stufe: 2, familie: 'umgekehrt', src: 'Kreativ · Umgekehrt gefragt (Rechenbuch S. 80, Beispiel)',
    title: 'Umgekehrt: Welches Drehmoment hält die Verzahnung aus?',
    gen: () => ({ mm: pick([2, 2.5, 3, 4]), z1: pick([15, 17, 20, 24]), z2: pick([45, 51, 60]), Fu: pick([3000, 4000, 5000, 6000]) }),
    draw: (p) => {
      // kurze Beschriftung am Pfeil (sonst deckt sie «z_1» beim kleinen Ritzel), Wert oben links
      const s = B.zahnradpaar({ z1: p.z1, z2: p.z2, M1: '?' as unknown as number, m: p.mm }, { Fu: 'F_u', M2: 'M_2 = ?' });
      txt(s, 30, 56, `F_u = ${fmt(p.Fu)} N`, { fill: C.F, 'font-weight': 600 });
      return s;
    },
    text: (p) => `Die Zähne eines Zahnradpaars (Modul ${l('m = ' + fmt(p.mm) + ' mm')}, z_1 = ${p.z1}, z_2 = ${p.z2}) dürfen höchstens mit der Umfangskraft ${f('F_u = ' + fmt(p.Fu) + ' N')} belastet werden. Wie gross dürfen a) das Antriebsmoment M_1 und b) das Abtriebsmoment M_2 höchstens sein?`,
    asks: (p) => {
      const M1 = (p.Fu * p.mm * p.z1) / 2000;
      return [
        { k: 'a) M_1', unit: 'N·m', v: M1 },
        { k: 'b) M_2', unit: 'N·m', v: (M1 * p.z2) / p.z1 },
      ];
    },
    fehler: (p) => {
      const M1 = (p.Fu * p.mm * p.z1) / 2000;
      return [
        { ask: 0, v: 2 * M1, msg: 'Die Umfangskraft greift am Teilkreisradius an: M = F_u · m · z : 2.' },
        { ask: 0, v: M1 * 1000, msg: 'Das sind N·mm. Für N·m durch 1000.' },
        { ask: 1, v: (M1 * p.z1) / p.z2, msg: 'Verkehrt. Das grosse Rad hat den grösseren Radius und damit das grössere Moment: M_2 = M_1 · z_2 : z_1.' },
      ];
    },
    tipps: () => ['Teilkreisdurchmesser d = m · z.', 'M_1 = F_u · d_1 : 2 = F_u · m · z_1 : 2.', 'Die Umfangskraft ist an beiden Rädern gleich: M_2 = F_u · m · z_2 : 2 = M_1 · z_2 : z_1.'],
    loesung: (p) => {
      const M1 = (p.Fu * p.mm * p.z1) / 2000;
      return [
        `Formel: ${eq(m('M_1') + ' = ' + f('F_u') + ' · ' + l('m') + ' · z_1 : 2')} und ${eq(m('M_2') + ' = ' + m('M_1') + ' · z_2 : z_1')}`,
        `a) ${eq(m('M_1') + ' = ' + fmt(p.Fu) + ' N · ' + fmt(p.mm) + ' mm · ' + p.z1 + ' : 2 = ' + fmt(M1 * 1000) + ' N·mm = ' + m(fmt(M1, 2) + ' N·m'))}`,
        `b) ${eq(m('M_2') + ' = ' + fmt(M1, 2) + ' N·m · ' + p.z2 + ' : ' + p.z1 + ' = ' + m(fmt((M1 * p.z2) / p.z1, 1) + ' N·m'))}`,
        'Das Rechenbuch rechnet vorwärts (M_1 gegeben, F_u gesucht). Hier geht es rückwärts: Die Zähne begrenzen das Moment.',
      ];
    },
  }),
];
