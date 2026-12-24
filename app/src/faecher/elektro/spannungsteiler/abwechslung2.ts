// Abwechslung Runde 2 (22.12.2026): Messreihe mit Ablesefehler, Kennlinie umgekehrt, Fühler mit Wertetabelle,
// Schleifdraht mit ρ aus dem Tabellenbuch. Eigene Aufgaben. Nachgerechnet in tests/abwechslung2-a01-schaltungen-buch.test.ts.
import { task, type Task } from '../../../core/types';
import { C } from '../../../core/draw/svg';
import { eq, f, l, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { diagramm } from '../leistung/bilder-ap';
import { tab } from '../reihenschaltung/tabelle';
import { teiler } from './bilder';

const V = (x: number, d?: number) => `${fmt(x, d)} V`;
const kO = (x: number) => (x < 1 ? `${fmt(1000 * x, 0)} Ω` : `${fmt(x)} kΩ`);
const par = (a: number, b: number) => (a * b) / (a + b);

// ---------- st15: Messreihe mit Last, ein Wert falsch abgelesen ----------
/** R in kΩ. z = falsche Zeile (1–4), q = Faktor des Ablesefehlers. */
type S15 = { U: number; r1: number; r2: number; rl: number[]; z: number; q: number };
const w15 = (p: S15) => {
  const u20 = (p.U * p.r2) / (p.r1 + p.r2), u = p.rl.map((x) => (p.U * par(p.r2, x)) / (p.r1 + par(p.r2, x)));
  return { u20, u, zeigt: u.map((x, i) => (i === p.z ? Math.round(x * p.q * 10) / 10 : Math.round(x * 100) / 100)) };
};
const T15: Task = task<S15>({
  id: 'st15', karte: 'belastet', stufe: 3, familie: 'fehler', title: 'Messreihe mit Last: Ein Wert ist falsch', src: 'Kreativ · Fehlersuche mit Messwerten',
  gen: erst<S15>({ U: 24, r1: 2, r2: 2, rl: [10, 4, 2, 1], z: 2, q: 1.2 }, () => ({
    ...pick([{ U: 24, r1: 2, r2: 2, rl: [10, 4, 2, 1] }, { U: 12, r1: 1, r2: 1, rl: [5, 2, 1, 0.5] }, { U: 24, r1: 1, r2: 2, rl: [10, 4, 2, 1] }, { U: 24, r1: 3, r2: 1.5, rl: [10, 6, 3, 1.5] }]),
    z: pick([1, 2, 3]), q: pick([0.8, 1.2]),
  })),
  text: (p) => {
    const w = w15(p);
    return `Ein Spannungsteiler liegt an ${l('U = ' + V(p.U))}. R1 = ${kO(p.r1)} ist oben, R2 ist unten. Der Aufdruck von R2 ist verbrannt. Du misst die Spannung an R2, zuerst ohne Last, dann mit verschiedenen Lasten RL.` +
      tab(['RL', 'Spannung an R2'], [['ohne Last', V(w.u20)], ...p.rl.map((x, i) => [kO(x), V(w.zeigt[i])])]) +
      'Genau ein Wert mit Last ist falsch abgelesen. a) Wie gross ist R2? Nimm die Zeile ohne Last. b) Bei welcher Last ist der Wert falsch? c) Welcher Wert müsste dort stehen?';
  },
  asks: (p) => {
    const w = w15(p);
    return [
      { k: 'a) R2', unit: 'kΩ', v: p.r2 },
      { kind: 'choice', k: 'b) falsch bei RL =', opts: p.rl.map(kO), a: p.z, why: w.u.map((x, i) => (i === p.z ? undefined : `R2 parallel ${kO(p.rl[i])} ergibt ${kO(par(p.r2, p.rl[i]))}. Damit rechnet man ${V(x)}. Der Wert stimmt.`)) },
      { k: 'c) U2L richtig', unit: 'V', v: w.u[p.z] },
    ];
  },
  fehler: (p) => {
    const w = w15(p), x = p.rl[p.z];
    return [
      { ask: 0, v: (p.r1 * (p.U - w.u20)) / w.u20, msg: 'Verhältnis verkehrt: R2 : R1 = U2 : U1.' },
      { ask: 0, v: p.r1 * (w.u20 / p.U), msg: 'An R1 liegt nicht die ganze Spannung, sondern U − U2.' },
      { ask: 2, v: w.zeigt[p.z], msg: 'Das ist der falsche Wert aus der Tabelle. Rechne ihn neu.' },
      { ask: 2, v: (p.U * x) / (p.r1 + x), msg: 'Du hast R2 vergessen. Die Last liegt parallel zu R2.' },
      { ask: 2, v: w.u20, msg: 'Das ist die Spannung ohne Last. Mit Last ist sie kleiner.' },
    ];
  },
  tipps: () => [
    'Ohne Last ist es eine Reihenschaltung: U1 = U − U2 und R2 : R1 = U2 : U1.',
    'Mit Last: R2L = R2 · RL : (R2 + RL), dann U2L = U · R2L : (R1 + R2L).',
    'Rechne jede Zeile nach. Drei Werte stimmen, einer nicht.',
  ],
  loesung: (p) => {
    const w = w15(p), g = par(p.r2, p.rl[p.z]);
    return [
      `Formel ohne Zahlen: ${eq('R2L = R2 · RL : (R2 + RL)')} und ${eq(`${f('U2L')} = ${l('U')} · R2L : (R1 + R2L)`)}`,
      `a) ${eq(`${f('U1')} = ${V(p.U)} − ${V(w.u20)} = ${V(p.U - w.u20)}`)}, ${eq(`R2 = R1 · ${f('U2')} : ${f('U1')} = ${kO(p.r1)} · ${V(w.u20)} : ${V(p.U - w.u20)} = <b>${kO(p.r2)}</b>`)}`,
      tab(['RL', 'R2L', 'soll', 'abgelesen'], p.rl.map((x, i) => [kO(x), kO(par(p.r2, x)), V(w.u[i]), i === p.z ? `<b>${V(w.zeigt[i])}</b>` : V(w.zeigt[i])])),
      `b) Falsch ist die Zeile mit <b>RL = ${kO(p.rl[p.z])}</b>.`,
      `c) ${eq(`${f('U2L')} = ${V(p.U)} · ${kO(g)} : (${kO(p.r1)} + ${kO(g)}) = ${f(V(w.u[p.z]))}`)}`,
      'Merke: Je kleiner RL, desto tiefer sinkt die Spannung am Abgriff.',
    ];
  },
  loesungsbild: (p) => teiler({ U: `U = ${V(p.U)}`, R1: kO(p.r1), R2: kO(p.r2), RL: kO(p.rl[p.z]), U2: `U2L = ${V(w15(p).u[p.z])}`, pol: true }),
});

// ---------- st16: Potentiometer für eine gewünschte Spannung einstellen, R_L aus dem Diagramm (al14 liest nur ab) ----------
/** q = RL : R. Bei 50 % liegt U2L genau auf dem Gitter. A = Gerade, wenn gerade = true. */
type S16 = { U: number; q: number; R: number; gerade: boolean; o: number[][] };
const u16 = (p: S16, x: number) => (p.U * x) / (1 + (x * (1 - x)) / p.q);
const bild16 = (p: S16, loes: boolean) => {
  const nam = p.gerade ? 'AB' : 'BA';
  return diagramm({
    titel: 'Spannung am Schleifer über der Stellung', x: [0, 100, 10, 2], y: [0, p.U, p.U > 12 ? 2 : 1, 2], xn: 'Schleifer in %', yn: 'U2 in V', h: 420,
    kurven: [
      { pts: [[0, 0], [100, p.U]], farbe: loes ? C.GRAU : C.INK, name: nam[0], nx: 26, ny: p.U * 0.32 },
      { pts: Array.from({ length: 101 }, (_, i) => [i, u16(p, i / 100)] as [number, number]), farbe: loes ? C.F : C.INK, name: nam[1], nx: 74, ny: u16(p, 0.7) - p.U * 0.06 },
    ],
    punkte: loes ? [{ x: (100 * u16(p, 0.5)) / p.U, y: u16(p, 0.5), lot: true }, { x: 50, y: u16(p, 0.5), lot: true }] : [],
  });
};
const T16: Task = task<S16>({
  id: 'st16', karte: 'belastet', stufe: 3, familie: 'umgekehrt', title: 'Potentiometer einstellen: ohne Last und mit Last', src: 'Kreativ · Diagramm umgekehrt',
  gen: erst<S16>({ U: 10, q: 1, R: 1, gerade: false, o: [[2, 0, 3, 1]] }, () => {
    const [U, q] = pick([[10, 1], [12, 0.5], [12, 0.25], [24, 0.5], [24, 0.25]]);
    return { U, q, R: pick([1, 2, 10]), gerade: pick([true, false]), o: ord(4) };
  }),
  draw: (p) => bild16(p, false),
  text: (p) => `Ein Potentiometer mit R = ${kO(p.R)} liegt an ${l('U = ' + V(p.U))}. Du schiebst den Schleifer von unten (0 %) nach oben (100 %) und misst die Spannung zwischen Schleifer und unterem Anschluss. Eine Messreihe ist ohne Last, eine mit der Last RL. Die Last braucht genau ${f(V(u16(p, 0.5)))}. a) Bei welcher Stellung hättest du diese Spannung ohne Last? b) Welche Stellung braucht es mit Last? c) Wie gross ist in Stellung b) der Ersatzwiderstand R2L von unterem Teil und Last? d) Wie gross ist RL? e) Wo sind beide Kurven gleich?`,
  asks: (p) => {
    const u = u16(p, 0.5), h = p.R / 2, rl = p.q * p.R;
    return [
      { k: 'a) ohne Last', unit: '%', v: (100 * u) / p.U, tol: 0.04 },
      { k: 'b) mit Last', unit: '%', v: 50, tol: 0.03 },
      { k: 'c) R2L', unit: 'kΩ', v: par(h, rl), tol: 0.03, d: 3 },
      { k: 'd) RL', unit: 'kΩ', v: rl, tol: 0.05 },
      W('e) gleich bei', p.o[0], '0 % und 100 %', [
        ['50 %, genau in der Mitte', 'In der Mitte liegen die Kurven klar auseinander.'],
        ['nur bei 0 %', 'Dort ist die Spannung 0 V, das stimmt. Es gibt aber noch eine zweite Stelle.'],
        ['nur bei 100 %', 'Dort liegt die Last direkt an U, das stimmt. Es gibt aber noch eine zweite Stelle.'],
      ]),
    ];
  },
  fehler: (p) => {
    const u = u16(p, 0.5), h = p.R / 2;
    return [
      { ask: 0, v: 50, msg: 'Das ist die Kurve mit Last. Ohne Last ist die Kennlinie eine Gerade.' },
      { ask: 1, v: (100 * u) / p.U, msg: 'Das ist die Gerade, also ohne Last. Mit Last sinkt die Spannung. Du musst weiter nach oben schieben.' },
      { ask: 2, v: h, msg: 'Das ist nur der untere Teil. Die Last liegt parallel dazu.' },
      { ask: 2, v: (h * (p.U - u)) / u, msg: 'Verhältnis verkehrt: R2L : R1 = U2L : (U − U2L).' },
      { ask: 2, v: (p.R * u) / (p.U - u), msg: 'Oben liegt nur die Hälfte: R1 = R : 2.' },
      { ask: 3, v: par(h, p.q * p.R), msg: 'Das ist R2L. Darin steckt noch R2. Rechne 1 : RL = 1 : R2L − 1 : R2.' },
    ];
  },
  tipps: () => [
    'Zieh bei der gewünschten Spannung eine waagrechte Linie. Ohne Last ist die Kennlinie eine Gerade, die Last zieht die Spannung nach unten.',
    'In Stellung b) sind R1 und R2 je die Hälfte von R. Verhältnis: R2L : R1 = U2L : (U − U2L).',
    'R2L ist R2 parallel RL. Also 1 : RL = 1 : R2L − 1 : R2.',
  ],
  loesung: (p) => {
    const u = u16(p, 0.5), h = p.R / 2, rl = p.q * p.R, g = par(h, rl), [ohne, mit] = p.gerade ? ['A', 'B'] : ['B', 'A'];
    return [
      `Formel ohne Zahlen: ${eq(`R2L = R1 · ${f('U2L')} : (${l('U')} − ${f('U2L')})`)} und ${eq('1 : RL = 1 : R2L − 1 : R2')}`,
      `a) Ohne Last gilt die Gerade (Kurve ${ohne}). Bei ${V(u)} liest man <b>${fmt((100 * u) / p.U)} %</b>. Kontrolle: ${eq(`${V(u)} : ${V(p.U)} = ${fmt(u / p.U)}`)}`,
      `b) Mit Last gilt die gekrümmte Kurve ${mit}. Bei ${V(u)} liest man <b>50 %</b>. Die Last zieht die Spannung hinunter, also muss der Schleifer höher stehen.`,
      `c) Bei 50 % sind R1 und R2 gleich: ${eq(`${kO(p.R)} : 2 = ${kO(h)}`)}. ${eq(`R2L = ${kO(h)} · ${V(u)} : ${V(p.U - u)} = <b>${fmt(g, 3)} kΩ</b>`)}`,
      `d) ${eq(`1 : RL = 1 : ${fmt(g, 3)} kΩ − 1 : ${fmt(h)} kΩ`)} → ${eq(`RL = <b>${fmt(rl)} kΩ</b>`)}`,
      'e) Bei <b>0 % und 100 %</b>. Ganz unten ist die Last kurzgeschlossen (0 V). Ganz oben liegt sie direkt an U.',
    ];
  },
  loesungsbild: (p) => bild16(p, true),
});

// ---------- st17: Heissleiter OBEN im Spannungsteiler, Wertetabelle (al18: unten, mit Kennlinie) ----------
/** Werte eines NTC-Fühlers (Beispielwerte der Aufgabe) in kΩ. */
const NTC: [number, number][] = [[0, 33], [25, 10], [50, 3.6], [75, 1.5]];
/** R2 = fester Widerstand unten in kΩ. */
type S17 = { U: number; R2: number; k: number; o: number[][] };
const u17 = (p: S17, i: number) => (p.U * p.R2) / (p.R2 + NTC[i][1]);
const T17: Task = task<S17>({
  id: 'st17', karte: 'unbelastet', stufe: 2, familie: 'kette', title: 'Motor wird warm: Spannung soll steigen', src: 'Kreativ · Schaltplan selbst zeichnen, Wertetabelle',
  gen: erst<S17>({ U: 5, R2: 10, k: 2, o: [[1, 0, 2, 3], [2, 0, 1]] }, () => ({ U: pick([5, 10, 3.3]), R2: pick([10, 4.7]), k: pick([0, 2]), o: ord(4, 3) })),
  text: (p) => `Eine Steuerung überwacht die Temperatur eines Motors. Die gemessene Spannung soll steigen, wenn der Motor warm wird. Darum liegt der Heissleiter (NTC) R1 oben am Pluspol. Beim Heissleiter sinkt der Widerstand, wenn er warm wird. Unten am Minuspol liegt in Reihe dazu ein fester Widerstand R2 = ${kO(p.R2)}. Der Teiler hängt an ${l('U = ' + V(p.U))}. Die Steuerung misst die Spannung ${f('U2')} am festen Widerstand R2. Sie braucht dafür fast keinen Strom. Werte des Heissleiters:` +
    tab(['Temperatur', 'R1'], NTC.map(([t, r]) => [`${t} °C`, kO(r)])) +
    `Zeichne zuerst den Schaltplan mit dem Abgriff. a) ${f('U2')} bei 25 °C? b) ${f('U2')} bei 75 °C? c) Die Steuerung misst ${f(V(u17(p, p.k)))}. Wie warm ist der Motor? d) Das Kabel zum Heissleiter bricht. Welche Spannung misst die Steuerung?`,
  asks: (p) => [
    { k: 'a) U2 bei 25 °C', unit: 'V', v: u17(p, 1) },
    { k: 'b) U2 bei 75 °C', unit: 'V', v: u17(p, 3) },
    W('c) Temperatur', p.o[0], `${NTC[p.k][0]} °C`, [0, 1, 2, 3].filter((i) => i !== p.k).map((i) => [`${NTC[i][0]} °C`, `Bei ${NTC[i][0]} °C hat der Heissleiter ${kO(NTC[i][1])}. Das gibt ${V(u17(p, i))}.`] as [string, string])),
    W('d) Kabelbruch', p.o[1], '0 V, gar keine Spannung', [
      [`${V(p.U)}, die volle Spannung`, 'Das wäre bei einem Kurzschluss im Heissleiter. Beim Bruch hat der Abgriff keine Verbindung mehr zu Plus.'],
      [`${V(p.U / 2)}, die halbe Spannung`, 'Halb und halb gilt nur bei R1 = R2. Beim Bruch ist R1 unendlich gross.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: p.U - u17(p, 1), msg: 'Das ist die Spannung am Heissleiter. Gefragt ist die an R2.' },
    { ask: 1, v: p.U - u17(p, 3), msg: 'Das ist die Spannung am Heissleiter. Gefragt ist die an R2.' },
    { ask: 0, v: (p.U * p.R2) / NTC[1][1], msg: 'Teile durch die Summe R1 + R2, nicht nur durch R1.' },
    { ask: 1, v: u17(p, 1) * 3, msg: 'Die Spannung ist nicht proportional zur Temperatur. Nimm R1 bei 75 °C aus der Tabelle.' },
  ],
  tipps: () => [
    'Schaltplan: Plus, Heissleiter R1, Abgriff, R2, Minus. Das ist ein unbelasteter Spannungsteiler.',
    'U2 = U · R2 : (R1 + R2). R1 liest du in der Tabelle.',
    'c) Suche die Temperatur, bei der die Formel genau diese Spannung gibt. d) Bei einem Bruch fliesst kein Strom.',
  ],
  loesung: (p) => {
    const z = (i: number) => eq(`${f('U2')} = ${V(p.U)} · ${kO(p.R2)} : (${kO(NTC[i][1])} + ${kO(p.R2)}) = ${f(V(u17(p, i)))}`);
    return [
      `Formel ohne Zahlen: ${eq(`${f('U2')} = ${l('U')} · R2 : (R1 + R2)`)}`,
      `a) Bei 25 °C ist R1 = 10 kΩ: ${z(1)}`,
      `b) Bei 75 °C ist R1 = 1,5 kΩ: ${z(3)}`,
      `c) Umgekehrt: ${eq(`R1 = R2 · (${l('U')} − ${f('U2')}) : ${f('U2')} = ${kO(p.R2)} · ${V(p.U - u17(p, p.k))} : ${V(u17(p, p.k))} = ${kO(NTC[p.k][1])}`)}. In der Tabelle: <b>${NTC[p.k][0]} °C</b>.`,
      'd) Kein Strom, also keine Spannung an R2. Die Steuerung misst <b>0 V</b>.',
      'Gut für die Steuerung: Zwischen 0 °C und 75 °C misst sie nie 0 V. Kommen trotzdem 0 V, ist das Kabel gebrochen.',
    ];
  },
  loesungsbild: (p) => teiler({ U: `U = ${V(p.U)}`, R1: '10 kΩ', R2: kO(p.R2), U2: `U2 = ${V(u17(p, 1))}`, U1: `U1 = ${V(p.U - u17(p, 1))}`, pol: true, ntc: 'R1' }),
});

// ---------- st18: Schleifdraht auf dem Lineal, ρ aus dem Tabellenbuch ----------
/** ρ_20 von Konstantan nach Tabellenbuch Metall S. 124 (Seitenbild geprüft). */
const RHO_K = 0.49;
type S18 = { U: number; U2: number; d: number; o: number[][] };
export const messdraht = (d: number, len = 1) => (RHO_K * len) / ((Math.PI * d * d) / 4);
const T18: Task = task<S18>({
  id: 'st18', karte: 'poti', stufe: 2, familie: 'umgekehrt', title: 'Potentiometer aus einem Draht', src: 'Kreativ · Skizze selbst machen · ρ nach Tabellenbuch Metall 2022, S. 124',
  gen: erst<S18>({ U: 4.5, U2: 1.8, d: 0.3, o: [[1, 2, 0]] }, () => {
    // Dünner Draht, kleine Spannung: Er bleibt handwarm, man fasst ihn mit der Messleitung an.
    const [U, U2] = pick([[4.5, 1.8], [3, 0.9], [4.5, 2.7], [3, 1.2], [3, 0.75], [4.5, 0.9]]);
    return { U, U2, d: pick([0.2, 0.3]), o: ord(3) };
  }),
  text: (p) => `Du spannst einen blanken Draht aus Konstantan der Länge nach auf ein Lineal, von 0 cm bis 100 cm. Der Draht hat ${l(`d = ${fmt(p.d)} mm`)}. Bei 0 cm ist der Minuspol angeschlossen, bei 100 cm der Pluspol. Die Spannung ist ${l('U = ' + V(p.U))}. Ein Voltmeter hängt mit einer Leitung am Minuspol. Mit der zweiten Leitung fährst du dem Draht entlang. Das Voltmeter braucht fast keinen Strom. Mach zuerst eine Skizze. a) Bei welcher Marke auf dem Lineal zeigt es ${f(V(p.U2))}? b) Hol den spezifischen Widerstand ρ von Konstantan im Tabellenbuch (Stoffwerte von festen Stoffen, bei 20 °C). c) Wie gross ist der Widerstand R des ganzen Drahts? d) Welcher Strom ${m('I')} fliesst im Draht? e) Du nimmst einen dickeren Draht. Was passiert mit der Marke aus a)?`,
  asks: (p) => {
    const Rd = messdraht(p.d);
    return [
      { k: 'a) Marke', unit: 'cm', v: (100 * p.U2) / p.U },
      { k: 'b) ρ', unit: 'Ω · mm²/m', v: RHO_K, exakt: true, d: 2 },
      { k: 'c) R', unit: 'Ω', v: Rd },
      { k: 'd) I', unit: 'A', v: p.U / Rd, d: 3 },
      W('e) Marke', p.o[0], 'Sie bleibt am gleichen Ort', [
        ['Sie rückt näher zum Minuspol', 'Der dicke Draht hat weniger Widerstand, aber unten und oben gleich viel weniger. Das Verhältnis bleibt.'],
        ['Sie rückt näher zum Pluspol', 'Es fliesst mehr Strom, aber der Widerstand pro cm ist kleiner. Das hebt sich genau auf.'],
      ]),
    ];
  },
  fehler: (p) => {
    const Rd = messdraht(p.d);
    return [
      { ask: 0, v: 100 - (100 * p.U2) / p.U, msg: 'Das ist die Länge bis zum Pluspol. Das Voltmeter hängt am Minuspol, also bei 0 cm.' },
      { ask: 0, v: p.U2 / p.U, msg: 'Das ist der Anteil. Mal 100 cm gibt die Marke.' },
      { ask: 1, v: 8.89, msg: 'Das ist die Dichte ϱ. Du brauchst die Spalte «Spezif. Widerstand», auch mit ϱ geschrieben.' },
      { ask: 1, v: 0.0179, msg: 'Das ist Kupfer. Gesucht ist die Zeile Konstantan.' },
      { ask: 2, v: Rd * 100, msg: 'Die Länge muss in m stehen: 100 cm = 1 m.' },
      { ask: 2, v: Rd / 4, msg: 'Du hast den Durchmesser als Radius genommen: A = π · d² : 4.' },
      { ask: 3, v: p.U2 / Rd, msg: 'Am ganzen Draht liegt U, nicht U2.' },
    ];
  },
  tipps: () => [
    'Der Draht ist ein Potentiometer, die Messleitung ist der Schleifer. Der Widerstand wächst gleichmässig mit der Länge.',
    'Anteil = U2 : U. Dieser Anteil gilt auch für die Länge ab dem Minuspol.',
    'R = ρ · l : A mit A = π · d² : 4 und l in m. Dann I = U : R.',
  ],
  loesung: (p) => {
    const Rd = messdraht(p.d), q = `${fmt((Math.PI * p.d * p.d) / 4, 4)} mm²`;
    return [
      `Formel ohne Zahlen: ${eq(`Marke = l · ${f('U2')} : ${l('U')}`)} und ${eq('R = ρ · l : A')}`,
      `a) ${eq(`Marke = 100 cm · ${V(p.U2)} : ${V(p.U)} = <b>${fmt((100 * p.U2) / p.U)} cm</b>`)}`,
      'b) Tabellenbuch, Stoffwerte von festen Stoffen, Zeile Konstantan: <b>ρ = 0,49 Ω · mm²/m</b>',
      `c) ${eq(`A = π · (${fmt(p.d)} mm)² : 4 = ${q}`)}, ${eq(`R = 0,49 Ω · mm²/m · 1 m : ${q} = <b>${fmt(Rd)} Ω</b>`)}`,
      `d) ${eq(`${m('I')} = ${V(p.U)} : ${fmt(Rd)} Ω = ${m(fmt(p.U / Rd, 3) + ' A')}`)}`,
      'e) Sie <b>bleibt am gleichen Ort</b>. Für a) braucht man nur das Verhältnis der Längen, nicht d und nicht ρ.',
    ];
  },
  loesungsbild: (p) => teiler({ U: `U = ${V(p.U)}`, poti: p.U2 / p.U, U2: `U2 = ${V(p.U2)}`, I: `I = ${fmt(p.U / messdraht(p.d))} A`, pol: true }),
});

export const ABWECHSLUNG2: Task[] = sauber([T15, T16, T17, T18]);
