// Probetest «Parallelschaltung» im Stil der Arbeitsblätter ABE 1/14a und 1/14b (Unterricht 16.12.2026)
// und des Elektro-Rechenbuchs 3.7.3. Eigene Worte, eigene Werte.
// Punkte im Aufgabentitel, total 30 P (4 + 3 + 2 + 4 + 3 + 2 + 3 + 3 + 4 + 2). Pro Teilfrage 1 Punkt.
import { task, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { ord, RF, sauber, W } from '../../maschinen/hilfe';
import { knoten, parallel } from './bilder';
import { bezug, zweiQuellen } from './bilder-abe';
import { anwAsks, anwLoesung, anwMix, FEHLT, knBild, knFalsch, knFormel, knRechnung, knWahl, REGEL_FALSCH, REGEL_OK, richtung } from './aufgaben-blatt';
import { fehltR, parallelR, st } from './rechnen';

const SRC = 'Probetest Parallelschaltung (Stil Arbeitsblatt ABE 1/14)';
type A3 = [string, boolean, string][];

const EIGENSCHAFTEN: A3 = [
  ['An allen Widerständen liegt dieselbe Spannung.', true, 'Alle Zweige liegen direkt an der Quelle: U = U1 = U2 = U3.'],
  ['Der Gesamtstrom ist die Summe der Teilströme.', true, 'Knotenpunktregel: I = I1 + I2 + I3.'],
  ['Der Ersatzwiderstand ist kleiner als der kleinste Teilwiderstand.', true, 'Jeder Zweig ist ein zusätzlicher Weg für den Strom.'],
  ['Durch den kleinsten Widerstand fliesst der grösste Strom.', true, 'Bei gleicher Spannung ist der Strom umgekehrt proportional zum Widerstand.'],
  ['Die Leitwerte der Zweige darf man addieren.', true, 'G = G1 + G2 + G3. Danach R = 1 : G.'],
  ['Durch alle Widerstände fliesst derselbe Strom.', false, 'Das gilt in Reihe. Parallel ist die Spannung gleich.'],
  ['Der Ersatzwiderstand ist die Summe der Teilwiderstände.', false, 'Das gilt in Reihe. Parallel addiert man die Kehrwerte.'],
  ['Am grössten Widerstand liegt die grösste Spannung.', false, 'Das gilt in Reihe. Parallel ist die Spannung überall gleich.'],
  ['Der Strom ist proportional zum Widerstand.', false, 'Umgekehrt proportional: doppelter Widerstand, halber Strom.'],
  ['Fällt ein Verbraucher aus, sind auch alle anderen ohne Strom.', false, 'Jeder Zweig hat seinen eigenen Stromweg. Die anderen laufen weiter.'],
];
/** Vier Aussagen, mindestens eine richtige und eine falsche. */
const vier = () => {
  const a = pick([0, 1, 2, 3, 4]), b = pick([5, 6, 7, 8, 9]);
  return mischen([a, b, ...mischen([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== a && x !== b)).slice(0, 2)]);
};
const E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82];

