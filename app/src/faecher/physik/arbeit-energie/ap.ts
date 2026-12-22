// Abgleich mit dem Arbeitsbuch Physik 2018 (P61–P65, 22.12.2026): Lücken bei Feder und Energie.
// Aufgabenlogik nach 22/8–9, 22/12, 22/20, 93/10, 94/14, 94/15, 94/19. Eigene Worte, eigene Bilder, g = 9,81 m/s² (Buch: 10).
// Basis: Tabellenbuch Metall S. 34 (F = R · s), S. 36 (W_p, W_k), S. 51 (Q = c · m · Δt), S. 125 (c Wasser 4,18 kJ/(kg · K)).
// Test: tests/arbeit-ap-buch.test.ts
import { erst } from '../../../core/erst';
import { task, type Task } from '../../../core/types';
import { eq, f, l, v as w } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { federLaenge } from './bilder-abwechslung';
import * as B from './bilder-ap';

const g = 9.81, G = 'g = 9,81 m/s²', AP = 'nach Arbeitsbuch Physik ', OHNE = 'Formel ohne Zahlen: ';
const grad = (a: number) => (a * Math.PI) / 180;
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- as12: mehrere Federn tragen gemeinsam (22/8, 22/9) ----------
type P12 = { n: number; F: number; s: number };
const AS12: Task = task<P12>({
  id: 'as12', karte: 'feder', stufe: 2, familie: 'kette', title: 'Kupplung: Viele Federn drücken gemeinsam (ohne Bild)', src: `${AP}22/9 (Zwilling 22/8)`,
  gen: erst<P12>({ n: 8, F: 12, s: 10 }, () => {
    const n = pick([6, 8, 9]);
    return { n, F: (n * pick([0.8, 1, 1.2, 1.5])), s: pick([5, 8, 10, 12]) };
  }),
  text: (p) => `In einer Kupplung drücken ${p.n} gleiche Druckfedern nebeneinander auf die Druckplatte. Zusammen geben sie die Andruckkraft ${f(`F = ${fmt(p.F)} kN`)}. Jede Feder ist dabei um ${l(`s = ${p.s} mm`)} zusammengedrückt. Mach zuerst eine Skizze. a) Welche Kraft gibt eine Feder? b) Welche Federrate R hat eine Feder? c) Eine Feder bricht. Die Platte bleibt am gleichen Ort. Wie gross ist die Andruckkraft jetzt?`,
  loesungsbild: (p) => B.federnGemeinsam(p.n, { F: `F = ${fmt(p.F)} kN`, Fe: `F : ${p.n}`, s: `s = ${p.s} mm` }),
  asks: (p) => [
    { k: 'a) Kraft einer Feder', unit: 'N', v: (p.F * 1000) / p.n },
    { k: 'b) R einer Feder', unit: 'N/mm', v: (p.F * 1000) / p.n / p.s },
    { k: 'c) Andruckkraft', unit: 'kN', v: (p.F * (p.n - 1)) / p.n },
  ],
  fehler: (p) => {
    const F1 = (p.F * 1000) / p.n;
    return [
      { ask: 0, v: F1 / 1000, msg: 'Das ist die Kraft in kN. Gefragt ist N.' },
      { ask: 0, v: p.F * 1000, msg: `Das ist die Kraft aller Federn. ${p.n} Federn teilen sich die Kraft.` },
      { ask: 1, v: (p.F * 1000) / p.s, msg: `Das ist die Federrate aller ${p.n} Federn zusammen. Rechne mit der Kraft einer Feder.` },
      { ask: 1, v: F1 / p.s / p.n, msg: 'Du hast zweimal durch die Anzahl geteilt. Der Weg s ist bei jeder Feder gleich, er teilt sich nicht.' },
      { ask: 2, v: p.F, msg: 'Die anderen Federn drücken nicht stärker. Ihr Federweg ist gleich geblieben, also auch ihre Kraft.' },
      { ask: 2, v: F1 / 1000, msg: 'Das ist die Kraft, die fehlt. Gefragt ist, was übrig bleibt.' },
    ];
  },
  tipps: (p) => ['Die Federn stehen nebeneinander (parallel). Der Weg ist bei allen gleich, die Kraft teilt sich.', `Kraft einer Feder = F : ${p.n}. Dann R = Kraft : Weg.`, `c) Gleicher Weg heisst gleiche Kraft pro Feder. Es drücken noch ${p.n - 1} Federn.`],
  loesung: (p) => {
    const F1 = (p.F * 1000) / p.n;
    return [
      `${OHNE}${eq(`${f('F_1')} = ${f('F')} : n`)}, ${eq(`R = ${f('F_1')} : ${l('s')}`)}`,
      `a) ${eq(`${f('F_1')} = ${fmt(p.F * 1000)} N : ${p.n} = ${f(`<b>${fmt(F1)} N</b>`)}`)}`,
      `b) ${eq(`R = ${fmt(F1)} N : ${p.s} mm = <b>${fmt(F1 / p.s)} N/mm</b>`)}`,
      `c) ${eq(`${f('F')} = ${p.n - 1} · ${fmt(F1)} N = ${f(`<b>${fmt((F1 * (p.n - 1)) / 1000)} kN</b>`)}`)}`,
      'Die Kupplung kann also etwas weniger Moment übertragen. Mit nur einer Feder wäre sie ganz ausgefallen. Darum nimmt man mehrere.',
    ];
  },
});

