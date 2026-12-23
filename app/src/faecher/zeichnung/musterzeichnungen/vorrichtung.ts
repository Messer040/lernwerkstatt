// Paket «Gruppenzeichnung: Vorrichtung mit Spannhebel» (ids mzb1 …). Vorlage: Normen-Auszug 2022, Kap. 8, S. 530 und 532–543
// (Referenz: K1110–K1120). Eigene Vorrichtung mit eigenen Massen, nichts 1:1.
// Abmasse: Normen-Auszug Tab. 106/1 und 107/1, Tabellenbuch Metall S. 108–111. Stifte: TB S. 250 (Nennlängen).
import { task, type Begriff, type Formel, type Karte, type NumAsk, type Task } from '../../../core/types';
import { exaktNum } from '../../../core/pruefen';
import { fmt, pick } from '../../../core/zahl';
import { f, l } from '../../../core/text';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { um } from '../passungen/aufgaben';
import * as B from './vorrichtung-bilder';

export const VORRICHTUNG_KARTE: Karte = { id: 'vorrichtung', title: 'Gruppenzeichnung: Vorrichtung mit Spannhebel', ziel: 'Du erklärst Funktion, Stückliste und Passungen einer Vorrichtung mit Hebel, Bolzen und Stiften.' };

const SRC = 'nach NA 2022 S. 530 (eigene Zeichnung)';
const reihen = (n = 5) => [...Array(n)].map(() => mische(5));
const ziehe = <T>(a: readonly T[], n: number): T[] => mische(a.length).slice(0, n).map((i) => a[i]);
/** Abmass in µm mit Vorzeichen. */
export const su = (x: number) => (x === 0 ? '0' : (x > 0 ? '+' : '−') + Math.abs(x));
/** Zahl mit echtem Minus. */
export const mi = (x: number) => (x < 0 ? '−' : '') + Math.abs(x);
const zahl = (k: string, v: number, unit: string, d: number): NumAsk => exaktNum({ k, unit, v: +v.toFixed(6), d });

// ================================================================= Stückliste

/** Positionen 1 bis 16: Menge, Benennung/Merkmale. 1–7 Eigenteile, 8–16 Normteile. */
export const POSITIONEN: [string, string][] = [
  ['1', 'Support'], ['1', 'Bohrbuchsenträger'], ['1', 'Griffbolzen'], ['1', 'Winkelhebel'], ['1', 'Lasche'], ['1', 'Druckbolzen'], ['1', 'Einstellschraube'],
  ['1', 'Rändelmutter DIN 467-M10-St'], ['2', 'Bohrbuchse ISO 4247-8×16'], ['2', 'Zyl-Schr ISO 4762-M8×30-8.8'],
  ['1', 'Zyl-Sti ISO 2338-16 m6×65-St'], ['1', 'Zyl-Sti ISO 2338-10 m6×30-St'], ['1', 'Zyl-Sti ISO 2338-10 m6×22-St'],
  ['1', 'Zyl-Sti ISO 2338-6 m6×30-St'], ['2', 'Zyl-Sti ISO 2338-5 m6×32-St'], ['1', 'Kugelknopf DIN 319-E 40 PF'],
];
const EIGEN = 7;
export const POS: Record<B.VPos, number> = {
  support: 1, traeger: 2, griff: 3, winkel: 4, lasche: 5, druck: 6, einstell: 7, raendel: 8, buchse: 9, schraube: 10,
  lager: 11, gelenk1: 12, gelenk2: 13, anschlag: 14, kugel: 16,
};
const zeilen = (nur?: number[]) => POSITIONEN.map(([m, t], i) => [String(i + 1), m, t]).filter((_, i) => !nur || nur.includes(i + 1)).reverse();
export const stueckliste = (hervor: number[] = [], nur?: number[]) => {
  const z = zeilen(nur);
  return B.liste(z, { hervor: z.map((r, i) => (hervor.includes(Number(r[0])) ? i : -1)).filter((i) => i >= 0) });
};
const alleNummern = (): [B.VPos, string][] => B.VPOS.map((v) => [v, String(POS[v])]);
export const mitNummern = (v: B.VPos[]): [B.VPos, string][] => v.map((x) => [x, String(POS[x])]);

// ================================================================= mzb1 Positionen zuordnen

export const WARUM: Record<B.VPos, string> = {
  support: 'Der Grundkörper mit den Augen trägt alles: der Support.',
  traeger: 'Das Teil über dem Werkstück mit der Bohrbuchse: der Bohrbuchsenträger.',
  griff: 'Der glatte Stab zwischen Kugelknopf und Winkelhebel: der Griffbolzen.',
  winkel: 'Er dreht um den grossen Stift und trägt den Griff und die Lasche: der Winkelhebel.',
  lasche: 'Das flache Teil verbindet zwei Gelenkstifte: die Lasche.',
  druck: 'Der runde Bolzen gleitet in den zwei Führungsaugen: der Druckbolzen.',
  einstell: 'Das kleine Teil mit Kreuzrändel berührt das Werkstück: die Einstellschraube.',
  raendel: 'Die grosse, schmale Scheibe mit Riefen sitzt auf dem Gewinde: die Rändelmutter.',
  buchse: 'Die eng schraffierte Hülse mit Bund führt den Bohrer: die Bohrbuchse.',
  schraube: 'Kopf und Schaft sind verdeckt gezeichnet: die Zylinderschraube hält den Träger auf dem Support.',
  lager: 'Der dickste Stift sitzt im Lagerauge. Um ihn dreht der Winkelhebel.',
  gelenk1: 'Dieser Stift verbindet Winkelhebel und Lasche.',
  gelenk2: 'Dieser Stift verbindet Lasche und Druckbolzen.',
  anschlag: 'Der kurze Stift steht senkrecht in der Grundplatte: der Anschlag für die Lasche.',
  kugel: 'Die Kugel am Ende des Griffs: der Kugelknopf.',
};
const KURZ: Record<B.VPos, string> = {
  support: 'Support', traeger: 'Bohrbuchsenträger', griff: 'Griffbolzen', winkel: 'Winkelhebel', lasche: 'Lasche', druck: 'Druckbolzen', einstell: 'Einstellschraube',
  raendel: 'Rändelmutter', buchse: 'Bohrbuchse', schraube: 'Zylinderschraube', lager: 'Zylinderstift ⌀16', gelenk1: 'Zylinderstift ⌀10', gelenk2: 'Zylinderstift ⌀10', anschlag: 'Zylinderstift ⌀6', kugel: 'Kugelknopf',
};
const NAH: [B.VPos, B.VPos[]][] = [
  ['griff', ['winkel', 'druck', 'lasche']], ['winkel', ['lasche', 'support', 'griff']], ['lasche', ['winkel', 'druck', 'griff']],
  ['druck', ['griff', 'lasche', 'einstell']], ['einstell', ['raendel', 'schraube', 'druck']], ['raendel', ['einstell', 'kugel', 'buchse']],
  ['traeger', ['support', 'buchse', 'winkel']], ['buchse', ['raendel', 'traeger', 'schraube']], ['schraube', ['einstell', 'anschlag', 'buchse']],
  ['lager', ['gelenk1', 'anschlag', 'schraube']], ['anschlag', ['lager', 'gelenk1', 'schraube']],
];
const nenn = (v: B.VPos) => `${KURZ[v]} (Pos. ${POS[v]})`;
const BST = ['A', 'B', 'C', 'D'];

