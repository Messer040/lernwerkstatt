// Kapitel «Masstoleranzen und Passungen» (umgezogen aus dem alten Trainer, Kap. 9, Aufgaben k9a–k9p).
// Neu: Zufallswerte, Fehlerwerte, Antworten in µm wo möglich, Toleranzfeld-Bilder, Kopfrechnen, Fehler finden.
// Werte der ISO-Toleranzen nach ISO 286-2 (Auszug), Allgemeintoleranzen nach ISO 2768-1.
// Normnummern stehen nur im Aufgabentext und in den Lösungen, nie in den Antworten.
import { task, type NumAsk, type Task } from '../../../core/types';
import { fmt, pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { teilung } from '../bemassung/bilder';
import * as B from './bilder';

const reihen = () => [0, 1, 2, 3, 4, 5].map(() => mische(5));
type O = { o: number[][] };

// ---------- Zahlen ----------
const rd = (x: number, d = 3) => +x.toFixed(d);
/** Zahlenantwort in mm mit d Nachkommastellen. Toleranz: halbe letzte Stelle. */
export const mm = (k: string, v: number, d = 3): NumAsk => {
  const w = rd(v, d);
  return { k, unit: 'mm', v: w, d, tol: (0.4 * 10 ** -d) / Math.abs(w), ...(w < 0 ? { neg: true } : {}) };
};
/** Zahlenantwort in µm (ganze Zahl). */
export const um = (k: string, v: number): NumAsk => {
  const w = Math.round(v);
  return { k, unit: 'µm', v: w, d: 0, tol: 0.4 / Math.abs(w), ...(w < 0 ? { neg: true } : {}) };
};
/** Abmass in mm mit Vorzeichen: «+0,12», «−0,05», «0». */
const fx = (x: number, d: number) => x.toFixed(d).replace('.', ',');
const sg = (x: number, d = 3) => (Math.abs(x) < 1e-9 ? '0' : (x > 0 ? '+' : '−') + fx(Math.abs(x), d));
/** Abmass in µm mit Vorzeichen. */
const su = (x: number) => (x === 0 ? '0' : (x > 0 ? '+' : '−') + Math.abs(x));
/** Grenzmass mit fester Stellenzahl, z. B. 24,10 */
const mmT = (x: number, d = 3) => fx(x, d);

// ---------- ISO-Toleranzen (µm), Auszug ISO 286-2 ----------
type Paar = [number, number]; // [unteres, oberes] Abmass
type Band = '10-18' | '18-30' | '30-50' | '50-65' | '65-80';
export const ISO: Record<Band, Record<string, Paar>> = { // TB S. 108, p6 aus Grundabmass + IT6 (TB S. 105–106), H8 aus IT8
  '10-18': { H6: [0, 11], H7: [0, 18], H8: [0, 27], f7: [-34, -16], g6: [-17, -6], h6: [-11, 0], k6: [1, 12], n6: [12, 23], p6: [18, 29], r6: [23, 34] },
  '18-30': { H6: [0, 13], H7: [0, 21], H8: [0, 33], f7: [-41, -20], g6: [-20, -7], h6: [-13, 0], k6: [2, 15], n6: [15, 28], p6: [22, 35], r6: [28, 41] },
  '30-50': { H6: [0, 16], H7: [0, 25], H8: [0, 39], f7: [-50, -25], g6: [-25, -9], h6: [-16, 0], k6: [2, 18], n6: [17, 33], p6: [26, 42], r6: [34, 50] },
  '50-65': { H6: [0, 19], H7: [0, 30], H8: [0, 46], f7: [-60, -30], g6: [-29, -10], h6: [-19, 0], k6: [2, 21], n6: [20, 39], p6: [32, 51], r6: [41, 60] },
  '65-80': { H6: [0, 19], H7: [0, 30], H8: [0, 46], f7: [-60, -30], g6: [-29, -10], h6: [-19, 0], k6: [2, 21], n6: [20, 39], p6: [32, 51], r6: [43, 62] },
};
const band = (n: number): Band => (n <= 18 ? '10-18' : n <= 30 ? '18-30' : n <= 50 ? '30-50' : n <= 65 ? '50-65' : '65-80');
const NENN = [20, 25, 28, 30, 35, 40, 45, 50];
/** Nennmasse über alle fünf Bereiche der Tabelle */
const NENN4 = [12, 15, 16, 18, 20, 25, 30, 35, 40, 50, 55, 60, 65, 70, 75, 80];
/** Grundtoleranzen IT6–IT8 in µm */
const IT: [string, number, number, number][] = [
  ['über 10 bis 18', 11, 18, 27],
  ['über 18 bis 30', 13, 21, 33],
  ['über 30 bis 50', 16, 25, 39],
  ['über 50 bis 80', 19, 30, 46],
  ['über 80 bis 120', 22, 35, 54],
];

// ---------- Allgemeintoleranzen ISO 2768-1 (Grenzabmasse ± in mm) ----------
const AT_BER: [number, number][] = [[0.5, 3], [3, 6], [6, 30], [30, 120], [120, 400], [400, 1000]];
const AT: Record<'f' | 'm' | 'c', number[]> = {
  f: [0.05, 0.05, 0.1, 0.15, 0.2, 0.3],
  m: [0.1, 0.1, 0.2, 0.3, 0.5, 0.8],
  c: [0.2, 0.3, 0.5, 0.8, 1.2, 2],
};
const atIdx = (l: number) => AT_BER.findIndex(([a, b]) => l > a && l <= b) ;
const at = (l: number, k: 'f' | 'm' | 'c') => AT[k][atIdx(l) < 0 ? 0 : atIdx(l)];
const berText = (l: number) => { const [a, b] = AT_BER[atIdx(l)]; return `über ${fmt(a)} bis ${b}`; };

const PASSART = ['Spielpassung', 'Übergangspassung', 'Übermasspassung'] as const;
type Art = (typeof PASSART)[number];
const artVon = (Smin: number, Smax: number): Art => (Smin >= 0 ? 'Spielpassung' : Smax <= 0 ? 'Übermasspassung' : 'Übergangspassung');
const ART_WHY: Record<Art, string> = {
  Spielpassung: 'Spielpassung: Das Toleranzfeld der Bohrung liegt ganz über dem der Welle. Es bleibt immer Spiel.',
  Übergangspassung: 'Übergangspassung: Die Felder überdecken sich. Je nach Teil gibt es Spiel oder Übermass.',
  Übermasspassung: 'Übermasspassung (in der Schule auch «Presspassung»): Das Wellenfeld liegt ganz über dem Bohrungsfeld. Es gibt immer Übermass.',
};
const artFrage = (k: string, o: number[], art: Art) =>
  wahl(k, o, art, PASSART.filter((a) => a !== art).map((a) => [a, ART_WHY[art]] as [string, string]));

// =====================================================================
// Karte «begriffe»: Nennmass, Abmasse, Grenzmasse, Masstoleranz
// =====================================================================

const a1 = task<O & { bo: boolean; n: number; ob: number; un: number }>({
  id: 'pa1', karte: 'begriffe', stufe: 1, familie: 'rechnen', title: 'Abmasse lesen: Höchstmass, Mindestmass, Toleranz', src: 'alt k9a',
  gen: () => {
    const bo = Math.random() < 0.5;
    const t = pick([0.05, 0.08, 0.1, 0.12]);
    if (bo) { const un = pick([0, 0.02, 0.04]); return { o: reihen(), bo, n: pick([16, 20, 24, 28, 32, 36]), ob: rd(un + t), un }; }
    const ob = pick([0, -0.02, -0.05]);
    return { o: reihen(), bo, n: pick([16, 20, 24, 28, 32, 36]), ob, un: rd(ob - t) };
  },
  draw: (p) => (p.bo
    ? B.bohrungWelle({ n: String(p.n), o: sg(p.ob, 2), u: sg(p.un, 2) }, null, 'Bohrung mit Abmassen')
    : B.bohrungWelle(null, { n: String(p.n), o: sg(p.ob, 2), u: sg(p.un, 2) }, 'Welle mit Abmassen')),
  text: (p) => `${p.bo ? 'Eine Bohrung' : 'Eine Welle'} ist mit ⌀${p.n} ${sg(p.ob, 2)}/${sg(p.un, 2)} bemasst. Bestimmen Sie die Grenzmasse und die Masstoleranz.`,
  asks: (p) => [
    mm('a) Höchstmass', p.n + p.ob, 2),
    mm('b) Mindestmass', p.n + p.un, 2),
    mm('c) Masstoleranz', p.ob - p.un, 2),
    wahl(`d) Wie heisst die Zahl ${p.n}?`, p.o[3], 'Nennmass', [
      ['Istmass', 'Das Istmass misst man am fertigen Teil. Es steht nicht in der Zeichnung.'],
      ['Höchstmass', `Das Höchstmass ist ${mmT(p.n + p.ob, 2)}. ${p.n} ist das Mass ohne Abmasse.`],
      ['Grenzmass', 'Grenzmasse sind Höchst- und Mindestmass. Beide enthalten die Abmasse.'],
    ]),
  ],
  fehler: (p) => {
    const f = [];
    if (p.un < 0) f.push({ ask: 1, v: rd(p.n - p.un, 2), msg: `Das untere Abmass ist negativ (${sg(p.un, 2)}). Also ${p.n} − ${fmt(-p.un, 2)}.` });
    if (Math.abs(p.ob) > 1e-9 && Math.abs(p.un) > 1e-9) f.push({ ask: 2, v: rd(p.ob + p.un, 2), msg: 'Die Toleranz ist die Differenz der Abmasse: oberes minus unteres. Nicht die Summe.' });
    return f;
  },
  tipps: (p) => [
    'Grenzmass = Nennmass + Abmass (mit Vorzeichen).',
    `Höchstmass = ${p.n} + (${sg(p.ob, 2)}). Mindestmass = ${p.n} + (${sg(p.un, 2)}).`,
    'Masstoleranz = Höchstmass − Mindestmass = oberes Abmass − unteres Abmass. Sie ist immer positiv.',
  ],
  loesung: (p) => [
    `a) Höchstmass = ${p.n} + (${sg(p.ob, 2)}) = ${mmT(p.n + p.ob, 2)} mm.`,
    `b) Mindestmass = ${p.n} + (${sg(p.un, 2)}) = ${mmT(p.n + p.un, 2)} mm.`,
    `c) Masstoleranz = ${mmT(p.n + p.ob, 2)} − ${mmT(p.n + p.un, 2)} = ${mmT(p.ob - p.un, 2)} mm.`,
    `d) ${p.n} ist das Nennmass. Die Abmasse beziehen sich darauf.`,
  ],
});

const POS = ['ES, oberes Abmass der Bohrung', 'EI, unteres Abmass der Bohrung', 'es, oberes Abmass der Welle', 'ei, unteres Abmass der Welle'];
const a2 = task<O & { nr: number[] }>({
  id: 'pa2', karte: 'begriffe', stufe: 1, familie: 'bild', title: 'ES, EI, es, ei im Bild', src: 'alt k9o',
  gen: () => ({ o: reihen(), nr: mische(4) }),
  draw: (p) => B.esEi(p.nr.map((n) => String(n + 1)) as [string, string, string, string]),
  text: () => 'Grossbuchstaben gelten für die Bohrung (Innenmass), Kleinbuchstaben für die Welle (Aussenmass). S heisst oberes, I unteres Abmass. Die Abmasse zählen ab der Nulllinie: nach oben positiv, nach unten negativ.',
  asks: (p) => {
    const posVon = (n: number) => p.nr.indexOf(n);
    const frage = (n: number, i: number) => {
      const r = posVon(n);
      return wahl(`${'abc'[i]}) Pfeil ${n + 1} ist …`, p.o[i], POS[r], POS.filter((_, j) => j !== r).map((t) => [t, 'Schau, an welcher Kante des Toleranzfelds der Pfeil endet und ob das Feld zur Bohrung oder zur Welle gehört.'] as [string, string]));
    };
    return [
      frage(0, 0), frage(1, 1), frage(2, 2),
      wahl('d) Die Masstoleranz der Bohrung ist …', p.o[3], 'ES − EI', [
        ['es − ei', 'Kleinbuchstaben gehören zur Welle.'],
        ['ES + EI', 'Die Toleranz ist der Abstand der beiden Grenzen, also die Differenz.'],
        ['ES − es', 'Das mischt Bohrung und Welle.'],
      ]),
      artFrage('e) Welche Passung zeigt das Bild?', p.o[4], 'Spielpassung'),
    ];
  },
  tipps: () => [
    'Gross = Bohrung, klein = Welle. S = oben, I = unten.',
    'Jeder Pfeil beginnt an der Nulllinie und endet an einer Kante eines Toleranzfelds.',
    'Masstoleranz = oberes − unteres Abmass. Liegt das Bohrungsfeld ganz über dem Wellenfeld, bleibt immer Spiel.',
  ],
  loesung: (p) => [
    ...[0, 1, 2].map((n) => `Pfeil ${n + 1}: ${POS[p.nr.indexOf(n)]}.`),
    'd) Masstoleranz der Bohrung = ES − EI, der Welle = es − ei.',
    'e) Das Bohrungsfeld liegt über dem Wellenfeld: Spielpassung.',
  ],
});

const a3 = task<{ n: number; EI: number; ES: number; es: number; ei: number }>({
  id: 'pa3', karte: 'begriffe', stufe: 2, familie: 'rechnen', title: 'Mit ES, EI, es und ei rechnen', src: 'alt k9p',
  gen: () => {
    const EI = pick([0, 5, 10, 20]), es = -pick([7, 9, 15, 20]);
    return { n: pick([20, 25, 30, 40]), EI, ES: EI + pick([13, 21, 25]), es, ei: es - pick([13, 16, 21]) };
  },
  draw: (p) => B.felder([{ n: 'Bohrung', lo: p.EI, hi: p.ES, art: 'B' }, { n: 'Welle', lo: p.ei, hi: p.es, art: 'W' }], { titel: 'Toleranzfelder Bohrung und Welle' }),
  text: (p) => `Bohrung ⌀${p.n}: ES = ${su(p.ES)} µm, EI = ${su(p.EI)} µm. Welle ⌀${p.n}: es = ${su(p.es)} µm, ei = ${su(p.ei)} µm.`,
  asks: (p) => [
    mm('a) Höchstmass der Bohrung', p.n + p.ES / 1000),
    mm('b) Mindestmass der Welle', p.n + p.ei / 1000),
    um('c) Höchstspiel', p.ES - p.ei),
    um('d) Mindestspiel', p.EI - p.es),
  ],
  fehler: (p) => [
    { ask: 2, v: p.ES - p.es, msg: 'Höchstspiel = grösste Bohrung − kleinste Welle = ES − ei. Du hast es genommen.' },
    { ask: 3, v: p.EI - p.ei, msg: 'Mindestspiel = kleinste Bohrung − grösste Welle = EI − es. Du hast ei genommen.' },
  ],
  tipps: (p) => [
    'Grenzmass = Nennmass + Abmass. 1 µm = 0,001 mm.',
    `Höchstmass Bohrung = ${p.n} + ${fmt(p.ES / 1000, 3)}. Höchstspiel: grösste Bohrung und kleinste Welle.`,
    'Höchstspiel = ES − ei. Mindestspiel = EI − es.',
  ],
  loesung: (p) => [
    `a) ${p.n} + ${fmt(p.ES / 1000, 3)} = ${mmT(p.n + p.ES / 1000)} mm. b) ${p.n} − ${fmt(-p.ei / 1000, 3)} = ${mmT(p.n + p.ei / 1000)} mm.`,
    `c) Höchstspiel = ES − ei = ${su(p.ES)} − (${su(p.ei)}) = ${p.ES - p.ei} µm.`,
    `d) Mindestspiel = EI − es = ${su(p.EI)} − (${su(p.es)}) = ${p.EI - p.es} µm. Beide positiv: Spielpassung.`,
  ],
});

const a4 = task<O & { n: number; ob: number; un: number }>({
  id: 'pa4', karte: 'begriffe', stufe: 2, familie: 'umgekehrt', title: 'Umgekehrt: aus Grenzmassen werden Abmasse', src: 'alt k9c',
  gen: () => ({ o: reihen(), n: pick([10, 16, 25, 40, 60]), ob: pick([0.02, 0.03, 0.05, 0.08]), un: -pick([0.02, 0.03, 0.04, 0.06]) }),
  draw: (p) => B.bohrungWelle(null, { n: String(p.n), o: '?', u: '?' }, 'Welle mit unbekannten Abmassen'),
  text: (p) => `Ein Wellendurchmesser darf zwischen ${mmT(p.n + p.un, 2)} mm und ${mmT(p.n + p.ob, 2)} mm liegen. Das Nennmass ist ${p.n}. Tragen Sie die Abmasse ein.`,
  asks: (p) => [
    mm('a) Oberes Abmass (mit Vorzeichen)', p.ob, 2),
    mm('b) Unteres Abmass (mit Vorzeichen)', p.un, 2),
    wahl('c) Wie steht es richtig in der Zeichnung?', p.o[2], `⌀${p.n} ${sg(p.ob, 2)}/${sg(p.un, 2)}, oben der grössere Wert`, [
      [`⌀${p.n} ${sg(p.un, 2)}/${sg(p.ob, 2)}, oben der kleinere Wert`, 'Der grössere Wert (das obere Abmass) steht immer oben.'],
      [`⌀${p.n} +${fmt(p.ob, 2)}/+${fmt(-p.un, 2)}, beide Werte positiv`, 'Das Vorzeichen gehört zum Abmass. Ohne Minus wäre das Mindestmass grösser als das Nennmass.'],
      [`⌀${p.n} ±${fmt((p.ob - p.un) / 2, 3)}, symmetrisch verteilt`, 'Die Grenzen liegen nicht symmetrisch zum Nennmass. ± passt nur, wenn beide Abmasse gleich gross sind.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: rd(p.n + p.ob, 2), msg: 'Gefragt ist das Abmass, nicht das Grenzmass. Abmass = Grenzmass − Nennmass.' },
    { ask: 1, v: rd(p.n + p.un, 2), msg: 'Gefragt ist das Abmass, nicht das Grenzmass. Abmass = Grenzmass − Nennmass.' },
  ],
  tipps: (p) => [
    'Abmass = Grenzmass − Nennmass.',
    `Oberes Abmass = ${mmT(p.n + p.ob, 2)} − ${p.n}.`,
    `Unteres Abmass = ${mmT(p.n + p.un, 2)} − ${p.n}. Das Ergebnis ist negativ. Das Minus gehört dazu.`,
  ],
  loesung: (p) => [
    `a) ${mmT(p.n + p.ob, 2)} − ${p.n} = ${sg(p.ob, 2)} mm. b) ${mmT(p.n + p.un, 2)} − ${p.n} = ${sg(p.un, 2)} mm.`,
    `c) ⌀${p.n} ${sg(p.ob, 2)}/${sg(p.un, 2)}. Der grössere Wert steht oben (ISO 129-1).`,
  ],
});

const a5 = task<{ a: number; b: number; c: number }>({
  id: 'pa5', karte: 'begriffe', stufe: 1, familie: 'schaetzen', title: 'Im Kopf: µm und mm umrechnen', src: 'alt k9n',
  gen: () => ({ a: pick([8, 13, 21, 25, 33, 39]), b: -pick([46, 120, 185, 250]), c: pick([0.007, 0.016, 0.039, 0.054]) }),
  draw: () => B.tabelle('µm und mm', [['', 'µm', 'mm'], ['1 mm', '1000', '1'], ['1 µm', '1', '0,001']], [140, 140, 140]),
  text: () => 'Ohne Taschenrechner: Rechnen Sie die Abmasse um. Tabellen für Passungen zeigen Abmasse in µm, die Zeichnung in mm.',
  asks: (p) => [
    mm(`a) ${su(p.a)} µm in mm`, p.a / 1000),
    mm(`b) ${su(p.b)} µm in mm (mit Vorzeichen)`, p.b / 1000),
    um(`c) ${fmt(p.c, 3)} mm in µm`, p.c * 1000),
  ],
  fehler: (p) => [
    { ask: 0, v: p.a / 100, msg: '1 mm = 1000 µm, nicht 100 µm. Das Komma rückt um drei Stellen.' },
    { ask: 2, v: rd(p.c * 100, 1), msg: '1 mm = 1000 µm, nicht 100 µm. Das Komma rückt um drei Stellen.' },
  ],
  tipps: () => [
    '1 mm = 1000 µm.',
    'µm → mm: durch 1000, das Komma drei Stellen nach links.',
    'mm → µm: mal 1000, das Komma drei Stellen nach rechts. Das Vorzeichen bleibt.',
  ],
  loesung: (p) => [
    `a) ${p.a} : 1000 = ${fmt(p.a / 1000, 3)} mm. b) ${su(p.b)} : 1000 = ${sg(p.b / 1000)} mm. c) ${fmt(p.c, 3)} · 1000 = ${Math.round(p.c * 1000)} µm.`,
  ],
});

const GRUND22 = [
  'Der grössere Wert gehört nach oben: +0,1 oben, 0 unten.',
  '± schreibt man nur mit einem Wert. «±0,2/0» ist doppelt.',
  'Bei negativen Abmassen ist −0,02 der grössere Wert. Er gehört nach oben.',
  'Der grössere Wert gehört nach oben: +0,3 oben, +0,1 unten.',
];
const a22 = task<O & { falsch: number; n: number[] }>({
  id: 'pa22', karte: 'begriffe', stufe: 2, familie: 'fehler', title: 'Fehler finden: falsch geschriebene Abmasse',
  gen: () => ({ o: reihen(), falsch: Math.floor(Math.random() * 4), n: [pick([20, 25, 32]), pick([40, 50, 63]), pick([12, 16]), pick([80, 100])] }),
  draw: (p) => {
    const gut = [`⌀${p.n[0]} +0,1/0`, `${p.n[1]} ±0,2`, `⌀${p.n[2]} −0,02/−0,05`, `${p.n[3]} +0,3/+0,1`];
    const bad = [`⌀${p.n[0]} 0/+0,1`, `${p.n[1]} ±0,2/0`, `⌀${p.n[2]} −0,05/−0,02`, `${p.n[3]} +0,1/+0,3`];
    return B.tabelle('Vier Masse mit Abmassen', [['Nr.', 'Eintrag in der Zeichnung'], ...gut.map((g, i) => [String(i + 1), i === p.falsch ? bad[i] : g])], [80, 330]);
  },
  text: () => 'Ein Kollege hat vier Masse mit Abmassen eingetragen. Ein Eintrag ist falsch geschrieben. Die Abmasse stehen hier nebeneinander: oben / unten.',
  asks: (p) => {
    const nr = ['Nr. 1', 'Nr. 2', 'Nr. 3', 'Nr. 4'];
    return [
      wahl('a) Welcher Eintrag ist falsch?', p.o[0], nr[p.falsch], nr.filter((_, i) => i !== p.falsch).map((t) => [t, 'Dieser Eintrag ist richtig. Prüfe bei jedem: Steht der grössere Wert oben?'] as [string, string])),
      wahl('b) Was ist die Regel?', p.o[1], 'Das grössere Abmass steht oben', [
        ['Das positive Abmass steht oben', 'Bei −0,02/−0,05 sind beide negativ. Massgebend ist, welcher Wert grösser ist.'],
        ['Das kleinere Abmass steht oben', 'Umgekehrt: Oben steht das obere, also grössere Abmass.'],
        ['Die Reihenfolge ist frei wählbar', 'Die Reihenfolge ist festgelegt, damit niemand die Grenzen verwechselt.'],
      ]),
    ];
  },
  tipps: () => [
    'Oben steht das obere Abmass, unten das untere.',
    'Vergleiche die Werte mit Vorzeichen: −0,02 ist grösser als −0,05.',
    '± braucht nur einen Wert.',
  ],
  loesung: (p) => [
    `a) Nr. ${p.falsch + 1} ist falsch. ${['Richtig: ⌀' + p.n[0] + ' +0,1/0.', 'Richtig: ' + p.n[1] + ' ±0,2.', 'Richtig: ⌀' + p.n[2] + ' −0,02/−0,05.', 'Richtig: ' + p.n[3] + ' +0,3/+0,1.'][p.falsch]} ${GRUND22[p.falsch]}`,
    'b) Das grössere Abmass steht oben, das kleinere unten (ISO 129-1). Gleich grosse Abmasse schreibt man mit ±.',
  ],
});

// =====================================================================
// Karte «beurteilen»: Istmass prüfen, Grenzlehren
// =====================================================================

type Fall = { welle: boolean; n: number; ob: number; un: number; ist: number; st: 'gut' | 'Nacharbeit' | 'Ausschuss' };
function fall(st: Fall['st']): Fall {
  const welle = Math.random() < 0.5, n = pick([18, 25, 32, 40, 50]);
  const t = pick([0.04, 0.05, 0.08, 0.1]);
  const ob = welle ? -pick([0, 0.02, 0.05]) : pick([0.05, 0.1]);
  const un = rd(ob - t);
  const d = pick([0.01, 0.02, 0.03, 0.05]);
  const hi = n + ob, lo = n + un;
  let ist = rd((hi + lo) / 2, 2);
  if (st === 'Nacharbeit') ist = welle ? rd(hi + d, 2) : rd(lo - d, 2);
  if (st === 'Ausschuss') ist = welle ? rd(lo - d, 2) : rd(hi + d, 2);
  return { welle, n, ob: rd(ob), un, ist, st };
}
const fallText = (f: Fall) => `${f.welle ? 'Welle' : 'Bohrung'} ⌀${f.n} ${sg(f.ob, 2)}/${sg(f.un, 2)}`;
const a6 = task<O & { f: Fall[] }>({
  id: 'pa6', karte: 'beurteilen', stufe: 2, familie: 'begruenden', title: 'Gut, Nacharbeit oder Ausschuss?', src: 'alt k9d',
  gen: () => {
    const sts = mische(3).map((i) => (['gut', 'Nacharbeit', 'Ausschuss'] as const)[i]);
    return { o: reihen(), f: [fall('Nacharbeit'), ...sts.map(fall)] };
  },
  draw: (p) => B.tabelle('Istmasse', [['Nr.', 'Mass', 'Istmass'], ...p.f.map((f, i) => [String(i + 1), fallText(f), mmT(f.ist, 2)])], [70, 300, 130]),
  text: () => 'Bei einer Welle kann man ein zu grosses Teil nacharbeiten (Material abnehmen). Bei einer Bohrung kann man ein zu kleines Loch nacharbeiten (aufbohren). Beurteilen Sie die Istmasse.',
  asks: (p) => {
    const st = ['gut', 'Nacharbeit', 'Ausschuss'] as const;
    const urteil = (i: number) => {
      const f = p.f[i];
      const hi = mmT(f.n + f.ob, 2), lo = mmT(f.n + f.un, 2);
      const why = (s: string) =>
        s === 'gut' ? `Das Istmass muss zwischen ${lo} und ${hi} liegen. ${mmT(f.ist, 2)} liegt nicht dazwischen.`
          : s === 'Nacharbeit' ? (f.welle ? 'Nacharbeit geht nur, wenn die Welle zu dick ist. Material kann man abnehmen, nicht dazugeben.' : 'Nacharbeit geht nur, wenn die Bohrung zu klein ist. Dann kann man sie aufbohren.')
            : `Ausschuss heisst: zu viel Material weg. ${f.welle ? 'Eine zu dicke Welle kann man noch abdrehen.' : 'Eine zu kleine Bohrung kann man noch aufbohren.'}${f.st === 'gut' ? ' Hier liegt das Mass sogar in der Toleranz.' : ''}`;
      return wahl(`${'abcd'[i]}) Nr. ${i + 1}: ${fallText(f)}, Istmass ${mmT(f.ist, 2)}`, p.o[i], f.st, st.filter((s) => s !== f.st).map((s) => [s, why(s)] as [string, string]));
    };
    const f0 = p.f[0];
    const weg = f0.welle ? f0.ist - (f0.n + f0.ob) : f0.n + f0.un - f0.ist;
    return [urteil(0), mm(`b) Nr. 1: Wie viel muss am Durchmesser mindestens ${f0.welle ? 'abgenommen' : 'aufgebohrt'} werden?`, weg, 2), urteil(1), urteil(2), urteil(3)]
      .map((a, i) => (i >= 2 && a.kind === 'choice' ? { ...a, k: a.k.replace(/^[a-d]\)/, `${'cde'[i - 2]})`) } : a));
  },
  tipps: () => [
    'Zuerst Höchstmass und Mindestmass ausrechnen. Liegt das Istmass dazwischen, ist das Teil gut.',
    'Welle zu dick oder Bohrung zu klein: Es ist noch Material da. Nacharbeit.',
    'Welle zu dünn oder Bohrung zu gross: Material fehlt. Ausschuss.',
  ],
  loesung: (p) => p.f.map((f, i) => {
    const hi = mmT(f.n + f.ob, 2), lo = mmT(f.n + f.un, 2);
    const weg = i === 0 ? ` Mindestens ${fmt(f.welle ? f.ist - (f.n + f.ob) : f.n + f.un - f.ist, 2)} mm ${f.welle ? 'abnehmen' : 'aufbohren'}.` : '';
    return `Nr. ${i + 1}: erlaubt ${lo} bis ${hi}, Istmass ${mmT(f.ist, 2)}: ${f.st}.${weg}`;
  }),
});

const a7 = task<O & { n: number; T: number }>({
  id: 'pa7', karte: 'beurteilen', stufe: 2, familie: 'fehler', title: 'Fehler finden: Grenzlehrdorn vertauscht', src: 'alt k9h, k9m',
  gen: () => { const n = pick([20, 25, 30, 35, 40, 45]); return { o: reihen(), n, T: ISO[band(n)].H7[1] }; },
  draw: (p) => B.lehrdorn(`Gut: ${mmT(p.n + p.T / 1000)}?`, `Ausschuss: ${p.n},000?`, 'Grenzlehrdorn, wie der Kollege ihn beschriftet'),
  text: (p) => `Ein Kollege prüft eine Bohrung ⌀${p.n} H7 (EI = 0, ES = +${p.T} µm). Er sagt: «Die Gutseite des Dorns hat ${mmT(p.n + p.T / 1000)}, die Ausschussseite ${p.n},000.»`,
  asks: (p) => [
    wahl('a) Was ist falsch?', p.o[0], 'Gut- und Ausschussseite sind vertauscht', [
      ['Die Werte gehören zu einer Welle', 'Für eine Welle nimmt man eine Rachenlehre, keinen Dorn. Die Zahlen sind für die Bohrung richtig, nur falsch zugeordnet.'],
      ['Die Toleranz ist falsch abgelesen', `H7 hat bei ⌀${p.n} wirklich ${p.T} µm. Das Problem ist die Zuordnung.`],
      ['Nichts, die Angaben stimmen so', 'Mit diesem Dorn würde jede gute Bohrung als Ausschuss gelten.'],
    ]),
    mm('b) Richtiges Mass der Gutseite', p.n),
    mm('c) Richtiges Mass der Ausschussseite', p.n + p.T / 1000),
    wahl('d) Welches Mass hat die Gutseite einer Grenzrachenlehre für eine Welle?', p.o[3], 'das Höchstmass der Welle', [
      ['das Mindestmass der Welle', 'Die Gutseite muss über jede gute Welle gehen, auch über die dickste.'],
      ['das Nennmass der Welle', 'Das Nennmass ist keine Grenze. Die Lehre prüft Grenzen.'],
      ['das Höchstmass der Bohrung', 'Die Rachenlehre prüft die Welle allein, nicht die Bohrung.'],
    ]),
  ],
  fehler: (p) => [{ ask: 1, v: rd(p.n + p.T / 1000), msg: 'Das ist das Höchstmass. Die Gutseite muss in jede gute Bohrung passen, auch in die kleinste.' }],
  tipps: () => [
    'Die Gutseite muss bei jedem guten Teil passen.',
    'Die kleinste gute Bohrung hat das Mindestmass. Da muss der Gutdorn noch hineingehen.',
    'Gutseite Dorn = Mindestmass der Bohrung. Ausschussseite = Höchstmass. Bei der Rachenlehre ist es umgekehrt.',
  ],
  loesung: (p) => [
    'a) Die Seiten sind vertauscht.',
    `b) Gutseite = Mindestmass = ${p.n} + 0 = ${p.n},000 mm. c) Ausschussseite = Höchstmass = ${p.n} + ${fmt(p.T / 1000, 3)} = ${mmT(p.n + p.T / 1000)} mm.`,
    'd) Bei der Grenzrachenlehre für Wellen ist die Gutseite das Höchstmass, die Ausschussseite das Mindestmass.',
  ],
});

// =====================================================================
// Karte «iso»: ISO-Toleranzsystem, Toleranzklasse, Tabellenwerte
// =====================================================================

const ANGABEN: [number, string, number][] = [[30, 'H', 7], [40, 'g', 6], [25, 'k', 6], [50, 'H', 8], [30, 'f', 7], [45, 'n', 6]];
const a8 = task<O & { i: number }>({
  id: 'pa8', karte: 'iso', stufe: 1, familie: 'bild', title: 'ISO-Toleranzangabe lesen', src: 'alt k9h',
  gen: () => ({ o: reihen(), i: Math.floor(Math.random() * ANGABEN.length) }),
  draw: (p) => B.isoAngabe(...ANGABEN[p.i]),
  text: (p) => { const [n, b, it] = ANGABEN[p.i]; return `In der Zeichnung steht ⌀${n} ${b}${it}. Die Nummern zeigen die drei Teile der Angabe.`; },
  asks: (p) => {
    const [, b, it] = ANGABEN[p.i];
    const gross = b === b.toUpperCase();
    return [
      wahl('a) Was gibt der Buchstabe (Nr. 2) an?', p.o[0], 'die Lage des Toleranzfelds', [
        ['die Grösse der Toleranz', 'Die Grösse gibt die Zahl an, der Toleranzgrad.'],
        ['die Art der Oberfläche', 'Oberflächen haben eigene Angaben (Ra, Rz).'],
        ['die Art des Werkstoffs', 'Der Werkstoff steht im Schriftfeld, nicht beim Mass.'],
      ]),
      wahl(`b) «${b}» ist ein ${gross ? 'Grossbuchstabe' : 'Kleinbuchstabe'}. Das Mass ist also ein …`, p.o[1], gross ? 'Innenmass, zum Beispiel eine Bohrung' : 'Aussenmass, zum Beispiel eine Welle', [
        [gross ? 'Aussenmass, zum Beispiel eine Welle' : 'Innenmass, zum Beispiel eine Bohrung', 'Grossbuchstaben gelten für Innenmasse, Kleinbuchstaben für Aussenmasse.'],
        ['Abstandsmass, zum Beispiel ein Lochabstand', 'ISO-Toleranzklassen gibt es für Grössenmasse wie Bohrung und Welle.'],
      ]),
      wahl(`c) Was gilt für die Zahl ${it} (Nr. 3)?`, p.o[2], 'grössere Zahl: grössere Toleranz', [
        ['grössere Zahl: kleinere Toleranz', 'Umgekehrt: IT8 ist gröber als IT6.'],
        ['sie gibt die Lage des Felds an', 'Die Lage gibt der Buchstabe an.'],
        ['sie gibt die Rauheit in µm an', 'Die Zahl ist der Toleranzgrad (IT), keine Rauheit.'],
      ]),
    ];
  },
  tipps: () => [
    'Die Angabe hat drei Teile: Nennmass, Buchstabe, Zahl.',
    'Buchstabe = Lage zur Nulllinie. Gross = Bohrung, klein = Welle.',
    'Zahl = Toleranzgrad (IT). Je grösser die Zahl, desto grösser die Toleranz.',
  ],
  loesung: (p) => {
    const [n, b, it] = ANGABEN[p.i];
    return [
      `1 = Nennmass ${n}. 2 = Buchstabe ${b}: Lage des Toleranzfelds (Grundabmass). 3 = Zahl ${it}: Toleranzgrad IT${it}.`,
      `Buchstabe und Zahl zusammen heissen Toleranzklasse (${b}${it}, ISO 286-1). ${b === b.toUpperCase() ? 'Grossbuchstabe: Innenmass.' : 'Kleinbuchstabe: Aussenmass.'}`,
    ];
  },
});

const a9 = task<{ n1: number; h: string; n2: number; w: string; n3: number; k: string }>({
  id: 'pa9', karte: 'iso', stufe: 2, familie: 'rechnen', title: 'Grenzmasse aus der ISO-Tabelle', src: 'alt k9k',
  gen: () => ({
    n1: pick(NENN4), h: pick(['H7', 'H8']),
    n2: pick(NENN4), w: pick(['f7', 'g6', 'h6', 'k6', 'n6']),
    n3: pick(NENN4), k: pick(['H6', 'p6', 'r6', 'f7']),
  }),
  draw: (p) => B.tabelle('Auszug ISO-Tabelle (Abmasse in µm)', [
    ['Mass', 'oberes', 'unteres'],
    ...([[p.n1, p.h], [p.n2, p.w], [p.n3, p.k]] as [number, string][]).map(([n, k]) => { const [u, o] = ISO[band(n)][k]; return [`⌀${n} ${k}`, su(o), su(u)]; }),
  ], [170, 130, 130]),
  text: () => 'Lesen Sie die Abmasse aus dem Tabellenauszug. Nennmassbereiche: über 18 bis 30 mm und über 30 bis 50 mm.',
  asks: (p) => {
    const h = ISO[band(p.n1)][p.h], w = ISO[band(p.n2)][p.w], k = ISO[band(p.n3)][p.k];
    return [mm(`a) Höchstmass von ⌀${p.n1} ${p.h}`, p.n1 + h[1] / 1000), mm(`b) Mindestmass von ⌀${p.n2} ${p.w}`, p.n2 + w[0] / 1000), um(`c) Masstoleranz von ⌀${p.n3} ${p.k}`, k[1] - k[0])];
  },
  fehler: (p) => {
    const w = ISO[band(p.n2)][p.w], k = ISO[band(p.n3)][p.k];
    const f = [{ ask: 1, v: rd(p.n2 + w[1] / 1000), msg: 'Das ist das Höchstmass. Das Mindestmass entsteht mit dem unteren (kleineren) Abmass.' }];
    if (k[0] !== 0) f.push({ ask: 2, v: k[1] + k[0], msg: 'Toleranz = oberes − unteres Abmass. Achte auf das Vorzeichen.' });
    return f;
  },
  tipps: () => [
    'Grenzmass = Nennmass + Abmass. Die Tabelle zeigt µm, also durch 1000.',
    'Mindestmass: das untere Abmass nehmen.',
    'Masstoleranz = oberes − unteres Abmass (in µm bleibt es eine ganze Zahl).',
  ],
  loesung: (p) => {
    const h = ISO[band(p.n1)][p.h], w = ISO[band(p.n2)][p.w], k = ISO[band(p.n3)][p.k];
    return [
      `a) ${p.n1} + ${fmt(h[1] / 1000, 3)} = ${mmT(p.n1 + h[1] / 1000)} mm.`,
      `b) ${p.n2} + (${sg(w[0] / 1000)}) = ${mmT(p.n2 + w[0] / 1000)} mm.`,
      `c) ${su(k[1])} − (${su(k[0])}) = ${k[1] - k[0]} µm.`,
    ];
  },
});

const a10 = task<O & { z: number; n: number }>({
  id: 'pa10', karte: 'iso', stufe: 2, familie: 'waswaere', title: 'Was wäre wenn: anderer Toleranzgrad, anderes Nennmass',
  gen: () => { const z = 1 + Math.floor(Math.random() * 3); return { o: reihen(), z, n: pick([[12, 16], [20, 25, 28], [35, 40, 45], [55, 63, 70], [90, 100]][z]) }; },
  draw: () => B.tabelle('Grundtoleranzen in µm', [['Nennmass (mm)', 'IT6', 'IT7', 'IT8'], ...IT.map((r) => [r[0], String(r[1]), String(r[2]), String(r[3])])], [210, 90, 90, 90]),
  text: (p) => `Eine Bohrung ist mit ⌀${p.n} H7 toleriert. Die Grundtoleranz hängt vom Toleranzgrad und vom Nennmass ab.`,
  asks: (p) => [
    um(`a) Masstoleranz von ⌀${p.n} H7`, IT[p.z][2]),
    um(`b) Was wäre mit ⌀${p.n} H8? Masstoleranz`, IT[p.z][3]),
    wahl('c) Was wäre, wenn die Konstruktion H6 statt H7 verlangt?', p.o[2], 'kleinere Toleranz, teurere Fertigung', [
      ['grössere Toleranz, billigere Fertigung', 'Die kleinere Zahl ist der feinere Toleranzgrad.'],
      ['gleiche Toleranz, andere Lage', 'Die Lage gibt der Buchstabe an. Er bleibt H.'],
      ['kleinere Toleranz, billigere Fertigung', 'Enge Toleranzen brauchen genauere Maschinen und mehr Prüfaufwand. Das kostet mehr.'],
    ]),
    wahl(`d) Was wäre mit dem gleichen Grad IT7 bei ⌀${IT[p.z + 1][0].replace(/.* bis /, '')}?`, p.o[3], 'Die Toleranz wird grösser', [
      ['Die Toleranz bleibt gleich', 'Die Grundtoleranz wächst mit dem Nennmass. Ein grosses Teil kann man nicht gleich eng fertigen.'],
      ['Die Toleranz wird kleiner', 'Sieh in die Tabelle: Die Werte steigen nach unten.'],
    ]),
  ],
  fehler: (p) => [{ ask: 0, v: IT[p.z - 1][2], msg: `Falsche Zeile: ${p.n} mm liegt im Bereich ${IT[p.z][0]}.` }],
  tipps: (p) => [
    'Zuerst die Zeile mit dem Nennmass suchen, dann die Spalte mit dem Toleranzgrad.',
    `${p.n} mm liegt im Bereich ${IT[p.z][0]} mm.`,
    'Kleine Zahl = feine Toleranz. Grosses Nennmass = grössere Toleranz beim gleichen Grad.',
  ],
  loesung: (p) => [
    `a) Zeile ${IT[p.z][0]}, Spalte IT7: ${IT[p.z][2]} µm. b) Spalte IT8: ${IT[p.z][3]} µm.`,
    `c) H6 hat nur ${IT[p.z][1]} µm. Feiner, also teurer. d) Gleicher Grad, grösseres Nennmass: grössere Toleranz (${IT[p.z + 1][2]} µm).`,
  ],
});

// =====================================================================
// Karte «passung»: Spiel, Übermass, Passungsarten, Passungssysteme
// =====================================================================

const a11 = task<O & { n: number; Bo: number; Wo: number; Wu: number }>({
  id: 'pa11', karte: 'passung', stufe: 1, familie: 'rechnen', title: 'Höchstspiel und Mindestspiel', src: 'alt k9b',
  gen: () => { const Wo = -pick([0.02, 0.03, 0.05]); return { o: reihen(), n: pick([20, 25, 32, 40]), Bo: pick([0.03, 0.05, 0.1]), Wo, Wu: rd(Wo - pick([0.04, 0.06, 0.1])) }; },
  draw: (p) => B.bohrungWelle({ n: String(p.n), o: sg(p.Bo, 2), u: '0' }, { n: String(p.n), o: sg(p.Wo, 2), u: sg(p.Wu, 2) }),
  text: (p) => `Eine Bohrung ⌀${p.n} ${sg(p.Bo, 2)}/0 nimmt eine Welle ⌀${p.n} ${sg(p.Wo, 2)}/${sg(p.Wu, 2)} auf. Wie gross sind das Höchstspiel und das Mindestspiel?`,
  asks: (p) => [
    mm('a) Höchstspiel', p.Bo - p.Wu),
    mm('b) Mindestspiel', -p.Wo),
    artFrage('c) Welche Passungsart ist das?', p.o[2], 'Spielpassung'),
  ],
  fehler: (p) => [
    { ask: 0, v: rd(p.Bo - p.Wo), msg: 'Höchstspiel = grösste Bohrung − kleinste Welle. Du hast die grösste Welle genommen.' },
    { ask: 1, v: rd(-p.Wu), msg: 'Mindestspiel = kleinste Bohrung − grösste Welle. Du hast die kleinste Welle genommen.' },
  ],
  tipps: () => [
    'Spiel = Bohrung − Welle.',
    'Höchstspiel: grösste Bohrung und kleinste Welle. Mindestspiel: kleinste Bohrung und grösste Welle.',
    'Sind beide Spiele positiv, ist es eine Spielpassung.',
  ],
  loesung: (p) => [
    `a) Höchstspiel = ${mmT(p.n + p.Bo, 2)} − ${mmT(p.n + p.Wu, 2)} = ${mmT(p.Bo - p.Wu)} mm.`,
    `b) Mindestspiel = ${p.n},00 − ${mmT(p.n + p.Wo, 2)} = ${mmT(-p.Wo)} mm.`,
    'c) Auch im ungünstigsten Fall bleibt Spiel: Spielpassung.',
  ],
});

const a12 = task<O & { n: number }>({
  id: 'pa12', karte: 'passung', stufe: 2, familie: 'rechnen', title: 'Drei Passungen auf einer Einheitsbohrung', src: 'alt k9i',
  gen: () => ({ o: reihen(), n: pick(NENN4) }),
  draw: (p) => { const t = ISO[band(p.n)]; return B.felder([{ n: 'H7', lo: t.H7[0], hi: t.H7[1], art: 'B' }, { n: 'g6', lo: t.g6[0], hi: t.g6[1], art: 'W' }, { n: 'n6', lo: t.n6[0], hi: t.n6[1], art: 'W' }, { n: 'r6', lo: t.r6[0], hi: t.r6[1], art: 'W' }], { titel: `Toleranzfelder bei ⌀${p.n}` }); },
  text: (p) => { const t = ISO[band(p.n)]; return `Einheitsbohrung ⌀${p.n} H7 (0/${su(t.H7[1])} µm). Wellen: g6 (${su(t.g6[1])}/${su(t.g6[0])}), n6 (${su(t.n6[1])}/${su(t.n6[0])}), r6 (${su(t.r6[1])}/${su(t.r6[0])}). Alle Abmasse in µm.`; },
  asks: (p) => {
    const t = ISO[band(p.n)];
    return [
      um('a) H7/g6: Höchstspiel', t.H7[1] - t.g6[0]),
      um('b) H7/g6: Mindestspiel', t.H7[0] - t.g6[1]),
      artFrage('c) H7/n6 ist eine …', p.o[2], 'Übergangspassung'),
      um('d) H7/r6: Mindestübermass P<sub>ÜM</sub> (mit Vorzeichen)', t.H7[1] - t.r6[0]),
      um('e) H7/r6: Höchstübermass P<sub>ÜH</sub> (mit Vorzeichen)', t.H7[0] - t.r6[1]),
    ];
  },
  fehler: (p) => { const t = ISO[band(p.n)]; return [
    { ask: 0, v: t.H7[1] - t.g6[1], msg: 'Höchstspiel = ES − ei: grösste Bohrung minus kleinste Welle. Du hast es genommen.' },
    { ask: 3, v: t.H7[1] - t.r6[1], msg: 'Mindestübermass = Höchstmass Bohrung − Mindestmass Welle = ES − ei. Du hast es genommen.' },
    { ask: 3, v: t.r6[0] - t.H7[1], msg: 'Der Betrag stimmt. Nach Buch ist Übermass eine negative Differenz (Bohrung − Welle). Schreibe das Minus dazu.' },
    { ask: 4, v: t.r6[1] - t.H7[0], msg: 'Der Betrag stimmt. Nach Buch ist Übermass eine negative Differenz (Bohrung − Welle). Schreibe das Minus dazu.' },
  ]; },
  tipps: () => [
    'Immer Bohrung − Welle rechnen. Positiv = Spiel, negativ = Übermass.',
    'Höchstspiel = ES − ei. Mindestspiel = EI − es. Mindestübermass = ES − ei. Höchstübermass = EI − es.',
    'Überdecken sich die Felder, ist es eine Übergangspassung.',
  ],
  loesung: (p) => { const t = ISO[band(p.n)]; return [
    `a) ${t.H7[1]} − (${su(t.g6[0])}) = ${t.H7[1] - t.g6[0]} µm. b) 0 − (${su(t.g6[1])}) = ${-t.g6[1]} µm.`,
    `c) H7/n6: Höchstspiel ${t.H7[1] - t.n6[0]} µm, Höchstübermass −${t.n6[1]} µm: Übergangspassung.`,
    `d) P<sub>ÜM</sub> = ES − ei = ${t.H7[1]} − ${t.r6[0]} = ${t.H7[1] - t.r6[0]} µm. e) P<sub>ÜH</sub> = EI − es = 0 − ${t.r6[1]} = −${t.r6[1]} µm. Immer Übermass: Übermasspassung.`,
  ]; },
});

const a13 = task<O>({
  id: 'pa13', karte: 'passung', stufe: 2, familie: 'begruenden', title: 'Welche Passung wofür?', src: 'alt k9j',
  gen: () => ({ o: reihen() }),
  draw: () => B.lagerstelle(),
  text: () => 'Eine Bronzebuchse sitzt im Gehäuse. Darin dreht sich eine Welle. Wählen Sie die passenden Passungen.',
  asks: (p) => [
    wahl('a) Fügestelle 1: Die Buchse soll fest im Gehäuse sitzen und sich nie drehen.', p.o[0], 'H7/r6, Übermasspassung', [
      ['H8/f7, Spielpassung', 'Mit Spiel würde die Buchse im Gehäuse mitdrehen.'],
      ['H7/k6, Übergangspassung', 'Eine Übergangspassung kann Spiel haben. Ohne zusätzliche Sicherung ist das zu unsicher.'],
      ['H7/h6, Spielpassung', 'Diese Passung hat ein Mindestspiel von 0. Sie hält nichts fest.'],
    ]),
    wahl('b) Fügestelle 2: Die Welle soll sich in der Buchse leicht drehen (Gleitlager).', p.o[1], 'H8/f7, Spielpassung', [
      ['H7/r6, Übermasspassung', 'Mit Übermass klemmt die Welle. Sie kann sich nicht drehen.'],
      ['H7/n6, Übergangspassung', 'Bei Übermass würde die Welle klemmen.'],
      ['H7/p6, Übermasspassung', 'Mit Übermass klemmt die Welle. Sie kann sich nicht drehen.'],
    ]),
    wahl('c) Ein Zahnrad mit Passfeder soll genau sitzen und mit leichten Hammerschlägen montierbar sein.', p.o[2], 'H7/k6, Übergangspassung', [
      ['H8/f7, Spielpassung', 'Zu viel Spiel: Das Rad würde wackeln.'],
      ['H7/r6, Übermasspassung', 'Dafür braucht es eine Presse oder Erwärmen, keine leichten Schläge.'],
      ['D10/h9, Spielpassung', 'Das ist eine grobe Spielpassung, viel zu locker.'],
    ]),
    wahl('d) Was heisst «Einheitswelle»?', p.o[3], 'Alle Wellen h, die Bohrungen passt man an', [
      ['Alle Bohrungen H, die Wellen passt man an', 'Das ist die Einheitsbohrung.'],
      ['Welle und Bohrung haben das gleiche Feld', 'Dann gäbe es nur eine einzige Passung.'],
      ['Alle Wellen haben das gleiche Nennmass', 'Das Nennmass ist frei. Gleich ist die Lage h.'],
    ]),
  ],
  tipps: () => [
    'Drehen soll es: Spiel. Fest sitzen soll es: Übermass. Genau, aber lösbar: Übergang.',
    'f und g geben Spiel, k und n meist Übergang, p, r und s Übermass (mit H7).',
    'Einheitsbohrung: immer H. Einheitswelle: immer h. Sinnvoll bei gekauften, blanken Wellen.',
  ],
  loesung: () => [
    'a) H7/r6: Übermasspassung, die Buchse sitzt fest. b) H8/f7: Spielpassung, die Welle dreht leicht.',
    'c) H7/k6: Übergangspassung, genauer Sitz, montierbar mit leichten Schlägen. d) Einheitswelle: Welle h, Bohrung angepasst (z. B. D10/h9).',
  ],
});

const a14 = task<{ n: number; TB: number; Smin: number; TW: number }>({
  id: 'pa14', karte: 'passung', stufe: 3, familie: 'umgekehrt', title: 'Umgekehrt: Welle für ein gewünschtes Spiel', src: 'alt k9l',
  gen: () => ({ n: pick([30, 40, 50, 60]), TB: pick([0.03, 0.04, 0.05]), Smin: pick([0.02, 0.05, 0.08]), TW: pick([0.03, 0.04, 0.06]) }),
  draw: (p) => B.bohrungWelle({ n: String(p.n), o: sg(p.TB, 2), u: '0' }, { n: String(p.n), o: '?', u: '?' }, 'Welle gesucht'),
  text: (p) => `Eine Passung ⌀${p.n} soll mindestens ${mmT(p.Smin, 2)} mm und höchstens ${mmT(p.Smin + p.TB + p.TW, 2)} mm Spiel haben. Die Bohrung ist ⌀${p.n} ${sg(p.TB, 2)}/0. Welche Abmasse braucht die Welle?`,
  asks: (p) => [
    mm('a) Oberes Abmass der Welle (mit Vorzeichen)', -p.Smin, 2),
    mm('b) Unteres Abmass der Welle (mit Vorzeichen)', p.TB - (p.Smin + p.TB + p.TW), 2),
    mm('c) Masstoleranz der Welle', p.TW, 2),
  ],
  fehler: (p) => [{ ask: 1, v: rd(-(p.Smin + p.TB + p.TW), 2), msg: 'Höchstspiel = grösste Bohrung − kleinste Welle. Die grösste Bohrung ist nicht das Nennmass, sie hat noch das obere Abmass.' }],
  tipps: () => [
    'Mindestspiel = kleinste Bohrung − grösste Welle. Höchstspiel = grösste Bohrung − kleinste Welle.',
    'Grösste Welle = kleinste Bohrung − Mindestspiel.',
    'Kleinste Welle = grösste Bohrung − Höchstspiel. Dann die Abmasse = Grenzmass − Nennmass.',
  ],
  loesung: (p) => {
    const Smax = p.Smin + p.TB + p.TW, gw = p.n - p.Smin, kw = p.n + p.TB - Smax;
    return [
      `a) Grösste Welle = ${p.n},00 − ${mmT(p.Smin, 2)} = ${mmT(gw, 2)} mm, also es = ${sg(-p.Smin, 2)} mm.`,
      `b) Kleinste Welle = ${mmT(p.n + p.TB, 2)} − ${mmT(Smax, 2)} = ${mmT(kw, 2)} mm, also ei = ${sg(kw - p.n, 2)} mm.`,
      `c) Toleranz = ${mmT(gw, 2)} − ${mmT(kw, 2)} = ${mmT(p.TW, 2)} mm. Probe: Toleranz Bohrung + Toleranz Welle = Höchstspiel − Mindestspiel.`,
    ];
  },
});

type Lage = { lo: number; hi: number; art: Art };
function welleLage(T: number, art: Art): Lage {
  const tw = pick([10, 13, 16]);
  if (art === 'Spielpassung') { const hi = -pick([5, 9, 15]); return { lo: hi - tw, hi, art }; }
  if (art === 'Übermasspassung') { const lo = T + pick([4, 8, 12]); return { lo, hi: lo + tw, art }; }
  const lo = pick([2, 4, 6]); return { lo, hi: Math.max(lo + tw, T + 4), art };
}
const a15 = task<O & { T: number; w: Lage[] }>({
  id: 'pa15', karte: 'passung', stufe: 1, familie: 'schaetzen', title: 'Auf einen Blick: Welche Passungsart?',
  gen: () => {
    const T = pick([18, 21, 25]);
    const arten = mische(3).slice(0, 2).map((i) => PASSART[i]);
    return { o: reihen(), T, w: arten.map((a) => welleLage(T, a)) };
  },
  draw: (p) => B.felder([{ n: 'Bohrung', lo: 0, hi: p.T, art: 'B' }, { n: 'Welle 1', ...p.w[0], art: 'W' }, { n: 'Welle 2', ...p.w[1], art: 'W' }], { zahlen: false, titel: 'Toleranzfelder ohne Zahlen' }),
  text: () => 'Ohne Rechnen, nur mit dem Blick auf die Felder: Welche Passung ergibt jede Welle mit der Bohrung?',
  asks: (p) => [artFrage('a) Bohrung mit Welle 1', p.o[0], p.w[0].art), artFrage('b) Bohrung mit Welle 2', p.o[1], p.w[1].art)],
  tipps: () => [
    'Vergleiche die Lage der Wellenfelder mit dem Bohrungsfeld.',
    'Welle ganz unter der Bohrung: Spiel. Welle ganz darüber: Übermass.',
    'Überdecken sich die Felder teilweise: Übergangspassung.',
  ],
  loesung: (p) => p.w.map((w, i) => `Welle ${i + 1}: ${ART_WHY[w.art]}`),
});

const a16 = task<O & { n: number; bo: string; we: string }>({
  id: 'pa16', karte: 'passung', stufe: 2, familie: 'fehler', title: 'Fehler finden: Spiel falsch gepaart',
  gen: () => ({ o: reihen(), n: pick(NENN4), bo: pick(['H7', 'H8']), we: pick(['f7', 'g6']) }),
  draw: (p) => { const t = ISO[band(p.n)], b = t[p.bo], w = t[p.we]; return B.felder([{ n: p.bo, lo: b[0], hi: b[1], art: 'B' }, { n: p.we, lo: w[0], hi: w[1], art: 'W' }], { titel: `⌀${p.n} ${p.bo}/${p.we}` }); },
  text: (p) => {
    const t = ISO[band(p.n)], b = t[p.bo], w = t[p.we];
    return `Ein Kollege rechnet ⌀${p.n} ${p.bo}/${p.we}: «Höchstspiel = ES − es = ${b[1]} − (${su(w[1])}) = ${b[1] - w[1]} µm. Mindestspiel = EI − ei = 0 − (${su(w[0])}) = ${-w[0]} µm.»`;
  },
  asks: (p) => {
    const t = ISO[band(p.n)], b = t[p.bo], w = t[p.we];
    return [
      wahl('a) Was hat er falsch gemacht?', p.o[0], 'Er hat die Grenzmasse falsch gepaart', [
        ['Er hat das Vorzeichen vergessen', 'Die Vorzeichen setzt er richtig ein. Er nimmt aber die falschen Grenzen.'],
        ['Er hätte in mm rechnen müssen', 'µm sind korrekt. Die Paarung der Grenzen ist falsch.'],
        ['Er hat Bohrung und Welle vertauscht', 'Er rechnet Bohrung minus Welle, das stimmt. Nur die Grenzen passen nicht.'],
      ]),
      um('b) Richtiges Höchstspiel', b[1] - w[0]),
      um('c) Richtiges Mindestspiel', b[0] - w[1]),
    ];
  },
  fehler: (p) => { const t = ISO[band(p.n)], b = t[p.bo], w = t[p.we]; return [
    { ask: 1, v: b[1] - w[1], msg: 'Das ist der Wert des Kollegen. Höchstspiel: grösste Bohrung (ES) und kleinste Welle (ei).' },
    { ask: 2, v: b[0] - w[0], msg: 'Das ist der Wert des Kollegen. Mindestspiel: kleinste Bohrung (EI) und grösste Welle (es).' },
  ]; },
  tipps: () => [
    'Höchstspiel entsteht, wenn die Bohrung am grössten und die Welle am kleinsten ist.',
    'Höchstspiel = ES − ei. Mindestspiel = EI − es.',
    'Probe: Höchstspiel − Mindestspiel = Toleranz Bohrung + Toleranz Welle.',
  ],
  loesung: (p) => {
    const t = ISO[band(p.n)], b = t[p.bo], w = t[p.we];
    return [
      'a) Er paart die Grenzen falsch.',
      `b) Höchstspiel = ES − ei = ${b[1]} − (${su(w[0])}) = ${b[1] - w[0]} µm. c) Mindestspiel = EI − es = 0 − (${su(w[1])}) = ${b[0] - w[1]} µm.`,
      `Probe: ${b[1] - w[0]} − ${b[0] - w[1]} = ${b[1] - w[0] - (b[0] - w[1])} µm = ${b[1] - b[0]} + ${w[1] - w[0]} µm.`,
    ];
  },
});

const a17 = task<O & { n: number; we: 'g6' | 'k6' | 'f7' }>({
  id: 'pa17', karte: 'passung', stufe: 3, familie: 'kette', title: 'Kette: von der Tabelle bis zur Passungsart',
  gen: () => ({ o: reihen(), n: pick(NENN4), we: pick(['g6', 'k6', 'f7'] as const) }),
  draw: (p) => {
    const t = ISO[band(p.n)];
    const rows = (['H7', 'f7', 'g6', 'h6', 'k6', 'n6'] as const).map((k) => [k, su(t[k][1]), su(t[k][0])]);
    return B.tabelle(`Auszug Abmasse in µm, Bereich ${band(p.n).replace('-', ' bis ')} mm`, [['Klasse', 'oberes', 'unteres'], ...rows], [140, 130, 130]);
  },
  text: (p) => `Eine Riemenscheibe sitzt auf einer Welle: ⌀${p.n} H7/${p.we}. Lesen Sie die Abmasse aus der Tabelle und rechnen Sie Schritt für Schritt.`,
  asks: (p) => {
    const t = ISO[band(p.n)], b = t.H7, w = t[p.we];
    return [
      mm('a) Höchstmass der Bohrung', p.n + b[1] / 1000),
      mm('b) Mindestmass der Welle', p.n + w[0] / 1000),
      um('c) Höchstspiel', b[1] - w[0]),
      artFrage('d) Welche Passungsart ist das?', p.o[3], artVon(b[0] - w[1], b[1] - w[0])),
    ];
  },
  fehler: (p) => { const t = ISO[band(p.n)], w = t[p.we]; return [{ ask: 1, v: rd(p.n + w[1] / 1000), msg: 'Das ist das Höchstmass der Welle. Mindestmass = Nennmass + unteres Abmass.' }]; },
  tipps: () => [
    'Zuerst die Zeilen H7 und die Welle suchen.',
    'Grenzmass = Nennmass + Abmass : 1000. Höchstspiel = ES − ei.',
    'EI − es rechnen. Positiv: Mindestspiel (Spielpassung). Negativ: Das ist das Höchstübermass, es gibt auch Übermass (Übergangspassung).',
  ],
  loesung: (p) => {
    const t = ISO[band(p.n)], b = t.H7, w = t[p.we], smin = b[0] - w[1];
    return [
      `a) ${p.n} + ${fmt(b[1] / 1000, 3)} = ${mmT(p.n + b[1] / 1000)} mm. b) ${p.n} + (${sg(w[0] / 1000)}) = ${mmT(p.n + w[0] / 1000)} mm.`,
      `c) Höchstspiel = ${b[1]} − (${su(w[0])}) = ${b[1] - w[0]} µm.`,
      `d) EI − es = 0 − (${su(w[1])}) = ${smin} µm. ${smin >= 0 ? 'Mindestspiel positiv, immer Spiel: Spielpassung.' : `Negativ: Höchstübermass P<sub>ÜH</sub> = ${smin} µm. Spiel oder Übermass möglich: Übergangspassung.`}`,
    ];
  },
});

// =====================================================================
// Karte «ketten»: Allgemeintoleranzen und Massketten
// =====================================================================

const MASSE = [4, 5, 10, 15, 22, 25, 40, 50, 75, 90, 110, 150, 200, 250, 350, 500, 700];
const a18 = task<O & { l1: number; k1: 'f' | 'm' | 'c'; l2: number; k2: 'f' | 'm' | 'c' }>({
  id: 'pa18', karte: 'ketten', stufe: 1, familie: 'rechnen', title: 'Allgemeintoleranz aus der Tabelle',
  gen: () => {
    const ks = mische(3).map((i) => (['f', 'm', 'c'] as const)[i]);
    return { o: reihen(), l1: pick(MASSE), k1: ks[0], l2: pick(MASSE.filter((m) => m > 6)), k2: ks[1] };
  },
  draw: () => B.tabelle('Grenzabmasse ± in mm (Allgemeintoleranz)', [
    ['Nennmass (mm)', 'f', 'm', 'c'],
    ...AT_BER.map(([a, b], i) => [`über ${fmt(a)} bis ${b}`, fmt(AT.f[i]), fmt(AT.m[i]), fmt(AT.c[i])]),
  ], [200, 90, 90, 90]),
  text: (p) => `In der Zeichnung steht «Allgemeintoleranz ISO 2768-${p.k1}» bzw. «-${p.k2}». Die Masse ${p.l1} und ${p.l2} haben keine eigene Toleranz.`,
  asks: (p) => [
    mm(`a) Klasse ${p.k1}: Grenzabmass (±) für ${p.l1}`, at(p.l1, p.k1), 2),
    mm(`b) Klasse ${p.k2}: Mindestmass für ${p.l2}`, p.l2 - at(p.l2, p.k2), 2),
    wahl('c) Welche Klasse ist die feinste?', p.o[2], 'f (fein)', [['m (mittel)', 'f hat die kleinsten Grenzabmasse.'], ['c (grob)', 'c ist grob, f ist fein.'], ['v (sehr grob)', 'v ist die gröbste Klasse.']]),
  ],
  fehler: (p) => {
    const f = [];
    const i = atIdx(p.l1);
    const nb = AT[p.k1][i + 1] ?? AT[p.k1][i - 1];
    if (nb !== at(p.l1, p.k1)) f.push({ ask: 0, v: nb, msg: `Falsche Zeile: ${p.l1} liegt im Bereich ${berText(p.l1)}.` });
    f.push({ ask: 1, v: rd(p.l2 + at(p.l2, p.k2), 2), msg: 'Das ist das Höchstmass. Für das Mindestmass das Grenzabmass abziehen.' });
    return f;
  },
  tipps: (p) => [
    'Zeile nach dem Nennmass, Spalte nach der Klasse.',
    `${p.l1} liegt im Bereich ${berText(p.l1)}, ${p.l2} im Bereich ${berText(p.l2)}.`,
    'Mindestmass = Nennmass − Grenzabmass.',
  ],
  loesung: (p) => [
    `a) ${p.l1} (${berText(p.l1)}), Klasse ${p.k1}: ±${fmt(at(p.l1, p.k1))} mm.`,
    `b) ${p.l2} (${berText(p.l2)}), Klasse ${p.k2}: ±${fmt(at(p.l2, p.k2))} mm. Mindestmass = ${p.l2} − ${fmt(at(p.l2, p.k2))} = ${fmt(p.l2 - at(p.l2, p.k2), 2)} mm.`,
    'c) f = fein, m = mittel, c = grob, v = sehr grob (ISO 2768-1).',
  ],
});

const a19 = task<O & { t: number[] }>({
  id: 'pa19', karte: 'ketten', stufe: 2, familie: 'rechnen', title: 'Kettenmass oder Gesamtmass?', src: 'alt k9e',
  gen: () => { const t = mische(5).slice(0, 3).map((i) => [12, 18, 25, 40, 45][i]); return { o: reihen(), t }; },
  draw: (p) => B.absatzWelle(p.t, String(p.t.reduce((a, b) => a + b, 0))),
  text: (p) => `Allgemeintoleranz ISO 2768-m (über 6 bis 30: ±0,2; über 30 bis 120: ±0,3). Eine Welle hat die Absätze ${p.t.join(', ')} mm. Das Gesamtmass ist ${p.t.reduce((a, b) => a + b, 0)} mm.`,
  asks: (p) => {
    const L = p.t.reduce((a, b) => a + b, 0), T = p.t.reduce((a, l) => a + at(l, 'm'), 0);
    return [
      mm(`a) Höchstmass der Summe ${p.t.join(' + ')}`, L + T, 2),
      mm('b) Mindestmass der Summe', L - T, 2),
      mm(`c) Toleranz des direkt bemassten Gesamtmasses ${L}`, 2 * at(L, 'm'), 2),
      wahl('d) Was folgt daraus?', p.o[3], 'Wichtige Masse direkt bemassen', [
        ['Kettenbemassung ist genauer', 'Die Kette summiert die Toleranzen. Sie ist ungenauer.'],
        ['Beides ist gleich genau', 'Vergleiche: Kette und direktes Mass haben verschiedene Toleranzen.'],
        ['Nur das Gesamtmass bemassen', 'Die Absätze braucht man auch. Wichtig ist, welches Mass direkt steht.'],
      ]),
    ];
  },
  fehler: (p) => { const L = p.t.reduce((a, b) => a + b, 0); return [{ ask: 2, v: at(L, 'm'), msg: `Das ist das Grenzabmass ±${fmt(at(L, 'm'))}. Die Toleranz umfasst beide Seiten.` }]; },
  tipps: () => [
    'Jedes Kettenmass hat seine eigene Allgemeintoleranz.',
    'Höchstmass der Kette: alle Masse an ihrer oberen Grenze addieren.',
    'Das direkt bemasste Gesamtmass hat nur seine eigene Toleranz (2 · Grenzabmass).',
  ],
  loesung: (p) => {
    const L = p.t.reduce((a, b) => a + b, 0), T = p.t.reduce((a, l) => a + at(l, 'm'), 0);
    return [
      `a) ${p.t.map((l) => fmt(l + at(l, 'm'), 1)).join(' + ')} = ${fmt(L + T, 2)} mm. b) ${p.t.map((l) => fmt(l - at(l, 'm'), 1)).join(' + ')} = ${fmt(L - T, 2)} mm.`,
      `c) ${L} direkt: ±${fmt(at(L, 'm'))}, Toleranz ${fmt(2 * at(L, 'm'))} mm. Die Kette hat ${fmt(2 * T)} mm.`,
      'd) Die Kette summiert die Toleranzen. Funktionswichtige Masse direkt bemassen.',
    ];
  },
});

const a20 = task<O & { n: number; a: number }>({
  id: 'pa20', karte: 'ketten', stufe: 2, familie: 'waswaere', title: 'Was wäre wenn: Lochreihe als Kette', src: 'alt k9f',
  gen: () => { const a = pick([40, 50, 60]); return { o: reihen(), a, n: pick([10, 12, 14, 16].filter((n) => n * a > 400 && n * a <= 1000)) }; },
  draw: (p) => teilung(p.n, `${p.n} × ${p.a} (= ${p.n * p.a})`),
  text: (p) => `Allgemeintoleranz ISO 2768-c (über 30 bis 120: ±0,8; über 400 bis 1000: ±2). Eine Lochreihe hat ${p.n} Abstände à ${p.a} mm, total ${p.n * p.a} mm.`,
  asks: (p) => [
    mm(`a) Was wäre bei Kettenbemassung: Toleranz der Länge ${p.n * p.a}`, p.n * 2 * at(p.a, 'c'), 1),
    mm(`b) Toleranz, wenn ${p.n * p.a} direkt bemasst ist`, 2 * at(p.n * p.a, 'c'), 1),
    wahl('c) Welche Bemassung wählen Sie für die Lochreihe mit Gegenstück?', p.o[2], 'Parallelbemassung ab einer Bezugskante', [
      ['Kettenbemassung von Loch zu Loch', 'Die Toleranzen summieren sich über alle Abstände.'],
      ['Kettenbemassung mit Hilfsmass', 'Ein Hilfsmass ist nicht toleriert. Es ändert nichts an der Summe.'],
      ['Nur das Gesamtmass ohne Teilung', 'Dann sind die Lochorte nicht bestimmt.'],
    ]),
  ],
  fehler: (p) => [{ ask: 0, v: p.n * at(p.a, 'c'), msg: `Das ist das Grenzabmass. Die Toleranz umfasst beide Seiten: 2 · ${p.n} · ${fmt(at(p.a, 'c'))}.` }],
  tipps: (p) => [
    'In der Kette hat jeder Abstand ±' + fmt(at(p.a, 'c')) + ' mm.',
    `Ungünstigster Fall: alle ${p.n} Abstände gleichzeitig an der oberen Grenze.`,
    'Toleranz = 2 · Grenzabmass. Kette: 2 · n · Grenzabmass.',
  ],
  loesung: (p) => [
    `a) ±${p.n} · ${fmt(at(p.a, 'c'))} = ±${fmt(p.n * at(p.a, 'c'))}, Toleranz ${fmt(2 * p.n * at(p.a, 'c'))} mm.`,
    `b) ${p.n * p.a} direkt: ±${fmt(at(p.n * p.a, 'c'))}, Toleranz ${fmt(2 * at(p.n * p.a, 'c'))} mm.`,
    'c) Parallelbemassung ab einer Kante: Jedes Loch hat nur seine eigene Toleranz.',
  ],
});

const a21 = task<{ L: number; tL: number; a: number; ta: number }>({
  id: 'pa21', karte: 'ketten', stufe: 2, familie: 'rechnen', title: 'Masskette: In welchem Bereich liegt x?', src: 'alt k9g',
  gen: () => ({ L: pick([100, 120, 150]), tL: pick([0.1, 0.2]), a: pick([35, 45, 50]), ta: pick([0.1, 0.2, 0.3]) }),
  draw: (p) => B.masskette(`${p.a} ${sg(p.ta, 1)}/0`, 'x = ?', `${p.L} ±${fmt(p.tL, 1)}`),
  text: (p) => `Ein Bauteil ist ${p.L} ±${fmt(p.tL, 1)} lang. Der Absatz links ist ${p.a} ${sg(p.ta, 1)}/0. x ist der Rest (nicht bemasst).`,
  asks: (p) => [
    mm('a) Mindestmass von x', p.L - p.tL - (p.a + p.ta), 2),
    mm('b) Höchstmass von x', p.L + p.tL - p.a, 2),
    mm('c) Toleranz von x', 2 * p.tL + p.ta, 2),
  ],
  fehler: (p) => [
    { ask: 0, v: rd(p.L - p.tL - p.a, 2), msg: 'Für das kleinste x: kleinste Länge minus grösster Absatz.' },
    { ask: 2, v: rd(Math.abs(2 * p.tL - p.ta), 2), msg: 'In einer Masskette addieren sich die Toleranzen immer. Nie abziehen.' },
  ],
  tipps: () => [
    'x = Gesamtlänge − Absatz.',
    'Kleinstes x: kleinste Gesamtlänge und grösster Absatz. Grösstes x: grösste Länge und kleinster Absatz.',
    'Toleranz des Schlussmasses = Summe aller Einzeltoleranzen.',
  ],
  loesung: (p) => [
    `a) ${fmt(p.L - p.tL, 1)} − ${fmt(p.a + p.ta, 1)} = ${fmt(p.L - p.tL - p.a - p.ta, 2)} mm.`,
    `b) ${fmt(p.L + p.tL, 1)} − ${p.a} = ${fmt(p.L + p.tL - p.a, 2)} mm.`,
    `c) ${fmt(p.L + p.tL - p.a, 2)} − ${fmt(p.L - p.tL - p.a - p.ta, 2)} = ${fmt(2 * p.tL + p.ta, 2)} mm = ${fmt(2 * p.tL, 1)} + ${fmt(p.ta, 1)}.`,
  ],
});

// =====================================================================
// Abgleich Buchpaket P12 (NA S. 95–125, FK S. 47–54, TB S. 81–82): neue Aufgaben pa23–pa32.
// Begriffe und Formelzeichen wie im Buch: Höchstspiel P_SH, Mindestspiel P_SM, Höchstübermass P_ÜH,
// Mindestübermass P_ÜM (Übermass als negative Differenz Bohrung − Welle), Passtoleranz, IT = k · i.
// =====================================================================

/** Formelzeichen mit Index als HTML (Ü wird vom Tiefsteller nicht erkannt). */
const Z = (b: string, i: string) => `${b}<sub>${i}</sub>`;
const PSH = Z('P', 'SH'), PSM = Z('P', 'SM'), PUH = Z('P', 'ÜH'), PUM = Z('P', 'ÜM');
const GoB = Z('G', 'oB'), GuB = Z('G', 'uB'), GoW = Z('G', 'oW'), GuW = Z('G', 'uW');
/** Zahlenantwort in µm mit Vorzeichen (Übermass nach Buch negativ). */
const umS = (k: string, v: number): NumAsk => ({ ...um(k, v), neg: true });
const VORZ = 'Der Betrag stimmt. Nach Buch ist Übermass eine negative Differenz (Bohrung − Welle). Schreibe das Minus dazu.';

// Weitere Abmasse in µm (ISO 286-2), [unteres, oberes]
const ISO2: Record<'18-30' | '30-50' | '50-80', Record<string, Paar>> = {
  '18-30': { H7: [0, 21], m6: [8, 21] },
  '30-50': { H7: [0, 25], m6: [9, 25], K7: [-18, 7], M7: [-25, 0], N7: [-33, -8] },
  '50-80': { H7: [0, 30], K7: [-21, 9], M7: [-30, 0], N7: [-39, -9] },
};
const ber3 = (n: number) => (n <= 30 ? '18-30' : n <= 50 ? '30-50' : '50-80') as '18-30' | '30-50' | '50-80';
const tab = (n: number, k: string): Paar => {
  const b = ber3(n);
  const w = (b !== '50-80' && ISO[b][k]) || ISO2[b][k];
  if (!w) throw new Error(`Kein Tabellenwert für ${n} ${k}`);
  return w;
};

const a23 = task<O & { n: number; es: number; T: number }>({
  id: 'pa23', karte: 'begriffe', stufe: 1, familie: 'rechnen', title: 'Formelzeichen wie im Buch: G_o, G_u, T', src: 'FK S. 47–48',
  gen: () => ({ o: reihen(), n: pick([40, 50, 63, 80, 100]), es: -pick([20, 30, 40]), T: pick([20, 30, 40]) }),
  draw: (p) => B.bohrungWelle(null, { n: String(p.n), o: sg(p.es / 1000, 2), u: sg((p.es - p.T) / 1000, 2) }, 'Welle mit Grenzabmassen'),
  text: (p) => `geg.: Welle, Nennmass N = ${p.n} mm, es = ${su(p.es)} µm, ei = ${su(p.es - p.T)} µm.<br>ges.: Höchstmass ${GoW}, Mindestmass ${GuW}, Toleranz ${Z('T', 'W')}.`,
  asks: (p) => [
    mm(`a) Höchstmass ${GoW}`, p.n + p.es / 1000, 2),
    mm(`b) Mindestmass ${GuW}`, p.n + (p.es - p.T) / 1000, 2),
    mm(`c) Toleranz ${Z('T', 'W')}`, p.T / 1000, 2),
    wahl(`d) Was bedeutet ${GuB}?`, p.o[3], 'Mindestmass der Bohrung', [
      ['Höchstmass der Bohrung', 'o = oben (Höchstmass), u = unten (Mindestmass).'],
      ['Mindestmass der Welle', 'B steht für Bohrung, W für Welle.'],
      ['unteres Abmass der Bohrung', 'Das untere Abmass der Bohrung heisst EI. G steht für ein Grenzmass.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 1, v: rd(p.n - (p.es - p.T) / 1000, 2), msg: `Das untere Abmass ist negativ: ${p.n} + (${sg((p.es - p.T) / 1000, 2)}).` },
    { ask: 2, v: rd(-(2 * p.es - p.T) / 1000, 2), msg: 'T = es − ei. Minus mal minus gibt plus: Die Abmasse nicht addieren.' },
  ],
  tipps: () => [
    'G = Grenzmass, o = oben (Höchstmass), u = unten (Mindestmass). Index B = Bohrung, W = Welle.',
    `${GoW} = N + es. ${GuW} = N + ei. 1 µm = 0,001 mm.`,
    `${Z('T', 'W')} = es − ei = ${GoW} − ${GuW}.`,
  ],
  loesung: (p) => [
    `a) ${GoW} = N + es = ${p.n} mm + (${sg(p.es / 1000, 2)} mm) = ${mmT(p.n + p.es / 1000, 2)} mm.`,
    `b) ${GuW} = N + ei = ${p.n} mm + (${sg((p.es - p.T) / 1000, 2)} mm) = ${mmT(p.n + (p.es - p.T) / 1000, 2)} mm.`,
    `c) ${Z('T', 'W')} = es − ei = ${sg(p.es / 1000, 2)} − (${sg((p.es - p.T) / 1000, 2)}) = ${mmT(p.T / 1000, 2)} mm. d) ${GuB} = Mindestmass der Bohrung.`,
  ],
});

const a24 = task<{ n: number; we: 'k6' | 'm6' | 'n6' }>({
  id: 'pa24', karte: 'passung', stufe: 2, familie: 'rechnen', title: 'Übergangspassung: Höchstspiel und Höchstübermass', src: 'FK S. 52',
  gen: () => {
    const we = pick(['k6', 'm6', 'n6'] as const);
    return { we, n: pick(we === 'm6' ? [20, 25, 28, 30, 35, 40] : NENN) };
  },
  draw: (p) => { const b = tab(p.n, 'H7'), w = tab(p.n, p.we); return B.felder([{ n: 'H7', lo: b[0], hi: b[1], art: 'B' }, { n: p.we, lo: w[0], hi: w[1], art: 'W' }], { titel: `Passung ⌀${p.n} H7/${p.we}` }); },
  text: (p) => { const b = tab(p.n, 'H7'), w = tab(p.n, p.we); return `geg.: Passung ⌀${p.n} H7/${p.we}. Bohrung ES = ${su(b[1])} µm, EI = 0. Welle es = ${su(w[1])} µm, ei = ${su(w[0])} µm.<br>ges.: Grenzmasse, Höchstspiel ${PSH} und Höchstübermass ${PUH}.`; },
  asks: (p) => {
    const b = tab(p.n, 'H7'), w = tab(p.n, p.we);
    return [
      mm(`a) Höchstmass Bohrung ${GoB}`, p.n + b[1] / 1000),
      mm(`b) Höchstmass Welle ${GoW}`, p.n + w[1] / 1000),
      mm(`c) Mindestmass Welle ${GuW}`, p.n + w[0] / 1000),
      um(`d) Höchstspiel ${PSH}`, b[1] - w[0]),
      umS(`e) Höchstübermass ${PUH} (mit Vorzeichen)`, b[0] - w[1]),
    ];
  },
  fehler: (p) => {
    const b = tab(p.n, 'H7'), w = tab(p.n, p.we);
    return [
      { ask: 3, v: b[1] - w[1], msg: `${PSH} = ${GoB} − ${GuW}: grösste Bohrung minus kleinste Welle. Du hast die grösste Welle genommen.` },
      { ask: 4, v: w[1] - b[0], msg: VORZ },
    ];
  },
  tipps: () => [
    'Grenzmass = Nennmass + Abmass. µm durch 1000 gibt mm.',
    `${PSH} = ${GoB} − ${GuW}. ${PUH} = ${GuB} − ${GoW}.`,
    'Immer Bohrung minus Welle. Positiv = Spiel, negativ = Übermass.',
  ],
  loesung: (p) => {
    const b = tab(p.n, 'H7'), w = tab(p.n, p.we);
    return [
      `a) ${GoB} = ${p.n} + ${fmt(b[1] / 1000, 3)} = ${mmT(p.n + b[1] / 1000)} mm. ${GuB} = ${p.n},000 mm.`,
      `b) ${GoW} = ${mmT(p.n + w[1] / 1000)} mm. c) ${GuW} = ${mmT(p.n + w[0] / 1000)} mm.`,
      `d) ${PSH} = ${mmT(p.n + b[1] / 1000)} − ${mmT(p.n + w[0] / 1000)} = ${fmt((b[1] - w[0]) / 1000, 3)} mm = ${b[1] - w[0]} µm.`,
      `e) ${PUH} = ${p.n},000 − ${mmT(p.n + w[1] / 1000)} = −${fmt(w[1] / 1000, 3)} mm = ${b[0] - w[1]} µm. Spiel und Übermass möglich: Übergangspassung.`,
    ];
  },
});

const PT_WELLEN = ['f7', 'g6', 'k6', 'n6', 'r6'] as const;
const a25 = task<O & { n: number; we: (typeof PT_WELLEN)[number] }>({
  id: 'pa25', karte: 'passung', stufe: 2, familie: 'rechnen', title: 'Passtoleranz: Wie stark schwankt die Passung?', src: 'NA S. 100',
  gen: () => ({ o: reihen(), n: pick(NENN), we: pick([...PT_WELLEN]) }),
  draw: (p) => { const b = tab(p.n, 'H7'), w = tab(p.n, p.we); return B.felder([{ n: 'H7', lo: b[0], hi: b[1], art: 'B' }, { n: p.we, lo: w[0], hi: w[1], art: 'W' }], { titel: `Passung ⌀${p.n} H7/${p.we}` }); },
  text: (p) => `Passung ⌀${p.n} H7/${p.we} (Abmasse im Bild, in µm). Die Passtoleranz ${Z('P', 'T')} ist die Summe der beiden Masstoleranzen. Sie zeigt, wie stark Spiel oder Übermass von Teil zu Teil schwanken.`,
  asks: (p) => {
    const b = tab(p.n, 'H7'), w = tab(p.n, p.we);
    return [
      um(`a) Toleranz Bohrung ${Z('T', 'B')}`, b[1] - b[0]),
      um(`b) Toleranz Welle ${Z('T', 'W')}`, w[1] - w[0]),
      um(`c) Passtoleranz ${Z('P', 'T')}`, b[1] - b[0] + w[1] - w[0]),
      artFrage('d) Welche Passungsart ist das?', p.o[3], artVon(b[0] - w[1], b[1] - w[0])),
    ];
  },
  fehler: (p) => {
    const b = tab(p.n, 'H7'), w = tab(p.n, p.we), PT = b[1] - b[0] + w[1] - w[0];
    const f = [];
    if (b[1] - w[0] > 0 && b[1] - w[0] !== PT) f.push({ ask: 2, v: b[1] - w[0], msg: `Das ist das Höchstspiel. Passtoleranz = ${Z('T', 'B')} + ${Z('T', 'W')}.` });
    return f;
  },
  tipps: () => [
    `${Z('T', 'B')} = ES − EI, ${Z('T', 'W')} = es − ei.`,
    `${Z('P', 'T')} = ${Z('T', 'B')} + ${Z('T', 'W')}. Die Passtoleranz ist ein Betrag ohne Vorzeichen.`,
    `Probe: Spielpassung ${PSH} − ${PSM}. Übergangspassung ${PSH} + Betrag von ${PUH}. Übermasspassung Betrag ${PUH} − Betrag ${PUM}.`,
  ],
  loesung: (p) => {
    const b = tab(p.n, 'H7'), w = tab(p.n, p.we);
    const TB = b[1] - b[0], TW = w[1] - w[0], PT = TB + TW;
    const smax = b[1] - w[0], smin = b[0] - w[1];
    const art = artVon(smin, smax);
    const probe = art === 'Spielpassung' ? `${PSH} − ${PSM} = ${smax} − ${smin} = ${PT} µm`
      : art === 'Übergangspassung' ? `${PSH} + Betrag ${PUH} = ${smax} + ${-smin} = ${PT} µm`
        : `Betrag ${PUH} − Betrag ${PUM} = ${-smin} − ${-smax} = ${PT} µm`;
    return [
      `a) ${Z('T', 'B')} = ${b[1]} − ${b[0]} = ${TB} µm. b) ${Z('T', 'W')} = ${su(w[1])} − (${su(w[0])}) = ${TW} µm.`,
      `c) ${Z('P', 'T')} = ${TB} + ${TW} = ${PT} µm. d) ${art}.`,
      `Probe: ${probe}.`,
    ];
  },
});

const K_IT: Record<number, number> = { 5: 7, 6: 10, 7: 16, 8: 25, 9: 40, 10: 64, 11: 100 };
const IT_BER: [number, number, number][] = [[18, 30, 1], [30, 50, 2], [50, 80, 3], [80, 120, 4]];
const ITwert = (zeile: number, grad: number) => ({ 6: IT[zeile][1], 7: IT[zeile][2], 8: IT[zeile][3], 9: [52, 62, 74, 87][zeile - 1] } as Record<number, number>)[grad];
export const tolFaktor = (D1: number, D2: number) => { const D = Math.sqrt(D1 * D2); return { D, i: 0.45 * Math.cbrt(D) + 0.001 * D }; };
const a26 = task<{ b: number; g: number }>({
  id: 'pa26', karte: 'iso', stufe: 3, familie: 'rechnen', title: 'Grundtoleranz rechnen: IT = k · i', src: 'NA S. 103–105',
  gen: () => ({ b: Math.floor(Math.random() * IT_BER.length), g: pick([6, 7, 8, 9]) }),
  draw: () => B.tabelle('Koeffizient k (Grundtoleranz IT = k · i)', [['Grad', 'k', 'Grad', 'k'], ...[5, 6, 7, 8].map((g) => [`IT${g}`, String(K_IT[g]), g + 4 <= 11 ? `IT${g + 4}` : '', g + 4 <= 11 ? String(K_IT[g + 4]) : ''])], [110, 90, 110, 90]),
  text: (p) => { const [D1, D2] = IT_BER[p.b]; return `Ein Nennmass liegt im Bereich über ${D1} bis ${D2} mm. Berechnen Sie die Grundtoleranz IT${p.g}. Toleranzfaktor: i = 0,45 · ∛D + 0,001 · D (i in µm, D in mm). D ist das geometrische Mittel des Bereichs: D = √(${Z('D', '1')} · ${Z('D', '2')}).`; },
  asks: (p) => {
    const [D1, D2] = IT_BER[p.b], { D, i } = tolFaktor(D1, D2), k = K_IT[p.g];
    return [
      mm('a) D (geometrisches Mittel)', D, 1),
      { k: 'b) Toleranzfaktor i', unit: 'µm', v: rd(i, 2), d: 2, tol: 0.012 / i },
      { k: `c) IT${p.g} = k · i (gerechnet)`, unit: 'µm', v: rd(k * i, 1), d: 1, tol: (0.4 * k * 0.012 + 0.05) / (k * i) },
      um(`d) Tabellenwert IT${p.g} (auf ganze µm gerundet)`, Math.round(k * i)),
    ];
  },
  fehler: (p) => {
    const [D1, D2] = IT_BER[p.b];
    return [{ ask: 0, v: (D1 + D2) / 2, msg: 'Das ist das arithmetische Mittel. Gesucht ist das geometrische: D = √(D₁ · D₂).' }];
  },
  tipps: (p) => { const [D1, D2] = IT_BER[p.b]; return [
    `D = √(${D1} · ${D2}).`,
    'i = 0,45 · ∛D + 0,001 · D. Die dritte Wurzel: D^(1/3).',
    `IT${p.g}: k = ${K_IT[p.g]} aus der Tabelle. IT = k · i.`,
  ]; },
  loesung: (p) => {
    const [D1, D2] = IT_BER[p.b], { D, i } = tolFaktor(D1, D2), k = K_IT[p.g];
    return [
      `a) D = √(${D1} · ${D2}) = √${D1 * D2} = ${fmt(D, 2)} mm.`,
      `b) i = 0,45 · ∛${fmt(D, 2)} + 0,001 · ${fmt(D, 2)} = 0,45 · ${fmt(Math.cbrt(D), 3)} + ${fmt(0.001 * D, 3)} = ${fmt(i, 3)} µm.`,
      `c) IT${p.g} = ${k} · ${fmt(i, 3)} = ${fmt(k * i, 1)} µm. d) Gerundet ${Math.round(k * i)} µm, wie in der Tabelle der Grundtoleranzen (${ITwert(IT_BER[p.b][2], p.g)} µm).`,
    ];
  },
});

// Allgemeintoleranzen ISO 2768-1: Radien und Fasenhöhen, Winkel (NA Tab. 114/2, 115/1)
type Kl = 'f' | 'm' | 'c' | 'v';
const RF = (h: number, k: Kl) => { const i = h <= 3 ? 0 : h <= 6 ? 1 : 2; return (k === 'f' || k === 'm' ? [0.2, 0.5, 1] : [0.4, 1, 2])[i]; };
const WI: Record<'fm' | 'c' | 'v', string[]> = {
  fm: ['±1°', '±0°30′', '±0°20′', '±0°10′'],
  c: ['±1°30′', '±1°', '±0°30′', '±0°15′'],
  v: ['±3°', '±2°', '±1°', '±0°30′'],
};
const WI_BER = ['bis 10', 'über 10 bis 50', 'über 50 bis 120', 'über 120 bis 400'];
const wi = (L: number, k: Kl) => WI[k === 'f' || k === 'm' ? 'fm' : k][L <= 10 ? 0 : L <= 50 ? 1 : L <= 120 ? 2 : 3];
const KL_NAME: Record<Kl, string> = { f: 'fein', m: 'mittel', c: 'grob', v: 'sehr grob' };
const a27 = task<O & { k: Kl; h: number; r: number; al: number; L: number }>({
  id: 'pa27', karte: 'ketten', stufe: 1, familie: 'rechnen', title: 'Allgemeintoleranz für Fasen, Radien und Winkel', src: 'NA S. 114–115',
  gen: () => ({ o: reihen(), k: pick(['f', 'm', 'c', 'v'] as Kl[]), h: pick([1, 2, 4, 5]), r: pick([4, 8, 10, 16]), al: pick([30, 45, 60]), L: pick([8, 25, 40, 80, 150]) }),
  draw: (p) => B.platteFaseRadiusWinkel(`${fmt(p.h, 0)} × 45°`, `R${p.r}`, `${p.al}°`, p.al),
  text: (p) => `Im Schriftfeld steht «Allgemeintoleranzen ISO 2768-${p.k}» (${KL_NAME[p.k]}). Die Fase hat die Höhe ${p.h} mm, die Rundung R${p.r}. Der kürzere Schenkel des Winkels ${p.al}° ist ${p.L} mm lang. Für Radien, Fasen und Winkel gelten eigene Tabellen.`,
  asks: (p) => {
    const alle = [...new Set([...WI.fm, ...WI.c, ...WI.v])].filter((w) => w !== wi(p.L, p.k));
    const falsch = mische(alle.length).slice(0, 3).map((i) => [alle[i], `Zeile ${KL_NAME[p.k]}, Spalte kürzerer Schenkel ${WI_BER[p.L <= 10 ? 0 : p.L <= 50 ? 1 : p.L <= 120 ? 2 : 3]} mm.`] as [string, string]);
    return [
      mm(`a) Grenzabmass (±) der Fasenhöhe ${p.h}`, RF(p.h, p.k), 1),
      mm(`b) Grenzabmass (±) des Radius R${p.r}`, RF(p.r, p.k), 1),
      mm(`c) Kleinster zulässiger Radius`, p.r - RF(p.r, p.k), 1),
      wahl(`d) Grenzabmass des Winkels ${p.al}°`, p.o[3], wi(p.L, p.k), falsch),
    ];
  },
  fehler: (p) => {
    const f = [];
    if (p.k !== 'v' && at(p.h, p.k) !== RF(p.h, p.k)) f.push({ ask: 0, v: at(p.h, p.k), msg: 'Das ist der Wert für Längenmasse. Für Fasenhöhen und Radien gilt eine eigene Tabelle.' });
    f.push({ ask: 2, v: p.r + RF(p.r, p.k), msg: 'Das ist der grösste Radius. Für den kleinsten das Grenzabmass abziehen.' });
    return f;
  },
  tipps: (p) => [
    'Radien und Fasenhöhen: eigene Tabelle mit drei Bereichen (0,5 bis 3, über 3 bis 6, über 6).',
    `Klassen f und m haben dort die gleichen Werte, c und v auch. Klasse ${p.k}: ${p.k === 'f' || p.k === 'm' ? '±0,2 / ±0,5 / ±1' : '±0,4 / ±1 / ±2'}.`,
    'Winkel: Spalte nach der Länge des kürzeren Schenkels, nicht nach der Grösse des Winkels.',
  ],
  loesung: (p) => [
    `a) Fase ${p.h} mm, Klasse ${p.k}: ±${fmt(RF(p.h, p.k), 1)} mm. b) R${p.r}: ±${fmt(RF(p.r, p.k), 1)} mm.`,
    `c) ${p.r} − ${fmt(RF(p.r, p.k), 1)} = ${fmt(p.r - RF(p.r, p.k), 1)} mm.`,
    `d) Kürzerer Schenkel ${p.L} mm (${WI_BER[p.L <= 10 ? 0 : p.L <= 50 ? 1 : p.L <= 120 ? 2 : 3]}), Klasse ${p.k}: ${wi(p.L, p.k)}. Die Grösse des Winkels (${p.al}°) spielt keine Rolle.`,
  ],
});

const OHNE_AT: [string, string][] = [
  ['ein Hilfsmass in Klammern, z. B. (30)', 'Hilfsmasse stehen in runden Klammern und haben keine Toleranz.'],
  ['ein theoretisch genaues Mass im Rahmen', 'Theoretisch genaue Masse sind ideal. Die Abweichung regelt die Form- und Lagetoleranz.'],
  ['ein Mass, das erst beim Zusammenbau entsteht', 'Dieses Mass entsteht aus mehreren Teilen. Die Allgemeintoleranz gilt nur für das Einzelteil.'],
];
const MIT_AT = ['ein Durchmesser ohne eigene Toleranz', 'ein Absatzmass ohne eigene Toleranz', 'ein Lochabstand ohne eigene Toleranz'];
const a28 = task<O & { i: number; j: number }>({
  id: 'pa28', karte: 'ketten', stufe: 2, familie: 'begruenden', title: 'Angabe «ISO 2768-mK» im Schriftfeld', src: 'NA S. 113–120, TB S. 81',
  gen: () => ({ o: reihen(), i: Math.floor(Math.random() * 3), j: Math.floor(Math.random() * 3) }),
  draw: () => B.tabelle('Ausschnitt Schriftfeld', [['Angabe', 'Eintrag'], ['Allgemeintoleranzen', 'ISO 2768-mK'], ['Werkstoff', 'S235JR'], ['Massstab', '1:2']], [260, 220]),
  text: () => 'Im Schriftfeld steht «Allgemeintoleranzen ISO 2768-mK». Sie gelten für alle Masse und Formelemente ohne eigene Toleranzangabe.',
  asks: (p) => [
    wahl('a) Was legt der Buchstabe «m» fest?', p.o[0], 'die Toleranzklasse für Längen und Winkel', [
      ['die Toleranzklasse für Form und Lage', 'Form und Lage haben die Klassen H, K und L (Grossbuchstaben).'],
      ['die Rauheitsklasse für alle Flächen', 'Die Rauheit steht im Oberflächenzeichen, nicht in der Allgemeintoleranz.'],
      ['die Genauigkeitsklasse der Messmittel', 'Die Angabe gilt für das Werkstück, nicht für die Messmittel.'],
    ]),
    wahl('b) Was legt der Buchstabe «K» fest?', p.o[1], 'die Toleranzklasse für Form und Lage', [
      ['die Toleranzklasse für Längen und Winkel', 'Längen und Winkel haben die Klassen f, m, c, v (Kleinbuchstaben).'],
      ['die Toleranzklasse für Kantenzustände', 'Kanten haben ein eigenes Symbol (ISO 13715).'],
      ['die Toleranzklasse für Kegel und Konen', 'K steht hier für eine Klasse (H, K, L) der Form- und Lagetoleranz.'],
    ]),
    wahl('c) Für welches Mass gilt die Allgemeintoleranz nicht?', p.o[2], OHNE_AT[p.i][0], MIT_AT.map((t) => [t, 'Dafür gilt die Allgemeintoleranz. Ausgenommen sind Hilfsmasse, theoretisch genaue Masse und Masse, die erst beim Zusammenbau entstehen.'] as [string, string])),
    wahl('d) Ein Teil hält eine Allgemeintoleranz nicht ein. Es funktioniert aber. Was gilt?', p.o[3], 'Es wird nicht automatisch zurückgewiesen', [
      ['Es ist immer Ausschuss', 'Allgemeintoleranzen werden meist nicht systematisch geprüft. Ist die Funktion in Ordnung, wird nicht automatisch zurückgewiesen.'],
      ['Es muss immer nachgearbeitet werden', 'Nacharbeit ist nicht vorgeschrieben, wenn die Funktion stimmt.'],
      ['Es gilt dann die Klasse c', 'Die Klasse bleibt, was im Schriftfeld steht.'],
    ]),
    wahl('e) Was steht im Schriftfeld, wenn nur Form und Lage allgemein toleriert sein sollen?', p.o[4], 'ISO 2768-K', [
      ['ISO 2768-m', '«m» gilt für Längen und Winkel. Für Form und Lage braucht es H, K oder L.'],
      ['ISO 2768-mK', 'Das gilt für Längen, Winkel, Form und Lage zusammen.'],
      ['ISO 2768-Km', 'Die Reihenfolge ist fest: zuerst die Klasse für Längen, dann die für Form und Lage.'],
    ]),
  ],
  tipps: () => [
    'Kleinbuchstabe (f, m, c, v): Längen- und Winkelmasse. Grossbuchstabe (H, K, L): Form und Lage.',
    'Keine Allgemeintoleranz: Hilfsmasse (in Klammern), theoretisch genaue Masse (im Rahmen), Masse aus dem Zusammenbau.',
    'Ohne Kleinbuchstaben gilt die Angabe nur für Form und Lage.',
  ],
  loesung: (p) => [
    'a) m = mittel: Klasse für Längen- und Winkelmasse (ISO 2768-1). b) K = Klasse für Form und Lage (ISO 2768-2).',
    `c) ${OHNE_AT[p.i][0][0].toUpperCase() + OHNE_AT[p.i][0].slice(1)}: ${OHNE_AT[p.i][1]}`,
    'd) Ist die Funktion nicht beeinträchtigt, wird das Teil nicht automatisch zurückgewiesen. e) ISO 2768-K.',
    'Funktionswichtige Masse (Passungen, Anlageflächen) bekommen immer eine eigene Toleranz.',
  ],
});

// Allgemeintoleranzen Form und Lage (NA S. 116, TB S. 112)
type KF = 'H' | 'K' | 'L';
export const EBEN: Record<KF, number[]> = { H: [0.02, 0.05, 0.1, 0.2, 0.3, 0.4], K: [0.05, 0.1, 0.2, 0.4, 0.6, 0.8], L: [0.1, 0.2, 0.4, 0.8, 1.2, 1.6] };
export const RECHTW: Record<KF, number[]> = { H: [0.2, 0.3, 0.4, 0.5], K: [0.4, 0.6, 0.8, 1], L: [0.6, 1, 1.5, 2] };
export const LAUF: Record<KF, number> = { H: 0.1, K: 0.2, L: 0.5 };
const EB_BER = ['bis 10', 'über 10 bis 30', 'über 30 bis 100', 'über 100 bis 300', 'über 300 bis 1000', 'über 1000 bis 3000'];
const RW_BER = ['bis 100', 'über 100 bis 300', 'über 300 bis 1000', 'über 1000 bis 3000'];
const ebI = (x: number) => [10, 30, 100, 300, 1000, 3000].findIndex((g) => x <= g);
const rwI = (x: number) => [100, 300, 1000, 3000].findIndex((g) => x <= g);
const a33 = task<O & { k: KF; m: 'f' | 'm' | 'c'; L: number; H: number }>({
  id: 'pa33', karte: 'ketten', stufe: 2, familie: 'bild', title: 'Allgemeintoleranz für Form und Lage ablesen', src: 'NA S. 115–116, TB S. 112',
  gen: () => { const [L, H] = pick([[80, 40], [150, 60], [250, 120], [400, 150], [320, 90], [200, 70]]); return { o: reihen(), k: pick(['H', 'K', 'L'] as KF[]), m: pick(['f', 'm', 'c'] as const), L, H }; },
  draw: (p) => B.winkelstueck(p.L, p.H),
  text: (p) => `Im Schriftfeld steht «Allgemeintoleranzen ISO 2768-${p.m}${p.k}». Am Winkelstück ist keine Form- oder Lagetoleranz eingetragen. Fläche 1 ist die Auflagefläche (längere Seite ${p.L} mm), Fläche 2 die Anschlagfläche. Nimm die Tabellen im Tabellenbuch oder Normen-Auszug.`,
  asks: (p) => [
    mm('a) Ebenheit der Fläche 1', EBEN[p.k][ebI(p.L)], 2),
    mm('b) Rechtwinkligkeit zwischen den Flächen 1 und 2', RECHTW[p.k][rwI(p.H)], 1),
    mm('c) Rundlauf an einem Drehteil, gleiche Angabe', LAUF[p.k], 1),
    wahl('d) Welche Fläche ist bei der Rechtwinkligkeit der Bezug?', p.o[3], 'die Fläche am längeren Schenkel', [
      ['die Fläche am kürzeren Schenkel', 'Der kürzere Schenkel bestimmt die Spalte der Tabelle. Bezug ist das längere Formelement.'],
      ['die Fläche mit der feineren Rauheit', 'Die Rauheit spielt hier keine Rolle. Das längere Formelement ist der Bezug.'],
      ['die Fläche mit dem kleineren Nennmass', 'Umgekehrt: Das längere Formelement ist der Bezug.'],
    ]),
  ],
  fehler: (p) => {
    const f = [];
    const e = EBEN[p.k][ebI(p.L)], r = RECHTW[p.k][rwI(p.H)];
    if (EBEN[p.k][ebI(p.H)] !== e) f.push({ ask: 0, v: EBEN[p.k][ebI(p.H)], msg: 'Bei der Ebenheit zählt die grössere Seitenlänge der Fläche, nicht die kleinere.' });
    if (RECHTW[p.k][rwI(p.L)] !== r) f.push({ ask: 1, v: RECHTW[p.k][rwI(p.L)], msg: 'Bei der Rechtwinkligkeit zählt der kürzere Winkelschenkel.' });
    return f;
  },
  tipps: (p) => [
    `Der Grossbuchstabe ${p.k} ist die Klasse für Form und Lage. Der Kleinbuchstabe ${p.m} gilt nur für Längen und Winkel.`,
    'Ebenheit: grössere Seitenlänge der Fläche. Rechtwinkligkeit: kürzerer Winkelschenkel. Lauf: ein einziger Wert je Klasse.',
    `Klasse ${p.k}, Rechtwinkligkeit: ${RW_BER.map((b, i) => `${b}: ${fmt(RECHTW[p.k][i], 1)}`).join(' · ')} mm.`,
  ],
  loesung: (p) => [
    `a) Grössere Seite ${p.L} mm (${EB_BER[ebI(p.L)]}), Klasse ${p.k}: ${fmt(EBEN[p.k][ebI(p.L)], 2)} mm.`,
    `b) Kürzerer Schenkel ${p.H} mm (${RW_BER[rwI(p.H)]}), Klasse ${p.k}: ${fmt(RECHTW[p.k][rwI(p.H)], 1)} mm.`,
    `c) Lauf, Klasse ${p.k}: ${fmt(LAUF[p.k], 1)} mm. Dieser Wert hängt nicht vom Durchmesser ab.`,
    'd) Das längere der beiden Formelemente ist der Bezug. Bei gleichen Nennmassen darf jedes Bezug sein.',
    'Braucht die Funktion eine engere Toleranz, steht sie mit Toleranzrahmen in der Zeichnung.',
  ],
});

type Anw = { t: string; k: string };
const ANW: Anw[] = [
  { t: 'Stellring auf der Welle, mit Schmiermittel gerade noch verschiebbar', k: 'h6' },
  { t: 'Riemenscheibe, ohne grossen Kraftaufwand gefügt', k: 'k6' },
  { t: 'Genaue Gleitlagerung ohne merkliches Spiel', k: 'g6' },
  { t: 'Zahnrad unter Druck gefügt, mit zusätzlicher Verdrehsicherung', k: 'n6' },
  { t: 'Führungsstein in einer Gleitbahn, kleines Spiel', k: 'f7' },
];
const KL_WHY: Record<string, string> = {
  f7: 'f7: kleines Spiel, z. B. Führungsstein, Kreuzkopf.',
  g6: 'g6: ohne merkliches Spiel, z. B. genaue Gleitlagerung.',
  h6: 'h6: mit Schmiermittel gerade noch verschiebbar, z. B. Stellring, Wechselrad.',
  k6: 'k6: ohne erheblichen Kraftaufwand gefügt, z. B. Handrad, Riemenscheibe.',
  n6: 'n6: unter Druck gefügt, Drehmoment nur mit zusätzlicher Verdrehsicherung.',
  r6: 'r6: Übermass, durch Pressen oder Schrumpfen gefügt.',
};
const a29 = task<O & { w: number[] }>({
  id: 'pa29', karte: 'passung', stufe: 2, familie: 'begruenden', title: 'Passungsauswahl: welche Welle zu H7?', src: 'NA S. 110–112, FK S. 54',
  gen: () => ({ o: reihen(), w: mische(ANW.length).slice(0, 3) }),
  draw: () => { const t = ISO['18-30']; return B.felder((['f7', 'g6', 'h6', 'k6', 'n6', 'r6'] as const).map((k) => ({ n: k, lo: t[k][0], hi: t[k][1], art: 'W' as const })), { zahlen: false, titel: 'Lage der Wellen-Toleranzfelder (Beispiel ⌀25)' }); },
  text: () => 'Einheitsbohrung H7. Wählen Sie für jede Anwendung die passende Welle nach den Anwendungsbeispielen der empfohlenen Passungen.',
  asks: (p) => [
    ...p.w.map((wi2, i) => {
      const a = ANW[wi2];
      const andere = Object.keys(KL_WHY).filter((k) => k !== a.k);
      const f = mische(andere.length).slice(0, 3).map((j) => [`H7/${andere[j]}`, KL_WHY[andere[j]]] as [string, string]);
      return wahl(`${'abc'[i]}) ${a.t}`, p.o[i], `H7/${a.k}`, f);
    }),
    wahl('d) Auf einer gezogenen Rundstahlwelle sitzen mehrere Teile mit verschiedenen Passungen. Welches System lohnt sich?', p.o[3], 'Einheitswelle', [
      ['Einheitsbohrung', 'Die Welle bleibt hier über die ganze Länge gleich (h). Man passt die Bohrungen an.'],
      ['gemischtes System', 'Gemischt wird nur, wenn Normteile es erzwingen, z. B. Passfedern h9 in der Nut P9.'],
    ]),
    wahl('e) Warum erhält die Bohrung oft einen Grad mehr als die Welle (z. B. H7/g6)?', p.o[4], 'Die Bohrung ist schwieriger zu fertigen', [
      ['Die Bohrung trägt die grössere Last', 'Die Last hat mit dem Toleranzgrad nichts zu tun.'],
      ['Die Welle ist schwieriger zu prüfen', 'Umgekehrt: Bohrungen sind schwieriger zu fertigen und zu prüfen.'],
      ['Sonst entsteht keine Spielpassung', 'Die Passungsart bestimmt der Buchstabe, nicht der Grad.'],
    ]),
  ],
  tipps: () => [
    'Von f nach r: zuerst Spiel (f, g, h), dann Übergang (js, k, n), dann Übermass (p, r, s).',
    'Verschiebbar: h6 oder Spiel. Ohne grosse Kraft montiert: k6. Unter Druck: n6.',
    'Einheitswelle nur mit wirtschaftlichem Vorteil, sonst Einheitsbohrung.',
  ],
  loesung: (p) => [
    ...p.w.map((wi2, i) => `${'abc'[i]}) H7/${ANW[wi2].k}. ${KL_WHY[ANW[wi2].k]}`),
    'd) Einheitswelle: Die Welle bleibt h, die Bohrungen erhalten verschiedene Toleranzklassen.',
    'e) Bohrungen sind schwieriger zu fertigen. Darum oft ein Grad gröber als die Welle (H7/g6).',
  ],
});

const a30 = task<O & { D: number; kl: 'K7' | 'M7' | 'N7' }>({
  id: 'pa30', karte: 'passung', stufe: 3, familie: 'rechnen', title: 'Wälzlager im Gehäuse: Einheitswelle', src: 'FK S. 54, Aufg. 7c',
  gen: () => ({ o: reihen(), D: pick([42, 47, 52, 62, 72]), kl: pick(['K7', 'M7', 'N7'] as const) }),
  draw: (p) => B.bohrungWelle({ n: `${p.D} ${p.kl}`, o: '', u: '' }, { n: String(p.D), o: '0', u: sg(-(p.D <= 50 ? 11 : 13) / 1000) }, 'Gehäusebohrung und Lager-Aussenring', ['Gehäuse (Schnitt)', 'Aussenring (Ansicht)']),
  text: (p) => {
    const b = tab(p.D, p.kl), ring = p.D <= 50 ? 11 : 13;
    return `geg.: Rillenkugellager, Aussenring ⌀${p.D} 0/−${fmt(ring / 1000, 3)}. Gehäusebohrung ⌀${p.D} ${p.kl}: ES = ${su(b[1])} µm, EI = ${su(b[0])} µm.<br>ges.: Grenzmasse der Bohrung, Höchstspiel ${PSH}, Höchstübermass ${PUH}.`;
  },
  asks: (p) => {
    const b = tab(p.D, p.kl), ring = p.D <= 50 ? 11 : 13;
    return [
      mm(`a) Höchstmass Bohrung ${GoB}`, p.D + b[1] / 1000),
      mm(`b) Mindestmass Bohrung ${GuB}`, p.D + b[0] / 1000),
      um(`c) Höchstspiel ${PSH}`, b[1] + ring),
      umS(`d) Höchstübermass ${PUH} (mit Vorzeichen)`, b[0] - 0),
      wahl('e) Zu welchem Passungssystem gehört diese Paarung?', p.o[4], 'Einheitswelle', [
        ['Einheitsbohrung', `Die Bohrung hat ${p.kl}, nicht H. Der Aussenring liegt wie eine h-Welle unter der Nulllinie.`],
        ['gar keinem System', 'Der Ring ist das feste Teil (wie h). Man passt die Bohrung an: Einheitswelle.'],
      ]),
    ];
  },
  fehler: (p) => {
    const b = tab(p.D, p.kl), ring = p.D <= 50 ? 11 : 13;
    const f = [{ ask: 3, v: -b[0], msg: VORZ }];
    if (b[1] !== 0) f.push({ ask: 2, v: b[1], msg: `${PSH} = ${GoB} − ${GuW}. Das Mindestmass des Rings ist ${mmT(p.D - ring / 1000)}, nicht ${p.D},000.` });
    return f;
  },
  tipps: () => [
    'Der Aussenring ist das Aussenteil (Welle): es = 0, ei = negativ. Er liegt wie h an der Nulllinie.',
    `${PSH} = ${GoB} − ${GuW} (grösste Bohrung, kleinster Ring).`,
    `${PUH} = ${GuB} − ${GoW} (kleinste Bohrung, grösster Ring). Negativ = Übermass.`,
  ],
  loesung: (p) => {
    const b = tab(p.D, p.kl), ring = p.D <= 50 ? 11 : 13;
    return [
      `a) ${GoB} = ${p.D} + (${sg(b[1] / 1000)}) = ${mmT(p.D + b[1] / 1000)} mm. b) ${GuB} = ${p.D} + (${sg(b[0] / 1000)}) = ${mmT(p.D + b[0] / 1000)} mm.`,
      `c) ${PSH} = ${mmT(p.D + b[1] / 1000)} − ${mmT(p.D - ring / 1000)} = ${fmt((b[1] + ring) / 1000, 3)} mm = ${b[1] + ring} µm.`,
      `d) ${PUH} = ${mmT(p.D + b[0] / 1000)} − ${p.D},000 = ${sg(b[0] / 1000)} mm = ${b[0]} µm. Spiel oder Übermass möglich: Übergangspassung.`,
      'e) Einheitswelle: Der Lagerring ist gegeben, die Bohrung wird angepasst.',
    ];
  },
});

const a31 = task<O & { n: number; x: number }>({
  id: 'pa31', karte: 'beurteilen', stufe: 2, familie: 'rechnen', title: 'Pressverband: Übermass mit gemessener Welle', src: 'Prüfung MT Niet- und Pressverbindung (40H7 / 40,038)',
  gen: () => { const n = pick(NENN); return { o: reihen(), n, x: tab(n, 'H7')[1] + pick([5, 8, 13, 17]) }; },
  draw: (p) => B.bohrungWelle({ n: `${p.n} H7`, o: '', u: '' }, { n: mmT(p.n + p.x / 1000), o: '', u: '' }, 'Bohrung H7 und gemessene Welle', ['Nabe mit Bohrung (Schnitt)', 'Welle, Istmass gemessen']),
  text: (p) => `geg.: Nabe mit Bohrung ⌀${p.n} H7 (ES = +${tab(p.n, 'H7')[1]} µm, EI = 0). Die Welle wurde gemessen: Istmass ⌀${mmT(p.n + p.x / 1000)} mm.<br>ges.: Mit welchem Übermass ist zu rechnen?`,
  asks: (p) => {
    const T = tab(p.n, 'H7')[1];
    return [
      mm(`a) Höchstmass Bohrung ${GoB}`, p.n + T / 1000),
      umS(`b) Höchstübermass ${PUH} (kleinste Bohrung, mit Vorzeichen)`, -p.x),
      umS(`c) Mindestübermass ${PUM} (grösste Bohrung, mit Vorzeichen)`, T - p.x),
      wahl('d) Gibt es mit dieser Welle sicher Übermass?', p.o[3], 'Ja, auch die grösste Bohrung ist kleiner', [
        ['Nein, bei grosser Bohrung gibt es Spiel', `Die grösste Bohrung hat ${mmT(p.n + T / 1000)} mm. Die Welle ist grösser.`],
        ['Das hängt vom Werkstoff der Nabe ab', 'Spiel oder Übermass ergibt sich nur aus den Massen vor dem Fügen.'],
        ['Nein, H7 ist immer eine Spielpassung', 'H7 legt nur die Bohrung fest. Die Passungsart ergibt sich erst mit der Welle.'],
      ]),
    ];
  },
  fehler: (p) => { const T = tab(p.n, 'H7')[1]; return [{ ask: 1, v: p.x, msg: VORZ }, { ask: 2, v: p.x - T, msg: VORZ }, { ask: 2, v: -p.x, msg: `Für das Mindestübermass die grösste Bohrung nehmen: ${mmT(p.n + T / 1000)} mm.` }]; },
  tipps: (p) => [
    `${GoB} = ${p.n} + ${fmt(tab(p.n, 'H7')[1] / 1000, 3)}. ${GuB} = ${p.n},000.`,
    `Übermass = Bohrung − Welle (negativ). Die Welle hat ein festes Istmass.`,
    `${PUH}: kleinste Bohrung − Welle. ${PUM}: grösste Bohrung − Welle.`,
  ],
  loesung: (p) => {
    const T = tab(p.n, 'H7')[1], ist = mmT(p.n + p.x / 1000);
    return [
      `a) ${GoB} = ${p.n} + ${fmt(T / 1000, 3)} = ${mmT(p.n + T / 1000)} mm.`,
      `b) ${PUH} = ${p.n},000 − ${ist} = −${fmt(p.x / 1000, 3)} mm = −${p.x} µm.`,
      `c) ${PUM} = ${mmT(p.n + T / 1000)} − ${ist} = −${fmt((p.x - T) / 1000, 3)} mm = ${T - p.x} µm.`,
      `d) Beide Werte negativ: Es gibt sicher Übermass, zwischen ${p.x - T} und ${p.x} µm.`,
    ];
  },
});

const IT9: Record<string, number> = { '18-30': 52, '30-50': 62, '50-80': 74, '80-120': 87 };
const IT12: Record<string, number> = { '18-30': 210, '30-50': 250, '50-80': 300, '80-120': 350 };
const ber4 = (n: number) => (n <= 30 ? '18-30' : n <= 50 ? '30-50' : n <= 80 ? '50-80' : '80-120');
const a32 = task<O & { n: number; m: number }>({
  id: 'pa32', karte: 'iso', stufe: 2, familie: 'rechnen', title: 'js liegt symmetrisch, h liegt unter der Nulllinie', src: 'FK S. 49–50, TB S. 81',
  gen: () => ({ o: reihen(), n: pick([25, 40, 63, 80, 100]), m: pick([25, 40, 63, 80, 100]) }),
  draw: () => B.tabelle('Grundtoleranzen in µm', [['Nennmass (mm)', 'IT9', 'IT12'], ...['18-30', '30-50', '50-80', '80-120'].map((b) => [`über ${b.replace('-', ' bis ')}`, String(IT9[b]), String(IT12[b])])], [220, 110, 110]),
  text: (p) => `Bestimmen Sie die Abmasse für ⌀${p.n} js12 und ⌀${p.m} h9. Bei js (JS) liegt das Toleranzfeld symmetrisch zur Nulllinie. Bei h ist das obere Abmass 0.`,
  asks: (p) => {
    const T12 = IT12[ber4(p.n)], T9 = IT9[ber4(p.m)];
    return [
      mm(`a) ⌀${p.n} js12: Grenzabmass (±)`, T12 / 2000),
      mm(`b) ⌀${p.n} js12: Mindestmass`, p.n - T12 / 2000),
      mm(`c) ⌀${p.m} h9: unteres Abmass ei (mit Vorzeichen)`, -T9 / 1000),
      wahl(`d) Wie steht ⌀${p.m} h9 richtig mit Abmassen in der Zeichnung?`, p.o[3], `⌀${p.m} 0/−${fmt(T9 / 1000, 3)}`, [
        [`⌀${p.m} +0/−${fmt(T9 / 1000, 3)}`, 'Ein Abmass null schreibt man ohne Vorzeichen.'],
        [`⌀${p.m} −${fmt(T9 / 1000, 3)}/0`, 'Das obere (grössere) Abmass steht über dem unteren.'],
        [`⌀${p.m} ±${fmt(T9 / 2000, 3)}`, 'Das gilt für js9, nicht für h9. h liegt ganz unter der Nulllinie.'],
      ]),
    ];
  },
  fehler: (p) => {
    const T12 = IT12[ber4(p.n)], T9 = IT9[ber4(p.m)];
    return [
      { ask: 0, v: T12 / 1000, msg: 'Das ist die ganze Toleranz. Bei js liegt je die Hälfte über und unter der Nulllinie.' },
      { ask: 2, v: T9 / 1000, msg: 'Bei h ist es = 0. Das untere Abmass ist negativ.' },
    ];
  },
  tipps: (p) => [
    `Zeile nach dem Nennmass: ⌀${p.n} liegt im Bereich ${ber4(p.n).replace('-', ' bis ')}, ⌀${p.m} im Bereich ${ber4(p.m).replace('-', ' bis ')}.`,
    'js: Grenzabmass = ± Toleranz / 2. h: es = 0, ei = − Toleranz.',
    'Abmass null ohne Vorzeichen schreiben. Das obere Abmass steht oben.',
  ],
  loesung: (p) => {
    const T12 = IT12[ber4(p.n)], T9 = IT9[ber4(p.m)];
    return [
      `a) IT12 = ${T12} µm = ${fmt(T12 / 1000, 2)} mm. ⌀${p.n} js12 = ⌀${p.n} ±${fmt(T12 / 2000, 3)} mm.`,
      `b) ${p.n} − ${fmt(T12 / 2000, 3)} = ${mmT(p.n - T12 / 2000)} mm.`,
      `c) IT9 = ${T9} µm: ⌀${p.m} h9 = ⌀${p.m} 0/−${fmt(T9 / 1000, 3)}, also ei = −${fmt(T9 / 1000, 3)} mm.`,
      'd) Null ohne Vorzeichen, oberes Abmass oben.',
    ];
  },
});

const a34 = task<O & { r: ('bohrung' | 'welle')[]; w: number }>({
  id: 'pa34', karte: 'passung', stufe: 2, familie: 'bild', title: 'Einheitsbohrung oder Einheitswelle im Bild', src: 'TB S. 113, NA S. 110–112',
  gen: () => ({ o: reihen(), r: pick([['bohrung', 'welle'], ['welle', 'bohrung']] as ('bohrung' | 'welle')[][]), w: pick([0, 1]) }),
  draw: (p) => B.passungssysteme(p.r),
  loesungsbild: (p) => B.passungssysteme(p.r, true),
  text: () => 'Zwei Passungssysteme mit ihren Toleranzfeldern. Das breite Feld links gehört zum Teil, das immer gleich bleibt.',
  asks: (p) => {
    const A = p.r[0] === 'bohrung';
    return [
      wahl('a) Welches System zeigt Bild A?', p.o[0], A ? 'Einheitsbohrung' : 'Einheitswelle', [
        [A ? 'Einheitswelle' : 'Einheitsbohrung', A ? 'In Bild A bleibt die Bohrung H7 gleich, die Wellen wechseln.' : 'In Bild A bleibt die Welle h6 gleich, die Bohrungen wechseln.'],
        ['gemischtes System', 'Im gemischten System wechseln Bohrungen und Wellen. In Bild A bleibt ein Teil immer gleich.'],
      ]),
      wahl('b) Welches Grundabmass hat das feste Teil in Bild B?', p.o[1], A ? 'h, oberes Abmass 0' : 'H, unteres Abmass 0', [
        [A ? 'h, unteres Abmass 0' : 'H, oberes Abmass 0', A ? 'Das h-Feld liegt unter der Nulllinie und berührt sie oben.' : 'Das H-Feld liegt über der Nulllinie und berührt sie unten.'],
        [A ? 'H, unteres Abmass 0' : 'h, oberes Abmass 0', A ? 'Grosse Buchstaben gelten für Bohrungen. In Bild B ist die Welle fest.' : 'Kleine Buchstaben gelten für Wellen. In Bild B ist die Bohrung fest.'],
        ['js, beide Abmasse gleich', 'js liegt symmetrisch zur Nulllinie. Das feste Feld liegt nur auf einer Seite.'],
      ]),
      wahl('c) Welche Paarung gehört zur Einheitswelle?', p.o[2], ['F8/h6', 'G7/h6'][p.w], [
        ['H7/f7', 'H ist fest, f wechselt: Einheitsbohrung.'],
        ['H7/n6', 'H ist fest, n wechselt: Einheitsbohrung.'],
        ['H7/r6', 'H ist fest, r wechselt: Einheitsbohrung.'],
      ]),
      wahl('d) Welche Welle gibt mit H7 eine Übergangspassung?', p.o[3], 'n6', [
        ['f7', 'f7 liegt ganz unter dem H7-Feld: Spielpassung.'],
        ['h6', 'h6 liegt ganz unter H7, sie berühren sich nur bei null: Spielpassung.'],
        ['r6', 'r6 liegt ganz über dem H7-Feld: Übermasspassung.'],
      ]),
    ];
  },
  tipps: () => ['Welches Feld steht nur einmal da? Dieses Teil ist die «Einheit».', 'Grosse Buchstaben = Bohrung, kleine Buchstaben = Welle.', 'Übergangspassung: Die beiden Felder überdecken sich in der Höhe.'],
  loesung: (p) => [
    `a) Bild A: ${p.r[0] === 'bohrung' ? 'Einheitsbohrung (H7 bleibt gleich, die Welle wird angepasst)' : 'Einheitswelle (h6 bleibt gleich, die Bohrung wird angepasst)'}.`,
    'b) H: unteres Abmass EI = 0. h: oberes Abmass es = 0.',
    `c) ${['F8/h6', 'G7/h6'][p.w]}: Die Welle hat h. H7/h6 passt in beide Systeme.`,
    'd) n6 überdeckt sich mit H7: je nach Istmass Spiel oder Übermass.',
    'Normalfall ist die Einheitsbohrung: Man braucht weniger verschiedene Werkzeuge und Messmittel. Einheitswelle lohnt sich, wenn auf einer gezogenen Welle mehrere Teile mit verschiedenen Bohrungen sitzen.',
  ],
});

const a35 = task<O & { n: number; kl: string }>({
  id: 'pa35', karte: 'beurteilen', stufe: 2, familie: 'rechnen', title: 'Grenzrachenlehre: Welle prüfen', src: 'FK S. 24, TB S. 108',
  gen: () => ({ o: reihen(), n: pick(NENN4), kl: pick(['f7', 'g6', 'k6', 'n6']) }),
  draw: () => B.rachenlehre('Gutseite', 'Ausschussseite'),
  text: (p) => { const [u, o] = ISO[band(p.n)][p.kl]; return `Eine Welle ⌀${p.n} ${p.kl} (${su(o)}/${su(u)} µm) wird mit der Grenzrachenlehre geprüft.`; },
  asks: (p) => {
    const [u, o] = ISO[band(p.n)][p.kl];
    return [
      mm('a) Mass der Gutseite', p.n + o / 1000),
      mm('b) Mass der Ausschussseite', p.n + u / 1000),
      wahl('c) Beide Seiten gleiten über die Welle. Urteil?', p.o[2], 'Ausschuss, die Welle ist zu klein', [
        ['Ausschuss, die Welle ist zu gross', 'Wäre sie zu gross, ginge schon die Gutseite nicht darüber.'],
        ['Gut, die Welle liegt in der Toleranz', 'Die Ausschussseite darf nur anschnäbeln, nicht darüber gleiten.'],
        ['Nacharbeit, noch etwas abdrehen', 'Die Welle ist schon zu dünn. Abdrehen macht sie noch dünner.'],
      ]),
      wahl('d) Was kann man mit der Lehre nicht bestimmen?', p.o[3], 'das genaue Istmass der Welle', [
        ['ob die Welle zu gross ist', 'Das zeigt die Gutseite: Sie geht nicht darüber.'],
        ['ob die Welle zu klein ist', 'Das zeigt die Ausschussseite: Sie gleitet darüber.'],
        ['ob die Welle in der Toleranz liegt', 'Genau das prüft die Lehre: Gut oder Ausschuss.'],
      ]),
    ];
  },
  fehler: (p) => {
    const [u, o] = ISO[band(p.n)][p.kl];
    return [
      { ask: 0, v: rd(p.n + u / 1000), msg: 'Das ist das Mindestmass. Bei der Welle ist die Gutseite das Höchstmass.' },
      { ask: 1, v: rd(p.n + o / 1000), msg: 'Das ist das Höchstmass. Die Ausschussseite hat das Mindestmass.' },
    ];
  },
  tipps: () => ['Die Gutseite muss über jede gute Welle gehen, auch über die dickste.', 'Gutseite = Höchstmass, Ausschussseite = Mindestmass der Welle.', 'Höchstmass = N + es, Mindestmass = N + ei. 1 µm = 0,001 mm.'],
  loesung: (p) => {
    const [u, o] = ISO[band(p.n)][p.kl];
    return [
      `a) ${p.n} ${o < 0 ? '−' : '+'} ${fx(Math.abs(o) / 1000, 3)} = ${mmT(p.n + o / 1000)} mm (Höchstmass).`,
      `b) ${p.n} ${u < 0 ? '−' : '+'} ${fx(Math.abs(u) / 1000, 3)} = ${mmT(p.n + u / 1000)} mm (Mindestmass).`,
      'c) Gleitet auch die Ausschussseite darüber, ist die Welle kleiner als das Mindestmass: Ausschuss.',
      'd) Lehren ergibt nur Gut oder Ausschuss, keinen Messwert.',
    ];
  },
});

/** Negative Zahlen im Lösungsweg mit echtem Minuszeichen (−5 µm statt -5 µm). */
const minus = (t: Task): Task => (t.loesung ? { ...t, loesung: (p) => t.loesung!(p).map((z) => z.replace(/(^|[\s(=])-(?=\d)/g, '$1−')) } : t);

export const AUFGABEN: Task[] = [a1, a2, a3, a4, a5, a22, a23, a6, a7, a35, a31, a8, a9, a10, a32, a26, a11, a12, a13, a34, a29, a14, a15, a16, a17, a24, a25, a30, a18, a27, a28, a33, a19, a20, a21].map(minus);
