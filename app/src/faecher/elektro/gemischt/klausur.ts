// Probetest «Gemischte Schaltungen» im Stil der Arbeitsblätter ABE 1/14. Inhalt nach Rechenbuch Metall S. 141–142
// und Fachkunde Elektrotechnik S. 52. Eigene Worte, eigene Schaltungen und Werte.
// Punkte im Aufgabentitel, total 30 P (3 + 4 + 3 + 4 + 3 + 2 + 3 + 2 + 4 + 2). Pro Teilfrage 1 Punkt.
import { task, type Task } from '../../../core/types';
import { eq, l as sp, m as st, r as ev } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { ord, RF, sauber, W } from '../../maschinen/hilfe';
import { schaltung } from './bilder';
import { P, par, R, S, Sch } from './netz';

const SRC = 'Probetest Gemischte Schaltungen (Stil Arbeitsblatt ABE 1/14)';
const ohne = { w: '' };
type A3 = [string, boolean, string];

/** Aussagen zur Schaltung R_1 in Reihe zu R_2 ∥ R_3. */
const AUSSAGEN: A3[] = [
  ['Durch R_1 fliesst der Gesamtstrom.', true, 'R_1 liegt in der Zuleitung. Vor dem Knoten gibt es nur einen Stromweg.'],
  ['An R_2 und R_3 liegt dieselbe Spannung.', true, 'Beide hängen an denselben zwei Knoten.'],
  ['Der Strom durch R_1 ist so gross wie I_2 und I_3 zusammen.', true, 'Knotenpunktregel: I = I_2 + I_3.'],
  ['Der Gesamtwiderstand ist grösser als R_1.', true, 'Zu R_1 kommt der Ersatzwiderstand R_23 dazu: R = R_1 + R_23.'],
  ['An R_1 und R_2 liegt immer dieselbe Spannung.', false, 'R_1 und R_2 liegen nicht parallel. Es gilt U = U_1 + U_2.'],
  ['R_1 und R_2 liegen in Reihe, weil sie hintereinander gezeichnet sind.', false, 'Dazwischen zweigt der Strom zu R_3 ab. In Reihe liegt R_1 nur mit der ganzen Gruppe R_23.'],
  ['Der Gesamtwiderstand ist die Summe R_1 + R_2 + R_3.', false, 'R_2 und R_3 liegen parallel. Zuerst R_23 rechnen, dann R_1 dazuzählen.'],
  ['Wird R_3 entfernt, fliesst durch R_1 kein Strom mehr.', false, 'Der Weg über R_2 bleibt offen. Der Strom wird nur kleiner.'],
];
const vier = () => {
  const a = pick([0, 1, 2, 3]), b = pick([4, 5, 6, 7]);
  return mischen([a, b, ...mischen([0, 1, 2, 3, 4, 5, 6, 7].filter((x) => x !== a && x !== b)).slice(0, 2)]);
};

