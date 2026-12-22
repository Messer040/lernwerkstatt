// Probeklausur «Masstoleranzen und Passungen» (30 P). Stoff: TopDesign Kap. 6 (S. 91–110). Eigene Worte, eigene Teile und Werte.
// Abmasse: Tabellenbuch Metall S. 108–112 (ISO 286-2, ISO 2768-1).
import { task, type Task } from '../../../core/types';
import { fmt, mischen, pick } from '../../../core/zahl';
import { ausw, ord, rfListe, rfLoesung, type Aussage } from '../../maschinen/hilfe';
import { wahl } from '../gps-grundsaetze/aufgaben';
import { felder, tabelle } from './bilder';
import { laufrolle, reiter, schieberFuehrung } from './klausur-bilder';

const SRC = 'Probeklausur, Stoff TopDesign Kap. 6';
type Paar = [number, number]; // [unteres, oberes] Abmass in µm
type Bereich = [number, Record<string, Paar>];
/** Tabellenbuch S. 108–111: Bereich bis und mit … mm. */
const TAB: Bereich[] = [
  [6, { H7: [0, 12] }],
  [10, { H7: [0, 15], G7: [5, 20], R7: [-28, -13], f7: [-28, -13], g6: [-14, -5], k6: [1, 10], n6: [10, 19], h6: [-9, 0] }],
  [18, { H7: [0, 18], F8: [16, 43], G7: [6, 24], K7: [-12, 6], R7: [-34, -16], N9: [-43, 0], P9: [-61, -18], f7: [-34, -16], g6: [-17, -6], k6: [1, 12], n6: [12, 23], h6: [-11, 0], h9: [-43, 0] }],
  [30, { H7: [0, 21], F8: [20, 53], G7: [7, 28], K7: [-15, 6], R7: [-41, -20], N9: [-52, 0], P9: [-74, -22], f7: [-41, -20], g6: [-20, -7], k6: [2, 15], n6: [15, 28], h6: [-13, 0], h9: [-52, 0] }],
  [50, { H7: [0, 25], F8: [25, 64], G7: [9, 34], K7: [-18, 7], R7: [-50, -25], N9: [-62, 0], P9: [-88, -26], f7: [-50, -25], g6: [-25, -9], k6: [2, 18], n6: [17, 33], h6: [-16, 0], h9: [-62, 0] }],
  [80, { H7: [0, 30], F8: [30, 76], G7: [10, 40], K7: [-21, 9], N9: [-74, 0], P9: [-106, -32], f7: [-60, -30], g6: [-29, -10], k6: [2, 21], n6: [20, 39], h6: [-19, 0], h9: [-74, 0] }],
];
export const tb = (n: number, k: string): Paar => TAB.find((b) => n <= b[0])![1][k];

const vz = (x: number, d = 0) => (Math.abs(x) < 1e-9 ? '0' : `${x > 0 ? '+' : '−'}${Math.abs(x).toFixed(d).replace('.', ',')}`);
const mm3 = (x: number) => x.toFixed(3).replace('.', ',');
const rd = (x: number, d = 3) => +x.toFixed(d);
const abm = (n: number, k: string) => { const [u, o] = tb(n, k); return `${vz(o)}/${vz(u)} µm`; };
const um = (k: string, v: number) => ({ k, unit: 'µm', v, d: 0, exakt: true, ...(v < 0 ? { neg: true } : {}) });
const mm = (k: string, v: number, d: number) => ({ k, unit: 'mm', v: rd(v), d, tol: 0.001, ...(v < 0 ? { neg: true } : {}) });

const ARTEN = ['Spielpassung', 'Übergangspassung', 'Übermasspassung'] as const;
const art = (hoch: number, tief: number) => (tief >= 0 ? ARTEN[0] : hoch <= 0 ? ARTEN[2] : ARTEN[1]);
const ART_IST: Record<string, string> = {
  Spielpassung: 'Hier ist die Welle immer kleiner als die Bohrung (höchstens gleich gross).',
  Übergangspassung: 'Hier gibt es je nach Teil Spiel oder Übermass.',
  Übermasspassung: 'Hier ist die Welle immer grösser als die Bohrung.',
};

