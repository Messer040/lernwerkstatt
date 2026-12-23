// Aufgaben Teil 1: Messprotokoll und Kennlinien (pk1–pk10). Nach Automatiker-Lehrgang S. 27–41, eigene Situationen und Texte.
// Buchwerte beim ersten Aufruf, alle Resultate aus rechnen.ts.
import { task, type Task } from '../../../core/types';
import { erst } from '../../../core/erst';
import { eq, l, m, v } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { ord, W } from '../../maschinen/hilfe';
import * as B from './bilder';
import * as R from './rechnen';

export const AL = 'nach Automatiker-Lehrgang S. ';
const E = ' (eigene Werte)';

// ---------- pk1: Formular ----------
export type P1 = { leer: [number, number]; o: number[][] };
const INHALT: Record<number, string> = {
  1: 'Hier steht, was gemessen wird: Bezeichnung, Typ und technische Daten.',
  3: 'Hier steht, womit gemessen wird: Gerät, Typ und Seriennummer.',
  4: 'Hier stehen die gemessenen Zahlen, meist als Wertetabelle oder Diagramm.',
  5: 'Hier steht, was aufgefallen ist, zum Beispiel eine Grenze.',
};
const PK1: Task<P1> = task<P1>({
  id: 'pk1', karte: 'protokoll', stufe: 1, familie: 'bild', title: 'Welcher Titel gehört ins Feld?', src: `${AL}28–30`,
  gen: () => ({ leer: mischen([1, 3, 4, 5]).slice(0, 2).sort() as [number, number], o: ord(4, 4, 3, 3) }),
  draw: (p) => B.protokoll({ leer: p.leer }),
  text: () => 'Das Bild zeigt ein ausgefülltes Messprotokoll. Bei zwei Feldern fehlt der Titel. a) Wie heisst Feld A? b) Wie heisst Feld B? c) Warum steht die Seriennummer des Messgeräts dabei? d) Wann unterschreibst du?',
  asks: (p) => {
    const feld = (k: string, n: number, o: number[]) => W(k, o, B.FELDER[n], [1, 3, 4, 5].filter((x) => x !== n).map((x): [string, string] => [B.FELDER[x], INHALT[x]]));
    return [
      feld('a) Feld A', p.leer[0], p.o[0]), feld('b) Feld B', p.leer[1], p.o[1]),
      W('c) Seriennummer', p.o[2], 'Man weiss später genau, welches Gerät gemessen hat', [
        ['Man weiss später genau, welcher Widerstand gemessen wurde', 'Der Widerstand steht beim Messobjekt. Die Seriennummer gehört zum Messgerät.'],
        ['Man weiss später genau, wie genau das Gerät anzeigt', 'Die Genauigkeit steht im Datenblatt des Geräts, nicht in der Seriennummer.'],
      ]),
      W('d) Unterschrift', p.o[3], 'nach der Messung', [
        ['vor der Messung', 'Dann bestätigst du Werte, die es noch gar nicht gibt.'],
        ['beim Vorbereiten', 'Beim Vorbereiten stehen erst Aufgabe, Schaltung und Messmittel fest.'],
      ]),
    ];
  },
  tipps: () => ['Lies den Text im Feld. Geht es um das Teil, das Gerät, die Zahlen oder eine Auffälligkeit?', 'Objekt = was wird gemessen? Mittel = womit wird gemessen?', 'Mit der Unterschrift bestätigst du die Messwerte.'],
  loesung: (p) => [
    `a) Feld A: <b>${B.FELDER[p.leer[0]]}</b>. ${INHALT[p.leer[0]]}`, `b) Feld B: <b>${B.FELDER[p.leer[1]]}</b>. ${INHALT[p.leer[1]]}`,
    'c) Zeigt ein Gerät später falsch an, findest du alle Messungen, die damit gemacht wurden.',
    'd) Unterschrieben wird erst nach der Messung. Ziel des Protokolls: Eine andere Person kann die Messung gleich wiederholen.',
  ],
  loesungsbild: (p) => B.protokoll({ leer: p.leer, loesung: true }),
});

