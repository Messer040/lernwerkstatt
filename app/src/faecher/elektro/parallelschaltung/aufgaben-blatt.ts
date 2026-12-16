// Arbeitsblatt ABE 1/14a und 1/14b, Unterricht 16.12.2026: Teile, die p29 bis p33 noch nicht abdecken (p34 bis p40).
// Eigene Werte und eigene Bilder. Originale privat: unterlagen/bilder/2026-12-16-parallelschaltung/abe-1-14*.
// Formelzeichen und Regeln nach Elektro-Rechenbuch 3.7.3.
import { task, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { knoten, parallel } from './bilder';
import { bezug, zweiQuellen, type Pfeile } from './bilder-abe';
import { parallelR } from './rechnen';

const ABE = 'nach Arbeitsblatt ABE 1/14';

/** Frage mit zwei Möglichkeiten in fester Reihenfolge. */
export const richtung = (k: string, ab: [string, string], erste: boolean, why: string) =>
  ({ kind: 'choice' as const, k, opts: [...ab], a: erste ? 0 : 1, why: erste ? [undefined, why] : [why, undefined] });

export const FEHLT: Pfeile = { I: '?', I1: '?', I2: '?', I3: '?', U: '?', U1: '?', U2: '?', U3: '?' };
const PFEILNAMEN = ['I', 'I1', 'I2', 'I3', 'U', 'U1', 'U2', 'U3'];

/** Anwendungen: true = parallel, false = in Reihe. Die ersten vier sind parallel. */
export const ANWENDUNG: [string, boolean, string][] = [
  ['Geräte an den Steckdosen einer Wohnung', true, 'Jedes Gerät braucht die volle Netzspannung und soll allein laufen können.'],
  ['Maschinen in der Werkstatt am Netz', true, 'Verbraucher im Energieversorgungsnetz hängen parallel. Jede Maschine läuft für sich.'],
  ['linker und rechter Scheinwerfer am Auto', true, 'Beide brauchen die volle Batteriespannung. Fällt einer aus, leuchtet der andere weiter.'],
  ['mehrere Lampen in einem Raum an 230 V', true, 'Jede Lampe ist für 230 V gebaut und braucht die volle Spannung.'],
  ['Leuchtdiode und ihr Vorwiderstand', false, 'Der Vorwiderstand übernimmt einen Teil der Spannung. Das geht nur in Reihe.'],
  ['Sicherung und das geschützte Gerät', false, 'Durch die Sicherung muss der ganze Strom des Geräts fliessen. Darum liegt sie in Reihe.'],
  ['Schalter und die geschaltete Lampe', false, 'Der Schalter muss den Stromweg der Lampe unterbrechen. Darum liegt er in Reihe.'],
  ['Strommesser und der gemessene Motor', false, 'Durch den Strommesser muss derselbe Strom fliessen wie durch den Motor.'],
];
export const anwAsks = (idx: number[]) => idx.map((i, n) => richtung(`${'abcd'[n]}) ${ANWENDUNG[i][0]}`, ['parallel', 'in Reihe'], ANWENDUNG[i][1], ANWENDUNG[i][2]));
export const anwLoesung = (idx: number[]) => idx.map((i) => `${ANWENDUNG[i][0]}: ${ANWENDUNG[i][1] ? 'parallel' : 'in Reihe'}. ${ANWENDUNG[i][2]}`);
/** n Anwendungen, gemischt, mindestens eine von jeder Art. */
export const anwMix = (n: number) => {
  const a = pick([0, 1, 2, 3]), b = pick([4, 5, 6, 7]);
  return mischen([a, b, ...mischen([0, 1, 2, 3, 4, 5, 6, 7].filter((x) => x !== a && x !== b)).slice(0, n - 2)]);
};

/** Knoten mit fünf Strömen in A. rein = welche Ströme zufliessen. I5 ist gesucht. */
export interface Kn { rein: boolean[]; i: number[] }
const KN: Kn[] = [
  { rein: [true, true, false, false, false], i: [6, 3, 2, 4, 3] },
  { rein: [true, false, true, false, false], i: [5, 1.5, 4, 3.5, 4] },
  { rein: [true, false, false, true, false], i: [7, 2, 4, 1.5, 2.5] },
  { rein: [false, true, true, true, false], i: [5, 2, 3, 2.5, 2.5] },
  { rein: [true, true, false, true, false], i: [2, 3.5, 4, 1.5, 3] },
  { rein: [false, true, false, true, true], i: [4, 3, 6, 2, 5] },
];
export const knWahl = (): Kn => pick(KN);
const seite = (p: Kn, r: boolean) => p.rein.map((x, k) => (x === r ? `I${k + 1}` : '')).filter(Boolean).join(' + ');
export const knFormel = (p: Kn) => `${seite(p, true)} = ${seite(p, false)}`;
/** Zwei falsche Formeln: je ein Strom steht auf der falschen Seite. */
export const knFalsch = (p: Kn): [string, string][] => [1, 3].map((k) => {
  const q = { ...p, rein: p.rein.map((x, j) => (j === k ? !x : x)) };
  return [knFormel(q), `I${k + 1} steht auf der falschen Seite. Sein Pfeil zeigt ${p.rein[k] ? 'zum Knoten hin, er fliesst zu' : 'vom Knoten weg, er fliesst ab'}.`] as [string, string];
});
export const knBild = (p: Kn) => knoten(p.i.map((x, k) => ({ name: k === 4 ? 'I5 = ?' : `I${k + 1} = ${fmt(x)} A`, rein: p.rein[k] })), 'Stromverzweigungspunkt');
/** Rechnung für I5: die andere Seite minus die Ströme auf derselben Seite. */
export const knRechnung = (p: Kn) => {
  const gleich = (k: number) => p.rein[k] === p.rein[4];
  const t = [0, 1, 2, 3].sort((a, b) => Number(gleich(a)) - Number(gleich(b)));
  const teil = (w: (k: number) => string) => t.map((k, n) => (n === 0 ? '' : gleich(k) ? ' − ' : ' + ') + w(k)).join('');
  return `I5 = ${teil((k) => `I${k + 1}`)} = ${teil((k) => `${fmt(p.i[k])} A`)} = ${f(`${fmt(p.i[4])} A`)}`;
};

export const REGEL_OK = 'In jedem Knoten fliesst gleich viel Strom zu wie ab';
export const REGEL_FALSCH: [string, string][] = [
  ['In jedem Knoten fliesst etwas mehr Strom zu als ab', 'Im Knoten geht kein Strom verloren. Es fliesst genau gleich viel zu wie ab.'],
  ['In jeder Masche ist die Summe der Spannungen null', 'Das stimmt, ist aber die 2. Kirchhoffsche Regel (Maschenregel).'],
];

export const AUFGABEN_BLATT: Task[] = sauber([
  task({
    id: 'p34', karte: 'strom', stufe: 1, familie: 'bild', src: ABE + 'a, Aufgabe 1a',
    title: 'Bezugspfeile einzeichnen: drei Widerstände parallel',
    gen: () => ({ oben: pick([true, false]), o: ord(3) }),
    draw: (p) => bezug(p.oben, FEHLT, 'Parallelschaltung, Pfeilspitzen fehlen'),
    loesungsbild: (p) => bezug(p.oben),
    text: () => `Die Schaltung ist gezeichnet. Bei allen Bezugspfeilen fehlt die Spitze (gestrichelte Linien). Schau zuerst, wo der Pluspol der Quelle ist. Wohin zeigen die Pfeile a) vom Gesamtstrom ${m('I')}, b) von den Teilströmen ${f('I1, I2, I3')}, c) von der Spannung ${l('U')} an der Quelle und d) von den Spannungen ${l('U1, U2, U3')}? e) Wie zeigt ein Spannungspfeil immer?`,
    asks: (p) => [
      richtung('a) Pfeil I (obere Leitung)', ['nach rechts', 'nach links'], p.oben, 'Ausserhalb der Quelle fliesst der Strom vom Pluspol zum Minuspol. Suche das + an der Quelle.'),
      richtung('b) Pfeile I1, I2, I3', ['nach unten', 'nach oben'], p.oben, 'Der Strom fliesst durch jeden Widerstand von der Plus-Leitung zur Minus-Leitung.'),
      richtung('c) Pfeil U', ['nach unten', 'nach oben'], p.oben, 'Der Spannungspfeil beginnt beim Pluspol und endet beim Minuspol.'),
      richtung('d) Pfeile U1, U2, U3', ['nach unten', 'nach oben'], p.oben, 'Alle Widerstände liegen direkt an der Quelle. Ihre Spannungspfeile zeigen gleich wie U.'),
      W('e) Spannungspfeil', p.o[0], 'von plus nach minus', [
        ['von minus nach plus', 'Umgekehrt: Der Bezugspfeil der Spannung zeigt vom Pluspol zum Minuspol.'],
        ['immer nach unten', 'Das stimmt nur, wenn der Pluspol oben liegt. Die Polung entscheidet.'],
      ]),
    ],
    tipps: () => ['Der lange, dünne Strich der Quelle ist der Pluspol, der kurze, dicke der Minuspol.', 'Strom: aussen herum von + nach −. Fahre den Weg mit dem Finger ab.', 'Spannungspfeile: auch von + nach −, an der Quelle und an jedem Widerstand.'],
    loesung: (p) => [
      `Der Pluspol liegt ${p.oben ? 'oben' : 'unten'}. Die ${p.oben ? 'obere' : 'untere'} Leitung ist die Plus-Leitung.`,
      `a) Der Gesamtstrom ${p.oben ? 'verlässt die Quelle oben und fliesst nach rechts' : 'verlässt die Quelle unten und kommt in der oberen Leitung nach links zurück'}.`,
      `b) Die Teilströme fliessen in jedem Zweig von plus nach minus, also nach ${p.oben ? 'unten' : 'oben'}.`,
      `c) und d) U, U1, U2 und U3 zeigen alle nach ${p.oben ? 'unten' : 'oben'}. Es ist überall dieselbe Spannung: ${eq('U = U1 = U2 = U3')}.`,
      'e) Der Spannungspfeil zeigt von plus nach minus. An einem Widerstand zeigen Strompfeil und Spannungspfeil in dieselbe Richtung.',
    ],
  }),

  task({
    id: 'p35', karte: 'strom', stufe: 2, familie: 'fehler', src: ABE + 'a, Aufgabe 1a · Fehler finden',
    title: 'Fehler finden: Ein Bezugspfeil ist verkehrt',
    gen: () => {
      const n = pick(PFEILNAMEN);
      return { oben: pick([true, false]), n, opts: mischen([n, ...mischen(PFEILNAMEN.filter((x) => x !== n)).slice(0, 3)]) };
    },
    draw: (p) => bezug(p.oben, { [p.n]: 'falsch' }, 'Ein Bezugspfeil ist falsch'),
    loesungsbild: (p) => bezug(p.oben),
    text: () => 'Ein Kollege hat die Bezugspfeile für alle Ströme und Spannungen eingezeichnet. Genau ein Pfeil zeigt in die falsche Richtung. a) Welcher? b) Wohin muss er zeigen?',
    asks: (p) => [
      { kind: 'choice' as const, k: 'a) falscher Pfeil', opts: p.opts, a: p.opts.indexOf(p.n), why: p.opts.map((x) => (x === p.n ? undefined : `Der Pfeil ${x} stimmt. Er passt zur Polung der Quelle.`)) },
      p.n === 'I'
        ? richtung('b) richtig wäre', ['nach rechts', 'nach links'], p.oben, 'Der Strom verlässt die Quelle am Pluspol und kommt am Minuspol zurück.')
        : richtung('b) richtig wäre', ['nach unten', 'nach oben'], p.oben, `${p.n.startsWith('I') ? 'Der Strom fliesst im Widerstand' : 'Der Spannungspfeil zeigt'} von plus nach minus. Schau auf die Polung der Quelle.`),
    ],
    tipps: () => ['Suche zuerst das Plus an der Quelle.', 'Alle senkrechten Pfeile müssen in dieselbe Richtung zeigen.', 'Stimmen die senkrechten Pfeile, dann prüfe I in der oberen Leitung.'],
    loesung: (p) => [
      `a) Der Pfeil ${p.n} ist verkehrt.`,
      `b) Der Pluspol liegt ${p.oben ? 'oben' : 'unten'}. ${p.n} muss ${p.n === 'I' ? (p.oben ? 'nach rechts zeigen, weg vom Pluspol' : 'nach links zeigen, zurück zum Minuspol') : `nach ${p.oben ? 'unten' : 'oben'} zeigen, von plus nach minus`}.`,
    ],
  }),

  task({
    id: 'p36', karte: 'praxis', stufe: 2, familie: 'bild', src: ABE + 'b, Aufgabe 9',
    title: 'Zweite Quelle anschliessen und Pfeile einzeichnen',
    gen: () => {
      const [im, i1] = pick([[90, 45], [80, 40], [150, 75], [140, 70], [100, 60], [110, 50]]);
      return { oben: pick([true, false]), im, i1 };
    },
    draw: (p) => zweiQuellen(p.oben, false, { i1: `${p.i1} A`, i2: '?', im: `${p.im} A` }),
    loesungsbild: (p) => zweiQuellen(p.oben, true, { i1: `${p.i1} A`, i2: `${p.im - p.i1} A`, im: `${p.im} A` }),
    text: (p) => `Ein Gleichstrommotor braucht ${m(p.im + ' A')}. Die linke Quelle ist angeschlossen und liefert ${f(p.i1 + ' A')}. Die zweite Quelle soll parallel dazu. a) An welche Leitung kommt ihre Klemme A? b) Wohin zeigt der Strompfeil neben der zweiten Quelle? c) Wohin zeigt der Pfeil vom Motorstrom? d) Wohin zeigt der Spannungspfeil ${l('U')} am Motor? e) Wie viel Strom liefert die zweite Quelle?`,
    asks: (p) => [
      richtung('a) Klemme A an die', ['obere Leitung', 'untere Leitung'], p.oben, 'Parallel heisst: plus an plus und minus an minus. Verkehrt angeschlossen gibt es einen Kurzschluss über beide Quellen.'),
      richtung('b) Strom in der 2. Quelle', ['nach oben', 'nach unten'], p.oben, 'In der Quelle fliesst der Strom vom Minuspol zum Pluspol. Er kommt beim Pluspol heraus.'),
      richtung('c) Motorstrom', ['nach unten', 'nach oben'], true, 'Die obere Leitung ist plus. Durch den Motor fliesst der Strom von plus nach minus.'),
      richtung('d) Spannungspfeil U', ['nach unten', 'nach oben'], true, 'Der Spannungspfeil zeigt von plus (oben) nach minus (unten).'),
      { k: 'e) Strom der 2. Quelle', unit: 'A', v: p.im - p.i1 },
    ],
    fehler: (p) => [{ ask: 4, v: p.im + p.i1, msg: 'Der Motorstrom ist die Summe der beiden Quellenströme. Zieh ab, was die erste Quelle liefert.' }],
    tipps: () => ['Langer Strich = Pluspol. Wo liegt er bei der zweiten Quelle?', 'Parallel: plus an plus, minus an minus.', 'Knotenregel: Motorstrom = Strom der ersten Quelle + Strom der zweiten Quelle.'],
    loesung: (p) => [
      `a) Die obere Leitung ist plus. Bei der zweiten Quelle liegt plus ${p.oben ? 'oben an Klemme A. A kommt an die obere, B an die untere Leitung' : 'unten an Klemme B. Also kommt A an die untere und B an die obere Leitung'}.`,
      `b) In der Quelle fliesst der Strom von minus nach plus, hier nach ${p.oben ? 'oben' : 'unten'}.`,
      'c) und d) Im Motor fliesst der Strom von plus nach minus. Strompfeil und Spannungspfeil zeigen beide nach unten.',
      `Formel ohne Zahlen: ${eq('I2 = I − I1')}`,
      `e) ${eq(`${f('I2')} = ${p.im} A − ${p.i1} A = ${f(`${p.im - p.i1} A`)}`)}`,
    ],
  }),

  task({
    id: 'p37', karte: 'ersatz', stufe: 1, familie: 'begruenden', src: ABE + 'a, Aufgabe 1b',
    title: 'Formeln der Parallelschaltung kennen',
    gen: () => ({ o: ord(3, 3, 3, 3) }),
    draw: () => parallel([{ name: 'R1', i: 'I1' }, { name: 'R2', i: 'I2' }, { name: 'R3', i: 'I3' }], { U: 'U', I: 'I' }),
    text: () => 'Wähle die richtige Formel: a) Gesamtstrom, b) Ersatzwiderstand von drei Widerständen, c) Verhältnis der Teilströme I1 und I2, d) Ersatzwiderstand aus dem Leitwert G.',
    asks: (p) => [
      W('a) Gesamtstrom', p.o[0], 'I = I1 + I2 + I3', [
        ['I = I1 = I2 = I3', 'Überall derselbe Strom: Das gilt in der Reihenschaltung.'],
        ['I = I1 · I2 · I3', 'Ströme werden am Knoten addiert, nicht multipliziert.'],
      ]),
      W('b) Ersatzwiderstand', p.o[1], '1 : R = 1 : R1 + 1 : R2 + 1 : R3', [
        ['R = 1 : R1 + 1 : R2 + 1 : R3', 'Rechts steht der Leitwert G. Du musst noch den Kehrwert nehmen.'],
        ['1 : R = 1 : (R1 + R2 + R3)', 'Das ergibt R = R1 + R2 + R3, also die Reihenschaltung.'],
      ]),
      W('c) Stromverhältnis', p.o[2], 'I1 : I2 = R2 : R1', [
        ['I1 : I2 = R1 : R2', 'Dann bekäme der grosse Widerstand den grossen Strom. Es ist umgekehrt.'],
        ['I1 : I2 = U1 : U2', 'Die Spannungen sind parallel gleich. Das Verhältnis wäre immer 1.'],
      ]),
      W('d) R aus Leitwert', p.o[3], 'R = 1 : G', [
        ['R = U : G', 'Widerstand und Leitwert sind Kehrwerte. Die Spannung kommt nicht vor.'],
        ['R = 1 − G', 'Kehrwert heisst 1 geteilt durch G, nicht 1 minus G.'],
      ]),
    ],
    tipps: () => ['Am Knoten teilt sich der Strom auf. Die Teile ergeben zusammen I.', 'Parallel addiert man die Leitwerte. Leitwert = Kehrwert vom Widerstand.', 'Kleiner Widerstand, grosser Strom: Das Verhältnis dreht sich um.'],
    loesung: () => [
      `a) ${eq('I = I1 + I2 + I3')}`,
      `b) ${eq('1 : R = 1 : R1 + 1 : R2 + 1 : R3')}. Für genau zwei Widerstände kürzer: ${eq('R = R1 · R2 : (R1 + R2)')}.`,
      `c) ${eq('I1 : I2 = R2 : R1')}. Die Ströme verhalten sich umgekehrt wie die Widerstände.`,
      `d) ${eq('R = 1 : G')}. Einheiten: 1 Ω = 1 : S (S = Siemens).`,
    ],
  }),

  task({
    id: 'p38', karte: 'gleich', stufe: 2, familie: 'waswaere', src: ABE + 'a, Aufgabe 4',
    title: 'Zweiter und dritter Widerstand dazu',
    gen: () => {
      const [r1, r2, r3, u] = pick([[60, 30, 20, 12], [40, 120, 60, 24], [100, 50, 100, 10], [30, 60, 20, 24], [80, 80, 40, 16]]);
      return { r1, r2, r3, u, o: ord(3, 3, 3) };
    },
    draw: (p) => parallel([{ name: 'R1', wert: `${p.r1} Ω` }, { name: 'R2 (neu)', wert: `${p.r2} Ω` }, { name: 'R3 (neu)', wert: `${p.r3} Ω` }], { U: `U = ${p.u} V`, I: 'I' }),
    text: (p) => `An ${l('U = ' + p.u + ' V')} hängt zuerst nur R1 = ${p.r1} Ω. Dann schaltest du R2 = ${p.r2} Ω und R3 = ${p.r3} Ω parallel dazu. Wie verhalten sich a) die Stromstärke in der Zuleitung, b) die Spannung an den Widerständen und c) der Gesamtwiderstand? Prüfe es mit Zahlen: d) Strom am Anfang, e) Strom am Schluss, f) Gesamtwiderstand am Schluss.`,
    asks: (p) => [
      W('a) Strom in der Zuleitung', p.o[0], 'nimmt zu', [['bleibt gleich', 'Jeder neue Zweig zieht zusätzlich seinen eigenen Strom.'], ['nimmt ab', 'Abnehmen würde er in der Reihenschaltung.']]),
      W('b) Spannung', p.o[1], 'bleibt gleich', [['nimmt zu', 'Die Quelle gibt die Spannung vor. Sie ändert sich nicht.'], ['nimmt ab', 'Die Spannung teilt sich nur in der Reihenschaltung auf.']]),
      W('c) Gesamtwiderstand', p.o[2], 'nimmt ab', [['nimmt zu', 'Grösser wird R in der Reihenschaltung.'], ['bleibt gleich', 'Mehr Strom bei gleicher Spannung heisst kleinerer Widerstand.']]),
      { k: 'd) I am Anfang', unit: 'A', v: p.u / p.r1 },
      { k: 'e) I am Schluss', unit: 'A', v: p.u / parallelR(p.r1, p.r2, p.r3) },
      { k: 'f) R am Schluss', unit: 'Ω', v: parallelR(p.r1, p.r2, p.r3) },
    ],
    fehler: (p) => [
      { ask: 4, v: p.u / (p.r1 + p.r2 + p.r3), msg: 'Du hast die Widerstände addiert. Das ist die Reihenschaltung.' },
      { ask: 5, v: p.r1 + p.r2 + p.r3, msg: 'Addieren gilt in Reihe. Parallel addierst du die Kehrwerte.' },
      { ask: 5, v: 1 / parallelR(p.r1, p.r2, p.r3), msg: 'Das ist der Leitwert G. Nimm noch den Kehrwert: R = 1 : G.' },
    ],
    tipps: () => ['Jeder Widerstand liegt direkt an der Quelle.', 'Teilströme einzeln rechnen: I1 = U : R1 und so weiter, dann addieren.', 'R = U : I mit dem neuen Gesamtstrom.'],
    loesung: (p) => {
      const i = [p.r1, p.r2, p.r3].map((r) => p.u / r), I = i[0] + i[1] + i[2];
      return [
        'a) Der Strom nimmt zu. b) Die Spannung bleibt gleich. c) Der Gesamtwiderstand nimmt ab.',
        `Formel ohne Zahlen: ${eq('I = U : R1 + U : R2 + U : R3')}`,
        `d) ${eq(`${m('I')} = ${p.u} V : ${p.r1} Ω = ${m(fmt(i[0]) + ' A')}`)}`,
        `e) ${eq(`${m('I')} = ${i.map((x) => fmt(x) + ' A').join(' + ')} = ${m(fmt(I) + ' A')}`)}`,
        `f) ${eq(`R = U : I = ${p.u} V : ${fmt(I)} A = ${fmt(p.u / I)} Ω`)}, kleiner als jeder Teilwiderstand.`,
      ];
    },
  }),

  task({
    id: 'p39', karte: 'strom', stufe: 2, familie: 'bild', src: ABE + 'b, Aufgaben 5 bis 7',
    title: 'Knotenpunktregel: Worte, Formel, Bild',
    gen: () => ({ ...knWahl(), o: ord(3, 3, 3) }),
    draw: (p) => knBild(p),
    text: () => 'a) Was sagt die Knotenpunktregel (1. Kirchhoffsche Regel)? b) Wie schreibt man sie allgemein mit dem Summenzeichen Σ? c) Welche Formel passt zu den Pfeilen im Bild? d) Berechne I5.',
    asks: (p) => [
      W('a) Regel', p.o[0], REGEL_OK, REGEL_FALSCH),
      W('b) allgemeine Formel', p.o[1], 'ΣI_zu = ΣI_ab', [
        ['ΣI_zu > ΣI_ab', 'Es bleibt kein Strom im Knoten. Beide Summen sind gleich gross.'],
        ['ΣU_zu = ΣU_ab', 'Am Knoten zählen Ströme. Spannungen gehören zur Maschenregel.'],
      ]),
      W('c) Formel zum Bild', p.o[2], knFormel(p), knFalsch(p)),
      { k: 'd) I5', unit: 'A', v: p.i[4] },
    ],
    fehler: (p) => [{ ask: 3, v: p.i[0] + p.i[1] + p.i[2] + p.i[3], msg: 'Du hast alle Ströme addiert. Trenne zuerst zufliessend und abfliessend.' }],
    tipps: () => ['Pfeil zum Knoten: zufliessend. Pfeil weg vom Knoten: abfliessend.', 'Links alle zufliessenden, rechts alle abfliessenden Ströme.', 'Stelle die Formel nach I5 um.'],
    loesung: (p) => [
      'a) Die zufliessenden Ströme zusammen sind gleich gross wie die abfliessenden zusammen. Gibt man den abfliessenden Strömen ein Minus, ist die Summe aller Ströme null: ΣI = 0.',
      `b) ${eq('ΣI_zu = ΣI_ab')}`,
      `c) ${eq(knFormel(p))}`,
      `d) ${eq(knRechnung(p))}`,
    ],
  }),

  task({
    id: 'p40', karte: 'praxis', stufe: 1, familie: 'begruenden', src: ABE + 'a, Aufgabe 2',
    title: 'Parallel oder in Reihe? Anwendungen',
    gen: () => ({ idx: anwMix(4) }),
    draw: () => parallel([{ name: 'Verbraucher 1' }, { name: 'Verbraucher 2' }], { U: 'U', I: 'I' }),
    text: () => 'Das Bild zeigt zwei Verbraucher in Parallelschaltung. Wie sind die folgenden Teile in der Praxis geschaltet?',
    asks: (p) => anwAsks(p.idx),
    tipps: () => ['Braucht jedes Teil die volle Spannung und soll es allein laufen? Dann parallel.', 'Muss durch beide Teile derselbe Strom fliessen? Dann in Reihe.'],
    loesung: (p) => anwLoesung(p.idx),
  }),
]);
