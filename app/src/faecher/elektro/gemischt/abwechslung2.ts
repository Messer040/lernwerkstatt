// Abwechslung Runde 2 (22.12.2026): Fehlersuche mit Messwert-Tabelle, Diagramm umgekehrt, Verbindungsliste statt Bild,
// Text mit eigener Skizze. Eigene Aufgaben. Nachgerechnet in tests/abwechslung2-a01-schaltungen-buch.test.ts.
import { task, type Task } from '../../../core/types';
import { eq, l as sp, m as st, r as ev } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { diagramm } from '../leistung/bilder-ap';
import { tab } from '../reihenschaltung/tabelle';
import { schaltung } from './bilder';
import { P, par, R, S } from './netz';

const V = (x: number) => `${fmt(x)} V`;
const om = (x: number) => `${fmt(x)} Ω`;
const mA = (x: number) => `${fmt(1000 * x)} mA`;

// ---------- gm33: Störungsprotokoll einer Schaltschrankheizung (al12 prüft dieselben Fehler ohne Spannung mit dem Ohmmeter) ----------
/** f = Fehlernummern der drei Störungen: 0 R_2 offen, 1 R_3 offen, 2 R_2 kurzgeschlossen, 3 R_1 offen. */
type G33 = { U: number; a: number; b: number; c: number; f: number[] };
const FEHLER33 = ['R_2 ist unterbrochen', 'R_3 ist unterbrochen', 'R_2 ist kurzgeschlossen', 'R_1 ist unterbrochen'];
const m33 = (p: G33, f?: number) => {
  if (f === 3) return { U1: p.U, U23: 0, I: 0 };
  const r = f === 0 ? p.c : f === 1 ? p.b : f === 2 ? 0 : par(p.b, p.c), I = p.U / (p.a + r);
  return { U1: p.a * I, U23: r * I, I };
};
const T33: Task = task<G33>({
  id: 'gm33', karte: 'zweig', stufe: 3, familie: 'fehler', title: 'Schaltschrankheizung: drei Störungen in einem Jahr', src: 'Kreativ · Fehlersuche mit Messwerten',
  gen: erst<G33>({ U: 24, a: 100, b: 150, c: 300, f: [2, 0, 3] }, () => {
    const [U, a, b, c] = pick([[24, 100, 150, 300], [12, 50, 75, 150], [24, 200, 300, 600], [24, 60, 120, 240], [24, 100, 300, 600]]);
    return { U, a, b, c, f: mischen([0, 1, 2, 3]).slice(0, 3) };
  }),
  text: (p) => `Eine kleine Heizung hält einen Schaltschrank trocken. In ihr liegt R_1 = ${om(p.a)} in Reihe zu einer Gruppe aus R_2 = ${om(p.b)} und R_3 = ${om(p.c)} parallel. Die Speisung ist ${sp('U = ' + V(p.U))}. In einem Jahr gab es drei Störungen. Jedes Mal war genau ein Widerstand defekt und wurde danach ersetzt. Der Unterhalt hat bei jeder Störung unter Spannung gemessen: die Spannung ${sp('U_1')} an R_1, die Spannung ${sp('U_23')} an der Gruppe und den Gesamtstrom ${st('I')}.` +
    tab(['Störung', 'U_1', 'U_23', 'I'], p.f.map((f, i) => { const m = m33(p, f); return [`${i + 1}`, V(m.U1), V(m.U23), mA(m.I)]; })) +
    'Zeichne zuerst den Schaltplan. a) Welche Spannung U_1 misst man, wenn alles in Ordnung ist? b) bis d) Was war bei Störung 1, 2 und 3 defekt?',
  asks: (p) => [
    { k: 'a) U_1 gut', unit: 'V', v: m33(p).U1 },
    ...p.f.map((f, i) => ({
      kind: 'choice' as const, k: `${'bcd'[i]}) Störung ${i + 1}`, opts: FEHLER33, a: f,
      why: FEHLER33.map((_, j) => { if (j === f) return undefined; const m = m33(p, j); return `Dann wäre U_1 = ${V(m.U1)}, U_23 = ${V(m.U23)} und I = ${mA(m.I)}.`; }),
    })),
  ],
  fehler: (p) => {
    const g = m33(p);
    return [
      { ask: 0, v: g.U23, msg: 'Das ist die Spannung an der Parallelgruppe. An R_1 liegt der Rest.' },
      { ask: 0, v: (p.U * p.a) / (p.a + p.b + p.c), msg: 'Du hast alle drei in Reihe gerechnet. R_2 und R_3 sind parallel.' },
    ];
  },
  tipps: () => [
    'Unterbrochen heisst: Durch dieses Bauteil fliesst kein Strom. Kurzgeschlossen heisst: 0 Ω, also auch 0 V an der Gruppe.',
    'Rechne für jeden Fehler, welcher Widerstand in der Gruppe übrig bleibt: nur R_3, nur R_2 oder 0 Ω.',
    'Dann I = U : (R_1 + Rest) und U_1 = R_1 · I. Vergleiche mit der Tabelle.',
  ],
  loesung: (p) => {
    const g = m33(p), r = par(p.b, p.c);
    return [
      `Formel ohne Zahlen: ${eq(`${sp('U_1')} = ${sp('U')} · R_1 : (R_1 + R_23)`)}`,
      `a) ${eq(`${ev('R_23')} = ${om(p.b)} · ${om(p.c)} : (${om(p.b)} + ${om(p.c)}) = ${ev(om(r))}`)}, ${eq(`${sp('U_1')} = ${V(p.U)} · ${om(p.a)} : ${om(p.a + r)} = ${sp(V(g.U1))}`)}`,
      'Bei Fehler R_2 unterbrochen bleibt in der Gruppe nur R_3, bei R_3 unterbrochen nur R_2, beim Kurzschluss 0 Ω. Damit gerechnet:' + tab(['Fehler', 'U_1', 'I'], FEHLER33.map((t, j) => { const m = m33(p, j); return [t.replace(' ist', ''), V(m.U1), mA(m.I)]; })),
      ...p.f.map((f, i) => `${'bcd'[i]}) Störung ${i + 1}: <b>${FEHLER33[f]}</b>`),
      'Achtung: Bei «R_1 unterbrochen» und bei «R_2 kurzgeschlossen» ist U_1 = U. Erst der Strom zeigt den Unterschied: 0 mA oder viel Strom.',
    ];
  },
  loesungsbild: (p) => {
    const g = m33(p);
    return schaltung(S(R('R_1', p.a, { u: `U_1 = ${V(g.U1)}` }), { ...P(R('R_2', p.b), R('R_3', p.c)), u: `U_23 = ${V(g.U23)}` }), { U: `U = ${V(p.U)}`, I: mA(g.I), titel: 'Heizung ohne Fehler' });
  },
});