// ---------- pk2: I_max und U_max ----------
export type P2 = { P: number; R: number };
const PK2: Task<P2> = task<P2>({
  id: 'pk2', karte: 'protokoll', stufe: 2, familie: 'rechnen', title: 'Wie weit darfst du aufdrehen?', src: `${AL}29–30`,
  gen: erst<P2>({ P: 7, R: 100 }, () => pick([{ P: 5, R: 47 }, { P: 5, R: 68 }, { P: 5, R: 100 }, { P: 5, R: 150 }, { P: 7, R: 68 }, { P: 7, R: 47 }, { P: 2, R: 100 }, { P: 2, R: 220 }])),
  text: (p) => `Du nimmst die Kennlinie eines Drahtwiderstands auf. Aufdruck: ${p.R} Ω, ${v(p.P + ' W')}. Das Netzgerät geht von 0 bis 30 V, du misst in Schritten von 3 V. Rechne vor der Messung aus: a) Welchen Strom hält der Widerstand höchstens aus? b) Welche Spannung hält er höchstens aus? c) Bei welcher Stufe musst du aufhören?`,
  asks: (p) => { const U = R.uMax(p.P, p.R); return [{ k: 'a) I_max', unit: 'mA', v: R.iMax(p.P, p.R) * 1000, d: 0 }, { k: 'b) U_max', unit: 'V', v: U, d: 1 }, { k: 'c) letzte Stufe', unit: 'V', v: R.letzteStufe(U, 3), exakt: true, d: 0 }]; },
  fehler: (p) => { const U = R.uMax(p.P, p.R); return [
    { ask: 0, v: (p.P / p.R) * 1000, msg: 'Das ist I². Zieh noch die Wurzel aus P : R (P in W, R in Ω).' },
    { ask: 1, v: p.P * p.R, msg: 'Das ist U². Zieh noch die Wurzel.' },
    { ask: 2, v: R.letzteStufe(U, 3) + 3, msg: 'Diese Stufe liegt schon über U_max. Der Widerstand würde zu heiss.' },
    { ask: 2, v: 30, msg: 'Das Netzgerät könnte 30 V. Der Widerstand hält das aber nicht aus.' },
  ]; },
  tipps: () => ['P = I² · R und P = U² : R. Stelle nach I und nach U um.', 'I_max = √(P : R), U_max = √(P · R).', 'Die Stufen sind 3, 6, 9 … V. Nimm die grösste, die noch unter U_max liegt.'],
  loesung: (p) => { const I = R.iMax(p.P, p.R), U = R.uMax(p.P, p.R), s = R.letzteStufe(U, 3); return [
    `a) ${eq(`${m('I_max')} = √(${p.P} W : ${p.R} Ω) = ${fmt(I, 3)} A = ${m(fmt(I * 1000, 0) + ' mA')}`)}`,
    `b) ${eq(`${l('U_max')} = √(${p.P} W · ${p.R} Ω) = ${l(fmt(U, 1) + ' V')}`)}`,
    `c) ${s} V sind erlaubt, ${s + 3} V wären zu viel. Letzte Stufe: ${l(s + ' V')}. Diese Grenze schreibst du ins Protokoll unter «Bemerkung».`,
    `Kontrolle: ${eq(`U_max · I_max = ${fmt(U, 1)} V · ${fmt(I, 3)} A ≈ ${p.P} W`)}`,
  ]; },
});

// ---------- pk3: Ausreisser ----------
const RAUSCH = [1.004, 0.996, 1.002, 0.998, 1.003, 0.997];
export type P3 = { R: number; du: number; x: number; k: number };
export const werte3 = (p: P3) => RAUSCH.map((r, i) => { const U = p.du * (i + 1); return { U, I: +(((U / p.R) * 1000 * r) * (i === p.x ? p.k : 1)).toFixed(1) }; });
export const tab3 = (p: P3, o: { r?: boolean; hervor?: number } = {}) => B.tabelle(['U in V', 'I in mA', ...(o.r ? ['U : I in Ω'] : [])], werte3(p).map((z) => [String(z.U), fmt(z.I, 1), ...(o.r ? [fmt((z.U / z.I) * 1000, 0)] : [])]), 'Wertetabelle aus einem Messprotokoll', { hervor: o.hervor });
const PK3: Task<P3> = task<P3>({
  id: 'pk3', karte: 'protokoll', stufe: 2, familie: 'fehler', title: 'Ein Messwert stimmt nicht', src: `${AL}30 (Idee)${E}`,
  gen: () => ({ R: pick([100, 150, 220, 330, 470]), du: pick([2, 3, 4]), x: pick([1, 2, 3, 4]), k: pick([0.72, 0.8, 1.25, 1.4]) }),
  draw: (p) => tab3(p),
  text: () => 'Lena hat an einem Widerstand sechs Punkte gemessen und die Werte ins Protokoll geschrieben. Eine Zahl beim Strom hat sie falsch abgeschrieben. a) In welcher Zeile liegt der Fehler? Gib die Spannung dieser Zeile an. b) Wie gross ist der Widerstand? c) Welcher Strom gehört etwa in diese Zeile?',
  asks: (p) => { const U = p.du * (p.x + 1); return [{ k: 'a) Zeile mit U', unit: 'V', v: U, exakt: true, d: 0 }, { k: 'b) R', unit: 'Ω', v: p.R, tol: 0.03, d: 0 }, { k: 'c) I', unit: 'mA', v: (U / p.R) * 1000, tol: 0.03, d: 1 }]; },
  fehler: (p) => { const z = werte3(p)[p.x]; return [
    { ask: 1, v: (z.U / z.I) * 1000, msg: 'Das ist U : I aus der falschen Zeile. Nimm eine der anderen Zeilen.' },
    { ask: 2, v: z.I, msg: 'Das ist die falsche Zahl aus der Tabelle. Rechne den richtigen Wert mit R.' },
  ]; },
  tipps: () => ['Bei einem Widerstand ist U : I in jeder Zeile gleich gross.', 'R = U : I. Strom zuerst in A umrechnen (mA : 1000).', 'Vergleiche alle sechs Resultate. Eines fällt aus der Reihe. Dort gilt I = U : R.'],
  loesung: (p) => { const Z = werte3(p), z = Z[p.x], g = Z[p.x === 1 ? 0 : 1]; return [
    `Formel ohne Zahlen: ${eq('R = U : I')}, ${eq('I = U : R')}`,
    `a) U : I in jeder Zeile rechnen. Fünfmal kommt etwa ${p.R} Ω heraus, bei ${l(z.U + ' V')} aber ${fmt((z.U / z.I) * 1000, 0)} Ω. Dort liegt der Fehler.`,
    `b) Zum Beispiel ${eq(`R = ${g.U} V : ${fmt(g.I / 1000, 4)} A ≈ ${p.R} Ω`)}`,
    `c) ${eq(`${m('I')} = ${z.U} V : ${p.R} Ω = ${m(fmt((z.U / p.R) * 1000, 1) + ' mA')}`)} statt ${fmt(z.I, 1)} mA. In der Werkstatt misst du diesen Punkt nochmals. Du änderst die Zahl nicht einfach.`,
  ]; },
  loesungsbild: (p) => tab3(p, { r: true, hervor: p.x }),
});

