// «Abwechslung» im Kapitel Drehmoment (22.12.2026): Tabelle, Text ohne Bild, Tabellenbuch, umgekehrt, Fehler finden, Schwerpunkt.
// Basis: Tabellenbuch Metall S. 35 (Drehmoment, Hebel), S. 28 (Flächenschwerpunkte), S. 232 (Anziehdrehmomente).
// Aufgabenlogik nach Arbeitsbuch Physik 2018, 2.2.1–2.2.3 (S. 25–31). Eigene Worte, eigene Bilder.
// Test: tests/abwechslung-drehmoment-buch.test.ts
import { task, type ChoiceAsk, type Task } from '../../../core/types';
import { eq, f, l, m, r } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder-abwechslung';

const AP = 'nach Arbeitsbuch Physik ', g = 9.81, G = 'g = 9,81 m/s²';
const OHNE = 'Formel ohne Zahlen: ';
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- d31: Seilwinde mit Seildicke, umgekehrt (28/14) ----------
interface P31 { F1: number; F2: number; l: number; ds: number }
const r31 = (p: P31) => (p.F2 * p.l) / (p.F1 * 1000);
const D31: Task = task<P31>({
  id: 'd31', karte: 'einseitig', stufe: 2, familie: 'umgekehrt', title: 'Seilwinde: Wie dick darf die Trommel sein?', src: `${AP}28/14`,
  gen: erst({ F1: 1, F2: 150, l: 250, ds: 5 }, () => ({ F1: pick([0.8, 1, 1.2, 1.5]), F2: pick([150, 180, 200, 220]), l: pick([250, 300, 320, 350]), ds: pick([5, 6, 8]) })),
  draw: (p) => B.seilwinde({ D: 'd = ?', ds: `Seil ⌀ ${p.ds}`, l: `l = ${p.l}`, F1: `F_1 = ${fmt(p.F1)} kN`, F2: `F_2 = ${p.F2} N` }),
  loesungsbild: (p) => B.seilwinde({ D: `d = ${fmt(2 * r31(p) - p.ds, 1)}`, ds: `Seil ⌀ ${p.ds}`, l: `l = ${p.l}`, F1: `F_1 = ${fmt(p.F1)} kN`, F2: `F_2 = ${p.F2} N`, r1: `r_1 = ${fmt(r31(p), 1)}` }),
  text: (p) => `Eine Handseilwinde soll die Last ${f(`F_1 = ${fmt(p.F1)} kN`)} halten. An der Kurbel darf die Hand höchstens mit ${f(`F_2 = ${p.F2} N`)} drücken. Masse im Bild in mm. Das Seil ist nicht dünn: Die Seilkraft wirkt in der <b>Mitte des Seils</b>. a) Wie gross darf der Hebelarm r_1 der Last höchstens sein? b) Welchen Durchmesser d darf die Trommel höchstens haben?`,
  asks: (p) => [{ k: 'a) r_1', unit: 'mm', v: r31(p), d: 1 }, { k: 'b) d', unit: 'mm', v: 2 * r31(p) - p.ds, d: 1 }],
  fehler: (p) => {
    const x = r31(p);
    return [
      { ask: 0, v: x * 1000, msg: 'Einheiten: F_1 steht in kN, F_2 in N. Zuerst F_1 in N umrechnen (mal 1000).' },
      { ask: 0, v: (p.F1 * 1000 * p.l) / p.F2, msg: 'Kräfte vertauscht: r_1 = F_2 · l : F_1. Die grosse Kraft hat den kurzen Hebelarm.' },
      { ask: 1, v: 2 * x, msg: 'Das ist der Durchmesser bis zur Seilmitte. Auf jeder Seite liegt noch ein halbes Seil: d = 2 · r_1 − d_Seil.' },
      { ask: 1, v: 2 * x + p.ds, msg: 'Das Seil liegt aussen auf der Trommel. Die Seildicke abziehen, nicht dazuzählen.' },
      { ask: 1, v: 2 * x - 2 * p.ds, msg: 'Pro Seite nur das halbe Seil abziehen, zusammen also einmal die Seildicke.' },
      { ask: 1, v: x - p.ds / 2, msg: 'Das ist der Radius der Trommel. Gesucht ist der Durchmesser.' },
    ];
  },
  tipps: () => ['Drehpunkt ist die Wellenmitte. Last mal ihr Hebelarm = Handkraft mal Kurbellänge.', 'r_1 = F_2 · l : F_1, beide Kräfte in N.', 'r_1 geht bis zur Seilmitte. Der Trommelradius ist um ein halbes Seil kleiner: d = 2 · r_1 − d_Seil.'],
  loesung: (p) => {
    const x = r31(p);
    return [
      `${OHNE}${eq(`${f('F_1')} · ${l('r_1')} = ${f('F_2')} · ${l('l')}`)}, ${eq(l('d = 2 · r_1 − d_Seil'))}`,
      `a) ${eq(`${l('r_1')} = ${f(`${p.F2} N`)} · ${l(`${p.l} mm`)} : ${f(`${fmt(p.F1 * 1000)} N`)} = ${l(`<b>${fmt(x, 1)} mm</b>`)}`)}`,
      `b) ${eq(l(`d = 2 · ${fmt(x, 1)} mm − ${p.ds} mm = <b>${fmt(2 * x - p.ds, 1)} mm</b>`))}`,
      'Wickelt sich das Seil in einer zweiten Lage auf, wird der Hebelarm grösser. Dann braucht die Hand mehr Kraft.',
    ];
  },
});

