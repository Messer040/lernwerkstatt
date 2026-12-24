// Abwechslung Runde 2 (22.12.2026): eigene Skizze aus dem Text, Kostenvergleich mit Tabelle, Eingangskontrolle, Bauteillage beim 3D-Druck.
// Tabellenbuch Metall S. 176 (Schwindmass, Gusstoleranzen), am Seitenbild geprüft. Kosten und Druckzeiten sind Annahmen. Eigene Aufgaben.
import { task, type Task } from '../../../core/types';
import { eq, l, v } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as A from './bilder-abwechslung';
import { SCHWIND_GUSS, gussToleranz, modelllaenge, schichten } from './rechnen';

const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- ur49: Fertigteil → Rohteil → Modell, nur Text ----------
const G49 = [0, 1, 2, 4, 7].map((i) => SCHWIND_GUSS[i]);
type P49 = { i: number; D: number; d: number; l: number; z: number };
const w49 = (p: P49) => { const G = G49[p.i], Dr = p.D + 2 * p.z, dr = p.d - 2 * p.z; return { G, Dr, dr, lr: p.l + 2 * p.z, m: modelllaenge(Dr, G.S), mb: modelllaenge(dr, G.S) }; };
const G1: Task = task<P49>({
  id: 'ur49', karte: 'schwindmass', stufe: 3, familie: 'kette', title: 'Vom Fertigteil zum Rohteil zum Modell', src: 'Schwindmass: Tabellenbuch Metall S. 176',
  gen: erst<P49>({ i: 0, D: 120, d: 60, l: 80, z: 3 }, () => ({ i: rng(0, 4, 1), D: rng(100, 200, 10), d: pick([40, 50, 60]), l: rng(60, 140, 10), z: pick([2, 3, 4]) })),
  text: (p) => { const G = w49(p).G; return `Eine Lagerbuchse ist fertig bearbeitet ${l(`⌀${p.D} mm`)} aussen, ${l(`⌀${p.d} mm`)} in der Bohrung und ${l(`${p.l} mm`)} lang. Werkstoff: <b>${G.name}</b>. Sie wird in Sand gegossen, die Bohrung mit einem Kern. Danach werden alle Flächen bearbeitet: aussen, in der Bohrung und beide Stirnseiten. Auf jeder Fläche müssen ${l(`${p.z} mm`)} Bearbeitungszugabe stehen. Die Gusstoleranz rechnest du hier nicht mit.<br><b>Mach zuerst eine Skizze</b> im Schnitt: das Fertigteil und darum herum das Rohteil.<br>Das Schwindmass fehlt. Hol es im Tabellenbuch: Schwindmasse beim Giessen.<br>Gesucht: a) Rohteil aussen ⌀, b) Rohteil Bohrung ⌀, c) Rohteil Länge, d) Schwindmass S, e) Aussen-⌀ des Modells.`; },
  asks: (p) => { const w = w49(p); return [
    { k: 'a) ⌀ aussen roh', unit: 'mm', v: w.Dr, exakt: true },
    { k: 'b) ⌀ Bohrung roh', unit: 'mm', v: w.dr, exakt: true },
    { k: 'c) Länge roh', unit: 'mm', v: w.lr, exakt: true },
    { k: 'd) S', unit: '%', v: w.G.S, exakt: true, d: 1 },
    { k: 'e) ⌀ Modell', unit: 'mm', v: w.m, tol: 0.0015, d: 1 },
  ]; },
  fehler: (p) => { const w = w49(p); return [
    { ask: 0, v: p.D + p.z, msg: 'Die Zugabe steht links und rechts. Am Durchmesser zählt sie doppelt.' },
    { ask: 1, v: p.d + 2 * p.z, msg: 'Eine Bohrung wird beim Bearbeiten grösser. Das Rohteil hat darum die kleinere Bohrung.' },
    { ask: 1, v: p.d - p.z, msg: 'Auch in der Bohrung steht die Zugabe auf beiden Seiten.' },
    { ask: 2, v: p.l + p.z, msg: 'Beide Stirnseiten werden bearbeitet.' },
    { ask: 4, v: w.Dr * (1 - w.G.S / 100), msg: 'Das Modell muss grösser sein als das Gussteil. Das Teil schwindet beim Abkühlen.' },
    { ask: 4, v: modelllaenge(p.D, w.G.S), msg: 'Rechne mit dem Rohteil, nicht mit dem Fertigteil.' },
  ]; },
  tipps: () => [
    'Zeichne zuerst das Fertigteil. Die Zugabe kommt überall dort dazu, wo später Werkstoff wegkommt. In der Bohrung also nach innen.',
    'Aussen: D + 2 · Zugabe. Bohrung: d − 2 · Zugabe. Länge: l + 2 · Zugabe.',
    'Modellmass = Rohteilmass · 100 % : (100 % − S)',
  ],
  loesung: (p) => { const w = w49(p); return [
    `Formel ohne Zahlen: ${eq('l_1 = l · 100 % : (100 % − S)')}`,
    `a) ${eq(`${p.D} mm + 2 · ${p.z} mm = <b>${w.Dr} mm</b>`)}`,
    `b) Die Bohrung wird beim Bearbeiten grösser: ${eq(`${p.d} mm − 2 · ${p.z} mm = <b>${w.dr} mm</b>`)}`,
    `c) ${eq(`${p.l} mm + 2 · ${p.z} mm = <b>${w.lr} mm</b>`)}`,
    `d) Tabellenbuch, ${w.G.name}: <b>S = ${fmt(w.G.S, 1)} %</b>`,
    `e) ${eq(`l_1 = ${w.Dr} mm · 100 % : (100 % − ${fmt(w.G.S, 1)} %) = <b>${fmt(w.m, 1)} mm</b>`)}`,
    `Auch der Kern für die Bohrung wird mit Schwindmass gebaut: ⌀${fmt(w.mb, 1)} mm.`,
  ]; },
  loesungsbild: (p) => { const w = w49(p); return A.buchse({ D: p.D, d: p.d, l: p.l, Dr: w.Dr, dr: w.dr, lr: w.lr }); },
});

