// GPS vertieft, Teil 4: ISO 14405-1/-2/-3 nach Normen-Auszug 2.5.10–2.5.12 (Tab. 70/1, Fig. 76/1, 77/1, 77/2, Tab. 79/1, 79/2),
// SQ rechnen (Formel ISO-GPS-Guide S. 28 und 55: Nenner n − 1) und zwei Allgemeintoleranzen (TB S. 112 und S. 398).
// Eigene Teile und Werte. Normnummern nur in Text, Bild und Erklärung, nie in den Antworten.
import { task, type Fehler, type NumAsk, type Task } from '../../../core/types';
import { fmt, pick } from '../../../core/zahl';
import { mische, wahl } from './aufgaben';
import * as B from './bilder14405';
import * as V from './bilderVertieft';
import * as G from './bilderGrund';

const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const o3 = () => [mische(5), mische(5), mische(5)];
const mm = (x: number, d = 2) => fmt(x, d);
const ex = (k: string, unit: string, v: number, d: number): NumAsk => ({ k, unit, v, exakt: true, d });

// ---------- SQ: Standardabweichung der Grössenmasse ----------
interface Sq { v: number[]; n: number }
/** Messwerte in Hundertstel mm. SA liegt auf dem 0,01-Raster, SQ ist mindestens 4 µm. */
function sqReihe(): Sq {
  for (let t = 0; t < 20000; t++) {
    const n = pick([5, 6, 8]), nenn = pick([20, 25, 32, 40]) * 100;
    const v = Array.from({ length: n }, () => nenn + rnd(-9, 9));
    if (new Set(v).size < n - 1) continue;
    if (v.reduce((a, b) => a + b, 0) % n !== 0) continue;
    if (sqUm(v) < 4) continue;
    return { v, n };
  }
  throw new Error('keine Messreihe');
}
const saH = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
/** Abweichungen in µm (ganze Zehner, weil SA auf 0,01 mm liegt). */
const abwUm = (v: number[]) => v.map((x) => Math.round((x - saH(v)) * 10));
const quadSumme = (v: number[]) => abwUm(v).reduce((a, d) => a + d * d, 0);
const sqUm = (v: number[]) => Math.sqrt(quadSumme(v) / (v.length - 1));

// ---------- Allgemeintoleranzen (TB S. 112: ISO 2768-1; TB S. 398: ISO 13920) ----------
/** Grenzabmass ± nach ISO 2768-1, Klasse m (Längenmasse). */
export const ab2768m = (l: number) => (l <= 6 ? 0.1 : l <= 30 ? 0.2 : l <= 120 ? 0.3 : l <= 400 ? 0.5 : 0.8);
/** Grenzabmass ± nach ISO 13920, Klasse B (Längenmasse). */
export const ab13920B = (l: number) => (l <= 30 ? 1 : l <= 120 ? 2 : l <= 400 ? 2 : 3);

