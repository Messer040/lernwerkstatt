// Abwechslung Runde 2 (22.12.2026): Text mit eigener Skizze, Messreihe, Feder aus dem Tabellenbuch, Fehler finden, Gesetz in der Tabelle suchen.
// Tabellenbuch Metall S. 256, Zylindrische Schrauben-Druckfedern aus unlegiertem Federstahldraht: L_0, s_n, R, F_n.
import { task, type Task } from '../../../core/types';
import { eq, f, l } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../hilfe';
import * as A from './bilder-abwechslung';

const EIGEN = 'eigene Aufgabe', g = 9.81;
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- fe29: acht Federn, Reihe und parallel gemischt, nur Text ----------
type P29 = { m: number; R: number };
const FE29: Task = task<P29>({
  id: 'fe29', karte: 'kombi', stufe: 3, familie: 'kette', title: 'Siebrahmen auf acht Federn', src: EIGEN,
  gen: erst<P29>({ m: 40, R: 20 }, () => { for (;;) { const p = { m: rng(20, 90, 5), R: rng(8, 40, 2) }, s = (p.m * g) / (2 * p.R); if (s > 5 && s < 25) return p; } }),
  text: (p) => `Ein rechteckiger Siebrahmen mit ${p.m} kg liegt waagrecht. In jeder der vier Ecken stehen zwei gleiche Druckfedern <b>übereinander</b>, dazwischen liegt eine leichte Scheibe. Alle acht Federn haben die Federrate R = ${p.R} N/mm. Die Last verteilt sich gleichmässig auf die Ecken. g = 9,81 m/s².<br>Mach zuerst eine Skizze von vorne. Überlege: Was ist in Reihe, was ist parallel? a) Federrate einer Ecke? b) Federrate des ganzen Rahmens? c) Um wie viele mm senkt sich der Rahmen durch sein Gewicht? d) Welche Kraft trägt eine einzelne Feder? e) Jetzt stellst du alle acht Federn einzeln <b>nebeneinander</b>. Wievielmal kleiner wird die Senkung?`,
  asks: (p) => [
    { k: 'a) R einer Ecke', unit: 'N/mm', v: p.R / 2 }, { k: 'b) R_ges', unit: 'N/mm', v: 2 * p.R }, { k: 'c) s', unit: 'mm', v: (p.m * g) / (2 * p.R) },
    { k: 'd) F je Feder', unit: 'N', v: (p.m * g) / 4 }, { k: 'e) Faktor', unit: '', v: 4, exakt: true },
  ],
  fehler: (p) => [
    { ask: 0, v: 2 * p.R, msg: 'Übereinander heisst in Reihe. Die Wege addieren sich, das Paar wird weicher.' },
    { ask: 1, v: 8 * p.R, msg: 'So wäre es, wenn alle acht Federn nebeneinander stehen.' },
    { ask: 2, v: (p.m * g) / (8 * p.R), msg: 'Du hast mit acht parallelen Federn gerechnet. Je zwei stehen aber in Reihe.' },
    { ask: 2, v: p.m / (2 * p.R), msg: 'kg ist keine Kraft. Zuerst F_G = m · g rechnen.' },
    { ask: 3, v: (p.m * g) / 8, msg: 'In einer Reihe geht die gleiche Kraft durch beide Federn. Teile nur durch die vier Ecken.' },
    { ask: 4, v: 8, msg: 'Vergleiche die ganzen Federraten: 8 · R gegen 2 · R.' },
  ],
  tipps: () => [
    'Reihe (übereinander): gleiche Kraft, Wege addieren. Parallel (nebeneinander): gleicher Weg, Kräfte addieren.',
    'Zwei gleiche Federn in Reihe haben die halbe Federrate. Dann stehen vier solche Ecken parallel.',
    's = F_G : R_ges. Jede Ecke trägt einen Viertel von F_G, und diese Kraft geht durch beide Federn der Ecke.',
  ],
  loesung: (p) => {
    const F = p.m * g;
    return [
      `Formel ohne Zahlen: ${eq('R_Ecke = R : 2')}, ${eq('R_ges = 4 · R_Ecke')}, ${eq(l('s') + ' = ' + f('F_G') + ' : R_ges')}`,
      `a) Zwei gleiche in Reihe: ${eq(`${p.R} N/mm : 2 = <b>${fmt(p.R / 2, 1)} N/mm</b>`)}`, `b) Vier Ecken parallel: ${eq(`4 · ${fmt(p.R / 2, 1)} N/mm = <b>${2 * p.R} N/mm</b>`)}`,
      `c) ${eq(f(`F_G = ${p.m} kg · 9,81 m/s² = ${fmt(F, 1)} N`))}, ${eq(l('s') + ` = ${fmt(F, 1)} N : ${2 * p.R} N/mm = ` + l(`<b>${fmt(F / (2 * p.R), 1)} mm</b>`))}`,
      `d) ${eq(`${fmt(F, 1)} N : 4 = ` + f(`<b>${fmt(F / 4, 1)} N</b>`))}. Oben und unten in der Ecke gleich viel.`,
      `e) Alle parallel: 8 · R. Vorher: 2 · R. Der Rahmen senkt sich <b>4-mal weniger</b>.`,
    ];
  },
  loesungsbild: (p) => A.siebrahmen({ FG: 'F_G', FE: 'F_G : 4', R: `R = ${p.R}` }),
});

