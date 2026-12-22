// «Abwechslung» im Kapitel Lagerkräfte (22.12.2026): zwei Ebenen, Waagen, Text ohne Bild, Skizze wählen, Tabelle, Tabellenbuch.
// Basis: Tabellenbuch Metall S. 34 (Lagerkräfte), S. 160 (IPE, längenbezogene Masse m′), S. 27 (m = m′ · l).
// Aufgabenlogik nach Arbeitsbuch Physik 2018, 3.1.1 (S. 71–73). Eigene Worte, eigene Bilder.
// Test: tests/abwechslung-lagerkraefte-buch.test.ts
import { task, type ChoiceAsk, type Task } from '../../../core/types';
import { eq, f, l } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder-abwechslung';
import { hallenkran } from './bilder';

const AP = 'nach Arbeitsbuch Physik ', g = 9.81, G = 'g = 9,81 m/s²';
const OHNE = 'Formel ohne Zahlen: ';
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- l37: Riemenzug waagrecht, Gewichte senkrecht (72/7b) ----------
interface P37 { l: number; a: number; c: number; F1: number; F2: number; G1: number; G2: number; G3: number } // G in daN
function r37(p: P37) {
  const a1 = p.l - p.a; // Hebelarm Scheibe I um B
  const G = [p.G1, p.G2, p.G3].map((x) => x * 10);
  const Ay = (G[0] * a1 + G[1] * p.c + (G[2] * p.l) / 2) / p.l, Ax = (p.F1 * a1 + p.F2 * p.c) / p.l;
  const By = G[0] + G[1] + G[2] - Ay, Bx = p.F1 + p.F2 - Ax;
  return { a1, G, Ay, Ax, By, Bx, FA: Math.hypot(Ax, Ay), FB: Math.hypot(Bx, By) };
}
const L37: Task = task<P37>({
  id: 'l37', karte: 'kran', stufe: 3, familie: 'kette', title: 'Riemenwelle: Gewicht senkrecht, Riemenzug waagrecht', src: `${AP}72/7b`,
  gen: erst({ l: 1600, a: 400, c: 600, F1: 1400, F2: 2400, G1: 10, G2: 6, G3: 20 }, () => ({
    l: pick([1200, 1400, 1600]), a: pick([300, 350, 400]), c: pick([400, 450, 500]), F1: pick([800, 1000, 1200, 1500]), F2: pick([600, 900, 1400, 1800]),
    G1: pick([15, 20, 30]), G2: pick([8, 10, 12]), G3: pick([20, 25, 30]),
  })),
  draw: (p) => B.riemenwelle(p, { G1: 'F_G1', G2: 'F_G2', G3: 'F_G3', F1: `F_1 = ${p.F1} N`, F2: `F_2 = ${p.F2} N`, Ay: 'F_Ay', By: 'F_By', Ax: 'F_Ax', Bx: 'F_Bx' }),
  loesungsbild: (p) => {
    const q = r37(p), n = (x: number) => `${fmt(x)} N`;
    return B.riemenwelle(p, { G1: n(q.G[0]), G2: n(q.G[1]), G3: n(q.G[2]), F1: n(p.F1), F2: n(p.F2), Ay: n(q.Ay), By: n(q.By), Ax: n(q.Ax), Bx: n(q.Bx) });
  },
  text: (p) => `Eine Welle trägt zwei Riemenscheiben (Masse in mm). Die Gewichte ziehen nach unten: Scheiben ${f(`F_G1 = ${p.G1} daN`)} und ${f(`F_G2 = ${p.G2} daN`)}, Welle ${f(`F_G3 = ${p.G3} daN`)} in der Mitte. Die Riemen ziehen <b>waagrecht</b>: ${f(`F_1 = ${p.F1} N`)} und ${f(`F_2 = ${p.F2} N`)}. Berechne a) die senkrechte Lagerkraft F_Ay, b) die waagrechte Lagerkraft F_Ax, c) die ganze Lagerkraft F_A und d) die ganze Lagerkraft F_B.`,
  asks: (p) => { const q = r37(p); return [{ k: 'a) F_Ay', unit: 'N', v: q.Ay }, { k: 'b) F_Ax', unit: 'N', v: q.Ax }, { k: 'c) F_A', unit: 'N', v: q.FA }, { k: 'd) F_B', unit: 'N', v: q.FB }]; },
  fehler: (p) => {
    const q = r37(p);
    return [
      { ask: 0, v: q.Ay / 10, msg: 'Die Gewichte stehen in daN. 1 daN = 10 N.' },
      { ask: 0, v: q.By, msg: 'Das ist F_By. Lege den Drehpunkt in B, dann bekommst du F_Ay.' },
      { ask: 1, v: q.Bx, msg: 'Das ist F_Bx. Lege den Drehpunkt in B, dann bekommst du F_Ax.' },
      { ask: 2, v: q.Ax + q.Ay, msg: 'Die Teilkräfte stehen rechtwinklig. Nicht zusammenzählen, sondern Pythagoras.' },
      { ask: 3, v: q.Bx + q.By, msg: 'Die Teilkräfte stehen rechtwinklig. Nicht zusammenzählen, sondern Pythagoras.' },
      { ask: 3, v: p.F1 + p.F2 + q.G[0] + q.G[1] + q.G[2] - q.FA, msg: 'So kann man nur Kräfte in der gleichen Richtung abziehen. Rechne F_By und F_Bx einzeln, dann Pythagoras.' },
    ];
  },
  tipps: (p) => ['Teile die Aufgabe in zwei Bilder: von vorn nur die Gewichte, von oben nur die Riemen. Jedes Bild ist ein Träger auf zwei Lagern.', `Drehpunkt in B. Hebelarme: Scheibe I ${p.l - p.a} mm, Wellengewicht ${p.l / 2} mm, Scheibe II ${p.c} mm. 1 daN = 10 N.`, 'F_By und F_Bx als Rest: Summe der Lasten minus Kraft in A. Dann F = √(F_x² + F_y²).'],
  loesung: (p) => {
    const q = r37(p);
    return [
      `${OHNE}${eq(`${f('F_Ay')} · ${l('l')} = ${f('F_G1')} · ${l('l_1')} + ${f('F_G3')} · ${l('l_3')} + ${f('F_G2')} · ${l('l_2')}`)}, ${eq(`${f('F_A')} = √(${f('F_Ax')}² + ${f('F_Ay')}²)`)}`,
      `a) Von vorn, Drehpunkt B: ${eq(`${f('F_Ay')} = (${q.G[0]} · ${q.a1} + ${q.G[2]} · ${p.l / 2} + ${q.G[1]} · ${p.c}) N·mm : ${p.l} mm = ${f(`<b>${fmt(q.Ay, 1)} N</b>`)}`)}`,
      `b) Von oben, Drehpunkt B: ${eq(`${f('F_Ax')} = (${p.F1} · ${q.a1} + ${p.F2} · ${p.c}) N·mm : ${p.l} mm = ${f(`<b>${fmt(q.Ax)} N</b>`)}`)}`,
      `c) ${eq(`${f('F_A')} = √(${fmt(q.Ax)}² + ${fmt(q.Ay, 1)}²) N = ${f(`<b>${fmt(q.FA)} N</b>`)}`)}`,
      `d) Rest in B: ${eq(`${f('F_By')} = ${q.G[0] + q.G[1] + q.G[2]} N − ${fmt(q.Ay, 1)} N = ${f(`${fmt(q.By, 1)} N`)}`)}, ${eq(`${f('F_Bx')} = ${p.F1 + p.F2} N − ${fmt(q.Ax)} N = ${f(`${fmt(q.Bx)} N`)}`)}`,
      `${eq(`${f('F_B')} = √(${fmt(q.Bx)}² + ${fmt(q.By, 1)}²) N = ${f(`<b>${fmt(q.FB)} N</b>`)}`)}`,
      'Das Gewicht macht hier wenig aus, weil es quer zum Riemenzug wirkt.',
    ];
  },
});

