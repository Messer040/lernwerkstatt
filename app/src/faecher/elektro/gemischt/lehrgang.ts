// Aufgaben al11–al13 nach dem Automatiker-Lehrgang (Swissmem) S. 64, 23.12.2026: Ohmmeter an drei Messpunkten,
// Fehler aus dem Messwert finden, Fehlersuche mit dem Spannungsmesser. Nachgerechnet in tests/elektro-lehrgang-buch.test.ts.
import { task, type Task } from '../../../core/types';
import { eq, l, m, r } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { versuchsTabelle } from '../grundgroessen/bilder';
import { fehlersuche, messpunkte } from './lehrgang-bilder';

const AL = 'nach Automatiker-Lehrgang S. ';
export const kO = (x: number) => `${fmt(x)} kΩ`;
export const V = (x: number, d?: number) => `${fmt(x, d)} V`;
const par = (a: number, b: number) => (a * b) / (a + b);
type R3 = [number, number, number];
const SETS: R3[] = [[1, 3.3, 4.7], [2.2, 1.5, 6.8], [4.7, 2.2, 3.3], [1.5, 2.2, 10], [3.3, 4.7, 6.8]];

// ---------- al11: Ohmmeter an drei Messpunkten ----------
export type Al11 = { R: R3; o: number[][] };
export const al11 = (R: R3) => { const bc = par(R[1], R[2]); return { ab: R[0], bc, ac: R[0] + bc }; };
const AL11: Task = task({
  id: 'al11', karte: 'ersatz', stufe: 2, familie: 'bild', title: 'Ohmmeter an drei Messpunkten', src: `${AL}64 (Buchwerte beim ersten Aufruf, Messpunkte eigen)`,
  gen: erst<Al11>({ R: [1, 2.4, 6.8], o: ord(3) }, () => ({ R: pick(SETS), o: ord(3) })),
  draw: (p) => messpunkte({ R: p.R.map(kO) }),
  text: () => 'Die Platine ist ausgeschaltet und von der Quelle getrennt. Sie hat drei Messpunkte A, B und C. Du hältst die zwei Spitzen des Ohmmeters an je zwei Punkte. Was zeigt es a) zwischen A und B, b) zwischen B und C und c) zwischen A und C? d) Du willst nur R_2 allein messen. Was musst du tun?',
  asks: (p) => { const x = al11(p.R); return [
    { k: 'a) A–B', unit: 'kΩ', v: x.ab, d: 2 }, { k: 'b) B–C', unit: 'kΩ', v: x.bc, d: 2 }, { k: 'c) A–C', unit: 'kΩ', v: x.ac, d: 2 },
    W('d) R_2 allein', p.o[0], 'ein Bein von R_2 ablöten', [['die Spitzen umpolen', 'Ein Widerstand hat keine Richtung. Der Messwert bleibt gleich.'], ['direkt an R_2 messen', 'Das sind dieselben Punkte B und C. R_3 liegt immer noch parallel dazu.']]),
  ]; },
  fehler: (p) => { const [a, b, c] = p.R; return [
    { ask: 0, v: a + par(b, c), msg: 'Zwischen A und B liegt nur R_1. Hinter B führt kein Weg zurück zu A.' },
    { ask: 1, v: b, msg: 'R_3 hängt an denselben zwei Punkten. Das Ohmmeter misst beide zusammen.' }, { ask: 1, v: c, msg: 'R_2 hängt an denselben zwei Punkten. Das Ohmmeter misst beide zusammen.' }, { ask: 1, v: b + c, msg: 'R_2 und R_3 liegen parallel, nicht in Reihe.' },
    { ask: 2, v: a + b + c, msg: 'R_2 und R_3 liegen parallel. Zuerst R_23 rechnen, dann R_1 addieren.' }, { ask: 2, v: a + b, msg: 'Du hast R_3 vergessen.' },
  ]; },
  tipps: () => ['Das Ohmmeter schickt einen kleinen Strom von der einen Spitze zur anderen. Welche Wege findet er?', 'A–B: ein Weg. B–C: zwei Wege nebeneinander. A–C: zuerst der eine, dann die zwei.', 'R_23 = R_2 · R_3 : (R_2 + R_3), dann R = R_1 + R_23.'],
  loesung: (p) => { const x = al11(p.R), [a, b, c] = p.R; return [
    `Formel ohne Zahlen: ${eq('R_23 = R_2 · R_3 : (R_2 + R_3)')}, ${eq('R = R_1 + R_23')}`,
    `a) Nur R_1: ${kO(a)}`,
    `b) ${eq(`${r('R_23')} = ${kO(b)} · ${kO(c)} : ${kO(b + c)} = ${r(kO(x.bc))}`)}`,
    `c) ${eq(`${r('R')} = ${kO(a)} + ${kO(x.bc)} = ${r(kO(x.ac))}`)}`,
    'd) Solange R_2 und R_3 zusammenhängen, misst du immer beide. Löse ein Bein von R_2, dann misst du ihn allein.',
  ]; },
  loesungsbild: (p) => messpunkte({ R: p.R.map(kO), an: [0, 2], anz: kO(al11(p.R).ac) }),
});

