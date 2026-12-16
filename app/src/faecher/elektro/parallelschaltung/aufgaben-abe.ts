// Aufgaben nach Arbeitsblatt «Parallelschaltung von Widerständen» (Fachkunde Elektrotechnik Arbeitsblätter, ABE 1/14a und 1/14b),
// Unterricht 16.12.2026. Originale privat: unterlagen/bilder/2026-12-16-parallelschaltung/abe-1-14*.
// Bezeichnungen wie auf dem Blatt: I Gesamtstrom, I1, I2, I3 Teilströme, R Ersatzwiderstand, R1, R2, R3 Teilwiderstände.
// Farben im Text: Spannung blau (l), Teilstrom magenta (f), Gesamtstrom grün (m).
import { task, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { knoten, parallel } from './bilder';

const ABE = 'nach Arbeitsblatt ABE 1/14';
const par = (a: number, b: number) => (a * b) / (a + b);
const E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82];

/** Paare mit ganzzahligem Ersatzwiderstand (für das Umstellen). */
const PAARE: [number, number][] = [[30, 60], [20, 30], [12, 24], [40, 60], [10, 40], [60, 120], [15, 30], [24, 40], [36, 45]];

export const AUFGABEN_ABE: Task[] = sauber([
  task({
    id: 'p29', karte: 'ersatz', stufe: 1, familie: 'rechnen', src: ABE + 'b, Aufgabe 11',
    title: 'Zwei Widerstände an 24 V: R, I, I1, I2',
    gen: erst({ r1: 22, r2: 47, u: 24 }, () => {
      const i = pick([0, 1, 2, 3, 4, 5]);
      return { r1: E12[i], r2: E12[i + pick([2, 3, 4, 5])], u: pick([12, 24, 48]) };
    }),
    draw: (p) => parallel([{ name: 'R1', wert: `${p.r1} Ω`, i: 'I1 = ?' }, { name: 'R2', wert: `${p.r2} Ω`, i: 'I2 = ?' }], { U: `U = ${p.u} V`, I: 'I = ?' }),
    text: (p) => `Die Widerstände R1 = ${p.r1} Ω und R2 = ${p.r2} Ω liegen parallel an ${l('U = ' + p.u + ' V')}. Berechne a) den Ersatzwiderstand R, b) den Gesamtstrom ${m('I')} und c) die Teilströme ${f('I1')} und ${f('I2')}.`,
    asks: (p) => [
      { k: 'a) R', unit: 'Ω', v: par(p.r1, p.r2) },
      { k: 'b) I', unit: 'A', v: p.u / par(p.r1, p.r2), d: 3 },
      { k: 'c) I1', unit: 'A', v: p.u / p.r1, d: 3 },
      { k: 'c) I2', unit: 'A', v: p.u / p.r2, d: 3 },
    ],
    fehler: (p) => [
      { ask: 0, v: p.r1 + p.r2, msg: 'Das ist die Reihenschaltung. Parallel ist R kleiner als der kleinste Teilwiderstand.' },
      { ask: 1, v: p.u / (p.r1 + p.r2), msg: 'Du hast mit R1 + R2 gerechnet. Nimm den Ersatzwiderstand R = R1 · R2 : (R1 + R2).' },
      { ask: 2, v: (p.u * p.r1) / (p.r1 + p.r2), msg: 'Das ist eine Spannung wie beim Spannungsteiler. Parallel liegt an R1 die volle Spannung: I1 = U : R1.' },
    ],
    tipps: () => ['Für zwei Widerstände: R = R1 · R2 : (R1 + R2).', 'I = U : R.', 'An jedem Zweig liegt die volle Spannung: I1 = U : R1, I2 = U : R2. Probe: I1 + I2 = I.'],
    loesung: (p) => {
      const R = par(p.r1, p.r2), i1 = p.u / p.r1, i2 = p.u / p.r2;
      return [
        `a) ${eq(`R = R1 · R2 : (R1 + R2) = ${p.r1} Ω · ${p.r2} Ω : (${p.r1} Ω + ${p.r2} Ω) = ${fmt(R)} Ω`)}`,
        `b) ${eq(`${m('I')} = ${l('U')} : R = ${p.u} V : ${fmt(R)} Ω = ${m(fmt(p.u / R, 3) + ' A')}`)}`,
        `c) ${eq(`${f('I1')} = ${l('U')} : R1 = ${p.u} V : ${p.r1} Ω = ${f(fmt(i1, 3) + ' A')}`)} und ${eq(`${f('I2')} = ${p.u} V : ${p.r2} Ω = ${f(fmt(i2, 3) + ' A')}`)}`,
        `Probe mit der Knotenregel: ${eq(`${fmt(i1, 3)} A + ${fmt(i2, 3)} A = ${fmt(i1 + i2, 3)} A`)} = ${m('I')}.`,
      ];
    },
  }),

  task({
    id: 'p30', karte: 'strom', stufe: 2, familie: 'bild', src: ABE + 'b, Aufgabe 8',
    title: 'Pfeile ergänzen: I1 + I2 + I4 = I3 + I5',
    gen: erst({ i1: 4, i2: 1.5, i4: 2.5, i3: 3, o: [[1, 0, 2], [0, 2, 1]] }, () => {
      const i1 = pick([2, 3, 4, 5]), i2 = pick([0.5, 1, 1.5, 2]), i4 = pick([1, 2, 2.5]);
      return { i1, i2, i4, i3: pick([1, 1.5, 2, 3]), o: ord(3, 3) };
    }),
    draw: (p) => knoten([
      { name: `I1 = ${fmt(p.i1)} A`, rein: true },
      { name: `I2 = ${fmt(p.i2)} A`, rein: true },
      { name: `I3 = ${fmt(p.i3)} A` },
      { name: `I4 = ${fmt(p.i4)} A`, rein: true },
      { name: 'I5 = ?' },
    ], 'Stromverzweigungspunkt: Pfeile I3 und I5 fehlen'),
    text: (p) => `Am Knoten gilt die Formel ${eq('I1 + I2 + I4 = I3 + I5')}. Die Pfeile von ${f('I1')}, ${f('I2')} und ${f('I4')} zeigen zum Knoten. a) Wohin zeigt der Pfeil von I3? b) Wohin zeigt der Pfeil von I5? c) Berechne I5 (I3 = ${fmt(p.i3)} A).`,
    asks: (p) => [
      W('a) Pfeil I3', p.o[0], 'vom Knoten weg', [
        ['zum Knoten hin', 'Links vom Gleichheitszeichen stehen die zufliessenden Ströme. I3 steht rechts, also fliesst er ab.'],
        ['egal, beides gilt', 'Die Formel legt die Richtung fest: rechts stehen die abfliessenden Ströme.'],
      ]),
      W('b) Pfeil I5', p.o[1], 'vom Knoten weg', [
        ['zum Knoten hin', 'I5 steht rechts vom Gleichheitszeichen, bei den abfliessenden Strömen.'],
        ['egal, beides gilt', 'Mit falscher Pfeilrichtung stimmt die Formel nicht mehr.'],
      ]),
      { k: 'c) I5', unit: 'A', v: p.i1 + p.i2 + p.i4 - p.i3 },
    ],
    fehler: (p) => [
      { ask: 2, v: p.i1 + p.i2 + p.i4 + p.i3, msg: 'Du hast I3 addiert. I3 fliesst ab: I5 = I1 + I2 + I4 − I3.' },
    ],
    tipps: () => ['ΣI_zu = ΣI_ab: links die zufliessenden, rechts die abfliessenden Ströme.', 'Zufliessend heisst: Pfeil zeigt zum Knoten.', 'I5 = I1 + I2 + I4 − I3.'],
    loesung: (p) => [
      'a) und b) I3 und I5 stehen rechts vom Gleichheitszeichen. Sie fliessen ab: beide Pfeile zeigen vom Knoten weg.',
      `c) ${eq(`I5 = I1 + I2 + I4 − I3 = ${fmt(p.i1)} A + ${fmt(p.i2)} A + ${fmt(p.i4)} A − ${fmt(p.i3)} A = ${f(fmt(p.i1 + p.i2 + p.i4 - p.i3) + ' A')}`)}`,
    ],
  }),

  task({
    id: 'p31', karte: 'ersatz', stufe: 3, familie: 'umgekehrt', src: ABE + 'a, Formel umgestellt',
    title: 'R1 gesucht: Formel richtig umstellen',
    gen: erst({ r1: 30, r2: 60, o: [2, 0, 3, 1] }, () => {
      const [a, b] = pick(PAARE);
      return pick([true, false]) ? { r1: a, r2: b, o: ord(4)[0] } : { r1: b, r2: a, o: ord(4)[0] };
    }),
    draw: (p) => parallel([{ name: 'R1', wert: '? Ω' }, { name: 'R2', wert: `${p.r2} Ω` }], { U: 'U', I: 'I', titel: `Ersatzwiderstand R = ${fmt(par(p.r1, p.r2))} Ω` }),
    text: (p) => `Ein Ersatzwiderstand R = ${fmt(par(p.r1, p.r2))} Ω soll aus R2 = ${p.r2} Ω und einem zweiten Widerstand R1 parallel entstehen. a) Welche Formel für R1 ist richtig? b) Berechne R1.`,
    asks: (p) => [
      W('a) Formel', p.o, 'R1 = R · R2 : (R2 − R)', [
        ['R1 = R · (R1 − R2) : R2', 'R1 steht auf beiden Seiten. Damit kann man nicht rechnen. Ausserdem fehlt das Minus R im Nenner.'],
        ['R1 = R · R2 : (R2 + R)', 'Das Pluszeichen ist falsch. Aus 1 : R1 = 1 : R − 1 : R2 folgt ein Minus im Nenner.'],
        ['R1 = R2 − R', 'Einfach abziehen gilt nur bei der Reihenschaltung.'],
      ]),
      { k: 'b) R1', unit: 'Ω', v: p.r1 },
    ],
    fehler: (p) => {
      const R = par(p.r1, p.r2);
      return [
        { ask: 1, v: (R * p.r2) / (p.r2 + R), msg: 'Im Nenner gehört R2 − R, nicht R2 + R.' },
        { ask: 1, v: p.r2 - R, msg: 'Abziehen gilt in Reihe. Parallel: 1 : R1 = 1 : R − 1 : R2.' },
      ];
    },
    tipps: () => ['Starte bei den Kehrwerten: 1 : R = 1 : R1 + 1 : R2.', '1 : R1 = 1 : R − 1 : R2 = (R2 − R) : (R · R2).', 'Kehrwert: R1 = R · R2 : (R2 − R). Probe mit Produkt durch Summe.'],
    loesung: (p) => {
      const R = par(p.r1, p.r2);
      return [
        `a) ${eq('1 : R1 = 1 : R − 1 : R2 = (R2 − R) : (R · R2)')}`,
        `Formel ohne Zahlen: ${eq('R1 = R · R2 : (R2 − R)')}`,
        `b) ${eq(`R1 = ${fmt(R)} Ω · ${p.r2} Ω : (${p.r2} Ω − ${fmt(R)} Ω) = ${fmt(R * p.r2)} : ${fmt(p.r2 - R)} = ${p.r1} Ω`)}`,
        `Probe: ${eq(`${p.r1} · ${p.r2} : (${p.r1} + ${p.r2}) = ${fmt(R)} Ω`)}. R ist kleiner als R1 und R2.`,
      ];
    },
  }),

  task({
    id: 'p32', karte: 'praxis', stufe: 1, familie: 'kette', src: ABE + 'b, Aufgaben 9 und 10',
    title: 'Gleichstrommotor an zwei Erzeugern',
    gen: erst({ I: 120, n: 2, o: [[2, 0, 1], [1, 2, 0]] }, () => ({ I: pick([80, 90, 150, 180, 240]), n: pick([2, 3]), o: ord(3, 3) })),
    draw: (p) => knoten([
      ...Array.from({ length: p.n }, (_, k) => ({ name: `G${k + 1}: ? A`, rein: true })),
      { name: `Motor ${p.I} A`, rein: false },
    ], 'Knoten vor dem Motor'),
    text: (p) => `Ein Gleichstrommotor braucht ${m('I = ' + p.I + ' A')}. ${p.n} gleiche Erzeuger (Spannungsquellen) sind parallel geschaltet und liefern den Strom gemeinsam. a) Wie viel Strom liefert jeder Erzeuger? b) Welche Spannung liegt am Motor? c) Warum schaltet man die Erzeuger parallel?`,
    asks: (p) => [
      { k: 'a) Strom pro Erzeuger', unit: 'A', v: p.I / p.n },
      W('b) Spannung am Motor', p.o[0], 'gleich wie die Spannung eines Erzeugers', [
        [`${p.n}-mal die Spannung eines Erzeugers`, 'Die Spannungen addieren sich nur in Reihe. Parallel liegt überall dieselbe Spannung.'],
        [`ein ${p.n === 2 ? 'Zweitel' : 'Drittel'} der Spannung eines Erzeugers`, 'Parallel teilt sich der Strom auf, nicht die Spannung.'],
      ]),
      W('c) Grund', p.o[1], 'Zusammen liefern sie einen grösseren Strom', [
        ['Zusammen liefern sie eine höhere Spannung', 'Eine höhere Spannung erhält man mit Erzeugern in Reihe.'],
        ['So fliesst im Motor weniger Strom', 'Der Motor braucht seinen Strom so oder so. Die Erzeuger teilen ihn sich.'],
      ]),
    ],
    fehler: (p) => [{ ask: 0, v: p.I * p.n, msg: 'Die Erzeuger teilen sich den Strom. Knotenregel: I = I_G1 + I_G2 + …' }],
    tipps: () => ['Knotenregel: Die Erzeugerströme fliessen zum Knoten, der Motorstrom fliesst ab.', 'Gleiche Erzeuger liefern gleich viel: I_G = I : n.', 'Parallel: gleiche Spannung, Ströme addieren sich.'],
    loesung: (p) => [
      `a) ${eq(`I_G = ${m('I')} : n = ${p.I} A : ${p.n} = ${f(fmt(p.I / p.n) + ' A')}`)}`,
      'b) Parallel liegt am Motor dieselbe Spannung wie an jedem Erzeuger.',
      'c) Spannungsquellen schaltet man parallel, wenn sie grosse Ströme liefern sollen (Blatt Aufgabe 10). Die Erzeuger müssen dafür die gleiche Spannung haben.',
    ],
  }),

  task({
    id: 'p33', karte: 'gleich', stufe: 1, familie: 'begruenden', src: ABE + 'a, Aufgaben 3 und 4',
    title: 'Was gilt bei der Parallelschaltung?',
    gen: () => ({ o: ord(4, 4, 4) }),
    draw: () => parallel([{ name: 'R1' }, { name: 'R2' }, { name: 'R3' }], { U: 'U', I: 'I' }),
    text: () => 'Wähle jeweils die Aussage, die für die Parallelschaltung von Widerständen stimmt.',
    asks: (p) => [
      W('a) Spannung', p.o[0], 'An allen Widerständen liegt dieselbe Spannung', [
        ['Die Spannung teilt sich auf die Widerstände auf', 'Aufteilen der Spannung gilt in Reihe.'],
        ['Am grössten Widerstand liegt die grösste Spannung', 'Das ist die Spannungsteilung der Reihenschaltung.'],
        ['Die Spannung sinkt mit jedem weiteren Widerstand', 'Die Quelle hält die Spannung. Jeder Zweig hat die volle Spannung.'],
      ]),
      W('b) Ersatzwiderstand', p.o[1], 'R ist kleiner als der kleinste Teilwiderstand', [
        ['R ist grösser als der grösste Teilwiderstand', 'Das gilt in Reihe. Parallel kommt mit jedem Zweig ein Stromweg dazu.'],
        ['R liegt zwischen dem kleinsten und dem grössten Teilwiderstand', 'Auch mit einem grossen R2 dazu wird R kleiner als R1.'],
        ['R ist die Summe der Teilwiderstände', 'Die Summe gilt in Reihe. Parallel addiert man die Leitwerte.'],
      ]),
      W('c) Teilströme', p.o[2], 'Durch den kleinsten Widerstand fliesst der grösste Strom', [
        ['Durch alle Widerstände fliesst derselbe Strom', 'Gleicher Strom gilt in Reihe.'],
        ['Durch den grössten Widerstand fliesst der grösste Strom', 'Umgekehrt: I1 : I2 = R2 : R1.'],
        ['Die Teilströme sind zusammen kleiner als I', 'Knotenregel: I = I1 + I2 + I3, genau gleich gross.'],
      ]),
    ],
    tipps: () => ['U = U1 = U2 = U3.', 'Mehr Zweige, mehr Strom, kleinerer Widerstand.', 'I = U : R: bei gleicher Spannung ist der Strom umgekehrt proportional zum Widerstand.'],
    loesung: () => [
      'a) Alle Widerstände liegen an derselben Spannung: U = U1 = U2 = U3.',
      'b) Der Ersatzwiderstand ist kleiner als der kleinste Teilwiderstand. Schaltet man einen Widerstand dazu, wird R kleiner und I in der Zuleitung grösser.',
      'c) Der Strom ist umgekehrt proportional zum Widerstand (I ~ 1 : R). Gesamtstrom = Summe der Teilströme.',
    ],
  }),
]);
