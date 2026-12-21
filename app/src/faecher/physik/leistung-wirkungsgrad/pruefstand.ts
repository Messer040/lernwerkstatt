// Lernkarte «Prüfstand: Messwerte und Kennlinie» (Niveau-Check N7, 21.12.2026).
// Basis: Tabellenbuch Metall S. 37 (η = P_2 : P_1, P_1 zugeführt, P_2 abgegeben, P = M · 2 · π · n).
// Aufgabenlogik nach Arbeitsbuch Physik 2018, Kap. 2.5.3 (S. 47–49): Messwert-Tabelle pro Zeile auswerten
// (48/7–8), Formel aus P_2 und P_V aufstellen (47/5–6), η aus der Kennlinie ablesen und mittleren
// Wirkungsgrad über einen Tag rechnen (49/15–16), Leerlauf (49/p5). Eigene Worte, eigene Bilder.
// Bildreferenz: K0498 (Kennlinie η über P_ab), K0492 (Motorbremse).
import { task, type ChoiceAsk, type Task } from '../../../core/types';
import { eq, m as mo, v as w } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { buch, ord, W } from '../../maschinen/hilfe';
import * as B from './bilder';

const AP = 'nach Arbeitsbuch Physik ';
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
const halb = (x: number) => Math.max(0.5, Math.round(x * 2) / 2);
const k1 = (x: number) => fmt(x, 1);
const e3 = (x: number) => fmt(x, 3);
const istBest = (eta: number[]) => {
  const b = eta.indexOf(Math.max(...eta)), rest = eta.filter((_, i) => i !== b);
  return { b, abstand: eta[b] - Math.max(...rest) };
};
/** Auswahl in fester Reihenfolge (z. B. Drehzahlen aufsteigend). */
const fest = (k: string, opts: string[], a: number, why: (i: number) => string): ChoiceAsk => ({
  kind: 'choice', k, opts, a, why: opts.map((_, i) => (i === a ? undefined : why(i))),
});