const mzb1 = task({
  id: 'mzb1', karte: 'vorrichtung', stufe: 1, familie: 'bild', src: SRC,
  title: 'Teile des Spannhebels zuordnen',
  gen: () => ({ n: ziehe(NAH, 4), o: reihen() }),
  draw: (p) => B.vorrichtung({ nummern: (p.n as typeof NAH).map(([v], i) => [v, BST[i]]) }),
  text: () => 'Gruppenzeichnung einer Bohrvorrichtung, Hebel geöffnet. Das Werkstück ist mit Strich-Zweipunktlinie eingezeichnet. Ordne die Teile A bis D den Positionen der Stückliste zu.',
  asks: (p) => (p.n as typeof NAH).map(([v, nah], i) => wahl(`Teil ${BST[i]}`, p.o[i], nenn(v), nah.map((x) => [nenn(x), WARUM[v]] as [string, string]))),
  tipps: () => ['Folge der blauen Linie bis zum Punkt auf dem Teil.', 'Gehe vom Griff aus nach links: Was schiebt was?', 'Rändel mit geraden Riefen: Mutter. Kreuzrändel: Kopf der Schraube.'],
  loesung: (p) => (p.n as typeof NAH).map(([v], i) => `${BST[i]}: Pos. ${POS[v]}, ${KURZ[v]}. ${WARUM[v]}`),
  loesungsbild: () => B.vorrichtung({ nummern: alleNummern() }),
});

// ================================================================= mzb2 Funktion und Kraftweg

export const SPANNER: B.VPos[] = ['griff', 'winkel', 'lasche', 'druck', 'einstell', 'raendel'];
const mzb2 = task({
  id: 'mzb2', karte: 'vorrichtung', stufe: 1, familie: 'begruenden', src: SRC,
  title: 'So spannt die Vorrichtung',
  gen: () => ({ o: reihen() }),
  draw: () => B.vorrichtung({ nummern: mitNummern(SPANNER) }),
  text: () => 'Die Vorrichtung ist geöffnet. Jetzt schwenkst du den Griff (3) nach links, bis er senkrecht steht.',
  asks: (p) => [
    wahl('a) Was macht der Druckbolzen (6)?', p.o[0], 'Er gleitet nach links zum Werkstück.', [
      ['Er gleitet nach rechts zum Winkelhebel.', 'Beim Schwenken wird das Gelenk flacher. Winkelhebel und Lasche brauchen mehr Länge und schieben den Bolzen weg.'],
      ['Er dreht sich in den Führungsaugen.', 'Die Lasche steckt im Schlitz des Bolzens. Er kann sich nicht drehen, nur schieben.'],
      ['Er bleibt stehen, nur die Mutter dreht.', 'Die Mutter dreht niemand. Der ganze Bolzen verschiebt sich.'],
    ]),
    wahl('b) Weg der Kraft bis zum Werkstück', p.o[1], '3 → 4 → 5 → 6 → 7', [
      ['3 → 4 → 6 → 5 → 7', 'Der Winkelhebel berührt den Druckbolzen nicht. Dazwischen liegt die Lasche.'],
      ['3 → 5 → 4 → 6 → 7', 'Der Griffbolzen ist im Winkelhebel eingeschraubt, nicht in der Lasche.'],
      ['3 → 4 → 5 → 8 → 7', 'Die Rändelmutter überträgt die Spannkraft nicht. Die Lasche drückt auf den Druckbolzen.'],
    ]),
    wahl('c) Was stellst du an der Einstellschraube (7) ein?', p.o[2], 'den Abstand zum Werkstück', [
      ['den Weg des Druckbolzens', 'Der Weg folgt aus den Längen von Hebel und Lasche. Er ist fest.'],
      ['den Winkel des Griffbolzens', 'Der Griff hat zwei Endlagen. Sie hängen nicht von der Schraube ab.'],
      ['die Höhe des Anschlagstifts', 'Der Anschlagstift ist in den Support eingepresst.'],
    ]),
    wahl('d) Aufgabe der Rändelmutter (8)', p.o[3], 'Sie kontert die Einstellschraube.', [
      ['Sie führt den Druckbolzen.', 'Das machen die zwei Führungsaugen am Support.'],
      ['Sie spannt das Werkstück.', 'Das Werkstück berührt nur die Einstellschraube.'],
      ['Sie begrenzt den Hebelweg.', 'Den Hebelweg begrenzt der Anschlagstift unter der Lasche.'],
    ]),
  ],
  tipps: () => ['Winkelhebel und Lasche sind zusammen am längsten, wenn sie gestreckt sind.', 'Welche Teile berühren sich? Dort geht die Kraft weiter.', 'Kontern: Eine Mutter klemmt ein Gewinde fest.'],
  loesung: () => [
    'a) Winkelhebel und Lasche werden gestreckt. Der Druckbolzen gleitet nach links.',
    'b) Griffbolzen (3), Winkelhebel (4), Lasche (5), Druckbolzen (6), Einstellschraube (7), Werkstück.',
    'c) Mit der Einstellschraube passt du die Vorrichtung an die Breite des Werkstücks an.',
    'd) Die Rändelmutter wird gegen den Druckbolzen gezogen. So löst sich die Einstellschraube nicht.',
  ],
  loesungsbild: () => B.vorrichtung({ zu: true, fluss: 4 }),
});

// ================================================================= mzb3 Stückliste

const DEUT: { pos: number; q: string; r: string; f: [string, string][] }[] = [
  { pos: 12, q: '«30» bei Pos. 12', r: 'Länge des Stifts in mm', f: [['Durchmesser des Stifts in mm', 'Der Durchmesser steht vorne: 10 mm mit der Toleranzklasse m6.'], ['Härte des Stifts in HRC', 'Zur Härte steht hier nichts. Nach dem Malzeichen steht die Länge.']] },
  { pos: 10, q: '«8.8» bei Pos. 10', r: 'Festigkeitsklasse', f: [['Produktklasse', 'Produktklassen heissen A, B oder C.'], ['Gewindesteigung', 'Beim Regelgewinde steht die Steigung nicht in der Bezeichnung.']] },
  { pos: 8, q: '«St» bei Pos. 8', r: 'Werkstoff Stahl', f: [['Werkstoff Stahlguss', 'Stahlguss hat andere Kurzzeichen, zum Beispiel GE oder GS.'], ['Form mit Steg', 'St am Schluss einer Normbezeichnung steht für den Werkstoff.']] },
  { pos: 11, q: '«m6» bei Pos. 11', r: 'Toleranzklasse', f: [['Gewindegrösse', 'Das Gewinde wäre ein grosses M. Ein Zylinderstift hat kein Gewinde.'], ['Oberflächengüte', 'Die Oberfläche gibt man mit Ra oder Rz an.']] },
];
const mzb3 = task({
  id: 'mzb3', karte: 'vorrichtung', stufe: 1, familie: 'bild', src: SRC,
  title: 'Eigenteil oder Normteil?',
  gen: () => ({ z: pick(['stifte', 'norm'] as const), d: pick(DEUT), o: reihen() }),
  draw: () => stueckliste(),
  text: () => 'Stückliste der Bohrvorrichtung. Alle Eigenteile werden nach einer eigenen Einzelteilzeichnung gefertigt.',
  asks: (p) => [
    zahl('a) Wie viele Einzelteilzeichnungen braucht es?', EIGEN, 'Stück', 0),
    p.z === 'stifte' ? zahl('b) Wie viele Zylinderstifte legst du bereit?', 6, 'Stück', 0) : zahl('b) Wie viele Normteile legst du total bereit?', 12, 'Stück', 0),
    wahl('c) Woran erkennst du hier ein Normteil?', p.o[0], 'an der Normnummer in der Benennung', [
      ['an der Menge in der zweiten Spalte', 'Auch Normteile haben oft die Menge 1.'],
      ['an der hohen Positionsnummer', 'Normteile stehen hier zwar oben. Die Nummer allein sagt aber nichts aus.'],
      ['an der Abkürzung der Benennung', 'Rändelmutter und Kugelknopf sind Normteile ohne Abkürzung.'],
    ]),
    wahl(`d) Was bedeutet ${p.d.q}?`, p.o[1], p.d.r, p.d.f),
  ],
  fehler: (p) => [
    { ask: 0, v: 16, msg: 'Das sind alle Positionen. Normteile kauft man, sie brauchen keine Einzelteilzeichnung.' },
    ...(p.z === 'stifte' ? [{ ask: 1, v: 5, msg: 'Das ist die Anzahl Positionen. Schau auch auf die Spalte «Menge».' }] : [{ ask: 1, v: 9, msg: 'Das ist die Anzahl Positionen. Schau auch auf die Spalte «Menge».' }]),
  ],
  tipps: () => ['Normteile tragen eine Bezeichnung mit ISO oder DIN.', 'Eine Position kann mehrere Stück haben.', 'Lies die Stückliste von unten nach oben, Pos. 1 steht zuunterst.'],
  loesung: (p) => [
    'Formel ohne Zahlen: Stückzahl = Summe aller Mengen der passenden Positionen',
    'a) Pos. 1 bis 7 haben keine Normnummer. Das sind 7 Eigenteile, also 7 Einzelteilzeichnungen.',
    p.z === 'stifte' ? 'b) Pos. 11 bis 14 je 1 Stück, Pos. 15 2 Stück: 4 + 2 = 6 Zylinderstifte.' : 'b) Pos. 8, 11, 12, 13, 14, 16 je 1 Stück, Pos. 9, 10, 15 je 2 Stück: 6 + 6 = 12 Normteile.',
    'c) Die Normnummer (ISO oder DIN) macht das Teil eindeutig. Man bestellt es mit dieser Bezeichnung.',
    `d) ${p.d.q}: ${p.d.r}.`,
  ],
  loesungsbild: () => stueckliste([1, 2, 3, 4, 5, 6, 7]),
});