// ---------- fe30: Messreihe einer Fahrwerkfeder ----------
type P30 = { R: number; n: number; r2: number; r3: number; o: number[][] };
/** Kräfte bei s = 0, 5 … 25 mm: gerade bis n Schritte, dann steiler. */
const reihe30 = (p: P30) => { const F = [0]; for (let i = 1; i <= 5; i++) F.push(F[i - 1] + 5 * (i <= p.n ? p.R : i === 5 ? p.r3 : p.r2)); return F; };
const FE30: Task = task<P30>({
  id: 'fe30', karte: 'kenn', stufe: 2, familie: 'bild', title: 'Federprüfung: Messwerte auswerten', src: EIGEN,
  gen: erst<P30>({ R: 8, n: 3, r2: 12, r3: 18, o: ord(3) }, () => { const R = pick([4, 6, 8, 10, 12, 20]); return { R, n: pick([2, 3]), r2: R * 1.5, r3: R * pick([2, 2.5]), o: ord(3) }; }),
  text: (p) => `Eine Druckfeder wird auf der Federprüfwaage zusammengedrückt. Das Protokoll:${tab(['s in mm', ...[0, 5, 10, 15, 20, 25].map(String)], [['F in N', ...reihe30(p).map((x) => fmt(x, 0))]])}Skizziere zuerst die Kennlinie. a) Wie gross ist die Federrate R am Anfang? b) Bis zu welchem Messpunkt ist die Kennlinie gerade? c) Wie gross ist R im letzten Abschnitt (20 bis 25 mm)? d) Wie heisst diese Kennlinie im Ganzen? e) Ein Kollege rechnet überall mit R vom Anfang. Um wie viele N ist sein Wert bei 25 mm zu klein?`,
  asks: (p) => {
    const F = reihe30(p);
    return [
      { k: 'a) R am Anfang', unit: 'N/mm', v: p.R }, { k: 'b) gerade bis s', unit: 'mm', v: 5 * p.n, exakt: true }, { k: 'c) R am Schluss', unit: 'N/mm', v: p.r3 },
      W('d) Kennlinie', p.o[0], 'progressiv', [
        ['degressiv', 'Degressiv heisst: Sie wird immer flacher. Hier braucht es pro mm immer mehr Kraft.'],
        ['linear', 'Linear wäre sie nur, wenn die Kraft bei jedem Schritt gleich viel zunimmt.'],
      ]),
      { k: 'e) Differenz', unit: 'N', v: F[5] - 25 * p.R },
    ];
  },
  fehler: (p) => {
    const F = reihe30(p);
    return [
      { ask: 1, v: 25, msg: 'Vergleiche die Zunahme von Schritt zu Schritt. Sie bleibt nicht gleich.' },
      { ask: 1, v: 5 * (p.n + 1), msg: 'Dort ist die Zunahme schon grösser als am Anfang.' },
      { ask: 2, v: F[5] / 25, msg: 'Das ist der Durchschnitt über den ganzen Weg. Nimm nur den letzten Abschnitt: ΔF : Δs.' },
      { ask: 2, v: F[5] / 5, msg: 'Nimm die Zunahme ΔF von 20 bis 25 mm, nicht die ganze Kraft.' },
    ];
  },
  tipps: () => ['Schreib unter die Tabelle, um wie viel F bei jedem Schritt zunimmt.', 'R = ΔF : Δs. Jeder Schritt ist 5 mm lang.', 'e) Der Kollege rechnet F = R · 25 mm. Vergleiche mit dem Messwert.'],
  loesung: (p) => {
    const F = reihe30(p);
    return [
      `Formel ohne Zahlen: ${eq('R = ' + f('ΔF') + ' : ' + l('Δs'))}`,
      `a) ${eq(`R = ${fmt(F[1], 0)} N : 5 mm = <b>${p.R} N/mm</b>`)}`,
      `b) Zunahme pro Schritt: ${[1, 2, 3, 4, 5].map((i) => fmt(F[i] - F[i - 1], 0)).join(', ')} N. Gleich bleibt sie bis <b>s = ${5 * p.n} mm</b>.`,
      `c) ${eq(`R = (${fmt(F[5], 0)} − ${fmt(F[4], 0)}) N : 5 mm = <b>${fmt(p.r3, 1)} N/mm</b>`)}`, 'd) Die Linie wird steiler: <b>progressiv</b>. Zum Beispiel legen sich eng gewickelte Windungen aneinander und federn nicht mehr mit.',
      `e) Kollege: ${p.R} N/mm · 25 mm = ${25 * p.R} N. Gemessen: ${fmt(F[5], 0)} N. Differenz <b>${fmt(F[5] - 25 * p.R, 0)} N</b>.`,
    ];
  },
  loesungsbild: (p) => A.messKennlinie(reihe30(p).map((F, i) => [5 * i, F]), p.R),
});