// ---------- ur50: Kostenvergleich ----------
type P50 = { f1: number; k1: number; f2: number; k2: number; q: number; o: number[][] };
const w50 = (p: P50) => { const n = (p.f2 - p.f1) / (p.k1 - p.k2), N = n * p.q, K1 = p.f1 + p.k1 * N, K2 = p.f2 + p.k2 * N; return { n, N, K1, K2 }; };
const G2: Task = task<P50>({
  id: 'ur50', karte: 'verfahren', stufe: 2, familie: 'waswaere', title: 'Sandguss oder Druckguss: Ab wann lohnt es sich?',
  gen: erst<P50>({ f1: 4000, k1: 18, f2: 40000, k2: 6, q: 1 / 3, o: ord(3) }, () => {
    const n = pick([2000, 2500, 3000, 4000]), dk = pick([8, 10, 12]), f1 = pick([3000, 4000, 6000]), k2 = pick([5, 6, 7, 8]);
    return { f1, k1: k2 + dk, f2: f1 + n * dk, k2, q: pick([0.5, 0.8, 1.5, 2]), o: ord(3) };
  }),
  text: (p) => { const w = w50(p); return `Ein Gehäusedeckel aus einer Aluminiumlegierung kann auf zwei Arten gegossen werden: Maschinenformen in Sand (Sandguss) oder Druckgiessen (Druckguss). Die Kosten sind Annahmen.${tab(['Kosten', 'Sandguss', 'Druckguss'], [['Form, Einrichten', `${fmt(p.f1, 0)} Fr.`, `${fmt(p.f2, 0)} Fr.`], ['pro Stück', `${p.k1} Fr.`, `${p.k2} Fr.`]])}Der Kunde bestellt ${fmt(w.N, 0)} Stück. Gesucht: a) Gesamtkosten im Sandguss, b) Gesamtkosten im Druckguss, c) Bei welcher Stückzahl kosten beide gleich viel? d) Skizziere die Kosten über der Stückzahl als zwei Geraden. Welche Aussage passt?`; },
  asks: (p) => { const w = w50(p), s = w.K1 < w.K2; return [
    { k: 'a) Sandguss', unit: 'Fr.', v: w.K1, exakt: true, d: 0 },
    { k: 'b) Druckguss', unit: 'Fr.', v: w.K2, exakt: true, d: 0 },
    { k: 'c) gleich teuer bei', unit: 'Stk', v: w.n, exakt: true, d: 0 },
    s ? W('d) Für diese Bestellung', p.o[0], 'Sandguss, weil die Form billig ist', [
      ['Druckguss, weil das Stück billig ist', 'Bei so wenigen Stück verteilt sich die teure Druckgussform auf zu wenige Teile.'],
      ['beide, weil sich alles ausgleicht', 'Das gilt nur genau bei der Stückzahl aus c).'],
    ]) : W('d) Für diese Bestellung', p.o[0], 'Druckguss, weil das Stück billig ist', [
      ['Sandguss, weil die Form billig ist', 'Bei so vielen Stück zählt der Preis pro Stück mehr als die Form.'],
      ['beide, weil sich alles ausgleicht', 'Das gilt nur genau bei der Stückzahl aus c).'],
    ]),
  ]; },
  fehler: (p) => { const w = w50(p); return [
    { ask: 0, v: p.k1 * w.N, msg: 'Form und Einrichten fehlen. Sie kommen einmal dazu.' },
    { ask: 1, v: p.k2 * w.N, msg: 'Form und Einrichten fehlen. Sie kommen einmal dazu.' },
    { ask: 2, v: p.f2 / p.k1, msg: 'Setze beide Gesamtkosten gleich. Es zählen die Unterschiede.' },
    { ask: 2, v: (p.f2 - p.f1) / p.k1, msg: 'Pro Stück sparst du nur den Unterschied der Stückkosten.' },
  ]; },
  tipps: () => [
    'Gesamtkosten = Form und Einrichten + Stückzahl · Kosten pro Stück.',
    'Der Druckguss startet teurer. Jedes Stück holt den Unterschied der Stückkosten wieder herein.',
    'n = Unterschied der Formkosten : Unterschied der Stückkosten',
  ],
  loesung: (p) => { const w = w50(p); return [
    `Formel ohne Zahlen: ${eq('K = K_fix + n · k')}, gleich teuer bei ${eq('n = (K_fix2 − K_fix1) : (k_1 − k_2)')}`,
    `a) ${eq(`${fmt(p.f1, 0)} Fr. + ${fmt(w.N, 0)} · ${p.k1} Fr. = <b>${fmt(w.K1, 0)} Fr.</b>`)}`,
    `b) ${eq(`${fmt(p.f2, 0)} Fr. + ${fmt(w.N, 0)} · ${p.k2} Fr. = <b>${fmt(w.K2, 0)} Fr.</b>`)}`,
    `c) ${eq(`n = (${fmt(p.f2, 0)} − ${fmt(p.f1, 0)}) Fr. : (${p.k1} − ${p.k2}) Fr. = <b>${fmt(w.n, 0)} Stück</b>`)}`,
    `d) ${fmt(w.N, 0)} Stück liegen ${w.N < w.n ? 'unter' : 'über'} dieser Grenze: <b>${w.K1 < w.K2 ? 'Sandguss' : 'Druckguss'}</b>.`,
    `Bild: ${l('Blau')} ist Sandguss, ${v('orange')} gestrichelt ist Druckguss. Am Schnittpunkt kosten beide gleich viel.`,
  ]; },
  loesungsbild: (p) => A.kosten({ ...p, n: w50(p).n }),
});