// ---------- as13: Sackwaage, R in N/cm, Länge verdoppelt, Überlastung (22/12, 22/20) ----------
type P13 = { R: number; L0: number; o: number[][] };
const AS13: Task = task<P13>({
  id: 'as13', karte: 'feder', stufe: 2, familie: 'umgekehrt', title: 'Sackwaage: Welche Masse verdoppelt die Feder? (ohne Bild)', src: `${AP}22/12 und 22/20`,
  gen: erst<P13>({ R: 27, L0: 45, o: ord(4) }, () => ({ R: pick([18, 22, 27, 35, 40]), L0: pick([35, 45, 55, 60, 80]), o: ord(4) })),
  text: (p) => `In einer Hängewaage für Säcke sitzt eine Zugfeder. Ohne Last ist sie ${l(`L_0 = ${p.L0} mm`)} lang. Ihre Federrate ist R = ${p.R} N/cm. a) Bei welcher Kraft ist die Feder <b>doppelt so lang</b>? b) Welche Masse hat der Sack dann? (${G}) c) Jemand hängt viel zu viel an. Die Feder wird überdehnt. Was ist die Folge?`,
  loesungsbild: (p) => federLaenge({ L0: p.L0, s: p.L0 }, { L0: `L_0 = ${p.L0} mm`, s: `s = ${p.L0} mm`, L: `L = ${2 * p.L0} mm`, F: `F = ${fmt((p.R * p.L0) / 10, 1)} N` }),
  asks: (p) => [
    { k: 'a) F', unit: 'N', v: (p.R * p.L0) / 10 },
    { k: 'b) m', unit: 'kg', v: (p.R * p.L0) / 10 / g },
    W('c) Folge', p.o[0], 'Die Feder bleibt länger, die Waage zeigt falsch an', [
      ['Die Feder wird wieder L_0 lang, die Waage zeigt richtig an', 'Das gilt nur im elastischen Bereich. Hier ist die Grenze überschritten.'],
      ['Die Feder wird kürzer als L_0, die Waage zeigt zu wenig an', 'Die Feder wurde auseinandergezogen. Sie wird davon nicht kürzer.'],
      ['Die Feder bleibt länger, die Waage zeigt trotzdem richtig an', 'Ohne Last steht der Zeiger nicht mehr auf null. Jede Anzeige ist dann falsch.'],
    ]),
  ],
  fehler: (p) => {
    const F = (p.R * p.L0) / 10;
    return [
      { ask: 0, v: p.R * p.L0, msg: 'Einheiten: R steht in N/cm, der Weg in mm. Rechne den Weg zuerst in cm um.' },
      { ask: 0, v: 2 * F, msg: 'Doppelte Länge heisst: Federweg s = L_0, nicht 2 · L_0. Der Weg ist nur der Zuwachs.' },
      { ask: 1, v: F * g, msg: 'Von der Kraft zur Masse teilt man durch g.' },
      { ask: 1, v: F, msg: 'N und kg sind nicht gleich. m = F : g.' },
    ];
  },
  tipps: () => ['Doppelt so lang: Um wie viele mm ist die Feder dann länger geworden?', 'Federweg in cm umrechnen, dann F = R · s.', 'm = F : g. Bei c) überlegen: Was heisst «bleibend verformt»?'],
  loesung: (p) => {
    const F = (p.R * p.L0) / 10;
    return [
      `${OHNE}${eq(`${f('F')} = R · ${l('s')}`)}, ${eq(`m = ${f('F')} : g`)}`,
      `Federweg: ${eq(`${l('s')} = 2 · ${l('L_0')} − ${l('L_0')} = ${l(`${p.L0} mm`)} = ${l(`${fmt(p.L0 / 10)} cm`)}`)}`,
      `a) ${eq(`${f('F')} = ${p.R} N/cm · ${fmt(p.L0 / 10)} cm = ${f(`<b>${fmt(F, 1)} N</b>`)}`)}`,
      `b) ${eq(`m = ${fmt(F, 1)} N : 9,81 m/s² = <b>${fmt(F / g)} kg</b>`)}`,
      'c) <b>Die Feder bleibt länger.</b> F = R · s gilt nur im elastischen Bereich. Danach ist die Feder bleibend (plastisch) verformt und die Waage unbrauchbar.',
    ];
  },
});

