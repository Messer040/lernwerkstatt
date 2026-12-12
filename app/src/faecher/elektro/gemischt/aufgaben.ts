// Kapitel «Gemischte Schaltungen» (Buchpaket P26, 11.12.2026).
// Quellen: Rechenbuch Metall S. 139–142 und 268, Tabellenbuch Metall S. 54, Fachkunde Metall S. 498–499,
// Fachkunde Elektrotechnik S. 52–53. Eigene Werte und eigene Schaltungen, Buchbeispiele als erste Werte.
// Baut auf Reihen- und Parallelschaltung auf (dort p24–p26 als Einstieg, r17 Messschaltung).
// Farben im Text: Spannung blau (sp), Strom grün (st), Ersatzwiderstand violett (ev).
import { task, type ErklEigen, type Task } from '../../../core/types';
import { eq, l as sp, m as st, r as ev } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { exaktNum } from '../../../core/pruefen';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { schaltung, type Opt } from './bilder';
import { AM, P, R, S, Sch, ersatz, ohneWert, par, schrittText, vereinfache, type El } from './netz';

const RB = 'nach Rechenbuch Metall, S. ';
const FKE = 'nach Fachkunde Elektrotechnik, S. ';
const TB = 'nach Tabellenbuch Metall, S. ';
const KR = 'Kreativ';
const QN = 'Prüfungsstil QN (2 P)';

type Bild = () => SVGSVGElement;
const E = (...s: [string, Bild?][]): ErklEigen => ({ schritte: s.map(([cap, bild]) => ({ cap, bild })) });
const gg = (geg: string, ges: string) => `<b>Gegeben:</b> ${geg}<br><b>Gesucht:</b> ${ges}`;
const om = (x: number) => `${fmt(x)} Ω`;
const ma = (x: number) => `${fmt(x * 1000)} mA`;
const d = (x: number, n = 3) => fmt(x, n);

/** Bild-Erklärung der Vereinfachung: pro Schritt erst die Gruppe zeigen, dann den Ersatzwiderstand. */
function stufen(netz: El, o: Opt = {}, einheit = 'Ω'): [string, Bild][] {
  return vereinfache(netz, einheit).flatMap((s, i): [string, Bild][] => [
    [`Schritt ${i + 1}: ${s.teile.map((x) => x.n).join(' und ')} liegen ${s.art === 'Reihe' ? '<b>in Reihe</b>: kein Knoten dazwischen, derselbe Strom.' : '<b>parallel</b>: an denselben zwei Knoten, dieselbe Spannung.'}`, () => schaltung(s.vorher, o)],
    [eq(schrittText(s)), () => schaltung(s.nachher, o)],
  ]);
}
/** Lösungszeilen der Vereinfachung. */
const wegR = (netz: El) => vereinfache(netz).map((s, i) => `Schritt ${i + 1}, ${s.art === 'Reihe' ? 'in Reihe' : 'parallel'}: ${eq(schrittText(s))}`);

// ---------- Schaltungen ----------
/** R_1 in Reihe zu (R_2 parallel (R_3 + R_4)): Rechenbuch Metall S. 141, Bild 1 */
const netzA = (a: number, b: number, c: number, e: number, o: { u?: boolean } = {}) =>
  S(R('R_1', a, o.u ? { u: 'U_1' } : {}), P(R('R_2', b), S(R('R_3', c), R('R_4', e))));
/** R_4 parallel (R_3 + (R_1 parallel R_2)): Fachkunde Elektrotechnik S. 52, Bild 1 */
const netzB = (a: number, b: number, c: number, e: number) => P(S(R('R_3', c), P(R('R_1', a), R('R_2', b))), R('R_4', e));
/** R_1 in Reihe zu (R_2 parallel R_3) */
const netzC = (a: number, b: number, c: number) => S(R('R_1', a), P(R('R_2', b), R('R_3', c)));
/** zwei Parallelgruppen in Reihe */
const netzD = (a: number, b: number, c: number, e: number) => S(P(R('R_1', a), R('R_2', b)), P(R('R_3', c), R('R_4', e)));

const E12 = [10, 12, 15, 22, 27, 33, 39, 47, 56, 68, 82, 100, 120, 150, 220, 330, 470, 560, 680];

