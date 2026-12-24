// Abwechslung Runde 2 (22.12.2026): Einbaumasse aus dem Tabellenbuch, Stirnnut skizzieren, Tabelle prüfen, zwei Ringe aus dem Text.
// Tabellenbuch (gedruckt S. 288): Radial-Wellendichtringe (d_1, d_2, b, d_3), O-Ringe und ihr Einbauraum (h, b).
import { task, type Task } from '../../../core/types';
import { eq, l, v } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../hilfe';
import * as A from './bilder-abwechslung';

const EIGEN = 'eigene Aufgabe';
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- di28: Radial-Wellendichtring: Einbaumasse holen ----------
/** d_1, mögliche d_2, b, d_3 (TB gedruckt S. 288). */
export const TB_RWDR: [number, number[], number, number][] = [
  [40, [52, 55, 62], 8, 37], [25, [35, 40, 47, 52], 7, 22.5], [30, [40, 42, 47, 52], 8, 27.5], [35, [47, 50, 52, 55], 8, 32], [45, [60, 62, 65], 8, 41.5], [50, [65, 68, 72], 8, 46.5], [60, [75, 80, 85], 8, 56], [70, [90, 95], 10, 66],
];
type P28 = { i: number; o: number[][] };
const fase = (d1: number, d3: number) => (d1 - d3) / 2 / Math.tan((20 * Math.PI) / 180);
const DI28: Task = task<P28>({
  id: 'di28', karte: 'rwdr', stufe: 2, familie: 'kette', title: 'Platz für den Wellendichtring schaffen', src: 'Tabellenbuch, Radial-Wellendichtringe',
  gen: erst<P28>({ i: 0, o: ord(4) }, () => ({ i: rng(0, TB_RWDR.length - 1, 1), o: ord(4) })),
  text: (p) => { const [d1, d2] = TB_RWDR[p.i], g = d2[d2.length - 1]; return `Eine Welle ⌀${d1} mm geht durch einen Getriebedeckel. Du setzt einen Radial-Wellendichtring in eine Bohrung ⌀${g} mm. Suche im Tabellenbuch die Tabelle «Radial-Wellendichtringe», Zeile d₁ = ${d1} mm. a) Wie breit ist der Ring (b)? b) Wie tief muss die Bohrung im Deckel mindestens sein? Das Tabellenbuch verlangt b + 0,3 mm. c) Die Welle bekommt am Ende eine Fase, damit die Lippe beim Aufschieben nicht reisst. Wie gross ist der Durchmesser d₃ am Anfang der Fase? d) Du machst die Fase mit 20° zur Wellenachse. Wie lang wird sie? e) Welche Toleranzklasse gilt für die Bohrung?`; },
  asks: (p) => {
    const [d1, , b, d3] = TB_RWDR[p.i];
    return [
      { k: 'a) b', unit: 'mm', v: b, exakt: true }, { k: 'b) Tiefe min', unit: 'mm', v: b + 0.3, exakt: true, d: 1 }, { k: 'c) d₃', unit: 'mm', v: d3, exakt: true, d: 1 },
      { k: 'd) Länge der Fase', unit: 'mm', v: fase(d1, d3), tol: 0.03, d: 1 },
      W('e) Bohrung', p.o[0], 'H8', [
        ['h8', 'Kleine Buchstaben gelten für Wellen. Die Bohrung hat einen grossen Buchstaben.'], ['h11', 'Das gilt für die Welle an der Laufstelle, nicht für die Bohrung.'], ['H11', 'Das ist zu grob. Der Ring muss aussen dicht und fest sitzen.'],
      ]),
    ];
  },
  fehler: (p) => {
    const [d1, , , d3] = TB_RWDR[p.i];
    return [
      { ask: 3, v: (d1 - d3) / Math.tan((20 * Math.PI) / 180), msg: 'Die Fase ist auf jeder Seite nur halb so hoch: (d₁ − d₃) : 2.' },
      { ask: 3, v: ((d1 - d3) / 2) * Math.tan((20 * Math.PI) / 180), msg: 'Die Länge ist die lange Seite am Winkel. Teile durch tan 20°.' },
      { ask: 2, v: d1, msg: 'Das ist der Wellendurchmesser. d₃ ist kleiner, dort beginnt die Fase.' },
    ];
  },
  tipps: () => ['Alle Werte stehen in einer Zeile. Mehrere d₂ gehören zum gleichen b.', 'Skizziere die Fase als rechtwinkliges Dreieck: Höhe (d₁ − d₃) : 2, Winkel 20° zur Achse.', 'tan 20° = Höhe : Länge. Also Länge = Höhe : tan 20°.'],
  loesung: (p) => {
    const [d1, d2, b, d3] = TB_RWDR[p.i];
    return [
      `Formel ohne Zahlen: Tiefe = b + 0,3 mm und ${eq(l('Länge') + ' = (d_1 − d_3) : 2 : tan 20°')}`,
      `a) Zeile d₁ = ${d1} mm (d₂ = ${d2.join(', ')} mm): <b>b = ${b} mm</b>.`, `b) ${eq(`${b} mm + 0,3 mm = ` + l(`<b>${fmt(b + 0.3, 1)} mm</b>`))}`, `c) <b>d₃ = ${fmt(d3, 1)} mm</b>.`,
      `d) ${eq(`(${d1} − ${fmt(d3, 1)}) mm : 2 = ${fmt((d1 - d3) / 2, 2)} mm`)}, ${eq(`${fmt((d1 - d3) / 2, 2)} mm : tan 20° = ` + l(`<b>${fmt(fase(d1, d3), 1)} mm</b>`))}. Das Tabellenbuch erlaubt 15° bis 30°.`,
      'e) Bohrung: <b>H8</b>. Die Welle an der Laufstelle hat h11.',
    ];
  },
  loesungsbild: (p) => { const [d1, d2, b, d3] = TB_RWDR[p.i]; return A.rwdrEinbau({ d1: `⌀${d1} h11`, d2: `⌀${d2[d2.length - 1]} H8`, d3: `⌀${fmt(d3, 1)}`, t: `≥ ${fmt(b + 0.3, 1)}` }); },
});

