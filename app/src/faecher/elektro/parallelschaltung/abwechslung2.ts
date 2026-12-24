// Abwechslung Runde 2 (22.12.2026): Messwert-Tabelle, Diagramm umgekehrt, Text mit eigener Skizze, ρ aus dem Tabellenbuch.
// Eigene Aufgaben. Nachgerechnet in tests/abwechslung2-a01-schaltungen-buch.test.ts.
import { task, type Task } from '../../../core/types';
import { C } from '../../../core/draw/svg';
import { eq, f, l, m } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { diagramm } from '../leistung/bilder-ap';
import { tab } from '../reihenschaltung/tabelle';
import { parallel } from './bilder';
import { leitungBruch } from './bilder-abwechslung';
import { parallelR } from './rechnen';

const A = (x: number, d?: number) => `${fmt(x, d)} A`;
const om = (x: number) => `${fmt(x)} Ω`;
const N = [0, 1, 2];
const sum = (a: number[]) => a.reduce((s, x) => s + x, 0);

// ---------- p57: drei Heizstäbe, nur Summen gemessen ----------
/** n = Nennströme in A an 230 V, k = defekter Stab, q = Anteil des Nennstroms, der noch fliesst. */
type P57 = { n: number[]; k: number; q: number };
const w57 = (p: P57) => {
  const i = p.n.map((x, j) => (j === p.k ? x * p.q : x));
  return { i, nenn: p.n.map((x) => 230 / x), i12: i[0] + i[1], i13: i[0] + i[2], i23: i[1] + i[2], alle: sum(i) };
};
const T57: Task = task<P57>({
  id: 'p57', karte: 'strom', stufe: 3, familie: 'fehler', title: 'Ofen heizt schlecht: Welcher Heizstab ist defekt?', src: 'Kreativ · Fehlersuche mit Messwerten',
  gen: erst<P57>({ n: [5, 4, 2.5], k: 1, q: 0.8 }, () => ({ n: mischen(pick([[5, 4, 2.5], [10, 5, 4], [5, 2.5, 2]])), k: pick(N), q: pick([0.8, 0.5]) })),
  text: (p) => {
    const w = w57(p);
    return `Ein Härteofen hat drei Heizstäbe. Sie sind parallel geschaltet, jeder hat einen eigenen Schalter. Die Spannung ist ${l('U = 230 V')}. Der Ofen wird nicht mehr richtig heiss. Die Elektrofachkraft kann nur den Gesamtstrom in der Zuleitung messen. Sie schaltet immer zwei Stäbe zusammen ein.` +
      tab(['', 'Stab 1', 'Stab 2', 'Stab 3'], [['R (Schild)', ...w.nenn.map((x) => om(x))]]) +
      tab(['Eingeschaltet', 'Gesamtstrom'], [['Stab 1 und 2', A(w.i12)], ['Stab 1 und 3', A(w.i13)], ['Stab 2 und 3', A(w.i23)]]) +
      `a) Wie gross sind die Teilströme ${f('I1')}, ${f('I2')} und ${f('I3')}? b) Welcher Stab ist defekt? c) Welchen Widerstand hat dieser Stab jetzt?`;
  },
  asks: (p) => {
    const w = w57(p);
    return [
      ...N.map((j) => ({ k: `a) I${j + 1}`, unit: 'A', v: w.i[j] })),
      { kind: 'choice' as const, k: 'b) defekt ist', opts: ['Stab 1', 'Stab 2', 'Stab 3'], a: p.k, why: N.map((j) => (j === p.k ? undefined : `230 V : ${om(w.nenn[j])} = ${A(p.n[j])}. Genau so viel fliesst auch. Dieser Stab ist gut.`)) },
      { k: 'c) R jetzt', unit: 'Ω', v: 230 / w.i[p.k] },
    ];
  },
  fehler: (p) => {
    const w = w57(p), halb = [w.i12 / 2, w.i12 / 2, w.i13 / 2];
    return [
      ...N.map((j) => ({ ask: j, v: halb[j], msg: 'Halbieren geht nur bei zwei gleichen Stäben. Diese hier sind verschieden.' })),
      { ask: p.k, v: p.n[p.k], msg: 'Das wäre der Strom nach Typenschild. Rechne mit den gemessenen Werten.' },
      { ask: 4, v: w.nenn[p.k], msg: 'Das ist der Wert vom Typenschild. Rechne mit dem Strom, der wirklich fliesst.' },
      { ask: 4, v: 230 / w.alle, msg: 'Das ist der Ersatzwiderstand von allen drei Stäben zusammen.' },
    ];
  },
  tipps: () => [
    'Schreib für jede Messung die Knotenregel auf: I1 + I2 = …, I1 + I3 = …, I2 + I3 = …',
    'Zähl alle drei Messungen zusammen. Darin steckt jeder Strom genau zweimal. Die Hälfte ist also I1 + I2 + I3.',
    'I1 = Summe − (I2 + I3), bei den anderen gleich. Dann mit I = U : R (Typenschild) vergleichen.',
  ],
  loesung: (p) => {
    const w = w57(p), paar = [w.i23, w.i13, w.i12], t = A(w.alle);
    return [
      `Formel ohne Zahlen: ${eq(m('I') + ' = ' + f('I1') + ' + ' + f('I2') + ' + ' + f('I3'))} und ${eq('R = ' + l('U') + ' : I')}`,
      `Alle Messungen zusammen: ${eq(`${A(w.i12)} + ${A(w.i13)} + ${A(w.i23)} = ${A(2 * w.alle)}`)}. Jeder Strom steckt zweimal drin: ${eq(`${f('I1')} + ${f('I2')} + ${f('I3')} = ${A(2 * w.alle)} : 2 = ${t}`)}`,
      ...N.map((j) => `a) ${eq(`${f(`I${j + 1}`)} = ${t} − ${A(paar[j])} = ${f(A(w.i[j]))}`)}`),
      'b) Vergleich mit dem Typenschild:' + tab(['', 'soll: 230 V : R', 'ist'], N.map((j) => [`Stab ${j + 1}`, A(p.n[j]), j === p.k ? `<b>${A(w.i[j])}</b>` : A(w.i[j])])) + `<b>Stab ${p.k + 1}</b> nimmt zu wenig Strom auf.`,
      `c) ${eq(`R = 230 V : ${A(w.i[p.k])} = <b>${om(230 / w.i[p.k])}</b>`)} statt ${om(w.nenn[p.k])}`,
    ];
  },
  loesungsbild: (p) => {
    const w = w57(p);
    return parallel(N.map((j) => ({ name: `Stab ${j + 1}`, wert: om(230 / w.i[j]), i: `I${j + 1} = ${A(w.i[j])}`, typ: 'heiz' as const })), { U: 'U = 230 V', I: `I = ${A(w.alle)}`, gross: true, titel: 'Alle drei Heizstäbe eingeschaltet' });
  },
});