// ---------- Modifikatoren am linearen Grössenmass (NA Tab. 70/1) ----------
type ModId = 'E' | 'L' | 'ACS' | 'ALS' | 'CT' | 'UF' | 'F' | 'Z';
const BED: Record<ModId | 'SCS' | 'N2' | 'N3', string> = {
  E: 'Die Hülle mit dem Maximum-Material-Mass gilt',
  L: 'Gilt in jedem beliebigen Teilstück dieser Länge',
  ACS: 'Gilt in jedem beliebigen Querschnitt',
  ALS: 'Gilt in jedem beliebigen Längsschnitt',
  SCS: 'Gilt nur in einem festgelegten Querschnitt',
  CT: 'Die Elemente gelten zusammen als ein Element',
  UF: 'Die Teilflächen werden zu einem Element vereinigt',
  F: 'Gilt im freien Zustand, ohne Einspannkräfte',
  Z: 'Gilt nur im Bereich zwischen A und B',
  N2: 'Die Angabe gilt für zwei einzelne Elemente',
  N3: 'Die Angabe gilt für drei einzelne Elemente',
};
const MERK: Record<string, string> = {
  GN: 'Kleinstes umschriebenes Geometrieelement',
  GX: 'Grösstes einbeschriebenes Geometrieelement',
  GG: 'Totale kleinste Abweichungsquadrate',
  GC: 'Minimax-Assoziationskriterium',
  SA: 'Mittleres Grössenmass',
  SM: 'Median-Grössenmass',
  SD: 'Mittelwert aus kleinstem und grösstem',
  SX: 'Grösstes Grössenmass',
};
const MERK_FALSCH: Record<string, string[]> = { GN: ['GX', 'GG', 'GC'], GG: ['GC', 'GN', 'GX'], SA: ['SM', 'SD', 'SX'] };
interface ModV { id: ModId; zeichen: string; falsch: (keyof typeof BED)[]; sym?: string; bunde?: 1 | 2 | 3; teile: (m: string) => string[]; warum: string }
const MODV: ModV[] = [
  { id: 'E', zeichen: 'Ⓔ', falsch: ['CT', 'ACS', 'F'], teile: (m) => [m, '(E)'], warum: 'Ⓔ ist die Hüllbedingung: Das Zweipunktmass muss stimmen, und das Teil darf die ideale Hülle mit dem Maximum-Material-Mass nirgends durchstossen.' },
  { id: 'L', zeichen: '/10', falsch: ['ACS', 'ALS', 'SCS'], sym: 'GG', teile: (m) => [m, '(GG)', '/10'], warum: '«/10» heisst: beliebiger eingeschränkter Teilbereich von 10 mm Länge. Das Merkmal muss in jedem solchen Teilstück stimmen.' },
  { id: 'ACS', zeichen: 'ACS', falsch: ['ALS', 'SCS', 'L'], sym: 'GN', teile: (m) => [m, '(GN)', 'ACS'], warum: 'ACS = beliebiger Querschnitt (any cross section). Das globale Merkmal wird in jedem Querschnitt einzeln ausgewertet.' },
  { id: 'ALS', zeichen: 'ALS', falsch: ['ACS', 'SCS', 'L'], sym: 'GN', teile: (m) => [m, '(GN)', 'ALS'], warum: 'ALS = beliebiger Längsschnitt (any longitudinal section). Das Merkmal wird in jedem Längsschnitt ausgewertet.' },
  { id: 'CT', zeichen: 'CT', falsch: ['UF', 'N2', 'E'], bunde: 2, teile: (m) => [`2× ${m}`, '(E)', 'CT'], warum: 'CT = gemeinsam toleriertes Grössenmasselement. «2×» nennt die Anzahl, CT am Ende fasst die zwei Bunde zu einem Element zusammen (NA 2.5.10.3.9).' },
  { id: 'UF', zeichen: 'UF', falsch: ['CT', 'N3', 'Z'], sym: 'GN', bunde: 3, teile: (m) => ['UF', `3× ${m}`, '(GN)'], warum: 'UF = vereinigtes Grössenmasselement. Die drei Bunde werden zu einem einzigen Element vereinigt, z. B. ein unterbrochener Zylinder.' },
  { id: 'F', zeichen: 'Ⓕ', falsch: ['E', 'SCS', 'Z'], sym: 'SA', teile: (m) => [m, '(LP)', '(SA)', '(F)'], warum: 'Ⓕ = Bedingung des freien Zustands. Bei nicht formstabilen Teilen gilt das Mass ohne Kräfte durch Einspannen (NA 2.5.10.3.8, ISO 10579).' },
  { id: 'Z', zeichen: 'A ↔ B', falsch: ['L', 'SCS', 'ALS'], teile: (m) => [m, 'A', '<>', 'B'], warum: 'Der Doppelpfeil zwischen A und B heisst «zwischen»: Die Angabe gilt nur für den Bereich von A bis B.' },
];

