// Abwechslung Runde 2 (22.12.2026): Text mit eigener Skizze, Messwert-Tabelle, Diagramm umgekehrt, zwei Messungen kombiniert.
// Eigene Aufgaben. Nachgerechnet in tests/abwechslung2-a01-schaltungen-buch.test.ts.
import { task, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { tab } from '../reihenschaltung/tabelle';
import { masche2, verlauf } from './bilder-abwechslung';

const V = (x: number) => `${fmt(x)} V`;
const A = (x: number) => `${fmt(x)} A`;
const om = (x: number) => `${fmt(x)} Ω`;
const sum = (a: number[]) => a.reduce((s, x) => s + x, 0);
const N = [0, 1, 2];

// ---------- e13: Batterie laden, richtig und verkehrt angeklemmt ----------
type E13 = { u1: number; u2: number; r: number[]; o: number[][] };
const T13: Task = task<E13>({
  id: 'e13', karte: 'masche', stufe: 2, familie: 'waswaere', title: 'Autobatterie laden: Klemmen vertauscht', src: 'Kreativ · Schaltplan selbst zeichnen',
  gen: erst<E13>({ u1: 14.4, u2: 12, r: [0.1, 0.05, 0.05], o: [[0, 2, 1]] }, () => {
    const [u1, u2] = pick([[14.4, 12], [14.4, 12.6], [28.8, 24], [28.8, 25.2]]);
    return { u1, u2, r: pick([[0.1, 0.05, 0.05], [0.2, 0.05, 0.05], [0.1, 0.1, 0.05], [0.2, 0.1, 0.1]]), o: ord(3) };
  }),
  text: (p) => `Ein Ladegerät (Quelle 1) lädt eine Batterie (Quelle 2). Das Ladegerät hat ${l('U01 = ' + V(p.u1))}, die Batterie ${l('U02 = ' + V(p.u2))}. Plus ist mit Plus verbunden, Minus mit Minus. Im Kreis liegen drei kleine Widerstände in Reihe: im Ladegerät R1 = ${om(p.r[0])}, in den zwei Ladekabeln zusammen R2 = ${om(p.r[1])} und in der Batterie R3 = ${om(p.r[2])}. Zeichne zuerst die Masche mit beiden Quellen und ihren Polen. a) Welche Spannung ${l('ΣU0')} treibt den Ladestrom? b) Welcher Strom fliesst beim Laden? c) Jemand vertauscht die Klemmen an der Batterie: Plus an Minus. Welcher Strom würde fliessen? d) Warum ist er so gross?`,
  asks: (p) => {
    const R = sum(p.r);
    return [
      { k: 'a) ΣU0', unit: 'V', v: p.u1 - p.u2 },
      { k: 'b) I laden', unit: 'A', v: (p.u1 - p.u2) / R },
      { k: 'c) I vertauscht', unit: 'A', v: (p.u1 + p.u2) / R },
      W('d) Grund', p.o[0], 'Beide Quellen treiben in die gleiche Richtung', [
        ['Beide Quellen treiben gegeneinander', 'Das ist beim richtigen Laden so. Dann bleibt nur der kleine Unterschied der Spannungen.'],
        ['Beide Quellen liegen plötzlich parallel', 'Es bleibt ein einziger Umlauf mit zwei Quellen. Nur die Richtung von U02 ändert sich.'],
      ]),
    ];
  },
  fehler: (p) => {
    const R = sum(p.r);
    return [
      { ask: 0, v: p.u1 + p.u2, msg: 'Plus an Plus heisst: Die Quellen treiben gegeneinander. Also abziehen.' },
      { ask: 1, v: (p.u1 + p.u2) / R, msg: 'Das ist der Strom bei vertauschten Klemmen. Richtig angeklemmt zählt der Unterschied.' },
      { ask: 1, v: p.u1 / R, msg: 'Die Batterie ist auch eine Quelle. Sie wirkt gegen das Ladegerät.' },
      { ask: 2, v: (p.u1 - p.u2) / R, msg: 'Das ist der normale Ladestrom. Vertauscht zeigen beide Quellen in die gleiche Richtung.' },
      { ask: 2, v: p.u2 / R, msg: 'Das Ladegerät treibt auch mit. Addiere beide Spannungen.' },
    ];
  },
  tipps: () => [
    'Skizze: links das Ladegerät mit Plus oben, rechts die Batterie mit Plus oben. Oben Plus an Plus, unten Minus an Minus.',
    'Das Ladegerät will im Uhrzeigersinn treiben, die Batterie im Gegenuhrzeigersinn. ΣU0 = U01 − U02.',
    'I = ΣU0 : (R1 + R2 + R3). Vertauscht gilt ΣU0 = U01 + U02.',
  ],
  loesung: (p) => {
    const R = sum(p.r), a = p.u1 - p.u2, b = p.u1 + p.u2;
    return [
      `Formel ohne Zahlen: ${eq(`${m('I')} = ${l('ΣU0')} : R`)} mit ${eq(`${l('ΣU0')} = ${l('U01')} ± ${l('U02')}`)} und ${eq('R = R1 + R2 + R3')}`,
      `a) Gegeneinander: ${eq(`${l('ΣU0')} = ${V(p.u1)} − ${V(p.u2)} = ${l(V(a))}`)}`,
      `b) ${eq(`R = ${p.r.map((x) => fmt(x)).join(' + ')} = ${om(R)}`)}, ${eq(`${m('I')} = ${V(a)} : ${om(R)} = ${m(A(a / R))}`)}`,
      `c) Miteinander: ${eq(`${l('ΣU0')} = ${V(p.u1)} + ${V(p.u2)} = ${V(b)}`)}, ${eq(`${m('I')} = ${V(b)} : ${om(R)} = ${m(A(b / R))}`)}`,
      `d) <b>Beide Quellen treiben in die gleiche Richtung.</b> Der Strom wäre ${fmt(b / a)}-mal so gross.`,
      'Warnung: Klemmen nie vertauschen. Es gibt Funken, heisse Kabel, und die Batterie kann platzen. Gute Ladegeräte haben darum einen Verpolungsschutz.',
    ];
  },
  loesungsbild: (p) => masche2({ u01: `U01 = ${V(p.u1)}`, u02: `${V(p.u2)}`, gleich: false, r1: om(p.r[0]), r2: om(p.r[1]), r3: om(p.r[2]), strom: `I = ${A((p.u1 - p.u2) / sum(p.r))}` }, 'Laden: Quellen gegeneinander'),
});

// ---------- e14: Messreihe, ein Wert verletzt die Maschenregel ----------
/** u02 negativ = entgegengesetzt gepolt. z = falsche Zeile, s = falsche Spalte. */
type E14 = { r: number[]; q: [number, number][]; z: number; s: number; k: number };
const w14 = (p: E14) => {
  const u = p.q.map(([a, b]) => p.r.map((x) => ((a + b) * x) / sum(p.r)));
  return { u, zeigt: u.map((w, i) => w.map((x, j) => (i === p.z && j === p.s ? x * p.k : x))) };
};
const mV = (x: number) => fmt(x).replace('-', '−');
const T14: Task = task<E14>({
  id: 'e14', karte: 'teil', stufe: 3, familie: 'fehler', title: 'Messprotokoll: Ein Wert verletzt die Maschenregel', src: 'Kreativ · Fehlersuche mit Messwerten',
  gen: erst<E14>({ r: [100, 200, 300], q: [[12, 6], [12, -6], [15, -3], [6, 3]], z: 2, s: 1, k: 1.5 }, () => ({
    r: pick([[100, 200, 300], [300, 100, 200], [200, 150, 250], [200, 300, 100]]),
    q: pick<[number, number][]>([[[12, 6], [12, -6], [15, -3], [6, 3]], [[24, 6], [24, -12], [12, 6], [12, -3]]]),
    z: pick([0, 1, 2, 3]), s: pick(N), k: pick([1.5, 0.5]),
  })),
  text: (p) => `In einer Masche liegen zwei Quellen und die Widerstände R1, R2 und R3 in Reihe. Du machst vier Messungen mit verschiedenen Quellen. Die Widerstände bleiben gleich. Ein Minus bei ${l('U02')} heisst: Quelle 2 ist entgegengesetzt gepolt.` +
    tab(['Nr.', 'U01', 'U02', 'U1', 'U2', 'U3'], w14(p).zeigt.map((u, i) => [String(i + 1), ...[...p.q[i], ...u].map((x) => `${mV(x)} V`)])) +
    `Genau eine Teilspannung ist falsch abgelesen. Bekannt ist nur R1 = ${om(p.r[0])}. a) In welcher Messung steckt der Fehler? b) Welche Teilspannung ist falsch? c) Wie gross ist sie richtig? d) Wie gross ist R3? Nimm eine gute Messung.`,
  asks: (p) => {
    const w = w14(p), g = (i: number) => sum(w.u[i]);
    return [
      { kind: 'choice', k: 'a) Fehler in', opts: [1, 2, 3, 4].map((x) => `Messung ${x}`), a: p.z, why: p.q.map(([a, b], i) => (i === p.z ? undefined : `ΣU0 = ${a} V ${b < 0 ? '−' : '+'} ${Math.abs(b)} V = ${V(g(i))}. U1 + U2 + U3 gibt auch ${V(g(i))}. Diese Messung ist gut.`)) },
      { kind: 'choice', k: 'b) falsch ist', opts: ['U1', 'U2', 'U3'], a: p.s, why: N.map((j) => (j === p.s ? undefined : `Vergleiche mit einer guten Messung: U${j + 1} hat dort denselben Anteil an ΣU0.`)) },
      { k: 'c) richtig', unit: 'V', v: w.u[p.z][p.s] },
      { k: 'd) R3', unit: 'Ω', v: p.r[2] },
    ];
  },
  fehler: (p) => {
    const w = w14(p);
    return [
      { ask: 2, v: w.zeigt[p.z][p.s], msg: 'Das ist der falsche Wert aus der Tabelle. U1 + U2 + U3 muss ΣU0 ergeben.' },
      { ask: 2, v: p.q[p.z][0] - (sum(w.u[p.z]) - w.u[p.z][p.s]), msg: 'Du hast U02 vergessen. Zuerst ΣU0 = U01 ± U02 rechnen.' },
      { ask: 3, v: (p.r[0] * p.r[0]) / p.r[2], msg: 'Verhältnis verkehrt: R3 : R1 = U3 : U1.' },
    ];
  },
  tipps: () => [
    'Rechne in jeder Zeile ΣU0 = U01 + U02 (mit Vorzeichen) und daneben U1 + U2 + U3.',
    'Die Widerstände sind immer gleich. Also haben U1, U2 und U3 in jeder Messung dasselbe Verhältnis.',
    'Die richtige Teilspannung ist ΣU0 minus die zwei anderen. R3 = R1 · U3 : U1.',
  ],
  loesung: (p) => {
    const w = w14(p), i = p.z === 0 ? 1 : 0, u = w.u[i], g = sum(w.u[p.z]), rest = N.filter((j) => j !== p.s).map((j) => w.u[p.z][j]);
    return [
      `Formel ohne Zahlen: ${eq(`${l('ΣU0')} = ${f('U1')} + ${f('U2')} + ${f('U3')}`)} und ${eq(`R3 = R1 · ${f('U3')} : ${f('U1')}`)}`,
      tab(['Nr.', 'ΣU0', 'U1 + U2 + U3'], w.zeigt.map((x, k) => [String(k + 1), V(sum(w.u[k])), k === p.z ? `<b>${V(sum(x))}</b>` : V(sum(x))])),
      `a) Nur in <b>Messung ${p.z + 1}</b> stimmen die zwei Werte nicht überein.`,
      `b) In Messung ${i + 1} gilt ${eq(`U1 : U2 : U3 = ${u.map((x) => fmt(x)).join(' : ')}`)}. In Messung ${p.z + 1} passt <b>U${p.s + 1}</b> nicht in dieses Verhältnis.`,
      `c) ${eq(`${f('U' + (p.s + 1))} = ${V(g)} − ${V(rest[0])} − ${V(rest[1])} = ${f(V(w.u[p.z][p.s]))}`)}`,
      `d) Messung ${i + 1}: ${eq(`R3 = ${om(p.r[0])} · ${V(u[2])} : ${V(u[0])} = <b>${om(p.r[2])}</b>`)}`,
    ];
  },
  loesungsbild: (p) => {
    const w = w14(p).u[p.z], [a, b] = p.q[p.z];
    return masche2({ u01: `U01 = ${a} V`, u02: `${Math.abs(b)} V`, gleich: b > 0, r1: om(p.r[0]), r2: om(p.r[1]), r3: om(p.r[2]), abfall: w.map((x) => V(x)) as [string, string, string] }, `Messung ${p.z + 1} mit richtigen Werten`);
  },
});

// ---------- e15: einmal um die Masche laufen, Diagramm lesen ----------
type E15 = { u1: number; u2: number; u: number[]; i: number };
const SATZ15: E15[] = [
  { u1: 12, u2: 6, u: [3, 6, 9], i: 30 },
  { u1: 12, u2: -6, u: [1, 2, 3], i: 10 },
  { u1: 15, u2: -3, u: [2, 4, 6], i: 20 },
  { u1: 15, u2: 3, u: [6, 3, 9], i: 30 },
  { u1: 12, u2: -3, u: [4, 2, 3], i: 20 },
  { u1: 9, u2: 6, u: [5, 2, 8], i: 25 },
];
const v15 = (p: E15) => { const b = p.u1, c = b - p.u[0], d = c - p.u[1], e = d + p.u2; return [0, b, c, d, e, e - p.u[2]]; };
const vz = (x: number) => `${x < 0 ? '−' : '+'}${fmt(Math.abs(x))} V`;
const bild15 = (p: E15, loes: boolean) => verlauf(v15(p), [['Quelle 1', p.u1], ['R1', -p.u[0]], ['R2', -p.u[1]], ['Quelle 2', p.u2], ['R3', -p.u[2]]].map(([n, x]) => ({ n: n as string, quelle: String(n)[0] === 'Q', wert: loes ? vz(x as number) : undefined })));
const T15: Task = task<E15>({
  id: 'e15', karte: 'teil', stufe: 3, familie: 'bild', title: 'Mit dem Voltmeter um die Masche laufen', src: 'Kreativ · Diagramm umgekehrt',
  gen: erst<E15>(SATZ15[0], () => pick(SATZ15)),
  draw: (p) => bild15(p, false),
  text: (p) => `In einer Masche liegen der Reihe nach: Punkt A, Quelle 1, Punkt B, R1, Punkt C, R2, Punkt D, Quelle 2, Punkt E, R3 und wieder Punkt A. Ein Anschluss des Voltmeters bleibt immer an A. Mit dem anderen läufst du von Punkt zu Punkt. Das Diagramm zeigt die Spannung an jedem Punkt. Bekannt ist ausserdem R1 = ${om((1000 * p.u[0]) / p.i)}. Zeichne zuerst die Masche mit den Punkten. a) Wie gross ist ${l('U01')}? b) Wie gross ist ${l('U02')}? Gib nur den Betrag an. c) Wie sind die Quellen gepolt? d) Welcher Strom ${m('I')} fliesst? e) Wie gross ist R3?`,
  asks: (p) => [
    { k: 'a) U01', unit: 'V', v: p.u1, tol: 0.03 },
    { k: 'b) U02', unit: 'V', v: Math.abs(p.u2), tol: 0.03 },
    { kind: 'choice', k: 'c) Polung', opts: ['gleich gepolt', 'entgegengesetzt gepolt'], a: p.u2 > 0 ? 0 : 1, why: p.u2 > 0 ? [undefined, 'An Quelle 2 steigt die Linie wieder, wie bei Quelle 1. Beide treiben in die gleiche Richtung.'] : ['An Quelle 2 fällt die Linie, bei Quelle 1 steigt sie. Quelle 2 wirkt dagegen.', undefined] },
    { k: 'd) I', unit: 'mA', v: p.i },
    { k: 'e) R3', unit: 'Ω', v: (1000 * p.u[2]) / p.i },
  ],
  fehler: (p) => {
    const v = v15(p), R1 = (1000 * p.u[0]) / p.i;
    return [
      { ask: 1, v: v[4], msg: 'Das ist die Spannung zwischen E und A. An Quelle 2 zählt der Unterschied zwischen D und E.' },
      { ask: 3, v: (1000 * p.u1) / R1, msg: 'An R1 liegt nicht U01, sondern der Unterschied zwischen B und C.' },
      { ask: 3, v: (1000 * v[2]) / R1, msg: 'Das ist die Spannung von C gegen A. An R1 zählt der Unterschied zwischen B und C.' },
      { ask: 4, v: p.u[2] / p.i, msg: 'V : mA gibt kΩ. In Ω noch mal 1000.' },
    ];
  },
  tipps: () => [
    'An jedem Bauteil zählt nur der Höhenunterschied zwischen seinen zwei Punkten.',
    'An Widerständen fällt die Linie in Stromrichtung. An einer Quelle steigt sie, wenn die Quelle mithilft.',
    'I = U1 : R1 mit U1 = Unterschied B–C. Durch R3 fliesst derselbe Strom.',
  ],
  loesung: (p) => {
    const v = v15(p), R1 = (1000 * p.u[0]) / p.i, S = p.u1 + p.u2;
    return [
      `Formel ohne Zahlen: ${eq(`${m('I')} = ${f('U1')} : R1`)} und ${eq(`R3 = ${f('U3')} : ${m('I')}`)}`,
      `a) Von A nach B steigt die Linie von 0 V auf ${V(v[1])}: ${eq(l(`U01 = ${V(p.u1)}`))}`,
      `b) Von D nach E geht sie von ${V(v[3])} auf ${V(v[4])}: ${eq(l(`U02 = ${V(Math.abs(p.u2))}`))}`,
      `c) An Quelle 2 ${p.u2 > 0 ? 'steigt die Linie auch. Die Quellen sind <b>gleich gepolt</b>.' : 'fällt die Linie. Die Quellen sind <b>entgegengesetzt gepolt</b>.'}`,
      `d) ${eq(`${f('U1')} = ${V(v[1])} − ${V(v[2])} = ${V(p.u[0])}`)}, ${eq(`${m('I')} = ${V(p.u[0])} : ${om(R1)} = ${m(fmt(p.i) + ' mA')}`)}`,
      `e) ${eq(`${f('U3')} = ${V(v[4])}`)}, ${eq(`R3 = ${V(p.u[2])} : ${fmt(p.i)} mA = <b>${om((1000 * p.u[2]) / p.i)}</b>`)}`,
      `Kontrolle: Du kommst wieder bei 0 V an. ${eq(`ΣU0 = ${V(S)} = ${p.u.map((x) => fmt(x)).join(' + ')} V`)}. Das ist die Maschenregel.`,
    ];
  },
  loesungsbild: (p) => bild15(p, true),
});

// ---------- e16: zwei Messungen, zwei unbekannte Quellen ----------
type E16 = { a: number; b: number; r: number[] };
const w16 = (p: E16) => { const R = sum(p.r); return { R, plus: (1000 * (p.a + p.b)) / R, minus: (1000 * (p.a - p.b)) / R }; };
const T16: Task = task<E16>({
  id: 'e16', karte: 'kombi', stufe: 3, familie: 'umgekehrt', knobel: true, title: 'Zwei unbekannte Quellen, zwei Messungen', src: 'Kreativ · Schaltplan selbst zeichnen, umgekehrt gefragt',
  gen: erst<E16>({ a: 12, b: 6, r: [10, 20, 30] }, () => pick<E16>([{ a: 15, b: 3, r: [10, 20, 30] }, { a: 24, b: 12, r: [20, 40, 60] }, { a: 9, b: 3, r: [10, 10, 20] }, { a: 12, b: 4, r: [30, 10, 40] }, { a: 12, b: 6, r: [30, 10, 20] }])),
  text: (p) => {
    const w = w16(p);
    return `Zwei Quellen und drei Widerstände liegen in einer Masche: R1 = ${om(p.r[0])}, R2 = ${om(p.r[1])}, R3 = ${om(p.r[2])}. Die Spannungen ${l('U01')} und ${l('U02')} kennst du nicht. Du weisst nur: ${l('U01')} ist grösser. Zuerst sind die Quellen gleich gepolt. Es fliessen ${m(fmt(w.plus) + ' mA')}. Dann drehst du Quelle 2 um. Jetzt fliessen nur noch ${m(fmt(w.minus) + ' mA')} in die gleiche Richtung. Zeichne beide Schaltpläne. Wie gross ist a) ${l('ΣU0')} in der ersten Messung, b) ${l('ΣU0')} in der zweiten Messung, c) ${l('U01')} und d) ${l('U02')}?`;
  },
  asks: (p) => [
    { k: 'a) ΣU0 gleich gepolt', unit: 'V', v: p.a + p.b }, { k: 'b) ΣU0 entgegengesetzt', unit: 'V', v: p.a - p.b },
    { k: 'c) U01', unit: 'V', v: p.a }, { k: 'd) U02', unit: 'V', v: p.b },
  ],
  fehler: (p) => {
    const w = w16(p);
    return [
      { ask: 0, v: (w.plus * w.R), msg: 'mA · Ω gibt mV. Für V noch durch 1000.' },
      { ask: 0, v: (w.plus * p.r[0]) / 1000, msg: 'Das ist nur die Teilspannung an R1. Rechne mit R = R1 + R2 + R3.' },
      { ask: 2, v: (p.a + p.b) / 2, msg: 'Halbieren geht nur bei zwei gleichen Quellen. U01 ist aber grösser.' },
      { ask: 2, v: 2 * p.a, msg: 'Wenn du beide Summen addierst, steckt U01 zweimal drin. Noch durch 2 teilen.' },
      { ask: 3, v: 2 * p.b, msg: 'Der Unterschied der Summen ist zweimal U02. Noch durch 2 teilen.' },
    ];
  },
  tipps: () => [
    'Der Widerstand R = R1 + R2 + R3 bleibt in beiden Messungen gleich. ΣU0 = R · I.',
    'Erste Messung: ΣU0 = U01 + U02. Zweite Messung: ΣU0 = U01 − U02.',
    'Zähl beide Summen zusammen: U02 fällt weg, es bleibt 2 · U01.',
  ],
  loesung: (p) => {
    const w = w16(p), s = p.a + p.b, d = p.a - p.b;
    return [
      `Formel ohne Zahlen: ${eq(`${l('U01')} + ${l('U02')} = R · ${m('I1')}`)} und ${eq(`${l('U01')} − ${l('U02')} = R · ${m('I2')}`)} (I1 = erste, I2 = zweite Messung)`,
      `a) ${eq(`R = ${p.r.join(' + ')} = ${om(w.R)}`)}, ${eq(`${l('ΣU0')} = ${om(w.R)} · ${fmt(w.plus / 1000, 3)} A = ${l(V(s))}`)}`,
      `b) ${eq(`${l('ΣU0')} = ${om(w.R)} · ${fmt(w.minus / 1000, 3)} A = ${l(V(d))}`)}`,
      `c) Beide addieren: ${eq(`2 · ${l('U01')} = ${V(s)} + ${V(d)} = ${V(s + d)}`)}, also ${eq(l(`U01 = ${V(p.a)}`))}`,
      `d) ${eq(`${l('U02')} = ${V(s)} − ${V(p.a)} = ${l(V(p.b))}`)}. Kontrolle: ${eq(`${V(p.a)} − ${V(p.b)} = ${V(d)}`)}`,
    ];
  },
  loesungsbild: (p) => masche2({ u01: `U01 = ${V(p.a)}`, u02: `${V(p.b)}`, gleich: false, r1: om(p.r[0]), r2: om(p.r[1]), r3: om(p.r[2]), strom: `${fmt(w16(p).minus)} mA` }, 'Zweite Messung: Quelle 2 umgedreht'),
});

export const ABWECHSLUNG2: Task[] = sauber([T13, T14, T15, T16]);