// ---------- fe31: Druckfeder aus dem Tabellenbuch ----------
/** d, D_e, i_f, L_0, s_n, R, F_n (TB S. 256, unlegierter Federstahldraht) und eine passende Einbaulänge L_1. */
export const TB_FEDER: [number, number, number, number, number, number, number, number][] = [
  [2, 20.5, 5.5, 41, 23.5, 4.7, 109.9, 29], [2.5, 18.5, 5.5, 41, 20, 17.7, 353.8, 30], [2, 25, 3.5, 40.5, 27.4, 3.8, 105.9, 25], [3.2, 28.2, 5.5, 50.8, 23.4, 12.4, 291.2, 35],
  [2, 20.5, 8.5, 62, 37.1, 3, 112.4, 40], [2.5, 18.5, 8.5, 61, 31.3, 11.4, 358, 42], [3.2, 28.2, 8.5, 94.5, 55.7, 8, 447.9, 60],
];
const FE31: Task = task<{ i: number }>({
  id: 'fe31', karte: 'laenge', stufe: 2, familie: 'kette', title: 'Druckfeder im Tabellenbuch holen und prüfen', src: 'Tabellenbuch, Zylindrische Schrauben-Druckfedern',
  gen: erst({ i: 0 }, () => ({ i: rng(0, TB_FEDER.length - 1, 1) })),
  text: (p) => { const [d, De, i, , , , , L1] = TB_FEDER[p.i]; return `Ein Auswerfer braucht eine Druckfeder aus unlegiertem Federstahldraht: d = ${fmt(d, 1)} mm, D_e = ${fmt(De, 1)} mm, i_f = ${fmt(i, 1)} federnde Windungen. Eingebaut ist sie L₁ = ${L1} mm lang. Die übrigen Werte stehen im Tabellenbuch, Tabelle «Zylindrische Schrauben-Druckfedern». a) Länge L₀ der unbelasteten Feder? b) Federrate R? c) grösster zulässiger Federweg s_n? d) Mit welcher Kraft F₁ drückt die eingebaute Feder? e) Wie viele mm darf der Auswerfer die Feder aus der Einbaulage noch weiter zusammendrücken? f) Innen läuft ein Bolzen. Wie gross ist der Innendurchmesser D_i der Feder?`; },
  asks: (p) => {
    const [d, De, , L0, sn, R, , L1] = TB_FEDER[p.i];
    return [
      { k: 'a) L₀', unit: 'mm', v: L0, exakt: true, d: 1 }, { k: 'b) R', unit: 'N/mm', v: R, exakt: true, d: 1 }, { k: 'c) s_n', unit: 'mm', v: sn, exakt: true, d: 1 },
      { k: 'd) F₁', unit: 'N', v: R * (L0 - L1) }, { k: 'e) Restweg', unit: 'mm', v: +(sn - (L0 - L1)).toFixed(1), d: 1 }, { k: 'f) D_i', unit: 'mm', v: +(De - 2 * d).toFixed(1), exakt: true, d: 1 },
    ];
  },
  fehler: (p) => {
    const [d, De, , L0, sn, R, , L1] = TB_FEDER[p.i];
    return [
      { ask: 3, v: R * L1, msg: 'R gehört zum Federweg, nicht zur Länge. s₁ = L₀ − L₁.' },
      { ask: 4, v: sn, msg: 'Ein Teil des Wegs ist im Einbau schon verbraucht. Zieh s₁ ab.' },
      { ask: 4, v: L1 - sn, msg: 'Vergleiche Weg mit Weg: s_n minus s₁.' },
      { ask: 5, v: De - d, msg: 'Das ist der mittlere Windungsdurchmesser D_m. Für innen den Draht auf beiden Seiten abziehen.' },
    ];
  },
  tipps: () => ['Suche zuerst d, dann D_e, dann die Spaltengruppe mit deinem i_f. Achtung: Weiter unten steht noch nichtrostender Draht.', 'Federweg im Einbau: s₁ = L₀ − L₁. Dann F₁ = R · s₁.', 'Restweg = s_n − s₁. Innendurchmesser = D_e − 2 · d.'],
  loesung: (p) => {
    const [d, De, i, L0, sn, R, Fn, L1] = TB_FEDER[p.i], s1 = L0 - L1;
    return [
      `Formel ohne Zahlen: ${eq(l('s_1') + ' = L_0 − L_1')}, ${eq(f('F_1') + ' = R · ' + l('s_1'))}, ${eq('D_i = D_e − 2 · d')}`,
      `a) bis c) Tabellenbuch, Zeile d = ${fmt(d, 1)}, D_e = ${fmt(De, 1)}, Gruppe i_f = ${fmt(i, 1)}: <b>L₀ = ${fmt(L0, 1)} mm</b>, <b>R = ${fmt(R, 1)} N/mm</b>, <b>s_n = ${fmt(sn, 1)} mm</b>, F_n = ${fmt(Fn, 1)} N.`,
      `d) ${eq(l('s_1') + ` = ${fmt(L0, 1)} − ${L1} = ${fmt(s1, 1)} mm`)}, ${eq(f('F_1') + ` = ${fmt(R, 1)} N/mm · ${fmt(s1, 1)} mm = ` + f(`<b>${fmt(R * s1, 1)} N</b>`))}`,
      `e) ${eq(`${fmt(sn, 1)} mm − ${fmt(s1, 1)} mm = ` + l(`<b>${fmt(sn - s1, 1)} mm</b>`))}. Weiter darf man nicht drücken, sonst wird die Kraft F_n überschritten.`,
      `f) ${eq(`D_i = ${fmt(De, 1)} mm − 2 · ${fmt(d, 1)} mm = <b>${fmt(De - 2 * d, 1)} mm</b>`)}. Der Bolzen muss dünner sein.`,
    ];
  },
  loesungsbild: (p) => { const [, , , L0, sn, R, , L1] = TB_FEDER[p.i]; return A.arbeitslinie({ R, s1: L0 - L1, sn }); },
});

