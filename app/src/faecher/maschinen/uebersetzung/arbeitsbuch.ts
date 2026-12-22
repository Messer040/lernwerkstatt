// Lücken aus dem Abgleich mit dem Arbeitsbuch Physik 2018, S. 58 (22.12.2026):
// u52 Winkelschleifer rückwärts aus v_max, u53 Velo bis zur Fahrgeschwindigkeit, u54 Berggang und Schnellgang.
// Basis: Tabellenbuch Metall S. 269 (n_1 · z_1 = n_2 · z_2, i = n_1 : n_2 = z_2 : z_1). Eigene Situationen und Bilder.
import { task, type Task } from '../../../core/types';
import { eq, l, v } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../hilfe';
import { velo, winkelschleifer } from './arbeitsbuch-bilder';

const AP = 'nach Arbeitsbuch Physik ';
const PI = Math.PI;
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- u52: zulässige Motordrehzahl aus v_max (58/6) ----------
type P52 = { d: number; gross: number; v: number; z1: number; z2: number };
const w52 = (p: P52) => { const n2 = (p.v * 60) / ((PI * p.d) / 1000), i = p.z2 / p.z1; return { n2, i, n1: n2 * i, vg: (p.v * p.gross) / p.d }; };
const U52: Task = task<P52>({
  id: 'u52', karte: 'andere', stufe: 3, familie: 'umgekehrt', title: 'Winkelschleifer: Wie schnell darf der Motor drehen?', src: `${AP}58/6 (erweitert)`,
  gen: erst<P52>({ d: 176, gross: 230, v: 26, z1: 7, z2: 57 }, () => {
    const [d, gross] = pick([[115, 150], [125, 180], [150, 180], [180, 230]]), [z1, z2] = pick([[7, 57], [9, 45], [11, 41], [8, 38], [10, 43]]);
    return { d, gross, v: pick([20, 26, 30, 35, 40]), z1, z2 };
  }),
  draw: (p) => winkelschleifer(p, { d: `d = ${p.d}`, n1: 'n_1 = ?', n2: 'n_2', v: `v ≤ ${p.v} m/s` }),
  text: (p) => `Das Bild zeigt den Antrieb eines Winkelschleifers mit Polierteller. Am Rand des Tellers darf die Umfangsgeschwindigkeit nie grösser als ${v(p.v + ' m/s')} sein. Masse in mm. a) Wie schnell darf der Teller höchstens drehen? b) Übersetzung i? c) Wie schnell darf der Motor höchstens drehen? d) Jemand montiert einen Teller mit ${l('d = ' + p.gross + ' mm')} und lässt den Motor gleich schnell laufen. Wie gross ist v am Rand jetzt?`,
  asks: (p) => {
    const x = w52(p);
    return [
      { k: 'a) n_2', unit: '/min', v: x.n2, d: 0 },
      { k: 'b) i', unit: '', v: x.i, d: 2 },
      { k: 'c) n_1', unit: '/min', v: x.n1, d: 0 },
      { k: 'd) v', unit: 'm/s', v: x.vg, d: 1 },
    ];
  },
  fehler: (p) => {
    const x = w52(p);
    return [
      { ask: 0, v: x.n2 / 60, msg: 'Das sind Umdrehungen pro Sekunde. Für /min noch mal 60.' },
      { ask: 0, v: x.n2 * 2, msg: 'Du hast den Radius eingesetzt. v = π · d · n gilt mit dem Durchmesser.' },
      { ask: 1, v: 1 / x.i, msg: 'Kehrwert: i = z_2 : z_1 (getrieben : treibend). Das Ritzel am Motor treibt.' },
      { ask: 2, v: x.n2 / x.i, msg: 'Der Motor dreht schneller als der Teller: n_1 = n_2 · i.' },
      { ask: 3, v: p.v, msg: 'Das ist die Grenze. Bei gleicher Drehzahl läuft der Rand eines grösseren Tellers schneller.' },
      { ask: 3, v: (p.v * p.d) / p.gross, msg: 'Umgekehrt: grösserer Durchmesser, längerer Weg pro Umdrehung, also grösseres v.' },
    ];
  },
  tipps: () => [
    'Fang am Teller an und rechne rückwärts zum Motor: v → n_2 → n_1.',
    'n_2 = v : (π · d), d in m. Das gibt Umdrehungen pro Sekunde, mal 60 gibt /min.',
    'n_1 = n_2 · z_2 : z_1. Für d): gleiche Drehzahl, also wächst v im gleichen Verhältnis wie d.',
  ],
  loesung: (p) => {
    const x = w52(p);
    return [
      `Formel ohne Zahlen: ${eq(v('n_2') + ' = ' + v('v') + ' : (π · ' + l('d') + ')')} und ${eq(v('n_1') + ' = ' + v('n_2') + ' · z_2 : z_1')}`,
      `a) ${eq(v('n_2') + ' = ' + p.v + ' m/s · 60 s/min : (π · ' + fmt(p.d / 1000, 3) + ' m) = ' + v(fmt(x.n2, 0) + ' /min'))}`,
      `b) ${eq('i = z_2 : z_1 = ' + p.z2 + ' : ' + p.z1 + ' = <b>' + fmt(x.i, 2) + '</b>')} (ins Langsame)`,
      `c) ${eq(v('n_1') + ' = ' + fmt(x.n2, 0) + ' /min · ' + p.z2 + ' : ' + p.z1 + ' = ' + v(fmt(x.n1, 0) + ' /min'))}. Das ist eine Obergrenze, in der Praxis abrunden.`,
      `d) ${eq(v('v') + ' = ' + p.v + ' m/s · ' + p.gross + ' : ' + p.d + ' = ' + v(fmt(x.vg, 1) + ' m/s'))}. Das ist mehr als erlaubt.`,
      'Warnung: Nie eine grössere Scheibe montieren, als auf der Maschine steht. Sie kann zerspringen.',
    ];
  },
});