// ---------- ur51: Eingangskontrolle mit Gusstoleranz ----------
const N51 = [[32, 80, 125, 200], [36, 90, 140, 180], [30, 70, 150, 240], [40, 85, 110, 220]];
/** Abweichung als Anteil von T: gute Masse und schlechtes Mass. */
const GUT = [0.3, -0.35, 0.4, -0.25];
type P51 = { i: number; g: number; x: number; auf: boolean; o: number[][] };
export const w51 = (p: P51) => {
  const N = N51[p.i], T = N.map((n) => gussToleranz(n, p.g));
  const m = N.map((n, j) => Math.round((n + T[j] * (j === p.x ? (p.auf ? 0.65 : -0.65) : GUT[j])) * 10) / 10);
  return { N, T, m, k: (p.x + 1) % 4 };
};
const G3: Task = task<P51>({
  id: 'ur51', karte: 'schwindmass', stufe: 2, familie: 'fehler', title: 'Eingangskontrolle: Welches Gussmass ist falsch?', src: 'Gusstoleranzen: Tabellenbuch Metall S. 176',
  gen: erst<P51>({ i: 0, g: 10, x: 1, auf: true, o: ord(4) }, () => ({ i: rng(0, 3, 1), g: pick([9, 10, 11]), x: rng(0, 3, 1), auf: pick([true, false]), o: ord(4) })),
  text: (p) => { const w = w51(p); return `Ein Lieferant schickt rohe Gussteile. Auf der Zeichnung steht für alle Rohmasse der Toleranzgrad <b>DCTG ${p.g}</b>. Die Toleranz T liegt symmetrisch zum Nennmass, also je zur Hälfte darüber und darunter. Du misst vier Masse.${tab(['Mass', 'Nennmass in mm', 'gemessen in mm'], w.N.map((n, j) => ['ABCD'[j], `${n}`, fmt(w.m[j], 1)]))}T fehlt. Hol die Werte im Tabellenbuch: Gusstoleranzen, Spalte DCTG ${p.g}. Achte auf den Nennmassbereich.<br>Gesucht: a) T für Mass ${'ABCD'[w.k]}, b) Höchstmass von ${'ABCD'[w.k]}, c) Mindestmass von ${'ABCD'[w.k]}, d) Welches Mass ist ausserhalb der Toleranz?`; },
  asks: (p) => { const w = w51(p), rest = [0, 1, 2, 3].filter((j) => j !== p.x), n = w.N[w.k], T = w.T[w.k]; return [
    { k: 'a) T', unit: 'mm', v: T, exakt: true, d: 1 },
    { k: 'b) Höchstmass', unit: 'mm', v: n + T / 2, exakt: true, d: 2 },
    { k: 'c) Mindestmass', unit: 'mm', v: n - T / 2, exakt: true, d: 2 },
    W('d) Ausserhalb ist', p.o[0], `Mass ${'ABCD'[p.x]}`, rest.map((j) => [`Mass ${'ABCD'[j]}`, `Erlaubt ist ±${fmt(w.T[j] / 2, 2)} mm. Die Abweichung ist nur ${fmt(Math.abs(w.m[j] - w.N[j]), 1)} mm.`])),
  ]; },
  fehler: (p) => { const w = w51(p), n = w.N[w.k], T = w.T[w.k]; return [
    { ask: 0, v: gussToleranz(n, p.g + 1), msg: 'Das ist die Spalte rechts daneben. Prüfe den Toleranzgrad.' },
    { ask: 1, v: n + T, msg: 'T ist die ganze Toleranz. Nach oben gilt nur die Hälfte.' },
    { ask: 2, v: n - T, msg: 'T ist die ganze Toleranz. Nach unten gilt nur die Hälfte.' },
  ]; },
  tipps: () => [
    'Suche zuerst die Zeile mit dem Nennmassbereich «über … bis», dann die Spalte mit dem Toleranzgrad.',
    'Höchstmass = Nennmass + T : 2. Mindestmass = Nennmass − T : 2.',
    'd) Für jedes Mass die Abweichung vom Nennmass rechnen und mit T : 2 vergleichen.',
  ],
  loesung: (p) => { const w = w51(p), n = w.N[w.k], T = w.T[w.k]; return [
    `Formel ohne Zahlen: ${eq('Höchstmass = N + T : 2')} und ${eq('Mindestmass = N − T : 2')}`,
    `a) Tabellenbuch, DCTG ${p.g}, Nennmass ${n} mm: <b>T = ${fmt(T, 1)} mm</b>`,
    `b) ${eq(`${n} mm + ${fmt(T, 1)} mm : 2 = <b>${fmt(n + T / 2, 2)} mm</b>`)}`,
    `c) ${eq(`${n} mm − ${fmt(T, 1)} mm : 2 = <b>${fmt(n - T / 2, 2)} mm</b>`)}`,
    `d) ${w.N.map((q, j) => `${'ABCD'[j]}: Abweichung ${fmt(Math.abs(w.m[j] - q), 1)} mm, erlaubt ${fmt(w.T[j] / 2, 2)} mm`).join('; ')}. Ausserhalb ist <b>Mass ${'ABCD'[p.x]}</b>.`,
  ]; },
});

