// Aufgaben al1–al4 nach dem Automatiker-Lehrgang (Swissmem), 23.12.2026: Messschaltung lesen, Messprotokoll prüfen,
// zwei Quellen umschalten, Potentiometer als einstellbarer Widerstand. Eigene Situationen und Bilder.
// Weiter: al5–al10 parallelschaltung, al11–al13 gemischt, al14–al19 spannungsteiler, al20–al23 messen-quelle.
// Nachgerechnet in tests/elektro-lehrgang-buch.test.ts.
import { task, type Task } from '../../../core/types';
import { eq, l, m, r } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { versuchsTabelle } from '../grundgroessen/bilder';
import { messReihe, stellwiderstand, zweistufen } from './lehrgang-bilder';

const AL = 'nach Automatiker-Lehrgang S. ';
export const V = (x: number, d?: number) => `${fmt(x, d)} V`;
export const mA = (x: number, d?: number) => `${fmt(x, d)} mA`;
export const kO = (x: number) => `${fmt(x)} kΩ`;

// ---------- al1: vier Messgeräte ----------
export type Al1 = { U: number; R1: number; R2: number; v: string[]; o: number[][] };
export const al1 = (p: Pick<Al1, 'U' | 'R1' | 'R2'>) => { const I = p.U / (p.R1 + p.R2); return { I, u: [p.U, I * p.R1, I * p.R2] }; };
const AL1: Task = task({
  id: 'al1', karte: 'teil', stufe: 1, familie: 'bild', title: 'Vier Messgeräte: Wer zeigt was?', src: `${AL}57 (Buchwerte beim ersten Aufruf)`,
  gen: erst<Al1>({ U: 24, R1: 3.3, R2: 2.2, v: ['P3', 'P2', 'P4'], o: ord(4) }, () => { const [U, R1, R2] = pick([[12, 1, 2.2], [24, 4.7, 3.3], [12, 2.2, 4.7], [24, 1.5, 2.2], [12, 1.5, 4.7], [24, 1, 6.8]]); return { U, R1, R2, v: mischen(['P2', 'P3', 'P4']), o: ord(4) }; }),
  draw: (p) => messReihe({ U: V(p.U), R1: kO(p.R1), R2: kO(p.R2), v: p.v }),
  text: (p) => `In einer Reihenschaltung sind vier Messgeräte eingebaut. Die Quelle liefert ${l('U = ' + V(p.U))}. Die Messgeräte stören die Schaltung nicht. Was zeigen a) P1, b) P2, c) P3 und d) P4 an? e) Danach wird P1 ausgebaut. Die zwei Drahtenden bleiben offen. Was zeigen die anderen Geräte?`,
  asks: (p) => { const x = al1(p); return [
    { k: 'a) P1', unit: 'mA', v: x.I, d: 2 }, ...['P2', 'P3', 'P4'].map((n, i) => ({ k: `${'bcd'[i]}) ${n}`, unit: 'V', v: x.u[p.v.indexOf(n)], d: 2 })),
    W('e) ohne P1', p.o[0], `${p.v[0]} zeigt 0 V, die anderen auch 0 V`, [
      [`${p.v[0]} zeigt ${p.U} V, die anderen 0 V`, `Schau genau hin: ${p.v[0]} liegt hinter P1. Zur Quelle führt kein Weg mehr.`],
      ['alle zeigen gleich viel wie vorher', 'Ein Strommesser ist ein Stück der Leitung. Ohne ihn ist der Kreis offen.'],
      [`${p.v[0]} zeigt 0 V, die anderen wie vorher`, 'Ohne Strom fällt an R1 und R2 keine Spannung ab.'],
    ]),
  ]; },
  fehler: (p) => { const x = al1(p); return [
    { ask: 0, v: p.U / p.R1, msg: 'Der Strom fliesst durch beide Widerstände. Teile durch R1 + R2.' }, { ask: 0, v: x.I / 1000, msg: 'Das ist der Wert in A. V : kΩ gibt direkt mA.' },
    ...['P2', 'P3', 'P4'].flatMap((n, i) => { const w = p.v.indexOf(n); return w === 0 ? [{ ask: i + 1, v: x.u[1], msg: 'Dieses Gerät reicht von ganz oben bis ganz unten. Es misst beide Widerstände zusammen.' }] : [{ ask: i + 1, v: x.u[3 - w], msg: `Verwechselt: ${n} liegt an ${w === 1 ? 'R1' : 'R2'}. Folge den Leitungen im Bild.` }, { ask: i + 1, v: p.U, msg: 'Das Gerät liegt nur an einem Widerstand, nicht an der ganzen Reihe.' }]; }),
  ]; },
  tipps: () => ['Fahre bei jedem Spannungsmesser mit dem Finger von beiden Anschlüssen zum nächsten Bauteil. Was liegt dazwischen?', 'Strommesser: I = U : (R1 + R2). V : kΩ = mA.', 'Ein Gerät misst die ganze Spannung U, eines U1 = R1 · I, eines U2 = R2 · I.'],
  loesung: (p) => { const x = al1(p); return [
    `Formel ohne Zahlen: ${eq('I = U : (R1 + R2)')}, ${eq('U1 = R1 · I')}, ${eq('U2 = R2 · I')}`,
    `P1 (Strommesser): ${eq(`${m('I')} = ${V(p.U)} : ${kO(p.R1 + p.R2)} = ${m(mA(x.I, 2))}`)}`,
    `${p.v[0]} liegt über der ganzen Reihe: ${l(V(p.U))}`,
    `${p.v[1]} liegt an R1: ${eq(`${l('U1')} = ${kO(p.R1)} · ${mA(x.I, 3)} = ${l(V(x.u[1], 2))}`)}`,
    `${p.v[2]} liegt an R2: ${eq(`${l('U2')} = ${kO(p.R2)} · ${mA(x.I, 3)} = ${l(V(x.u[2], 2))}`)}. Kontrolle: U1 + U2 = U.`,
    'e) Der Kreis ist offen, es fliesst kein Strom. Alle drei Spannungsmesser liegen hinter der Lücke: 0 V. Die ganze Spannung liegt jetzt an der Lücke.',
  ]; },
  loesungsbild: (p) => { const x = al1(p); return messReihe({ U: V(p.U), R1: kO(p.R1), R2: kO(p.R2), v: p.v, I: mA(x.I, 2), u: x.u.map((u) => V(u, 2)) }); },
});