// ---------- pk4: Aufdruck verblasst ----------
export type P4 = { U: number; I: number };
const PK4: Task<P4> = task<P4>({
  id: 'pk4', karte: 'protokoll', stufe: 2, familie: 'umgekehrt', title: 'Der Aufdruck ist verblasst', src: `${AL}29 (umgekehrt)`,
  gen: erst<P4>({ U: 39.2, I: 178 }, () => { const [P, r] = pick([[5, 47], [5, 100], [7, 330], [2, 220], [10, 68], [5, 150]]); return { U: +R.uMax(P, r).toFixed(1), I: Math.round(R.iMax(P, r) * 1000) }; }),
  text: (p) => `Auf einem Drahtwiderstand kannst du nichts mehr lesen. Im alten Messprotokoll steht nur noch: «${l('U_max = ' + fmt(p.U, 1) + ' V')}, ${m('I_max = ' + p.I + ' mA')}». a) Welche Leistung verträgt der Widerstand? b) Wie gross ist sein Widerstand? c) Jemand legt aus Versehen die doppelte Spannung an. Wie gross ist dann die Leistung?`,
  asks: (p) => { const P = (p.U * p.I) / 1000; return [{ k: 'a) P', unit: 'W', v: P, d: 2, tol: 0.03 }, { k: 'b) R', unit: 'Ω', v: (p.U / p.I) * 1000, d: 0, tol: 0.03 }, { k: 'c) P bei 2 · U_max', unit: 'W', v: 4 * P, d: 1, tol: 0.03 }]; },
  fehler: (p) => { const P = (p.U * p.I) / 1000; return [
    { ask: 0, v: p.U * p.I, msg: 'Der Strom steht in mA. Zuerst in A umrechnen.' },
    { ask: 1, v: p.U / p.I, msg: 'V : mA gibt kΩ. Rechne den Strom in A um.' },
    { ask: 2, v: 2 * P, msg: 'Bei doppelter Spannung verdoppelt sich auch der Strom. Die Leistung wird viermal so gross.' },
  ]; },
  tipps: () => ['U_max und I_max gehören zusammen. Beide zugleich geben die höchste Leistung.', 'P = U · I, R = U : I. Strom in A.', 'Doppelte Spannung heisst auch doppelter Strom: 2 · 2 = 4.'],
  loesung: (p) => { const I = p.I / 1000, P = p.U * I; return [
    `Formel ohne Zahlen: ${eq('P = U · I')}, ${eq('R = U : I')}`,
    `a) ${eq(`${v('P')} = ${fmt(p.U, 1)} V · ${fmt(I, 3)} A = ${v(fmt(P) + ' W')}`)}`,
    `b) ${eq(`R = ${fmt(p.U, 1)} V : ${fmt(I, 3)} A = ${fmt(p.U / I, 0)} Ω`)}`,
    `c) ${eq(`${v('P')} = (2 · ${fmt(p.U, 1)} V) · (2 · ${fmt(I, 3)} A) = 4 · ${fmt(P)} W = ${v(fmt(4 * P, 1) + ' W')}`)}. <b>Warnung:</b> Der Widerstand wird sehr heiss und kann brennen.`,
  ]; },
});