// ---------- Messprotokoll ----------
type Urteil = 'in Ordnung' | 'Nacharbeit' | 'Ausschuss';
const URTEILE: Urteil[] = ['in Ordnung', 'Nacharbeit', 'Ausschuss'];
/** Name, Nennmass, ⌀?, Klasse, Aussenmass? */
const TEILE: [string, number, boolean, string, boolean][] = [
  ['Ring, Bohrung', 16, true, 'H7', false], ['Ring, Stiftloch', 5, true, 'H7', false], ['Rolle, Breite', 40, false, 'h9', true],
  ['Bolzen, Zapfen', 16, true, 'g6', true], ['Rolle, Bohrung', 20, true, 'H7', false], ['Bolzen, Sitz', 20, true, 'h6', true],
];
const massText = (t: (typeof TEILE)[number]) => `${t[2] ? '⌀' : ''}${t[1]} ${t[3]}`;
function istmass(t: (typeof TEILE)[number], u: Urteil): number {
  const [lo, hi] = tb(t[1], t[3]), T = hi - lo, x = pick([3, 5, 8]);
  // «in Ordnung» darf auch genau auf der Grenze liegen
  const a = u === 'in Ordnung' ? pick([lo, hi, lo + Math.round(T * 0.3), lo + Math.round(T * 0.7)]) : (u === 'Nacharbeit') === t[4] ? hi + x : lo - x;
  return rd(t[1] + a / 1000);
}

// ---------- Begriffe ----------
const BEGRIFF: { t: string; r: string; f: [string, string][] }[] = [
  { t: 'Mass, das man am fertigen Werkstück misst', r: 'Istmass', f: [['Nennmass', 'Das Nennmass steht auf der Zeichnung. Man misst es nicht.'], ['Grenzmass', 'Grenzmasse sind Höchst- und Mindestmass. Sie werden gerechnet.'], ['Abmass', 'Das Abmass ist eine Differenz zum Nennmass.']] },
  { t: 'Differenz zwischen einem Mass und seinem Nennmass', r: 'Abmass', f: [['Passtoleranz', 'Die Passtoleranz ist die Summe der Toleranzen von Bohrung und Welle.'], ['Istmass', 'Das Istmass ist ein gemessenes Mass, keine Differenz.'], ['Masstoleranz', 'Die Masstoleranz ist die Differenz der beiden Grenzmasse.']] },
  { t: 'Grösstes zugelassenes Mass', r: 'Höchstmass', f: [['Höchstspiel', 'Das Höchstspiel gehört zu zwei Teilen. Hier geht es um ein einzelnes Mass.'], ['oberes Abmass', 'Das obere Abmass ist nur der Unterschied zum Nennmass.'], ['Nennmass', 'Das zugelassene Mass kann auch grösser oder kleiner als das Nennmass sein.']] },
  { t: 'Rechteck im Schema, zwischen oberem und unterem Abmass', r: 'Toleranzfeld', f: [['Nulllinie', 'Die Nulllinie ist die Linie für das Nennmass.'], ['Grundtoleranzgrad', 'Der Grundtoleranzgrad ist die Zahl, z. B. die 7 in H7.'], ['Spiel', 'Spiel ist der Abstand zwischen zwei Teilen.']] },
  { t: 'Die Bohrung hat immer die Lage H, die Wellen wählt man dazu', r: 'Einheitsbohrung', f: [['Einheitswelle', 'Bei der Einheitswelle hat die Welle immer die Lage h.'], ['Spielpassung', 'Mit H kann man alle drei Passungsarten bilden.'], ['Allgemeintoleranz', 'Die Allgemeintoleranz gilt für Masse ohne eigene Toleranz.']] },
  { t: 'Differenz zwischen Höchstmass und Mindestmass', r: 'Masstoleranz', f: [['Höchstspiel', 'Das Höchstspiel gehört zu einer Bohrung und einer Welle.'], ['Abmass', 'Ein Abmass bezieht sich auf das Nennmass.'], ['Übermass', 'Übermass gibt es nur bei zwei Teilen: Welle grösser als Bohrung.']] },
];

