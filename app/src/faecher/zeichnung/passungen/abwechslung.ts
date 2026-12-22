// Abwechslung Runde 2 (22.12.2026): Felder selbst skizzieren, Grenzfall in der Tabelle, Messreihe, Axialspiel aus dem Text, rückwärts zur Klasse.
// Tabellenwerte: ISO-Passungen, System Einheitsbohrung (TB S. 108, Seitenbild geprüft). Begriffe nach Normen-Auszug 2.9.
import { task, type Task } from '../../../core/types';
import { eq } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { ISO, mm, um } from './aufgaben';
import * as B from './bilder';
import * as A from './bilder-abwechslung';

const o5 = (n = 3) => [...Array(n)].map(() => mische(5));
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
const f2 = (x: number, d = 2) => x.toFixed(d).replace('.', ',');
const vz = (x: number) => (x > 0 ? '+' : x < 0 ? '−' : '') + String(Math.abs(x)).replace('.', ',');
const rd = (x: number, d = 3) => +x.toFixed(d);
const SPIEL = 'Spielpassung', UEBERGANG = 'Übergangspassung', UEBERMASS = 'Übermasspassung';
const art = (EI: number, ES: number, ei: number, es: number) => (EI - es >= 0 ? SPIEL : ES - ei <= 0 ? UEBERMASS : UEBERGANG);

// ---------- pa36: Toleranzfelder selbst zeichnen, dann verschieben (nur Text) ----------
type P36 = { N: number; ES: number; es: number; ei: number; x: number; o: number[][] };
const F36 = [[40, 25, -25, -50], [20, 21, -20, -41], [60, 30, -30, -60]];
const a36 = task<P36>({
  id: 'pa36', karte: 'passung', stufe: 2, familie: 'waswaere', title: 'Toleranzfelder selbst zeichnen und verschieben',
  gen: erst<P36>({ N: 40, ES: 25, es: -25, ei: -50, x: 40, o: [[1, 0, 2, 3, 4], [2, 1, 0, 3, 4]] }, () => {
    const [N, ES, es, ei] = pick(F36);
    return { N, ES, es, ei, x: pick([10, N === 20 ? 32 : 40, 95]), o: o5(2) };
  }),
  text: (p) => `Eine Leiste gleitet in einer Nut. Beide haben das Nennmass ${p.N} mm.<br>Nut (Innenmass, wie eine Bohrung): ES = +${p.ES} µm, EI = 0.<br>Leiste (Aussenmass, wie eine Welle): es = ${vz(p.es)} µm, ei = ${vz(p.ei)} µm.<br><b>Zeichne die Nulllinie und beide Toleranzfelder massstäblich auf Papier: 1 mm = 1 µm.</b> Miss dann in deiner Skizze.`,
  asks: (p) => [
    um('a) Abstand zwischen den beiden Feldern', -p.es),
    um('b) Abstand von der obersten bis zur untersten Kante', p.ES - p.ei),
    wahl('c) Wie heisst der Abstand aus a)?', p.o[0], 'Mindestspiel', [
      ['Höchstspiel', 'Das Höchstspiel ist der grösste Abstand: Oberkante der Nut bis Unterkante der Leiste, also b).'],
      ['Passtoleranz', 'Die Passtoleranz ist die Summe der beiden Feldhöhen (Höchstspiel − Mindestspiel).'],
      ['Masstoleranz', 'Die Masstoleranz ist die Höhe eines einzelnen Felds.'],
    ]),
    wahl(`d) Du schiebst das Feld der Leiste um ${p.x} µm nach oben. Welche Passung entsteht?`, p.o[1], art(0, p.ES, p.ei + p.x, p.es + p.x),
      [SPIEL, UEBERGANG, UEBERMASS].filter((k) => k !== art(0, p.ES, p.ei + p.x, p.es + p.x)).map((k) => [k, `Das Feld der Leiste liegt neu bei ${vz(p.ei + p.x)} bis ${vz(p.es + p.x)} µm, das der Nut bei 0 bis +${p.ES} µm. Vergleiche die Lage.`] as [string, string])),
  ],
  fehler: (p) => [
    { ask: 0, v: -p.ei, msg: 'Du misst bis zur Unterkante der Leiste. Der Abstand der Felder geht von EI (Nulllinie) bis zur Oberkante es.' },
    { ask: 1, v: p.ES - p.es, msg: 'Du misst nur bis zur Oberkante der Leiste. Gefragt ist die unterste Kante, ei.' },
    { ask: 1, v: -p.ei, msg: 'Du misst ab der Nulllinie. Die oberste Kante liegt bei ES.' },
  ],
  tipps: () => [
    'Die Nulllinie steht für das Nennmass. Plus-Abmasse nach oben, Minus-Abmasse nach unten.',
    'Feld der Nut: von 0 nach oben bis ES. Feld der Leiste: unter der Nulllinie, von es bis ei.',
    'Verschieben heisst: es und ei beide um gleich viel erhöhen. Dann schauen: getrennt, überlappt oder ganz darüber?',
  ],
  loesung: (p) => {
    const e = p.es + p.x, i = p.ei + p.x, A1 = art(0, p.ES, i, e);
    return [
      'Formel ohne Zahlen: P<sub>SM</sub> = EI − es und P<sub>SH</sub> = ES − ei',
      `a) ${eq(`0 − (${vz(p.es)} µm) = <b>${-p.es} µm</b>`)}`,
      `b) ${eq(`+${p.ES} µm − (${vz(p.ei)} µm) = <b>${p.ES - p.ei} µm</b>`)}. Das ist das Höchstspiel.`,
      'c) Kleinste Nut minus breiteste Leiste: das <b>Mindestspiel</b>.',
      `d) Neu: es = ${vz(e)} µm, ei = ${vz(i)} µm. ${A1 === SPIEL ? 'Das Feld liegt noch ganz unter dem Feld der Nut' : A1 === UEBERMASS ? 'Das Feld liegt ganz über dem Feld der Nut' : 'Die Felder überdecken sich'}: <b>${A1}</b>.`,
      'Merke: Die Lage der Felder bestimmt die Passungsart. Die Höhe der Felder bestimmt, wie stark sie schwankt.',
    ];
  },
  loesungsbild: (p) => B.felder([
    { n: 'Nut', lo: 0, hi: p.ES, art: 'B' }, { n: 'Leiste', lo: p.ei, hi: p.es, art: 'W' }, { n: 'verschoben', lo: p.ei + p.x, hi: p.es + p.x, art: 'W' },
  ], { titel: 'Toleranzfelder von Nut und Leiste' }),
});

