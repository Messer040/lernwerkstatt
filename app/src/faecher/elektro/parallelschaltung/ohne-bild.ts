// Parallelschaltung nur mit Text: Elias zeichnet den Schaltplan selbst (Paket S4, 22.12.2026). Die Lösung zeigt den Plan.
// Erster Aufruf mit festen Werten, danach Zufallswerte. Nachgerechnet in tests/elektro-skizzieren-buch.test.ts.
// Referenz für die Darstellung: K0668, K0671 (Knoten als Punkte, Teilstrompfeile in den Zweigen).
import { task, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { leitungEntlang, parallel } from './bilder';
import { parallelR } from './rechnen';

const AP = 'nach Arbeitsbuch Physik ';
const V = (x: number) => `${fmt(x)} V`;
const A = (x: number) => `${fmt(x, 3)} A`;
const mA = (x: number) => `${fmt(1000 * x)} mA`;
const om = (x: number) => `${fmt(x)} Ω`;
const sum = (a: number[]) => a.reduce((s, x) => s + x, 0);

type Ventile = { r: number[]; o: number[][] };
const ventile = (p: Ventile) => {
  const i = p.r.map((r) => 24 / r);
  return { i, a1: sum(i), a2: i[1] + i[2], a3: i[2] };
};

type Stab = { r: number[]; u: number; o: number[][] };

type Grenze = { r: number[]; u: number[] };
/** Jeder Widerstand verträgt höchstens die Spannung u[k] = R · I_max. Die kleinste davon gilt für alle. */
const grenze = (p: Grenze) => {
  const U = Math.min(...p.u), i = p.r.map((r) => U / r);
  return { U, i, k: p.u.indexOf(U), imax: p.r.map((r, n) => p.u[n] / r), I: sum(i), R: parallelR(...p.r) };
};

export const AUFGABEN_OHNE_BILD: Task[] = sauber([
  task({
    id: 'p49', karte: 'strom', stufe: 2, familie: 'kette', src: 'Kreativ · Schaltplan selbst zeichnen',
    title: 'Drei Ventile entlang einer Leitung',
    gen: erst<Ventile>({ r: [60, 80, 120], o: [[2, 0, 1]] }, () => ({ r: mischen(pick([[60, 80, 120], [40, 60, 120], [48, 80, 96], [40, 80, 160], [48, 60, 120], [30, 48, 80]])), o: ord(3) })),
    text: (p) => `An einer Montagelinie läuft eine Leitung mit zwei Adern (${l('U = 24 V')}) an drei Magnetventilen vorbei. Ventil 1 ist nach 2 m angeschlossen, Ventil 2 nach 5 m, Ventil 3 am Ende nach 9 m. Jedes Ventil liegt zwischen den beiden Adern: R1 = ${om(p.r[0])}, R2 = ${om(p.r[1])}, R3 = ${om(p.r[2])}. In der Plus-Ader sitzen drei Strommesser: A1 vor Ventil 1, A2 zwischen Ventil 1 und 2, A3 zwischen Ventil 2 und 3. Der Widerstand der Leitung ist vernachlässigbar. Zeichne den Schaltplan mit allen Teilströmen. Was zeigen a) A1, b) A2 und c) A3? d) Ventil 1 wird ausgesteckt. Was zeigt A2 jetzt?`,
    asks: (p) => {
      const { a1, a2, a3 } = ventile(p);
      return [
        { k: 'a) A1', unit: 'A', v: a1, d: 3 },
        { k: 'b) A2', unit: 'A', v: a2, d: 3 },
        { k: 'c) A3', unit: 'A', v: a3, d: 3 },
        W('d) A2 zeigt', p.o[0], 'gleich viel wie vorher', [
          ['weniger als vorher', 'Weniger zeigt nur A1. Der Strom von Ventil 1 floss nie durch A2.'],
          ['mehr als vorher', 'An Ventil 2 und 3 liegen weiter 24 V. Ihre Ströme ändern sich nicht.'],
        ]),
      ];
    },
    fehler: (p) => {
      const { i, a1, a2, a3 } = ventile(p), rs = sum(p.r);
      return [
        { ask: 0, v: i[0], msg: 'Das ist nur der Strom von Ventil 1. Durch A1 fliessen die Ströme aller drei Ventile.' },
        { ask: 0, v: 24 / rs, msg: 'Die Ventile liegen nicht in Reihe. Jedes liegt zwischen den beiden Adern, also parallel an 24 V.' },
        { ask: 1, v: 24 / rs, msg: 'Die Ventile liegen nicht in Reihe. Jedes liegt zwischen den beiden Adern, also parallel an 24 V.' },
        { ask: 2, v: 24 / rs, msg: 'Die Ventile liegen nicht in Reihe. Jedes liegt zwischen den beiden Adern, also parallel an 24 V.' },
        { ask: 1, v: a1, msg: 'Das ist der Gesamtstrom. Vor A2 ist Ventil 1 schon abgezweigt: I2 + I3.' },
        { ask: 1, v: i[1], msg: 'Hinter A2 hängt auch noch Ventil 3. A2 zeigt I2 + I3.' },
        { ask: 1, v: i[0] + i[1], msg: 'Zähle die Ventile, die hinter A2 kommen: Ventil 2 und 3.' },
        { ask: 2, v: a2, msg: 'Vor A3 ist auch Ventil 2 schon abgezweigt. Es bleibt nur I3.' },
        { ask: 2, v: a1, msg: 'Der Strom wird entlang der Leitung kleiner. Am Ende fliesst nur noch I3.' },
        { ask: 0, v: a3, msg: 'Verkehrt herum: A1 sitzt vor allen Ventilen und zeigt den grössten Strom.' },
      ];
    },
    tipps: () => [
      'Skizze: zwei waagrechte Leitungen (Plus und Minus). Die Ventile hängen wie Leitersprossen dazwischen. Die Meter-Angaben brauchst du nicht.',
      'An jedem Ventil liegen 24 V. Teilströme: I1 = 24 V : R1 und so weiter.',
      'Knotenregel an jedem Abzweig: Durch einen Strommesser fliesst alles, was hinter ihm noch angeschlossen ist.',
    ],
    loesung: (p) => {
      const { i, a1, a2, a3 } = ventile(p);
      return [
        'Schaltplan: siehe Bild. Alle Ventile liegen parallel. Nicht gebraucht: die Abstände in m.',
        `Teilströme: ${i.map((x, k) => eq(`${f(`I${k + 1}`)} = 24 V : ${om(p.r[k])} = ${f(A(x))}`)).join(', ')}`,
        `a) ${eq(`A1 = I1 + I2 + I3 = ${m(A(a1))}`)}`,
        `b) ${eq(`A2 = I2 + I3 = ${A(i[1])} + ${A(i[2])} = ${m(A(a2))}`)}`,
        `c) ${eq(`A3 = I3 = ${m(A(a3))}`)}`,
        `d) A2 bleibt bei ${A(a2)}. Nur A1 sinkt, und zwar um I1 auf ebenfalls ${A(a2)}.`,
      ];
    },
    loesungsbild: (p) => {
      const { i, a1, a2, a3 } = ventile(p);
      return leitungEntlang({ r: p.r.map(om), i: i.map(A), a: [a1, a2, a3].map(A), U: 'U = 24 V' });
    },
  }),

  task({
    id: 'p50', karte: 'ersatz', stufe: 1, familie: 'fehler', src: `${AP}136/3 (als Fehler finden)`,
    title: 'Fehler finden: Luca rechnet drei Heizstäbe',
    gen: erst<Stab>({ r: [11, 22, 33], u: 24, o: [[1, 2, 0, 3]] }, () => ({
      r: mischen(pick([[20, 30, 60], [12, 24, 8], [10, 15, 30], [12, 18, 36], [16, 24, 48], [24, 40, 60], [15, 20, 60]])),
      u: pick([12, 24, 48]), o: ord(4),
    })),
    text: (p) => {
      const g = 1 / parallelR(...p.r);
      return `In einem Spülbad heizen drei Heizstäbe. Sie sind parallel geschaltet und liegen an ${l('U = ' + p.u + ' V')}: R1 = ${om(p.r[0])}, R2 = ${om(p.r[1])}, R3 = ${om(p.r[2])}. Luca rechnet: «${p.r.map((r) => `1 : ${r}`).join(' + ')} = ${fmt(g, 4)}, also R = ${fmt(g, 4)} Ω.» Zeichne den Schaltplan mit Strom- und Spannungspfeilen. a) Was ist falsch? Berechne richtig b) den Ersatzwiderstand R und c) den Gesamtstrom ${m('I')}.`;
    },
    asks: (p) => {
      const R = parallelR(...p.r);
      return [
        W('a) Fehler', p.o[0], 'Er hat am Schluss den Kehrwert nicht gebildet', [
          ['Er hätte die drei Widerstände addieren müssen', 'Addieren gilt nur in Reihe. Parallel addiert man die Kehrwerte.'],
          ['Er hätte Produkt durch Summe rechnen müssen', '«Produkt durch Summe» gilt nur für zwei Widerstände, nicht für drei auf einmal.'],
          ['Er hat die Kehrwerte falsch zusammengezählt', 'Die Summe stimmt. Sie ist aber 1 : R und noch nicht R.'],
        ]),
        { k: 'b) R', unit: 'Ω', v: R },
        { k: 'c) I', unit: 'A', v: p.u / R, d: 3 },
      ];
    },
    fehler: (p) => {
      const R = parallelR(...p.r), s = sum(p.r);
      return [
        { ask: 1, v: 1 / R, msg: 'Das ist Lucas Wert, also 1 : R. Bilde noch den Kehrwert.' },
        { ask: 1, v: s, msg: 'So rechnet man in Reihe. Parallel ist R kleiner als der kleinste Widerstand.' },
        { ask: 1, v: (p.r[0] * p.r[1] * p.r[2]) / s, msg: '«Produkt durch Summe» gilt nur für zwei Widerstände. Bei drei: 1 : R = 1 : R1 + 1 : R2 + 1 : R3.' },
        { ask: 1, v: s / 3, msg: 'Das ist der Mittelwert. Parallel ist R immer kleiner als der kleinste Widerstand.' },
        { ask: 2, v: p.u * R, msg: 'I = U : R, nicht U · R. (Mit 1 : R darfst du malnehmen.)' },
        { ask: 2, v: p.u / s, msg: 'Du hast mit R1 + R2 + R3 gerechnet. Das gilt nur in Reihe.' },
        ...p.r.map((r, k) => ({ ask: 2, v: p.u / r, msg: `Das ist nur der Teilstrom I${k + 1}. Gesucht ist der Strom in der Zuleitung.` })),
      ];
    },
    tipps: (p) => [
      'Skizze: drei Zweige übereinander zwischen zwei Knoten. An jedem Zweig liegt U.',
      `Schätze zuerst: R ist kleiner als ${om(Math.min(...p.r))}, aber grösser als ein Drittel davon. Passt Lucas Wert?`,
      'Die Summe der Kehrwerte ist 1 : R. Also R = 1 : (Summe). Danach I = U : R.',
    ],
    loesung: (p) => {
      const R = parallelR(...p.r);
      return [
        `a) Luca hat 1 : R berechnet, nicht R. Zu ${fmt(1 / R, 4)} gehört die Einheit 1/Ω. Schaltplan: siehe Bild.`,
        `b) ${eq(`1 : R = ${p.r.map((r) => `1 : ${om(r)}`).join(' + ')} = ${fmt(1 / R, 4)} 1/Ω`)} → ${eq(`R = 1 : ${fmt(1 / R, 4)} = ${om(R)}`)}`,
        `c) ${eq(`${m('I')} = ${l('U')} : R = ${p.u} V : ${om(R)} = ${m(A(p.u / R))}`)}`,
        `Kontrolle: ${eq(`I1 + I2 + I3 = ${p.r.map((r) => A(p.u / r)).join(' + ')} = ${A(p.u / R)}`)}. Mit Lucas Wert wären es ${fmt(p.u * R)} A, das kann nicht sein.`,
      ];
    },
    loesungsbild: (p) => parallel(p.r.map((r, k) => ({ name: `R${k + 1}`, wert: om(r), i: `I${k + 1} = ${A(p.u / r)}`, typ: 'heiz' as const })), { U: `U = ${p.u} V`, I: 'I', gross: true, titel: 'Schaltplan zur Aufgabe' }),
  }),

  task({
    id: 'p51', karte: 'strom', stufe: 3, familie: 'umgekehrt', src: `${AP}138/24 (Höchststrom statt Leistung)`,
    title: 'Wie viel Spannung ist erlaubt?',
    gen: erst<Grenze>({ r: [20, 30, 50], u: [12, 9, 15] }, () => ({
      r: mischen(pick([[20, 30, 50], [20, 30, 60], [10, 20, 40], [20, 40, 50], [30, 50, 60], [25, 50, 100]])),
      u: mischen(pick([[6, 9, 12], [9, 12, 15], [6, 12, 15], [12, 15, 18]])),
    })),
    text: (p) => {
      const { imax } = grenze(p);
      return `Drei Widerstände sind parallel geschaltet. Jeder verträgt nur einen bestimmten Strom, sonst wird er zu heiss: R1 = ${om(p.r[0])} höchstens ${f(mA(imax[0]))}, R2 = ${om(p.r[1])} höchstens ${f(mA(imax[1]))}, R3 = ${om(p.r[2])} höchstens ${f(mA(imax[2]))}. Zeichne den Schaltplan mit allen Teilströmen und der Spannung. a) Welche Spannung ${l('U')} darfst du höchstens anlegen, damit kein Widerstand überlastet wird? Berechne für diese Spannung b) die drei Teilströme, c) den Gesamtstrom ${m('I')} und d) den Ersatzwiderstand R.`;
    },
    asks: (p) => {
      const { U, i, I, R } = grenze(p);
      return [
        { k: 'a) U höchstens', unit: 'V', v: U },
        ...i.map((x, k) => ({ k: `b) I${k + 1}`, unit: 'mA', v: 1000 * x })),
        { k: 'c) I', unit: 'mA', v: 1000 * I },
        { k: 'd) R', unit: 'Ω', v: R },
      ];
    },
    fehler: (p) => {
      const { U, k, i, imax, I, R } = grenze(p);
      return [
        ...p.u.map((u, n) => ({ ask: 0, v: u, msg: `Bis ${V(u)} hält zwar R${n + 1}. An R${k + 1} liegt aber die gleiche Spannung, und dort fliesst dann zu viel.` })).filter((_, n) => n !== k),
        { ask: 0, v: sum(p.u), msg: 'Die Spannungen darf man nicht addieren. Parallel liegt an allen dieselbe Spannung.' },
        { ask: 0, v: sum(imax) * R, msg: 'Der Strom verteilt sich nicht so, dass jeder genau seinen Höchststrom bekommt. Rechne R · I_max für jeden Zweig einzeln.' },
        ...i.map((_, n) => ({ ask: 1 + n, v: 1000 * imax[n], msg: `Das ist der erlaubte Höchststrom. Bei ${V(U)} fliesst weniger: I${n + 1} = U : R${n + 1}.` })).filter((_, n) => n !== k),
        ...i.map((_, n) => ({ ask: 1 + n, v: i[n], msg: 'V : Ω gibt A. In mA noch mal 1000.' })),
        { ask: 4, v: 1000 * sum(imax), msg: 'Du hast die Höchstströme addiert. Es fliessen aber nur die Teilströme aus b).' },
        { ask: 4, v: I, msg: 'Das ist der Wert in A. Gefragt sind mA.' },
        { ask: 5, v: sum(p.r), msg: 'So rechnet man in Reihe. Parallel: R = U : I oder über die Kehrwerte.' },
        { ask: 5, v: 1 / R, msg: 'Das ist 1 : R. Bilde noch den Kehrwert.' },
        { ask: 5, v: U / sum(imax), msg: 'Rechne mit dem Gesamtstrom aus c), nicht mit der Summe der Höchstströme.' },
      ];
    },
    tipps: () => [
      'Skizze: drei Zweige zwischen zwei Knoten. Überall liegt dieselbe Spannung U.',
      'Rechne für jeden Widerstand einzeln: Bei welcher Spannung ist sein Höchststrom erreicht? U = R · I_max.',
      'Die kleinste dieser drei Spannungen gilt für alle. Danach I1 = U : R1 und so weiter, dann die Knotenregel.',
    ],
    loesung: (p) => {
      const { U, k, i, imax, I, R } = grenze(p);
      return [
        'Schaltplan: siehe Bild. An allen drei Widerständen liegt dieselbe Spannung.',
        `a) Grenze pro Zweig (U = R · I_max): ${p.r.map((r, n) => eq(`R${n + 1}: ${om(r)} · ${A(imax[n])} = ${V(p.u[n])}`)).join(', ')}. Die kleinste gilt: ${eq(`${l('U')} = ${l(V(U))}`)}. R${k + 1} ist dann voll ausgelastet.`,
        `b) ${i.map((x, n) => eq(`${f(`I${n + 1}`)} = ${V(U)} : ${om(p.r[n])} = ${f(mA(x))}`)).join(', ')}`,
        `c) ${eq(`${m('I')} = I1 + I2 + I3 = ${m(mA(I))}`)}`,
        `d) ${eq(`R = ${l('U')} : ${m('I')} = ${V(U)} : ${A(I)} = ${om(R)}`)}`,
      ];
    },
    loesungsbild: (p) => {
      const { U, i } = grenze(p);
      return parallel(p.r.map((r, k) => ({ name: `R${k + 1}`, wert: om(r), i: `I${k + 1} = ${mA(i[k])}` })), { U: `U = ${V(U)}`, I: 'I', gross: true, titel: 'Schaltplan zur Aufgabe' });
    },
  }),
]);