// ---------- Eigenschaften (TB S. 113) ----------
const FUEGEN: { p: string; r: string; g: string }[] = [
  { p: 'H8/e8', r: 'Sehr leicht von Hand', g: 'Merkliches Spiel, z. B. Hebellagerungen.' },
  { p: 'H8/h9', r: 'Mit Handkraft', g: 'Kaum merkliches Spiel, z. B. Distanzbuchsen und Stellringe auf Wellen.' },
  { p: 'H7/n6', r: 'Mit geringer Presskraft', g: 'Eher Übermass als Spiel, z. B. Bohrbuchsen in Vorrichtungen.' },
  { p: 'H7/s6', r: 'Mit grosser Presskraft', g: 'Reichliches Übermass, z. B. Gleitlagerbuchsen im Gehäuse.' },
];

const AUSSAGEN: Aussage[] = [
  ['Ein Teil stellt man so genau wie möglich her.', false, 'Man stellt es nur so genau wie nötig her. Genauer kostet mehr.'],
  ['«Über 18 bis 30» gilt auch für das Nennmass 30.', true, 'Es gilt: bis und mit 30 mm.'],
  ['Beim gleichen Nennmass gilt: Je kleiner die Zahl in H7 oder H8, desto kleiner die Masstoleranz.', true, 'Die Zahl ist der Grundtoleranzgrad. H7 ist enger als H8.'],
  ['Das ISO-Toleranzsystem gilt nur für runde Teile.', false, 'Es gilt auch für andere Formen, z. B. für die Breite einer Nut.'],
  ['Bei der Einheitsbohrung ist die Bohrung nie kleiner als das Nennmass.', true, 'H hat das untere Abmass 0.'],
  ['Eine h-Welle ist nie kleiner als das Nennmass.', false, 'Umgekehrt: h hat das obere Abmass 0. Die Welle ist nie grösser als das Nennmass.'],
  ['Vor dem Abmass 0 steht immer ein Pluszeichen.', false, 'Vor der 0 steht kein Vorzeichen.'],
  ['Die Angabe zur Allgemeintoleranz gehört auf jede Zeichnung.', true, 'Alle Masse müssen toleriert sein. Die Angabe gilt für Masse ohne eigene Toleranz.'],
];