// ---------- al12: Fehler aus dem Messwert ----------
export const FEHLER12 = ['in Ordnung', 'R_1 unterbrochen', 'R_2 unterbrochen', 'R_3 unterbrochen', 'R_2 kurzgeschlossen'] as const;
/** Widerstand A–C bei Fehler i (Infinity = Unterbruch). */
export const al12 = (R: R3, i: number) => [R[0] + par(R[1], R[2]), Infinity, R[0] + R[2], R[0] + R[1], R[0]][i];
export type Al12 = { R: R3; art: number[]; o: number[][] };
export const anz12 = (R: R3, i: number) => (al12(R, i) === Infinity ? 'OL' : kO(al12(R, i)));
export const tab12 = (p: Al12, mit = 0) => versuchsTabelle(['Platine', 'Anzeige A–C', ...(mit ? ['Zustand'] : [])], p.art.map((a, i) => [String(i + 1), anz12(p.R, a), ...(mit ? [i < mit ? FEHLER12[a] : '?'] : [])]), 'Messwerte von drei Platinen');
const why12 = (R: R3, i: number) => ['Dann müsste der gerechnete Wert R_1 + R_23 = ' + kO(al12(R, 0)) + ' dastehen.', 'Durch R_1 muss jeder Strom hindurch. Ist er unterbrochen, zeigt das Gerät OL.', `Dann bleibt R_1 + R_3 = ${kO(al12(R, 2))}.`, `Dann bleibt R_1 + R_2 = ${kO(al12(R, 3))}.`, `Dann sind B und C direkt verbunden. Es bleibt nur R_1 = ${kO(R[0])}.`][i];
const AL12: Task = task({
  id: 'al12', karte: 'schalter', stufe: 3, familie: 'fehler', title: 'Drei Platinen, drei Messwerte', src: `${AL}64 (Schaltung; Fehler und Werte eigen)`,
  gen: () => ({ R: pick(SETS), art: mischen([0, 1, 2, 3, 4]).slice(0, 3), o: ord(5, 5, 5) }) as Al12,
  draw: (p) => messpunkte({ R: p.R.map(kO), an: [0, 2], anz: '?' }),
  text: (p) => `Drei Platinen kommen aus der Fertigung. Alle sollten gleich sein: R_1 = ${kO(p.R[0])}, R_2 = ${kO(p.R[1])}, R_3 = ${kO(p.R[2])}. Du misst ohne Spannung zwischen A und C. Die Anzeigen sind: Platine 1: <b>${anz12(p.R, p.art[0])}</b>, Platine 2: <b>${anz12(p.R, p.art[1])}</b>, Platine 3: <b>${anz12(p.R, p.art[2])}</b>. «OL» heisst: Der Wert ist zu gross zum Messen. Eine Platine hat höchstens einen Fehler. Welchen Zustand hat jede?`,
  asks: (p) => p.art.map((a, i) => W(`Platine ${i + 1}`, p.o[i], FEHLER12[a], FEHLER12.map((n, j): [string, string] => [n, why12(p.R, j)]).filter((_, j) => j !== a))),
  tipps: () => ['Rechne zuerst den Sollwert: R_1 + R_2 parallel R_3.', 'Überlege bei jedem Fehler, welcher Weg noch übrig bleibt. Fällt ein paralleler Zweig weg, wird der Widerstand grösser.', 'Rechne R_1 + R_2, R_1 + R_3 und R_1 allein. Vergleiche mit den Anzeigen.'],
  loesung: (p) => [
    `Soll: ${eq(`R = R_1 + R_23 = ${kO(al12(p.R, 0))}`)}`,
    `R_2 unterbrochen: ${eq(`R_1 + R_3 = ${kO(al12(p.R, 2))}`)} · R_3 unterbrochen: ${eq(`R_1 + R_2 = ${kO(al12(p.R, 3))}`)}`,
    `R_2 kurzgeschlossen: Auch R_3 ist überbrückt. Es bleibt ${eq(`R_1 = ${kO(p.R[0])}`)} · R_1 unterbrochen: kein Weg, OL`,
    ...p.art.map((a, i) => `Platine ${i + 1}: ${anz12(p.R, a)} → <b>${FEHLER12[a]}</b>`),
  ],
  loesungsbild: (p) => tab12(p, 3),
});