// ---------- al2: Messprotokoll gegen Rechnung ----------
export type Al2 = { U: number; R: number[]; k: number; x: number; o: number[][] };
export const al2 = (p: Pick<Al2, 'U' | 'R' | 'k' | 'x'>) => {
  const R = p.R.map((r0, i) => (i === p.k ? p.x : r0)), s = (a: number[]) => a.reduce((q, w) => q + w, 0);
  const soll = p.U / s(p.R), ist = p.U / s(R);
  return { soll, ist, us: p.R.map((q) => q * soll), ui: R.map((q) => q * ist) };
};
const tab2 = (p: Al2, mitR = false) => {
  const x = al2(p);
  return versuchsTabelle(mitR ? ['', 'gerechnet', 'gemessen', 'U : I'] : ['', 'gerechnet', 'gemessen'], [
    ['I', mA(x.soll, 2), mA(x.ist, 2), ...(mitR ? ['–'] : [])],
    ...[0, 1, 2].map((i) => [`U${i + 1}`, V(x.us[i], 2), V(x.ui[i], 2), ...(mitR ? [kO(x.ui[i] / x.ist)] : [])]),
  ], 'Messprotokoll der Reihenschaltung');
};
const AL2: Task = task({
  id: 'al2', karte: 'teil', stufe: 2, familie: 'fehler', title: 'Messprotokoll: Welcher Widerstand ist falsch?', src: `${AL}59 (Aufbau; Fehler und Werte eigen)`,
  gen: () => { const [U, R, k, x] = pick<[number, number[], number, number]>([[12, [1, 2.2, 4.7], 1, 3.3], [12, [1, 2.2, 4.7], 0, 1.5], [24, [1.5, 2.2, 3.3], 2, 6.8], [24, [2.2, 3.3, 4.7], 1, 1.5], [24, [1, 2.2, 4.7], 2, 2.2], [12, [1.5, 3.3, 4.7], 0, 3.3]]); return { U, R, k, x, o: ord(4, 3) }; },
  draw: (p) => tab2(p),
  text: (p) => `Du hast R1 = ${kO(p.R[0])}, R2 = ${kO(p.R[1])} und R3 = ${kO(p.R[2])} in Reihe an ${l('U = ' + V(p.U))} gelegt. Alle Messwerte weichen von deiner Rechnung ab. Du vermutest: Ein Widerstand wurde beim Einbauen verwechselt. a) Welcher? b) Wie gross ist der falsche Widerstand wirklich? c) Warum weichen auch die anderen zwei Spannungen ab?`,
  asks: (p) => [
    W('a) falsch ist', p.o[0], `R${p.k + 1}`, [...[0, 1, 2].filter((i) => i !== p.k).map((i): [string, string] => [`R${i + 1}`, `Rechne U${i + 1} : I mit den Messwerten. Es gibt ${kO(p.R[i])}, also genau den richtigen Wert.`]), ['keiner, die Quelle', `Addiere die drei gemessenen Spannungen: Es gibt ${V(p.U)}. Die Quelle stimmt.`]]),
    { k: 'b) wirklicher Wert', unit: 'kΩ', v: p.x, tol: 0.03 },
    W('c) Grund', p.o[1], 'Der Strom hat sich geändert', [['Die Quelle gibt weniger Spannung', 'Die Summe der gemessenen Spannungen ist gleich U.'], ['Die Messgeräte sind ungenau', 'Alle Abweichungen passen genau zu einem einzigen falschen Widerstand.']]),
  ],
  fehler: (p) => { const x = al2(p); return [
    { ask: 1, v: p.R[p.k], msg: 'Das ist der Wert, der eingebaut sein sollte. Rechne mit den Messwerten: U : I.' },
    { ask: 1, v: x.ui[p.k] / x.soll, msg: 'Du hast den gerechneten Strom genommen. Nimm Spannung und Strom aus der Spalte «gemessen».' },
    { ask: 1, v: p.U / x.ist, msg: 'Das ist der ganze Ersatzwiderstand. Gefragt ist nur der falsche Widerstand.' },
  ]; },
  tipps: () => ['Der Strom ist überall gleich. Jeden Widerstand kannst du aus den Messwerten nachrechnen.', 'Rechne dreimal: gemessene Spannung durch gemessenen Strom. V : mA = kΩ.', 'Zwei Resultate passen zum Schaltplan, eines nicht.'],
  loesung: (p) => { const x = al2(p); return [
    `Formel ohne Zahlen: ${eq('R1 = U1 : I')}`,
    ...[0, 1, 2].map((i) => `${eq(`R${i + 1} = ${l(V(x.ui[i], 2))} : ${m(mA(x.ist, 2))} = ${kO(x.ui[i] / x.ist)}`)}${i === p.k ? ` statt ${kO(p.R[i])}. Hier liegt der Fehler.` : '. Stimmt.'}`),
    `c) Mit dem falschen Widerstand ist der Strom ${x.ist > x.soll ? 'grösser' : 'kleiner'}. Darum ändern sich alle Teilspannungen. Die Summe bleibt ${V(p.U)}.`,
  ]; },
  loesungsbild: (p) => tab2(p, true),
});