// ---------- l38: Schwerpunkt aus zwei Waagen (73/18) ----------
interface P38 { FA: number; FB: number; l: number; zul: number }
const L38: Task = task<P38>({
  id: 'l38', karte: 'zwei', stufe: 2, familie: 'umgekehrt', title: 'Zwei Waagen: Wo liegt der Schwerpunkt?', src: `${AP}73/18`,
  gen: erst({ FA: 5.6, FB: 9.2, l: 2400, zul: 14.85 }, () => {
    const FA = pick([5.6, 6.2, 6.8, 7.4]), FB = pick([8.6, 9.2, 9.8, 10.6]), s = FA + FB;
    return { FA, FB, l: pick([2400, 2600, 2800, 3000]), zul: Math.round((s + pick([-0.6, -0.3, 0.2, 0.5])) * 10) / 10 };
  }),
  draw: (p) => B.waagen({ FA: `F_A = ${fmt(p.FA)} kN`, FB: `F_B = ${fmt(p.FB)} kN`, l: `l = ${p.l}` }),
  loesungsbild: (p) => { const xs = p.FB / (p.FA + p.FB); return B.waagen({ FA: `F_A = ${fmt(p.FA)} kN`, FB: `F_B = ${fmt(p.FB)} kN`, l: `l = ${p.l}`, xs, lab: `x_s = ${fmt(xs * p.l)}`, FG: `F_G = ${fmt(p.FA + p.FB, 1)} kN` }); },
  text: (p) => `Ein beladener Lieferwagen steht waagrecht. Eine Waage misst die Vorderräder A, die andere die Hinterräder B (Mass in mm). Die zulässige Gewichtskraft ist ${f(`${fmt(p.zul, p.zul === 14.85 ? 2 : 1)} kN`)}. a) Wie gross ist die Gewichtskraft F_G? b) Ist der Wagen überladen? c) Wie weit hinter der Vorderachse A liegt der Schwerpunkt?`,
  asks: (p) => {
    const s = p.FA + p.FB, zu = s > p.zul;
    const wahl: ChoiceAsk = { kind: 'choice', k: 'b) Der Wagen ist', opts: ['überladen', 'nicht überladen'], a: zu ? 0 : 1, why: zu ? [undefined, 'F_G ist grösser als der zulässige Wert.'] : ['F_G ist kleiner als der zulässige Wert.', undefined] };
    return [{ k: 'a) F_G', unit: 'kN', v: s, tol: 0.002, d: 1 }, wahl, { k: 'c) x_s', unit: 'mm', v: (p.FB * p.l) / s }];
  },
  fehler: (p) => {
    const s = p.FA + p.FB;
    return [
      { ask: 2, v: (p.FA * p.l) / s, msg: 'Das ist der Abstand von der Hinterachse B. Drehpunkt in A: F_G · x_s = F_B · l.' },
      { ask: 2, v: p.l / 2, msg: 'In der Mitte läge er nur, wenn beide Waagen gleich viel zeigen.' },
      { ask: 2, v: (p.FA * p.l) / p.FB, msg: 'Teile durch die ganze Gewichtskraft F_G, nicht durch eine Achslast.' },
    ];
  },
  tipps: () => ['Die zwei Waagen tragen zusammen das ganze Gewicht.', 'Die Lagerkräfte sind bekannt, die Lage der Last ist gesucht: Lagerkraft-Rechnung rückwärts.', 'Drehpunkt in A: F_G · x_s = F_B · l, also x_s = F_B · l : F_G.'],
  loesung: (p) => {
    const s = p.FA + p.FB, x = (p.FB * p.l) / s;
    return [
      `${OHNE}${eq(`${f('F_G')} = ${f('F_A')} + ${f('F_B')}`)}, ${eq(`${l('x_s')} = ${f('F_B')} · ${l('l')} : ${f('F_G')}`)}`,
      `a) ${eq(`${f('F_G')} = ${fmt(p.FA)} kN + ${fmt(p.FB)} kN = ${f(`<b>${fmt(s, 1)} kN</b>`)}`)}`,
      `b) ${fmt(s, 1)} kN ist ${s > p.zul ? 'mehr' : 'weniger'} als ${fmt(p.zul, p.zul === 14.85 ? 2 : 1)} kN: <b>${s > p.zul ? 'überladen' : 'nicht überladen'}</b>.`,
      `c) ${eq(`${l('x_s')} = ${f(`${fmt(p.FB)} kN`)} · ${l(`${p.l} mm`)} : ${f(`${fmt(s, 1)} kN`)} = ${l(`<b>${fmt(x)} mm</b>`)}`)}`,
      'Kontrolle: Der Schwerpunkt liegt näher bei der Achse, die mehr trägt. So findet man auch den Schwerpunkt von krummen Bauteilen.',
    ];
  },
});