// ---------- d32: Traglast-Tabelle eines Krans (25/6) ----------
interface P32 { M: number; la: number; lg: number; lb: number; m: number; o: number[][] }
const last = (M: number, x: number) => (M * 1000) / (x * g); // t bei M in MN·m
const D32: Task = task<P32>({
  id: 'd32', karte: 'moment', stufe: 3, familie: 'umgekehrt', title: 'Traglast-Tabelle eines Krans ausfüllen', src: `${AP}25/6 (Buch rechnet mit g = 10)`,
  gen: erst({ M: 2, la: 12, lg: 16, lb: 25, m: 10, o: ord(4) }, () => ({ M: pick([1.2, 1.6, 2, 2.4]), la: pick([8, 10, 12]), lg: pick([14, 16, 18]), lb: pick([24, 25, 28, 30]), m: pick([6, 8, 10]), o: ord(4) })),
  draw: () => B.kran({ l: 'Ausladung l', F: 'F_G = m · g', M: 'M_zul' }),
  text: (p) => `Ein Turmdrehkran hat das zulässige Lastmoment ${m(`M_zul = ${fmt(p.M)} MN·m`)}. In der Kabine hängt die Traglast-Tabelle. Drei Felder sind nicht mehr lesbar.` +
    tab(['Ausladung l', 'grösste Masse m'], [[`${p.la} m`, 'a) ?'], [`${p.lg} m`, `${fmt(last(p.M, p.lg), 1)} t`], [`${p.lb} m`, 'b) ?'], ['c) ?', `${p.m} t`]]) +
    `Rechne die drei Felder aus (${G}). Das Gewicht des Auslegers ist schon berücksichtigt. d) Die Ausladung wird verdoppelt. Was gilt für die Last?`,
  asks: (p) => [
    { k: `a) m bei ${p.la} m`, unit: 't', v: last(p.M, p.la) },
    { k: `b) m bei ${p.lb} m`, unit: 't', v: last(p.M, p.lb) },
    { k: `c) l bei ${p.m} t`, unit: 'm', v: last(p.M, p.m) },
    W('d) Erlaubte Last', p.o[0], 'halb so gross', [
      ['gleich gross', 'Das Moment ist Kraft mal Hebelarm. Mit längerem Arm muss die Kraft kleiner werden.'],
      ['doppelt so gross', 'Dann wäre das Moment viermal so gross. Der Kran würde kippen.'],
      ['viertel so gross', 'M = F · l: l kommt nur einmal vor. Doppelter Arm heisst halbe Kraft.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: (p.M * 1000) / p.la, msg: 'Das ist die Gewichtskraft in kN. Für die Masse noch durch g teilen.' },
    { ask: 1, v: (p.M * 1000) / p.lb, msg: 'Das ist die Gewichtskraft in kN. Für die Masse noch durch g teilen.' },
    { ask: 0, v: last(p.M, p.la) / 1000, msg: '1 MN·m = 1 000 000 N·m = 1000 kN·m. Prüfe die Umrechnung.' },
    { ask: 2, v: (p.M * 1000) / p.m, msg: `${p.m} t ist eine Masse. Zuerst F_G = m · g rechnen.` },
  ],
  tipps: (p) => ['In jeder Zeile gilt das gleiche Moment: M_zul = F_G · l.', `Einheiten: ${fmt(p.M)} MN·m = ${fmt(p.M * 1000)} kN·m. 1 t wiegt 9,81 kN.`, 'a) und b) F_G = M_zul : l, dann m = F_G : g. c) l = M_zul : F_G.'],
  loesung: (p) => {
    const M = fmt(p.M * 1000), z = (x: number) => `${eq(`${f('F_G')} = ${m(`${M} kN·m`)} : ${l(`${x} m`)} = ${f(`${fmt((p.M * 1000) / x, 1)} kN`)}`)}, ${eq(`m = ${f(`${fmt((p.M * 1000) / x, 1)} kN`)} : 9,81 m/s² = <b>${fmt(last(p.M, x), 2)} t</b>`)}`;
    return [
      `${OHNE}${eq(`${f('F_G')} = ${m('M_zul')} : ${l('l')}`)}, ${eq(`m = ${f('F_G')} : g`)}, ${eq(`${l('l')} = ${m('M_zul')} : (m · g)`)}`,
      `a) ${z(p.la)}`, `b) ${z(p.lb)}`,
      `c) ${eq(`${f('F_G')} = ${p.m} t · 9,81 m/s² = ${f(`${fmt(p.m * g, 1)} kN`)}`)}, ${eq(`${l('l')} = ${m(`${M} kN·m`)} : ${f(`${fmt(p.m * g, 1)} kN`)} = ${l(`<b>${fmt(last(p.M, p.m), 2)} m</b>`)}`)}`,
      'd) Doppelte Ausladung, <b>halbe</b> Last. Das Produkt F_G · l bleibt gleich.',
      'Warnung: In einer echten Traglast-Tabelle rundet man immer ab, nie auf.',
    ];
  },
});

// ---------- d33: Wagen anheben, nur Text, Skizze selbst (28/13) ----------
interface P33 { L: number; a: number; m: number; o: number[][] }
const F33 = (p: P33) => (p.m * g * p.a) / (p.L + p.a);
const D33: Task = task<P33>({
  id: 'd33', karte: 'gleichgewicht', stufe: 3, familie: 'rechnen', title: 'Entgleister Wagen: Skizze selbst zeichnen', src: `${AP}28/13 (Buch rechnet mit g = 10)`,
  gen: erst({ L: 12, a: 8, m: 3500, o: ord(4) }, () => { const [L, a] = pick([[12, 8], [14, 9], [15, 9], [16, 10], [10, 6]]); return { L, a, m: pick([2800, 3500, 4200, 5000]), o: ord(4) }; }),
  loesungsbild: (p) => B.wagen(p, { F: `F = ${fmt(F33(p) / 1000, 2)} kN`, FG: `F_G = ${fmt((p.m * g) / 1000, 1)} kN`, lG: `l_1 = ${fmt(p.a / 2)} m`, lF: `l_2 = ${fmt((p.L + p.a) / 2)} m` }),
  text: (p) => `Der leere Anhänger einer Strassenbahn ist entgleist. Er ist ${l(`${p.L} m`)} lang und hat zwei Achsen im Abstand ${l(`${p.a} m`)}. Die Achsen liegen gleich weit von der Mitte. Die Masse ist m = ${p.m} kg, gleichmässig verteilt. Ein Hebebock greift ganz am Ende des Wagens an und hebt ihn dort an.<br><b>Mach zuerst eine Skizze</b> mit Drehpunkt, Kräften und Hebelarmen. (${G}) a) Wo liegt der Drehpunkt? b) Wie lang ist der Hebelarm l_2 der Hubkraft? c) Welche Kraft F braucht der Hebebock?`,
  asks: (p) => [
    W('a) Drehpunkt', p.o[0], 'an der Achse, die weiter weg vom Bock ist', [
      ['an der Achse, die näher beim Bock ist', 'Diese Achse hebt sich vom Boden ab. Sie kann den Wagen nicht mehr stützen.'],
      ['in der Mitte des Wagens beim Schwerpunkt', 'Dort greift F_G an. Am Boden stützt sich der Wagen aber auf einer Achse ab.'],
      ['am anderen Ende des Wagens, ganz aussen', 'Das andere Ende hängt über die Achse hinaus. Es berührt den Boden nicht.'],
    ]),
    { k: 'b) l_2', unit: 'm', v: (p.L + p.a) / 2 },
    { k: 'c) F', unit: 'kN', v: F33(p) / 1000 },
  ],
  fehler: (p) => {
    const FG = (p.m * g) / 1000;
    return [
      { ask: 1, v: p.L, msg: 'Du hast vom anderen Wagenende gemessen. Der Hebelarm beginnt am Drehpunkt, also an der hinteren Achse.' },
      { ask: 1, v: p.a, msg: 'Der Bock steht nicht an der Achse, sondern ganz am Ende. Der Überhang kommt dazu.' },
      { ask: 2, v: FG / 2, msg: 'Halbes Gewicht gilt nur, wenn der Drehpunkt am anderen Wagenende liegt. Hier liegt er an der Achse.' },
      { ask: 2, v: F33(p), msg: 'Das sind N. Gefragt sind kN.' },
      { ask: 2, v: F33(p) / 1000 / g, msg: 'Die Masse ist keine Kraft. Zuerst F_G = m · g.' },
    ];
  },
  tipps: (p) => ['Skizze: Balken als Wagen, zwei Achsen, F_G in der Mitte nach unten, F am Ende nach oben.', `Der Wagen dreht um die weiter entfernte Achse. Bis zur Mitte sind es ${p.a} m : 2.`, 'F · l_2 = F_G · l_1. Der Überhang ist auf jeder Seite (Länge − Achsabstand) : 2.'],
  loesung: (p) => {
    const FG = (p.m * g) / 1000, u = (p.L - p.a) / 2, l2 = (p.L + p.a) / 2;
    return [
      `${OHNE}${eq(`${f('F')} = ${f('F_G')} · ${l('l_1')} : ${l('l_2')}`)}, ${eq(`${f('F_G')} = m · g`)}`,
      'a) Der Drehpunkt D ist die Achse, die <b>weiter weg</b> vom Bock ist. Die andere hebt sich ab.',
      `b) Überhang: ${eq(l(`(${p.L} m − ${p.a} m) : 2 = ${fmt(u)} m`))}. ${eq(l(`l_2 = ${p.a} m + ${fmt(u)} m = <b>${fmt(l2)} m</b>`))}`,
      `Schwerpunkt in der Mitte: ${eq(l(`l_1 = ${p.a} m : 2 = ${fmt(p.a / 2)} m`))}. ${eq(`${f('F_G')} = ${p.m} kg · 9,81 m/s² = ${f(`${fmt(FG, 2)} kN`)}`)}`,
      `c) ${eq(`${f('F')} = ${f(`${fmt(FG, 2)} kN`)} · ${l(`${fmt(p.a / 2)} m`)} : ${l(`${fmt(l2)} m`)} = ${f(`<b>${fmt(F33(p) / 1000, 2)} kN</b>`)}`)}`,
    ];
  },
});

// ---------- d34: Anziehdrehmoment aus dem Tabellenbuch, nur Text ----------
// Tabellenbuch Metall S. 232, Schaftschrauben: M_A in N·m bei µ = 0,08 / 0,12 / 0,16 (Seitenbild geprüft 22.12.2026).
const TB232: { d: string; kl: string; MA: [number, number, number]; l: number[]; lg: number }[] = [
  { d: 'M10', kl: '8.8', MA: [36, 48, 59], l: [250, 300], lg: 50 },
  { d: 'M12', kl: '8.8', MA: [63, 84, 102], l: [350, 400], lg: 60 },
  { d: 'M16', kl: '8.8', MA: [153, 206, 252], l: [600, 700], lg: 80 },
  { d: 'M10', kl: '10.9', MA: [53, 71, 87], l: [300, 400], lg: 45 },
  { d: 'M12', kl: '10.9', MA: [92, 123, 149], l: [400, 500], lg: 70 },
];
const SCHMIER = ['phosphatiert und mit MoS₂ geschmiert', 'phosphatiert und leicht geölt', 'phosphatiert und mit Klebstoff gesichert'];
const MUE = ['0,08', '0,12', '0,16'];
interface P34 { i: number; s: number; l: number; FH: number }
const MA = (p: P34) => TB232[p.i].MA[p.s];
const D34: Task = task<P34>({
  id: 'd34', karte: 'moment', stufe: 2, familie: 'kette', title: 'Schraube richtig anziehen: Wert aus dem Tabellenbuch', src: 'Tabellenbuch S. 232 (Anziehdrehmomente), Rechenweg nach Arbeitsbuch Physik 25/4',
  gen: erst({ i: 1, s: 1, l: 400, FH: 150 }, () => { const i = pick([0, 1, 2, 3, 4]); return { i, s: pick([0, 1, 2]), l: pick(TB232[i].l), FH: pick([120, 150, 180]) }; }),
  loesungsbild: (p) => B.anziehen({ M: `M_A = ${fmt(MA(p))} N·m`, F: `F = ${fmt((MA(p) * 1000) / p.l)} N`, l: `l = ${p.l} mm` }),
  text: (p) => `Du montierst einen Deckel mit Sechskantschrauben <b>${TB232[p.i].d} × ${TB232[p.i].lg} – ${TB232[p.i].kl}</b> (Schaftschrauben). Die Schrauben sind ${SCHMIER[p.s]}. Der Schlüssel hat den Hebelarm ${l(`l = ${p.l} mm`)}, du ziehst rechtwinklig dazu. Eine Angabe brauchst du nicht. <b>Mach eine kleine Skizze.</b> a) Hol das Anziehdrehmoment M_A aus dem Tabellenbuch (Montage hochbeanspruchter Schraubenverbindungen). b) Mit welcher Handkraft F musst du ziehen? c) Du willst nur mit ${f(`${p.FH} N`)} ziehen. Wie lang muss der Schlüssel sein?`,
  asks: (p) => [
    { k: 'a) M_A', unit: 'N·m', v: MA(p), exakt: true },
    { k: 'b) F', unit: 'N', v: (MA(p) * 1000) / p.l },
    { k: 'c) l', unit: 'mm', v: (MA(p) * 1000) / p.FH },
  ],
  fehler: (p) => [
    ...[0, 1, 2].filter((s) => s !== p.s).map((s) => ({ ask: 0, v: TB232[p.i].MA[s], msg: `Das ist die Spalte µ = ${MUE[s]}. Für diese Schmierung gilt µ = ${MUE[p.s]} (Liste über der Tabelle).` })),
    { ask: 1, v: MA(p) / p.l, msg: 'M_A steht in N·m, l in mm. Rechne l in m um (oder M_A in N·mm).' },
    { ask: 1, v: (MA(p) * p.l) / 1000, msg: 'Falsch umgestellt: F = M_A : l.' },
    { ask: 2, v: MA(p) / p.FH, msg: 'Das sind m. Gefragt sind mm.' },
  ],
  tipps: (p) => ['Tabellenbuch, Kapitel Schrauben: «Maximale Vorspannkräfte und Anziehdrehmomente». Zuerst die Reibungszahl µ zur Schmierung suchen.', `Zeile ${TB232[p.i].d}, Festigkeitsklasse ${TB232[p.i].kl}, Schaftschrauben, Spalte µ = ${MUE[p.s]}. Die Schraubenlänge ${TB232[p.i].lg} mm brauchst du nicht.`, 'M_A = F · l, also F = M_A : l und l = M_A : F. l in m einsetzen.'],
  loesung: (p) => {
    const M = MA(p);
    return [
      `${OHNE}${eq(`${f('F')} = ${m('M_A')} : ${l('l')}`)}, ${eq(`${l('l')} = ${m('M_A')} : ${f('F')}`)}`,
      `a) ${SCHMIER[p.s]}: µ = ${MUE[p.s]}. Tabellenbuch, ${TB232[p.i].d}, ${TB232[p.i].kl}: ${eq(m(`M_A = <b>${fmt(M)} N·m</b>`))}`,
      `b) ${eq(`${f('F')} = ${m(`${fmt(M)} N·m`)} : ${l(`${fmt(p.l / 1000, 3)} m`)} = ${f(`<b>${fmt((M * 1000) / p.l)} N</b>`)}`)}`,
      `c) ${eq(`${l('l')} = ${m(`${fmt(M)} N·m`)} : ${f(`${p.FH} N`)} = ${l(`${fmt(M / p.FH, 3)} m = <b>${fmt((M * 1000) / p.FH)} mm</b>`)}`)}`,
      `Nicht gebraucht: die Schraubenlänge ${TB232[p.i].lg} mm.`,
    ];
  },
});

// ---------- d35: Fehler finden, falscher Hebelarm am Mast (25/7) ----------
interface P35 { F1: number; F2: number; h1: number; h2: number; Mz: number; o: number[][] }
const M35 = (p: Omit<P35, 'Mz' | 'o'>) => p.F1 * (p.h1 + p.h2) + p.F2 * p.h2;
const D35: Task = task<P35>({
  id: 'd35', karte: 'moment', stufe: 2, familie: 'fehler', title: 'Fehler finden: Antennenmast im Wind', src: `${AP}25/7 (Fehler finden)`,
  gen: erst({ F1: 20, F2: 75, h1: 1.1, h2: 2, Mz: 190, o: ord(4, 3) }, () => {
    const p = { F1: pick([20, 25, 30, 40]), F2: pick([60, 75, 90]), h1: pick([0.9, 1.1, 1.2]), h2: pick([1.6, 1.8, 2, 2.4]) };
    const richtig = M35(p), falsch = p.F1 * p.h1 + p.F2 * p.h2;
    return { ...p, Mz: Math.round((richtig + falsch) / 20) * 10, o: ord(4, 3) };
  }),
  draw: (p) => B.mast({ h1: `${fmt(p.h1)} m`, h2: `${fmt(p.h2)} m`, F1: `F_1 = ${p.F1} N`, F2: `F_2 = ${p.F2} N`, M: 'M = ?' }),
  loesungsbild: (p) => B.mast({ h1: `${fmt(p.h1)} m`, h2: `l_2 = ${fmt(p.h2)} m`, ges: `l_1 = ${fmt(p.h1 + p.h2)} m`, F1: `F_1 = ${p.F1} N`, F2: `F_2 = ${p.F2} N`, M: `M = ${fmt(M35(p))} N·m` }),
  text: (p) => {
    const a = p.F1 * p.h1, b = p.F2 * p.h2;
    return `Der Wind drückt auf zwei Antennen. Mia rechnet das Moment an der Einspannstelle E:<br>Zeile 1: M_1 = ${p.F1} N · ${fmt(p.h1)} m = ${fmt(a)} N·m<br>Zeile 2: M_2 = ${p.F2} N · ${fmt(p.h2)} m = ${fmt(b)} N·m<br>Zeile 3: M = M_1 + M_2 = ${fmt(a + b)} N·m<br>Der Mast hält ${m(`M_zul = ${p.Mz} N·m`)} aus. Mia sagt: «Passt.» a) Wo ist der Fehler? b) Wie gross ist M richtig? c) Darf man den Mast so bauen?`;
  },
  asks: (p) => [
    W('a) Fehler', p.o[0], 'Zeile 1: Der Hebelarm von F_1 ist zu kurz', [
      ['Zeile 2: Der Hebelarm von F_2 ist zu kurz', `F_2 greift ${fmt(p.h2)} m über E an. Dieser Hebelarm stimmt.`],
      ['Zeile 3: Die Momente muss man abziehen', 'Beide Kräfte drehen den Mast in die gleiche Richtung. Also zusammenzählen.'],
      ['Zeile 1: Die Kraft F_1 ist zu klein gewählt', 'F_1 steht so im Bild. Prüfe, von wo aus der Hebelarm gemessen wird.'],
    ]),
    { k: 'b) M', unit: 'N·m', v: M35(p), tol: 0.01 },
    W('c) Mast', p.o[1], 'Nein, das richtige M ist grösser als M_zul', [
      ['Ja, das richtige M ist kleiner als M_zul', 'Vergleiche nochmals deinen Wert aus b) mit M_zul.'],
      ['Ja, der Wind dreht ja nur eine Antenne', 'Beide Antennen belasten die gleiche Einspannstelle E.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 1, v: p.F1 * p.h1 + p.F2 * p.h2, msg: 'Das ist Mias Wert. F_1 greift ganz oben an. Miss den Hebelarm von E aus.' },
    { ask: 1, v: (p.F1 + p.F2) * (p.h1 + p.h2), msg: 'F_2 greift nicht ganz oben an. Jede Kraft hat ihren eigenen Hebelarm.' },
    { ask: 1, v: Math.abs(p.F2 * p.h2 - p.F1 * (p.h1 + p.h2)), msg: 'Beide Momente drehen gleich herum. Zusammenzählen.' },
  ],
  tipps: () => ['Jeder Hebelarm beginnt am Drehpunkt. Das ist hier die Einspannstelle E.', 'Das obere Mass geht nur von Antenne zu Antenne, nicht bis E.', 'l_1 = beide Masse zusammen. M = F_1 · l_1 + F_2 · l_2.'],
  loesung: (p) => {
    const l1 = p.h1 + p.h2, a = p.F1 * l1, b = p.F2 * p.h2;
    return [
      `${OHNE}${eq(`${m('M')} = ${f('F_1')} · ${l('l_1')} + ${f('F_2')} · ${l('l_2')}`)}`,
      `a) <b>Zeile 1.</b> Der Hebelarm geht von E bis zur oberen Antenne: ${eq(l(`l_1 = ${fmt(p.h1)} m + ${fmt(p.h2)} m = ${fmt(l1)} m`))}`,
      `b) ${eq(`${m('M')} = ${f(`${p.F1} N`)} · ${l(`${fmt(l1)} m`)} + ${f(`${p.F2} N`)} · ${l(`${fmt(p.h2)} m`)} = ${m(`${fmt(a)} N·m + ${fmt(b)} N·m = <b>${fmt(a + b)} N·m</b>`)}`)}`,
      `c) <b>Nein.</b> ${fmt(a + b)} N·m ist mehr als ${p.Mz} N·m. Mit dem falschen Hebelarm sah es sicher aus.`,
    ];
  },
});

// ---------- d36: Schwerpunkt Winkelprofil (30/Bsp. 2, 31/3–4) ----------
interface P36 { b: number; h: number; t: number }
function s36(p: P36) {
  const A1 = p.b * p.t, A2 = (p.h - p.t) * p.t, x1 = p.b / 2, y1 = p.t / 2, x2 = p.t / 2, y2 = p.t + (p.h - p.t) / 2;
  return { A1, A2, x1, y1, x2, y2, xs: (A1 * x1 + A2 * x2) / (A1 + A2), ys: (A1 * y1 + A2 * y2) / (A1 + A2) };
}
const D36: Task = task<P36>({
  id: 'd36', karte: 'schwerpunkt', stufe: 2, familie: 'rechnen', title: 'Schwerpunkt eines Winkelprofils', src: `${AP}30, Beispiel 2 (danach 31/3–4); Formel: Tabellenbuch S. 28`,
  gen: erst({ b: 60, h: 40, t: 10 }, () => { const [b, h, t] = pick([[80, 80, 10], [100, 50, 8], [80, 60, 8], [100, 65, 10], [90, 60, 10], [120, 80, 12]]); return { b, h, t }; }),
  draw: (p) => B.winkel(p),
  loesungsbild: (p) => { const q = s36(p); return B.winkel(p, { s: { x: q.xs, y: q.ys, lx: `x_s = ${fmt(q.xs, 1)} mm`, ly: `y_s = ${fmt(q.ys, 1)} mm` } }); },
  text: () => 'Ein Winkelprofil ist in zwei Rechtecke geteilt (Masse in mm, Rundungen zählen nicht). A_1 liegt unten, A_2 steht darüber. Die Achsen x und y liegen an den Aussenkanten. Berechne a) die Fläche A_2, b) den Abstand x_s und c) den Abstand y_s des Schwerpunkts S. Mach dir zuerst eine kleine Tabelle mit A, x und y für jede Teilfläche.',
  asks: (p) => { const q = s36(p); return [{ k: 'a) A_2', unit: 'mm²', v: q.A2 }, { k: 'b) x_s', unit: 'mm', v: q.xs, d: 1 }, { k: 'c) y_s', unit: 'mm', v: q.ys, d: 1 }]; },
  fehler: (p) => {
    const q = s36(p), yf = (p.h - p.t) / 2;
    return [
      { ask: 0, v: p.h * p.t, msg: 'Die Ecke unten gehört schon zu A_1. A_2 ist nur noch h − t hoch.' },
      { ask: 1, v: (q.x1 + q.x2) / 2, msg: 'Das ist nur der Mittelwert der Abstände. Die grössere Fläche zählt mehr: mit A gewichten.' },
      { ask: 2, v: (q.y1 + q.y2) / 2, msg: 'Das ist nur der Mittelwert der Abstände. Die grössere Fläche zählt mehr: mit A gewichten.' },
      { ask: 2, v: (q.A1 * q.y1 + q.A2 * yf) / (q.A1 + q.A2), msg: `y_2 geht von der x-Achse aus. A_2 beginnt erst bei ${p.t} mm Höhe.` },
      { ask: 1, v: q.ys, msg: 'x_s und y_s vertauscht. x misst waagrecht ab der y-Achse.' },
      { ask: 2, v: q.xs, msg: 'x_s und y_s vertauscht. y misst senkrecht ab der x-Achse.' },
    ];
  },
  tipps: (p) => ['Jede Teilfläche ist ein Rechteck. Ihr Schwerpunkt liegt in der Mitte.', `A_2 ist ${p.h} − ${p.t} = ${p.h - p.t} mm hoch. Ihr Schwerpunkt liegt auf y_2 = ${p.t} + ${p.h - p.t} : 2.`, 'x_s = (A_1 · x_1 + A_2 · x_2) : (A_1 + A_2). Für y_s gleich mit y_1 und y_2.'],
  loesung: (p) => {
    const q = s36(p), z = (k: string, a: number, b: number, e: number) => `${eq(`${r(k)} = (${q.A1} · ${fmt(a)} + ${q.A2} · ${fmt(b)}) mm³ : ${q.A1 + q.A2} mm² = ${r(`<b>${fmt(e, 1)} mm</b>`)}`)}`;
    return [
      `${OHNE}${eq(`${r('x_s')} = (A_1 · x_1 + A_2 · x_2) : (A_1 + A_2)`)}, ${eq(`${r('y_s')} = (A_1 · y_1 + A_2 · y_2) : (A_1 + A_2)`)}`,
      tab(['Teil', 'A in mm²', 'x in mm', 'y in mm'], [['A_1', String(q.A1), fmt(q.x1), fmt(q.y1)], ['A_2', String(q.A2), fmt(q.x2), fmt(q.y2)]]),
      `a) ${eq(`A_2 = ${p.h - p.t} mm · ${p.t} mm = <b>${q.A2} mm²</b>`)}`,
      `b) ${z('x_s', q.x1, q.x2, q.xs)}`, `c) ${z('y_s', q.y1, q.y2, q.ys)}`,
      'Das ist das Hebelgesetz mit Flächen statt Kräften: Fläche mal Abstand. Der Schwerpunkt darf auch neben dem Material liegen.',
    ];
  },
});

// ---------- d37: Schwerpunkt Blech mit Ausschnitten (31/6, 31/p1) ----------
interface P37 extends B.Blech { v: number; o: number[][] }
function s37(p: B.Blech) {
  const A1 = p.L * p.b, A2 = p.ln * p.bn, A3 = (Math.PI * p.d ** 2) / 4, x1 = p.L / 2, x2 = p.xn + p.ln / 2;
  const A = A1 - A2 - A3;
  return { A1, A2, A3, x1, x2, A, xs: (A1 * x1 - A2 * x2 - A3 * p.xd) / A };
}
/** Was wird geändert, wohin wandert S (0 links, 1 rechts), Grund. */
const AENDERN: [string, number, string][] = [
  ['Die Bohrung wird grösser gebohrt', 0, 'Rechts fehlt mehr Material, also wird die linke Seite schwerer.'],
  ['Die Bohrung wird wieder zugeschweisst', 1, 'Rechts kommt Material dazu, also wird die rechte Seite schwerer.'],
  ['Der Durchbruch wird höher ausgefräst', 1, 'Links fehlt mehr Material, also wird die rechte Seite schwerer.'],
];
const RICHTUNG = ['nach links', 'nach rechts', 'nach oben', 'gar nicht'];
const D37: Task = task<P37>({
  id: 'd37', karte: 'schwerpunkt', stufe: 3, familie: 'waswaere', title: 'Schwerpunkt: Blech mit Durchbruch und Bohrung', src: `${AP}31/6 und 31/p1; Formel: Tabellenbuch S. 28`,
  gen: erst({ L: 120, b: 25, xn: 20, ln: 40, bn: 10, xd: 95, d: 15, v: 0, o: ord(4) }, () => {
    const [L, b, xn, ln, bn, xd, d] = pick([[120, 30, 15, 40, 12, 95, 20], [150, 40, 20, 50, 15, 120, 25], [160, 40, 25, 45, 20, 125, 24], [140, 35, 20, 40, 15, 110, 20], [120, 25, 20, 40, 10, 95, 15]]);
    return { L, b, xn, ln, bn, xd, d, v: pick([0, 1, 2]), o: ord(4) };
  }),
  draw: (p) => B.blech(p),
  loesungsbild: (p) => B.blech(p, { xs: s37(p).xs, lab: `x_s = ${fmt(s37(p).xs, 1)}` }),
  text: (p) => `Ein Blechstreifen soll waagrecht an einem Seil hängen. Darum brauchst du den Schwerpunkt (Masse in mm). Durchbruch und Bohrung liegen auf der Mittellinie. Berechne a) die Restfläche A und b) den Abstand x_s des Schwerpunkts vom linken Rand. c) ${AENDERN[p.v][0]}. Wohin wandert der Schwerpunkt? Überlege, ohne zu rechnen.`,
  asks: (p) => {
    const q = s37(p), [, a, grund] = AENDERN[p.v], o = p.o[0];
    const why = (i: number) => (i === a ? undefined : i < 2 ? `Falsche Seite. ${grund}` : i === 2 ? 'Alles liegt auf der waagrechten Mittellinie. Die Höhe von S ändert sich nicht.' : `S bleibt nur, wenn sich genau bei S etwas ändert. ${grund}`);
    const wahl: ChoiceAsk = { kind: 'choice', k: 'c) S wandert', opts: o.map((i) => RICHTUNG[i]), a: o.indexOf(a), why: o.map(why) };
    return [{ k: 'a) A', unit: 'mm²', v: q.A }, { k: 'b) x_s', unit: 'mm', v: q.xs, d: 1, tol: 0.004 }, wahl];
  },
  fehler: (p) => {
    const q = s37(p);
    return [
      { ask: 0, v: q.A1, msg: 'Das ist das volle Rechteck. Durchbruch und Bohrung abziehen.' },
      { ask: 0, v: q.A1 - q.A2 - Math.PI * p.d ** 2, msg: 'Kreisfläche mit dem Durchmesser: A = π · d² : 4.' },
      { ask: 1, v: (q.A1 * q.x1 + q.A2 * q.x2 + q.A3 * p.xd) / (q.A1 + q.A2 + q.A3), msg: 'Ausschnitte sind Löcher. Man zieht sie ab, oben und unten im Bruch.' },
      { ask: 1, v: (q.A1 * q.x1 - q.A2 * q.x2 - q.A3 * p.xd) / q.A1, msg: 'Unten im Bruch steht die Restfläche, nicht die volle Fläche.' },
      { ask: 1, v: (q.A1 * q.x1 - q.A2 * p.xn - q.A3 * p.xd) / q.A, msg: `x_2 geht bis zur Mitte des Durchbruchs: ${p.xn} + ${p.ln} : 2.` },
    ];
  },
  tipps: (p) => ['Rechne mit dem vollen Rechteck A_1. Durchbruch A_2 und Bohrung A_3 zählen negativ.', `Abstände vom linken Rand: x_1 = ${p.L} : 2, x_2 = ${p.xn} + ${p.ln} : 2, x_3 = ${p.xd}.`, 'x_s = (A_1 · x_1 − A_2 · x_2 − A_3 · x_3) : (A_1 − A_2 − A_3). Runde erst am Schluss.'],
  loesung: (p) => {
    const q = s37(p), [, a, grund] = AENDERN[p.v];
    return [
      `${OHNE}${eq(`${r('x_s')} = (A_1 · x_1 − A_2 · x_2 − A_3 · x_3) : (A_1 − A_2 − A_3)`)}`,
      tab(['Teil', 'A in mm²', 'x in mm'], [['A_1 Rechteck', fmt(q.A1), fmt(q.x1)], ['A_2 Durchbruch', `−${fmt(q.A2)}`, fmt(q.x2)], ['A_3 Bohrung', `−${fmt(q.A3, 1)}`, fmt(p.xd)]]),
      `a) ${eq(`A = ${fmt(q.A1)} mm² − ${fmt(q.A2)} mm² − ${fmt(q.A3, 1)} mm² = <b>${fmt(q.A, 1)} mm²</b>`)}`,
      `b) ${eq(`${r('x_s')} = (${fmt(q.A1)} · ${fmt(q.x1)} − ${fmt(q.A2)} · ${fmt(q.x2)} − ${fmt(q.A3, 1)} · ${fmt(p.xd)}) mm³ : ${fmt(q.A, 1)} mm² = ${r(`<b>${fmt(q.xs, 1)} mm</b>`)}`)}`,
      `c) <b>${RICHTUNG[a]}</b>. ${grund} Der Schwerpunkt wandert immer zur schwereren Seite.`,
    ];
  },
});

// ---------- d38: Gleichgewichtsarten und Standfestigkeit (31/5, 31/p2) ----------
interface P38 { r: B.Lage[]; o: number[][] }
const LAGEN: B.Lage[] = ['stabil', 'labil', 'indifferent'];
const WARUM: Record<B.Lage, string> = {
  stabil: 'Mulde: Beim Anstossen steigt der Schwerpunkt. Die Kugel rollt zurück: stabil.',
  labil: 'Kuppe: Beim Anstossen sinkt der Schwerpunkt. Die Kugel rollt weg: labil.',
  indifferent: 'Ebene: Der Schwerpunkt bleibt gleich hoch. Die Kugel bleibt am neuen Ort liegen: indifferent.',
};
const D38: Task = task<P38>({
  id: 'd38', karte: 'schwerpunkt', stufe: 1, familie: 'begruenden', title: 'Gleichgewicht: stabil, labil oder indifferent?', src: `${AP}31 (Bild 31/5) und 31/p2`,
  gen: () => ({ r: mischen(LAGEN), o: ord(3, 4) }),
  draw: (p) => B.kugeln(p.r),
  loesungsbild: (p) => B.kugeln(p.r, true),
  text: () => 'Eine Kugel liegt an drei verschiedenen Orten ruhig. Du stösst sie leicht an. a) In welchem Bild ist das Gleichgewicht stabil? b) Was macht der Schwerpunkt bei labilem Gleichgewicht, wenn man anstösst? c) Eine Ständerbohrmaschine soll weniger leicht kippen. Was hilft?',
  asks: (p) => [
    { kind: 'choice', k: 'a) Stabil', opts: ['Bild 1', 'Bild 2', 'Bild 3'], a: p.r.indexOf('stabil'), why: p.r.map((x) => (x === 'stabil' ? undefined : WARUM[x])) },
    W('b) Bei labilem Gleichgewicht', p.o[0], 'sinkt der Schwerpunkt', [
      ['steigt der Schwerpunkt', 'Dann rollt der Körper zurück. Das ist stabiles Gleichgewicht.'],
      ['bleibt er gleich hoch', 'Dann bleibt der Körper am neuen Ort. Das ist indifferentes Gleichgewicht.'],
    ]),
    W('c) Es hilft', p.o[1], 'ein breiterer Fuss und ein tieferer Schwerpunkt', [
      ['ein breiterer Fuss und ein höherer Schwerpunkt', 'Der breite Fuss hilft, der hohe Schwerpunkt nicht: Er kippt schneller über die Kante.'],
      ['ein schmalerer Fuss und ein tieferer Schwerpunkt', 'Der tiefe Schwerpunkt hilft. Bei schmalem Fuss liegt die Kippkante aber zu nahe.'],
      ['ein schmalerer Fuss und ein höherer Schwerpunkt', 'Beides macht die Maschine kippeliger.'],
    ]),
  ],
  tipps: () => ['Stell dir vor, du stösst die Kugel an. Rollt sie zurück, weg oder bleibt sie liegen?', 'Jeder Körper will, dass sein Schwerpunkt möglichst tief liegt.', 'Ein Körper kippt, wenn sein Schwerpunkt über die Kante der Standfläche hinaus kommt.'],
  loesung: (p) => [
    ...p.r.map((x, i) => `Bild ${i + 1}: ${WARUM[x]}`),
    'b) Labil heisst: Der Schwerpunkt <b>sinkt</b> beim Anstossen. Der Körper kommt nicht mehr zurück.',
    'c) <b>Breiter Fuss, tiefer Schwerpunkt.</b> Dann bleibt der Schwerpunkt lange über der Standfläche. Auch eine grössere Masse macht standfester.',
  ],
});

export const ABWECHSLUNG: Task[] = sauber([D31, D32, D33, D34, D35, D36, D37, D38]);