// ================================================================= mzb4 Stifte über die Länge zuordnen

type StiftId = 'lager' | 'gelenk1' | 'gelenk2';
export const STIFTE: Record<StiftId, { d: number; L: number; b: number; wo: string; rech: string; geg: string }> = {
  lager: { d: 16, L: 65, b: 60, wo: 'im Drehpunkt', rech: '14 + 32 + 14 = 60', geg: 'Winkelhebel 32 mm breit, jedes Lagerauge 14 mm breit' },
  gelenk1: { d: 10, L: 30, b: 26, wo: 'zwischen Winkelhebel und Lasche', rech: '9 + 8 + 9 = 26', geg: 'Lasche 8 mm dick, jede Wange des Winkelhebels 9 mm breit' },
  gelenk2: { d: 10, L: 22, b: 20, wo: 'zwischen Lasche und Druckbolzen', rech: '6 + 8 + 6 = 20', geg: 'Lasche 8 mm dick, jede Wange des Druckbolzens 6 mm breit (gemessen auf der Achse)' },
};
export const SID: StiftId[] = ['lager', 'gelenk1', 'gelenk2'];
const stiftName = (v: StiftId) => `Pos. ${POS[v]}: ⌀${STIFTE[v].d} × ${STIFTE[v].L}`;

const mzb4 = task({
  id: 'mzb4', karte: 'vorrichtung', stufe: 2, familie: 'umgekehrt', src: SRC,
  title: 'Welcher Stift gehört wohin?',
  gen: () => ({ v: pick(SID), m: mische(3), o: reihen() }),
  draw: (p) => B.schnittGelenk({ nummern: SID, texte: (p.m as number[]).map((i) => BST[i]) }),
  text: (p) => { const s = STIFTE[p.v as StiftId]; return `Der Schnitt A-A geht waagrecht durch alle drei Stifte (Hebel gespannt). Auf der Werkbank liegen: ⌀16 × 65, ⌀10 × 30 und ⌀10 × 22.<br>Stift ${BST[p.m[SID.indexOf(p.v)]]}: ${s.geg}.`; },
  asks: (p) => {
    const v = p.v as StiftId, s = STIFTE[v];
    return [
      zahl('a) Breite, durch die der Stift geht', s.b, 'mm', 0),
      wahl(`b) Stift ${BST[p.m[SID.indexOf(v)]]} ist`, p.o[0], stiftName(v), SID.filter((x) => x !== v).map((x) => [stiftName(x), `Die Teile sind zusammen ${s.b} mm breit. Der Stift muss etwas länger sein.`] as [string, string])),
      zahl('c) Überstand auf jeder Seite', (s.L - s.b) / 2, 'mm', 1),
    ];
  },
  fehler: (p) => { const s = STIFTE[p.v as StiftId]; return [{ ask: 2, v: s.L - s.b, msg: 'Das ist der Überstand beider Seiten zusammen. Teile durch 2.' }]; },
  tipps: () => ['Zähle alle Breiten zusammen, durch die der Stift geht.', 'Der Stift steht beidseitig wenig vor. Darum ist er etwas länger als die Teile.', 'Überstand = (Stiftlänge − Breite) : 2'],
  loesung: (p) => { const v = p.v as StiftId, s = STIFTE[v]; return [
    'Formel ohne Zahlen: Überstand = (Stiftlänge − Breite) : 2',
    `a) ${s.rech} mm`, `b) Der Stift muss etwas länger als ${s.b} mm sein: ⌀${s.d} × ${s.L}, Pos. ${POS[v]}.`, `c) (${s.L} − ${s.b}) : 2 = ${fmt((s.L - s.b) / 2, 1)} mm auf jeder Seite.`,
  ]; },
  loesungsbild: () => B.schnittGelenk({ nummern: SID, texte: ['11', '12', '13'] }),
});

// ================================================================= mzb5, mzb6 Passungen der Stifte

type Paar = [number, number];
export type Fall = { v: StiftId; d: number; W: Paar; fk: string; F: Paar; ft: string; lk: string; Lo: Paar; lt: string };
/** [unteres, oberes] Abmass in µm. NA Tab. 106/1 und 107/1. E7 bei ⌀10: Grundabmass E (+25) + IT7 (15). */
export const FAELLE: Fall[] = [
  { v: 'gelenk1', d: 10, W: [6, 15], fk: 'P9', F: [-51, -15], ft: 'Lasche', lk: 'E7', Lo: [25, 40], lt: 'Winkelhebel' },
  { v: 'gelenk2', d: 10, W: [6, 15], fk: 'P9', F: [-51, -15], ft: 'Lasche', lk: 'E7', Lo: [25, 40], lt: 'Druckbolzen' },
  { v: 'lager', d: 16, W: [7, 18], fk: 'N7', F: [-23, -5], ft: 'Support', lk: 'E9', Lo: [32, 75], lt: 'Winkelhebel' },
];
/** Grösstes und kleinstes Spiel (negativ = Übermass): [ES − ei, EI − es]. */
export const spiel = (b: Paar, w: Paar): Paar => [b[1] - w[0], b[0] - w[1]];
const imDem = (t: string) => (t === 'Lasche' ? 'in der Lasche' : `im ${t}`);
const abmT = (n: string, k: string, a: Paar, bohr: boolean) => `${n} ${k}: ${bohr ? 'ES' : 'es'} = ${su(a[1])} µm, ${bohr ? 'EI' : 'ei'} = ${su(a[0])} µm`;