// ---------- di29: O-Ring in der Stirnnut ----------
/** d_2: h, b für axiale Abdichtung von Flüssigkeit (TB gedruckt S. 288). */
export const TB_NUTAX: Record<string, [number, number]> = { '2.62': [2, 4], '3.53': [2.7, 5.3], '5.33': [4.2, 7.6] };
export const RINGE29: [number, number][] = [[50.39, 3.53], [32.99, 2.62], [44.04, 3.53], [56.74, 3.53], [69.22, 5.33], [29.82, 2.62]];
const DI29: Task = task<{ i: number }>({
  id: 'di29', karte: 'statisch', stufe: 3, familie: 'kette', title: 'O-Ring im Deckel: Nut auf der Stirnseite', src: 'Tabellenbuch, O-Ringe',
  gen: erst({ i: 0 }, () => ({ i: rng(0, RINGE29.length - 1, 1) })),
  text: (p) => { const [d1, d2] = RINGE29[p.i]; return `Ein runder Deckel liegt flach auf einem Ventilblock und wird festgeschraubt. In die flache Seite des Deckels ist eine runde Nut gestochen. Darin liegt ein O-Ring ${fmt(d1, 2)} × ${fmt(d2, 2)} (Innendurchmesser × Schnurdicke). Er dichtet <b>axial</b>, also gegen die Fläche des Blocks. Innen steht Öl unter Druck.<br>Mach zuerst eine Skizze im Schnitt: Deckel, Block, Nut, O-Ring, Druckrichtung. Nuttiefe h und Nutbreite b stehen im Tabellenbuch bei den O-Ringen (Einbaumasse bei ruhender Belastung). a) Nuttiefe h? b) Nutbreite b (axial, Flüssigkeit)? c) Der Druck schiebt den Ring nach aussen. Er soll schon beim Einbau an der äusseren Nutwand anliegen. Welchen Aussendurchmesser hat die Nut? d) Welchen Innendurchmesser hat sie? e) Um wie viel Prozent wird die Schnur zusammengedrückt?`; },
  asks: (p) => {
    const [d1, d2] = RINGE29[p.i], [h, b] = TB_NUTAX[String(d2)];
    return [
      { k: 'a) h', unit: 'mm', v: h, exakt: true, d: 1 }, { k: 'b) b', unit: 'mm', v: b, exakt: true, d: 1 }, { k: 'c) Nut aussen', unit: 'mm', v: d1 + 2 * d2, tol: 0.003, d: 2 },
      { k: 'd) Nut innen', unit: 'mm', v: d1 + 2 * d2 - 2 * b, tol: 0.003, d: 2 }, { k: 'e) Pressung', unit: '%', v: ((d2 - h) / d2) * 100, tol: 0.02, d: 1 },
    ];
  },
  fehler: (p) => {
    const [d1, d2] = RINGE29[p.i], [h, b] = TB_NUTAX[String(d2)];
    return [
      { ask: 2, v: d1 + d2, msg: 'Das ist die Mitte der Schnur. Bis ganz aussen brauchst du zweimal die Schnurdicke.' }, { ask: 2, v: d1, msg: 'Das ist der Innendurchmesser des O-Rings. Die Nut muss aussen anliegen.' },
      { ask: 3, v: d1 + 2 * d2 - b, msg: 'Die Nut ist links und rechts je b breit. Also zweimal abziehen.' }, { ask: 4, v: (h / d2) * 100, msg: 'So viel von der Schnur bleibt. Gefragt ist, wie viel sie zusammengedrückt wird.' },
    ];
  },
  tipps: () => ['Bei axialer Abdichtung gibt es für Flüssigkeiten und Gase zwei Spalten für b. Nimm Flüssigkeit.', 'Aussendurchmesser des O-Rings = Innendurchmesser + 2 · Schnurdicke.', 'Pressung in % = (Schnurdicke − Nuttiefe) : Schnurdicke · 100 %.'],
  loesung: (p) => {
    const [d1, d2] = RINGE29[p.i], [h, b] = TB_NUTAX[String(d2)], da = d1 + 2 * d2;
    return [
      `Formel ohne Zahlen: ${eq('D_aussen = d_1 + 2 · d_2')}, ${eq('D_innen = D_aussen − 2 · b')}, ${eq('Pressung = (d_2 − h) : d_2 · 100 %')}`,
      `a) und b) Tabellenbuch, Schnur ${fmt(d2, 2)} mm: <b>h = ${fmt(h, 1)} mm</b>, <b>b = ${fmt(b, 1)} mm</b>.`, `c) ${eq(`${fmt(d1, 2)} + 2 · ${fmt(d2, 2)} = ` + l(`<b>${fmt(da, 2)} mm</b>`))}`, `d) ${eq(`${fmt(da, 2)} − 2 · ${fmt(b, 1)} = ` + l(`<b>${fmt(da - 2 * b, 2)} mm</b>`))}`,
      `e) ${eq(`(${fmt(d2, 2)} − ${fmt(h, 1)}) : ${fmt(d2, 2)} · 100 % = <b>${fmt(((d2 - h) / d2) * 100, 1)} %</b>`)}`,
      'Die Nut ist breiter als die Schnur. Der Gummi braucht Platz, wenn er flach gedrückt wird. Käme der Druck von aussen, müsste der Ring innen anliegen.',
    ];
  },
  loesungsbild: (p) => { const [d1, d2] = RINGE29[p.i], [h, b] = TB_NUTAX[String(d2)]; return A.stirnnut({ h: fmt(h, 1), b: fmt(b, 1), da: `⌀${fmt(d1 + 2 * d2, 2)}` }); },
});