// ---------- pk5: Geraden zuordnen ----------
export type P5 = { rs: number[]; bis: number[]; n: string[]; ymax: number; dy: number; o: number[] };
export const g5 = (p: P5, o: Partial<Parameters<typeof B.geraden>[0]> = {}) => B.geraden({ rs: p.rs, namen: p.n, bis: p.bis, ymax: p.ymax, dy: p.dy, ...o });
const PK5: Task<P5> = task<P5>({
  id: 'pk5', karte: 'kennlinie', stufe: 1, familie: 'bild', title: 'Drei Geraden, drei Widerstände', src: `${AL}30–31`,
  gen: erst<P5>({ rs: [100, 220, 330], bis: [24, 30, 30], n: ['A', 'B', 'C'], ymax: 300, dy: 50, o: [0, 1, 2] }, () => ({ ...pick([{ rs: [100, 150, 300], ymax: 350, dy: 50 }, { rs: [50, 100, 200], ymax: 700, dy: 100 }, { rs: [120, 200, 600], ymax: 300, dy: 50 }, { rs: [75, 150, 300], ymax: 450, dy: 50 }]), bis: [30, 30, 30], n: mischen(['A', 'B', 'C']), o: ord(3)[0] })),
  draw: (p) => g5(p),
  text: (p) => `Drei Widerstände wurden gemessen. Alle drei Kennlinien stehen im gleichen Diagramm. a) Welche Gerade gehört zum kleinsten Widerstand? b) Wie gross ist der Widerstand ${p.n[1]}? c) Das Netzgerät könnte auch 45 V. Welcher Strom würde dann durch ${p.n[2]} fliessen?`,
  asks: (p) => [
    W('a) kleinster R', p.o, `Gerade ${p.n[0]}`, [[`Gerade ${p.n[1]}`, `Bei gleicher Spannung fliesst durch ${p.n[0]} mehr Strom. Also ist ${p.n[1]} grösser.`], [`Gerade ${p.n[2]}`, 'Die flachste Gerade hat am wenigsten Strom. Das ist der grösste Widerstand.']]),
    { k: `b) R von ${p.n[1]}`, unit: 'Ω', v: p.rs[1], tol: 0.06, d: 0 }, { k: `c) I bei 45 V`, unit: 'mA', v: 45000 / p.rs[2], tol: 0.07, d: 0 },
  ],
  fehler: (p) => [
    { ask: 1, v: 1000 / p.rs[1], msg: 'Du hast I : U gerechnet. Der Widerstand ist U : I.' },
    { ask: 1, v: p.rs[1] / 1000, msg: 'Der Strom steht in mA. In A umrechnen, dann kommt Ω heraus.' },
    { ask: 2, v: 30000 / p.rs[2], msg: 'Das ist der Strom bei 30 V. Bei 45 V fliesst das 1,5-Fache.' },
  ],
  tipps: () => ['Zieh in Gedanken eine senkrechte Linie bei 15 V. Welche Gerade hat dort den grössten Strom?', 'Lies am Ende der Geraden ab: dort ist das Ablesen am genauesten. R = U : I mit I in A.', 'Eine Gerade durch null heisst: anderthalbfache Spannung, anderthalbfacher Strom.'],
  loesung: (p) => { const i1 = 30 / p.rs[1], i2 = 30 / p.rs[2]; return [
    `Formel ohne Zahlen: ${eq('R = U : I')}, ${eq('I = U : R')}`,
    `a) Steilste Gerade = bei gleicher Spannung am meisten Strom = kleinster Widerstand: <b>${p.n[0]}</b>.`,
    `b) Bei ${l('30 V')} ablesen: etwa ${m(fmt(i1 * 1000, 0) + ' mA')}. ${eq(`R = 30 V : ${fmt(i1, 3)} A ≈ ${p.rs[1]} Ω`)}`,
    `c) Bei 30 V sind es ${m(fmt(i2 * 1000, 1) + ' mA')}. ${eq(`${m('I')} = ${fmt(i2 * 1000, 1)} mA · 45 V : 30 V = ${m(fmt(45000 / p.rs[2], 0) + ' mA')}`)}. Vorher prüfen, ob der Widerstand diese Leistung aushält.`,
  ]; },
  loesungsbild: (p) => g5(p, { werte: true }),
});

