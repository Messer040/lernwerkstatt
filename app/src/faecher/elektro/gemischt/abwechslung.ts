// Lücken aus dem Abgleich mit dem Arbeitsbuch Physik (P64, 22.12.2026): drei Widerstände in allen Schaltungen,
// nur eine Teilspannung bekannt. Nachgerechnet in tests/elektro-ap-buch.test.ts.
import { task, type Task } from '../../../core/types';
import { eq, l, m, r } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { schaltung } from './bilder';
import { P, par, R, S } from './netz';

const AP = 'nach Arbeitsbuch Physik ';

/** Alle drei in Reihe, alle parallel, (R1 + R2) parallel R3, R1 in Reihe mit (R2 parallel R3). */
export const vier = (a: number, b: number, c: number) => [a + b + c, par(a, b, c), par(a + b, c), a + par(b, c)];
type Gm31 = { r: [number, number, number]; o: number[][] };
const GM31: Task = task({
  id: 'gm31', karte: 'ersatz', stufe: 2, familie: 'umgekehrt', title: 'Drei Widerstände, vier Schaltungen', src: `${AP}139/5–6 (eigene Werte)`,
  gen: erst<Gm31>({ r: [20, 30, 60], o: ord(4) }, () => ({ r: pick<[number, number, number]>([[10, 20, 30], [40, 60, 120], [15, 30, 60], [100, 200, 300], [12, 24, 36]]), o: ord(4) })),
  text: (p) => `In der Schublade liegen drei Widerstände: R_1 = ${p.r[0]} Ω, R_2 = ${p.r[1]} Ω und R_3 = ${p.r[2]} Ω. Du brauchst immer alle drei. Skizziere die Schaltungen. a) Welches ist der grösste mögliche Ersatzwiderstand? b) Welches ist der kleinste? c) Wie gross ist R, wenn R_1 und R_2 in Reihe liegen und R_3 parallel zu beiden? d) Mit welcher Schaltung bekommst du ${fmt(vier(...p.r)[3])} Ω?`,
  asks: (p) => {
    const v = vier(...p.r), x = (i: number) => `Diese Schaltung ergibt ${fmt(i)} Ω.`;
    return [
      { k: 'a) R_max', unit: 'Ω', v: v[0] }, { k: 'b) R_min', unit: 'Ω', v: v[1] }, { k: 'c) R', unit: 'Ω', v: v[2] },
      W('d) Schaltung', p.o[0], 'R_1 in Reihe mit (R_2 parallel R_3)', [
        ['R_2 in Reihe mit (R_1 parallel R_3)', x(p.r[1] + par(p.r[0], p.r[2]))], ['R_3 in Reihe mit (R_1 parallel R_2)', x(p.r[2] + par(p.r[0], p.r[1]))],
        ['R_1 parallel zu (R_2 in Reihe mit R_3)', x(par(p.r[0], p.r[1] + p.r[2]))],
      ]),
    ];
  },
  fehler: (p) => {
    const [a, b, c] = p.r;
    return [
      { ask: 1, v: 1 / a + 1 / b + 1 / c, msg: 'Das ist 1 : R. Bilde noch den Kehrwert.' }, { ask: 1, v: Math.min(a, b, c), msg: 'Parallel wird R kleiner als der kleinste Einzelwert.' },
      { ask: 2, v: vier(a, b, c)[3], msg: 'Das ist R_1 in Reihe mit (R_2 parallel R_3). Hier liegt R_3 parallel zu beiden.' }, { ask: 2, v: par(a, b) + c, msg: 'Vertauscht: R_1 und R_2 liegen in Reihe, R_3 parallel dazu.' },
    ];
  },
  tipps: () => ['In Reihe wird R immer grösser, parallel immer kleiner.', 'c) Zuerst R_1 + R_2, dann das Ergebnis parallel zu R_3.', 'd) Ziehe vom Zielwert den Reihen-Widerstand ab. Passt der Rest zu einer Parallelschaltung der anderen zwei?'],
  loesung: (p) => {
    const [a, b, c] = p.r, v = vier(a, b, c);
    return [
      `a) Alle in Reihe: ${eq(r(`R = R_1 + R_2 + R_3 = ${fmt(v[0])} Ω`))}`,
      `b) Alle parallel: ${eq('1 : R = 1 : R_1 + 1 : R_2 + 1 : R_3')}, also ${eq(r(`R = ${fmt(v[1])} Ω`))}`,
      `c) ${eq(`R_12 = ${a} Ω + ${b} Ω = ${a + b} Ω`)}, ${eq(r(`R = R_12 · R_3 : (R_12 + R_3) = ${fmt(v[2])} Ω`))}`,
      `d) ${eq(`R_23 = R_2 · R_3 : (R_2 + R_3) = ${fmt(par(b, c))} Ω`)}, ${eq(r(`R = R_1 + R_23 = ${a} Ω + ${fmt(par(b, c))} Ω = ${fmt(v[3])} Ω`))}`,
    ];
  },
  loesungsbild: (p) => schaltung(S(R('R_1', p.r[0]), P(R('R_2', p.r[1]), R('R_3', p.r[2]))), { titel: 'Lösung zu d)' }),
});

