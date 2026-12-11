// Aufgaben zum Kapitel «Grundrechnen» (Paket P21, 11.12.2026), nach Rechenbuch Metall S. 9–18. Eigene Zahlen, Worte und Bilder.
// Prüfungsstil (QN): Formel ohne Zahlen, Werte einsetzen, Resultat doppelt unterstrichen.
import { task, type Fehler, type Task } from '../../../core/types';
import { erst } from '../../../core/erst';
import { C } from '../../../core/draw/svg';
import { eq } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { alsHtml, bruch, rechenweg, type Zeile } from '../formelsatz';
import { exakt, ganz, gg, ggt, mische, nurKlar, wahl, zahl } from '../qn';
import { zeileHtml } from '../weg';
import { dreieck } from '../pythagoras/bilder';
import * as B from './bilder';

const RB = (s: string) => `nach Rechenbuch Metall, S. ${s}`;
const NB = ' ';
/** Hochzahl im HTML-Text (echtes <sup>, gleiche Schrift wie der Rest). */
const H = (x: number | string) => `<sup>${String(x).replace('-', '−')}</sup>`;

/** Zahl mit genau so vielen Stellen, wie sie hat (höchstens d). */
const n = (v: number, d = 6) => zahl(v, exakt(v, d));
/** Formelzeile. */
const Z = (l: string, r: string, vor = '') => vor + eq(alsHtml(`${l} = ${r}`));
/** Rechenzeile mit Zahlen. */
const R = (t: string, vor = '') => vor + eq(alsHtml(t));
/** Resultat, doppelt unterstrichen. */
const RES = (l: string, r: string, vor = '') => vor + zeileHtml({ l, r, ergebnis: true });
/** Formel, die Zahlen enthält (z. B. 10ⁿ): als eigene Zeile «Formel ohne Zahlen». */
const FO = (t: string) => `Formel ohne Zahlen: ${eq(t)}`;
const O3 = () => [mische(5), mische(5), mische(5)];
const pos = (fe: Fehler[]) => fe.filter((f) => Number.isFinite(f.v) && f.v > 0);
const zwei = (v: number) => v.toFixed(2).replace('.', ',');

// ---------- Zahlensysteme ----------
export const dual = (z: number) => z.toString(2);
export const hex = (z: number) => z.toString(16).toUpperCase();
const rueck = (t: string) => [...t].reverse().join('');
/** Vierergruppen von links (falsch) statt von rechts. */
export const vonLinks = (bits: string) => (bits.match(/.{1,4}/g) ?? []).map((g) => hex(parseInt(g, 2))).join('');
/** Summe Ziffer · Stellenwert als Text in Bild-Schreibweise. */
const summe = (ziffern: string, basis: number) => {
  const k = ziffern.length;
  return [...ziffern].map((c, i) => `${basis ** (k - 1 - i)} · ${parseInt(c, basis)}`).join(' + ');
};
const PAL = (t: string) => t === rueck(t);

// ---------- Brüche ----------
const spf = (k: number) => { for (let p = 2; p <= k; p++) if (k % p === 0) return p; return k; };
const TEIL_T = [6, 7, 9, 12, 14, 15, 16, 18, 24, 27, 30, 32, 36];
const LOCHKREIS = [15, 16, 17, 18, 19, 20, 21, 23, 27, 29, 31, 33, 37, 39, 41, 43, 47, 49];
/** Teilkopf i = 40: ganze Umdrehungen, Rest als gekürzter Bruch. */
export function teilkopf(T: number) {
  const w = Math.floor(40 / T), r = 40 % T, g = ggt(r, T);
  return { w, r, z: r / g, nn: T / g, loecher: LOCHKREIS.filter((L) => L % (T / g) === 0) };
}

/** Zahl ausgeschrieben, Nachkommastellen in Dreiergruppen (0,000 004 2). */
export function lang(m: number, e: number): string {
  const v = m * 10 ** e;
  if (e >= 0) return fmt(Math.round(v), 0);
  const t = v.toFixed(-e + 1).replace('.', ',');
  const [g, d] = t.split(',');
  return `${g},${(d.match(/.{1,3}/g) ?? []).join(NB)}`;
}

/** gr4: kaufmännisch auf 2 Stellen, robust gegen Gleitkomma (176,665 → 176,67). */
const rund4 = (p: { a: number; b: number; c: number; d: number }) => Math.round((p.a - p.b * p.c + p.d) * 100 + 1e-7) / 100;

// ---------- Fehler finden (gr13) ----------
type Art13 = 'summe' | 'dezimal' | 'runden';
interface P13 { art: Art13; a: number; b: number; c: number; o: number[][] }
const ZEILE13: Record<Art13, number> = { summe: 1, dezimal: 2, runden: 3 };
const RUNDBRUCH = [[5, 12], [2, 3], [1, 6], [4, 9], [1, 7], [5, 7], [3, 8], [7, 12], [8, 9], [5, 9]].filter(([z, q]) => Math.round((z / q) * 100) !== Math.floor((z / q) * 100));
function weg13(p: P13): Zeile[] {
  const { a, b } = p;
  if (p.art === 'summe') return [{ nr: '1)', l: 'x', r: `[${a}|${b}]` }, { nr: '2)', l: 'x', r: `${a} : ${b}` }, { nr: '3)', l: 'x', r: n(a / b, 3) }];
  if (p.art === 'dezimal') return [{ nr: '1)', l: 'x', r: `${a} : ${b}` }, { nr: '2)', l: 'x', r: n(b / a, 4) }, { nr: '3)', l: 's', r: `${n(b / a, 4)} · 25,4 mm` }];
  return [{ nr: '1)', l: 'x', r: `[${a}|${b}]` }, { nr: '2)', l: 'x', r: `${a} : ${b} = ${fmt(a / b, 4)}…` }, { nr: '3)', l: 'x', r: zwei(Math.floor((a / b) * 100) / 100) }];
}
const v13 = (p: P13) => (p.art === 'summe' ? (p.a + p.c) / (p.b + p.c) : p.art === 'dezimal' ? (p.a / p.b) * 25.4 : Math.round((p.a / p.b) * 100) / 100);

