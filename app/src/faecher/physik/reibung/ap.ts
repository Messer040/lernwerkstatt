// Abgleich mit dem Arbeitsbuch Physik 2018 (P61–P65, 22.12.2026): Scheibenbremse umgekehrt (41/5).
// Basis: Tabellenbuch Metall S. 38 (F_R = μ · F_N, Stahl/Reibbelag). Test: tests/reibung-ap-buch.test.ts
import { erst } from '../../../core/erst';
import { task, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { sauber } from '../../maschinen/hilfe';
import { scheibenbremse } from './bilder-ap';

type P16 = { FR: number; mu: number; r: number };
const OEL = 0.2; // TB S. 38: Stahl/Reibbelag, Gleiten geschmiert 0,3 … 0,2
const R16: Task = task<P16>({
  id: 'r16', karte: 'moment', stufe: 2, familie: 'umgekehrt', title: 'Scheibenbremse: Wie stark müssen die Kolben drücken?', src: 'nach Arbeitsbuch Physik 41/5; μ geschmiert nach Tabellenbuch S. 38',
  gen: erst<P16>({ FR: 4.2, mu: 0.35, r: 120 }, () => ({ FR: pick([2.8, 3.6, 4.2, 5.6]), mu: pick([0.35, 0.4, 0.5]), r: pick([100, 110, 120, 130]) })),
  draw: (p) => scheibenbremse({ FN: 'F_N = ?', r: `r_m = ${p.r} mm` }),
  loesungsbild: (p) => scheibenbremse({ FN: `F_N = ${fmt(p.FR / 2 / p.mu)} kN`, r: `r_m = ${p.r} mm` }),
  text: (p) => `Bei einer Scheibenbremse drücken zwei Bremsbeläge von beiden Seiten gleich stark auf die Bremsscheibe. Zusammen sollen sie mit ${f(`F_R = ${fmt(p.FR)} kN`)} bremsen. Die Gleitreibungszahl Belag/Scheibe ist trocken μ = ${fmt(p.mu)} (Wert der Aufgabe). a) Mit welcher Kraft F_N muss jeder Belag drücken? b) Wie gross ist das Bremsmoment am mittleren Reibradius r_m? c) Öl gelangt auf die Beläge. Hol μ aus dem Tabellenbuch (Stahl/Reibbelag, Gleiten geschmiert, <b>kleinerer</b> Wert). Um wie viel Prozent sinkt die Bremskraft bei gleichem F_N?`,
  asks: (p) => [
    { k: 'a) F_N pro Belag', unit: 'kN', v: p.FR / 2 / p.mu },
    { k: 'b) M', unit: 'N·m', v: p.FR * p.r },
    { k: 'c) Bremskraft sinkt um', unit: '%', v: (1 - OEL / p.mu) * 100, d: 1 },
  ],
  fehler: (p) => [
    { ask: 0, v: p.FR / p.mu, msg: 'Es gibt zwei Reibflächen. Jeder Belag muss nur die halbe Reibungskraft erzeugen.' },
    { ask: 0, v: (p.FR * p.mu) / 2, msg: 'Umstellen: F_N = F_R : μ. F_N ist hier grösser als die Reibungskraft pro Seite.' },
    { ask: 1, v: (p.FR * p.r) / 2, msg: 'Das ist das Moment von einem Belag. Beide bremsen.' },
    { ask: 1, v: p.FR * p.r * 1000, msg: 'Einheiten: kN · mm gibt N·m. Du hast eine Umrechnung zu viel.' },
    { ask: 1, v: (p.FR / 2 / p.mu) * p.r, msg: 'Am Umfang wirkt F_R, nicht F_N. F_N zeigt quer zur Scheibe und bremst selbst nicht.' },
    { ask: 2, v: (OEL / p.mu) * 100, msg: 'So viel Prozent bleiben übrig. Gefragt ist die Abnahme: 100 % minus dieser Wert.' },
    { ask: 2, v: (1 - 0.3 / p.mu) * 100, msg: 'Im Tabellenbuch steht 0,3 … 0,2. Verlangt ist der kleinere Wert.' },
  ],
  tipps: () => ['Zwei Beläge, zwei Reibflächen. Jede Seite macht die Hälfte von F_R.', 'a) F_N = (F_R : 2) : μ. b) M = F_R · r_m mit dem ganzen F_R.', 'c) F_R ist direkt von μ abhängig. Vergleiche nur die zwei Reibungszahlen.'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq(`${f('F_R')} = 2 · μ · ${f('F_N')}`)}, ${eq(`${m('M')} = ${f('F_R')} · ${l('r_m')}`)}`,
    `a) ${eq(`${f('F_N')} = ${fmt(p.FR)} kN : (2 · ${fmt(p.mu)}) = ${f(`<b>${fmt(p.FR / 2 / p.mu)} kN</b>`)}`)}`,
    `b) ${eq(`${m('M')} = ${fmt(p.FR * 1000)} N · ${fmt(p.r / 1000)} m = ${m(`<b>${fmt(p.FR * p.r)} N·m</b>`)}`)}`,
    `c) TB S. 38, Stahl/Reibbelag, Gleiten geschmiert: 0,3 … 0,2, also ${eq('μ = 0,2')}. ${eq(`(${fmt(p.mu)} − 0,2) : ${fmt(p.mu)} · 100 % = <b>${fmt((1 - OEL / p.mu) * 100, 1)} %</b>`)}`,
    'Warnung: Öl oder Fett an Bremsbelägen ist gefährlich. Die Beläge müssen ersetzt werden.',
  ],
});

export const AP_REIBUNG: Task[] = sauber([R16]);