// ---------- as14: Feder schleudert Kugel hoch (93/10) ----------
type P14 = { R: number; s: number; m: number; h1: number };
const w14 = (p: P14) => {
  const Ws = (p.R * (p.s / 1000) ** 2) / 2, F = (p.m / 1000) * g, W1 = F * (p.h1 / 100);
  return { Ws, F, h: Ws / F, W1, v: Math.sqrt((2 * (Ws - W1)) / (p.m / 1000)) };
};
const AS14: Task = task<P14>({
  id: 'as14', karte: 'erhaltung', stufe: 3, familie: 'kette', title: 'Feder schleudert eine Kugel hoch (ohne Bild)', src: `${AP}93/10 (${G})`,
  gen: erst<P14>({ R: 600, s: 100, m: 500, h1: 30 }, () => {
    const p = { R: pick([400, 500, 600, 800]), s: pick([80, 100, 120]), m: pick([200, 250, 400, 500]), h1: 0 };
    return { ...p, h1: Math.max(15, Math.round((w14(p).h * 100 * pick([0.4, 0.5, 0.6])) / 5) * 5) };
  }),
  text: (p) => `Eine Druckfeder (R = ${p.R} N/m) steht senkrecht. Sie ist um ${l(`s = ${p.s} mm`)} zusammengedrückt. Darauf liegt eine Kugel mit m = ${p.m} g. Du lässt die Feder plötzlich los. Reibung und die Masse der Feder zählen nicht (${G}). Mach zuerst eine Skizze mit drei Zuständen: Start, unterwegs, ganz oben. a) Wie viel Energie steckt in der gespannten Feder? b) Wie hoch fliegt die Kugel, gemessen ab der Startlage? c) Wie schnell ist sie ${l(`${p.h1} cm`)} über der Startlage?`,
  loesungsbild: (p) => { const x = w14(p); return B.federschuss({ h: x.h, h1: p.h1 / 100 }, { s: `s = ${p.s} mm`, h: `h = ${fmt(x.h)} m`, h1: `${p.h1} cm`, v: `v = ${fmt(x.v)} m/s` }); },
  asks: (p) => { const x = w14(p); return [{ k: 'a) W_p der Feder', unit: 'J', v: x.Ws }, { k: 'b) h', unit: 'm', v: x.h }, { k: 'c) v', unit: 'm/s', v: x.v }]; },
  fehler: (p) => {
    const x = w14(p);
    return [
      { ask: 0, v: 2 * x.Ws, msg: 'Der Faktor 1/2 fehlt. Die Federkraft wächst von 0 bis F: W_p = R · s² : 2.' },
      { ask: 0, v: (p.R * p.s * p.s) / 2, msg: 'R steht in N/m. Dann muss s in m stehen.' },
      { ask: 0, v: (p.R * p.s) / 2000, msg: 's steht im Quadrat: W_p = R · s² : 2.' },
      { ask: 1, v: 2 * x.h, msg: 'Der Faktor 1/2 bei der Federenergie fehlt.' },
      { ask: 1, v: x.h / 1000, msg: 'Die Masse muss in kg stehen, nicht in g.' },
      { ask: 2, v: Math.sqrt((2 * x.Ws) / (p.m / 1000)), msg: `Auf ${p.h1} cm Höhe ist schon ein Teil Lageenergie. Zuerst m · g · h abziehen.` },
      { ask: 2, v: Math.sqrt((2 * x.W1) / (p.m / 1000)), msg: 'Das wäre die Geschwindigkeit nach einem Fall aus dieser Höhe. Hier zählt, was von der Federenergie übrig ist.' },
    ];
  },
  tipps: () => ['Federenergie wird zu Lageenergie. Unterwegs ist sie aufgeteilt in Lage- und Bewegungsenergie.', 'a) W_p = R · s² : 2 mit s in m. b) R · s² : 2 = m · g · h.', 'c) m · v² : 2 = Federenergie − m · g · h_1.'],
  loesung: (p) => {
    const x = w14(p), m = fmt(p.m / 1000, 3), h1 = fmt(p.h1 / 100);
    return [
      `${OHNE}${eq(`R · ${l('s')}² : 2 = m · g · ${l('h')}`)}`,
      `a) ${eq(`${w('W_p')} = ${p.R} N/m · (${fmt(p.s / 1000)} m)² : 2 = ${w(`<b>${fmt(x.Ws)} J</b>`)}`)}`,
      `b) ${eq(`${l('h')} = ${w('W_p')} : (m · g) = ${fmt(x.Ws)} J : (${m} kg · 9,81 m/s²) = ${l(`<b>${fmt(x.h)} m</b>`)}`)}`,
      `c) Lageenergie auf ${p.h1} cm: ${eq(`${m} kg · 9,81 m/s² · ${h1} m = ${w(`${fmt(x.W1)} J`)}`)}. Für die Bewegung bleiben ${eq(w(`${fmt(x.Ws)} J − ${fmt(x.W1)} J = ${fmt(x.Ws - x.W1)} J`))}.`,
      `${eq(`${w('v')} = √(2 · ${w('W_k')} : m) = √(2 · ${fmt(x.Ws - x.W1)} J : ${m} kg) = ${w(`<b>${fmt(x.v)} m/s</b>`)}`)}`,
    ];
  },
});

