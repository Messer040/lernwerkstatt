// Lücken aus dem Abgleich mit dem Arbeitsbuch Physik (P64, 22.12.2026): Belastbarkeit in Watt, Widerstand für eine Leistung,
// Lampe mit parallelem Heissleiter, von Reihe auf parallel, Leitwert erhöhen. Eigene Situationen.
// Referenz: K0670 (Lampe mit parallelem Heissleiter), K0668 (Knoten). Nachgerechnet in tests/elektro-ap-buch.test.ts.
import { task, type Task } from '../../../core/types';
import { eq, f, l, m, r } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { versuchsTabelle } from '../grundgroessen/bilder';
import { parallel } from './bilder';
import { parallelR } from './rechnen';

const AP = 'nach Arbeitsbuch Physik ';
const sum = (a: number[]) => a.reduce((s, x) => s + x, 0);
const N = [0, 1, 2];

// ---------- p52: Belastbarkeit ----------
/** Höchste gemeinsame Spannung für Widerstände r (Ω) mit Belastbarkeit P (W). k = der schwächste. */
export const belastbar = (R: number[], P: number[]) => {
  const u = R.map((x, i) => Math.sqrt(P[i] * x)), U = Math.min(...u), p = R.map((x) => (U * U) / x);
  return { u, U, k: u.indexOf(U), p, ges: sum(p) };
};
type P52 = { R: number[]; P: number[] };
const P52: Task = task({
  id: 'p52', karte: 'praxis', stufe: 3, familie: 'kette', title: 'Welcher Widerstand wird zuerst zu heiss?', src: `${AP}138/24 (eigene Werte)`,
  gen: erst<P52>({ R: [10, 22, 47], P: [5, 2, 10] }, () => {
    const x = mischen(pick([[[10, 5], [22, 2], [47, 10]], [[4.7, 2], [10, 1], [22, 5]], [[33, 1], [68, 5], [100, 2]], [[15, 5], [33, 5], [100, 5]], [[47, 0.5], [100, 0.25], [220, 2]]]));
    return { R: x.map((y) => y[0]), P: x.map((y) => y[1]) };
  }),
  draw: (p) => versuchsTabelle(['', 'R', 'P höchstens'], N.map((i) => [`R${i + 1}`, `${fmt(p.R[i])} Ω`, `${fmt(p.P[i])} W`]), 'Aufdruck auf drei Widerständen'),
  text: () => `Du lötest die drei Widerstände aus der Tabelle parallel zusammen. Keiner darf mehr Leistung aufnehmen, als draufsteht. Zeichne zuerst den Schaltplan. a) Bis zu welcher Spannung hält jeder einzelne? b) Welche Spannung ${l('U')} darf an der Schaltung höchstens liegen? c) Wie viel Leistung nimmt die ganze Schaltung dann auf?`,
  asks: (p) => {
    const b = belastbar(p.R, p.P);
    return [...N.map((i) => ({ k: `a) U${i + 1} höchstens`, unit: 'V', v: b.u[i] })), { k: 'b) U höchstens', unit: 'V', v: b.U }, { k: 'c) P gesamt', unit: 'W', v: b.ges, d: 2, tol: 0.02 }];
  },
  fehler: (p) => {
    const b = belastbar(p.R, p.P);
    return [
      ...N.map((i) => ({ ask: i, v: p.P[i] * p.R[i], msg: 'Das ist U². Zieh noch die Wurzel.' })),
      ...N.map((i) => ({ ask: i, v: Math.sqrt(p.P[i] / p.R[i]), msg: 'Das ist der Höchststrom I = √(P : R). Gefragt ist die Spannung.' })),
      { ask: 3, v: Math.max(...b.u), msg: `Dann wird R${b.k + 1} zu heiss. Parallel liegt an allen dieselbe Spannung, also zählt der schwächste.` },
      { ask: 3, v: sum(b.u), msg: 'Spannungen addiert man in der Reihenschaltung. Parallel ist U überall gleich.' },
      { ask: 4, v: sum(p.P), msg: `Nur R${b.k + 1} läuft mit seiner vollen Leistung. Die anderen nehmen weniger auf: P = U² : R.` },
    ];
  },
  tipps: () => ['P = U² : R nach U umstellen.', 'U = √(P · R) für jeden Widerstand. Die kleinste dieser Spannungen ist die Grenze.', 'Mit dieser Spannung für jeden P = U² : R rechnen, dann addieren.'],
  loesung: (p) => {
    const b = belastbar(p.R, p.P);
    return [
      `Formel ohne Zahlen: ${eq('U = √(P · R)')}`,
      ...N.map((i) => `a) R${i + 1}: ${eq(`√(${fmt(p.P[i])} W · ${fmt(p.R[i])} Ω) = ${l(fmt(b.u[i]) + ' V')}`)}`),
      `b) An allen liegt dieselbe Spannung. R${b.k + 1} hält am wenigsten aus: ${eq(l(`U = ${fmt(b.U)} V`))}`,
      `c) ${eq(`P = U² : R1 + U² : R2 + U² : R3 = ${b.p.map((x) => fmt(x, 2)).join(' + ')} = ${fmt(b.ges, 2)} W`)}`,
    ];
  },
  loesungsbild: (p) => { const b = belastbar(p.R, p.P); return parallel(N.map((i) => ({ name: `R${i + 1}`, wert: `${fmt(p.R[i])} Ω`, i: `I${i + 1} = ${fmt((1000 * b.U) / p.R[i], 0)} mA` })), { U: `U = ${fmt(b.U)} V`, I: 'I' }); },
});

