// Gemischte Schaltung von Widerständen, nach Rechenbuch Metall S. 141–142 (10.12.2026): Aufgaben p24 bis p26.
// Farben wie im Kapitel: Spannung blau (sp), Teilstrom magenta (it), Gesamtstrom grün (ig).
import { task, type Task } from '../../../core/types';
import { eq, f as it, l as sp, m as ig } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { gemischt } from './bilder';

const RB = 'nach Rechenbuch Metall, S. ';
const par = (a: number, b: number) => (a * b) / (a + b);

export const AUFGABEN_GEMISCHT: Task[] = sauber([
  task({
    id: 'p24', karte: 'gemischt', stufe: 1, familie: 'begruenden', src: RB + '141',
    title: 'Gemischte Schaltung: Womit fängst du an?',
    gen: () => ({ o: ord(3, 3) }),
    draw: () => gemischt({ oben: [['R1', '']], links: [['R2', '']], rechts: [['R3', ''], ['R4', '']] }),
    text: () => 'Du sollst den Gesamtwiderstand dieser Schaltung berechnen. a) Welcher Schritt kommt zuerst? b) Was kommt als zweiter Schritt?',
    asks: (p) => [
      W('a) zuerst', p.o[0], 'R3 + R4, denn die zwei liegen in Reihe', [
        ['R1 + R2, denn die zwei liegen in Reihe', 'Zwischen R1 und R2 ist ein Knoten. Dort zweigt Strom zu R3 ab. Darum liegen sie nicht in Reihe.'],
        ['R2 und R3 parallel, denn sie sind nebeneinander', 'Parallel heisst: beide Enden verbunden. Unten an R3 hängt aber noch R4.'],
      ]),
      W('b) danach', p.o[1], 'R2 parallel zum Ersatzwiderstand R34', [
        ['R1 in Reihe zum Ersatzwiderstand R34', 'Zwischen R1 und R34 ist der Knoten mit R2. Zuerst muss die Parallelgruppe weg.'],
        ['R1 parallel zum Ersatzwiderstand R34', 'R1 liegt in der Zuleitung. Durch ihn fliesst der ganze Strom. Er ist zu nichts parallel.'],
      ]),
    ],
    tipps: () => ['In Reihe heisst: kein Knoten dazwischen, derselbe Strom.', 'Fang dort an, wo es am weitesten weg von der Quelle ist.', 'Suche zuerst eine reine Reihe oder eine reine Parallelgruppe.'],
    loesung: () => [
      `a) Durch R3 und R4 fliesst derselbe Strom: ${eq('R34 = R3 + R4')}`,
      `b) R34 liegt parallel zu R2: ${eq('R234 = R2 · R34 : (R2 + R34)')}`,
      `Am Schluss kommt R1 in Reihe dazu: ${eq('R = R1 + R234')}`,
    ],
  }),

  task({
    id: 'p25', karte: 'gemischt', stufe: 2, familie: 'kette', src: RB + '141 (Beispiel)',
    title: 'Gemischte Schaltung Schritt für Schritt',
    gen: erst({ a: 100, b: 60, c: 20, d: 40, U: 26 }, () => pick([{ a: 80, b: 30, c: 10, d: 20, U: 19 }, { a: 50, b: 120, c: 25, d: 35, U: 45 }, { a: 30, b: 200, c: 20, d: 30, U: 14 }, { a: 180, b: 40, c: 12, d: 28, U: 24 }])),
    draw: (p) => gemischt({ oben: [['R1', `${p.a} Ω`]], links: [['R2', `${p.b} Ω`]], rechts: [['R3', `${p.c} Ω`], ['R4', `${p.d} Ω`]], U: `${p.U} V`, I: 'I = ?', Il: 'I2 = ?' }),
    text: (p) => `R1 = ${p.a} Ω, R2 = ${p.b} Ω, R3 = ${p.c} Ω und R4 = ${p.d} Ω liegen an ${sp('U = ' + p.U + ' V')}. Berechne a) den Gesamtwiderstand R, b) den Gesamtstrom I, c) die Teilspannung U1 an R1 und d) den Teilstrom I2 durch R2.`,
    asks: (p) => { const R = p.a + par(p.b, p.c + p.d), I = p.U / R; return [{ k: 'a) R', unit: 'Ω', v: R }, { k: 'b) I', unit: 'A', v: I, d: 3 }, { k: 'c) U1', unit: 'V', v: I * p.a }, { k: 'd) I2', unit: 'A', v: (p.U - I * p.a) / p.b, d: 4 }]; },
    fehler: (p) => [
      { ask: 0, v: p.a + p.b + p.c + p.d, msg: 'Nicht alle liegen in Reihe. R2 liegt parallel zu R3 + R4.' },
      { ask: 0, v: p.a + par(p.b, p.c) + p.d, msg: 'R3 und R4 bilden zuerst eine Reihe. Erst diese liegt parallel zu R2.' },
      { ask: 3, v: p.U / p.b, msg: 'An R2 liegt nicht die ganze Spannung. Ziehe zuerst U1 ab.' },
      { ask: 2, v: p.U, msg: 'Ein Teil der Spannung liegt an der Parallelgruppe. U1 = R1 · I.' },
    ],
    tipps: () => ['Zuerst R34 = R3 + R4, dann parallel zu R2, dann R1 dazu.', 'I = U : R. Durch R1 fliesst der ganze Strom: U1 = R1 · I.', 'An der Parallelgruppe bleibt U − U1. I2 = (U − U1) : R2.'],
    loesung: (p) => {
      const r = p.c + p.d, q = par(p.b, r), R = p.a + q, I = p.U / R, u1 = I * p.a;
      return [
        `Schritt 1, in Reihe: ${eq(`R34 = R3 + R4 = ${p.c} Ω + ${p.d} Ω = ${r} Ω`)}`,
        `Schritt 2, parallel: ${eq(`R234 = R2 · R34 : (R2 + R34) = ${p.b} Ω · ${r} Ω : (${p.b} Ω + ${r} Ω) = ${fmt(q)} Ω`)}`,
        `a) Schritt 3, in Reihe: ${eq(`R = R1 + R234 = ${p.a} Ω + ${fmt(q)} Ω = ${fmt(R)} Ω`)}`,
        `b) ${eq(`${ig('I')} = ${sp('U')} : R = ${p.U} V : ${fmt(R)} Ω = ${ig(fmt(I, 3) + ' A')}`)}`,
        `c) ${eq(`${sp('U1')} = R1 · ${ig('I')} = ${p.a} Ω · ${fmt(I, 3)} A = ${sp(fmt(u1) + ' V')}`)}`,
        `d) ${eq(`${it('I2')} = (${sp('U')} − ${sp('U1')}) : R2 = ${fmt(p.U - u1)} V : ${p.b} Ω = ${it(fmt((p.U - u1) / p.b, 4) + ' A')}`)}`,
      ];
    },
  }),

  task({
    id: 'p26', karte: 'gemischt', stufe: 3, familie: 'umgekehrt', src: RB + '142, Aufgabe 6',
    title: 'Vom Teilstrom zurück zur Gesamtspannung',
    gen: erst({ a: 50, b: 60, c: 30, i: 0.4 }, () => pick([{ a: 20, b: 40, c: 10, i: 0.8 }, { a: 35, b: 100, c: 25, i: 0.6 }, { a: 60, b: 90, c: 45, i: 0.2 }, { a: 15, b: 24, c: 12, i: 1.5 }])),
    draw: (p) => gemischt({ oben: [['R1', `${p.a} Ω`]], links: [['R2', `${p.b} Ω`]], rechts: [['R3', `${p.c} Ω`]], U: 'U = ?', I: 'I = ?', Ir: `I3 = ${fmt(p.i)} A` }),
    text: (p) => `Gemessen ist nur der Strom ${it('I3 = ' + fmt(p.i) + ' A')} durch R3 = ${p.c} Ω. Dazu kennst du R1 = ${p.a} Ω und R2 = ${p.b} Ω. Berechne a) den Teilstrom I2, b) den Gesamtstrom I und c) die Gesamtspannung U.`,
    asks: (p) => { const u = p.c * p.i, i2 = u / p.b, I = i2 + p.i; return [{ k: 'a) I2', unit: 'A', v: i2, d: 3 }, { k: 'b) I', unit: 'A', v: I, d: 3 }, { k: 'c) U', unit: 'V', v: I * p.a + u }]; },
    fehler: (p) => {
      const u = p.c * p.i;
      return [
        { ask: 0, v: (p.i * p.b) / p.c, msg: 'Umgekehrt: Durch den grösseren Widerstand R2 fliesst der kleinere Strom.' },
        { ask: 2, v: (u / p.b + p.i) * p.a, msg: 'Das ist nur U1. Es fehlt die Spannung an der Parallelgruppe.' },
        { ask: 2, v: p.i * p.a + u, msg: 'Durch R1 fliesst der Gesamtstrom I, nicht nur I3.' },
      ];
    },
    tipps: () => ['An R2 und R3 liegt die gleiche Spannung.', 'U3 = R3 · I3, dann I2 = U3 : R2 und I = I2 + I3.', 'U = R1 · I + U3'],
    loesung: (p) => {
      const u = p.c * p.i, i2 = u / p.b, I = i2 + p.i;
      return [
        `${eq(`${sp('U3')} = R3 · ${it('I3')} = ${p.c} Ω · ${fmt(p.i)} A = ${fmt(u)} V`)}. Diese Spannung liegt auch an R2.`,
        `a) ${eq(`${it('I2')} = ${sp('U3')} : R2 = ${fmt(u)} V : ${p.b} Ω = ${it(fmt(i2, 3) + ' A')}`)}`,
        `b) ${eq(`${ig('I')} = ${it('I2')} + ${it('I3')} = ${fmt(i2, 3)} A + ${fmt(p.i)} A = ${ig(fmt(I, 3) + ' A')}`)}`,
        `c) ${eq(`${sp('U')} = R1 · ${ig('I')} + ${sp('U3')} = ${p.a} Ω · ${fmt(I, 3)} A + ${fmt(u)} V = ${sp(fmt(I * p.a + u) + ' V')}`)}`,
      ];
    },
  }),
]);
