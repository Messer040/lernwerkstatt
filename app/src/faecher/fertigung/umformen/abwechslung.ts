// Abwechslung Runde 2 (22.12.2026): eigene Skizze aus dem Text, Versuchsreihe zur Rückfederung, Blechtafel einteilen, Langloch.
// Tabellenbuch Metall S. 139 (R_m), S. 379 (τ_aB max), S. 386 (Mindestbiegeradius), S. 387 (Ausgleichswert v, k_R), am Seitenbild geprüft. Eigene Aufgaben.
import { task, type Task } from '../../../core/types';
import { eq, f, l } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as A from './bilder-abwechslung';
import { ausnutzung, kr, minBiegeStahl, scherfest, schneidkraft, winkelWerkzeug } from './rechnen';

const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- um75: Hutprofil, nur Text ----------
/** Ausgleichswert v in mm je 90°-Biegung, TB S. 387. */
export const V_TB = [
  { s: 1, r: 1.6, v: 2.1 }, { s: 1, r: 2.5, v: 2.4 }, { s: 1, r: 4, v: 3.0 },
  { s: 1.5, r: 2.5, v: 3.2 }, { s: 1.5, r: 4, v: 3.7 }, { s: 1.5, r: 6, v: 4.5 },
  { s: 2, r: 2.5, v: 4.0 }, { s: 2, r: 4, v: 4.5 }, { s: 2, r: 6, v: 5.2 },
  { s: 3, r: 4, v: 6.0 }, { s: 3, r: 6, v: 6.7 },
];
type P75 = { i: number; a: number; h: number; w: number };
const w75 = (p: P75) => { const T = V_TB[p.i], S = 2 * p.a + 2 * p.h + p.w, roh = S - 4 * T.v; return { T, S, roh, L: Math.ceil(roh - 1e-9), rmin: minBiegeStahl('S235JR', T.s, false) }; };
const U75: Task = task<P75>({
  id: 'um75', karte: 'biegen', stufe: 2, familie: 'kette', title: 'Hutprofil: Skizze und Zuschnitt', src: 'Werte: Tabellenbuch Metall S. 386–387',
  gen: erst<P75>({ i: 7, a: 20, h: 30, w: 50 }, () => ({ i: rng(0, V_TB.length - 1, 1), a: pick([20, 25, 30]), h: pick([25, 30, 35, 40]), w: pick([50, 60, 70, 80]) })),
  text: (p) => { const w = w75(p); return `Eine Haltelasche hat von vorne die Form eines Huts. Unten links und rechts steht je eine Lasche nach aussen (je ${l(`${p.a} mm`)}, gemessen vom freien Ende bis zu der Seite des Stegs, die zum Hohlraum zeigt). Dazwischen gehen zwei Stege senkrecht hoch (Höhe aussen ${l(`${p.h} mm`)}). Oben verbindet sie ein Deckel (Breite aussen ${l(`${p.w} mm`)}). Alle Biegungen sind 90° mit Innenradius ${l(`r = ${fmt(w.T.r)} mm`)}. Blech: S235JR, ${l(`s = ${fmt(w.T.s)} mm`)}, gebogen quer zur Walzrichtung.<br><b>Mach zuerst eine Skizze</b> von vorne und trage die fünf Masse ein.<br>Der kleinste erlaubte Biegeradius und der Ausgleichswert v fehlen. Hol beide im Tabellenbuch beim Biegeumformen.<br>Gesucht: a) kleinster erlaubter Biegeradius, b) Anzahl Biegestellen, c) v für eine Biegung, d) gestreckte Länge L, auf ganze mm aufgerundet.`; },
  asks: (p) => { const w = w75(p); return [
    { k: 'a) r_min', unit: 'mm', v: w.rmin, exakt: true, d: 1 },
    { k: 'b) Biegestellen', unit: '', v: 4, exakt: true },
    { k: 'c) v', unit: 'mm', v: w.T.v, exakt: true, d: 1 },
    { k: 'd) L', unit: 'mm', v: w.L, exakt: true, d: 0 },
  ]; },
  fehler: (p) => { const w = w75(p); return [
    { ask: 1, v: 2, msg: 'Zähle in der Skizze: Lasche zu Steg zählt auch. Es gibt links und rechts je zwei.' },
    { ask: 1, v: 5, msg: 'Das sind die geraden Stücke. Dazwischen liegt je eine Biegung.' },
    { ask: 3, v: w.S, msg: 'Die Summe der Aussenmasse ist zu lang. Pro Biegung v abziehen.' },
    { ask: 3, v: Math.ceil(w.S - w.T.v), msg: 'v gilt für eine Biegung. Es gibt mehrere.' },
    { ask: 3, v: Math.ceil(w.S - 2 * w.T.v), msg: 'Es sind mehr als zwei Biegungen. Zähle nochmals.' },
    { ask: 3, v: Math.ceil(p.a + p.h + p.w - 4 * w.T.v), msg: 'Lasche und Steg gibt es zweimal.' },
  ]; },
  tipps: () => [
    'Zeichne den Weg des Blechs ohne abzusetzen: Lasche, hoch, quer, hinunter, Lasche. Jede Ecke ist eine Biegestelle.',
    'Mindestbiegeradius: Zeile S235JR, quer, Spalte der Blechdicke. v: Spalte der Blechdicke und Zeile des Biegeradius.',
    'L = Summe aller fünf Aussenmasse − Anzahl Biegungen · v',
  ],
  loesung: (p) => { const w = w75(p); return [
    `Formel ohne Zahlen: ${eq('L = a + b + c + d + e − n · v')}`,
    `a) Tabellenbuch S. 386, S235JR quer, s = ${fmt(w.T.s)} mm: ${l(`<b>r_min = ${fmt(w.rmin)} mm</b>`)}. Mit r = ${fmt(w.T.r)} mm ist die Biegung erlaubt.`,
    'b) Lasche–Steg, Steg–Deckel, Deckel–Steg, Steg–Lasche: <b>4 Biegestellen</b>',
    `c) Tabellenbuch S. 387, r = ${fmt(w.T.r)} mm und s = ${fmt(w.T.s)} mm: ${l(`<b>v = ${fmt(w.T.v, 1)} mm</b>`)}`,
    `d) ${eq(`L = (${p.a} + ${p.h} + ${p.w} + ${p.h} + ${p.a}) mm − 4 · ${fmt(w.T.v, 1)} mm = ${fmt(w.roh, 1)} mm`)}, aufgerundet <b>${w.L} mm</b>`,
  ]; },
  loesungsbild: (p) => { const T = V_TB[p.i]; return A.hut({ a: p.a, h: p.h, w: p.w, s: T.s, r: T.r }); },
});