const LISTE: Task[] = [
  // ================= Grundrechenarten und Klammern =================
  task({
    id: 'gr1', karte: 'grund', stufe: 1, familie: 'bild', title: 'Punkt vor Strich', src: RB('13'),
    gen: erst({ a: 12, b: 7, c: 4, d: 36, e: 9, o: O3() }, () => { const e = ganz(2, 9); return { a: ganz(5, 40), b: ganz(2, 12), c: ganz(2, 9), d: e * ganz(2, 9), e, o: O3() }; }),
    draw: (p) => B.reihenfolge([{ t: `${p.a} + ` }, { t: `${p.b} · ${p.c}` }, { t: ' − ' }, { t: `${p.d} : ${p.e}` }]),
    text: (p) => `Berechne ohne Taschenrechner: ${eq(`x = ${p.a} + ${p.b} · ${p.c} − ${p.d} : ${p.e}`)}`,
    asks: (p) => [
      wahl('a) Was rechnest du zuerst?', p.o[0], `${p.b} · ${p.c} und ${p.d} : ${p.e}`, [
        [`${p.a} + ${p.b} und ${p.c} − ${p.d}`, 'Das sind Strichrechnungen. Sie kommen erst nach den Punktrechnungen.'],
        [`${p.a} + ${p.b} und ${p.d} : ${p.e}`, `${p.a} + ${p.b} ist eine Strichrechnung. Die ${p.b} gehört zuerst zur Multiplikation.`],
      ]),
      { k: 'b) x', unit: '', v: p.a + p.b * p.c - p.d / p.e, d: 0 },
    ],
    fehler: (p) => nurKlar(pos([
      { ask: 1, v: ((p.a + p.b) * p.c - p.d) / p.e, msg: 'Du hast von links nach rechts gerechnet. Es gilt Punkt vor Strich.' },
      { ask: 1, v: (p.a + p.b * p.c - p.d) / p.e, msg: `Das «: ${p.e}» gilt nur für ${p.d}, nicht für alles davor.` },
    ]), [0, p.a + p.b * p.c - p.d / p.e]),
    tipps: () => ['Punktrechnungen (· und :) kommen vor Strichrechnungen (+ und −).', 'Rechne zuerst beide Punktrechnungen aus. Dann bleibt nur noch Plus und Minus.', 'Plus und Minus dann von links nach rechts.'],
    loesung: (p) => [
      Z('x', 'a + b · c − d : e'),
      R(`x = ${p.a} + ${p.b} · ${p.c} − ${p.d} : ${p.e}`),
      R(`x = ${p.a} + ${p.b * p.c} − ${p.d / p.e}`) + ' &nbsp;(1. Punktrechnungen)',
      RES('x', `${p.a + p.b * p.c - p.d / p.e}`) + ' &nbsp;(2. Strichrechnungen)',
    ],
    loesungsbild: (p) => B.reihenfolge([{ t: `${p.a} + ` }, { t: `${p.b} · ${p.c}`, s: 1 }, { t: ' − ' }, { t: `${p.d} : ${p.e}`, s: 1 }], { zeilen: [`= ${p.a} + ${p.b * p.c} − ${p.d / p.e}`], erg: `= ${p.a + p.b * p.c - p.d / p.e}` }),
  }),
  task({
    id: 'gr2', karte: 'grund', stufe: 1, familie: 'rechnen', title: 'Plus und Minus vor der Klammer', src: RB('11'),
    gen: erst({ a: 16, b: 9, c: 5 }, () => { const c = ganz(2, 9), b = c + ganz(1, 9); return { a: ganz(b + 1, 40), b, c }; }),
    draw: (p) => B.reihenfolge([{ t: `${p.a} − ` }, { t: `(${p.b} − ${p.c})` }]),
    text: (p) => `Berechne beide Terme ohne Taschenrechner.<br>a) ${eq(`${p.a} + (${p.b} − ${p.c})`)} &nbsp; b) ${eq(`${p.a} − (${p.b} − ${p.c})`)}`,
    asks: (p) => [{ k: 'a) Wert', unit: '', v: p.a + p.b - p.c, d: 0 }, { k: 'b) Wert', unit: '', v: p.a - p.b + p.c, d: 0 }],
    fehler: (p) => nurKlar(pos([
      { ask: 1, v: p.a - p.b - p.c, msg: `Minus vor der Klammer dreht alle Vorzeichen in der Klammer: − (${p.b} − ${p.c}) = − ${p.b} + ${p.c}.` },
      { ask: 0, v: p.a + p.b + p.c, msg: 'Plus vor der Klammer: Die Vorzeichen bleiben. Das Minus in der Klammer bleibt ein Minus.' },
    ]), [p.a + p.b - p.c, p.a - p.b + p.c]),
    tipps: () => ['Plus vor der Klammer: Klammer weglassen, nichts ändern.', 'Minus vor der Klammer: Klammer weglassen und jedes Vorzeichen darin umdrehen.', 'Oder einfach zuerst die Klammer ausrechnen.'],
    loesung: (p) => [
      Z('x', 'a + (b − c) = a + b − c', 'a) '),
      R(`x = ${p.a} + ${p.b} − ${p.c}`),
      RES('x', `${p.a + p.b - p.c}`),
      Z('y', 'a − (b − c) = a − b + c', 'b) '),
      R(`y = ${p.a} − ${p.b} + ${p.c}`),
      RES('y', `${p.a - p.b + p.c}`),
      `Probe mit der Klammer zuerst: ${p.b} − ${p.c} = ${p.b - p.c}, also ${p.a} − ${p.b - p.c} = ${p.a - p.b + p.c}.`,
    ],
    loesungsbild: (p) => B.reihenfolge([{ t: `${p.a} − ` }, { t: `(${p.b} − ${p.c})`, s: 1 }], { zeilen: [`= ${p.a} − ${p.b} + ${p.c}`], erg: `= ${p.a - p.b + p.c}` }),
  }),
  task({
    id: 'gr3', karte: 'grund', stufe: 2, familie: 'rechnen', title: 'Klammern zuerst', src: RB('12–13'),
    gen: erst({ a: 8, b: 3, c: 2, d: 4, e: 16, f: 5, g: 3, h: 5, i: 10, j: 7 }, () => {
      const c = ganz(1, 9), f = ganz(1, 20), j = ganz(1, 9);
      return { a: ganz(2, 9), b: c + ganz(1, 9), c, d: ganz(2, 9), e: f + ganz(1, 15), f, g: ganz(1, 9), h: ganz(1, 9), i: j + ganz(1, 9), j };
    }),
    draw: (p) => B.reihenfolge([{ t: `${p.a} · ` }, { t: `(${p.b} − ${p.c})` }, { t: ` + ${p.d} · ` }, { t: `(${p.e} − ${p.f})` }]),
    text: (p) => `Berechne ohne Taschenrechner.<br>a) ${eq(`x = ${p.a} · (${p.b} − ${p.c}) + ${p.d} · (${p.e} − ${p.f})`)}<br>b) ${eq(`y = (${p.g} + ${p.h}) · (${p.i} − ${p.j})`)}`,
    asks: (p) => [{ k: 'a) x', unit: '', v: p.a * (p.b - p.c) + p.d * (p.e - p.f), d: 0 }, { k: 'b) y', unit: '', v: (p.g + p.h) * (p.i - p.j), d: 0 }],
    fehler: (p) => nurKlar(pos([
      { ask: 0, v: p.a * p.b - p.c + p.d * p.e - p.f, msg: 'Du hast die Klammern weggelassen. Zuerst den Inhalt der Klammern ausrechnen.' },
      { ask: 1, v: p.g + p.h * p.i - p.j, msg: 'Ohne Klammern rechnest du nur h · i. Jedes Glied der einen Klammer mal jedes Glied der anderen.' },
      { ask: 1, v: p.g * p.i - p.h * p.j, msg: 'Klammer mal Klammer gibt vier Produkte, nicht zwei.' },
    ]), [p.a * (p.b - p.c) + p.d * (p.e - p.f), (p.g + p.h) * (p.i - p.j)]),
    tipps: () => ['Reihenfolge: 1. Klammern, 2. Punkt, 3. Strich.', 'Rechne den Inhalt jeder Klammer zuerst aus.', 'Klammer mal Klammer: entweder beide Klammern ausrechnen und multiplizieren, oder jedes Glied mit jedem.'],
    loesung: (p) => [
      Z('x', 'a · (b − c) + d · (e − f)', 'a) '),
      R(`x = ${p.a} · ${p.b - p.c} + ${p.d} · ${p.e - p.f}`) + ' &nbsp;(1. Klammern)',
      R(`x = ${p.a * (p.b - p.c)} + ${p.d * (p.e - p.f)}`) + ' &nbsp;(2. Punkt)',
      RES('x', `${p.a * (p.b - p.c) + p.d * (p.e - p.f)}`),
      Z('y', '(g + h) · (i − j)', 'b) '),
      R(`y = ${p.g + p.h} · ${p.i - p.j}`),
      RES('y', `${(p.g + p.h) * (p.i - p.j)}`),
      `Oder jedes Glied mit jedem: ${p.g} · ${p.i} − ${p.g} · ${p.j} + ${p.h} · ${p.i} − ${p.h} · ${p.j} = ${(p.g + p.h) * (p.i - p.j)}.`,
    ],
    loesungsbild: (p) => B.reihenfolge([{ t: `${p.a} · ` }, { t: `(${p.b} − ${p.c})`, s: 1 }, { t: ` + ${p.d} · ` }, { t: `(${p.e} − ${p.f})`, s: 1 }], { zeilen: [`= ${p.a} · ${p.b - p.c} + ${p.d} · ${p.e - p.f}`, `= ${p.a * (p.b - p.c)} + ${p.d * (p.e - p.f)}`], erg: `= ${p.a * (p.b - p.c) + p.d * (p.e - p.f)}` }),
  }),
  task({
    id: 'gr4', karte: 'grund', stufe: 2, familie: 'rechnen', title: 'Taschenrechner und Runden', src: RB('13, Aufgabe 1'),
    gen: erst({ a: 217.583, b: 27.14, c: 0.043, d: 12 }, () => ({ a: rng(100, 300, 0.001), b: rng(10, 40, 0.01), c: rng(0.011, 0.099, 0.001), d: ganz(5, 30) })),
    draw: (p) => B.tasten([{ titel: 'Tastenfolge', keys: [n(p.a), '−', n(p.b), '×', n(p.c), '+', `${p.d}`, '='] }]),
    text: (p) => `Berechne mit dem Taschenrechner und runde auf 2 Stellen nach dem Komma: ${eq(`x = ${n(p.a)} − ${n(p.b)} · ${n(p.c)} + ${p.d}`)}`,
    asks: (p) => { const r = rund4(p); return [{ k: 'x', unit: '', v: r, d: 2, tol: 0.004 / r }]; },
    fehler: (p) => nurKlar(pos([{ ask: 0, v: (p.a - p.b) * p.c + p.d, msg: 'Du hast von links nach rechts gerechnet. Zuerst b · c, dann Plus und Minus.' }, { ask: 0, v: Math.floor((p.a - p.b * p.c + p.d) * 100 + 1e-7) / 100 === rund4(p) ? NaN : Math.floor((p.a - p.b * p.c + p.d) * 100 + 1e-7) / 100, msg: 'Abgeschnitten statt gerundet. Ist die 3. Stelle 5 bis 9, wird aufgerundet.' }]), [rund4(p)], 0.004 / rund4(p)),
    tipps: () => ['Auch mit dem Rechner gilt Punkt vor Strich. Moderne Rechner beachten das selbst.', 'Rechne zur Kontrolle zuerst b · c allein.', 'Runden: Ist die 3. Stelle nach dem Komma 0 bis 4, abrunden. Ist sie 5 bis 9, aufrunden.'],
    loesung: (p) => {
      const bc = p.b * p.c, v = p.a - bc + p.d, r = rund4(p), dritte = Math.floor(v * 1000 + 1e-7) % 10;
      return [
        Z('x', 'a − b · c + d'),
        R(`x = ${n(p.a)} − ${n(p.b)} · ${n(p.c)} + ${p.d}`),
        R(`x = ${n(p.a)} − ${n(bc, 5)} + ${p.d}`) + ' &nbsp;(Punkt vor Strich)',
        R(`x = ${n(v, 5)}`),
        RES('x', zwei(r)) + ` &nbsp;(3. Stelle ist ${dritte}: ${dritte >= 5 ? 'aufrunden' : 'abrunden'})`,
      ];
    },
  }),
  task({
    id: 'gr5', karte: 'grund', stufe: 2, familie: 'fehler', title: 'Der Bruchstrich ist eine Klammer', src: RB('12, Tabelle 2'),
    gen: erst({ a: 37, b: 11, c: 15, d: 9, o: O3() }, () => {
      const q = ganz(2, 12), k = ganz(2, 9), d = ganz(2, 20), a = ganz(1, q * k - 1);
      return { a, b: q * k - a, c: d + k, d, o: O3() };
    }),
    draw: (p) => B.tafel([`x = [${p.a} + ${p.b}|${p.c} − ${p.d}]`], { gr: 40 }),
    text: () => 'Berechne den Bruch. Dann: Welche Tastenfolge gibt am Taschenrechner das richtige Resultat?',
    asks: (p) => [
      { k: 'a) x', unit: '', v: (p.a + p.b) / (p.c - p.d), d: 0 },
      wahl('b) Richtige Tastenfolge', p.o[0], `( ${p.a} + ${p.b} ) ÷ ( ${p.c} − ${p.d} ) =`, [
        [`( ${p.a} + ${p.b} ÷ ${p.c} − ${p.d} ) =`, `Der Rechner teilt so nur ${p.b} durch ${p.c}. Zähler und Nenner brauchen je eine Klammer.`],
        [`( ${p.a} + ${p.b} ) ÷ ${p.c} − ${p.d} =`, `Der Rechner teilt durch ${p.c} und zieht dann ${p.d} ab. Auch der Nenner braucht eine Klammer.`],
        [`${p.a} + ${p.b} ÷ ( ${p.c} − ${p.d} ) =`, `Der Rechner teilt so nur ${p.b}. Auch der Zähler braucht eine Klammer.`],
      ]),
    ],
    fehler: (p) => nurKlar(pos([
      { ask: 0, v: p.a + p.b / p.c - p.d, msg: 'Ohne Klammern rechnet der Rechner Punkt vor Strich. Der Bruchstrich fasst Zähler und Nenner aber zusammen wie eine Klammer.' },
      { ask: 0, v: (p.a + p.b) / p.c - p.d, msg: 'Auch der Nenner ist eine Klammer: zuerst c − d, dann teilen.' },
      { ask: 0, v: p.a + p.b / (p.c - p.d), msg: 'Auch der Zähler ist eine Klammer: zuerst a + b, dann teilen.' },
    ]), [(p.a + p.b) / (p.c - p.d), 0]),
    tipps: () => ['Der Bruchstrich wirkt wie eine Klammer um den Zähler und eine um den Nenner.', 'Rechne Zähler und Nenner zuerst je für sich aus.', 'Am Rechner: ( Zähler ) ÷ ( Nenner ). Oder die Bruch-Taste nehmen.'],
    loesung: (p) => [
      Z('x', '[a + b|c − d] = (a + b) : (c − d)'),
      R(`x = [${p.a} + ${p.b}|${p.c} − ${p.d}]`),
      R(`x = [${p.a + p.b}|${p.c - p.d}]`),
      RES('x', `${(p.a + p.b) / (p.c - p.d)}`),
      `b) Am Rechner: ( ${p.a} + ${p.b} ) ÷ ( ${p.c} − ${p.d} ) =. Ohne Klammern rechnet der Rechner Punkt vor Strich und teilt nur eine Zahl.`,
    ],
  }),
  task({
    id: 'gr6', karte: 'grund', stufe: 1, familie: 'begruenden', title: 'Richtig runden', src: RB('11') + ' · Kreativ: Kettenrunden',
    // c endet nie auf 0 oder 9: sonst wäre «x,y» (1 Stelle) gleich viel wert wie «x,y0» (eine der Antworten).
    gen: erst({ g: 1, c: 57, t: 4, m: 24, d1: 3, d4: 7, o: O3() }, () => ({ g: ganz(0, 9), c: pick([...Array(89).keys()].map((i) => i + 10).filter((x) => x % 10 !== 0 && x % 10 !== 9)), t: pick([3, 4, 5, 6]), m: ganz(5, 60), d1: ganz(0, 8), d4: ganz(5, 9), o: O3() })),
    draw: (p) => {
      const lo = p.g + p.c / 100, v = lo + p.t / 1000;
      return B.zahlenstrahl({ von: lo, bis: lo + 0.01, teil: 0.001, jeder: 5, text: (x) => fmt(x, 3).replace(/^(\d+,\d\d)$/, '$10').replace(/^(\d+,\d)$/, '$100'), punkte: [{ v, t: (v).toFixed(3).replace('.', ',') + ' Fr.' }], titel: 'Zahlenstrahl' });
    },
    text: (p) => `a) Ein Teil kostet ${(p.g + p.c / 100 + p.t / 1000).toFixed(3).replace('.', ',')} Fr. Runde auf Rappen (2 Stellen nach dem Komma).<br>b) Ein Messwert ist ${p.m},${p.d1}45${p.d4} mm. Runde auf 1 Stelle nach dem Komma.`,
    asks: (p) => {
      const lo = p.g + p.c / 100, hi = lo + 0.01, auf = p.t >= 5;
      const r = zwei(auf ? hi : lo), f = zwei(auf ? lo : hi), e1 = (Math.round((p.g + p.c / 100 + p.t / 1000) * 10) / 10).toFixed(1).replace('.', ',');
      return [
        wahl('a) Gerundet auf Rappen', p.o[0], `${r} Fr.`, [
          [`${f} Fr.`, auf ? `Die 3. Stelle ist ${p.t}. Bei 5 bis 9 wird aufgerundet.` : `Die 3. Stelle ist ${p.t}. Bei 0 bis 4 wird abgerundet.`],
          [`${e1} Fr.`, 'Gefragt sind 2 Stellen nach dem Komma (Rappen), nicht 1.'],
        ]),
        wahl('b) Gerundet auf 1 Stelle', p.o[1], `${p.m},${p.d1} mm`, [
          [`${p.m},${p.d1 + 1} mm`, `Kettenrunden: ${p.m},${p.d1}45${p.d4} → ${p.m},${p.d1}46 → ${p.m},${p.d1}5 → ${p.m},${p.d1 + 1} ist falsch. Nur die Stelle direkt nach der Rundungsstelle zählt: Sie ist 4, also abrunden.`],
          [`${p.m},${p.d1}5 mm`, 'Gefragt ist 1 Stelle nach dem Komma, nicht 2.'],
        ]),
      ];
    },
    tipps: () => ['Schau nur die erste Ziffer an, die wegfällt.', '0, 1, 2, 3, 4: abrunden. 5, 6, 7, 8, 9: aufrunden.', 'Nie stufenweise runden. Nur einmal, direkt auf die gewünschte Stelle.'],
    loesung: (p) => {
      const lo = p.g + p.c / 100, auf = p.t >= 5;
      return [
        `a) Wegfallende Ziffer: ${p.t}. ${auf ? 'Aufrunden' : 'Abrunden'}: <b>${zwei(auf ? lo + 0.01 : lo)} Fr.</b>`,
        `b) Wegfallende Ziffer direkt nach der 1. Stelle: 4. Abrunden: <b>${p.m},${p.d1} mm</b>. Die Ziffern 5${p.d4} dahinter zählen nicht.`,
        'Kaufmännisch runden: Nur die erste wegfallende Ziffer entscheidet.',
      ];
    },
  }),
  task({
    id: 'gr7', karte: 'grund', stufe: 3, familie: 'kette', title: 'Minus mal Minus bei den Abmassen', src: 'Kreativ · Vorzeichenregeln RB S. 11–12, Abmasse wie im Kapitel Passungen',
    gen: erst({ N: 30, es: -0.02, T: 0.021 }, () => ({ N: pick([16, 20, 25, 30, 40, 50, 60]), es: pick([-0.007, -0.009, -0.01, -0.016, -0.02, -0.025, -0.03, -0.04, -0.05]), T: pick([0.009, 0.011, 0.013, 0.016, 0.019, 0.021, 0.025, 0.03]) })),
    draw: (p) => {
      const ei = +(p.es - p.T).toFixed(3), u = Math.round(ei * 1000), o = Math.round(p.es * 1000);
      const von = -10 * Math.ceil((-u + 6) / 10);
      return B.zahlenstrahl({ von, bis: 10, teil: 5, jeder: 2, text: (v) => zahl(v, 0), einheit: 'µm', feld: { a: u, b: o, t: 'T' }, punkte: [{ v: 0, t: 'Nulllinie (N)', farbe: C.GRAU }, { v: o, t: `es = ${zahl(o, 0)}` }, { v: u, t: `ei = ${zahl(u, 0)}` }], titel: 'Toleranzfeld' });
    },
    text: (p) => `Eine Welle hat das Nennmass N = ${p.N} mm und die Abmasse es = ${zahl(p.es, 3)} mm und ei = ${zahl(+(p.es - p.T).toFixed(3), 3)} mm (eigene Werte). Beide Abmasse sind negativ. Achte auf die Vorzeichen.`,
    asks: (p) => {
      const ei = +(p.es - p.T).toFixed(3);
      return [{ k: 'a) T', unit: 'mm', v: p.T, d: 3 }, { k: 'b) G_o', unit: 'mm', v: p.N + p.es, d: 3, tol: 1e-5 }, { k: 'c) G_u', unit: 'mm', v: p.N + ei, d: 3, tol: 1e-5 }];
    },
    fehler: (p) => {
      const ei = +(p.es - p.T).toFixed(3);
      return nurKlar([
        { ask: 0, v: -p.es - ei, msg: `es − ei = ${zahl(p.es, 3)} − (${zahl(ei, 3)}). Minus mal Minus gibt Plus: − (${zahl(ei, 3)}) = + ${n(-ei)}.` },
        { ask: 1, v: p.N - p.es, msg: `es ist negativ. N + es = ${p.N} + (${zahl(p.es, 3)}) heisst abziehen. Die Welle wird kleiner als ${p.N} mm.` },
        { ask: 2, v: p.N - ei, msg: `ei ist negativ. N + ei heisst abziehen. Die Welle wird kleiner als ${p.N} mm.` },
      ], [p.T, p.N + p.es, p.N + ei], 1e-5);
    },
    tipps: () => ['Abmasse immer mit Vorzeichen einsetzen, in Klammern.', 'Plus mal Minus gibt Minus: N + (−0,02) = N − 0,02. Minus mal Minus gibt Plus: − (−0,04) = + 0,04.', 'T = es − ei, G_o = N + es, G_u = N + ei.'],
    loesung: (p) => {
      const ei = +(p.es - p.T).toFixed(3);
      return [
        gg(`N = ${p.N} mm, es = ${zahl(p.es, 3)} mm, ei = ${zahl(ei, 3)} mm`, 'T, G_o, G_u'),
        Z('T', 'es − ei', 'a) '),
        R(`T = ${zahl(p.es, 3)} mm − (${zahl(ei, 3)} mm) = ${zahl(p.es, 3)} mm + ${n(-ei)} mm`),
        RES('T', `${n(p.T)} mm`),
        Z('G_o', 'N + es', 'b) '),
        R(`G_o = ${p.N} mm + (${zahl(p.es, 3)} mm)`),
        RES('G_o', `${n(p.N + p.es)} mm`),
        Z('G_u', 'N + ei', 'c) '),
        R(`G_u = ${p.N} mm + (${zahl(ei, 3)} mm)`),
        RES('G_u', `${n(p.N + ei)} mm`),
        `Probe: G_o − G_u = ${n(p.N + p.es)} − ${n(p.N + ei)} = ${n(p.T)} mm = T. Passt.`,
      ];
    },
  }),

  // ================= Brüche =================
  task({
    id: 'gr8', karte: 'brueche', stufe: 1, familie: 'bild', title: 'Bruchteil am Flachstahl', src: RB('14, Tabelle 1'),
    gen: erst({ L: 960, nn: 8, z: 3, o: O3() }, () => {
      const nn = pick([3, 4, 5, 6, 8, 10, 12]);
      let z = ganz(1, nn - 1);
      while (2 * z === nn) z = ganz(1, nn - 1);
      return { L: pick([600, 720, 840, 960, 1200, 1440]), nn, z, o: O3() };
    }),
    draw: (p) => B.stab({ n: p.nn, z: p.z, lL: `${p.L}`, lTeil: '?' }),
    text: (p) => `Ein Flachstahl ist ${p.L} mm lang. Er ist in ${p.nn} gleiche Teile eingeteilt. Der gelbe Teil wird abgesägt.`,
    asks: (p) => [
      wahl('a) Welcher Bruch ist gelb?', p.o[0], `${p.z}/${p.nn}`, [[`${p.nn - p.z}/${p.nn}`, 'Das ist der weisse Rest.'], [`${p.z}/${p.nn - p.z}`, 'Der Nenner zählt alle Teile, nicht nur die weissen.']]),
      { k: 'b) l', unit: 'mm', v: (p.z * p.L) / p.nn, d: 1 },
      wahl('c) Der gelbe Teil ist ein', p.o[1], 'echter Bruch', [['unechter Bruch', 'Unecht heisst: Zähler grösser als Nenner, Wert über 1.'], ['gemischte Zahl', 'Eine gemischte Zahl hat eine ganze Zahl vorne, z. B. 1 1/4.']]),
    ],
    fehler: (p) => nurKlar([
      { ask: 1, v: ((p.nn - p.z) * p.L) / p.nn, msg: 'Das ist der weisse Rest. Gefragt ist der gelbe Teil.' },
      { ask: 1, v: p.L / p.z, msg: `Nicht durch ${p.z} teilen. Zuerst durch ${p.nn} (ein Teil), dann mal ${p.z}.` },
    ], [0, (p.z * p.L) / p.nn, 0]),
    tipps: () => ['Der Nenner sagt, in wie viele gleiche Teile das Ganze geteilt ist. Der Zähler zählt die gelben Teile.', 'Ein Teil ist L : n lang.', 'l = z : n · L'],
    loesung: (p) => [
      `a) ${p.z} von ${p.nn} Teilen sind gelb: ${bruch(String(p.z), String(p.nn))}. Zähler kleiner als Nenner: ein <b>echter Bruch</b>.`,
      gg(`L = ${p.L} mm, Bruch ${p.z}/${p.nn}`, 'l'),
      Z('l', '[z|n] · L', 'b) '),
      R(`l = [${p.z}|${p.nn}] · ${p.L}${NB}mm`),
      RES('l', `${n((p.z * p.L) / p.nn)} mm`),
    ],
    loesungsbild: (p) => B.stab({ n: p.nn, z: p.z, lL: `${p.L}`, lTeil: `*${n((p.z * p.L) / p.nn)}` }),
  }),
  task({
    id: 'gr9', karte: 'brueche', stufe: 1, familie: 'rechnen', title: 'Erweitern', src: RB('14, Aufgabe 1'),
    gen: erst({ a: 3, b: 4, N: 24 }, () => {
      const N = pick([24, 36, 48, 60]), b = pick([2, 3, 4, 5, 6, 8, 9, 10, 12].filter((x) => N % x === 0));
      let a = ganz(1, b - 1);
      while (ggt(a, b) !== 1) a = ganz(1, b - 1);
      return { a, b, N };
    }),
    draw: (p) => B.stab({ n: p.b, z: p.a, titel: 'Bruch' }),
    text: (p) => `Erweitere den Bruch ${bruch(String(p.a), String(p.b))} so, dass der Nenner ${p.N} wird.`,
    asks: (p) => [{ k: 'a) Erweiterungsfaktor', unit: '', v: p.N / p.b, d: 0 }, { k: 'b) neuer Zähler', unit: '', v: (p.a * p.N) / p.b, d: 0 }],
    fehler: (p) => nurKlar(pos([
      { ask: 0, v: p.N - p.b, msg: 'Erweitern heisst multiplizieren, nicht addieren. Faktor = neuer Nenner : alter Nenner.' },
      { ask: 1, v: p.a + p.N - p.b, msg: 'Du hast addiert. Zähler und Nenner werden mit demselben Faktor multipliziert.' },
      { ask: 1, v: p.a, msg: 'Auch der Zähler muss mit dem Faktor multipliziert werden, sonst ändert sich der Wert.' },
    ]), [p.N / p.b, (p.a * p.N) / p.b]),
    tipps: () => ['Erweitern: Zähler und Nenner mit derselben Zahl multiplizieren. Der Wert bleibt gleich.', `Faktor = neuer Nenner : alter Nenner.`, 'Dann den Zähler mit dem Faktor multiplizieren.'],
    loesung: (p) => {
      const k = p.N / p.b;
      return [
        Z('[a|b]', '[a · k|b · k]'),
        `a) k = ${p.N} : ${p.b} = <b>${k}</b>`,
        R(`[${p.a}|${p.b}] = [${p.a} · ${k}|${p.b} · ${k}]`),
        RES(`[${p.a}|${p.b}]`, `[${p.a * k}|${p.N}]`, 'b) '),
        `Im Bild: Jeder Teil wird in ${k} feinere Teile zerlegt. Die gelbe Länge bleibt gleich.`,
      ];
    },
    loesungsbild: (p) => B.stab({ n: p.b, z: p.a, n2: p.N, z2: (p.a * p.N) / p.b, titel: 'Bruch' }),
  }),
  task({
    id: 'gr10', karte: 'brueche', stufe: 2, familie: 'rechnen', title: 'So weit wie möglich kürzen', src: RB('14, Aufgabe 2'),
    gen: erst({ Zz: 210, N: 315 }, () => {
      const q = ganz(2, 12);
      let p = ganz(1, q - 1);
      while (ggt(p, q) !== 1) p = ganz(1, q - 1);
      const k = pick([6, 12, 14, 15, 18, 21, 24, 35, 42, 45]);
      return { Zz: p * k, N: q * k };
    }),
    draw: (p) => B.tafel([`[${p.Zz}|${p.N}] = [?|?]`], { gr: 40 }),
    text: (p) => `Kürze den Bruch ${bruch(String(p.Zz), String(p.N))} so weit wie möglich.`,
    asks: (p) => { const g = ggt(p.Zz, p.N); return [{ k: 'a) Zähler', unit: '', v: p.Zz / g, d: 0 }, { k: 'b) Nenner', unit: '', v: p.N / g, d: 0 }]; },
    fehler: (p) => {
      const g = ggt(p.Zz, p.N), s = spf(g), msg = `Richtig gekürzt, aber noch nicht fertig. ${p.Zz / s} und ${p.N / s} haben noch einen gemeinsamen Teiler.`;
      return nurKlar([{ ask: 0, v: p.Zz / s, msg }, { ask: 1, v: p.N / s, msg }, { ask: 0, v: p.N / g, msg: 'Zähler und Nenner vertauscht.' }], [p.Zz / g, p.N / g]);
    },
    tipps: () => ['Kürzen: Zähler und Nenner durch dieselbe Zahl teilen. Der Wert bleibt gleich.', 'Probiere der Reihe nach 2, 3, 5, 7. Teile, solange es aufgeht.', 'Schneller: durch den grössten gemeinsamen Teiler (ggT) teilen.'],
    loesung: (p) => {
      const g = ggt(p.Zz, p.N);
      return [
        Z('[a · c|b · c]', '[a|b]'),
        `Grösster gemeinsamer Teiler: ggT(${p.Zz}, ${p.N}) = ${g}`,
        R(`[${p.Zz}|${p.N}] = [${p.Zz} : ${g}|${p.N} : ${g}]`),
        RES(`[${p.Zz}|${p.N}]`, `[${p.Zz / g}|${p.N / g}]`),
        `Probe: ${p.Zz} : ${p.N} = ${n(p.Zz / p.N, 4)} und ${p.Zz / g} : ${p.N / g} = ${n(p.Zz / p.N, 4)}.`,
      ];
    },
  }),
  task({
    id: 'gr11', karte: 'brueche', stufe: 2, familie: 'rechnen', title: 'Zollbruch in Dezimalzahl und mm', src: RB('14, Aufgaben 3 und 4'),
    gen: erst({ z: 3, nn: 8, d2: 48, o: O3() }, () => {
      const nn = pick([4, 8, 16, 32]);
      return { z: 2 * ganz(1, nn / 2) - 1, nn, d2: pick([12, 15, 24, 36, 45, 48, 64, 75, 85, 96]), o: O3() };
    }),
    draw: (p) => B.zahlenstrahl({ von: 0, bis: 1, teil: 1 / p.nn, jeder: p.nn / 4, text: (v) => (v === 0 ? '0' : v === 1 ? '1' : `${Math.round(v * 4) / ggt(Math.round(v * 4), 4)}/${4 / ggt(Math.round(v * 4), 4)}`), punkte: [{ v: p.z / p.nn, t: `${p.z}/${p.nn}"` }], einheit: 'inch', titel: 'Zollmassstab' }),
    text: (p) => `Eine Bohrung hat ${bruch(String(p.z), String(p.nn))} inch (Zoll). 1 inch = 25,4 mm.<br>a) Schreibe den Bruch als Dezimalzahl. b) Rechne in mm um. c) Schreibe 0,${p.d2} als gekürzten Bruch.`,
    asks: (p) => {
      const g = ggt(p.d2, 100), pz = p.d2 / g, pn = 100 / g;
      return [
        { k: 'a) x', unit: '', v: p.z / p.nn, d: exakt(p.z / p.nn, 6) },
        { k: 'b) d', unit: 'mm', v: (p.z / p.nn) * 25.4, d: 3 },
        wahl(`c) 0,${p.d2} =`, p.o[0], `${pz}/${pn}`, [[`${p.d2}/10`, 'Zwei Stellen nach dem Komma: Der Nenner ist 100, nicht 10.'], [`${pn}/${pz}`, 'Zähler und Nenner vertauscht. 0,… ist kleiner als 1, also Zähler kleiner als Nenner.']]),
      ];
    },
    fehler: (p) => nurKlar([
      { ask: 0, v: p.nn / p.z, msg: 'Du hast Nenner durch Zähler gerechnet. Richtig: Zähler : Nenner.' },
      { ask: 1, v: p.z / p.nn / 25.4, msg: 'Von inch in mm wird es mehr: mal 25,4, nicht durch.' },
      { ask: 1, v: (p.nn / p.z) * 25.4, msg: 'Der Bruch ist verkehrt gerechnet: Zähler : Nenner.' },
    ], [p.z / p.nn, (p.z / p.nn) * 25.4, 0]),
    tipps: () => ['Bruch in Dezimalzahl: Zähler durch Nenner teilen.', 'inch in mm: mal 25,4.', 'Dezimalzahl in Bruch: Ziffern nach dem Komma in den Zähler, in den Nenner 1 mit so vielen Nullen, wie es Stellen hat. Dann kürzen.'],
    loesung: (p) => {
      const x = p.z / p.nn, g = ggt(p.d2, 100);
      return [
        Z('x', '[Z|N] = Z : N', 'a) '),
        R(`x = ${p.z} : ${p.nn}`),
        RES('x', n(x)),
        `b) 1 inch = 25,4 mm`,
        R(`d = ${n(x)} · 25,4${NB}mm`),
        RES('d', `${n(x * 25.4, 4)} mm`),
        `c) ${eq(alsHtml(`0,${p.d2} = [${p.d2}|100] = [${p.d2} : ${g}|100 : ${g}] = [${p.d2 / g}|${100 / g}]`))}`,
      ];
    },
  }),
  task({
    id: 'gr12', karte: 'brueche', stufe: 2, familie: 'rechnen', title: 'Zwei Bleche in Zoll', src: RB('14, Tabelle 2') + ' · eigene Variante',
    gen: erst({ a: 3, b: 8, c: 5, d: 16 }, () => { const b = pick([4, 8, 16]), d = pick([4, 8, 16]); return { a: 2 * ganz(1, b / 2) - 1, b, c: 2 * ganz(1, d / 2) - 1, d }; }),
    draw: (p) => B.paket({ d: [p.a / p.b, p.c / p.d], l: [`${p.a}/${p.b}"`, `${p.c}/${p.d}"`], ges: 's = ?' }),
    text: (p) => `Zwei Bleche liegen aufeinander. Das obere ist ${bruch(String(p.a), String(p.b))} inch dick, das untere ${bruch(String(p.c), String(p.d))} inch. Wie dick ist das Paket? (1 inch = 25,4 mm)`,
    asks: (p) => {
      const H = Math.max(p.b, p.d), Zs = (p.a * H) / p.b + (p.c * H) / p.d;
      return [{ k: 'a) Hauptnenner', unit: '', v: H, d: 0 }, { k: 'b) Zähler der Summe', unit: '', v: Zs, d: 0 }, { k: 'c) s', unit: 'mm', v: (Zs / H) * 25.4, d: 2 }];
    },
    fehler: (p) => {
      const H = Math.max(p.b, p.d), Zs = (p.a * H) / p.b + (p.c * H) / p.d;
      return nurKlar([
        { ask: 0, v: p.b * p.d, msg: 'Das geht auch, aber der Hauptnenner ist das kleinste gemeinsame Vielfache. Hier ist er kleiner.' },
        { ask: 1, v: p.a + p.c, msg: 'Zähler darf man erst addieren, wenn beide Brüche den gleichen Nenner haben. Zuerst erweitern.' },
        { ask: 2, v: ((p.a + p.c) / (p.b + p.d)) * 25.4, msg: 'Nenner nie addieren. Zuerst gleichnamig machen, dann nur die Zähler addieren.' },
      ], [H, Zs, (Zs / H) * 25.4]);
    },
    tipps: () => ['Brüche addiert man nur mit gleichem Nenner (gleichnamig).', 'Hauptnenner: die kleinste Zahl, in der beide Nenner aufgehen. Bei 8 und 16 ist das 16.', 'Erweitern, Zähler addieren, Nenner bleibt. Dann mal 25,4 mm.'],
    loesung: (p) => {
      const H = Math.max(p.b, p.d), A = (p.a * H) / p.b, Cc = (p.c * H) / p.d, Zs = A + Cc;
      return [
        Z('[a|h] + [c|h]', '[a + c|h]'),
        `a) Hauptnenner: ${H}`,
        R(`s = [${p.a}|${p.b}] + [${p.c}|${p.d}] = [${A}|${H}] + [${Cc}|${H}]`),
        RES('s', `[${Zs}|${H}] inch`, 'b) '),
        R(`s = ${Zs} : ${H} · 25,4${NB}mm`, 'c) '),
        RES('s', `${n((Zs / H) * 25.4, 3)} mm`),
        Zs > H ? `${Zs}/${H} ist ein unechter Bruch (grösser als 1), als gemischte Zahl ${Math.floor(Zs / H)} ${Zs % H}/${H} inch.` : `${Zs}/${H} ist ein echter Bruch (kleiner als 1).`,
      ];
    },
    loesungsbild: (p) => { const H = Math.max(p.b, p.d), Zs = (p.a * H) / p.b + (p.c * H) / p.d; return B.paket({ d: [p.a / p.b, p.c / p.d], l: [`${p.a}/${p.b}"`, `${p.c}/${p.d}"`], ges: `*${Zs}/${H}"` }); },
  }),
  task({
    id: 'gr13', karte: 'brueche', stufe: 3, familie: 'fehler', title: 'Drei Zeilen, ein Fehler', src: 'Kreativ · Fehler finden, RB S. 14',
    gen: erst({ art: 'summe', a: 3, b: 5, c: 4, o: O3() } as P13, () => {
      const art = pick(['summe', 'dezimal', 'runden'] as const);
      if (art === 'runden') { const [a, b] = pick(RUNDBRUCH); return { art, a, b, c: 0, o: O3() }; }
      if (art === 'dezimal') { const b = pick([8, 16, 32]); return { art, a: 2 * ganz(1, b / 2) - 1, b, c: 0, o: O3() }; }
      const b = ganz(3, 9);
      return { art, a: ganz(1, b - 1), b, c: ganz(2, 9), o: O3() };
    }),
    draw: (p) => rechenweg(weg13(p), { titel: 'Rechenweg mit einem Fehler' }),
    text: (p) => ({
      summe: `Berechne ${eq(alsHtml(`x = [${p.a} + ${p.c}|${p.b} + ${p.c}]`))} als Dezimalzahl (3 Stellen).`,
      dezimal: `Eine Bohrung hat ${bruch(String(p.a), String(p.b))} inch. Rechne in mm um (1 inch = 25,4 mm).`,
      runden: `Schreibe ${bruch(String(p.a), String(p.b))} als Dezimalzahl, gerundet auf 2 Stellen.`,
    }[p.art]) + '<br>Ein Kollege rechnet so wie im Bild. Wo steckt der erste Fehler?',
    asks: (p) => {
      const z = ZEILE13[p.art];
      const nicht = (i: number) => (i < z ? 'Diese Zeile stimmt noch.' : 'Diese Zeile ist nur eine Folge. Der erste Fehler steht weiter oben.');
      const a = wahl('a) Der erste Fehler steht in', p.o[0], `Zeile ${z}`, [1, 2, 3].filter((i) => i !== z).map((i): [string, string] => [`Zeile ${i}`, nicht(i)]));
      return [a, { k: 'b) richtiges Resultat', unit: p.art === 'dezimal' ? 'mm' : '', v: v13(p), d: p.art === 'runden' ? 2 : 3, tol: p.art === 'runden' ? 0.004 : 0.01 }];
    },
    fehler: (p) => nurKlar([{ ask: 1, v: p.art === 'summe' ? p.a / p.b : p.art === 'dezimal' ? (p.b / p.a) * 25.4 : Math.floor((p.a / p.b) * 100) / 100, msg: 'Das ist das Resultat des Kollegen. Suche zuerst seinen Fehler.' }], [0, v13(p)], 0.01),
    tipps: () => ['Prüfe Zeile für Zeile: Stimmt diese Zeile, wenn die vorherige stimmt?', 'Kürzen geht nur bei Faktoren, nicht bei Summen. Bruch = Zähler : Nenner.', 'Runden: Die erste wegfallende Ziffer entscheidet.'],
    loesung: (p) => {
      if (p.art === 'summe') return [Z('x', '[a + c|b + c]'), `Fehler in Zeile 1: Aus einer Summe darf man nicht kürzen. Die ${p.c} ist kein Faktor, sondern ein Summand. Zuerst Zähler und Nenner ausrechnen.`, R(`x = [${p.a} + ${p.c}|${p.b} + ${p.c}] = [${p.a + p.c}|${p.b + p.c}]`), RES('x', n(v13(p), 3))];
      if (p.art === 'dezimal') return [Z('s', '[Z|N] · L'), `Fehler in Zeile 2: Der Kollege rechnet ${p.b} : ${p.a} statt ${p.a} : ${p.b}.`, R(`x = ${p.a} : ${p.b} = ${n(p.a / p.b)}`), R(`s = ${n(p.a / p.b)} · 25,4${NB}mm`), RES('s', `${n(v13(p), 4)} mm`)];
      return [Z('x', '[Z|N] = Z : N'), `Fehler in Zeile 3: abgeschnitten statt gerundet. Die 3. Stelle ist ${Math.floor((p.a / p.b) * 1000) % 10}, also aufrunden.`, R(`x = ${p.a} : ${p.b} = ${fmt(p.a / p.b, 4)}…`), RES('x', zwei(v13(p)))];
    },
  }),
  task({
    id: 'gr14', karte: 'brueche', stufe: 3, familie: 'kette', title: 'Teilkopf: Kurbel und Lochscheibe', src: 'Kreativ · Bruchrechnen beim Teilkopf (RB S. 14)',
    gen: erst({ T: 12, L: 18 }, () => { const T = pick(TEIL_T); return { T, L: pick(teilkopf(T).loecher) }; }),
    draw: (p) => B.lochscheibe({ L: p.L }),
    text: (p) => `Am Teilkopf gilt i = 40: 40 Kurbelumdrehungen drehen das Werkstück einmal herum. Du fräst ein Zahnrad mit T = ${p.T} Zähnen. Die Lochscheibe hat einen Lochkreis mit ${p.L} Löchern.<br>Wie viele ganze Umdrehungen und wie viele Lochabstände drehst du von Zahn zu Zahn?`,
    asks: (p) => { const t = teilkopf(p.T); return [{ k: 'a) ganze Umdrehungen', unit: '', v: t.w, d: 0 }, { k: 'b) Lochabstände', unit: '', v: (t.z * p.L) / t.nn, d: 0 }]; },
    fehler: (p) => { const t = teilkopf(p.T); return nurKlar([{ ask: 1, v: t.z, msg: `Der Bruch ${t.z}/${t.nn} muss auf den Lochkreis erweitert werden: Der Nenner wird ${p.L}.` }, { ask: 1, v: t.r, msg: `Erst kürzen (${t.r}/${p.T} = ${t.z}/${t.nn}), dann auf ${p.L} Löcher erweitern.` }], [t.w, (t.z * p.L) / t.nn]); },
    tipps: () => ['Kurbelumdrehungen pro Teilung: n_K = i : T = 40 : T.', 'Als gemischte Zahl schreiben: ganze Umdrehungen und ein Rest-Bruch.', 'Den Rest-Bruch kürzen und dann so erweitern, dass der Nenner gleich der Anzahl Löcher ist. Der Zähler sind die Lochabstände.'],
    loesung: (p) => {
      const t = teilkopf(p.T), k = (t.z * p.L) / t.nn;
      return [
        gg(`i = 40, T = ${p.T}, Lochkreis ${p.L} Löcher`, 'n_K'),
        Z('n_K', '[i|T]'),
        R(`n_K = [40|${p.T}] = ${t.w} + [${t.r}|${p.T}] = ${t.w} + [${t.z}|${t.nn}]`),
        R(`[${t.z}|${t.nn}] = [${t.z} · ${p.L / t.nn}|${t.nn} · ${p.L / t.nn}] = [${k}|${p.L}]`),
        RES('n_K', `${t.w} Umdrehungen + ${k} Lochabstände`),
        `Die Teilschere wird auf ${k} Lochabstände (${k + 1} Löcher) eingestellt.`,
      ];
    },
    loesungsbild: (p) => { const t = teilkopf(p.T); return B.lochscheibe({ L: p.L, k: (t.z * p.L) / t.nn }); },
  }),

  // ================= Potenzen und Zehnerpotenzen =================
  task({
    id: 'gr15', karte: 'potenzen', stufe: 1, familie: 'bild', title: 'Quadrat und Würfel', src: RB('15, Bild 2 und 3'),
    gen: erst({ l: 5 }, () => ({ l: pick([3, 4, 6, 7, 8, 9, 11, 12, 15, 20, 25, 30]) })),
    draw: (p) => B.wuerfel({ art: 'wuerfel', la: `l = ${p.l}`, lA: 'A = ?', lV: 'V = ?' }),
    text: (p) => `Ein Würfel hat die Kantenlänge l = ${p.l} mm. Wie gross ist eine Seitenfläche A? Wie gross ist das Volumen V?`,
    asks: (p) => [{ k: 'a) A', unit: 'mm²', v: p.l ** 2, d: 0 }, { k: 'b) V', unit: 'mm³', v: p.l ** 3, d: 0 }],
    fehler: (p) => nurKlar([
      { ask: 0, v: 2 * p.l, msg: `l² heisst l · l = ${p.l} · ${p.l}, nicht 2 · l.` },
      { ask: 1, v: 3 * p.l, msg: `l³ heisst l · l · l, nicht 3 · l.` },
      { ask: 1, v: p.l ** 2, msg: 'Das ist die Fläche. Beim Würfel kommt die Höhe dazu: l³.' },
    ], [p.l ** 2, p.l ** 3]),
    tipps: () => ['Eine Potenz ist ein kurzes Produkt: l² = l · l, l³ = l · l · l.', 'Fläche hat zwei Faktoren (mm²), Volumen drei (mm³).', 'Der Exponent zählt die Faktoren. Auch die Einheit wird potenziert.'],
    loesung: (p) => [
      gg(`l = ${p.l} mm`, 'A, V'),
      Z('A', 'l · l = l²', 'a) '),
      R(`A = ${p.l}${NB}mm · ${p.l}${NB}mm = (${p.l}${NB}mm)²`),
      RES('A', `${n(p.l ** 2)} mm²`),
      Z('V', 'l · l · l = l³', 'b) '),
      R(`V = (${p.l}${NB}mm)³`),
      RES('V', `${n(p.l ** 3)} mm³`),
    ],
    loesungsbild: (p) => B.wuerfel({ art: 'wuerfel', la: `l = ${p.l}`, lA: `A = ${n(p.l ** 2)} mm²`, lV: `V = ${n(p.l ** 3)} mm³` }),
  }),
  task({
    id: 'gr16', karte: 'potenzen', stufe: 1, familie: 'bild', title: 'Basis, Exponent, Potenzwert', src: RB('15, Bild 1'),
    gen: erst({ b: 5, e: 3, nm: ['A', 'B', 'C'], o: O3() }, () => {
      const e = ganz(2, 4), b = ganz(2, e === 4 ? 6 : 9), l = mische(3).map((i) => 'ABC'[i]);
      return { b, e, nm: l, o: O3() };
    }),
    draw: (p) => B.teile('potenz', { a: String(p.b), b: String(p.e), w: '?', namen: p.nm as [string, string, string] }),
    text: () => 'Eine Potenz hat drei Teile. Im Bild sind sie mit Buchstaben bezeichnet.',
    asks: (p) => [
      wahl('a) Der Exponent (die Hochzahl) ist bei', p.o[0], p.nm[1], [[p.nm[0], 'Das ist die Basis (Grundzahl). Sie wird mit sich selbst multipliziert.'], [p.nm[2], 'Das ist der Potenzwert, das Resultat.']]),
      { k: 'b) Potenzwert', unit: '', v: p.b ** p.e, d: 0 },
    ],
    fehler: (p) => nurKlar([
      { ask: 1, v: p.b * p.e, msg: `Der Exponent sagt, wie oft die Basis als Faktor steht: ${Array(p.e).fill(p.b).join(' · ')}. Nicht ${p.b} · ${p.e}.` },
      { ask: 1, v: p.e ** p.b, msg: 'Basis und Exponent vertauscht.' },
    ], [0, p.b ** p.e]),
    tipps: () => ['Die grosse Zahl unten ist die Basis, die kleine oben der Exponent.', 'Der Exponent zählt, wie oft die Basis als Faktor vorkommt.', 'Beispiel: 2⁴ = 2 · 2 · 2 · 2 = 16.'],
    loesung: (p) => [
      `a) Basis ${p.b} bei ${p.nm[0]}, Exponent ${p.e} bei <b>${p.nm[1]}</b>, Potenzwert bei ${p.nm[2]}.`,
      Z('a<sup>n</sup>', 'a · a · … · a', 'b) '),
      R(`${p.b}${H(p.e)} = ${Array(p.e).fill(p.b).join(' · ')}`),
      RES(`${p.b}${H(p.e)}`, `${n(p.b ** p.e)}`),
    ],
    loesungsbild: (p) => B.teile('potenz', { a: String(p.b), b: String(p.e), w: n(p.b ** p.e), namen: ['Basis', 'Exponent', 'Potenzwert'] }),
  }),
  task({
    id: 'gr17', karte: 'potenzen', stufe: 2, familie: 'rechnen', title: 'Potenzregeln', src: RB('16, Tabelle 1'),
    gen: erst({ x: 3, m: 2, k: 3, y: 4, i: 3, j: 2, u: 4, w: 6 }, () => { const j = ganz(2, 5); return { x: ganz(2, 9), m: ganz(2, 6), k: ganz(2, 6), y: ganz(2, 9), i: j + ganz(1, 4), j, u: ganz(2, 9), w: ganz(2, 9) }; }),
    draw: (p) => B.tafel([`a) ${p.x}${B.hoch(p.m)} · ${p.x}${B.hoch(p.k)} = ${p.x} hoch ?`, `b) ${p.y}${B.hoch(p.i)} : ${p.y}${B.hoch(p.j)} = ${p.y} hoch ?`, `c) ${p.u}² · ${p.w}² = ?`]),
    text: () => 'Schreibe a) und b) als eine einzige Potenz. Gesucht ist der Exponent. Rechne c) mit einer Regel aus.',
    asks: (p) => [{ k: 'a) Exponent', unit: '', v: p.m + p.k, d: 0 }, { k: 'b) Exponent', unit: '', v: p.i - p.j, d: 0 }, { k: 'c) Wert', unit: '', v: (p.u * p.w) ** 2, d: 0 }],
    fehler: (p) => nurKlar([
      { ask: 0, v: p.m * p.k, msg: 'Gleiche Basis multiplizieren: Exponenten addieren, nicht multiplizieren.' },
      { ask: 1, v: p.i / p.j, msg: 'Gleiche Basis dividieren: Exponenten subtrahieren, nicht dividieren.' },
      { ask: 1, v: p.i + p.j, msg: 'Beim Dividieren werden die Exponenten subtrahiert.' },
      { ask: 2, v: p.u * p.w * 2, msg: 'Hoch 2 heisst mal sich selbst, nicht mal 2.' },
      { ask: 2, v: p.u ** 2 + p.w ** 2, msg: 'Du hast addiert. Gefragt ist das Produkt.' },
    ], [p.m + p.k, p.i - p.j, (p.u * p.w) ** 2]),
    tipps: () => ['Schreib die Faktoren aus und zähle: 3² · 3³ = (3 · 3) · (3 · 3 · 3).', 'Gleiche Basis: mal → Exponenten addieren, geteilt → Exponenten subtrahieren.', 'Gleicher Exponent: zuerst die Basen multiplizieren, dann potenzieren: a² · b² = (a · b)².'],
    loesung: (p) => [
      Z('x<sup>m</sup> · x<sup>n</sup>', 'x<sup>m + n</sup>', 'a) '),
      R(`${p.x}${H(p.m)} · ${p.x}${H(p.k)} = ${p.x}${H(p.m + p.k)}`),
      RES('Exponent', `${p.m} + ${p.k} = ${p.m + p.k}`),
      Z('[x<sup>m</sup>|x<sup>n</sup>]', 'x<sup>m − n</sup>', 'b) '),
      R(`${p.y}${H(p.i)} : ${p.y}${H(p.j)} = ${p.y}${H(p.i - p.j)}`),
      RES('Exponent', `${p.i} − ${p.j} = ${p.i - p.j}`),
      Z('x<sup>n</sup> · y<sup>n</sup>', '(x · y)<sup>n</sup>', 'c) '),
      R(`${p.u}² · ${p.w}² = (${p.u} · ${p.w})² = ${p.u * p.w}²`),
      RES(`${p.u}² · ${p.w}²`, n((p.u * p.w) ** 2)),
    ],
    loesungsbild: (p) => B.tafel([
      `${p.x}${B.hoch(p.m)} · ${p.x}${B.hoch(p.k)} = ${p.x}${B.hoch(p.m + p.k)}`,
      `${p.y}${B.hoch(p.i)} : ${p.y}${B.hoch(p.j)} = ${p.y}${B.hoch(p.i - p.j)}`,
      `(${p.u} · ${p.w})² = ${p.u * p.w}² = ${n((p.u * p.w) ** 2)}`,
    ], { farben: [C.R, C.R, C.R] }),
  }),
  task({
    id: 'gr18', karte: 'potenzen', stufe: 2, familie: 'rechnen', title: 'Zehnerpotenzen schreiben', src: RB('15, Tabelle 1, und 18, Aufgabe 2'),
    gen: erst({ m: 4.2, e: 6 }, () => ({ m: rng(1.1, 9.9, 0.1), e: pick([-6, -5, -4, -3, -2, 3, 4, 5, 6, 7]) })),
    draw: (p) => B.zahlenstrahl({
      von: -6, bis: 9, teil: 1, jeder: 3, text: (v) => `10${B.hoch(v)}`, text2: (v) => ({ '-6': 'Mikro µ', '-3': 'Milli m', 0: '–', 3: 'Kilo k', 6: 'Mega M', 9: 'Giga G' } as Record<string, string>)[String(v)] ?? '',
      punkte: [{ v: p.e + Math.log10(p.m), t: lang(p.m, p.e) }], titel: 'Zehnerpotenzen',
    }),
    text: (p) => `Schreibe die Zahl ${lang(p.m, p.e)} als Zehnerpotenz: m · 10ⁿ, mit m zwischen 1 und 10.`,
    asks: (p) => [{ k: 'a) m', unit: '', v: p.m, d: 1, tol: 0.004 }, { k: 'b) n', unit: '', v: p.e, d: 0, neg: true }],
    fehler: (p) => nurKlar([
      { ask: 0, v: p.m * 10, msg: 'Die Zahl vor der Zehnerpotenz soll zwischen 1 und 10 liegen, mit einer Stelle vor dem Komma.' },
      { ask: 1, v: p.e + 1, msg: 'Um eine Stelle verzählt. Zähle, um wie viele Stellen das Komma wandert, bis eine Ziffer vor dem Komma steht.' },
      { ask: 1, v: p.e - 1, msg: 'Um eine Stelle verzählt. Zähle, um wie viele Stellen das Komma wandert, bis eine Ziffer vor dem Komma steht.' },
    ], [p.m, p.e]),
    tipps: () => ['Schiebe das Komma, bis genau eine Ziffer (nicht 0) davor steht.', 'Komma nach links geschoben: Exponent positiv (grosse Zahl). Nach rechts: Exponent negativ (Zahl unter 1).', 'Der Exponent ist die Anzahl Stellen, um die das Komma gewandert ist.'],
    loesung: (p) => [
      FO(`z = m · 10${H('n')} (1 ≤ m &lt; 10)`),
      `Das Komma wandert um ${Math.abs(p.e)} Stellen nach ${p.e > 0 ? 'links' : 'rechts'}. ${p.e > 0 ? 'Grosse Zahl: Exponent positiv.' : 'Zahl unter 1: Exponent negativ.'}`,
      RES(lang(p.m, p.e), `${n(p.m)} · 10${H(p.e)}`),
      `Gut lesbar ist ${n(p.m)} · 10${H(p.e)}, nicht ${n(p.m * 10)} · 10${H(p.e - 1)} oder ${n(p.m / 10, 3)} · 10${H(p.e + 1)}.`,
    ],
  }),
  task({
    id: 'gr19', karte: 'potenzen', stufe: 3, familie: 'kette', title: 'Welle wird warm: Rechnen mit 10⁻⁶', src: 'Kreativ · Zehnerpotenzen in der Werkstatt',
    gen: erst({ l: 200, dt: 20, T: 25, o: O3() }, () => {
      const l = rng(100, 500, 50), dt = ganz(10, 40), dl = 12e-3 * l * dt;
      // Je zur Hälfte grösser und kleiner als die Toleranz (sonst wäre «grösser» fast immer richtig).
      const TOLS = [10, 13, 16, 19, 22, 25, 30, 35, 40, 46, 52, 63, 74, 87, 100, 115, 140, 160, 185, 210, 250, 290];
      const ueber = TOLS.filter((t) => t > dl + 2), unter = TOLS.filter((t) => t < dl - 2);
      const T = pick(unter.length && (!ueber.length || Math.random() < 0.5) ? unter : ueber);
      return { l, dt, T, o: O3() };
    }),
    draw: (p) => B.welle({ ll: `l = ${p.l}`, ldl: 'Δl = ?', lt: `Δt = ${p.dt} K` }),
    text: (p) => `Eine Stahlwelle (l = ${p.l} mm) wird beim Schleifen um Δt = ${p.dt} K wärmer. Annahme: α = 12 · 10${H(-6)} 1/K. Die Längentoleranz ist ${p.T} µm.`,
    asks: (p) => {
      const um = 12e-3 * p.l * p.dt, gross = um > p.T;
      return [
        { k: 'a) Δl', unit: 'mm', v: um / 1000, d: 4 },
        { k: 'b) Δl', unit: 'µm', v: um, d: 1 },
        wahl('c) Δl ist', p.o[0], gross ? 'grösser als die Toleranz' : 'kleiner als die Toleranz', [[gross ? 'kleiner als die Toleranz' : 'grösser als die Toleranz', `Vergleiche in µm: ${n(um, 1)} µm und ${p.T} µm.`]]),
      ];
    },
    fehler: (p) => nurKlar([
      { ask: 0, v: 12e-5 * p.l * p.dt, msg: '10⁻⁶ ist 0,000 001 (6 Stellen). Du hast eine Stelle zu wenig.' },
      { ask: 0, v: 12e-7 * p.l * p.dt, msg: '10⁻⁶ ist 0,000 001 (6 Stellen). Du hast eine Stelle zu viel.' },
      { ask: 1, v: 12e-2 * p.l * p.dt, msg: '1 mm = 1000 µm. Prüfe, ob du mal 1000 gerechnet hast.' },
    ], [12e-6 * p.l * p.dt, 12e-3 * p.l * p.dt, 0]),
    tipps: () => ['Längenänderung: Δl = α · l · Δt.', 'Rechne zuerst 12 · l · Δt, dann mal 10⁻⁶ (Komma 6 Stellen nach links).', '1 mm = 10³ µm. Also 0,048 mm = 48 µm.'],
    loesung: (p) => {
      const prod = 12 * p.l * p.dt, um = 12e-3 * p.l * p.dt;
      return [
        gg(`l = ${p.l} mm, Δt = ${p.dt} K, α = 12 · 10${H(-6)} 1/K`, 'Δl'),
        Z('Δl', 'α · l · Δt', 'a) '),
        R(`Δl = 12 · 10${H(-6)} 1/K · ${p.l}${NB}mm · ${p.dt}${NB}K`),
        R(`Δl = ${fmt(prod, 0)} · 10${H(-6)} mm`),
        RES('Δl', `${n(um / 1000)} mm`),
        RES('Δl', `${n(um)} µm`, 'b) 1 mm = 1000 µm: '),
        `c) ${n(um)} µm ${um > p.T ? '&gt;' : '&lt;'} ${p.T} µm: Die Welle ist warm ${um > p.T ? 'schon ausserhalb der Toleranz. Erst nach dem Abkühlen messen!' : 'noch innerhalb der Toleranz.'}`,
      ];
    },
  }),
  task({
    id: 'gr20', karte: 'potenzen', stufe: 3, familie: 'fehler', title: 'Taschenrechner-Falle: ×10ˣ und Minus', src: 'Kreativ · Taschenrechner-Falle',
    gen: erst({ m: 12, e: -6, a: 3, o: O3() }, () => ({ m: ganz(2, 95), e: pick([-3, -4, -5, -6, -9]), a: ganz(3, 9), o: O3() })),
    draw: (p) => {
      const V = p.m * 10 ** (p.e + 1), ex = Math.floor(Math.log10(V) + 1e-9), mant = V / 10 ** ex;
      return B.tasten([{ titel: 'Ein Kollege tippt:', keys: [`${p.m}`, '×', '10', '×10ˣ', '(−)', `${-p.e}`, '='], anzeige: `${n(mant, 3)} × 10${B.hoch(ex)}`, farbe: C.F }]);
    },
    text: (p) => `Ein Kollege will ${eq(`${p.m} · 10${H(p.e)}`)} eingeben. Er tippt wie im Bild. Die Taste ×10ˣ (auf anderen Rechnern EXP oder EE) heisst schon «mal zehn hoch».`,
    asks: (p) => [
      wahl(`a) Richtige Tastenfolge für ${p.m} · 10${B.hoch(p.e)}`, p.o[0], `${p.m} ×10ˣ (−) ${-p.e} =`, [
        [`${p.m} × 10 ×10ˣ (−) ${-p.e} =`, 'Die Taste ×10ˣ enthält das «· 10» schon. So ist das Resultat 10-mal zu gross.'],
        [`${p.m} ×10ˣ ${-p.e} (−) =`, 'Das Minus gehört vor die Hochzahl.'],
        [`${p.m} ×10ˣ ${-p.e} =`, 'Das Minus fehlt. Das gibt eine riesige Zahl statt einer kleinen.'],
      ]),
      { k: 'b) Wie viel Mal zu gross ist die Anzeige des Kollegen?', unit: '', v: 10, d: 0 },
      wahl(`c) Du tippst (−) ${p.a} x² =. Der Rechner zeigt`, p.o[1], `−${p.a * p.a}`, [
        [`${p.a * p.a}`, `Der Rechner quadriert zuerst ${p.a} und setzt dann das Minus davor. Für (−${p.a})² = ${p.a * p.a} brauchst du eine Klammer.`],
        [`−${2 * p.a}`, 'Quadrieren heisst mal sich selbst, nicht mal 2.'],
      ]),
    ],
    fehler: () => [{ ask: 1, v: 100, msg: 'Nur ein «· 10» ist zu viel. Das gibt 10-mal zu viel, nicht 100-mal.' }],
    tipps: () => ['×10ˣ (EXP, EE) heisst «mal 10 hoch». Davor nie noch «× 10» tippen.', 'Negativer Exponent: das Vorzeichen (−) vor die Hochzahl.', 'Potenz vor Vorzeichen: −3² = −9. Nur (−3)² = 9.'],
    loesung: (p) => {
      const V = p.m * 10 ** (p.e + 1), ex = Math.floor(Math.log10(V) + 1e-9);
      return [
        FO(`z = m · 10${H('n')}`),
        `a) Richtig: <b>${p.m} ×10ˣ (−) ${-p.e} =</b>. Die Taste ersetzt «· 10 hoch».`,
        `b) Der Kollege rechnet ${p.m} · 10 · 10${H(p.e)} = ${p.m} · 10${H(p.e + 1)} = ${n(V / 10 ** ex, 3)} · 10${H(ex)}.`,
        RES('Faktor', '10'),
        `c) Der Rechner quadriert zuerst: −${p.a}² = −(${p.a} · ${p.a}) = <b>−${p.a * p.a}</b>. Mit Klammer: (−${p.a})² = ${p.a * p.a}.`,
      ];
    },
  }),
  task({
    id: 'gr21', karte: 'potenzen', stufe: 1, familie: 'schaetzen', title: 'Kopfrechnen: hoch minus und hoch null', src: RB('15–16'),
    gen: erst({ nn: 3, k: 7, j: 2, a: 5, o: O3() }, () => ({ nn: ganz(1, 4), k: ganz(2, 9), j: ganz(1, 4), a: ganz(2, 99), o: O3() })),
    draw: (p) => B.zahlenstrahl({ von: 0, bis: 1, teil: 1 / 16, jeder: 4, text: (v) => fmt(v, 2), punkte: [1, 2, 3, 4].map((i) => ({ v: 2 ** -i, t: i === p.nn ? `*2${B.hoch(-i)} = ?` : `2${B.hoch(-i)}`, farbe: i === p.nn ? C.R : C.L })), titel: 'Halbieren' }),
    text: (p) => `Ohne Taschenrechner.<br>a) ${eq(`2${H(-p.nn)} = ?`)} &nbsp; b) ${eq(`${p.k} · 10${H(-p.j)} = ?`)} &nbsp; c) ${eq(`${p.a}${H(0)} = ?`)}`,
    asks: (p) => [
      { k: 'a) Wert', unit: '', v: 2 ** -p.nn, d: exakt(2 ** -p.nn) },
      { k: 'b) Wert', unit: '', v: p.k * 10 ** -p.j, d: exakt(p.k * 10 ** -p.j) },
      wahl('c) Wert', p.o[0], '1', [['0', 'Hoch 0 gibt nicht 0. Jede Zahl hoch 0 ist 1.'], [`${p.a}`, `Hoch 1 gäbe ${p.a}. Hoch 0 ist 1.`]]),
    ],
    fehler: (p) => nurKlar([
      { ask: 0, v: 2 ** p.nn, msg: 'Minus im Exponenten heisst Kehrwert: 2⁻ⁿ = 1 : 2ⁿ. Das Resultat ist kleiner als 1.' },
      { ask: 0, v: 1 / (2 * p.nn), msg: 'Nicht 2 · n, sondern 2 hoch n im Nenner.' },
      { ask: 1, v: p.k * 10 ** -(p.j + 1), msg: 'Eine Stelle zu weit. 10⁻² = 0,01: Das Komma wandert 2 Stellen.' },
      { ask: 1, v: p.k * 10 ** -(p.j - 1), msg: 'Eine Stelle zu wenig. 10⁻² = 0,01: Das Komma wandert 2 Stellen.' },
    ], [2 ** -p.nn, p.k * 10 ** -p.j, 0]),
    tipps: () => ['Negativer Exponent: Kehrwert. a⁻ⁿ = 1 : aⁿ.', '10⁻ⁿ: Das Komma wandert n Stellen nach links. 10⁻² = 0,01.', 'Jede Zahl (ausser 0) hoch 0 ist 1.'],
    loesung: (p) => [
      FO(`a${H('−n')} = 1 : a${H('n')} und a${H(0)} = 1`),
      R(`2${H(-p.nn)} = [1|2${H(p.nn)}] = [1|${2 ** p.nn}]`, 'a) '),
      RES(`2${H(-p.nn)}`, n(2 ** -p.nn)),
      R(`${p.k} · 10${H(-p.j)} = ${p.k} · [1|${10 ** p.j}]`, 'b) '),
      RES(`${p.k} · 10${H(-p.j)}`, n(p.k * 10 ** -p.j)),
      `c) ${p.a}${H(0)} = <b>1</b>. Begründung: ${p.a}³ : ${p.a}³ = ${p.a}${H('3−3')} = ${p.a}${H(0)}, und eine Zahl durch sich selbst ist 1.`,
    ],
  }),

  // ================= Wurzeln =================
  task({
    id: 'gr22', karte: 'wurzeln', stufe: 1, familie: 'umgekehrt', title: 'Seite aus Fläche und Volumen', src: RB('17'),
    gen: erst({ s: 4, a: 3 }, () => ({ s: ganz(12, 60), a: pick([20, 30, 40, 50, 60]) })),
    draw: (p) => B.wuerfel({ art: 'beide', ls: 's = ?', lA: `A = ${n(p.s ** 2)} mm²`, la: 'a = ?', lV: `V = ${n(p.a ** 3)} mm³` }),
    text: (p) => `a) Ein quadratisches Blech hat die Fläche A = ${n(p.s ** 2)} mm². Wie lang ist eine Seite s?<br>b) Ein Würfel hat das Volumen V = ${n(p.a ** 3)} mm³. Wie lang ist eine Kante a?`,
    asks: (p) => [{ k: 'a) s', unit: 'mm', v: p.s, d: 1 }, { k: 'b) a', unit: 'mm', v: p.a, d: 1 }],
    fehler: (p) => nurKlar(pos([
      { ask: 0, v: p.s ** 2 / 2, msg: 'Wurzelziehen heisst nicht durch 2 teilen. Gesucht ist die Zahl, die mal sich selbst A ergibt.' },
      { ask: 1, v: p.a ** 3 / 3, msg: 'Kubikwurzel heisst nicht durch 3 teilen. Gesucht ist die Zahl, die dreimal mit sich selbst multipliziert V ergibt.' },
      { ask: 1, v: Math.sqrt(p.a ** 3), msg: 'Beim Würfel die dritte Wurzel (Kubikwurzel) ziehen, nicht die Quadratwurzel.' },
    ]), [p.s, p.a]),
    tipps: () => ['Wurzelziehen ist die Umkehrung des Potenzierens.', 'Quadrat: A = s², also s = √A. Würfel: V = a³, also a = ∛V.', 'Taschenrechner: √ bzw. ∛ (oft mit SHIFT). Probe: Resultat hoch 2 bzw. hoch 3.'],
    loesung: (p) => [
      Z('s', '√[A]', 'a) '),
      R(`s = √[${n(p.s ** 2)}${NB}mm²]`),
      RES('s', `${p.s} mm`),
      Z('a', '∛V', 'b) '),
      R(`a = ∛(${n(p.a ** 3)}${NB}mm³)`),
      RES('a', `${p.a} mm`),
      `Probe: ${p.s} · ${p.s} = ${n(p.s ** 2)} und ${p.a} · ${p.a} · ${p.a} = ${n(p.a ** 3)}.`,
    ],
    loesungsbild: (p) => B.wuerfel({ art: 'beide', ls: `*s = ${p.s}`, lA: `A = ${n(p.s ** 2)} mm²`, la: `*a = ${p.a}`, lV: `V = ${n(p.a ** 3)} mm³` }),
  }),
  task({
    id: 'gr23', karte: 'wurzeln', stufe: 2, familie: 'rechnen', title: 'Wurzel aus einer Summe', src: RB('17, Tabelle 1, und 18, Aufgabe 8'),
    gen: erst({ x: 8, y: 6, c: 15, b: 12, o: O3() }, () => {
      const T = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]], t1 = pick(T), t2 = pick(T), k1 = ganz(1, 4), k2 = ganz(1, 4);
      const sw = Math.random() < 0.5;
      return { x: t1[sw ? 0 : 1] * k1, y: t1[sw ? 1 : 0] * k1, c: t2[2] * k2, b: t2[Math.random() < 0.5 ? 0 : 1] * k2, o: O3() };
    }),
    draw: (p) => dreieck({ a: p.x, b: p.y, rot: 180, quadrate: [`${p.x}² = ${p.x ** 2}`, `${p.y}² = ${p.y ** 2}`, '?'] }),
    text: (p) => `Berechne ohne Rundung.<br>a) ${eq(alsHtml(`√[x² + y²]`))} für x = ${p.x}, y = ${p.y} &nbsp; b) ${eq(alsHtml(`√[c² − b²]`))} für c = ${p.c}, b = ${p.b}`,
    asks: (p) => {
      const v = Math.hypot(p.x, p.y);
      return [
        { k: 'a) Wert', unit: '', v, d: 0 },
        { k: 'b) Wert', unit: '', v: Math.sqrt(p.c ** 2 - p.b ** 2), d: 0 },
        wahl(`c) Gilt √(${p.x}² + ${p.y}²) = ${p.x} + ${p.y}?`, p.o[0], 'nein, nie bei einer Summe', [
          ['ja, bei jeder Summe', `Probe: ${p.x} + ${p.y} = ${p.x + p.y}, aber die Wurzel gibt ${n(v)}.`],
          ['ja, bei ganzen Zahlen', `Auch hier nicht: ${p.x} + ${p.y} = ${p.x + p.y}, aber die Wurzel gibt ${n(v)}.`],
        ]),
      ];
    },
    fehler: (p) => nurKlar([
      { ask: 0, v: p.x + p.y, msg: 'Die Wurzel aus einer Summe darf man nicht aufteilen. Zuerst addieren, dann die Wurzel ziehen.' },
      { ask: 0, v: p.x ** 2 + p.y ** 2, msg: 'Die Wurzel fehlt noch.' },
      { ask: 1, v: p.c - p.b, msg: 'Die Wurzel aus einer Differenz darf man nicht aufteilen. Zuerst subtrahieren, dann die Wurzel ziehen.' },
      { ask: 1, v: p.c ** 2 - p.b ** 2, msg: 'Die Wurzel fehlt noch.' },
    ], [Math.hypot(p.x, p.y), Math.sqrt(p.c ** 2 - p.b ** 2), 0]),
    tipps: () => ['Bei einer Summe oder Differenz unter der Wurzel: zuerst ausrechnen, dann die Wurzel ziehen.', `Rechne zuerst die Quadrate aus.`, '√(9 + 16) = √25 = 5, aber √9 + √16 = 7.'],
    loesung: (p) => [
      Z('w', '√[x² + y²]', 'a) '),
      R(`w = √[${p.x}² + ${p.y}²] = √[${p.x ** 2} + ${p.y ** 2}] = √[${p.x ** 2 + p.y ** 2}]`),
      RES('w', n(Math.hypot(p.x, p.y))),
      Z('w', '√[c² − b²]', 'b) '),
      R(`w = √[${p.c ** 2} − ${p.b ** 2}] = √[${p.c ** 2 - p.b ** 2}]`),
      RES('w', n(Math.sqrt(p.c ** 2 - p.b ** 2))),
      'c) Nein. Aus einer Summe oder Differenz kann man nur aus dem Ergebnis die Wurzel ziehen.',
    ],
  }),
  task({
    id: 'gr24', karte: 'wurzeln', stufe: 2, familie: 'schaetzen', title: 'Kopfrechnen mit Wurzelregeln', src: RB('17, Tabelle 1, und 18, Aufgabe 6'),
    gen: erst({ a: 9, b: 16, p: 9, q: 25, r: 0.008 }, () => {
      const Q = [4, 9, 16, 25, 36, 49, 64, 81, 100], q = pick(Q.slice(1));
      return { a: pick(Q), b: pick(Q), p: pick(Q.filter((x) => x < q)), q, r: pick([0.001, 0.008, 0.027, 0.064, 0.125, 0.216, 0.343, 0.512, 0.729]) };
    }),
    draw: (p) => B.tafel([`a)  √[${p.a} · ${p.b}] = ?`, `b)  √[[${p.p}|${p.q}]] = ?`, `c)  ∛(${n(p.r)}) = ?`]),
    text: () => 'Rechne ohne Taschenrechner. Ziehe die Wurzel aus jedem Faktor (bzw. aus Zähler und Nenner) einzeln.',
    asks: (p) => [
      { k: 'a) Wert', unit: '', v: Math.sqrt(p.a * p.b), d: 0 },
      { k: 'b) Wert', unit: '', v: Math.sqrt(p.p / p.q), d: 3 },
      { k: 'c) Wert', unit: '', v: Math.cbrt(p.r), d: 1 },
    ],
    fehler: (p) => nurKlar([
      { ask: 0, v: Math.sqrt(p.a) + Math.sqrt(p.b), msg: 'Bei einem Produkt die Wurzeln multiplizieren, nicht addieren.' },
      { ask: 0, v: (p.a * p.b) / 2, msg: 'Wurzelziehen heisst nicht durch 2 teilen.' },
      { ask: 1, v: p.p / p.q, msg: 'Die Wurzel fehlt noch: Ziehe sie aus Zähler und Nenner.' },
      { ask: 2, v: p.r / 3, msg: 'Dritte Wurzel heisst nicht durch 3 teilen. Gesucht: Zahl · Zahl · Zahl = Radikand.' },
      { ask: 2, v: Math.sqrt(p.r), msg: 'Das ist die Quadratwurzel. Gefragt ist die dritte Wurzel.' },
    ], [Math.sqrt(p.a * p.b), Math.sqrt(p.p / p.q), Math.cbrt(p.r)]),
    tipps: () => ['Produkt: √(a · b) = √a · √b. Bruch: √(a : b) = √a : √b.', 'Quadratzahlen kennen: 4, 9, 16, 25, 36, 49, 64, 81, 100.', 'Kubikzahlen: 0,2 · 0,2 · 0,2 = 0,008. Probe mit hoch 3.'],
    loesung: (p) => [
      Z('√[a · b]', '√[a] · √[b]', 'a) '),
      R(`√[${p.a} · ${p.b}] = ${Math.sqrt(p.a)} · ${Math.sqrt(p.b)}`),
      RES(`√[${p.a} · ${p.b}]`, n(Math.sqrt(p.a * p.b))),
      Z('√[[a|b]]', '[√[a]|√[b]]', 'b) '),
      R(`√[[${p.p}|${p.q}]] = [${Math.sqrt(p.p)}|${Math.sqrt(p.q)}]`),
      RES(`√[[${p.p}|${p.q}]]`, n(Math.sqrt(p.p / p.q), 3)),
      RES(`∛(${n(p.r)})`, n(Math.cbrt(p.r), 3), 'c) '),
      `Probe c): ${n(Math.cbrt(p.r), 3)} · ${n(Math.cbrt(p.r), 3)} · ${n(Math.cbrt(p.r), 3)} = ${n(p.r)}.`,
    ],
  }),
  task({
    id: 'gr25', karte: 'wurzeln', stufe: 3, familie: 'kette', title: 'Würfel aus Stahl mit gegebener Masse', src: 'Kreativ · Kubikwurzel mit Dichte (RB S. 17)',
    gen: erst({ m: 7.85 }, () => ({ m: rng(1, 40, 0.5) })),
    draw: (p) => B.wuerfel({ art: 'wuerfel', la: 'a = ?', lV: `m = ${n(p.m)} kg`, lm: 'ρ = 7,85 kg/dm³' }),
    text: (p) => `Ein Stahlwürfel soll genau m = ${n(p.m)} kg wiegen. ρ = 7,85 kg/dm³. Wie gross ist das Volumen? Wie lang muss eine Kante sein?`,
    asks: (p) => { const V = p.m / 7.85; return [{ k: 'a) V', unit: 'dm³', v: V, d: 3 }, { k: 'b) a', unit: 'mm', v: Math.cbrt(V) * 100, d: 1 }]; },
    fehler: (p) => { const V = p.m / 7.85; return nurKlar([
      { ask: 0, v: p.m * 7.85, msg: 'V = m : ρ. Du hast multipliziert.' },
      { ask: 1, v: Math.sqrt(V) * 100, msg: 'Beim Würfel die dritte Wurzel ziehen, nicht die Quadratwurzel.' },
      { ask: 1, v: Math.cbrt(V), msg: 'Das ist a in dm. 1 dm = 100 mm.' },
      { ask: 1, v: (V / 3) * 100, msg: 'Kubikwurzel heisst nicht durch 3 teilen.' },
    ], [V, Math.cbrt(V) * 100]); },
    tipps: () => ['Zuerst das Volumen: V = m : ρ.', 'Würfel: V = a³, also a = ∛V. V in dm³ gibt a in dm.', '1 dm = 100 mm.'],
    loesung: (p) => {
      const V = p.m / 7.85, a = Math.cbrt(V);
      return [
        gg(`m = ${n(p.m)} kg, ρ = 7,85 kg/dm³`, 'V, a'),
        Z('V', '[m|ρ]', 'a) '),
        R(`V = [${n(p.m)}${NB}kg|7,85${NB}kg/dm³]`),
        RES('V', `${n(V, 3)} dm³`),
        Z('a', '∛V', 'b) '),
        R(`a = ∛(${n(V, 3)}${NB}dm³) = ${n(a, 4)} dm`),
        RES('a', `${n(a * 100, 1)} mm`),
        `Probe: (${n(a, 4)} dm)³ · 7,85 kg/dm³ ≈ ${n(a ** 3 * 7.85, 2)} kg.`,
      ];
    },
    loesungsbild: (p) => B.wuerfel({ art: 'wuerfel', la: `*a = ${n(Math.cbrt(p.m / 7.85) * 100, 1)}`, lV: `m = ${n(p.m)} kg`, lm: 'ρ = 7,85 kg/dm³' }),
  }),

  // ================= Zahlensysteme =================
  task({
    id: 'gr26', karte: 'zahlen', stufe: 1, familie: 'bild', title: 'Dualzahl lesen', src: RB('9, Tabelle 4'),
    gen: erst({ z: 22 }, () => ({ z: ganz(17, 127) })),
    draw: (p) => B.stellen({ basis: 2, ziffern: dual(p.z) }),
    text: (p) => `Wandle die Dualzahl z_2 = ${dual(p.z)} in eine Dezimalzahl um. Die Tafel zeigt die Stellenwerte.`.replace('z_2', 'z<sub>2</sub>'),
    asks: (p) => [{ k: 'z_10', unit: '', v: p.z, d: 0 }],
    fehler: (p) => nurKlar([
      { ask: 0, v: parseInt(rueck(dual(p.z)), 2), msg: 'Die Stellenwerte beginnen rechts mit 1 (2⁰) und wachsen nach links.' },
      { ask: 0, v: [...dual(p.z)].filter((c) => c === '1').length, msg: 'Nicht die Einsen zählen. Jede 1 zählt mit ihrem Stellenwert.' },
    ], [p.z]),
    tipps: () => ['Stellenwerte von rechts: 1, 2, 4, 8, 16, 32, 64.', 'Jede Ziffer mal ihren Stellenwert.', 'Dann alles addieren. Nur die Stellen mit 1 zählen.'],
    loesung: (p) => [
      Z('z_10', 'Σ Ziffer · Stellenwert'),
      R(`z_10 = ${summe(dual(p.z), 2)}`),
      RES('z_10', `${p.z}`),
    ],
    loesungsbild: (p) => B.stellen({ basis: 2, ziffern: dual(p.z), summe: `z_10 = ${summe(dual(p.z), 2)} = {${p.z}}` }),
  }),
  task({
    id: 'gr27', karte: 'zahlen', stufe: 2, familie: 'umgekehrt', title: 'Dezimal in Dual: Restverfahren', src: RB('9, Tabelle 3'),
    gen: erst({ z: 14, o: O3() }, () => { let z = ganz(10, 63); while (PAL(dual(z))) z = ganz(10, 63); return { z, o: O3() }; }),
    draw: (p) => B.rest({ z: p.z, basis: 2, zeige: false }),
    text: (p) => `Wandle z<sub>10</sub> = ${p.z} mit dem Restverfahren in eine Dualzahl um.`,
    asks: (p) => {
      const d = dual(p.z), r = rueck(d);
      let f = dual(p.z ^ 2);
      if (f === d || f === r) f = dual(p.z ^ 4);
      return [
        wahl('a) z_2 =', p.o[0], d, [[r, 'Du hast die Reste von oben nach unten gelesen. Richtig: von unten nach oben.'], [f, 'Ein Rest ist falsch. Prüfe jede Zeile: Rest = Zahl − 2 · Ergebnis.']]),
        { k: 'b) Stellenwert der vordersten 1', unit: '', v: 2 ** (d.length - 1), d: 0 },
      ];
    },
    fehler: (p) => nurKlar([{ ask: 1, v: 2 ** dual(p.z).length, msg: 'Die hinterste Stelle hat den Stellenwert 1 (2⁰). Die vorderste von n Stellen hat 2 hoch (n − 1).' }], [0, 2 ** (dual(p.z).length - 1)]),
    tipps: () => ['Teile immer durch 2 und schreib den Rest (0 oder 1) auf.', 'Mit dem Ergebnis weiter teilen, bis 0 herauskommt.', 'Die Reste von unten nach oben gelesen ergeben die Dualzahl.'],
    loesung: (p) => [
      `a) Reste von unten nach oben gelesen: <b>z<sub>2</sub> = ${dual(p.z)}</b>`,
      Z('z_10', 'Σ Ziffer · Stellenwert', 'Probe: '),
      R(`z_10 = ${summe(dual(p.z), 2)} = ${p.z}`),
      RES('Stellenwert', `${2 ** (dual(p.z).length - 1)}`, 'b) '),
    ],
    loesungsbild: (p) => B.rest({ z: p.z, basis: 2, zeige: true }),
  }),
  task({
    id: 'gr28', karte: 'zahlen', stufe: 2, familie: 'rechnen', title: 'Hexadezimal in Dezimal', src: RB('10, Tabelle 2'),
    gen: erst({ h: 'A2F' }, () => { let z = ganz(160, 4095); while (!/[A-F]/.test(hex(z)) || PAL(hex(z))) z = ganz(160, 4095); return { h: hex(z) }; }),
    draw: (p) => B.stellen({ basis: 16, ziffern: p.h }),
    text: (p) => `Wandle die Hexadezimalzahl z<sub>16</sub> = ${p.h} in eine Dezimalzahl um. A = 10, B = 11, … F = 15.`,
    asks: (p) => [{ k: 'z_10', unit: '', v: parseInt(p.h, 16), d: 0 }],
    fehler: (p) => {
      const plus = [...p.h].reduce((t, c) => t * 16 + (/[A-F]/.test(c) ? parseInt(c, 16) + 1 : parseInt(c, 16)), 0);
      return nurKlar([
        { ask: 0, v: plus, msg: 'Die Buchstaben sind um 1 zu gross. A = 10, B = 11, C = 12, D = 13, E = 14, F = 15 (nicht 16).' },
        { ask: 0, v: parseInt(rueck(p.h), 16), msg: 'Die Stellenwerte beginnen rechts mit 1 (16⁰), dann 16, dann 256.' },
      ], [parseInt(p.h, 16)]);
    },
    tipps: () => ['Stellenwerte von rechts: 1, 16, 256, 4096.', 'Buchstaben zuerst in Ziffernwerte: A = 10 … F = 15.', 'Ziffernwert mal Stellenwert, dann alles addieren.'],
    loesung: (p) => [
      Z('z_10', 'Σ Ziffer · Stellenwert'),
      R(`z_10 = ${summe(p.h, 16)}`),
      RES('z_10', `${n(parseInt(p.h, 16))}`),
    ],
    loesungsbild: (p) => B.stellen({ basis: 16, ziffern: p.h, summe: `z_10 = ${summe(p.h, 16)} = {${parseInt(p.h, 16)}}` }),
  }),
  task({
    id: 'gr29', karte: 'zahlen', stufe: 2, familie: 'umgekehrt', title: 'Dezimal in Hexadezimal', src: RB('10, Tabelle 1'),
    gen: erst({ z: 2016, o: O3() }, () => { let z = ganz(200, 4000); while (!/[A-F]/.test(hex(z)) || PAL(hex(z))) z = ganz(200, 4000); return { z, o: O3() }; }),
    draw: (p) => B.rest({ z: p.z, basis: 16, zeige: false }),
    text: (p) => `Wandle z<sub>10</sub> = ${n(p.z)} mit dem Restverfahren in eine Hexadezimalzahl um. Teile immer durch 16.`,
    asks: (p) => {
      const h = hex(p.z), ziff: number[] = [];
      for (let z = p.z; z > 0; z = Math.floor(z / 16)) ziff.unshift(z % 16);
      return [
        wahl('z_16 =', p.o[0], h, [[rueck(h), 'Die Reste von unten nach oben lesen.'], [ziff.join(''), 'Reste von 10 bis 15 werden zu den Buchstaben A bis F.']]),
        { k: 'Probe: Stellenwert der vordersten Ziffer', unit: '', v: 16 ** (h.length - 1), d: 0 },
      ];
    },
    fehler: (p) => nurKlar([{ ask: 1, v: 16 ** hex(p.z).length, msg: 'Die hinterste Stelle hat den Stellenwert 1 (16⁰). Bei 3 Stellen ist die vorderste 16² = 256.' }], [0, 16 ** (hex(p.z).length - 1)]),
    tipps: () => ['Teile durch 16. Der Rest liegt zwischen 0 und 15.', 'Rest 10 bis 15: als A bis F schreiben.', 'Die Reste von unten nach oben lesen.'],
    loesung: (p) => [
      `Reste von unten nach oben: <b>z<sub>16</sub> = ${hex(p.z)}</b>`,
      Z('z_10', 'Σ Ziffer · Stellenwert', 'Probe: '),
      R(`z_10 = ${summe(hex(p.z), 16)} = ${p.z}`),
      RES('Stellenwert', `${16 ** (hex(p.z).length - 1)}`),
    ],
    loesungsbild: (p) => B.rest({ z: p.z, basis: 16, zeige: true }),
  }),
  task({
    id: 'gr30', karte: 'zahlen', stufe: 3, familie: 'fehler', title: 'Dual in Hex mit Vierergruppen', src: RB('10, Aufgabe 4') + ' · Kreativ: Druckfehler finden',
    gen: erst({ z: 56, o: O3() }, () => {
      let z = ganz(33, 127);
      while (vonLinks(dual(z)) === hex(z) || PAL(hex(z)) || rueck(hex(z)) === vonLinks(dual(z))) z = ganz(33, 127);
      return { z, o: O3() };
    }),
    draw: (p) => B.stellen({ basis: 2, ziffern: dual(p.z), gruppen: [...hex(p.z)].map(() => '?') }),
    text: (p) => `Wandle die Dualzahl ${dual(p.z)} direkt in eine Hexadezimalzahl um. Trick: Je 4 Dualstellen ergeben genau eine Hex-Ziffer (2⁴ = 16).<br>In einem Lehrbuch steht: «z<sub>16</sub> = F ergibt z<sub>10</sub> = 16».`,
    asks: (p) => [
      wahl('a) z_16 =', p.o[0], hex(p.z), [[vonLinks(dual(p.z)), 'Die Vierergruppen beginnen rechts, wie die Stellenwerte. Links bleibt eine kürzere Gruppe.'], [rueck(hex(p.z)), 'Die Reihenfolge der Gruppen bleibt gleich. Nichts umdrehen.']]),
      { k: 'b) z_10', unit: '', v: p.z, d: 0 },
      wahl('c) Was stimmt beim Satz aus dem Lehrbuch?', p.o[1], 'Druckfehler, F = 15', [['stimmt, F = 16', 'Die Ziffern gehen von 0 bis 15. 16 ist hexadezimal schon zweistellig: 10.'], ['Druckfehler, F = 14', 'E = 14, F = 15.']]),
    ],
    fehler: (p) => nurKlar([{ ask: 1, v: parseInt(rueck(dual(p.z)), 2), msg: 'Die Stellenwerte beginnen rechts mit 1 (2⁰).' }], [0, p.z]),
    tipps: () => ['Teile die Dualzahl von rechts in Vierergruppen.', 'Jede Gruppe hat einen Wert von 0 bis 15: 8 · _ + 4 · _ + 2 · _ + 1 · _.', 'Werte 10 bis 15 als A bis F schreiben. Die grösste Hex-Ziffer ist F = 15.'],
    loesung: (p) => {
      const d = dual(p.z), k = d.length % 4, gr: string[] = [];
      if (k) gr.push(d.slice(0, k));
      for (let i = k; i < d.length; i += 4) gr.push(d.slice(i, i + 4));
      return [
        `a) Von rechts in Vierergruppen: ${gr.join(' | ')} → ${gr.map((g) => `${parseInt(g, 2)}`).join(' | ')} → <b>${hex(p.z)}</b>`,
        Z('z_10', 'Σ Ziffer · Stellenwert', 'b) '),
        R(`z_10 = ${summe(d, 2)}`),
        RES('z_10', `${p.z}`),
        'c) Druckfehler. Hexadezimal geht von 0 bis F, also 0 bis 15. F = 15, und 16 schreibt man hexadezimal als 10.',
      ];
    },
    loesungsbild: (p) => B.stellen({ basis: 2, ziffern: dual(p.z), gruppen: [...hex(p.z)] }),
  }),
];

/** Ganzzahlige Resultate (Zählen, Umwandeln, Kürzen) nur exakt annehmen: Standard-Toleranz 1,5 % liesse bei 2607 auch 2600 gelten. */
const exaktGanz = (t: Task): Task => ({
  ...t,
  asks: (p) => t.asks(p).map((a) => ((a.kind === undefined || a.kind === 'num') && a.tol === undefined && Number.isInteger(a.v) && a.v !== 0 ? { ...a, tol: Math.min(0.015, 0.45 / Math.abs(a.v)) } : a)),
});

export const AUFGABEN: Task[] = LISTE.map(exaktGanz);