// ---------- as15: Fadenpendel, h aus dem Winkel (94/15) ----------
type P15 = { L: number; m: number; a0: number; a1: number };
const w15 = (p: P15) => {
  const h0 = p.L * (1 - Math.cos(grad(p.a0))), h1 = p.L * (1 - Math.cos(grad(p.a1)));
  return { h0, h1, W: p.m * g * h0, v: Math.sqrt(2 * g * h0), v1: Math.sqrt(2 * g * (h0 - h1)) };
};
const AS15: Task = task<P15>({
  id: 'as15', karte: 'erhaltung', stufe: 3, familie: 'kette', knobel: true, title: 'Fadenpendel: Höhe aus dem Winkel', src: `${AP}94/15 (${G})`,
  gen: erst<P15>({ L: 1.2, m: 0.8, a0: 45, a1: 30 }, () => ({ L: pick([0.8, 1, 1.2, 1.5, 2]), m: pick([0.5, 0.8, 1.2, 2]), a0: pick([40, 45, 50, 60]), a1: pick([15, 20, 25, 30]) })),
  draw: (p) => B.pendel(p, { l: `l = ${fmt(p.L)} m`, a0: `α_0 = ${p.a0}°`, a1: `α_1 = ${p.a1}°` }),
  loesungsbild: (p) => { const x = w15(p); return B.pendel(p, { l: `l = ${fmt(p.L)} m`, a0: `α_0 = ${p.a0}°`, a1: `α_1 = ${p.a1}°`, h0: `h_0 = ${fmt(x.h0, 3)} m`, h1: `h_1 = ${fmt(x.h1, 3)} m` }); },
  text: (p) => `Eine Kugel (m = ${fmt(p.m)} kg) hängt an einem dünnen Faden. Du lenkst sie um α_0 aus und lässt sie los. Luftwiderstand weglassen, ${G}. a) Wie hoch liegt die Kugel beim Start über dem tiefsten Punkt A? b) Welche Bewegungsenergie hat sie in A? c) Wie schnell ist sie in A? d) Wie schnell ist sie unterwegs bei α_1?`,
  asks: (p) => { const x = w15(p); return [{ k: 'a) h_0', unit: 'm', v: x.h0, d: 3 }, { k: 'b) W_k in A', unit: 'J', v: x.W }, { k: 'c) v in A', unit: 'm/s', v: x.v }, { k: 'd) v bei α_1', unit: 'm/s', v: x.v1 }]; },
  fehler: (p) => {
    const x = w15(p), c = p.L * Math.cos(grad(p.a0));
    return [
      { ask: 0, v: c, msg: 'l · cos α ist der Abstand von der Decke bis zur Kugel. Die Höhe über A ist der Rest: h = l − l · cos α.' },
      { ask: 0, v: p.L * Math.sin(grad(p.a0)), msg: 'l · sin α ist der waagrechte Abstand zur Mitte. Gesucht ist die Höhe.' },
      { ask: 1, v: p.m * x.h0, msg: 'g fehlt. W_p = m · g · h.' },
      { ask: 2, v: Math.sqrt(g * x.h0), msg: 'Die 2 fehlt: v = √(2 · g · h).' },
      { ask: 2, v: 2 * g * x.h0, msg: 'Das ist v². Noch die Wurzel ziehen.' },
      { ask: 3, v: Math.sqrt(2 * g * x.h1), msg: 'Es zählt der Höhenunterschied vom Start bis α_1: h_0 − h_1.' },
      { ask: 3, v: x.v - Math.sqrt(2 * g * x.h1), msg: 'Geschwindigkeiten darf man nicht abziehen. Rechne mit den Höhen (Energien).' },
    ];
  },
  tipps: () => ['Zeichne das rechtwinklige Dreieck: Faden = Hypotenuse, senkrechtes Stück = l · cos α.', 'h = l − l · cos α. Dann m · g · h_0 = m · v² : 2.', 'd) Von h_0 bis h_1 wird Lageenergie frei: v = √(2 · g · (h_0 − h_1)).'],
  loesung: (p) => {
    const x = w15(p);
    return [
      `${OHNE}${eq(`${l('h')} = ${l('l')} − ${l('l')} · cos α`)}, ${eq(`${w('v')} = √(2 · g · ${l('h')})`)}`,
      `a) ${eq(`${l('h_0')} = ${fmt(p.L)} m − ${fmt(p.L)} m · cos ${p.a0}° = ${l(`<b>${fmt(x.h0, 3)} m</b>`)}`)}`,
      `b) ${eq(`${w('W_k')} = m · g · ${l('h_0')} = ${fmt(p.m)} kg · 9,81 m/s² · ${fmt(x.h0, 3)} m = ${w(`<b>${fmt(x.W)} J</b>`)}`)}`,
      `c) ${eq(`${w('v')} = √(2 · 9,81 m/s² · ${fmt(x.h0, 3)} m) = ${w(`<b>${fmt(x.v)} m/s</b>`)}`)}. Die Masse kürzt sich.`,
      `d) ${eq(`${l('h_1')} = ${fmt(p.L)} m · (1 − cos ${p.a1}°) = ${l(`${fmt(x.h1, 3)} m`)}`)}, ${eq(`${w('v')} = √(2 · 9,81 m/s² · (${fmt(x.h0, 3)} − ${fmt(x.h1, 3)}) m) = ${w(`<b>${fmt(x.v1)} m/s</b>`)}`)}`,
    ];
  },
});