// ---------- l39: Balken tragen, nur Text (72/4) ----------
interface P39 { L: number; FG: number; u: number; v: number } // u, v = Überstand bei A (links) und B (rechts) in m
const r39 = (p: P39) => { const ll = p.L - p.u - p.v, a = p.L / 2 - p.u; return { ll, a, FB: (p.FG * a) / ll, FA: (p.FG * (ll - a)) / ll }; };
const L39: Task = task<P39>({
  id: 'l39', karte: 'zwei', stufe: 2, familie: 'rechnen', title: 'Balken tragen: Skizze selbst zeichnen', src: `${AP}72/4`,
  gen: erst({ L: 8, FG: 1000, u: 0.6, v: 1.2 }, () => ({ L: pick([5, 6, 7, 8]), FG: pick([600, 800, 900, 1200]), u: pick([0.3, 0.4, 0.5, 0.6]), v: pick([1, 1.2, 1.4, 1.5]) })),
  loesungsbild: (p) => { const q = r39(p); return B.skizze({ L: p.L, a: p.u, b: p.L - p.v, s: p.L / 2, A: `F_A = ${fmt(q.FA)} N`, B: `F_B = ${fmt(q.FB)} N`, G: `F_G = ${p.FG} N`, masse: [[0, p.u, fmt(p.u), 0], [p.u, p.L - p.v, `l = ${fmt(q.ll)} m`, 1], [p.L - p.v, p.L, fmt(p.v), 0], [p.u, p.L / 2, `a = ${fmt(q.a)} m`, 0]] }, 'Freigemachter Balken mit zwei Trägern'); },
  text: (p) => `Zwei Arbeiter tragen einen gleichmässigen Balken waagrecht auf der Schulter. Der Balken ist ${l(`${p.L} m`)} lang und wiegt ${f(`F_G = ${p.FG} N`)}. Arbeiter A steht ${l(`${fmt(p.u)} m`)} vom linken Ende, Arbeiter B ${l(`${fmt(p.v)} m`)} vom rechten Ende.<br><b>Mach zuerst eine Skizze</b> mit allen Kräften und Massen. a) Wie weit stehen A und B auseinander? b) Wie viel trägt A? c) Wie viel trägt B?`,
  asks: (p) => { const q = r39(p); return [{ k: 'a) Abstand l', unit: 'm', v: q.ll }, { k: 'b) F_A', unit: 'N', v: q.FA }, { k: 'c) F_B', unit: 'N', v: q.FB }]; },
  fehler: (p) => {
    const q = r39(p);
    return [
      { ask: 1, v: p.FG / 2, msg: 'Jeder die Hälfte gilt nur, wenn beide gleich weit von der Mitte stehen.' },
      { ask: 1, v: q.FB, msg: 'A und B vertauscht. Wer näher beim Schwerpunkt steht, trägt mehr.' },
      { ask: 2, v: q.FA, msg: 'A und B vertauscht. Wer näher beim Schwerpunkt steht, trägt mehr.' },
      { ask: 2, v: (p.FG * p.L) / 2 / q.ll, msg: 'Der Hebelarm von F_G beginnt bei A, nicht am Balkenende.' },
      { ask: 2, v: (p.FG * q.a) / p.L, msg: 'Unten steht der Abstand der beiden Arbeiter, nicht die ganze Balkenlänge.' },
    ];
  },
  tipps: (p) => ['Skizze: Balken als Strich, F_G in der Mitte nach unten, F_A und F_B nach oben.', `Der Schwerpunkt liegt ${fmt(p.L / 2)} m vom Ende. Von A aus sind es ${fmt(p.L / 2)} m − ${fmt(p.u)} m.`, 'Drehpunkt in A: F_B · l = F_G · a. Dann F_A = F_G − F_B.'],
  loesung: (p) => {
    const q = r39(p);
    return [
      `${OHNE}${eq(`${f('F_B')} = ${f('F_G')} · ${l('a')} : ${l('l')}`)}, ${eq(`${f('F_A')} = ${f('F_G')} − ${f('F_B')}`)}`,
      `a) ${eq(l(`l = ${p.L} m − ${fmt(p.u)} m − ${fmt(p.v)} m = <b>${fmt(q.ll)} m</b>`))}`,
      `Hebelarm von F_G ab A: ${eq(l(`a = ${fmt(p.L / 2)} m − ${fmt(p.u)} m = ${fmt(q.a)} m`))}`,
      `c) ${eq(`${f('F_B')} = ${f(`${p.FG} N`)} · ${l(`${fmt(q.a)} m`)} : ${l(`${fmt(q.ll)} m`)} = ${f(`<b>${fmt(q.FB)} N</b>`)}`)}`,
      `b) ${eq(`${f('F_A')} = ${p.FG} N − ${fmt(q.FB)} N = ${f(`<b>${fmt(q.FA)} N</b>`)}`)}`,
      'B steht näher beim Schwerpunkt. Darum trägt er mehr.',
    ];
  },
});

