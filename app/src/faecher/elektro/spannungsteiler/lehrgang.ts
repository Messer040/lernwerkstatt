// Aufgaben al14–al19 nach dem Automatiker-Lehrgang (Swissmem) S. 65–66, 23.12.2026: Potentiometer-Kennlinien,
// Messgerät als Last, PTC/NTC im Teiler, Varistor. Musterkennlinien sind eigene, gerundete Werte.
// Nachgerechnet in tests/elektro-lehrgang-buch.test.ts.
import { task, type Task } from '../../../core/types';
import { eq, f, l, m, r } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { versuchsTabelle } from '../grundgroessen/bilder';
import { ntcKennlinie, ntcR, potiKennlinien, potiLast, potiU, vdrI, vdrKennlinie, vdrSchutz, zweiTeiler } from './lehrgang-bilder';

const AL = 'nach Automatiker-Lehrgang S. ';
export const V = (x: number, d?: number) => `${fmt(x, d)} V`;
export const mA = (x: number, d?: number) => `${fmt(x, d)} mA`;
export const kO = (x: number) => `${fmt(x)} kΩ`;

// ---------- al14: drei Kennlinien ----------
export type Al14 = { x: number; o: number[][] };
export const LASTEN = [Infinity, 1, 0.2];
const AL14: Task = task({
  id: 'al14', karte: 'poti', stufe: 2, familie: 'bild', title: 'Drei Kennlinien eines Potentiometers', src: `${AL}65 (12 V, 1 kΩ; Kennlinien eigen gerechnet)`,
  gen: erst<Al14>({ x: 50, o: ord(3, 3) }, () => ({ x: pick([30, 40, 50, 60, 70, 80]), o: ord(3, 3) })),
  draw: () => potiKennlinien(12, LASTEN),
  text: (p) => `Ein Potentiometer mit R = 1 kΩ liegt an ${l('U = 12 V')}. Du drehst es langsam von 0 % bis 100 % und misst die Spannung am Schleifer. Das machst du dreimal: ohne Last, mit RL = 1 kΩ und mit RL = 0,2 kΩ. a) Welche Kennlinie gehört zur Messung ohne Last? b) Welche gehört zu RL = 0,2 kΩ? c) Lies auf Kennlinie 2 die Spannung bei X = ${p.x} % ab. d) Wie viel Volt weniger sind es als ohne Last?`,
  asks: (p) => { const a = potiU(12, p.x / 100), b = potiU(12, p.x / 100, 1); return [
    W('a) ohne Last', p.o[0], 'Kennlinie 1', [['Kennlinie 2', 'Ohne Last ist es eine Gerade: halbe Stellung, halbe Spannung.'], ['Kennlinie 3', 'Kennlinie 3 hängt am stärksten durch. Dort zieht die Last am meisten Strom.']]),
    W('b) RL = 0,2 kΩ', p.o[1], 'Kennlinie 3', [['Kennlinie 1', 'Eine Gerade gibt es nur ohne Last.'], ['Kennlinie 2', '0,2 kΩ ist die kleinere der zwei Lasten. Sie zieht die Spannung stärker herunter.']]),
    { k: 'c) U2', unit: 'V', v: b, d: 1, tol: 0.04 }, { k: 'd) Unterschied', unit: 'V', v: a - b, d: 1, tol: 0.15 },
  ]; },
  fehler: (p) => { const a = potiU(12, p.x / 100), b = potiU(12, p.x / 100, 1), c = potiU(12, p.x / 100, 0.2); return [
    { ask: 2, v: a, msg: 'Das ist der Wert auf Kennlinie 1 (ohne Last).' }, { ask: 2, v: c, msg: 'Das ist der Wert auf Kennlinie 3.' }, { ask: 3, v: b, msg: 'Das ist die Spannung selbst. Gefragt ist der Abstand zu Kennlinie 1.' }, { ask: 3, v: a - c, msg: 'Das ist der Abstand zu Kennlinie 3. Gefragt ist Kennlinie 2.' },
  ]; },
  tipps: () => ['Ohne Last ist die Spannung genau proportional zur Stellung.', 'Je kleiner RL, desto mehr Strom zieht die Last und desto tiefer sinkt die Spannung.', 'c) Von X senkrecht hinauf bis zur Kurve 2, dann waagrecht nach links. d) Ohne Last: U2 = U · X.'],
  loesung: (p) => { const x = p.x / 100, a = potiU(12, x), b = potiU(12, x, 1), par = x / (1 + x); return [
    `Formel ohne Zahlen: ${eq('U2 = U · X')} (ohne Last), ${eq('U2 = U · R2L : (R1 + R2L)')} (mit Last)`,
    'a) Kennlinie 1 ist eine Gerade: ohne Last. b) Kennlinie 3 hängt am stärksten durch: kleinste Last, 0,2 kΩ.',
    `c) Abgelesen etwa ${l(V(b, 1))}. Rechnung: R2 = ${fmt(x)} kΩ, ${eq(`R2L = ${fmt(x)} · 1 : ${fmt(1 + x)} = ${fmt(par, 3)} kΩ`)}, ${eq(`${l('U2')} = 12 V · ${fmt(par, 3)} : ${fmt(1 - x + par, 3)} = ${l(V(b, 1))}`)}`,
    `d) Ohne Last: ${eq(`12 V · ${fmt(x)} = ${V(a, 1)}`)}. Unterschied: ${eq(`${V(a, 1)} − ${V(b, 1)} = ${V(a - b, 1)}`)}`,
  ]; },
  loesungsbild: (p) => potiKennlinien(12, LASTEN, { namen: ['ohne Last', '1 kΩ', '0,2 kΩ'], punkte: [{ x: p.x, y: potiU(12, p.x / 100, 1), lot: true }, { x: p.x, y: potiU(12, p.x / 100) }] }),
});