// ---------- p58: drei Geraden, welche gehört zur Parallelschaltung? ----------
/** a = Strom durch R1 bei U, b = Strom durch R2 bei U (mA), z = Reihenfolge der Buchstaben für [R1, R2, parallel]. */
type P58 = { U: number; a: number; b: number; z: number[]; o: number[][] };
const w58 = (p: P58) => ({ R1: (1000 * p.U) / p.a, R2: (1000 * p.U) / p.b, R: (1000 * p.U) / (p.a + p.b), i: [p.a, p.b, p.a + p.b] });
const NAME = 'ABC';
const bild58 = (p: P58, loes: boolean) => {
  const { i } = w58(p);
  return diagramm({
    titel: 'Drei Geraden im I-U-Diagramm', x: [0, p.U, p.U / 12, 2], y: [0, 600, 50, 2], xn: 'U in V', yn: 'I in mA', h: 420,
    kurven: i.map((v, j) => ({ pts: [[0, 0], [p.U, v]] as [number, number][], farbe: loes ? [C.F, C.F, C.R][j] : C.INK, name: NAME[p.z[j]], nx: p.U * 1.005, ny: v - 20 })),
    punkte: loes ? i.map((v) => ({ x: p.U / 2, y: v / 2, lot: true })) : [],
  });
};
const T58: Task = task<P58>({
  id: 'p58', karte: 'ersatz', stufe: 2, familie: 'bild', title: 'Drei Geraden: Welche ist die Parallelschaltung?', src: 'Kreativ · Diagramm umgekehrt',
  gen: erst<P58>({ U: 12, a: 200, b: 400, z: [1, 0, 2], o: [[2, 0, 1, 3]] }, () => {
    const [U, a, b] = pick([[12, 200, 400], [12, 100, 300], [12, 100, 400], [24, 100, 200], [24, 200, 400], [24, 100, 400]]);
    return { U, a, b, z: mischen([...N]), o: ord(4) };
  }),
  draw: (p) => bild58(p, false),
  text: () => `Du hast zwei Widerstände gemessen: zuerst R1 allein, dann R2 allein, dann beide parallel. R1 ist der grössere. Im Diagramm fehlt die Beschriftung, die Geraden heissen nur A, B und C. a) Welche Gerade gehört zur Parallelschaltung? b) Wie gross ist R1? c) Wie gross ist R2? d) Wie gross ist der Ersatzwiderstand R? e) Jetzt schaltest du R1 und R2 in Reihe und misst nochmals. Wo liegt die neue Gerade?`,
  asks: (p) => {
    const w = w58(p), wer = (b: number) => p.z.indexOf(b);
    return [
      { kind: 'choice', k: 'a) parallel ist', opts: [...NAME].map((x) => `Gerade ${x}`), a: p.z[2], why: N.map((b) => (b === p.z[2] ? undefined : `Gerade ${NAME[b]} ist nicht die steilste. Das ist R${wer(b) + 1} allein. Parallel fliesst bei gleicher Spannung mehr Strom.`)) },
      { k: 'b) R1', unit: 'Ω', v: w.R1, tol: 0.03 },
      { k: 'c) R2', unit: 'Ω', v: w.R2, tol: 0.03 },
      { k: 'd) R', unit: 'Ω', v: w.R, tol: 0.03 },
      W('e) in Reihe', p.o[0], 'flacher als alle drei Geraden', [
        ['steiler als alle drei Geraden', 'Steil heisst viel Strom, also kleiner Widerstand. In Reihe wird R aber grösser.'],
        ['zwischen den Geraden von R1 und R2', 'R1 + R2 ist grösser als jeder einzelne Widerstand. Also fliesst weniger Strom als bei beiden.'],
        ['genau auf der Geraden von R1', 'Dann müsste R2 null sein. In Reihe kommt R2 zu R1 dazu.'],
      ]),
    ];
  },
  fehler: (p) => {
    const w = w58(p);
    return [
      { ask: 1, v: w.R2, msg: 'Verwechselt: R1 ist der grössere Widerstand. Er hat die flachste Gerade.' },
      { ask: 2, v: w.R, msg: 'Das ist die steilste Gerade, also die Parallelschaltung.' },
      { ask: 2, v: w.R1, msg: 'Verwechselt: R2 ist der kleinere Widerstand.' },
      { ask: 3, v: w.R1 + w.R2, msg: 'Das wäre die Reihenschaltung. Lies die steilste Gerade ab.' },
      ...[w.R1, w.R2, w.R].map((x, j) => ({ ask: j + 1, v: x / 1000, msg: 'V : mA gibt kΩ. In Ω noch mal 1000.' })),
    ];
  },
  tipps: () => [
    'Zieh bei einer festen Spannung eine senkrechte Linie. Lies dort die drei Ströme ab.',
    'Parallel: I = I1 + I2. Ein Strom ist also die Summe der zwei anderen.',
    'R = U : I für jede Gerade. V : mA = kΩ. Je steiler die Gerade, desto kleiner R.',
  ],
  loesung: (p) => {
    const w = w58(p), U = p.U;
    const z = (n: string, j: number, R: number) => `${eq(`${n} = ${l(U + ' V')} : ${fmt(w.i[j])} mA = <b>${om(R)}</b>`)} (Gerade ${NAME[p.z[j]]})`;
    return [
      `Formel ohne Zahlen: ${eq('R = ' + l('U') + ' : ' + m('I'))} und ${eq(m('I') + ' = ' + f('I1') + ' + ' + f('I2'))}`,
      `a) Bei ${U} V liest man ${w.i.map((x) => fmt(x) + ' mA').join(', ')} ab. ${eq(`${fmt(p.a)} mA + ${fmt(p.b)} mA = ${fmt(p.a + p.b)} mA`)}. Die steilste Gerade ist die Parallelschaltung: <b>Gerade ${NAME[p.z[2]]}</b>.`,
      `b) ${z('R1', 0, w.R1)}`,
      `c) ${z('R2', 1, w.R2)}`,
      `d) ${z('R', 2, w.R)}. Kontrolle: ${eq(`R1 · R2 : (R1 + R2) = ${fmt(w.R1)} · ${fmt(w.R2)} : ${fmt(w.R1 + w.R2)} = ${om(w.R)}`)}`,
      `e) In Reihe: ${eq(`R1 + R2 = ${om(w.R1 + w.R2)}`)}. Das ist der grösste Widerstand. Die Gerade liegt <b>flacher als alle drei</b>.`,
    ];
  },
  loesungsbild: (p) => bild58(p, true),
});