// ---------- l40: Eigengewicht aus dem Tabellenbuch, nur Text ----------
// Tabellenbuch Metall S. 160, Mittelbreite I-Träger IPE: längenbezogene Masse m′ in kg/m (Seitenbild geprüft 22.12.2026).
const IPE: [number, number][] = [[160, 15.8], [180, 18.8], [200, 22.4], [240, 30.7], [270, 36.1], [300, 42.2]];
interface P40 { i: number; L: number; u: number; F: number }
const r40 = (p: P40) => {
  const ms = IPE[p.i][1], FG = ms * p.L * g, ll = p.L - p.u, FB = (FG * p.L) / 2 / ll + (p.F * p.L) / ll;
  return { ms, FG, ll, FB, FA: FG + p.F - FB };
};
const L40: Task = task<P40>({
  id: 'l40', karte: 'kragarm', stufe: 3, familie: 'kette', title: 'Stahlträger mit Eigengewicht aus dem Tabellenbuch', src: 'Tabellenbuch S. 160 (IPE), Aufgabenlogik nach Arbeitsbuch Physik 72/4 und 72/6',
  gen: erst({ i: 2, L: 6, u: 1, F: 200 }, () => ({ i: pick([2, 3, 4, 5]), L: pick([6, 7, 8]), u: pick([1, 1.2, 1.5]), F: pick([150, 200, 250]) })),
  loesungsbild: (p) => { const q = r40(p); return B.skizze({ L: p.L, a: 0, b: q.ll, s: p.L / 2, A: `F_A = ${fmt(q.FA)} N`, B: `F_B = ${fmt(q.FB)} N`, G: `F_G = ${fmt(q.FG)} N`, last: `F = ${p.F} N`, masse: [[0, p.L / 2, `${fmt(p.L / 2)} m`, 0], [0, q.ll, `l = ${fmt(q.ll)} m`, 1], [0, p.L, `${p.L} m`, 2]] }, 'Freigemachter Stahlträger mit Überstand'); },
  text: (p) => `Ein Träger <b>IPE ${IPE[p.i][0]}</b> aus Stahl ist ${l(`${p.L} m`)} lang. Er liegt mit dem linken Ende auf dem Lager A. Das Lager B steht ${l(`${fmt(p.u)} m`)} vor dem rechten Ende. Am rechten Ende hängt noch ein Elektrokabel mit ${f(`F = ${p.F} N`)}. Das Eigengewicht darfst du nicht vergessen.<br><b>Mach zuerst eine Skizze.</b> (${G}) a) Hol die längenbezogene Masse m′ aus dem Tabellenbuch. b) Wie gross ist die Gewichtskraft F_G des Trägers? c) Wie gross ist F_B? d) Wie gross ist F_A?`,
  asks: (p) => { const q = r40(p); return [{ k: 'a) m′', unit: 'kg/m', v: q.ms, exakt: true, d: 1 }, { k: 'b) F_G', unit: 'N', v: q.FG }, { k: 'c) F_B', unit: 'N', v: q.FB }, { k: 'd) F_A', unit: 'N', v: q.FA, tol: 0.02 }]; },
  fehler: (p) => {
    const q = r40(p);
    return [
      ...IPE.filter((_, i) => i !== p.i).map(([n, v]) => ({ ask: 0, v, msg: `Das ist der Wert von IPE ${n}. Prüfe die Zeile.` })),
      { ask: 1, v: q.ms * p.L, msg: 'Das ist die Masse in kg. Für die Gewichtskraft noch mal g.' },
      { ask: 1, v: q.ms * g, msg: `Das ist das Gewicht von 1 m. Der Träger ist ${p.L} m lang.` },
      { ask: 2, v: (q.FG * p.L) / 2 / q.ll, msg: 'Die Last am rechten Ende fehlt.' },
      { ask: 2, v: (q.FG * (q.ll / 2) + p.F * p.L) / q.ll, msg: 'Der Schwerpunkt liegt in der Mitte des ganzen Trägers, nicht in der Mitte zwischen den Lagern.' },
      { ask: 2, v: (q.FG * p.L) / 2 / q.ll + p.F, msg: 'Die Last hängt ausserhalb von B. Ihr Hebelarm ab A ist die ganze Länge.' },
    ];
  },
  tipps: (p) => [`Tabellenbuch: «Mittelbreite I-Träger (IPE)», Zeile ${IPE[p.i][0]}, Spalte m′ in kg/m.`, `m = m′ · Länge, F_G = m · g. F_G greift in der Mitte an: ${fmt(p.L / 2)} m ab A.`, `Drehpunkt in A: F_B · ${fmt(p.L - p.u)} m = F_G · ${fmt(p.L / 2)} m + F · ${p.L} m. F_A ist der Rest.`],
  loesung: (p) => {
    const q = r40(p);
    return [
      `${OHNE}${eq(`${f('F_G')} = m′ · ${l('L')} · g`)}, ${eq(`${f('F_B')} · ${l('l')} = ${f('F_G')} · ${l('L : 2')} + ${f('F')} · ${l('L')}`)}, ${eq(`${f('F_A')} = ${f('F_G')} + ${f('F')} − ${f('F_B')}`)}`,
      `a) Tabellenbuch, IPE ${IPE[p.i][0]}: ${eq(`m′ = <b>${fmt(q.ms, 1)} kg/m</b>`)}`,
      `b) ${eq(`${f('F_G')} = ${fmt(q.ms, 1)} kg/m · ${p.L} m · 9,81 m/s² = ${f(`<b>${fmt(q.FG)} N</b>`)}`)}`,
      `c) ${eq(`${f('F_B')} = (${fmt(q.FG)} N · ${fmt(p.L / 2)} m + ${p.F} N · ${p.L} m) : ${fmt(q.ll)} m = ${f(`<b>${fmt(q.FB)} N</b>`)}`)}`,
      `d) ${eq(`${f('F_A')} = ${fmt(q.FG)} N + ${p.F} N − ${fmt(q.FB)} N = ${f(`<b>${fmt(q.FA)} N</b>`)}`)}`,
      'F_A ist positiv: Der Träger liegt in A noch auf und kippt nicht über B.',
    ];
  },
});