const mzb5 = task({
  id: 'mzb5', karte: 'vorrichtung', stufe: 2, familie: 'rechnen', src: 'nach NA 2022 S. 530, 534, 539, 543; NA Tab. 106/1, 107/1',
  title: 'Ein Stift, zwei Passungen',
  gen: () => ({ q: pick(FAELLE), o: reihen() }),
  draw: (p) => B.schnittGelenk({ hervor: (p.q as Fall).v }),
  text: (p) => { const q = p.q as Fall; return `Prüfungsstil. Zylinderstift (orange) ⌀${q.d} m6 im Schnitt A-A.<br>geg.: ${abmT('Stift', 'm6', q.W, false)}<br>${abmT(`Bohrung ${imDem(q.ft)}`, q.fk, q.F, true)}<br>${abmT(`Bohrung ${imDem(q.lt)}`, q.lk, q.Lo, true)}<br>ges.: Übermass mit Minuszeichen, Spiel positiv.`; },
  asks: (p) => {
    const q = p.q as Fall, [a, b] = spiel(q.F, q.W), [c, d] = spiel(q.Lo, q.W);
    return [
      um(`a) ${q.ft}: Mindestübermass P_ÜM`, a), um(`b) ${q.ft}: Höchstübermass P_ÜH`, b), um(`c) ${q.lt}: Höchstspiel P_SH`, c), um(`d) ${q.lt}: Mindestspiel P_SM`, d),
      wahl('e) Was heisst das für das Gelenk?', p.o[0], `Fest ${imDem(q.ft)}, beweglich ${imDem(q.lt)}.`, [
        [`Fest ${imDem(q.lt)}, beweglich ${imDem(q.ft)}.`, 'Übermass hält den Stift fest. Spiel lässt ihn drehen. Vergleiche die Vorzeichen.'],
        ['Fest in beiden Teilen, nichts dreht.', `Bei ${q.lk} bleibt immer Spiel. Dort dreht das Gelenk.`],
        ['Beweglich in beiden Teilen, alles dreht.', `Bei ${q.fk} bleibt immer Übermass. Dort sitzt der Stift fest.`],
      ]),
    ];
  },
  fehler: (p) => { const q = p.q as Fall, [a, b] = spiel(q.F, q.W); return [
    { ask: 0, v: q.F[1] - q.W[1], msg: 'Mindestübermass: grösste Bohrung und kleinster Stift, also ES − ei.' },
    { ask: 0, v: -a, msg: 'Der Betrag stimmt. Übermass schreibt man hier mit Minuszeichen.' },
    { ask: 1, v: -b, msg: 'Der Betrag stimmt. Übermass schreibt man hier mit Minuszeichen.' },
    { ask: 2, v: q.Lo[1] - q.W[1], msg: 'Höchstspiel: grösste Bohrung und kleinster Stift, also ES − ei.' },
  ]; },
  tipps: () => ['Grösste Bohrung minus kleinster Stift: ES − ei.', 'Kleinste Bohrung minus grösster Stift: EI − es.', 'Zweimal negativ: immer Übermass. Zweimal positiv: immer Spiel.'],
  loesung: (p) => { const q = p.q as Fall, [a, b] = spiel(q.F, q.W), [c, d] = spiel(q.Lo, q.W); return [
    `a) P<sub>ÜM</sub> = ES − ei = ${mi(q.F[1])} − ${q.W[0]} = ${mi(a)} µm`, `b) P<sub>ÜH</sub> = EI − es = ${mi(q.F[0])} − ${q.W[1]} = ${mi(b)} µm`,
    `c) P<sub>SH</sub> = ES − ei = ${q.Lo[1]} − ${q.W[0]} = ${mi(c)} µm`, `d) P<sub>SM</sub> = EI − es = ${q.Lo[0]} − ${q.W[1]} = ${mi(d)} µm`,
    `e) ${q.fk} mit m6 gibt immer Übermass, ${q.lk} mit m6 immer Spiel. Der Stift sitzt fest ${imDem(q.ft)} und dreht ${imDem(q.lt)}.`,
  ]; },
});

const H7: Record<number, Paar> = { 10: [0, 15], 16: [0, 18] };
const mzb6 = task({
  id: 'mzb6', karte: 'vorrichtung', stufe: 3, familie: 'waswaere', src: 'nach NA 2022 S. 530; NA Tab. 106/1, 107/1',
  title: 'Alle Löcher H7: Geht das auch?',
  gen: () => ({ q: pick([FAELLE[0], FAELLE[2]]), o: reihen() }),
  draw: (p) => B.schnittGelenk({ hervor: (p.q as Fall).v }),
  text: (p) => { const q = p.q as Fall, h = H7[q.d]; return `Ein Lernender will nur eine Reibahle benutzen. Er ändert beide Bohrungen für den Stift ⌀${q.d} m6 auf ⌀${q.d} H7: in Teil «${q.ft}» statt ${q.fk} und in Teil «${q.lt}» statt ${q.lk}.<br>geg.: H7: ES = ${su(h[1])} µm, EI = 0. m6: es = ${su(q.W[1])} µm, ei = ${su(q.W[0])} µm.`; },
  asks: (p) => {
    const q = p.q as Fall, [a, b] = spiel(H7[q.d], q.W);
    return [
      um('a) Höchstspiel P_SH', a), um('b) Höchstübermass P_ÜH', b),
      wahl('c) Passungsart', p.o[0], 'Übergangspassung', [['Spielpassung', 'Es kann auch Übermass entstehen, siehe b).'], ['Übermasspassung', 'Es kann auch Spiel entstehen, siehe a).']]),
      wahl('d) Folge für das Gelenk', p.o[1], 'Der Zufall entscheidet, wo es klemmt oder dreht.', [
        ['Das Gelenk dreht in beiden Teilen gleich leicht.', 'Bei Übermass dreht nichts. Eine Übergangspassung garantiert kein Spiel.'],
        ['Das Gelenk klemmt in beiden Teilen gleich fest.', 'Bei Spiel hält der Stift nicht. Eine Übergangspassung garantiert kein Übermass.'],
        ['Das Gelenk arbeitet gleich gut und wird billiger.', 'Fest und beweglich sind nicht mehr sicher verteilt. Der Stift kann klemmen oder herausfallen.'],
      ]),
    ];
  },
  fehler: (p) => { const q = p.q as Fall, h = H7[q.d]; return [
    { ask: 0, v: h[1], msg: 'Du hast das untere Abmass des Stifts vergessen: ES − ei.' },
    { ask: 1, v: q.W[1], msg: 'Der Betrag stimmt. Übermass schreibt man hier mit Minuszeichen.' },
  ]; },
  tipps: () => ['P_SH = ES − ei, P_ÜH = EI − es.', 'Ein Wert positiv, einer negativ: Was heisst das?', 'Ein Gelenk braucht eine Stelle, die sicher fest sitzt, und eine, die sicher dreht.'],
  loesung: (p) => { const q = p.q as Fall, h = H7[q.d], [a, b] = spiel(h, q.W); return [
    `a) P<sub>SH</sub> = ES − ei = ${h[1]} − ${q.W[0]} = ${a} µm`, `b) P<sub>ÜH</sub> = EI − es = 0 − ${q.W[1]} = ${mi(b)} µm`,
    'c) Spiel und Übermass sind möglich: Übergangspassung.',
    `d) Es ist nicht mehr sicher, wo der Stift hält. Darum braucht es zwei verschiedene Toleranzklassen: ${q.fk} für fest, ${q.lk} für beweglich.`,
  ]; },
});

// ================================================================= mzb7 Schlitz und Lasche