// ---------- ur52: Bauteillage beim 3D-Druck, nur Text ----------
type P52 = { l: number; b: number; h: number; s: number; ts: number; tl: number; o: number[][] };
const w52 = (p: P52) => { const ns = schichten(p.l, p.s), nl = schichten(p.h, p.s); return { ns, nl, zs: (ns * p.ts) / 3600, zl: (nl * p.tl) / 3600 }; };
const G4: Task = task<P52>({
  id: 'ur52', karte: 'additiv', stufe: 2, familie: 'waswaere', title: 'Stab drucken: stehend oder liegend?',
  gen: erst<P52>({ l: 120, b: 40, h: 15, s: 0.1, ts: 8, tl: 40, o: ord(4) }, () => ({ l: pick([100, 120, 150, 160]), b: pick([30, 40]), h: pick([10, 12, 15, 18]), s: pick([0.1, 0.15, 0.2]), ts: pick([8, 9, 10]), tl: pick([40, 50, 60]), o: ord(4) })),
  text: (p) => `Ein Zugstab aus Kunststoff wird mit schmelzendem Draht gedruckt. Er ist ein Quader ${l(`${p.l} mm × ${p.b} mm × ${p.h} mm`)}. Schichtdicke ${l(`s = ${fmt(p.s)} mm`)}. Eine angefangene Schicht zählt ganz.<br>Stehend (${p.l} mm zeigt nach oben) braucht eine Schicht ${v(`${p.ts} s`)}. Liegend (${p.h} mm zeigt nach oben) ist jede Schicht grösser und braucht ${v(`${p.tl} s`)}. Die Zeiten sind Annahmen.<br><b>Mach zuerst eine Skizze</b> von beiden Lagen und zeichne die Schichten ein.<br>Gesucht: a) Schichten stehend, b) Schichten liegend, c) Druckzeit stehend, d) Druckzeit liegend, e) Der Stab wird später in Längsrichtung gezogen. Welche Lage ist fester?`,
  asks: (p) => { const w = w52(p); return [
    { k: 'a) stehend', unit: '', v: w.ns, exakt: true },
    { k: 'b) liegend', unit: '', v: w.nl, exakt: true },
    { k: 'c) Zeit stehend', unit: 'h', v: w.zs, d: 2, tol: 0.02 },
    { k: 'd) Zeit liegend', unit: 'h', v: w.zl, d: 2, tol: 0.02 },
    W('e) Fester ist der Stab', p.o[0], 'liegend: Die Kraft zieht längs in den Schichten', [
      ['liegend: Die Kraft zieht quer an den Schichten', 'Die Lage stimmt, der Grund nicht. Liegend laufen die Schichten in der Richtung der Kraft.'],
      ['stehend: Die Kraft zieht längs in den Schichten', 'Stehend liegen die Schichten quer zur Kraft. Sie können sich voneinander lösen.'],
      ['stehend: Mehr Schichten halten mehr Kraft aus', 'Die Kraft geht durch jede Schichtgrenze. Mehr Grenzen machen den Stab nicht fester.'],
    ]),
  ]; },
  fehler: (p) => { const w = w52(p); return [
    { ask: 0, v: p.l * p.s, msg: 'Geteilt, nicht mal: Bauhöhe durch Schichtdicke.' },
    { ask: 0, v: w.nl, msg: 'Stehend zeigt die lange Seite nach oben.' },
    { ask: 2, v: w.zs * 60, msg: 'Das sind Minuten. Gefragt sind Stunden: Sekunden durch 3600.' },
    { ask: 3, v: w.zl * 60, msg: 'Das sind Minuten. Gefragt sind Stunden: Sekunden durch 3600.' },
  ]; },
  tipps: () => [
    'Es zählt nur die Höhe, die nach oben zeigt. Schichten = Bauhöhe : Schichtdicke, aufrunden.',
    'Zeit = Anzahl Schichten · Zeit pro Schicht. 1 h = 3600 s.',
    'e) Stell dir einen Papierstapel vor. In der Ebene der Blätter ist er stark, quer dazu gehen die Blätter auseinander.',
  ],
  loesung: (p) => { const w = w52(p); return [
    `Formel ohne Zahlen: ${eq('n = h : s')} und ${eq('t = n · t_Schicht')}`,
    `a) ${eq(`n = ${p.l} mm : ${fmt(p.s)} mm = <b>${w.ns}</b>`)}${w.ns * p.s > p.l + 1e-6 ? ' (aufgerundet)' : ''}`,
    `b) ${eq(`n = ${p.h} mm : ${fmt(p.s)} mm = <b>${w.nl}</b>`)}${w.nl * p.s > p.h + 1e-6 ? ' (aufgerundet)' : ''}`,
    `c) ${eq(`t = ${w.ns} · ${p.ts} s = ${fmt(w.ns * p.ts, 0)} s = <b>${fmt(w.zs, 2)} h</b>`)}`,
    `d) ${eq(`t = ${w.nl} · ${p.tl} s = ${fmt(w.nl * p.tl, 0)} s = <b>${fmt(w.zl, 2)} h</b>`)}`,
    'e) <b>Liegend.</b> Die Schichten laufen in Richtung der Kraft. Stehend ist jede Grenze zwischen zwei Schichten eine schwache Stelle.',
  ]; },
  loesungsbild: (p) => { const w = w52(p); return A.bauteilLage({ l: p.l, h: p.h, ns: w.ns, nl: w.nl }); },
});

export const ABWECHSLUNG: Task[] = [...sauber([G2, G4]), G1, G3];