export const AUFGABEN: Task[] = sauber([
  // ======================= Ersatzwiderstand Schritt für Schritt =======================
  task({
    id: 'gm1', karte: 'ersatz', stufe: 1, familie: 'begruenden', src: RB + '141 und ' + FKE + '52',
    title: 'Teilschaltungen erkennen',
    gen: () => ({ typ: pick([0, 1, 2]), o: ord(4, 4) }),
    draw: (p) => schaltung(ohneWert([netzA(1, 1, 1, 1), netzB(1, 1, 1, 1), netzC(1, 1, 1)][p.typ]), { einheit: '' }),
    text: () => 'Du willst den Gesamtwiderstand dieser Schaltung bestimmen und fasst sie Schritt für Schritt zusammen. a) Welche Widerstände fasst du zuerst zusammen? b) Wie viele Schritte brauchst du, bis nur noch ein Widerstand übrig ist?',
    asks: (p) => {
      const F: [string, [string, string][]][] = [
        ['R_3 und R_4 in Reihe', [['R_2 und R_3 parallel', 'Unten an R_3 hängt noch R_4. Parallel wäre R_3 nur, wenn beide Enden an denselben Knoten liegen wie R_2.'], ['R_1 und R_2 in Reihe', 'Zwischen R_1 und R_2 liegt ein Knoten. Dort zweigt Strom ab, also nicht in Reihe.'], ['R_3 und R_4 parallel', 'Zwischen R_3 und R_4 zweigt nichts ab. Derselbe Strom fliesst durch beide: in Reihe.']]],
        ['R_1 und R_2 parallel', [['R_3 und R_4 in Reihe', 'R_4 liegt in einem eigenen Zweig neben der ganzen Gruppe. Er ist mit R_3 nicht in Reihe.'], ['R_3 und R_1 in Reihe', 'Nach R_3 kommt ein Knoten. Durch R_1 fliesst nur ein Teil des Stroms.'], ['R_1 und R_2 in Reihe', 'R_1 und R_2 hängen an denselben zwei Knoten: parallel.']]],
        ['R_2 und R_3 parallel', [['R_1 und R_2 in Reihe', 'Nach R_1 kommt ein Knoten. Durch R_2 fliesst nur ein Teil des Stroms.'], ['R_1 und R_3 parallel', 'R_1 liegt in der Zuleitung. Durch ihn fliesst der ganze Strom.'], ['R_2 und R_3 in Reihe', 'R_2 und R_3 hängen an denselben zwei Knoten: parallel.']]],
      ];
      const n = [3, 3, 2][p.typ];
      const [richtig, falsch] = F[p.typ];
      const anz = ['1', '2', '3', '4'];
      return [
        W('a) zuerst', p.o[0], richtig, falsch),
        W('b) Anzahl Schritte', p.o[1], String(n), anz.filter((x) => x !== String(n)).map((x): [string, string] => [x, `Zähle: Jeder Schritt macht aus einer Reihe oder Parallelgruppe einen Widerstand. Hier sind es ${n}.`])),
      ];
    },
    tipps: () => ['In Reihe: kein Knoten dazwischen, derselbe Strom. Parallel: beide Enden an denselben Knoten.', 'Fang innen an, am weitesten weg von der Quelle.', 'Jeder Schritt macht aus zwei (oder mehr) Widerständen einen.'],
    loesung: (p) => [
      ['a) R_3 + R_4 in Reihe → R_34. b) R_34 parallel R_2 → R_234, dann R_1 dazu: 3 Schritte.', 'a) R_1 parallel R_2 → R_12. b) R_3 + R_12 → R_123, dann parallel zu R_4: 3 Schritte.', 'a) R_2 parallel R_3 → R_23. b) R_1 + R_23 → R: 2 Schritte.'][p.typ],
      'Merke: Die Schaltung von innen nach aussen auflösen (Fachkunde Elektrotechnik S. 52).',
    ],
    erklaerung: (p) => {
      const n = ohneWert([netzA(1, 1, 1, 1), netzB(1, 1, 1, 1), netzC(1, 1, 1)][p.typ]);
      return E(['Suche eine reine Reihe oder eine reine Parallelgruppe aus einzelnen Widerständen.', () => schaltung(n, { einheit: '' })], ...stufen(n, { einheit: '' }, '').filter((_, i) => i % 2 === 0).map(([c, b]): [string, Bild] => [c, b]), ['Am Schluss bleibt ein einziger Widerstand: der Ersatzwiderstand R.', () => schaltung(R('R', undefined, { typ: 'ersatz', w: '' }), { einheit: '' })]);
    },
  }),

  task({
    id: 'gm2', karte: 'ersatz', stufe: 1, familie: 'rechnen', src: RB + '141, Beispiel',
    title: 'Ersatzwiderstand und Leitwert',
    gen: erst({ a: 220, b: 40, c: 10, e: 30 }, () => pick([{ a: 100, b: 60, c: 20, e: 40 }, { a: 47, b: 30, c: 12, e: 18 }, { a: 150, b: 120, c: 22, e: 18 }, { a: 330, b: 100, c: 68, e: 32 }, { a: 82, b: 90, c: 27, e: 63 }])),
    draw: (p) => schaltung(netzA(p.a, p.b, p.c, p.e)),
    text: (p) => `R_1 = ${om(p.a)}, R_2 = ${om(p.b)}, R_3 = ${om(p.c)} und R_4 = ${om(p.e)} sind wie im Bild geschaltet. Berechne Schritt für Schritt a) ${ev('R_34')}, b) ${ev('R_234')}, c) den Gesamtwiderstand ${ev('R')} und d) den Gesamtleitwert G in mS.`,
    asks: (p) => {
      const r34 = p.c + p.e, r234 = par(p.b, r34), R0 = p.a + r234;
      return [{ k: 'a) R_34', unit: 'Ω', v: r34 }, { k: 'b) R_234', unit: 'Ω', v: r234 }, { k: 'c) R', unit: 'Ω', v: R0 }, { k: 'd) G', unit: 'mS', v: 1000 / R0, d: 3 }];
    },
    fehler: (p) => [
      { ask: 1, v: p.b + p.c + p.e, msg: 'R_2 liegt nicht in Reihe zu R_34, sondern parallel: R_234 = R_2 · R_34 : (R_2 + R_34).' },
      { ask: 2, v: p.a + p.b + p.c + p.e, msg: 'Nicht alles liegt in Reihe. R_2 ist parallel zu R_3 + R_4.' },
      { ask: 3, v: 1 / (p.a + par(p.b, p.c + p.e)), msg: 'Das ist G in S. Gefragt ist mS: mal 1000.' },
    ],
    tipps: () => ['Innen anfangen: R_3 und R_4 liegen in Reihe.', 'R_34 liegt parallel zu R_2. Für zwei parallele: Produkt durch Summe.', 'R = R_1 + R_234. Leitwert G = 1 : R (in S).'],
    loesung: (p) => {
      const R0 = ersatz(netzA(p.a, p.b, p.c, p.e));
      return [...wegR(netzA(p.a, p.b, p.c, p.e)), `d) ${eq(`G = 1 : ${ev('R')} = 1 : ${om(R0)} = ${d(1 / R0, 5)} S = ${d(1000 / R0)} mS`)}`];
    },
    erklaerung: (p) => {
      const n = netzA(p.a, p.b, p.c, p.e), R0 = ersatz(n);
      return E([gg(`R_1 = ${om(p.a)}, R_2 = ${om(p.b)}, R_3 = ${om(p.c)}, R_4 = ${om(p.e)}`, 'R_34, R_234, R, G'), () => schaltung(n)], ...stufen(n),
        [`Leitwert: ${eq(`G = 1 : R = 1 : ${om(R0)} = ${d(1000 / R0)} mS`)}. Kontrolle: R ist grösser als R_1, denn R_1 liegt in Reihe.`, () => schaltung(R('R', R0, { typ: 'ersatz' }))]);
    },
  }),

  task({
    id: 'gm3', karte: 'ersatz', stufe: 2, familie: 'rechnen', src: FKE + '52, Bild 1',
    title: 'Von innen nach aussen auflösen',
    gen: erst({ a: 100, b: 220, c: 47, e: 560 }, () => ({ a: pick(E12.slice(9)), b: pick(E12.slice(9)), c: pick(E12.slice(3, 12)), e: pick(E12.slice(12)) })),
    draw: (p) => schaltung(netzB(p.a, p.b, p.c, p.e)),
    text: (p) => `R_1 = ${om(p.a)}, R_2 = ${om(p.b)}, R_3 = ${om(p.c)} und R_4 = ${om(p.e)} sind wie im Bild geschaltet. Berechne a) ${ev('R_12')}, b) ${ev('R_123')} und c) den Ersatzwiderstand ${ev('R')}.`,
    asks: (p) => {
      const r12 = par(p.a, p.b), r123 = p.c + r12;
      return [{ k: 'a) R_12', unit: 'Ω', v: r12 }, { k: 'b) R_123', unit: 'Ω', v: r123 }, { k: 'c) R', unit: 'Ω', v: par(r123, p.e) }];
    },
    fehler: (p) => [
      { ask: 0, v: p.a + p.b, msg: 'R_1 und R_2 liegen parallel, nicht in Reihe.' },
      { ask: 2, v: p.c + par(p.a, p.b) + p.e, msg: 'R_4 liegt parallel zur ganzen Gruppe, nicht in Reihe.' },
    ],
    tipps: () => ['Innen ist die Parallelgruppe R_1 und R_2.', 'R_3 und R_12 liegen in Reihe.', 'R_123 und R_4 liegen parallel. Kontrolle: R ist kleiner als R_4.'],
    loesung: (p) => [...wegR(netzB(p.a, p.b, p.c, p.e)), 'Das Buch rundet die Zwischenwerte (69 Ω, 116 Ω) und kommt auch auf 96 Ω.'].slice(0, p.a === 100 && p.b === 220 && p.c === 47 ? 4 : 3),
    erklaerung: (p) => {
      const n = netzB(p.a, p.b, p.c, p.e);
      return E([gg(`R_1 = ${om(p.a)}, R_2 = ${om(p.b)}, R_3 = ${om(p.c)}, R_4 = ${om(p.e)}`, 'R_12, R_123, R'), () => schaltung(n)], ...stufen(n),
        ['Kontrolle: Der Ersatzwiderstand einer Parallelschaltung ist immer kleiner als der kleinste Zweig. R ist kleiner als R_4 und kleiner als R_123.']);
    },
  }),

  task({
    id: 'gm4', karte: 'ersatz', stufe: 1, familie: 'umgekehrt', src: RB + '268, Aufgaben 1 und 2',
    title: 'Tabelle ergänzen: R_34 und R_234',
    gen: erst({ c: 20, e: 40, c2: 1200, r34: 2200, b: 60 }, () => pick([{ c: 33, e: 47, c2: 2000, r34: 2100, b: 40 }, { c: 12, e: 18, c2: 470, r34: 1000, b: 60 }, { c: 150, e: 50, c2: 680, r34: 1500, b: 600 }, { c: 22, e: 68, c2: 330, r34: 800, b: 180 }])),
    draw: (p) => schaltung(P(R('R_2', p.b), S(R('R_3', p.c), R('R_4', p.e)))),
    text: (p) => `Teil einer gemischten Schaltung: R_3 und R_4 in Reihe, dazu parallel R_2. a) R_3 = ${om(p.c)}, R_4 = ${om(p.e)}: Wie gross ist ${ev('R_34')}? b) Andere Werte: R_3 = ${om(p.c2)} und ${ev('R_34 = ' + om(p.r34))}. Wie gross ist R_4? c) Zurück zu a): R_2 = ${om(p.b)} liegt parallel zu R_34. Wie gross ist ${ev('R_234')}?`,
    asks: (p) => [exaktNum({ k: 'a) R_34', unit: 'Ω', v: p.c + p.e }), exaktNum({ k: 'b) R_4', unit: 'Ω', v: p.r34 - p.c2 }), { k: 'c) R_234', unit: 'Ω', v: par(p.b, p.c + p.e) }],
    fehler: (p) => [
      { ask: 0, v: par(p.c, p.e), msg: 'R_3 und R_4 liegen in Reihe: einfach addieren.' },
      { ask: 1, v: p.r34 + p.c2, msg: 'R_34 = R_3 + R_4, also R_4 = R_34 − R_3.' },
      { ask: 2, v: p.b + p.c + p.e, msg: 'R_2 liegt parallel zu R_34: Produkt durch Summe.' },
    ],
    tipps: () => ['Reihe: R_34 = R_3 + R_4.', 'Umgestellt: R_4 = R_34 − R_3.', 'Parallel: R_234 = R_2 · R_34 : (R_2 + R_34).'],
    loesung: (p) => [
      `a) ${eq(`${ev('R_34')} = R_3 + R_4 = ${om(p.c)} + ${om(p.e)} = ${ev(om(p.c + p.e))}`)}`,
      `b) ${eq(`R_4 = ${ev('R_34')} − R_3 = ${om(p.r34)} − ${om(p.c2)} = ${om(p.r34 - p.c2)}`)}`,
      `c) ${eq(`${ev('R_234')} = R_2 · R_34 : (R_2 + R_34) = ${om(p.b)} · ${om(p.c + p.e)} : ${om(p.b + p.c + p.e)} = ${ev(om(par(p.b, p.c + p.e)))}`)}`,
      'Merke: Bei zwei gleichen parallelen Widerständen ist das Ergebnis die Hälfte.',
    ],
  }),

  task({
    id: 'gm5', karte: 'ersatz', stufe: 3, familie: 'kette', src: RB + '142, Aufgabe 7 (Bild 4)',
    title: 'Netzwerk aus gleichen Widerständen',
    // Buchschaltung (Foto Elias 12.12.): R_5 direkt an U; parallel dazu R_1 in Reihe zu (R_4 parallel (R_2 + R_3)).
    // Mit R: R_23 = 2R, R_234 = 2/3 R, R_1234 = 5/3 R, R_ges = 5/8 R. Buch: U = 12 V, I = 600 mA → R = 32 Ω.
    gen: erst({ U: 12, r: 32 }, () => pick([{ U: 12, r: 16 }, { U: 24, r: 8 }, { U: 24, r: 48 }, { U: 12, r: 40 }, { U: 48, r: 64 }])),
    draw: (p) => schaltung(gm5Netz(), { U: `U = ${p.U} V`, I: `I = ${ma(p.U / (5 * p.r / 8))}` }),
    text: (p) => `In diesem Netzwerk haben alle fünf Widerstände den gleichen Wert R. Gemessen: ${sp('U = ' + p.U + ' V')} und ${st('I = ' + ma(p.U / (5 * p.r / 8)))}. Berechne a) den Gesamtwiderstand, b) einen Einzelwiderstand R, c) die Spannungen ${sp('U_1')}, ${sp('U_3')} und ${sp('U_5')}.`,
    asks: (p) => [{ k: 'a) R_ges', unit: 'Ω', v: 5 * p.r / 8 }, { k: 'b) R', unit: 'Ω', v: p.r }, { k: 'c) U_1', unit: 'V', v: 3 * p.U / 5 }, { k: 'c) U_3', unit: 'V', v: p.U / 5 }, { k: 'c) U_5', unit: 'V', v: p.U }],
    fehler: (p) => [
      { ask: 1, v: p.r / 8, msg: 'Nicht alle fünf liegen in Reihe. Fasse von innen nach aussen zusammen: R_ges = 5/8 · R.' },
      { ask: 4, v: p.U / 2, msg: 'R_5 liegt direkt an den zwei Klemmen. An ihm liegt die ganze Spannung U.' },
      { ask: 3, v: 2 * p.U / 5, msg: 'Das ist die Spannung an R_4. R_2 und R_3 teilen sie sich, jeder bekommt die Hälfte.' },
    ],
    tipps: () => ['Gesamtwiderstand aus der Messung: R_ges = U : I.', 'Von innen nach aussen: R_23 = 2R, mit R_4 parallel: 2/3 · R, mit R_1 in Reihe: 5/3 · R, mit R_5 parallel: 5/8 · R.', 'R_5 liegt direkt an U. Im anderen Zweig teilt sich U im Verhältnis R_1 : R_234 = 1 : 2/3.'],
    loesung: (p) => {
      const Rg = 5 * p.r / 8, Iz = 3 * p.U / (5 * p.r);
      return [
        `a) ${eq(`${ev('R_ges')} = ${sp('U')} : ${st('I')} = ${p.U} V : ${d(p.U / Rg, 4)} A = ${ev(om(Rg))}`)}`,
        `b) ${eq('R_23 = R + R = 2 · R')}, ${eq('R_234 = 2R · R : 3R = 2/3 · R')}, ${eq('R_1234 = R + 2/3 · R = 5/3 · R')}, ${eq('R_ges = 5/3 · R · R : (8/3 · R) = 5/8 · R')}. ${eq(`R = 8 · R_ges : 5 = 8 · ${om(Rg)} : 5 = ${om(p.r)}`)}`,
        `c) R_5 liegt direkt an den Klemmen: ${eq(`${sp('U_5')} = ${sp('U')} = ${sp(p.U + ' V')}`)}. Strom im linken Zweig: ${eq(`${st('I_1')} = ${sp('U')} : R_1234 = ${p.U} V : ${om(5 * p.r / 3)} = ${d(Iz, 4)} A`)}. ${eq(`${sp('U_1')} = ${st('I_1')} · R = ${d(Iz, 4)} A · ${om(p.r)} = ${sp(fmt(3 * p.U / 5) + ' V')}`)}. An R_4 bleiben ${eq(`${p.U} V − ${fmt(3 * p.U / 5)} V = ${fmt(2 * p.U / 5)} V`)}, R_2 und R_3 teilen sie: ${eq(`${sp('U_3')} = ${sp(fmt(p.U / 5) + ' V')}`)}`,
      ];
    },
    erklaerung: (p) => E(...stufen(gm5Netz(p.r)), [`Spannungen: ${sp('U_5')} = U, im linken Zweig ${sp('U_1')} = 3/5 · U und ${sp('U_3')} = 1/5 · U.`, () => schaltung(gm5Netz(p.r), { U: `U = ${p.U} V` })]),
  }),

  task({
    id: 'gm6', karte: 'ersatz', stufe: 1, familie: 'schaetzen', src: KR + ' · Kopfrechnen',
    title: 'Kopfrechnen: gleiche Widerstände',
    gen: () => ({ typ: pick([0, 1, 2, 3]), r: pick([60, 90, 120, 300]) }),
    draw: (p) => {
      const x = (n: string) => R(n, p.r);
      return schaltung([P(S(x('R_1'), x('R_2')), S(x('R_3'), x('R_4'))), S(x('R_1'), P(x('R_2'), x('R_3'))), S(P(x('R_1'), x('R_2')), P(x('R_3'), x('R_4'))), P(x('R_1'), S(x('R_2'), x('R_3')))][p.typ]);
    },
    text: (p) => `Alle Widerstände haben ${om(p.r)}. Bestimme den Ersatzwiderstand ${ev('R')} ohne Taschenrechner.`,
    asks: (p) => [exaktNum({ k: 'R', unit: 'Ω', v: Math.round(p.r * [1, 1.5, 1, 2 / 3][p.typ] * 1e6) / 1e6 })],
    fehler: (p) => [{ ask: 0, v: p.r * [4, 3, 4, 3][p.typ], msg: 'Nicht alle liegen in Reihe. Parallele Gruppen machen den Widerstand kleiner.' }, { ask: 0, v: p.r * [0.25, 1 / 3, 0.25, 1 / 3][p.typ], msg: 'Nicht alle liegen parallel. Schau, welche hintereinander liegen.' }],
    tipps: () => ['Zwei gleiche in Reihe: 2 · R. Zwei gleiche parallel: R : 2.', 'Zwei gleiche Zweige parallel: der Wert eines Zweigs geteilt durch 2.', 'Parallel zu R und 2R: R · 2R : 3R = 2/3 · R.'],
    loesung: (p) => [[
      `Jeder Zweig: ${eq(`R_12 = R_34 = 2 · ${om(p.r)} = ${om(2 * p.r)}`)}. Zwei gleiche Zweige parallel: ${eq(`R = ${om(2 * p.r)} : 2 = ${om(p.r)}`)}`,
      `${eq(`R_23 = ${om(p.r)} : 2 = ${om(p.r / 2)}`)}, ${eq(`R = R_1 + R_23 = ${om(p.r)} + ${om(p.r / 2)} = ${om(1.5 * p.r)}`)}`,
      `${eq(`R_12 = R_34 = ${om(p.r)} : 2 = ${om(p.r / 2)}`)}, ${eq(`R = R_12 + R_34 = ${om(p.r)}`)}`,
      `${eq(`R_23 = 2 · ${om(p.r)} = ${om(2 * p.r)}`)}, ${eq(`R = R_1 · R_23 : (R_1 + R_23) = ${om(p.r)} · ${om(2 * p.r)} : ${om(3 * p.r)} = ${om(2 * p.r / 3)}`)}`,
    ][p.typ]],
  }),

  task({
    id: 'gm7', karte: 'ersatz', stufe: 2, familie: 'fehler', src: KR + ' · Fehler finden',
    title: 'Fehler finden: falsch zusammengefasst',
    gen: () => ({ ...pick([{ a: 100, b: 60, c: 20, e: 40 }, { a: 47, b: 90, c: 30, e: 60 }, { a: 220, b: 120, c: 40, e: 80 }]), o: ord(4) }),
    draw: (p) => schaltung(netzA(p.a, p.b, p.c, p.e)),
    text: (p) => `Mia rechnet für diese Schaltung: «R = R_1 + R_2 + R_3 · R_4 : (R_3 + R_4) = ${om(p.a)} + ${om(p.b)} + ${om(par(p.c, p.e))} = ${om(p.a + p.b + par(p.c, p.e))}.» a) Was ist falsch? b) Wie gross ist ${ev('R')} richtig?`,
    asks: (p) => [
      W('a) Fehler', p.o[0], 'R_3 und R_4 liegen in Reihe, diese Reihe parallel zu R_2', [
        ['R_3 und R_4 liegen parallel, diese Gruppe in Reihe zu R_2', 'Das hat Mia gerechnet. Zwischen R_3 und R_4 zweigt aber nichts ab.'],
        ['R_1 und R_2 liegen parallel, R_3 und R_4 in Reihe dazu', 'R_1 liegt in der Zuleitung. Durch ihn fliesst der ganze Strom.'],
        ['Alle vier liegen in Reihe, es gibt gar keine Parallelgruppe', 'Am Knoten nach R_1 teilt sich der Strom auf zwei Zweige.'],
      ]),
      { k: 'b) R', unit: 'Ω', v: p.a + par(p.b, p.c + p.e) },
    ],
    fehler: (p) => [{ ask: 1, v: p.a + p.b + par(p.c, p.e), msg: 'Das ist Mias Wert. R_3 + R_4 zuerst addieren, dann parallel zu R_2.' }],
    tipps: () => ['Wo teilt sich der Strom? Dort beginnt die Parallelgruppe.', 'Im rechten Zweig liegen R_3 und R_4 hintereinander.', 'R = R_1 + R_2 · R_34 : (R_2 + R_34)'],
    loesung: (p) => wegR(netzA(p.a, p.b, p.c, p.e)),
  }),

  task({
    id: 'gm8', karte: 'ersatz', stufe: 3, familie: 'umgekehrt', src: KR + ' · umgekehrt, nach ' + RB + '142, Aufgabe 2',
    title: 'Welcher Widerstand fehlt?',
    gen: () => {
      const a = pick([47, 100, 150]), b = pick([100, 220, 330]), x = pick([100, 150, 220, 330, 470]);
      return { a, b, R: Math.round((a + par(b, x)) * 10) / 10 };
    },
    draw: (p) => schaltung(S(R('R_1', p.a), P(R('R_2', p.b), R('R_x', undefined, { w: '?' }))), {}),
    text: (p) => `Die Schaltung soll den Gesamtwiderstand ${ev('R = ' + om(p.R))} haben. R_1 = ${om(p.a)} und R_2 = ${om(p.b)} sind eingebaut. Berechne a) den Ersatzwiderstand ${ev('R_2x')} der Parallelgruppe und b) den fehlenden Widerstand R_x.`,
    asks: (p) => { const q = p.R - p.a; return [{ k: 'a) R_2x', unit: 'Ω', v: q }, { k: 'b) R_x', unit: 'Ω', v: (p.b * q) / (p.b - q) }]; },
    fehler: (p) => { const q = p.R - p.a; return [{ ask: 1, v: p.R - p.a - p.b, msg: 'R_x liegt parallel zu R_2, nicht in Reihe. Rückwärts: 1 : R_x = 1 : R_2x − 1 : R_2.' }, { ask: 1, v: q, msg: 'Das ist R_2x, der Ersatz der ganzen Parallelgruppe. R_x ist grösser.' }].filter((f) => f.v > 0); },
    tipps: () => ['Zuerst R_1 abziehen: Der Rest ist die Parallelgruppe.', 'Parallel rückwärts mit den Kehrwerten: 1 : R_x = 1 : R_2x − 1 : R_2.', 'Oder: R_x = R_2 · R_2x : (R_2 − R_2x).'],
    loesung: (p) => {
      const q = p.R - p.a, x = (p.b * q) / (p.b - q);
      return [
        `a) ${eq(`${ev('R_2x')} = ${ev('R')} − R_1 = ${om(p.R)} − ${om(p.a)} = ${ev(om(q))}`)}`,
        `b) ${eq('1 : R_x = 1 : R_2x − 1 : R_2')} → ${eq(`R_x = R_2 · R_2x : (R_2 − R_2x) = ${om(p.b)} · ${om(q)} : ${om(p.b - q)} = ${om(x)}`)}`,
        `Kontrolle: ${eq(`${om(p.a)} + ${om(p.b)} · ${om(x)} : ${om(p.b + x)} = ${om(p.a + par(p.b, x))}`)}`,
      ];
    },
  }),

  // ======================= Ströme und Spannungen pro Zweig =======================
  task({
    id: 'gm9', karte: 'zweig', stufe: 2, familie: 'kette', src: RB + '141, Beispiel d) und e)',
    title: 'Alle Teilspannungen und Teilströme',
    gen: erst({ a: 220, b: 40, c: 10, e: 30, U: 24 }, () => pick([{ a: 100, b: 60, c: 20, e: 40, U: 26 }, { a: 50, b: 30, c: 12, e: 18, U: 13 }, { a: 80, b: 120, c: 15, e: 25, U: 22 }, { a: 150, b: 100, c: 40, e: 60, U: 40 }])),
    draw: (p) => schaltung(S(R('R_1', p.a, { u: 'U_1' }), P(R('R_2', p.b, { i: 'I_2' }), S(R('R_3', p.c, { u: 'U_3' }), R('R_4', p.e)))), { U: `U = ${p.U} V`, I: 'I = ?' }),
    text: (p) => `R_1 = ${om(p.a)}, R_2 = ${om(p.b)}, R_3 = ${om(p.c)} und R_4 = ${om(p.e)} liegen an ${sp('U = ' + p.U + ' V')}. Berechne a) den Gesamtstrom ${st('I')} in mA, b) ${sp('U_1')}, c) ${sp('U_2')} an der Parallelgruppe, d) ${sp('U_3')} und e) ${st('I_2')} in mA.`,
    asks: (p) => {
      const R0 = ersatz(netzA(p.a, p.b, p.c, p.e)), I = p.U / R0, u1 = I * p.a, u2 = p.U - u1;
      return [{ k: 'a) I', unit: 'mA', v: I * 1000 }, { k: 'b) U_1', unit: 'V', v: u1 }, { k: 'c) U_2', unit: 'V', v: u2 }, { k: 'd) U_3', unit: 'V', v: (u2 * p.c) / (p.c + p.e) }, { k: 'e) I_2', unit: 'mA', v: (u2 / p.b) * 1000 }];
    },
    fehler: (p) => {
      const R0 = ersatz(netzA(p.a, p.b, p.c, p.e)), I = p.U / R0, u2 = p.U - I * p.a;
      return [
        { ask: 2, v: p.U, msg: 'An der Parallelgruppe liegt nicht die ganze Spannung. Ziehe U_1 ab.' },
        { ask: 3, v: I * p.c, msg: 'Durch R_3 fliesst nicht der ganze Strom I, nur I_34. Teile U_2 im Verhältnis R_3 : R_34.' },
        { ask: 4, v: (p.U / p.b) * 1000, msg: 'An R_2 liegt U_2, nicht U.' },
      ].filter((f) => f.v > 0 && u2 > 0);
    },
    tipps: () => ['Zuerst R ausrechnen (R_34, R_234, R), dann I = U : R.', 'Durch R_1 fliesst der ganze Strom: U_1 = I · R_1. Der Rest liegt an der Parallelgruppe: U_2 = U − U_1.', 'U_3 : U_2 = R_3 : R_34. I_2 = U_2 : R_2.'],
    loesung: (p) => {
      const n = netzA(p.a, p.b, p.c, p.e), R0 = ersatz(n), I = p.U / R0, u1 = I * p.a, u2 = p.U - u1, u3 = (u2 * p.c) / (p.c + p.e), i2 = u2 / p.b;
      return [
        ...wegR(n),
        `a) ${eq(`${st('I')} = ${sp('U')} : R = ${p.U} V : ${om(R0)} = ${d(I, 4)} A = ${st(ma(I))}`)}`,
        `b) ${eq(`${sp('U_1')} = ${st('I')} · R_1 = ${d(I, 4)} A · ${om(p.a)} = ${sp(fmt(u1) + ' V')}`)}`,
        `c) ${eq(`${sp('U_2')} = ${sp('U')} − ${sp('U_1')} = ${p.U} V − ${fmt(u1)} V = ${sp(fmt(u2) + ' V')}`)}. Diese Spannung liegt an R_2 und an R_3 + R_4.`,
        `d) ${eq(`${sp('U_3')} = ${sp('U_2')} · R_3 : R_34 = ${fmt(u2)} V · ${om(p.c)} : ${om(p.c + p.e)} = ${sp(fmt(u3) + ' V')}`)}, ${eq(`${sp('U_4')} = ${fmt(u2 - u3)} V`)}`,
        `e) ${eq(`${st('I_2')} = ${sp('U_2')} : R_2 = ${fmt(u2)} V : ${om(p.b)} = ${st(ma(i2))}`)}, ${eq(`${st('I_34')} = ${st('I')} − ${st('I_2')} = ${st(ma(I - i2))}`)}`,
      ];
    },
    erklaerung: (p) => {
      const n = netzA(p.a, p.b, p.c, p.e), R0 = ersatz(n), I = p.U / R0, u1 = I * p.a, u2 = p.U - u1, u3 = (u2 * p.c) / (p.c + p.e), i2 = u2 / p.b;
      const o = { U: `U = ${p.U} V` };
      return E(
        [gg(`R_1 … R_4, U = ${p.U} V`, 'I, U_1, U_2, U_3, I_2'), () => schaltung(n, o)],
        ...stufen(n, o),
        [`Ohmsches Gesetz für die ganze Schaltung: ${eq(`I = U : R = ${p.U} V : ${om(R0)} = ${ma(I)}`)}`, () => schaltung(R('R', R0, { typ: 'ersatz' }), { ...o, I: `I = ${ma(I)}` })],
        [`Jetzt rückwärts aufklappen. Durch R_1 fliesst der ganze Strom: ${eq(`U_1 = ${fmt(u1)} V`)}. Der Rest bleibt für die Parallelgruppe: ${eq(`U_2 = ${fmt(u2)} V`)}`, () => schaltung(S(R('R_1', p.a, { u: `U_1 = ${fmt(u1)} V` }), R('R_234', par(p.b, p.c + p.e), { typ: 'ersatz', u: `U_2 = ${fmt(u2)} V` })), { ...o, I: `I = ${ma(I)}` })],
        [`U_2 liegt an beiden Zweigen. ${eq(`I_2 = U_2 : R_2 = ${ma(i2)}`)} und ${eq(`U_3 = U_2 · R_3 : R_34 = ${fmt(u3)} V`)}`, () => schaltung(S(R('R_1', p.a), P(R('R_2', p.b, { i: `I_2 = ${ma(i2)}` }), S(R('R_3', p.c, { u: `U_3 = ${fmt(u3)} V` }), R('R_4', p.e)))), { ...o, I: `I = ${ma(I)}` })],
        [`Kontrolle mit der Knotenregel: ${eq(`I_2 + I_34 = ${ma(i2)} + ${ma(I - i2)} = ${ma(I)}`)}`],
      );
    },
  }),

  task({
    id: 'gm10', karte: 'zweig', stufe: 2, familie: 'rechnen', src: FKE + '52, Bild 1 (mit Spannung)',
    title: 'Ströme in der verschachtelten Schaltung',
    gen: erst({ a: 100, b: 220, c: 47, e: 560, U: 24 }, () => ({ a: pick([100, 150, 220]), b: pick([150, 220, 330]), c: pick([47, 68, 82]), e: pick([330, 470, 560]), U: pick([12, 24]) })),
    draw: (p) => schaltung(P(S(R('R_3', p.c, { i: 'I_3' }), P(R('R_1', p.a, { i: 'I_1' }), R('R_2', p.b))), R('R_4', p.e, { i: 'I_4' })), { U: `U = ${p.U} V`, I: 'I' }),
    text: (p) => `Die Schaltung (R_1 = ${om(p.a)}, R_2 = ${om(p.b)}, R_3 = ${om(p.c)}, R_4 = ${om(p.e)}) liegt an ${sp('U = ' + p.U + ' V')}. Berechne in mA a) den Strom ${st('I_4')}, b) den Strom ${st('I_3')} durch den oberen Zweig, c) in V die Spannung ${sp('U_12')} an der Gruppe R_1 ∥ R_2 und d) in mA den Strom ${st('I_1')}.`,
    asks: (p) => {
      const r12 = par(p.a, p.b), i3 = p.U / (p.c + r12), u12 = i3 * r12;
      return [{ k: 'a) I_4', unit: 'mA', v: (1000 * p.U) / p.e }, { k: 'b) I_3', unit: 'mA', v: 1000 * i3 }, { k: 'c) U_12', unit: 'V', v: u12 }, { k: 'd) I_1', unit: 'mA', v: (1000 * u12) / p.a }];
    },
    fehler: (p) => [
      { ask: 1, v: (1000 * p.U) / p.c, msg: 'Durch R_3 fliesst der Strom des ganzen oberen Zweigs. Teile durch R_123 = R_3 + R_12, nicht nur durch R_3.' },
      { ask: 2, v: p.U, msg: 'Ein Teil der Spannung fällt schon an R_3 ab. U_12 = I_3 · R_12.' },
    ],
    tipps: () => ['R_4 liegt allein an der ganzen Spannung: I_4 = U : R_4.', 'Der obere Zweig hat R_123 = R_3 + R_12 und liegt auch an U.', 'U_12 = I_3 · R_12, dann I_1 = U_12 : R_1.'],
    loesung: (p) => {
      const r12 = par(p.a, p.b), i3 = p.U / (p.c + r12), u12 = i3 * r12;
      return [
        `a) ${eq(`${st('I_4')} = ${sp('U')} : R_4 = ${p.U} V : ${om(p.e)} = ${st(ma(p.U / p.e))}`)}`,
        `b) ${eq(`R_12 = R_1 · R_2 : (R_1 + R_2) = ${om(r12)}`)}, ${eq(`${st('I_3')} = ${sp('U')} : (R_3 + R_12) = ${p.U} V : ${om(p.c + r12)} = ${st(ma(i3))}`)}`,
        `c) ${eq(`${sp('U_12')} = ${st('I_3')} · R_12 = ${d(i3, 4)} A · ${om(r12)} = ${sp(fmt(u12) + ' V')}`)}`,
        `d) ${eq(`${st('I_1')} = ${sp('U_12')} : R_1 = ${fmt(u12)} V : ${om(p.a)} = ${st(ma(u12 / p.a))}`)}. Gesamtstrom: ${eq(`I = I_3 + I_4 = ${ma(i3 + p.U / p.e)}`)}`,
      ];
    },
  }),

  task({
    id: 'gm11', karte: 'zweig', stufe: 3, familie: 'umgekehrt', src: KR + ' · umgekehrt (Grundform: Parallelschaltung p26)',
    title: 'Unbekannten Zweig aus der Messung bestimmen',
    gen: () => pick([{ a: 40, b: 60, U: 12, I: 0.2 }, { a: 10, b: 30, U: 24, I: 1.2 }, { a: 50, b: 120, U: 24, I: 0.3 }, { a: 22, b: 60, U: 37, I: 1 }, { a: 100, b: 300, U: 30, I: 0.15 }, { a: 25, b: 40, U: 33, I: 1 }]),
    draw: (p) => schaltung(S(R('R_1', p.a), P(R('R_2', p.b), R('R_3', undefined, { w: '?' }))), { U: `U = ${p.U} V`, I: `I = ${fmt(p.I)} A` }),
    text: (p) => `R_1 = ${om(p.a)} liegt in Reihe zu R_2 = ${om(p.b)} ∥ R_3. An ${sp('U = ' + p.U + ' V')} misst du den Gesamtstrom ${st('I = ' + fmt(p.I) + ' A')}. Berechne a) ${sp('U_1')}, b) ${sp('U_2')} an der Parallelgruppe, c) den Teilstrom ${st('I_3')} und d) R_3.`,
    asks: (p) => {
      const u1 = p.I * p.a, u2 = p.U - u1, i3 = p.I - u2 / p.b;
      return [{ k: 'a) U_1', unit: 'V', v: u1 }, { k: 'b) U_2', unit: 'V', v: u2 }, { k: 'c) I_3', unit: 'A', v: i3, d: 3 }, { k: 'd) R_3', unit: 'Ω', v: u2 / i3 }];
    },
    fehler: (p) => {
      const u2 = p.U - p.I * p.a;
      return [{ ask: 2, v: u2 / p.b, msg: 'Das ist I_2. I_3 ist der Rest: I_3 = I − I_2.' }, { ask: 3, v: p.U / p.I - p.a - p.b, msg: 'R_3 liegt parallel zu R_2, nicht in Reihe.' }].filter((f) => f.v > 0);
    },
    tipps: () => ['Durch R_1 fliesst der gemessene Gesamtstrom.', 'U_2 = U − U_1 liegt an R_2 und an R_3.', 'I_2 = U_2 : R_2, I_3 = I − I_2, R_3 = U_2 : I_3.'],
    loesung: (p) => {
      const u1 = p.I * p.a, u2 = p.U - u1, i2 = u2 / p.b, i3 = p.I - i2;
      return [
        `a) ${eq(`${sp('U_1')} = ${st('I')} · R_1 = ${fmt(p.I)} A · ${om(p.a)} = ${sp(fmt(u1) + ' V')}`)}`,
        `b) ${eq(`${sp('U_2')} = ${sp('U')} − ${sp('U_1')} = ${p.U} V − ${fmt(u1)} V = ${sp(fmt(u2) + ' V')}`)}`,
        `c) ${eq(`${st('I_2')} = ${sp('U_2')} : R_2 = ${d(i2)} A`)}, ${eq(`${st('I_3')} = ${st('I')} − ${st('I_2')} = ${fmt(p.I)} A − ${d(i2)} A = ${st(d(i3) + ' A')}`)}`,
        `d) ${eq(`R_3 = ${sp('U_2')} : ${st('I_3')} = ${fmt(u2)} V : ${d(i3)} A = ${om(u2 / i3)}`)}`,
      ];
    },
  }),

  task({
    id: 'gm12', karte: 'zweig', stufe: 1, familie: 'begruenden', src: FKM() + ' und ' + RB + '141',
    title: 'Wo fliesst der grösste Strom?',
    gen: () => ({ a: pick([22, 47, 100]), b: pick([220, 330, 470]), c: pick([47, 68, 100]), o: ord(4, 3, 4) }),
    draw: (p) => schaltung(netzC(p.a, p.b, p.c), { U: 'U', I: 'I' }),
    text: () => 'Schau die Schaltung an und antworte ohne zu rechnen.',
    asks: (p) => [
      W('a) Den ganzen Strom I führt', p.o[0], 'R_1', [['R_2', 'Vor R_2 liegt ein Knoten. Dort teilt sich der Strom auf.'], ['R_3', 'Vor R_3 liegt ein Knoten. Dort teilt sich der Strom auf.'], ['keiner der drei', 'R_1 liegt in der Zuleitung. Durch ihn fliesst alles.']]),
      W('b) Den grösseren Teilstrom führt', p.o[1], 'R_3', [['R_2', `R_2 ist grösser (${om(p.b)}). Bei gleicher Spannung fliesst durch den grösseren Widerstand weniger Strom.`], ['beide gleich viel', 'Gleich viel nur bei gleichen Widerständen.']]),
      W('c) Die gleiche Spannung haben', p.o[2], 'R_2 und R_3', [['R_1 und R_2', 'R_1 und R_2 liegen in Reihe. Sie teilen sich die Spannung.'], ['R_1 und R_3', 'R_1 und R_3 liegen in Reihe. Sie teilen sich die Spannung.'], ['alle drei Widerstände', 'Nur die Parallelgruppe hat gleiche Spannung.']]),
    ],
    tipps: () => ['Durch ein Bauteil in der Zuleitung fliesst der ganze Strom.', 'Parallel: gleiche Spannung. Der kleinere Widerstand bekommt den grösseren Strom.', 'Gleiche Spannung haben Bauteile, die an denselben zwei Knoten hängen.'],
    loesung: () => ['a) R_1 liegt in der Zuleitung: I = I_1.', 'b) Parallel ist die Spannung gleich. Der kleinere Widerstand R_3 bekommt den grösseren Strom: I_2 : I_3 = R_3 : R_2.', 'c) R_2 und R_3 hängen an denselben zwei Knoten: U_2 = U_3.'],
  }),

  task({
    id: 'gm13', karte: 'zweig', stufe: 3, familie: 'kette', src: TB + '54 (Spannungsabfall in Leitern)',
    title: 'Zwei Geräte an einer langen Zuleitung',
    gen: erst({ rl: 0.5, ra: 46, rb: 92, U: 230 }, () => ({ rl: pick([0.2, 0.4, 0.6, 0.8]), ra: pick([23, 46, 53]), rb: pick([46, 92, 115]), U: 230 })),
    draw: (p) => schaltung(S(R('R_Ltg', p.rl), P(R('R_a', p.ra), R('R_b', p.rb)), R('R_Ltg', p.rl)), { U: `U = ${p.U} V`, I: 'I = ?' }),
    text: (p) => `Zwei Heizgeräte (R_a = ${om(p.ra)}, R_b = ${om(p.rb)}) hängen parallel am Ende einer langen Zuleitung. Hin- und Rückleitung haben je ${'R_Ltg = ' + fmt(p.rl) + ' Ω'}. Klemmenspannung ${sp('U = ' + p.U + ' V')}. Berechne a) den Ersatzwiderstand ${ev('R_ab')} der Geräte, b) den Strom ${st('I')}, c) den Spannungsabfall ${sp('U_a')} in der Leitung und d) die Spannung ${sp('U_v')} an den Geräten.`,
    asks: (p) => {
      const rab = par(p.ra, p.rb), I = p.U / (rab + 2 * p.rl);
      return [{ k: 'a) R_ab', unit: 'Ω', v: rab }, { k: 'b) I', unit: 'A', v: I }, { k: 'c) U_a', unit: 'V', v: 2 * I * p.rl }, { k: 'd) U_v', unit: 'V', v: p.U - 2 * I * p.rl }];
    },
    fehler: (p) => {
      const rab = par(p.ra, p.rb), I = p.U / (rab + 2 * p.rl);
      return [{ ask: 2, v: I * p.rl, msg: 'Der Strom fliesst hin und zurück: U_a = 2 · I · R_Ltg.' }, { ask: 1, v: p.U / rab, msg: 'Die Leitung liegt in Reihe zu den Geräten. Zähle 2 · R_Ltg dazu.' }];
    },
    tipps: () => ['Die Geräte liegen parallel, die Leitungen in Reihe dazu.', 'R = 2 · R_Ltg + R_ab, I = U : R.', 'Tabellenbuch: U_a = 2 · I · R_Ltg und U_v = U − U_a.'],
    loesung: (p) => {
      const rab = par(p.ra, p.rb), Rg = rab + 2 * p.rl, I = p.U / Rg, ua = 2 * I * p.rl;
      return [
        `a) ${eq(`${ev('R_ab')} = R_a · R_b : (R_a + R_b) = ${om(p.ra)} · ${om(p.rb)} : ${om(p.ra + p.rb)} = ${ev(om(rab))}`)}`,
        `b) ${eq(`R = 2 · R_Ltg + R_ab = ${om(Rg)}`)}, ${eq(`${st('I')} = ${sp('U')} : R = ${p.U} V : ${om(Rg)} = ${st(fmt(I) + ' A')}`)}`,
        `c) ${eq(`${sp('U_a')} = 2 · ${st('I')} · R_Ltg = 2 · ${fmt(I)} A · ${fmt(p.rl)} Ω = ${sp(fmt(ua) + ' V')}`)}`,
        `d) ${eq(`${sp('U_v')} = ${sp('U')} − ${sp('U_a')} = ${p.U} V − ${fmt(ua)} V = ${sp(fmt(p.U - ua) + ' V')}`)}. Die Leitung «klaut» Spannung: Die Geräte heizen etwas weniger.`,
      ];
    },
  }),

  task({
    id: 'gm14', karte: 'zweig', stufe: 1, familie: 'begruenden', src: RB + '268, Aufgabe 4 (eigene Schaltung)',
    title: 'Zwei gleiche Lampen: welche leuchtet heller?',
    gen: () => ({ o: ord(3, 4, 3) }),
    draw: () => schaltung(S(R('L_1', undefined, { typ: 'lampe', w: '' }), P(R('R_2', undefined, { w: '' }), S(R('L_2', undefined, { typ: 'lampe', w: '' }), R('R_4', undefined, { w: '' })))), { U: 'U' }),
    text: () => 'Die Lampen L_1 und L_2 sind gleich. a) Welche Lampe leuchtet heller? b) Wo schliesst du den Strommesser an, um den Strom durch L_2 zu messen? c) Wie wird L_2 heller?',
    asks: (p) => [
      W('a) heller', p.o[0], 'L_1, durch sie fliesst der ganze Strom', [['L_2, sie liegt näher beim Minuspol', 'Die Lage zum Pol spielt keine Rolle. Es zählt der Strom durch die Lampe.'], ['beide gleich, sie sind ja gleich gebaut', 'Gleich gebaut, aber nicht gleicher Strom. Der Strom teilt sich nach L_1 auf.']]),
      W('b) Strommesser', p.o[1], 'in Reihe direkt vor L_2', [['parallel direkt an L_2', 'Ein Strommesser hat fast keinen Widerstand. Parallel würde er L_2 kurzschliessen.'], ['in Reihe direkt vor L_1', 'Dort misst du den Gesamtstrom, nicht den Strom durch L_2.'], ['parallel direkt an R_2', 'Parallel zu R_2 schliesst er R_2 kurz und misst keinen Zweigstrom.']]),
      W('c) L_2 heller', p.o[2], 'R_4 kleiner machen', [['R_4 grösser machen', 'Mehr Widerstand im Zweig gibt weniger Strom durch L_2.'], ['R_2 kleiner machen', 'Ein kleineres R_2 senkt die Spannung an der Parallelgruppe. L_2 wird dunkler.']]),
    ],
    tipps: () => ['Helligkeit hängt vom Strom durch die Lampe ab.', 'Strommesser immer in Reihe zum Bauteil, Spannungsmesser parallel.', 'Weniger Widerstand im Zweig von L_2 lässt mehr Strom hindurch.'],
    loesung: () => ['a) I = I_2 + I_L2: Durch L_1 fliesst mehr als durch L_2.', 'b) Strommesser in Reihe in den Zweig von L_2.', 'c) R_4 verkleinern (oder R_2 vergrössern, dann bleibt mehr Spannung für die Parallelgruppe).'],
  }),

  // ======================= Messschaltung mit Schaltern =======================
  task({
    id: 'gm15', karte: 'schalter', stufe: 1, familie: 'waswaere', src: KR + ' · nach Buch 3.7.1, Nr. 11 (Reihenschaltung r17)',
    title: 'Schalter überbrückt einen Widerstand',
    gen: () => ({ o: ord(3, 3, 3) }),
    draw: () => schaltung(S(R('R_1', undefined, { w: '' }), R('R_2', undefined, { w: '', sch: 'S_1' }), R('R_3', undefined, { w: '' })), { U: 'U', I: 'I' }),
    text: () => 'Der Schalter S_1 liegt parallel zu R_2. Er ist offen. Was passiert, wenn du ihn schliesst?',
    asks: (p) => [
      W('a) Gesamtwiderstand', p.o[0], 'wird kleiner', [['wird grösser', 'Ein geschlossener Schalter ist ein Draht mit fast 0 Ω. R_2 wird überbrückt und zählt nicht mehr.'], ['bleibt gleich', 'Der Strom nimmt den Weg ohne Widerstand über den Schalter. R_2 fällt weg.']]),
      W('b) Gesamtstrom I', p.o[1], 'wird grösser', [['wird kleiner', 'Weniger Widerstand bei gleicher Spannung gibt mehr Strom: I = U : R.'], ['bleibt gleich', 'Der Strom hängt vom Gesamtwiderstand ab, und der ändert sich.']]),
      W('c) Spannung an R_1', p.o[2], 'wird grösser', [['wird kleiner', 'Durch R_1 fliesst jetzt mehr Strom: U_1 = I · R_1 steigt.'], ['wird null', 'Null wird die Spannung an R_2, nicht an R_1.']]),
    ],
    tipps: () => ['Ein geschlossener Schalter hat fast 0 Ω.', 'Parallel zu 0 Ω ist der Ersatzwiderstand 0 Ω: R_2 ist kurzgeschlossen.', 'I = U : R. U_1 = I · R_1.'],
    loesung: () => ['Geschlossen: R = R_1 + R_3 statt R_1 + R_2 + R_3. Der Strom steigt, U_1 und U_3 steigen, U_2 wird 0 V.', 'So funktioniert die Messschaltung im Kapitel Reihenschaltung (r17): Jeder Schalter überbrückt einen Widerstand.'],
  }),

  task({
    id: 'gm16', karte: 'schalter', stufe: 3, familie: 'rechnen', src: 'nach Buch 3.7.1, Nr. 11 b) (a) siehe Reihenschaltung r17)',
    title: 'Messschaltung: je zwei Schalter zu',
    gen: erst({ r1: 28.8, r2: 24, r3: 20, r4: 100, U: 10 }, () => ({ r1: pick([10, 15, 22, 33]), r2: pick([12, 18, 27, 39]), r3: pick([20, 30, 47]), r4: pick([50, 100, 150]), U: pick([6, 10, 12]) })),
    draw: (p) => schaltung(S(R('R_1', p.r1, { sch: 'S_1' }), R('R_2', p.r2, { sch: 'S_2' }), R('R_3', p.r3, { sch: 'S_3' }), R('R_4', p.r4)), { U: `U = ${p.U} V` }),
    text: (p) => `In der Messschaltung überbrücken die Schalter S_1 bis S_3 die Widerstände R_1 = ${om(p.r1)}, R_2 = ${om(p.r2)} und R_3 = ${om(p.r3)}. R_4 = ${om(p.r4)}, ${sp('U = ' + p.U + ' V')}. Berechne den Strom in mA, wenn a) S_1 und S_2, b) S_1 und S_3, c) S_2 und S_3 geschlossen sind.`,
    asks: (p) => [{ k: 'a) I (S_1, S_2 zu)', unit: 'mA', v: (1000 * p.U) / (p.r3 + p.r4) }, { k: 'b) I (S_1, S_3 zu)', unit: 'mA', v: (1000 * p.U) / (p.r2 + p.r4) }, { k: 'c) I (S_2, S_3 zu)', unit: 'mA', v: (1000 * p.U) / (p.r1 + p.r4) }],
    fehler: (p) => [{ ask: 0, v: (1000 * p.U) / (p.r1 + p.r2 + p.r4), msg: 'Umgekehrt: Geschlossene Schalter überbrücken ihre Widerstände. Übrig bleiben die mit offenem Schalter.' }],
    tipps: () => ['Ein geschlossener Schalter schliesst seinen Widerstand kurz.', 'Es zählen nur die Widerstände mit offenem Schalter und R_4.', 'I = U : (R_offen + R_4)'],
    loesung: (p) => [
      `a) Nur R_3 und R_4 wirken: ${eq(`${st('I')} = ${sp('U')} : (R_3 + R_4) = ${p.U} V : ${om(p.r3 + p.r4)} = ${st(fmt((1000 * p.U) / (p.r3 + p.r4)) + ' mA')}`)}`,
      `b) ${eq(`${st('I')} = ${sp('U')} : (R_2 + R_4) = ${p.U} V : ${om(p.r2 + p.r4)} = ${st(fmt((1000 * p.U) / (p.r2 + p.r4)) + ' mA')}`)}`,
      `c) ${eq(`${st('I')} = ${sp('U')} : (R_1 + R_4) = ${p.U} V : ${om(p.r1 + p.r4)} = ${st(fmt((1000 * p.U) / (p.r1 + p.r4)) + ' mA')}`)}`,
      p.r4 === 100 && p.r1 === 28.8 ? 'Mit den Buchwerten aus r17 (R_1 = 28,8 Ω, R_2 = 24 Ω, R_3 = 20 Ω): 83,3 mA, 80,6 mA und 77,6 mA.' : 'Je kleiner der übrige Widerstand, desto grösser der Strom.',
    ],
  }),

  task({
    id: 'gm17', karte: 'schalter', stufe: 2, familie: 'rechnen', src: FKE + '53, Bild 2 (Versuch)',
    title: 'Messschaltung: Last zuschalten',
    gen: erst({ r1: 50, r2: 50, rl: 47, U: 24 }, () => ({ r1: pick([40, 60, 100]), r2: pick([40, 60, 100]), rl: pick([33, 47, 68, 100]), U: pick([12, 24]) })),
    draw: (p) => schaltung(S(AM, R('R_1', p.r1), P(R('R_2', p.r2), S(Sch('S_1'), R('R_L', p.rl))) ), { U: `U = ${p.U} V`, I: 'I' }),
    text: (p) => `Ein Stellwiderstand ist am Schleifer in R_1 = ${om(p.r1)} und R_2 = ${om(p.r2)} geteilt (Spannungsteiler). Mit S_1 schaltest du die Last R_L = ${om(p.rl)} parallel zu R_2. ${sp('U = ' + p.U + ' V')}. Berechne a) ${sp('U_20')} bei offenem S_1 (Leerlauf), b) ${sp('U_2')} bei geschlossenem S_1 und c) den Strom ${st('I')} bei geschlossenem S_1.`,
    asks: (p) => { const r2l = par(p.r2, p.rl); return [{ k: 'a) U_20', unit: 'V', v: (p.U * p.r2) / (p.r1 + p.r2) }, { k: 'b) U_2', unit: 'V', v: (p.U * r2l) / (p.r1 + r2l) }, { k: 'c) I', unit: 'A', v: p.U / (p.r1 + r2l), d: 3 }]; },
    fehler: (p) => [{ ask: 1, v: (p.U * p.r2) / (p.r1 + p.r2), msg: 'Das ist der Leerlauf. Mit Last liegt R_L parallel zu R_2: R_2L ist kleiner.' }, { ask: 2, v: p.U / (p.r1 + p.r2), msg: 'Das ist der Strom bei offenem Schalter.' }],
    tipps: () => ['Offen: einfache Reihenschaltung, U_20 = U · R_2 : (R_1 + R_2).', 'Geschlossen: R_2L = R_2 · R_L : (R_2 + R_L).', 'U_2 = U · R_2L : (R_1 + R_2L), I = U : (R_1 + R_2L).'],
    loesung: (p) => {
      const r2l = par(p.r2, p.rl);
      return [
        `a) ${eq(`${sp('U_20')} = ${sp('U')} · R_2 : (R_1 + R_2) = ${p.U} V · ${om(p.r2)} : ${om(p.r1 + p.r2)} = ${sp(fmt((p.U * p.r2) / (p.r1 + p.r2)) + ' V')}`)}`,
        `b) ${eq(`R_2L = R_2 · R_L : (R_2 + R_L) = ${om(r2l)}`)}, ${eq(`${sp('U_2')} = ${sp('U')} · R_2L : (R_1 + R_2L) = ${sp(fmt((p.U * r2l) / (p.r1 + r2l)) + ' V')}`)}`,
        `c) ${eq(`${st('I')} = ${sp('U')} : (R_1 + R_2L) = ${p.U} V : ${om(p.r1 + r2l)} = ${st(d(p.U / (p.r1 + r2l)) + ' A')}`)}. Offen waren es ${d(p.U / (p.r1 + p.r2))} A.`,
        'Wie im Versuch im Buch: Schalter zu → U_2 kleiner, Gesamtstrom grösser.',
      ];
    },
  }),

  task({
    id: 'gm18', karte: 'schalter', stufe: 3, familie: 'waswaere', src: KR + ' · Schalter umlegen',
    title: 'Was wäre wenn: Schalter schliesst die Gruppe kurz',
    gen: () => ({ a: pick([100, 150, 220]), b: pick([100, 220, 330]), c: pick([150, 330, 470]), U: pick([12, 24]), o: ord(3) }),
    draw: (p) => schaltung(S(R('R_1', p.a), P(R('R_2', p.b), R('R_3', p.c), Sch('S_1'))), { U: `U = ${p.U} V`, I: 'I' }),
    text: (p) => `R_1 = ${om(p.a)}, R_2 = ${om(p.b)}, R_3 = ${om(p.c)}, ${sp('U = ' + p.U + ' V')}. Der Schalter S_1 liegt parallel zu R_2 und R_3. Berechne den Strom ${st('I')} in mA a) bei offenem und b) bei geschlossenem S_1. c) Was passiert bei geschlossenem S_1 mit dem Strom durch R_2?`,
    asks: (p) => [
      { k: 'a) I offen', unit: 'mA', v: (1000 * p.U) / (p.a + par(p.b, p.c)) },
      { k: 'b) I zu', unit: 'mA', v: (1000 * p.U) / p.a },
      W('c) Strom durch R_2', p.o[0], 'wird null', [['wird grösser', 'Der ganze Strom nimmt den Weg über den Schalter (0 Ω). An R_2 liegt 0 V.'], ['bleibt gleich', 'Die Spannung an der Parallelgruppe fällt auf 0 V. Ohne Spannung kein Strom.']]),
    ],
    fehler: (p) => [{ ask: 1, v: (1000 * p.U) / (p.a + p.b + p.c), msg: 'Der Schalter liegt parallel, nicht in Reihe. Geschlossen überbrückt er R_2 und R_3.' }],
    tipps: () => ['Offen: R = R_1 + R_2 · R_3 : (R_2 + R_3).', 'Zu: Parallel zu 0 Ω ist der Ersatz 0 Ω. Es bleibt nur R_1.', 'I = U : R'],
    loesung: (p) => [
      `a) ${eq(`R = R_1 + R_23 = ${om(p.a)} + ${om(par(p.b, p.c))} = ${om(p.a + par(p.b, p.c))}`)}, ${eq(`${st('I')} = ${sp('U')} : R = ${st(fmt((1000 * p.U) / (p.a + par(p.b, p.c))) + ' mA')}`)}`,
      `b) ${eq(`${st('I')} = ${sp('U')} : R_1 = ${p.U} V : ${om(p.a)} = ${st(fmt((1000 * p.U) / p.a) + ' mA')}`)}`,
      'c) Die Gruppe ist kurzgeschlossen: 0 V, kein Strom durch R_2 und R_3. Achtung: Ohne R_1 wäre das ein Kurzschluss der Quelle.',
    ],
  }),

  // ======================= Belasteter Spannungsteiler =======================
  task({
    id: 'gm19', karte: 'teiler', stufe: 1, familie: 'rechnen', src: FKE + '53, Beispiel (mit Last)',
    title: 'Belasteter Spannungsteiler ist gemischt',
    gen: erst({ a: 82, b: 220, rl: 220, U: 40 }, () => ({ a: pick([47, 82, 100, 150]), b: pick([100, 150, 220]), rl: pick([100, 220, 470]), U: pick([12, 24, 40]) })),
    draw: (p) => schaltung(S(R('R_1', p.a), { ...P(R('R_2', p.b), R('R_L', p.rl)), u: 'U_2' }), { U: `U = ${p.U} V` }),
    text: (p) => `Spannungsteiler: R_1 = ${om(p.a)}, R_2 = ${om(p.b)}, ${sp('U = ' + p.U + ' V')}. a) Wie gross ist die Leerlaufspannung ${sp('U_20')} (ohne Last)? Jetzt hängt R_L = ${om(p.rl)} parallel zu R_2. b) Wie gross ist ${ev('R_2L')}? c) Wie gross ist ${sp('U_2')} mit Last?`,
    asks: (p) => { const r2l = par(p.b, p.rl); return [{ k: 'a) U_20', unit: 'V', v: (p.U * p.b) / (p.a + p.b) }, { k: 'b) R_2L', unit: 'Ω', v: r2l }, { k: 'c) U_2', unit: 'V', v: (p.U * r2l) / (p.a + r2l) }]; },
    fehler: (p) => [{ ask: 0, v: (p.U * p.a) / (p.a + p.b), msg: 'Das ist U_1. U_20 liegt an R_2.' }, { ask: 2, v: (p.U * p.b) / (p.a + p.b), msg: 'Das ist die Leerlaufspannung. Mit Last zählt R_2L statt R_2.' }],
    tipps: () => ['Ohne Last: U_20 = U · R_2 : (R_1 + R_2).', 'Mit Last ist es eine gemischte Schaltung: R_1 in Reihe zu R_2 ∥ R_L.', 'U_2 = U · R_2L : (R_1 + R_2L)'],
    loesung: (p) => {
      const r2l = par(p.b, p.rl);
      return [
        `a) ${eq(`${sp('U_20')} = ${sp('U')} · R_2 : (R_1 + R_2) = ${p.U} V · ${om(p.b)} : ${om(p.a + p.b)} = ${sp(fmt((p.U * p.b) / (p.a + p.b)) + ' V')}`)}`,
        `b) ${eq(`${ev('R_2L')} = R_2 · R_L : (R_2 + R_L) = ${om(p.b)} · ${om(p.rl)} : ${om(p.b + p.rl)} = ${ev(om(r2l))}`)}`,
        `c) ${eq(`${sp('U_2')} = ${sp('U')} · R_2L : (R_1 + R_2L) = ${p.U} V · ${om(r2l)} : ${om(p.a + r2l)} = ${sp(fmt((p.U * r2l) / (p.a + r2l)) + ' V')}`)}`,
        'Die Last zieht die Spannung herunter. Mehr dazu im Kapitel Spannungsteiler (st5–st8).',
      ];
    },
    erklaerung: (p) => {
      const r2l = par(p.b, p.rl), o = { U: `U = ${p.U} V` };
      return E(
        [gg(`R_1 = ${om(p.a)}, R_2 = ${om(p.b)}, R_L = ${om(p.rl)}, U = ${p.U} V`, 'U_20, R_2L, U_2'), () => schaltung(S(R('R_1', p.a), R('R_2', p.b, { u: 'U_20' })), o)],
        [`Ohne Last eine Reihenschaltung: ${eq(`U_20 = U · R_2 : (R_1 + R_2) = ${fmt((p.U * p.b) / (p.a + p.b))} V`)}`, () => schaltung(S(R('R_1', p.a), R('R_2', p.b, { u: `U_20 = ${fmt((p.U * p.b) / (p.a + p.b))} V` })), o)],
        ['Mit Last: R_L hängt an denselben zwei Knoten wie R_2. Jetzt ist es eine gemischte Schaltung.', () => schaltung(S(R('R_1', p.a), P(R('R_2', p.b, { hl: true }), R('R_L', p.rl, { hl: true }))), o)],
        [eq(`R_2L = R_2 · R_L : (R_2 + R_L) = ${om(r2l)}`), () => schaltung(S(R('R_1', p.a), R('R_2L', r2l, { typ: 'ersatz' })), o)],
        [`Wieder ein Spannungsteiler, nur mit R_2L: ${eq(`U_2 = U · R_2L : (R_1 + R_2L) = ${fmt((p.U * r2l) / (p.a + r2l))} V`)}`, () => schaltung(S(R('R_1', p.a), R('R_2L', r2l, { typ: 'ersatz', u: `U_2 = ${fmt((p.U * r2l) / (p.a + r2l))} V` })), o)],
      );
    },
  }),

  task({
    id: 'gm20', karte: 'teiler', stufe: 2, familie: 'kette', src: FKE + '53 (Querstromverhältnis q)',
    title: 'Querstrom und Querstromverhältnis',
    gen: () => ({ a: pick([100, 150, 220]), b: pick([100, 220]), rl: pick([470, 1000, 2200]), U: pick([12, 24]) }),
    draw: (p) => schaltung(S(R('R_1', p.a), P(R('R_2', p.b, { i: 'I_q' }), R('R_L', p.rl, { i: 'I_L' }))), { U: `U = ${p.U} V`, I: 'I' }),
    text: (p) => `Belasteter Spannungsteiler: R_1 = ${om(p.a)}, R_2 = ${om(p.b)}, Last R_L = ${om(p.rl)}, ${sp('U = ' + p.U + ' V')}. Berechne a) ${sp('U_2')}, b) den Querstrom ${st('I_q')} durch R_2 in mA, c) den Laststrom ${st('I_L')} in mA und d) das Querstromverhältnis q.`,
    asks: (p) => { const r2l = par(p.b, p.rl), u2 = (p.U * r2l) / (p.a + r2l); return [{ k: 'a) U_2', unit: 'V', v: u2 }, { k: 'b) I_q', unit: 'mA', v: (1000 * u2) / p.b }, { k: 'c) I_L', unit: 'mA', v: (1000 * u2) / p.rl }, { k: 'd) q', unit: '', v: p.rl / p.b }]; },
    fehler: (p) => [{ ask: 3, v: p.b / p.rl, msg: 'Umgekehrt: q = I_q : I_L = R_L : R_2.' }],
    tipps: () => ['Zuerst R_2L und U_2 wie bei jedem belasteten Teiler.', 'I_q = U_2 : R_2 und I_L = U_2 : R_L.', 'q = I_q : I_L = R_L : R_2'],
    loesung: (p) => {
      const r2l = par(p.b, p.rl), u2 = (p.U * r2l) / (p.a + r2l);
      return [
        `a) ${eq(`R_2L = ${om(r2l)}`)}, ${eq(`${sp('U_2')} = ${sp('U')} · R_2L : (R_1 + R_2L) = ${sp(fmt(u2) + ' V')}`)}`,
        `b) ${eq(`${st('I_q')} = ${sp('U_2')} : R_2 = ${fmt(u2)} V : ${om(p.b)} = ${st(fmt((1000 * u2) / p.b) + ' mA')}`)}`,
        `c) ${eq(`${st('I_L')} = ${sp('U_2')} : R_L = ${fmt(u2)} V : ${om(p.rl)} = ${st(fmt((1000 * u2) / p.rl) + ' mA')}`)}`,
        `d) ${eq(`q = ${st('I_q')} : ${st('I_L')} = R_L : R_2 = ${om(p.rl)} : ${om(p.b)} = ${fmt(p.rl / p.b)}`)}. Durch R_1 fliesst ${eq(`I = I_q + I_L = ${fmt((1000 * u2) / p.b + (1000 * u2) / p.rl)} mA`)}`,
      ];
    },
  }),

  task({
    id: 'gm21', karte: 'teiler', stufe: 3, familie: 'kette', src: FKE + '53 (q von 2 bis 10)',
    title: 'Teiler mit Querstromverhältnis auslegen',
    gen: () => { const U = pick([12, 24]); return { U, u2: pick([5, 6, 9].filter((x) => x < U)), rl: pick([470, 1000, 2200]), q: pick([2, 4, 5, 10]) }; },
    draw: (p) => schaltung(S(R('R_1', undefined, { w: '?' }), P(R('R_2', undefined, { w: '?', i: 'I_q' }), R('R_L', p.rl, { i: 'I_L' }))), { U: `U = ${p.U} V`, I: 'I' }),
    text: (p) => `Eine Last R_L = ${om(p.rl)} braucht ${sp('U_2 = ' + p.u2 + ' V')}. Speisung ${sp('U = ' + p.U + ' V')}. Gewählt wird das Querstromverhältnis q = ${p.q}. Berechne a) R_2, b) den Strom ${st('I')} durch R_1 in mA und c) R_1.`,
    asks: (p) => { const il = p.u2 / p.rl, I = il * (1 + p.q); return [{ k: 'a) R_2', unit: 'Ω', v: p.rl / p.q }, { k: 'b) I', unit: 'mA', v: 1000 * I }, { k: 'c) R_1', unit: 'Ω', v: (p.U - p.u2) / I }]; },
    fehler: (p) => { const il = p.u2 / p.rl; return [{ ask: 0, v: p.rl * p.q, msg: 'q = R_L : R_2, also R_2 = R_L : q (kleiner als R_L).' }, { ask: 2, v: (p.U - p.u2) / (il * p.q), msg: 'Durch R_1 fliesst I_q und I_L zusammen.' }]; },
    tipps: () => ['q = R_L : R_2 → R_2 = R_L : q.', 'I_L = U_2 : R_L, I_q = q · I_L, I = I_q + I_L.', 'R_1 = (U − U_2) : I'],
    loesung: (p) => {
      const il = p.u2 / p.rl, iq = p.q * il, I = il + iq;
      return [
        `a) ${eq(`R_2 = R_L : q = ${om(p.rl)} : ${p.q} = ${om(p.rl / p.q)}`)}`,
        `b) ${eq(`${st('I_L')} = ${sp('U_2')} : R_L = ${fmt(1000 * il)} mA`)}, ${eq(`${st('I_q')} = q · ${st('I_L')} = ${fmt(1000 * iq)} mA`)}, ${eq(`${st('I')} = ${st('I_q')} + ${st('I_L')} = ${st(fmt(1000 * I) + ' mA')}`)}`,
        `c) ${eq(`R_1 = (${sp('U')} − ${sp('U_2')}) : ${st('I')} = ${p.U - p.u2} V : ${d(I, 4)} A = ${om((p.U - p.u2) / I)}`)}`,
        'Grosses q: U_2 bleibt stabil, aber der Teiler braucht mehr Strom (mehr Verlust).',
      ];
    },
  }),

  task({
    id: 'gm22', karte: 'teiler', stufe: 2, familie: 'waswaere', src: KR + ' · Vergleich, nach ' + FKE + '53',
    title: 'Vergleich: q = 2 oder q = 10?',
    gen: () => ({ U: pick([10, 12, 20, 24]), r: pick([1, 2.2, 4.7]), o: ord(3) }),
    draw: (p) => schaltung(S(R('R_1', p.r), { ...P(R('R_2', p.r), R('R_L', undefined, { w: 'q · R_2' })), u: 'U_2' }), { U: `U = ${p.U} V`, einheit: 'kΩ' }),
    text: (p) => `R_1 = R_2 = ${fmt(p.r)} kΩ an ${sp('U = ' + p.U + ' V')}. Leerlauf: ${sp('U_20 = ' + fmt(p.U / 2) + ' V')}. Die Last ist R_L = q · R_2. Berechne ${sp('U_2')} a) für q = 2 und b) für q = 10. c) Welcher Teiler hält die Spannung besser?`,
    asks: (p) => [{ k: 'a) U_2 (q = 2)', unit: 'V', v: (p.U * 2) / 5 }, { k: 'b) U_2 (q = 10)', unit: 'V', v: (p.U * 10) / 21 }, W('c) stabiler', p.o[0], 'der Teiler mit q = 10', [['der Teiler mit q = 2', `Mit q = 2 sinkt U_2 von ${fmt(p.U / 2)} V auf ${fmt(p.U * 0.4)} V, das ist mehr.`], ['beide gleich gut', 'Die Rechnung zeigt: U_2 weicht verschieden stark vom Leerlauf ab.']])],
    fehler: (p) => [{ ask: 0, v: p.U / 2, msg: 'Das ist die Leerlaufspannung. Mit Last liegt R_L parallel zu R_2.' }],
    tipps: () => ['R_2L = R_2 · q · R_2 : (R_2 + q · R_2) = R_2 · q : (1 + q).', 'q = 2: R_2L = 2/3 · R_2. q = 10: R_2L = 10/11 · R_2.', 'U_2 = U · R_2L : (R_1 + R_2L)'],
    loesung: (p) => [
      `a) ${eq(`R_2L = ${fmt(p.r)} · ${fmt(2 * p.r)} : ${fmt(3 * p.r)} = ${fmt((2 * p.r) / 3, 3)} kΩ`)}, ${eq(`${sp('U_2')} = ${sp('U')} · R_2L : (R_1 + R_2L) = ${sp(fmt(p.U * 0.4) + ' V')}`)}`,
      `b) ${eq(`R_2L = ${fmt(p.r)} · ${fmt(10 * p.r)} : ${fmt(11 * p.r)} = ${fmt((10 * p.r) / 11, 3)} kΩ`)}, ${eq(`${sp('U_2')} = ${sp('U')} · R_2L : (R_1 + R_2L) = ${sp(fmt((p.U * 10) / 21) + ' V')}`)}`,
      `c) Mit q = 10 weicht U_2 nur ${fmt(100 * (1 - 20 / 21), 1)} % vom Leerlauf ab, mit q = 2 ganze 20 %. Merksatz Buch: Je grösser q, desto stabiler U_2.`,
      'Spannend: Das Ergebnis hängt nicht vom Wert von R ab, nur von q.',
    ],
  }),

  task({
    id: 'gm23', karte: 'teiler', stufe: 3, familie: 'umgekehrt', src: KR + ' · umgekehrt',
    title: 'Lastwiderstand aus der Messung',
    gen: () => pick([{ a: 100, b: 100, rl: 100, U: 12 }, { a: 200, b: 300, rl: 600, U: 24 }, { a: 150, b: 100, rl: 100, U: 20 }, { a: 60, b: 120, rl: 40, U: 24 }, { a: 50, b: 150, rl: 75, U: 18 }]),
    draw: (p) => schaltung(S(R('R_1', p.a), { ...P(R('R_2', p.b), R('R_L', undefined, { w: '?' })), u: `U_2 = ${fmt((p.U * par(p.b, p.rl)) / (p.a + par(p.b, p.rl)))} V` }), { U: `U = ${p.U} V` }),
    text: (p) => { const u2 = (p.U * par(p.b, p.rl)) / (p.a + par(p.b, p.rl)); return `Am Teiler R_1 = ${om(p.a)}, R_2 = ${om(p.b)} an ${sp('U = ' + p.U + ' V')} hängt eine unbekannte Last. Du misst ${sp('U_2 = ' + fmt(u2) + ' V')}. Berechne a) den Strom ${st('I')} durch R_1 in mA, b) den Querstrom ${st('I_q')} in mA, c) den Laststrom ${st('I_L')} in mA und d) R_L.`; },
    asks: (p) => {
      const u2 = (p.U * par(p.b, p.rl)) / (p.a + par(p.b, p.rl)), I = (p.U - u2) / p.a, iq = u2 / p.b;
      return [{ k: 'a) I', unit: 'mA', v: 1000 * I }, { k: 'b) I_q', unit: 'mA', v: 1000 * iq }, { k: 'c) I_L', unit: 'mA', v: 1000 * (I - iq) }, { k: 'd) R_L', unit: 'Ω', v: u2 / (I - iq) }];
    },
    fehler: (p) => { const u2 = (p.U * par(p.b, p.rl)) / (p.a + par(p.b, p.rl)); return [{ ask: 0, v: (1000 * p.U) / p.a, msg: 'An R_1 liegt nur U − U_2.' }, { ask: 3, v: u2 / ((p.U - u2) / p.a), msg: 'Durch R_L fliesst nicht der ganze Strom I. Ziehe den Querstrom ab.' }]; },
    tipps: () => ['An R_1 liegt U_1 = U − U_2. Durch R_1 fliesst der ganze Strom.', 'I_q = U_2 : R_2. Knotenregel: I_L = I − I_q.', 'R_L = U_2 : I_L'],
    loesung: (p) => {
      const u2 = (p.U * par(p.b, p.rl)) / (p.a + par(p.b, p.rl)), I = (p.U - u2) / p.a, iq = u2 / p.b;
      return [
        `a) ${eq(`${st('I')} = (${sp('U')} − ${sp('U_2')}) : R_1 = ${fmt(p.U - u2)} V : ${om(p.a)} = ${st(fmt(1000 * I) + ' mA')}`)}`,
        `b) ${eq(`${st('I_q')} = ${sp('U_2')} : R_2 = ${fmt(u2)} V : ${om(p.b)} = ${st(fmt(1000 * iq) + ' mA')}`)}`,
        `c) ${eq(`${st('I_L')} = ${st('I')} − ${st('I_q')} = ${st(fmt(1000 * (I - iq)) + ' mA')}`)}`,
        `d) ${eq(`R_L = ${sp('U_2')} : ${st('I_L')} = ${fmt(u2)} V : ${d(I - iq, 4)} A = ${om(u2 / (I - iq))}`)}`,
      ];
    },
  }),

  // ======================= Prüfungsstil (QN, geg / ges / lös) =======================
  task({
    id: 'gm24', karte: 'pruefung', stufe: 2, familie: 'rechnen', src: QN,
    title: 'Prüfung: Gesamtwiderstand und Gesamtstrom',
    gen: () => ({ typ: pick([0, 1, 2]), a: pick([47, 68, 100]), b: pick([100, 150, 220]), c: pick([33, 47, 68]), e: pick([150, 220, 330]), U: pick([12, 24, 48]) }),
    draw: (p) => schaltung([netzA(p.a, p.b, p.c, p.e), netzB(p.a, p.b, p.c, p.e), netzD(p.a, p.b, p.c, p.e)][p.typ], { U: `U = ${p.U} V`, I: 'I = ?' }),
    text: (p) => `Die Widerstände R_1 = ${om(p.a)}, R_2 = ${om(p.b)}, R_3 = ${om(p.c)} und R_4 = ${om(p.e)} sind wie im Bild an ${sp('U = ' + p.U + ' V')} angeschlossen. Berechnen Sie a) den Gesamtwiderstand ${ev('R')} und b) den Gesamtstrom ${st('I')} in mA. Schreiben Sie geg., ges., Formel, Einsetzen mit Einheiten und das Resultat.`,
    asks: (p) => { const R0 = ersatz([netzA(p.a, p.b, p.c, p.e), netzB(p.a, p.b, p.c, p.e), netzD(p.a, p.b, p.c, p.e)][p.typ]); return [{ k: 'a) R', unit: 'Ω', v: R0 }, { k: 'b) I', unit: 'mA', v: (1000 * p.U) / R0 }]; },
    fehler: (p) => [{ ask: 0, v: p.a + p.b + p.c + p.e, msg: 'Nicht alles liegt in Reihe. Suche zuerst die Teilschaltungen.' }],
    tipps: () => ['Zuerst die innerste Teilschaltung zusammenfassen.', 'Schritt für Schritt, bis ein Widerstand übrig ist.', 'I = U : R, in mA: mal 1000.'],
    loesung: (p) => {
      const n = [netzA(p.a, p.b, p.c, p.e), netzB(p.a, p.b, p.c, p.e), netzD(p.a, p.b, p.c, p.e)][p.typ], R0 = ersatz(n);
      return [`geg.: R_1 = ${om(p.a)}, R_2 = ${om(p.b)}, R_3 = ${om(p.c)}, R_4 = ${om(p.e)}, U = ${p.U} V · ges.: R, I`, ...wegR(n), `b) ${eq(`${st('I')} = ${sp('U')} : R = ${p.U} V : ${om(R0)} = ${d(p.U / R0, 4)} A = ${st(fmt((1000 * p.U) / R0) + ' mA')}`)}`];
    },
    erklaerung: (p) => {
      const n = [netzA(p.a, p.b, p.c, p.e), netzB(p.a, p.b, p.c, p.e), netzD(p.a, p.b, p.c, p.e)][p.typ], R0 = ersatz(n), o = { U: `U = ${p.U} V` };
      return E([gg(`R_1 = ${om(p.a)}, R_2 = ${om(p.b)}, R_3 = ${om(p.c)}, R_4 = ${om(p.e)}, U = ${p.U} V`, 'R, I'), () => schaltung(n, o)], ...stufen(n, o),
        [`Ohmsches Gesetz: ${eq(`I = U : R = ${p.U} V : ${om(R0)} = ${fmt((1000 * p.U) / R0)} mA`)}. Resultat doppelt unterstreichen.`, () => schaltung(R('R', R0, { typ: 'ersatz' }), { ...o, I: `I = ${fmt((1000 * p.U) / R0)} mA` })]);
    },
  }),

  task({
    id: 'gm25', karte: 'pruefung', stufe: 2, familie: 'kette', src: QN + ', Werte ' + RB + '142, Aufgabe 6',
    title: 'Prüfung: Spannung und Strom im Parallelzweig',
    gen: erst({ a: 70, b: 100, c: 25, U: 225 }, () => ({ a: pick([20, 40, 60, 80]), b: pick([30, 60, 120]), c: pick([20, 40, 60]), U: pick([12, 24, 48]) })),
    draw: (p) => schaltung(S(R('R_1', p.a, { u: 'U_1' }), { ...P(R('R_2', p.b), R('R_3', p.c, { i: 'I_3' })), u: 'U_2' }), { U: `U = ${p.U} V` }),
    text: (p) => `R_1 = ${om(p.a)} liegt in Reihe zu R_2 = ${om(p.b)} ∥ R_3 = ${om(p.c)}. ${sp('U = ' + p.U + ' V')}. Berechnen Sie a) die Teilspannung ${sp('U_1')}, b) die Teilspannung ${sp('U_2')} am Parallelzweig und c) den Teilstrom ${st('I_3')}.`,
    asks: (p) => { const R0 = p.a + par(p.b, p.c), I = p.U / R0; return [{ k: 'a) U_1', unit: 'V', v: I * p.a }, { k: 'b) U_2', unit: 'V', v: p.U - I * p.a }, { k: 'c) I_3', unit: 'A', v: (p.U - I * p.a) / p.c, d: 3 }]; },
    fehler: (p) => [{ ask: 2, v: p.U / p.c, msg: 'An R_3 liegt nur U_2, nicht die ganze Spannung.' }, { ask: 0, v: (p.U * p.a) / (p.a + p.b + p.c), msg: 'R_2 und R_3 liegen parallel: R_23 = R_2 · R_3 : (R_2 + R_3).' }],
    tipps: () => ['R = R_1 + R_23, dann I = U : R.', 'U_1 = I · R_1, U_2 = U − U_1.', 'I_3 = U_2 : R_3'],
    loesung: (p) => {
      const r23 = par(p.b, p.c), R0 = p.a + r23, I = p.U / R0, u1 = I * p.a;
      return [
        `geg.: R_1 = ${om(p.a)}, R_2 = ${om(p.b)}, R_3 = ${om(p.c)}, U = ${p.U} V · ges.: U_1, U_2, I_3`,
        `${eq(`R_23 = R_2 · R_3 : (R_2 + R_3) = ${om(p.b)} · ${om(p.c)} : ${om(p.b + p.c)} = ${om(r23)}`)}, ${eq(`R = R_1 + R_23 = ${om(p.a)} + ${om(r23)} = ${om(R0)}`)}, ${eq(`${st('I')} = ${sp('U')} : R = ${p.U} V : ${om(R0)} = ${d(I, 4)} A`)}`,
        `a) ${eq(`${sp('U_1')} = ${st('I')} · R_1 = ${d(I, 4)} A · ${om(p.a)} = ${sp(fmt(u1) + ' V')}`)}`,
        `b) ${eq(`${sp('U_2')} = ${sp('U')} − ${sp('U_1')} = ${p.U} V − ${fmt(u1)} V = ${sp(fmt(p.U - u1) + ' V')}`)}`,
        `c) ${eq(`${st('I_3')} = ${sp('U_2')} : R_3 = ${fmt(p.U - u1)} V : ${om(p.c)} = ${st(d((p.U - u1) / p.c) + ' A')}`)}`,
      ];
    },
  }),

  task({
    id: 'gm26', karte: 'pruefung', stufe: 3, familie: 'kette', src: QN,
    title: 'Prüfung: zwei Parallelgruppen in Reihe',
    gen: () => ({ a: pick([30, 60, 90]), b: pick([60, 90, 180]), c: pick([40, 120]), e: pick([40, 60, 120]), U: pick([12, 24, 30]) }),
    draw: (p) => schaltung(netzD(p.a, p.b, p.c, p.e), { U: `U = ${p.U} V`, I: 'I = ?' }),
    text: (p) => `R_1 = ${om(p.a)} ∥ R_2 = ${om(p.b)} liegt in Reihe zu R_3 = ${om(p.c)} ∥ R_4 = ${om(p.e)}. ${sp('U = ' + p.U + ' V')}. Berechnen Sie a) den Gesamtwiderstand ${ev('R')}, b) die Spannung ${sp('U_12')} an der ersten Gruppe und c) den Strom ${st('I_3')} in mA.`,
    asks: (p) => { const r12 = par(p.a, p.b), r34 = par(p.c, p.e), I = p.U / (r12 + r34); return [{ k: 'a) R', unit: 'Ω', v: r12 + r34 }, { k: 'b) U_12', unit: 'V', v: I * r12 }, { k: 'c) I_3', unit: 'mA', v: (1000 * I * r34) / p.c }]; },
    fehler: (p) => { const r12 = par(p.a, p.b); return [{ ask: 1, v: p.U / 2, msg: 'Die Spannung teilt sich im Verhältnis R_12 : R_34, nicht einfach halbe-halbe.' }, { ask: 2, v: (1000 * p.U) / p.c, msg: 'An R_3 liegt U_34, nicht U.' }, { ask: 0, v: par(p.a + p.c, p.b + p.e), msg: 'Die Gruppen liegen in Reihe: R = R_12 + R_34.' }].filter((f) => f.v > 0 && r12 > 0); },
    tipps: () => ['Jede Parallelgruppe für sich zusammenfassen.', 'Die zwei Ersatzwiderstände liegen in Reihe.', 'U_12 = I · R_12, U_34 = U − U_12, I_3 = U_34 : R_3.'],
    loesung: (p) => {
      const n = netzD(p.a, p.b, p.c, p.e), r12 = par(p.a, p.b), r34 = par(p.c, p.e), I = p.U / (r12 + r34), u12 = I * r12;
      return [
        `geg.: R_1 = ${om(p.a)}, R_2 = ${om(p.b)}, R_3 = ${om(p.c)}, R_4 = ${om(p.e)}, U = ${p.U} V · ges.: R, U_12, I_3`,
        ...wegR(n),
        `b) ${eq(`${st('I')} = ${sp('U')} : R = ${p.U} V : ${om(r12 + r34)} = ${d(I, 4)} A`)}, ${eq(`${sp('U_12')} = ${st('I')} · R_12 = ${d(I, 4)} A · ${om(r12)} = ${sp(fmt(u12) + ' V')}`)}`,
        `c) ${eq(`${sp('U_34')} = ${sp('U')} − ${sp('U_12')} = ${p.U} V − ${fmt(u12)} V = ${fmt(p.U - u12)} V`)}, ${eq(`${st('I_3')} = ${sp('U_34')} : R_3 = ${fmt(p.U - u12)} V : ${om(p.c)} = ${st(fmt((1000 * (p.U - u12)) / p.c) + ' mA')}`)}`,
      ];
    },
  }),

  // ======================= Weitere kreative Aufgaben =======================
  task({
    id: 'gm27', karte: 'zweig', stufe: 2, familie: 'fehler', src: KR + ' · Fehlersuche',
    title: 'Ein Widerstand brennt durch',
    gen: () => ({ a: pick([47, 100, 150]), b: pick([100, 150, 220]), c: pick([100, 220, 330]), U: pick([12, 24]), o: ord(3, 3) }),
    draw: (p) => schaltung(S(R('R_1', p.a), P(R('R_2', p.b, { u: 'U_2' }), R('R_3', p.c, { w: 'durchgebrannt' }))), { U: `U = ${p.U} V`, I: 'I' }),
    text: (p) => `R_1 = ${om(p.a)}, R_2 = ${om(p.b)}, R_3 = ${om(p.c)} an ${sp('U = ' + p.U + ' V')}. R_3 brennt durch (Unterbruch). a) Was passiert mit dem Gesamtstrom? b) Was passiert mit der Spannung an R_2? c) Wie gross ist ${sp('U_2')} jetzt?`,
    asks: (p) => [
      W('a) Gesamtstrom I', p.o[0], 'wird kleiner', [['wird grösser', 'Ohne R_3 fehlt ein Weg für den Strom. Der Gesamtwiderstand steigt.'], ['wird null', 'R_2 ist noch da. Über R_1 und R_2 fliesst weiter Strom.']]),
      W('b) Spannung an R_2', p.o[1], 'wird grösser', [['wird kleiner', 'Der untere Teil hat jetzt mehr Widerstand (R_2 statt R_23). Er bekommt einen grösseren Teil von U.'], ['bleibt gleich', 'Die Spannung teilt sich jetzt zwischen R_1 und R_2 statt zwischen R_1 und R_23.']]),
      { k: 'c) U_2', unit: 'V', v: (p.U * p.b) / (p.a + p.b) },
    ],
    fehler: (p) => { const r23 = par(p.b, p.c); return [{ ask: 2, v: (p.U * r23) / (p.a + r23), msg: 'Das ist U_2 vorher, mit R_3. Jetzt bleiben R_1 und R_2 in Reihe.' }]; },
    tipps: () => ['Durchgebrannt heisst: offen, unendlich grosser Widerstand.', 'Übrig bleibt eine Reihenschaltung R_1 + R_2.', 'U_2 = U · R_2 : (R_1 + R_2)'],
    loesung: (p) => {
      const r23 = par(p.b, p.c);
      return [
        `Vorher: ${eq(`R = R_1 + R_23 = ${om(p.a + r23)}`)}, ${eq(`${sp('U_2')} = ${sp('U')} · R_23 : R = ${fmt((p.U * r23) / (p.a + r23))} V`)}`,
        `Nachher: ${eq(`R = R_1 + R_2 = ${om(p.a + p.b)}`)} (grösser, also weniger Strom), ${eq(`${sp('U_2')} = ${sp('U')} · R_2 : (R_1 + R_2) = ${sp(fmt((p.U * p.b) / (p.a + p.b)) + ' V')}`)}`,
        'Fehlersuche: Steigt die Spannung an einer Parallelgruppe, ist dort oft ein Zweig unterbrochen.',
      ];
    },
  }),

  task({
    id: 'gm28', karte: 'ersatz', stufe: 1, familie: 'schaetzen', src: KR + ' · Abschätzen',
    title: 'Abschätzen: Wo liegt R?',
    gen: () => ({ ...pick([{ a: 100, b: 60, c: 30 }, { a: 200, b: 120, c: 40 }, { a: 50, b: 60, c: 30 }, { a: 300, b: 150, c: 100 }]), o: ord(4) }),
    draw: (p) => schaltung(netzC(p.a, p.b, p.c)),
    text: (p) => `R_1 = ${om(p.a)}, R_2 = ${om(p.b)}, R_3 = ${om(p.c)}. a) Ohne Rechnen: Zwischen welchen Werten liegt ${ev('R')}? b) Rechne R aus und prüfe.`,
    asks: (p) => {
      const k = Math.min(p.b, p.c);
      return [
        W('a) R liegt zwischen', p.o[0], `${om(p.a)} und ${om(p.a + k)}`, [[`${om(p.a + k)} und ${om(p.a + p.b + p.c)}`, 'Die Parallelgruppe ist kleiner als ihr kleinster Zweig. Darum ist R kleiner als R_1 + kleinster Zweig.'], [`${om(k)} und ${om(p.a)}`, 'R_1 liegt in Reihe. R ist darum sicher grösser als R_1.'], [`${om(p.a + p.b)} und ${om(p.a + p.b + p.c)}`, 'Nur bei einer reinen Reihe käme man so hoch.']]),
        { k: 'b) R', unit: 'Ω', v: p.a + par(p.b, p.c) },
      ];
    },
    fehler: (p) => [{ ask: 1, v: p.a + p.b + p.c, msg: 'R_2 und R_3 liegen parallel. Das gibt weniger als jeder einzelne.' }],
    tipps: () => ['Eine Parallelgruppe ist kleiner als ihr kleinster Widerstand.', 'Dazu kommt R_1 in Reihe.', 'R_1 < R < R_1 + kleinster Zweig'],
    loesung: (p) => [`a) ${om(p.a)} < R < ${om(p.a + Math.min(p.b, p.c))}`, `b) ${eq(`R = R_1 + R_2 · R_3 : (R_2 + R_3) = ${om(p.a)} + ${om(par(p.b, p.c))} = ${om(p.a + par(p.b, p.c))}`)}. Passt.`],
  }),

  task({
    id: 'gm29', karte: 'schalter', stufe: 3, familie: 'kette', src: RB + '142, Aufgabe 8 (Bild 5)',
    title: 'Relaisschaltung mit Taster',
    // Buch: U = 48 V, Spule R = 3 kΩ, I = 8 mA bei offenem S1; mit S1 zu sinkt U_Spule um 8 V. → R_1 = 3 kΩ, R_2 = 3 kΩ, I_Sp = 5,33 mA.
    gen: erst({ U: 48, rs: 3000, i0: 0.008, du: 8 }, () => pick([{ U: 48, rs: 2000, i0: 0.012, du: 6 }, { U: 24, rs: 1000, i0: 0.012, du: 4 }, { U: 24, rs: 600, i0: 0.02, du: 3 }, { U: 48, rs: 3000, i0: 0.008, du: 8 }])),
    draw: (p) => schaltung(gm29Netz(p.rs), { U: `U = ${p.U} V`, I: 'I' }),
    text: (p) => `Durch ein Gleichstromrelais (Spule ${om(p.rs)}) fliesst bei geöffnetem Taster S_1 ein Strom von ${st(ma(p.i0))}. Wird S_1 geschlossen, sinkt die Spannung an der Relaisspule um ${sp(p.du + ' V')}. Berechne a) die Widerstände R_1 und R_2, b) den Strom durch die Relaisspule bei geschlossenem S_1.`,
    asks: (p) => { const r = gm29(p); return [{ k: 'a) R_1', unit: 'Ω', v: r.r1 }, { k: 'a) R_2', unit: 'Ω', v: r.r2 }, { k: 'b) I_Sp', unit: 'mA', v: r.isp * 1000 }]; },
    fehler: (p) => { const r = gm29(p); return [
      { ask: 0, v: p.U / p.i0, msg: 'Das ist der Gesamtwiderstand. R_1 ist nur der Teil ohne die Spule: R_1 = R_ges − R_Sp.' },
      { ask: 2, v: p.i0 * 1000, msg: 'Mit S_1 zu ist die Spannung an der Spule kleiner. Also fliesst auch weniger Strom: I_Sp = U_Sp : R_Sp.' },
      { ask: 1, v: r.usp1 / r.i1, msg: 'Durch R_2 fliesst nur der Teil des Stroms, der nicht durch die Spule geht: I_2 = I − I_Sp.' },
    ]; },
    tipps: () => ['S_1 offen: R_1 und Spule in Reihe. U_Sp = I · R_Sp, der Rest liegt an R_1.', 'S_1 zu: R_2 liegt parallel zur Spule. Neue Spulenspannung = alte − Abfall. Den Rest trägt R_1, daraus der neue Gesamtstrom.', 'I_2 = I − I_Sp, dann R_2 = U_Sp : I_2.'],
    loesung: (p) => { const r = gm29(p); return [
      `a) S_1 offen: ${eq(`${sp('U_Sp')} = ${st('I')} · R_Sp = ${ma(p.i0)} · ${om(p.rs)} = ${fmt(r.usp0)} V`)}, ${eq(`U_R1 = ${p.U} V − ${fmt(r.usp0)} V = ${fmt(p.U - r.usp0)} V`)}, ${eq(`R_1 = U_R1 : I = ${fmt(p.U - r.usp0)} V : ${ma(p.i0)} = ${om(r.r1)}`)}`,
      `S_1 zu: ${eq(`${sp('U_Sp')} = ${fmt(r.usp0)} V − ${p.du} V = ${fmt(r.usp1)} V`)}, an R_1 liegen ${eq(`${fmt(p.U - r.usp1)} V`)}, ${eq(`${st('I')} = ${fmt(p.U - r.usp1)} V : ${om(r.r1)} = ${ma(r.i1)}`)}.`,
      `b) ${eq(`${st('I_Sp')} = ${fmt(r.usp1)} V : ${om(p.rs)} = ${ma(r.isp)}`)}`,
      `R_2: ${eq(`${st('I_2')} = ${ma(r.i1)} − ${ma(r.isp)} = ${ma(r.i1 - r.isp)}`)}, ${eq(`R_2 = ${fmt(r.usp1)} V : ${ma(r.i1 - r.isp)} = ${om(r.r2)}`)}`,
    ]; },
  }),
]);