// ---------- l41: Welche Skizze stimmt? (72/5) ----------
type Art = 'ok' | 'mass' | 'pfeil';
interface P41 { FG: number; l: number; x: number; o: Art[] }
const r41 = (p: P41) => ({ FA: (p.FG * (p.l - p.x)) / p.l, FB: (p.FG * p.x) / p.l });
const SKIZZE = (p: P41, a: Art): B.Frei => {
  const u = 0.35, xs = a === 'mass' ? p.l - p.x : p.x;
  return { L: p.l + 2 * u, a: u, b: u + p.l, s: u + xs, A: 'F_A', B: 'F_B', G: 'F_G', Bunten: a === 'pfeil', masse: [a === 'mass' ? [u + xs, u + p.l, fmt(p.x, 2), 0] : [u, u + xs, fmt(p.x, 2), 0], [u, u + p.l, fmt(p.l), 1]] };
};
const WHY: Record<Art, string | undefined> = {
  ok: undefined,
  mass: 'Hier ist das Mass zum Schwerpunkt ab der Hinterachse B eingetragen. Im Text steht: ab der Vorderachse A.',
  pfeil: 'Hier zeigt F_B nach unten. Die Strasse drückt aber beide Achsen nach oben.',
};
const L41: Task = task<P41>({
  id: 'l41', karte: 'zwei', stufe: 2, familie: 'bild', title: 'Achslasten: Nur eine Skizze stimmt', src: `${AP}72/5`,
  gen: erst({ FG: 15.5, l: 2.7, x: 1.22, o: mischen<Art>(['ok', 'mass', 'pfeil']) }, () => ({ FG: pick([12.5, 14, 16, 18.5]), l: pick([2.5, 2.6, 2.8, 2.9]), x: pick([1.05, 1.1, 1.15, 1.2]), o: mischen<Art>(['ok', 'mass', 'pfeil']) })),
  draw: (p) => B.dreiSkizzen(p.o.map((a) => SKIZZE(p, a))),
  loesungsbild: (p) => { const q = r41(p); return B.skizze({ ...SKIZZE(p, 'ok'), A: `F_A = ${fmt(q.FA, 2)} kN`, B: `F_B = ${fmt(q.FB, 2)} kN`, G: `F_G = ${fmt(p.FG)} kN` }, 'Richtige Skizze: Auto als Träger auf zwei Achsen'); },
  text: (p) => `Ein Auto wiegt ${f(`F_G = ${fmt(p.FG)} kN`)}. Der Radstand (Abstand der Achsen) ist ${l(`${fmt(p.l)} m`)}. Der Schwerpunkt liegt ${l(`${fmt(p.x, 2)} m`)} hinter der Vorderachse A. Drei Lernende haben das Auto als Träger skizziert (Masse in m). a) Welche Skizze stimmt? b) Wie gross ist die Achslast F_A vorne? c) Wie gross ist die Achslast F_B hinten?`,
  asks: (p) => {
    const q = r41(p);
    return [
      { kind: 'choice', k: 'a) Richtig ist', opts: ['Skizze 1', 'Skizze 2', 'Skizze 3'], a: p.o.indexOf('ok'), why: p.o.map((a) => WHY[a]) },
      { k: 'b) F_A', unit: 'kN', v: q.FA }, { k: 'c) F_B', unit: 'kN', v: q.FB },
    ];
  },
  fehler: (p) => {
    const q = r41(p), m = 'Vorne und hinten vertauscht. Drehpunkt in A gibt F_B: F_B · l = F_G · a, mit a ab A.';
    return [{ ask: 1, v: q.FB, msg: m }, { ask: 2, v: q.FA, msg: m }, { ask: 1, v: p.FG / 2, msg: 'Der Schwerpunkt liegt nicht in der Mitte. Darum tragen die Achsen nicht gleich viel.' }];
  },
  tipps: (p) => ['Prüfe in jeder Skizze: Zeigen beide Achskräfte nach oben? Ist das Mass zum Schwerpunkt ab der richtigen Achse?', 'Drehpunkt in A: F_B · l = F_G · a.', `F_B = F_G · ${fmt(p.x, 2)} m : ${fmt(p.l)} m. Dann F_A = F_G − F_B.`],
  loesung: (p) => {
    const q = r41(p), n = p.o.indexOf('ok') + 1;
    return [
      `${OHNE}${eq(`${f('F_B')} = ${f('F_G')} · ${l('a')} : ${l('l')}`)}, ${eq(`${f('F_A')} = ${f('F_G')} − ${f('F_B')}`)}`,
      `a) <b>Skizze ${n}</b>. ${p.o.map((a, i) => (a === 'ok' ? '' : `Skizze ${i + 1}: ${WHY[a]}`)).filter(Boolean).join(' ')}`,
      `c) ${eq(`${f('F_B')} = ${f(`${fmt(p.FG)} kN`)} · ${l(`${fmt(p.x, 2)} m`)} : ${l(`${fmt(p.l)} m`)} = ${f(`<b>${fmt(q.FB, 2)} kN</b>`)}`)}`,
      `b) ${eq(`${f('F_A')} = ${fmt(p.FG)} kN − ${fmt(q.FB, 2)} kN = ${f(`<b>${fmt(q.FA, 2)} kN</b>`)}`)}`,
      'Kontrolle: Der Schwerpunkt liegt näher bei A. Also trägt die Vorderachse mehr.',
    ];
  },
});