// ---------- u53: vom Treten zur Fahrgeschwindigkeit (58/7) ----------
type P53 = { z1: number; z2: number; d: number; t: number };
const w53 = (p: P53) => { const n1 = 60 / p.t, i = p.z2 / p.z1, n2 = n1 / i; return { n1, i, n2, v: (PI * p.d * n2 * 60) / 1e6, s: (PI * p.d) / i / 1000 }; };
const U53: Task = task<P53>({
  id: 'u53', karte: 'andere', stufe: 2, familie: 'kette', title: 'Velo: vom Treten zur Fahrgeschwindigkeit', src: `${AP}58/7`,
  gen: erst<P53>({ z1: 40, z2: 24, d: 650, t: 0.75 }, () => ({ z1: pick([36, 40, 44, 48]), z2: pick([13, 15, 18, 20, 24]), d: pick([650, 680, 700]), t: pick([0.75, 0.8, 1, 1.2]) })),
  draw: (p) => velo(p, { d: `d = ${p.d}`, n1: ['1 Umdr.', `in ${fmt(p.t)} s`], v: 'v = ?' }),
  text: () => 'Lies die Werte im Bild ab (Masse in mm). a) Wie viele Umdrehungen macht die Tretkurbel pro Minute? b) Übersetzung i? c) Drehzahl des Hinterrads? d) Wie schnell fährt das Velo? e) Wie weit kommst du mit einer Umdrehung der Kurbel?',
  asks: (p) => {
    const x = w53(p);
    return [
      { k: 'a) n_1', unit: '/min', v: x.n1, d: 1 },
      { k: 'b) i', unit: '', v: x.i, d: 3 },
      { k: 'c) n_2', unit: '/min', v: x.n2, d: 1 },
      { k: 'd) v', unit: 'km/h', v: x.v, d: 1 },
      { k: 'e) Weg', unit: 'm', v: x.s, d: 2 },
    ];
  },
  fehler: (p) => {
    const x = w53(p);
    return [
      { ask: 0, v: 60 * p.t, msg: 'Eine Umdrehung dauert so viele Sekunden. In 60 s passen 60 : t Umdrehungen.' },
      { ask: 0, v: 1 / p.t, msg: 'Das sind Umdrehungen pro Sekunde. Für /min noch mal 60.' },
      { ask: 1, v: 1 / x.i, msg: 'i = z_2 : z_1, also getrieben (hinten) : treibend (vorne). Ins Schnelle ist i kleiner als 1.' },
      { ask: 2, v: x.n1 * x.i, msg: 'Das kleine Ritzel hinten dreht schneller als die Kurbel: n_2 = n_1 : i.' },
      { ask: 3, v: (x.v * 1000) / 60, msg: 'Das sind m/min. Für km/h mal 60 und durch 1000.' },
      { ask: 3, v: x.v / 3.6, msg: 'Das sind m/s. Für km/h noch mal 3,6.' },
      { ask: 3, v: (PI * p.d * x.n1 * 60) / 1e6, msg: 'Auf der Strasse rollt das Hinterrad. Nimm n_2, nicht n_1.' },
      { ask: 4, v: (PI * p.d) / 1000, msg: 'So weit kommst du mit einer Umdrehung des Hinterrads. Die Kurbel dreht es aber 1 : i mal.' },
    ];
  },
  tipps: () => [
    'Der Weg: Kurbel → Kettenrad vorne → Kette → Ritzel hinten → Hinterrad → Strasse.',
    'n_1 = 60 : Zeit für 1 Umdrehung. i = z_2 : z_1. n_2 = n_1 : i.',
    'v = π · d · n_2 mit d in m gibt m/min. Mal 60 : 1000 gibt km/h.',
  ],
  loesung: (p) => {
    const x = w53(p), mm = (PI * p.d * x.n2) / 1000;
    return [
      `Formel ohne Zahlen: ${eq('i = z_2 : z_1')}, ${eq(v('n_2') + ' = ' + v('n_1') + ' : i')}, ${eq(v('v') + ' = π · ' + l('d') + ' · ' + v('n_2'))}`,
      `a) ${eq(v('n_1') + ' = 60 s/min : ' + fmt(p.t) + ' s = ' + v(fmt(x.n1, 1) + ' /min'))}`,
      `b) ${eq('i = ' + p.z2 + ' : ' + p.z1 + ' = <b>' + fmt(x.i, 3) + '</b>')} (ins Schnelle)`,
      `c) ${eq(v('n_2') + ' = ' + fmt(x.n1, 1) + ' /min : ' + fmt(x.i, 3) + ' = ' + v(fmt(x.n2, 1) + ' /min'))}`,
      `d) ${eq(v('v') + ' = π · ' + fmt(p.d / 1000, 2) + ' m · ' + fmt(x.n2, 1) + ' /min = ' + fmt(mm, 1) + ' m/min')}, ${eq(fmt(mm, 1) + ' · 60 : 1000 = ' + v(fmt(x.v, 1) + ' km/h'))}`,
      `e) ${eq('Weg = π · ' + l('d') + ' : i = π · ' + fmt(p.d / 1000, 2) + ' m : ' + fmt(x.i, 3) + ' = ' + l(fmt(x.s, 2) + ' m'))}. Diese Länge heisst Entfaltung.`,
    ];
  },
});