// ---------- pw1: Getriebe-Prüfstand, Tabelle mit P_V und P_2 (AP 48/7) ----------
type P1 = { n: number[]; PV: number[]; P2: number[]; PV0: number };
const eta1 = (p: P1) => p.P2.map((x, i) => x / (x + p.PV[i]));
const PW1: Task = task({
  id: 'pw1', karte: 'pruefstand', stufe: 2, familie: 'rechnen', title: 'Getriebe auf dem Prüfstand: η pro Zeile', src: `${AP}48/7 (Buchwerte beim ersten Mal)`,
  gen: buch<P1>({ n: [200, 400, 1000, 2000, 3000], PV: [3.5, 5.5, 8, 5, 15], P2: [7.5, 16, 44, 100, 150], PV0: 2 }, () => {
    for (;;) {
      const n = pick([[200, 400, 1000, 2000, 3000], [100, 300, 600, 1200, 1800], [250, 500, 1000, 1500, 2500]]);
      const P2 = pick([[7.5, 16, 44, 100, 150], [5, 12, 30, 60, 90], [4, 10, 25, 50, 80], [6, 15, 35, 70, 120]]);
      const peak = pick([1, 2, 3, 4]), top = pick([0.9, 0.92, 0.94, 0.95]), dl = pick([0.05, 0.07, 0.09]), dr = pick([0.03, 0.04, 0.05]);
      const PV = P2.map((x, i) => halb(x * (1 / (top - (i < peak ? dl * (peak - i) : dr * (i - peak))) - 1)));
      const p = { n, P2, PV, PV0: pick([1, 1.5, 2]) };
      const { b, abstand } = istBest(eta1(p));
      if (b === peak && abstand >= 0.01) return p;
    }
  }),
  text: (p) => `Ein Getriebe wird auf dem Prüfstand bei gleicher Eingangsdrehzahl gemessen. Gemessen werden die Verlustleistung P_V (Wärme im Öl) und die abgegebene Leistung P_2 am Ausgang.` +
    tab(['n_2 in 1/min', 'P_V in kW', 'P_2 in kW'], [['0', k1(p.PV0), '0'], ...p.n.map((x, i) => [String(x), k1(p.PV[i]), k1(p.P2[i])])]) +
    'Rechne für jede Zeile die zugeführte Leistung P_1 und den Wirkungsgrad η (3 Stellen). Bei welcher Drehzahl ist η am grössten?',
  asks: (p) => {
    const eta = eta1(p), { b } = istBest(eta);
    return [
      ...p.n.map((x, i) => ({ k: `η bei ${x} 1/min`, unit: '', v: eta[i], d: 3 })),
      fest('Grösstes η bei n_2 =', p.n.map((x) => `${x} 1/min`), b, (i) => `Bei ${p.n[i]} 1/min ist η = ${e3(eta[i])}. Bei ${p.n[b]} 1/min ist η = ${e3(eta[b])}, das ist mehr.`),
    ];
  },
  fehler: (p) => {
    const i = 2, x = p.P2[i], v = p.PV[i];
    return [
      { ask: i, v: x / v, msg: 'P_V ist nicht die zugeführte Leistung. Zuerst P_1 = P_2 + P_V, dann η = P_2 : P_1.' },
      { ask: i, v: v / (x + v), msg: 'Das ist der Anteil der Verluste. η = P_2 : P_1 (Nutzen durch Aufwand).' },
      { ask: i, v: (x + v) / x, msg: 'Kehrwert: η ist immer kleiner als 1. η = P_2 : P_1.' },
    ];
  },
  tipps: (p) => ['Zugeführt wird, was herauskommt plus was verloren geht: P_1 = P_2 + P_V.', `Beispiel erste Zeile: P_1 = ${k1(p.P2[0])} kW + ${k1(p.PV[0])} kW = ${k1(p.P2[0] + p.PV[0])} kW.`, 'η = P_2 : P_1. Dann die η-Werte vergleichen.'],
  loesung: (p) => {
    const eta = eta1(p), { b } = istBest(eta);
    return [
      `Formel ohne Zahlen: ${eq(w('P_1') + ' = ' + w('P_2') + ' + ' + w('P_V'))}, ${eq('η = ' + w('P_2') + ' : ' + w('P_1'))}`,
      tab(['n_2 in 1/min', 'P_1 in kW', 'η'], [['0', k1(p.PV0), '0'], ...p.n.map((x, i) => [String(x), k1(p.P2[i] + p.PV[i]), e3(eta[i])])]),
      `Beispiel: ${eq(`η = ${k1(p.P2[b])} kW : ${k1(p.P2[b] + p.PV[b])} kW = ${e3(eta[b])}`)}`,
      `Am grössten ist η bei <b>${p.n[b]} 1/min</b>. Bei n_2 = 0 gibt das Getriebe nichts ab: η = 0, die ganze zugeführte Leistung wird Wärme.`,
    ];
  },
});

