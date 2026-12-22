// Kapitel «Materialbedingungen» (GPS-Paket G5, A16, 22.12.2026).
// Pflichtteil Ⓜ: Normen-Auszug S. 73 (2.5.10.3.6, Fig. 73/3), S. 74 (Mindestspiel), S. 101 (MML, LML, Gut- und Ausschussseite), S. 130; Tabellenbuch S. 119.
// Zusatz Ⓡ, Ⓛ (TB S. 119 nur Name) und 0Ⓜ, Flächen um eine Achse: ISO-GPS-Guide S. 124, 142–144 (K0978, K1020–K1025).
// Buchfehler s143-1 beachtet: Aussenmass LMVS = LMS − t (nicht MMS + t). F8-Abmasse aus Tabellenbuch S. 111.
// Eigene Teile und Werte. Alle Resultate werden hier gerechnet, Buchbeispiele in tests/gps-material-buch.test.ts.
import { task, type Ask, type ChoiceAsk, type NumAsk } from '../../../core/types';
import { fmt, pick } from '../../../core/zahl';
import { z, type Mod } from '../../../core/gps';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { tabelle } from '../gps-werkstatt/aufgaben';
import * as B from './bilder';

// ---------- Rechnen (Einheit frei, hier Hundertstel oder Tausendstel mm als ganze Zahl) ----------
/** Wirksames Maximum-Material-Grössenmass. */
export const mmvs = (innen: boolean, mms: number, t: number) => (innen ? mms - t : mms + t);
/** Wirksames Minimum-Material-Grössenmass. */
export const lmvs = (innen: boolean, lms: number, t: number) => (innen ? lms + t : lms - t);
/** Zulässige Abweichung mit Ⓜ beim Istmass: t + Abstand des Istmasses vom MMS. */
export const tZulM = (mms: number, t: number, ist: number) => t + Math.abs(ist - mms);
/** Dünnste Wand einer Buchse mit Ⓛ an der Bohrung, Mantel ⌀da. */
export const wandL = (da: number, lms: number, t: number) => (da - lmvs(true, lms, t)) / 2;
/** Dünnste Wand mit Ⓜ statt Ⓛ: grösste Bohrung und grösste Zusatztoleranz zusammen. */
export const wandM = (da: number, mms: number, lms: number, t: number) => (da - lms - tZulM(mms, t, lms)) / 2;
/** Bohrung F8 in µm [unteres, oberes Abmass] nach Tabellenbuch S. 111. */
export const F8: Record<number, [number, number]> = { 10: [13, 35], 16: [16, 43], 20: [20, 53], 25: [20, 53], 30: [20, 53], 40: [25, 64] };

/** Hundertstel → «12,05» (immer 2 Stellen) */
const f2 = (n: number) => (n / 100).toFixed(2).replace('.', ',');
/** Tausendstel → «20,053» */
const f3 = (n: number) => (n / 1000).toFixed(3).replace('.', ',');
/** Hundertstel kurz: «0,1» */
const k2 = (n: number) => fmt(n / 100, 2);
const mm = (k: string, n: number): NumAsk => ({ k, unit: 'mm', v: n / 100, d: 2, exakt: true });
const reihen = (n: number) => Array.from({ length: n }, () => mische(5));
const NA = 'nach Normen-Auszug';
const GUIDE = 'Zusatz, nach ISO-GPS-Guide';