// ---------- di30: Dichtstellen einer Anlage prüfen ----------
type P30 = { r: { d: number; n: number }[]; grenz: number; o: number[][] };
/** Genormter Aussendurchmesser d_2 zum Wellendurchmesser (TB gedruckt S. 288). */
const D2_30: Record<number, number> = { 25: 40, 30: 42, 50: 68, 60: 80, 70: 95, 80: 100, 100: 125 };
const vu = (x: { d: number; n: number }) => (Math.PI * x.d * x.n) / 60000;
const zufall30 = (): P30 => {
  for (;;) {
    const r = [{ d: pick([25, 30]), n: pick([2800, 3000]) }, { d: pick([70, 80, 100]), n: pick([500, 700, 950]) }, { d: pick([50, 60]), n: pick([4000, 4500]) }], grenz = pick([8, 10]);
    if (vu(r[2]) > grenz * 1.1 && vu(r[0]) < grenz * 0.9 && vu(r[1]) < grenz * 0.9) return { r: ord(3)[0].map((i) => r[i]), grenz, o: ord(3) };
  }
};
const DI30: Task = task<P30>({
  id: 'di30', karte: 'rwdr', stufe: 2, familie: 'fehler', title: 'Dichtstellen prüfen: Welcher Ring läuft zu schnell?', src: EIGEN,
  gen: erst<P30>({ r: [{ d: 30, n: 2800 }, { d: 80, n: 950 }, { d: 50, n: 4000 }], grenz: 8, o: ord(3) }, zufall30),
  text: (p) => { return `An einer Anlage gibt es drei Dichtstellen mit Radial-Wellendichtringen aus NBR. In dieser Aufgabe sind höchstens v = ${p.grenz} m/s an der Lippe erlaubt.${tab(['Stelle', 'Welle d<br>in mm', 'n<br>in 1/min', 'Bohrung<br>in mm'], p.r.map((x, i) => [String(i + 1), String(x.d), String(x.n), String(D2_30[x.d])]))}a) bis c) Berechne die Geschwindigkeit an jeder Stelle. d) Welche Stelle ist nicht in Ordnung? e) Mit welcher Drehzahl dürfte die Welle an dieser Stelle höchstens laufen?`; },
  asks: (p) => {
    const u = p.r.findIndex((x) => vu(x) > p.grenz), gr = p.r.reduce((b, x, i) => (x.d > p.r[b].d ? i : b), 0);
    return [
      ...p.r.map((x, i) => ({ k: `${'abc'[i]}) v Stelle ${i + 1}`, unit: 'm/s', v: vu(x), d: 2 })),
      W('d) Nicht in Ordnung', p.o[0], `Stelle ${u + 1}`, p.r.map((x, i) => [x, i] as const).filter(([, i]) => i !== u).map(([x, i]): [string, string] => [`Stelle ${i + 1}`, `${i === gr ? 'Die Welle ist zwar am dicksten, aber sie dreht langsam. ' : 'Die Welle ist dünn. '}v = ${fmt(vu(x), 2)} m/s ist erlaubt.`])),
      { k: 'e) n max', unit: '1/min', v: (p.grenz * 60000) / (Math.PI * p.r[u].d) },
    ];
  },
  fehler: (p) => [
    ...p.r.map((x, i) => ({ ask: i, v: vu(x) * 60, msg: 'Das ist in m/min. Teile noch durch 60.' })), ...p.r.map((x, i) => ({ ask: i, v: vu(x) * 2, msg: 'Umfang = π · d. Du hast den Durchmesser wie einen Radius behandelt.' })),
  ],
  tipps: () => ['Die Bohrung brauchst du nicht. Die Lippe schleift auf der Welle.', 'v = π · d · n. d in Meter, n pro Sekunde (durch 60).', 'e) Stelle nach n um: n = v : (π · d), dann mal 60.'],
  loesung: (p) => {
    const u = p.r.findIndex((x) => vu(x) > p.grenz);
    return [
      `Formel ohne Zahlen: ${eq(v('v') + ' = π · ' + l('d') + ' · n')} und ${eq('n = ' + v('v') + ' : (π · ' + l('d') + ')')}`,
      ...p.r.map((x, i) => `${'abc'[i]}) ${eq(v('v') + ` = π · ${fmt(x.d / 1000, 3)} m · ${x.n} : 60 s = ` + v(`<b>${fmt(vu(x), 2)} m/s</b>`))}`),
      `d) Erlaubt sind ${p.grenz} m/s: <b>Stelle ${u + 1}</b> läuft zu schnell. Die Lippe wird heiss und hart.`,
      `e) ${eq(`n = ${p.grenz} m/s · 60 : (π · ${fmt(p.r[u].d / 1000, 3)} m) = <b>${fmt((p.grenz * 60000) / (Math.PI * p.r[u].d), 0)} 1/min</b>`)}. Oder man nimmt einen Ring aus FKM. Er verträgt mehr Wärme.`,
    ];
  },
});