// ---------- pw2: Prüfprotokoll mit einem Rechenfehler (Fehler finden, Tabelle) ----------
type F2 = 'kehr' | 'verlust' | 'pv';
type P2 = { n: number[]; P1: number[]; P2: number[]; z: number; f: F2; o: number[][] };
const FEHL: Record<F2, string> = {
  kehr: 'P_1 : P_2 statt P_2 : P_1',
  verlust: 'P_V : P_1 statt P_2 : P_1',
  pv: 'P_2 : P_V statt P_2 : P_1',
};
const falsch2 = (p: P2, i: number) => {
  const a = p.P1[i], b = p.P2[i];
  return p.f === 'kehr' ? a / b : p.f === 'verlust' ? (a - b) / a : b / (a - b);
};
const PW2: Task = task({
  id: 'pw2', karte: 'pruefstand', stufe: 2, familie: 'fehler', title: 'Prüfprotokoll Turbine: Wo ist der Fehler?', src: `${AP}48/8 (Werte der Turbine, eigene Fehler)`,
  gen: buch<P2>({ n: [500, 1000, 1500, 2000, 2500], P1: [8, 15, 21, 26, 33], P2: [5, 10, 17, 23, 27], z: 2, f: 'verlust', o: ord(4) }, () => {
    const n = pick([[500, 1000, 1500, 2000, 2500], [400, 800, 1200, 1600, 2000]]);
    const P1 = pick([[8, 15, 21, 26, 33], [12, 20, 30, 40, 50], [6, 10, 16, 24, 30]]);
    const eta = pick([[0.6, 0.7, 0.8, 0.88, 0.82], [0.65, 0.78, 0.86, 0.84, 0.8], [0.55, 0.7, 0.75, 0.85, 0.9]]);
    return { n, P1, P2: P1.map((x, i) => Math.round(x * eta[i] * 2) / 2), z: pick([1, 2, 3, 4]), f: pick<F2>(['kehr', 'verlust', 'pv']), o: ord(4) };
  }),
  text: (p) => `Ein Lehrling hat das Prüfprotokoll einer Wasserturbine ausgewertet. In einer Zeile hat er η falsch gerechnet (Spalte η).` +
    tab(['n in 1/min', 'P_1 in kW', 'P_2 in kW', 'η'], p.n.map((x, i) => [String(x), k1(p.P1[i]), k1(p.P2[i]), e3(i === p.z ? falsch2(p, i) : p.P2[i] / p.P1[i])])) +
    'a) In welcher Zeile ist der Fehler? b) Was hat er dort gerechnet? c) Richtiger Wirkungsgrad in dieser Zeile? d) Verlustleistung P_V in dieser Zeile?',
  asks: (p) => {
    const i = p.z, andere = (Object.keys(FEHL) as F2[]).filter((k) => k !== p.f);
    return [
      fest('a) Fehler in der Zeile n =', p.n.map((x) => `${x} 1/min`), i, (j) => `In dieser Zeile stimmt η = ${k1(p.P2[j])} : ${k1(p.P1[j])} = ${e3(p.P2[j] / p.P1[j])}. Rechne jede Zeile nach.`),
      W('b) Gerechnet hat er', p.o[0], FEHL[p.f], andere.map((k) => [FEHL[k], 'Rechne diese Formel mit den Werten der Zeile nach: Es kommt nicht die Zahl aus dem Protokoll heraus.'] as [string, string]).concat([[
        'P_2 : P_1, aber falsch gerundet', 'Ein Rundungsfehler ändert nur die letzte Stelle. Hier ist der Wert ganz anders.',
      ]])),
      { k: 'c) η richtig', unit: '', v: p.P2[i] / p.P1[i], d: 3 },
      { k: 'd) P_V', unit: 'kW', v: p.P1[i] - p.P2[i], d: 1 },
    ];
  },
  fehler: (p) => [{ ask: 3, v: p.P1[p.z] + p.P2[p.z], msg: 'P_V = P_1 − P_2. Die Verluste sind die Differenz, nicht die Summe.' }],
  tipps: () => ['Kontrolle: η liegt immer zwischen 0 und 1 und ändert sich von Zeile zu Zeile nur wenig.', 'Rechne in jeder Zeile P_2 : P_1 nach.', 'Für b) probiere in der falschen Zeile P_1 : P_2, (P_1 − P_2) : P_1 und P_2 : (P_1 − P_2).'],
  loesung: (p) => {
    const i = p.z, a = p.P1[i], b = p.P2[i];
    return [
      `a) Zeile <b>${p.n[i]} 1/min</b>: Dort steht ${e3(falsch2(p, i))}${falsch2(p, i) > 1 ? ', grösser als 1: unmöglich.' : ', viel zu weit weg von den Nachbarzeilen.'}`,
      `b) Er hat <b>${FEHL[p.f]}</b> gerechnet.`,
      `c) ${eq(`η = ${w('P_2')} : ${w('P_1')} = ${k1(b)} kW : ${k1(a)} kW = ${e3(b / a)}`)}`,
      `d) ${eq(`${w('P_V')} = ${w('P_1')} − ${w('P_2')} = ${k1(a)} kW − ${k1(b)} kW = ${k1(a - b)} kW`)}`,
      'Merke: Eine Tabelle immer auf Plausibilität prüfen. Auch im Arbeitsbuch ist in einer solchen Tabelle eine Spalte falsch beschriftet.',
    ];
  },
});

// ---------- Kennlinien ----------
/** Eigene Kennlinie Elektromotor (Nennleistung 8 kW). */
const MOTOR: [number, number][] = [[0, 0], [2, 0.5], [4, 0.75], [6, 0.85], [8, 0.9], [10, 0.85], [12, 0.75]];
/** Wasserturbine, Messpunkte wie Arbeitsbuch Bild 49/3 (K0498), eigene Darstellung. */
const TURBINE: [number, number][] = [[0, 0], [20, 0.4], [40, 0.7], [60, 0.8], [80, 0.74], [100, 0.6]];
const etaVon = (k: [number, number][], x: number) => k.find((z) => z[0] === x)![1];