// ---------- p53: R2 für eine gewünschte Leistung ----------
type P53 = { U: number; R1: number; P: number };
export const r2Fuer = (U: number, R1: number, P: number) => { const I = P / U, I1 = U / R1; return { I, I1, I2: I - I1, R2: U / (I - I1) }; };
const P53: Task = task({
  id: 'p53', karte: 'praxis', stufe: 2, familie: 'umgekehrt', title: 'Heizung soll mehr Leistung bringen', src: `${AP}138/23 (eigene Werte)`,
  gen: erst<P53>({ U: 24, R1: 48, P: 30 }, () => pick<P53>([{ U: 24, R1: 48, P: 36 }, { U: 12, R1: 10, P: 24 }, { U: 24, R1: 20, P: 50 }, { U: 48, R1: 96, P: 60 }, { U: 12, R1: 18, P: 20 }])),
  text: (p) => `Im Schaltschrank heizt ein Widerstand R1 = ${p.R1} Ω an ${l(p.U + ' V')}. Das reicht im Winter nicht. Die Heizung soll zusammen ${p.P} W bringen. Du schaltest R2 parallel dazu. Berechne a) die Leistung von R1 allein, b) den neuen Gesamtstrom und c) den nötigen Widerstand R2.`,
  asks: (p) => { const x = r2Fuer(p.U, p.R1, p.P); return [{ k: 'a) P1', unit: 'W', v: (p.U * p.U) / p.R1 }, { k: 'b) I', unit: 'A', v: x.I, d: 3 }, { k: 'c) R2', unit: 'Ω', v: x.R2 }]; },
  fehler: (p) => {
    const x = r2Fuer(p.U, p.R1, p.P), R = p.U / x.I;
    return [
      { ask: 0, v: x.I1, msg: 'Das ist der Strom. Leistung: P = U² : R.' },
      { ask: 1, v: x.I1, msg: 'Das ist nur der Strom durch R1. Gesamtstrom = P gesamt : U.' },
      { ask: 2, v: R, msg: 'Das ist der Ersatzwiderstand von R1 und R2 zusammen. Gesucht ist R2 allein.' },
      ...(p.R1 > R ? [{ ask: 2, v: p.R1 - R, msg: 'Widerstände darf man parallel nicht abziehen. Rechne mit den Strömen: I2 = I − I1.' }] : []),
    ];
  },
  tipps: () => ['An R1 ändert sich nichts: gleiche Spannung, gleicher Strom, gleiche Leistung.', 'R2 muss den Rest liefern. Rechne I = P : U und I1 = U : R1.', 'I2 = I − I1, dann R2 = U : I2.'],
  loesung: (p) => {
    const x = r2Fuer(p.U, p.R1, p.P), p1 = (p.U * p.U) / p.R1;
    return [
      `a) ${eq('P1 = U² : R1')} = (${p.U} V)² : ${p.R1} Ω = ${fmt(p1)} W`,
      `b) ${eq(`${m('I')} = P : ${l('U')} = ${p.P} W : ${p.U} V = ${m(fmt(x.I, 3) + ' A')}`)}`,
      `c) ${eq(`${f('I1')} = ${l('U')} : R1 = ${fmt(x.I1, 3)} A`)}, ${eq(`${f('I2')} = ${m('I')} − ${f('I1')} = ${f(fmt(x.I2, 3) + ' A')}`)}, ${eq(`R2 = ${l('U')} : ${f('I2')} = ${fmt(x.R2)} Ω`)}`,
      `Kontrolle: R2 liefert ${p.P} W − ${fmt(p1)} W = ${fmt(p.P - p1)} W. ${eq('R2 = U² : P2')} gibt dasselbe.`,
    ];
  },
  loesungsbild: (p) => { const x = r2Fuer(p.U, p.R1, p.P); return parallel([{ name: 'R1', wert: `${p.R1} Ω`, i: `I1 = ${fmt(x.I1, 3)} A`, typ: 'heiz' }, { name: 'R2', wert: `${fmt(x.R2)} Ω`, i: `I2 = ${fmt(x.I2, 3)} A`, typ: 'heiz' }], { U: `U = ${p.U} V`, I: `I = ${fmt(x.I, 3)} A` }); },
});