// ---------- um76: Biegeversuch, Rückfederung ----------
const W76 = ['DC01', 'CuZn33-R290', 'X12CrNi18-8', 'AlCuMg1'];
const A76 = [60, 90, 120];
/** Messfehler je Versuch in Grad. */
const M76 = [0.2, -0.3, 0.1];
type P76 = { i: number; s: number; o: number[][] };
const w76 = (p: P76) => { const k = kr(W76[p.i], 10)!, a2 = A76.map((a, j) => Math.round((k * a + M76[j]) * 10) / 10), ks = a2.map((x, j) => x / A76[j]); return { k, a2, ks, m: (ks[0] + ks[1] + ks[2]) / 3, a1: winkelWerkzeug(90, k) }; };
const U76: Task = task<P76>({
  id: 'um76', karte: 'biegen', stufe: 3, familie: 'umgekehrt', title: 'Biegeversuch: Welches Blech liegt hier?', src: 'k_R: Tabellenbuch Metall S. 387',
  gen: erst<P76>({ i: 2, s: 1, o: ord(4) }, () => ({ i: rng(0, 3, 1), s: pick([1, 1.5, 2]), o: ord(4) })),
  text: (p) => { const w = w76(p); return `Ein Blechrest ist nicht beschriftet. Du machst drei Biegeversuche. Blechdicke ${l(`s = ${fmt(p.s)} mm`)}, Biegeradius am fertigen Teil ${l(`r_2 = ${fmt(10 * p.s)} mm`)}.${tab(['Versuch', 'α_1 am Werkzeug', 'α_2 am Teil'], A76.map((a, j) => [`${j + 1}`, `${a}°`, `${fmt(w.a2[j], 1)}°`]))}Gesucht: a) Verhältnis r_2 : s, b) Rückfederungsfaktor k_R als Mittelwert der drei Versuche (2 Stellen nach dem Komma), c) Welcher Werkstoff ist es? Vergleiche mit der Tabelle «Rückfederungsfaktor» im Tabellenbuch. d) Mit welchem Winkel α_1 musst du biegen, damit das Teil 90° hat? Rechne mit k_R aus dem Tabellenbuch.`; },
  asks: (p) => { const w = w76(p), rest = [0, 1, 2, 3].filter((j) => j !== p.i); return [
    { k: 'a) r_2 : s', unit: '', v: 10, exakt: true },
    { k: 'b) k_R', unit: '', v: w.m, tol: 0.008, d: 2 },
    W('c) Werkstoff', p.o[0], W76[p.i], rest.map((j) => [W76[j], `Bei r_2 : s = 10 steht für ${W76[j]} k_R = ${fmt(kr(W76[j], 10)!)}. Der Versuch ergibt ${fmt(w.m, 2)}.`])),
    { k: 'd) α_1', unit: '°', v: w.a1, tol: 0.005, d: 1 },
  ]; },
  fehler: (p) => { const w = w76(p); return [
    { ask: 0, v: 0.1, msg: 'Umgekehrt geteilt. Gefragt ist r_2 durch s.' },
    { ask: 1, v: 1 / w.m, msg: 'Umgekehrt: k_R = α_2 : α_1. Er ist immer kleiner als 1.' },
    { ask: 3, v: 90 * w.k, msg: 'So würdest du zu wenig biegen. Am Werkzeug muss der Winkel grösser sein: α_1 = α_2 : k_R.' },
    { ask: 3, v: 90 + 90 * (1 - w.k), msg: 'Knapp daneben. Teile 90° durch k_R, statt den Fehler dazuzuzählen.' },
  ]; },
  tipps: () => [
    'k_R = α_2 : α_1. Rechne für jeden Versuch, dann den Mittelwert.',
    'Suche im Tabellenbuch die Spalte für dein Verhältnis r_2 : s. Welche Zeile hat fast den gleichen Wert?',
    'd) α_1 = α_2 : k_R mit α_2 = 90°. Das Resultat ist grösser als 90°.',
  ],
  loesung: (p) => { const w = w76(p); return [
    `Formel ohne Zahlen: ${eq('k_R = α_2 : α_1')}, umgestellt ${eq('α_1 = α_2 : k_R')}`,
    `a) ${eq(`${fmt(10 * p.s)} mm : ${fmt(p.s)} mm = <b>10</b>`)}`,
    `b) ${A76.map((a, j) => eq(`${fmt(w.a2[j], 1)}° : ${a}° = ${fmt(w.ks[j], 3)}`)).join(', ')}. Mittelwert <b>${fmt(w.m, 2)}</b>`,
    `c) Tabellenbuch, Spalte 10: ${W76.map((n) => `${n} ${fmt(kr(n, 10)!)}`).join(', ')}. Es passt <b>${W76[p.i]}</b>.`,
    `d) ${eq(`α_1 = 90° : ${fmt(w.k)} = <b>${fmt(w.a1, 1)}°</b>`)}. Das Teil federt danach auf 90° zurück.`,
  ]; },
});

