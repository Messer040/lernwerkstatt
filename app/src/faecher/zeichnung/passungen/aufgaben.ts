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
const ISO: Record<'18-30' | '30-50', Record<string, Paar>> = {
  '18-30': { H6: [0, 13], H7: [0, 21], H8: [0, 33], f7: [-41, -20], g6: [-20, -7], h6: [-13, 0], k6: [2, 15], n6: [15, 28], p6: [22, 35], r6: [28, 41] },
  '30-50': { H6: [0, 16], H7: [0, 25], H8: [0, 39], f7: [-50, -25], g6: [-25, -9], h6: [-16, 0], k6: [2, 18], n6: [17, 33], p6: [26, 42], r6: [34, 50] },
};
const band = (n: number) => (n <= 30 ? '18-30' : '30-50') as '18-30' | '30-50';
const NENN = [20, 25, 28, 30, 35, 40, 45, 50];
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
  Übermasspassung: 'Übermasspassung (Presspassung): Das Wellenfeld liegt ganz über dem Bohrungsfeld. Es gibt immer Übermass.',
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
    um('c) Grösstspiel', p.ES - p.ei),
    um('d) Kleinstspiel', p.EI - p.es),
  ],
  fehler: (p) => [
    { ask: 2, v: p.ES - p.es, msg: 'Grösstspiel = grösste Bohrung − kleinste Welle = ES − ei. Du hast es genommen.' },
    { ask: 3, v: p.EI - p.ei, msg: 'Kleinstspiel = kleinste Bohrung − grösste Welle = EI − es. Du hast ei genommen.' },
  ],
  tipps: (p) => [
    'Grenzmass = Nennmass + Abmass. 1 µm = 0,001 mm.',
    `Höchstmass Bohrung = ${p.n} + ${fmt(p.ES / 1000, 3)}. Grösstspiel: grösste Bohrung und kleinste Welle.`,
    'Grösstspiel = ES − ei. Kleinstspiel = EI − es.',
  ],
  loesung: (p) => [
    `a) ${p.n} + ${fmt(p.ES / 1000, 3)} = ${mmT(p.n + p.ES / 1000)} mm. b) ${p.n} − ${fmt(-p.ei / 1000, 3)} = ${mmT(p.n + p.ei / 1000)} mm.`,
    `c) Grösstspiel = ES − ei = ${su(p.ES)} − (${su(p.ei)}) = ${p.ES - p.ei} µm.`,
    `d) Kleinstspiel = EI − es = ${su(p.EI)} − (${su(p.es)}) = ${p.EI - p.es} µm. Beide positiv: Spielpassung.`,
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
    n1: pick(NENN), h: pick(['H7', 'H8']),
    n2: pick(NENN), w: pick(['f7', 'g6', 'h6', 'k6', 'n6']),
    n3: pick(NENN), k: pick(['H6', 'p6', 'r6', 'f7']),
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
  id: 'pa11', karte: 'passung', stufe: 1, familie: 'rechnen', title: 'Grösstspiel und Kleinstspiel', src: 'alt k9b',
  gen: () => { const Wo = -pick([0.02, 0.03, 0.05]); return { o: reihen(), n: pick([20, 25, 32, 40]), Bo: pick([0.03, 0.05, 0.1]), Wo, Wu: rd(Wo - pick([0.04, 0.06, 0.1])) }; },
  draw: (p) => B.bohrungWelle({ n: String(p.n), o: sg(p.Bo, 2), u: '0' }, { n: String(p.n), o: sg(p.Wo, 2), u: sg(p.Wu, 2) }),
  text: (p) => `Eine Bohrung ⌀${p.n} ${sg(p.Bo, 2)}/0 nimmt eine Welle ⌀${p.n} ${sg(p.Wo, 2)}/${sg(p.Wu, 2)} auf. Wie gross sind das Grösstspiel und das Kleinstspiel?`,
  asks: (p) => [
    mm('a) Grösstspiel', p.Bo - p.Wu),
    mm('b) Kleinstspiel', -p.Wo),
    artFrage('c) Welche Passungsart ist das?', p.o[2], 'Spielpassung'),
  ],
  fehler: (p) => [
    { ask: 0, v: rd(p.Bo - p.Wo), msg: 'Grösstspiel = grösste Bohrung − kleinste Welle. Du hast die grösste Welle genommen.' },
    { ask: 1, v: rd(-p.Wu), msg: 'Kleinstspiel = kleinste Bohrung − grösste Welle. Du hast die kleinste Welle genommen.' },
  ],
  tipps: () => [
    'Spiel = Bohrung − Welle.',
    'Grösstspiel: grösste Bohrung und kleinste Welle. Kleinstspiel: kleinste Bohrung und grösste Welle.',
    'Sind beide Spiele positiv, ist es eine Spielpassung.',
  ],
  loesung: (p) => [
    `a) Grösstspiel = ${mmT(p.n + p.Bo, 2)} − ${mmT(p.n + p.Wu, 2)} = ${mmT(p.Bo - p.Wu)} mm.`,
    `b) Kleinstspiel = ${p.n},00 − ${mmT(p.n + p.Wo, 2)} = ${mmT(-p.Wo)} mm.`,
    'c) Auch im ungünstigsten Fall bleibt Spiel: Spielpassung.',
  ],
});

