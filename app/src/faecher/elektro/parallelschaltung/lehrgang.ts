// Aufgaben al5–al10 nach dem Automatiker-Lehrgang (Swissmem) S. 57–63, 23.12.2026: Messschaltung lesen, n gleiche
// Widerstände, Messprotokoll prüfen, Fehler im Messaufbau, Messgeräte selbst anschliessen. Eigene Situationen und Bilder.
// Nachgerechnet in tests/elektro-lehrgang-buch.test.ts.
import { task, type Klemme, type Leitung, type Probelauf, type Task } from '../../../core/types';
import { netze } from '../../../core/schaltplan';
import { eq, f, l, m, r } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { anzahlDiagramm, bausatz, falscherAufbau, messParallel, protokoll } from './lehrgang-bilder';

const AL = 'nach Automatiker-Lehrgang S. ';
export const V = (x: number, d?: number) => `${fmt(x, d)} V`;
export const mA = (x: number, d?: number) => `${fmt(x, d)} mA`;
export const kO = (x: number) => `${fmt(x)} kΩ`;
/** Ersatzwiderstand beliebig vieler paralleler Widerstände. */
export const par = (...R: number[]) => 1 / R.reduce((s, x) => s + 1 / x, 0);

// ---------- al5: Strommesser an drei Stellen ----------
export type Al5 = { U: number; R: [number, number, number]; o: number[][] };
export const al5 = (p: Pick<Al5, 'U' | 'R'>) => { const i = p.R.map((x) => p.U / x); return { i, p1: i[0] + i[1] + i[2], p2: i[1] + i[2], p3: i[2] }; };
const AL5: Task = task({
  id: 'al5', karte: 'strom', stufe: 2, familie: 'bild', title: 'Drei Strommesser an drei Stellen', src: `${AL}58 (R1 und R2 beim ersten Aufruf, R3 und Messstellen eigen)`,
  gen: erst<Al5>({ U: 24, R: [2.2, 4.7, 10], o: ord(3) }, () => { const [U, ...R] = pick<[number, number, number, number]>([[12, 1, 2.2, 4.7], [24, 4.7, 3.3, 10], [12, 2.2, 1.5, 6.8], [24, 6.8, 2.2, 3.3], [12, 3.3, 1, 2.2]]); return { U, R, o: ord(3) }; }),
  draw: (p) => messParallel({ R: p.R.map(kO), a: [undefined, undefined, undefined, V(p.U)] }),
  text: (p) => `Drei Widerstände liegen parallel. Der Spannungsmesser P4 zeigt ${l(V(p.U))}. Die drei Strommesser sitzen an verschiedenen Stellen. Was zeigen a) P1, b) P2 und c) P3 an? d) Jetzt wird R1 ausgebaut. Welche Anzeige ändert sich?`,
  asks: (p) => { const x = al5(p); return [
    { k: 'a) P1', unit: 'mA', v: x.p1, d: 1 }, { k: 'b) P2', unit: 'mA', v: x.p2, d: 1 }, { k: 'c) P3', unit: 'mA', v: x.p3, d: 2 },
    W('d) ohne R1', p.o[0], 'nur P1', [['P1 und P2', 'P2 liegt nach dem Abzweig zu R1. Der Strom von R1 ging nie durch P2.'], ['P1, P2 und P3', 'R2 und R3 liegen weiter an der vollen Spannung. Ihre Ströme bleiben gleich.']]),
  ]; },
  fehler: (p) => { const x = al5(p); return [
    { ask: 0, v: x.i[0], msg: 'P1 sitzt vor dem ersten Abzweig. Durch ihn fliessen alle drei Teilströme.' }, { ask: 0, v: p.U / (p.R[0] + p.R[1] + p.R[2]), msg: 'Die Widerstände liegen parallel, nicht in Reihe. Addiere die Teilströme.' },
    { ask: 1, v: x.i[1], msg: 'P2 sitzt nicht im Zweig von R2, sondern in der Sammelleitung davor. Was fliesst nach P2 weiter?' }, { ask: 1, v: x.p1, msg: 'Der Strom für R1 ist vor P2 schon abgezweigt.' }, { ask: 1, v: x.i[0] + x.i[1], msg: 'R1 zweigt vor P2 ab. Nach P2 kommen R2 und R3.' },
    { ask: 2, v: x.p2, msg: 'P3 sitzt im Zweig von R3. Der Strom von R2 ist vorher abgezweigt.' },
  ]; },
  tipps: () => ['Stelle dir vor, du bist der Strom und gehst durch das Messgerät. Welche Widerstände kannst du danach noch erreichen?', 'Rechne zuerst jeden Teilstrom: I1 = U : R1. V : kΩ = mA.', 'P1 = I1 + I2 + I3, P2 = I2 + I3, P3 = I3.'],
  loesung: (p) => { const x = al5(p); return [
    `Formel ohne Zahlen: ${eq('I1 = U : R1')}, ${eq('I = I1 + I2 + I3')}`,
    x.i.map((i, k) => eq(`${f(`I${k + 1}`)} = ${V(p.U)} : ${kO(p.R[k])} = ${f(mA(i, 2))}`)).join(' · '),
    `a) Durch P1 fliesst alles: ${eq(`${m('I')} = ${x.i.map((i) => fmt(i, 2)).join(' + ')} = ${m(mA(x.p1, 1))}`)}`,
    `b) Nach P2 kommen noch R2 und R3: ${eq(`${fmt(x.i[1], 2)} + ${fmt(x.i[2], 2)} = ${f(mA(x.p2, 1))}`)}`,
    `c) P3 sitzt im Zweig von R3: ${eq(f(mA(x.p3, 2)))}`,
    'd) Ohne R1 fehlt nur I1. Er floss nur durch P1. R2 und R3 behalten ihre Spannung und damit ihren Strom.',
  ]; },
  loesungsbild: (p) => { const x = al5(p); return messParallel({ R: p.R.map(kO), a: [mA(x.p1, 1), mA(x.p2, 1), mA(x.p3, 1), V(p.U)] }); },
});

