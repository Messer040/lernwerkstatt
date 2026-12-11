// Abgleich mit Rechenbuch Metall S. 140 und 267 und Fachkunde Metall S. 498–499 (P30, 11.12.2026): Aufgaben p27 und p28.
// Bezeichnungen wie RB S. 140: Gesamtstrom I, Teilströme I1, I2, Gesamtwiderstand R, Gesamtleitwert G.
// Farben im Text: Spannung blau (l), Teilstrom magenta (f), Gesamtstrom grün (m).
import { task, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { versuchsTabelle } from '../grundgroessen/bilder';
import { parallel } from './bilder';

const RB = 'nach Rechenbuch Metall, S. ';
const FK = 'nach Fachkunde Metall, S. ';
const par = (a: number, b: number) => (a * b) / (a + b);
const g3 = (x: number) => (x === 0 ? '0' : fmt(x, Math.max(0, 2 - Math.floor(Math.log10(Math.abs(x))))));
const rTxt = (r: number) => (r >= 1000 ? `${fmt(r / 1000)} kΩ` : `${g3(r)} Ω`);

/** Versuchsreihe RB S. 267, Tabelle 2: U und R1 fest, pro Zeile ein anderes R2. Gesucht in Zeile 1 I, 2 I2, 3 I1, 4 R, 5 R2. */
interface Par5 { U: number; R1: number; R2: number[] }
const FRAGE = ['I', 'I2', 'I1', 'R', 'R2'] as const;

export const AUFGABEN_RB: Task[] = sauber([
  task({
    id: 'p27', karte: 'strom', stufe: 2, familie: 'rechnen', src: RB + '267, Simulationsaufgabe 5',
    title: 'Versuchsreihe Parallelschaltung: Tabelle ergänzen',
    gen: erst<Par5>({ U: 24, R1: 20, R2: [60, 20, 500, 200, 10] }, () => ({
      U: pick([12, 24]), R1: pick([20, 30, 40]),
      R2: [pick([60, 120, 40]), pick([20, 30, 40, 60]), pick([500, 1000, 400]), pick([200, 300, 100]), pick([10, 15, 12])],
    })),
    draw: (p) => versuchsTabelle(['R2', 'R', 'I1', 'I2', 'I'], p.R2.map((r2, i) => {
      const I1 = p.U / p.R1, I2 = p.U / r2, frage = FRAGE[i];
      return [
        frage === 'R2' ? '?' : rTxt(r2), frage === 'R' ? '?' : rTxt(par(p.R1, r2)),
        frage === 'I1' ? '?' : `${g3(I1)} A`, frage === 'I2' ? '?' : `${g3(I2)} A`, frage === 'I' ? '?' : `${g3(I1 + I2)} A`,
      ];
    }), 'Versuchsreihe Parallelschaltung'),
    text: (p) => `In einer Parallelschaltung sind ${l('U = ' + p.U + ' V')} und R1 = ${p.R1} Ω fest eingestellt. Nur R2 wird verändert. In jeder Zeile fehlt ein Wert. Berechne ihn.`,
    asks: (p) => {
      const I1 = p.U / p.R1, I2 = (i: number) => p.U / p.R2[i];
      return [
        { k: 'Zeile 1: I', unit: 'A', v: I1 + I2(0) },
        { k: 'Zeile 2: I2', unit: 'A', v: I2(1) },
        { k: 'Zeile 3: I1', unit: 'A', v: I1 },
        { k: 'Zeile 4: R', unit: 'Ω', v: par(p.R1, p.R2[3]) },
        { k: 'Zeile 5: R2', unit: 'Ω', v: p.R2[4] },
      ];
    },
    fehler: (p) => [
      { ask: 3, v: p.R1 + p.R2[3], msg: 'Das wäre in Reihe. Parallel ist R kleiner als der kleinste Teilwiderstand.' },
      { ask: 4, v: p.U / (p.U / p.R1 + p.U / p.R2[4]), msg: 'Das ist der Gesamtwiderstand R. Gesucht ist R2 = U : I2.' },
      { ask: 2, v: p.U / p.R2[2], msg: 'Das ist I2. I1 = U : R1.' },
    ],
    tipps: () => ['Parallel liegt an R1 und an R2 die volle Spannung U.', 'I1 = U : R1, I2 = U : R2, I = I1 + I2.', 'R = R1 · R2 : (R1 + R2) oder R = U : I.'],
    loesung: (p) => {
      const I1 = p.U / p.R1, I2 = (i: number) => p.U / p.R2[i];
      return [
        `Für alle Zeilen: ${eq(`${f('I1')} = ${l('U')} : R1 = ${p.U} V : ${p.R1} Ω = ${f(g3(I1) + ' A')}`)}`,
        `Zeile 1: ${eq(`${m('I')} = ${f('I1')} + ${f('I2')} = ${g3(I1)} A + ${g3(I2(0))} A = ${m(g3(I1 + I2(0)) + ' A')}`)}`,
        `Zeile 2: ${eq(`${f('I2')} = ${m('I')} − ${f('I1')} = ${g3(I1 + I2(1))} A − ${g3(I1)} A = ${f(g3(I2(1)) + ' A')}`)}`,
        `Zeile 3: ${eq(`${f('I1')} = ${l('U')} : R1 = ${f(g3(I1) + ' A')}`)}. Kontrolle: ${g3(I1 + I2(2))} A − ${g3(I2(2))} A = ${g3(I1)} A.`,
        `Zeile 4: ${eq(`R = R1 · R2 : (R1 + R2) = ${p.R1} Ω · ${p.R2[3]} Ω : ${p.R1 + p.R2[3]} Ω = ${g3(par(p.R1, p.R2[3]))} Ω`)}`,
        `Zeile 5: ${eq(`R2 = ${l('U')} : ${f('I2')} = ${p.U} V : ${g3(I2(4))} A = ${fmt(p.R2[4])} Ω`)}`,
      ];
    },
  }),

  task({
    id: 'p28', karte: 'praxis', stufe: 1, familie: 'begruenden', src: FK + '498–499, Wiederholung 3 und 4',
    title: 'Warum hängen im Haus alle Geräte parallel?',
    gen: () => ({ o: ord(3, 3, 3) }),
    draw: () => parallel([{ name: 'Kühlschrank' }, { name: 'Lampe', typ: 'lampe' }, { name: 'Bohrmaschine' }], { U: 'U = 230 V', I: 'I', gross: true }),
    text: () => 'a) In einer Reihenschaltung wird die Zuleitung zu einem Verbraucher unterbrochen. Was passiert? b) Was passiert bei einer Parallelschaltung? c) Warum sind in Firmen und Haushalten fast alle Geräte parallel geschaltet?',
    asks: (p) => [
      W('a) Reihenschaltung', p.o[0], 'Kein Verbraucher bekommt mehr Strom', [
        ['Nur dieser Verbraucher bekommt keinen Strom', 'In Reihe gibt es nur einen Stromweg. Ist er unterbrochen, fliesst nirgends Strom.'],
        ['Die anderen Verbraucher bekommen mehr Strom', 'Ohne geschlossenen Stromkreis fliesst gar kein Strom.'],
      ]),
      W('b) Parallelschaltung', p.o[1], 'Nur dieser Verbraucher bekommt keinen Strom', [
        ['Kein Verbraucher bekommt mehr Strom', 'Jeder Zweig hat seinen eigenen Weg. Die anderen Zweige bleiben geschlossen.'],
        ['Die anderen Verbraucher bekommen weniger Strom', 'An den anderen Zweigen liegt weiter die volle Spannung. Ihr Strom bleibt gleich.'],
      ]),
      W('c) Grund', p.o[2], 'Jedes Gerät hat volle Spannung und läuft für sich', [
        ['Die Geräte teilen sich die Spannung gerecht auf', 'Spannung aufteilen heisst Reihenschaltung. Dann hätte kein Gerät 230 V.'],
        ['Der Gesamtstrom wird dadurch kleiner als in Reihe', 'Parallel wird der Gesamtstrom grösser. Darum braucht es eine Sicherung.'],
      ]),
    ],
    tipps: () => ['Fahre mit dem Finger den Stromweg ab. Wie viele Wege gibt es?', 'In Reihe: ein Weg. Parallel: ein Weg pro Zweig.', 'Parallel liegt an jedem Zweig die gleiche Spannung U = U1 = U2.'],
    loesung: () => [
      'a) Reihenschaltung: Der Stromkreis ist an einer Stelle offen. Der ganze Kreis ist unterbrochen, alle Verbraucher sind aus (Beispiel: alte Christbaumbeleuchtung).',
      'b) Parallelschaltung: Nur der unterbrochene Zweig ist aus. Die anderen haben weiter die volle Spannung und den gleichen Strom.',
      'c) Jedes Gerät bekommt die volle Netzspannung von 230 V und lässt sich unabhängig ein- und ausschalten.',
    ],
  }),
]);