// ---------- Winkelgrössenmass (NA Tab. 79/1 und 79/2) ----------
type WId = '/15' | 'SCS' | 'F' | 'GG' | 'GC' | 'LG' | 'LC';
const WBED: Record<WId | 'CT', string> = {
  '/15': 'Gilt in jedem beliebigen Teilstück von 15 mm',
  SCS: 'Gilt nur in einem festgelegten Querschnitt',
  F: 'Gilt im freien Zustand, ohne Einspannkräfte',
  CT: 'Mehrere Winkelelemente gelten als ein Element',
  GG: 'Globales Winkelmass, kleinste Abweichungsquadrate',
  GC: 'Globales Winkelmass, Minimax-Kriterium',
  LG: 'Zwei-Linien-Winkelmass, kleinste Abweichungsquadrate',
  LC: 'Zwei-Linien-Winkelmass, Minimax-Kriterium',
};
interface WV { id: WId; art: 'kegel' | 'keil'; zeichen: string; tok: string; falsch: (WId | 'CT')[]; warum: string }
const WV: WV[] = [
  { id: '/15', art: 'keil', zeichen: '/15', tok: '/15', falsch: ['SCS', 'F', 'CT'], warum: '«/15» = beliebiger beschränkter Teilbereich mit linearem Abstand 15 mm. Der Winkel muss in jedem 15 mm langen Stück stimmen (Tab. 79/2).' },
  { id: 'SCS', art: 'keil', zeichen: 'SCS', tok: 'SCS', falsch: ['/15', 'F', 'CT'], warum: 'SCS = festgelegte Querschnittsfläche. Nur beim prismatischen Element (Keil) anwendbar, beim Kegel nicht (Tab. 79/2).' },
  { id: 'F', art: 'kegel', zeichen: 'Ⓕ', tok: '(F)', falsch: ['SCS', '/15', 'CT'], warum: 'Ⓕ = Bedingung des freien Zustands (ISO 10579): Der Winkel gilt ohne Kräfte durch Einspannen.' },
  { id: 'GG', art: 'kegel', zeichen: 'GG', tok: '(GG)', falsch: ['GC', 'LG', 'LC'], warum: 'G = global (ganzes Element), zweiter Buchstabe G = Gauss, also kleinste Abweichungsquadrate (Tab. 79/1).' },
  { id: 'GC', art: 'kegel', zeichen: 'GC', tok: '(GC)', falsch: ['GG', 'LG', 'LC'], warum: 'G = global, C = Chebyshev, also Minimax-Kriterium (Tab. 79/1).' },
  { id: 'LG', art: 'keil', zeichen: 'LG', tok: '(LG)', falsch: ['LC', 'GG', 'GC'], warum: 'L = Zwei-Linien-Winkelgrössenmass (örtlich), G = kleinste Abweichungsquadrate (Tab. 79/1).' },
  { id: 'LC', art: 'kegel', zeichen: 'LC', tok: '(LC)', falsch: ['LG', 'GG', 'GC'], warum: 'L = Zwei-Linien-Winkelgrössenmass, C = Minimax. Das ist auch der Standard, wenn kein Zeichen steht (Tab. 79/1).' },
];
const WTOL: [string, number][] = [['±1°', 1], ['±0,5°', 0.5], ['±0°30′', 0.5], ['±2°', 2], ['±0°15′', 0.25]];
const wFalsch = (ids: (WId | 'CT')[]) => ids.map((i) => [WBED[i], `Das bedeutet ein anderes Zeichen.`] as [string, string]);

