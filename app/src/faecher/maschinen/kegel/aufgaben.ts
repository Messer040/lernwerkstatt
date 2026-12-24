// Kapitel «Kegel» (05.12.2026, Buchpaket P3).
// Quellen: Rechenbuch Metall S. 212–213 (Kegelmasse, Beispiele und Aufgaben), S. 22 (Winkel in Grad, Minuten, Sekunden),
// S. 305 Nr. 11 (Kegelverbindung); Fachkunde Metall S. 70 (Kegelprüfung); Tabellenbuch S. 79 (Angabe der Verjüngung);
// Klausur 1 Maschinentechnik «Kegel» (Morse- und Steilkegel, Begriff, Δd, Kegelwinkel in ° ′ ″).
// Alle Resultate kommen aus rechnen.ts. Beim ersten Aufruf zeigen viele Aufgaben die Buch- oder Klausurwerte.
import { task, type NumAsk, type Task } from '../../../core/types';
import { eq, f, l } from '../../../core/text';
import { exaktNum } from '../../../core/pruefen';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import * as B from './bilder';
import {
  A40, GRAD, MORSE, MORSE_D1, MORSE_HALB_TB, STEIL_C, cAusWinkel, dezimal, einsZu, einstellwinkel, gms, gmsRund, gmsText, kegelwinkel, morseX, normalkraft, radialWeg,
} from './rechnen';

const RB212 = 'Rechenbuch Metall S. 212';
const RB213 = 'Rechenbuch Metall S. 213';
const RB22 = 'Rechenbuch Metall S. 22';
const FK70 = 'Fachkunde Metall S. 70';
const KL = 'Klausur 1 MT «Kegel»';
const MW = (x: string) => `Machine World S. ${x}`;
/** Werkzeugkegel nach Normen-Auszug S. 216–218 (Tabellen 217/1, 217/2, 218/1). */
const WKZ_KEGEL = [
  { name: 'Morsekegel', C: 'etwa 1 : 20', nr: 'Nr. 0 bis 6', anw: 'Bohrer, Reibahlen, Zentrierspitzen' },
  { name: 'Steilkegel', C: '7 : 24', nr: 'Nr. 30 bis 60', anw: 'Fräsdorne und Messerköpfe an Fräsmaschinen' },
  { name: 'Hohlschaftkegel', C: '1 : 9,98', nr: 'HSK-A 32 bis HSK-A 100', anw: 'schneller Werkzeugwechsel mit Plananlage' },
];

// ---------- Antworten ----------
/** Durchmesser oder Länge in mm: Musterlösung mit 3 Stellen, gilt auf ±0,011 mm (auch auf 2 Stellen gerundet). */
const mmAsk = (k: string, v: number): NumAsk => ({ k, unit: 'mm', v, d: 3, tol: 0.011 / v });
/** x in C = 1 : x */
const xAsk = (k: string, x: number, tol?: number): NumAsk => ({ k, unit: '', v: x, d: 3, ...(tol ? { tol } : {}) });
/** Winkel in Grad (Dezimalzahl, 3 Stellen). Auf 2 Stellen gerundet gilt auch. */
const gradAsk = (k: string, v: number): NumAsk => ({ k, unit: '°', v, d: 3, tol: 0.0051 / v });
/** Winkel in Grad, Minuten, Sekunden. Sekunden: ±2″ (gerundet oder abgeschnitten wie in der Klausur). */
function gmsAsks(k: string, grad: number): NumAsk[] {
  const { g, m, s } = gms(grad);
  return [
    { k: `${k}: Grad`, unit: '°', v: g, tol: 0 },
    { k: `${k}: Minuten`, unit: '′', v: m, tol: 0 },
    { k: `${k}: Sekunden`, unit: '″', v: s, d: 0, tol: 2 / s },
  ];
}
/** Für Fragen in ° ′ ″: alle Teile ab 1, Sekunden weit genug weg von 0 und 60. */
const gmsOk = (grad: number) => { const { g, m, s } = gms(grad); return g >= 1 && m >= 1 && s >= 3 && s <= 57; };

/** Typischer Fehler bei ° ′ ″: Kommastellen als Minuten gelesen. Nur wenn der Wert anders ist als richtig. */
function minutenFehler(ask: number, grad: number) {
  const { m } = gms(grad);
  const falsch = Math.round((grad - Math.floor(grad)) * 100);
  return falsch !== m && falsch > 0 ? [{ ask, v: falsch, msg: 'Die Kommastellen sind keine Minuten. Minuten = Kommastellen · 60.' }] : [];
}

/**
 * Typische Fehler bei α/2: ganzer Kegelwinkel α oder tan(α/2) = C gerechnet.
 * Bei flachen Kegeln liegen beide Werte fast gleich, dann gibt es eine gemeinsame Meldung.
 */
function doppelFehler(ask: number, C: number) {
  const a = kegelwinkel(C), t = Math.atan(C) * GRAD, h = einstellwinkel(C);
  const tolAbs = (0.0051 / h) * Math.max(a, t);
  if (Math.abs(a - t) <= tolAbs) {
    return [{ ask, v: a, msg: 'Das ist etwa doppelt so viel: der ganze Kegelwinkel α oder tan(α/2) = C gerechnet. Richtig: tan(α/2) = C : 2.' }];
  }
  return [
    { ask, v: a, msg: 'Das ist der ganze Kegelwinkel α. Gefragt ist α/2: tan(α/2) = C : 2.' },
    { ask, v: t, msg: 'Du hast tan(α/2) = C gerechnet. Richtig: tan(α/2) = C : 2.' },
  ];
}

// ---------- Zufallswerte ----------
const X_LISTE = [4, 5, 8, 10, 12, 15, 20, 25, 30];
/** Kegel mit ganzzahligen Durchmessern: D − d = dd, L = x · dd (20 … 200 mm). */
function zufallsKegel(xs = X_LISTE) {
  for (;;) {
    const x = pick(xs), dd = pick([1, 2, 3, 4, 5, 6, 8]);
    const L = x * dd;
    if (L < 20 || L > 200) continue;
    const d = rng(20, 90, 2);
    return { D: d + dd, d, L, x };
  }
}
const mmT = (v: number, d = 3) => `${fmt(v, d)} mm`;

const CHEF = ['Lena', 'Nico', 'Tim', 'Sara'];

