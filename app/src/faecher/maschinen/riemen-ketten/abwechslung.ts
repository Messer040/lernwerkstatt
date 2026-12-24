// Abwechslung Runde 2 (22.12.2026): Zahnriemen-Länge aus der Tabelle, Prüfstand mit Schlupf, Kraftverlauf im Riemen, Text-Skizze, Profilwahl.
// Tabellenbuch Metall S. 264 (Schmalkeilriemen: Profildiagramm, d_w min) und S. 265 (Synchronriemen: Wirklängen).
import { task, type Task } from '../../../core/types';
import { eq, f, l, m, v } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../hilfe';
import { SCHMAL, SP_LISTE, type SP } from './buch';
import * as B from './bilder';
import * as A from './bilder-abwechslung';

const PI = Math.PI;
const rpm = (n: number, d?: number) => fmt(n, d) + ' /min';
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- rk39: Wirklänge eines Synchronriemens ----------
// L = nächste genormte Wirklänge über der gewünschten Länge, vor = die genormte Länge darunter (TB S. 265, am Seitenbild geprüft)
type P39 = { t: string; p: number; z: number; a0: number; vor: number; L: number };
const R39: P39[] = [
  { t: 'T5', p: 5, z: 20, a0: 150, vor: 390, L: 420 },
  { t: 'T5', p: 5, z: 24, a0: 140, vor: 390, L: 420 },
  { t: 'T5', p: 5, z: 20, a0: 185, vor: 455, L: 480 },
  { t: 'T5', p: 5, z: 32, a0: 165, vor: 480, L: 500 },
  { t: 'T10', p: 10, z: 20, a0: 240, vor: 660, L: 700 },
  { t: 'T10', p: 10, z: 18, a0: 255, vor: 660, L: 700 },
];
const RK39: Task = task<P39>({
  id: 'rk39', karte: 'arten', stufe: 2, familie: 'kette', title: 'Zahnriemen für zwei gleiche Scheiben', src: 'Tabellenbuch Metall S. 265, Synchronriemen · eigene Werte',
  gen: erst<P39>(R39[0], () => pick(R39)),
  text: (p) => `In einem kleinen Förderband laufen zwei gleiche Zahnscheiben mit je ${p.z} Zähnen. Der Riemen ist ein Synchronriemen mit dem Teilungskurzzeichen ${p.t}. Er läuft offen, ohne Spannrolle. Du möchtest einen Achsabstand von etwa ${l(`${p.a0} mm`)}. Mach zuerst eine Skizze. a) Wie lang müsste der Riemen dafür sein (Wirklänge)? b) Riemen gibt es nur in festen Längen. Such im Tabellenbuch die Tabelle «Synchronriemen» und nimm die nächste grössere Wirklänge für ${p.t}. c) Wie viele Zähne hat dieser Riemen? d) Welcher Achsabstand ergibt sich damit genau?`,
  asks: (p) => [
    { k: 'a) L gewünscht', unit: 'mm', v: 2 * p.a0 + p.z * p.p, d: 0, tol: 0.005 },
    { k: 'b) L aus der Tabelle', unit: 'mm', v: p.L, d: 0, exakt: true },
    { k: 'c) Zähne am Riemen', unit: '', v: p.L / p.p, exakt: true },
    { k: 'd) a genau', unit: 'mm', v: (p.L - p.z * p.p) / 2, tol: 0.005 },
  ],
  fehler: (p) => [
    { ask: 0, v: 2 * p.a0 + 2 * p.z * p.p, msg: 'Jede Scheibe ist nur halb umschlungen. Zwei Hälften geben zusammen einen Umfang.' },
    { ask: 0, v: 2 * p.a0, msg: 'Das sind nur die zwei geraden Stücke. Es fehlt der Riemen auf den Scheiben.' },
    { ask: 1, v: p.vor, msg: 'Das ist die nächste kleinere Länge. Verlangt ist die nächste grössere.' },
    { ask: 3, v: p.L - p.z * p.p, msg: 'Es gibt zwei gerade Stücke. Teile noch durch 2.' },
  ],
  tipps: () => [
    'Die Skizze zeigt: zwei gerade Stücke und zwei halbe Scheiben. Zwei halbe Scheiben sind eine ganze.',
    'Der Umfang auf der Wirklinie ist z · p. Die Teilung p steckt im Kurzzeichen.',
    'L = 2 · a + z · p. Für d) nach a umstellen.',
  ],
  loesung: (p) => {
    const a = (p.L - p.z * p.p) / 2;
    return [
      `Formel ohne Zahlen: ${eq(l('L') + ' = 2 · ' + l('a') + ' + z · ' + l('p'))}`,
      `a) ${p.t} heisst ${eq(l(`p = ${p.p} mm`))}. ${eq(`L = 2 · ${p.a0} mm + ${p.z} · ${p.p} mm = ${l(`<b>${2 * p.a0 + p.z * p.p} mm</b>`)}`)}`,
      `b) TB S. 265, Spalte ${p.t}: ${p.vor} mm ist zu kurz, die nächste Länge ist ${l(`<b>${p.L} mm</b>`)}.`,
      `c) ${eq(`${p.L} mm : ${p.p} mm = <b>${p.L / p.p} Zähne</b>`)}. Die Zahl steht auch in der Tabelle.`,
      `d) Umstellen: ${eq('a = (L − z · p) : 2')}. Einsetzen: ${eq(`a = (${p.L} mm − ${p.z} · ${p.p} mm) : 2 = ${l(`<b>${fmt(a)} mm</b>`)}`)}`,
      'Merke: Zuerst den Riemen wählen, dann den Achsabstand festlegen. Oder eine Verstellung einbauen.',
    ];
  },
  loesungsbild: (p) => A.gleicheScheiben((p.z * p.p) / PI, (p.L - p.z * p.p) / 2, `L = ${p.L} mm`),
});