// ---------- pw3: η aus der Motor-Kennlinie ablesen ----------
type P3 = { x: number };
const PW3: Task = task({
  id: 'pw3', karte: 'pruefstand', stufe: 2, familie: 'bild', title: 'η-Kennlinie lesen: Elektromotor', src: `${AP}49/15 (Kennlinie lesen, eigene Kennlinie)`,
  gen: (): P3 => ({ x: pick([2, 4, 6, 10, 12]) }),
  draw: () => B.kennlinie({ titel: 'Kennlinie Elektromotor', pts: MOTOR, xmax: 12, dx: 2 }),
  text: (p) => `Das Bild zeigt den Wirkungsgrad η eines Elektromotors abhängig von der abgegebenen Leistung P_2. Der Motor gibt P_2 = ${p.x} kW ab. a) Lies η ab. b) Welche Leistung P_1 nimmt er aus dem Netz auf? c) Verlustleistung P_V? d) Bei welcher Leistung arbeitet der Motor am günstigsten?`,
  asks: (p) => {
    const e = etaVon(MOTOR, p.x);
    return [
      { k: 'a) η', unit: '', v: e, d: 2, tol: 0.03 },
      { k: 'b) P_1', unit: 'kW', v: p.x / e, d: 2, tol: 0.03 },
      { k: 'c) P_V', unit: 'kW', v: p.x / e - p.x, d: 2, tol: 0.08 },
      fest('d) Am günstigsten bei P_2 =', ['4 kW', '6 kW', '8 kW', '10 kW', '12 kW'], 2, (i) => `Bei ${[4, 6, 8, 10, 12][i]} kW ist η = ${fmt(etaVon(MOTOR, [4, 6, 8, 10, 12][i]), 2)}. Die Kurve hat ihren höchsten Punkt bei 8 kW (η = 0,9).`),
    ];
  },
  fehler: (p) => {
    const e = etaVon(MOTOR, p.x);
    return [{ ask: 1, v: p.x * e, msg: 'Der Motor nimmt mehr auf, als er abgibt. P_1 = P_2 : η (teilen, nicht malnehmen).' }];
  },
  tipps: (p) => [`Bei P_2 = ${p.x} kW senkrecht hoch bis zur Kurve, dann waagrecht nach links zur η-Achse.`, 'P_1 = P_2 : η.', 'P_V = P_1 − P_2. Der beste Punkt ist der höchste Punkt der Kurve.'],
  loesung: (p) => {
    const e = etaVon(MOTOR, p.x), P1 = p.x / e;
    return [
      `a) Abgelesen: ${eq(`η = ${fmt(e, 2)}`)}`,
      `b) ${eq(`${w('P_1')} = ${w('P_2')} : η = ${p.x} kW : ${fmt(e, 2)} = ${fmt(P1, 2)} kW`)}`,
      `c) ${eq(`${w('P_V')} = ${fmt(P1, 2)} kW − ${p.x} kW = ${fmt(P1 - p.x, 2)} kW`)}`,
      'd) Am höchsten Punkt der Kurve: <b>8 kW</b> (η = 0,9). Bei kleiner Last ist η schlecht, weil Reibung und Lüfter fast gleich viel verbrauchen. Bei Überlast steigen die Verluste in der Wicklung stark.',
    ];
  },
  loesungsbild: (p) => B.kennlinie({ titel: 'Kennlinie Elektromotor', pts: MOTOR, xmax: 12, dx: 2, ablesen: [p.x] }),
});