// ---------- gm34: Strom über dem Stellwiderstand, umgekehrt R_1 und R_2 bestimmen ----------
/** x = R_3 im Punkt P, y = Strom dort in mA (auf dem Gitter). */
type G34 = { U: number; a: number; b: number; x: number; y: number };
const SATZ34: G34[] = [
  { U: 24, a: 40, b: 80, x: 80, y: 300 },
  { U: 12, a: 20, b: 60, x: 30, y: 300 },
  { U: 24, a: 60, b: 120, x: 120, y: 200 },
  { U: 24, a: 40, b: 120, x: 60, y: 300 },
];
const i34 = (p: G34, x: number) => (1000 * p.U) / (p.a + (x ? par(p.b, x) : 0));
const T34: Task = task<G34>({
  id: 'gm34', karte: 'ersatz', stufe: 3, familie: 'umgekehrt', title: 'Aus der Kennlinie auf R_1 und R_2 schliessen', src: 'Kreativ · Diagramm umgekehrt',
  gen: erst<G34>(SATZ34[0], () => pick(SATZ34)),
  draw: (p) => diagramm({
    titel: 'Gesamtstrom über dem Stellwiderstand', x: [0, 200, 20, 2], y: [0, 600, 50, 2], xn: 'R_3 in Ω', yn: 'I in mA', h: 420,
    kurven: [{ pts: Array.from({ length: 101 }, (_, i) => [2 * i, i34(p, 2 * i)] as [number, number]) }],
    punkte: [{ x: p.x, y: p.y, n: 'P', lot: true }],
  }),
  text: (p) => `R_1 liegt in Reihe zu einer Gruppe: R_2 parallel zum Stellwiderstand R_3. Die Speisung ist ${sp('U = ' + V(p.U))}. Du kennst R_1 und R_2 nicht. Du drehst R_3 von 0 Ω bis 200 Ω und misst den Gesamtstrom ${st('I')} (Diagramm). Zeichne zuerst den Schaltplan. a) Wie gross ist R_1? Schau dir den Anfang der Kurve an. b) Im Punkt P ist R_3 = ${om(p.x)}. Wie gross ist dort der ganze Ersatzwiderstand ${ev('R')}? c) Wie gross ist R_2? d) Der Draht zu R_3 bricht. Welcher Strom fliesst dann noch?`,
  asks: (p) => [
    { k: 'a) R_1', unit: 'Ω', v: p.a, tol: 0.03 },
    { k: 'b) R in P', unit: 'Ω', v: (1000 * p.U) / p.y, tol: 0.03 },
    { k: 'c) R_2', unit: 'Ω', v: p.b, tol: 0.05 },
    { k: 'd) I', unit: 'mA', v: (1000 * p.U) / (p.a + p.b), tol: 0.03 },
  ],
  fehler: (p) => [
    { ask: 0, v: (1000 * p.U) / p.y, msg: 'Das ist der Ersatzwiderstand im Punkt P. R_1 allein siehst du bei R_3 = 0 Ω.' },
    { ask: 1, v: p.U / p.y, msg: 'V : mA gibt kΩ. In Ω noch mal 1000.' },
    { ask: 2, v: par(p.b, p.x), msg: 'Das ist R_23, also R_2 und R_3 zusammen. Rechne R_3 noch heraus.' },
    { ask: 2, v: (1000 * p.U) / p.y, msg: 'Darin stecken noch R_1 und R_3.' },
    { ask: 3, v: i34(p, 200), msg: 'Das ist der Strom bei R_3 = 200 Ω. Bei einem Bruch fällt R_3 ganz weg.' },
    { ask: 3, v: (1000 * p.U) / p.b, msg: 'R_1 liegt immer noch in Reihe: I = U : (R_1 + R_2).' },
  ],
  tipps: () => [
    'Bei R_3 = 0 Ω ist die Gruppe überbrückt. Dann begrenzt nur R_1 den Strom.',
    'R = U : I im Punkt P. Dann R_23 = R − R_1.',
    '1 : R_2 = 1 : R_23 − 1 : R_3. Beim Bruch bleiben R_1 und R_2 in Reihe.',
  ],
  loesung: (p) => {
    const i0 = i34(p, 0), r = (1000 * p.U) / p.y, g = r - p.a;
    return [
      `Formel ohne Zahlen: ${eq(`${ev('R')} = R_1 + R_2 · R_3 : (R_2 + R_3)`)} und ${eq(`${st('I')} = ${sp('U')} : ${ev('R')}`)}`,
      `a) Anfang der Kurve: R_3 = 0 Ω, ${st(`I = ${fmt(i0)} mA`)}. ${eq(`R_1 = ${V(p.U)} : ${fmt(i0)} mA = <b>${om(p.a)}</b>`)}`,
      `b) Punkt P: ${st(`I = ${p.y} mA`)}. ${eq(`${ev('R')} = ${V(p.U)} : ${p.y} mA = ${ev(om(r))}`)}`,
      `c) ${eq(`${ev('R_23')} = R − R_1 = ${om(r)} − ${om(p.a)} = ${ev(om(g))}`)}, ${eq(`1 : R_2 = 1 : ${om(g)} − 1 : ${om(p.x)}`)} → ${eq(`R_2 = <b>${om(p.b)}</b>`)}`,
      `d) R_3 fällt weg: ${eq(`${st('I')} = ${V(p.U)} : (${om(p.a)} + ${om(p.b)}) = ${st(fmt((1000 * p.U) / (p.a + p.b)) + ' mA')}`)}`,
      'Diesem Wert nähert sich die Kurve, wenn R_3 immer grösser wird. Darum wird sie rechts flach.',
    ];
  },
  loesungsbild: (p) => {
    const r = par(p.b, p.x), I = p.y / 1000;
    return schaltung(S(R('R_1', p.a, { u: `U_1 = ${V(p.a * I)}` }), { ...P(R('R_2', p.b), R('R_3', p.x)), u: `U_23 = ${V(r * I)}` }), { U: `U = ${V(p.U)}`, I: `${p.y} mA`, titel: 'Schaltung im Punkt P' });
  },
});