// ---------- pa37: Grenze des Nennmassbereichs, Werte aus dem Tabellenbuch (nur Text) ----------
type P37 = { i: number; k: 'g6' | 'f7'; o: number[][] };
/** [Nennmass alt, neu, Zeile alt, Zeile neu]; Zeile = [ES H7, g6 es, g6 ei, f7 es, f7 ei] in µm. TB S. 108. */
const Z37: Record<string, number[]> = {
  '6 … 10': [15, -5, -14, -13, -28], '10 … 18': [18, -6, -17, -16, -34], '18 … 30': [21, -7, -20, -20, -41],
  '30 … 50': [25, -9, -25, -25, -50], '50 … 80': [30, -10, -29, -30, -60], '80 … 120': [35, -12, -34, -36, -71],
};
const N37: [number, number, string, string][] = [
  [50, 55, '30 … 50', '50 … 80'], [30, 35, '18 … 30', '30 … 50'], [18, 22, '10 … 18', '18 … 30'], [80, 90, '50 … 80', '80 … 120'], [10, 12, '6 … 10', '10 … 18'],
];
export const w37 = (p: { i: number; k: 'g6' | 'f7' }) => {
  const [n1, n2, b1, b2] = N37[p.i], a = Z37[b1], b = Z37[b2], j = p.k === 'g6' ? 1 : 3;
  return { n1, n2, b1, b2, ES1: a[0], es1: a[j], ei1: a[j + 1], ES2: b[0], es2: b[j], ei2: b[j + 1] };
};
const a37 = task<P37>({
  id: 'pa37', karte: 'iso', stufe: 2, familie: 'waswaere', title: 'Bolzen wird dicker: Bleibt das Spiel gleich?',
  gen: erst<P37>({ i: 0, k: 'g6', o: [[1, 2, 0, 3, 4]] }, () => ({ i: pick([0, 1, 2, 3, 4]), k: pick(['g6', 'f7'] as const), o: o5(1) })),
  text: (p) => { const w = w37(p); return `Ein Hebel dreht auf einem Bolzen. Passung: ⌀${w.n1} H7/${p.k}. Die neue Ausführung ist stärker: ⌀${w.n2} H7/${p.k}. Die Toleranzklassen bleiben gleich.<br>Hol die Abmasse im Tabellenbuch, Stichwort «ISO-Passungen, System Einheitsbohrung». Achte auf den richtigen Nennmassbereich.`; },
  asks: (p) => {
    const w = w37(p), g = p.k === 'g6' ? 6 : 7;
    return [
      um(`a) ⌀${w.n1} ${p.k}: oberes Abmass es (mit Vorzeichen)`, w.es1),
      um(`b) ⌀${w.n1} ${p.k}: unteres Abmass ei (mit Vorzeichen)`, w.ei1),
      um(`c) Höchstspiel bei ⌀${w.n1}`, w.ES1 - w.ei1),
      um(`d) Höchstspiel bei ⌀${w.n2}`, w.ES2 - w.ei2),
      wahl('e) Was ändert sich beim dickeren Bolzen?', p.o[0], `Höchstspiel grösser, Grad bleibt IT${g}`, [
        [`Höchstspiel gleich, Grad bleibt IT${g}`, 'Der Toleranzgrad bleibt gleich, aber die Tabelle gibt im nächsten Bereich grössere µm-Werte.'],
        [`Höchstspiel kleiner, Grad bleibt IT${g}`, 'Umgekehrt: Bei grösserem Nennmass werden die Toleranzen in µm grösser.'],
        [`Höchstspiel grösser, Grad wird IT${g + 1}`, `Die Zahl in ${p.k} ist der Grad. Sie steht in der Zeichnung und hat sich nicht geändert.`],
      ]),
    ];
  },
  fehler: (p) => {
    const w = w37(p), falsch = `⌀${w.n1} gehört noch in den Bereich bis ${w.n1}. «Über ${w.n1}» beginnt erst nachher.`;
    return [
      { ask: 0, v: w.es2, msg: falsch }, { ask: 1, v: w.ei2, msg: falsch },
      { ask: 2, v: w.ES1 - w.es1, msg: 'Höchstspiel = grösste Bohrung − kleinste Welle. Du hast es statt ei genommen.' },
      { ask: 2, v: w.ES2 - w.ei2, msg: falsch },
      { ask: 3, v: w.ES1 - w.ei1, msg: `Für ⌀${w.n2} gilt die nächste Zeile der Tabelle.` },
    ];
  },
  tipps: (p) => { const w = w37(p); return [
    'Die Tabelle schreibt «über … bis». Der Endwert gehört noch dazu, der Anfangswert nicht.',
    `⌀${w.n1}: Bereich ${w.b1}. ⌀${w.n2}: Bereich ${w.b2}. (Die Tabelle teilt einige Bereiche noch feiner auf.)`,
    'Höchstspiel = ES (H7) − ei (Welle). ei ist negativ, also wird addiert.',
  ]; },
  loesung: (p) => { const w = w37(p); return [
    'Formel ohne Zahlen: P<sub>SH</sub> = ES − ei',
    `a) und b) ⌀${w.n1} ${p.k}: <b>es = ${vz(w.es1)} µm, ei = ${vz(w.ei1)} µm</b>. Bohrung H7: ES = +${w.ES1} µm.`,
    `c) ${eq(`+${w.ES1} µm − (${vz(w.ei1)} µm) = <b>${w.ES1 - w.ei1} µm</b>`)}`,
    `d) ⌀${w.n2}: ES = +${w.ES2} µm, ei = ${vz(w.ei2)} µm. ${eq(`+${w.ES2} µm − (${vz(w.ei2)} µm) = <b>${w.ES2 - w.ei2} µm</b>`)}`,
    'e) Gleiche Klasse, grösseres Nennmass: Die Toleranzen in µm wachsen mit. Das Höchstspiel wird grösser.',
  ]; },
  loesungsbild: (p) => { const w = w37(p); return B.felder([
    { n: `${w.n1} H7`, lo: 0, hi: w.ES1, art: 'B' }, { n: `${w.n1} ${p.k}`, lo: w.ei1, hi: w.es1, art: 'W' },
    { n: `${w.n2} H7`, lo: 0, hi: w.ES2, art: 'B' }, { n: `${w.n2} ${p.k}`, lo: w.ei2, hi: w.es2, art: 'W' },
  ], { titel: 'Toleranzfelder vor und nach der Änderung' }); },
});