// ---------- p54: Lichterkette mit Heissleitern ----------
type P54 = { n: number; I: number; I1: number; o: number[][] };
/** n gleiche Stufen (Lampe parallel zu Heissleiter) in Reihe an U. Ströme in A. */
export const kette = (U: number, n: number, I: number, I1: number) => ({ U1: U / n, I2: I - I1, R2: U / n / (I - I1), R1: U / n / I1, R: U / I });
const P54: Task = task({
  id: 'p54', karte: 'gemischt', stufe: 3, familie: 'kette', title: 'Lichterkette: Warum leuchten die anderen weiter?', src: `${AP}137/11 (eigene Werte)`,
  gen: erst<P54>({ n: 20, I: 0.12, I1: 0.11, o: ord(4) }, () => { const [I, I1] = pick([[0.12, 0.11], [0.15, 0.14], [0.2, 0.18], [0.25, 0.23]]); return { n: pick([10, 15, 20, 25]), I, I1, o: ord(4) }; }),
  draw: () => parallel([{ name: 'Lampe', i: 'I1', typ: 'lampe' }, { name: 'NTC', wert: 'Heissleiter', i: 'I2' }], { U: 'U1', I: 'I', titel: 'Eine Stufe der Lichterkette' }),
  text: (p) => `Eine Lichterkette hat ${p.n} gleiche Stufen in Reihe an ${l('U = 230 V')}. Das Bild zeigt eine Stufe: Parallel zu jeder Lampe liegt ein Heissleiter (NTC). In der Zuleitung fliessen ${m(`I = ${fmt(p.I)} A`)}, durch die Lampe ${f(`I1 = ${fmt(p.I1)} A`)}. Berechne a) die Spannung an einer Stufe, b) den Strom durch den Heissleiter in mA, c) seinen Widerstand und d) den Widerstand der ganzen Kette. e) Eine Lampe brennt durch. Warum leuchten die anderen nach kurzer Zeit weiter?`,
  asks: (p) => {
    const k = kette(230, p.n, p.I, p.I1);
    return [
      { k: 'a) U1', unit: 'V', v: k.U1 }, { k: 'b) I2', unit: 'mA', v: 1000 * k.I2 }, { k: 'c) R2', unit: 'Ω', v: k.R2, d: 0 }, { k: 'd) R gesamt', unit: 'Ω', v: k.R, d: 0 },
      W('e) Grund', p.o[0], 'Der Heissleiter wird warm, sein Widerstand sinkt', [
        ['Der Heissleiter wird warm, sein Widerstand steigt', 'Beim Heissleiter ist es umgekehrt: Warm leitet er besser.'],
        ['Die Lampen sind parallel und stören sich nicht', 'Die Stufen liegen in Reihe. Ohne Heissleiter ginge alles aus.'],
        ['Die defekte Lampe wird zum Draht ohne Widerstand', 'Eine durchgebrannte Lampe ist ein Unterbruch, kein Draht.'],
      ]),
    ];
  },
  fehler: (p) => {
    const k = kette(230, p.n, p.I, p.I1);
    return [
      { ask: 0, v: 230, msg: 'Die Stufen liegen in Reihe. Die 230 V teilen sich gleichmässig auf.' },
      { ask: 1, v: 1000 * (p.I + p.I1), msg: 'Am Knoten teilt sich I auf: I2 = I − I1.' }, { ask: 1, v: k.I2, msg: 'Das ist der Wert in A. Gefragt sind mA.' },
      { ask: 2, v: k.R1, msg: 'Das ist der Widerstand der Lampe. Nimm den Strom I2.' }, { ask: 2, v: 230 / k.I2, msg: 'Am Heissleiter liegt nur U1, nicht 230 V.' },
      { ask: 3, v: k.U1 / p.I, msg: 'Das ist nur eine Stufe. Die ganze Kette: U : I.' },
    ];
  },
  tipps: () => ['Zuerst die Reihe: Alle Stufen sind gleich, also hat jede den gleichen Teil von 230 V.', 'Dann eine Stufe: Lampe und Heissleiter sind parallel. I = I1 + I2.', 'e) Brennt die Lampe durch, muss der ganze Strom durch den Heissleiter. Was macht das mit ihm?'],
  loesung: (p) => {
    const k = kette(230, p.n, p.I, p.I1);
    return [
      `a) ${eq(`${l('U1')} = ${l('U')} : n = 230 V : ${p.n} = ${l(fmt(k.U1) + ' V')}`)}`,
      `b) ${eq(`${f('I2')} = ${m('I')} − ${f('I1')} = ${fmt(p.I)} A − ${fmt(p.I1)} A = ${f(fmt(1000 * k.I2, 0) + ' mA')}`)}`,
      `c) ${eq(`R2 = ${l('U1')} : ${f('I2')} = ${fmt(k.U1)} V : ${fmt(k.I2)} A = ${fmt(k.R2, 0)} Ω`)}`,
      `d) ${eq(`R = ${l('U')} : ${m('I')} = 230 V : ${fmt(p.I)} A = ${fmt(k.R, 0)} Ω`)}`,
      'e) Jetzt fliesst der Strom durch den Heissleiter. Er wird warm und sein Widerstand sinkt. So bleibt der Stromkreis geschlossen.',
    ];
  },
});