// ---------- al6: n gleiche Widerstände im Diagramm ----------
export type Al6 = { R1: number; n: number; o: number[][] };
const U6 = 12;
export const al6 = (R1: number, n: number, U = U6) => ({ R: R1 / n, I: (n * U) / R1 });
const AL6: Task = task({
  id: 'al6', karte: 'gleich', stufe: 2, familie: 'bild', title: 'Diagramm: immer mehr gleiche Widerstände', src: `${AL}60–61 (Messreihe mit gleichen Widerständen, Buchwerte beim ersten Aufruf)`,
  gen: erst<Al6>({ R1: 10, n: 5, o: ord(2, 3) }, () => { const [R1, n] = pick([[6, 4], [6, 3], [6, 5], [12, 4], [12, 5], [10, 4], [9, 3], [9, 6]]); return { R1, n, o: ord(2, 3) }; }),
  draw: (p) => anzahlDiagramm(p.R1, U6),
  text: (p) => `An ${l(`U = ${U6} V`)} schaltest du nacheinander 1, 2, 3 … gleiche Widerstände zu je ${kO(p.R1)} parallel. Du misst jedes Mal den Gesamtstrom in mA und rechnest den Ersatzwiderstand in kΩ. Beide Messreihen stehen im Diagramm. a) Welche Kurve zeigt den Ersatzwiderstand? b) Wie viele Widerstände brauchst du für ${r(`R = ${kO(p.R1 / p.n)}`)}? c) Welcher Gesamtstrom fliesst dann? d) Du schaltest immer noch einen dazu. Was macht R?`,
  asks: (p) => [
    W('a) Ersatzwiderstand', p.o[0], 'Kurve A', [['Kurve B', 'Kurve B steigt. Mit jedem Zweig kommt ein Weg dazu. Der Strom steigt, der Widerstand sinkt.']]),
    { k: 'b) Anzahl n', unit: 'Stück', v: p.n, exakt: true }, { k: 'c) I', unit: 'mA', v: al6(p.R1, p.n).I, d: 2 },
    W('d) R', p.o[1], 'R sinkt jedes Mal weniger', [['R sinkt jedes Mal gleich viel', 'Schau die Abstände der Punkte an: Von 1 zu 2 ist der Schritt gross, von 5 zu 6 klein.'], ['R sinkt irgendwann auf null', 'R = R1 : n wird immer kleiner, aber nie null.']]),
  ],
  fehler: (p) => [
    { ask: 1, v: p.R1 * (p.R1 / p.n), msg: 'Teilen, nicht malnehmen: n = R1 : R.' },
    { ask: 2, v: U6 / p.R1, msg: 'Das ist der Strom durch einen einzigen Widerstand. Es sind mehrere.' }, { ask: 2, v: U6 / (p.R1 * p.n), msg: 'So wären sie in Reihe. Parallel ist R kleiner und der Strom grösser.' },
  ],
  tipps: () => ['Mehr Zweige heisst mehr Wege für den Strom. Was steigt, was sinkt?', 'n gleiche Widerstände parallel: R = R1 : n.', 'n = R1 : R. Der Strom ist n-mal der Strom durch einen Widerstand.'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('R = R1 : n')}, ${eq('I = n · U : R1')}`,
    'a) Der Ersatzwiderstand sinkt mit jedem Zweig: Kurve A. Kurve B ist der Strom.',
    `b) ${eq(`n = R1 : R = ${kO(p.R1)} : ${kO(p.R1 / p.n)} = ${p.n}`)}`,
    `c) ${eq(`${m('I')} = ${p.n} · ${U6} V : ${kO(p.R1)} = ${m(mA(al6(p.R1, p.n).I, 2))}`)}`,
    'd) Der zweite Widerstand halbiert R. Der sechste ändert nur noch wenig. Null wird R nie.',
  ],
  loesungsbild: (p) => anzahlDiagramm(p.R1, U6, { n: p.n, namen: true }),
});

// ---------- al7: Messprotokoll mit Toleranz ----------
export type Al7 = { U: number; R: [number, number, number]; ab: number; o: number[][] };
/** Widerstände in Ω, Strom in mA auf 0,1 gerundet. ab = Abweichung des gemessenen Stroms. */
export const al7 = (p: Pick<Al7, 'U' | 'R' | 'ab'>) => { const soll = par(...p.R) * 1000, I = Math.round(((p.U / par(...p.R)) * (1 + p.ab)) * 10) / 10, ist = (p.U / I) * 1000; return { soll, I, ist, min: 0.95 * soll, max: 1.05 * soll, ok: ist >= 0.95 * soll && ist <= 1.05 * soll }; };
const AL7: Task = task({
  id: 'al7', karte: 'ersatz', stufe: 3, familie: 'rechnen', title: 'Messprotokoll: Passt der Messwert zur Rechnung?', src: `${AL}61–63 (Buchwerte beim ersten Aufruf, Toleranz ergänzt)`,
  gen: erst<Al7>({ U: 12, R: [1.5, 2.2, 4.7], ab: 0, o: ord(2, 3) }, () => { const [U, ...R] = pick<[number, number, number, number]>([[12, 1, 2.2, 4.7], [24, 2.2, 3.3, 10], [12, 1.5, 3.3, 6.8], [24, 4.7, 6.8, 10], [12, 2.2, 2.2, 4.7]]); return { U, R, ab: pick([0.02, -0.03, -0.01, 0.12, -0.12, -0.15]), o: ord(2, 3) }; }),
  draw: (p) => protokoll({ R: p.R.map(kO), U: V(p.U), I: mA(al7(p).I, 1) }),
  text: (p) => `Drei Widerstände mit einer Toleranz von ± 5 % liegen parallel. P2 zeigt ${l(V(p.U))}, P1 zeigt ${m(mA(al7(p).I, 1))}. a) Welchen Ersatzwiderstand ergibt die Messung in Ω? b) Welchen Ersatzwiderstand ergibt die Rechnung aus R1, R2 und R3 in Ω? c) Alle drei Widerstände dürfen 5 % kleiner sein. Wie gross ist der Ersatzwiderstand dann mindestens? d) Passt die Messung zur Toleranz? e) Zur Kontrolle misst du mit dem Ohmmeter P3 (gestrichelt). Was machst du vorher?`,
  asks: (p) => { const x = al7(p); return [
    { k: 'a) R gemessen', unit: 'Ω', v: x.ist }, { k: 'b) R gerechnet', unit: 'Ω', v: x.soll }, { k: 'c) R mindestens', unit: 'Ω', v: x.min },
    W('d) Messung', p.o[0], x.ok ? 'Sie passt zur Toleranz' : 'Sie passt nicht zur Toleranz', [[x.ok ? 'Sie passt nicht zur Toleranz' : 'Sie passt zur Toleranz', `Erlaubt sind ${fmt(x.min, 0)} Ω bis ${fmt(x.max, 0)} Ω. Vergleiche mit a).`]]),
    W('e) vorher', p.o[1], 'Spannungsquelle abtrennen', [['Strommesser P1 überbrücken', 'Das ändert nichts daran, dass Spannung anliegt.'], ['Spannung auf 1 V einstellen', 'Auch 1 V stört. Das Ohmmeter misst mit seiner eigenen Batterie.']]),
  ]; },
  fehler: (p) => { const x = al7(p); return [
    { ask: 0, v: x.I / p.U, msg: 'Umgekehrt: R = U : I.' }, { ask: 0, v: p.U / x.I, msg: 'Das ist der Wert in kΩ. Gefragt sind Ω.' },
    { ask: 1, v: (p.R[0] + p.R[1] + p.R[2]) * 1000, msg: 'Das ist die Reihenschaltung. Parallel addierst du die Kehrwerte.' }, { ask: 1, v: 1 / x.soll * 1e6, msg: 'Am Schluss fehlt der Kehrwert: R = 1 : (Summe der Kehrwerte).' }, { ask: 1, v: x.soll / 1000, msg: 'Das ist der Wert in kΩ. Gefragt sind Ω.' },
    { ask: 2, v: x.max, msg: 'Das ist der grösste erlaubte Wert. Gefragt ist der kleinste.' }, { ask: 2, v: 0.85 * x.soll, msg: 'Die Prozente addieren sich nicht. Sind alle drei 5 % kleiner, ist auch R 5 % kleiner.' },
  ]; },
  tipps: () => ['a) nur die Messwerte benutzen, b) nur die aufgedruckten Werte.', 'a) R = U : I. b) Kehrwerte addieren, dann den Kehrwert der Summe.', 'c) 95 % von b). Liegt a) zwischen 95 % und 105 % von b), passt es.'],
  loesung: (p) => { const x = al7(p); return [
    `Formel ohne Zahlen: ${eq('R = U : I')}, ${eq('1 : R = 1 : R1 + 1 : R2 + 1 : R3')}`,
    `a) ${eq(`${r('R')} = ${V(p.U)} : ${fmt(x.I, 1)} mA = ${r(`${fmt(x.ist, 0)} Ω`)}`)}`,
    `b) ${eq(`1 : R = ${p.R.map((q) => `1 : ${kO(q)}`).join(' + ')} = ${fmt(1000 / x.soll, 3)} mS`)}, ${eq(`R = ${r(`${fmt(x.soll, 0)} Ω`)}`)}`,
    `c) ${eq(`0,95 · ${fmt(x.soll, 0)} Ω = ${fmt(x.min, 0)} Ω`)}`,
    `d) Erlaubt sind ${fmt(x.min, 0)} Ω bis ${fmt(x.max, 0)} Ω. ${fmt(x.ist, 0)} Ω liegt ${x.ok ? 'darin: Die Schaltung ist in Ordnung.' : x.ist > x.max ? 'darüber: Ein Widerstand ist zu gross, oder ein Anschluss hat schlechten Kontakt.' : 'darunter: Ein Widerstand ist zu klein. Ein schlechter Kontakt würde R grösser machen.'}`,
    'e) Quelle abtrennen. Ein Ohmmeter darf nie an Spannung liegen. Sonst misst es falsch oder geht kaputt.',
  ]; },
  loesungsbild: (p) => { const x = al7(p); return protokoll({ R: p.R.map(kO), U: V(p.U), I: mA(x.I, 1), ohm: `${fmt(x.soll, 0)} Ω ± 5 %` }); },
});

// ---------- al8: ein Zweig ist unterbrochen ----------
export type Al8 = { U: number; R: [number, number, number]; k: number; o: number[][] };
export const al8 = (p: Pick<Al8, 'U' | 'R' | 'k'>) => { const i = p.R.map((x) => p.U / x), soll = i[0] + i[1] + i[2]; return { i, soll, ist: soll - i[p.k] }; };
const AL8: Task = task({
  id: 'al8', karte: 'strom', stufe: 2, familie: 'fehler', title: 'Der Gesamtstrom ist zu klein', src: `${AL}58 und 62 (Messschaltung; Fehler und Werte eigen)`,
  gen: () => { const [U, ...R] = pick<[number, number, number, number]>([[24, 2.2, 4.7, 10], [12, 1, 2.2, 4.7], [24, 10, 3.3, 6.8], [12, 4.7, 1.2, 2.2], [24, 6.8, 2.2, 4.7]]); return { U, R, k: pick([0, 1, 2]), o: ord(3, 3) }; },
  draw: (p) => protokoll({ R: p.R.map(kO), U: V(p.U), I: mA(al8(p).ist, 2), ohneOhm: true }),
  text: (p) => `Du hast drei Widerstände parallel an ${l(V(p.U))} gelegt. P1 zeigt nur ${m(mA(al8(p).ist, 2))}. An einer Stelle hat ein Draht keinen Kontakt. Von aussen sieht man nichts. a) Welcher Strom müsste fliessen? b) Wie viel fehlt? c) Welcher Widerstand ist nicht angeschlossen? d) P2 zeigt trotzdem die volle Spannung. Warum?`,
  asks: (p) => { const x = al8(p); return [
    { k: 'a) I richtig', unit: 'mA', v: x.soll, d: 2 }, { k: 'b) fehlt', unit: 'mA', v: x.i[p.k], d: 2, tol: 0.03 },
    W('c) lose ist', p.o[0], `R${p.k + 1}`, [0, 1, 2].filter((i) => i !== p.k).map((i): [string, string] => [`R${i + 1}`, `Durch R${i + 1} fliessen ${mA(x.i[i], 2)}. Es fehlen aber ${mA(x.i[p.k], 2)}.`])),
    W('d) Grund', p.o[1], 'P2 liegt direkt an der Quelle', [['P2 liegt direkt an dem losen Draht', 'Dann würde P2 nichts anzeigen. Folge seinen Anschlüssen.'], ['P2 misst den fehlenden Strom mit', 'P2 ist ein Spannungsmesser. Er misst keinen Strom.']]),
  ]; },
  fehler: (p) => { const x = al8(p); return [
    { ask: 0, v: x.ist, msg: 'Das ist der gemessene Strom. Rechne den Strom, wenn alle drei angeschlossen sind.' }, { ask: 0, v: p.U / (p.R[0] + p.R[1] + p.R[2]), msg: 'Die Widerstände liegen parallel. Teilströme addieren.' },
    { ask: 1, v: x.ist, msg: 'Das ist der Strom, der noch fliesst. Gefragt ist die Differenz.' },
  ]; },
  tipps: () => ['Fällt ein Zweig aus, fehlt genau sein Teilstrom. Die anderen bleiben gleich.', 'Rechne alle drei Teilströme und ihre Summe.', 'Vergleiche den fehlenden Strom mit den drei Teilströmen.'],
  loesung: (p) => { const x = al8(p); return [
    `Formel ohne Zahlen: ${eq('I1 = U : R1')}, ${eq('I = I1 + I2 + I3')}`,
    x.i.map((i, k) => eq(`${f(`I${k + 1}`)} = ${V(p.U)} : ${kO(p.R[k])} = ${f(mA(i, 2))}`)).join(' · '),
    `a) ${eq(`${m('I')} = ${m(mA(x.soll, 2))}`)}`,
    `b) ${eq(`${mA(x.soll, 2)} − ${mA(x.ist, 2)} = ${f(mA(x.i[p.k], 2))}`)}`,
    `c) Das ist genau der Teilstrom von R${p.k + 1}. Dort ist der Draht lose.`,
    'd) P2 liegt direkt zwischen Plus und Minus der Quelle. Ein loser Zweig ändert dort nichts. Mit dem Spannungsmesser findest du den Fehler erst direkt am Widerstand: Dort zeigt er 0 V.',
  ]; },
  loesungsbild: (p) => protokoll({ R: p.R.map(kO), U: V(p.U), I: mA(al8(p).ist, 2), ohneOhm: true, offen: p.k }),
});

// ---------- al9: Fehler im Messaufbau antippen ----------
const AL9: Task = task({
  id: 'al9', karte: 'praxis', stufe: 2, familie: 'fehler', title: 'Zwei Fehler im Messaufbau', src: `${AL}57–62 (Messschaltungen; Fehler eigen)`,
  gen: () => ({ o: ord(3, 3) }),
  text: () => 'Jemand will den Strom und die Spannung an drei parallelen Widerständen messen. Im Aufbau stecken zwei Fehler. a) Tippe die falsch eingebauten Messgeräte an und wähle den Grund. b) Was passiert beim Einschalten zuerst? c) Du behebst nur den gefährlichen Fehler, den anderen übersiehst du. Was passiert mit R3?',
  asks: (p) => [
    {
      kind: 'fehlerbild', k: 'a) Fehler', basis: () => falscherAufbau(), korrigiert: () => falscherAufbau(true), gruende: ['Strommesser liegt parallel', 'Spannungsmesser liegt in Reihe', 'Messgerät ist falsch gepolt'],
      stellen: [
        { id: 'p1', name: 'Messgerät P1', x: 120, y: 80, msg: 'P1 sitzt in der Zuleitung. Er misst den Gesamtstrom. Richtig.' },
        { id: 'p4', name: 'Messgerät P4', x: 180, y: 225, msg: 'P4 liegt parallel zur Quelle. Er misst die Spannung. Richtig.' },
        { id: 'p2', name: 'Messgerät P2', x: 390, y: 225, fehler: true, grund: 0, msg: 'P2 ist ein Strommesser und liegt parallel zu R2. Sein Widerstand ist fast null: Kurzschluss. Er gehört in Reihe.' },
        { id: 'p3', name: 'Messgerät P3', x: 560, y: 142, fehler: true, grund: 1, msg: 'P3 ist ein Spannungsmesser und liegt in Reihe mit R3. Sein Widerstand ist sehr gross: Fast kein Strom. Er gehört parallel.' },
        { id: 'r1', name: 'Widerstand R1', x: 295, y: 225, msg: 'R1 liegt richtig zwischen den zwei Sammelleitungen.' },
      ],
    },
    W('b) Einschalten', p.o[0], 'Die Sicherung im Messgerät brennt durch', [['Die Widerstände werden schnell zu heiss', 'Der grosse Strom nimmt den Weg durch P2, nicht durch die Widerstände.'], ['Die Messgeräte zeigen halbe Werte an', 'P2 hat fast keinen Widerstand. Es gibt einen Kurzschluss, keine halben Werte.']]),
    W('c) R3', p.o[1], 'Durch R3 fliesst fast kein Strom', [['Durch R3 fliesst viel zu viel Strom', 'Ein Spannungsmesser hat einen sehr grossen Innenwiderstand. In Reihe bremst er den Strom.'], ['An R3 liegt die doppelte Spannung', 'Fast die ganze Spannung liegt am Messgerät. Für R3 bleibt fast nichts.']]),
  ],
  tipps: () => ['A heisst Strommesser, V heisst Spannungsmesser. Der eine gehört in die Leitung, der andere daneben.', 'Strommesser: Innenwiderstand fast null. Spannungsmesser: Innenwiderstand sehr gross.', 'Prüfe bei jedem Gerät: Muss der Strom des Widerstands durch das Gerät hindurch (Reihe) oder daran vorbei (parallel)?'],
  loesung: () => [
    'a) P2: Ein Strommesser liegt parallel zu R2. P3: Ein Spannungsmesser liegt in Reihe mit R3. P1 und P4 sind richtig.',
    'b) P2 verbindet Plus und Minus fast ohne Widerstand. Das ist ein Kurzschluss. Die Sicherung im Messgerät oder in der Quelle löst aus.',
    'c) Der grosse Innenwiderstand von P3 liegt in Reihe mit R3. Es fliesst fast kein Strom. P3 zeigt fast die ganze Spannung der Quelle.',
    '<b>Warnung:</b> Einen Strommesser nie parallel an eine Quelle legen. Leitungen und Gerät können verbrennen. Bei Netzspannung messen nur Fachleute.',
  ],
  loesungsbild: () => falscherAufbau(true),
});

// ---------- al10: Messgeräte selbst anschliessen ----------
export const KLEMMEN: Klemme[] = [
  { id: '+', name: 'Quelle Plus', x: 70, y: 150, ri: 'o' }, { id: '-', name: 'Quelle Minus', x: 70, y: 270, ri: 'u' },
  { id: 'A1', name: 'P1 Anschluss links', x: 170, y: 60, ri: 'l' }, { id: 'A2', name: 'P1 Anschluss rechts', x: 250, y: 60, ri: 'r' },
  { id: 'V1', name: 'P2 Anschluss oben', x: 210, y: 170, ri: 'o' }, { id: 'V2', name: 'P2 Anschluss unten', x: 210, y: 290, ri: 'u' },
  { id: 'R1o', name: 'R1 Anschluss oben', x: 380, y: 170, ri: 'o' }, { id: 'R1u', name: 'R1 Anschluss unten', x: 380, y: 290, ri: 'u' },
  { id: 'R2o', name: 'R2 Anschluss oben', x: 520, y: 170, ri: 'o' }, { id: 'R2u', name: 'R2 Anschluss unten', x: 520, y: 290, ri: 'u' },
];
/** Prüft die Schaltung elektrisch: Strommesser = Draht, Spannungsmesser = offen. Dann ohne Strommesser: Welche Widerstände verlieren den Strom? */
export function pruefe10(l0: Leitung[], ziel: 'ges' | 'R2'): Probelauf {
  const ids = KLEMMEN.map((k) => k.id), mit = netze(ids, [...l0, ['A1', 'A2']]), ohne = netze(ids, l0);
  const an = (n: Map<string, string>, a: string, b: string) => { const s = new Set([n.get(a), n.get(b)]); return s.size === 2 && s.has(n.get('+')) && s.has(n.get('-')); };
  const kurz = mit.get('+') === mit.get('-');
  if (kurz) return { ok: false, zeilen: [{ ok: false, text: 'Kurzschluss: Plus und Minus sind direkt oder über den Strommesser verbunden.' }] };
  const r1 = an(mit, 'R1o', 'R1u'), r2 = an(mit, 'R2o', 'R2u'), r1o = an(ohne, 'R1o', 'R1u'), r2o = an(ohne, 'R2o', 'R2u');
  const strom = ziel === 'ges' ? !r1o && !r2o : r1o && !r2o;
  const zeilen = [
    { ok: true, text: 'Kein Kurzschluss.' },
    { ok: r1 && r2, text: r1 && r2 ? 'R1 und R2 liegen parallel an der Quelle.' : `${!r1 ? 'R1' : 'R2'} liegt nicht an der vollen Spannung der Quelle.` },
    { ok: an(mit, 'V1', 'V2'), text: an(mit, 'V1', 'V2') ? 'P2 misst die Spannung.' : 'P2 liegt nicht zwischen Plus und Minus.' },
    { ok: r1 && r2 && strom, text: strom ? 'P1 misst den richtigen Strom.' : `P1 misst nicht ${ziel === 'ges' ? 'den Gesamtstrom' : 'nur den Strom durch R2'}.` },
  ];
  return { ok: zeilen.every((z) => z.ok), zeilen };
}
export const SOLL10: Record<'ges' | 'R2', Leitung[]> = {
  ges: [['+', 'A1'], ['A2', 'R1o'], ['V1', 'R1o'], ['R1o', 'R2o'], ['-', 'V2'], ['V2', 'R1u'], ['R1u', 'R2u']],
  R2: [['+', 'A1'], ['A1', 'V1'], ['V1', 'R1o'], ['A2', 'R2o'], ['-', 'V2'], ['V2', 'R1u'], ['R1u', 'R2u']],
};
const WARUM10: Record<'ges' | 'R2', string[]> = {
  ges: ['Der ganze Strom muss zuerst durch P1.', 'Nach P1 beginnt die obere Sammelleitung.', 'P2 greift die Spannung an der oberen Sammelleitung ab.', 'R2 beginnt an derselben Sammelleitung wie R1: parallel.', 'P2 braucht den zweiten Anschluss an Minus.', 'R1 führt zurück zum Minuspol.', 'R2 führt zurück zum Minuspol.'],
  R2: ['Plus ist die obere Sammelleitung. Dort beginnt P1.', 'P2 greift die Spannung an der oberen Sammelleitung ab.', 'R1 liegt direkt an Plus. Sein Strom geht nicht durch P1.', 'Nur R2 liegt hinter P1. Darum misst P1 nur I2.', 'P2 braucht den zweiten Anschluss an Minus.', 'R1 führt zurück zum Minuspol.', 'R2 führt zurück zum Minuspol.'],
};
const AL10: Task = task({
  id: 'al10', karte: 'strom', stufe: 3, familie: 'bild', title: 'Messgeräte selbst anschliessen', src: `${AL}58 und 62 (Messschaltung; Aufgabe eigen)`,
  gen: () => ({ z: pick(['ges', 'R2'] as const), o: ord(3) }),
  text: (p) => `Verdrahte die Schaltung. R1 und R2 sollen parallel an der Quelle liegen. Der Strommesser P1 soll ${p.z === 'ges' ? `den ${m('Gesamtstrom I')}` : `nur den ${f('Teilstrom I2')} durch R2`} messen. Der Spannungsmesser P2 soll die ${l('Spannung U')} an den Widerständen messen. a) Verbinde die Anschlüsse. b) Was passiert, wenn du P1 falsch anschliesst, nämlich parallel zu R1?`,
  asks: (p) => [
    { kind: 'schaltplan', k: 'a) Schaltung', basis: () => bausatz(), klemmen: KLEMMEN, soll: SOLL10[p.z], warum: WARUM10[p.z], probe: (x) => pruefe10(x, p.z), sperr: [[188, 38, 44, 44], [46, 170, 48, 80], [188, 206, 44, 48], [366, 200, 28, 60], [506, 200, 28, 60]], weich: [[190, 86, 40, 26], [236, 212, 32, 26], [402, 212, 34, 26], [542, 212, 34, 26]] },
    W('b) P1 parallel', p.o[0], 'P1 macht einen Kurzschluss', [['P1 zeigt nur den Teilstrom I1', 'Dafür müsste I1 durch P1 hindurch, also P1 in Reihe zu R1. Parallel überbrückt er R1.'], ['P1 zeigt die Spannung an R1', 'Das macht nur ein Spannungsmesser mit sehr grossem Innenwiderstand. P1 hat fast 0 Ω.']]),
  ],
  tipps: (p) => ['Beginne mit den zwei Sammelleitungen: oben alles, was an Plus liegt, unten alles, was an Minus liegt.', p.z === 'ges' ? 'P1 kommt zwischen Plus und die obere Sammelleitung. Danach verzweigt sich der Strom.' : 'R1 geht direkt an Plus. P1 kommt zwischen Plus und den oberen Anschluss von R2.', 'P2 wird zuletzt angeschlossen: ein Anschluss oben, einer unten.'],
  loesung: (p) => [
    p.z === 'ges' ? 'P1 sitzt vor der Verzweigung: Plus → P1 → obere Sammelleitung. So fliessen I1 und I2 hindurch.' : 'P1 sitzt nach der Verzweigung im Zweig von R2: Plus → P1 → R2. I1 fliesst direkt zu R1.',
    'P2 liegt zwischen der oberen und der unteren Sammelleitung, also parallel.',
    'R1 und R2 haben oben und unten je einen gemeinsamen Knotenpunkt.',
    'b) R1 liegt zwischen Plus und Minus. P1 parallel dazu verbindet beide direkt. Sein Widerstand ist fast null: Kurzschluss.',
  ],
});

export const AUFGABEN_LEHRGANG: Task[] = sauber([AL5, AL6, AL7, AL8, AL9, AL10]);