// ---------- pa38: Messreihe einer Serie (Tabelle) ----------
type P38 = { welle: boolean; N: number; dev: number[]; o: number[][] };
/** Abweichung von der Toleranzmitte in 0,01 mm (Welle). Toleranz ±2. Summe = 10 oder 20, also glatter Mittelwert. */
const REIHEN = [[-1, 1, 3, 0, 4, -3, 1, 2, 0, 3], [2, 3, 1, 4, 0, 3, 2, -3, 1, -3], [1, 3, 2, 5, 3, -1, 4, 2, -3, 4], [0, 2, 3, 1, -4, 3, 4, -1, 1, 1]];
export const w38 = (p: P38) => {
  const s = p.welle ? 1 : -1, mitte = p.welle ? p.N - 0.02 : p.N + 0.02;
  const ist = p.dev.map((d) => rd(mitte + (s * d) / 100, 2));
  return { ist, go: rd(mitte + 0.02, 2), gu: rd(mitte - 0.02, 2), mitte, nach: p.dev.filter((d) => d > 2).length, aus: p.dev.filter((d) => d < -2).length, m: p.dev.reduce((a, b) => a + b, 0) / 1000 };
};
const a38 = task<P38>({
  id: 'pa38', karte: 'beurteilen', stufe: 3, familie: 'kette', title: 'Messreihe: Wo muss die Maschine korrigiert werden?',
  gen: erst<P38>({ welle: true, N: 16, dev: REIHEN[0], o: [[2, 0, 1, 3, 4]] }, () => ({ welle: pick([true, false]), N: pick([12, 16, 20, 25, 30]), dev: mischen(pick(REIHEN)), o: o5(1) })),
  text: (p) => {
    const w = w38(p), wort = p.welle ? 'Bolzen' : 'Buchsen (Bohrung)';
    return `Zehn ${wort} aus einer laufenden Serie. Zeichnung: ⌀${p.N} ${p.welle ? '0/−0,04' : '+0,04/0'} (oben/unten).${tab(['Nr.', 'Istmass in mm', 'Nr.', 'Istmass in mm'], [0, 1, 2, 3, 4].map((i) => [String(i + 1), f2(w.ist[i]), String(i + 6), f2(w.ist[i + 5])]))}Werte genau auf der Grenze sind noch gut. Nacharbeit heisst: Es ist noch Werkstoff da.`;
  },
  asks: (p) => {
    const w = w38(p), weg = p.welle ? 'kleiner' : 'grösser', dazu = p.welle ? 'grösser' : 'kleiner';
    return [
      { k: 'a) Wie viele Teile kann man nacharbeiten?', unit: 'Stück', v: w.nach, exakt: true, d: 0 },
      { k: 'b) Wie viele Teile sind Ausschuss?', unit: 'Stück', v: w.aus, exakt: true, d: 0 },
      { k: 'c) Anteil gute Teile vor der Nacharbeit', unit: '%', v: (10 - w.nach - w.aus) * 10, exakt: true, d: 0 },
      mm('d) Wie weit liegt der Mittelwert neben der Toleranzmitte?', w.m, 2),
      wahl('e) Wie stellst du die Maschine nach?', p.o[0], `Den Durchmesser ${weg} fertigen`, [
        [`Den Durchmesser ${dazu} fertigen`, `Der Mittelwert liegt schon zu ${p.welle ? 'gross' : 'klein'}. So entsteht noch mehr Nacharbeit.`],
        ['Den Durchmesser so weiter fertigen', 'Der Mittelwert liegt neben der Toleranzmitte. Einige Teile sind schon ausserhalb.'],
      ]),
    ];
  },
  fehler: (p) => { const w = w38(p); return [
    { ask: 0, v: w.aus, msg: p.welle ? 'Vertauscht: Ein zu dicker Bolzen lässt sich noch abdrehen, ein zu dünner nicht.' : 'Vertauscht: Eine zu kleine Bohrung lässt sich noch ausdrehen, eine zu grosse nicht.' },
    { ask: 1, v: w.nach, msg: p.welle ? 'Vertauscht: Ausschuss ist der zu dünne Bolzen.' : 'Vertauscht: Ausschuss ist die zu grosse Bohrung.' },
    { ask: 3, v: Math.abs(rd(w.mitte + (p.welle ? w.m : -w.m) - p.N, 2)), msg: 'Das ist der Abstand zum Nennmass. Die Toleranzmitte liegt 0,02 mm daneben.' },
  ].filter((e) => e.ask < 3 ? w.aus !== w.nach : e.v > 0 && Math.abs(e.v - w.m) > 0.005); },
  tipps: (p) => { const w = w38(p); return [
    'Zuerst Höchstmass und Mindestmass rechnen. Dann jede Zeile markieren: zu gross, gut, zu klein.',
    `Höchstmass ${f2(w.go)} mm, Mindestmass ${f2(w.gu)} mm. Mitte ${f2(w.mitte)} mm.`,
    'Mittelwert = Summe aller Istmasse : Anzahl. Schneller: Rechne nur mit den Abweichungen von der Mitte in Hundertstel.',
  ]; },
  loesung: (p) => {
    const w = w38(p), s = p.welle ? 1 : -1, S = p.dev.reduce((a, b) => a + b, 0) * s;
    const nr = (f: (d: number) => boolean) => p.dev.map((d, i) => (f(d) ? i + 1 : 0)).filter(Boolean).join(', ');
    return [
      'Formel ohne Zahlen: G<sub>o</sub> = N + oberes Abmass, G<sub>u</sub> = N + unteres Abmass, x̄ = Σx : n',
      `Erlaubt sind ${f2(w.gu)} mm bis ${f2(w.go)} mm.`,
      `a) Zu ${p.welle ? 'dick' : 'klein'}: Nr. ${nr((d) => d > 2)}. Das sind <b>${w.nach} Teile</b> zum Nacharbeiten.`,
      `b) Zu ${p.welle ? 'dünn' : 'gross'}: Nr. ${nr((d) => d < -2)}. Das sind <b>${w.aus} Teile</b> Ausschuss.`,
      `c) ${eq(`(10 − ${w.nach} − ${w.aus}) : 10 · 100 % = <b>${(10 - w.nach - w.aus) * 10} %</b>`)}`,
      `d) Summe der Abweichungen von der Mitte: ${vz(S)} Hundertstel. ${eq(`${vz(S / 100)} mm : 10 = ${vz(S / 1000)} mm`)}. Der Mittelwert liegt <b>${f2(w.m)} mm</b> zu ${p.welle ? 'gross' : 'klein'}.`,
      `e) Den Durchmesser um ${f2(w.m)} mm ${p.welle ? 'kleiner' : 'grösser'} fertigen. Dann liegt die Serie in der Mitte der Toleranz.`,
    ];
  },
});