// ---------- rk40: Schlupf auf dem Prüfstand ----------
type P40 = { n1: number; d1: number; d2: number; M: number[]; s: number[] };
const n0 = (p: P40) => (p.n1 * p.d1) / p.d2;
const n40 = (p: P40) => p.s.map((s) => Math.round(n0(p) * (1 - s / 100)));
const s40 = (p: P40) => n40(p).map((n) => ((n0(p) - n) / n0(p)) * 100);
const letzte = (p: P40) => s40(p).filter((s) => s <= 3).length - 1; // letzte erlaubte Messung
const RK40: Task = task<P40>({
  id: 'rk40', karte: 'rechnen', stufe: 3, familie: 'kette', title: 'Prüfstand: Ab wann rutscht der Riemen?', src: 'Kreativ · Messtabelle auswerten',
  gen: erst<P40>({ n1: 1450, d1: 100, d2: 200, M: [10, 20, 30, 40, 50], s: [0.5, 1.2, 2.1, 4.6, 17] }, () => {
    const [d1, d2] = pick([[100, 200], [80, 200], [125, 250], [100, 250]]), k = pick([1, 1.5, 2]);
    return { n1: pick([1450, 1500]), d1, d2, M: [10, 20, 30, 40, 50].map((x) => x * k), s: pick([[0.5, 1.2, 2.1, 4.6, 17], [0.6, 1.4, 4.2, 9, 25], [0.4, 0.9, 1.6, 2.4, 6.5]]) };
  }),
  text: (p) => `Ein Flachriemen läuft auf dem Prüfstand. Die treibende Scheibe hat ${l(`d_1 = ${p.d1} mm`)} und dreht immer mit ${v(`n_1 = ${rpm(p.n1)}`)}. Die getriebene Scheibe hat ${l(`d_2 = ${p.d2} mm`)}. Du bremst sie immer stärker und misst ihre Drehzahl. Die Riemendicke lassen wir weg.` +
    tab(['Messung', 'M_2 in Nm', 'n_2 in 1/min'], n40(p).map((n, j) => [String(j + 1), fmt(p.M[j]), fmt(n)])) +
    'Der Schlupf sagt, wie viel Prozent der Drehzahl verloren gehen. 100 % ist die Drehzahl ohne Schlupf. a) Wie schnell würde die Scheibe ohne Schlupf drehen? b) Wie gross ist der Schlupf bei Messung 2? c) Erlaubt sind höchstens 3 % Schlupf. Welches ist die letzte erlaubte Messung? d) Welche Leistung gibt die Scheibe bei dieser Messung ab?',
  asks: (p) => {
    const N = n40(p), S = s40(p), j = letzte(p);
    return [
      { k: 'a) n_2 ohne Schlupf', unit: '1/min', v: n0(p), tol: 0.004 },
      { k: 'b) Schlupf Messung 2', unit: '%', v: S[1], d: 2, tol: 0.03 },
      { k: 'c) letzte erlaubte Messung: Nummer', unit: '', v: j + 1, exakt: true },
      { k: 'd) P_2', unit: 'kW', v: (p.M[j] * 2 * PI * N[j]) / 60000, d: 2 },
    ];
  },
  fehler: (p) => {
    const N = n40(p), j = letzte(p);
    return [
      { ask: 0, v: (p.n1 * p.d2) / p.d1, msg: 'Die grosse Scheibe dreht langsamer: n_2 = n_1 · d_1 : d_2.' },
      { ask: 1, v: ((N[0] - N[1]) / N[0]) * 100, msg: 'Vergleiche mit der Drehzahl ohne Schlupf aus a), nicht mit Messung 1.' },
      { ask: 1, v: (N[1] / n0(p)) * 100, msg: 'So viel Drehzahl bleibt übrig. Der Schlupf ist der Rest auf 100 %.' },
      { ask: 2, v: j + 2, msg: 'Hier sind es schon mehr als 3 %. Nimm die Messung davor.' },
      { ask: 3, v: (p.M[j] * N[j]) / 1000, msg: 'Es fehlt 2 · π : 60. P = M · 2 · π · n.' },
      { ask: 3, v: (p.M[j] * 2 * PI * p.n1) / 60000, msg: 'M_2 wirkt an der getriebenen Scheibe. Setze n_2 ein.' },
    ];
  },
  tipps: () => [
    'Ohne Schlupf sind beide Scheiben am Umfang gleich schnell: n_1 · d_1 = n_2 · d_2.',
    'Schlupf = fehlende Drehzahl : Drehzahl ohne Schlupf · 100 %.',
    'P = M · 2 · π · n, mit n in 1/s.',
  ],
  loesung: (p) => {
    const N = n40(p), S = s40(p), j = letzte(p), n = n0(p);
    return [
      `Formel ohne Zahlen: ${eq(v('n_2') + ' = ' + v('n_1') + ' · ' + l('d_1') + ' : ' + l('d_2'))} und ${eq(v('P_2') + ' = ' + m('M_2') + ' · 2 · π · ' + v('n_2'))}`,
      `a) ${eq(`n_2 = ${rpm(p.n1)} · ${p.d1} mm : ${p.d2} mm = ${v(`<b>${rpm(n)}</b>`)}`)}`,
      `b) ${eq(`(${fmt(n)} − ${fmt(N[1])}) : ${fmt(n)} · 100 % = <b>${fmt(S[1], 2)} %</b>`)}`,
      tab(['Messung', 'fehlende<br>Drehzahl', 'Schlupf'], N.map((x, k) => [String(k + 1), rpm(n - x), k === j ? `<b>${fmt(S[k], 1)} %</b>` : `${fmt(S[k], 1)} %`])),
      `c) <b>Messung ${j + 1}</b>. Danach steigt der Schlupf stark an: Der Riemen beginnt zu rutschen.`,
      `d) ${eq(`P_2 = ${fmt(p.M[j])} Nm · 2 · π · ${fmt(N[j])} : 60 s ≈ ${fmt((p.M[j] * 2 * PI * N[j]) / 60, 1)} W ≈ ${v(`<b>${fmt((p.M[j] * 2 * PI * N[j]) / 60000, 2)} kW</b>`)}`)}`,
      'Ein wenig Schlupf ist normal. Der Riemen dehnt sich im Zugtrum mehr als im Leertrum.',
    ];
  },
});