// ---------- pw4: Turbine, zwei Lasten pro Tag, mittlerer Wirkungsgrad (rot) ----------
type P4 = { a: number; ta: number; b: number; tb: number };
const r4 = (p: P4) => {
  const ea = etaVon(TURBINE, p.a), eb = etaVon(TURBINE, p.b), W2 = p.a * p.ta + p.b * p.tb, W1 = (p.a * p.ta) / ea + (p.b * p.tb) / eb;
  return { ea, eb, W2, W1, eta: W2 / W1 };
};
const PW4: Task = task({
  id: 'pw4', karte: 'pruefstand', stufe: 3, familie: 'kette', knobel: true, title: 'Turbine über den Tag: mittlerer Wirkungsgrad', src: `${AP}49/15–16 (Buchwerte beim ersten Mal)`,
  gen: buch<P4>({ a: 40, ta: 5, b: 60, tb: 3 }, () => {
    const [a, b] = pick([[20, 60], [40, 100], [20, 40], [60, 100], [100, 20], [40, 60]]);
    return { a, b, ta: pick([2, 3, 4, 5, 6]), tb: pick([2, 3, 4, 6, 8]) };
  }),
  draw: () => B.kennlinie({ titel: 'Kennlinie Wasserturbine', pts: TURBINE, xmax: 100, dx: 20 }),
  text: (p) => `Eine kleine Wasserturbine hat die Kennlinie im Bild. Sie arbeitet jeden Tag ${p.ta} h mit P_2 = ${p.a} kW und ${p.tb} h mit P_2 = ${p.b} kW. a) η bei ${p.a} kW? b) η bei ${p.b} kW? c) Abgegebene Arbeit W_2 pro Tag? d) Zugeführte Arbeit W_1 pro Tag? e) Mittlerer Wirkungsgrad über den Tag?`,
  asks: (p) => {
    const r = r4(p);
    return [
      { k: `a) η bei ${p.a} kW`, unit: '', v: r.ea, d: 2, tol: 0.03 },
      { k: `b) η bei ${p.b} kW`, unit: '', v: r.eb, d: 2, tol: 0.03 },
      { k: 'c) W_2', unit: 'kWh', v: r.W2, d: 0 },
      { k: 'd) W_1', unit: 'kWh', v: r.W1, d: 1, tol: 0.03 },
      { k: 'e) η mittel', unit: '', v: r.eta, d: 3, tol: 0.03 },
    ];
  },
  fehler: (p) => {
    const r = r4(p);
    return [
      { ask: 4, v: (r.ea + r.eb) / 2, msg: 'Nicht die zwei η mitteln: Die Zeiten und Leistungen sind verschieden. η = W_2 : W_1 über den ganzen Tag.' },
      { ask: 3, v: p.a * p.ta * r.ea + p.b * p.tb * r.eb, msg: 'Zugeführt wird mehr als abgegeben: W_1 = P_2 · t : η (teilen).' },
    ].filter((f) => Math.abs(f.v - (f.ask === 4 ? r.eta : r.W1)) > 0.06 * (f.ask === 4 ? r.eta : r.W1));
  },
  tipps: () => ['Pro Last η ablesen: senkrecht hoch zur Kurve, waagrecht zur η-Achse.', 'W_2 = P_2 · t für jede Last, dann addieren. W_1 = P_2 · t : η für jede Last, dann addieren.', 'Mittlerer Wirkungsgrad η = W_2 : W_1 (Arbeitswirkungsgrad).'],
  loesung: (p) => {
    const r = r4(p);
    return [
      `a), b) Abgelesen: η = ${fmt(r.ea, 2)} bei ${p.a} kW, η = ${fmt(r.eb, 2)} bei ${p.b} kW`,
      `c) ${eq(`${w('W_2')} = ${p.a} kW · ${p.ta} h + ${p.b} kW · ${p.tb} h = ${fmt(r.W2, 0)} kWh`)}`,
      `d) ${eq(`${w('W_1')} = ${p.a} kW · ${p.ta} h : ${fmt(r.ea, 2)} + ${p.b} kW · ${p.tb} h : ${fmt(r.eb, 2)} = ${fmt((p.a * p.ta) / r.ea, 1)} kWh + ${fmt((p.b * p.tb) / r.eb, 1)} kWh = ${fmt(r.W1, 1)} kWh`)}`,
      `e) ${eq(`η = ${w('W_2')} : ${w('W_1')} = ${fmt(r.W2, 0)} kWh : ${fmt(r.W1, 1)} kWh = ${e3(r.eta)}`)}`,
      'Der Mittelwert liegt näher beim η der Last, die mehr Arbeit liefert.',
    ];
  },
  loesungsbild: (p) => B.kennlinie({ titel: 'Kennlinie Wasserturbine', pts: TURBINE, xmax: 100, dx: 20, ablesen: [p.a, p.b] }),
});