// ---------- di31: Zwei Ringe zwischen Öl und Wasser ----------
type P31 = { re: boolean; o: number[][] };
const DI31: Task = task<P31>({
  id: 'di31', karte: 'rwdr', stufe: 2, familie: 'waswaere', title: 'Öl auf der einen, Wasser auf der anderen Seite', src: EIGEN,
  gen: erst<P31>({ re: true, o: ord(4, 3, 3, 3) }, () => ({ re: pick([true, false]), o: ord(4, 3, 3, 3) })),
  text: (p) => `Die Welle einer Wasserpumpe liegt waagrecht. ${p.re ? 'Rechts' : 'Links'} ist das Getriebe mit Öl, ${p.re ? 'links' : 'rechts'} ist Wasser ohne Druck. Dazwischen sitzen zwei Radial-Wellendichtringe Form A nebeneinander in einer Bohrung. Ring 1 sitzt auf der Seite des Öls, Ring 2 auf der Seite des Wassers. Weder Öl noch Wasser darf durch.<br>Skizziere den Halbschnitt mit Welle, Bohrung und beiden Ringen. Zeichne bei jedem Ring die Zugfeder ein. a) Wohin zeigt die Seite mit der Zugfeder? b) Ein Lernender dreht beide Ringe mit der Feder zum Öl. Was passiert? c) Was gehört in den Raum zwischen den Ringen? d) Auf der Aussenseite ist jetzt kein Wasser mehr, nur noch Staub. Welche Lösung ist einfach und reicht?`,
  asks: (p) => {
    const o = p.re ? 'rechts' : 'links', w = p.re ? 'links' : 'rechts';
    return [
      W('a) Zugfeder', p.o[0], `Ring 1 nach ${o}, Ring 2 nach ${w}`, [
        [`Ring 1 nach ${w}, Ring 2 nach ${o}`, 'Dann zeigen beide Federn zueinander. Öl und Wasser drücken von hinten unter die Lippen.'],
        [`Ring 1 nach ${o}, Ring 2 nach ${o}`, 'Ring 2 hat dann den Rücken zum Wasser. Er hält das Wasser schlecht zurück.'],
        [`Ring 1 nach ${w}, Ring 2 nach ${w}`, 'Ring 1 hat dann den Rücken zum Öl. Er hält das Öl schlecht zurück.'],
      ]),
      W('b) Beide zum Öl', p.o[1], 'Wasser dringt ins Getriebe ein', [
        ['Öl läuft aus dem Getriebe heraus', 'Zum Öl hin stimmt die Richtung. Das Öl bleibt drin.'], ['Die Ringe dichten doppelt so gut', 'Nur gegen das Öl. Gegen das Wasser zeigt keine Lippe.'],
      ]),
      W('c) Zwischenraum', p.o[2], 'Fett', [
        ['nichts, nur Luft', 'Eine Lippe, die trocken läuft, wird heiss und verschleisst schnell.'], ['Wasser', 'Wasser schmiert schlecht und lässt die Laufstelle rosten.'],
      ]),
      W('d) Nur Staub', p.o[3], 'ein Ring mit Schutzlippe (Form AS)', [
        ['ein Ring ohne Schutzlippe (Form A)', 'Der Staub kommt an die Dichtlippe und schleift sie kaputt.'], ['zwei Ringe ohne Schutzlippe (Form A)', 'Das geht, braucht aber mehr Platz und mehr Teile als nötig.'],
      ]),
    ];
  },
  tipps: () => ['Die Zugfeder drückt die Dichtlippe an die Welle. Diese Seite gehört zu dem, was zurückgehalten werden soll.', 'Jeder Ring hält nur nach einer Seite gut dicht. Frage bei jedem Ring: Was muss er aufhalten?', 'Die zwei Ringe stehen Rücken an Rücken. Was schmiert die Lippe, die zum Wasser zeigt?'],
  loesung: (p) => {
    const o = p.re ? 'rechts' : 'links', w = p.re ? 'links' : 'rechts';
    return [
      'Formel ohne Zahlen: Die Seite mit der Zugfeder zeigt immer zum Stoff, der zurückgehalten wird.',
      `a) Ring 1 hält das Öl: Feder nach <b>${o}</b>. Ring 2 hält das Wasser: Feder nach <b>${w}</b>. Die Ringe stehen Rücken an Rücken.`, 'b) Gegen das Wasser zeigt keine Lippe mit Feder: <b>Wasser dringt ins Getriebe ein</b>. Das Öl wird milchig und schmiert schlecht.',
      'c) <b>Fett</b>. Es schmiert die Lippen und hält Schmutz ab.', 'd) <b>Ein Ring Form AS</b>: Die Dichtlippe hält das Öl, die Schutzlippe ohne Feder hält den Staub ab.',
    ];
  },
  loesungsbild: (p) => A.zweiRinge(p.re),
});

export const ABWECHSLUNG: Task[] = sauber([DI28, DI29, DI30, DI31]);