// ---------- al3: Zweistufensteuerung ----------
export type Al3 = { U: number; R1: number; R2: number; o: number[][] };
export const al3 = (p: Pick<Al3, 'U' | 'R1' | 'R2'>) => { const R = p.R1 + p.R2, I1 = p.U / R, I2 = (2 * p.U) / R; return { R, I1, I2, P1: p.U * I1, P2: 2 * p.U * I2 }; };
const b3 = (p: Al3, stufe: 1 | 2, I?: string, Uges?: string) => zweistufen({ U: V(p.U), R1: `${fmt(p.R1)} Ω`, R2: `${fmt(p.R2)} Ω`, stufe, I, Uges });
const AL3: Task = task({
  id: 'al3', karte: 'gleich', stufe: 2, familie: 'waswaere', title: 'Zwei Stufen mit zwei Quellen', src: `${AL}57 (Bild mit zwei Quellen; Umschalter und Werte eigen)`,
  gen: () => { const [U, R1, R2] = pick([[12, 4, 2], [12, 5, 3], [6, 3, 1], [12, 10, 6], [24, 8, 4], [6, 2, 1]]); return { U, R1, R2, o: ord(4) }; },
  draw: (p) => b3(p, 1),
  text: (p) => `Eine Wärmeplatte hat zwei Heizwiderstände in Reihe. Zwei gleiche Batterien zu je ${l(V(p.U))} versorgen sie. Der Umschalter S wählt die Stufe. Im Bild steht er auf Stufe 1. a) Welcher Strom fliesst in Stufe 1? b) Welcher Strom fliesst in Stufe 2? c) Welche Leistung hat die Platte in Stufe 2? d) Wie viel Mal so gross ist die Leistung in Stufe 2 gegenüber Stufe 1?`,
  asks: (p) => { const x = al3(p); return [
    { k: 'a) I Stufe 1', unit: 'A', v: x.I1, d: 2 }, { k: 'b) I Stufe 2', unit: 'A', v: x.I2, d: 2 }, { k: 'c) P Stufe 2', unit: 'W', v: x.P2 },
    W('d) Leistung', p.o[0], '4-mal so gross', [['2-mal so gross', 'Spannung und Strom verdoppeln sich beide: 2 · 2.'], ['gleich gross', 'In Stufe 2 liegt die doppelte Spannung an denselben Widerständen.'], ['8-mal so gross', 'P = U · I. Nur zwei Grössen verdoppeln sich, also 2 · 2.']]),
  ]; },
  fehler: (p) => { const x = al3(p); return [
    { ask: 0, v: x.I2, msg: 'In Stufe 1 ist nur G1 im Kreis. Verfolge den Weg von G1 über den Umschalter.' }, { ask: 0, v: p.U / p.R1, msg: 'Der Strom fliesst durch R1 und R2.' },
    { ask: 1, v: x.I1, msg: 'In Stufe 2 liegen G1 und G2 in Reihe. Ihre Spannungen addieren sich.' },
    { ask: 2, v: x.P1, msg: 'Das ist die Leistung in Stufe 1.' }, { ask: 2, v: p.U * x.I2, msg: 'Die Gesamtspannung in Stufe 2 ist U_G1 + U_G2.' },
  ]; },
  tipps: () => ['Zeichne für jede Stufe den Stromweg farbig nach. Welche Quellen liegen darin?', 'Quellen in Reihe mit gleicher Richtung: Spannungen addieren.', 'I = U : (R1 + R2), P = U · I. Immer mit der Spannung, die in dieser Stufe wirkt.'],
  loesung: (p) => { const x = al3(p); return [
    `Formel ohne Zahlen: ${eq('I = U : (R1 + R2)')}, ${eq('P = U · I')}`,
    `a) Nur G1: ${eq(`${m('I')} = ${V(p.U)} : ${fmt(x.R)} Ω = ${m(fmt(x.I1, 2) + ' A')}`)}`,
    `b) G1 und G2: ${eq(`${l('U')} = 2 · ${V(p.U)} = ${l(V(2 * p.U))}`)}, ${eq(`${m('I')} = ${V(2 * p.U)} : ${fmt(x.R)} Ω = ${m(fmt(x.I2, 2) + ' A')}`)}`,
    `c) ${eq(`P = ${V(2 * p.U)} · ${fmt(x.I2, 2)} A = ${fmt(x.P2)} W`)}`,
    `d) Stufe 1: ${eq(`${V(p.U)} · ${fmt(x.I1, 2)} A = ${fmt(x.P1)} W`)}. Doppelte Spannung, doppelter Strom, 4-fache Leistung.`,
  ]; },
  loesungsbild: (p) => b3(p, 2, `I = ${fmt(al3(p).I2, 2)} A`, V(2 * p.U)),
});