export const KLAUSUR: Task[] = [
  task({
    id: 'pak1', karte: 'klausur', stufe: 2, familie: 'umgekehrt', src: `${SRC} (S. 97–99)`,
    title: 'Klausur 1: Abmasse ergänzen und eintragen (3 P)',
    gen: () => ({ n: [pick([15, 25, 35]), pick([20, 40, 60])], o: pick([0.1, 0.05, -0.1]), T: pick([0.2, 0.25, 0.3]), u: pick([-0.15, -0.05, 0.05]), T2: pick([0.1, 0.2, 0.3]), h: pick([0.1, 0.2]), r: ord(5) }),
    draw: (p) => tabelle('Masse mit fehlenden Abmassen', [
      ['', 'Nennmass', 'ob. Abmass', 'unt. Abmass', 'Toleranz'],
      ['a)', String(p.n[0]), vz(p.o, 2), '?', fmt(p.T)], ['b)', `⌀${p.n[1]}`, '?', vz(p.u, 2), fmt(p.T2)],
    ], [60, 120, 145, 145, 130]),
    text: (p) => `In der Tabelle fehlen zwei Abmasse (alle Werte in mm). c) Eine Leiste mit dem Nennmass 50 darf ${fmt(50 - p.h)} bis ${fmt(50 - p.h - 0.1)} mm breit sein.`,
    asks: (p) => [
      mm('a) Unteres Abmass (mit Vorzeichen)', p.o - p.T, 2), mm('b) Oberes Abmass (mit Vorzeichen)', p.u + p.T2, 2),
      wahl('c) Eintrag auf der Zeichnung (oben / unten)', p.r[0], `50 ${vz(-p.h, 1)} / ${vz(-p.h - 0.1, 1)}`, [
        [`50 ${vz(-p.h - 0.1, 1)} / ${vz(-p.h, 1)}`, `Oben steht das Abmass für das Höchstmass. ${vz(-p.h, 1)} ist grösser als ${vz(-p.h - 0.1, 1)}, also steht ${vz(-p.h, 1)} oben.`],
        [`50 ${vz(p.h, 1)} / ${vz(-p.h - 0.1, 1)}`, `Damit wäre das Höchstmass ${fmt(50 + p.h)} mm. Beide Grenzmasse liegen aber unter 50.`],
        [`50 ${vz(p.h + 0.1, 1)} / ${vz(p.h, 1)}`, 'Damit wäre die Leiste breiter als 50 mm.'],
      ]),
    ],
    fehler: (p) => [{ ask: 0, v: rd(p.o + p.T), msg: 'Das untere Abmass liegt tiefer als das obere. Zieh die Toleranz ab.' }, { ask: 1, v: rd(p.u - p.T2), msg: 'Das obere Abmass liegt höher als das untere. Zähl die Toleranz dazu.' }],
    tipps: () => ['Toleranz = oberes Abmass − unteres Abmass.', 'Stell die Formel um. Achte auf die Vorzeichen.', 'Oben steht immer das Abmass, das zum Höchstmass führt.'],
    loesung: (p) => ['T = oberes Abmass − unteres Abmass', `a) ${vz(p.o, 2)} − ${fmt(p.T)} = ${vz(p.o - p.T, 2)} mm`, `b) ${vz(p.u, 2)} + ${fmt(p.T2)} = ${vz(p.u + p.T2, 2)} mm`, `c) ${fmt(50 - p.h)} − 50 = ${vz(-p.h, 1)} (oben), ${fmt(50 - p.h - 0.1)} − 50 = ${vz(-p.h - 0.1, 1)} (unten)`],
  }),
  task({
    id: 'pak2', karte: 'klausur', stufe: 3, familie: 'begruenden', src: `${SRC} (S. 105); Tabellenbuch S. 108–111`,
    title: 'Klausur 2: Messprotokoll beurteilen (4 P)',
    gen: () => { const u = mischen<Urteil>([...URTEILE, pick(URTEILE)]); return { m: mischen([...TEILE.keys()]).slice(0, 4).map((i, n) => ({ i, u: u[n], ist: istmass(TEILE[i], u[n]) })), r: ord(3, 3, 3, 3) }; },
    draw: (p) => tabelle('Messprotokoll', [['', 'Teil', 'Mass', 'Istmass'], ...p.m.map((x, n) => [`${'abcd'[n]})`, TEILE[x.i][0], massText(TEILE[x.i]), mm3(x.ist)])], [60, 210, 140, 140]),
    text: () => 'Eine Rolle sitzt mit Ring und Stift auf einem Bolzen. Vier Masse sind gemessen (in mm). Nimm die Abmasse aus dem Tabellenbuch. Wie lautet das Urteil?',
    asks: (p) => p.m.map((x, n) => {
      const t = TEILE[x.i], [lo, hi] = tb(t[1], t[3]);
      const grenzen = `Erlaubt sind ${mm3(t[1] + lo / 1000)} bis ${mm3(t[1] + hi / 1000)} mm. Die Grenzen gehören dazu.`;
      const mat = t[4] ? 'Ein Aussenmass kann man nur kleiner machen.' : 'Eine Bohrung kann man nur grösser machen.';
      return wahl(`${'abcd'[n]}) ${t[0]}`, p.r[n], x.u, URTEILE.filter((y) => y !== x.u).map((y): [string, string] => [y, `${grenzen}${x.u === 'in Ordnung' || y === 'in Ordnung' ? '' : ` ${mat}`}`]));
    }),
    tipps: () => ['Schlag zuerst beide Abmasse nach. µm : 1000 = mm.', 'Liegt das Istmass genau auf der Grenze, ist das Teil noch gut.', 'Überlege: Kann man noch Werkstoff wegnehmen?'],
    loesung: (p) => p.m.map((x, n) => { const t = TEILE[x.i], [lo, hi] = tb(t[1], t[3]); return `${'abcd'[n]}) ${massText(t)} (${abm(t[1], t[3])}): ${mm3(t[1] + lo / 1000)} bis ${mm3(t[1] + hi / 1000)} mm. Istmass ${mm3(x.ist)} mm: ${x.u}.`; }),
  }),
  task({
    id: 'pak3', karte: 'klausur', stufe: 2, familie: 'begruenden', src: `${SRC} (S. 92–93); Tabellenbuch S. 112`,
    title: 'Klausur 3: Der Schieber passt nicht (3 P)',
    gen: () => { const [b, T] = pick([[20, 0.2], [25, 0.2], [30, 0.2], [40, 0.3], [50, 0.3]]); return { b, T, s: rd(b + T * pick([0.4, 0.5, 0.7])), f: rd(b - T * pick([0.3, 0.6, 0.7])), r: ord(3, 4) }; },
    draw: (p) => schieberFuehrung(p.b),
    text: (p) => `Beide Zeichnungen haben nur das Mass ${p.b} und den Hinweis «ISO 2768-m». Gemessen: Schieber ${fmt(p.s, 2)} mm, Führung ${fmt(p.f, 2)} mm.`,
    asks: (p) => [
      wahl('a) Welches Teil ist falsch gefertigt?', p.r[0], 'Keines von beiden', [['Nur der Schieber', `Erlaubt sind ${fmt(p.b - p.T, 1)} bis ${fmt(p.b + p.T, 1)} mm. Der Schieber ist gut.`], ['Nur die Führung', `Erlaubt sind ${fmt(p.b - p.T, 1)} bis ${fmt(p.b + p.T, 1)} mm. Die Führung ist gut.`]]),
      mm('b) Um wie viel ist der Schieber zu breit für die Führung?', p.s - p.f, 2),
      wahl('c) Wie löst man das Problem richtig?', p.r[1], `Das Mass ${p.b} an beiden Teilen als Passung tolerieren`, [
        ['Auf beiden Zeichnungen Klasse c statt m vorschreiben', 'c ist gröber als m. Dann passen die Teile noch schlechter.'],
        ['Alle Masse von beiden Teilen sehr eng tolerieren', 'So genau wie nötig, nicht so genau wie möglich. Nur das Mass für die Funktion braucht eine enge Toleranz.'],
        [`Den Schieber mit dem Nennmass ${p.b - 2} mm zeichnen`, 'Dann klemmt er nicht mehr, aber er hat viel zu viel Spiel.'],
      ]),
    ],
    fehler: (p) => [{ ask: 1, v: rd(p.s - p.b), msg: 'Vergleiche mit dem Istmass der Führung, nicht mit dem Nennmass.' }],
    tipps: () => ['Schlag die Allgemeintoleranz m für dieses Mass nach.', 'Vergleiche die beiden Istmasse miteinander.', 'Welches Mass ist für die Funktion wichtig?'],
    loesung: (p) => [`a) ISO 2768-m: ${p.b} ±${fmt(p.T, 1)} mm. Beide Istmasse liegen darin. Die Zeichnung ist ungenügend.`, `b) ${fmt(p.s, 2)} − ${fmt(p.f, 2)} = ${fmt(p.s - p.f, 2)} mm`, `c) Genügt die Allgemeintoleranz nicht, toleriert man das einzelne Mass, z. B. Führung ${p.b} H7 und Schieber ${p.b} g6.`],
  }),
  task({
    id: 'pak4', karte: 'klausur', stufe: 1, familie: 'umgekehrt', src: `${SRC} (S. 95–96, 106)`,
    title: 'Klausur 4: Welcher Begriff ist gemeint? (3 P)',
    gen: () => ({ i: mischen([...BEGRIFF.keys()]).slice(0, 3), r: ord(4, 4, 4) }),
    text: () => 'Wie heisst der Fachbegriff?',
    asks: (p) => p.i.map((x, n) => wahl(`${'abc'[n]}) ${BEGRIFF[x].t}`, p.r[n], BEGRIFF[x].r, BEGRIFF[x].f)),
    tipps: () => ['Gehört der Begriff zu einem Teil oder zu zwei Teilen?', 'Steht der Wert auf der Zeichnung, oder misst man ihn?', 'Ist es ein Mass oder ein Unterschied zwischen zwei Massen?'],
    loesung: (p) => p.i.map((x, n) => `${'abc'[n]}) ${BEGRIFF[x].t}: ${BEGRIFF[x].r}.`),
  }),
  task({
    // Referenz: TopDesign S. 107 (Darstellung), Motiv eigen
    id: 'pak5', karte: 'klausur', stufe: 3, familie: 'kette', src: `${SRC} (S. 107–108); Tabellenbuch S. 110`,
    title: 'Klausur 5: Passungen für eine Laufrolle (4 P)',
    gen: () => ({ d: pick([8, 10, 12, 16, 20, 25]), r: ord(3, 3) }),
    draw: (p) => laufrolle(p.d),
    loesungsbild: (p) => felder([{ n: 'h6', lo: tb(p.d, 'h6')[0], hi: 0, art: 'W' }, { n: 'G7', lo: tb(p.d, 'G7')[0], hi: tb(p.d, 'G7')[1], art: 'B' }, { n: 'R7', lo: tb(p.d, 'R7')[0], hi: tb(p.d, 'R7')[1], art: 'B' }], { titel: 'Toleranzfelder Achse, Gabel und Rolle' }),
    text: (p) => `Die Achse ist geschliffen: ⌀${p.d} h6. Sie soll sich in der Gabel drehen (1). Die Rolle soll fest auf der Achse sitzen (2). Zur Wahl stehen für die Bohrungen G7, K7 und R7.`,
    asks: (p) => {
      const k7 = 'K7/h6 ist eine Übergangspassung. Je nach Teil gibt es Spiel oder Übermass.';
      return [
        wahl('a) Bohrung in der Gabel (1)', p.r[0], 'G7', [['K7', k7], ['R7', 'R7/h6 ist eine Übermasspassung. Die Achse kann sich nicht drehen.']]),
        wahl('b) Bohrung in der Rolle (2)', p.r[1], 'R7', [['K7', k7], ['G7', 'G7/h6 ist eine Spielpassung. Die Rolle sitzt nicht fest.']]),
        um('c) Höchstspiel bei (1)', tb(p.d, 'G7')[1] - tb(p.d, 'h6')[0]),
        um('d) Kleinstes Übermass bei (2), ohne Vorzeichen', tb(p.d, 'h6')[0] - tb(p.d, 'R7')[1]),
      ];
    },
    fehler: (p) => [{ ask: 2, v: tb(p.d, 'G7')[1], msg: 'Die Achse kann kleiner als das Nennmass sein. Nimm ihr Mindestmass.' }, { ask: 3, v: -tb(p.d, 'R7')[0], msg: 'Das ist das grösste Übermass. Gesucht ist das kleinste.' }],
    tipps: () => ['Einheitswelle: Die Achse bleibt h6, man wählt die Bohrung dazu.', 'Höchstspiel: grösste Bohrung minus kleinste Achse.', 'Kleinstes Übermass: kleinste Achse minus grösste Bohrung.'],
    loesung: (p) => { const [hu] = tb(p.d, 'h6'), g = tb(p.d, 'G7'), r = tb(p.d, 'R7'); return [`⌀${p.d}: h6 = ${abm(p.d, 'h6')}, G7 = ${abm(p.d, 'G7')}, R7 = ${abm(p.d, 'R7')}`, 'a) Drehen: Spielpassung, also G7.', 'b) Fest: Übermasspassung, also R7.', `c) ES − ei = ${vz(g[1])} − (${vz(hu)}) = ${g[1] - hu} µm`, `d) ei − ES = ${vz(hu)} − (${vz(r[1])}) = ${hu - r[1]} µm`]; },
  }),
  task({
    id: 'pak6', karte: 'klausur', stufe: 2, familie: 'bild', src: `${SRC} (S. 100–103); Tabellenbuch S. 108`,
    title: 'Klausur 6: Toleranzfelder lesen (3 P)',
    gen: () => ({ n: pick([10, 16, 25, 40, 60]), w: pick(['f7', 'g6', 'k6', 'n6']), r: ord(4, 3) }),
    draw: (p) => { const [u, o] = tb(p.n, 'H7'), [a, b] = tb(p.n, p.w); return felder([{ n: 'H7', lo: u, hi: o, art: 'B' }, { n: '?', lo: a, hi: b, art: 'W' }], { titel: 'Toleranzfelder einer Passung' }); },
    text: (p) => `Das Schema zeigt eine Passung mit dem Nennmass ⌀${p.n}. Die Toleranzklasse der Welle fehlt.`,
    asks: (p) => {
      const [, o] = tb(p.n, 'H7'), [a, b] = tb(p.n, p.w), A = art(o - a, -b);
      return [
        wahl('a) Toleranzklasse der Welle', p.r[0], p.w, ['f7', 'g6', 'k6', 'n6'].filter((k) => k !== p.w).map((k): [string, string] => [k, `Bei ⌀${p.n} hat ${k} die Abmasse ${abm(p.n, k)}.`])),
        wahl('b) Passungsart', p.r[1], A, ARTEN.filter((k) => k !== A).map((k): [string, string] => [k, ART_IST[A]])),
        um('c) Höchstspiel', o - a),
      ];
    },
    fehler: (p) => { const [, o] = tb(p.n, 'H7'), [, b] = tb(p.n, p.w); return o - b > 0 ? [{ ask: 2, v: o - b, msg: 'Nimm die kleinste Welle, also das untere Abmass.' }] : []; },
    tipps: () => ['Lies die beiden Abmasse der Welle ab. Such sie in der Zeile für dieses Nennmass.', 'Überdecken sich die beiden Felder in der Höhe?', 'Höchstspiel: oberste Kante der Bohrung bis unterste Kante der Welle.'],
    loesung: (p) => { const [, o] = tb(p.n, 'H7'), [a, b] = tb(p.n, p.w); return [`a) ${abm(p.n, p.w)} bei ⌀${p.n}: ${p.w}`, `b) ${art(o - a, -b)}. ${ART_IST[art(o - a, -b)]}`, `c) ES − ei = ${vz(o)} − (${vz(a)}) = ${o - a} µm`]; },
  }),
  task({
    id: 'pak7', karte: 'klausur', stufe: 3, familie: 'rechnen', src: `${SRC} (S. 103–104); Tabellenbuch S. 110–111`,
    title: 'Klausur 7: Passung mit Einheitswelle (3 P)',
    // R7 nur bis ⌀50: Darüber trennt das Tabellenbuch den Bereich bei 65
    gen: () => { const q = pick(['P9/h9', 'N9/h9', 'F8/h9', 'K7/h6', 'R7/h6', 'R7/h6']); return { n: pick(q === 'R7/h6' ? [16, 25, 40] : [16, 25, 40, 55, 70]), p: q, r: ord(3) }; },
    text: (p) => `Welche Passungsart ist ⌀${p.n} ${p.p}? Schlag die Abmasse nach und beweise es mit den zwei Grenzfällen.`,
    asks: (p) => {
      const [B, W] = p.p.split('/').map((k) => tb(p.n, k)), A = art(B[1] - W[0], B[0] - W[1]);
      return [
        um('a) Grösste Bohrung minus kleinste Welle (mit Vorzeichen)', B[1] - W[0]), um('b) Kleinste Bohrung minus grösste Welle (mit Vorzeichen)', B[0] - W[1]),
        wahl('c) Passungsart', p.r[0], A, ARTEN.filter((k) => k !== A).map((k): [string, string] => [k, `${ART_IST[A]} Schau auf die Vorzeichen von a) und b).`])),
      ];
    },
    fehler: (p) => { const [B, W] = p.p.split('/').map((k) => tb(p.n, k)), b = B[0] - W[1]; return b < 0 ? [{ ask: 1, v: -b, msg: 'Der Betrag stimmt. Die Welle ist hier grösser als die Bohrung, darum ist das Resultat negativ.' }] : []; },
    tipps: () => ['Rechne mit den Abmassen in µm. Das Nennmass fällt weg.', 'a) ES − ei, b) EI − es. Achte auf die Vorzeichen.', 'Plus heisst Spiel, Minus heisst Übermass. Ist beides möglich?'],
    loesung: (p) => { const [kb, kw] = p.p.split('/'), B = tb(p.n, kb), W = tb(p.n, kw), h = B[1] - W[0], t = B[0] - W[1]; return [`⌀${p.n}: ${kb} = ${abm(p.n, kb)}, ${kw} = ${abm(p.n, kw)}`, `a) ES − ei = ${vz(B[1])} − (${vz(W[0])}) = ${vz(h)} µm`, `b) EI − es = ${vz(B[0])} − ${vz(W[1])} = ${vz(t)} µm`, `c) ${art(h, t)}. ${ART_IST[art(h, t)]}`]; },
  }),
  task({
    id: 'pak8', karte: 'klausur', stufe: 2, familie: 'umgekehrt', src: `${SRC} (S. 108); Tabellenbuch S. 113`,
    title: 'Klausur 8: Wie verschiebt man die Teile? (2 P)',
    gen: () => ({ i: mischen([0, 1, 2, 3]).slice(0, 2), r: ord(4, 4) }),
    text: () => 'Zwei Teile sind gefügt. Wie lassen sie sich gegeneinander verschieben?',
    asks: (p) => p.i.map((x, n) => wahl(`${'ab'[n]}) Passung ${FUEGEN[x].p}`, p.r[n], FUEGEN[x].r, FUEGEN.filter((_, j) => j !== x).map((y): [string, string] => [y.r, `Das passt zu ${y.p}. ${y.g}`]))),
    tipps: () => ['Bei H entscheidet der Buchstabe der Welle.', 'Vor h im Alphabet: Spiel. Weit nach h: Übermass.', 'Je grösser das Übermass, desto grösser die Kraft.'],
    loesung: (p) => p.i.map((x, n) => `${'ab'[n]}) ${FUEGEN[x].p}: ${FUEGEN[x].r}. ${FUEGEN[x].g}`),
  }),
  task({
    // Referenz: TopDesign S. 110 (Schiene mit Winkel), Motiv eigen
    id: 'pak9', karte: 'klausur', stufe: 2, familie: 'begruenden', src: `${SRC} (S. 110); Tabellenbuch S. 108, 113`,
    title: 'Klausur 9: Anschlagreiter auf der Leiste (2 P)',
    gen: () => ({ b: pick([16, 20, 25, 35, 40, 60]), r: ord(4) }),
    draw: (p) => reiter(p.b),
    text: (p) => `Der Reiter soll sich von Hand unter leichtem Druck auf der Leiste (Breite ${p.b} mm) verschieben lassen, ohne Presse. Er soll möglichst wenig Spiel haben.`,
    asks: (p) => [
      wahl('a) Welche Passung passt?', p.r[0], 'H7/h6', [['H7/f7', 'Lässt sich verschieben, hat aber deutlich mehr Spiel.'], ['H7/n6', 'Zum Verschieben braucht es eine Presskraft.'], ['H7/r6', 'Das ist eine Übermasspassung. Der Reiter sitzt fest.']]),
      um('b) Höchstspiel bei dieser Passung', tb(p.b, 'H7')[1] - tb(p.b, 'h6')[0]),
    ],
    fehler: (p) => [{ ask: 1, v: tb(p.b, 'H7')[1], msg: 'Auch die Leiste darf kleiner als das Nennmass sein.' }],
    tipps: () => ['Das ISO-System gilt auch für flache Teile: Nut = Bohrung, Leiste = Welle.', 'Gesucht ist die Passung mit dem Mindestspiel 0.', 'Höchstspiel = ES − ei.'],
    loesung: (p) => ['a) H7/h6: Mindestspiel 0, von Hand gerade noch verschiebbar.', `${p.b} H7 = ${abm(p.b, 'H7')}, ${p.b} h6 = ${abm(p.b, 'h6')}`, `b) ES − ei = ${vz(tb(p.b, 'H7')[1])} − (${vz(tb(p.b, 'h6')[0])}) = ${tb(p.b, 'H7')[1] - tb(p.b, 'h6')[0]} µm`],
  }),
  task({
    id: 'pak10', karte: 'klausur', stufe: 1, familie: 'begruenden', src: `${SRC} (S. 93–103)`,
    title: 'Klausur 10: Regeln zu Toleranzen (3 P)',
    gen: () => ({ i: ausw(AUSSAGEN, 3) }),
    text: () => 'Richtig oder falsch?',
    asks: (p) => rfListe(AUSSAGEN, p.i),
    tipps: () => ['Denke an die Kosten der Fertigung.', 'H und h liegen beide an der Nulllinie, aber auf verschiedenen Seiten.', 'Lies genau: «nie kleiner» oder «nie grösser»?'],
    loesung: (p) => rfLoesung(AUSSAGEN, p.i),
  }),
];