export const AUFGABEN4: Task[] = [
  // ===== SQ rechnen =====
  task<Sq & { o: number[][] }>({
    id: 'm50', karte: 'rangordnung', stufe: 3, familie: 'rechnen', title: 'Standardabweichung SQ rechnen',
    src: 'nach Swissmem ISO-GPS-Guide S. 28 (Formel SQ); Normen-Auszug Tab. 69/1',
    gen: () => ({ ...sqReihe(), o: o3() }),
    draw: (p) => V.messreihe(p.v.map((x) => mm(x / 100)), [`⌀${mm(Math.round(saH(p.v) / 100), 0)} ±0,1`, '(LP)', '(SQ)']),
    text: (p) => `Ein Zylinder ⌀${mm(Math.round(saH(p.v) / 100), 0)} ±0,1 mit dem Zusatz SQ im Kreis. Zweipunktgrössenmass an ${p.n} Messstellen, in mm: <b>${p.v.map((x) => mm(x / 100)).join(' · ')}</b><br>Bestimme a) das mittlere Grössenmass SA in mm und b) die Standardabweichung SQ in µm (Nenner n − 1, Taschenrechner σn−1).`,
    asks: (p) => [ex('a) SA', 'mm', saH(p.v) / 100, 2), { k: 'b) SQ', unit: 'µm', v: sqUm(p.v), tol: 0.012, d: 1 }],
    fehler: (p): Fehler[] => [
      { ask: 1, v: Math.sqrt(quadSumme(p.v) / p.n), msg: 'Du hast durch n geteilt. Die Formel teilt durch n − 1 (Taschenrechner σn−1).' },
      { ask: 1, v: quadSumme(p.v) / (p.n - 1), msg: 'Die Wurzel fehlt. SQ ist die Wurzel aus der Summe der Quadrate geteilt durch n − 1.' },
    ],
    tipps: () => [
      'Zuerst SA (Mittelwert), dann die Abweichung jedes Werts von SA.',
      'Rechne die Abweichungen in µm (0,01 mm = 10 µm). Quadriere sie und zähle sie zusammen.',
      'SQ = √(Σ(xᵢ − SA)² : (n − 1)). Mit dem Taschenrechner: Statistik-Modus, σn−1 (oft «s» oder «sx»).',
    ],
    loesung: (p) => {
      const d = abwUm(p.v), q = quadSumme(p.v), n = p.n, s = sqUm(p.v);
      return [
        `SA = Summe : n = ${mm(p.v.reduce((a, b) => a + b, 0) / 100)} : ${n} = ${mm(saH(p.v) / 100)} mm`,
        `Abweichungen xᵢ − SA in µm: ${d.map((x) => (x > 0 ? '+' : '') + x).join(' · ')}`,
        `Quadrate: ${d.map((x) => x * x).join(' + ')} = ${q} µm²`,
        `SQ = √(${q} : ${n - 1}) = √${fmt(q / (n - 1), 1)} = ${fmt(s, 1)} µm = ${fmt(s / 1000, 4)} mm`,
        `Mit n statt n − 1 käme ${fmt(Math.sqrt(q / n), 1)} µm heraus. Hinweis: Das Winkelbeispiel im Guide (S. 55, 0,25879°) ist mit n gerechnet; mit der Formel des Guides (n − 1) ergibt es 0,2745°.`,
      ];
    },
  }),

  // ===== Zwei Allgemeintoleranzen auf einer Zeichnung =====
  task<{ a: number; b: number; c: number; buch: boolean; o: number[][] }>({
    id: 'm51', karte: 'allgemeines', stufe: 3, familie: 'rechnen', title: 'Zwei Allgemeintoleranzen: welche gilt?',
    src: 'nach Swissmem ISO-GPS-Guide S. 13 (Grundsatz der allgemeinen Spezifikation); TB S. 112 und S. 398',
    gen: () => {
      const buch = Math.random() < 0.35;
      return buch ? { a: 16.5, b: 33, c: 66, buch, o: o3() } : { a: pick([12, 18, 22, 25, 28]), b: pick([35, 40, 45, 50, 55]), c: pick([70, 80, 90, 100, 110]), buch, o: o3() };
    },
    draw: (p) => B.konsole(p.a, p.b, p.c),
    text: (p) => `Geschweisste Konsole${p.buch ? ' (Masse wie im Beispiel des Guides)' : ''}. Auf der Zeichnung stehen zwei Allgemeintoleranzen, ohne Angabe, wofür welche gilt. Nimm die Tabellen im Tabellenbuch (Allgemeintoleranzen für Längenmasse und für Schweisskonstruktionen).`,
    asks: (p) => [
      ex(`a) Mass ${mm(p.a, 1)}: Grenzabmass ± nach ISO 2768-m`, 'mm', ab2768m(p.a), 1),
      ex(`b) Mass ${mm(p.a, 1)}: Grenzabmass ± nach ISO 13920-B`, 'mm', ab13920B(p.a), 0),
      wahl('c) Welche Allgemeintoleranz muss eingehalten werden?', p.o[0], 'Nur die tolerantere, also die Schweisstoleranz B', [
        ['Nur die strengere, also die Klasse m', 'Nein. Bei zwei widersprüchlichen allgemeinen Spezifikationen ohne Zuordnung muss nur die tolerantere eingehalten werden.'],
        ['Beide zugleich, es gilt jeweils die engere', 'Nein. Das wäre die strengere. Der Grundsatz sagt: nur die tolerantere.'],
        ['Keine, jedes Mass braucht eine eigene Toleranz', 'Nein. Allgemeintoleranzen gelten für Masse ohne eigene Toleranz. Nur die Wahl ist hier mehrdeutig.'],
      ]),
      ex(`d) Mass ${mm(p.c, 0)}: Höchstmass nach der geltenden Toleranz`, 'mm', p.c + ab13920B(p.c), 0),
    ],
    fehler: (p) => [
      { ask: 0, v: 2 * ab2768m(p.a), msg: 'Das ist das ganze Toleranzfeld (oben und unten). Gefragt ist das Grenzabmass ±.' },
      { ask: 3, v: p.c + ab2768m(p.c), msg: 'Das ist nach Klasse m. Es gilt aber die tolerantere Schweisstoleranz B.' },
    ],
    tipps: (p) => [
      'Grundsatz der allgemeinen Spezifikation: Widersprechen sich zwei Allgemeintoleranzen ohne Zuordnung, muss nur die tolerantere eingehalten werden.',
      `Suche den Nennmassbereich: ${mm(p.a, 1)} liegt in «über 6 bis 30» (Klasse m) bzw. «bis 30» (Schweissen).`,
      `TB: Klasse m: über 6 bis 30 → ±0,2, über 30 bis 120 → ±0,3. Schweissen B: bis 30 → ±1, über 30 bis 120 → ±2.`,
    ],
    loesung: (p) => [
      `a) ${mm(p.a, 1)} mm, Klasse m (über 6 bis 30): ±${mm(ab2768m(p.a), 1)} mm`,
      `b) ${mm(p.a, 1)} mm, Schweissen Klasse B (bis 30): ±${mm(ab13920B(p.a), 0)} mm`,
      `Vergleich aller Masse: ${[p.a, p.b, p.c].map((l) => `${mm(l, 1)}: ±${mm(ab2768m(l), 1)} gegen ±${mm(ab13920B(l), 0)}`).join(' · ')} (mm). Die Schweisstoleranz B ist überall toleranter.`,
      'c) Es muss nur die tolerantere eingehalten werden, also Klasse B (Grundsatz der allgemeinen Spezifikation, ISO 8015).',
      `d) Höchstmass = ${mm(p.c, 0)} + ${mm(ab13920B(p.c), 0)} = ${mm(p.c + ab13920B(p.c), 0)} mm`,
    ],
  }),

  // ===== Modifikator am Grössenmass deuten (Bild) =====
  task<{ i: number; d: number; t: string; o: number[][] }>({
    id: 'm52', karte: 'modifikatoren', stufe: 2, familie: 'bild', title: 'Mass-Spezifikation lesen', src: 'nach Normen-Auszug Tab. 70/1 (2.5.10)',
    gen: () => ({ i: rnd(0, MODV.length - 1), d: pick([24, 32, 40]), t: pick(['±0,05', '±0,1']), o: o3() }),
    draw: (p) => { const v = MODV[p.i]; return B.welleSpez(v.teile(`⌀${p.d} ${p.t}`), { bunde: v.bunde, zwischen: v.id === 'Z' }); },
    text: (p) => `Am Durchmesser der Welle steht eine Mass-Spezifikation mit Zusätzen. Lies sie von links nach rechts.`,
    asks: (p) => {
      const v = MODV[p.i];
      const a = [wahl(`a) Was bedeutet «${v.zeichen}»?`, p.o[0], BED[v.id], v.falsch.map((f) => [BED[f], 'Das bedeutet ein anderes Zeichen.'] as [string, string]))];
      if (v.sym) a.push(wahl(`b) Was bedeutet das eingekreiste ${v.sym}?`, p.o[1], MERK[v.sym], MERK_FALSCH[v.sym].map((f) => [MERK[f], `Das wäre ${f}.`] as [string, string])));
      return a;
    },
    tipps: (p) => {
      const v = MODV[p.i];
      return ['Zuerst steht die Anzahl (z. B. 2×) oder UF, dann Nennmass und Toleranz.', 'Dann folgen die Merkmale im Kreis (z. B. GN, LP) und am Schluss die Zusätze (ACS, ALS, /Länge, CT, Ⓕ, zwischen).', `Gesucht ist «${v.zeichen}». Nachschlagen: Normen-Auszug Tab. 70/1.`];
    },
    loesung: (p) => {
      const v = MODV[p.i];
      return [`a) ${BED[v.id]}.`, v.warum, ...(v.sym ? [`b) ${v.sym} = ${MERK[v.sym]}.`] : [])];
    },
  }),

  // ===== ±-Abstand mehrdeutig (Bild) =====
  task<{ m: string; o: number[][] }>({
    id: 'm53', karte: 'abstaende', stufe: 2, familie: 'bild', title: 'Warum ist «L ± t» mehrdeutig?', src: 'nach Normen-Auszug 2.5.11, Fig. 76/1',
    gen: () => ({ m: pick(['30 ±0,1', '35 ±0,2', '28 ±0,05']), o: o3() }),
    draw: (p) => B.abstandStufe(p.m),
    text: (p) => `Links die Zeichnung: Abstand ${p.m} zwischen zwei Flächen, die in die gleiche Richtung zeigen. Rechts das reale Teil, die Abweichung ist übertrieben gezeichnet.`,
    asks: (p) => [
      wahl('a) Ist dieser Abstand ein Grössenmass?', p.o[0], 'Nein, die Flächen liegen sich nicht gegenüber', [
        ['Ja, jeder Abstand von zwei Flächen ist eines', 'Nein. Ein lineares Grössenmass braucht ein Grössenmasselement, z. B. zwei gegenüberliegende parallele Ebenen.'],
        ['Ja, weil es eine Plus-Minus-Toleranz hat', 'Nein. Die Toleranzart macht ein Mass nicht zum Grössenmass.'],
        ['Nein, weil kein Durchmesserzeichen davorsteht', 'Nein. Auch zwei gegenüberliegende Ebenen haben ein Grössenmass, ohne ⌀.'],
      ]),
      wahl('b) Warum ist die Angabe am realen Teil mehrdeutig?', p.o[1], 'Je nach Messstelle ergibt sich ein anderer Abstand', [
        ['Die Toleranz ist für diese Länge zu klein', 'Nein. Es geht nicht um die Grösse der Toleranz, sondern um die Deutung.'],
        ['Die Masszahl steht über der falschen Kante', 'Nein. Die Eintragung ist zeichnerisch korrekt.'],
        ['Es fehlt die Angabe der Oberflächenrauheit', 'Nein. Die Rauheit ändert an der Mehrdeutigkeit nichts.'],
      ]),
      wahl('c) Wie wird die Anforderung eindeutig?', p.o[2], 'Mass im Kästchen, Fläche mit Positionstoleranz zum Bezug', [
        ['Mass mit dem Zeichen Ⓔ für die Hülle ergänzen', 'Nein. Die Hülle gilt nur für Grössenmasselemente.'],
        ['Toleranz halbieren und zweimal eintragen', 'Nein. Auch eine kleinere Plus-Minus-Toleranz bleibt mehrdeutig.'],
        ['Den Abstand als Durchmesser ⌀ angeben', 'Nein. Hier gibt es keinen Durchmesser.'],
      ]),
    ],
    tipps: () => ['Liegen sich die zwei Flächen gegenüber? Nur dann gibt es ein Grössenmass.', 'Reale Flächen sind schief und uneben. Wo setzt du an?', 'Geometrische Tolerierung (Position oder Profil mit Bezug) hat keine oder kaum Mehrdeutigkeit.'],
    loesung: () => [
      'a) Kein Grössenmass: Die zwei Flächen zeigen in die gleiche Richtung und liegen sich nicht gegenüber.',
      'b) Am realen Teil gibt es Form- und Winkelabweichungen. Darum ist offen, wo gemessen wird: a ≠ b.',
      'c) Eindeutig: eine Fläche als Bezug, den Abstand als theoretisch genaues Mass im Kästchen, die andere Fläche mit Positionstoleranz. Je nach Funktion gibt es mehrere richtige Lösungen (NA 2.5.11.1, ISO 14405-2).',
    ],
  }),

  // ===== Bohrung in zwei Richtungen oder Radius (Bild) =====
  task<{ art: 'loch' | 'radius'; l1: number; l2: number; d: number; r: number; o: number[][] }>({
    id: 'm54', karte: 'abstaende', stufe: 3, familie: 'bild', title: 'Bohrungslage und Radius eindeutig', src: 'nach Normen-Auszug 2.5.11.2 und 2.5.11.3, Fig. 77/1 und 77/2',
    gen: () => ({ art: pick(['loch', 'radius'] as const), l1: pick([30, 35, 40]), l2: pick([25, 30]), d: pick([10, 12, 16]), r: pick([20, 25, 30]), o: o3() }),
    draw: (p) => (p.art === 'loch' ? B.lochPlatte({ l1: p.l1, l2: p.l2, d: p.d, t: '±0,1', pos: '0,2' }, false) : B.radiusTeil(p.r, '±0,2', false)),
    loesungsbild: (p) => (p.art === 'loch' ? B.lochPlatte({ l1: p.l1, l2: p.l2, d: p.d, t: '±0,1', pos: '0,2' }, true) : B.radiusTeil(p.r, '0,4', true)),
    text: (p) => (p.art === 'loch'
      ? `Die Lage der Bohrung ⌀${p.d} ist mit ${p.l1} ±0,1 und ${p.l2} ±0,1 von zwei Kanten aus bemasst.`
      : `Der Bogen ist mit R${p.r} ±0,2 bemasst.`),
    asks: (p) => p.art === 'loch'
      ? [
        wahl('a) Warum ist diese Angabe mehrdeutig?', p.o[0], 'Die Kanten sind nicht ideal, der Messort ist offen', [
          ['Die Toleranz ±0,1 ist für eine Bohrung zu eng', 'Nein. Es geht um die Deutung, nicht um die Grösse.'],
          ['Der Durchmesser der Bohrung ist nicht toleriert', 'Nein. Das betrifft nicht die Lage.'],
          ['Die Masse stehen auf der falschen Seite', 'Nein. Die Eintragung ist zeichnerisch korrekt.'],
        ]),
        wahl('b) Wie wird die Lage eindeutig?', p.o[1], 'Masse im Kästchen und Positionstoleranz mit Bezügen', [
          ['Beide Abstände mit dem Zeichen Ⓔ ergänzen', 'Nein. Ⓔ gilt nur für Grössenmasselemente.'],
          ['Beide Toleranzen auf ±0,05 halbieren', 'Nein. Kleinere Plus-Minus-Toleranzen bleiben mehrdeutig.'],
          ['Die Abstände von der Bohrungsmitte aus eintragen', 'Nein. Die Richtung der Masslinie ändert nichts an der Mehrdeutigkeit.'],
        ]),
      ]
      : [
        wahl('a) Warum ist R ± t mehrdeutig?', p.o[0], 'Der reale Bogen ist nicht ideal, welcher Radius gilt, ist offen', [
          ['Ein Radius darf nie eine Toleranz haben', 'Nein. Er wird toleriert, nur eindeutig.'],
          ['Die Toleranz ±0,2 ist für den Radius zu gross', 'Nein. Es geht um die Deutung, nicht um die Grösse.'],
          ['Der Radius müsste als Durchmesser stehen', 'Nein. Der Bogen ist kein ganzer Kreis.'],
        ]),
        wahl('b) Wie wird der Radius eindeutig?', p.o[1], 'Radius im Kästchen und Flächenprofil-Toleranz', [
          ['Radius mit dem Zeichen Ⓔ für die Hülle ergänzen', 'Nein. Ein Radius ist kein Grössenmasselement.'],
          ['Radius mit Rundheitstoleranz und ±0,2', 'Nein. Die Plus-Minus-Angabe bliebe mehrdeutig.'],
          ['Toleranz halbieren und zweimal eintragen', 'Nein. Auch das bleibt mehrdeutig.'],
        ]),
      ],
    tipps: (p) => [
      p.art === 'loch' ? 'Abstände von Kanten sind keine Grössenmasse.' : 'Ein Radius ist kein Grössenmass.',
      'Reale Kanten und Bögen haben Form- und Winkelabweichungen.',
      p.art === 'loch' ? 'Eindeutig: Bezüge an den Kanten, Masse als theoretisch genaue Masse, Positionstoleranz an der Bohrung.' : 'Eindeutig: R als theoretisch genaues Mass, Toleranzzone als Flächenprofil.',
    ],
    loesung: (p) => (p.art === 'loch'
      ? ['a) Die Kanten sind nicht ideal gerade und rechtwinklig. Von welcher Stelle gemessen wird, ist offen.', `b) Lösungsbild: Bezug A (unten) und B (links), ${p.l1} und ${p.l2} im Kästchen, Positionstoleranz ⌀0,2 an der Bohrung (NA 2.5.11.3, ISO 14405-2).`]
      : ['a) Der reale Bogen weicht von der Kreisform ab. Welcher Radius gilt, ist nicht festgelegt.', `b) Lösungsbild: R${p.r} im Kästchen, Flächenprofil 0,4. Die Zone liegt je 0,2 mm innen und aussen (NA 2.5.11.2).`]),
  }),

  // ===== Winkelgrössenmass lesen (Bild) =====
  task<{ i: number; a: number; tt: number; o: number[][] }>({
    id: 'm55', karte: 'winkel', stufe: 2, familie: 'bild', title: 'Winkelgrössenmass lesen', src: 'nach Normen-Auszug Tab. 79/1 und 79/2 (2.5.12)',
    gen: () => ({ i: rnd(0, WV.length - 1), a: pick([30, 35, 45, 60]), tt: rnd(0, WTOL.length - 1), o: o3() }),
    draw: (p) => { const v = WV[p.i]; return B.winkelSpez(v.art, p.a, [`${p.a}° ${WTOL[p.tt][0]}`, v.tok]); },
    text: (p) => `Am ${WV[p.i].art === 'kegel' ? 'Kegelstumpf' : 'Keil'} steht das Winkelgrössenmass ${p.a}° ${WTOL[p.tt][0]} mit einem Zusatz. Gib die Winkel in Grad mit Dezimalstellen an (30′ = 0,5°).`,
    asks: (p) => {
      const v = WV[p.i], d = WTOL[p.tt][1];
      return [
        wahl(`a) Was bedeutet «${v.zeichen}»?`, p.o[0], WBED[v.id], wFalsch(v.falsch)),
        ex('b) Höchstwinkel', '°', p.a + d, 2),
        ex('c) Mindestwinkel', '°', p.a - d, 2),
      ];
    },
    fehler: (p) => {
      const [t, d] = WTOL[p.tt];
      return t.includes('′') ? [{ ask: 1, v: p.a + (d === 0.5 ? 0.3 : 0.15), msg: 'Minuten sind keine Dezimalstellen: 60′ = 1°, also 30′ = 0,5° und 15′ = 0,25°.' }] : [{ ask: 1, v: p.a + 2 * d, msg: 'Du hast das ganze Toleranzfeld addiert. Zum Nennwinkel kommt nur das obere Abmass.' }];
    },
    tipps: (p) => [
      'Kreis-Symbole mit L…: Zwei-Linien-Winkelmass (örtlich). Mit G…: globales Winkelmass. Zweiter Buchstabe C = Minimax, G = kleinste Abweichungsquadrate.',
      'Zusätze am Schluss: /Länge, SCS, CT, Ⓕ (Tab. 79/2).',
      `Höchstwinkel = Nennwinkel + Abmass. ${WTOL[p.tt][0].includes('′') ? 'Rechne Minuten in Grad um: Minuten : 60.' : ''}`,
    ],
    loesung: (p) => {
      const v = WV[p.i], d = WTOL[p.tt][1];
      return [`a) ${WBED[v.id]}. ${v.warum}`, `b) ${p.a}° + ${fmt(d, 2)}° = ${fmt(p.a + d, 2)}°`, `c) ${p.a}° − ${fmt(d, 2)}° = ${fmt(p.a - d, 2)}°`];
    },
  }),

  // ===== Hülle bei Winkel: Fehler finden (Bild) =====
  task<{ a: number; o: number[][] }>({
    id: 'm56', karte: 'winkel', stufe: 3, familie: 'fehler', title: 'Hüllbedingung am Kegel?', src: 'nach Normen-Auszug 2.5.12 (Anmerkung) und Tab. 79/1',
    gen: () => ({ a: pick([30, 45, 60]), o: o3() }),
    draw: (p) => B.winkelSpez('kegel', p.a, [`${p.a}° ±1°`, '(E)']),
    text: () => 'Ein Kollege hat am Kegelstumpf die Hüllbedingung eingetragen. Er will damit sicherstellen, dass der Kegel gut in die Bohrung passt.',
    asks: (p) => [
      wahl('a) Was ist an dieser Angabe falsch?', p.o[0], 'Die Hüllbedingung gilt nicht für Winkelgrössenmasse', [
        ['Das Zeichen Ⓔ muss vor dem Winkel stehen', 'Nein. Ⓔ stünde hinter dem Mass, ist aber hier gar nicht zulässig.'],
        ['Winkel dürfen nicht mit Plus-Minus toleriert werden', 'Nein. Winkelgrössenmasse werden mit ± toleriert.'],
        ['Für die Hülle fehlt ein Bezug am Kegel', 'Nein. Die Hülle braucht nie einen Bezug, ist hier aber nicht zulässig.'],
      ]),
      wahl('b) Welches Merkmal gilt, wenn hinter dem Winkel kein Zeichen steht?', p.o[1], WBED.LC, wFalsch(['LG', 'GG', 'GC'])),
    ],
    tipps: () => ['Die Hülle gehört zu linearen Grössenmassen (Zylinder, Parallelebenenpaar).', 'Lies die Anmerkung zu den Winkelgrössenmassen im Normen-Auszug.', 'Standard beim Winkel: das Merkmal mit L und C.'],
    loesung: () => [
      'a) Die Hüllbedingung ist auf Winkelgrössenmasselemente nicht anwendbar (NA 2.5.12, Anmerkung).',
      'b) Ohne Zeichen gilt der Standard: Zwei-Linien-Winkelgrössenmass mit Minimax-Kriterium (LC).',
      'Für die Passung des Kegels nimmt man eine geometrische Tolerierung, z. B. ein Flächenprofil.',
    ],
  }),

  // ===== Hülle für die ganze Zeichnung =====
  task<{ o: number[][] }>({
    id: 'm57', karte: 'modifikatoren', stufe: 2, familie: 'begruenden', title: 'Hülle für die ganze Zeichnung', src: 'nach Normen-Auszug 2.5.10.3.10 (Fig. 75/1)',
    gen: () => ({ o: o3() }),
    draw: () => G.zeichnungsblatt({ teil: 'welle', spez: ['⌀25 ±0,05'], kopf: [['Lineare Grössenmasse ISO 14405', '(E)']] }),
    text: () => 'Über dem Zeichnungskopf steht «Lineare Grössenmasse ISO 14405 Ⓔ». An keinem Mass steht ein Ⓔ.',
    asks: (p) => [
      wahl('Was gilt?', p.o[0], 'Für alle einfachen Masselemente gilt die Hülle', [
        ['Nur für Masse mit Passungsangabe gilt die Hülle', 'Nein. Der Eintrag gilt für alle Kreiszylinder und Parallelebenenpaare.'],
        ['Für alle Masse gilt nur das Zweipunktmass', 'Nein. Das wäre der Standard ohne diesen Eintrag.'],
        ['Für alle Winkel und Abstände gilt die Hülle', 'Nein. Winkel und Abstände sind keine einfachen Masselemente; die Hülle gilt dort nicht.'],
      ]),
    ],
    tipps: () => ['Der Eintrag steht beim Zeichnungskopf, er gilt für die ganze Zeichnung.', 'Ⓔ ist die Hüllbedingung.', 'Einfache Masselemente: Kreiszylinder und gegengerichtete Parallelebenenpaare.'],
    loesung: () => ['Mit «Lineare Grössenmasse ISO 14405 Ⓔ» gilt für alle einfachen Masselemente der Zeichnung (Kreiszylinder, gegengerichtete Parallelebenenpaare) das Hüllprinzip (NA 2.5.10.3.10).'],
  }),
];