// ---------- pk6: Bauteil erkennen ----------
export type P6 = { a: B.Bauteil[]; o: number[][] };
const NAME: Record<B.Bauteil, string> = { widerstand: 'Widerstand', lampe: 'Glühlampe', diode: 'Diode' };
const MERKMAL: Record<B.Bauteil, string> = {
  widerstand: 'Eine Gerade durch null: Das ist ein Widerstand mit festem Wert.',
  lampe: 'Zuerst steil, dann flacher: Das ist die Glühlampe. Ihr Faden wird heiss, R steigt.',
  diode: 'Lange fast null, dann plötzlich steil: Das ist die Diode.',
};
const PK6: Task<P6> = task<P6>({
  id: 'pk6', karte: 'kennlinie', stufe: 1, familie: 'bild', title: 'Welches Bauteil hat welche Kennlinie?', src: `${AL}31, 32 und 41`,
  gen: () => ({ a: mischen<B.Bauteil>(['widerstand', 'lampe', 'diode']), o: ord(3, 3, 3) }),
  draw: (p) => B.dreiKennlinien(p.a),
  text: () => 'Gemessen wurden ein Drahtwiderstand, eine Glühlampe und eine Diode in Durchlassrichtung. a) Welche Kennlinie gehört zur Diode? b) Welche gehört zur Glühlampe? c) Was macht der Widerstand der Glühlampe, wenn die Spannung steigt?',
  asks: (p) => {
    const f = (k: string, b: B.Bauteil, o: number[]) => W(k, o, `Bild ${'ABC'[p.a.indexOf(b)]}`, p.a.filter((x) => x !== b).map((x): [string, string] => [`Bild ${'ABC'[p.a.indexOf(x)]}`, MERKMAL[x]]));
    return [f('a) Diode', 'diode', p.o[0]), f('b) Glühlampe', 'lampe', p.o[1]), W('c) R der Glühlampe', p.o[2], 'Er wird grösser', [['Er wird kleiner', 'Dann müsste die Kennlinie immer steiler werden, wie bei der Diode.'], ['Er bleibt gleich', 'Dann wäre die Kennlinie eine Gerade.']])];
  },
  tipps: () => ['Gleichbleibender Widerstand gibt eine Gerade.', 'Eine Diode leitet erst ab etwa 0,7 V richtig.', 'Wird die Kurve flacher, bringt mehr Spannung nur noch wenig mehr Strom.'],
  loesung: (p) => [`a) Bild ${'ABC'[p.a.indexOf('diode')]}. ${MERKMAL.diode}`, `b) Bild ${'ABC'[p.a.indexOf('lampe')]}. ${MERKMAL.lampe}`, `c) Er wird grösser. Heisses Metall leitet schlechter. Bild ${'ABC'[p.a.indexOf('widerstand')]} ist der ${NAME.widerstand}: Dort bleibt U : I gleich.`],
  loesungsbild: (p) => B.dreiKennlinien(p.a, { namen: true }),
});

// ---------- pk7: Lampe auswerten ----------
export type P7 = B.Lampe & { u1: number; o: number[] };
const BUCH24: B.Lampe = { UN: 24, IN: 115.5, x: [0, 26, 2], y: [0, 130, 10, 2], tab: R.LAMPE_BUCH };
export const LAMPEN: B.Lampe[] = [{ UN: 24, IN: 120, x: [0, 24, 2], y: [0, 140, 20] }, { UN: 12, IN: 400, x: [0, 12, 1], y: [0, 500, 50, 2] }, { UN: 24, IN: 200, x: [0, 24, 2], y: [0, 240, 20, 2] }];
export const iBei = (p: B.Lampe, u: number) => (p.tab ? p.tab[u - 1] : R.lampe(u, p.UN, p.IN));
const PK7: Task<P7> = task<P7>({
  id: 'pk7', karte: 'kennlinie', stufe: 2, familie: 'bild', title: 'Glühlampe: Widerstand an zwei Punkten', src: `${AL}39–41`,
  gen: erst<P7>({ ...BUCH24, u1: 6, o: [1, 0, 2] }, () => { const L = pick(LAMPEN); return { ...L, u1: L.UN / 4, o: ord(3)[0] }; }),
  draw: (p) => B.lampenKennlinie(p),
  text: (p) => `Das Bild zeigt die gemessene Kennlinie einer Glühlampe für ${l(p.UN + ' V')}. a) Wie gross ist ihr Widerstand bei ${l(p.u1 + ' V')}? b) Wie gross ist er bei ${l(p.UN + ' V')}? c) Welche Leistung nimmt sie bei ${l(p.UN + ' V')} auf? d) Warum sind a) und b) verschieden?`,
  asks: (p) => { const i = iBei(p, p.u1); return [
    { k: `a) R bei ${p.u1} V`, unit: 'Ω', v: (p.u1 / i) * 1000, tol: 0.05, d: 0 }, { k: `b) R bei ${p.UN} V`, unit: 'Ω', v: (p.UN / p.IN) * 1000, tol: 0.05, d: 0 }, { k: 'c) P', unit: 'W', v: (p.UN * p.IN) / 1000, tol: 0.05, d: 2 },
    W('d) Grund', p.o, 'Der Glühfaden wird heiss und leitet schlechter', [['Der Strommesser braucht bei hohem Strom mehr Spannung', 'Dieser Einfluss ist winzig. Hier verdoppelt sich der Widerstand fast.'], ['Der Glühfaden wird heiss und leitet dadurch besser', 'Dann würde der Widerstand sinken. Metalle leiten heiss schlechter.']]),
  ]; },
  fehler: (p) => { const i = iBei(p, p.u1); return [
    { ask: 1, v: (p.u1 / i) * 1000, msg: 'Das ist der Wert aus a). Bei einer Glühlampe ändert sich R. Lies am anderen Punkt neu ab.' },
    { ask: 1, v: ((p.UN - p.u1) / (p.IN - i)) * 1000, msg: 'Nimm nicht die Unterschiede zwischen den Punkten. R = U : I an diesem einen Punkt.' },
    { ask: 2, v: p.UN * p.IN, msg: 'Der Strom steht in mA. In A umrechnen.' },
  ]; },
  tipps: (p) => [`Geh bei ${p.u1} V senkrecht hinauf bis zur Kurve, dann waagrecht zur Stromachse.`, 'R = U : I mit I in A. Mach das für jeden Punkt einzeln.', 'P = U · I am Punkt der Nennspannung.'],
  loesung: (p) => { const i = iBei(p, p.u1); return [
    `Formel ohne Zahlen: ${eq('R = U : I')}, ${eq('P = U · I')}`,
    `a) Abgelesen ${m('I ≈ ' + fmt(i) + ' mA')}: ${eq(`R = ${p.u1} V : ${fmt(i / 1000, 4)} A ≈ ${fmt((p.u1 / i) * 1000, 0)} Ω`)}`,
    `b) Abgelesen ${m('I ≈ ' + fmt(p.IN, 1) + ' mA')}: ${eq(`R = ${p.UN} V : ${fmt(p.IN / 1000, 4)} A ≈ ${fmt((p.UN / p.IN) * 1000, 0)} Ω`)}`,
    `c) ${eq(`${v('P')} = ${p.UN} V · ${fmt(p.IN / 1000, 4)} A = ${v(fmt((p.UN * p.IN) / 1000) + ' W')}`)}`,
    'd) Mehr Strom macht den Faden heisser. Heisses Metall leitet schlechter, R wird grösser. Darum ist die Kennlinie gekrümmt.',
  ]; },
  loesungsbild: (p) => B.lampenKennlinie(p, { punkte: [{ u: p.u1, i: iBei(p, p.u1), n: '1' }, { u: p.UN, i: p.IN, n: '2', links: true }] }),
});