// ---------- p55: von Reihe auf parallel ----------
type P55 = { R: number; n: number; U: number; o: number[][] };
const P55: Task = task({
  id: 'p55', karte: 'gleich', stufe: 2, familie: 'waswaere', title: 'Heizstäbe von Reihe auf parallel', src: `${AP}138/p5–p6 (eigene Situation)`,
  gen: erst<P55>({ R: 40, n: 2, U: 230, o: ord(5) }, () => ({ R: pick([40, 50, 60, 80]), n: pick([2, 3]), U: 230, o: ord(5) })),
  text: (p) => `${p.n === 2 ? 'Zwei' : 'Drei'} gleiche Heizstäbe mit je R = ${p.R} Ω liegen in Reihe an ${l('230 V')}. Ein Monteur schaltet sie auf parallel um, an derselben Spannung. Skizziere beide Schaltungen. a) Wie ändert sich der Gesamtstrom? Entscheide zuerst ohne Rechner. Berechne dann zur Kontrolle b) den Strom in Reihe und c) den Strom parallel.`,
  asks: (p) => {
    const x = p.n * p.n;
    return [
      W('a) Der Gesamtstrom wird', p.o[0], `${x}-mal so gross`, [
        [`${p.n}-mal so gross`, `Parallel fliesst in jedem Stab der ${p.n}-fache Strom, und es sind ${p.n} Zweige.`],
        ['nicht verändert', 'Die Stäbe sind gleich, aber der Ersatzwiderstand ändert sich stark.'],
        [`${p.n}-mal kleiner`, 'Parallel ist der Ersatzwiderstand kleiner. Dann fliesst mehr Strom.'],
        [`${x}-mal kleiner`, 'Der Faktor stimmt, die Richtung nicht. Kleinerer Widerstand gibt mehr Strom.'],
      ]),
      { k: 'b) I in Reihe', unit: 'A', v: p.U / (p.n * p.R), d: 2 }, { k: 'c) I parallel', unit: 'A', v: (p.U * p.n) / p.R, d: 2 },
    ];
  },
  fehler: (p) => [
    { ask: 1, v: p.U / p.R, msg: 'Das ist der Strom durch einen einzelnen Stab an 230 V. In Reihe addieren sich die Widerstände.' },
    { ask: 2, v: p.U / p.R, msg: 'Das ist nur ein Zweig. Parallel addieren sich die Teilströme.' },
  ],
  tipps: (p) => [`Ersatzwiderstand in Reihe: ${p.n} · R. Parallel: R : ${p.n}.`, 'Vergleiche die zwei Ersatzwiderstände: Wie oft passt der kleine in den grossen?', 'I = U : R. Wird R kleiner, wird I im gleichen Verhältnis grösser.'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq(r('R_R = n · R'))}, ${eq(r('R_P = R : n'))} und ${eq(`${m('I')} = ${l('U')} : R`)} (n = Anzahl Stäbe)`,
    `a) Reihe: ${eq(r(`R_R = ${p.n} · R`))}. Parallel: ${eq(r(`R_P = R : ${p.n}`))}. ${eq(`R_R : R_P = ${p.n} · ${p.n} = ${p.n * p.n}`)}. Der Strom wird ${p.n * p.n}-mal so gross.`,
    `b) ${eq(`${m('I_R')} = ${l('U')} : (${p.n} · R) = 230 V : ${p.n * p.R} Ω = ${m(fmt(p.U / (p.n * p.R), 2) + ' A')}`)}`,
    `c) ${eq(`${m('I_P')} = ${l('U')} : (R : ${p.n}) = 230 V : ${fmt(p.R / p.n)} Ω = ${m(fmt((p.U * p.n) / p.R, 2) + ' A')}`)}`,
    'Auch die Leistung steigt um diesen Faktor. Warnung: Vor dem Umschalten Sicherung und Leitung prüfen.',
  ],
  loesungsbild: (p) => parallel(Array.from({ length: p.n }, (_, i) => ({ name: `R${i + 1}`, wert: `${p.R} Ω`, i: `${fmt(p.U / p.R, 2)} A`, typ: 'heiz' as const })), { U: 'U = 230 V', I: `I = ${fmt((p.U * p.n) / p.R, 2)} A` }),
});

// ---------- p56: Leitwert erhöhen ----------
type P56 = { g1: number; g2: number; o: number[][] };
/** Widerstand in Ω, der den Leitwert von g1 auf g2 (S) bringt. */
export const zusatzR = (g1: number, g2: number) => 1 / (g2 - g1);
const P56: Task = task({
  id: 'p56', karte: 'ersatz', stufe: 2, familie: 'fehler', title: 'Fehler finden: Leitwert erhöhen', src: `${AP}138/19–20 (eigene Werte)`,
  gen: erst<P56>({ g1: 5, g2: 25, o: ord(4) }, () => { const [g1, g2] = pick([[4, 12], [10, 50], [8, 40], [20, 60], [2, 10], [15, 40]]); return { g1, g2, o: ord(4) }; }),
  text: (p) => `Eine Schaltung hat den Leitwert G = ${p.g1} mS. Mit einem parallelen Widerstand R_x soll G auf ${p.g2} mS steigen. Nina rechnet: «Vorher ${fmt(1000 / p.g1)} Ω, nachher ${fmt(1000 / p.g2)} Ω. Also R_x = ${fmt(1000 / p.g1)} Ω − ${fmt(1000 / p.g2)} Ω = ${fmt(1000 / p.g1 - 1000 / p.g2)} Ω.» a) Was ist falsch? b) Wie gross muss der Leitwert G_x sein? c) Wie gross ist R_x richtig?`,
  asks: (p) => [
    W('a) Fehler', p.o[0], 'Parallel addiert man Leitwerte, nicht Widerstände', [
      ['Sie hat die Leitwerte falsch in Ohm umgerechnet', 'Die Umrechnung R = 1 : G stimmt bei beiden Werten.'],
      ['Sie muss die zwei Widerstände addieren statt abziehen', 'Addieren gilt in Reihe. Hier geht es um eine Parallelschaltung.'],
      ['Ein höherer Leitwert braucht eine Reihenschaltung', 'In Reihe wird R grösser und G kleiner. Parallel ist richtig.'],
    ]),
    { k: 'b) G_x', unit: 'mS', v: p.g2 - p.g1, d: 0 }, { k: 'c) R_x', unit: 'Ω', v: 1000 * zusatzR(p.g1, p.g2) },
  ],
  fehler: (p) => [
    { ask: 1, v: p.g2, msg: 'Das ist der neue Gesamtleitwert. Einen Teil davon hat die Schaltung schon.' },
    { ask: 2, v: 1000 / p.g1 - 1000 / p.g2, msg: 'Das ist Ninas Fehler. Rechne mit dem Leitwert G_x: R_x = 1 : G_x.' },
    { ask: 2, v: 1 / (p.g2 - p.g1), msg: 'mS zuerst in S umrechnen (oder das Resultat ist in kΩ).' },
    { ask: 2, v: 1000 / p.g2, msg: 'Das ist der ganze Ersatzwiderstand nachher, nicht R_x.' },
  ],
  tipps: () => ['Bei der Parallelschaltung kommen neue Wege dazu. Welche Grösse beschreibt, wie gut es leitet?', 'G = G_1 + G_x, also G_x = G_neu − G_alt.', 'R_x = 1 : G_x. 1 mS = 0,001 S.'],
  loesung: (p) => {
    const R = 1000 * zusatzR(p.g1, p.g2);
    return [
      'a) Parallel addieren sich die Leitwerte. Widerstände darf man nicht addieren oder abziehen.',
      `b) ${eq(`G_x = G_neu − G_alt = ${p.g2} mS − ${p.g1} mS = ${p.g2 - p.g1} mS`)}`,
      `c) ${eq(`R_x = 1 : G_x = 1 : ${fmt((p.g2 - p.g1) / 1000, 3)} S = ${fmt(R)} Ω`)}`,
      `Kontrolle: ${eq(`${fmt(1000 / p.g1)} Ω parallel ${fmt(R)} Ω = ${fmt(parallelR(1000 / p.g1, R))} Ω`)}, das sind ${p.g2} mS.`,
    ];
  },
});

export const AUFGABEN_ABWECHSLUNG: Task[] = sauber([P52, P53, P54, P55, P56]);