// ---------- as16: Wasserfall, Lageenergie wird Wärme, Tabelle (94/14) ----------
type P16 = { n: string; h: number; k: number; o: number[][] };
const CW = 4180; // J/(kg · K), TB S. 125
const FALL: [string, number][] = [['Fall 1', 50], ['Fall 2', 80], ['Fall 3', 120], ['Fall 4', 200], ['Fall 5', 300]];
const AS16: Task = task<P16>({
  id: 'as16', karte: 'erhaltung', stufe: 2, familie: 'bild', title: 'Wasserfall: Wie viel wärmer wird das Wasser?', src: `${AP}94/14; c nach Tabellenbuch S. 125`,
  gen: erst<P16>({ n: 'Fall 1', h: 50, k: 10, o: ord(4) }, () => { const [n, h] = pick(FALL); return { n, h, k: pick([2, 5, 10]), o: ord(4) }; }),
  text: (p) => 'Bei einem Wasserfall wird die Lageenergie am Schluss zu Wärme. Nimm an: Alle Wärme bleibt im Wasser. Fülle die Tabelle aus.' +
    tab(['Ort', 'Höhe h', 'Volumen', 'Energie W_p', 'Erwärmung Δt'], [[p.n, `${p.h} m`, '1 m³', 'a) ?', 'b) ?'], [p.n, `${p.h} m`, `${p.k} m³`, '–', 'c) ?'], ['Gedanke', 'd) ?', '1 m³', '–', '1 K']]) +
    `Hol die spezifische Wärmekapazität c von Wasser aus dem Tabellenbuch. ${G}, 1 m³ Wasser = 1000 kg.`,
  loesungsbild: (p) => B.wasserfall({ W: 'oben: W_p = m · g · h', Q: 'unten: Q = c · m · Δt', h: `h = ${p.h} m` }),
  asks: (p) => [
    { k: 'a) W_p', unit: 'kJ', v: g * p.h },
    { k: 'b) Δt', unit: 'K', v: (g * p.h) / CW, d: 3 },
    W(`c) Δt bei ${p.k} m³`, p.o[0], 'gleich gross wie bei b)', [
      [`${p.k}-mal so gross wie bei b)`, `${p.k}-mal mehr Energie, aber auch ${p.k}-mal mehr Wasser zum Erwärmen.`],
      [`${p.k}-mal kleiner als bei b)`, 'Mehr Wasser bringt auch mehr Energie mit. Beides gleicht sich aus.'],
      [`um ${p.k} K grösser als bei b)`, 'Das Volumen hat mit der Temperatur direkt nichts zu tun. Setze die Formeln gleich und kürze m.'],
    ]),
    { k: 'd) h für 1 K', unit: 'm', v: CW / g },
  ],
  fehler: (p) => [
    { ask: 0, v: g * p.h * 1000, msg: 'Das ist die Energie in J. Gefragt sind kJ.' },
    { ask: 0, v: p.h, msg: 'g fehlt. W_p = m · g · h.' },
    { ask: 1, v: (g * p.h) / 4.18, msg: 'c steht in kJ, W_p in J. Zuerst gleiche Einheiten nehmen. Fast 100 K oder mehr kann nicht stimmen.' },
    { ask: 1, v: CW / (g * p.h), msg: 'Du hast den Bruch verkehrt. Δt = Energie : (c · m).' },
    { ask: 3, v: 4.18 / g, msg: 'c steht in kJ/(kg · K). Rechne mit 4180 J/(kg · K).' },
  ],
  tipps: () => ['Tabellenbuch, Stoffwerte flüssige Stoffe: c von Wasser in kJ/(kg · K).', 'Lageenergie = Wärme: m · g · h = c · m · Δt.', 'Die Masse m kürzt sich weg: Δt = g · h : c. Für d) nach h umstellen.'],
  loesung: (p) => {
    const Wp = g * p.h, dt = Wp / CW;
    return [
      `${OHNE}${eq(`m · g · ${l('h')} = c · m · Δt`)} → ${eq(`Δt = g · ${l('h')} : c`)}`,
      `Tabellenbuch: ${eq('c = 4,18 kJ/(kg · K) = 4180 J/(kg · K)')}`,
      `a) ${eq(`${w('W_p')} = 1000 kg · 9,81 m/s² · ${p.h} m = ${w(`<b>${fmt(Wp, 1)} kJ</b>`)}`)}`,
      `b) ${eq(`Δt = 9,81 m/s² · ${p.h} m : 4180 J/(kg · K) = <b>${fmt(dt, 3)} K</b>`)}`,
      'c) <b>Gleich gross.</b> Die Masse kürzt sich weg.',
      `d) ${eq(`${l('h')} = c · Δt : g = 4180 J/(kg · K) · 1 K : 9,81 m/s² = ${l(`<b>${fmt(CW / g)} m</b>`)}`)}. Mechanische Energie gibt also nur wenig Erwärmung.`,
    ];
  },
});