export const KLAUSUR: Task[] = sauber([
  task({
    id: 'pt1', karte: 'klausur', stufe: 1, familie: 'bild', src: SRC,
    title: 'Probetest 1: Bezugspfeile eintragen (4 P)',
    gen: () => ({ oben: pick([true, false]), k: pick([1, 2, 3]) }),
    draw: (p) => bezug(p.oben, FEHLT, 'Drei Widerstände parallel, Pfeilspitzen fehlen'),
    loesungsbild: (p) => bezug(p.oben),
    text: (p) => `Drei Widerstände liegen parallel an einer Spannungsquelle. Bei den Bezugspfeilen fehlen die Spitzen. Wohin zeigen a) ${m('I')}, b) ${f('I' + p.k)}, c) ${l('U')} und d) ${l('U' + p.k)}?`,
    asks: (p) => [
      richtung('a) Gesamtstrom I', ['nach rechts', 'nach links'], p.oben, 'Ausserhalb der Quelle fliesst der Strom vom Pluspol zum Minuspol.'),
      richtung(`b) Teilstrom I${p.k}`, ['nach unten', 'nach oben'], p.oben, 'Im Widerstand fliesst der Strom von der Plus-Leitung zur Minus-Leitung.'),
      richtung('c) Spannung U', ['nach unten', 'nach oben'], p.oben, 'Der Spannungspfeil zeigt vom Pluspol zum Minuspol.'),
      richtung(`d) Spannung U${p.k}`, ['nach unten', 'nach oben'], p.oben, `U${p.k} liegt parallel zur Quelle und zeigt gleich wie U.`),
    ],
    tipps: () => ['Suche zuerst den Pluspol: der lange Strich der Quelle.', 'Alle Pfeile zeigen aussen herum von plus nach minus.'],
    loesung: (p) => [
      `Der Pluspol liegt ${p.oben ? 'oben' : 'unten'}.`,
      `a) I zeigt nach ${p.oben ? 'rechts, weg vom Pluspol' : 'links, zurück zum Minuspol'}.`,
      `b) bis d) Teilstrom und Spannungen zeigen nach ${p.oben ? 'unten' : 'oben'}, von plus nach minus.`,
    ],
  }),

  task({
    id: 'pt2', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Probetest 2: Formeln angeben (3 P)',
    gen: () => ({ o: ord(3, 3, 3) }),
    draw: () => parallel([{ name: 'R1', i: 'I1' }, { name: 'R2', i: 'I2' }], { U: 'U', I: 'I' }),
    text: () => 'Zwei Widerstände liegen parallel an U. Wähle die Formel a) für den Gesamtstrom, b) für das Verhältnis der Teilströme und c) für den Ersatzwiderstand von zwei Widerständen.',
    asks: (p) => [
      W('a) Gesamtstrom', p.o[0], 'I = I1 + I2', [
        ['I = I1 − I2', 'Beide Teilströme fliessen vom Knoten weg. Sie ergeben zusammen I.'],
        ['I = I1 = I2', 'Überall derselbe Strom: Das gilt in der Reihenschaltung.'],
      ]),
      W('b) Verhältnis', p.o[1], 'I1 : I2 = R2 : R1', [
        ['I1 : I2 = R1 : R2', 'So bekäme der grosse Widerstand den grossen Strom.'],
        ['I1 : R1 = I2 : R2', 'Gleich sind die Produkte: I1 · R1 = I2 · R2 = U.'],
      ]),
      W('c) Ersatzwiderstand', p.o[2], 'R = R1 · R2 : (R1 + R2)', [
        ['R = (R1 + R2) : (R1 · R2)', 'Das ist der Kehrwert, also der Leitwert. Produkt durch Summe, nicht umgekehrt.'],
        ['R = R1 · R2 : (R1 − R2)', 'Im Nenner steht die Summe. Bei gleichen Widerständen gäbe es sonst eine Teilung durch null.'],
      ]),
    ],
    tipps: () => ['Die Einheit hilft: Rechts muss bei c) Ω herauskommen.', 'An beiden Widerständen liegt dieselbe Spannung: I1 · R1 = I2 · R2.'],
    loesung: () => [`a) ${eq('I = I1 + I2')}`, `b) ${eq('I1 : I2 = R2 : R1')}`, `c) ${eq('R = R1 · R2 : (R1 + R2)')}, «Produkt durch Summe».`],
  }),

  task({
    id: 'pt3', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Probetest 3: Technische Anwendungen (2 P)',
    gen: () => ({ idx: anwMix(2) }),
    draw: () => parallel([{ name: 'Verbraucher 1' }, { name: 'Verbraucher 2' }], { U: 'U', I: 'I' }),
    text: () => 'Das Bild zeigt eine Parallelschaltung. Welche der folgenden Anwendungen ist auch so geschaltet?',
    asks: (p) => anwAsks(p.idx),
    tipps: () => ['Parallel: volle Spannung für jedes Teil, jedes läuft allein.', 'In Reihe: Durch beide Teile muss derselbe Strom fliessen.'],
    loesung: (p) => anwLoesung(p.idx),
  }),

  task({
    id: 'pt4', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Probetest 4: Eigenschaften, richtig oder falsch (4 P)',
    gen: () => ({ idx: vier() }),
    draw: () => parallel([{ name: 'R1' }, { name: 'R2' }, { name: 'R3' }], { U: 'U', I: 'I' }),
    text: () => 'Für die Parallelschaltung von Widerständen: Welche Aussagen sind richtig?',
    asks: (p) => p.idx.map((i, n) => RF(`${'abcd'[n]}) ${EIGENSCHAFTEN[i][0]}`, EIGENSCHAFTEN[i][1], EIGENSCHAFTEN[i][2])),
    tipps: () => ['Parallel: gleiche Spannung, geteilter Strom.', 'Prüfe jede Aussage mit zwei Zahlen, zum Beispiel 10 Ω und 20 Ω an 20 V.'],
    loesung: (p) => p.idx.map((i, n) => `${'abcd'[n]}) ${EIGENSCHAFTEN[i][1] ? 'Richtig' : 'Falsch'}. ${EIGENSCHAFTEN[i][2]}`),
  }),

  task({
    id: 'pt5', karte: 'klausur', stufe: 1, familie: 'waswaere', src: SRC,
    title: 'Probetest 5: Ein Widerstand kommt dazu oder fällt weg (3 P)',
    gen: () => ({ dazu: pick([true, false]), o: ord(3, 3, 3) }),
    draw: (p) => parallel([{ name: 'R1' }, { name: 'R2' }, { name: p.dazu ? 'R3 (neu)' : 'R3 (weg)' }], { U: 'U', I: 'I' }),
    text: (p) => `Zwei Widerstände R1 und R2 liegen parallel an einer festen Spannung. ${p.dazu ? 'Ein dritter Widerstand R3 wird parallel dazugeschaltet' : 'Bisher war noch R3 parallel dabei. R3 wird jetzt abgeschaltet'}. Wie verhalten sich a) die Stromstärke in der Zuleitung, b) die Spannung an R1 und R2 und c) der Gesamtwiderstand?`,
    asks: (p) => {
      const zu: [string, string] = ['nimmt zu', p.dazu ? 'Ein zusätzlicher Weg für den Strom macht den Widerstand kleiner.' : 'Ein Verbraucher weniger heisst weniger Strom.'];
      const ab: [string, string] = ['nimmt ab', p.dazu ? 'Der neue Zweig zieht zusätzlich Strom.' : 'Ein Stromweg fällt weg. Der Widerstand wird grösser.'];
      const gl: [string, string] = ['bleibt gleich', 'Die Spannung bleibt, aber die Anzahl der Stromwege ändert sich. Damit ändern sich I und R.'];
      return [
        W('a) Stromstärke', p.o[0], p.dazu ? 'nimmt zu' : 'nimmt ab', [p.dazu ? ab : zu, gl]),
        W('b) Spannung', p.o[1], 'bleibt gleich', [['nimmt zu', 'Die Quelle hält die Spannung fest.'], ['nimmt ab', 'Die Quelle hält die Spannung fest. Sie teilt sich nur in Reihe auf.']]),
        W('c) Gesamtwiderstand', p.o[2], p.dazu ? 'nimmt ab' : 'nimmt zu', [p.dazu ? zu : ab, gl]),
      ];
    },
    tipps: () => ['An jedem Zweig liegt die volle Spannung, egal wie viele Zweige es sind.', 'R = U : I. Was macht R, wenn sich I ändert?'],
    loesung: (p) => [
      `a) Der Strom in der Zuleitung nimmt ${p.dazu ? 'zu' : 'ab'}: Es ist ein Teilstrom ${p.dazu ? 'mehr' : 'weniger'}.`,
      'b) Die Spannung an den Widerständen bleibt gleich.',
      `c) Der Gesamtwiderstand nimmt ${p.dazu ? 'ab' : 'zu'}, weil bei gleicher Spannung ${p.dazu ? 'mehr' : 'weniger'} Strom fliesst.`,
    ],
  }),

  task({
    id: 'pt6', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Probetest 6: Knotenpunktregel (2 P)',
    gen: () => ({ o: ord(3, 3) }),
    draw: () => knoten([{ name: 'I1', rein: true }, { name: 'I2', rein: false }, { name: 'I3', rein: false }], 'Knotenpunkt'),
    text: () => 'a) Was sagt die Knotenpunktregel (1. Kirchhoffsche Regel)? b) Wie heisst die allgemeine Formel?',
    asks: (p) => [
      W('a) Regel', p.o[0], REGEL_OK, REGEL_FALSCH),
      W('b) Formel', p.o[1], 'ΣI_zu = ΣI_ab', [
        ['ΣI_zu + ΣI_ab = I', 'Die beiden Summen sind gleich gross. Man zählt sie nicht zusammen.'],
        ['ΣR_zu = ΣR_ab', 'Die Regel gilt für Ströme, nicht für Widerstände.'],
      ]),
    ],
    tipps: () => ['Am Knoten geht kein Strom verloren und es kommt keiner dazu.', 'Σ heisst Summe.'],
    loesung: () => ['a) Die zufliessenden Ströme zusammen sind gleich gross wie die abfliessenden zusammen. Mit Vorzeichen gerechnet ist die Summe null (ΣI = 0).', `b) ${eq('ΣI_zu = ΣI_ab')}`],
  }),

  task({
    id: 'pt7', karte: 'klausur', stufe: 2, familie: 'bild', src: SRC,
    title: 'Probetest 7: Stromverzweigungspunkt (3 P)',
    gen: () => ({ ...knWahl(), o: ord(3) }),
    draw: (p) => knBild(p),
    text: () => 'a) Fliesst I5 zum Knoten hin oder vom Knoten weg? b) Welche Formel passt zum Bild? c) Berechne I5.',
    asks: (p) => [
      richtung('a) I5 fliesst', ['zum Knoten hin', 'vom Knoten weg'], p.rein[4], 'Schau auf die Pfeilspitze von I5: Zeigt sie zum Punkt oder weg davon?'),
      W('b) Formel', p.o[0], knFormel(p), knFalsch(p)),
      { k: 'c) I5', unit: 'A', v: p.i[4] },
    ],
    fehler: (p) => [{ ask: 2, v: p.i[0] + p.i[1] + p.i[2] + p.i[3], msg: 'Du hast alle Ströme addiert. Trenne zuerst zufliessend und abfliessend.' }],
    tipps: () => ['Links vom Gleichheitszeichen: alle Pfeile zum Knoten. Rechts: alle weg vom Knoten.', 'Stelle nach I5 um.'],
    loesung: (p) => [`a) I5 fliesst ${p.rein[4] ? 'zum Knoten hin' : 'vom Knoten weg'}.`, `b) ${eq(knFormel(p))}`, `c) ${eq(knRechnung(p))}`],
  }),

  task({
    id: 'pt8', karte: 'klausur', stufe: 2, familie: 'kette', src: SRC,
    title: 'Probetest 8: Gleichstrommotor an zwei Quellen (3 P)',
    gen: () => ({ oben: pick([true, false]), i: pick([35, 40, 55, 70, 75]), o: ord(3) }),
    draw: (p) => zweiQuellen(p.oben, false, { i1: `${p.i} A`, i2: `${p.i} A`, im: 'I = ?' }),
    loesungsbild: (p) => zweiQuellen(p.oben, true, { i1: `${p.i} A`, i2: `${p.i} A`, im: `${2 * p.i} A` }),
    text: (p) => `Zwei gleiche Spannungsquellen speisen parallel einen Gleichstrommotor. Jede liefert ${f(p.i + ' A')}. a) An welche Leitung kommt die Klemme A der zweiten Quelle? b) Wie gross ist der Motorstrom? c) Warum schaltet man die Quellen parallel?`,
    asks: (p) => [
      richtung('a) Klemme A an die', ['obere Leitung', 'untere Leitung'], p.oben, 'Parallel heisst: plus an plus und minus an minus. Die obere Leitung ist plus.'),
      { k: 'b) Motorstrom', unit: 'A', v: 2 * p.i },
      W('c) Grund', p.o[0], 'damit sie einen grösseren Strom liefern', [
        ['damit sie eine grössere Spannung liefern', 'Mehr Spannung gibt die Reihenschaltung der Quellen. Parallel bleibt U gleich.'],
        ['damit der Motor einen kleineren Strom braucht', 'Der Strombedarf hängt vom Motor ab, nicht von der Anzahl Quellen.'],
      ]),
    ],
    fehler: (p) => [{ ask: 1, v: p.i, msg: 'Das liefert eine Quelle allein. Im Knoten addieren sich beide Ströme.' }, { ask: 1, v: p.i / 2, msg: 'Nicht teilen, sondern addieren: Beide Ströme fliessen zum Motor.' }],
    tipps: () => ['Langer Strich = Pluspol.', 'Knotenpunktregel: Motorstrom = Summe der Quellenströme.'],
    loesung: (p) => [
      `a) Plus liegt bei der zweiten Quelle ${p.oben ? 'oben (A). A kommt an die obere Leitung' : 'unten (B). Also kommt A an die untere Leitung'}.`,
      `Formel ohne Zahlen: ${eq('I = I1 + I2')}`,
      `b) ${eq(`${m('I')} = ${p.i} A + ${p.i} A = ${m(2 * p.i + ' A')}`)}`,
      'c) Parallel addieren sich die Ströme der Quellen, die Spannung bleibt gleich. So kann die Anlage grosse Ströme liefern.',
    ],
  }),

  task({
    id: 'pt9', karte: 'klausur', stufe: 2, familie: 'rechnen', src: SRC,
    title: 'Probetest 9: Ersatzwiderstand, Gesamtstrom, Teilströme (4 P)',
    gen: () => { const i = pick([0, 1, 2, 3, 4, 5, 6, 7]), j = i + pick([2, 3, 4]); return { r1: E12[i], r2: E12[j], u: pick([12, 24, 36, 48]) }; },
    draw: (p) => parallel([{ name: 'R1', wert: `${p.r1} Ω`, i: 'I1 = ?' }, { name: 'R2', wert: `${p.r2} Ω`, i: 'I2 = ?' }], { U: `U = ${p.u} V`, I: 'I = ?' }),
    text: (p) => `R1 = ${p.r1} Ω und R2 = ${p.r2} Ω liegen parallel an ${l(p.u + ' V')}. Berechne a) den Ersatzwiderstand, b) den Gesamtstrom und c) die beiden Teilströme.`,
    asks: (p) => {
      const R = parallelR(p.r1, p.r2), d = (x: number) => Math.max(2, st(x));
      return [
        { k: 'a) R', unit: 'Ω', v: R },
        { k: 'b) I', unit: 'A', v: p.u / R, d: d(p.u / R) },
        { k: 'c) I1', unit: 'A', v: p.u / p.r1, d: d(p.u / p.r1) },
        { k: 'c) I2', unit: 'A', v: p.u / p.r2, d: d(p.u / p.r2) },
      ];
    },
    fehler: (p) => [
      { ask: 0, v: p.r1 + p.r2, msg: 'Addieren gilt in Reihe. Parallel: Produkt durch Summe.' },
      { ask: 1, v: p.u / (p.r1 + p.r2), msg: 'Du hast mit R1 + R2 gerechnet. Nimm den Ersatzwiderstand aus a).' },
      { ask: 2, v: p.u / p.r2, msg: 'Das ist I2. Durch den kleineren Widerstand fliesst mehr Strom.' },
    ],
    tipps: () => ['R = R1 · R2 : (R1 + R2).', 'An beiden Widerständen liegt die volle Spannung. Probe: I1 + I2 = I.'],
    loesung: (p) => {
      const R = parallelR(p.r1, p.r2), i1 = p.u / p.r1, i2 = p.u / p.r2;
      return [
        `Formel ohne Zahlen: ${eq('R = R1 · R2 : (R1 + R2)')}, ${eq('I = U : R')}, ${eq('I1 = U : R1')}`,
        `a) ${eq(`R = ${p.r1} Ω · ${p.r2} Ω : (${p.r1} Ω + ${p.r2} Ω) = ${fmt(R)} Ω`)}`,
        `b) ${eq(`${m('I')} = ${p.u} V : ${fmt(R)} Ω = ${m(fmt(i1 + i2, 3) + ' A')}`)}`,
        `c) ${eq(`${f('I1')} = ${p.u} V : ${p.r1} Ω = ${f(fmt(i1, 3) + ' A')}`)}, ${eq(`${f('I2')} = ${p.u} V : ${p.r2} Ω = ${f(fmt(i2, 3) + ' A')}`)}`,
        `Probe: ${eq(`${fmt(i1, 3)} A + ${fmt(i2, 3)} A = ${fmt(i1 + i2, 3)} A`)}`,
      ];
    },
  }),

  task({
    id: 'pt10', karte: 'klausur', stufe: 3, familie: 'umgekehrt', src: SRC,
    title: 'Probetest 10: Welcher Widerstand fehlt? (2 P)',
    gen: () => { const [R1, R, u] = pick([[60, 20, 12], [30, 12, 24], [40, 24, 48], [90, 30, 45], [45, 20, 36], [120, 40, 24]]); return { R1, R, u }; },
    draw: (p) => parallel([{ name: 'R1', wert: `${p.R1} Ω` }, { name: 'R2', wert: '? Ω', i: 'I2 = ?' }], { U: `U = ${p.u} V`, I: 'I', titel: `Ersatzwiderstand ${p.R} Ω` }),
    text: (p) => `Zu R1 = ${p.R1} Ω schaltest du einen zweiten Widerstand parallel. Der Ersatzwiderstand soll R = ${p.R} Ω werden. Die Schaltung liegt an ${l(p.u + ' V')}. a) Wie gross muss R2 sein? b) Welcher Strom fliesst durch R2?`,
    asks: (p) => { const r2 = fehltR(p.R, p.R1); return [{ k: 'a) R2', unit: 'Ω', v: r2 }, { k: 'b) I2', unit: 'A', v: p.u / r2, d: Math.max(2, st(p.u / r2)) }]; },
    fehler: (p) => [
      { ask: 0, v: p.R1 - p.R, msg: 'Abziehen gilt nur in Reihe. Parallel: 1 : R2 = 1 : R − 1 : R1.' },
      { ask: 0, v: (p.R1 * p.R) / (p.R1 + p.R), msg: 'Im Nenner gehört R1 − R, nicht R1 + R.' },
      { ask: 1, v: p.u / p.R, msg: 'Das ist der Gesamtstrom. Durch R2 fliesst nur ein Teil davon.' },
    ],
    tipps: () => ['1 : R2 = 1 : R − 1 : R1.', 'An R2 liegt die volle Spannung: I2 = U : R2.'],
    loesung: (p) => {
      const r2 = fehltR(p.R, p.R1);
      return [
        `Formel ohne Zahlen: ${eq('R2 = R · R1 : (R1 − R)')}, ${eq('I2 = U : R2')}`,
        `a) ${eq(`R2 = ${p.R} Ω · ${p.R1} Ω : (${p.R1} Ω − ${p.R} Ω) = ${fmt(r2)} Ω`)}`,
        `b) ${eq(`${f('I2')} = ${p.u} V : ${fmt(r2)} Ω = ${f(fmt(p.u / r2, 3) + ' A')}`)}`,
      ];
    },
  }),
]);
