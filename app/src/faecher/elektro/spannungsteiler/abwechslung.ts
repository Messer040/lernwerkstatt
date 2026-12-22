// Lücken aus dem Abgleich mit dem Arbeitsbuch Physik (P64, 22.12.2026): Wertetabelle am Stellwiderstand, Strom in der
// Zuleitung einer Brücke, Auswahl «U_L und R_L». Nachgerechnet in tests/elektro-ap-buch.test.ts. Referenz: K0679, K0682.
import { task, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { versuchsTabelle } from '../grundgroessen/bilder';
import { bruecke } from '../messen-quelle/bilder';
import { teiler } from './bilder';

const AP = 'nach Arbeitsbuch Physik ';

/** Unbelasteter Teiler: U2 bei Gesamtwiderstand Rges. */
export const u2 = (U: number, Rges: number, R2: number) => (U * R2) / Rges;
type St12 = { U: number; R: number; a: number; b: number; z: number; o: number[][] };
const ST12: Task = task({
  id: 'st12', karte: 'poti', stufe: 2, familie: 'rechnen', title: 'Stellwiderstand: Wertetabelle', src: `${AP}141/3–4 (eigene Werte)`,
  gen: erst<St12>({ U: 10, R: 20, a: 4, b: 15, z: 5, o: ord(4) }, () => { const [U, R, a, b, z] = pick([[12, 10, 2, 7.5, 6], [24, 50, 10, 35, 6], [5, 10, 2.5, 8, 2], [10, 47, 10, 33, 5], [15, 25, 5, 20, 6]]); return { U, R, a, b, z, o: ord(4) }; }),
  draw: (p) => versuchsTabelle(['Stellung', 'R_2', 'U_2'], [['unten', '0 kΩ', '0 V'], ['1', `${fmt(p.a)} kΩ`, '?'], ['2', `${fmt(p.b)} kΩ`, '?'], ['3', '?', `${fmt(p.z)} V`], ['oben', `${fmt(p.R)} kΩ`, `${p.U} V`]], 'Versuch am Stellwiderstand'),
  text: (p) => `Ein Stellwiderstand (Potentiometer) hat ${fmt(p.R)} kΩ und liegt an ${l('U = ' + p.U + ' V')}. Am Schleifer hängt keine Last. R_2 ist der Teil zwischen Schleifer und Minus. Ergänze die Tabelle: a) U_2 in Stellung 1, b) U_2 in Stellung 2, c) R_2 in Stellung 3. d) Wie sieht das Diagramm U_2 über R_2 aus?`,
  asks: (p) => [
    { k: 'a) U_2', unit: 'V', v: u2(p.U, p.R, p.a), d: 2 }, { k: 'b) U_2', unit: 'V', v: u2(p.U, p.R, p.b), d: 2 }, { k: 'c) R_2', unit: 'kΩ', v: (p.R * p.z) / p.U, d: 2 },
    W('d) Diagramm', p.o[0], 'eine steigende Gerade durch null', [
      ['eine steigende Gerade, die nicht bei null beginnt', 'Bei R_2 = 0 ist auch U_2 = 0.'],
      ['eine Kurve, die immer flacher wird', 'Das passiert erst mit einer Last am Schleifer oder wenn R_1 fest bleibt.'],
      ['eine fallende Gerade bis auf null', 'Mit grösserem R_2 wird auch U_2 grösser.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: p.U - u2(p.U, p.R, p.a), msg: 'Das ist U_1 am oberen Teil. Gefragt ist U_2.' }, { ask: 1, v: p.U - u2(p.U, p.R, p.b), msg: 'Das ist U_1 am oberen Teil. Gefragt ist U_2.' },
    { ask: 0, v: (p.U * p.a) / (p.R + p.a), msg: 'R_2 ist ein Teil der ganzen Bahn. Unten steht nur der Gesamtwiderstand.' }, { ask: 1, v: (p.U * p.b) / (p.R + p.b), msg: 'R_2 ist ein Teil der ganzen Bahn. Unten steht nur der Gesamtwiderstand.' },
    { ask: 2, v: p.R - (p.R * p.z) / p.U, msg: 'Das ist der obere Teil R_1.' },
  ],
  tipps: () => ['Der Gesamtwiderstand bleibt immer gleich: R_1 + R_2 = ganzer Stellwiderstand.', 'U_2 : U = R_2 : R_gesamt.', 'Umgekehrt: R_2 = R_gesamt · U_2 : U.'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('U_2 = U · R_2 : R_gesamt')}`,
    `a) ${eq(`${f('U_2')} = ${p.U} V · ${fmt(p.a)} kΩ : ${fmt(p.R)} kΩ = ${f(fmt(u2(p.U, p.R, p.a), 2) + ' V')}`)}`,
    `b) ${eq(`${f('U_2')} = ${p.U} V · ${fmt(p.b)} kΩ : ${fmt(p.R)} kΩ = ${f(fmt(u2(p.U, p.R, p.b), 2) + ' V')}`)}`,
    `c) ${eq(`R_2 = R_gesamt · U_2 : U = ${fmt(p.R)} kΩ · ${fmt(p.z)} V : ${p.U} V = ${fmt((p.R * p.z) / p.U, 2)} kΩ`)}`,
    'd) R_gesamt ist fest. Doppeltes R_2 gibt doppeltes U_2: eine Gerade durch null.',
  ],
  loesungsbild: (p) => teiler({ U: `${p.U} V`, U2: 'U2', poti: p.b / p.R }),
});

type St13 = { U: number; r: [number, number, number] };
/** Abgeglichene Brücke: links R1/R2, rechts R3/R4. */
export const brueckenStrom = (U: number, r1: number, r2: number, r3: number) => { const r4 = (r2 * r3) / r1, Il = U / (r1 + r2), Ir = U / (r3 + r4); return { r4, Il, Ir, I: Il + Ir }; };
const ST13: Task = task({
  id: 'st13', karte: 'unbelastet', stufe: 3, familie: 'kette', title: 'Brücke: zwei Teiler nebeneinander', src: `${AP}142/11 (eigene Werte)`,
  gen: erst<St13>({ U: 10, r: [100, 150, 200] }, () => ({ U: pick([5, 10, 12, 24]), r: pick<[number, number, number]>([[100, 150, 200], [120, 240, 300], [200, 300, 100], [220, 330, 470], [150, 100, 330]]) })),
  draw: (p) => bruecke({ r: [...p.r.map((x) => `${x} Ω`), '?'], U: `${p.U} V`, uab: 'U_AB = 0', teil: false }),
  text: (p) => `Die Brücke im Bild besteht aus zwei Spannungsteilern an ${l('U = ' + p.U + ' V')}. Zwischen A und B misst man 0 V. Berechne a) die Spannung an R_2, b) den Widerstand R_4 und c) den Strom in der Zuleitung in mA.`,
  asks: (p) => { const b = brueckenStrom(p.U, ...p.r); return [{ k: 'a) U an R_2', unit: 'V', v: (p.U * p.r[1]) / (p.r[0] + p.r[1]), d: 2 }, { k: 'b) R_4', unit: 'Ω', v: b.r4 }, { k: 'c) I', unit: 'mA', v: 1000 * b.I }]; },
  fehler: (p) => {
    const b = brueckenStrom(p.U, ...p.r), [x, y, z] = p.r;
    return [
      { ask: 0, v: (p.U * x) / (x + y), msg: 'Das ist die Spannung an R_1.' },
      { ask: 1, v: (x * z) / y, msg: 'Verhältnis verdreht. R_4 : R_3 = R_2 : R_1.' },
      { ask: 2, v: 1000 * b.Il, msg: 'Das ist nur der linke Zweig. In der Zuleitung fliessen beide Zweigströme.' }, { ask: 2, v: 1000 * b.Ir, msg: 'Das ist nur der rechte Zweig. In der Zuleitung fliessen beide Zweigströme.' },
      { ask: 2, v: (1000 * p.U) / (x + y + z + b.r4), msg: 'Die zwei Zweige liegen parallel, nicht in Reihe.' }, { ask: 2, v: b.I, msg: 'Das ist der Wert in A. Gefragt sind mA.' },
    ];
  },
  tipps: () => ['0 V zwischen A und B heisst: Beide Teiler teilen die Spannung im gleichen Verhältnis.', 'R_2 : R_1 = R_4 : R_3. Umstellen nach R_4.', 'Jeder Zweig ist eine Reihenschaltung. Die beiden Zweige liegen parallel: Ströme addieren.'],
  loesung: (p) => {
    const b = brueckenStrom(p.U, ...p.r), [x, y, z] = p.r;
    return [
      `a) ${eq(`${f('U_2')} = U · R_2 : (R_1 + R_2) = ${p.U} V · ${y} Ω : ${x + y} Ω = ${f(fmt((p.U * y) / (x + y), 2) + ' V')}`)}`,
      `b) ${eq(`R_4 = R_3 · R_2 : R_1 = ${z} Ω · ${y} Ω : ${x} Ω = ${fmt(b.r4)} Ω`)}`,
      `c) Links: ${eq(f(`I_l = U : (R_1 + R_2) = ${fmt(1000 * b.Il)} mA`))}. Rechts: ${eq(f(`I_r = U : (R_3 + R_4) = ${fmt(1000 * b.Ir)} mA`))}`,
      `${eq(m(`I = I_l + I_r = ${fmt(1000 * b.I)} mA`))}. Zwischen A und B fliesst nichts, weil dort 0 V liegen.`,
    ];
  },
});

type St14 = { U: number; R1: number; R2: number; I: number; o: number[][] };
/** Belasteter Teiler rückwärts: U_L und R_L aus dem Gesamtstrom (A). */
export const lastAus = (U: number, R1: number, R2: number, I: number) => { const UL = U - I * R1, I2 = UL / R2, IL = I - I2; return { UL, I2, IL, RL: UL / IL }; };
const ST14: Task = task({
  id: 'st14', karte: 'belastet', stufe: 3, familie: 'umgekehrt', title: 'Welches Paar stimmt: U_L und R_L?', src: `${AP}142/5–8 (eigene Werte)`,
  gen: erst<St14>({ U: 24, R1: 60, R2: 120, I: 0.2, o: ord(5) }, () => ({ ...pick([{ U: 24, R1: 40, R2: 120, I: 0.25 }, { U: 12, R1: 30, R2: 90, I: 0.15 }, { U: 24, R1: 60, R2: 120, I: 0.25 }, { U: 20, R1: 25, R2: 100, I: 0.4 }, { U: 48, R1: 80, R2: 240, I: 0.25 }]), o: ord(5) })),
  draw: (p) => teiler({ U: `${p.U} V`, R1: `${p.R1} Ω`, R2: `${p.R2} Ω`, RL: '?', U2: 'UL = ?', I: `I = ${fmt(p.I)} A` }),
  text: (p) => `Am belasteten Spannungsteiler misst du in der Zuleitung ${m(`I = ${fmt(p.I)} A`)}. Wie gross sind die Spannung ${f('U_L')} an der Last und der Lastwiderstand R_L? Rechne auf einem Blatt und wähle dann das richtige Paar.`,
  asks: (p) => {
    const x = lastAus(p.U, p.R1, p.R2, p.I), U1 = p.I * p.R1, UX = (p.U * p.R2) / (p.R1 + p.R2), t = (u: number, r: number) => `U_L = ${fmt(u, 1)} V, R_L = ${fmt(r, 0)} Ω`;
    return [W('Paar', p.o[0], t(x.UL, x.RL), [
      [t(x.UL, x.UL / p.I), 'U_L stimmt. Durch die Last fliesst aber nicht der ganze Strom: I_L = I − I_2.'],
      [t(x.UL, p.U / x.IL), 'U_L stimmt. An der Last liegt aber U_L, nicht die ganze Spannung U.'],
      [t(UX, x.RL), 'R_L stimmt. Die Spannung hast du aber für den Teiler ohne Last gerechnet.'],
      [t(UX, UX / p.I), `Beides falsch. Beginne mit der Spannung an R_1: ${fmt(p.I)} A · ${p.R1} Ω = ${fmt(U1, 1)} V.`],
    ])];
  },
  tipps: () => ['Der ganze Strom I fliesst durch R_1. Damit kennst du die Spannung an R_1.', 'U_L = U − I · R_1. Diese Spannung liegt an R_2 und an der Last.', 'I_2 = U_L : R_2, I_L = I − I_2, R_L = U_L : I_L.'],
  loesung: (p) => {
    const x = lastAus(p.U, p.R1, p.R2, p.I);
    return [
      `${eq(`${f('U_L')} = U − I · R_1 = ${p.U} V − ${fmt(p.I)} A · ${p.R1} Ω = ${f(fmt(x.UL, 1) + ' V')}`)}`,
      `${eq(`${f('I_2')} = U_L : R_2 = ${fmt(x.UL, 1)} V : ${p.R2} Ω = ${f(fmt(x.I2, 3) + ' A')}`)}`,
      `${eq(`${f('I_L')} = I − I_2 = ${f(fmt(x.IL, 3) + ' A')}`)}`,
      `${eq(`R_L = U_L : I_L = ${fmt(x.RL, 0)} Ω`)}`,
    ];
  },
});

export const AUFGABEN_ABWECHSLUNG: Task[] = sauber([ST12, ST13, ST14]);
