// Abwechslung Runde 2 (22.12.2026): Text mit eigener Skizze, Messwerttabelle, Nut aus dem Tabellenbuch, Abschätzen.
// Tabellenbuch Metall: W_p = π · d³ : 16 (S. 46), Sicherungsringe für Wellen (S. 279). Belastungsfälle und Zapfen nach Machine World 4.1.
import { task, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../hilfe';
import * as B from './bilder';
import * as A from './bilder-abwechslung';

const EIGEN = 'eigene Aufgabe';
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
const teilbar = (x: number) => +x.toFixed(6);

// ---------- w39: Abgesetzte Welle aus dem Text skizzieren ----------
/** [⌀, Länge, wozu]. Der vorletzte Abschnitt ist immer ein Lagersitz, der erste auch. */
const WELLEN: [number, number, string][][] = [
  [[30, 40, 'Lagersitz'], [40, 60, 'Sitz für ein Zahnrad'], [50, 15, 'Bund'], [35, 45, 'Lagersitz'], [25, 50, 'Wellenende mit Riemenscheibe']],
  [[25, 30, 'Lagersitz'], [45, 80, 'dicker Teil'], [35, 35, 'Lagersitz'], [28, 55, 'Wellenende mit Kupplung']],
  [[20, 25, 'Lagersitz'], [30, 45, 'Sitz für ein Zahnrad'], [42, 20, 'Bund'], [50, 80, 'dicker Teil'], [40, 40, 'Lagersitz'], [28, 60, 'Wellenende mit Kupplung']],
  [[35, 30, 'Lagersitz'], [48, 20, 'Bund'], [42, 70, 'Sitz für ein Zahnrad'], [35, 35, 'Lagersitz'], [30, 65, 'Wellenende mit Kettenrad']],
];
type P39 = { i: number; j: number; o: number[][] };
const lang39 = (p: P39) => WELLEN[p.i].reduce((a, t) => a + t[1], 0);
const W39: Task = task<P39>({
  id: 'w39', karte: 'zapfen', stufe: 2, familie: 'bild', title: 'Welle nach Beschreibung skizzieren', src: EIGEN,
  gen: erst<P39>({ i: 0, j: 2, o: ord(4) }, () => { const i = rng(0, WELLEN.length - 1, 1); return { i, j: rng(1, WELLEN[i].length - 1, 1), o: ord(4) }; }),
  text: (p) => {
    const w = WELLEN[p.i];
    return `Skizziere eine abgesetzte Welle in der Ansicht von der Seite, Achse waagrecht. Von links nach rechts: ${w.map(([d, len, t]) => `⌀${d} × ${len} lang (${t})`).join(', ')}. Alle Masse in mm. Fasen und Freistiche lässt du weg.<br>Beantworte dann mit deiner Skizze: a) Wie lang ist die ganze Welle? b) Wie viele senkrechte breite Volllinien brauchst du <b>zwischen</b> den zwei Stirnflächen? c) Wie lang ist im Massstab 1:1 die Volllinie am Übergang von ⌀${w[p.j - 1][0]} zu ⌀${w[p.j][0]}? d) Wie heisst der Zapfen im Lagersitz ⌀${w[w.length - 2][0]} × ${w[w.length - 2][1]} rechts?`;
  },
  asks: (p) => {
    const w = WELLEN[p.i];
    return [
      { k: 'a) Länge', unit: 'mm', v: lang39(p), exakt: true },
      { k: 'b) Volllinien', unit: '', v: w.length - 1, exakt: true },
      { k: 'c) Länge der Linie', unit: 'mm', v: Math.max(w[p.j - 1][0], w[p.j][0]), exakt: true },
      W('d) Zapfen', p.o[0], 'Halszapfen', [
        ['Stirnzapfen', 'Ein Stirnzapfen sitzt am Ende der Welle. Hier geht die Welle auf beiden Seiten weiter.'],
        ['Kugelzapfen', 'Ein Kugelzapfen hat die Form einer Kugel. Dieser Lagersitz ist zylindrisch.'],
        ['Kurbelzapfen', 'Ein Kurbelzapfen liegt neben der Mittellinie. Hier liegen alle Teile auf einer Achse.'],
      ]),
    ];
  },
  fehler: (p) => {
    const w = WELLEN[p.i], a = w[p.j - 1][0], b = w[p.j][0];
    return [
      { ask: 1, v: w.length, msg: 'So viele Abschnitte hat die Welle. Kanten dazwischen gibt es eine weniger.' },
      { ask: 1, v: w.length + 1, msg: 'Du hast die zwei Stirnflächen mitgezählt. Gefragt sind nur die Linien dazwischen.' },
      { ask: 1, v: 2 * (w.length - 1), msg: 'Die Kante läuft als eine Linie von oben bis unten durch, auch über die Mittellinie. Zähle sie nur einmal.' },
      { ask: 1, v: 0, msg: 'Nur der Umriss reicht nicht. An jedem Absatz siehst du die Kante der Schulter.' },
      { ask: 2, v: Math.min(a, b), msg: 'Die Schulter gehört zum grösseren Durchmesser. Die Linie geht bis ganz aussen.' },
      { ask: 2, v: Math.abs(a - b) / 2, msg: 'Das ist nur die Höhe der Schulter auf einer Seite. Die Kante läuft quer durch die ganze Welle.' },
    ];
  },
  tipps: () => [
    'Beginne mit der Mittellinie. Trage dann jeden Durchmesser halb nach oben und halb nach unten ab.',
    'Eine Schulter ist eine runde Ringfläche. Von der Seite siehst du sie als gerade Linie, quer durch die ganze Welle.',
    'Zapfen am Ende: Stirnzapfen. Zapfen mitten in der Welle: Halszapfen.',
  ],
  loesung: (p) => {
    const w = WELLEN[p.i], g = Math.max(w[p.j - 1][0], w[p.j][0]);
    return [
      `Formel ohne Zahlen: ${eq(l('L') + ' = l₁ + l₂ + l₃ + …')} und Volllinien = Abschnitte − 1`,
      `a) ${eq(l('L') + ' = ' + w.map((t) => t[1]).join(' + ') + ` = <b>${lang39(p)} mm</b>`)}`,
      `b) ${w.length} Abschnitte, also ${w.length} − 1 = <b>${w.length - 1} Volllinien</b>. Dazu kommen die zwei Stirnflächen am Umriss.`,
      `c) Die Linie geht über den ganzen grösseren Durchmesser: <b>${g} mm</b>.`,
      'd) Rechts vom Lagersitz geht die Welle weiter: <b>Halszapfen</b>. Der Lagersitz ganz links ist ein Stirnzapfen.',
      'Häufiger Fehler: nur den Umriss zeichnen. Ohne Kanten an den Absätzen ist die Ansicht falsch.',
    ];
  },
  loesungsbild: (p) => A.stufenwelle(WELLEN[p.i].map(([d, len]) => [d, len])),
});

// ---------- w40: Gleiche Rolle, zwei Bauarten ----------
type P40 = { F: number; L: number; o: number[][] };
const W40: Task = task<P40>({
  id: 'w40', karte: 'belastung', stufe: 3, familie: 'waswaere', title: 'Seilrolle umgebaut: Warum bricht die Achse jetzt?', src: `${EIGEN} zu Machine World 4.1`,
  gen: erst<P40>({ F: 6, L: 300, o: ord(3, 3, 3) }, () => ({ F: rng(3, 12, 1), L: pick([200, 240, 300, 360, 400]), o: ord(3, 3, 3) })),
  text: (p) => `Eine runde Achse liegt waagrecht auf zwei Böcken. Sie ist in den Böcken festgeschraubt und kann sich nicht drehen. Der Abstand der Böcke beträgt ${p.L} mm (Mitte zu Mitte). Genau in der Mitte sitzt eine Seilrolle mit einer Bronzebuchse. Die Rolle dreht sich auf der Achse. Das Seil zieht dauernd mit ${p.F} kN senkrecht nach unten.<br>Mach zuerst eine Skizze mit allen Kräften. Rechne wie bei einem Balken auf zwei Stützen. Das Eigengewicht lässt du weg. a) Wie heisst dieses runde Bauteil genau? b) Wie gross ist das grösste Biegemoment? c) Welcher Belastungsfall wirkt auf die Achse?<br>Ein Kollege baut um: Die Rolle sitzt jetzt fest auf der Achse. Die Achse dreht in zwei Wälzlagern. Kraft und Abstand bleiben gleich. d) Welcher Belastungsfall gilt jetzt für die Biegung?`,
  asks: (p) => [
    W('a) Bauteil', p.o[0], 'feststehende Achse', [
      ['umlaufende Achse', 'Sie ist festgeschraubt. Nur die Rolle dreht sich.'],
      ['Antriebswelle', 'Eine Welle leitet ein Drehmoment weiter. Dieses Teil trägt nur.'],
    ]),
    { k: 'b) M_b max', unit: 'N·m', v: (p.F * p.L) / 4 },
    W('c) Feste Achse', p.o[1], 'Fall I, ruhend', [
      ['Fall II, schwellend', 'Schwellend heisst: Die Kraft geht immer wieder auf null zurück. Das Seil zieht dauernd gleich.'],
      ['Fall III, wechselnd', 'Die Achse steht still. Oben bleibt immer Druck, unten bleibt immer Zug.'],
    ]),
    W('d) Drehende Achse', p.o[2], 'Fall III, wechselnd', [
      ['Fall I, ruhend', 'Die Kraft bleibt gleich, aber die Achse dreht. Jede Stelle am Rand ist einmal oben (Druck) und einmal unten (Zug).'],
      ['Fall II, schwellend', 'Schwellend geht nur von null bis zu einem Höchstwert. Hier wechselt es zwischen Zug und Druck.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 1, v: (p.F * p.L) / 2, msg: 'In jedem Bock wirkt nur F : 2. Der Hebel bis zur Mitte ist L : 2.' },
    { ask: 1, v: p.F * p.L, msg: 'Der Hebel ist nicht der ganze Abstand. In jedem Bock wirkt F : 2, bis zur Mitte ist es L : 2.' },
    { ask: 1, v: (p.F * p.L) / 4000, msg: 'Das ist in kN·m. Gefragt ist N·m.' },
  ],
  tipps: () => [
    'Zeichne die Achse als Balken: in der Mitte F nach unten, links und rechts je eine Kraft nach oben.',
    'Das grösste Biegemoment ist in der Mitte: Kraft im Bock mal halber Abstand.',
    'Male in Gedanken einen Punkt aussen auf die Achse. Was erlebt er, wenn die Achse dreht?',
  ],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq(m('M_b') + ' = ' + f('F') + ' : 2 · ' + l('L') + ' : 2')}`,
    'a) Es trägt nur und leitet kein Drehmoment weiter: Achse. Es ist festgeschraubt: <b>feststehende Achse</b>.',
    `b) ${eq(f(`${fmt(p.F / 2, 1)} kN`) + ' · ' + l(`${fmt(p.L / 2, 0)} mm`) + ` = ${fmt((p.F * 1000) / 2, 0)} N · ${fmt(p.L / 2000, 2)} m = ` + m(`<b>${fmt((p.F * p.L) / 4, 0)} N·m</b>`))}`,
    'c) Kraft und Achse bleiben immer gleich: <b>Fall I, ruhend</b>.',
    'd) Jetzt dreht die Achse unter der Kraft durch. Jede Randfaser wechselt bei jeder Umdrehung zwischen Druck und Zug: <b>Fall III, wechselnd</b>.',
    'Merke: Das Biegemoment ist gleich gross. Aber Fall III hält der Werkstoff viel schlechter aus. Darum bricht die gleiche Achse nach dem Umbau.',
  ],
  loesungsbild: (p) => A.seilrolle({ F: `F = ${p.F} kN`, l: `L = ${p.L}` }),
});

// ---------- w41: Messwerte: welcher Belastungsfall? ----------
type P41 = { r: (1 | 2 | 3)[]; F: number; dt: number; h: number; o: number[][] };
const reihe41 = (fall: number, F: number): number[] => (fall === 1 ? [1, 1, 1, 1, 1, 1, 1, 1, 1] : fall === 2 ? [0, 0.5, 1, 0.5, 0, 0.5, 1, 0.5, 0] : [0, 1, 0, -1, 0, 1, 0, -1, 0]).map((q) => q * F);
const NAME41 = ['', 'Fall I, ruhend', 'Fall II, schwellend', 'Fall III, wechselnd'];
const WARUM41 = ['', 'Fall I heisst: Die Kraft bleibt immer gleich gross.', 'Fall II heisst: Die Kraft geht auf null zurück und zeigt nie in die andere Richtung.', 'Fall III heisst: Die Kraft wechselt das Vorzeichen (Zug und Druck).'];
const W41: Task = task<P41>({
  id: 'w41', karte: 'belastung', stufe: 2, familie: 'bild', title: 'Messwerte auswerten: Welcher Belastungsfall?', src: EIGEN,
  gen: erst<P41>({ r: [2, 3, 1], F: 600, dt: 0.5, h: 8, o: [...ord(3, 3, 3), ...ord(3)] }, () => ({ r: ord(3)[0].map((i) => (i + 1) as 1 | 2 | 3), F: rng(200, 1200, 100), dt: pick([0.1, 0.25, 0.5]), h: pick([1, 8, 24]), o: [...ord(3, 3, 3), ...ord(3)] })),
  text: (p) => `An drei Maschinenteilen wurde die Kraft gemessen. Plus heisst Zug, Minus heisst Druck. Nachher wiederholt sich der Verlauf.${tab(['t in s', 'Teil A in N', 'Teil B in N', 'Teil C in N'], Array.from({ length: 9 }, (_, i) => [fmt(i * p.dt, 2), ...p.r.map((k) => { const v = reihe41(k, p.F)[i]; return v > 0 ? `+${fmt(v, 0)}` : v < 0 ? `−${fmt(-v, 0)}` : '0'; })]))}Skizziere für jedes Teil die Kraft über der Zeit. a) bis c) Welcher Belastungsfall ist es? d) Wie lange dauert ein ganzes Lastspiel bei den Teilen mit wechselnder oder schwellender Kraft? e) Wie viele Lastspiele gibt das in ${p.h} h?`,
  asks: (p) => [
    ...[0, 1, 2].map((i) => {
      const andere = [1, 2, 3].filter((k) => k !== p.r[i]);
      return W(`${'abc'[i]}) Teil ${'ABC'[i]}`, p.o[i], NAME41[p.r[i]], andere.map((k): [string, string] => [NAME41[k], WARUM41[k]]));
    }),
    { k: 'd) T', unit: 's', v: 4 * p.dt, exakt: true, d: 1 },
    { k: 'e) Lastspiele', unit: '', v: teilbar((p.h * 3600) / (4 * p.dt)), exakt: true },
  ],
  fehler: (p) => [
    { ask: 3, v: p.dt, msg: 'Das ist die Zeit zwischen zwei Messungen. Ein Lastspiel geht vom Anfang bis zum gleichen Zustand zurück.' },
    { ask: 3, v: 2 * p.dt, msg: 'Nach dieser Zeit ist erst die Hälfte vorbei. Suche die Zeile, ab der sich alles wiederholt.' },
    { ask: 3, v: 8 * p.dt, msg: 'In der Tabelle stehen zwei ganze Lastspiele.' },
    { ask: 4, v: (p.h * 60) / (4 * p.dt), msg: 'Eine Stunde hat 3600 Sekunden, nicht 60.' },
  ],
  tipps: () => [
    'Schau zuerst auf die Vorzeichen: nur Plus, Plus mit Null oder Plus und Minus?',
    'Ein Lastspiel endet, wenn die Werte wieder gleich weitergehen wie am Anfang.',
    'Lastspiele = Zeit in Sekunden : Dauer eines Lastspiels.',
  ],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('N = t : T')} (T = Dauer eines Lastspiels)`,
    ...[0, 1, 2].map((i) => `${'abc'[i]}) Teil ${'ABC'[i]}: ${['', 'immer gleich gross', 'zwischen null und Höchstwert, nie Minus', 'Plus und Minus'][p.r[i]]} → <b>${NAME41[p.r[i]]}</b>.`),
    `d) Nach 4 Messschritten beginnt es neu: ${eq(`T = 4 · ${fmt(p.dt, 2)} s = <b>${fmt(4 * p.dt, 1)} s</b>`)}`,
    `e) ${eq(`N = ${p.h} · 3600 s : ${fmt(4 * p.dt, 1)} s = <b>${fmt((p.h * 3600) / (4 * p.dt), 0)}</b>`)}`,
    `Am gefährlichsten ist Teil ${'ABC'[p.r.indexOf(3)]} mit Fall III, obwohl die grösste Kraft überall gleich ist.`,
  ],
  loesungsbild: (p) => B.dreiLastfaelle(p.r, { namen: true }),
});