// ---------- pa39: Axialspiel in der Gabel aus dem Text (nur Text) ----------
type P39 = { i: number; o: number[][] };
/** [Gabel, +T, Rolle, oberes, unteres Abmass, Scheibe, ± Abmass, grösster Beitrag] */
const F39: [number, number, number, number, number, number, number, 0 | 1 | 2][] = [
  [40, 0.3, 36, -0.1, -0.2, 1.5, 0.05, 0], [50, 0.2, 44, 0, -0.1, 2.5, 0.1, 2], [32, 0.1, 28, -0.1, -0.4, 1.5, 0.05, 1],
];
export const w39 = (i: number) => {
  const [G, tG, R, ro, ru, d, td] = F39[i];
  return { max: rd(G + tG - (R + ru) - 2 * (d - td), 2), min: rd(G - (R + ro) - 2 * (d + td), 2), T: [tG, rd(ro - ru, 2), rd(4 * td, 2)] };
};
const TEIL39 = ['die Weite der Gabel', 'die Breite der Rolle', 'die Dicke der Scheiben'];
const a39 = task<P39>({
  id: 'pa39', karte: 'ketten', stufe: 3, familie: 'rechnen', title: 'Rolle in der Gabel: Wie viel Spiel bleibt?',
  gen: erst<P39>({ i: 0, o: [[1, 0, 2, 3, 4]] }, () => ({ i: pick([0, 1, 2]), o: o5(1) })),
  text: (p) => { const [G, tG, R, ro, ru, d, td] = F39[p.i]; return `Eine Rolle sitzt zwischen den zwei Wangen einer Gabel. Links und rechts der Rolle liegt je eine Distanzscheibe auf der Achse.<br>Weite der Gabel innen: ${G} +${fmt(tG)}/0 mm.<br>Breite der Rolle: ${R} ${ro ? vz(ro) : '0'}/${vz(ru)} mm.<br>Dicke jeder Scheibe: ${fmt(d)} ±${fmt(td)} mm.<br><b>Mach zuerst eine Skizze.</b> Schiebe in Gedanken alles nach links. Rechts bleibt das Spiel s.`; },
  asks: (p) => {
    const w = w39(p.i), r = F39[p.i][7];
    return [
      mm('a) grösstes Spiel s', w.max, 2),
      mm('b) kleinstes Spiel s', w.min, 2),
      mm('c) Um wie viel schwankt das Spiel?', w.max - w.min, 2),
      wahl('d) Welche Toleranz trägt am meisten zur Schwankung bei?', p.o[0], TEIL39[r], TEIL39.map((t, j) => [t, `Anteil: ${fmt(w.T[j])} mm. Vergleiche: Gabel ${fmt(w.T[0])} mm, Rolle ${fmt(w.T[1])} mm, beide Scheiben zusammen ${fmt(w.T[2])} mm.`] as [string, string]).filter((_, j) => j !== r)),
    ];
  },
  fehler: (p) => {
    const [G, tG, R, ro, ru, d, td] = F39[p.i], w = w39(p.i);
    return [
      { ask: 0, v: rd(G + tG - (R + ru) - (d - td), 2), msg: 'Es sind zwei Scheiben, eine links und eine rechts.' },
      { ask: 0, v: rd(G + tG - (R + ro) - 2 * (d + td), 2), msg: 'Für das grösste Spiel müssen Rolle und Scheiben so klein wie möglich sein.' },
      { ask: 1, v: rd(G - (R + ro) - (d + td), 2), msg: 'Es sind zwei Scheiben, eine links und eine rechts.' },
      { ask: 2, v: rd(w.T[0] + w.T[1] + w.T[2] / 2, 2), msg: 'Zwei Scheiben mit je ± Abmass: 2 · 2 · Abmass.' },
    ];
  },
  tipps: () => [
    'Aussen steht die Gabel. Davon ziehst du alles ab, was drin liegt: Scheibe, Rolle, Scheibe.',
    'Grösstes Spiel: weiteste Gabel, schmalste Rolle, dünnste Scheiben. Kleinstes Spiel: genau umgekehrt.',
    'Kontrolle für c): Die Schwankung ist die Summe aller Einzeltoleranzen.',
  ],
  loesung: (p) => {
    const [G, tG, R, ro, ru, d, td] = F39[p.i], w = w39(p.i);
    return [
      'Formel ohne Zahlen: s = G − R − 2 · d (G Gabel, R Rolle, d Scheibe)',
      `a) ${eq(`${f2(G + tG)} − ${f2(R + ru)} − 2 · ${f2(d - td)} = <b>${f2(w.max)} mm</b>`)}`,
      `b) ${eq(`${f2(G)} − ${f2(R + ro)} − 2 · ${f2(d + td)} = <b>${f2(w.min)} mm</b>`)}`,
      `c) ${eq(`${f2(w.max)} mm − ${f2(w.min)} mm = <b>${f2(w.max - w.min)} mm</b>`)}. Kontrolle: ${fmt(w.T[0])} + ${fmt(w.T[1])} + ${fmt(w.T[2])} = ${fmt(w.T[0] + w.T[1] + w.T[2])} mm.`,
      `d) Der grösste Anteil ist ${fmt(Math.max(...w.T))} mm: <b>${TEIL39[F39[p.i][7]]}</b>. Wer weniger Schwankung will, beginnt dort.`,
    ];
  },
  loesungsbild: (p) => { const [G, , R, , , d] = F39[p.i]; return A.gabelSpiel({ g: String(G), r: String(R), s: 's', d: `2 Scheiben, je ${fmt(d)}` }); },
});