// ---------- um77: Blechtafel einteilen, nur Text ----------
type P77 = { L: number; B: number; a: number; b: number; o: number[][] };
export const w77 = (p: { L: number; B: number; a: number; b: number }) => {
  const g = (x: number, y: number) => Math.floor(x / y + 1e-9);
  const A1 = g(p.L, p.a) * g(p.B, p.b), B1 = g(p.L, p.b) * g(p.B, p.a);
  return { ax: g(p.L, p.a), ay: g(p.B, p.b), bx: g(p.L, p.b), by: g(p.B, p.a), A1, B1, eA: 100 * ausnutzung(A1, p.a * p.b, p.L, p.B), eB: 100 * ausnutzung(B1, p.a * p.b, p.L, p.B) };
};
const U77: Task = task<P77>({
  id: 'um77', karte: 'streifen', stufe: 3, familie: 'waswaere', title: 'Blechtafel einteilen: Mehr Teile oder richtige Walzrichtung?',
  gen: erst<P77>({ L: 2000, B: 1000, a: 240, b: 150, o: ord(4) }, () => {
    for (;;) {
      const q = { L: pick([2000, 2500]), B: pick([1000, 1250]), a: rng(200, 340, 10), b: rng(120, 190, 10) }, w = w77(q);
      if (w.B1 > w.A1 && w.B1 <= 1.25 * w.A1 && w.eB > 88) return { ...q, o: ord(4) };
    }
  }),
  text: (p) => `Aus einer Blechtafel ${l(`${p.L} mm × ${p.B} mm`)} schneidest du mit der Tafelschere rechteckige Zuschnitte ${l(`${p.a} mm × ${p.b} mm`)}. Zwischen den Teilen bleibt kein Steg. Alle Teile liegen gleich. Die Walzrichtung läuft entlang der langen Seite der Tafel.<br>Lage A: Die lange Seite der Teile liegt entlang der langen Seite der Tafel. Lage B: Die Teile sind um 90° gedreht.<br><b>Mach zuerst eine Skizze</b> von beiden Lagen.<br>Gesucht: a) Anzahl Teile in Lage A, b) Anzahl Teile in Lage B, c) Ausnutzung der Tafel in der besseren Lage in %, d) Jedes Teil wird später einmal gebogen. Die Biegelinie liegt parallel zur <b>kurzen</b> Seite. Man soll quer zur Walzrichtung biegen. Welche Lage nimmst du?`,
  asks: (p) => { const w = w77(p); return [
    { k: 'a) Teile Lage A', unit: 'Stk', v: w.A1, exakt: true },
    { k: 'b) Teile Lage B', unit: 'Stk', v: w.B1, exakt: true },
    { k: 'c) Ausnutzung', unit: '%', v: w.eB, tol: 0.006, d: 1 },
    W('d) Richtig ist', p.o[0], 'Lage A: Biegelinie quer zur Walzrichtung', [
      ['Lage B: Biegelinie quer zur Walzrichtung', 'In Lage B liegt die kurze Seite entlang der Walzrichtung. Die Biegelinie läuft dann mit der Walzrichtung.'],
      ['Lage B: Mehr Teile gehen immer vor', 'Mehr Teile nützen nichts, wenn das Blech beim Biegen reissen kann.'],
      ['Lage A: Biegelinie längs zur Walzrichtung', 'Die Lage stimmt, der Grund nicht. Zeichne die Biegelinie in die Skizze ein: Sie steht senkrecht zur Walzrichtung.'],
    ]),
  ]; },
  fehler: (p) => { const w = w77(p), roh = (p.L * p.B) / (p.a * p.b); return [
    { ask: 0, v: Math.floor(roh), msg: 'Flächen teilen genügt nicht. Es müssen ganze Teile in jede Richtung passen.' },
    { ask: 1, v: Math.floor(roh), msg: 'Flächen teilen genügt nicht. Es müssen ganze Teile in jede Richtung passen.' },
    { ask: 0, v: w.B1, msg: 'Das ist Lage B. In Lage A liegt lang auf lang.' },
    { ask: 1, v: w.A1, msg: 'Das ist Lage A. In Lage B sind die Teile gedreht.' },
    { ask: 2, v: w.eA, msg: 'Das ist die Lage mit weniger Teilen.' },
  ]; },
  tipps: () => [
    'Rechne jede Richtung einzeln: Wie oft passt das Mass ganz hinein? Immer abrunden.',
    'Ausnutzung = Anzahl · Fläche eines Teils : Fläche der Tafel · 100 %',
    'd) Zeichne die Biegelinie in ein Teil von Lage A und in ein Teil von Lage B. Vergleiche mit dem Pfeil der Walzrichtung.',
  ],
  loesung: (p) => { const w = w77(p); return [
    `Formel ohne Zahlen: ${eq('η = n · A_Teil : A_Tafel · 100 %')}`,
    `a) ${eq(`${p.L} : ${p.a} → ${w.ax}`)}, ${eq(`${p.B} : ${p.b} → ${w.ay}`)}, also ${eq(`${w.ax} · ${w.ay} = <b>${w.A1} Teile</b>`)}`,
    `b) ${eq(`${p.L} : ${p.b} → ${w.bx}`)}, ${eq(`${p.B} : ${p.a} → ${w.by}`)}, also ${eq(`${w.bx} · ${w.by} = <b>${w.B1} Teile</b>`)}`,
    `c) ${eq(`η = ${w.B1} · ${p.a} mm · ${p.b} mm : (${p.L} mm · ${p.B} mm) · 100 % = <b>${fmt(w.eB, 1)} %</b>`)}`,
    `d) <b>Lage A.</b> Dort steht die Biegelinie quer zur Walzrichtung. Du verlierst ${w.B1 - w.A1} Teile pro Tafel, dafür darf der Biegeradius kleiner sein und das Blech reisst weniger.`,
  ]; },
  loesungsbild: (p) => A.tafel(p),
});