// ---------- p59: zwei Heizdrähte aus Konstantan, ρ aus dem Tabellenbuch ----------
/** ρ_20 von Konstantan nach Tabellenbuch Metall S. 124 (Seitenbild geprüft). */
const RHO_K = 0.49;
type P59 = { d: number; l1: number; l2: number; o: number[][] };
export const heizdraht = (d: number, len: number) => (RHO_K * len) / ((Math.PI * d * d) / 4);
const T59: Task = task<P59>({
  id: 'p59', karte: 'ersatz', stufe: 2, familie: 'kette', title: 'Heizmatte mit zwei Drähten', src: 'Kreativ · Schaltplan selbst zeichnen · ρ nach Tabellenbuch Metall 2022, S. 124',
  gen: erst<P59>({ d: 0.5, l1: 4, l2: 6, o: [[0, 2, 1]] }, () => {
    const [d, l1] = pick([[0.4, 3], [0.4, 4], [0.4, 5], [0.5, 4], [0.5, 5], [0.6, 5]]); // höchstens etwa 16 W pro m, sonst glüht die Matte
    return { d, l1, l2: pick([6, 8]), o: ord(3) };
  }),
  text: (p) => `Du baust eine Heizmatte. Darin liegen zwei Drähte aus Konstantan, beide mit ${l(`d = ${fmt(p.d)} mm`)}. Draht 1 ist ${l(p.l1 + ' m')} lang, Draht 2 ist ${l(p.l2 * 100 + ' cm')} lang. Sie berühren sich nicht. Beide Anfänge sind am Pluspol angeschlossen, beide Enden am Minuspol. Die Spannung ist ${l('U = 24 V')}. Mach zuerst eine Skizze. Der spezifische Widerstand fehlt: Hol ihn im Tabellenbuch (Stoffwerte von festen Stoffen, bei 20 °C). a) ρ von Konstantan? b) R1? c) R2? d) Ersatzwiderstand R? e) Gesamtstrom ${m('I')}? f) Welcher Draht gibt mehr Wärme ab?`,
  asks: (p) => {
    const R1 = heizdraht(p.d, p.l1), R2 = heizdraht(p.d, p.l2), R = parallelR(R1, R2);
    return [
      { k: 'a) ρ', unit: 'Ω · mm²/m', v: RHO_K, exakt: true, d: 2 },
      { k: 'b) R1', unit: 'Ω', v: R1 }, { k: 'c) R2', unit: 'Ω', v: R2 }, { k: 'd) R', unit: 'Ω', v: R }, { k: 'e) I', unit: 'A', v: 24 / R },
      W('f) mehr Wärme', p.o[0], 'Draht 1, der kurze Draht', [
        ['Draht 2, der lange Draht', 'Er hat den grösseren Widerstand. An derselben Spannung fliesst weniger Strom, also ist P = U · I kleiner.'],
        ['Beide Drähte gleich viel', 'Die Spannung ist gleich, der Strom aber nicht. P = U · I ist darum verschieden.'],
      ]),
    ];
  },
  fehler: (p) => {
    const R1 = heizdraht(p.d, p.l1), R2 = heizdraht(p.d, p.l2);
    return [
      { ask: 0, v: 0.0179, msg: 'Das ist Kupfer. Gesucht ist die Zeile Konstantan.' },
      { ask: 0, v: 8.89, msg: 'Das ist die Dichte ϱ. Du brauchst die Spalte «Spezif. Widerstand», auch mit ϱ geschrieben.' },
      { ask: 1, v: (RHO_K * p.l1) / p.d, msg: 'Du hast durch d geteilt. In die Formel gehört die Fläche A = π · d² : 4.' },
      { ask: 1, v: R1 / 4, msg: 'Du hast den Durchmesser als Radius genommen: A = π · d² : 4.' },
      { ask: 2, v: R2 * 100, msg: 'Die Länge muss in m stehen, weil ρ in Ω · mm²/m ist.' },
      { ask: 3, v: R1 + R2, msg: 'Das wäre in Reihe. Beide Drähte hängen direkt an Plus und Minus, also parallel.' },
      { ask: 4, v: 24 / (R1 + R2), msg: 'Du hast in Reihe gerechnet. Parallel addieren sich die Ströme.' },
    ];
  },
  tipps: () => [
    'Beide Anfänge am gleichen Pol, beide Enden am gleichen Pol: Das ist eine Parallelschaltung.',
    'A = π · d² : 4 in mm², dann R = ρ · l : A mit l in m.',
    'R = R1 · R2 : (R1 + R2), dann I = U : R.',
  ],
  loesung: (p) => {
    const R1 = heizdraht(p.d, p.l1), R2 = heizdraht(p.d, p.l2), R = parallelR(R1, R2), Q = (Math.PI * p.d * p.d) / 4, q = `${fmt(Q, 4)} mm²`;
    return [
      `Formel ohne Zahlen: ${eq('R1 = ρ · l : A')} und ${eq('R = R1 · R2 : (R1 + R2)')}`,
      'a) Tabellenbuch, Stoffwerte von festen Stoffen, Zeile Konstantan: <b>ρ = 0,49 Ω · mm²/m</b>',
      `b) ${eq(`A = π · (${fmt(p.d)} mm)² : 4 = ${q}`)}, ${eq(`R1 = 0,49 Ω · mm²/m · ${p.l1} m : ${q} = <b>${om(R1)}</b>`)}`,
      `c) ${p.l2 * 100} cm = ${p.l2} m. ${eq(`R2 = 0,49 Ω · mm²/m · ${p.l2} m : ${q} = <b>${om(R2)}</b>`)}`,
      `d) ${eq(`R = ${om(R1)} · ${om(R2)} : (${om(R1)} + ${om(R2)}) = <b>${om(R)}</b>`)}`,
      `e) ${eq(`${m('I')} = ${l('24 V')} : ${om(R)} = ${m(A(24 / R))}`)}`,
      `f) Am kurzen Draht fliessen ${A(24 / R1)}, am langen ${A(24 / R2)}. Bei gleicher Spannung ist ${eq('P = U · I')} beim <b>kurzen Draht</b> grösser: ${fmt(576 / R1, 0)} W gegen ${fmt(576 / R2, 0)} W.`,
    ];
  },
  loesungsbild: (p) => {
    const r = [p.l1, p.l2].map((x) => heizdraht(p.d, x));
    return parallel(r.map((x, i) => ({ name: `Draht ${i + 1}`, wert: `R${i + 1} = ${om(x)}`, i: `I${i + 1} = ${A(24 / x)}`, typ: 'heiz' as const })), { U: 'U = 24 V', I: `I = ${A(24 / parallelR(...r))}`, gross: true, titel: 'Zwei Heizdrähte parallel' });
  },
});