// ---------- pa40: Von den Grenzmassen zurück zur Toleranzklasse (Tabelle, TB) ----------
type P40 = { N: number; k: string; o: number[][] };
const bd = (n: number) => (n <= 18 ? '10-18' : n <= 30 ? '18-30' : n <= 50 ? '30-50' : '50-65') as '10-18' | '18-30' | '30-50' | '50-65';
const K40 = ['f7', 'g6', 'k6', 'n6', 'r6'];
const a40 = task<P40>({
  id: 'pa40', karte: 'iso', stufe: 2, familie: 'umgekehrt', title: 'Detektiv: Welche Toleranzklasse war das?',
  gen: erst<P40>({ N: 35, k: 'g6', o: [[2, 1, 0, 3, 4], [1, 0, 2, 3, 4]] }, () => ({ N: pick([12, 16, 20, 25, 30, 35, 40, 45, 55, 60]), k: pick(K40), o: o5(2) })),
  text: (p) => {
    const [bu, bo] = ISO[bd(p.N)].H7, [u, o] = ISO[bd(p.N)][p.k];
    return `Von einer alten Baugruppe gibt es nur noch das Prüfblatt. Auf der neuen Zeichnung sollen wieder Toleranzklassen stehen. Das Nennmass ist ⌀${p.N}.${tab(['Teil', 'Mindestmass', 'Höchstmass'], [['Bohrung', f2(p.N + bu / 1000, 3), f2(p.N + bo / 1000, 3)], ['Welle', f2(p.N + u / 1000, 3), f2(p.N + o / 1000, 3)]])}Rechne die Abmasse aus und suche die Welle im Tabellenbuch (ISO-Passungen, System Einheitsbohrung).`;
  },
  asks: (p) => {
    const [, bo] = ISO[bd(p.N)].H7, [u, o] = ISO[bd(p.N)][p.k], A1 = art(0, bo, u, o);
    return [
      um('a) Oberes Abmass ES der Bohrung', bo),
      um('b) Oberes Abmass es der Welle (mit Vorzeichen)', o),
      um('c) Unteres Abmass ei der Welle (mit Vorzeichen)', u),
      wahl('d) Welche Toleranzklasse hat die Welle?', p.o[0], p.k, K40.filter((k) => k !== p.k).slice(0, 3).map((k) => { const [a, b] = ISO[bd(p.N)][k]; return [k, `⌀${p.N} ${k} hat ${vz(b)}/${vz(a)} µm. Das passt nicht zum Prüfblatt.`] as [string, string]; })),
      wahl('e) Welche Passungsart ist das mit der Bohrung H7?', p.o[1], A1, [SPIEL, UEBERGANG, UEBERMASS].filter((k) => k !== A1).map((k) => [k, 'Vergleiche Mindestmass und Höchstmass beider Teile: Ist die Welle immer dünner, immer dicker oder je nach Teil?'] as [string, string])),
    ];
  },
  fehler: (p) => { const [u, o] = ISO[bd(p.N)][p.k]; return [
    { ask: 1, v: u, msg: 'Das ist das untere Abmass. Oberes Abmass = Höchstmass − Nennmass.' },
    { ask: 1, v: -o, msg: 'Achte auf das Vorzeichen: Höchstmass − Nennmass.' },
    { ask: 2, v: -u, msg: 'Achte auf das Vorzeichen: Mindestmass − Nennmass.' },
  ]; },
  tipps: () => [
    'Abmass = Grenzmass − Nennmass. Liegt das Grenzmass unter dem Nennmass, ist das Abmass negativ.',
    'mm mal 1000 gibt µm. Die Tabelle zeigt µm.',
    'Suche die Zeile mit dem Nennmass. Gehe dann nach rechts, bis beide Abmasse stimmen.',
  ],
  loesung: (p) => { const [, bo] = ISO[bd(p.N)].H7, [u, o] = ISO[bd(p.N)][p.k]; return [
    'Formel ohne Zahlen: es = G<sub>oW</sub> − N und ei = G<sub>uW</sub> − N',
    `a) ${eq(`${f2(p.N + bo / 1000, 3)} mm − ${p.N} mm = ${f2(bo / 1000, 3)} mm = <b>+${bo} µm</b>`)}. Mit EI = 0 ist das H7.`,
    `b) ${eq(`${f2(p.N + o / 1000, 3)} mm − ${p.N} mm = <b>${vz(o)} µm</b>`)}`,
    `c) ${eq(`${f2(p.N + u / 1000, 3)} mm − ${p.N} mm = <b>${vz(u)} µm</b>`)}`,
    `d) In der Zeile für ⌀${p.N} passt nur <b>${p.k}</b>. Eintrag: ⌀${p.N} H7/${p.k}.`,
    `e) <b>${art(0, bo, u, o)}</b>.`,
  ]; },
  loesungsbild: (p) => { const [bu, bo] = ISO[bd(p.N)].H7, [u, o] = ISO[bd(p.N)][p.k]; return B.felder([{ n: 'H7', lo: bu, hi: bo, art: 'B' }, { n: p.k, lo: u, hi: o, art: 'W' }], { titel: 'Toleranzfelder aus dem Prüfblatt' }); },
});

export const ABWECHSLUNG: Task[] = [a36, a37, a38, a39, a40];
