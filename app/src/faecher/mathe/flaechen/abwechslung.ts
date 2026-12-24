// Abwechslung Runde 2 (22.12.2026): Text mit eigener Skizze, Zuschnittliste mit Verschnitt, Wertetabelle, Profil aus dem Tabellenbuch.
// Basis: Rechenbuch Metall S. 48–53, Tabellenbuch Metall S. 22–24 und S. 159 (Winkelstahl, Seitenbild geprüft).
import { task, type Task } from '../../../core/types';
import { l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { OHNE, PI, SKIZZE, Z, bis, tab, u } from '../laengen/abw-hilfe';
import * as A from './bilder-abwechslung';

const cm2 = (v: number, d = 2) => u(v / 100, 'cm²', d);

// ---------- fl32: Grundplatte mit Fasen und Rundungen, nur Text ----------
type P32 = { l: number; b: number; c: number; R: number; d: number };
const r32 = (p: P32) => { const f = p.c ** 2, r = 2 * (p.R ** 2 - (PI * p.R ** 2) / 4), k = (PI * p.d ** 2) / 4; return { f, r, k, A: p.l * p.b - f - r - k }; };
const FL32: Task = task<P32>({
  id: 'fl32', karte: 'zusammen', stufe: 3, familie: 'kette', title: 'Grundplatte: Skizze aus dem Text', src: 'Kreativ · Skizze aus dem Text',
  gen: erst<P32>({ l: 160, b: 100, c: 15, R: 20, d: 40 }, () => { const b = pick([80, 90, 100, 120]); return { l: b + pick([40, 60, 80]), b, c: pick([10, 12, 16, 20]), R: pick([15, 18, 24, 30]), d: pick([25, 30, 36, 44]) }; }),
  text: (p) => `Eine Grundplatte ist im Umriss ein Rechteck, ${l(`l = ${p.l} mm`)} lang und ${l(`b = ${p.b} mm`)} breit. Die lange Seite liegt waagrecht. An den beiden linken Ecken hat sie eine Fase ${l(`${p.c} × 45°`)}. Die beiden rechten Ecken sind mit ${l(`R = ${p.R} mm`)} gerundet. Genau in der Mitte ist eine Durchgangsbohrung ${l(`⌀ ${p.d} mm`)}. ${SKIZZE} Bemasse sie. a) Wie viel Fläche fällt durch die zwei Fasen zusammen weg? b) Wie viel fällt durch die zwei Rundungen zusammen weg? c) Wie gross ist die Fläche A der Platte?`,
  asks: (p) => { const r = r32(p); return [{ k: 'a) beide Fasen', unit: 'mm²', v: r.f, exakt: true, d: 0 }, { k: 'b) beide Rundungen', unit: 'mm²', v: r.r, d: 1 }, { k: 'c) A', unit: 'cm²', v: r.A / 100, d: 1, tol: 0.004 }]; },
  fehler: (p) => { const r = r32(p); return [
    { ask: 0, v: r.f / 2, msg: 'Das ist nur eine Fase. Es sind zwei.' },
    { ask: 0, v: 2 * r.f, msg: 'Eine Fase ist ein Dreieck: c · c : 2. Du hast ganze Quadrate gerechnet.' },
    { ask: 1, v: r.r / 2, msg: 'Das ist nur eine Rundung. Es sind zwei.' },
    { ask: 1, v: (PI * p.R ** 2) / 2, msg: 'Der Viertelkreis bleibt stehen. Weg fällt nur der Zwickel: Quadrat R · R minus Viertelkreis.' },
    { ask: 2, v: (p.l * p.b - r.f - r.r) / 100, msg: 'Die Bohrung fehlt noch.' },
    { ask: 2, v: r.A / 10, msg: 'Von mm² zu cm² durch 100 teilen, nicht durch 10.' },
    { ask: 2, v: (p.l * p.b - r.f - r.r - 4 * r.k) / 100, msg: 'Bohrung: Durchmesser statt Radius eingesetzt. A = π · d² : 4.' },
  ]; },
  tipps: () => [
    'Zeichne zuerst das volle Rechteck. Schneide dann links zwei Ecken schräg ab und runde rechts zwei Ecken.',
    'Fase 45°: ein Dreieck mit zwei gleichen Seiten c. Zwei Fasen sind zusammen ein Quadrat c · c. Rundung: weg ist Quadrat R · R minus Viertelkreis.',
    'A = l · b − Fasen − Rundungen − Bohrung. Am Schluss durch 100 für cm².',
  ],
  loesung: (p) => { const r = r32(p); return [
    OHNE('A = l · b − 2 · [c · c|2] − 2 · (R² − [π · R²|4]) − [π · d²|4]'),
    Z('a)', `A_F = 2 · [${p.c} mm · ${p.c} mm|2]`, `${r.f} mm²`),
    Z('b)', `A_R = 2 · (${p.R}² − [π · ${p.R}²|4]) mm²`, `${fmt(r.r, 1)} mm²`),
    Z('Bohrung:', `A_B = [π · (${p.d} mm)²|4]`, `${fmt(r.k, 1)} mm²`),
    Z('c)', `A = ${p.l} · ${p.b} mm² − ${r.f} mm² − ${fmt(r.r, 1)} mm² − ${fmt(r.k, 1)} mm² = ${fmt(r.A, 1)} mm²`, cm2(r.A, 1)),
    `Kontrolle: Das volle Rechteck hat ${cm2(p.l * p.b, 0)}. A muss etwas kleiner sein.`,
  ]; },
  loesungsbild: (p) => A.grundplatte(p),
});

// ---------- fl33: Lochblech, umgekehrt, nur Text ----------
type P33 = { L: number; B: number; q: number; d: number; o: number[] };
const r33 = (p: P33) => { const frei = (p.L * p.B * p.q) / 100, a = (PI * p.d ** 2) / 4; return { frei, a, x: frei / a, n: Math.ceil(frei / a) }; };
const FL33: Task = task<P33>({
  id: 'fl33', karte: 'kreis', stufe: 3, familie: 'umgekehrt', title: 'Lüftungsblech: Wie viele Löcher?', src: 'Kreativ · Umgekehrt gefragt',
  gen: erst<P33>({ L: 300, B: 200, q: 30, d: 10, o: ord(4)[0] }, () => bis(() => ({ L: pick([200, 240, 300, 350, 400]), B: pick([120, 150, 180, 200]), q: pick([20, 25, 30, 35, 40]), d: pick([6, 8, 10, 12]), o: ord(4)[0] }), (p) => { const x = r33(p).x % 1; return x > 0.05 && x < 0.95; })),
  text: (p) => `Ein Schaltschrank bekommt ein Lüftungsblech. Das Lochfeld ist ein Rechteck, ${l(`${p.L} mm`)} lang und ${l(`${p.B} mm`)} breit. Davon müssen mindestens <b>${p.q} %</b> offen sein. Alle Löcher sind rund mit ${l(`d = ${p.d} mm`)}. Das Blech ist ${l('1,5 mm')} dick. Eine Angabe brauchst du nicht. a) Wie viel offene Fläche braucht es? b) Wie viele Löcher sind mindestens nötig? c) Ohne Taschenrechner: Du nimmst Löcher mit doppeltem Durchmesser. Wie viele brauchst du ungefähr noch? <b>Skizziere dafür ein kleines und ein doppelt so grosses Loch.</b>`,
  asks: (p) => { const r = r33(p); return [
    { k: 'a) offene Fläche', unit: 'cm²', v: r.frei / 100, d: 1 },
    { k: 'b) Anzahl Löcher', unit: 'Stück', v: r.n, exakt: true, d: 0, tol: 0.0003 },
    W('c) Doppelter Durchmesser: Du brauchst …', p.o, 'etwa ein Viertel der Löcher', [
      ['etwa die Hälfte der Löcher', 'Der Durchmesser zählt im Quadrat. Doppelter Durchmesser gibt mehr als die doppelte Fläche.'],
      ['etwa ein Achtel der Löcher', 'Das wäre 2 · 2 · 2, also das Volumen einer Kugel. Bei der Fläche zählt d nur zweimal.'],
      ['etwa zwei Drittel der Löcher', 'Setze in A = π · d² : 4 für d den doppelten Wert ein und vergleiche.'],
    ]),
  ]; },
  fehler: (p) => { const r = r33(p); return [
    { ask: 0, v: (p.L * p.B) / 100, msg: `Das ist das ganze Lochfeld. Offen sind nur ${p.q} % davon.` },
    { ask: 0, v: r.frei / 1000, msg: '1 cm² = 100 mm². Durch 100 teilen.' },
    { ask: 1, v: Math.floor(r.x), msg: 'Aufrunden. Mit dem abgerundeten Wert fehlt ein kleines Stück Fläche.' },
    { ask: 1, v: Math.ceil(r.x / 4), msg: 'Durchmesser statt Radius eingesetzt. Ein Loch hat A = π · d² : 4.' },
    { ask: 1, v: Math.ceil((p.L * p.B) / r.a), msg: 'Nur mit der offenen Fläche aus a) rechnen.' },
  ]; },
  tipps: () => [
    'Die offene Fläche ist ein Anteil des Lochfelds. Alle Löcher zusammen müssen so gross sein.',
    'Fläche eines Lochs: A_1 = π · d² : 4. Die Blechdicke brauchst du nicht.',
    'n = offene Fläche : A_1, aufgerundet. Für c): (2 · d)² = 4 · d².',
  ],
  loesung: (p) => { const r = r33(p); return [
    OHNE('A_frei = l · b · [p|100 %]', 'n = [A_frei|A_1]', 'A_1 = [π · d²|4]'),
    Z('a)', `A_frei = ${p.L} mm · ${p.B} mm · [${p.q} %|100 %] = ${fmt(r.frei, 0)} mm²`, cm2(r.frei, 1)),
    Z('b)', `A_1 = [π · (${p.d} mm)²|4]`, `${fmt(r.a, 2)} mm²`),
    Z('', `n = [${fmt(r.frei, 0)} mm²|${fmt(r.a, 2)} mm²] = ${fmt(r.x, 1)}, aufgerundet`, `${r.n} Löcher`),
    `c) Doppelter Durchmesser: (2 · d)² = 4 · d². Ein Loch ist 4-mal so gross. Du brauchst etwa <b>ein Viertel</b> (rund ${Math.ceil(r.x / 4)}).`,
  ]; },
  loesungsbild: (p) => A.lochVergleich(p.d),
});

// ---------- fl34: Winkelstahl, Querschnitt aus dem Tabellenbuch ----------
/** [a, t, S in cm²] gleichschenkliger Winkelstahl, Tabellenbuch Metall S. 159. */
export const L159: [number, number, number][] = [[50, 5, 4.80], [30, 3, 1.74], [40, 4, 3.08], [60, 6, 6.91], [70, 7, 9.40], [80, 8, 12.3], [90, 9, 15.5], [100, 10, 19.2]];
type P34 = { i: number; o: number[] };
const r34 = (p: P34) => { const [a, t, S] = L159[p.i], A2 = a * t + (a - t) * t; return { a, t, S, A2, ab: ((S - A2 / 100) / S) * 100 }; };
const FL34: Task = task<P34>({
  id: 'fl34', karte: 'zusammen', stufe: 2, familie: 'begruenden', title: 'Winkelstahl: Tabelle gegen eigene Rechnung', src: 'nach Tabellenbuch Metall, S. 159',
  gen: erst<P34>({ i: 0, o: ord(4)[0] }, () => ({ i: pick([...L159.keys()]), o: ord(4)[0] })),
  text: (p) => { const { a, t } = r34(p); return `Eine Konsole wird aus gleichschenkligem Winkelstahl <b>L ${a} × ${a} × ${t}</b> gebaut. Du brauchst den Querschnitt. ${SKIZZE} Zeichne den Querschnitt und schreib die Masse an. a) Hol die Querschnittsfläche S aus dem Tabellenbuch (Stichwort: gleichschenkliger Winkelstahl). b) Rechne die Fläche A selbst. Nimm überall scharfe Ecken an und teile in zwei Rechtecke. c) Um wie viel Prozent ist deine Fläche kleiner als der Tabellenwert? d) Woher kommt der Unterschied?`; },
  asks: (p) => { const r = r34(p); return [
    { k: 'a) S', unit: 'cm²', v: r.S, exakt: true, d: r.S < 10 ? 2 : 1 },
    { k: 'b) A', unit: 'cm²', v: r.A2 / 100, d: 2, tol: 0.003 },
    { k: 'c) Unterschied', unit: '%', v: r.ab, d: 1, tol: 0.08 },
    W('d) Der Tabellenwert ist grösser, weil …', p.o, 'die innere Ecke ausgerundet ist', [
      ['die äusseren Enden gerundet sind', 'Diese Rundungen nehmen Fläche weg. Der Tabellenwert wäre dann kleiner.'],
      ['die Ecke dort doppelt gezählt ist', 'Der Tabellenwert ist die wirkliche Fläche. Die Ecke zählt auch dort nur einmal.'],
      ['die beiden Schenkel verschieden sind', 'Gleichschenklig heisst: Beide Schenkel sind gleich lang und gleich dick.'],
    ]),
  ]; },
  fehler: (p) => { const r = r34(p); return [
    { ask: 1, v: (2 * r.a * r.t) / 100, msg: 'Die Ecke ist doppelt gezählt. Der zweite Schenkel ist nur a − t lang.' },
    { ask: 1, v: r.A2, msg: 'Das sind mm². Für cm² durch 100 teilen.' },
    { ask: 1, v: (2 * (r.a - r.t) * r.t) / 100, msg: 'Jetzt fehlt die Ecke ganz. Ein Schenkel geht durch, der andere ist kürzer.' },
  ]; },
  tipps: () => [
    'Suche im Tabellenbuch die Tabelle für gleichschenkligen Winkelstahl. S steht in cm².',
    'Ein Rechteck a · t, dazu ein zweites (a − t) · t. Die Ecke gehört nur zu einem davon.',
    'Unterschied in % = (S − A) : S · 100 %. Für d) die Rundungen r_1 und r_2 im Tabellenbild ansehen: Welche gibt Werkstoff dazu?',
  ],
  loesung: (p) => { const r = r34(p); return [
    OHNE('A = a · t + (a − t) · t', 'x = [S − A|S] · 100 %'),
    `a) Tabellenbuch, L ${r.a} × ${r.a} × ${r.t}: <b>S = ${u(r.S, 'cm²', r.S < 10 ? 2 : 1)}</b>`,
    Z('b)', `A = ${r.a} · ${r.t} mm² + (${r.a} − ${r.t}) · ${r.t} mm² = ${r.A2} mm²`, cm2(r.A2)),
    Z('c)', `x = [${fmt(r.S, 2)} cm² − ${cm2(r.A2)}|${fmt(r.S, 2)} cm²] · 100 %`, u(r.ab, '%', 1)),
    'd) Die Rundung r_1 in der inneren Ecke bringt mehr Fläche, als die kleinen Rundungen r_2 an den Enden wegnehmen.',
    'Zum Abschätzen reichen die zwei Rechtecke. Für die Festigkeit nimmt man den Tabellenwert.',
  ]; },
  loesungsbild: (p) => A.winkelstahl(L159[p.i][0], L159[p.i][1]),
});

// ---------- fl35: Zuschnittliste Blechtafel, Tabelle ----------
/** Alle Sätze passen auf 2000 × 1000 (Rechtecke oben, darunter Dreieckpaare und Ronden). */
export const TAFEL: A.Tafel35[] = [
  { n1: 4, l1: 500, h1: 400, np: 2, c: 400, nd: 4, d: 300 },
  { n1: 5, l1: 400, h1: 500, np: 2, c: 450, nd: 5, d: 200 },
  { n1: 4, l1: 480, h1: 550, np: 3, c: 400, nd: 3, d: 250 },
  { n1: 5, l1: 380, h1: 450, np: 2, c: 500, nd: 4, d: 240 },
  { n1: 6, l1: 320, h1: 600, np: 3, c: 350, nd: 5, d: 180 },
];
const r35 = (p: { i: number }) => { const t = TAFEL[p.i], a = (t.n1 * t.l1 * t.h1) / 1e4, b = (2 * t.np * t.c * t.c) / 2 / 1e4, c = (t.nd * PI * t.d ** 2) / 4 / 1e4, W0 = a + b + c; return { t, a, b, c, W0, V: ((200 - W0) / 200) * 100 }; };
const FL35: Task = task<{ i: number }>({
  id: 'fl35', karte: 'verschnitt', stufe: 3, familie: 'kette', title: 'Zuschnittliste: Verschnitt der Blechtafel', src: 'Kreativ · Zuschnittliste',
  gen: erst({ i: 0 }, () => ({ i: pick([...TAFEL.keys()]) })),
  text: (p) => { const { t } = r35(p); return `Aus einer Blechtafel ${l('2000 × 1000 mm')} werden alle Teile dieser Liste mit dem Laser geschnitten. Die Schnittbreite zählt nicht. Die Dreiecke sind rechtwinklig, in der Liste stehen ihre zwei Katheten.${tab(['Pos.', 'Teil', 'Anzahl', 'Masse in mm'], [['1', 'Rechteck', String(t.n1), `${t.l1} × ${t.h1}`], ['2', 'Dreieck', String(2 * t.np), `${t.c} × ${t.c}`], ['3', 'Ronde', String(t.nd), `⌀ ${t.d}`]])}a) Wie viel Fläche haben alle Dreiecke zusammen? b) Wie gross ist die Fläche A_W aller Teile? c) Wie gross ist der Verschnitt in %? <b>Skizziere, wie die Teile auf die Tafel passen.</b> Tipp: Zwei Dreiecke geben ein Quadrat.`; },
  asks: (p) => { const r = r35(p); return [{ k: 'a) alle Dreiecke', unit: 'dm²', v: r.b, d: 2, tol: 0.003 }, { k: 'b) A_W', unit: 'dm²', v: r.W0, d: 1, tol: 0.005 }, { k: 'c) Verschnitt', unit: '%', v: r.V, d: 1 }]; },
  fehler: (p) => { const r = r35(p); return [
    { ask: 0, v: 2 * r.b, msg: 'Ein Dreieck ist nur das halbe Quadrat: A = l · b : 2.' },
    { ask: 0, v: r.b / (2 * r.t.np), msg: 'Das ist ein einzelnes Dreieck. Mal die Anzahl aus der Liste.' },
    { ask: 1, v: r.a + r.b + 4 * r.c, msg: 'Ronde: Durchmesser statt Radius eingesetzt. A = π · d² : 4.' },
    { ask: 1, v: r.a / r.t.n1 + r.b / (2 * r.t.np) + r.c / r.t.nd, msg: 'Die Spalte «Anzahl» fehlt.' },
    { ask: 2, v: 100 - r.V, msg: 'Das ist der genutzte Teil. Verschnitt ist der Rest bis 100 %.' },
    { ask: 2, v: ((200 - r.W0) / r.W0) * 100, msg: 'Grundwert ist die ganze Tafel (100 %), nicht die Teile.' },
  ]; },
  tipps: () => [
    'Rechne Zeile für Zeile: Fläche eines Teils mal Anzahl. Rechne am besten gleich in dm (100 mm = 1 dm).',
    'Dreieck: l · b : 2. Ronde: π · d² : 4. Die Tafel hat 20 dm · 10 dm = 200 dm².',
    'Verschnitt in % = (A_Ges − A_W) : A_Ges · 100 %.',
  ],
  loesung: (p) => { const r = r35(p), t = r.t, D = (v: number) => fmt(v / 100, 2); return [
    OHNE('A_W = A_1 + A_2 + A_3', 'A_V% = [A_Ges − A_W|A_Ges] · 100 %'),
    Z('Pos. 1:', `A_1 = ${t.n1} · ${D(t.l1)} dm · ${D(t.h1)} dm`, u(r.a, 'dm²')),
    Z('a) Pos. 2:', `A_2 = ${2 * t.np} · [${D(t.c)} dm · ${D(t.c)} dm|2]`, u(r.b, 'dm²')),
    Z('Pos. 3:', `A_3 = ${t.nd} · [π · (${D(t.d)} dm)²|4]`, u(r.c, 'dm²')),
    Z('b)', `A_W = ${fmt(r.a, 2)} dm² + ${fmt(r.b, 2)} dm² + ${fmt(r.c, 2)} dm²`, u(r.W0, 'dm²', 1)),
    Z('c)', `A_V% = [200 dm² − ${fmt(r.W0, 1)} dm²|200 dm²] · 100 %`, u(r.V, '%', 1)),
  ]; },
  loesungsbild: (p) => A.blechplan(TAFEL[p.i]),
});

// ---------- fl36: Wertetabelle Rundstahl, Fehler finden ----------
type P36 = { d: number; f: number; o: number[] };
/** Fehlerart: Faktor statt x² nur 2·x genommen (x = d : 10). */
const D36 = [10, 20, 30, 40, 60];
const A36 = (d: number) => (PI * d * d) / 400;
const FL36: Task = task<P36>({
  id: 'fl36', karte: 'kreis', stufe: 1, familie: 'fehler', title: 'Tabelle prüfen: Rundstahl und Querschnitt', src: 'Kreativ · Tabelle prüfen',
  gen: erst<P36>({ d: 40, f: 8, o: ord(4)[0] }, () => { const d = pick([30, 40, 60]), x = d / 10; return { d, f: pick([2 * x, x, x * x - x].filter((v) => v !== x * x)), o: ord(4)[0] }; }),
  text: (p) => `Ein Kollege hat eine kleine Tabelle für den Querschnitt A von Rundstahl gemacht. Eine Zahl ist falsch. Die Werte für d = 10 mm und d = 20 mm stimmen.${tab(['d in mm', 'A in cm²'], D36.map((d) => [String(d), fmt(d === p.d ? A36(10) * p.f : A36(d), 2)]))}Finde den Fehler zuerst ohne Taschenrechner: Vergleiche immer mit d = 10 mm. a) Bei welchem Durchmesser steht der falsche Wert? b) Wie gross ist A dort richtig? c) Was passiert mit A, wenn d dreimal so gross wird?`,
  asks: (p) => [
    { k: 'a) d', unit: 'mm', v: p.d, exakt: true, d: 0 },
    { k: 'b) A richtig', unit: 'cm²', v: A36(p.d), d: 2, tol: 0.01 },
    W('c) d wird 3-mal so gross. Dann wird A …', p.o, '9-mal so gross', [
      ['3-mal so gross', 'Das gilt für den Umfang. In der Fläche steht d im Quadrat.'],
      ['6-mal so gross', 'Du hast 3 · 2 gerechnet. Im Quadrat heisst 3 · 3.'],
      ['27-mal so gross', 'Das ist 3 · 3 · 3 und gilt für ein Volumen.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 1, v: A36(10) * p.f, msg: 'Das ist der falsche Wert aus der Tabelle.' },
    { ask: 1, v: A36(p.d) * 4, msg: 'Durchmesser statt Radius eingesetzt. A = π · d² : 4.' },
    { ask: 1, v: A36(p.d) * 100, msg: 'Das sind mm². Gefragt sind cm².' },
  ],
  tipps: (p) => [
    'A hängt von d² ab. Von 10 mm auf 20 mm: d doppelt, A vierfach (0,79 → 3,14).',
    `Prüfe jede Zeile: Wievielmal grösser als 10 mm ist d? Diese Zahl im Quadrat mal 0,785 cm² muss A geben.`,
    `d = ${p.d} mm ist ${p.d / 10}-mal so gross wie 10 mm. A muss ${(p.d / 10) ** 2}-mal so gross sein.`,
  ],
  loesung: (p) => [
    OHNE('A = [π · d²|4]'),
    ...D36.filter((d) => d > 10).map((d) => `d = ${d} mm: Faktor ${d / 10}² = ${(d / 10) ** 2}, also A = ${(d / 10) ** 2} · 0,785 cm² = ${fmt(A36(d), 2)} cm²${d === p.d ? ' <b>← hier stimmt die Tabelle nicht</b>' : ''}`),
    `a) Falsch ist der Wert bei <b>d = ${p.d} mm</b>.`,
    Z('b)', `A = [π · (${fmt(p.d / 10)} cm)²|4]`, u(A36(p.d), 'cm²')),
    'c) 3² = 9: A wird <b>9-mal so gross</b>.',
  ],
  loesungsbild: () => A.doppelt(),
});

export const ABWECHSLUNG: Task[] = sauber([FL32, FL33, FL34, FL35, FL36]);