// ---------- gm35: Verbindungsliste statt Schaltplan ----------
type G35 = { U: number; r: number[]; zeilen: number[]; dreh: boolean[]; o: number[][] };
const w35 = (p: G35) => {
  const [a, b, c, d, e] = p.r, r34 = c + d, g = par(b, r34), Rg = a + g + e, I = p.U / Rg, U = g * I;
  return { r34, g, Rg, I, U, I2: U / b, I3: U / r34 };
};
const ENDEN = [['A', 'B'], ['B', 'C'], ['B', 'D'], ['D', 'C'], ['C', 'E']];
const T35: Task = task<G35>({
  id: 'gm35', karte: 'zweig', stufe: 3, familie: 'kette', title: 'Verbindungsliste: Zeichne den Schaltplan selbst', src: 'Kreativ · Schaltplan selbst zeichnen',
  gen: erst<G35>({ U: 24, r: [20, 60, 10, 20, 8], zeilen: [3, 0, 4, 1, 2], dreh: [true, false, true, false, false], o: [[1, 0, 2, 3]] }, () => {
    const [U, ...r] = pick([[24, 20, 60, 10, 20, 8], [12, 10, 40, 15, 25, 10], [24, 30, 100, 60, 40, 20], [24, 12, 30, 40, 20, 8]]);
    return { U, r, zeilen: mischen([0, 1, 2, 3, 4]), dreh: Array.from({ length: 5 }, () => Math.random() < 0.5), o: ord(4) };
  }),
  text: (p) => `Der Schaltplan ist verloren. Es gibt nur noch eine Liste: Sie sagt, zwischen welchen Punkten jeder Widerstand liegt. Die Quelle mit ${sp('U = ' + V(p.U))} ist an A (Plus) und E (Minus) angeschlossen.` +
    tab(['Bauteil', 'Wert', 'liegt zwischen'], p.zeilen.map((i) => { const [x, y] = ENDEN[i]; return [`R_${i + 1}`, om(p.r[i]), p.dreh[i] ? `${y} und ${x}` : `${x} und ${y}`]; })) +
    `Zeichne zuerst die Punkte A bis E und dann die Widerstände dazwischen. a) Was liegt parallel zu R_2? b) Ersatzwiderstand ${ev('R')} der ganzen Schaltung? c) Gesamtstrom ${st('I')}? d) Spannung zwischen B und C? e) Strom durch R_3?`,
  asks: (p) => {
    const w = w35(p);
    return [
      W('a) parallel zu R_2', p.o[0], 'R_3 und R_4 in Reihe', [
        ['R_3 und R_4 parallel', 'R_3 endet bei D, und dort beginnt R_4. An D hängt sonst nichts. Also liegen die zwei in Reihe.'],
        ['R_1 und R_5 in Reihe', 'R_1 liegt vor B, R_5 nach C. Durch beide fliesst der ganze Strom.'],
        ['R_4 und R_5 in Reihe', 'Zwischen R_4 und R_5 liegt der Knoten C. Dort kommt auch R_2 dazu.'],
      ]),
      { k: 'b) R', unit: 'Ω', v: w.Rg }, { k: 'c) I', unit: 'mA', v: 1000 * w.I }, { k: 'd) U_BC', unit: 'V', v: w.U }, { k: 'e) I_3', unit: 'mA', v: 1000 * w.I3 },
    ];
  },
  fehler: (p) => {
    const w = w35(p), [a, b, c, d, e] = p.r;
    return [
      { ask: 1, v: a + b + c + d + e, msg: 'Du hast alles in Reihe gerechnet. Zwischen B und C gibt es aber zwei Wege.' },
      { ask: 1, v: a + par(b, c, d) + e, msg: 'R_3 und R_4 liegen hintereinander: zuerst addieren, dann parallel zu R_2.' },
      { ask: 2, v: w.I, msg: 'Das ist der Strom in A. Gefragt sind mA.' },
      { ask: 3, v: p.U, msg: 'U liegt zwischen A und E. An R_1 und R_5 fällt auch Spannung ab.' },
      { ask: 4, v: 1000 * w.I2, msg: 'Das ist der Strom durch R_2. Durch R_3 fliesst U_BC : (R_3 + R_4).' },
      { ask: 4, v: (1000 * w.U) / c, msg: 'U_BC liegt an R_3 und R_4 zusammen, nicht an R_3 allein.' },
      { ask: 4, v: 500 * w.I, msg: 'Halb und halb nur bei zwei gleichen Zweigen. Rechne U_BC : (R_3 + R_4).' },
    ];
  },
  tipps: () => [
    'Zwischen B und C gibt es zwei Wege: direkt über R_2, oder über D mit R_3 und R_4.',
    'R_34 = R_3 + R_4. Dann parallel zu R_2. Zum Schluss R_1 und R_5 dazuzählen.',
    'I = U : R, U_BC = I · R_234, I_3 = U_BC : R_34.',
  ],
  loesung: (p) => {
    const w = w35(p), [a, b, c, d, e] = p.r;
    return [
      `Formel ohne Zahlen: ${eq(`${ev('R')} = R_1 + R_2 · R_34 : (R_2 + R_34) + R_5`)} mit ${eq('R_34 = R_3 + R_4')}`,
      'a) R_3 geht von B nach D, R_4 von D nach C. Zusammen sind sie der zweite Weg von B nach C: <b>R_3 und R_4 in Reihe</b>.',
      `b) ${eq(`R_34 = ${om(c)} + ${om(d)} = ${om(w.r34)}`)}, ${eq(`R_234 = ${om(b)} · ${om(w.r34)} : (${om(b)} + ${om(w.r34)}) = ${om(w.g)}`)}, ${eq(`${ev('R')} = ${om(a)} + ${om(w.g)} + ${om(e)} = ${ev(om(w.Rg))}`)}`,
      `c) ${eq(`${st('I')} = ${V(p.U)} : ${om(w.Rg)} = ${st(mA(w.I))}`)}`,
      `d) ${eq(`${sp('U_BC')} = ${mA(w.I)} · ${om(w.g)} = ${sp(V(w.U))}`)}`,
      `e) ${eq(`${st('I_3')} = ${V(w.U)} : ${om(w.r34)} = ${st(mA(w.I3))}`)}. Kontrolle: ${eq(`I_2 = ${V(w.U)} : ${om(b)} = ${mA(w.I2)}`)}, zusammen ${mA(w.I2 + w.I3)}.`,
    ];
  },
  loesungsbild: (p) => {
    const w = w35(p), [a, b, c, d, e] = p.r;
    return schaltung(S(R('R_1', a), { ...P(R('R_2', b), S(R('R_3', c), R('R_4', d))), u: `U_BC = ${V(w.U)}` }, R('R_5', e)), { U: `U = ${V(p.U)}`, I: mA(w.I), titel: 'Schaltplan nach der Verbindungsliste' });
  },
});