// ---------- rk41: Kraftverlauf im Riemen ----------
type P41 = { F1: number; F2: number; d1: number; zugZuerst: boolean };
const RK41: Task = task<P41>({
  id: 'rk41', karte: 'kraft', stufe: 3, familie: 'bild', title: 'Ein Stück Riemen auf seinem Weg', src: 'Kreativ · Diagramm lesen',
  gen: erst<P41>({ F1: 500, F2: 150, d1: 160, zugZuerst: true }, () => ({ F1: pick([400, 450, 500, 600]), F2: pick([100, 150, 200]), d1: pick([100, 120, 160, 200]), zugZuerst: pick([true, false]) })),
  draw: (p) => A.umlauf(p),
  loesungsbild: (p) => A.umlauf(p, true),
  text: (p) => `Du malst einen Punkt auf einen Flachriemen und verfolgst ihn während eines ganzen Umlaufs. Das Diagramm zeigt, mit welcher Kraft der Riemen an dieser Stelle gezogen wird. Der Punkt läuft nacheinander durch vier Abschnitte: A und C sind die zwei freien Trume, B und D sind die zwei Scheiben. Der Verlauf auf den Scheiben ist vereinfacht als Gerade gezeichnet. Der Trieb hat zwei Scheiben, eine treibt. Die treibende Scheibe hat ${l(`d_1 = ${p.d1} mm`)}. a) Welche Kraft wirkt im Zugtrum? b) Welche Kraft wirkt im Leertrum? c) Wie gross ist die Umfangskraft? d) In welchem Abschnitt liegt der Punkt auf der treibenden Scheibe? e) Welches Drehmoment überträgt diese Scheibe?`,
  asks: (p) => {
    const auf = p.zugZuerst ? 0 : 1, namen = ['Abschnitt B', 'Abschnitt D'];
    return [
      { k: 'a) F_1', unit: 'N', v: p.F1, d: 0, tol: 0.03 },
      { k: 'b) F_2', unit: 'N', v: p.F2, d: 0, tol: 0.06 },
      { k: 'c) F_u', unit: 'N', v: p.F1 - p.F2, d: 0, tol: 0.04 },
      { kind: 'choice' as const, k: 'd) Treibende Scheibe', opts: namen, a: auf, why: namen.map((_, j) => (j === auf ? undefined : 'Hier steigt die Kraft vom Leertrum zum Zugtrum. Das passiert auf der getriebenen Scheibe.')) },
      { k: 'e) M_1', unit: 'Nm', v: ((p.F1 - p.F2) * p.d1) / 2000, tol: 0.04 },
    ];
  },
  fehler: (p) => [
    { ask: 0, v: p.F2, msg: 'Das ist das Leertrum. Im Zugtrum ist die Kraft grösser.' },
    { ask: 2, v: p.F1 + p.F2, msg: 'Die Summe belastet die Wellen. Zum Drehen zählt nur der Unterschied F_1 − F_2.' },
    { ask: 4, v: ((p.F1 - p.F2) * p.d1) / 1000, msg: 'Der Hebelarm ist der Radius, also d_1 : 2.' },
    { ask: 4, v: (p.F1 * p.d1) / 2000, msg: 'Nicht nur F_1: Das Leertrum zieht in die andere Richtung. Nimm F_u.' },
  ],
  tipps: () => [
    'In den freien Trumen ändert sich die Kraft nicht. Dort ist die Linie waagrecht.',
    'Die treibende Scheibe zieht den Riemen zu sich. Der Riemen kommt also mit grosser Kraft an und geht mit kleiner Kraft weg.',
    'F_u = F_1 − F_2 und M = F_u · d_1 : 2',
  ],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq(f('F_u') + ' = ' + f('F_1') + ' − ' + f('F_2'))} und ${eq(m('M_1') + ' = ' + f('F_u') + ' · ' + l('d_1') + ' : 2')}`,
    `a) Oberes waagrechtes Stück: ${eq(f(`<b>F_1 = ${p.F1} N</b>`))}`,
    `b) Unteres waagrechtes Stück: ${eq(f(`<b>F_2 = ${p.F2} N</b>`))}`,
    `c) ${eq(`F_u = ${p.F1} N − ${p.F2} N = ${f(`<b>${p.F1 - p.F2} N</b>`)}`)}`,
    `d) In <b>Abschnitt ${p.zugZuerst ? 'B' : 'D'}</b> fällt die Kraft. Der Riemen kommt aus dem Zugtrum auf die treibende Scheibe und verlässt sie ins Leertrum.`,
    `e) ${eq(`M_1 = ${p.F1 - p.F2} N · ${fmt(p.d1 / 2000, 3)} m = ${m(`<b>${fmt(((p.F1 - p.F2) * p.d1) / 2000)} Nm</b>`)}`)}`,
    'Bei jedem Umlauf wird der Riemen einmal stark und einmal schwach gezogen. Darum ermüdet er mit der Zeit.',
  ],
});

// ---------- rk42: Riementrieb nur aus Worten ----------
type P42 = { rechts: boolean; cw: boolean; d: [number, number]; n: number; o: number[][] };
const RK42: Task = task<P42>({
  id: 'rk42', karte: 'kraft', stufe: 2, familie: 'kette', title: 'Riementrieb nach Beschrieb skizzieren', src: 'Kreativ · Text und eigene Skizze',
  gen: erst<P42>({ rechts: true, cw: true, d: [100, 250], n: 960, o: ord(2, 2, 3, 2) }, () => ({ rechts: pick([true, false]), cw: pick([true, false]), d: pick([[100, 250], [80, 200], [125, 250]]), n: pick([720, 960, 1450]), o: ord(2, 2, 3, 2) })),
  text: (p) => `Zwei Scheiben liegen nebeneinander auf gleicher Höhe. Links ist die kleine Scheibe mit ${l(`${p.d[0]} mm`)} Durchmesser, rechts die grosse mit ${l(`${p.d[1]} mm`)}. Ein offener Riemen verbindet sie. Die ${p.rechts ? 'rechte' : 'linke'} Scheibe treibt. Sie dreht von vorne gesehen ${p.cw ? 'im' : 'gegen den'} Uhrzeigersinn mit ${v(rpm(p.n))}. Der Riemen soll besser haften. Darum willst du später eine Spannrolle einbauen. Mach zuerst eine Skizze mit Drehsinn und Laufrichtung des Riemens. a) Wo ist das Zugtrum? b) Auf welches Trum setzt du die Spannrolle? c) Du drückst die Rolle von aussen nahe bei der kleinen Scheibe auf den Riemen. Was passiert dort mit dem Umschlingungswinkel? d) Wie schnell dreht die getriebene Scheibe? e) Wie dreht sie, von vorne gesehen?`,
  asks: (p) => {
    const oben = p.rechts === p.cw;
    const n2 = p.rechts ? (p.n * p.d[1]) / p.d[0] : (p.n * p.d[0]) / p.d[1];
    return [
      W('a) Zugtrum', p.o[0], oben ? 'oben' : 'unten', [[oben ? 'unten' : 'oben', 'Die treibende Scheibe zieht den Riemen zu sich hin. Schau, welches Trum auf sie zuläuft.']]),
      W('b) Spannrolle', p.o[1], oben ? 'auf das untere Trum' : 'auf das obere Trum', [[oben ? 'auf das obere Trum' : 'auf das untere Trum', 'Das ist das Zugtrum. Dort bräuchte die Rolle viel Kraft und würde den Riemen stark biegen.']]),
      W('c) Der Winkel wird', p.o[2], 'grösser', [['kleiner', 'Von innen würde die Rolle den Riemen von der Scheibe wegheben. Von aussen drückt sie ihn weiter um die Scheibe.'], ['nicht anders', 'Die Rolle biegt das Trum nach innen. Der Riemen liegt dann auf einem längeren Bogen auf.']]),
      { k: 'd) n getrieben', unit: '1/min', v: n2 },
      W('e) Sie dreht', p.o[3], `${p.cw ? 'im' : 'gegen den'} Uhrzeigersinn`, [[`${p.cw ? 'gegen den' : 'im'} Uhrzeigersinn`, 'Beim offenen Riemen drehen beide Scheiben gleich herum. Nur gekreuzt wäre es umgekehrt.']]),
    ];
  },
  fehler: (p) => [{ ask: 3, v: p.rechts ? (p.n * p.d[0]) / p.d[1] : (p.n * p.d[1]) / p.d[0], msg: 'Verkehrt herum. Die kleine Scheibe dreht immer schneller als die grosse.' }],
  tipps: () => [
    'Zeichne zuerst den Drehpfeil an der treibenden Scheibe. Oben und unten läuft der Riemen dann in entgegengesetzte Richtungen.',
    'Zugtrum = das Trum, das auf die treibende Scheibe zuläuft.',
    'n_1 · d_1 = n_2 · d_2',
  ],
  loesung: (p) => {
    const oben = p.rechts === p.cw, [dt, dg] = p.rechts ? [p.d[1], p.d[0]] : p.d;
    return [
      `Formel ohne Zahlen: ${eq(v('n_2') + ' = ' + v('n_1') + ' · ' + l('d_1') + ' : ' + l('d_2'))} (1 = treibend, 2 = getrieben)`,
      `a) Die ${p.rechts ? 'rechte' : 'linke'} Scheibe treibt ${p.cw ? 'im' : 'gegen den'} Uhrzeigersinn. Der Riemen läuft ${oben ? 'oben' : 'unten'} auf sie zu. Das Zugtrum ist <b>${oben ? 'oben' : 'unten'}</b>.`,
      `b) Die Spannrolle gehört ins Leertrum, also <b>auf das ${oben ? 'untere' : 'obere'} Trum</b>.`,
      'c) Von aussen gedrückt legt sich der Riemen weiter um die kleine Scheibe. Der Umschlingungswinkel wird <b>grösser</b>, der Riemen haftet besser.',
      `d) ${eq(`n_2 = ${rpm(p.n)} · ${dt} mm : ${dg} mm = ${v(`<b>${rpm((p.n * dt) / dg)}</b>`)}`)}`,
      `e) Offener Riemen: gleicher Drehsinn, also <b>${p.cw ? 'im' : 'gegen den'} Uhrzeigersinn</b>.`,
    ];
  },
  loesungsbild: (p) => {
    const oben = p.rechts === p.cw;
    return B.trieb({ treiber: p.rechts ? 2 : 1, cw: p.cw, beide: true, rolle: oben ? 'unten' : 'oben', oben: oben ? 'Zugtrum' : 'Leertrum', unten: oben ? 'Leertrum' : 'Zugtrum' });
  },
});

// ---------- rk43: Riemenprofil aus dem Tabellenbuch ----------
// Punkte liegen im Diagramm TB S. 264 deutlich in der Mitte eines Feldes (am Seitenbild geprüft).
const FAELLE: { was: string; P: number; cB: number; n: number; prof: SP; d: number }[] = [
  { was: 'eine Kreissäge', P: 5.5, cB: 1.3, n: 1450, prof: 'SPZ', d: 140 },
  { was: 'einen Ventilator', P: 30, cB: 1.1, n: 1450, prof: 'SPA', d: 200 },
  { was: 'eine Presse', P: 37, cB: 1.3, n: 500, prof: 'SPB', d: 250 },
  { was: 'ein Mahlwerk', P: 132, cB: 1.3, n: 500, prof: 'SPC', d: 400 },
];
type P43 = { i: number };
const RK43: Task = task<P43>({
  id: 'rk43', karte: 'rechnen', stufe: 2, familie: 'kette', title: 'Welches Keilriemenprofil?', src: 'Tabellenbuch Metall S. 264, Schmalkeilriemen · eigene Werte',
  gen: erst<P43>({ i: 0 }, () => ({ i: pick([0, 1, 2, 3]) })),
  text: (p) => { const q = FAELLE[p.i]; return `Ein Schmalkeilriemen treibt ${q.was}. Zu übertragen sind ${v(`P = ${fmt(q.P)} kW`)}. Die kleine Scheibe dreht mit ${v(`n_k = ${rpm(q.n)}`)}. Der Betriebsfaktor ist ${eq(`c_B = ${fmt(q.cB)}`)}. a) Wie gross ist die Berechnungsleistung? b) Such im Tabellenbuch bei den Schmalkeilriemen das Diagramm «Bestimmung des Profils». Welches Profil passt? c) Die Tabelle daneben nennt für jedes Profil den kleinsten Wirkdurchmesser. Wie gross ist er? d) Gewählt wird eine kleine Scheibe mit ${l(`d_wk = ${q.d} mm`)}. Wie schnell läuft der Riemen?`; },
  asks: (p) => {
    const q = FAELLE[p.i], a = SP_LISTE.indexOf(q.prof), dw = SCHMAL[q.prof].dwMin;
    return [
      { k: 'a) P · c_B', unit: 'kW', v: q.P * q.cB },
      { kind: 'choice' as const, k: 'b) Profil', opts: [...SP_LISTE], a, why: SP_LISTE.map((s, j) => (j === a ? undefined : j < a ? `${s} ist für diese Leistung bei ${rpm(q.n)} zu schwach. Der Punkt liegt weiter rechts.` : `${s} ist grösser als nötig. Der Punkt liegt weiter links im Diagramm.`)) },
      { k: 'c) d_w min', unit: 'mm', v: dw, d: 0, exakt: true },
      { k: 'd) v Riemen', unit: 'm/s', v: (PI * q.d * q.n) / 60000, d: 2 },
    ];
  },
  fehler: (p) => {
    const q = FAELLE[p.i], dw = SCHMAL[q.prof].dwMin;
    return [
      { ask: 0, v: q.P / q.cB, msg: 'Der Betriebsfaktor macht die Leistung grösser: mal c_B, nicht geteilt.' },
      { ask: 3, v: (PI * dw * q.n) / 60000, msg: 'Das ist der kleinste erlaubte Durchmesser. Rechne mit dem gewählten.' },
      { ask: 3, v: (PI * q.d * q.n) / 1000, msg: 'Das sind Meter pro Minute. Für m/s noch durch 60 teilen.' },
      { ask: 3, v: (2 * PI * q.d * q.n) / 60000, msg: 'Der Umfang ist π · d, nicht 2 · π · d.' },
    ];
  },
  tipps: () => [
    'Waagrecht im Diagramm steht nicht P, sondern P · c_B.',
    'Geh waagrecht bei n_k und senkrecht bei P · c_B. Im Feld, wo sich die Linien treffen, steht das Profil. Die Teilung ist nicht gleichmässig.',
    'v = π · d · n mit d in m und n in 1/s.',
  ],
  loesung: (p) => {
    const q = FAELLE[p.i], dw = SCHMAL[q.prof].dwMin;
    return [
      `Formel ohne Zahlen: Berechnungsleistung = ${eq(v('P') + ' · c_B')} und ${eq(v('v') + ' = π · ' + l('d_wk') + ' · ' + v('n_k'))}`,
      `a) ${eq(`P · c_B = ${fmt(q.P)} kW · ${fmt(q.cB)} = ${v(`<b>${fmt(q.P * q.cB)} kW</b>`)}`)}`,
      `b) TB S. 264, Diagramm: Bei ${rpm(q.n)} und ${fmt(q.P * q.cB)} kW liegt der Punkt im Feld <b>${q.prof}</b>.`,
      `c) TB S. 264, Tabelle: kleinster Wirkdurchmesser für ${q.prof}: ${l(`<b>${dw} mm</b>`)}`,
      `d) ${q.d} mm ist mehr als ${dw} mm, also erlaubt. ${eq(`v = π · ${fmt(q.d / 1000, 3)} m · ${q.n} : 60 s = ${v(`<b>${fmt((PI * q.d * q.n) / 60000, 2)} m/s</b>`)}`)}`,
      'Je kleiner die Scheibe, desto stärker wird der Riemen gebogen. Darum hat jedes Profil einen kleinsten Durchmesser.',
    ];
  },
});

export const ABWECHSLUNG: Task[] = sauber([RK39, RK40, RK41, RK42, RK43]);