type Gm32 = { R1: number; R2: number; R3: number; R4: number; U2: number };
/** (R1 + R2) parallel R3, davor nichts, dahinter R4 in Reihe. Bekannt ist nur U2. */
export const rueck = (p: Gm32) => {
  const I1 = p.U2 / p.R2, U3 = I1 * (p.R1 + p.R2), I3 = U3 / p.R3, I = I1 + I3, U4 = I * p.R4;
  return { I1, U3, I3, I, U4, U: U3 + U4 };
};
const GM32: Task = task({
  id: 'gm32', karte: 'zweig', stufe: 3, familie: 'umgekehrt', title: 'Nur eine Teilspannung ist bekannt', src: `${AP}140/10, 140/13 (eigene Werte)`,
  gen: erst<Gm32>({ R1: 10, R2: 20, R3: 60, R4: 8, U2: 4 }, () => pick<Gm32>([{ R1: 20, R2: 40, R3: 30, R4: 10, U2: 8 }, { R1: 15, R2: 30, R3: 90, R4: 12, U2: 6 }, { R1: 30, R2: 10, R3: 20, R4: 15, U2: 3 }, { R1: 25, R2: 25, R3: 100, R4: 20, U2: 5 }])),
  draw: (p) => schaltung(S(P(S(R('R_1', p.R1), R('R_2', p.R2, { u: `${p.U2} V` })), R('R_3', p.R3)), R('R_4', p.R4)), { U: 'U = ?', I: 'I' }),
  text: (p) => `Du misst nur an einer Stelle: An R_2 liegen ${l(`U_2 = ${p.U2} V`)}. Schliesse daraus auf die ganze Schaltung. Berechne a) den Strom durch R_2, b) die Spannung an R_3, c) den Gesamtstrom I und d) die Gesamtspannung U.`,
  asks: (p) => { const x = rueck(p); return [{ k: 'a) I_2', unit: 'A', v: x.I1, d: 3 }, { k: 'b) U_3', unit: 'V', v: x.U3 }, { k: 'c) I', unit: 'A', v: x.I, d: 3 }, { k: 'd) U', unit: 'V', v: x.U }]; },
  fehler: (p) => {
    const x = rueck(p);
    return [
      { ask: 1, v: p.U2, msg: 'R_3 liegt parallel zu R_1 und R_2 zusammen. Es fehlt noch die Spannung an R_1.' }, { ask: 1, v: x.I1 * p.R1, msg: 'Das ist die Spannung an R_1. Addiere noch U_2.' },
      { ask: 2, v: x.I1, msg: 'Das ist nur der obere Zweig. Durch R_3 fliesst auch Strom.' }, { ask: 2, v: x.I3, msg: 'Das ist nur der Strom durch R_3. Der obere Zweig kommt dazu.' },
      { ask: 3, v: x.U3, msg: 'Die Spannung an R_4 fehlt noch.' }, { ask: 3, v: x.U3 + x.I1 * p.R4, msg: 'Durch R_4 fliesst der ganze Strom I, nicht nur I_2.' },
    ];
  },
  tipps: () => ['Beginne dort, wo zwei Werte bekannt sind: U_2 und R_2.', 'R_1 führt denselben Strom wie R_2. U_3 = U_1 + U_2.', 'I = I_2 + I_3 fliesst durch R_4. Zum Schluss U = U_3 + U_4.'],
  loesung: (p) => {
    const x = rueck(p);
    return [
      `a) ${eq(m(`I_2 = U_2 : R_2 = ${p.U2} V : ${p.R2} Ω = ${fmt(x.I1, 3)} A`))}`,
      `b) ${eq(l(`U_3 = I_2 · (R_1 + R_2) = ${fmt(x.I1, 3)} A · ${p.R1 + p.R2} Ω = ${fmt(x.U3)} V`))}`,
      `c) ${eq(m(`I_3 = U_3 : R_3 = ${fmt(x.I3, 3)} A`))}, ${eq(m(`I = I_2 + I_3 = ${fmt(x.I, 3)} A`))}`,
      `d) ${eq(l(`U_4 = I · R_4 = ${fmt(x.U4)} V`))}, ${eq(l(`U = U_3 + U_4 = ${fmt(x.U)} V`))}`,
    ];
  },
});

export const AUFGABEN_ABWECHSLUNG: Task[] = sauber([GM31, GM32]);
