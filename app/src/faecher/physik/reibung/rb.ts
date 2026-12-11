// Aufgaben nach Rechenbuch Metall S. 82–83 (Reibung: Rutschkupplung, Rollreibung) — Abgleich P27, 11.12.2026.
// Umgekehrt gefragt mit eigenen Werten. Das RB schreibt μ für Haft- und Gleitreibungszahl.
import { task, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import * as B from './bilder';
import { gross } from '../../../core/draw/svg';

export const RB: Task[] = [
  task({
    id: 'r8', karte: 'rollen', stufe: 2, familie: 'umgekehrt', src: 'Kreativ · Umgekehrt gefragt (Rechenbuch S. 82, Beispiel Kranlaufrad)',
    title: 'Umgekehrt: Rollreibungszahl aus einer Messung',
    gen: () => {
      const d = pick([250, 280, 320, 400]), FN = pick([20, 30, 38, 45]), f0 = pick([0.4, 0.5, 0.6, 0.8]);
      return { d, FN, FR: Math.round((f0 * FN * 1000) / (d / 2)) };
    },
    draw: (p) => B.laufrad({ d: p.d, FN: p.FN, f: 0 }, { FR: `F_R = ${p.FR} N`, fLab: 'f = ?' }),
    text: (p) => `Ein Kranlaufrad (${l('d = ' + p.d + ' mm')}) wird mit ${f('F_N = ' + p.FN + ' kN')} belastet. Beim Verschieben misst du die Rollreibungskraft ${f('F_R = ' + p.FR + ' N')}. a) Wie gross ist die Rollreibungszahl f? b) Wie gross wäre F_R bei gleicher Last mit einem Rad vom doppelten Durchmesser?`,
    asks: (p) => {
      const fz = (p.FR * (p.d / 2)) / (p.FN * 1000);
      return [
        { k: 'a) f', unit: 'mm', v: fz, d: 3 },
        { k: 'b) F_R', unit: 'N', v: p.FR / 2 },
      ];
    },
    fehler: (p) => [
      { ask: 0, v: (p.FR * p.d) / (p.FN * 1000), msg: 'In der Formel steht der Radius r = d : 2, nicht der Durchmesser.' },
      { ask: 0, v: (p.FR * (p.d / 2)) / p.FN, msg: 'F_N steht in kN, F_R in N. Rechne beide in N, sonst ist f 1000-mal zu gross.' },
      { ask: 1, v: p.FR * 2, msg: 'Ein grösseres Rad rollt leichter. r steht im Nenner: doppeltes r, halbe Reibungskraft.' },
    ],
    tipps: () => ['F_R = f · F_N : r. Stelle nach f um.', 'f = F_R · r : F_N. Beide Kräfte in N, r in mm, dann ist f in mm.', 'Doppelter Durchmesser heisst doppelter Radius. r steht im Nenner.'],
    loesung: (p) => {
      const r = p.d / 2, fz = (p.FR * r) / (p.FN * 1000);
      return [
        `geg: ${l('d = ' + p.d + ' mm')}, r = ${r} mm, ${f('F_N = ' + p.FN + ' kN = ' + fmt(p.FN * 1000) + ' N')}, ${f('F_R = ' + p.FR + ' N')}. ges: f`,
        `Formel: ${eq(f('F_R') + ' = f · ' + f('F_N') + ' : ' + l('r'))}, umgestellt ${eq('f = ' + f('F_R') + ' · ' + l('r') + ' : ' + f('F_N'))}`,
        `a) ${eq('f = ' + p.FR + ' N · ' + r + ' mm : ' + fmt(p.FN * 1000) + ' N = ' + fmt(fz, 3) + ' mm')}`,
        `b) ${eq(f('F_R') + ' = ' + fmt(fz, 3) + ' mm · ' + fmt(p.FN * 1000) + ' N : ' + 2 * r + ' mm = ' + f(fmt(p.FR / 2, 1) + ' N'))}`,
      ];
    },
  }),

  task({
    id: 'r9', karte: 'moment', stufe: 2, familie: 'umgekehrt', src: 'Kreativ · Umgekehrt gefragt (Rechenbuch S. 82, 1. Beispiel)',
    title: 'Umgekehrt: Wie stark müssen die Tellerfedern drücken?',
    gen: erst({ M: 257, mu: 0.67, d: 160, n: 2 }, () => ({ M: pick([120, 180, 250, 300]), mu: pick([0.3, 0.4, 0.5, 0.67]), d: pick([120, 160, 200]), n: 2 })), // Bild zeigt 2 Reibflächen
    draw: (p) => gross(B.rutschkupplung({ FN: 0, d: p.d, mu: p.mu }, { FN: 'F_N = ?' }), 17), // Schrift 17: am Handy sonst unter 9 px
    text: (p) => `Eine Rutschkupplung soll ein Drehmoment bis ${m('M = ' + p.M + ' N·m')} übertragen. Die Reibungszahl ist μ = ${fmt(p.mu)}, der mittlere Reibdurchmesser ${l('d = ' + p.d + ' mm')}. Sie hat ${p.n === 2 ? 'zwei Reibflächen' : 'eine Reibfläche'}. Mit welcher Normalkraft F_N müssen die Tellerfedern mindestens drücken?`,
    asks: (p) => [{ k: 'F_N', unit: 'N', v: (p.M * 1000) / (p.n * p.mu * (p.d / 2)) }],
    fehler: (p) => {
      const r = p.d / 2;
      return [
        { ask: 0, v: (p.M * 1000) / (p.n * p.mu * p.d), msg: 'Die Reibungskraft greift am Radius an: M = n · F_R · r mit r = d : 2.' },
        ...(p.n === 2 ? [{ ask: 0, v: (p.M * 1000) / (p.mu * r), msg: 'Zwei Reibflächen übertragen je ein Reibungsmoment. Teile auch durch n = 2.' }] : []),
        { ask: 0, v: p.M / (p.n * p.mu * r), msg: 'M steht in N·m, r in mm. Rechne M in N·mm um (mal 1000).' },
      ];
    },
    tipps: () => ['M = n · M_R = n · F_R · r, n = Anzahl Reibflächen.', 'F_R = μ · F_N, also M = n · μ · F_N · r.', 'F_N = M : (n · μ · r). M in N·mm, r in mm.'],
    loesung: (p) => {
      const r = p.d / 2, FR = (p.M * 1000) / (p.n * r), FN = FR / p.mu;
      return [
        `geg: ${m('M = ' + p.M + ' N·m = ' + fmt(p.M * 1000) + ' N·mm')}, μ = ${fmt(p.mu)}, r = ${r} mm, n = ${p.n}. ges: F_N`,
        `Formel: ${eq(m('M') + ' = n · μ · ' + f('F_N') + ' · ' + l('r'))}, umgestellt ${eq(f('F_N') + ' = ' + m('M') + ' : (n · μ · ' + l('r') + ')')}`,
        `Reibungskraft: ${eq(f('F_R') + ' = ' + fmt(p.M * 1000) + ' N·mm : (' + p.n + ' · ' + r + ' mm) = ' + fmt(FR) + ' N')}`,
        `${eq(f('F_N') + ' = ' + fmt(FR) + ' N : ' + fmt(p.mu) + ' = ' + f(fmt(FN) + ' N'))}`,
        'Ist F_N grösser, rutscht die Kupplung erst bei einem grösseren Moment. Sie schützt den Antrieb trotzdem vor Überlast.',
      ];
    },
  }),
];