// ---------- pk8: Zeichenfehler antippen ----------
const PK8: Task<{ o: number[] }> = task<{ o: number[] }>({
  id: 'pk8', karte: 'kennlinie', stufe: 2, familie: 'fehler', title: 'Drei Fehler im Diagramm', src: `${AL}32 (Regeln)`,
  gen: () => ({ o: ord(3)[0] }),
  text: () => 'Tim hat die Messwerte einer Glühlampe gezeichnet. Drei Dinge sind falsch. a) Tippe die drei Fehler an und wähle den Grund. b) Zu Hause: Zeichne das Diagramm richtig auf Häuschenpapier. Wie legst du die Kurve durch die Messpunkte?',
  asks: (p) => [
    {
      kind: 'fehlerbild', k: 'a) Fehler antippen', basis: () => B.fehlerDiagramm(), korrigiert: () => B.fehlerDiagramm(true),
      gruende: ['Einheit fehlt', 'Teilung ungleichmässig', 'Punkte geradlinig verbunden', 'Achsen vertauscht'],
      stellen: [
        { id: 'y', name: 'Beschriftung der senkrechten Achse', x: 118, y: 54, fehler: true, grund: 0, msg: 'Hier steht nur «I». Ohne Einheit könnten es A oder mA sein. Richtig: «I in mA».' },
        { id: 't', name: 'Teilung der waagrechten Achse', x: 352, y: 340, x2: 436, y2: 340, fehler: true, grund: 1, msg: 'Die Abstände sind gleich, die Zahlen springen aber von 4 auf 5 und dann auf 8. Hier muss 6 stehen.' },
        { id: 'z', name: 'Linie durch die Messpunkte', x: 184, y: 222, x2: 268, y2: 162, auch: [[125, 290, 184, 222], [268, 162, 352, 142], [352, 142, 436, 102]], fehler: true, grund: 2, msg: 'Die Punkte sind mit geraden Stücken verbunden. Jeder Messwert hat kleine Abweichungen. Richtig ist eine ruhige Ausgleichskurve.' },
        { id: 'x', name: 'Beschriftung der waagrechten Achse', x: 520, y: 370, msg: 'Stimmt: Formelzeichen und Einheit stehen da. Die Spannung wird eingestellt und gehört auf die waagrechte Achse.' },
        { id: 'k', name: 'Messpunkt als Kreuz', x: 520, y: 85, msg: 'Stimmt: Messpunkte müssen gut sichtbar sein, zum Beispiel als Kreuz.' },
        { id: 'n', name: 'Nullpunkt', x: 100, y: 320, msg: 'Stimmt: Ohne Spannung fliesst kein Strom. Die Kurve beginnt bei null.' },
      ],
    },
    W('b) Kurve', p.o, 'ruhig zwischen den Punkten durch, einige liegen knapp daneben', [['genau durch jeden Punkt, auch wenn die Kurve dabei wackelt', 'Dann zeichnest du die Messabweichungen mit. Das Bauteil verhält sich nicht so.'], ['als Gerade vom ersten bis zum letzten Punkt der Messreihe', 'Eine Glühlampe hat keine gerade Kennlinie. Das wäre ein Widerstand mit festem Wert.']]),
  ],
  tipps: () => ['Prüfe der Reihe nach: Achsen beschriftet? Teilung gleichmässig? Kurve sinnvoll?', 'Jede Achse braucht Formelzeichen und Einheit.', 'Gleiche Abstände auf der Achse heissen gleiche Schritte bei den Zahlen.'],
  loesung: () => ['Senkrechte Achse: «I in mA» statt nur «I».', 'Waagrechte Achse: 0, 2, 4, 6, 8, 10. Der Fehler war die 5 anstelle der 6.', 'Kurve: eine ruhige Ausgleichskurve statt eines Zickzacks. Einzelne Punkte dürfen knapp daneben liegen.', 'Dazu gehören ein Titel, bei mehreren Kurven verschiedene Punktzeichen, das Datum und der Name.'],
  loesungsbild: () => B.fehlerDiagramm(true),
});