// ---------- al13: Fehlersuche mit dem Spannungsmesser ----------
export type Al13 = { Rs: number; Rl: number; Ru: number; st: 0 | 1 | 2; o: number[][] };
export const al13 = (p: Pick<Al13, 'Rs' | 'Rl' | 'Ru' | 'st'>) => {
  const Rp = par(p.Rs, p.Rl), I = 24 / (Rp + p.Ru), dU = I * p.Ru, ohne = 24 - dU;
  const u = [[24, ohne, ohne, 0], [24, 24, ohne, 0], [24, 24, 24, dU]][p.st];
  return { Rp, I, dU, ohne, u };
};
export const STELLEN = ['Klemme –X1', 'Taster –SF1', 'Rückleitung'];
const b13 = (p: Al13, u: (string | undefined)[], stelle?: number, I?: string) => fehlersuche({ Rs: `${p.Rs} Ω`, Rl: `${p.Rl} Ω`, u, stelle, I });
const AL13: Task = task({
  id: 'al13', karte: 'zweig', stufe: 3, familie: 'kette', title: 'Magnetventil zieht nicht an: Wo ist der Wackelkontakt?', src: `${AL}64 und 66 (Rechenweg gemischt; Situation eigen)`,
  gen: () => { const [Rs, Rl, Ru] = pick([[96, 480, 16], [120, 600, 20], [96, 480, 40], [60, 300, 10], [150, 300, 50]]); return { Rs, Rl, Ru, st: pick([0, 1, 2] as const), o: ord(3) }; },
  draw: (p) => b13(p, al13(p).u.map((q) => V(q, 1))),
  text: (p) => `Die Spule –MB1 (${p.Rs} Ω) eines Ventils und die Leuchte –PF1 (${p.Rl} Ω) liegen parallel an 24 V. Der Taster ist gedrückt. Die Leuchte brennt schwach, das Ventil schaltet nicht. Du hältst eine Spitze des Spannungsmessers an 0 V und die andere nacheinander an die Punkte 1 bis 4. Die Werte stehen im Bild. a) Wo ist der schlechte Kontakt? b) Welche Spannung geht dort verloren? c) Welcher Strom fliesst in der Zuleitung in mA? d) Welchen Widerstand hat der schlechte Kontakt?`,
  asks: (p) => { const x = al13(p); return [
    W('a) Fehlerstelle', p.o[0], STELLEN[p.st], [0, 1, 2].filter((i) => i !== p.st).map((i): [string, string] => [STELLEN[i], i === 2 ? 'Punkt 4 zeigt 0 V. Bis zum Minuspol geht dort nichts verloren.' : `Vor und nach dieser Stelle misst du gleich viel: Punkt ${i + 1} und Punkt ${i + 2}. Hier geht nichts verloren.`])),
    { k: 'b) verloren', unit: 'V', v: x.dU, d: 1 }, { k: 'c) I', unit: 'mA', v: 1000 * x.I }, { k: 'd) R Kontakt', unit: 'Ω', v: p.Ru },
  ]; },
  fehler: (p) => { const x = al13(p); return [
    { ask: 1, v: x.ohne, msg: 'Diese Spannung kommt an Spule und Leuchte noch an. Gefragt ist der Teil, der verloren geht.' },
    { ask: 2, v: (1000 * x.ohne) / p.Rs, msg: 'Das ist nur der Strom durch die Spule. Die Leuchte liegt parallel und braucht auch Strom.' }, { ask: 2, v: (1000 * 24) / x.Rp, msg: 'So viel würde ohne Fehler fliessen. An der Parallelgruppe liegen aber keine 24 V.' }, { ask: 2, v: x.I, msg: 'Das ist der Wert in A. Gefragt sind mA.' },
    { ask: 3, v: x.ohne / x.I, msg: 'Das ist der Ersatzwiderstand von Spule und Leuchte. Nimm die verlorene Spannung.' }, { ask: 3, v: 24 / x.I, msg: 'Das ist der Widerstand des ganzen Kreises.' },
  ]; },
  tipps: () => ['Gute Verbindung: vorher und nachher gleich viel Volt. Schlechter Kontakt: Dort springt der Wert.', 'Im gesunden Kreis hätten die Punkte 1 bis 3 je 24 V und Punkt 4 hätte 0 V.', 'Spannung an der Parallelgruppe = 24 V − verlorene Spannung. I = diese Spannung : R_12. Dann R = verlorene Spannung : I.'],
  loesung: (p) => { const x = al13(p); return [
    `Formel ohne Zahlen: ${eq('R_12 = R_1 · R_2 : (R_1 + R_2)')}, ${eq('I = U : R_12')}, ${eq('R = U : I')}`,
    `a) ${p.st === 2 ? `Punkt 4 zeigt ${V(x.dU, 1)} statt 0 V. Der Fehler liegt danach: in der Rückleitung.` : `Zwischen Punkt ${p.st + 1} und ${p.st + 2} fällt der Wert von 24 V auf ${V(x.ohne, 1)}. Dort liegt: ${STELLEN[p.st]}.`}`,
    `b) ${eq(l(p.st === 2 ? `${V(x.dU, 1)} − 0 V = ${V(x.dU, 1)}` : `24 V − ${V(x.ohne, 1)} = ${V(x.dU, 1)}`))}`,
    `c) Parallelgruppe: ${eq(`${r('R_12')} = ${p.Rs} Ω · ${p.Rl} Ω : ${p.Rs + p.Rl} Ω = ${r(`${fmt(x.Rp)} Ω`)}`)}, ${eq(`${m('I')} = ${V(x.ohne, 1)} : ${fmt(x.Rp)} Ω = ${m(`${fmt(1000 * x.I)} mA`)}`)}`,
    `d) ${eq(`R = ${V(x.dU, 1)} : ${fmt(x.I, 3)} A = ${fmt(p.Ru)} Ω`)}. Ein guter Kontakt hat fast 0 Ω.`,
  ]; },
  loesungsbild: (p) => { const x = al13(p); return b13(p, x.u.map((q) => V(q, 1)), p.st, `I = ${fmt(1000 * x.I)} mA`); },
});

export const AUFGABEN_LEHRGANG: Task[] = sauber([AL11, AL12, AL13]);
export { b13 };