// ---------- pw5: Nur P_2 und P_V gemessen (Formel aufstellen, umgekehrt, ohne Bild) ----------
type P5 = { P2: number; PV: number; soll: number; o: number[][] };
const PW5: Task = task({
  id: 'pw5', karte: 'pruefstand', stufe: 2, familie: 'umgekehrt', title: 'Nur Nutzen und Verlust gemessen', src: `${AP}47/5–6 (Formel aufstellen)`,
  gen: (): P5 => {
    const P2 = pick([3, 4, 5.5, 7.5, 11, 15]);
    return { P2, PV: halb(P2 * pick([0.15, 0.2, 0.25, 0.3])), soll: pick([0.85, 0.88, 0.9]), o: ord(4) };
  },
  text: (p) => `An einer Pumpe auf dem Prüfstand misst man nur die Leistung im geförderten Wasser, P_2 = ${k1(p.P2)} kW, und die Wärme im Kühlwasser, P_V = ${k1(p.PV)} kW. Die Leistungsaufnahme P_1 kann man nicht messen. a) Mit welcher Formel rechnest du η? b) Wie gross ist η? c) Die neue Pumpe soll bei gleichem P_2 mindestens η = ${fmt(p.soll, 2)} erreichen. Wie gross darf P_V höchstens sein?`,
  asks: (p) => {
    const eta = p.P2 / (p.P2 + p.PV);
    return [
      W('a) Formel', p.o[0], 'η = P_2 : (P_2 + P_V)', [
        ['η = P_2 : P_V', 'P_V ist nur der Verlust. Der Aufwand ist P_1 = P_2 + P_V.'],
        ['η = (P_2 − P_V) : P_2', 'Die Verluste kommen zu P_2 dazu, sie werden nicht abgezogen.'],
        ['η = P_V : (P_2 + P_V)', 'Das ist der Anteil der Verluste, nicht der Nutzen.'],
      ]),
      { k: 'b) η', unit: '', v: eta, d: 3 },
      { k: 'c) P_V,max', unit: 'kW', v: p.P2 / p.soll - p.P2, d: 2 },
    ];
  },
  fehler: (p) => [
    { ask: 1, v: p.P2 / p.PV, msg: 'P_V ist nicht der Aufwand. η = P_2 : (P_2 + P_V).' },
    { ask: 2, v: p.P2 * (1 - p.soll), msg: 'η bezieht sich auf P_1, nicht auf P_2. Zuerst P_1 = P_2 : η, dann P_V = P_1 − P_2.' },
  ],
  tipps: () => ['P_1 = P_2 + P_V. Setze das in η = P_2 : P_1 ein.', 'Umgekehrt: P_1 = P_2 : η_soll.', 'P_V,max = P_1 − P_2.'],
  loesung: (p) => {
    const eta = p.P2 / (p.P2 + p.PV), P1 = p.P2 / p.soll;
    return [
      `a) ${eq(w('P_1') + ' = ' + w('P_2') + ' + ' + w('P_V'))} → ${eq('η = ' + w('P_2') + ' : (' + w('P_2') + ' + ' + w('P_V') + ')')}`,
      `b) ${eq(`η = ${k1(p.P2)} kW : (${k1(p.P2)} kW + ${k1(p.PV)} kW) = ${e3(eta)}`)}`,
      `c) ${eq(`${w('P_1')} = ${k1(p.P2)} kW : ${fmt(p.soll, 2)} = ${fmt(P1, 2)} kW`)}, ${eq(`${w('P_V,max')} = ${fmt(P1, 2)} kW − ${k1(p.P2)} kW = ${fmt(P1 - p.P2, 2)} kW`)}`,
      'Kontrolle: Mehr Verlust ergibt kleineres η. Ebenso gilt η = (P_1 − P_V) : P_1, wenn P_1 und P_V gemessen werden.',
    ];
  },
});