// ---------- al15: das Messgerät belastet ----------
export type Al15 = { U: number; R: number; x: number; Um: number; o: number[][] };
/** Ströme in mA: I oben, I2 unten, IV durch das Messgerät. */
export const al15 = (p: Pick<Al15, 'U' | 'R' | 'x' | 'Um'>) => { const R2 = p.R * p.x, R1 = p.R - R2, I = (p.U - p.Um) / R1, I2 = p.Um / R2; return { R1, R2, leer: p.U * p.x, I, I2, IV: I - I2, Ri: p.Um / (I - I2) }; };
const AL15: Task = task({
  id: 'al15', karte: 'belastet', stufe: 3, familie: 'umgekehrt', title: 'Das Messgerät verfälscht die Spannung', src: `${AL}65, Aufgabe 12 (Messwert 5,6 V bei halber Stellung beim ersten Aufruf; Frage eigen)`,
  gen: erst<Al15>({ U: 12, R: 1, x: 0.5, Um: 5.6, o: ord(3) }, () => { const [U, R, x, Um] = pick([[10, 10, 0.5, 4], [12, 2, 0.25, 2.4], [24, 4, 0.75, 16], [10, 20, 0.5, 4], [12, 10, 0.5, 5], [24, 10, 0.5, 10]]); return { U, R, x, Um, o: ord(3) }; }),
  draw: (p) => potiLast({ U: V(p.U), R: kO(p.R), x: p.x, last: 'V', U2: V(p.Um) }),
  text: (p) => `Ein Potentiometer mit R = ${kO(p.R)} liegt an ${l('U = ' + V(p.U))} und steht auf X = ${fmt(100 * p.x)} %. Ein altes Zeigermessgerät P1 zeigt am Schleifer ${l(V(p.Um))}. Das ist weniger als gerechnet. Die Quelle und das Potentiometer sind in Ordnung. a) Welche Spannung hast du ohne Messgerät erwartet? b) Welcher Strom fliesst durch den oberen Teil des Potentiometers? c) Welcher Strom fliesst durch das Messgerät? d) Wie gross ist der Innenwiderstand des Messgeräts? e) Was hilft?`,
  asks: (p) => { const x = al15(p); return [
    { k: 'a) erwartet', unit: 'V', v: x.leer, d: 2 }, { k: 'b) I oben', unit: 'mA', v: x.I, d: 2 }, { k: 'c) I Messgerät', unit: 'mA', v: x.IV, d: 2, tol: 0.03 }, { k: 'd) R_i', unit: 'kΩ', v: x.Ri, d: 1, tol: 0.03 },
    W('e) Abhilfe', p.o[0], 'Messgerät mit grösserem Innenwiderstand', [['Messgerät mit kleinerem Innenwiderstand', 'Dann zieht das Gerät noch mehr Strom. Der Fehler wird grösser.'], ['Potentiometer mit grösserem Widerstand', 'Dann ist der Strom im Teiler kleiner. Das Gerät stört noch stärker.']]),
  ]; },
  fehler: (p) => { const x = al15(p); return [
    { ask: 0, v: p.Um, msg: 'Das ist der Messwert. Ohne Messgerät gilt U2 = U · X.' },
    { ask: 1, v: p.U / p.R, msg: 'So viel fliesst nur ohne Messgerät. Rechne mit der Spannung am oberen Teil: U − Messwert.' }, { ask: 1, v: x.I2, msg: 'Das ist der Strom durch den unteren Teil. Oben liegt die Spannung U − Messwert.' },
    { ask: 2, v: x.I2, msg: 'Das ist der Strom durch den unteren Teil. Der Rest vom oberen Strom geht durch das Gerät.' }, { ask: 2, v: x.I, msg: 'Am Schleifer verzweigt sich dieser Strom. Ein Teil fliesst durch den unteren Teil.' },
    { ask: 3, v: x.R2, msg: 'Das ist der untere Teil des Potentiometers.' }, { ask: 3, v: p.Um / x.I, msg: 'Das ist unterer Teil und Messgerät parallel. Nimm nur den Strom durch das Gerät.' },
  ]; },
  tipps: () => ['Das Messgerät ist eine Last: Es liegt parallel zum unteren Teil.', 'Oben liegt U − Messwert, unten liegt der Messwert. V : kΩ = mA.', 'I Messgerät = I oben − I unten. R_i = Messwert : I Messgerät.'],
  loesung: (p) => { const x = al15(p); return [
    `Formel ohne Zahlen: ${eq('I = (U − U2) : R1')}, ${eq('I2 = U2 : R2')}, ${eq('R_i = U2 : (I − I2)')}`,
    `a) ${eq(`${V(p.U)} · ${fmt(p.x)} = ${l(V(x.leer, 2))}`)}`,
    `b) Oberer Teil ${kO(x.R1)}: ${eq(`${m('I')} = (${fmt(p.U)} − ${fmt(p.Um)}) V : ${kO(x.R1)} = ${m(mA(x.I, 2))}`)}`,
    `c) Unterer Teil ${kO(x.R2)}: ${eq(`I2 = ${V(p.Um)} : ${kO(x.R2)} = ${mA(x.I2, 2)}`)}. Messgerät: ${eq(`${mA(x.I, 2)} − ${mA(x.I2, 2)} = ${f(mA(x.IV, 2))}`)}`,
    `d) ${eq(`R_i = ${V(p.Um)} : ${mA(x.IV, 2)} = ${kO(x.Ri)}`)}`,
    'e) Ein Digitalmultimeter hat etwa 10 MΩ. Es zieht fast keinen Strom und stört kaum.',
  ]; },
  loesungsbild: (p) => { const x = al15(p); return potiLast({ U: V(p.U), R: kO(p.R), x: p.x, last: 'V', U2: V(p.Um), oben: kO(x.R1), unten: kO(x.R2), I: `I = ${mA(x.I, 2)}`, IL: mA(x.IV, 2), I2: mA(x.I2, 2) }); },
});