// ---------- w42: Ringnut schwächt die Welle, Nutgrund aus dem Tabellenbuch ----------
/** Sicherungsringe für Wellen: d_1, d_2 (Nut), m, n min (TB S. 279, DIN 471). */
export const TB_NUT: [number, number, number, number][] = [
  [40, 37.5, 1.85, 3.8], [20, 19, 1.3, 1.5], [25, 23.9, 1.3, 1.7], [30, 28.6, 1.6, 2.1], [35, 33, 1.6, 3], [45, 42.5, 1.85, 3.8], [50, 47, 2.15, 4.5], [60, 57, 2.15, 4.5],
];
const Wp = (d: number) => (Math.PI * d ** 3) / 16 / 1000; // cm³
type P42 = { i: number; o: number[][] };
const W42: Task = task<P42>({
  id: 'w42', karte: 'belastung', stufe: 3, familie: 'kette', title: 'Wie stark schwächt eine Ringnut die Welle?', src: 'Tabellenbuch, Sicherungsringe für Wellen',
  gen: erst<P42>({ i: 0, o: ord(3) }, () => ({ i: rng(0, TB_NUT.length - 1, 1), o: ord(3) })),
  text: (p) => `Eine Vollwelle ⌀${TB_NUT[p.i][0]} mm überträgt ein Drehmoment. Sie bekommt eine Nut für einen Sicherungsring in Regelausführung. Den Durchmesser des Nutgrunds findest du im Tabellenbuch, Tabelle «Sicherungsringe für Wellen», Spalte Nut. a) Wie gross ist der Nutgrund-Durchmesser d₂? b) Polares Widerstandsmoment W_p der Welle ohne Nut? c) W_p im Nutgrund? d) Um wie viel Prozent ist W_p in der Nut kleiner? (Die Kerbwirkung kommt noch dazu.) e) Wo auf der Welle legst du die Nut hin?`,
  asks: (p) => {
    const [d1, d2] = TB_NUT[p.i];
    return [
      { k: 'a) d₂', unit: 'mm', v: d2, exakt: true, d: 1 },
      { k: 'b) W_p Welle', unit: 'cm³', v: Wp(d1), d: 2 }, { k: 'c) W_p Nut', unit: 'cm³', v: Wp(d2), d: 2 },
      { k: 'd) Abnahme', unit: '%', v: (1 - (d2 / d1) ** 3) * 100, tol: 0.04, d: 1 },
      W('e) Lage der Nut', p.o[0], 'am Wellenende, wo wenig Moment wirkt', [
        ['in der Wellenmitte, wo viel Biegung wirkt', 'Dort ist die Welle am stärksten belastet. Schwächung und Kerbe wären am falschen Ort.'],
        ['zwischen Motor und Zahnrad, neben dem Rad', 'Dort läuft das ganze Drehmoment durch. Die Nut ist eine scharfe Kerbe.'],
      ]),
    ];
  },
  fehler: (p) => {
    const [d1, d2, m1] = TB_NUT[p.i];
    return [
      { ask: 0, v: m1, msg: 'Das ist die Nutbreite m. Gesucht ist der Durchmesser d₂ in der Spalte Nut.' },
      { ask: 1, v: Wp(d1) * 1000, msg: 'Das ist in mm³. 1 cm³ = 1000 mm³.' },
      { ask: 1, v: Wp(d1) / 2, msg: 'Das ist W für Biegung (: 32). Bei Torsion gilt W_p mit : 16.' },
      { ask: 3, v: (1 - d2 / d1) * 100, msg: 'So viel nimmt der Durchmesser ab. W_p hängt von d hoch 3 ab.' },
      { ask: 3, v: (d2 / d1) ** 3 * 100, msg: 'So viel bleibt übrig. Gefragt ist die Abnahme.' },
    ];
  },
  tipps: () => [
    'Zeile = Wellendurchmesser d₁. In der Tabelle für Wellen ist der Nutgrund kleiner als d₁, in der Tabelle für Bohrungen grösser.',
    'W_p = π · d³ : 16. Rechne in cm: 40 mm = 4 cm. Dann kommt gleich cm³ heraus.',
    'Abnahme = (W_p ohne Nut − W_p mit Nut) : W_p ohne Nut · 100 %.',
  ],
  loesung: (p) => {
    const [d1, d2, mb, n] = TB_NUT[p.i];
    return [
      `Formel ohne Zahlen: ${eq('W_p = π · d³ : 16')}`,
      `a) Tabellenbuch, Zeile d₁ = ${d1} mm: <b>d₂ = ${fmt(d2, 1)} mm</b> (Nutbreite m = ${fmt(mb, 2)} mm, Abstand zum Ende mindestens n = ${fmt(n, 1)} mm).`,
      `b) ${eq(`W_p = π · (${fmt(d1 / 10, 1)} cm)³ : 16 = <b>${fmt(Wp(d1), 2)} cm³</b>`)}`, `c) ${eq(`W_p = π · (${fmt(d2 / 10, 2)} cm)³ : 16 = <b>${fmt(Wp(d2), 2)} cm³</b>`)}`,
      `d) ${eq(`(${fmt(Wp(d1), 2)} − ${fmt(Wp(d2), 2)}) : ${fmt(Wp(d1), 2)} · 100 % = <b>${fmt((1 - (d2 / d1) ** 3) * 100, 1)} %</b>`)}`,
      `e) <b>Am Wellenende.</b> Der Durchmesser nimmt nur um ${fmt((1 - d2 / d1) * 100, 1)} % ab, W_p aber etwa um das Dreifache davon. Dazu ist die Nut eine scharfe Kerbe.`,
    ];
  },
  loesungsbild: (p) => { const [d1, d2, mb, n] = TB_NUT[p.i]; return A.ringnut({ d1: `⌀d₁ = ${d1}`, d2: `⌀d₂ = ${fmt(d2, 1)}`, m: `m = ${fmt(mb, 2)}`, n: `n ≥ ${fmt(n, 1)}` }); },
});