// ---------- pw6: Leerlauf und Teillast (begründen) ----------
type P6 = { P0: number; o: number[][] };
const PW6: Task = task({
  id: 'pw6', karte: 'pruefstand', stufe: 1, familie: 'begruenden', title: 'Leerlauf und Teillast', src: `${AP}49/p5 (Leerlauf)`,
  gen: (): P6 => ({ P0: pick([0.3, 0.4, 0.5, 0.6]), o: ord(4, 4) }),
  draw: () => B.kennlinie({ titel: 'Kennlinie Elektromotor', pts: MOTOR, xmax: 12, dx: 2, punkte: false, marken: [{ x: 2, t: 'A' }, { x: 8, t: 'B' }, { x: 12, t: 'C' }] }),
  text: (p) => `Derselbe Motor läuft im Leerlauf: Die Welle dreht, gibt aber keine Leistung ab (P_2 = 0). Der Leistungsmesser zeigt P_1 = ${fmt(p.P0, 1)} kW. a) Wie gross ist η im Leerlauf? b) Wie gross ist die Verlustleistung P_V im Leerlauf? c) Warum ist η im Punkt A so klein?`,
  asks: (p) => [
    W('a) η im Leerlauf', p.o[0], 'η = 0', [
      ['η = 1', 'η = P_2 : P_1. Ohne Abgabe ist der Zähler null.'],
      ['so gross wie in B', 'Im Leerlauf kommt kein Nutzen heraus. η ist null, nicht am grössten.'],
      ['nicht bestimmbar', 'P_1 und P_2 sind bekannt: η = 0 : P_1 = 0.'],
    ]),
    { k: 'b) P_V', unit: 'kW', v: p.P0, d: 1 },
    W('c) In A ist η klein, weil …', p.o[1], 'die Grundverluste fast gleich bleiben, der Nutzen aber klein ist', [
      ['die Verluste bei kleiner Last besonders gross werden', 'Die Verluste in A sind eher klein. Klein ist aber vor allem der Nutzen P_2.'],
      ['der Motor bei kleiner Last zu schnell dreht', 'Die Drehzahl ändert sich beim Elektromotor kaum. Entscheidend ist das Verhältnis P_2 : P_1.'],
      ['die zugeführte Leistung bei kleiner Last null ist', 'P_1 ist nie null, solange der Motor dreht (Reibung, Lüfter, Magnetisieren).'],
    ]),
  ],
  fehler: () => [],
  tipps: () => ['η = P_2 : P_1. Was steht im Leerlauf im Zähler?', 'Im Leerlauf wird alles zu Wärme: P_V = P_1 − 0.', 'Reibung in den Lagern und der Lüfter kosten immer etwa gleich viel, egal wie viel der Motor abgibt.'],
  loesung: (p) => [
    `a) ${eq(`η = 0 kW : ${fmt(p.P0, 1)} kW = 0`)}`,
    `b) ${eq(`${w('P_V')} = ${w('P_1')} − ${w('P_2')} = ${fmt(p.P0, 1)} kW − 0 = ${fmt(p.P0, 1)} kW`)}`,
    'c) Reibung, Lüfter und Magnetisieren brauchen eine fast feste Grundleistung. Bei kleiner Last (A) ist diese im Verhältnis zum Nutzen gross. Darum Motoren nicht zu gross wählen: Am besten läuft der Motor nahe beim höchsten Punkt (B). In C (Überlast) steigen die Verluste in der Wicklung.',
  ],
});