export const AUFGABEN: Task[] = [
  // ================= Karte verjuengung =================
  task({
    id: 'kg1', karte: 'verjuengung', stufe: 1, familie: 'rechnen', src: `${RB212}, Beispiel`,
    title: 'Kegelverhältnis und Kegelneigung',
    gen: erst({ D: 60, d: 46, L: 70, x: 5 }, () => zufallsKegel()),
    draw: (p) => B.kegel({ D: `D = ${p.D}`, d: `d = ${p.d}`, L: `L = ${p.L}`, C: '1 : ?' }),
    text: (p) => `Ein Kegel hat ${l(`D = ${p.D} mm`)}, ${l(`d = ${p.d} mm`)} und ${l(`L = ${p.L} mm`)}. Berechne a) das Kegelverhältnis C und b) die Kegelneigung C/2. Schreibe beide als 1 : x.`,
    asks: (p) => [xAsk('a) C = 1 :', p.x), xAsk('b) C/2 = 1 :', 2 * p.x)],
    fehler: (p) => [
      { ask: 0, v: 2 * p.x, msg: 'Das ist die Neigung C/2. Für die Verjüngung C zählt die ganze Differenz D − d.' },
      { ask: 0, v: 1 / p.x, msg: 'Das ist C als Dezimalzahl. Gefragt ist x in 1 : x: x = L : (D − d).' },
      { ask: 1, v: p.x, msg: 'Das ist die Verjüngung C. Die Neigung ist halb so gross: aus 1 : x wird 1 : 2x.' },
    ],
    tipps: (p) => [
      'C = (D − d) : L. Das Ergebnis schreibt man als 1 : x.',
      `D − d = ${p.D - p.d} mm. Dann x = L : (D − d).`,
      'Die Neigung ist halb so gross wie die Verjüngung: C/2 = (D − d) : (2 · L) = 1 : 2x.',
    ],
    loesung: (p) => [
      eq('C = (D − d) : L'),
      `a) ${eq(`C = (${p.D} mm − ${p.d} mm) : ${p.L} mm = ${p.D - p.d} : ${p.L} = ${einsZu(p.x)}`)}`,
      `b) ${eq(`C/2 = (D − d) : (2 · L) = ${p.D - p.d} : ${2 * p.L} = ${einsZu(2 * p.x)}`)}`,
      `Bedeutung: Auf ${p.x} mm Kegellänge wird der Durchmesser 1 mm kleiner, der Radius 0,5 mm.`,
    ],
  }),

  task({
    id: 'kg2', karte: 'verjuengung', stufe: 1, familie: 'schaetzen', src: `${KL}, Nr. 4`,
    title: 'Kopfrechnen: Durchmesseränderung Δd',
    gen: erst({ x: 5, L: 25 }, () => {
      const x = pick([5, 8, 10, 12, 20, 50]);
      return { x, L: x * pick([2, 3, 4, 5, 6]) };
    }),
    draw: (p) => B.kegel({ D: 'D', d: 'd', L: `L = ${p.L}`, C: einsZu(p.x) }),
    text: (p) => `Ohne Taschenrechner: Ein Kegel hat das Kegelverhältnis ${einsZu(p.x)} und die Länge ${l(`L = ${p.L} mm`)}. Wie gross ist die Durchmesseränderung Δd = D − d?`,
    asks: (p) => [mmAsk('Δd', p.L / p.x)],
    fehler: (p) => [
      { ask: 0, v: p.L / (2 * p.x), msg: 'Das ist die Änderung des Radius (Neigung). Der Durchmesser ändert sich doppelt so viel.' },
      { ask: 0, v: p.L * p.x, msg: 'Nicht malrechnen. Auf x mm Länge ändert sich der Durchmesser um 1 mm: L durch x teilen.' },
    ],
    tipps: (p) => [
      `${einsZu(p.x)} heisst: auf ${p.x} mm Länge ändert sich der Durchmesser um 1 mm.`,
      `Wie oft passen ${p.x} mm in ${p.L} mm?`,
      'Δd = L : x',
    ],
    loesung: (p) => [
      eq('Δd = L : x'),
      eq(`Δd = ${p.L} mm : ${p.x} = ${fmt(p.L / p.x)} mm`),
      `${p.x} mm passen ${fmt(p.L / p.x)}-mal in ${p.L} mm. Jedes Mal wird der Durchmesser 1 mm kleiner.`,
    ],
  }),

  task({
    id: 'kg3', karte: 'verjuengung', stufe: 1, familie: 'begruenden', src: `${KL}, Nr. 3`,
    title: 'Was bedeutet 1 : x?',
    gen: erst({ x: 12, o: [[2, 0, 3, 1, 4]] }, () => ({ x: pick([8, 10, 12, 15, 20, 50]), o: [mische(5)] })),
    draw: (p) => B.kegel({ D: 'D', d: 'd', L: 'L', C: einsZu(p.x) }),
    text: (p) => `Erkläre den Begriff Kegelverhältnis (Konizität, Rechenbuch: Kegelverjüngung) am Beispiel ${einsZu(p.x)}.`,
    asks: (p) => [wahl('Bedeutung', p.o[0], `Auf ${p.x} mm Länge ändert sich der Durchmesser um 1 mm.`, [
      [`Auf ${p.x} mm Länge ändert sich der Radius um 1 mm.`, `Das wäre die Neigung 1 : ${p.x} (also C = ${einsZu(p.x / 2)}). Die Verjüngung bezieht sich auf den Durchmesser.`],
      [`Auf 1 mm Länge ändert sich der Durchmesser um ${p.x} mm.`, 'Vertauscht. Die 1 steht für die Durchmesseränderung, das x für die Länge.'],
      [`Der grosse Durchmesser ist ${p.x}-mal so gross wie der kleine.`, 'C vergleicht die Differenz D − d mit der Länge L, nicht die zwei Durchmesser.'],
    ])],
    tipps: () => ['C = (D − d) : L', 'Die 1 gehört zur Durchmesserdifferenz D − d, das x zur Kegellänge L.', 'Verjüngung: Durchmesser. Neigung: Radius.'],
    loesung: (p) => [`${einsZu(p.x)} heisst (D − d) : L = 1 : ${p.x}. Auf ${p.x} mm Länge ändert sich der Durchmesser um 1 mm (der Radius um 0,5 mm).`],
  }),

  task({
    id: 'kg4', karte: 'verjuengung', stufe: 2, familie: 'umgekehrt', src: `${RB212}, Beispiel Wellenende`,
    title: 'Kleiner Durchmesser d am Wellenende',
    gen: erst({ D: 64, x: 5, L: 40 }, () => {
      const x = pick([5, 8, 10, 12, 15, 20, 30]), L = rng(20, 90, 5), D = rng(30, 100, 2);
      return { D, x, L };
    }),
    draw: (p) => B.kegel({ D: `D = ${p.D}`, d: 'd = ?', L: `L = ${p.L}`, C: einsZu(p.x), name: 'Wellenende mit Kegel' }),
    text: (p) => `Ein Wellenende hat einen Kegel ${einsZu(p.x)} mit ${l(`D = ${p.D} mm`)} und ${l(`L = ${p.L} mm`)}. Wie gross ist der kleine Durchmesser ${l('d')}?`,
    asks: (p) => [mmAsk('d', p.D - p.L / p.x)],
    fehler: (p) => [
      { ask: 0, v: p.D - p.L / (2 * p.x), msg: 'Du hast nur die halbe Verjüngung abgezogen. d = D − C · L mit dem ganzen C.' },
      { ask: 0, v: p.D + p.L / p.x, msg: 'Falsches Vorzeichen: d ist der kleine Durchmesser. d = D − C · L.' },
    ],
    tipps: (p) => ['Stelle C = (D − d) : L nach d um.', 'd = D − C · L', `C · L = ${p.L} mm : ${p.x} = ${mmT(p.L / p.x, 3)}`],
    loesung: (p) => [
      eq('d = D − C · L'),
      eq(`d = ${p.D} mm − ${p.L} mm : ${p.x} = ${p.D} mm − ${mmT(p.L / p.x, 3)} = ${mmT(p.D - p.L / p.x)}`),
    ],
  }),

  task({
    id: 'kg5', karte: 'verjuengung', stufe: 2, familie: 'umgekehrt', src: `${RB213}, Nr. 4`,
    title: 'Lagersitz: grosser Durchmesser D',
    gen: erst({ d: 30, L: 28 }, () => ({ d: rng(25, 80, 5), L: rng(20, 50, 2) })),
    draw: (p) => B.kegel({ D: 'D = ?', d: `d = ${p.d}`, L: `L = ${p.L}`, C: '1 : 12', name: 'Wellenkegel für ein Pendelrollenlager' }),
    text: (p) => `Ein Pendelrollenlager hat eine kegelige Bohrung mit der Verjüngung 1 : 12. Der Kegel auf der Welle hat ${l(`d = ${p.d} mm`)} und ${l(`L = ${p.L} mm`)}. Wie gross muss der grosse Kegeldurchmesser ${l('D')} sein?`,
    asks: (p) => [mmAsk('D', p.d + p.L / 12)],
    fehler: (p) => [
      { ask: 0, v: p.d + p.L / 24, msg: 'Das ist nur die halbe Verjüngung (Neigung). Für den Durchmesser zählt C = 1 : 12 ganz.' },
      { ask: 0, v: p.d - p.L / 12, msg: 'D ist der grosse Durchmesser. Zum kleinen d kommt C · L dazu.' },
    ],
    tipps: (p) => ['Stelle C = (D − d) : L nach D um.', 'D = d + C · L', `C · L = ${p.L} mm : 12 = ${mmT(p.L / 12, 3)}`],
    loesung: (p) => [
      eq('D = d + C · L'),
      eq(`D = ${p.d} mm + ${p.L} mm : 12 = ${p.d} mm + ${mmT(p.L / 12, 3)} = ${mmT(p.d + p.L / 12)}`),
    ],
  }),

  task({
    id: 'kg6', karte: 'verjuengung', stufe: 2, familie: 'umgekehrt', src: `${RB213}, Nr. 1c`,
    title: 'Kegellänge L',
    gen: erst({ D: 60, d: 52, x: 10 }, () => {
      for (;;) {
        const x = pick([8, 10, 12, 15, 20]), dd = pick([1, 1.5, 2, 2.5, 3, 4, 5, 6, 8]);
        if (dd * x < 20 || dd * x > 200) continue;
        const d = rng(20, 90, 1);
        return { D: d + dd, d, x };
      }
    }),
    draw: (p) => B.kegel({ D: `D = ${fmt(p.D)}`, d: `d = ${fmt(p.d)}`, L: 'L = ?', C: einsZu(p.x) }),
    text: (p) => `Ein Kegel ${einsZu(p.x)} hat ${l(`D = ${fmt(p.D)} mm`)} und ${l(`d = ${fmt(p.d)} mm`)}. Wie lang ist der Kegel (${l('L')})?`,
    asks: (p) => [mmAsk('L', (p.D - p.d) * p.x)],
    fehler: (p) => [
      { ask: 0, v: (p.D - p.d) / p.x, msg: 'Nicht durch x teilen. L = (D − d) : C, und durch 1/x teilen heisst mal x rechnen.' },
      { ask: 0, v: ((p.D - p.d) * p.x) / 2, msg: 'Die halbe Differenz gehört zur Neigung. Mit der Verjüngung gilt L = (D − d) · x.' },
      { ask: 0, v: 2 * (p.D - p.d) * p.x, msg: 'Du hast mit der Neigung 1 : 2x gerechnet. Die Verjüngung ist 1 : x.' },
    ],
    tipps: (p) => ['Stelle C = (D − d) : L nach L um.', 'L = (D − d) : C', `Durch 1/${p.x} teilen heisst mal ${p.x} rechnen.`],
    loesung: (p) => [
      eq('L = (D − d) : C'),
      eq(`L = (${fmt(p.D)} mm − ${fmt(p.d)} mm) : (1/${p.x}) = ${fmt(p.D - p.d)} mm · ${p.x} = ${mmT((p.D - p.d) * p.x)}`),
    ],
  }),

  task({
    id: 'kg7', karte: 'verjuengung', stufe: 2, familie: 'fehler',
    title: 'Fehler finden: Verjüngung oder Neigung?',
    gen: () => ({ ...zufallsKegel([5, 8, 10, 12, 15, 20]), wer: pick(CHEF), o: [mische(5)] }),
    draw: (p) => B.kegel({ D: `D = ${p.D}`, d: `d = ${p.d}`, L: `L = ${p.L}` }),
    text: (p) => `${p.wer} soll das Kegelverhältnis C berechnen: ${l(`D = ${p.D} mm`)}, ${l(`d = ${p.d} mm`)}, ${l(`L = ${p.L} mm`)}. Rechnung: «C = (D − d) : (2 · L) = ${p.D - p.d} : ${2 * p.L} = ${einsZu(2 * p.x)}.» a) Was ist falsch? b) Wie heisst das richtige Resultat?`,
    asks: (p) => [
      wahl('a) Fehler', p.o[0], 'Für C hätte man die 2 im Nenner weglassen müssen.', [
        ['Für C hätte man D + d statt D − d nehmen müssen.', 'Für C zählt die Differenz D − d, nicht die Summe.'],
        ['Für C hätte man die Radien statt der Durchmesser nehmen müssen.', 'Mit den Radien käme wieder die Neigung heraus, nicht die Verjüngung.'],
        ['Es ist nichts falsch, das Resultat stimmt so.', 'Mit 2 · L im Nenner kommt die Neigung heraus. C ist doppelt so gross.'],
      ]),
      xAsk('b) C = 1 :', p.x),
    ],
    fehler: (p) => [{ ask: 1, v: 2 * p.x, msg: 'Das ist wieder die Neigung. Ohne die 2 im Nenner: x = L : (D − d).' }],
    tipps: () => ['Vergleiche mit der Formel C = (D − d) : L.', 'Wofür steht (D − d) : (2 · L)?', 'Die Neigung ist halb so gross wie die Verjüngung.'],
    loesung: (p) => [
      eq('C = (D − d) : L'),
      `a) (D − d) : (2 · L) ist die Kegelneigung C/2 = ${einsZu(2 * p.x)}.`,
      `b) ${eq(`C = ${p.D - p.d} : ${p.L} = ${einsZu(p.x)}`)}`,
    ],
  }),

  // ================= Karte winkel =================
  task({
    id: 'kg8', karte: 'winkel', stufe: 1, familie: 'rechnen', src: `${KL}, Nr. 6`,
    title: 'Kegelerzeugungswinkel und Kegelwinkel aus 1 : x',
    gen: erst({ x: 30 }, () => {
      for (;;) { const x = pick([5, 8, 10, 12, 15, 20, 30, 40, 50]); if (gmsOk(kegelwinkel(1 / x))) return { x }; }
    }),
    draw: (p) => B.kegel({ C: einsZu(p.x), halb: 'α/2 = ?', spitze: 'α = ?' }),
    text: (p) => `In einer Zeichnung ist das Kegelverhältnis ${einsZu(p.x)} angegeben. Berechne a) den Kegelerzeugungswinkel α/2 in Grad (3 Stellen) und b) den Kegelwinkel α in Grad, Minuten und Sekunden.`,
    asks: (p) => [gradAsk('a) α/2', einstellwinkel(1 / p.x)), ...gmsAsks('b) α', kegelwinkel(1 / p.x))],
    fehler: (p) => {
      const C = 1 / p.x, a = kegelwinkel(C);
      const fe = [...doppelFehler(0, C), ...minutenFehler(2, a)];
      const gh = Math.floor(einstellwinkel(C));
      if (gh !== Math.floor(a) && gh > 0) fe.push({ ask: 1, v: gh, msg: 'Das ist der Grad-Wert von α/2. Für α noch verdoppeln.' });
      return fe;
    },
    tipps: (p) => [
      'tan(α/2) = C : 2. Bei 1 : x heisst das tan(α/2) = 1 : (2 · x).',
      `tan(α/2) = 1 : ${2 * p.x}. Dann α/2 mit tan⁻¹ (SHIFT tan).`,
      'α = 2 · α/2. Mit der Taste ° ′ ″ umrechnen. Zwischenwerte nicht runden.',
    ],
    loesung: (p) => {
      const h = einstellwinkel(1 / p.x), a = kegelwinkel(1 / p.x);
      const z = [
        eq('tan(α/2) = C : 2'),
        `a) ${eq(`tan(α/2) = 1 : ${2 * p.x} = ${fmt(1 / (2 * p.x), 5)}`)} → ${eq(`α/2 = ${fmt(h, 3)}° = ${gmsText(h, 1)}`)}`,
        `b) ${eq(`α = 2 · α/2 = ${fmt(a, 4)}° = ${gmsText(a, 1)}`)}, gerundet ${gmsText(a)}`,
      ];
      if (p.x === 30) z.push('In der Klausur: α/2 = 0° 57′ 17″ und α = 1° 54′ 34″ (Sekunden abgeschnitten). Abgeschnitten oder gerundet gilt beides.');
      return z;
    },
  }),

  task({
    id: 'kg9', karte: 'winkel', stufe: 1, familie: 'rechnen', src: `${RB22}, Beispiel 1`,
    title: 'Grad, Minuten, Sekunden in Grad umrechnen',
    gen: erst({ g: 2, m: 51, s: 40 }, () => ({ g: rng(1, 20, 1), m: rng(1, 59, 1), s: rng(1, 59, 1) })),
    draw: (p) => B.kegel({ spitze: `α = ${p.g}° ${p.m}′ ${p.s}″` }),
    text: (p) => `Ein Kegelwinkel beträgt α = ${p.g}° ${p.m}′ ${p.s}″. Wie gross ist er als Dezimalzahl in Grad? (3 Stellen nach dem Komma)`,
    asks: (p) => { const v = dezimal(p.g, p.m, p.s); return [{ k: 'α', unit: '°', v, d: 3, tol: 0.00055 / v }]; },
    fehler: (p) => [
      { ask: 0, v: p.g + p.m / 100 + p.s / 10000, msg: 'Minuten und Sekunden sind keine Hundertstel. 1′ = 1/60°, 1″ = 1/3600°.' },
      { ask: 0, v: p.g + (p.m + p.s) / 60, msg: 'Sekunden durch 3600 teilen, nicht durch 60.' },
    ],
    tipps: () => ['1° = 60′ und 1′ = 60″. Also 1° = 3600″.', 'Minuten durch 60 teilen, Sekunden durch 3600.', 'Taschenrechner: Grad ° ′ ″ Minuten ° ′ ″ Sekunden ° ′ ″ = , dann SHIFT ° ′ ″.'],
    loesung: (p) => [
      'Formel ohne Zahlen: α = Grad + Minuten : 60 + Sekunden : 3600',
      `${p.m}′ = ${p.m} : 60 = ${fmt(p.m / 60, 4)}°`,
      `${p.s}″ = ${p.s} : 3600 = ${fmt(p.s / 3600, 4)}°`,
      eq(`α = ${p.g}° + ${fmt(p.m / 60, 4)}° + ${fmt(p.s / 3600, 4)}° = ${fmt(dezimal(p.g, p.m, p.s), 3)}°`),
    ],
  }),

  task({
    id: 'kg10', karte: 'winkel', stufe: 1, familie: 'umgekehrt', src: `${RB22}, Beispiel 2`,
    title: 'Grad in Grad, Minuten, Sekunden umrechnen',
    gen: erst({ a: 15.71 }, () => { for (;;) { const a = rng(1, 30, 0.001); if (gmsOk(a)) return { a }; } }),
    draw: (p) => B.kegel({ spitze: `α = ${fmt(p.a, 3)}°` }),
    text: (p) => `Ein Kegelwinkel ist als Dezimalzahl gegeben: α = ${fmt(p.a, 3)}°. Rechne ihn in Grad, Minuten und Sekunden um.`,
    asks: (p) => gmsAsks('α', p.a),
    fehler: (p) => minutenFehler(1, p.a),
    tipps: () => ['Die ganze Zahl vor dem Komma sind die Grad.', 'Die Kommastellen mal 60 ergeben die Minuten.', 'Die Kommastellen der Minuten mal 60 ergeben die Sekunden.'],
    loesung: (p) => {
      const g = Math.floor(p.a), mr = (p.a - g) * 60, { m, s } = gms(p.a);
      return [
        'Formel ohne Zahlen: Minuten = Kommastellen der Grad · 60, Sekunden = Kommastellen der Minuten · 60',
        `${fmt(p.a - g, 3)} · 60 = ${fmt(mr, 3)}′ → ${m}′`,
        `${fmt(mr - m, 3)} · 60 = ${fmt(s, 1)}″`,
        eq(`α = ${fmt(p.a, 3)}° = ${gmsText(p.a)}`),
      ];
    },
  }),

  task({
    id: 'kg11', karte: 'winkel', stufe: 2, familie: 'kette', src: `${RB213}, Nr. 3`,
    title: 'Oberschlitten einstellen',
    gen: erst({ D: 48, d: 40, L: 120, x: 15, o: [[3, 1, 0, 2, 4]] }, () => ({ ...zufallsKegel(), o: [mische(5)] })),
    draw: (p) => B.kegel({ D: `D = ${p.D}`, d: `d = ${p.d}`, L: `L = ${p.L}`, halb: 'α/2 = ?' }),
    loesungsbild: (p) => B.oberschlitten({ halb: `α/2 = ${fmt(einstellwinkel(1 / p.x), 3)}°` }),
    text: (p) => `Ein kurzer Kegel wird mit dem Oberschlitten gedreht: ${l(`D = ${p.D} mm`)}, ${l(`d = ${p.d} mm`)}, ${l(`L = ${p.L} mm`)}. Berechne a) das Kegelverhältnis, b) die Kegelneigung und c) den Kegelerzeugungswinkel α/2 in Grad. d) Um welchen Winkel schwenkst du den Oberschlitten?`,
    asks: (p) => [
      xAsk('a) C = 1 :', p.x),
      xAsk('b) C/2 = 1 :', 2 * p.x),
      gradAsk('c) α/2', einstellwinkel(1 / p.x)),
      wahl('d) Oberschlitten schwenken um', p.o[0], 'α/2', [
        ['α', 'Mit α wird der Kegel etwa doppelt so steil. Der Meissel fährt längs einer Mantellinie: Winkel zur Drehachse = α/2.'],
        ['90° − α/2', 'Gemessen wird der Winkel zwischen Drehachse und Mantellinie, nicht zur Planfläche.'],
        ['C/2', 'C/2 ist ein Verhältnis, kein Winkel. Am Oberschlitten stellst du Grad ein.'],
      ]),
    ],
    fehler: (p) => [
      { ask: 0, v: 2 * p.x, msg: 'Das ist die Neigung. Für die Verjüngung: x = L : (D − d).' },
      { ask: 1, v: p.x, msg: 'Das ist die Verjüngung. Die Neigung ist halb so gross: 1 : 2x.' },
      ...doppelFehler(2, 1 / p.x),
    ],
    tipps: () => ['Zuerst C = (D − d) : L, dann C/2.', 'tan(α/2) = C : 2 = (D − d) : (2 · L)', 'α/2 mit tan⁻¹. Der Oberschlitten wird um α/2 zur Drehachse geschwenkt.'],
    loesung: (p) => {
      const h = einstellwinkel(1 / p.x);
      return [
        eq('C = (D − d) : L'),
        `a) ${eq(`C = ${p.D - p.d} : ${p.L} = ${einsZu(p.x)}`)}`,
        `b) ${eq(`C/2 = ${einsZu(2 * p.x)}`)}`,
        `c) ${eq(`tan(α/2) = C : 2 = 1 : ${2 * p.x}`)} → ${eq(`α/2 = ${fmt(h, 3)}°`)} (${gmsText(h)})`,
        'd) Um α/2 zur Drehachse. Den Vorschub macht man meist von Hand.',
      ];
    },
  }),

  task({
    id: 'kg12', karte: 'winkel', stufe: 2, familie: 'umgekehrt',
    title: 'Vom Kegelerzeugungswinkel zum Kegelverhältnis',
    gen: () => ({ x: pick([5, 8, 10, 12, 15, 20, 30]), wer: pick(CHEF) }),
    draw: (p) => B.oberschlitten({ halb: `α/2 = ${gmsText(einstellwinkel(1 / p.x))}` }),
    text: (p) => `${p.wer} findet an der Drehmaschine den Oberschlitten auf α/2 = ${gmsText(einstellwinkel(1 / p.x))} geschwenkt. Welches Kegelverhältnis C = 1 : x entsteht? Runde x auf eine ganze Zahl.`,
    asks: (p) => [xAsk('C = 1 :', p.x)],
    fehler: (p) => [
      { ask: 0, v: 2 * p.x, msg: 'Du hast C = tan(α/2) gerechnet. Richtig: C = 2 · tan(α/2).' },
      { ask: 0, v: 1 / cAusWinkel(kegelwinkel(1 / p.x)), msg: 'Du hast den Winkel verdoppelt. Am Oberschlitten steht schon α/2: C = 2 · tan(α/2).' },
    ],
    tipps: () => ['Umgekehrt zu tan(α/2) = C : 2.', 'C = 2 · tan(α/2)', 'x = 1 : C'],
    loesung: (p) => {
      const r = gmsRund(einstellwinkel(1 / p.x));
      const h = dezimal(r.g, r.m, r.s), C = cAusWinkel(h);
      return [
        eq('C = 2 · tan(α/2)'),
        eq(`α/2 = ${gmsText(h)} = ${fmt(h, 4)}°`),
        eq(`C = 2 · tan(${fmt(h, 4)}°) = ${fmt(C, 5)}`),
        `${eq(`x = 1 : C = ${fmt(1 / C, 2)}`)} → ${einsZu(p.x)}`,
      ];
    },
  }),

  task({
    id: 'kg13', karte: 'winkel', stufe: 3, familie: 'waswaere',
    title: 'Was wäre, wenn der Oberschlitten auf α steht?',
    gen: () => ({ x: pick([8, 10, 12, 15, 20]), wer: pick(CHEF) }),
    draw: (p) => B.oberschlitten({ halb: gmsText(kegelwinkel(1 / p.x)) }),
    text: (p) => `${p.wer} soll einen Kegel ${einsZu(p.x)} drehen. ${p.wer} stellt den Oberschlitten aber auf den Kegelwinkel α = ${gmsText(kegelwinkel(1 / p.x))}. a) Welches Kegelverhältnis C = 1 : x entsteht wirklich? (x auf 2 Stellen) b) Welcher Winkel in Grad wäre richtig gewesen?`,
    asks: (p) => [xAsk('a) C = 1 :', 1 / cAusWinkel(kegelwinkel(1 / p.x))), gradAsk('b) α/2', einstellwinkel(1 / p.x))],
    fehler: (p) => [
      { ask: 0, v: p.x, msg: 'Mit dem doppelten Winkel entsteht nicht der gleiche Kegel. Er wird etwa doppelt so steil.' },
      { ask: 1, v: kegelwinkel(1 / p.x), msg: 'Das ist der Winkel, auf dem der Oberschlitten schon steht. Richtig ist der halbe: α/2.' },
    ],
    tipps: () => ['Der Winkel am Oberschlitten wirkt immer als α/2.', 'C = 2 · tan(eingestellter Winkel)', 'x = 1 : C'],
    loesung: (p) => {
      const a = kegelwinkel(1 / p.x), C2 = cAusWinkel(a), h = einstellwinkel(1 / p.x);
      return [
        eq('C = 2 · tan(α/2)'),
        `a) Eingestellt sind ${fmt(a, 3)}° statt α/2: ${eq(`C = 2 · tan(${fmt(a, 3)}°) = ${fmt(C2, 4)} = 1 : ${fmt(1 / C2, 2)}`)}`,
        `Der Kegel wird etwa doppelt so steil (statt ${einsZu(p.x)} etwa 1 : ${fmt(p.x / 2)}).`,
        `b) ${eq(`α/2 = ${fmt(h, 3)}°`)} (${gmsText(h)})`,
      ];
    },
  }),

  task({
    id: 'kg14', karte: 'winkel', stufe: 3, familie: 'kette', src: `${RB213}, Nr. 1 (Tabelle)`,
    title: 'Tabelle Kegelmasse: eine Spalte ergänzen',
    gen: erst({ sp: 'a', D: 64, d: 60, L: 80, x: 20, fehlt: 'd' as 'd' | 'D' | 'L' | 'C' }, () => {
      const buch = [
        { sp: 'b', D: 80, d: 65, L: 120, x: 8, fehlt: 'D' as const },
        { sp: 'c', D: 60, d: 52, L: 80, x: 10, fehlt: 'L' as const },
        { sp: 'd', D: 100, d: 90, L: 200, x: 20, fehlt: 'D' as const },
        { sp: 'e', D: 40, d: 34, L: 180, x: 30, fehlt: 'C' as const },
      ];
      if (Math.random() < 0.5) return pick(buch);
      return { sp: 'eigene Werte', ...zufallsKegel(), fehlt: pick(['d', 'D', 'L', 'C'] as const) };
    }),
    draw: (p) => B.kegel({
      D: p.fehlt === 'D' ? 'D = ?' : `D = ${p.D}`, d: p.fehlt === 'd' ? 'd = ?' : `d = ${p.d}`,
      L: p.fehlt === 'L' ? 'L = ?' : `L = ${p.L}`, C: p.fehlt === 'C' ? '1 : ?' : einsZu(p.x), halb: 'α/2 = ?',
    }),
    text: (p) => {
      const g = [p.fehlt !== 'D' && l(`D = ${p.D} mm`), p.fehlt !== 'd' && l(`d = ${p.d} mm`), p.fehlt !== 'L' && l(`L = ${p.L} mm`), p.fehlt !== 'C' && `C = ${einsZu(p.x)}`].filter(Boolean).join(', ');
      const was = p.fehlt === 'C' ? 'das Kegelverhältnis C als 1 : x' : p.fehlt === 'L' ? `die Kegellänge ${l('L')}` : `den Durchmesser ${l(p.fehlt)}`;
      return `Tabelle Kegelmasse${p.sp.length === 1 ? `, Spalte ${p.sp}` : ''}: ${g}. Berechne a) ${was}, b) die Kegelneigung C/2 als 1 : 2x und c) den Kegelerzeugungswinkel α/2 in Grad.`;
    },
    asks: (p) => {
      const a: NumAsk = p.fehlt === 'C' ? xAsk('a) C = 1 :', p.x) : mmAsk(`a) ${p.fehlt}`, p[p.fehlt]);
      return [a, xAsk('b) C/2 = 1 :', 2 * p.x), gradAsk('c) α/2', einstellwinkel(1 / p.x))];
    },
    fehler: (p) => [
      { ask: 1, v: p.x, msg: 'Das ist die Verjüngung C. Die Neigung ist halb so gross: 1 : 2x.' },
      ...doppelFehler(2, 1 / p.x),
    ],
    tipps: (p) => [
      p.fehlt === 'C' ? 'C = (D − d) : L' : p.fehlt === 'L' ? 'L = (D − d) : C' : p.fehlt === 'd' ? 'd = D − C · L' : 'D = d + C · L',
      'Die Neigung ist die halbe Verjüngung: aus 1 : x wird 1 : 2x.',
      'tan(α/2) = C : 2',
    ],
    loesung: (p) => {
      const h = einstellwinkel(1 / p.x);
      const a = p.fehlt === 'C' ? eq(`C = (D − d) : L = ${p.D - p.d} : ${p.L} = ${einsZu(p.x)}`)
        : p.fehlt === 'L' ? eq(`L = (D − d) : C = ${p.D - p.d} mm · ${p.x} = ${p.L} mm`)
          : p.fehlt === 'd' ? eq(`d = D − C · L = ${p.D} mm − ${p.L} mm : ${p.x} = ${p.d} mm`)
            : eq(`D = d + C · L = ${p.d} mm + ${p.L} mm : ${p.x} = ${p.D} mm`);
      return [eq('tan(α/2) = C : 2'), `a) ${a}`, `b) ${eq(`C/2 = ${einsZu(2 * p.x)}`)}`, `c) ${eq(`tan(α/2) = 1 : ${2 * p.x} → α/2 = ${fmt(h, 3)}°`)}`];
    },
  }),

  task({
    id: 'kg15', karte: 'winkel', stufe: 3, familie: 'kette', src: `${KL}, Nr. 5`,
    title: 'Prüfungsstil: Mass ergänzen und Kegelwinkel',
    gen: erst({ art: 'huelse' as 'huelse' | 'nabe', D: 150, L: 60, x: 10 }, () => {
      const art = pick(['huelse', 'nabe'] as const);
      for (;;) {
        const x = pick([10, 12]), L = pick([36, 40, 48, 50, 60, 72, 80]), D = art === 'huelse' ? pick([80, 100, 120, 150, 180]) : pick([40, 50, 60, 70, 80]);
        if (Number.isInteger((L / x) * 1000) && gmsOk(kegelwinkel(1 / x))) return { art, D, L, x };
      }
    }),
    draw: (p) => p.art === 'huelse'
      ? B.kegel({ D: `⌀${p.D}`, d: '⌀?', L: String(p.L), C: einsZu(p.x), name: 'Spannhülse (Aussenkegel)' })
      : B.kegel({ innen: true, D: `⌀${p.D}`, d: '⌀?', L: String(p.L), C: einsZu(p.x), name: 'Nabe für ein kegeliges Wellenende' }),
    text: (p) => `${p.art === 'huelse' ? 'Spannhülse' : 'Nabe für ein kegeliges Wellenende'}: Die Masse stehen in der Zeichnung. Ermittle das fehlende Mass ${l('d')} und den Kegelwinkel α in Grad, Minuten und Sekunden. Schreibe wie in der Prüfung: geg / ges / lös.`,
    asks: (p) => [mmAsk('a) d', p.D - p.L / p.x), ...gmsAsks('b) α', kegelwinkel(1 / p.x))],
    fehler: (p) => [
      { ask: 0, v: p.D - p.L / (2 * p.x), msg: 'Nur die halbe Verjüngung abgezogen. d = D − C · L.' },
      ...minutenFehler(2, kegelwinkel(1 / p.x)),
    ],
    tipps: (p) => ['Zuerst d = D − C · L.', `Dann tan(α/2) = C : 2 = 1 : ${2 * p.x}.`, 'α = 2 · α/2, dann in ° ′ ″ umrechnen. Zwischenwerte nicht runden.'],
    loesung: (p) => {
      const h = einstellwinkel(1 / p.x), a = kegelwinkel(1 / p.x);
      const z = [
        `geg: ${l(`D = ${p.D} mm`)}, ${l(`L = ${p.L} mm`)}, C = ${einsZu(p.x)}`,
        'ges: d, α',
        eq('d = D − C · L'),
        eq(`d = ${p.D} mm − ${p.L} mm : ${p.x} = ${mmT(p.D - p.L / p.x)}`),
        eq('tan(α/2) = C : 2'),
        eq(`tan(α/2) = 1 : ${2 * p.x} = ${fmt(1 / (2 * p.x), 5)} → α/2 = ${fmt(h, 4)}°`),
        eq(`α = 2 · α/2 = ${fmt(a, 4)}° = ${gmsText(a, 1)}`),
      ];
      if (p.x === 12) z.push('In der Klausur stand 4° 46′ 18″ (abgeschnitten). Gerundet ist es 4° 46′ 19″. Beides gilt.');
      return z;
    },
  }),

  task({
    id: 'kg16', karte: 'winkel', stufe: 1, familie: 'bild',
    title: 'Welcher Winkel ist das?',
    gen: () => ({ welcher: pick(['halb', 'ganz'] as const), o: [mische(5)] }),
    draw: (p) => p.welcher === 'halb' ? B.kegel({ halb: '?', dreieck: true, D: 'D', L: 'L' }) : B.kegel({ spitze: '?', D: 'D', L: 'L' }),
    text: () => 'Im Bild ist ein Winkel mit «?» markiert. Wie heisst er?',
    asks: (p) => {
      const n = { halb: 'Kegelerzeugungswinkel α/2', ganz: 'Kegelwinkel α' } as const;
      const anders = p.welcher === 'halb' ? 'ganz' : 'halb';
      return [wahl('Name', p.o[0], n[p.welcher], [
        [n[anders], p.welcher === 'halb' ? 'Der Kegelwinkel liegt an der Spitze zwischen zwei gegenüberliegenden Mantellinien.' : 'Der Kegelerzeugungswinkel ist nur der halbe Winkel: zwischen Mantellinie und Achse.'],
        ['Kegelneigung C/2', 'Die Neigung ist ein Verhältnis (1 : 2x), kein Winkel.'],
        ['Kegelverhältnis C', 'Das Kegelverhältnis ist ein Verhältnis (1 : x), kein Winkel.'],
      ])];
    },
    tipps: () => ['Liegt der Winkel zwischen den beiden Mantellinien oder zwischen einer Mantellinie und der Achse?', 'An der Spitze zwischen beiden Mantellinien: Kegelwinkel α.', 'Zwischen Mantellinie und Achse (oder Parallele dazu): Einstellwinkel α/2.'],
    loesung: (p) => [p.welcher === 'halb'
      ? 'Kegelerzeugungswinkel α/2 (Einstellwinkel). Auf diesen Winkel schwenkt man den Oberschlitten. tan(α/2) = (D − d) : (2 · L).'
      : 'Kegelwinkel α: der ganze Winkel an der Spitze. α = 2 · α/2.'],
  }),

  // ================= Karte werkzeug =================
  task({
    id: 'kg17', karte: 'werkzeug', stufe: 1, familie: 'begruenden', src: `${KL}, Nr. 1`,
    title: 'Morsekegel und Steilkegel: welche Verjüngung?',
    gen: () => ({ o: [mische(5), mische(5)] }),
    text: () => 'Wie gross ist das Kegelverhältnis a) bei einem Morsekegel und b) bei einem Steilkegel?',
    asks: (p) => [
      wahl('a) Morsekegel', p.o[0], 'etwa 1 : 20 (je nach Grösse)', [
        ['genau 7 : 24 (alle Grössen)', 'Das ist der Steilkegel. Er ist viel steiler.'],
        ['etwa 1 : 10 (je nach Grösse)', 'So steil ist kein Morsekegel. Die Werte liegen zwischen 1 : 19,002 und 1 : 20,047.'],
        ['etwa 1 : 50 (je nach Grösse)', 'So flach ist kein Morsekegel. Die Werte liegen zwischen 1 : 19,002 und 1 : 20,047.'],
      ]),
      wahl('b) Steilkegel', p.o[1], '7 : 24', [
        ['1 : 24', 'Beim Steilkegel ändert sich der Durchmesser auf 24 mm Länge um 7 mm, nicht um 1 mm.'],
        ['7 : 12', 'Die Zahlen heissen 7 und 24.'],
        ['1 : 7', 'Die Zahlen heissen 7 und 24.'],
      ]),
    ],
    tipps: () => ['Morsekegel sind flach, Steilkegel sind steil.', 'Morsekegel 0 bis 6 liegen alle nahe bei 1 : 20.', 'Steilkegel: auf 24 mm Länge 7 mm Durchmesseränderung.'],
    loesung: () => [
      `a) Morsekegel 0 bis 6: ${MORSE.map((x) => `1 : ${x}`).join(', ')} (Tabellenbuch). Also etwa 1 : 20.`,
      'b) Steilkegel: 7 : 24, für alle Grössen gleich.',
    ],
  }),

  task({
    id: 'kg18', karte: 'werkzeug', stufe: 2, familie: 'rechnen', src: `${KL}, Nr. 5 (Abb. 4)`,
    title: 'Kegelwinkel eines Morsekegels',
    gen: erst({ n: 5, o: [[1, 3, 0, 2, 4]] }, () => ({ n: rng(0, 6, 1), o: [mische(5)] })),
    draw: (p) => B.kegelTabelle({ hervor: p.n }),
    text: (p) => `Ein Werkzeug hat einen Morsekegel ${p.n}. Lies C in der Tabelle ab. Berechne a) den Kegelerzeugungswinkel α/2 und b) den Kegelwinkel α (beide in Grad, 3 Stellen). c) Welche Angabe in Grad, Minuten, Sekunden stimmt für α?`,
    asks: (p) => {
      const C = 1 / morseX(p.n), h = einstellwinkel(C), a = kegelwinkel(C);
      return [
        gradAsk('a) α/2', h),
        gradAsk('b) α', a),
        wahl('c) α in ° ′ ″', p.o[0], gmsText(a), [
          [gmsText(h), 'Das ist α/2. Für den Kegelwinkel noch verdoppeln.'],
          [gmsText(2 * Math.atan(C / 2)), 'Der Taschenrechner stand auf RAD. Für Winkel in Grad muss er auf DEG stehen.'],
          [gmsText(Math.atan(C) * GRAD), 'Hier wurde tan α = C gerechnet. Richtig: tan(α/2) = C : 2, dann verdoppeln.'],
        ]),
      ];
    },
    fehler: (p) => doppelFehler(0, 1 / morseX(p.n)),
    tipps: (p) => [`Morsekegel ${p.n}: C = 1 : ${MORSE[p.n]}.`, `tan(α/2) = C : 2 = 1 : (2 · ${MORSE[p.n]})`, 'α = 2 · α/2. Dann mit ° ′ ″ umrechnen.'],
    loesung: (p) => {
      const C = 1 / morseX(p.n), h = einstellwinkel(C), a = kegelwinkel(C);
      const z = [
        eq('tan(α/2) = C : 2'),
        `a) ${eq(`tan(α/2) = 1 : ${fmt(2 * morseX(p.n), 3)} = ${fmt(C / 2, 5)} → α/2 = ${fmt(h, 3)}°`)}`,
        `b) ${eq(`α = 2 · α/2 = ${fmt(a, 3)}°`)}`,
        `c) ${eq(`α = ${gmsText(a, 1)}`)} ≈ ${gmsText(a)}`,
      ];
      if (p.n === 5) z.push('Klausur Abb. 4 (Morsekegel 1 : 19,002): α = 3° 00′ 52″.');
      return z;
    },
  }),

  task({
    id: 'kg19', karte: 'werkzeug', stufe: 2, familie: 'rechnen', src: `${RB213}, Nr. 5`,
    title: 'Fräsdorn mit Steilkegel A40',
    gen: erst({ fehlt: 'd' as 'd' | 'D' | 'L' }, () => ({ fehlt: pick(['d', 'D', 'L'] as const) })),
    draw: (p) => {
      const d = A40.D - A40.L * STEIL_C;
      return B.kegel({
        D: p.fehlt === 'D' ? 'D = ?' : `D = ${fmt(A40.D, 2)}`, d: p.fehlt === 'd' ? 'd = ?' : `d = ${fmt(d, 3)}`,
        L: p.fehlt === 'L' ? 'L = ?' : `L = ${fmt(A40.L)}`, C: '7 : 24', name: 'Fräsdorn mit Steilkegel A40',
      });
    },
    text: (p) => {
      const d = A40.D - A40.L * STEIL_C;
      const g = [p.fehlt !== 'D' && l(`D = ${fmt(A40.D, 2)} mm`), p.fehlt !== 'd' && l(`d = ${fmt(d, 3)} mm`), p.fehlt !== 'L' && l(`L = ${fmt(A40.L)} mm`)].filter(Boolean).join(' und ');
      const was = p.fehlt === 'L' ? `die Kegellänge ${l('L')}` : `den Durchmesser ${l(p.fehlt)}`;
      return `Ein Fräsdorn hat einen Steilkegel A40 (C = 7 : 24) mit ${g}. Berechne a) den Kegelerzeugungswinkel α/2 in Grad und b) ${was}.`;
    },
    asks: (p) => {
      const d = A40.D - A40.L * STEIL_C;
      const v = p.fehlt === 'd' ? d : p.fehlt === 'D' ? A40.D : A40.L;
      return [gradAsk('a) α/2', einstellwinkel(STEIL_C)), mmAsk(`b) ${p.fehlt}`, v)];
    },
    fehler: (p) => {
      const fe = doppelFehler(0, STEIL_C);
      if (p.fehlt === 'd') fe.push({ ask: 1, v: A40.D - (A40.L * STEIL_C) / 2, msg: 'Nur die halbe Verjüngung abgezogen. d = D − C · L.' });
      if (p.fehlt === 'D') fe.push({ ask: 1, v: A40.D - A40.L * STEIL_C + (A40.L * STEIL_C) / 2, msg: 'Nur die halbe Verjüngung dazugezählt. D = d + C · L.' });
      if (p.fehlt === 'L') fe.push({ ask: 1, v: (A40.L * STEIL_C * 7) / 24, msg: 'Durch C teilen: L = (D − d) : C = (D − d) · 24 : 7.' });
      return fe;
    },
    tipps: (p) => [
      'Steilkegel: C = 7 : 24. Also tan(α/2) = 7 : 48.',
      p.fehlt === 'd' ? 'd = D − C · L' : p.fehlt === 'D' ? 'D = d + C · L' : 'L = (D − d) : C',
      'C · L = L · 7 : 24',
    ],
    loesung: (p) => {
      const d = A40.D - A40.L * STEIL_C, h = einstellwinkel(STEIL_C);
      const b = p.fehlt === 'd' ? eq(`d = D − C · L = ${fmt(A40.D, 2)} mm − ${fmt(A40.L)} mm · 7 : 24 = ${fmt(A40.D, 2)} mm − ${fmt(A40.L * STEIL_C, 3)} mm = ${fmt(d, 3)} mm`)
        : p.fehlt === 'D' ? eq(`D = d + C · L = ${fmt(d, 3)} mm + ${fmt(A40.L * STEIL_C, 3)} mm = ${fmt(A40.D, 2)} mm`)
          : eq(`L = (D − d) : C = ${fmt(A40.D - d, 3)} mm · 24 : 7 = ${fmt(A40.L)} mm`);
      return [eq('tan(α/2) = C : 2'), `a) ${eq(`tan(α/2) = 7 : 48 = ${fmt(7 / 48, 5)} → α/2 = ${fmt(h, 3)}°`)} (${gmsText(h)})`, `b) ${b}`];
    },
  }),

  task({
    id: 'kg20', karte: 'werkzeug', stufe: 2, familie: 'begruenden',
    title: 'Warum hält der Morsekegel von selbst?',
    gen: () => ({ o: [mische(5), mische(5)] }),
    draw: () => B.kegelTabelle({}),
    text: () => `Ein Bohrer mit Morsekegel klemmt in der Pinole fest, ohne Schraube. Ein Fräsdorn mit Steilkegel muss mit einer Zugstange festgezogen werden. Vergleiche die Einstellwinkel: Morsekegel etwa ${fmt(einstellwinkel(1 / 20), 1)}°, Steilkegel ${fmt(einstellwinkel(STEIL_C), 1)}°.`,
    asks: (p) => [
      wahl('a) Der Morsekegel hält von selbst, weil …', p.o[0], 'sein Kegelwinkel klein ist (Reibung hält ihn).', [
        ['sein Kegelwinkel gross ist (Reibung hält ihn).', `Der Morsekegel ist flach: α/2 ≈ ${fmt(einstellwinkel(1 / 20), 1)}°. Gerade der kleine Winkel klemmt.`],
        ['sein Durchmesser grösser ist als beim Steilkegel.', 'Es kommt auf den Winkel an, nicht auf den Durchmesser.'],
        ['er länger ist als jeder Steilkegel.', 'Die Länge allein entscheidet nicht. Entscheidend ist der kleine Winkel.'],
      ]),
      wahl('b) Vorteil des Steilkegels beim Werkzeugwechsel:', p.o[1], 'Er löst sich leicht.', [
        ['Er klemmt von selbst.', 'Das macht der Morsekegel. Der Steilkegel braucht eine Zugstange.'],
        ['Er braucht kein Werkzeug.', 'Er muss mit der Zugstange gelöst und festgezogen werden.'],
        ['Er ist immer kürzer.', 'Das ist kein Vorteil beim Wechsel. Wichtig: Er klemmt nicht fest und löst sich leicht.'],
      ]),
    ],
    tipps: () => ['Je flacher der Kegel, desto stärker klemmt er (wie ein flacher Keil).', 'Morsekegel: etwa 1 : 20. Steilkegel: 7 : 24.', 'Ein steiler Kegel klemmt nicht. Er springt beim Lösen leicht heraus.'],
    loesung: () => [
      `Morsekegel: kleiner Einstellwinkel (etwa ${fmt(einstellwinkel(1 / 20), 1)}°). Die Reibung hält ihn fest (selbsthemmend). Zum Lösen braucht es einen Austreiber.`,
      `Steilkegel: α/2 = ${fmt(einstellwinkel(STEIL_C), 1)}°. Er klemmt nicht von selbst, wird mit einer Zugstange gehalten und löst sich leicht. Darum wechselt man damit schnell Fräswerkzeuge.`,
    ],
  }),

  task({
    id: 'kg21', karte: 'werkzeug', stufe: 2, familie: 'waswaere', src: 'Rechenbuch Metall S. 305, Nr. 11c',
    title: 'Kegelsitz: flacher oder steiler Kegel?',
    gen: () => ({ reihe: Math.random() < 0.5 ? (['steil', 'flach'] as const) : (['flach', 'steil'] as const), o: [mische(5), mische(5)] }),
    draw: (p) => B.kegelsitz({ reihe: [...p.reihe], gleich: true }),
    loesungsbild: (p) => B.kegelsitz({ reihe: [...p.reihe] }),
    text: () => 'Eine Nabe wird mit derselben Axialkraft F_a auf einen Wellenkegel gedrückt. Die Mantelfläche drückt mit der Normalkraft F_N. Reibung kommt von F_N.',
    asks: (p) => {
      const fl = 'AB'[p.reihe.indexOf('flach')], st = 'AB'[p.reihe.indexOf('steil')];
      return [
        wahl('a) F_N ist grösser bei …', p.o[0], `Kegel ${fl} (flacher Kegel)`, [
          [`Kegel ${st} (steiler Kegel)`, 'Beim steilen Kegel zeigt F_N schon stark in Achsrichtung. Darum reicht ein kleineres F_N für die gleiche F_a.'],
          ['beiden gleich (gleiche F_a)', 'Gleiche Axialkraft heisst nicht gleiche Normalkraft. Der Winkel macht den Unterschied.'],
        ]),
        wahl('b) Ein kleinerer Kegelwinkel α ergibt …', p.o[1], 'grössere F_N, grösseres Drehmoment', [
          ['kleinere F_N, grösseres Drehmoment', 'F_N wird grösser, nicht kleiner, wenn der Kegel flacher wird.'],
          ['grössere F_N, kleineres Drehmoment', 'Mehr F_N heisst mehr Reibung. Das übertragbare Drehmoment wird grösser.'],
          ['kleinere F_N, kleineres Drehmoment', 'Umgekehrt: flacher Kegel, mehr F_N, mehr Drehmoment.'],
        ]),
      ];
    },
    tipps: () => ['Denke an einen Keil: Je flacher, desto grösser die Kraft quer dazu.', 'Ohne Reibung gilt F_N = F_a : sin(α/2) (ganze Mantelfläche). Kleines α/2 → grosses F_N.', 'Die Reibung μ · F_N überträgt das Drehmoment.'],
    loesung: (p) => [
      `a) Kegel ${'AB'[p.reihe.indexOf('flach')]}: Der flache Kegel wirkt wie ein flacher Keil. Die gleiche Axialkraft gibt eine viel grössere Normalkraft.`,
      'b) Kleineres α → grössere F_N → grössere Reibkraft → grösseres übertragbares Drehmoment. Nachteil: Der Kegel löst sich schwerer.',
    ],
  }),

  task({
    id: 'kg22', karte: 'werkzeug', stufe: 1, familie: 'begruenden', src: `${RB212} und S. 305, Nr. 11a`,
    title: 'Vorteile einer Kegelverbindung',
    gen: () => ({ o: [mische(5)] }),
    draw: () => B.kegel({ C: '1 : 5', D: 'D', d: 'd', L: 'L', name: 'Wellenkegel für eine Zahnriemenscheibe' }),
    text: () => 'Eine Zahnriemenscheibe sitzt auf einem Wellenkegel. Welche Eigenschaften hat diese Kegelverbindung?',
    asks: (p) => [wahl('Eigenschaften', p.o[0], 'spielfrei, läuft zentrisch, grosse Drehmomente', [
      ['mit Spiel, läuft zentrisch, grosse Drehmomente', 'Der Kegel wird aufgepresst. Darum hat er kein Spiel.'],
      ['spielfrei, läuft unrund, nur kleine Drehmomente', 'Der Kegel zentriert die Nabe. Er läuft rund und überträgt grosse Drehmomente.'],
      ['mit Spiel, läuft unrund, nur kleine Drehmomente', 'Alle drei Eigenschaften sind umgekehrt.'],
    ])],
    tipps: () => ['Der Kegel wird axial aufgepresst.', 'Kegel zentriert die Nabe genau auf der Achse.', 'Die grosse Normalkraft gibt viel Reibung.'],
    loesung: () => ['Kegelverbindungen sind spielfrei, laufen zentrisch und übertragen grosse Drehmomente (Rechenbuch S. 212).', 'Eine Scheibenfeder kann zusätzlich die Lage in Drehrichtung sichern.'],
  }),

  task({
    id: 'kg23', karte: 'werkzeug', stufe: 3, familie: 'kette', knobel: true, src: `nach ${RB213}, Nr. 6`,
    title: 'Schleifzugabe am Morsekegel',
    gen: erst({ n: 4, z: 0.3 }, () => ({ n: rng(0, 6, 1), z: pick([0.2, 0.25, 0.3, 0.4, 0.5]) })),
    draw: (p) => B.kegelTabelle({ hervor: p.n }),
    text: (p) => `Ein Aufnahmedorn mit Morsekegel ${p.n} wird vorgedreht. Auf den Durchmesser bleiben ${fmt(p.z)} mm Schleifzugabe (Δd). Beim Prüfen mit dem Kegel-Lehrring steht der vorgedrehte Kegel darum vor. Berechne a) den Kegelerzeugungswinkel α/2 in Grad und b) um wie viele mm der Kegel vorsteht (Δl).`,
    asks: (p) => [gradAsk('a) α/2', einstellwinkel(1 / morseX(p.n))), mmAsk('b) Δl', p.z * morseX(p.n))],
    fehler: (p) => [
      { ask: 1, v: (p.z * morseX(p.n)) / 2, msg: 'Die Zugabe gilt auf den Durchmesser. Mit der ganzen Verjüngung rechnen: Δl = Δd : C.' },
      { ask: 1, v: p.z / morseX(p.n), msg: 'Nicht durch x teilen. Auf x mm Länge ändert sich der Durchmesser um 1 mm: Δl = Δd · x.' },
    ],
    tipps: (p) => [`Morsekegel ${p.n}: C = 1 : ${MORSE[p.n]}.`, 'Ein dickerer Kegel geht weniger tief in den Ring. Wie viel Länge gehört zu Δd?', 'Δl = Δd : C = Δd · x'],
    loesung: (p) => {
      const x = morseX(p.n), h = einstellwinkel(1 / x);
      return [
        eq('Δl = Δd : C'),
        `a) ${eq(`tan(α/2) = C : 2 = 1 : ${fmt(2 * x, 3)} → α/2 = ${fmt(h, 3)}°`)}`,
        `b) ${eq(`Δl = ${fmt(p.z)} mm · ${MORSE[p.n]} = ${fmt(p.z * x, 3)} mm`)}`,
        'Nach dem Schleifen auf Fertigmass ist der Kegel bündig mit dem Lehrring.',
      ];
    },
  }),

  task({
    id: 'kg30', karte: 'werkzeug', stufe: 2, familie: 'rechnen', src: 'nach Tabellenbuch S. 254 (Morsekegel, DIN 228-1)',
    title: 'Morsekegel: Werte aus der Tabelle',
    gen: erst({ n: 4, l: 30 }, () => ({ n: rng(1, 6, 1), l: pick([20, 25, 30, 40, 50]) })),
    draw: (p) => B.kegelTabelle({ hervor: p.n, d1: true }),
    text: (p) => `Ein Bohrer hat einen Kegelschaft Morsekegel ${p.n}. Lies in der Tabelle das Prüfmass d_1 und das Kegelverhältnis C. Berechne a) den Kegelerzeugungswinkel α/2 und b) den Durchmesser d des Kegels ${p.l} mm vom Prüfmass in Richtung kleines Ende.`,
    asks: (p) => [gradAsk('a) α/2', einstellwinkel(1 / morseX(p.n))), mmAsk('b) d', MORSE_D1[p.n] - p.l / morseX(p.n))],
    fehler: (p) => [
      { ask: 1, v: MORSE_D1[p.n] + p.l / morseX(p.n), msg: 'Zum kleinen Ende hin wird der Kegel dünner. Ziehe die Änderung ab.' },
      { ask: 1, v: MORSE_D1[p.n] - p.l / morseX(p.n) / 2, msg: 'C gilt für den Durchmesser, nicht für den Radius. Nicht halbieren: Δd = l : x.' },
      { ask: 0, v: kegelwinkel(1 / morseX(p.n)), msg: 'Das ist der ganze Kegelwinkel α. Gefragt ist α/2.' },
    ],
    tipps: (p) => [`Morsekegel ${p.n}: d_1 = ${fmt(MORSE_D1[p.n], 3)} mm, C = 1 : ${MORSE[p.n]}.`, 'tan(α/2) = C : 2', `Auf ${MORSE[p.n]} mm Länge ändert sich der Durchmesser um 1 mm: Δd = l : x.`],
    loesung: (p) => {
      const x = morseX(p.n), dd = p.l / x;
      return [
        eq('d = d_1 − l · C'),
        `Tabelle: d_1 = ${fmt(MORSE_D1[p.n], 3)} mm, C = 1 : ${MORSE[p.n]}.`,
        `a) ${eq(`tan(α/2) = 1 : ${fmt(2 * x, 3)} → α/2 = ${fmt(einstellwinkel(1 / x), 3)}°`)} (Tabelle: ${MORSE_HALB_TB[p.n]}°)`,
        `b) ${eq(`Δd = ${p.l} mm : ${MORSE[p.n]} = ${fmt(dd, 3)} mm`)}`,
        eq(`d = ${fmt(MORSE_D1[p.n], 3)} mm − ${fmt(dd, 3)} mm = ${fmt(MORSE_D1[p.n] - dd, 3)} mm`),
      ];
    },
  }),

  task({
    id: 'kg31', karte: 'werkzeug', stufe: 3, familie: 'kette', src: `${RB213}, Nr. 6`,
    title: 'Morsekegel 4: Vordrehdurchmesser',
    gen: () => ({}),
    draw: () => B.morseRing({ D: 'D = ?' }),
    text: () => 'Der Aufnahmedorn eines Spannfutters hat einen Morsekegel 4 (C = 1 : 19,254). Er wird mit 0,3 mm Schleifzugabe auf den Durchmesser vorgedreht und mit einem Kegel-Lehrring geprüft. Am fertigen Kegel liegt der Nenndurchmesser ⌀26,2 an der Prüffläche, 109 mm vom grossen Ende D. Berechne a) den Kegelerzeugungswinkel α/2, b) den Vordrehdurchmesser D, c) das Prüfmass x: Um so viel steht der vorgedrehte Kegel beim Prüfen vor.',
    asks: () => {
      const x = morseX(4);
      return [gradAsk('a) α/2', einstellwinkel(1 / x)), mmAsk('b) D', 26.2 + 109 / x + 0.3), mmAsk('c) x', 0.3 * x)];
    },
    fehler: () => {
      const x = morseX(4);
      return [
        { ask: 1, v: 26.2 + 109 / x, msg: 'Das ist der Durchmesser nach dem Schleifen. Beim Vordrehen kommt die Schleifzugabe 0,3 mm dazu.' },
        { ask: 1, v: 26.2 + 109 / x / 2 + 0.3, msg: 'C gilt für den Durchmesser. Nicht halbieren: Δd = 109 mm : 19,254.' },
        { ask: 2, v: 0.3 / x, msg: 'Nicht durch x teilen. Auf 19,254 mm Länge ändert sich der Durchmesser um 1 mm: x = 0,3 mm · 19,254.' },
      ];
    },
    tipps: () => ['tan(α/2) = C : 2', 'Fertiger Kegel: D = 26,2 mm + 109 mm : 19,254. Dann die Schleifzugabe addieren.', 'Prüfmass: x = Δd · 19,254 mit Δd = 0,3 mm.'],
    loesung: () => {
      const x = morseX(4), Df = 26.2 + 109 / x;
      return [
        eq('D = d + L · C + Δd'),
        `a) ${eq(`tan(α/2) = 1 : ${fmt(2 * x, 3)} → α/2 = ${fmt(einstellwinkel(1 / x), 3)}°`)}`,
        `b) ${eq(`D_fertig = 26,2 mm + 109 mm : 19,254 = ${fmt(Df, 3)} mm`)}`,
        eq(`D = ${fmt(Df, 3)} mm + 0,3 mm = ${fmt(Df + 0.3, 3)} mm`),
        `c) ${eq(`x = 0,3 mm · 19,254 = ${fmt(0.3 * x, 3)} mm`)}`,
        'Deutung des Buchbilds (11.12. geklärt): 109 mm ist die Kegellänge von D bis zum Nenndurchmesser ⌀26,2. Im Buch steht keine Lösung.',
      ];
    },
  }),

  // ================= Karte pruefung =================
  task({
    id: 'kg24', karte: 'pruefung', stufe: 1, familie: 'begruenden', src: FK70,
    title: 'Welche Kegellehre?',
    gen: () => ({ art: pick(['aussen', 'innen'] as const), o: [mische(5)] }),
    draw: (p) => B.kegel({ innen: p.art === 'innen', name: p.art === 'innen' ? 'Innenkegel' : 'Aussenkegel' }),
    text: (p) => p.art === 'aussen'
      ? 'Du willst den Werkzeugkegel eines Fräsers prüfen (Aussenkegel). Welche Lehre nimmst du?'
      : 'Du willst den Innenkegel einer Nabe prüfen. Welche Lehre nimmst du?',
    asks: (p) => [p.art === 'aussen'
      ? wahl('Lehre', p.o[0], 'Kegellehrhülse', [
        ['Kegellehrdorn', 'Der Dorn geht in eine Bohrung. Er prüft Innenkegel.'],
        ['Grenzlehrdorn', 'Er prüft zylindrische Bohrungen, keine Kegel.'],
        ['Gewinde-Lehrring', 'Er prüft Aussengewinde, keine Kegel.'],
      ])
      : wahl('Lehre', p.o[0], 'Kegellehrdorn', [
        ['Kegellehrhülse', 'Die Hülse wird über einen Aussenkegel geschoben.'],
        ['Grenzrachenlehre', 'Sie prüft zylindrische Wellen, keine Kegel.'],
        ['Gewinde-Grenzlehrdorn', 'Er prüft Innengewinde, keine Kegel.'],
      ])],
    tipps: () => ['Ein Dorn steckt man hinein, eine Hülse schiebt man darüber.', 'Innenkegel = Bohrung. Aussenkegel = Zapfen.', 'Kegellehrdorn für Innenkegel, Kegellehrhülse für Aussenkegel.'],
    loesung: (p) => [p.art === 'aussen' ? 'Kegellehrhülse: Sie wird über den Aussenkegel geschoben.' : 'Kegellehrdorn: Er wird in den Innenkegel gesteckt.'],
  }),

  task({
    id: 'kg25', karte: 'pruefung', stufe: 1, familie: 'bild', src: `${FK70}, Frage 8`,
    title: 'Trägt der Kegel? Der Kreidestrich zeigt es',
    gen: () => ({ nicht: pick(['gross', 'klein'] as const), o: [mische(5), mische(5)] }),
    draw: (p) => B.kreidestrich(p.nicht),
    text: () => 'Mit einer Kegellehre wird geprüft, ob der Kegel trägt. Das Bild zeigt den Kreidestrich nach dem Verdrehen.',
    asks: (p) => {
      const hier = p.nicht === 'gross' ? 'am grossen Durchmesser' : 'am kleinen Durchmesser';
      const dort = p.nicht === 'gross' ? 'am kleinen Durchmesser' : 'am grossen Durchmesser';
      return [
        wahl('a) Wie bringt man den Strich vorher an?', p.o[0], 'dünn, in axialer Richtung (längs)', [
          ['dick, in axialer Richtung (längs)', 'Der Strich soll dünn sein. So sieht man genau, wo er verwischt.'],
          ['dünn, ringsum (quer zur Achse)', 'Der Strich liegt längs, damit man über die ganze Länge sieht, wo der Kegel trägt.'],
          ['dick, ringsum (quer zur Achse)', 'Dünn und längs ist richtig.'],
        ]),
        wahl('b) Was zeigt das Bild?', p.o[1], `Der Kegel trägt ${hier} nicht.`, [
          [`Der Kegel trägt ${dort} nicht.`, 'Wo der Strich verwischt ist, berührt der Kegel die Lehre. Er trägt dort.'],
          ['Der Kegel trägt überall gut.', 'Ein Teil des Strichs ist nicht verwischt. Dort berührt der Kegel die Lehre nicht.'],
          ['Der Kegel trägt nirgends.', 'Ein Teil des Strichs ist verwischt. Dort trägt der Kegel.'],
        ]),
      ];
    },
    tipps: () => ['Innen- und Aussenkegel sollen sich auf der ganzen Mantelfläche berühren (tragen).', 'Wo sich die Flächen berühren, wird der Strich beim Verdrehen verwischt.', 'Nicht verwischt heisst: dort berührt der Kegel nicht.'],
    loesung: (p) => [
      'a) Einen dünnen Fettkreidestrich längs (axial) anbringen. Dann Lehre und Werkstück gegeneinander verdrehen.',
      `b) Der Strich ist ${p.nicht === 'gross' ? 'am grossen' : 'am kleinen'} Durchmesser nicht verwischt. Dort trägt der Kegel nicht. Er muss gleichmässig verwischt sein.`,
    ],
  }),

  task({
    id: 'kg26', karte: 'pruefung', stufe: 2, familie: 'bild', src: FK70,
    title: 'Kegellehrdorn: Ringmarken lesen',
    gen: () => ({ lage: pick(['gut', 'tief', 'flach'] as const), o: [mische(5)] }),
    draw: (p) => B.lehrdorn(p.lage, { frage: true }),
    text: () => 'Der Kegellehrdorn steckt im Innenkegel. Die zwei Ringmarken am Dorn stehen für die Toleranz des grossen Durchmessers. Wie beurteilst du den Innenkegel?',
    asks: (p) => {
      const T = { gut: 'Bohrung in Ordnung', tief: 'Bohrung zu gross', flach: 'Bohrung zu klein' } as const;
      const W = {
        gut: 'Gut wäre es nur, wenn die Stirnfläche zwischen den Ringmarken liegt.',
        tief: 'Zu gross: Der Dorn sinkt dann zu tief ein, beide Ringmarken liegen in der Bohrung.',
        flach: 'Zu klein: Der Dorn geht dann zu wenig tief hinein, beide Ringmarken bleiben draussen.',
      } as const;
      const andere = (['gut', 'tief', 'flach'] as const).filter((x) => x !== p.lage);
      return [wahl('Urteil', p.o[0], T[p.lage], andere.map((x) => [T[x], W[x]] as [string, string]))];
    },
    tipps: () => ['Schau, wo die Stirnfläche des Werkstücks am Dorn liegt.', 'Zwischen den Marken = in der Toleranz.', 'Je grösser die Bohrung, desto tiefer sinkt der Dorn ein.'],
    loesung: (p) => [
      p.lage === 'gut' ? 'Die Stirnfläche liegt zwischen den Ringmarken: Der grosse Durchmesser ist in der Toleranz.'
        : p.lage === 'tief' ? 'Beide Ringmarken sind in der Bohrung: Der Dorn sinkt zu tief ein. Die Bohrung ist zu gross (Ausschuss).'
          : 'Beide Ringmarken bleiben draussen: Der Dorn geht zu wenig tief hinein. Die Bohrung ist zu klein (nacharbeiten).',
    ],
  }),

  task({
    id: 'kg27', karte: 'pruefung', stufe: 3, familie: 'kette', src: `nach ${FK70} (Kegelmessgerät)`,
    title: 'Kegelmessgerät: zwei Prüfdurchmesser',
    gen: () => {
      const xs = pick([10, 12, 20, 30]), lm = pick([40, 50, 60, 80]), f = pick([0.95, 1, 1.05]);
      const d1 = rng(20, 40, 0.5), d2 = Math.round((d1 + lm / (xs * f)) * 1000) / 1000;
      return { xs, lm, d1, d2, o: [mische(5)] };
    },
    draw: (p) => B.kegel({ D: `d_2 = ${fmt(p.d2, 3)}`, d: `d_1 = ${fmt(p.d1, 3)}`, L: `l = ${p.lm}`, name: 'Zwei Prüfdurchmesser im Abstand l' }),
    text: (p) => `Ein Kegelmessgerät misst zwei Prüfdurchmesser im Abstand ${l(`l = ${p.lm} mm`)}: ${l(`d_1 = ${fmt(p.d1, 3)} mm`)} und ${l(`d_2 = ${fmt(p.d2, 3)} mm`)}. Soll ist ${einsZu(p.xs)}. a) Wie gross ist die gemessene Kegelverjüngung? (C = 1 : x, x auf 2 Stellen) b) Wie ist der Kegel?`,
    asks: (p) => {
      const x = p.lm / (p.d2 - p.d1);
      const urteil = x < p.xs * 0.99 ? 'zu steil' : x > p.xs * 1.01 ? 'zu flach' : 'wie Soll';
      const W: Record<string, string> = {
        'zu steil': 'Zu steil hiesse: kleineres x als Soll, der Durchmesser ändert sich zu stark.',
        'zu flach': 'Zu flach hiesse: grösseres x als Soll, der Durchmesser ändert sich zu wenig.',
        'wie Soll': 'Wie Soll hiesse: x gleich wie in der Zeichnung.',
      };
      return [
        xAsk('a) C = 1 :', x, 0.003),
        wahl('b) Der Kegel ist …', p.o[0], urteil, ['zu steil', 'zu flach', 'wie Soll'].filter((u) => u !== urteil).map((u) => [u, W[u]] as [string, string])),
      ];
    },
    fehler: (p) => {
      const x = p.lm / (p.d2 - p.d1);
      return Math.abs(x - p.xs) > x * 0.01 ? [{ ask: 0, v: p.xs, msg: 'Das ist der Sollwert. Rechne mit den gemessenen Durchmessern: x = l : (d_2 − d_1).' }] : [];
    },
    tipps: () => ['Gleich wie C = (D − d) : L, nur mit den gemessenen Werten.', 'x = l : (d_2 − d_1)', 'Kleineres x = steiler Kegel (mehr Durchmesseränderung pro mm).'],
    loesung: (p) => {
      const x = p.lm / (p.d2 - p.d1);
      return [
        eq('C = (d_2 − d_1) : l'),
        `a) ${eq(`C = ${fmt(p.d2 - p.d1, 3)} mm : ${p.lm} mm = 1 : ${fmt(x, 2)}`)}`,
        `b) Soll ${einsZu(p.xs)}. ${x < p.xs * 0.99 ? 'x ist kleiner: Der Kegel ist zu steil.' : x > p.xs * 1.01 ? 'x ist grösser: Der Kegel ist zu flach.' : 'x stimmt mit dem Soll überein.'}`,
      ];
    },
  }),

  task({
    id: 'kg28', karte: 'pruefung', stufe: 1, familie: 'bild', src: `Tabellenbuch S. 79; ${KL}, Nr. 2`,
    title: 'Verjüngung auf der Zeichnung angeben',
    gen: () => ({ reihe: mische(4).map((i) => (['richtig', 'verkehrt', 'neigung', 'ohne'] as const)[i]), x: pick([5, 10, 12, 20]) }),
    draw: (p) => B.angabenTafel([...p.reihe], einsZu(p.x)),
    text: (p) => `Wie wird das Kegelverhältnis ${einsZu(p.x)} auf einer Zeichnung richtig angegeben?`,
    asks: (p) => [{
      kind: 'choice', k: 'Richtige Angabe', opts: ['A', 'B', 'C', 'D'], a: p.reihe.indexOf('richtig'),
      why: p.reihe.map((r) => (r === 'richtig' ? undefined : B.ANGABE_WHY[r])),
    }],
    tipps: () => ['Vor der Zahl steht ein Sinnbild.', 'Für den Kegel: gleichschenkliges Dreieck auf der Bezugslinie.', 'Die Spitze zeigt in die Richtung, in der das Werkstück dünner wird.'],
    loesung: (p) => [`${'ABCD'[p.reihe.indexOf('richtig')]}: Sinnbild vor der Zahl auf einer Bezugslinie, Spitze in Richtung der Verjüngung. Eine Hinweislinie mit Pfeil führt zum Umriss (Tabellenbuch S. 79).`],
  }),

  task({
    id: 'kg29', karte: 'pruefung', stufe: 1, familie: 'begruenden', src: FK70,
    title: 'Prüfgrössen am Kegel',
    gen: () => ({ falsch: pick(['Flankenwinkel', 'Steigung P', 'Flankendurchmesser']), drei: mische(5).slice(0, 3), o: [mische(5)] }),
    draw: () => B.kegel({ D: 'D', d: 'd', L: 'L', C: '1 : x', spitze: 'α' }),
    text: () => 'Zusammengefügte Innen- und Aussenkegel müssen tragen. Daraus folgen die Prüfgrössen. Welche Grösse gehört nicht dazu?',
    asks: (p) => {
      const ok = ['Kegelwinkel α', 'Kegellänge L', 'Kegelverhältnis C', 'Durchmesser D', 'Rautiefe'];
      return [wahl('Gehört nicht dazu', p.o[0], p.falsch, p.drei.map((i) => [ok[i], `${ok[i]} ist eine Prüfgrösse am Kegel.`] as [string, string]))];
    },
    tipps: () => ['Was beschreibt die Form eines Kegels?', 'Prüfgrössen: D, d, C, L, α, Form und Rautiefe der Mantelfläche.', 'Eine Grösse gehört zum Gewinde.'],
    loesung: (p) => [`${p.falsch} gehört zum Gewinde, nicht zum Kegel.`, 'Prüfgrössen am Kegel: Durchmesser D und d, Kegelverhältnis C, Kegellänge L, Kegelwinkel α, Formabweichung und Rautiefe der Mantelfläche.'],
  }),
  // ================= Machine World Kap. 2.5 (P58) =================
  task({
    id: 'kg32', karte: 'werkzeug', stufe: 3, familie: 'rechnen', src: `${MW('55')}, Aufgabe 2.5.3`,
    title: 'Kraftverhältnisse am Kegel: steil gegen flach',
    gen: erst({ x1: 5, x2: 100, F: 1, s: 1 }, () => ({ x1: pick([4, 5, 8]), x2: pick([20, 30, 50, 100]), F: pick([1, 2, 5]), s: pick([1, 2]) })),
    draw: () => B.kegelsitz({ reihe: ['steil', 'flach'] }),
    text: (p) => `Zwei Naben werden mit derselben Axialkraft ${f(`F_a = ${p.F} kN`)} auf einen Wellenkegel gedrückt: Kegel A mit C = 1 : ${p.x1}, Kegel B mit C = 1 : ${p.x2}. Reibung vernachlässigt. Berechne die Normalkraft ${f('F_N')} für a) Kegel A und b) Kegel B. Die Nabe wird ${l(`s = ${p.s} mm`)} axial weitergeschoben. Um wie viel wird sie radial gedehnt (radialer Weg ${l('h')}) bei c) Kegel A und d) Kegel B?`,
    asks: (p) => [
      { k: 'a) F_N (A)', unit: 'kN', v: normalkraft(p.F, 1 / p.x1), d: 2 },
      { k: 'b) F_N (B)', unit: 'kN', v: normalkraft(p.F, 1 / p.x2), d: 1 },
      { k: 'c) h (A)', unit: 'mm', v: radialWeg(p.s, 1 / p.x1), d: 4 },
      { k: 'd) h (B)', unit: 'mm', v: radialWeg(p.s, 1 / p.x2), d: 4 },
    ],
    fehler: (p) => [
      { ask: 0, v: p.F * Math.sin(Math.atan(1 / (2 * p.x1))), msg: 'Mal statt geteilt: F_N ist grösser als F_a. F_N = F_a : sin(α/2).' },
      { ask: 2, v: p.s / p.x1, msg: 'Das ist die Änderung des Durchmessers. Radial (am Radius) ist es die Hälfte: h = s · C : 2.' },
    ],
    tipps: () => ['Zuerst α/2 aus tan(α/2) = C : 2.', 'Ohne Reibung: F_N = F_a : sin(α/2). Je flacher der Kegel, desto grösser F_N.', 'Radialer Weg: h = s · tan(α/2) = s · C : 2.'],
    loesung: (p) => {
      const a = einstellwinkel(1 / p.x1), b = einstellwinkel(1 / p.x2);
      return [
        eq('F_N = F_a : sin(α/2)'), eq('h = s · C : 2'),
        `A: α/2 = ${fmt(a, 3)}°, B: α/2 = ${fmt(b, 3)}°.`,
        `a) ${eq(`F_N = ${p.F} kN : sin ${fmt(a, 3)}° = ${fmt(normalkraft(p.F, 1 / p.x1), 2)} kN`)}`,
        `b) ${eq(`F_N = ${p.F} kN : sin ${fmt(b, 3)}° = ${fmt(normalkraft(p.F, 1 / p.x2), 1)} kN`)}`,
        `c) ${eq(`h = ${p.s} mm · 1 : ${2 * p.x1} = ${fmt(radialWeg(p.s, 1 / p.x1), 4)} mm`)}`,
        `d) ${eq(`h = ${p.s} mm · 1 : ${2 * p.x2} = ${fmt(radialWeg(p.s, 1 / p.x2), 4)} mm`)}`,
        'Erkenntnis (Machine World): Der flache Kegel gibt bei gleicher Axialkraft eine viel grössere Normalkraft und Flächenpressung. Er ist selbsthemmend (klemmt). Für die gleiche radiale Dehnung braucht er einen viel längeren axialen Weg: Er lässt sich fein einstellen. Der steile Kegel klemmt nicht und löst sich leicht.',
      ];
    },
  }),

  task({
    id: 'kg33', karte: 'werkzeug', stufe: 1, familie: 'begruenden', src: `${MW('56')}, Aufgabe 2.5.4; Normen-Auszug S. 216–218`,
    title: 'Morsekegel, Steilkegel, Hohlschaftkegel',
    gen: () => ({ i: Math.floor(Math.random() * WKZ_KEGEL.length), o: [mische(3), mische(3), mische(3)] }),
    draw: () => B.kegelTabelle({}),
    text: (p) => `Ergänze die Tabelle der Werkzeugkegel für den <b>${WKZ_KEGEL[p.i].name}</b>: a) Kegelverhältnis C, b) Bezeichnungs-Nummern, c) Anwendung.`,
    asks: (p) => {
      const z = WKZ_KEGEL[p.i], andere = WKZ_KEGEL.filter((x) => x !== z);
      return [
        wahl('a) C', p.o[0], z.C, andere.map((x) => [x.C, `${x.C} gehört zum ${x.name}.`] as [string, string])),
        wahl('b) Nummern', p.o[1], z.nr, andere.map((x) => [x.nr, `${x.nr}: ${x.name}.`] as [string, string])),
        wahl('c) Anwendung', p.o[2], z.anw, andere.map((x) => [x.anw, `Diese Anwendung gehört zum ${x.name}.`] as [string, string])),
      ];
    },
    tipps: () => ['Normen-Auszug 3.7.2: Morsekegel (ISO 296), Steilkegel (ISO 297), Hohlschaftkegel HSK (ISO 12164-1).', 'Morse etwa 1 : 20 (Nr. 0 bis 6), Steilkegel 7 : 24 (Nr. 30 bis 60), HSK 1 : 9,98 (HSK-A 32 bis 100).', 'Morse: Bohrer, Reibahlen. Steilkegel: Fräsdorne. HSK: Werkzeugwechsel mit hoher Wiederholgenauigkeit.'],
    loesung: (p) => [...WKZ_KEGEL.map((x) => `${x.name}: C = ${x.C}, ${x.nr}, ${x.anw}.`), 'Der Hohlschaftkegel liegt zusätzlich plan an (Plananlage). Darum wiederholt er die Lage der Schneide beim Werkzeugwechsel sehr genau (Fachkunde S. 189).'],
  }),

  task({
    id: 'kg34', karte: 'winkel', stufe: 2, familie: 'rechnen', src: 'Normen-Auszug S. 218 (HSK, ISO 12164-1)',
    title: 'Hohlschaftkegel: Kegelerzeugungswinkel',
    gen: () => ({}),
    draw: () => B.kegel({ C: '1 : 9,98', halb: 'α/2', dreieck: true, titel: 'Hohlschaftkegel HSK (Kegelteil)' }),
    text: () => `Der Hohlschaftkegel HSK hat das Kegelverhältnis C = 1 : 9,98. Berechne den Kegelerzeugungswinkel α/2 a) in Grad und b) in Grad, Minuten, Sekunden. Vergleiche mit dem Normen-Auszug (2° 52′ 05″).`,
    asks: () => { const h = einstellwinkel(1 / 9.98); return [gradAsk('a) α/2', h), ...gmsAsks('b) α/2', h)]; },
    fehler: () => doppelFehler(0, 1 / 9.98),
    tipps: () => ['tan(α/2) = C : 2 = 1 : (2 · 9,98).', 'Nenner nicht kürzen: 1 : 19,96.', 'Kommastellen · 60 = Minuten, Rest · 60 = Sekunden.'],
    loesung: () => { const h = einstellwinkel(1 / 9.98); return [eq('tan(α/2) = C : 2'), `a) ${eq(`tan(α/2) = 1 : 19,96 → α/2 = ${fmt(h, 4)}°`)}`, `b) α/2 = ${gmsText(h)}`, 'Der Normen-Auszug gibt 2° 52′ 05″ an. Die kleine Abweichung kommt vom Runden der Sekunden.']; },
  }),

  task({
    id: 'kg35', karte: 'winkel', stufe: 2, familie: 'kette', src: `${MW('58')}, Aufgabe 2.5.6; ${RB212}`,
    title: 'Drehteil: Kegelverhältnis, Winkel und Herstellung',
    gen: erst({ D: 50, d: 20, a: 40, b: 10, ges: 70, o: [[0, 1, 2]] }, () => {
      for (;;) {
        const d = pick([16, 20, 24, 30]), D = d + pick([6, 10, 20, 30]), b = pick([10, 15, 20]), L = pick([20, 30, 40, 60]);
        if (L < (D - d) / 2) continue;
        return { D, d, a: L + b, b, ges: L + b + pick([20, 30, 40]), o: [mische(3)] };
      }
    }),
    draw: (p) => B.drehteil({ D: `⌀${p.D}`, d: `⌀${p.d}`, a: `${p.a}`, b: `${p.b}`, ges: `${p.ges}` }),
    loesungsbild: (p) => B.drehteil({ D: `⌀${p.D}`, d: `⌀${p.d}`, a: `${p.a}`, b: `${p.b}`, ges: `${p.ges}`, L: `L = ${p.a - p.b}` }),
    text: (p) => `Das Drehteil wird auf einer konventionellen Drehmaschine hergestellt. a) Wie lang ist der Kegel (Kegellänge ${l('L')})? b) Berechne das Kegelverhältnis C = 1 : x. c) Welchen Kegelerzeugungswinkel α/2 stellt der Mechaniker ein (Grad)? d) Wie stellt er den Kegel her?`,
    asks: (p) => {
      const L = p.a - p.b, C = (p.D - p.d) / L;
      return [
        exaktNum({ k: 'a) L', unit: 'mm', v: L }),
        xAsk('b) C = 1 :', 1 / C),
        gradAsk('c) α/2', einstellwinkel(C)),
        wahl('d) Herstellung', p.o[0], 'Oberschlitten um α/2 schwenken', [['Reitstock seitlich verstellen', 'Die Reitstockverstellung nimmt man selten, nur für lange, schlanke Kegel zwischen Spitzen. Dieser Kegel ist kurz.'], ['Oberschlitten um α schwenken', 'Geschwenkt wird um den Kegelerzeugungswinkel α/2, nicht um den ganzen Kegelwinkel.']]),
      ];
    },
    fehler: (p) => [
      { ask: 0, v: p.a, msg: `Das Mass ${p.a} enthält auch den Zapfen. L = ${p.a} − ${p.b}.` },
      ...doppelFehler(2, (p.D - p.d) / (p.a - p.b)),
    ],
    tipps: (p) => [`Die Kegellänge steht nicht direkt da: ${p.a} mm minus Zapfen ${p.b} mm.`, 'C = (D − d) : L, tan(α/2) = C : 2.', 'Konventionell: Oberschlittenverstellung (kurze Kegel), selten Reitstockverstellung. Sonst CNC-Drehmaschine.'],
    loesung: (p) => {
      const L = p.a - p.b, C = (p.D - p.d) / L, h = einstellwinkel(C);
      return [
        `a) ${eq(`L = ${p.a} mm − ${p.b} mm = ${L} mm`)}`,
        `b) ${eq(`C = (D − d) : L = (${p.D} − ${p.d}) : ${L} = 1 : ${fmt(1 / C, 3)}`)}`,
        `c) ${eq(`tan(α/2) = C : 2 → α/2 = ${fmt(h, 3)}°`)} (${gmsText(h)})`,
        'd) Konventionell: Oberschlitten um α/2 schwenken, Vorschub von Hand. Selten: Reitstock verstellen (lange, schlanke Kegel). Heute meist: CNC-Drehmaschine (Rechenbuch S. 212).',
      ];
    },
  }),

  task({
    id: 'kg36', karte: 'werkzeug', stufe: 3, familie: 'rechnen', src: `${MW('55')}, Aufgabe 2.5.3; Reibungszahlen: Tabellenbuch S. 38`,
    title: 'Klemmt der Kegel von selbst?',
    gen: () => { const x = pick([3, 4, 8, 10, 12, 20]); return { x, mu: 0.1, o: [mische(3), mische(3)] }; },
    draw: () => B.kegelsitz({ reihe: ['steil', 'flach'] }),
    text: (p) => `Eine Stahlnabe sitzt auf einem Stahlkegel mit C = 1 : ${p.x}. Die Flächen sind leicht geölt, Haftreibungszahl μ = ${fmt(p.mu)}. a) Wie gross ist der halbe Kegelwinkel α/2? b) Wie gross ist der Reibungswinkel ρ (tan ρ = μ)? c) Bleibt die Nabe sitzen, wenn die Axialkraft wegfällt? d) Warum rechnet man mit der kleineren Reibungszahl für geölte Flächen?`,
    asks: (p) => {
      const ja = 1 / (2 * p.x) < p.mu;
      return [
        { k: 'a) α/2', unit: '°', v: einstellwinkel(1 / p.x), d: 3 }, { k: 'b) ρ', unit: '°', v: Math.atan(p.mu) * GRAD, d: 2 },
        wahl('c) Selbsthemmung', p.o[0], ja ? 'Ja, α/2 ist kleiner als ρ.' : 'Nein, α/2 ist grösser als ρ.', [
          [ja ? 'Nein, α/2 ist kleiner als ρ.' : 'Ja, α/2 ist grösser als ρ.', 'Der Vergleich stimmt, die Folgerung nicht. Ein flacher Kegel klemmt, ein steiler löst sich.'],
          [ja ? 'Nein, α/2 ist grösser als ρ.' : 'Ja, α/2 ist kleiner als ρ.', 'Vergleiche die zwei Winkel aus a) und b) nochmals.'],
        ]),
        wahl('d) Geölte Flächen', p.o[1], 'So ist man auf der sicheren Seite: Mit weniger Reibung löst sich der Kegel früher.', [
          ['So ist man auf der sicheren Seite: Mit weniger Reibung klemmt der Kegel stärker.', 'Es ist umgekehrt: Die Reibung hält den Kegel fest.'],
          ['So wird das Resultat genauer: Geölte Flächen haben immer genau diesen Wert.', 'Reibungszahlen sind nur Richtwerte und schwanken stark.'],
        ]),
      ];
    },
    fehler: (p) => [
      { ask: 0, v: kegelwinkel(1 / p.x), msg: 'Das ist der ganze Kegelwinkel α. Für die Reibung zählt der halbe Winkel.' },
      { ask: 0, v: Math.atan(1 / p.x) * GRAD, msg: 'tan(α/2) = C : 2, nicht C.' },
    ],
    tipps: () => ['tan(α/2) = C : 2.', 'ρ = arctan μ.', 'Selbsthemmung: α/2 kleiner als ρ, also C : 2 kleiner als μ.'],
    loesung: (p) => {
      const ja = 1 / (2 * p.x) < p.mu, a = einstellwinkel(1 / p.x), rho = Math.atan(p.mu) * GRAD;
      return [
        `a) ${eq(`tan(α/2) = C : 2 = 1 : ${2 * p.x}`)} → ${l(`α/2 = ${fmt(a, 3)}°`)}`,
        `b) ${eq(`ρ = arctan ${fmt(p.mu)} = ${fmt(rho, 2)}°`)}`,
        `c) ${fmt(a, 2)}° ${ja ? '<' : '>'} ${fmt(rho, 2)}°: ${ja ? 'Selbsthemmung. Zum Lösen braucht es einen Austreiber oder Abzieher.' : 'Keine Selbsthemmung. Eine Schraube oder Anzugsstange muss die Nabe halten.'}`,
        `d) Die Grenze liegt bei C : 2 = μ. Mit μ = ${fmt(p.mu)} ist das C = 1 : ${fmt(1 / (2 * p.mu))}. Nahe an der Grenze verlässt man sich nicht auf die Reibung.`,
      ];
    },
  }),

];