/** RB S. 142 Bild 4: R_5 parallel (R_1 + (R_4 parallel (R_2 + R_3))). */
function gm5Netz(r?: number): El {
  const x = (n: string) => R(n, r, r === undefined ? { w: '' } : {});
  return P(S(x('R_1'), P(S(x('R_2'), x('R_3')), x('R_4'))), x('R_5'));
}
/** RB S. 142 Bild 5: R_1 in Reihe zu (Spule parallel (S_1 + R_2)). */
function gm29Netz(rs: number): El {
  return S(R('R_1', undefined, { w: '' }), P(R('R_Sp', rs, { w: rs >= 1000 ? fmt(rs / 1000) + ' kΩ' : rs + ' Ω' }), S(Sch('S_1'), R('R_2', undefined, { w: '' }))));
}
function gm29(p: { U: number; rs: number; i0: number; du: number }) {
  const usp0 = p.i0 * p.rs, r1 = (p.U - usp0) / p.i0, usp1 = usp0 - p.du, isp = usp1 / p.rs, i1 = (p.U - usp1) / r1;
  return { usp0, r1, usp1, isp, i1, r2: usp1 / (i1 - isp) };
}

/** Fachkunde Metall S. 498–499 (Kurzname). */
function FKM() { return 'nach Fachkunde Metall, S. 498–499'; }