export const KLAUSUR: Task[] = sauber([
  task({
    id: 'ptg1', karte: 'klausur', stufe: 1, familie: 'bild', src: SRC,
    title: 'Probetest 1: Reihe oder parallel? (3 P)',
    gen: () => ({ n: mischen([1, 2, 3, 4]), o: ord(3, 3, 3) }),
    draw: (p) => schaltung(S(R(`R_${p.n[0]}`, undefined, ohne), P(S(R(`R_${p.n[1]}`, undefined, ohne), R(`R_${p.n[2]}`, undefined, ohne)), R(`R_${p.n[3]}`, undefined, ohne)))),
    text: (p) => `Wie liegen diese Widerstände zueinander? a) R_${p.n[1]} und R_${p.n[2]}, b) R_${p.n[3]} und die Gruppe aus R_${p.n[1]} und R_${p.n[2]}, c) R_${p.n[0]} und R_${p.n[3]}.`,
    asks: (p) => {
      const [a, b, c, d] = p.n;
      return [
        W(`a) R_${b} und R_${c}`, p.o[0], 'in Reihe', [
          ['parallel', 'Parallel wären sie, wenn beide an denselben zwei Knoten hingen.'],
          ['weder noch', 'Zwischen beiden gibt es keinen Knoten. Derselbe Strom fliesst durch beide: in Reihe.'],
        ]),
        W(`b) R_${d} und Gruppe`, p.o[1], 'parallel', [
          ['in Reihe', 'Der Strom teilt sich am Knoten auf. Es ist nicht derselbe Strom.'],
          ['weder noch', `Beide hängen an denselben zwei Knoten. Das ist parallel.`],
        ]),
        W(`c) R_${a} und R_${d}`, p.o[2], 'weder noch', [
          ['in Reihe', `Dazwischen liegt ein Knoten. Durch R_${a} fliesst mehr Strom als durch R_${d}.`],
          ['parallel', 'Sie haben nur einen Knoten gemeinsam. Parallel braucht es zwei.'],
        ]),
      ];
    },
    tipps: () => ['In Reihe: kein Knoten dazwischen, derselbe Strom.', 'Parallel: beide Enden an denselben zwei Knoten, dieselbe Spannung.'],
    loesung: (p) => {
      const [a, b, c, d] = p.n;
      return [
        `a) Durch R_${b} und R_${c} fliesst derselbe Strom: in Reihe.`,
        `b) R_${d} und die Gruppe hängen an denselben zwei Knoten: parallel.`,
        `c) Zwischen R_${a} und R_${d} teilt sich der Strom: weder in Reihe noch parallel. R_${a} liegt in Reihe zur ganzen Parallelgruppe.`,
      ];
    },
  }),

  task({
    id: 'ptg2', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Probetest 2: Eigenschaften, richtig oder falsch (4 P)',
    gen: () => ({ idx: vier() }),
    draw: () => schaltung(S(R('R_1', undefined, ohne), P(R('R_2', undefined, { w: '', i: 'I_2' }), R('R_3', undefined, { w: '', i: 'I_3' }))), { U: 'U', I: 'I' }),
    text: () => 'Drei verschieden grosse Widerstände sind wie im Bild geschaltet. Welche Aussagen sind richtig?',
    asks: (p) => p.idx.map((i, n) => RF(`${'abcd'[n]}) ${AUSSAGEN[i][0]}`, AUSSAGEN[i][1], AUSSAGEN[i][2])),
    tipps: () => ['Fahre mit dem Finger von plus nach minus. Wo teilt sich der Weg?', 'R_2 und R_3 sind eine Parallelgruppe. Diese Gruppe liegt in Reihe zu R_1.'],
    loesung: (p) => p.idx.map((i, n) => `${'abcd'[n]}) ${AUSSAGEN[i][1] ? 'Richtig' : 'Falsch'}. ${AUSSAGEN[i][2]}`),
  }),

  task({
    id: 'ptg3', karte: 'klausur', stufe: 2, familie: 'rechnen', src: SRC,
    title: 'Probetest 3: Zwei Reihen parallel (3 P)',
    gen: () => { const [a, b, c, e] = pick([[20, 40, 10, 20], [30, 70, 60, 90], [15, 45, 12, 28], [100, 140, 50, 70], [33, 47, 56, 64], [18, 22, 25, 35]]); return { a, b, c, e }; },
    draw: (p) => schaltung(P(S(R('R_1', p.a), R('R_2', p.b)), S(R('R_3', p.c), R('R_4', p.e)))),
    text: () => `Fasse die Schaltung Schritt für Schritt zusammen: a) ${ev('R_12')}, b) ${ev('R_34')} und c) den Ersatzwiderstand ${ev('R')}.`,
    asks: (p) => [
      { k: 'a) R_12', unit: 'Ω', v: p.a + p.b },
      { k: 'b) R_34', unit: 'Ω', v: p.c + p.e },
      { k: 'c) R', unit: 'Ω', v: par(p.a + p.b, p.c + p.e) },
    ],
    fehler: (p) => [
      { ask: 0, v: par(p.a, p.b), msg: 'Zwischen R_1 und R_2 ist kein Knoten. Sie liegen in Reihe: addieren.' },
      { ask: 1, v: par(p.c, p.e), msg: 'Zwischen R_3 und R_4 ist kein Knoten. Sie liegen in Reihe: addieren.' },
      { ask: 2, v: p.a + p.b + p.c + p.e, msg: 'Die zwei Reihen liegen parallel zueinander. Nimm Produkt durch Summe.' },
    ],
    tipps: () => ['Von innen nach aussen: zuerst die beiden Reihen.', 'Danach liegen R_12 und R_34 parallel.'],
    loesung: (p) => {
      const x = p.a + p.b, y = p.c + p.e;
      return [
        `Formel ohne Zahlen: ${eq('R_12 = R_1 + R_2')}, ${eq('R_34 = R_3 + R_4')}, ${eq('R = R_12 · R_34 : (R_12 + R_34)')}`,
        `a) ${eq(`R_12 = ${p.a} Ω + ${p.b} Ω = ${ev(x + ' Ω')}`)}`,
        `b) ${eq(`R_34 = ${p.c} Ω + ${p.e} Ω = ${ev(y + ' Ω')}`)}`,
        `c) ${eq(`R = ${x} Ω · ${y} Ω : (${x} Ω + ${y} Ω) = ${ev(fmt(par(x, y)) + ' Ω')}`)}`,
      ];
    },
  }),

  task({
    id: 'ptg4', karte: 'klausur', stufe: 2, familie: 'kette', src: SRC,
    title: 'Probetest 4: Ströme und Spannungen (4 P)',
    gen: () => { const [a, b, c] = pick([[30, 60, 20], [40, 120, 30], [60, 90, 24], [20, 80, 34], [100, 150, 60], [45, 90, 50]]); return { a, b, c, U: pick([12, 24, 36, 48]) }; },
    draw: (p) => schaltung(S(P(R('R_1', p.a, { i: 'I_1 = ?' }), R('R_2', p.b)), R('R_3', p.c, { u: 'U_3 = ?' })), { U: `U = ${p.U} V`, I: 'I = ?' }),
    text: (p) => `Die Schaltung liegt an ${sp(`U = ${p.U} V`)}. Berechne a) den Gesamtwiderstand ${ev('R')}, b) den Gesamtstrom ${st('I')} in mA, c) die Spannung ${sp('U_3')} und d) den Teilstrom ${st('I_1')} in mA.`,
    asks: (p) => {
      const g = par(p.a, p.b), i = p.U / (g + p.c);
      return [{ k: 'a) R', unit: 'Ω', v: g + p.c }, { k: 'b) I', unit: 'mA', v: i * 1000 }, { k: 'c) U_3', unit: 'V', v: i * p.c }, { k: 'd) I_1', unit: 'mA', v: ((i * g) / p.a) * 1000 }];
    },
    fehler: (p) => {
      const g = par(p.a, p.b), i = p.U / (g + p.c);
      return [
        { ask: 0, v: p.a + p.b + p.c, msg: 'R_1 und R_2 liegen parallel. Zuerst R_12 mit Produkt durch Summe rechnen.' },
        { ask: 0, v: par(g, p.c), msg: 'R_3 liegt in Reihe zur Gruppe. R_12 und R_3 addieren.' },
        { ask: 1, v: i, msg: 'Das ist der Strom in A. Für mA mal 1000.' },
        { ask: 2, v: i * g, msg: 'Das ist die Spannung an der Parallelgruppe. U_3 = R_3 · I.' },
        { ask: 3, v: (p.U / p.a) * 1000, msg: 'An R_1 liegt nicht die ganze Spannung. Ziehe zuerst U_3 ab.' },
        { ask: 3, v: ((i * g) / p.b) * 1000, msg: 'Das ist I_2. Durch den kleineren Widerstand fliesst mehr Strom.' },
      ];
    },
    tipps: () => ['Zuerst R_12, dann R = R_12 + R_3.', 'Mit I = U : R rückwärts: U_3 = R_3 · I.', 'An R_1 liegt U_12 = U − U_3.'],
    loesung: (p) => {
      const g = par(p.a, p.b), re = g + p.c, i = p.U / re, u3 = i * p.c, u12 = p.U - u3;
      return [
        `Formel ohne Zahlen: ${eq('R = R_1 · R_2 : (R_1 + R_2) + R_3')}, ${eq('I = U : R')}, ${eq('U_3 = R_3 · I')}, ${eq('I_1 = (U − U_3) : R_1')}`,
        `a) ${eq(`R_12 = ${p.a} Ω · ${p.b} Ω : (${p.a} Ω + ${p.b} Ω) = ${fmt(g)} Ω`)}, ${eq(`R = ${fmt(g)} Ω + ${p.c} Ω = ${ev(fmt(re) + ' Ω')}`)}`,
        `b) ${eq(`${st('I')} = ${p.U} V : ${fmt(re)} Ω = ${fmt(i, 4)} A = ${st(fmt(i * 1000) + ' mA')}`)}`,
        `c) ${eq(`${sp('U_3')} = ${p.c} Ω · ${fmt(i, 4)} A = ${sp(fmt(u3) + ' V')}`)}`,
        `d) ${eq(`U_12 = ${p.U} V − ${fmt(u3)} V = ${fmt(u12)} V`)}, ${eq(`${st('I_1')} = ${fmt(u12)} V : ${p.a} Ω = ${st(fmt((u12 / p.a) * 1000) + ' mA')}`)}`,
      ];
    },
  }),

  task({
    id: 'ptg5', karte: 'klausur', stufe: 2, familie: 'waswaere', src: SRC,
    title: 'Probetest 5: Verbraucher zu- oder abschalten (3 P)',
    gen: () => ({ ein: pick([true, false]), o: ord(3, 3, 3) }),
    draw: (p) => schaltung(S(R('R_1', undefined, { w: '', u: 'U_1' }), P(R('R_2', undefined, { w: '', u: 'U_2' }), S(Sch('S_1', !p.ein), R('R_3', undefined, ohne)))), { U: 'U', I: 'I' }),
    text: (p) => `Die Spannung U ist fest. Im Bild ist S_1 ${p.ein ? 'offen' : 'geschlossen'}. Jetzt wird S_1 ${p.ein ? 'geschlossen' : 'geöffnet'}. Wie verhalten sich a) der Gesamtstrom ${st('I')}, b) die Spannung ${sp('U_1')} an R_1 und c) die Spannung ${sp('U_2')} an R_2?`,
    asks: (p) => {
      const [gut, schl] = p.ein ? ['nimmt zu', 'nimmt ab'] : ['nimmt ab', 'nimmt zu'];
      const gl = 'bleibt gleich', kl = p.ein ? 'kleiner' : 'grösser', gr = p.ein ? 'grösser' : 'kleiner';
      return [
        W('a) Gesamtstrom I', p.o[0], gut, [
          [schl, `Mit ${p.ein ? 'einem Stromweg mehr' : 'einem Stromweg weniger'} wird der Gesamtwiderstand ${kl}. Der Strom wird ${gr}.`],
          [gl, 'Fest ist nur U. Der Gesamtwiderstand ändert sich, also auch der Strom.'],
        ]),
        W('b) U_1', p.o[1], gut, [
          [schl, `U_1 = R_1 · I. Der Strom durch R_1 wird ${gr}.`],
          [gl, 'Durch R_1 fliesst der Gesamtstrom, und der ändert sich.'],
        ]),
        W('c) U_2', p.o[2], schl, [
          [gut, `U_2 = U − U_1. Weil U_1 ${gr} wird, wird U_2 ${kl}.`],
          [gl, 'Das gilt nur ohne R_1. Hier ändert sich U_1, darum auch U_2 = U − U_1.'],
        ]),
      ];
    },
    tipps: () => ['Reihenfolge: zuerst der Gesamtwiderstand, dann I, dann U_1, dann U_2.', 'U_1 und U_2 ergeben zusammen immer U.'],
    loesung: (p) => [
      `a) ${p.ein ? 'R_3 liegt neu parallel zu R_2' : 'R_3 fällt weg'}. Der Gesamtwiderstand wird ${p.ein ? 'kleiner' : 'grösser'}, der Strom nimmt ${p.ein ? 'zu' : 'ab'}.`,
      `b) U_1 = R_1 · I nimmt ${p.ein ? 'zu' : 'ab'}.`,
      `c) U_2 = U − U_1 nimmt ${p.ein ? 'ab' : 'zu'}.`,
    ],
  }),

  task({
    id: 'ptg6', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Probetest 6: Knoten und Masche im Bild (2 P)',
    gen: () => ({ o: ord(3, 3) }),
    draw: () => schaltung(S({ ...P(R('R_1', undefined, { w: '', i: 'I_1' }), R('R_2', undefined, { w: '', i: 'I_2' })), u: 'U_12' }, R('R_3', undefined, { w: '', i: 'I_3', u: 'U_3' })), { U: 'U' }),
    text: () => 'Welche Formel passt zum Bild: a) Knotenpunktregel und b) Maschenregel?',
    asks: (p) => [
      W('a) Knotenpunktregel', p.o[0], 'I_3 = I_1 + I_2', [
        ['I_1 = I_2 + I_3', 'I_1 ist nur ein Teilstrom. Am rechten Knoten fliessen I_1 und I_2 zu und I_3 ab.'],
        ['I_3 = I_1 = I_2', 'Überall derselbe Strom: Das gilt nur, wenn alle drei in Reihe liegen.'],
      ]),
      W('b) Maschenregel', p.o[1], 'U = U_12 + U_3', [
        ['U_12 = U + U_3', 'U ist die Gesamtspannung, also die grösste. Sie teilt sich auf U_12 und U_3 auf.'],
        ['U = U_12 = U_3', 'Dieselbe Spannung haben nur parallele Teile. Die Gruppe und R_3 liegen in Reihe.'],
      ]),
    ],
    tipps: () => ['Knoten: Was zufliesst, fliesst auch ab.', 'Masche: Gehe von plus durch die Gruppe und R_3 nach minus.'],
    loesung: () => [`a) Am Knoten nach der Gruppe: ${eq('I_3 = I_1 + I_2')}. I_3 ist auch der Gesamtstrom.`, `b) Einmal rundherum: ${eq('U = U_12 + U_3')}.`],
  }),

  task({
    id: 'ptg7', karte: 'klausur', stufe: 3, familie: 'umgekehrt', src: SRC,
    title: 'Probetest 7: Aus Messwerten rechnen (3 P)',
    gen: () => { const [r1, r2, i2, i3] = pick([[20, 60, 0.2, 0.3], [15, 40, 0.3, 0.5], [30, 80, 0.15, 0.25], [12, 50, 0.4, 0.6], [25, 90, 0.1, 0.2]]); return { r1, r2, i2, i3 }; },
    draw: (p) => schaltung(S(R('R_1', undefined, { w: '?' }), P(R('R_2', p.r2, { i: `I_2 = ${fmt(p.i2)} A` }), R('R_3', undefined, { w: '', i: 'I_3 = ?' }))), { U: `U = ${fmt(p.r2 * p.i2 + p.r1 * (p.i2 + p.i3))} V`, I: `I = ${fmt(p.i2 + p.i3)} A` }),
    text: (p) => `Gemessen sind ${sp(`U = ${fmt(p.r2 * p.i2 + p.r1 * (p.i2 + p.i3))} V`)}, ${st(`I = ${fmt(p.i2 + p.i3)} A`)} und ${st(`I_2 = ${fmt(p.i2)} A`)}. R_2 = ${p.r2} Ω ist bekannt. Berechne a) den Strom ${st('I_3')}, b) die Spannung ${sp('U_2')} an R_2 und c) den Widerstand R_1.`,
    asks: (p) => [{ k: 'a) I_3', unit: 'A', v: p.i3 }, { k: 'b) U_2', unit: 'V', v: p.r2 * p.i2 }, { k: 'c) R_1', unit: 'Ω', v: p.r1 }],
    fehler: (p) => {
      const i = p.i2 + p.i3, u2 = p.r2 * p.i2, u = u2 + p.r1 * i;
      return [
        { ask: 0, v: i + p.i2, msg: 'Nicht addieren. I ist schon die Summe: I_3 = I − I_2.' },
        { ask: 1, v: p.r2 * i, msg: 'Durch R_2 fliesst nur I_2, nicht der Gesamtstrom.' },
        { ask: 2, v: u / i, msg: 'Das ist der Gesamtwiderstand. An R_1 liegt nur U − U_2.' },
        { ask: 2, v: (u - u2) / p.i2, msg: 'Durch R_1 fliesst der Gesamtstrom I, nicht I_2.' },
      ];
    },
    tipps: () => ['Knotenpunktregel: I = I_2 + I_3.', 'An R_1 liegt der Rest der Spannung: U_1 = U − U_2.', 'Durch R_1 fliesst der ganze Strom I.'],
    loesung: (p) => {
      const i = p.i2 + p.i3, u2 = p.r2 * p.i2, u = u2 + p.r1 * i;
      return [
        `Formel ohne Zahlen: ${eq('I_3 = I − I_2')}, ${eq('U_2 = R_2 · I_2')}, ${eq('R_1 = (U − U_2) : I')}`,
        `a) ${eq(`${st('I_3')} = ${fmt(i)} A − ${fmt(p.i2)} A = ${st(fmt(p.i3) + ' A')}`)}`,
        `b) ${eq(`${sp('U_2')} = ${p.r2} Ω · ${fmt(p.i2)} A = ${sp(fmt(u2) + ' V')}`)}`,
        `c) ${eq(`R_1 = (${fmt(u)} V − ${fmt(u2)} V) : ${fmt(i)} A = ${ev(p.r1 + ' Ω')}`)}`,
      ];
    },
  }),

  task({
    id: 'ptg8', karte: 'klausur', stufe: 2, familie: 'waswaere', src: SRC,
    title: 'Probetest 8: Drei gleiche Lampen (2 P)',
    gen: () => ({ x: pick([2, 3]), o: ord(3, 3) }),
    draw: () => schaltung(S(R('L_1', undefined, { typ: 'lampe', w: '' }), P(R('L_2', undefined, { typ: 'lampe', w: '' }), R('L_3', undefined, { typ: 'lampe', w: '' }))), { U: 'U' }),
    text: (p) => `Drei gleiche Lampen sind wie im Bild geschaltet. a) Welche leuchtet am hellsten? b) Du schraubst L_${p.x} heraus. Wie ändert sich die Helligkeit von L_${5 - p.x}?`,
    asks: (p) => [
      W('a) am hellsten', p.o[0], 'L_1', [
        ['L_2 und L_3', 'Durch jede von ihnen fliesst nur der halbe Strom.'],
        ['alle gleich', 'Der Strom teilt sich nach L_1 auf. L_2 und L_3 bekommen je nur die Hälfte.'],
      ]),
      W(`b) L_${5 - p.x}`, p.o[1], 'leuchtet heller', [
        ['leuchtet schwächer', 'Der Gesamtstrom sinkt zwar, aber er teilt sich nicht mehr. Für diese Lampe bleibt mehr.'],
        ['leuchtet gleich hell', 'Das gälte ohne L_1. Hier ändert sich die Aufteilung der Spannung.'],
      ]),
    ],
    tipps: () => ['Gleiche Lampen: Mehr Strom heisst heller.', 'Rechne b) mit Zahlen: jede Lampe 10 Ω an 30 V. Die Lampen als feste Widerstände ansehen.'],
    loesung: (p) => [
      'a) L_1: Durch sie fliesst der ganze Strom. L_2 und L_3 teilen sich ihn.',
      `b) Beispiel mit 10 Ω je Lampe an 30 V. Vorher: R = 15 Ω, I = 2 A, also 1 A durch L_${5 - p.x}.`,
      `Nachher liegen L_1 und L_${5 - p.x} in Reihe: R = 20 Ω, I = 1,5 A. L_${5 - p.x} leuchtet heller, L_1 schwächer.`,
    ],
  }),

  task({
    id: 'ptg9', karte: 'klausur', stufe: 3, familie: 'kette', src: SRC,
    title: 'Probetest 9: Lampengruppe mit Vorwiderstand (4 P)',
    gen: () => { const [un, i, u] = pick([[12, 0.25, 24], [6, 0.3, 24], [12, 0.4, 36], [24, 0.2, 48], [6, 0.5, 12]]); return { un, i, u }; },
    draw: (p) => schaltung(S(R('R_v', undefined, { w: '?' }), { ...P(...[1, 2, 3].map((k) => R(`L_${k}`, undefined, { typ: 'lampe', w: '' }))), u: `${p.un} V` }), { U: `U = ${p.u} V`, I: 'I = ?' }),
    text: (p) => `Drei gleiche Signallampen (je ${sp(p.un + ' V')}, ${st(fmt(p.i) + ' A')}) liegen parallel. Damit sie an ${sp(p.u + ' V')} richtig leuchten, liegt ein gemeinsamer Vorwiderstand R_v davor. Berechne a) den Gesamtstrom, b) die Spannung am Vorwiderstand, c) R_v und d) den Ersatzwiderstand der drei Lampen.`,
    asks: (p) => [
      { k: 'a) I', unit: 'A', v: 3 * p.i },
      { k: 'b) U_v', unit: 'V', v: p.u - p.un },
      { k: 'c) R_v', unit: 'Ω', v: (p.u - p.un) / (3 * p.i) },
      { k: 'd) R Lampen', unit: 'Ω', v: p.un / (3 * p.i) },
    ],
    fehler: (p) => [
      { ask: 0, v: p.i, msg: 'Das ist der Strom einer Lampe. Parallel addieren sich die drei Ströme.' },
      { ask: 1, v: p.u - 3 * p.un, msg: 'Die Lampen liegen parallel. An der Gruppe liegt die Nennspannung nur einmal.' },
      { ask: 2, v: (p.u - p.un) / p.i, msg: 'Durch R_v fliesst der Strom aller drei Lampen.' },
      { ask: 2, v: p.u / (3 * p.i), msg: 'Das ist der Gesamtwiderstand. An R_v liegt nur U_v.' },
      { ask: 3, v: p.un / p.i, msg: 'Das ist eine Lampe allein. Drei gleiche parallel: durch 3.' },
    ],
    tipps: () => ['Knotenpunktregel: Der Strom im Vorwiderstand ist die Summe der drei Lampenströme.', 'U_v = U − U_Lampe.', 'Widerstand = eigene Spannung durch eigenen Strom.'],
    loesung: (p) => {
      const i = 3 * p.i, uv = p.u - p.un;
      return [
        `Formel ohne Zahlen: ${eq('I = 3 · I_L')}, ${eq('U_v = U − U_L')}, ${eq('R_v = U_v : I')}, ${eq('R_123 = U_L : I')}`,
        `a) ${eq(`${st('I')} = 3 · ${fmt(p.i)} A = ${st(fmt(i) + ' A')}`)}`,
        `b) ${eq(`${sp('U_v')} = ${p.u} V − ${p.un} V = ${sp(uv + ' V')}`)}`,
        `c) ${eq(`R_v = ${uv} V : ${fmt(i)} A = ${ev(fmt(uv / i) + ' Ω')}`)}`,
        `d) ${eq(`R_123 = ${p.un} V : ${fmt(i)} A = ${ev(fmt(p.un / i) + ' Ω')}`)}`,
      ];
    },
  }),

  task({
    id: 'ptg10', karte: 'klausur', stufe: 3, familie: 'umgekehrt', src: SRC,
    title: 'Probetest 10: Widerstand im Zweig gesucht (2 P)',
    gen: () => { const [a, b, x] = pick([[60, 10, 20], [100, 30, 70], [90, 15, 30], [120, 25, 35], [40, 22, 18], [150, 40, 60]]); return { a, b, x }; },
    draw: (p) => schaltung(P(R('R_1', p.a), S(R('R_2', p.b), R('R_3', undefined, { w: '?' })))),
    text: (p) => `R_1 = ${p.a} Ω und R_2 = ${p.b} Ω sind bekannt. An den Klemmen misst du den Ersatzwiderstand ${ev(`R = ${fmt(par(p.a, p.b + p.x))} Ω`)}. a) Wie gross ist der ganze untere Zweig ${ev('R_23')}? b) Wie gross ist R_3?`,
    asks: (p) => [{ k: 'a) R_23', unit: 'Ω', v: p.b + p.x }, { k: 'b) R_3', unit: 'Ω', v: p.x }],
    fehler: (p) => {
      const g = par(p.a, p.b + p.x);
      return [
        { ask: 0, v: p.a - g, msg: 'Abziehen gilt nur in Reihe. Parallel: 1 : R_23 = 1 : R − 1 : R_1.' },
        { ask: 0, v: par(p.a, g), msg: 'Im Nenner gehört R_1 − R, nicht R_1 + R.' },
        { ask: 1, v: p.b + p.x, msg: 'Das ist der ganze Zweig. Ziehe R_2 noch ab.' },
      ];
    },
    tipps: () => ['Der untere Zweig R_23 liegt parallel zu R_1.', '1 : R_23 = 1 : R − 1 : R_1.', 'R_2 und R_3 liegen in Reihe.'],
    loesung: (p) => {
      const g = par(p.a, p.b + p.x);
      return [
        `Formel ohne Zahlen: ${eq('R_23 = R · R_1 : (R_1 − R)')}, ${eq('R_3 = R_23 − R_2')}`,
        `a) ${eq(`R_23 = ${fmt(g)} Ω · ${p.a} Ω : (${p.a} Ω − ${fmt(g)} Ω) = ${ev(p.b + p.x + ' Ω')}`)}`,
        `b) ${eq(`R_3 = ${p.b + p.x} Ω − ${p.b} Ω = ${ev(p.x + ' Ω')}`)}`,
      ];
    },
  }),
]);
