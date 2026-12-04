// Kapitel «Spannungsteiler» (03.12.2026): unbelastet, belastet, Potentiometer, Querstrom.
// Eigene Aufgaben, knüpfen an Buch 3.7.1 Nr. 12 und 13 an (Kapitel Reihenschaltung r8, r9).
import { task, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import { teiler } from './bilder';

const ug = l, ut = f, st = m;
const par = (a: number, b: number) => (a * b) / (a + b);
const kO = (x: number) => `${fmt(x)} kΩ`;
const R12 = () => pick([1, 1.5, 2.2, 3.3, 4.7, 6.8, 10]);

export const AUFGABEN: Task[] = [
  task({
    id: 'st1', karte: 'unbelastet', stufe: 1, familie: 'rechnen', title: 'Unbelasteter Spannungsteiler',
    gen: () => ({ U: pick([5, 9, 12, 24]), r1: R12(), r2: R12() }),
    draw: (p) => teiler({ U: `U = ${p.U} V`, R1: kO(p.r1), R2: kO(p.r2), U2: 'U2 = ?' }),
    text: (p) => `R1 = ${kO(p.r1)} und R2 = ${kO(p.r2)} liegen in Reihe an ${ug('U = ' + p.U + ' V')}. Am Abgriff hängt nichts (unbelastet). Wie gross ist ${ut('U2')}?`,
    asks: (p) => [{ k: 'U2', unit: 'V', v: (p.U * p.r2) / (p.r1 + p.r2) }],
    fehler: (p) => (p.r1 === p.r2 ? [] : [{ ask: 0, v: (p.U * p.r1) / (p.r1 + p.r2), msg: 'Das ist U1 (an R1). U2 liegt an R2: U2 = U · R2 : (R1 + R2).' }]),
    tipps: () => ['Unbelastet ist es eine einfache Reihenschaltung.', 'Die Spannung teilt sich im Verhältnis der Widerstände.', 'U2 = U · R2 : (R1 + R2)'],
    loesung: (p) => [
      `${eq(ut('U2') + ' = ' + ug('U') + ' · R2 : (R1 + R2)')}`,
      `${eq(ut('U2') + ' = ' + p.U + ' V · ' + fmt(p.r2) + ' : (' + fmt(p.r1) + ' + ' + fmt(p.r2) + ') = ' + ut(fmt((p.U * p.r2) / (p.r1 + p.r2)) + ' V'))}`,
      'Die kΩ kürzen sich weg. Umrechnen ist nicht nötig.',
    ],
  }),

  task({
    id: 'st2', karte: 'unbelastet', stufe: 1, familie: 'schaetzen', title: 'Kopfrechnen: Verhältnis',
    gen: () => {
      const a = pick([1, 2, 3]), b = pick([1, 2, 3, 4, 5].filter((x) => x !== a));
      return { a, b, U: (a + b) * pick([2, 3, 4]) };
    },
    draw: (p) => teiler({ U: `U = ${p.U} V`, R1: kO(p.a), R2: kO(p.b), U2: 'U2 = ?' }),
    text: (p) => `Ohne Taschenrechner: R1 : R2 = ${p.a} : ${p.b}, ${ug('U = ' + p.U + ' V')}. Wie gross ist ${ut('U2')}?`,
    asks: (p) => [{ k: 'U2', unit: 'V', v: (p.U * p.b) / (p.a + p.b) }],
    fehler: (p) => [{ ask: 0, v: (p.U * p.a) / (p.a + p.b), msg: 'Vertauscht. Der grössere Widerstand bekommt die grössere Spannung.' }],
    tipps: (p) => [`Die Spannung teilt sich in ${p.a + p.b} gleiche Teile.`, `Ein Teil = ${p.U} V : ${p.a + p.b}.`, `R2 bekommt ${p.b} Teile.`],
    loesung: (p) => [`${eq('U1 : U2 = R1 : R2')}`, `Ein Teil = ${p.U} : ${p.a + p.b} = ${fmt(p.U / (p.a + p.b))} V. ${eq(ut('U2') + ' = ' + p.b + ' · ' + fmt(p.U / (p.a + p.b)) + ' V = ' + ut(fmt((p.U * p.b) / (p.a + p.b)) + ' V'))}`],
  }),

  task({
    id: 'st3', karte: 'unbelastet', stufe: 2, familie: 'umgekehrt', title: 'R2 für eine gewünschte Spannung',
    gen: () => {
      const U = pick([12, 24]), U2 = pick([3, 4, 5, 6, 8].filter((x) => x < U)), r1 = pick([1, 2.2, 4.7, 10]); // r1 in kΩ
      return { U, U2, r1 };
    },
    draw: (p) => teiler({ U: `U = ${p.U} V`, R1: kO(p.r1), R2: 'R2 = ?', U2: `U2 = ${p.U2} V` }),
    text: (p) => `Du willst aus ${ug('U = ' + p.U + ' V')} unbelastet ${ut('U2 = ' + p.U2 + ' V')} abgreifen. R1 = ${kO(p.r1)}. Wie gross muss R2 sein? (in Ω)`,
    asks: (p) => [{ k: 'R2', unit: 'Ω', v: (1000 * p.r1 * p.U2) / (p.U - p.U2) }],
    fehler: (p) => [{ ask: 0, v: (1000 * p.r1 * p.U2) / p.U, msg: 'An R1 liegt nicht U, sondern U1 = U − U2. Rechne mit U2 : U1 = R2 : R1.' }],
    tipps: () => ['Zuerst U1 = U − U2.', 'U2 : U1 = R2 : R1', 'R2 = R1 · U2 : U1'],
    loesung: (p) => [`${eq(ut('U1') + ' = ' + p.U + ' − ' + p.U2 + ' = ' + (p.U - p.U2) + ' V')}`, `${eq('R2 = R1 · ' + ut('U2') + ' : ' + ut('U1') + ' = ' + fmt(p.r1) + ' kΩ · ' + p.U2 + ' : ' + (p.U - p.U2) + ' = ' + fmt((1000 * p.r1 * p.U2) / (p.U - p.U2)) + ' Ω')}`],
  }),

  task({
    id: 'st4', karte: 'poti', stufe: 1, familie: 'bild', title: 'Potentiometer: Schleifer verschieben',
    gen: () => ({ U: pick([5, 10, 12, 24]), x: pick([0.2, 0.25, 0.4, 0.6, 0.75, 0.8]) }),
    draw: (p) => teiler({ poti: p.x, U: `U = ${p.U} V`, U2: 'U2 = ?' }),
    text: (p) => `Ein Potentiometer liegt an ${ug('U = ' + p.U + ' V')}. Der Schleifer steht bei ${Math.round(p.x * 100)} % (von unten gemessen). Welche Spannung ${ut('U2')} greifst du unbelastet ab?`,
    asks: (p) => [{ k: 'U2', unit: 'V', v: p.U * p.x }],
    fehler: (p) => [{ ask: 0, v: p.U * (1 - p.x), msg: 'Das ist die Spannung oberhalb des Schleifers. U2 liegt zwischen Schleifer und unten.' }],
    tipps: () => ['Ein Potentiometer ist ein Spannungsteiler mit verschiebbarem Abgriff.', 'Der untere Teil hat den Anteil, den der Schleifer anzeigt.', 'U2 = Anteil · U'],
    loesung: (p) => [`${eq(ut('U2') + ' = ' + fmt(p.x) + ' · ' + p.U + ' V = ' + ut(fmt(p.U * p.x) + ' V'))}`, 'Mit dem Schleifer kann man jede Spannung zwischen 0 und U einstellen (z. B. Lautstärke).'],
  }),

  task({
    id: 'st5', karte: 'belastet', stufe: 2, familie: 'kette', title: 'Belasteter Spannungsteiler',
    gen: () => ({ U: pick([12, 24]), r1: pick([1, 2.2, 4.7]), r2: pick([1, 2.2, 4.7]), rl: pick([1, 2.2, 4.7, 10]) }),
    draw: (p) => teiler({ U: `U = ${p.U} V`, R1: kO(p.r1), R2: kO(p.r2), RL: kO(p.rl), U2: 'U2L = ?' }),
    text: (p) => `R1 = ${kO(p.r1)}, R2 = ${kO(p.r2)} an ${ug('U = ' + p.U + ' V')}. Am Abgriff hängt eine Last RL = ${kO(p.rl)} parallel zu R2. Berechne a) den Ersatzwiderstand R2L von R2 und RL, b) die Spannung ${ut('U2L')}.`,
    asks: (p) => {
      const r2l = par(p.r2, p.rl);
      return [{ k: 'a) R2L', unit: 'kΩ', v: r2l }, { k: 'b) U2L', unit: 'V', v: (p.U * r2l) / (p.r1 + r2l) }];
    },
    fehler: (p) => [
      { ask: 1, v: (p.U * p.r2) / (p.r1 + p.r2), msg: 'Das ist U2 ohne Last. Die Last liegt parallel zu R2 und macht den unteren Teil kleiner.' },
      { ask: 0, v: p.r2 + p.rl, msg: 'R2 und RL liegen parallel, nicht in Reihe: R2L = R2 · RL : (R2 + RL).' },
    ],
    tipps: () => ['RL und R2 liegen parallel: beide zwischen Abgriff und unten.', 'R2L = R2 · RL : (R2 + RL)', 'Dann wie unbelastet: U2L = U · R2L : (R1 + R2L)'],
    loesung: (p) => {
      const r2l = par(p.r2, p.rl);
      return [
        `a) ${eq('R2L = R2 · RL : (R2 + RL) = ' + fmt(p.r2) + ' · ' + fmt(p.rl) + ' : ' + fmt(p.r2 + p.rl) + ' = ' + kO(r2l))}`,
        `b) ${eq(ut('U2L') + ' = ' + ug('U') + ' · R2L : (R1 + R2L) = ' + p.U + ' · ' + fmt(r2l, 3) + ' : ' + fmt(p.r1 + r2l, 3) + ' = ' + ut(fmt((p.U * r2l) / (p.r1 + r2l)) + ' V'))}`,
        `Ohne Last wären es ${fmt((p.U * p.r2) / (p.r1 + p.r2))} V. Die Last zieht die Spannung herunter.`,
      ];
    },
  }),

  task({
    id: 'st6', karte: 'belastet', stufe: 1, familie: 'waswaere', title: 'Was passiert mit kleinerer Last?',
    gen: () => ({ o: [mische(5), mische(5)] }),
    draw: () => teiler({ U: 'U', R1: '', R2: '', RL: '', U2: 'U2L' }),
    text: () => 'Am Spannungsteiler hängt eine Last RL. Du ersetzt sie durch eine Last mit <b>kleinerem</b> Widerstand (sie braucht mehr Strom).',
    asks: (p) => [
      wahl('a) Die Spannung U2L …', p.o[0], 'sinkt', [['steigt', 'Ein kleinerer Widerstand parallel macht den unteren Teil kleiner, nicht grösser.'], ['bleibt gleich', 'Gleich bliebe sie nur ohne Last oder mit sehr grossem RL.']]),
      wahl('b) Damit U2L kaum ändert, wählt man …', p.o[1], 'R1 und R2 klein (grosser Querstrom)', [['R1 und R2 gross', 'Dann ist der Querstrom klein und die Last zieht die Spannung stark herunter.'], ['nur R1 gross', 'Ein grosses R1 macht den Teiler noch empfindlicher.']]),
    ],
    tipps: () => ['RL liegt parallel zu R2. Parallel ist der Ersatzwiderstand immer kleiner als der kleinste Einzelwiderstand.', 'Kleiner unterer Teil → kleinere Teilspannung.', 'Faustregel: Querstrom etwa 10-mal so gross wie der Laststrom.'],
    loesung: () => ['a) R2L wird kleiner, also sinkt U2L.', 'b) Mit kleinen R1 und R2 fliesst viel Querstrom. Der Laststrom fällt dann wenig ins Gewicht. Nachteil: mehr Verlustleistung.'],
  }),

  task({
    id: 'st7', karte: 'belastet', stufe: 3, familie: 'kette', title: 'Teiler mit Querstrom auslegen',
    gen: () => ({ U: pick([12, 24]), U2: pick([5, 6]), IL: pick([1, 2, 5]) }),
    draw: (p) => teiler({ U: `U = ${p.U} V`, R1: 'R1 = ?', R2: 'R2 = ?', RL: 'Last', U2: `U2 = ${p.U2} V`, Iq: 'Iq', IL: `IL = ${p.IL} mA` }),
    text: (p) => `Eine Last braucht ${ut('U2 = ' + p.U2 + ' V')} und ${st('IL = ' + p.IL + ' mA')}. Speisung ${ug('U = ' + p.U + ' V')}. Faustregel: Querstrom durch R2 ${st('Iq = 10 · IL')}. Berechne a) R2 und b) R1 in Ω.`,
    asks: (p) => {
      const Iq = 10 * p.IL;
      return [{ k: 'a) R2', unit: 'Ω', v: (1000 * p.U2) / Iq }, { k: 'b) R1', unit: 'Ω', v: (1000 * (p.U - p.U2)) / (Iq + p.IL) }];
    },
    fehler: (p) => [{ ask: 1, v: (1000 * (p.U - p.U2)) / (10 * p.IL), msg: 'Durch R1 fliessen Querstrom und Laststrom zusammen: I1 = Iq + IL.' }],
    tipps: () => ['An R2 liegt U2, durch R2 fliesst Iq.', 'Durch R1 fliessen Iq und IL zusammen (Knotenregel).', 'V : mA = kΩ, mal 1000 = Ω'],
    loesung: (p) => {
      const Iq = 10 * p.IL;
      return [
        `${eq(st('Iq') + ' = 10 · ' + p.IL + ' mA = ' + Iq + ' mA')}`,
        `a) ${eq('R2 = ' + ut('U2') + ' : ' + st('Iq') + ' = ' + p.U2 + ' V : ' + Iq + ' mA = ' + kO(p.U2 / Iq) + ' = ' + fmt((1000 * p.U2) / Iq) + ' Ω')}`,
        `b) ${eq('R1 = (' + ug('U') + ' − ' + ut('U2') + ') : (' + st('Iq') + ' + ' + st('IL') + ') = ' + (p.U - p.U2) + ' V : ' + (Iq + p.IL) + ' mA = ' + kO((p.U - p.U2) / (Iq + p.IL)) + ' = ' + fmt((1000 * (p.U - p.U2)) / (Iq + p.IL)) + ' Ω')}`,
        'In der Praxis wählt man dann die nächsten Werte aus der Reihe E12 und rechnet nach.',
      ];
    },
  }),

  task({
    id: 'st8', karte: 'belastet', stufe: 2, familie: 'fehler', title: 'Fehler finden: Last vergessen',
    gen: () => ({ U: 12, r1: 2.2, r2: 2.2, rl: pick([2.2, 4.7]), o: [mische(5)] }),
    draw: (p) => teiler({ U: `U = ${p.U} V`, R1: kO(p.r1), R2: kO(p.r2), RL: kO(p.rl), U2: 'U2L' }),
    text: (p) => `Nico rechnet: «R1 = R2, also ist U2L = ${p.U} V : 2 = 6 V.» Die Last RL = ${kO(p.rl)} ist angeschlossen. Was ist falsch?`,
    asks: (p) => [wahl('Fehler', p.o[0], 'Er hat RL parallel zu R2 nicht berücksichtigt', [
      ['R1 und R2 sind gar nicht in Reihe', 'R1 und R2 liegen hintereinander in Reihe.'],
      ['Er hätte U2 = U · R1 : R2 rechnen müssen', 'Das ist keine Spannungsteiler-Formel.'],
      ['Nichts, 6 V stimmt', `Mit Last ist der untere Teil kleiner: R2L = ${kO(par(p.r2, p.rl))}. Darum ist U2L kleiner als 6 V.`],
    ])],
    tipps: () => ['Wo hängt die Last?', 'Parallel zu R2.', 'Parallel wird der Widerstand kleiner.'],
    loesung: (p) => {
      const r2l = par(p.r2, p.rl);
      return [`R2L = ${kO(r2l)}, ${eq(ut('U2L') + ' = 12 · ' + fmt(r2l, 3) + ' : ' + fmt(p.r1 + r2l, 3) + ' = ' + ut(fmt((12 * r2l) / (p.r1 + r2l)) + ' V'))}, nicht 6 V.`];
    },
  }),
];