const a12 = task<O & { n: number }>({
  id: 'pa12', karte: 'passung', stufe: 2, familie: 'rechnen', title: 'Drei Passungen auf einer Einheitsbohrung', src: 'alt k9i',
  gen: () => ({ o: reihen(), n: pick(NENN) }),
  draw: (p) => { const t = ISO[band(p.n)]; return B.felder([{ n: 'H7', lo: t.H7[0], hi: t.H7[1], art: 'B' }, { n: 'g6', lo: t.g6[0], hi: t.g6[1], art: 'W' }, { n: 'n6', lo: t.n6[0], hi: t.n6[1], art: 'W' }, { n: 'r6', lo: t.r6[0], hi: t.r6[1], art: 'W' }], { titel: `Toleranzfelder bei ⌀${p.n}` }); },
  text: (p) => { const t = ISO[band(p.n)]; return `Einheitsbohrung ⌀${p.n} H7 (0/${su(t.H7[1])} µm). Wellen: g6 (${su(t.g6[1])}/${su(t.g6[0])}), n6 (${su(t.n6[1])}/${su(t.n6[0])}), r6 (${su(t.r6[1])}/${su(t.r6[0])}). Alle Abmasse in µm.`; },
  asks: (p) => {
    const t = ISO[band(p.n)];
    return [
      um('a) H7/g6: Grösstspiel', t.H7[1] - t.g6[0]),
      um('b) H7/g6: Kleinstspiel', t.H7[0] - t.g6[1]),
      artFrage('c) H7/n6 ist eine …', p.o[2], 'Übergangspassung'),
      um('d) H7/r6: Kleinstübermass', t.r6[0] - t.H7[1]),
      um('e) H7/r6: Grösstübermass', t.r6[1] - t.H7[0]),
    ];
  },
  fehler: (p) => { const t = ISO[band(p.n)]; return [
    { ask: 0, v: t.H7[1] - t.g6[1], msg: 'Grösstspiel = ES − ei: grösste Bohrung minus kleinste Welle. Du hast es genommen.' },
    { ask: 3, v: t.r6[1] - t.H7[1], msg: 'Kleinstübermass = kleinste Welle − grösste Bohrung = ei − ES.' },
  ]; },
  tipps: () => [
    'Spiel = Bohrung − Welle. Übermass = Welle − Bohrung.',
    'Grösstspiel = ES − ei. Kleinstspiel = EI − es. Kleinstübermass = ei − ES. Grösstübermass = es − EI.',
    'Überdecken sich die Felder, ist es eine Übergangspassung.',
  ],
  loesung: (p) => { const t = ISO[band(p.n)]; return [
    `a) ${t.H7[1]} − (${su(t.g6[0])}) = ${t.H7[1] - t.g6[0]} µm. b) 0 − (${su(t.g6[1])}) = ${-t.g6[1]} µm.`,
    `c) H7/n6: Grösstspiel ${t.H7[1] - t.n6[0]} µm, Grösstübermass ${t.n6[1]} µm: Übergangspassung.`,
    `d) ${t.r6[0]} − ${t.H7[1]} = ${t.r6[0] - t.H7[1]} µm. e) ${t.r6[1]} − 0 = ${t.r6[1]} µm. Immer Übermass: Übermasspassung.`,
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
      ['H7/h6, Spielpassung', 'Diese Passung hat ein Kleinstspiel von 0. Sie hält nichts fest.'],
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
  fehler: (p) => [{ ask: 1, v: rd(-(p.Smin + p.TB + p.TW), 2), msg: 'Grösstspiel = grösste Bohrung − kleinste Welle. Die grösste Bohrung ist nicht das Nennmass, sie hat noch das obere Abmass.' }],
  tipps: () => [
    'Kleinstspiel = kleinste Bohrung − grösste Welle. Grösstspiel = grösste Bohrung − kleinste Welle.',
    'Grösste Welle = kleinste Bohrung − Kleinstspiel.',
    'Kleinste Welle = grösste Bohrung − Grösstspiel. Dann die Abmasse = Grenzmass − Nennmass.',
  ],
  loesung: (p) => {
    const Smax = p.Smin + p.TB + p.TW, gw = p.n - p.Smin, kw = p.n + p.TB - Smax;
    return [
      `a) Grösste Welle = ${p.n},00 − ${mmT(p.Smin, 2)} = ${mmT(gw, 2)} mm, also es = ${sg(-p.Smin, 2)} mm.`,
      `b) Kleinste Welle = ${mmT(p.n + p.TB, 2)} − ${mmT(Smax, 2)} = ${mmT(kw, 2)} mm, also ei = ${sg(kw - p.n, 2)} mm.`,
      `c) Toleranz = ${mmT(gw, 2)} − ${mmT(kw, 2)} = ${mmT(p.TW, 2)} mm. Probe: Toleranz Bohrung + Toleranz Welle = Grösstspiel − Kleinstspiel.`,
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
  gen: () => ({ o: reihen(), n: pick(NENN), bo: pick(['H7', 'H8']), we: pick(['f7', 'g6']) }),
  draw: (p) => { const t = ISO[band(p.n)], b = t[p.bo], w = t[p.we]; return B.felder([{ n: p.bo, lo: b[0], hi: b[1], art: 'B' }, { n: p.we, lo: w[0], hi: w[1], art: 'W' }], { titel: `⌀${p.n} ${p.bo}/${p.we}` }); },
  text: (p) => {
    const t = ISO[band(p.n)], b = t[p.bo], w = t[p.we];
    return `Ein Kollege rechnet ⌀${p.n} ${p.bo}/${p.we}: «Grösstspiel = ES − es = ${b[1]} − (${su(w[1])}) = ${b[1] - w[1]} µm. Kleinstspiel = EI − ei = 0 − (${su(w[0])}) = ${-w[0]} µm.»`;
  },
  asks: (p) => {
    const t = ISO[band(p.n)], b = t[p.bo], w = t[p.we];
    return [
      wahl('a) Was hat er falsch gemacht?', p.o[0], 'Er hat die Grenzmasse falsch gepaart', [
        ['Er hat das Vorzeichen vergessen', 'Die Vorzeichen setzt er richtig ein. Er nimmt aber die falschen Grenzen.'],
        ['Er hätte in mm rechnen müssen', 'µm sind korrekt. Die Paarung der Grenzen ist falsch.'],
        ['Er hat Bohrung und Welle vertauscht', 'Er rechnet Bohrung minus Welle, das stimmt. Nur die Grenzen passen nicht.'],
      ]),
      um('b) Richtiges Grösstspiel', b[1] - w[0]),
      um('c) Richtiges Kleinstspiel', b[0] - w[1]),
    ];
  },
  fehler: (p) => { const t = ISO[band(p.n)], b = t[p.bo], w = t[p.we]; return [
    { ask: 1, v: b[1] - w[1], msg: 'Das ist der Wert des Kollegen. Grösstspiel: grösste Bohrung (ES) und kleinste Welle (ei).' },
    { ask: 2, v: b[0] - w[0], msg: 'Das ist der Wert des Kollegen. Kleinstspiel: kleinste Bohrung (EI) und grösste Welle (es).' },
  ]; },
  tipps: () => [
    'Grösstspiel entsteht, wenn die Bohrung am grössten und die Welle am kleinsten ist.',
    'Grösstspiel = ES − ei. Kleinstspiel = EI − es.',
    'Probe: Grösstspiel − Kleinstspiel = Toleranz Bohrung + Toleranz Welle.',
  ],
  loesung: (p) => {
    const t = ISO[band(p.n)], b = t[p.bo], w = t[p.we];
    return [
      'a) Er paart die Grenzen falsch.',
      `b) Grösstspiel = ES − ei = ${b[1]} − (${su(w[0])}) = ${b[1] - w[0]} µm. c) Kleinstspiel = EI − es = 0 − (${su(w[1])}) = ${b[0] - w[1]} µm.`,
      `Probe: ${b[1] - w[0]} − ${b[0] - w[1]} = ${b[1] - w[0] - (b[0] - w[1])} µm = ${b[1] - b[0]} + ${w[1] - w[0]} µm.`,
    ];
  },
});

const a17 = task<O & { n: number; we: 'g6' | 'k6' | 'f7' }>({
  id: 'pa17', karte: 'passung', stufe: 3, familie: 'kette', title: 'Kette: von der Tabelle bis zur Passungsart',
  gen: () => ({ o: reihen(), n: pick(NENN), we: pick(['g6', 'k6', 'f7'] as const) }),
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
      um('c) Grösstspiel', b[1] - w[0]),
      artFrage('d) Welche Passungsart ist das?', p.o[3], artVon(b[0] - w[1], b[1] - w[0])),
    ];
  },
  fehler: (p) => { const t = ISO[band(p.n)], w = t[p.we]; return [{ ask: 1, v: rd(p.n + w[1] / 1000), msg: 'Das ist das Höchstmass der Welle. Mindestmass = Nennmass + unteres Abmass.' }]; },
  tipps: () => [
    'Zuerst die Zeilen H7 und die Welle suchen.',
    'Grenzmass = Nennmass + Abmass : 1000. Grösstspiel = ES − ei.',
    'Kleinstspiel = EI − es. Ist es negativ, gibt es auch Übermass: Übergangspassung.',
  ],
  loesung: (p) => {
    const t = ISO[band(p.n)], b = t.H7, w = t[p.we], smin = b[0] - w[1];
    return [
      `a) ${p.n} + ${fmt(b[1] / 1000, 3)} = ${mmT(p.n + b[1] / 1000)} mm. b) ${p.n} + (${sg(w[0] / 1000)}) = ${mmT(p.n + w[0] / 1000)} mm.`,
      `c) Grösstspiel = ${b[1]} − (${su(w[0])}) = ${b[1] - w[0]} µm.`,
      `d) Kleinstspiel = 0 − (${su(w[1])}) = ${smin} µm. ${smin >= 0 ? 'Immer Spiel: Spielpassung.' : `Negativ heisst ${-smin} µm Übermass möglich: Übergangspassung.`}`,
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
    mm('a) Kleinstmass von x', p.L - p.tL - (p.a + p.ta), 2),
    mm('b) Grösstmass von x', p.L + p.tL - p.a, 2),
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

export const AUFGABEN: Task[] = [a1, a2, a3, a4, a5, a22, a6, a7, a8, a9, a10, a11, a12, a13, a14, a15, a16, a17, a18, a19, a20, a21];