// ---------- al16: Wertetabelle mit Last ----------
export type Al16 = { U: number; R: number; RL: number; o: number[][] };
export const XS = [0.25, 0.5, 0.75];
export const al16 = (p: Pick<Al16, 'U' | 'R' | 'RL'>) => XS.map((x) => { const R2 = p.R * x, R1 = p.R - R2, R2L = (R2 * p.RL) / (R2 + p.RL); return { R1, R2, R2L, leer: p.U * x, U: (p.U * R2L) / (R1 + R2L) }; });
export const tab16 = (p: Al16, n = 0) => { const x = al16(p); return versuchsTabelle(['X', 'ohne Last', 'mit Last'], [['0 %', '0 V', '0 V'], ...x.map((q, i) => [`${100 * XS[i]} %`, V(q.leer, 1), i < n ? V(q.U, 2) : '?']), ['100 %', V(p.U), V(p.U)]], 'Spannung am Schleifer mit und ohne Last'); };
const AL16: Task = task({
  id: 'al16', karte: 'belastet', stufe: 2, familie: 'rechnen', title: 'Wertetabelle mit Last', src: `${AL}65 (Buchwerte beim ersten Aufruf, Zeile mit Last eigen gerechnet)`,
  gen: erst<Al16>({ U: 12, R: 1, RL: 1, o: ord(3) }, () => { const [U, R, RL] = pick([[12, 1, 0.5], [24, 2, 2], [10, 10, 5], [12, 4, 2], [24, 1, 0.5], [10, 1, 1]]); return { U, R, RL, o: ord(3) }; }),
  draw: (p) => tab16(p),
  text: (p) => `Ein Potentiometer mit R = ${kO(p.R)} liegt an ${l('U = ' + V(p.U))}. Am Schleifer hängt eine Last RL = ${kO(p.RL)}. Skizziere die Ersatzschaltung: oberer Teil R1, unterer Teil R2, RL parallel zu R2. Berechne die Spannung mit Last bei a) 25 %, b) 50 % und c) 75 %. d) Bei welcher dieser Stellungen ist die Abweichung zur Tabelle ohne Last am grössten?`,
  asks: (p) => { const x = al16(p); return [
    ...x.map((q, i) => ({ k: `${'abc'[i]}) ${100 * XS[i]} %`, unit: 'V', v: q.U, d: 2 })),
    W('d) Abweichung', p.o[0], 'bei 75 %', [['bei 50 %', 'Rechne die Abweichung in Volt aus. Bei 75 % ist sie noch grösser.'], ['bei 25 %', 'Bei kleinem R2 stört die Last wenig: Fast der ganze Strom fliesst weiter durch R2.']]),
  ]; },
  fehler: (p) => al16(p).flatMap((q, i) => [
    { ask: i, v: q.leer, msg: 'Das ist die Spannung ohne Last. RL liegt parallel zu R2.' }, { ask: i, v: (p.U * p.RL) / (q.R1 + p.RL), msg: 'Du hast R2 vergessen. Der untere Teil liegt parallel zu RL.' }, { ask: i, v: (p.U * q.R2L) / (p.R + q.R2L), msg: 'Oben liegt nur noch der Teil R1 = R · (1 − X), nicht das ganze Potentiometer.' },
  ]),
  tipps: () => ['Teile das Potentiometer auf: R2 = R · X unten, R1 = R · (1 − X) oben.', 'R2L = R2 · RL : (R2 + RL).', 'U2 = U · R2L : (R1 + R2L). Das machst du für jede Stellung neu.'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('R2L = R2 · RL : (R2 + RL)')}, ${eq('U2 = U · R2L : (R1 + R2L)')}`,
    ...al16(p).map((q, i) => `${'abc'[i]}) R2 = ${kO(q.R2)}, R1 = ${kO(q.R1)}, R2L = ${fmt(q.R2L, 3)} kΩ: ${eq(`${l('U2')} = ${V(p.U)} · ${fmt(q.R2L, 3)} : ${fmt(q.R1 + q.R2L, 3)} = ${l(V(q.U, 2))}`)}`),
    `d) Abweichungen: ${al16(p).map((q, i) => `${100 * XS[i]} %: ${V(q.leer - q.U, 2)}`).join(', ')}. Am grössten bei 75 %. An den Enden (0 % und 100 %) gibt es keine Abweichung.`,
  ],
  loesungsbild: (p) => tab16(p, 3),
});

// ---------- al17: PTC und NTC im Teiler ----------
export type Al17 = { a: 'ptc' | 'ntc'; b: 'ptc' | 'ntc'; warm: boolean; o: number[][] };
/** Steigt die Spannung am Abgriff? */
export const al17 = (typ: 'ptc' | 'ntc', unten: boolean, warm: boolean) => ((typ === 'ptc') === warm) === unten;
const NAME = { ptc: 'PTC (Kaltleiter)', ntc: 'NTC (Heissleiter)' };
const AL17: Task = task({
  id: 'al17', karte: 'unbelastet', stufe: 2, familie: 'waswaere', title: 'Temperaturfühler oben oder unten?', src: `${AL}66 (PTC im Teiler; Fragen eigen)`,
  gen: () => { const a = pick(['ptc', 'ntc'] as const); return { a, b: pick([a, a === 'ptc' ? 'ntc' : 'ptc'] as const), warm: pick([true, true, false]), o: ord(3, 3, 3) } as Al17; },
  draw: (p) => zweiTeiler(p.a, p.b),
  text: (p) => `Zwei Spannungsteiler hängen an derselben festen Spannung. In Teiler A liegt ein ${NAME[p.a]} unten, in Teiler B ein ${NAME[p.b]} oben. Die Temperatur ${p.warm ? 'steigt' : 'sinkt'}. a) Was macht der Widerstand des Fühlers in Teiler A? b) Was macht die Spannung ${l('U_A')}? c) Was macht die Spannung ${l('U_B')}?`,
  asks: (p) => {
    const rA = (p.a === 'ptc') === p.warm, w = (hoch: boolean) => (hoch ? 'steigt' : 'sinkt');
    const frage = (k: string, i: number, hoch: boolean, grund: string) => W(k, p.o[i], w(hoch), [[w(!hoch), grund], ['bleibt gleich', 'Der Fühler ändert seinen Widerstand. Damit ändert sich auch die Aufteilung.']]);
    return [
      frage('a) R in A', 0, rA, p.a === 'ptc' ? 'PTC heisst: Temperatur und Widerstand gehen in die gleiche Richtung.' : 'NTC heisst: Temperatur und Widerstand gehen in die Gegenrichtung.'),
      frage('b) U_A', 1, al17(p.a, true, p.warm), 'Der Abgriff liegt am Fühler selbst. Grösserer Anteil am Widerstand, grössere Spannung.'),
      frage('c) U_B', 2, al17(p.b, false, p.warm), 'Der Abgriff liegt am festen R2, nicht am Fühler. Bekommt der Fühler mehr Spannung, bleibt für R2 weniger.'),
    ];
  },
  tipps: () => ['P wie positiv: wärmer, mehr Ohm. N wie negativ: wärmer, weniger Ohm.', 'Der grössere Widerstand bekommt die grössere Spannung. Die Summe bleibt fest.', 'Teiler B: Zuerst überlegen, ob die Spannung am Fühler steigt. R2 bekommt das Gegenteil.'],
  loesung: (p) => {
    const rA = (p.a === 'ptc') === p.warm, rB = (p.b === 'ptc') === p.warm, w = (h: boolean) => (h ? 'steigt' : 'sinkt'), g = p.warm ? 'wärmer' : 'kälter';
    return [
      `a) ${p.a.toUpperCase()} wird ${g}: Sein Widerstand <b>${w(rA)}</b>.`,
      `b) Der Abgriff liegt am Fühler. Sein Anteil ${w(rA)}, also <b>${w(rA)}</b> auch U_A.`,
      `c) Der ${p.b.toUpperCase()} liegt oben. Sein Widerstand ${w(rB)}, seine Spannung ${w(rB)} auch. Für R2 bleibt ${rB ? 'weniger' : 'mehr'}: U_B <b>${w(!rB)}</b>.`,
    ];
  },
  loesungsbild: (p) => { const z = (h: boolean) => (h ? '↑' : '↓'); return zweiTeiler(p.a, p.b, { ua: `U_A ${z(al17(p.a, true, p.warm))}`, ub: `U_B ${z(al17(p.b, false, p.warm))}` }); },
});

// ---------- al18: NTC mit Kennlinie ----------
export type Al18 = { U: number; R1: number; t: number; tz: number; o: number[][] };
export const al18 = (U: number, R1: number, t: number) => { const Rt = ntcR(t); return { Rt, U2: (U * Rt) / (R1 + Rt) }; };
const AL18: Task = task({
  id: 'al18', karte: 'unbelastet', stufe: 3, familie: 'kette', title: 'Von der Spannung zur Temperatur', src: `${AL}66 (Fühler im Teiler; Kennlinie und Werte eigen)`,
  gen: () => { const [U, R1, t, tz] = pick([[12, 4, 20, 60], [10, 4, 40, 80], [5, 2, 20, 60], [12, 8, 60, 20], [10, 2, 80, 40], [24, 4, 60, 20], [5, 4, 80, 20]]); return { U, R1, t, tz, o: ord(3) }; },
  draw: () => ntcKennlinie(),
  text: (p) => { const z = al18(p.U, p.R1, p.tz); return `Ein Temperaturfühler (NTC) misst die Temperatur in einem Ofen. Er liegt unten in einem Spannungsteiler an ${l('U = ' + V(p.U))}, oben liegt R1 = ${kO(p.R1)}. Am NTC misst man ${l('U2')}. Das Bild zeigt seine Kennlinie. Skizziere den Teiler. a) Wie gross ist der NTC bei ${p.t} °C? b) Welche Spannung U2 gibt das? c) Später zeigt das Messgerät ${l(V(z.U2, 2))}. Wie gross ist der NTC jetzt? d) Welche Temperatur hat der Ofen?`; },
  asks: (p) => { const x = al18(p.U, p.R1, p.t), z = al18(p.U, p.R1, p.tz); return [
    { k: 'a) R_NTC', unit: 'kΩ', v: x.Rt, d: 2, tol: 0.06 }, { k: 'b) U2', unit: 'V', v: x.U2, d: 2, tol: 0.05 }, { k: 'c) R_NTC', unit: 'kΩ', v: z.Rt, d: 2, tol: 0.03 }, { k: 'd) Temperatur', unit: '°C', v: p.tz, tol: 0.06 },
  ]; },
  fehler: (p) => { const x = al18(p.U, p.R1, p.t), z = al18(p.U, p.R1, p.tz); return [
    { ask: 1, v: p.U - x.U2, msg: 'Das ist die Spannung an R1. Der Abgriff liegt am NTC.' }, { ask: 1, v: (p.U * x.Rt) / p.R1, msg: 'Durch den ganzen Widerstand teilen: R1 + R_NTC.' },
    { ask: 2, v: (p.R1 * (p.U - z.U2)) / z.U2, msg: 'Verhältnis verdreht: R_NTC : R1 = U2 : U1.' }, { ask: 2, v: (p.R1 * z.U2) / p.U, msg: 'U2 : U gilt für R_NTC : (R1 + R_NTC). Rechne mit U1 = U − U2.' },
    { ask: 3, v: p.t, msg: 'Das war die erste Temperatur. Lies mit dem neuen Widerstand aus c) ab.' },
  ]; },
  tipps: () => ['a) Von der Temperatur senkrecht hinauf zur Kurve, dann nach links.', 'b) U2 = U · R_NTC : (R1 + R_NTC).', 'c) An R1 liegt U − U2. Damit den Strom rechnen, dann R_NTC = U2 : I. d) Auf der Kennlinie rückwärts ablesen.'],
  loesung: (p) => { const x = al18(p.U, p.R1, p.t), z = al18(p.U, p.R1, p.tz), I = (p.U - z.U2) / p.R1; return [
    `Formel ohne Zahlen: ${eq('U2 = U · R_NTC : (R1 + R_NTC)')}, ${eq('R_NTC = R1 · U2 : (U − U2)')}`,
    `a) Abgelesen bei ${p.t} °C: ${r(kO(x.Rt))}`,
    `b) ${eq(`${l('U2')} = ${V(p.U)} · ${fmt(x.Rt)} : (${fmt(p.R1)} + ${fmt(x.Rt)}) = ${l(V(x.U2, 2))}`)}`,
    `c) Strom durch R1: ${eq(`${m('I')} = (${fmt(p.U)} − ${fmt(z.U2, 2)}) V : ${kO(p.R1)} = ${m(mA(I, 2))}`)}, ${eq(`R_NTC = ${V(z.U2, 2)} : ${mA(I, 2)} = ${r(kO(z.Rt))}`)}`,
    `d) ${kO(z.Rt)} gehören auf der Kennlinie zu ${p.tz} °C.`,
  ]; },
  loesungsbild: (p) => ntcKennlinie([{ x: p.t, y: ntcR(p.t), n: 'a', lot: true }, { x: p.tz, y: ntcR(p.tz), n: 'd', lot: true }]),
});

// ---------- al19: Varistor ----------
const PKT = [{ x: 48, y: vdrI(48), n: 'P1', links: true }, { x: 60, y: vdrI(60), n: 'P2', links: true }];
const AL19: Task = task({
  id: 'al19', karte: 'belastet', stufe: 2, familie: 'bild', title: 'Varistor schützt vor Überspannung', src: `${AL}66 (VDR; Kennlinie und Anwendung eigen)`,
  gen: () => ({ o: ord(3, 3) }),
  draw: () => vdrKennlinie(PKT),
  text: () => 'Beim Ausschalten einer Magnetspule entsteht kurz eine hohe Spannung. Ein Varistor (VDR) soll den Schaltkontakt schützen. Das Bild zeigt seine Kennlinie. Im Punkt P1 fliessen 0,1 A bei 48 V. a) Wie gross ist sein Widerstand in P1? b) Lies P2 ab. Wie gross ist der Widerstand dort? c) Die Spannung steigt von P1 zu P2 um einen Viertel. Auf das Wievielfache steigt der Strom? d) Wie gehört der Varistor in die Schaltung? e) Was macht er bei der normalen Spannung von 24 V?',
  asks: (p) => [
    { k: 'a) R in P1', unit: 'Ω', v: 480 }, { k: 'b) R in P2', unit: 'Ω', v: 60, tol: 0.03 }, { k: 'c) Strom', unit: '-fach', v: 10, tol: 0.05 },
    W('d) Einbau', p.o[0], 'parallel zur Spule', [['in Reihe zur Spule', 'Bei 24 V hat der VDR sehr viele Ohm. In Reihe bekäme die Spule keinen Strom.'], ['in Reihe zur Quelle', 'Auch dort müsste der Spulenstrom durch den VDR. Bei 24 V sperrt er fast.']]),
    W('e) bei 24 V', p.o[1], 'Er lässt fast keinen Strom durch', [['Er lässt fast den ganzen Strom durch', 'Die Kennlinie liegt bei 24 V fast auf der Nulllinie.'], ['Er macht aus 24 V eine kleinere Spannung', 'Er liegt parallel. An ihm liegt einfach die gleiche Spannung.']]),
  ],
  fehler: () => [
    { ask: 0, v: 4.8, msg: '48 V durch 0,1 A: Teilen durch 0,1 macht den Wert 10-mal grösser.' }, { ask: 1, v: 480, msg: 'Der Widerstand ist nicht fest. Lies U und I in P2 neu ab.' }, { ask: 2, v: 1.25, msg: 'So viel steigt die Spannung. Vergleiche die Ströme: 1 A und 0,1 A.' }, { ask: 2, v: 8, msg: 'Um diesen Faktor sinkt der Widerstand. Gefragt ist der Strom.' },
  ],
  tipps: () => ['VDR heisst: Widerstand hängt von der Spannung ab. Steigt U, sinkt R.', 'In jedem Punkt gilt R = U : I mit den Werten dieses Punkts.', 'Ein Schutz soll im normalen Betrieb nicht stören und bei Überspannung den Strom übernehmen.'],
  loesung: () => [
    `Formel ohne Zahlen: ${eq('R = U : I')}`,
    `a) ${eq('R = 48 V : 0,1 A = 480 Ω')}`,
    `b) P2: 60 V und 1 A. ${eq('R = 60 V : 1 A = 60 Ω')}`,
    `c) ${eq('1 A : 0,1 A = 10')}. Der Widerstand sinkt auf einen Achtel, darum steigt der Strom viel stärker als die Spannung.`,
    'd) Parallel zur Spule. Die Spannungsspitze treibt dann ihren Strom durch den Varistor statt über den Schaltkontakt.',
    'e) Bei 24 V fliesst fast nichts. Der Varistor stört nicht.',
  ],
  loesungsbild: () => vdrSchutz(),
});

export const AUFGABEN_LEHRGANG: Task[] = sauber([AL14, AL15, AL16, AL17, AL18, AL19]);
export { PKT };