// ---------- pk9: zwei Lampen in Reihe ----------
export type P9 = B.Lampe & { U: number };
const PK9: Task<P9> = task<P9>({
  id: 'pk9', karte: 'kennlinie', stufe: 3, familie: 'waswaere', knobel: true, title: 'Zwei gleiche Lampen in Reihe', src: `${AL}41 (weitergedacht)`,
  gen: erst<P9>({ ...BUCH24, U: 24 }, () => { const L = pick(LAMPEN); return { ...L, U: L.UN }; }),
  draw: (p) => B.lampenKennlinie(p),
  text: (p) => `Das Bild zeigt die Kennlinie <b>einer</b> Glühlampe für ${p.UN} V. Du schaltest zwei solche Lampen in Reihe an ${l(p.U + ' V')}. a) Welche Spannung bekommt jede Lampe? b) Welcher Strom fliesst? Lies ihn ab. c) Welche Leistung hat eine Lampe jetzt? d) Wie viel Prozent der normalen Leistung sind das?`,
  asks: (p) => { const u = p.U / 2, i = iBei(p, u); return [{ k: 'a) U pro Lampe', unit: 'V', v: u, d: 1 }, { k: 'b) I', unit: 'mA', v: i, tol: 0.05, d: 0 }, { k: 'c) P einer Lampe', unit: 'W', v: (u * i) / 1000, tol: 0.06, d: 2 }, { k: 'd) Anteil', unit: '%', v: ((u * i) / (p.UN * p.IN)) * 100, tol: 0.07, d: 0 }]; },
  fehler: (p) => { const u = p.U / 2; return [
    { ask: 0, v: p.U, msg: 'In der Reihenschaltung teilt sich die Spannung auf.' },
    { ask: 1, v: p.IN / 2, msg: 'Halbe Spannung gibt hier nicht den halben Strom. Die Kennlinie ist keine Gerade. Lies ab.' },
    { ask: 2, v: (p.U * iBei(p, u)) / 1000, msg: 'Das ist die Leistung von beiden Lampen zusammen.' },
    { ask: 3, v: 25, msg: 'Ein Viertel wäre es bei einem festen Widerstand. Die Lampe ist kälter und hat darum einen kleineren Widerstand.' },
  ]; },
  tipps: () => ['Gleiche Lampen in Reihe: gleicher Strom, halbe Spannung.', 'Geh bei der halben Spannung zur Kurve und lies den Strom ab.', 'P = U · I für eine Lampe. Dann durch die normale Leistung teilen und mal 100.'],
  loesung: (p) => { const u = p.U / 2, i = iBei(p, u), P = (u * i) / 1000, PN = (p.UN * p.IN) / 1000; return [
    `Formel ohne Zahlen: ${eq('U_1 = U : 2')}, ${eq('P_1 = U_1 · I')}, ${eq('Anteil = P_1 : P_N · 100 %')}`,
    `a) ${eq(`${l('U_1')} = ${p.U} V : 2 = ${l(fmt(u) + ' V')}`)}`,
    `b) Bei ${fmt(u)} V abgelesen: ${m('I ≈ ' + fmt(i, 1) + ' mA')}. Das ist mehr als die Hälfte von ${fmt(p.IN, 1)} mA.`,
    `c) ${eq(`${v('P_1')} = ${fmt(u)} V · ${fmt(i / 1000, 4)} A = ${v(fmt(P) + ' W')}`)}`,
    `d) Normal: ${eq(`P_N = ${p.UN} V · ${fmt(p.IN / 1000, 4)} A = ${fmt(PN)} W`)}. Anteil: ${eq(`${fmt(P)} W : ${fmt(PN)} W · 100 % = ${fmt((P / PN) * 100, 0)} %`)}. Beide Lampen leuchten nur schwach.`,
  ]; },
  loesungsbild: (p) => B.lampenKennlinie(p, { punkte: [{ u: p.U / 2, i: iBei(p, p.U / 2) }] }),
});