// ---------- fe32: Länge statt Weg, Fehler finden ----------
type P32 = { L0: number; R: number; s: number; k: number };
const FE32: Task = task<P32>({
  id: 'fe32', karte: 'kenn', stufe: 1, familie: 'fehler', title: 'Falsche Federrate: Wo steckt der Fehler?', src: EIGEN,
  gen: erst<P32>({ L0: 60, R: 3, s: 15, k: 2 }, () => ({ L0: rng(50, 100, 10), R: pick([1.5, 2, 2.5, 3, 4]), s: pick([12, 14, 16, 18, 20]), k: pick([1.5, 2]) })),
  text: (p) => `Eine Zugfeder ohne innere Vorspannung ist unbelastet ${p.L0} mm lang. Mit ${fmt(p.R * p.s, 1)} N ist sie ${p.L0 + p.s} mm lang. Ein Lernender rechnet: «R = ${fmt(p.R * p.s, 1)} N : ${p.L0 + p.s} mm = ${fmt((p.R * p.s) / (p.L0 + p.s), 2)} N/mm.» Mach zuerst eine Skizze mit beiden Zuständen und schreib alle Masse an. a) Mit welchem Weg muss er rechnen? b) Wie gross ist R wirklich? c) Wie lang ist die Feder bei ${fmt(p.R * p.s * p.k, 1)} N? d) Welche Kraft braucht es, damit sie doppelt so lang ist wie unbelastet?`,
  asks: (p) => [
    { k: 'a) s', unit: 'mm', v: p.s, exakt: true }, { k: 'b) R', unit: 'N/mm', v: p.R }, { k: 'c) L', unit: 'mm', v: p.L0 + p.s * p.k, exakt: true }, { k: 'd) F', unit: 'N', v: p.R * p.L0 },
  ],
  fehler: (p) => [
    { ask: 0, v: p.L0 + p.s, msg: 'Das ist die Länge der gespannten Feder. Gefragt ist, um wie viel sie länger wurde.' },
    { ask: 2, v: p.s * p.k, msg: 'Das ist nur der Weg. Die Feder ist unbelastet schon L₀ lang.' },
    { ask: 2, v: (p.L0 + p.s) * p.k, msg: 'Nur der Weg wächst mit der Kraft, nicht die ganze Länge.' },
    { ask: 3, v: p.R * 2 * p.L0, msg: 'Doppelt so lang heisst: Der Weg ist einmal L₀, nicht zweimal.' },
  ],
  tipps: () => ['Was ist bei F = 0 schon da? Das gehört nicht zum Weg.', 'Weg s = L − L₀. Dann R = F : s.', 'c) Neuer Weg s = F : R, dann L₀ dazuzählen.'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('R = ' + f('F') + ' : ' + l('s'))} mit ${eq(l('s') + ' = L − L_0')}`,
    `a) ${eq(l('s') + ` = ${p.L0 + p.s} − ${p.L0} = ` + l(`<b>${p.s} mm</b>`))}. Der Fehler: Er hat die Länge statt den Weg genommen.`, `b) ${eq(`R = ${fmt(p.R * p.s, 1)} N : ${p.s} mm = <b>${fmt(p.R, 1)} N/mm</b>`)}`,
    `c) ${eq(l('s') + ` = ${fmt(p.R * p.s * p.k, 1)} N : ${fmt(p.R, 1)} N/mm = ${fmt(p.s * p.k, 1)} mm`)}, also ${eq(`L = ${p.L0} + ${fmt(p.s * p.k, 1)} = ` + l(`<b>${fmt(p.L0 + p.s * p.k, 1)} mm</b>`))}`,
    `d) Doppelt so lang: ${eq(l(`s = L_0 = ${p.L0} mm`))}, ${eq(f('F') + ` = ${fmt(p.R, 1)} N/mm · ${p.L0} mm = ` + f(`<b>${fmt(p.R * p.L0, 0)} N</b>`))}. In der Praxis vorher prüfen, ob die Feder das aushält.`,
  ],
  loesungsbild: (p) => A.zugWeg({ L0: `L₀ = ${p.L0}`, L: `L = ${p.L0 + p.s}`, s: `s = ${p.s}`, F: 'F', v: (p.L0 + 2.2 * p.s) / p.L0 }),
});

// ---------- fe33: Gesetz in der Tabelle finden: Windungszahl und Federrate ----------
/** d, D_e, R bei i_f = 3,5 / 5,5 / 8,5 (TB S. 256). */
export const TB_WIND: [number, number, [number, number, number]][] = [
  [4, 36, [22.7, 14.5, 9.4]], [2.5, 18.5, [27.8, 17.7, 11.4]], [1.6, 14.1, [9.8, 6.2, 4]], [4, 29, [47.7, 30.4, 19.6]], [3.2, 28.2, [19.5, 12.4, 8]], [2.5, 15, [58.2, 37.1, 24]],
];
const IF = [3.5, 5.5, 8.5];
type P33 = { i: number; o: number[][] };
const FE33: Task = task<P33>({
  id: 'fe33', karte: 'kombi', stufe: 3, familie: 'schaetzen', title: 'Halbe Feder: Was passiert mit der Federrate?', src: 'Tabellenbuch, Zylindrische Schrauben-Druckfedern',
  gen: erst<P33>({ i: 0, o: ord(3) }, () => ({ i: rng(0, TB_WIND.length - 1, 1), o: ord(3) })),
  text: (p) => { const [d, De, R] = TB_WIND[p.i]; return `Drei Druckfedern aus dem Tabellenbuch haben gleichen Draht (d = ${fmt(d, 1)} mm) und gleichen Aussendurchmesser (D_e = ${fmt(De, 1)} mm). Nur die Anzahl der federnden Windungen i_f ist verschieden.${tab(['i_f', ...IF.map((x) => fmt(x, 1))], [['R in N/mm', ...R.map((x) => fmt(x, 1))]])}Multipliziere in jeder Spalte R mit i_f. a) Wie gross ist das Produkt ungefähr? b) Welche Federrate erwartest du bei i_f = 17? c) Welche bei i_f = 4,25 (die Feder mit 8,5 Windungen halbiert)? d) Warum ist eine Feder mit doppelt so vielen Windungen halb so hart?`; },
  asks: (p) => {
    const R = TB_WIND[p.i][2], K = (R[0] * 3.5 + R[1] * 5.5 + R[2] * 8.5) / 3;
    return [
      { k: 'a) R · i_f', unit: 'N/mm', v: K, tol: 0.02 }, { k: 'b) R bei 17', unit: 'N/mm', v: K / 17, tol: 0.03 }, { k: 'c) R bei 4,25', unit: 'N/mm', v: K / 4.25, tol: 0.03 },
      W('d) Grund', p.o[0], 'Es ist wie zwei gleiche Federn in Reihe.', [
        ['Es ist wie zwei gleiche Federn parallel.', 'Parallel stünden sie nebeneinander und wären zusammen doppelt so hart.'],
        ['Es ist wie eine Feder mit dickerem Draht.', 'Der Draht ist in allen Spalten gleich dick. Dickerer Draht macht die Feder härter.'],
      ]),
    ];
  },
  fehler: (p) => {
    const R = TB_WIND[p.i][2];
    return [
      { ask: 1, v: 2 * R[2], msg: 'Mehr Windungen machen die Feder weicher. R wird kleiner.' },
      { ask: 2, v: R[2] / 2, msg: 'Weniger Windungen machen die Feder härter. R wird grösser.' },
    ];
  },
  tipps: () => ['Bleibt das Produkt fast gleich, dann gilt: doppelt so viele Windungen, halbe Federrate.', 'R = Produkt : i_f.', 'Denk dir die lange Feder in der Mitte geteilt. Wie stehen die zwei Hälften zueinander?'],
  loesung: (p) => {
    const R = TB_WIND[p.i][2], K = (R[0] * 3.5 + R[1] * 5.5 + R[2] * 8.5) / 3;
    return [
      `Formel ohne Zahlen: ${eq('R · i_f = konstant')} (gleicher Draht, gleicher Durchmesser)`,
      `a) ${IF.map((x, k) => `${fmt(R[k], 1)} · ${fmt(x, 1)} = ${fmt(R[k] * x, 1)}`).join('; ')}. Ungefähr <b>${fmt(K, 0)} N/mm</b>.`,
      `b) ${eq(`R = ${fmt(K, 1)} N/mm : 17 = <b>${fmt(K / 17, 1)} N/mm</b>`)}, etwa die Hälfte von ${fmt(R[2], 1)}.`, `c) ${eq(`R = ${fmt(K, 1)} N/mm : 4,25 = <b>${fmt(K / 4.25, 1)} N/mm</b>`)}, etwa das Doppelte von ${fmt(R[2], 1)}.`,
      'd) Die zwei Hälften stehen hintereinander: gleiche Kraft, die Wege addieren sich. <b>Wie zwei gleiche Federn in Reihe.</b>',
      'Darum wird eine abgesägte Feder härter und nicht nur kürzer.',
    ];
  },
  loesungsbild: (p) => A.windungen(TB_WIND[p.i][2], IF),
});

export const ABWECHSLUNG: Task[] = sauber([FE29, FE30, FE31, FE32, FE33]);