// ---------- Karte «rechnen» ----------
interface P1 { d: number; T: number; t: number; k: number; o: number[][] }
const mx1 = task<P1>({
  id: 'mx1', karte: 'rechnen', stufe: 1, familie: 'rechnen', title: 'Bolzen mit Ⓜ: Wie viel Abweichung ist erlaubt?', src: `${NA} S. 73, 101, 130`,
  gen() {
    const T = pick([10, 20]);
    return { d: pick([10, 12, 16, 20]), T, t: pick([5, 10]), k: pick([2, 3, 4, 6, 7, 8]), o: reihen(1) };
  },
  draw: (p) => B.grundplatte({ d: `⌀${p.d} 0/−${k2(p.T)}`, zeile: z('rechtwinkligkeit', k2(p.t), ['A'], { zone: '⌀', mod: ['M'] }) }),
  text: (p) =>
    `Der Bolzen der Grundplatte hat ⌀${p.d} 0/−${k2(p.T)}. Seine Achse ist mit ⌀${k2(p.t)} Ⓜ rechtwinklig zu A toleriert. Ⓜ heisst Maximum-Material-Bedingung: Ist der Bolzen dünner als sein grösstes Mass, darf er schiefer stehen.`,
  asks: (p) => [
    mm('a) Maximum-Material-Mass (MMS)', p.d * 100),
    mm('b) wirksames Mass (MMVS)', mmvs(false, p.d * 100, p.t)),
    mm(`c) erlaubte Abweichung bei Istmass ${f2(p.d * 100 - p.k)} mm`, tZulM(p.d * 100, p.t, p.d * 100 - p.k)),
    mm('d) grösste erlaubte Abweichung überhaupt', p.t + p.T),
    wahl(`e) Ein Bolzen misst ${f2(p.d * 100 - p.T - 3)} mm und steht fast perfekt gerade (0,01 mm). Urteil?`, p.o[0], 'Ausschuss, der Bolzen ist zu dünn.', [
      ['Gut, denn Ⓜ erlaubt dünnere Bolzen.', 'Ⓜ vergrössert nur die geometrische Toleranz. Die Masstoleranz bleibt bindend.'],
      ['Gut, die Abweichung ist sehr klein.', 'Die Geometrie ist gut. Das Istmass liegt aber unter dem Mindestmass.'],
      ['Ausschuss, der Bolzen steht zu schief.', '0,01 mm ist erlaubt. Falsch ist das Mass, nicht die Rechtwinkligkeit.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: p.d - p.T / 100, msg: 'Das ist das Mindestmass. Am meisten Material hat ein Bolzen beim Höchstmass.' },
    { ask: 1, v: (p.d * 100 - p.t) / 100, msg: 'Falsches Vorzeichen. Ein schiefer Bolzen braucht mehr Platz: Bei der Welle kommt t dazu.' },
    { ask: 2, v: p.t / 100, msg: 'Das ist nur die eingetragene Toleranz. Der Bolzen ist dünner als MMS. Diese Differenz kommt dazu.' },
    { ask: 3, v: p.t / 100, msg: 'So viel gilt beim dicksten Bolzen. Am meisten Spielraum hat der dünnste erlaubte Bolzen.' },
  ],
  tipps: (p) => [
    'Maximum-Material-Mass = das Grenzmass mit am meisten Material. Beim Bolzen ist es das Höchstmass.',
    `Der Bolzen darf nie mehr Platz brauchen als MMVS = MMS + t.`,
    `Erlaubt ist, was bis MMVS übrig bleibt: MMVS − Istmass. Dünnster Bolzen: ${f2(p.d * 100 - p.T)} mm.`,
  ],
  loesung: (p) => {
    const M = p.d * 100, V = M + p.t, ist = M - p.k;
    return [
      `a) MMS = Höchstmass = ${f2(M)} mm.`,
      `b) MMVS = ${f2(M)} + ${f2(p.t)} = ${f2(V)} mm.`,
      `c) t_zul = ${f2(V)} − ${f2(ist)} = ${f2(V - ist)} mm. Das sind ${f2(p.t)} mm aus dem Rahmen und ${f2(p.k)} mm Zusatztoleranz.`,
      `d) Der dünnste gute Bolzen hat ${f2(M - p.T)} mm (LMS). t_zul = ${f2(V)} − ${f2(M - p.T)} = ${f2(p.t + p.T)} mm.`,
      `e) Ausschuss. ${f2(M - p.T - 3)} mm liegt unter dem Mindestmass ${f2(M - p.T)} mm. Ⓜ ändert die Grenzmasse nie.`,
    ];
  },
  loesungsbild: (p) => B.toleranzDiagramm({
    innen: false, mms: p.d, lms: p.d - p.T / 100, t: p.t / 100, stellen: 2, achse: 'Istmass des Bolzens in mm',
    punkte: [{ d: p.d - p.k / 100, f: (p.t + p.k) / 100, lab: 'c)', ok: true }],
  }),
});

interface P2 { d: number; S0: number; tB: number; tW: number; o: number[][] }
/** Mindestspiel S0, tB, tW (Hundertstel): Rest-Spiel positiv oder negativ, nie 0. */
const PAARE: [number, number, number][] = [
  [20, 5, 5], [20, 10, 5], [20, 15, 10], [20, 20, 10], [30, 10, 10], [30, 15, 10], [30, 20, 5], [30, 25, 10], [30, 30, 10], [40, 20, 10], [40, 25, 10], [40, 35, 10], [40, 30, 20],
];
const mx2 = task<P2>({
  id: 'mx2', karte: 'rechnen', stufe: 2, familie: 'kette', title: 'Deckel auf Bolzen: Passt es immer?', src: `${NA} S. 73–74, 130`,
  gen() {
    const [S0, tB, tW] = pick(PAARE);
    return { d: pick([10, 12, 16]), S0, tB, tW, o: reihen(1) };
  },
  draw: (p) => B.deckelUndBolzen({
    bohrung: { d: `⌀${k2(p.d * 100 + p.S0)} +0,1/0`, zeile: z('rechtwinkligkeit', k2(p.tB), ['A'], { zone: '⌀', mod: ['M'] }) },
    bolzen: { d: `⌀${p.d} 0/−0,1`, zeile: z('rechtwinkligkeit', k2(p.tW), ['A'], { zone: '⌀', mod: ['M'] }) },
  }),
  text: () =>
    'Der Deckel wird auf den Bolzen der Grundplatte gesteckt, bis die Flächen A aufeinander liegen. Bohrung und Bolzen dürfen beide schief stehen. Prüfe den <b>ungünstigsten Fall</b>.',
  asks: (p) => {
    const Bo = p.d * 100 + p.S0, W = p.d * 100, S = p.S0 - p.tB - p.tW;
    return [
      mm('a) Mindestspiel nur aus den Massen (beide gerade)', p.S0),
      mm('b) wirksames Mass der Bohrung (MMVS)', mmvs(true, Bo, p.tB)),
      mm('c) wirksames Mass des Bolzens (MMVS)', mmvs(false, W, p.tW)),
      { ...mm('d) Spiel im ungünstigsten Fall (Übermass mit Minus)', S), neg: true },
      wahl('e) Lassen sich alle guten Teile fügen?', p.o[0], S > 0 ? 'Ja, jedes gute Paar geht zusammen.' : 'Nein, einzelne gute Paare klemmen.', [
        S > 0
          ? ['Nein, einzelne gute Paare klemmen.', `Auch im ungünstigsten Fall bleiben ${f2(S)} mm Spiel.`]
          : ['Ja, jedes gute Paar geht zusammen.', `Im ungünstigsten Fall fehlen ${f2(-S)} mm. Das Mindestspiel aus a) reicht nicht für beide Schieflagen.`],
        ['Nein, kein einziges Paar geht zusammen.', 'Gerechnet ist nur der ungünstigste Fall. Die meisten Paare haben mehr Spiel.'],
        ['Das weiss man erst nach dem Messen.', 'MMVS gilt für jedes gute Teil. Darum sieht man es schon auf der Zeichnung.'],
      ]),
    ];
  },
  fehler: (p) => {
    const Bo = p.d * 100 + p.S0, W = p.d * 100, S = p.S0 - p.tB - p.tW;
    return [
      { ask: 1, v: (Bo + p.tB) / 100, msg: 'Falsches Vorzeichen. Eine schiefe Bohrung lässt weniger Platz frei: MMS − t.' },
      { ask: 2, v: (W - p.tW) / 100, msg: 'Falsches Vorzeichen. Ein schiefer Bolzen braucht mehr Platz: MMS + t.' },
      ...(p.S0 - p.tB !== S ? [{ ask: 3, v: (p.S0 - p.tB) / 100, msg: 'Auch die Schieflage des Bolzens braucht Platz. Ziehe beide Toleranzen ab.' }] : []),
    ];
  },
  tipps: (p) => [
    'Ungünstigster Fall: kleinste Bohrung, dickster Bolzen, beide so schief wie erlaubt.',
    'Bohrung: MMVS = MMS − t (freier Raum wird kleiner). Bolzen: MMVS = MMS + t (Platzbedarf wird grösser).',
    `Kleinste Bohrung ${f2(p.d * 100 + p.S0)} mm, dickster Bolzen ${f2(p.d * 100)} mm. Dann die zwei wirksamen Masse voneinander abziehen.`,
  ],
  loesung: (p) => {
    const Bo = p.d * 100 + p.S0, W = p.d * 100, b = Bo - p.tB, w = W + p.tW, S = b - w;
    return [
      `a) S = ${f2(Bo)} − ${f2(W)} = ${f2(p.S0)} mm (kleinste Bohrung, dickster Bolzen).`,
      `b) MMVS_B = ${f2(Bo)} − ${f2(p.tB)} = ${f2(b)} mm.`,
      `c) MMVS_W = ${f2(W)} + ${f2(p.tW)} = ${f2(w)} mm.`,
      `d) S_min = ${f2(b)} − ${f2(w)} = ${S < 0 ? '−' : ''}${f2(Math.abs(S))} mm.`,
      S > 0
        ? 'e) Ja. Der Bolzen bleibt immer innerhalb seiner Grenze, die Bohrung lässt immer mehr Platz frei.'
        : `e) Nein. Im ungünstigsten Fall fehlen ${f2(-S)} mm. Abhilfe: grössere Bohrung oder kleinere geometrische Toleranzen.`,
      'Ist die Bohrung grösser oder der Bolzen dünner, darf er schiefer stehen. Das Spiel aus d) bleibt trotzdem der kleinste Wert.',
    ];
  },
  loesungsbild: (p) => {
    const Bo = p.d * 100 + p.S0, W = p.d * 100, S = p.S0 - p.tB - p.tW;
    return B.grenzenVergleich({
      mmsB: f2(Bo), mmvsB: f2(Bo - p.tB), mmsW: f2(W), mmvsW: f2(W + p.tW), spiel: S,
      spielText: S > 0 ? `Es bleiben ${f2(S)} mm Spiel.` : `Es fehlen ${f2(-S)} mm.`,
    });
  },
});

interface P3 { m: number; D: number; s: number }
const mx3 = task<P3>({
  id: 'mx3', karte: 'rechnen', stufe: 3, familie: 'umgekehrt', knobel: true, title: 'Umgekehrt: Welche Position darf ich zulassen?', src: `${NA} S. 73–74, 130 (umgekehrt)`,
  gen() {
    const [m, D] = pick([[6, 660], [8, 900], [10, 1100]] as [number, number][]);
    return { m, D, s: pick([10, 20]) };
  },
  text: (p) =>
    `Ein Deckel sitzt auf 4 Stiftschrauben M${p.m}. Sie stecken fest im Gehäuse und haben höchstens ⌀${p.m} mm. Die Bohrungen im Deckel haben ⌀${k2(p.D)} +0,2/0. Im ungünstigsten Fall soll noch ${k2(p.s)} mm Spiel bleiben. Deckel und Gehäuse bekommen eine <b>gleich grosse</b> Positionstoleranz ⌀t Ⓜ. Zeichne zuerst eine Skizze: Bohrung und Schraube in der Draufsicht, gegeneinander verschoben.`,
  asks: (p) => {
    const ges = p.D - p.m * 100 - p.s;
    return [
      mm('a) Positionstoleranz für beide Teile zusammen', ges),
      mm('b) Toleranz t für jedes Teil', ges / 2),
      mm('c) wirksames Mass der Deckelbohrung (MMVS)', p.D - ges / 2),
      { kind: 'rahmen', k: 'd) Fülle den Rahmen für die Deckelbohrungen aus. Bezüge: Auflage A, Kante B, Kante C.', soll: [z('position', k2(ges / 2), ['A', 'B', 'C'], { zone: '⌀', mod: ['M'] })] },
      mm('e) Neu: lose Schrauben mit Mutter, in beiden Teilen dieselbe Bohrung. t pro Teil ohne Restspiel', p.D - p.m * 100),
    ] as Ask[];
  },
  fehler: (p) => {
    const ges = p.D - p.m * 100 - p.s;
    return [
      { ask: 0, v: (p.D - p.m * 100) / 100, msg: `Es soll noch ${k2(p.s)} mm Spiel bleiben. Ziehe es ab.` },
      { ask: 1, v: ges / 100, msg: 'Das ist die Summe. Deckel und Gehäuse teilen sie sich.' },
      { ask: 4, v: (p.D - p.m * 100) / 200, msg: 'Halbieren muss man nur, wenn die Schraube fest sitzt. Eine lose Schraube hat keinen eigenen Lagefehler.' },
    ];
  },
  tipps: (p) => [
    'Rechne mit der kleinsten Bohrung und der dicksten Schraube.',
    `Bohrung: D − t. Schraube: d + t. Dazwischen soll noch ${k2(p.s)} mm Spiel bleiben.`,
    'Also D − t − (d + t) = s. Bei e) hat die lose Schraube keinen Lagefehler: Jede Bohrung muss nur d freilassen.',
  ],
  loesung: (p) => {
    const d = p.m * 100, ges = p.D - d - p.s, t = ges / 2;
    return [
      `a) 2t = ${f2(p.D)} − ${f2(d)} − ${f2(p.s)} = ${f2(ges)} mm.`,
      `b) t = ${f2(ges)} : 2 = ${f2(t)} mm.`,
      `c) MMVS = ${f2(p.D)} − ${f2(t)} = ${f2(p.D - t)} mm. Kontrolle Schraube: ${f2(d)} + ${f2(t)} = ${f2(d + t)} mm, Spiel ${f2(p.s)} mm.`,
      `d) Position | ⌀${k2(t)} Ⓜ | A | B | C. Ⓜ ist sinnvoll, weil es nur ums Fügen geht: Eine grössere Bohrung darf weiter daneben liegen.`,
      `e) Die lose Schraube sucht sich ihren Platz. Jede Bohrung muss nur ⌀${f2(d)} freilassen: t = ${f2(p.D)} − ${f2(d)} = ${f2(p.D - d)} mm.`,
    ];
  },
  loesungsbild: (p) => {
    const t = (p.D - p.m * 100 - p.s) / 2;
    return B.versatzSkizze({ d: k2(p.D), dw: String(p.m), mmvs: k2(p.D - t), mitSpiel: true });
  },
});

// ---------- Karte «pruefen» ----------
interface P5 { D: number; T: number; t: number; p: number; o: number[][] }
const mx4 = task<P5>({
  id: 'mx4', karte: 'pruefen', stufe: 2, familie: 'bild', title: 'Funktionslehre: Wie dick sind die Prüfstifte?', src: `${NA} S. 73, 101`,
  gen: () => ({ D: pick([9, 11, 12]), T: pick([20, 30]), t: pick([10, 15, 25]), p: pick([40, 50, 60]), o: reihen(2) }),
  draw: (p) => B.funktionslehre({ d: `⌀${p.D} +${k2(p.T)}/0`, t: k2(p.t), p: p.p, stift: ' ?' }),
  text: (p) =>
    `Das Werkstück hat zwei Bohrungen ⌀${p.D} +${k2(p.T)}/0 mit Position ⌀${k2(p.t)} CZ Ⓜ. Die <b>Funktionslehre</b> hat zwei feste Prüfstifte. Sie prüft, ob das Gegenstück immer passt. Die Bohrungsmasse prüfst du zusätzlich mit einem Grenzlehrdorn. Rechne mit idealen Lehren (ohne Herstelltoleranz).`,
  asks: (p) => [
    mm('a) ⌀ der Prüfstifte an der Funktionslehre', mmvs(true, p.D * 100, p.t)),
    mm('b) ⌀ der Gutseite am Grenzlehrdorn', p.D * 100),
    mm('c) ⌀ der Ausschussseite am Grenzlehrdorn', p.D * 100 + p.T),
    wahl('d) Welchen Abstand bekommen die Prüfstifte?', p.o[0], `genau ${p.p} mm, wie auf der Zeichnung`, [
      [`${k2(p.p * 100 - p.t)} mm, also ${p.p} minus Toleranz`, 'Der Lagefehler steckt schon im dünneren Stift. Zweimal abziehen wäre falsch.'],
      [`${k2(p.p * 100 + p.t)} mm, also ${p.p} plus Toleranz`, 'Der Lagefehler darf in jede Richtung gehen. Die Stifte stehen in der Sollage.'],
      ['beliebig, denn die Stifte sind dünner', 'Stimmt der Abstand nicht, prüft die Lehre die falsche Lage.'],
    ]),
    wahl('e) Die Funktionslehre passt. Die Ausschussseite geht aber in eine Bohrung. Urteil?', p.o[1], 'Ausschuss, die Bohrung ist zu gross.', [
      ['Gut, die Funktionslehre entscheidet allein.', 'Die Funktionslehre prüft nur das Fügen. Die Grenzmasse gelten zusätzlich.'],
      ['Gut, Ⓜ erlaubt eine grössere Bohrung.', 'Ⓜ erlaubt mehr Lagefehler, keine grössere Bohrung als das Höchstmass.'],
      ['Nacharbeit, die Bohrung ist zu klein.', 'Die Ausschussseite hat das Höchstmass. Geht sie hinein, ist die Bohrung zu gross.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: p.D, msg: 'Mit MMS als Stift passt nur ein Teil ohne Lagefehler bei der kleinsten Bohrung. Ziehe die Positionstoleranz ab.' },
    { ask: 0, v: (p.D * 100 + p.t) / 100, msg: 'Falsches Vorzeichen: Der Stift muss in eine verschobene Bohrung passen, also dünner sein.' },
    { ask: 0, v: (p.D * 100 - p.t / 2) / 100, msg: 't ist schon ein Durchmesser. Ziehe die ganze Toleranz ab, nicht die Hälfte.' },
    { ask: 1, v: (p.D * 100 + p.T) / 100, msg: 'Das ist das Höchstmass. Es gehört zur Ausschussseite.' },
    { ask: 2, v: p.D, msg: 'Das ist das Mindestmass. Es gehört zur Gutseite.' },
  ],
  tipps: () => [
    'Der Prüfstift ist das ideale Gegenstück: so dick, dass er in jede gute Bohrung passt.',
    'Bohrung: MMVS = MMS − t. Der Stift hat das wirksame Mass MMVS.',
    'Gutseite = Mindestmass der Bohrung (MMS). Ausschussseite = Höchstmass (LMS).',
  ],
  loesung: (p) => [
    `a) MMVS = ${f2(p.D * 100)} − ${f2(p.t)} = ${f2(p.D * 100 - p.t)} mm. So dick sind die Prüfstifte.`,
    `b) Gutseite: Mindestmass = MMS = ${f2(p.D * 100)} mm. Sie muss hineingehen.`,
    `c) Ausschussseite: Höchstmass = LMS = ${f2(p.D * 100 + p.T)} mm. Sie darf nicht hineingehen.`,
    `d) Genau ${p.p} mm. Die Stifte stehen am theoretisch genauen Ort.`,
    'e) Ausschuss. Funktionslehre und Grenzlehrdorn prüfen zwei verschiedene Dinge: Lage und Mass. Beide müssen stimmen.',
    `Die Zusatztoleranz prüft die Lehre von selbst mit: Eine grössere Bohrung darf weiter daneben liegen, bis der Stift ansteht.`,
  ],
  loesungsbild: (p) => B.funktionslehre({ d: `⌀${p.D} +${k2(p.T)}/0`, t: k2(p.t), p: p.p, stift: f2(p.D * 100 - p.t), loesung: true }),
});

type Art = 'A' | 'B' | 'C' | 'D';
interface Teil { art: Art; k: number; f: number }
interface P4 { D: number; T: number; t: number; teile: Teil[]; falsch: Art; nr: number; o: number[][] }
/** A gut ohne Zusatz, B gut nur mit Zusatztoleranz, C zu weit daneben, D Bohrung zu gross. */
const teil = (art: Art, T: number, t: number): Teil => {
  if (art === 'A') return { art, k: pick([5, 7, 9, 12]), f: t - pick([3, 4, 6]) };
  if (art === 'B') { const k = T - pick([1, 3, 5]); return { art, k, f: t + pick([4, 6, 8]) }; }
  if (art === 'C') { const k = pick([3, 5, 6, 8]); return { art, k, f: t + k + pick([2, 3, 4]) }; }
  return { art, k: T + pick([3, 4, 5]), f: t - pick([1, 2, 5]) };
};
const istGut = (a: Art) => a === 'A' || a === 'B';
const DENKFEHLER: Record<'B' | 'C' | 'D', [string, string]> = {
  B: ['Die Zusatztoleranz wurde vergessen.', 'Dann wäre ein gutes Teil als Ausschuss eingetragen. Vergleiche Istmass und MMS.'],
  C: ['Die volle Masstoleranz wurde addiert.', 'Die Zusatztoleranz ist nur Istmass − MMS, nicht die ganze Masstoleranz. Prüfe, ob das hier das Problem ist.'],
  D: ['Das Höchstmass wurde nicht geprüft.', 'Dann läge das Istmass ausserhalb der Grenzmasse. Das ist bei diesem Teil nicht so.'],
};
const mx5 = task<P4>({
  id: 'mx5', karte: 'pruefen', stufe: 3, familie: 'fehler', title: 'Messprotokoll: Ein Urteil ist falsch', src: `${NA} S. 73, 101, 130`,
  gen() {
    const T = pick([20, 30]), t = pick([10, 20]);
    const arten: Art[] = ['A', 'B', 'C', 'D', pick(['A', 'B'] as const)];
    let teile: Teil[];
    do teile = mische(5).map((i) => teil(arten[i], T, t));
    while (teile.some((x, i) => teile.some((y, j) => j < i && Math.abs(x.k - y.k) < 2 && Math.abs(x.f - y.f) < 3))); // Punkte im Diagramm getrennt
    const frage = pick(['B', 'C'] as const);
    return { D: pick([9, 11, 12]), T, t, teile, falsch: pick(['B', 'C', 'D'] as const), nr: teile.findIndex((x) => x.art === frage), o: reihen(1) };
  },
  draw: (p) => B.halteplatte({ d: `⌀${p.D} +${k2(p.T)}/0`, t: k2(p.t), x: 40, y: 30 }),
  text: (p) => {
    const ix = p.teile.findIndex((x) => x.art === p.falsch);
    return `Die Bohrung der Halteplatte hat Position ⌀${k2(p.t)} Ⓜ. Ein Lernender hat fünf Teile gemessen und beurteilt (Masse in mm). <b>Genau ein Urteil ist falsch.</b>` +
      tabelle(['Teil', 'Ist-⌀', 'Positionsabw. f', 'Urteil'], p.teile.map((x, i) => [i + 1, f2(p.D * 100 + x.k), f2(x.f), (istGut(x.art) !== (i === ix)) ? 'gut' : 'Ausschuss']));
  },
  asks: (p) => {
    const ix = p.teile.findIndex((x) => x.art === p.falsch);
    const begr = (x: Teil, i: number) => {
      const zul = `erlaubt ${f2(tZulM(p.D * 100, p.t, p.D * 100 + x.k))} mm`;
      if (x.art === 'D') return `Teil ${i + 1}: ${f2(p.D * 100 + x.k)} mm ist grösser als das Höchstmass ${f2(p.D * 100 + p.T)} mm. «Ausschuss» stimmt.`;
      return `Teil ${i + 1}: ${zul}, gemessen ${f2(x.f)} mm. «${istGut(x.art) ? 'Gut' : 'Ausschuss'}» stimmt.`;
    };
    const welches: ChoiceAsk = {
      kind: 'choice', k: 'b) Welches Urteil ist falsch?', opts: p.teile.map((_, i) => `Teil ${i + 1}`), a: ix,
      why: p.teile.map((x, i) => (i === ix ? undefined : begr(x, i))),
    };
    const f = p.falsch as 'B' | 'C' | 'D';
    return [
      mm(`a) erlaubte Positionsabweichung bei Teil ${p.nr + 1}`, p.t + p.teile[p.nr].k),
      welches,
      wahl('c) Welcher Denkfehler steckt dahinter?', p.o[0], DENKFEHLER[f][0], (['B', 'C', 'D'] as const).filter((x) => x !== f).map((x) => DENKFEHLER[x])),
      { k: 'd) Wie viele Teile wären ohne Ⓜ gut?', unit: 'Teile', v: p.teile.filter((x) => x.art === 'A').length, exakt: true },
    ] as Ask[];
  },
  fehler: (p) => [
    { ask: 0, v: p.t / 100, msg: 'Das ist nur die eingetragene Toleranz. Die Bohrung ist grösser als MMS, darum kommt etwas dazu.' },
    { ask: 0, v: (p.t + p.T) / 100, msg: 'So viel gilt nur bei der grössten Bohrung (LMS). Nimm das Istmass dieses Teils.' },
    { ask: 3, v: p.teile.filter((x) => istGut(x.art)).length, msg: 'So viele sind mit Ⓜ gut. Ohne Ⓜ zählt nur die eingetragene Toleranz.' },
  ],
  tipps: (p) => [
    'Zuerst das Mass prüfen: Liegt das Istmass zwischen Mindest- und Höchstmass?',
    `Dann die Lage: erlaubt ist t + (Istmass − MMS). MMS = ${f2(p.D * 100)} mm.`,
    `Rechne für jedes Teil: ${k2(p.t)} + (Ist-⌀ − ${f2(p.D * 100)}) und vergleiche mit f.`,
  ],
  loesung: (p) => {
    const ix = p.teile.findIndex((x) => x.art === p.falsch);
    const nr = p.teile[p.nr];
    return [
      `a) t_zul = ${f2(p.t)} + (${f2(p.D * 100 + nr.k)} − ${f2(p.D * 100)}) = ${f2(p.t + nr.k)} mm.`,
      ...p.teile.map((x, i) => x.art === 'D'
        ? `Teil ${i + 1}: ⌀${f2(p.D * 100 + x.k)} > ${f2(p.D * 100 + p.T)} (Höchstmass) → Ausschuss.`
        : `Teil ${i + 1}: erlaubt ${f2(p.t + x.k)}, gemessen ${f2(x.f)} → ${istGut(x.art) ? 'gut' : 'Ausschuss'}.`),
      `b) Falsch ist Teil ${ix + 1}. Richtig wäre «${istGut(p.falsch) ? 'gut' : 'Ausschuss'}».`,
      `c) ${DENKFEHLER[p.falsch as 'B' | 'C' | 'D'][0]}`,
      `d) Ohne Ⓜ gilt immer ${f2(p.t)} mm. Dann ${p.teile.filter((x) => x.art === 'A').length === 1 ? 'ist nur 1 Teil' : 'sind nur 2 Teile'} gut. Ⓜ rettet Teile, die sich trotzdem fügen lassen.`,
    ];
  },
  loesungsbild: (p) => B.toleranzDiagramm({
    innen: true, mms: p.D, lms: p.D + p.T / 100, t: p.t / 100, stellen: 2, achse: 'Istmass der Bohrung in mm (grün = gut, magenta = Ausschuss)',
    punkte: p.teile.map((x, i) => ({ d: p.D + x.k / 100, f: x.f / 100, lab: String(i + 1), ok: istGut(x.art) })),
  }),
});

// ---------- Karte «zusatz» ----------
interface P6 { d: number; k: number; h: number; o: number[][] }
const mx6 = task<P6>({
  id: 'mx6', karte: 'zusatz', stufe: 3, familie: 'rechnen', title: 'Zusatz: Position ⌀0 Ⓜ beim Rollenbock', src: `${GUIDE} S. 144; F8 nach TB S. 111`,
  gen: () => ({ d: pick([10, 16, 20, 25, 30, 40]), k: pick([8, 12, 15, 18]), h: pick([40, 50, 60]), o: reihen(1) }),
  draw: (p) => B.rollenbock({ d: `2× ⌀${p.d} F8`, h: p.h }),
  text: (p) => {
    const [u, o] = F8[p.d];
    return `Ein gerader Bolzen steckt in beiden Bohrungen des Rollenbocks. Im Rahmen steht <b>⌀0 CZ Ⓜ</b> (GPS-Guide, Zusatzwissen). Das heisst: Bei der kleinsten Bohrung ist gar kein Lagefehler erlaubt. Der ganze Spielraum kommt aus der Masstoleranz. ⌀${p.d} F8 = +${f3(o)}/+${f3(u)}. Annahme: Jede Bohrung für sich ist gerade und rund.`;
  },
  asks: (p) => {
    const [u, o] = F8[p.d], n = p.d * 1000;
    const um = (k: string, v: number): NumAsk => ({ k, unit: 'mm', v: v / 1000, d: 3, exakt: true });
    return [
      um('a) wirksames Mass (MMVS) der Bohrungen', mmvs(true, n + u, 0)),
      um('b) grösster Achsversatz der zwei Bohrungen zueinander (beide am Höchstmass)', o - u),
      um(`c) erlaubter Achsversatz, wenn beide Bohrungen ⌀${f3(n + u + p.k)} messen`, p.k),
      wahl('d) Statt ⌀0 CZ Ⓜ steht nur Ⓔ (Hüllbedingung) hinter dem Mass. Was fehlt dann?', p.o[0], 'die Lage der Bohrungen zueinander', [
        [`das Mindestmass ${f3(n + u)} der Bohrungen`, 'Das Mindestmass gilt mit Ⓔ genauso. Es ist das Mass der idealen Hülle.'],
        [`das Höchstmass ${f3(n + o)} der Bohrungen`, 'Das Höchstmass gilt immer, mit Ⓔ und mit Ⓜ.'],
        ['die Geradheit jeder einzelnen Bohrung', 'Ⓔ begrenzt die Form der einzelnen Bohrung: Ein idealer Bolzen mit MMS muss hineinpassen.'],
      ]),
    ];
  },
  fehler: (p) => {
    const [u, o] = F8[p.d], n = p.d * 1000;
    return [
      { ask: 0, v: (n + o) / 1000, msg: 'Das ist die grösste Bohrung (LMS). MMS ist die kleinste Bohrung.' },
      { ask: 0, v: p.d, msg: 'F8 beginnt nicht beim Nennmass. Das untere Abmass kommt dazu.' },
      { ask: 1, v: (o - u) / 2000, msg: 'So weit darf eine Achse von der Sollage weg. Die zweite darf gleich weit auf die andere Seite.' },
    ];
  },
  tipps: (p) => [
    'Bohrung: MMVS = MMS − t. Hier ist t = 0.',
    'Der ideale Bolzen mit MMVS muss durch beide Bohrungen. Was die Bohrung grösser ist, darf sie versetzt sein.',
    `Jede Achse darf um die Hälfte von (Istmass − MMVS) weg. Zwei Achsen in Gegenrichtung ergeben zusammen Istmass − MMVS. MMS = ${p.d} + ${f3(F8[p.d][0])}.`,
  ],
  loesung: (p) => {
    const [u, o] = F8[p.d], n = p.d * 1000;
    return [
      `a) MMVS = ${f3(n + u)} − 0 = ${f3(n + u)} mm.`,
      `b) v_max = ${f3(n + o)} − ${f3(n + u)} = ${f3(o - u)} mm. Das ist genau die Masstoleranz.`,
      `c) v = ${f3(n + u + p.k)} − ${f3(n + u)} = ${f3(p.k)} mm.`,
      'd) Ⓔ und ⌀0 Ⓜ haben dieselbe Grenze: eine ideale Hülle mit MMS. Ⓔ gilt aber für jede Bohrung allein. CZ mit Position verlangt eine gemeinsame Hülle durch beide Bohrungen am richtigen Ort.',
    ];
  },
  loesungsbild: (p) => {
    const [u, o] = F8[p.d], n = p.d * 1000;
    return B.achsversatz({ mmvs: f3(n + u), ist: f3(n + o), versatz: `${f3(o - u)} mm` });
  },
});

const MR = ['M', 'R'] as Mod[]; // R steht nicht im Rahmen-Dialog, nur im Bild
interface P7 { N: number; T: number; t: number; f0: number; teile: { art: number; d: number; f: number }[] }
const mx7 = task<P7>({
  id: 'mx7', karte: 'zusatz', stufe: 3, familie: 'waswaere', title: 'Zusatz: Was ändert Ⓡ hinter Ⓜ?', src: `${GUIDE} S. 142; Zeichen TB S. 119`,
  gen() {
    const N = pick([10, 12, 16, 20]) * 100, T = pick([10, 20]), t = pick([15, 20, 30]);
    const k = pick([4, 6, 8]), a = pick([4, 6, 8]), b = pick([5, 7, 9]);
    const rows = [
      { art: 0, d: N - k, f: t + k - pick([2, 3]) }, // gut mit Ⓜ
      { art: 1, d: N + a, f: t - a - pick([2, 3]) }, // gut nur mit Ⓡ
      { art: 2, d: N + b, f: t - b + pick([2, 3]) }, // über MMVS
      { art: 3, d: N - T - pick([2, 4]), f: pick([2, 5]) }, // zu dünn
    ];
    return { N, T, t, f0: pick([5, 10, 12]), teile: mische(4).map((i) => rows[i]) };
  },
  draw: (p) => B.passleiste({ d: `${p.N / 100} 0/−${k2(p.T)}`, t: k2(p.t), mods: MR }),
  text: (p) =>
    `Die Passleiste muss in eine Nut passen. Hinter Ⓜ steht zusätzlich <b>Ⓡ</b> (Reziprozitätsbedingung, Zusatzwissen). Ⓡ gilt nur zusammen mit Ⓜ oder Ⓛ. Damit darf auch das <b>Mass</b> über MMS wachsen, wenn die Leiste ebener ist als verlangt. Gemessen (in mm):` +
    tabelle(['Teil', 'Dicke', 'Ebenheit'], p.teile.map((x, i) => [i + 1, f2(x.d), f2(x.f)])),
  asks: (p) => {
    const V = p.N + p.t;
    const ix = p.teile.findIndex((x) => x.art === 1);
    const why = (x: P7['teile'][0]) => [
      'Dieses Teil ist auch ohne Ⓡ gut: Die Dicke liegt in den Grenzmassen, die Zusatztoleranz reicht.',
      '',
      `${f2(x.d)} + ${f2(x.f)} = ${f2(x.d + x.f)} mm. Das ist mehr als MMVS. Ausschuss, auch mit Ⓡ.`,
      `Die Leiste ist dünner als ${f2(p.N - p.T)} mm. Das Mindestmass gilt auch mit Ⓡ.`,
    ][x.art];
    return [
      mm('a) wirksames Mass (MMVS) der Leiste', V),
      mm(`b) grösste erlaubte Dicke mit Ⓡ, wenn die Ebenheit ${f2(p.f0)} mm beträgt`, V - p.f0),
      mm('c) kleinste erlaubte Dicke mit Ⓡ', p.N - p.T),
      {
        kind: 'choice', k: 'd) Welches Teil ist nur dank Ⓡ gut?', opts: p.teile.map((_, i) => `Teil ${i + 1}`), a: ix,
        why: p.teile.map((x, i) => (i === ix ? undefined : why(x))),
      },
    ] as Ask[];
  },
  fehler: (p) => [
    { ask: 0, v: (p.N - p.t) / 100, msg: 'Die Leiste ist ein Aussenmass. Eine krumme Leiste braucht mehr Platz: MMS + t.' },
    { ask: 1, v: p.N / 100, msg: 'Das ist die Grenze ohne Ⓡ. Mit Ⓡ zählt nur noch: Dicke + Ebenheit ≤ MMVS.' },
    { ask: 2, v: (p.N - p.T - p.t) / 100, msg: 'Ⓡ erweitert das Mass nur zur Maximum-Material-Seite, also nach oben. Unten bleibt die Grenze.' },
  ],
  tipps: (p) => [
    'Die Leiste ist ein Aussenmass wie eine Welle: MMVS = MMS + t.',
    'Mit Ⓡ gilt oben nur noch eine Bedingung: Dicke + Ebenheit ≤ MMVS. Unten gilt weiter das Mindestmass.',
    `Rechne für jedes Teil Dicke + Ebenheit und vergleiche mit ${f2(p.N + p.t)}. Prüfe danach, ob die Dicke über ${f2(p.N)} liegt.`,
  ],
  loesung: (p) => {
    const V = p.N + p.t;
    const urteil = (x: P7['teile'][0]) => ['gut mit Ⓜ, Ⓡ nicht nötig', 'gut, aber nur dank Ⓡ (Dicke über MMS)', 'Ausschuss, über MMVS', 'Ausschuss, zu dünn'][x.art];
    return [
      `a) MMVS = ${f2(p.N)} + ${f2(p.t)} = ${f2(V)} mm.`,
      `b) d_max = ${f2(V)} − ${f2(p.f0)} = ${f2(V - p.f0)} mm. Nur mit Ⓜ wäre bei ${f2(p.N)} mm Schluss.`,
      `c) d_min = LMS = ${f2(p.N - p.T)} mm. Diese Grenze bleibt immer.`,
      ...p.teile.map((x, i) => `Teil ${i + 1}: ${f2(x.d)} + ${f2(x.f)} = ${f2(x.d + x.f)} mm → ${urteil(x)}.`),
      `d) Teil ${p.teile.findIndex((x) => x.art === 1) + 1}. Ⓡ verschiebt unbenutzte Ebenheitstoleranz zum Mass.`,
    ];
  },
  loesungsbild: (p) => B.leistenZustaende({
    mmvs: f2(p.N + p.t),
    z: [{ d: f2(p.N), f: f2(p.t) }, { d: f2(p.N + p.t), f: '0,00' }, { d: f2(p.N - p.T), f: f2(p.t + p.T) }],
  }),
});

interface P8 { da: number; di: number; T: number; t: number; o: number[][] }
const mx8 = task<P8>({
  id: 'mx8', karte: 'zusatz', stufe: 3, familie: 'kette', title: 'Zusatz: Mindestwanddicke sichern mit Ⓛ', src: `${GUIDE} S. 143; Zeichen TB S. 119`,
  gen() {
    const da = pick([40, 50, 60]);
    return { da, di: da - pick([10, 12, 16]), T: pick([10, 20]), t: pick([10, 20]), o: reihen(1) };
  },
  draw: (p) => B.buchse({ da: `⌀${p.da} 0/−0,1`, di: `⌀${p.di} +${k2(p.T)}/0`, t: k2(p.t), mod: 'L' }),
  text: (p) =>
    `Die Wand der Buchse muss einen Innendruck aushalten. Hinter der Koaxialität ⌀${k2(p.t)} steht <b>Ⓛ</b> (Minimum-Material-Bedingung, Zusatzwissen). Die volle Zusatztoleranz gibt es hier bei der <b>kleinsten</b> Bohrung. Gesucht ist die dünnste mögliche Wand. Annahme: Mantel und Bohrung sind ideal rund und gerade, der Mantel hat sein Mindestmass.`,
  asks: (p) => {
    const Da = p.da * 100 - 10, M = p.di * 100, L = M + p.T;
    return [
      mm('a) wirksames Minimum-Material-Mass (LMVS) der Bohrung', lmvs(true, L, p.t)),
      { ...mm('b) dünnste Wand mit Ⓛ', wandL(Da, L, p.t)), d: 3 },
      mm('c) erlaubte Koaxialität bei der kleinsten Bohrung', p.t + p.T),
      { ...mm('d) Was wäre mit Ⓜ statt Ⓛ? Dünnste Wand', wandM(Da, M, L, p.t)), d: 3 },
      wahl('e) Welche Regel stimmt?', p.o[0], 'Ⓛ sichert die Wanddicke, Ⓜ sichert das Fügen.', [
        ['Ⓜ sichert die Wanddicke, Ⓛ sichert das Fügen.', 'Umgekehrt. Mit Ⓜ wurde die Wand in d) dünner.'],
        ['Ⓛ gilt nur für Bohrungen, Ⓜ nur für Wellen.', 'Beide gehen bei Innen- und Aussenmassen. Es zählt die Funktion.'],
        ['Ⓛ macht die Bohrung kleiner, Ⓜ macht sie grösser.', 'Die Grenzmasse bleiben gleich. Es ändert nur die erlaubte Abweichung.'],
      ]),
    ];
  },
  fehler: (p) => {
    const Da = p.da * 100 - 10, M = p.di * 100, L = M + p.T;
    return [
      { ask: 0, v: (M - p.t) / 100, msg: 'Das ist MMVS (für Ⓜ). Bei Ⓛ rechnest du von LMS aus nach aussen: LMS + t.' },
      { ask: 1, v: (Da - lmvs(true, L, p.t)) / 100, msg: 'Das sind beide Wände zusammen. Teile durch 2.' },
      { ask: 1, v: (Da - L) / 200, msg: 'So dick ist die Wand ohne Versatz. Die Bohrung darf noch um t : 2 daneben liegen.' },
      { ask: 2, v: p.t / 100, msg: 'Das gilt bei der grössten Bohrung (LMS). Bei der kleinsten Bohrung kommt die ganze Masstoleranz dazu.' },
    ];
  },
  tipps: (p) => [
    'Die Wand wird dünn, wenn die Bohrung gross ist und daneben liegt.',
    `Minimum-Material-Mass der Bohrung = Höchstmass ${f2(p.di * 100 + p.T)} mm. LMVS = LMS + t.`,
    `s = (Mantel − LMVS) : 2, Mantel ${f2(p.da * 100 - 10)} mm. Mit Ⓜ hat die grösste Bohrung zusätzlich noch die grösste Abweichung t + Masstoleranz.`,
  ],
  loesung: (p) => {
    const Da = p.da * 100 - 10, M = p.di * 100, L = M + p.T, V = lmvs(true, L, p.t);
    const s3 = (n: number) => fmt(n / 100, 3);
    return [
      `a) LMVS = ${f2(L)} + ${f2(p.t)} = ${f2(V)} mm.`,
      `b) s_min = (${f2(Da)} − ${f2(V)}) : 2 = ${s3(wandL(Da, L, p.t))} mm.`,
      `c) t_zul = ${f2(V)} − ${f2(M)} = ${f2(V - M)} mm. Die kleinere Bohrung darf weiter daneben liegen, die Wand bleibt gleich dick.`,
      `d) Mit Ⓜ darf die grösste Bohrung ${f2(p.t + p.T)} mm Koaxialität haben: s_min = (${f2(Da)} − ${f2(L)} − ${f2(p.t + p.T)}) : 2 = ${s3(wandM(Da, M, L, p.t))} mm. Das ist ${s3(p.T / 2)} mm dünner.`,
      'e) Ⓛ, wenn genug Material bleiben muss. Ⓜ, wenn sich Teile fügen lassen müssen.',
      'Im GPS-Guide (S. 143) steht Ⓛ auch beim Bezug. Darum zieht das Buch beim Mantel ebenfalls eine Toleranz ab.',
    ];
  },
  loesungsbild: (p) => {
    const Da = p.da * 100 - 10, L = p.di * 100 + p.T;
    return B.wanddicke({ lmvs: f2(L + p.t), da: f2(Da), s: fmt(wandL(Da, L, p.t) / 100, 3) });
  },
});

interface P9 { n: 4 | 6; e: number; t: number; o: number[][] }
const mx9 = task<P9>({
  id: 'mx9', karte: 'zusatz', stufe: 2, familie: 'bild', title: 'Zusatz: Position ebener Flächen zu einer Achse', src: `${GUIDE} S. 124; NA S. 132, 134, 138`,
  gen: () => ({ n: pick([4, 6] as const), e: pick([12, 15, 17, 18]), t: pick([10, 20, 30]), o: reihen(3) }),
  draw: (p) => B.flaechenNabe({ n: p.n, e: p.e, t: k2(p.t), bohrung: '⌀16 H7', mod: 'CZ' }),
  text: (p) =>
    `Die Nabe hat ${p.n} ebene Schlüsselflächen. Alle sollen gleich weit von der Bohrungsachse A liegen. Die Position gilt hier für <b>Flächen</b>, nicht für eine Achse. Der Abstand ${p.e} ist theoretisch genau${p.n === 6 ? ', die Winkel auch' : '. Die Winkel 90° gelten auch ohne Eintrag als theoretisch genau'}.`,
  asks: (p) => [
    wahl('a) Welche Zone hat eine Fläche?', p.o[0], `zwei parallele Ebenen im Abstand ${k2(p.t)}`, [
      [`ein Zylinder ⌀${k2(p.t)} um die Achse A`, 'Vor dem Wert steht kein ⌀. Toleriert ist eine ebene Fläche, keine Achse.'],
      [`zwei parallele Ebenen im Abstand ${k2(2 * p.t)}`, `${k2(p.t)} ist die ganze Breite der Zone, nicht der Abstand auf jeder Seite.`],
      [`ein Ring um A mit der Breite ${k2(p.t)}`, 'Einen Ring gibt es bei Rundheit und Lauf, nicht bei ebenen Flächen.'],
    ]),
    { k: 'b) grösster erlaubter Abstand einer Fläche zu A', unit: 'mm', v: (p.e * 100 + p.t / 2) / 100, d: 3, exakt: true },
    mm('c) grösste Schlüsselweite (zwei gegenüberliegende Flächen)', 2 * p.e * 100 + p.t),
    wahl('d) Was wäre mit SZ statt CZ?', p.o[1], 'Die Winkel zwischen den Flächen wären frei.', [
      ['Der Abstand der Flächen zu A wäre frei.', 'Der Bezug A und das genaue Mass bleiben. Jede Zone liegt weiter im richtigen Abstand.'],
      ['Die Toleranz würde auf alle Flächen aufgeteilt.', 'Jede Fläche hat immer ihre eigene Zone mit der vollen Breite.'],
      ['Die Flächen dürften schief zur Achse A stehen.', 'Jede Zone liegt parallel zur Achse A, auch mit SZ.'],
    ]),
    wahl('e) Was bleibt auch mit CZ und Bezug A frei?', p.o[2], 'die Drehlage der Flächen um A', [
      ['der Abstand der Flächen zu A', `Der Abstand ${p.e} zur Achse A ist theoretisch genau festgelegt.`],
      ['die Winkel zwischen den Flächen', 'CZ bindet die Zonen zueinander. Die Winkel sind fest.'],
      ['die Ebenheit der einzelnen Fläche', 'Die Fläche muss ganz in ihrer Zone liegen. Damit ist auch die Ebenheit begrenzt.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 1, v: (p.e * 100 + p.t) / 100, msg: 'Die Zone liegt symmetrisch zur Sollfläche. Nach aussen geht nur die Hälfte.' },
    { ask: 2, v: (2 * p.e * 100 + 2 * p.t) / 100, msg: 'Jede Fläche darf nur um t : 2 nach aussen. Zwei Flächen ergeben zusammen t.' },
  ],
  tipps: () => [
    'Ohne ⌀ vor dem Wert: Die Zone liegt zwischen zwei parallelen Ebenen.',
    'Die Zone liegt symmetrisch zur Sollfläche: t : 2 nach innen, t : 2 nach aussen.',
    'CZ bindet die Zonen auch untereinander (NA S. 132). SZ trennt sie (NA S. 134).',
  ],
  loesung: (p) => [
    `a) Zwei parallele Ebenen im Abstand ${k2(p.t)} mm, je ${fmt(p.t / 200, 3)} mm innen und aussen an der Sollfläche.`,
    `b) e_max = ${p.e} + ${k2(p.t)} : 2 = ${fmt(p.e + p.t / 200, 3)} mm.`,
    `c) SW_max = 2 · ${p.e} + ${k2(p.t)} = ${f2(2 * p.e * 100 + p.t)} mm.`,
    'd) SZ trennt die Zonen. Jede liegt nur zu A richtig, die Winkel zwischen den Flächen sind nicht mehr gebunden.',
    'e) Ein einziger Bezug (Achse) sperrt das Drehen um sich selbst nicht. Dafür braucht es einen zweiten Bezug, z. B. eine Nut.',
  ],
  loesungsbild: (p) => B.flaechenNabe({ n: p.n, e: p.e, t: k2(p.t), bohrung: '⌀16 H7', mod: 'CZ', zonen: true }),
});

export const AUFGABEN = [mx1, mx2, mx3, mx4, mx5, mx6, mx7, mx8, mx9];