// ---------- pk10: Erwärmung selbst zeichnen ----------
export type P10 = { t0: number; d: number; T: number; o: number[][] };
const ZEITEN = [0, 1, 2, 3, 4, 6, 8, 10, 12];
const w10 = (p: P10, t: number) => R.waerme(t, p.t0, p.d, p.T);
export const bild10 = (p: P10, o: { punkt?: boolean; ende?: boolean; ohneKurve?: boolean } = {}) => B.erwaermung(ZEITEN.map((t) => [t, w10(p, t)]), Array.from({ length: 57 }, (_, k) => [k / 4, w10(p, k / 4)]), { ymax: Math.ceil((p.t0 + p.d) / 10) * 10 + 10, xmax: 14, punkt: o.punkt ? [5, w10(p, 5)] : undefined, ende: o.ende ? p.t0 + p.d : undefined, ohneKurve: o.ohneKurve });
export const tab10 = (p: P10) => B.tabelle(['t in min', 'ϑ in °C'], ZEITEN.map((t) => [String(t), fmt(w10(p, t), 1)]), 'Messreihe Temperatur über der Zeit');
const PK10: Task<P10> = task<P10>({
  id: 'pk10', karte: 'kennlinie', stufe: 2, familie: 'bild', title: 'Erwärmungskurve selbst zeichnen', src: `${AL}32–33`,
  gen: erst<P10>({ t0: 20, d: 40, T: 5, o: [[0, 1, 2], [1, 0, 2]] }, () => ({ t0: pick([18, 20, 22, 25]), d: pick([30, 50, 60]), T: pick([4, 5]), o: ord(3, 3) })),
  draw: (p) => tab10(p),
  text: () => 'An einem Widerstand liegt eine feste Spannung. Alle paar Minuten wird seine Temperatur gemessen. Zeichne die Kurve auf Häuschenpapier und werte sie aus. a) Welche Grösse gehört auf die waagrechte Achse? b) Bei 5 min wurde nicht gemessen. Welche Temperatur liest du ab? c) Wie geht die Kurve nach 12 min weiter?',
  asks: (p) => [
    W('a) waagrechte Achse', p.o[0], 'die Zeit t', [['die Temperatur ϑ', 'Die Temperatur ist die gesuchte Grösse. Sie kommt auf die senkrechte Achse.'], ['die Spannung U', 'Die Spannung bleibt hier immer gleich. Sie kommt im Diagramm nicht vor.']]),
    { k: 'b) ϑ bei 5 min', unit: '°C', v: w10(p, 5), tol: 0.025, d: 1 },
    W('c) Verlauf', p.o[1], 'Sie wird flacher und nähert sich einer Endtemperatur', [['Sie steigt gleich schnell weiter wie in der ersten Minute', 'Schon in der Tabelle werden die Sprünge immer kleiner.'], ['Sie erreicht ihr Maximum und sinkt danach wieder langsam', 'Solange die Spannung anliegt, wird weiter geheizt. Es kühlt nicht ab.']]),
  ],
  fehler: (p) => [{ ask: 1, v: (w10(p, 4) + w10(p, 6)) / 2 - 2.5, msg: 'Etwas zu tief. Zeichne die Kurve als ruhigen Bogen, nicht unter den Punkten durch.' }],
  tipps: () => ['Was du vorgibst, kommt waagrecht. Was du misst, kommt senkrecht.', 'Massstab zum Beispiel: 1 cm = 1 min und 1 cm = 5 °C.', 'Die Kurve liegt bei 5 min ein wenig über der geraden Verbindung von 4 min und 6 min.'],
  loesung: (p) => [
    'a) Die Zeit gibst du vor, sie kommt auf die waagrechte Achse. Die Temperatur kommt auf die senkrechte Achse.',
    `b) Ausgleichskurve zeichnen, bei 5 min senkrecht hinauf, dann nach links: etwa ${fmt(w10(p, 5), 1)} °C. Kontrolle: Der Wert liegt zwischen ${fmt(w10(p, 4), 1)} °C und ${fmt(w10(p, 6), 1)} °C.`,
    `c) Von 10 auf 12 min kommen nur noch ${fmt(w10(p, 12) - w10(p, 10), 1)} °C dazu. Die Kurve nähert sich etwa ${p.t0 + p.d} °C. Dann gibt der Widerstand gleich viel Wärme ab, wie der Strom erzeugt.`,
  ],
  loesungsbild: (p) => bild10(p, { punkt: true, ende: true }),
});

export const TEIL1: Task[] = [PK1, PK2, PK3, PK4, PK5, PK6, PK7, PK8, PK9, PK10] as Task[];
export { w10 };