// ---------- l42: Laufkran, Tabelle mit Katzenstellungen (73/12) ----------
interface P42 { L: number; xg: number; F1: number; F2: number; F3: number; x: number[]; o: number[][] }
const r42 = (p: P42, x: number) => { const K = p.F1 + p.F3, FB = (p.F2 * p.xg + K * x) / p.L; return { FB, FA: p.F2 + K - FB }; };
const L42: Task = task<P42>({
  id: 'l42', karte: 'kran', stufe: 2, familie: 'waswaere', title: 'Laufkran: Tabelle für vier Katzenstellungen', src: `${AP}73/12 (Tabelle ergänzt)`,
  gen: erst({ L: 10, xg: 4.5, F1: 2.5, F2: 60, F3: 20, x: [1, 3, 6.6, 9], o: ord(4) }, () => {
    const [L, xg, x] = pick<[number, number, number[]]>([[10, 4.5, [1, 4, 7, 9]], [12, 5.5, [2, 5, 8, 11]], [16, 7.5, [2, 6, 10, 14]]]);
    return { L, xg, x, F1: pick([5, 10, 12.5, 20]), F2: pick([50, 60, 80]), F3: pick([15, 20]), o: ord(4) };
  }),
  draw: (p) => hallenkran({ L: p.L, x1: p.x[2], xg: p.xg, F1: p.F1, F2: p.F2, F3: p.F3 }, { x1lab: 'x', F1: `F_1 = ${fmt(p.F1)} kN` }),
  loesungsbild: (p) => { const a = r42(p, 0), b = r42(p, p.L); return B.kranlinie({ L: p.L, A0: a.FA, AL: b.FA, B0: a.FB, BL: b.FB, x: p.x }); },
  text: (p) => {
    const q = p.x.map((x) => r42(p, x)), z = (v: number) => fmt(v, 2);
    return `Ein Laufkran fährt mit seiner Last von A nach B. Die Kranbrücke wiegt ${f(`F_2 = ${p.F2} kN`)}, die Laufkatze ${f(`F_3 = ${p.F3} kN`)}, die Last ${f(`F_1 = ${fmt(p.F1)} kN`)}. x ist der Abstand der Katze vom Lager A. Vervollständige die Tabelle.` +
      tab(['x in m', 'F_A in kN', 'F_B in kN'], [[fmt(p.x[0]), 'a) ?', z(q[0].FB)], [fmt(p.x[1]), z(q[1].FA), z(q[1].FB)], [fmt(p.x[2]), 'b) ?', 'c) ?'], [fmt(p.x[3]), z(q[3].FA), 'd) ?']]) +
      'e) Um wie viele kN steigt F_B, wenn die Katze 1 m Richtung B fährt? f) Was gilt in jeder Zeile?';
  },
  asks: (p) => [
    { k: `a) F_A bei x = ${fmt(p.x[0])} m`, unit: 'kN', v: r42(p, p.x[0]).FA },
    { k: `b) F_A bei x = ${fmt(p.x[2])} m`, unit: 'kN', v: r42(p, p.x[2]).FA },
    { k: `c) F_B bei x = ${fmt(p.x[2])} m`, unit: 'kN', v: r42(p, p.x[2]).FB },
    { k: `d) F_B bei x = ${fmt(p.x[3])} m`, unit: 'kN', v: r42(p, p.x[3]).FB },
    { k: 'e) Zunahme pro m', unit: 'kN', v: (p.F1 + p.F3) / p.L },
    W('f) Immer gleich ist', p.o[0], 'die Summe F_A + F_B', [
      ['der Unterschied F_A − F_B', 'Rechne ihn für zwei Zeilen aus. Er ändert sich mit der Stellung.'],
      ['das Verhältnis F_A : F_B', 'Rechne es für zwei Zeilen aus. Es ändert sich mit der Stellung.'],
      ['das Produkt F_A · F_B', 'Rechne es für zwei Zeilen aus. Es ändert sich mit der Stellung.'],
    ]),
  ],
  fehler: (p) => {
    const q = r42(p, p.x[2]), K = p.F1 + p.F3;
    return [
      { ask: 1, v: q.FB, msg: 'Das ist F_B. Drehpunkt in A gibt F_B, F_A ist der Rest.' },
      { ask: 2, v: q.FA, msg: 'Das ist F_A. Drehpunkt in A gibt F_B.' },
      { ask: 2, v: (K * p.x[2]) / p.L, msg: 'Das Gewicht der Kranbrücke fehlt. Es dreht auch um A.' },
      { ask: 2, v: (p.F2 * p.xg + p.F1 * p.x[2]) / p.L, msg: 'Die Laufkatze fehlt. Sie fährt mit der Last mit.' },
      { ask: 4, v: K, msg: 'So viel wächst das Moment um A pro Meter (in kN·m). Teile noch durch die Spannweite.' },
      { ask: 4, v: p.F1 / p.L, msg: 'Die Laufkatze fährt auch mit. Nimm Katze und Last zusammen.' },
    ];
  },
  tipps: (p) => ['Schau zuerst, was in jeder Zeile gleich bleibt: Alle Lasten zusammen tragen A und B.', `Zeile ${fmt(p.x[2])} m: Drehpunkt in A. F_B · l = F_2 · ${fmt(p.xg)} m + (F_1 + F_3) · x.`, 'e) Vergleiche zwei Zeilen: Änderung von F_B geteilt durch die Änderung von x. Oder (F_1 + F_3) · 1 m : l.'],
  loesung: (p) => {
    const K = p.F1 + p.F3, sum = p.F2 + K, q = p.x.map((x) => r42(p, x)), z = (v: number) => fmt(v, 2);
    return [
      `${OHNE}${eq(`${f('F_B')} = (${f('F_2')} · ${l('l_2')} + (${f('F_1')} + ${f('F_3')}) · ${l('x')}) : ${l('l')}`)}, ${eq(`${f('F_A')} = ΣF − ${f('F_B')}`)}`,
      `f) Immer gleich ist die <b>Summe</b>: ${eq(`${f('F_A')} + ${f('F_B')} = ${p.F2} + ${fmt(p.F3)} + ${fmt(p.F1)} = ${f(`${fmt(sum)} kN`)}`)}`,
      `a) ${eq(`${f('F_A')} = ${fmt(sum)} kN − ${z(q[0].FB)} kN = ${f(`<b>${z(q[0].FA)} kN</b>`)}`)}`,
      `c) ${eq(`${f('F_B')} = (${p.F2} · ${fmt(p.xg)} + ${fmt(K)} · ${fmt(p.x[2])}) kN·m : ${p.L} m = ${f(`<b>${z(q[2].FB)} kN</b>`)}`)}`,
      `b) ${eq(`${f('F_A')} = ${fmt(sum)} kN − ${z(q[2].FB)} kN = ${f(`<b>${z(q[2].FA)} kN</b>`)}`)}`,
      `d) ${eq(`${f('F_B')} = ${fmt(sum)} kN − ${z(q[3].FA)} kN = ${f(`<b>${z(q[3].FB)} kN</b>`)}`)}`,
      `e) ${eq(`${f('ΔF_B')} = ${fmt(K)} kN · 1 m : ${p.L} m = ${f(`<b>${z(K / p.L)} kN</b>`)}`)}`,
      'Im Diagramm sind beide Lagerkräfte Geraden: F_B steigt gleich stark, wie F_A sinkt.',
    ];
  },
});

export const ABWECHSLUNG: Task[] = sauber([L37, L38, L39, L40, L41, L42]);