// ---------- u54: Berggang gegen Schnellgang, rückwärts von v zur Trittfrequenz (58/8), nur Text und Tabelle ----------
type P54 = { a: number; b: number; k: number; g: number; d: number; v: number; o: number[][] };
const w54 = (p: P54) => {
  const n2 = (p.v * 1e6) / 60 / (PI * p.d), ib = p.g / p.a, is = p.k / p.b;
  return { n2, ib, is, nb: n2 * ib, ns: n2 * is };
};
const U54: Task = task<P54>({
  id: 'u54', karte: 'andere', stufe: 3, familie: 'umgekehrt', title: 'Velo: Berggang gegen Schnellgang', src: `${AP}58/8`,
  gen: erst<P54>({ a: 40, b: 44, k: 16, g: 32, d: 700, v: 18, o: ord(4) }, () => {
    const [a, b] = pick([[34, 50], [36, 46], [40, 44], [30, 42]]), [k, g] = pick([[11, 32], [12, 28], [14, 34], [16, 32]]);
    return { a, b, k, g, d: pick([650, 680, 700]), v: pick([12, 15, 18, 20, 24]), o: ord(4) };
  }),
  text: (p) => 'Ein Velo hat eine Kettenschaltung:' + tab(['Ort', 'kleinstes Rad', 'grösstes Rad'], [['Tretkurbel (vorne)', `${p.a} Zähne`, `${p.b} Zähne`], ['Hinterrad (Ritzel)', `${p.k} Zähne`, `${p.g} Zähne`]]) +
    `Das Hinterrad hat ${l('d = ' + p.d + ' mm')}. Du fährst mit ${v(p.v + ' km/h')}. a) Welche Räder gehören zum leichtesten Berggang? b) Drehzahl des Hinterrads? c) Übersetzung im Berggang? Wie schnell musst du treten d) im Berggang, e) im grössten Schnellgang?`,
  asks: (p) => {
    const x = w54(p);
    const r = (y: number, z: number) => `vorne ${y}, hinten ${z}`;
    return [
      W('a) Berggang', p.o[0], r(p.a, p.g), [
        [r(p.b, p.k), 'Das ist der grösste Schnellgang: i ist am kleinsten, das Treten am schwersten.'],
        [r(p.a, p.k), 'Vorne klein stimmt. Hinten braucht es aber das grosse Ritzel, dann ist i = z_2 : z_1 am grössten.'],
        [r(p.b, p.g), 'Hinten gross stimmt. Vorne braucht es aber das kleine Kettenrad, dann ist i = z_2 : z_1 am grössten.'],
      ]),
      { k: 'b) n Hinterrad', unit: '/min', v: x.n2, d: 1 },
      { k: 'c) i Berggang', unit: '', v: x.ib, d: 3 },
      { k: 'd) n Berggang', unit: '/min', v: x.nb, d: 1 },
      { k: 'e) n Schnellgang', unit: '/min', v: x.ns, d: 1 },
    ];
  },
  fehler: (p) => {
    const x = w54(p);
    return [
      { ask: 1, v: x.n2 / 60, msg: 'Das sind Umdrehungen pro Sekunde. Für /min noch mal 60.' },
      { ask: 1, v: x.n2 * 3.6, msg: 'km/h zuerst in m/s umrechnen: durch 3,6.' },
      { ask: 2, v: 1 / x.ib, msg: 'Kehrwert: i = z_2 : z_1, also Ritzel hinten : Kettenrad vorne.' },
      { ask: 3, v: x.n2 / x.ib, msg: 'n_1 = n_2 · i, nicht geteilt. Prüfe: n_1 · z_1 = n_2 · z_2.' },
      { ask: 4, v: x.n2 / x.is, msg: 'n_1 = n_2 · i. Im Schnellgang dreht die Kurbel viel langsamer als das Hinterrad.' },
      { ask: 4, v: x.nb, msg: 'Das ist die Trittfrequenz im Berggang. Im Schnellgang: vorne gross, hinten klein.' },
    ];
  },
  tipps: () => [
    'Leicht treten heisst: viele Kurbelumdrehungen für wenig Weg. i = z_2 : z_1 muss gross sein.',
    'v in m/min: km/h · 1000 : 60. Dann n_2 = v : (π · d).',
    'Rückwärts zur Kurbel: n_1 = n_2 · i. Einmal mit i vom Berggang, einmal mit i vom Schnellgang.',
  ],
  loesung: (p) => {
    const x = w54(p), mm = (p.v * 1000) / 60;
    return [
      `Formel ohne Zahlen: ${eq(v('n_2') + ' = ' + v('v') + ' : (π · ' + l('d') + ')')}, ${eq('i = z_2 : z_1')}, ${eq(v('n_1') + ' = ' + v('n_2') + ' · i')}`,
      `a) Grösstes i: <b>vorne ${p.a}, hinten ${p.g}</b>. Schnellgang ist das Gegenteil: vorne ${p.b}, hinten ${p.k}.`,
      `b) ${eq(v('v') + ' = ' + p.v + ' · 1000 : 60 = ' + fmt(mm, 0) + ' m/min')}, ${eq(v('n_2') + ' = ' + fmt(mm, 0) + ' m/min : (π · ' + fmt(p.d / 1000, 2) + ' m) = ' + v(fmt(x.n2, 1) + ' /min'))}`,
      `c) ${eq('i = ' + p.g + ' : ' + p.a + ' = <b>' + fmt(x.ib, 3) + '</b>')}`,
      `d) ${eq(v('n_1') + ' = ' + fmt(x.n2, 1) + ' /min · ' + fmt(x.ib, 3) + ' = ' + v(fmt(x.nb, 1) + ' /min'))}`,
      `e) ${eq('i = ' + p.k + ' : ' + p.b + ' = ' + fmt(x.is, 3))}, ${eq(v('n_1') + ' = ' + fmt(x.n2, 1) + ' /min · ' + fmt(x.is, 3) + ' = ' + v(fmt(x.ns, 1) + ' /min'))}`,
      `Im Berggang trittst du ${fmt(x.nb / x.ns, 1)}-mal so schnell. Dafür brauchst du für die gleiche Leistung entsprechend weniger Kraft am Pedal.`,
    ];
  },
  loesungsbild: (p) => velo({ z1: p.a, z2: p.g, d: p.d }, { d: `d = ${p.d}`, n1: ['Berggang'], v: 'v' }),
});

export const ARBEITSBUCH: Task[] = sauber([U52, U53, U54]);