// ---------- gm36: zwei ungleiche Lampen an 12 V, Parallelwiderstand gesucht ----------
type G36 = { i1: number; i2: number; o: number[][] };
const T36: Task = task<G36>({
  id: 'gm36', karte: 'zweig', stufe: 3, familie: 'umgekehrt', knobel: true, title: 'Zwei ungleiche Lampen richtig betreiben', src: 'Kreativ · Schaltplan selbst zeichnen',
  gen: erst<G36>({ i1: 0.5, i2: 0.3, o: [[1, 0, 2]] }, () => {
    const [i1, i2] = mischen(pick([[0.5, 0.3], [0.5, 0.25], [0.6, 0.3], [0.8, 0.5], [0.5, 0.1], [1, 0.6]]));
    return { i1, i2, o: ord(3) };
  }),
  text: (p) => `Du hast zwei verschiedene 6-V-Lampen. Lampe L_1 braucht bei 6 V genau ${fmt(p.i1)} A, Lampe L_2 braucht bei 6 V genau ${fmt(p.i2)} A. Du schaltest beide in Reihe an ${sp('U = 12 V')}. So bekommt keine Lampe genau 6 V. Mit einem Widerstand R_P parallel zu einer der Lampen läuft alles richtig: Beide Lampen haben dann genau 6 V. Zeichne zuerst den Schaltplan mit R_P. a) Zu welcher Lampe gehört R_P parallel? b) Welcher Strom ${st('I_P')} fliesst durch R_P? c) Wie gross ist R_P? d) Welche Leistung P muss R_P aushalten?`,
  asks: (p) => {
    const kl = p.i1 < p.i2 ? 1 : 2, gr = 3 - kl, I = Math.abs(p.i1 - p.i2);
    return [
      W('a) R_P parallel zu', p.o[0], `Lampe L_${kl}`, [
        [`Lampe L_${gr}`, `L_${gr} braucht schon mehr Strom. Mit R_P würde dort noch mehr Strom nötig, und L_${kl} bekäme zu viel.`],
        ['beiden Lampen zusammen', 'Dann ändert sich an der Aufteilung zwischen den Lampen nichts. R_P liegt einfach an 12 V.'],
      ]),
      { k: 'b) I_P', unit: 'A', v: I }, { k: 'c) R_P', unit: 'Ω', v: 6 / I }, { k: 'd) P', unit: 'W', v: 6 * I },
    ];
  },
  fehler: (p) => {
    const I = Math.abs(p.i1 - p.i2);
    return [
      { ask: 1, v: p.i1 + p.i2, msg: 'Die Lampen liegen in Reihe. Ihre Ströme addiert man nicht. R_P führt den Unterschied.' },
      { ask: 2, v: 12 / I, msg: 'An R_P liegen nur 6 V, weil er parallel zu einer 6-V-Lampe ist.' },
      { ask: 2, v: 6 / Math.min(p.i1, p.i2), msg: 'Das ist der Widerstand der schwächeren Lampe. Durch R_P fliesst nur der Unterschied der Ströme.' },
      { ask: 3, v: 12 * I, msg: 'An R_P liegen 6 V, nicht 12 V.' },
    ];
  },
  tipps: () => [
    'Beide Lampen sollen 6 V haben und ihren richtigen Strom. In der Zuleitung fliesst aber überall derselbe Strom.',
    'Die Lampe mit dem kleineren Strom bekommt einen Umweg daneben. Der Umweg führt den Rest.',
    'I_P = grosser Strom − kleiner Strom. An R_P liegen 6 V: R_P = 6 V : I_P, P = 6 V · I_P.',
  ],
  loesung: (p) => {
    const kl = p.i1 < p.i2 ? 1 : 2, gr = 3 - kl, a = Math.max(p.i1, p.i2), b = Math.min(p.i1, p.i2), I = a - b;
    return [
      `Formel ohne Zahlen: ${eq(`${st('I_P')} = ${st('I_' + gr)} − ${st('I_' + kl)}`)}, ${eq(`R_P = ${sp('U_P')} : ${st('I_P')}`)} und ${eq(`P = ${sp('U_P')} · ${st('I_P')}`)}`,
      `a) L_${gr} braucht ${fmt(a)} A. Dieser Strom fliesst in der ganzen Zuleitung. L_${kl} verträgt nur ${fmt(b)} A. Der Rest muss an ihr vorbei: R_P parallel zu <b>Lampe L_${kl}</b>.`,
      `b) ${eq(`${st('I_P')} = ${fmt(a)} A − ${fmt(b)} A = ${st(fmt(I) + ' A')}`)}`,
      `c) ${eq(`R_P = ${sp('6 V')} : ${fmt(I)} A = <b>${om(6 / I)}</b>`)}`,
      `d) ${eq(`P = 6 V · ${fmt(I)} A = <b>${fmt(6 * I)} W</b>`)}`,
      `Ohne R_P bekäme L_${kl} mehr als 6 V, weil sie den grösseren Widerstand hat. Sie würde bald durchbrennen.`,
    ];
  },
  loesungsbild: (p) => {
    const a = Math.max(p.i1, p.i2), b = Math.min(p.i1, p.i2), kl = p.i1 < p.i2 ? 1 : 2;
    const lampe = (n: number, i: number) => R(`L_${n}`, undefined, { typ: 'lampe', w: `6 V, ${fmt(i)} A` });
    const gruppe = { ...P(lampe(kl, b), R('R_P', 6 / (a - b))), u: '6 V' }, allein = lampe(3 - kl, a);
    return schaltung(kl === 1 ? S(gruppe, allein) : S(allein, gruppe), { U: 'U = 12 V', I: `${fmt(a)} A`, titel: 'Zwei Lampen mit Parallelwiderstand' });
  },
});

export const ABWECHSLUNG2: Task[] = sauber([T33, T34, T35, T36]);