// ---------- al4: Potentiometer als einstellbarer Widerstand ----------
export type Al4 = { U: number; R1: number; R2: number; I: number; o: number[][] };
/** Ströme in mA, x = Stellung 0…1 für den Strom I. */
export const al4 = (p: Pick<Al4, 'U' | 'R1' | 'R2' | 'I'>) => { const Rg = p.U / p.I, rest = Rg - p.R1; return { min: p.U / (p.R1 + p.R2), max: p.U / p.R1, Rg, rest, x: 1 - rest / p.R2 }; };
const AL4: Task = task({
  id: 'al4', karte: 'vorwid', stufe: 3, familie: 'umgekehrt', title: 'Potentiometer als einstellbarer Widerstand', src: `${AL}65 (Schaltung und Formel, Werte eigen)`,
  gen: () => { const [U, R1, R2, I] = pick([[12, 1, 5, 4], [24, 2, 10, 4], [24, 1, 5, 6], [10, 1, 4, 4], [9, 1, 2, 4], [12, 1, 10, 3]]); return { U, R1, R2, I, o: ord(3) }; },
  draw: (p) => stellwiderstand({ U: V(p.U), R1: kO(p.R1), R2: kO(p.R2), x: 0.5, xt: 'Stellung X' }),
  text: (p) => `Mit dem Potentiometer R2 = ${kO(p.R2)} stellst du einen Prüfstrom ein. R1 = ${kO(p.R1)} ist fest, ${l('U = ' + V(p.U))}. Der Schleifer ist mit dem unteren Ende verbunden: Der graue Teil unter ihm ist überbrückt. X zählt von unten (0 %) nach oben (100 %). a) Strom bei X = 0 %? b) Strom bei X = 100 %? c) Auf welche Stellung X musst du drehen, damit ${m('I = ' + mA(p.I))} fliessen? d) Wozu braucht es R1?`,
  asks: (p) => { const x = al4(p); return [
    { k: 'a) I bei 0 %', unit: 'mA', v: x.min, d: 2 }, { k: 'b) I bei 100 %', unit: 'mA', v: x.max, d: 2 }, { k: 'c) X', unit: '%', v: 100 * x.x, d: 1, tol: 0.02 },
    W('d) R1', p.o[0], 'Er begrenzt den Strom bei 100 %', [['Er begrenzt den Strom bei 0 %', 'Bei 0 % wirkt das ganze Potentiometer. Dort ist der Strom schon klein.'], ['Er macht den Strom überall gleich', 'Der Strom ändert sich trotzdem mit X. R1 setzt nur die obere Grenze.']]),
  ]; },
  fehler: (p) => { const x = al4(p); return [
    { ask: 0, v: x.max, msg: 'Bei 0 % ist nichts überbrückt. R1 und das ganze R2 liegen in Reihe.' }, { ask: 1, v: x.min, msg: 'Bei 100 % ist R2 ganz überbrückt. Es bleibt nur R1.' },
    { ask: 2, v: (100 * x.rest) / p.R2, msg: 'Das ist der Teil, der noch wirkt (oben). X ist der überbrückte Teil darunter: 100 % minus diesen Wert.' },
    { ask: 2, v: 100 * (1 - x.Rg / p.R2), msg: 'Vom nötigen Gesamtwiderstand zuerst R1 abziehen.' },
  ]; },
  tipps: () => ['Wirksam ist nur der Teil von R2 oberhalb des Schleifers.', 'Wirksamer Teil: R2 · (1 − X). Er liegt in Reihe mit R1.', 'c) Zuerst R = U : I, dann R1 abziehen. Der Rest geteilt durch R2 ist 1 − X.'],
  loesung: (p) => { const x = al4(p); return [
    `Formel ohne Zahlen: ${eq('R = R1 + R2 · (1 − X)')}, ${eq('I = U : R')}`,
    `a) ${eq(`${m('I')} = ${V(p.U)} : (${fmt(p.R1)} + ${fmt(p.R2)}) kΩ = ${m(mA(x.min, 2))}`)}`,
    `b) ${eq(`${m('I')} = ${V(p.U)} : ${kO(p.R1)} = ${m(mA(x.max, 2))}`)}`,
    `c) ${eq(`R = ${V(p.U)} : ${mA(p.I)} = ${kO(x.Rg)}`)}. Von R2 müssen wirken: ${eq(`${r(`${kO(x.Rg)} − ${kO(p.R1)} = ${kO(x.rest)}`)}`)}`,
    `${eq(`1 − X = ${kO(x.rest)} : ${kO(p.R2)} = ${fmt(x.rest / p.R2, 3)}`)}, also ${eq(`X = ${fmt(100 * x.x, 1)} %`)}`,
    `d) Ohne R1 wäre bei 100 % kein Widerstand mehr im Kreis. Es gäbe einen Kurzschluss.`,
  ]; },
  loesungsbild: (p) => { const x = al4(p); return stellwiderstand({ U: V(p.U), R1: kO(p.R1), R2: kO(p.R2), x: x.x, xt: `X = ${fmt(100 * x.x, 1)} %`, rest: `wirkt: ${kO(x.rest)}`, I: `I = ${mA(p.I)}` }); },
});

export const AUFGABEN_LEHRGANG: Task[] = sauber([AL1, AL2, AL3, AL4]);
export { tab2, b3 };