/** Unteres Abmass von h11 in mm (TB S. 111). */
export const H11: Record<number, number> = { 6: -0.075, 8: -0.09, 10: -0.09, 12: -0.11 };
const mzb7 = task({
  id: 'mzb7', karte: 'vorrichtung', stufe: 2, familie: 'rechnen', src: 'nach NA 2022 S. 539, 543 (eigene Zeichnung)',
  title: 'Seitliches Spiel der Lasche im Schlitz',
  gen: () => ({ b: pick([6, 8, 10, 12]), o: reihen() }),
  draw: (p) => B.schlitzBild({ schlitz: `${p.b} +0,2/+0,1`, lasche: `${p.b} h11` }),
  text: (p) => `Die Lasche ${p.b} h11 liegt im Schlitz des Winkelhebels. Schlitzbreite: ${p.b} mm, oberes Abmass +0,2 mm, unteres Abmass +0,1 mm. h11 bei ${p.b} mm: 0 / ${mi(Math.round(H11[p.b] * 1000))} µm. Das Spiel ist im Bild übertrieben gezeichnet.`,
  asks: (p) => [
    zahl('a) Mindestspiel', 0.1, 'mm', 2), zahl('b) Höchstspiel', 0.2 - H11[p.b], 'mm', 3),
    wahl('c) Warum braucht es hier Spiel?', p.o[0], 'Die Lasche muss im Schlitz schwenken.', [
      ['Der Stift muss in der Lasche drehen.', 'Der Stift sitzt mit P9 fest in der Lasche.'],
      ['Die Lasche muss sich verschieben.', 'Der Stift hält sie an ihrem Platz. Sie dreht nur um den Stift.'],
      ['Der Schlitz muss die Kraft führen.', 'Die Kraft geht über die Stifte, nicht über die Seitenflächen.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 1, v: 0.2, msg: `Das gilt nur für die dickste Lasche. Die dünnste ist ${fmt(-H11[p.b], 3)} mm dünner als das Nennmass.` },
    { ask: 1, v: +(0.2 + H11[p.b]).toFixed(3), msg: 'Minus und Minus gibt Plus: +0,2 − (unteres Abmass der Lasche).' },
  ],
  tipps: () => ['Mindestspiel: engster Schlitz und dickste Lasche.', 'Höchstspiel: weitester Schlitz und dünnste Lasche.', 'Rechne die µm zuerst in mm um: 1000 µm = 1 mm.'],
  loesung: (p) => [
    'a) P<sub>SM</sub> = EI − es = 0,1 − 0 = 0,10 mm',
    `b) P<sub>SH</sub> = ES − ei = 0,2 − (−${fmt(-H11[p.b], 3)}) = ${fmt(0.2 - H11[p.b], 3)} mm`,
    'c) Die Lasche dreht beim Spannen um beide Stifte. Ohne seitliches Spiel würde sie im Schlitz klemmen.',
  ],
});

// ================================================================= mzb8 Kraft in der Lasche

/** Wirksamer Hebelarm a der Lasche (mm, auf 0,1 gerundet) beim Hebelwinkel w. */
export const wirksam = (w: number) => +(B.M.r * Math.sin(((w + B.lage(w).b) * Math.PI) / 180)).toFixed(1);
const mzb8 = task({
  id: 'mzb8', karte: 'vorrichtung', stufe: 2, familie: 'rechnen', src: SRC,
  title: 'Warum wird die Spannkraft am Schluss so gross?',
  gen: () => ({ F: pick([40, 50, 60, 80]), w: pick([5, 6, 8, 10]), o: reihen() }),
  draw: (p) => B.spannhebel({ a: p.w, arm: `a = ${fmt(wirksam(p.w), 1)} mm`, kraft: ['F_L = ?'] }),
  text: (p) => `Du drückst mit ${f(`F_H = ${p.F} N`)} rechtwinklig auf den Kugelknopf. Der Abstand zum Drehpunkt ist ${l('L = 100 mm')}. Die Lasche hat den wirksamen Hebelarm ${l('a')}:<br>Hebel offen: ${l(`a_1 = ${fmt(wirksam(B.OFFEN), 1)} mm`)}, kurz vor dem Totpunkt (Bild): ${l(`a_2 = ${fmt(wirksam(p.w), 1)} mm`)}. Reibung vernachlässigen.`.replace(/_([A-Z0-9])/g, '<sub>$1</sub>'),
  asks: (p) => [
    { k: 'a) Kraft in der Lasche, Hebel offen', unit: 'N', v: (p.F * 100) / wirksam(B.OFFEN), d: 0 },
    { k: 'b) Kraft in der Lasche, kurz vor dem Totpunkt', unit: 'N', v: (p.F * 100) / wirksam(p.w), d: 0 },
    wahl('c) Was passiert mit der Kraft, wenn a gegen 0 geht?', p.o[0], 'Sie wird immer grösser.', [
      ['Sie wird immer kleiner.', 'Das Moment bleibt gleich. Kleinerer Hebelarm heisst grössere Kraft.'],
      ['Sie bleibt immer gleich.', 'Gleich bleibt nur das Moment, nicht die Kraft.'],
    ]),
  ],
  fehler: (p) => [{ ask: 0, v: (p.F * wirksam(B.OFFEN)) / 100, msg: 'Die Kraft wird grösser, nicht kleiner. Stelle F_H · L = F_L · a nach F_L um.' }],
  tipps: () => ['Am Winkelhebel gilt das Hebelgesetz um den Drehpunkt.', 'F_H · L = F_L · a', 'F_L = F_H · L : a. Rechne für beide Hebelarme.'],
  loesung: (p) => [
    'F<sub>L</sub> = F<sub>H</sub> · L : a',
    `a) F<sub>L</sub> = ${p.F} N · 100 mm : ${fmt(wirksam(B.OFFEN), 1)} mm = ${fmt((p.F * 100) / wirksam(B.OFFEN), 0)} N`,
    `b) F<sub>L</sub> = ${p.F} N · 100 mm : ${fmt(wirksam(p.w), 1)} mm = ${fmt((p.F * 100) / wirksam(p.w), 0)} N`,
    'c) Je flacher das Gelenk, desto kleiner a und desto grösser die Kraft. Das ist der Kniehebel.',
  ],
});

// ================================================================= mzb9 Weg des Druckbolzens, mzb10 Einstellschraube

export const hub = (w: number) => {
  const r = Math.PI / 180, b = Math.asin((B.M.r * Math.sin(w * r)) / B.M.l), x = B.M.r * Math.cos(w * r) + B.M.l * Math.cos(b);
  return { b: b / r, x, s: B.M.r + B.M.l - x };
};
const mzb9 = task({
  id: 'mzb9', karte: 'vorrichtung', stufe: 3, familie: 'kette', knobel: true, src: SRC,
  title: 'Wie weit öffnet die Vorrichtung?',
  gen: () => ({ w: pick([25, 30, 35, 40]) }),
  draw: (p) => B.hubSchema({ a: p.w, r: 'r = 25 mm', l: 'l = 30 mm', w: `α = ${p.w}°`, b: 'β', s: 's = ?' }),
  text: (p) => `Winkelhebel und Lasche als Schema. Achsabstände: Winkelhebel ${l('r = 25 mm')}, Lasche ${l('l = 30 mm')}. Offen steht der Winkelhebel auf α = ${p.w}°. Gestreckt liegen alle drei Stifte auf einer Linie. Wie weit verschiebt sich der Druckbolzen?`,
  asks: (p) => { const h = hub(p.w); return [
    { k: 'a) Winkel β der Lasche', unit: '°', v: h.b, d: 1 }, { k: 'b) Abstand der äusseren Stifte, offen', unit: 'mm', v: h.x, d: 1, tol: 0.004 }, { k: 'c) Weg s des Druckbolzens', unit: 'mm', v: h.s, d: 1, tol: 0.03 },
  ]; },
  tipps: () => ['Das Gelenk in der Mitte liegt gleich hoch für beide Dreiecke: r · sin α = l · sin β.', 'Offen: Abstand = r · cos α + l · cos β.', 'Gestreckt: Abstand = r + l. Der Weg ist die Differenz.'],
  loesung: (p) => { const h = hub(p.w), hh = 25 * Math.sin((p.w * Math.PI) / 180); return [
    `a) Höhe des Gelenks: 25 · sin ${p.w}° = ${fmt(hh, 2)} mm. sin β = ${fmt(hh, 2)} : 30, β = ${fmt(h.b, 1)}°`,
    `b) x = r · cos α + l · cos β = 25 · cos ${p.w}° + 30 · cos ${fmt(h.b, 1)}° = ${fmt(h.x, 1)} mm`,
    `c) s = r + l − x = 55 − ${fmt(h.x, 1)} = ${fmt(h.s, 1)} mm`,
  ]; },
});

const mzb10 = task({
  id: 'mzb10', karte: 'vorrichtung', stufe: 2, familie: 'umgekehrt', src: 'nach NA 2022 S. 530, 541 (eigene Zeichnung)',
  title: 'Umrüsten auf ein anderes Werkstück',
  gen: () => { const n = pick([-2, -1, 1, 2, 3]); return { n, b: 30 - n * 1.5, o: reihen() }; },
  draw: () => B.vorrichtung({ zu: true, nummern: mitNummern(['einstell', 'raendel', 'druck', 'winkel']) }),
  text: (p) => `Die Vorrichtung ist auf Werkstücke mit 30 mm Breite eingestellt. Jetzt kommen Werkstücke mit ${l(`${fmt(p.b, 1)} mm`)} Breite. Die Einstellschraube (7) hat Regelgewinde M10 mit der Steigung ${l('P = 1,5 mm')}.`,
  asks: (p) => [
    zahl('a) Änderung der Breite', Math.abs(p.n) * 1.5, 'mm', 1), zahl('b) Umdrehungen der Einstellschraube', Math.abs(p.n), 'Umdr.', 0),
    wahl('c) Richtung', p.o[0], p.n > 0 ? 'aus dem Druckbolzen heraus' : 'in den Druckbolzen hinein', [[p.n > 0 ? 'in den Druckbolzen hinein' : 'aus dem Druckbolzen heraus', p.n > 0 ? 'Das Werkstück ist schmaler. Die Schraube muss weiter vorstehen.' : 'Das Werkstück ist breiter. Die Schraube muss weniger vorstehen.']]),
    wahl('d) Reihenfolge der Handgriffe', p.o[1], 'Rändelmutter lösen, Schraube drehen, Mutter anziehen', [
      ['Schraube drehen, Rändelmutter lösen, Mutter anziehen', 'Die Mutter klemmt das Gewinde. Zuerst muss sie gelöst sein.'],
      ['Rändelmutter lösen, Mutter anziehen, Schraube drehen', 'Nach dem Anziehen ist die Schraube wieder geklemmt.'],
      ['Schraube drehen, Mutter anziehen, Rändelmutter lösen', 'Zuletzt muss die Mutter fest sein, sonst verstellt sich die Schraube.'],
    ]),
  ],
  fehler: (p) => (Math.abs(p.n) === 1 ? [] : [{ ask: 1, v: Math.abs(p.n) * 1.5 * 1.5, msg: 'Teile durch die Steigung: n = s : P.' }]),
  tipps: () => ['Eine Umdrehung verschiebt die Schraube um eine Steigung P.', 's = n · P, also n = s : P', 'Schmaleres Werkstück: Die Schraube muss weiter vorstehen.'],
  loesung: (p) => [
    `a) s = ${p.n > 0 ? `30 − ${fmt(p.b, 1)}` : `${fmt(p.b, 1)} − 30`} = ${fmt(Math.abs(p.n) * 1.5, 1)} mm`,
    `b) n = s : P = ${fmt(Math.abs(p.n) * 1.5, 1)} mm : 1,5 mm = ${Math.abs(p.n)}`,
    p.n > 0 ? 'c) Schmaleres Werkstück: Die Schraube wird herausgedreht.' : 'c) Breiteres Werkstück: Die Schraube wird hineingedreht.',
    'd) Rändelmutter lösen, Einstellschraube drehen, Rändelmutter wieder gegen den Druckbolzen anziehen.',
  ],
});

// ================================================================= mzb11 Anschlagstift, mzb12 Masse in der Gruppenzeichnung

export const ANSCHLAG = [{ A: 24, h: 18, s: 14 }, { A: 25, h: 19, s: 14.5 }, { A: 24, h: 17, s: 14 }, { A: 26, h: 20, s: 15.5 }, { A: 25, h: 18, s: 14.5 }];
const an = (x: number) => fmt(x, Number.isInteger(x) ? 0 : 1);
export const anschlagText = (q: (typeof ANSCHLAG)[number]) => ({ stift: `${an(q.s)} ±0,1`, achse: an(q.A), hoehe: an(q.h) });
const mzb11 = task({
  id: 'mzb11', karte: 'vorrichtung', stufe: 3, familie: 'kette', src: SRC,
  title: 'Der Anschlagstift und der Totpunkt',
  gen: () => ({ q: pick(ANSCHLAG), o: reihen() }),
  draw: (p) => B.anschlagBild(anschlagText(p.q)),
  text: (p) => { const q = p.q as (typeof ANSCHLAG)[number]; return `Prüfungsstil. Der Hebel ist gespannt, die Lasche liegt auf dem Anschlagstift. Der Schnitt B-B geht durch die Mitte der Vorrichtung. Im Totpunkt lägen alle drei Stifte auf der waagrechten Achse.<br>geg.: Achshöhe ${an(q.A)} mm, Laschenhöhe ${an(q.h)} mm, Stift ${an(q.s)} ±0,1 mm über der Grundplatte. Die kleine Schräglage der Lasche vernachlässigst du.`; },
  asks: (p) => {
    const q = p.q as (typeof ANSCHLAG)[number], e = q.A - q.h / 2 - q.s;
    return [
      zahl('a) So weit liegt das mittlere Gelenk unter der Achse', e, 'mm', 1), zahl('b) kleinster Wert mit Toleranz', e - 0.1, 'mm', 1), zahl('c) grösster Wert mit Toleranz', e + 0.1, 'mm', 1),
      wahl('d) Was bringt diese Lage?', p.o[0], 'Die Vorrichtung bleibt von selbst gespannt.', [
        ['Die Vorrichtung öffnet von selbst wieder.', 'Die Rückkraft drückt das Gelenk nach unten gegen den Stift. Der Hebel kann nicht zurück.'],
        ['Die Vorrichtung spannt mit doppelter Kraft.', 'Am grössten ist die Kraft genau im Totpunkt. Danach nimmt sie etwas ab.'],
        ['Die Vorrichtung dreht ohne jede Reibung.', 'Reibung gibt es in jedem Gelenk.'],
      ]),
      wahl('e) Der Stift steht 2 mm zu hoch. Was passiert?', p.o[1], 'Das Gelenk bleibt über der Achse, der Hebel springt auf.', [
        ['Das Gelenk sinkt tiefer, der Hebel klemmt ganz fest.', 'Ein höherer Stift hält die Lasche höher, nicht tiefer.'],
        ['Das Gelenk bleibt gleich, nur der Griff steht schräger.', 'Griff und Gelenk gehören zum gleichen Hebel. Beides ändert sich.'],
      ]),
    ];
  },
  fehler: (p) => { const q = p.q as (typeof ANSCHLAG)[number]; return [{ ask: 0, v: +(q.A - q.s).toFixed(1), msg: 'Ziehe noch die halbe Laschenhöhe ab. Der Stift berührt die Unterkante, nicht die Mitte.' }]; },
  tipps: () => ['Rechne von der Achse nach unten: Achshöhe − halbe Laschenhöhe − Stifthöhe.', 'Höchster Stift gibt den kleinsten Wert.', 'Die Lasche drückt in ihrer Richtung. Zeigt der Druck das Gelenk nach oben oder nach unten?'],
  loesung: (p) => { const q = p.q as (typeof ANSCHLAG)[number], e = q.A - q.h / 2 - q.s; return [
    'Formel ohne Zahlen: e = Achshöhe − Laschenhöhe : 2 − Stifthöhe',
    `a) e = ${an(q.A)} − ${an(q.h)} : 2 − ${an(q.s)} = ${fmt(e, 1)} mm`, `b) Stift am höchsten: ${an(q.A)} − ${an(q.h / 2)} − ${fmt(q.s + 0.1, 1)} = ${fmt(e - 0.1, 1)} mm`,
    `c) Stift am tiefsten: ${an(q.A)} − ${an(q.h / 2)} − ${fmt(q.s - 0.1, 1)} = ${fmt(e + 0.1, 1)} mm`,
    'd) Das Gelenk ist über den Totpunkt hinaus. Die Kraft vom Werkstück drückt es gegen den Stift. Die Vorrichtung hält sich selbst.',
    `e) Das Gelenk läge ${fmt(2 - e, 1)} mm über der Achse. Der Totpunkt wird nie erreicht, der Hebel springt beim Loslassen auf.`,
  ]; },
});

const mzb12 = task({
  id: 'mzb12', karte: 'vorrichtung', stufe: 2, familie: 'begruenden', src: SRC,
  title: 'Warum steht dieses Mass in der Gruppenzeichnung?',
  gen: () => ({ o: reihen() }),
  draw: () => B.buchsenBild(),
  text: () => 'Eine Gruppenzeichnung hat nur wenige Masse. Hier ist die Lage der Bohrungen für die Bohrbuchsen angegeben. Das Werkstück liegt auf Fläche A und an Fläche B an.',
  asks: (p) => [
    wahl('a) Was bedeutet 15 im rechteckigen Rahmen?', p.o[0], 'Theoretisch genaues Mass', [
      ['Prüfmass für die Kontrolle', 'Ein Prüfmass steht in einem Rahmen mit runden Enden.'],
      ['Hilfsmass ohne Bedeutung', 'Ein Hilfsmass steht in Klammern.'],
      ['Mass mit Allgemeintoleranz', 'Ein Mass im Rahmen hat keine eigene Toleranz. Die Abweichung steht im Toleranzrahmen.'],
    ]),
    wahl('b) Wo muss die Achse der Bohrung liegen?', p.o[1], 'in einem Zylinder mit ⌀0,02 mm', [
      ['in einem Zylinder mit ⌀0,04 mm', 'Der Wert im Toleranzrahmen ist schon der ganze Durchmesser der Zone.'],
      ['zwischen zwei Ebenen mit 0,02 mm', 'Das Zeichen ⌀ vor dem Wert macht die Zone zu einem Zylinder.'],
      ['zwischen zwei Kreisen mit 0,02 mm', 'Das wäre die Zone der Rundheit. Hier geht es um die Position.'],
    ]),
    wahl('c) Warum steht die Angabe nicht nur beim Einzelteil?', p.o[2], 'Die Lage stimmt erst nach dem Zusammenbau.', [
      ['Die Bohrung entsteht erst beim Bohren des Werkstücks.', 'Die Bohrung im Träger ist dann schon lange fertig, die Buchse sitzt darin.'],
      ['Der Träger hat keine eigene Einzelteilzeichnung.', 'Der Bohrbuchsenträger ist ein Eigenteil und hat eine Einzelteilzeichnung.'],
      ['Die Buchse ist ein Normteil ohne feste Masse.', 'Normteile haben genormte Masse. Es geht um die Lage der Bohrung.'],
    ]),
    wahl('d) Zu welchem Teil gehören die Flächen A und B?', p.o[3], 'Beide gehören zum Support.', [
      ['Beide gehören zum Bohrbuchsenträger.', 'Der Träger beginnt erst über der waagrechten Fuge.'],
      ['A gehört zum Support, B zum Träger.', 'Die Fläche B endet oben an der Fuge. Darunter ist alles Support.'],
    ]),
  ],
  tipps: () => ['Rahmen rechteckig, Rahmen mit runden Enden, Klammern: drei verschiedene Bedeutungen.', 'Lies den Toleranzrahmen von links nach rechts: Merkmal, Zone, Bezüge.', 'Bohrung und Bezüge A, B sitzen an zwei verschiedenen Teilen.'],
  loesung: () => [
    'a) 15 ist ein theoretisch genaues Mass. Es zeigt den idealen Ort der Achse.', 'b) Position ⌀0,02 zu A und B: Die Achse liegt in einem Zylinder mit ⌀0,02 mm.',
    'c) Die Bohrung sitzt im Bohrbuchsenträger, die Bezüge A und B am Support. Prüfen kann man das erst, wenn beide verschraubt und verstiftet sind.', 'd) Auflage A und Anlage B sind Flächen des Supports.',
  ],
  loesungsbild: () => B.buchsenBild({ hervor: 'rahmen' }),
});

// ================================================================= mzb13 Demontage

export const DEMO = { bolzen: 82, frei: 71, augen: 32 };
const mzb13 = task({
  id: 'mzb13', karte: 'vorrichtung', stufe: 3, familie: 'kette', src: SRC,
  title: 'Reparatur: Lasche und Druckbolzen ausbauen',
  gen: () => ({ o: reihen() }),
  draw: () => B.vorrichtung({ nummern: mitNummern(['winkel', 'lasche', 'druck', 'einstell', 'raendel', 'lager', 'gelenk1', 'gelenk2', 'anschlag']), werkstueck: false }),
  text: () => `Prüfungsstil. Das Werkstück ist entfernt. Der Druckbolzen (6) ist ${DEMO.bolzen} mm lang und hat ⌀20. Zwischen dem linken Führungsauge und der senkrechten Anlagefläche sind ${DEMO.frei} mm frei. Zwischen den beiden Lageraugen rechts sind ${DEMO.augen} mm frei.`,
  asks: (p) => [
    wahl('a) Nur die Lasche (5) ist defekt. Welche Stifte müssen raus?', p.o[0], '12 und 13', [
      ['11 und 12', 'Dann hängt die Lasche noch mit Stift 13 am Druckbolzen.'], ['11 und 13', 'Dann hängt die Lasche noch mit Stift 12 am Winkelhebel.'], ['13 und 14', 'Stift 14 ist der Anschlag. Er hält die Lasche nicht.'],
    ]),
    wahl('b) Wo sitzen diese Stifte fest?', p.o[1], 'in der Lasche', [['im Winkelhebel', 'Der Winkelhebel hat E7. Dort hat der Stift Spiel.'], ['im Druckbolzen', 'Der Druckbolzen hat E7. Dort hat der Stift Spiel.']]),
    zahl('c) Um wie viel ist der Druckbolzen links zu lang zum Ausbauen?', DEMO.bolzen - DEMO.frei, 'mm', 0),
    wahl('d) Wie kommt der Druckbolzen heraus?', p.o[2], 'nach rechts, zwischen den Lageraugen durch', [
      ['nach links, über die Auflagefläche hinaus', 'Links ist zu wenig Platz, siehe c).'],
      ['nach oben, zwischen den Führungsaugen durch', 'Die Führungsaugen umschliessen den Bolzen ganz. Er geht nur längs heraus.'],
    ]),
    wahl('e) Was muss vorher weg?', p.o[3], '7, 8 und der Winkelhebel mit Lasche', [
      ['nur der Winkelhebel mit Lasche', 'Die Rändelmutter mit ⌀36 passt nicht durch das Führungsauge mit ⌀20.'],
      ['nur die Teile 7 und 8', 'Der Winkelhebel versperrt den Platz zwischen den Lageraugen.'],
      ['7, 8 und der Anschlagstift 14', 'Der Winkelhebel sitzt noch zwischen den Lageraugen.'],
    ]),
  ],
  tipps: () => ['Die Lasche hängt an zwei Stiften.', 'P9 gibt Übermass, E7 gibt Spiel.', 'Vergleiche Bolzenlänge und freien Weg auf beiden Seiten.'],
  loesung: () => [
    'Formel ohne Zahlen: fehlender Weg = Bolzenlänge − freier Weg',
    'a) Stift 12 verbindet die Lasche mit dem Winkelhebel, Stift 13 mit dem Druckbolzen. Beide müssen raus.', 'b) Lasche P9 mit Stift m6: Übermass. Man treibt die Stifte mit einem Durchtreiber aus.',
    `c) ${DEMO.bolzen} − ${DEMO.frei} = ${DEMO.bolzen - DEMO.frei} mm zu lang.`, `d) Nach rechts: Zwischen den Lageraugen sind ${DEMO.augen} mm frei, der Bolzen hat ⌀20.`,
    'e) Zuerst Einstellschraube (7) und Rändelmutter (8) abschrauben. Dann Stift 11 und 13 austreiben und den Winkelhebel mit der Lasche herausheben.',
  ],
});

// ================================================================= mzb14 Fehlerbild

const [sx, sy] = [(u: number) => B.sp(u, 0)[0], (v: number) => B.sp(0, v)[1]];
const FEHLER: B.SchnittFehler[] = ['stift', 'schraffur', 'auge'];
const mzb14 = task({
  id: 'mzb14', karte: 'vorrichtung', stufe: 2, familie: 'fehler', src: 'nach NA 2022 S. 530; NA S. 51 und 53',
  title: 'Drei Fehler im Schnitt A-A',
  gen: () => ({}),
  draw: () => B.schnittGelenk({ fehler: FEHLER }),
  text: () => 'Waagrechter Schnitt durch die drei Stifte. Beim Schraffieren sind <b>drei Fehler</b> passiert. Tippe sie an und wähle den Grund.',
  asks: () => [{
    kind: 'fehlerbild', k: 'Drei Fehler antippen', basis: () => B.schnittGelenk({ fehler: FEHLER }), korrigiert: () => B.schnittGelenk(),
    gruende: ['Stift ist längs geschnitten', 'Nachbarteile sind gleich schraffiert', 'Ein Teil hat zwei Schraffuren', 'Hohlraum ist schraffiert', 'Teil muss geschnitten sein'],
    stellen: [
      { id: 'st', name: 'Mittlerer Stift', x: sx(25), y: sy(10), auch: [[sx(25), sy(-10)]], fehler: true, grund: 0, msg: 'Stifte schneidet man nicht längs. Sie bleiben weiss.' },
      { id: 'la', name: 'Lasche', x: sx(40), y: sy(0), fehler: true, grund: 1, msg: 'Lasche und Winkelhebel haben dieselbe Schraffur. Nachbarteile brauchen eine andere Richtung oder einen anderen Abstand.' },
      { id: 'au', name: 'Unteres Lagerauge', x: sx(-11), y: sy(-24), auch: [[sx(11), sy(-24)]], fehler: true, grund: 2, msg: 'Beide Lageraugen gehören zum Support. Ein Teil hat überall die gleiche Schraffur.' },
      { id: 'ao', name: 'Oberes Lagerauge', x: sx(-11), y: sy(24), auch: [[sx(11), sy(24)]], msg: 'Richtig: Support geschnitten, gleiche Schraffur wie das Führungsauge.' },
      { id: 's11', name: 'Rechter Stift', x: sx(0), y: sy(20), auch: [[sx(0), sy(-20)]], msg: 'Richtig: Der Stift ist nicht längs geschnitten.' },
      { id: 'wi', name: 'Winkelhebel', x: sx(-11), y: sy(6), msg: 'Richtig: Der Winkelhebel ist geschnitten und anders schraffiert als der Support.' },
      { id: 's13', name: 'Linker Stift', x: sx(55), y: sy(6), msg: 'Richtig: Der Stift ist nicht längs geschnitten.' },
      { id: 'db', name: 'Druckbolzen links', x: sx(85), y: sy(0), msg: 'Richtig: Ein voller Bolzen bleibt ungeschnitten. Nur am Schlitz gibt es einen Teilschnitt.' },
      { id: 'fa', name: 'Oberes Führungsauge', x: sx(73), y: sy(14), msg: 'Richtig: Support geschnitten.' },
    ],
  }],
  tipps: () => ['Volle Teile wie Stifte und Bolzen schneidet man nicht längs.', 'Gehe Teil für Teil durch: Hat ein Teil überall die gleiche Schraffur?', 'Vergleiche dann Nachbarteile: Richtung und Abstand müssen sich unterscheiden.'],
  loesung: () => ['Mittlerer Stift: Er darf nicht schraffiert sein. Stifte werden nicht längs geschnitten.', 'Lasche: Sie hat die gleiche Schraffur wie der Winkelhebel. Richtig ist eine andere Richtung oder ein anderer Abstand.', 'Unteres Lagerauge: Es gehört zum Support und braucht die gleiche Schraffur wie das obere.'],
  loesungsbild: () => B.schnittGelenk(),
});

export const VORRICHTUNG_FORMELN: Formel[] = [
  { name: 'Gelenk mit Zylinderstift m6', f: 'fest: ES − ei &lt; 0 · beweglich: EI − es &gt; 0', g: 'Fest zum Beispiel mit P9 oder N7, beweglich mit E7 oder E9. Der Stift sitzt in einem Teil fest und dreht im anderen.' },
  { name: 'Kraft in der Lasche', f: 'F<sub>L</sub> = F<sub>H</sub> · L : a', g: 'F_H Handkraft in N, L Hebelarm am Griff in mm, a wirksamer Hebelarm der Lasche in mm (Lot vom Drehpunkt auf die Lasche)' },
  { name: 'Verstellweg der Einstellschraube', f: 's = n · P', g: 's Weg in mm, n Umdrehungen, P Steigung in mm' },
];

export const VORRICHTUNG_BEGRIFFE: Begriff[] = [
  { wort: 'Kniehebel', erkl: 'Zwei Hebel mit einem Gelenk in der Mitte. Je mehr sie sich strecken, desto grösser wird die Kraft.', frage: 'Wie heisst der Antrieb aus zwei Hebeln mit Gelenk, der kurz vor dem Strecken sehr stark drückt?', bsp: 'Spannhebel, Presse, Schliesseinheit einer Spritzgiessmaschine.', bild: () => B.spannhebel({ a: 8 }) },
  { wort: 'Totpunkt', erkl: 'Lage, in der Winkelhebel und Lasche genau auf einer Linie liegen. Hier kehrt die Bewegung des Druckbolzens um.', frage: 'Wie heisst die gestreckte Lage eines Kniehebels?', merk: 'Etwas über den Totpunkt hinaus bis zum Anschlag: Die Vorrichtung hält sich selbst.' },
  { wort: 'Kontern', erkl: 'Eine Mutter gegen ein Teil oder eine zweite Mutter ziehen, damit sich das Gewinde nicht verstellt.', frage: 'Wie nennt man das Festklemmen eines Gewindes mit einer zusätzlichen Mutter?', bsp: 'Die Rändelmutter klemmt die Einstellschraube.' },
];

export const VORRICHTUNG_TASKS: Task[] = [mzb1, mzb2, mzb3, mzb4, mzb5, mzb6, mzb7, mzb8, mzb9, mzb10, mzb11, mzb12, mzb13, mzb14];