// ---------- p60: Unterbruch in der Leitung ----------
type P60 = { r: number[]; bruch: 1 | 2; oben: boolean; o: number[][] };
const w60 = (p: P60) => {
  const i = p.r.map((x) => 24 / x), an = N.map((k) => k < p.bruch);
  return { i, an, vor: sum(i), nach: sum(i.filter((_, k) => an[k])) };
};
const T60: Task = task<P60>({
  id: 'p60', karte: 'strom', stufe: 2, familie: 'waswaere', title: 'Baustelle: Eine Ader ist gebrochen', src: 'Kreativ · Schaltplan selbst zeichnen',
  gen: erst<P60>({ r: [48, 96, 32], bruch: 1, oben: true, o: [[1, 0, 2, 3], [2, 0, 1]] }, () => ({ r: mischen([48, 96, 32, 120]).slice(0, 3), bruch: pick<1 | 2>([1, 2]), oben: pick([true, false]), o: ord(4, 3) })),
  text: (p) => `Auf einer Baustelle läuft eine Leitung mit zwei Adern vom Netzgerät (${l('U = 24 V')}) der Wand entlang. Zuerst ist Lampe L1 angeschlossen, 5 m weiter L2, nochmals 5 m weiter L3. Alle sind parallel. Ihre Widerstände: L1 ${om(p.r[0])}, L2 ${om(p.r[1])}, L3 ${om(p.r[2])}. Der Widerstand der Leitung ist sehr klein und zählt nicht. Jetzt bricht die ${p.oben ? 'obere Ader (Plus)' : 'untere Ader (Minus)'} zwischen L${p.bruch} und L${p.bruch + 1}. Zeichne den Schaltplan und markiere den Bruch. a) Welcher Strom ${m('I')} floss vorher aus dem Netzgerät? b) Welche Lampen leuchten nach dem Bruch? c) Welcher Strom fliesst jetzt aus dem Netzgerät? d) Welche Spannung misst man jetzt an L3?`,
  asks: (p) => {
    const w = w60(p);
    const opt: [string, string][] = [
      ['nur Lampe L1', 'L2 hängt noch vor dem Bruch. Beide Adern führen noch zu ihr.'],
      ['die Lampen L1 und L2', 'L2 liegt hinter dem Bruch. Ihr fehlt die Verbindung zu einem Pol.'],
      ['nur Lampe L3', p.bruch === 1 ? 'L3 liegt hinter dem Bruch. Ihr fehlt die Verbindung zu einem Pol.' : 'L3 liegt hinter dem Bruch. Und die Lampen davor hängen noch am Netzgerät.'],
      ['alle drei Lampen', 'Alle leuchten nur weiter, wenn beide Adern ganz sind. Hinter dem Bruch gibt es keinen Stromkreis mehr.'],
    ];
    const r = p.bruch - 1;
    return [
      { k: 'a) I vorher', unit: 'A', v: w.vor },
      W('b) es leuchten', p.o[0], opt[r][0], opt.filter((_, i) => i !== r)),
      { k: 'c) I nachher', unit: 'A', v: w.nach },
      W('d) an L3', p.o[1], '0 V, keine Spannung', [
        ['24 V, die volle Spannung', 'Dafür müsste L3 mit beiden Polen verbunden sein. Eine Ader ist aber gebrochen.'],
        ['8 V, ein Drittel der Spannung', 'Die Spannung teilt sich nur in der Reihenschaltung auf. Hier sind die Lampen parallel.'],
      ]),
    ];
  },
  fehler: (p) => {
    const w = w60(p);
    return [
      { ask: 0, v: 24 / sum(p.r), msg: 'Das wäre in Reihe. Parallel rechnest du jeden Teilstrom einzeln und addierst.' },
      { ask: 0, v: w.nach, msg: 'Das ist der Strom nach dem Bruch. Vorher brannten alle drei.' },
      { ask: 2, v: w.vor, msg: 'So viel floss vorher. Die Lampen hinter dem Bruch brauchen keinen Strom mehr.' },
      { ask: 2, v: w.vor - w.nach, msg: 'Das ist der Strom, der jetzt fehlt. Gefragt ist der Strom, der noch fliesst.' },
    ];
  },
  tipps: () => [
    'Skizze: oben die Plus-Ader, unten die Minus-Ader, dazwischen die Lampen wie Sprossen einer Leiter.',
    'Fahr mit dem Finger vom Pluspol durch jede Lampe zum Minuspol. Wo du über den Bruch musst, fliesst kein Strom.',
    'Jede Lampe, die noch leuchtet, hat weiter 24 V und ihren alten Strom. Diese Ströme addieren.',
  ],
  loesung: (p) => {
    const w = w60(p), an = N.filter((k) => w.an[k]);
    return [
      `Formel ohne Zahlen: ${eq(f('I1') + ' = ' + l('U') + ' : R1')} und ${eq(m('I') + ' = ' + f('I1') + ' + ' + f('I2') + ' + ' + f('I3'))}`,
      `a) ${eq(`${m('I')} = ${w.i.map((x, k) => `24 V : ${om(p.r[k])}`).join(' + ')} = ${w.i.map((x) => A(x, 3)).join(' + ')} = ${m(A(w.vor, 3))}`)}`,
      `b) Vor dem Bruch ${an.length === 1 ? 'hängt' : 'hängen'} ${an.map((k) => `L${k + 1}`).join(' und ')}. Nur dort ist der Stromkreis noch geschlossen: <b>${an.length === 1 ? 'Nur L1 leuchtet' : 'L1 und L2 leuchten'}</b>, gleich hell wie vorher.`,
      `c) ${eq(`${m('I')} = ${an.map((k) => `24 V : ${om(p.r[k])}`).join(' + ')} = ${m(A(w.nach, 3))}`)}`,
      'd) L3 hat nur noch mit einem Pol Verbindung. Man misst <b>0 V</b>.',
      'Praxis: Alle Lampen hinter einer Stelle sind dunkel, alle davor leuchten. Dann liegt der Fehler genau dazwischen.',
    ];
  },
  loesungsbild: (p) => {
    const w = w60(p);
    return leitungBruch({ r: p.r.map(om), i: w.i.map((x, k) => (w.an[k] ? A(x) : '0 A')), an: w.an, bruch: p.bruch, oben: p.oben, U: 'U = 24 V', I: `I = ${A(w.nach)}` });
  },
});

export const ABWECHSLUNG2: Task[] = sauber([T57, T58, T59, T60]);