// ---------- as17: Feder → Gleitstrecke → Rampe (94/19, rot) ----------
type P17 = { R: number; s: number; m: number; s1: number; al: number; mu: number };
const w17 = (p: P17) => {
  const m = p.m / 1000, Ws = (p.R * (p.s / 1000) ** 2) / 2, WR = p.mu * m * g * p.s1, Wk = Ws - WR;
  return { m, Ws, WR, Wk, v: Math.sqrt((2 * Wk) / m), h: Wk / (m * g * (1 + p.mu / Math.tan(grad(p.al)))), h0: Wk / (m * g) };
};
const AS17: Task = task<P17>({
  id: 'as17', karte: 'erhaltung', stufe: 3, familie: 'kette', knobel: true, title: 'Feder, Gleitstrecke, Rampe: Wie hoch kommt der Klotz?', src: `${AP}94/19 (${G})`,
  gen: erst<P17>({ R: 2500, s: 40, m: 100, s1: 1.5, al: 40, mu: 0.2 }, () => ({ R: pick([2000, 2500, 3000]), s: pick([40, 50]), m: pick([100, 120, 150]), s1: pick([0.8, 1, 1.2, 1.5]), al: pick([30, 35, 40, 45]), mu: pick([0.15, 0.2, 0.25]) })),
  draw: (p) => B.federRampe(p.al, { R: 'Feder gespannt', s1: `s_1 = ${fmt(p.s1)} m`, al: `α = ${p.al}°`, mu: `μ_G = ${fmt(p.mu)}` }),
  loesungsbild: (p) => B.federRampe(p.al, { R: 'Feder gespannt', s1: `s_1 = ${fmt(p.s1)} m`, al: `α = ${p.al}°`, mu: `μ_G = ${fmt(p.mu)}`, h: `h = ${fmt(w17(p).h)} m` }),
  text: (p) => `Eine Feder (R = ${p.R} N/m) ist um ${l(`s = ${p.s} mm`)} gespannt. Sie schiesst einen Klotz mit m = ${p.m} g ab. Er gleitet insgesamt ${l(`s_1 = ${fmt(p.s1)} m`)} waagrecht und rutscht dann eine Rampe hinauf, bis er stehen bleibt. Die Gleitreibungszahl ist überall gleich (Wert der Aufgabe), ${G}. a) Wie viel Energie gibt die Feder ab? b) Wie viel geht auf der waagrechten Strecke durch Reibung verloren? c) Wie schnell ist der Klotz am Anfang der Rampe? d) Welche Höhe h erreicht er?`,
  asks: (p) => { const x = w17(p); return [{ k: 'a) W_p der Feder', unit: 'J', v: x.Ws }, { k: 'b) W_R', unit: 'J', v: x.WR, d: 3 }, { k: 'c) v', unit: 'm/s', v: x.v }, { k: 'd) h', unit: 'm', v: x.h }]; },
  fehler: (p) => {
    const x = w17(p);
    return [
      { ask: 0, v: 2 * x.Ws, msg: 'Der Faktor 1/2 fehlt: W_p = R · s² : 2.' },
      { ask: 1, v: x.WR * 1000, msg: 'Die Masse muss in kg stehen, nicht in g.' },
      { ask: 1, v: p.mu * p.m / 1000 * p.s1, msg: 'g fehlt. F_N = m · g.' },
      { ask: 2, v: Math.sqrt((2 * x.Ws) / x.m), msg: 'Die Reibung auf der waagrechten Strecke fehlt. Zuerst W_R abziehen.' },
      { ask: 3, v: x.h0, msg: 'Auf der Rampe reibt der Klotz auch. Ein Teil der Energie wird dort zu Wärme.' },
      { ask: 3, v: x.h / Math.sin(grad(p.al)), msg: 'Das ist der Weg auf der Rampe. Gefragt ist die Höhe: h = Weg · sin α.' },
      { ask: 3, v: x.Wk / (x.m * g * (1 + p.mu / Math.sin(grad(p.al)))), msg: 'Auf der Rampe ist F_N kleiner: F_N = m · g · cos α.' },
    ];
  },
  tipps: () => [
    'Führe Buch über die Energie: Feder → minus Reibung waagrecht → Bewegung → Lage plus Reibung auf der Rampe.',
    'Waagrecht: W_R = μ_G · m · g · s_1. Danach m · v² : 2 = W_p − W_R.',
    'Rampe: Weg s_2 = h : sin α, F_N = m · g · cos α. Also W_k = m · g · h + μ_G · m · g · cos α · h : sin α. h ausklammern.',
  ],
  loesung: (p) => {
    const x = w17(p), m = fmt(x.m, 3), k = 1 + p.mu / Math.tan(grad(p.al));
    return [
      `${OHNE}${eq(`R · ${l('s')}² : 2 = ${w('W_R')} + ${w('W_k')}`)}, ${eq(`${w('W_k')} = m · g · ${l('h')} · (1 + μ_G : tan α)`)}`,
      `a) ${eq(`${w('W_p')} = ${p.R} N/m · (${fmt(p.s / 1000, 3)} m)² : 2 = ${w(`<b>${fmt(x.Ws)} J</b>`)}`)}`,
      `b) ${eq(`${w('W_R')} = ${fmt(p.mu)} · ${m} kg · 9,81 m/s² · ${fmt(p.s1)} m = ${w(`<b>${fmt(x.WR, 3)} J</b>`)}`)}`,
      `c) ${eq(`${w('W_k')} = ${fmt(x.Ws)} J − ${fmt(x.WR, 3)} J = ${w(`${fmt(x.Wk, 3)} J`)}`)}, ${eq(`${w('v')} = √(2 · ${fmt(x.Wk, 3)} J : ${m} kg) = ${w(`<b>${fmt(x.v)} m/s</b>`)}`)}`,
      `d) Reibung auf der Rampe: ${eq(`${w('W_R2')} = μ_G · m · g · cos α · ${l('h')} : sin α = μ_G · m · g · ${l('h')} : tan α`)}`,
      `${eq(`${l('h')} = ${fmt(x.Wk, 3)} J : (${m} kg · 9,81 m/s² · ${fmt(k, 3)}) = ${l(`<b>${fmt(x.h)} m</b>`)}`)}. Ohne Reibung auf der Rampe wären es ${fmt(x.h0)} m.`,
    ];
  },
});

export const AP_ENERGIE: Task[] = sauber([AS12, AS13, AS14, AS15, AS16, AS17]);