// ---------- w43: Abschätzen: dickere Welle ----------
type P43 = { d: number; k: number; M: number; z: number };
const W43: Task = task<P43>({
  id: 'w43', karte: 'arten', stufe: 2, familie: 'waswaere', title: 'Dickere Welle: Wie viel mehr hält sie aus?', src: EIGEN,
  gen: erst<P43>({ d: 20, k: 2, M: 60, z: 10 }, () => { const [d, k] = pick([[20, 2], [25, 2], [30, 2], [20, 3], [20, 1.5], [30, 1.5], [40, 1.5]]); return { d, k, M: pick([50, 60, 80, 100, 120]), z: pick([10, 20]) }; }),
  text: (p) => `Eine Vollwelle ⌀${p.d} mm darf höchstens ${p.M} N·m übertragen. Du ersetzt sie durch eine Vollwelle ⌀${fmt(p.d * p.k, 0)} mm. Werkstoff und zulässige Torsionsspannung bleiben gleich. Du brauchst keine Spannung und kein π: Rechne nur mit dem Verhältnis der Durchmesser. a) Wievielmal grösser wird das polare Widerstandsmoment W_p? b) Welches Drehmoment ist jetzt erlaubt? c) Wievielmal schwerer wird die Welle bei gleicher Länge? d) Der Platz reicht nur für einen ${p.z} % grösseren Durchmesser als am Anfang. Um wie viel Prozent steigt das erlaubte Drehmoment?`,
  asks: (p) => [
    { k: 'a) Faktor W_p', unit: '', v: p.k ** 3 }, { k: 'b) M_t neu', unit: 'N·m', v: p.M * p.k ** 3 }, { k: 'c) Faktor Masse', unit: '', v: p.k ** 2 },
    { k: 'd) Zunahme', unit: '%', v: ((1 + p.z / 100) ** 3 - 1) * 100, tol: 0.02, d: 1 },
  ],
  fehler: (p) => [
    { ask: 0, v: p.k, msg: 'In W_p = π · d³ : 16 steht d hoch 3. Auch der Faktor kommt hoch 3.' },
    { ask: 0, v: p.k ** 2, msg: 'Hoch 2 gilt für die Fläche und die Masse. Beim Widerstandsmoment ist es hoch 3.' },
    { ask: 2, v: p.k ** 3, msg: 'Die Länge bleibt gleich. Nur die Kreisfläche wächst, also hoch 2.' },
    { ask: 3, v: p.z, msg: 'Der Durchmesser steht hoch 3 in der Formel. Rechne mit dem Faktor hoch 3.' },
    { ask: 3, v: 3 * p.z, msg: 'Gut geschätzt, aber etwas zu klein. Rechne genau mit dem Faktor hoch 3.' },
  ],
  tipps: (p) => [
    'Alles, was sich nicht ändert (π, 16, zulässige Spannung), fällt beim Vergleichen weg.',
    `Der Durchmesser wird ${fmt(p.k, 1)}-mal so gross. In W_p steht d³, in der Fläche steht d².`,
    `d) ${p.z} % mehr heisst Faktor ${fmt(1 + p.z / 100, 1)}. Hoch 3 nehmen, dann 1 abziehen, dann mal 100 %.`,
  ],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('W_p ~ d³')} und ${eq(m('M_t') + ' = τ_t zul · W_p')} und Masse ~ d²`,
    `a) ${eq(`(${fmt(p.d * p.k, 0)} : ${p.d})³ = ${fmt(p.k, 1)}³ = <b>${fmt(p.k ** 3, 2)}</b>`)}`,
    `b) ${eq(m('M_t') + ` = ${fmt(p.k ** 3, 3)} · ${p.M} N·m = ` + m(`<b>${fmt(p.M * p.k ** 3, 0)} N·m</b>`))}`,
    `c) ${eq(`${fmt(p.k, 1)}² = <b>${fmt(p.k ** 2, 2)}</b>`)}`,
    `d) ${eq(`${fmt(1 + p.z / 100, 1)}³ = ${fmt((1 + p.z / 100) ** 3, 3)}`)}, also <b>${fmt(((1 + p.z / 100) ** 3 - 1) * 100, 1)} % mehr</b>.`,
    'Faustregel: Ein wenig dicker bringt viel. Bei kleinen Änderungen etwa dreimal so viele Prozent wie beim Durchmesser.',
  ],
  loesungsbild: (p) => A.dickeWelle(p.k, { d1: `⌀${p.d}`, d2: `⌀${fmt(p.d * p.k, 0)}`, w: `W_p · ${fmt(p.k ** 3, 2)}`, m: `Masse · ${fmt(p.k ** 2, 2)}` }),
});

export const ABWECHSLUNG: Task[] = sauber([W39, W40, W41, W42, W43]);