// ---------- pw7: Motorprüfstand mit Bremse: M, n, P_1 gemessen (rot) ----------
type P7 = { n: number[]; M: number[]; P1: number[] };
const p2von = (p: P7) => p.M.map((M, i) => (M * 2 * Math.PI * p.n[i]) / 60 / 1000);
const eta7 = (p: P7) => p2von(p).map((x, i) => x / p.P1[i]);
const PW7: Task = task({
  id: 'pw7', karte: 'pruefstand', stufe: 3, familie: 'kette', knobel: true, title: 'Motorprüfstand: Drehmoment, Drehzahl, η', src: `${AP}48/7 mit Tabellenbuch S. 37 (P = M · 2 · π · n)`,
  gen: (): P7 => {
    for (;;) {
      const f = pick([1, 1.5, 2, 3]), n = pick([[1490, 1475, 1455, 1430], [2980, 2960, 2935, 2900], [980, 970, 955, 940]]);
      const M = [10, 20, 35, 45].map((x) => Math.round((x * f * 1450) / n[1]));
      const eta = pick([[0.72, 0.84, 0.88, 0.83], [0.7, 0.82, 0.85, 0.87], [0.75, 0.87, 0.84, 0.79], [0.66, 0.8, 0.86, 0.84]]);
      const P2 = M.map((x, i) => (x * 2 * Math.PI * n[i]) / 60000);
      const p = { n, M, P1: P2.map((x, i) => Math.round((x / eta[i]) * 100) / 100) };
      const { b, abstand } = istBest(eta7(p));
      if (b === eta.indexOf(Math.max(...eta)) && abstand >= 0.01) return p;
    }
  },
  draw: () => B.pruefstand({ P1: 'P_1 = ?', M: 'M', n: 'n' }),
  text: (p) => `Ein Elektromotor wird mit einer Bremse belastet. Gemessen werden die Drehzahl n, das Drehmoment M an der Messwelle und die Leistungsaufnahme P_1 aus dem Netz.` +
    tab(['Punkt', 'n in 1/min', 'M in N·m', 'P_1 in kW'], p.n.map((x, i) => [String(i + 1), String(x), String(p.M[i]), fmt(p.P1[i], 2)])) +
    'a) Abgegebene Leistung P_2 in Punkt 3? b) η in Punkt 3? c) In welchem Punkt ist η am grössten? d) Verlustleistung P_V in diesem besten Punkt?',
  asks: (p) => {
    const P2 = p2von(p), eta = eta7(p), { b } = istBest(eta);
    return [
      { k: 'a) P_2 (Punkt 3)', unit: 'kW', v: P2[2], d: 2 },
      { k: 'b) η (Punkt 3)', unit: '', v: eta[2], d: 3 },
      fest('c) Bestes η in Punkt', ['1', '2', '3', '4'], b, (i) => `In Punkt ${i + 1} ist η = ${e3(eta[i])}, in Punkt ${b + 1} ist η = ${e3(eta[b])}.`),
      { k: 'd) P_V (bester Punkt)', unit: 'kW', v: p.P1[b] - P2[b], d: 2, tol: 0.03 },
    ];
  },
  fehler: (p) => {
    const P2 = p2von(p);
    return [
      { ask: 0, v: P2[2] * 60, msg: 'n in 1/min zuerst durch 60 teilen (1/s). Oder die Zahlenwertgleichung P = M · n : 9550 (kW).' },
      { ask: 0, v: P2[2] / (2 * Math.PI), msg: 'Die 2 · π fehlt: P = M · 2 · π · n.' },
      { ask: 1, v: p.P1[2] / P2[2], msg: 'Kehrwert: η = P_2 : P_1 ist kleiner als 1.' },
    ];
  },
  tipps: () => ['Die Bremse nimmt die abgegebene Leistung auf: P_2 = M · 2 · π · n (n in 1/s).', 'Oder Zahlenwertgleichung: P_2 = M · n : 9550 (M in N·m, n in 1/min, P in kW).', 'η = P_2 : P_1 für jeden Punkt, dann vergleichen. P_V = P_1 − P_2.'],
  loesung: (p) => {
    const P2 = p2von(p), eta = eta7(p), { b } = istBest(eta);
    return [
      `Formel ohne Zahlen: ${eq(w('P_2') + ' = ' + mo('M') + ' · 2 · π · n')}, ${eq('η = ' + w('P_2') + ' : ' + w('P_1'))}`,
      `a) ${eq(`${w('P_2')} = ${p.M[2]} N·m · 2 · π · ${p.n[2]} : 60 s = ${fmt(P2[2] * 1000, 0)} W = ${fmt(P2[2], 2)} kW`)}`,
      `b) ${eq(`η = ${fmt(P2[2], 2)} kW : ${fmt(p.P1[2], 2)} kW = ${e3(eta[2])}`)}`,
      tab(['Punkt', 'P_2 in kW', 'P_1 in kW', 'η'], p.n.map((_, i) => [String(i + 1), fmt(P2[i], 2), fmt(p.P1[i], 2), e3(eta[i])])),
      `c) Am grössten in <b>Punkt ${b + 1}</b>.`,
      `d) ${eq(`${w('P_V')} = ${fmt(p.P1[b], 2)} kW − ${fmt(P2[b], 2)} kW = ${fmt(p.P1[b] - P2[b], 2)} kW`)}`,
    ];
  },
});

export const AUFGABEN_PRUEFSTAND: Task[] = [PW1, PW2, PW3, PW4, PW5, PW6, PW7];