// ---------- um78: Langloch stanzen ----------
/** Obere Grenze von R_m in N/mm² für 3 … 100 mm Dicke, TB S. 139. */
export const RM_TB = [{ w: 'S235JR', rm: 510 }, { w: 'S275JR', rm: 560 }, { w: 'S355JR', rm: 630 }, { w: 'E295', rm: 610 }];
const PRESSEN = [100, 160, 250, 400, 630, 1000];
type P78 = { i: number; l: number; b: number; s: number };
const w78 = (p: P78) => { const R = RM_TB[p.i], tau = scherfest(R.rm), U = 2 * (p.l - p.b) + Math.PI * p.b, S = U * p.s, F = schneidkraft(S, tau) / 1000; return { R, tau, U, S, F, P: PRESSEN.find((x) => 0.8 * x >= F)! }; };
const U78: Task = task<P78>({
  id: 'um78', karte: 'schneidkraft', stufe: 2, familie: 'kette', title: 'Langloch stanzen: Reicht die Presse?', src: 'Werte: Tabellenbuch Metall S. 139 und S. 379',
  gen: erst<P78>({ i: 0, l: 40, b: 12, s: 4 }, () => {
    for (;;) { const q = { i: rng(0, 3, 1), l: rng(30, 70, 5), b: pick([10, 12, 14, 16, 20]), s: pick([4, 5, 6]) }, F = w78(q).F; if (PRESSEN.every((x) => Math.abs((0.8 * x) / F - 1) > 0.03) && F < 780) return q; }
  }),
  text: (p) => `In eine Lasche aus ${RM_TB[p.i].w}, ${l(`s = ${p.s} mm`)} dick, wird in einem Hub ein Langloch gestanzt. Es ist ganz aussen gemessen ${l(`${p.l} mm`)} lang und ${l(`${p.b} mm`)} breit. Beide Enden sind Halbkreise.<br><b>Mach zuerst eine Skizze</b> und fahre die Schnittlinie mit Farbe nach.<br>Die Zugfestigkeit fehlt. Hol im Tabellenbuch bei den unlegierten Baustählen den <b>grössten</b> Wert von R_m für diese Dicke. Rechne mit ${eq('τ_aB max = 0,8 · R_m max')}.<br>Gesucht: a) R_m max, b) Länge der Schnittlinie, c) Scherfläche, d) Schneidkraft, e) Es gibt Pressen mit ${PRESSEN.join(' / ')} kN Nennkraft. Sie dürfen nur bis 80 % belastet werden. Welches ist die kleinste passende?`,
  asks: (p) => { const w = w78(p); return [
    { k: 'a) R_m max', unit: 'N/mm²', v: w.R.rm, exakt: true, d: 0 },
    { k: 'b) Schnittlinie', unit: 'mm', v: w.U, tol: 0.006, d: 1 },
    { k: 'c) Scherfläche S', unit: 'mm²', v: w.S, tol: 0.01, d: 1 },
    { k: 'd) F', unit: 'kN', v: w.F, d: 1 },
    { k: 'e) Presse', unit: 'kN', v: w.P, exakt: true },
  ]; },
  fehler: (p) => { const w = w78(p); return [
    { ask: 1, v: 2 * p.l + Math.PI * p.b, msg: 'Die geraden Stücke sind kürzer: Aussenlänge minus Breite.' },
    { ask: 1, v: 2 * (p.l + p.b), msg: 'Das wäre ein Rechteck. Die Enden sind Halbkreise.' },
    { ask: 1, v: 2 * (p.l - p.b) + (Math.PI * p.b) / 2, msg: 'Zwei Halbkreise geben einen ganzen Kreis.' },
    { ask: 2, v: (p.l - p.b) * p.b + (Math.PI * p.b * p.b) / 4, msg: 'Das ist die Fläche des Lochs. Geschert wird die Wand: Schnittlinie mal Blechdicke.' },
    { ask: 3, v: (w.S * w.R.rm) / 1000, msg: 'Beim Schneiden zählt die Scherfestigkeit: 0,8 · R_m max.' },
    { ask: 4, v: PRESSEN.find((x) => x >= w.F)!, msg: 'Die Presse darf nur bis 80 % belastet werden. Rechne F : 0,8.' },
  ]; },
  tipps: () => [
    'Zerlege das Langloch in zwei Geraden und zwei Halbkreise. Die Mittelpunkte der Halbkreise liegen um b : 2 innen.',
    'Schnittlinie = 2 · (l − b) + π · b. Scherfläche = Schnittlinie · s.',
    'F = S · τ_aB max. e) Die Nennkraft muss mindestens F : 0,8 sein.',
  ],
  loesung: (p) => { const w = w78(p); return [
    `Formel ohne Zahlen: ${eq('U = 2 · (l − b) + π · b')}, ${eq('S = U · s')}, ${eq(f('F') + ' = S · τ_aB max')}`,
    `a) Tabellenbuch, ${w.R.w}, Dicke 3 … 100 mm, oberer Wert: <b>${w.R.rm} N/mm²</b>. ${eq(`τ_aB max = 0,8 · ${w.R.rm} N/mm² = ${fmt(w.tau, 0)} N/mm²`)}`,
    `b) ${eq(`U = 2 · (${p.l} − ${p.b}) mm + π · ${p.b} mm = <b>${fmt(w.U, 1)} mm</b>`)}`,
    `c) ${eq(`S = ${fmt(w.U, 1)} mm · ${p.s} mm = <b>${fmt(w.S, 1)} mm²</b>`)}`,
    `d) ${eq(`${f('F')} = ${fmt(w.S, 1)} mm² · ${fmt(w.tau, 0)} N/mm² = ${fmt(w.F * 1000, 0)} N = ${f(`<b>${fmt(w.F, 1)} kN</b>`)}`)}`,
    `e) ${eq(`${fmt(w.F, 1)} kN : 0,8 = ${fmt(w.F / 0.8, 0)} kN`)}. Die nächste Presse hat <b>${w.P} kN</b>.`,
  ]; },
  loesungsbild: (p) => A.langloch(p),
});

export const ABWECHSLUNG: Task[] = sauber([U75, U76, U77, U78]);
