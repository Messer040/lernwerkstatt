// Aufgaben f41–f50: Lücken aus dem Abgleich mit dem Arbeitsbuch Physik 2018 (Niveau-Check, 22.12.2026).
// Stanzen, Ringfläche, Auflageplatten, Scherstift, Auflagedruck, Rohr gegen Rundstahl, Rohrmast, Balkenquerschnitt, M_b-Verlauf.
// Basis: Tabellenbuch Metall S. 43–46 (p, τ_a, σ_b, W) und S. 379 (Schneidkraft F = S · τ_aB). Eigene Texte und Bilder.
// Beim ersten Aufruf die Zahlen des Arbeitsbuchs, geprüft in tests/festigkeit-ap-buch.test.ts.
import { task, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { dAus, kreis, wKreis } from './aufgaben';
import * as B from './bilder-ap';

const AP = 'nach Arbeitsbuch Physik ';
const FOZ = 'Formel ohne Zahlen: ';
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- Rechenwege (auch für den Test) ----------
/** Länge der Schnittlinie: gerade Kanten plus Halbkreis mit Radius r. */
export const schnittlinie = (geraden: number[], r: number) => geraden.reduce((s, x) => s + x, 0) + Math.PI * r;
/** Ringfläche mit d_1 = v · d_2: A = π : 4 · (v² − 1) · d_2². Gibt d_2. */
export const d2Ring = (A: number, v: number) => Math.sqrt((4 * A) / (Math.PI * (v * v - 1)));
/** Axiales Widerstandsmoment Rohr: W = π · (D⁴ − d⁴) : (32 · D), Tabellenbuch S. 46 */
export const wRohr = (D: number, d: number) => (Math.PI * (D ** 4 - d ** 4)) / (32 * D);
/** Kräfte aus dem M_b-Verlauf (N, m). */
export function ausVerlauf(p: { l: number; x1: number; x2: number; M1: number; M2: number }) {
  const FA = p.M1 / p.x1, FB = p.M2 / (p.l - p.x2), Fq = (p.M2 - p.M1) / (p.x2 - p.x1);
  return { FA, FB, F1: FA - Fq, F2: FB + Fq };
}

// ---------- f41: Lochen, welche Fläche wird abgeschert? (76/7) ----------
const F41: Task = task({
  id: 'f41', karte: 'scher', stufe: 2, familie: 'umgekehrt', title: 'Blech lochen: Welche Fläche wird abgeschert?', src: `${AP}76/7`,
  gen: erst({ d: 26, s: 4, F: 112, o: ord(4) }, () => {
    const d = pick([12, 16, 20, 25, 30, 40]), s = pick([1.5, 2, 3, 4]), tau = pick([280, 320, 360, 400]);
    return { d, s, F: Math.round((Math.PI * d * s * tau) / 1000), o: ord(4) };
  }),
  draw: (p) => B.stanze({ d: `⌀${p.d}`, s: `s = ${fmt(p.s)}`, F: `F = ${p.F} kN` }),
  text: (p) => `Ein Stempel locht ein Blech (Bild im Schnitt, Masse in mm). Bei ${f(`F = ${p.F} kN`)} wird das Blech durchgeschnitten. a) Welche Fläche wird abgeschert? b) Wie gross ist diese Fläche S? c) Wie gross ist die Scherfestigkeit τ_aB des Blechs?`,
  asks: (p) => {
    const S = Math.PI * p.d * p.s;
    return [
      W('a) Scherfläche', p.o[0], 'Mantelfläche des Lochs: π · d · s', [
        ['Kreisfläche des Lochs: π · d² : 4', 'Auf diese Fläche drückt der Stempel. Getrennt wird das Blech aber rundum am Rand des Lochs.'],
        ['Rechteck im Schnittbild: d · s', 'Das ist nur die Ansicht im Schnitt. Die Schnittlinie läuft rund um das Loch: π · d.'],
        ['Zwei Kreisflächen: 2 · π · d² : 4', 'Oben und unten wird nichts getrennt. Der Schnitt läuft am Rand durch die Blechdicke.'],
      ]),
      { k: 'b) S', unit: 'mm²', v: S, d: 1 },
      { k: 'c) τ_aB', unit: 'N/mm²', v: (p.F * 1000) / S, d: 0 },
    ];
  },
  fehler: (p) => [
    { ask: 1, v: kreis(p.d), msg: 'Das ist die Kreisfläche. Abgeschert wird der Rand: Umfang mal Blechdicke, S = π · d · s.' },
    { ask: 1, v: p.d * p.s, msg: 'Die Schnittlinie geht rund um das Loch. Nimm den Umfang π · d, nicht nur d.' },
    { ask: 2, v: (p.F * 1000) / kreis(p.d), msg: 'Mit der Kreisfläche gerechnet. Die Scherfläche ist der Mantel π · d · s.' },
    { ask: 2, v: p.F / (Math.PI * p.d * p.s), msg: 'F zuerst in N umrechnen: 1 kN = 1000 N.' },
  ],
  tipps: () => ['Fahr mit dem Finger der Schnittlinie nach. Sie ist ein Kreis, und sie geht durch die ganze Blechdicke.', 'S = Umfang · Blechdicke = π · d · s.', 'τ_aB = F : S, F in N.'],
  loesung: (p) => {
    const S = Math.PI * p.d * p.s;
    return [
      `${FOZ}${eq('S = π · ' + l('d') + ' · ' + l('s'))}, ${eq('τ_aB = ' + f('F') + ' : S')}`,
      'a) Abgeschert wird der <b>Rand des Lochs</b>. Rollt man ihn ab, gibt es einen Streifen: Länge π · d, Höhe s.',
      `b) ${eq(`S = π · ${p.d} mm · ${fmt(p.s)} mm = <b>${fmt(S, 1)} mm²</b>`)}`,
      `c) ${eq(`τ_aB = ${fmt(p.F * 1000)} N : ${fmt(S, 1)} mm² = <b>${fmt((p.F * 1000) / S, 0)} N/mm²</b>`)}`,
      'Mehr dazu (Schneidspalt, Schneidarbeit): Fertigung «Umformen und Schneiden».',
    ];
  },
  loesungsbild: (p) => B.stanze({ d: `⌀${p.d}`, s: `s = ${fmt(p.s)}`, F: `F = ${p.F} kN`, hervor: true }),
});

// ---------- f42: Stanzteil mit Halbkreis (77/13, eigene Kontur) ----------
const kontur = (p: { L: number; b: number; r: number }) => schnittlinie([p.L, p.b, p.b, p.L - 2 * p.r], p.r);
const F42: Task = task({
  id: 'f42', karte: 'scher', stufe: 3, familie: 'kette', title: 'Stanzteil mit Ausklinkung: Schneidkraft', src: `${AP}77/13 (eigene Kontur)`,
  gen: erst({ L: 80, b: 40, r: 15, s: 2, tau: 400, o: ord(3) }, () => ({
    L: pick([70, 80, 90, 100]), b: pick([40, 45, 50]), r: pick([12, 15, 18, 20]), s: pick([1, 1.5, 2, 3]), tau: pick([280, 320, 360, 400]), o: ord(3),
  })),
  draw: (p) => B.stanzteil(p),
  text: (p) => `Das Blechteil im Bild wird in einem Hub ausgeschnitten (Masse in mm, s = Blechdicke). Die Scherfestigkeit ist τ_aB = ${p.tau} N/mm². a) Wie lang ist die Schnittlinie U? b) Wie gross ist die Scherfläche S? c) Welche Schneidkraft F braucht die Presse? d) Die Ausklinkung wird grösser. Was passiert mit F?`,
  asks: (p) => {
    const U = kontur(p);
    return [
      { k: 'a) U', unit: 'mm', v: U, d: 1 },
      { k: 'b) S', unit: 'mm²', v: U * p.s, d: 1 },
      { k: 'c) F', unit: 'kN', v: (U * p.s * p.tau) / 1000, d: 1 },
      W('d) Schneidkraft', p.o[0], 'F wird grösser, weil die Schnittlinie länger wird', [
        ['F wird kleiner, weil die Teilfläche kleiner wird', 'Die Fläche des Teils zählt nicht. Es zählt die Schnittlinie: Der Bogen π · r ist länger als das gerade Stück 2 · r.'],
        ['F bleibt gleich, weil L und b gleich bleiben', 'Der Bogen π · r ersetzt das gerade Stück 2 · r und ist länger. Die Schnittlinie wächst.'],
      ]),
    ];
  },
  fehler: (p) => {
    const U = kontur(p), fl = p.L * p.b - (Math.PI * p.r * p.r) / 2, voll = 2 * p.L + 2 * p.b;
    return [
      { ask: 0, v: voll, msg: 'Die Ausklinkung fehlt. Oben fällt das Stück 2 · r weg, dafür kommt der Bogen π · r dazu.' },
      { ask: 0, v: voll + Math.PI * p.r, msg: 'Das gerade Stück 2 · r über der Ausklinkung wird nicht geschnitten. Zieh es ab.' },
      { ask: 0, v: U + Math.PI * p.r, msg: 'Du hast den ganzen Kreis genommen. Der Halbkreis hat die Länge π · r.' },
      { ask: 1, v: fl, msg: 'Das ist die Fläche des Teils von oben. Abgeschert wird der Rand: S = U · s.' },
      { ask: 2, v: (fl * p.tau) / 1000, msg: 'Du hast mit der Fläche des Teils gerechnet. Die Scherfläche ist U · s.' },
      { ask: 2, v: U * p.s * p.tau, msg: 'Das sind N. Gefragt ist kN: durch 1000.' },
    ];
  },
  tipps: () => ['Geh einmal rund um das Teil und zähl alle Kanten zusammen. Beginn unten links.', 'U = L + 2 · b + (L − 2 · r) + π · r.', 'S = U · s, dann F = S · τ_aB.'],
  loesung: (p) => {
    const U = kontur(p), S = U * p.s;
    return [
      `${FOZ}${eq('U = L + 2 · b + (L − 2 · r) + π · r')}, ${eq('S = U · s')}, ${eq(f('F') + ' = S · τ_aB')}`,
      `a) ${eq(`U = ${p.L} + 2 · ${p.b} + (${p.L} − 2 · ${p.r}) + π · ${p.r} = <b>${fmt(U, 1)} mm</b>`)}`,
      `b) ${eq(`S = ${fmt(U, 1)} mm · ${fmt(p.s)} mm = <b>${fmt(S, 1)} mm²</b>`)}`,
      `c) ${eq(`${f('F')} = ${fmt(S, 1)} mm² · ${p.tau} N/mm² = ${fmt(S * p.tau, 0)} N = <b>${fmt((S * p.tau) / 1000, 1)} kN</b>`)}`,
      `d) F wird grösser. Der Bogen (π · r = ${fmt(Math.PI * p.r, 1)} mm) ist länger als das gerade Stück (2 · r = ${2 * p.r} mm).`,
    ];
  },
  loesungsbild: (p) => B.stanzteil({ ...p, hervor: true }),
});

// ---------- f43: Ringfläche mit Bedingung (77/11), nur Text ----------
const F43: Task = task({
  id: 'f43', karte: 'flaeche', stufe: 3, familie: 'umgekehrt', title: 'Zapfen mit Ringfläche: d_1 und d_2 gesucht', src: `${AP}77/11`,
  gen: erst({ F: 50, pz: 400, v: 2 }, () => ({ F: pick([20, 30, 40, 60, 80]), pz: pick([250, 300, 400, 500, 800]), v: pick([1.5, 2, 2.5]) })),
  text: (p) => `Ein Zapfen steht senkrecht in einer Pfanne und drückt mit ${f(`F = ${p.F} kN`)} nach unten. Er ist unten ausgedreht: Nur der Ring zwischen dem Aussendurchmesser ${l('d_1')} und dem Innendurchmesser ${l('d_2')} liegt auf. Zulässig ist p_zul = ${p.pz} N/cm². Es soll ${l(`d_1 = ${fmt(p.v)} · d_2`)} sein. Skizziere zuerst die Ringfläche von unten. a) Welche Fläche A_erf braucht es? b) Wie gross ist d_2? c) Wie gross ist d_1?`,
  asks: (p) => {
    const A = (p.F * 1000) / p.pz, d2 = d2Ring(A, p.v) * 10;
    return [{ k: 'a) A_erf', unit: 'cm²', v: A, d: 1 }, { k: 'b) d_2', unit: 'mm', v: d2, d: 1 }, { k: 'c) d_1', unit: 'mm', v: p.v * d2, d: 1 }];
  },
  fehler: (p) => {
    const A = (p.F * 1000) / p.pz, d2 = d2Ring(A, p.v) * 10;
    return [
      { ask: 0, v: p.F / p.pz, msg: 'F in N einsetzen: 1 kN = 1000 N.' },
      { ask: 1, v: dAus(A) * 10, msg: 'Das wäre ein voller Kreis. Hier trägt nur der Ring: A = π : 4 · (d_1² − d_2²).' },
      { ask: 1, v: (dAus(A) * 10) / (p.v - 1), msg: '(d_1 − d_2)² ist nicht d_1² − d_2². Zuerst quadrieren, dann abziehen.' },
      { ask: 1, v: (dAus(A) * 10) / Math.sqrt(p.v - 1), msg: `Auch die Zahl quadrieren: d_1² = (${fmt(p.v)} · d_2)² = ${fmt(p.v * p.v)} · d_2².` },
      { ask: 1, v: d2 / 10, msg: 'Das sind cm. Gefragt sind mm: mal 10.' },
      { ask: 2, v: d2 / p.v, msg: 'd_1 ist der grössere Durchmesser: mal, nicht durch.' },
    ];
  },
  tipps: (p) => ['Es gibt zwei Unbekannte, aber auch zwei Bedingungen: die Fläche und das Verhältnis d_1 : d_2.', 'A = π : 4 · (d_1² − d_2²). Setz für d_1 das Vielfache von d_2 ein.', `d_1² = ${fmt(p.v * p.v)} · d_2², also bleibt A = π : 4 · ${fmt(p.v * p.v - 1)} · d_2².`],
  loesung: (p) => {
    const A = (p.F * 1000) / p.pz, k = p.v * p.v - 1, d2 = d2Ring(A, p.v);
    return [
      `${FOZ}${eq('A_erf = ' + f('F') + ' : p_zul')}, ${eq('A = π : 4 · (' + l('d_1') + '² − ' + l('d_2') + '²)')}`,
      `a) ${eq(`A_erf = ${fmt(p.F * 1000)} N : ${p.pz} N/cm² = <b>${fmt(A, 1)} cm²</b>`)}`,
      `d_1 einsetzen: ${eq(`A = π : 4 · ((${fmt(p.v)} · d_2)² − d_2²) = π : 4 · ${fmt(k)} · d_2²`)}`,
      `b) ${eq(`d_2 = √(4 · A : (${fmt(k)} · π)) = √(4 · ${fmt(A, 1)} cm² : (${fmt(k)} · π)) = ${fmt(d2, 3)} cm = <b>${fmt(d2 * 10, 1)} mm</b>`)}`,
      `c) ${eq(`d_1 = ${fmt(p.v)} · ${fmt(d2 * 10, 1)} mm = <b>${fmt(p.v * d2 * 10, 1)} mm</b>`)}`,
    ];
  },
  loesungsbild: (p) => {
    const d2 = d2Ring((p.F * 1000) / p.pz, p.v) * 10;
    return B.ringflaeche({ d1: `d_1 = ${fmt(p.v * d2, 1)}`, d2: `d_2 = ${fmt(d2, 1)}`, v: p.v });
  },
});

// ---------- f44: Auflagerkräfte, dann Auflageplatten (77/12, Auflagedruck 59/7–8) ----------
function lager44(p: { F: number; a: number; b: number; q: number }) {
  const L = p.a + p.b, FG = (p.q * (L + 0.3)) / 1000, FA = (p.F * p.b + (FG * L) / 2) / L;
  return { L, FG, FA, FB: p.F + FG - FA };
}
const F44: Task = task({
  id: 'f44', karte: 'flaeche', stufe: 3, familie: 'kette', title: 'Träger auf Mauern: Länge der Auflageplatten', src: `${AP}77/12`,
  gen: erst({ F: 160, a: 2, b: 3.6, q: 175, pz: 70, bp: 30 }, () => ({
    F: pick([60, 80, 100, 120]), a: pick([1.2, 1.5, 2]), b: pick([2.4, 3, 3.5, 4]), q: pick([140, 175, 220, 260]), pz: pick([70, 90, 120]), bp: pick([25, 30]),
  })),
  draw: (p) => B.traegerMauer({ F: `F = ${p.F} kN`, a: `${fmt(p.a)} m`, b: `${fmt(p.b)} m`, t: p.a / (p.a + p.b) }),
  text: (p) => `Ein Stahlträger liegt bei A und B auf zwei Mauern. Er ist ${fmt(p.a + p.b + 0.3, 2)} m lang und wiegt ${p.q} N pro Meter. Seine Gewichtskraft F_G greift in der Mitte an. Unter dem Träger liegen Stahlplatten. In Trägerrichtung messen sie ${p.bp} cm. Das Mauerwerk erträgt p_zul = ${p.pz} N/cm². a) Auflagerkraft F_A? b) Auflagerkraft F_B? c) Wie lang muss die Platte bei A quer zum Träger sein? d) Und die Platte bei B?`,
  asks: (p) => {
    const r = lager44(p), len = (Fk: number) => (Fk * 1000) / (p.pz * p.bp);
    return [
      { k: 'a) F_A', unit: 'kN', v: r.FA, d: 2 }, { k: 'b) F_B', unit: 'kN', v: r.FB, d: 2 },
      { k: 'c) l_A', unit: 'cm', v: len(r.FA), d: 1 }, { k: 'd) l_B', unit: 'cm', v: len(r.FB), d: 1 },
    ];
  },
  fehler: (p) => {
    const r = lager44(p), len = (Fk: number) => (Fk * 1000) / (p.pz * p.bp);
    return [
      { ask: 0, v: r.FB, msg: 'Hebel vertauscht. Für F_A nimmst du die Momente um B: Der Hebel von F ist der Abstand zu B.' },
      { ask: 0, v: (p.F + r.FG) / 2, msg: 'Halbieren geht nur, wenn F in der Mitte steht. Rechne mit den Momenten um B.' },
      { ask: 1, v: r.FA, msg: 'Das ist F_A. F_B = F + F_G − F_A.' },
      { ask: 2, v: (r.FA * 1000) / p.pz, msg: 'Das ist die Fläche in cm². Für die Länge noch durch die andere Seite der Platte teilen.' },
      { ask: 3, v: (r.FB * 1000) / p.pz, msg: 'Das ist die Fläche in cm². Für die Länge noch durch die andere Seite der Platte teilen.' },
      { ask: 2, v: len(r.FB), msg: 'Das ist die Platte bei B. Die Last steht näher bei A, dort braucht es die grössere Platte.' },
    ];
  },
  tipps: () => ['Zuerst die Auflagerkräfte, erst dann die Flächenpressung.', 'Momente um B: F_A · l = F · b + F_G · l : 2 (l = Abstand A bis B).', 'A_erf = F : p_zul, dann Länge = A_erf : Breite. Kräfte in N, Längen in cm.'],
  loesung: (p) => {
    const r = lager44(p), A = (r.FA * 1000) / p.pz, Bf = (r.FB * 1000) / p.pz;
    return [
      `${FOZ}${eq(f('F_A') + ' = (' + f('F') + ' · b + ' + f('F_G') + ' · l : 2) : l')}, ${eq('A_erf = ' + f('F') + ' : p_zul')}`,
      `Gewichtskraft: ${eq(`${f('F_G')} = ${p.q} N/m · ${fmt(r.L + 0.3, 2)} m = ${fmt(r.FG * 1000, 1)} N = ${fmt(r.FG, 3)} kN`)}`,
      `a) ${eq(`${f('F_A')} = (${p.F} kN · ${fmt(p.b)} m + ${fmt(r.FG, 3)} kN · ${fmt(r.L / 2, 2)} m) : ${fmt(r.L, 1)} m = <b>${fmt(r.FA, 2)} kN</b>`)}`,
      `b) ${eq(`${f('F_B')} = ${p.F} kN + ${fmt(r.FG, 3)} kN − ${fmt(r.FA, 2)} kN = <b>${fmt(r.FB, 2)} kN</b>`)}`,
      `c) ${eq(`A_erf = ${fmt(r.FA * 1000, 0)} N : ${p.pz} N/cm² = ${fmt(A, 1)} cm²`)}, ${eq(`l_A = ${fmt(A, 1)} cm² : ${p.bp} cm = <b>${fmt(A / p.bp, 1)} cm</b>`)}`,
      `d) ${eq(`A_erf = ${fmt(r.FB * 1000, 0)} N : ${p.pz} N/cm² = ${fmt(Bf, 1)} cm²`)}, ${eq(`l_B = ${fmt(Bf, 1)} cm² : ${p.bp} cm = <b>${fmt(Bf / p.bp, 1)} cm</b>`)}`,
      'Kontrolle: Die Last steht näher bei A. Darum ist F_A grösser und die Platte bei A länger.',
    ];
  },
});

// ---------- f45: Überlastkupplung mit Scherstift (77/14), nur Text ----------
const F45: Task = task({
  id: 'f45', karte: 'scher', stufe: 3, familie: 'kette', title: 'Überlastkupplung: Wie dick ist der Scherstift?', src: `${AP}77/14`,
  gen: erst({ P: 4, n: 200, D: 45, tz: 44, o: ord(3) }, () => {
    for (;;) {
      const p = { P: pick([1.5, 2.2, 3, 4, 5.5]), n: pick([180, 250, 400, 720]), D: pick([30, 35, 40, 50]), tz: pick([40, 44, 50, 60]), o: ord(3) };
      const d = dAus((2000 * 9550 * p.P) / p.n / p.D / p.tz / 2);
      if (d > 4 && d < 0.3 * p.D) return p; // Stift höchstens rund ein Drittel der Welle
    }
  }),
  text: (p) => `Zwei Wellenenden (${l(`D = ${p.D} mm`)}) sind mit einer Muffe verbunden. In jedem Wellenende steckt ein Stift quer durch Muffe und Welle. Bei Überlast schert ein Stift ab und schützt den Antrieb. Übertragen werden P = ${fmt(p.P)} kW bei n = ${p.n} 1/min. Zulässig sind τ_a zul = ${p.tz} N/mm². Skizziere zuerst den Schnitt quer durch einen Stift. a) An wie vielen Stellen wird ein Stift abgeschert? b) Torsionsmoment ${m('M_t')}? c) Umfangskraft ${f('F_u')} am Wellenumfang? d) Welchen Durchmesser ${l('d')} braucht der Stift mindestens?`,
  asks: (p) => {
    const M = (9550 * p.P) / p.n, Fu = (2000 * M) / p.D;
    return [
      W('a) Scherstellen', p.o[0], 'an zwei Stellen', [
        ['an einer Stelle', 'Der Stift geht ganz durch die Welle. Er tritt auf beiden Seiten in die Muffe über.'],
        ['an vier Stellen', 'Vier Stellen gibt es erst bei beiden Stiften zusammen. Jeder Stift überträgt aber das ganze Moment, nicht nur die Hälfte.'],
      ]),
      { k: 'b) M_t', unit: 'N·m', v: M, d: 1 },
      { k: 'c) F_u', unit: 'N', v: Fu, d: 0 },
      { k: 'd) d', unit: 'mm', v: dAus(Fu / p.tz / 2), d: 1 },
    ];
  },
  fehler: (p) => {
    const M = (9550 * p.P) / p.n, Fu = (2000 * M) / p.D;
    return [
      { ask: 1, v: M / 1000, msg: 'In M_t = 9550 · P : n setzt man P in kW ein. Das Resultat ist schon in N·m.' },
      { ask: 2, v: Fu / 2, msg: 'Der Hebel ist der Radius D : 2, nicht der Durchmesser.' },
      { ask: 2, v: Fu / 1000, msg: 'D zuerst in m umrechnen, dann wird F_u in N richtig.' },
      { ask: 3, v: dAus(Fu / p.tz), msg: 'Der Stift hat zwei Scherflächen. Pro Fläche wirkt nur die Hälfte: S_1 = S_erf : 2.' },
      { ask: 3, v: dAus(Fu / p.tz / 4), msg: 'Jeder Stift überträgt das ganze Moment. Rechne mit zwei Scherflächen, nicht mit vier.' },
    ];
  },
  tipps: () => ['Reihenfolge: Leistung → Moment → Kraft am Umfang → Scherfläche → Durchmesser.', 'M_t = 9550 · P : n (P in kW, n in 1/min). F_u = M_t : (D : 2).', 'Zweischnittig: S_erf = F_u : τ_a zul, S_1 = S_erf : 2, d = √(4 · S_1 : π).'],
  loesung: (p) => {
    const M = (9550 * p.P) / p.n, Fu = (2000 * M) / p.D, S = Fu / p.tz, d = dAus(S / 2);
    return [
      `${FOZ}${eq(m('M_t') + ' = 9550 · P : n')}, ${eq(f('F_u') + ' = 2 · ' + m('M_t') + ' : D')}, ${eq('S_erf = ' + f('F_u') + ' : τ_a zul')}, ${eq('d = √(4 · S_erf : (2 · π))')}`,
      'a) Der Stift geht ganz durch. Er wird an <b>zwei Stellen</b> abgeschert (zweischnittig).',
      `b) ${eq(`${m('M_t')} = 9550 · ${fmt(p.P)} : ${p.n} = <b>${fmt(M, 1)} N·m</b>`)}`,
      `c) ${eq(`${f('F_u')} = 2 · ${fmt(M, 1)} N·m : ${fmt(p.D / 1000, 3)} m = <b>${fmt(Fu, 0)} N</b>`)}`,
      `d) ${eq(`S_erf = ${fmt(Fu, 0)} N : ${p.tz} N/mm² = ${fmt(S, 1)} mm²`)}, pro Scherfläche ${fmt(S / 2, 1)} mm²`,
      `${eq(`d = √(4 · ${fmt(S / 2, 1)} mm² : π) = <b>${fmt(d, 1)} mm</b>`)}`,
      'Ein viel dickerer Stift wäre falsch: Er würde bei Überlast nicht brechen, und der Antrieb geht kaputt.',
    ];
  },
  loesungsbild: (p) => B.scherstift({ D: `⌀${p.D}`, d: `d = ${fmt(dAus((2000 * 9550 * p.P) / p.n / p.D / p.tz / 2), 1)}` }),
});

// ---------- f46: Auflagedruck im Kopf, Tabelle (59/3–4) ----------
const F46: Task = task({
  id: 'f46', karte: 'flaeche', stufe: 1, familie: 'schaetzen', title: 'Kopfrechnen: Körner, Zirkel, Maschinenfuss', src: `${AP}59/3, 59/4`,
  gen: erst({ FK: 500, FZ: 0.8, FM: 20, AM: 200, o: ord(3) }, () => {
    const AM = pick([100, 200, 400]);
    return { FK: pick([300, 400, 600]), FZ: pick([0.5, 0.6, 1.2]), FM: (AM * pick([0.5, 1, 2])) / 10, AM, o: ord(3) };
  }),
  text: (p) => `Rechne ohne Taschenrechner den Auflagedruck p in N/mm².${tab(['Teil', 'Kraft F', 'Auflagefläche A'], [
    ['Körner beim Schlag', `${p.FK} N`, '0,1 mm²'], ['Zirkelspitze', `${fmt(p.FZ)} N`, '0,01 mm²'], ['Maschinenfuss', `${fmt(p.FM)} kN`, `${p.AM} cm²`],
  ])}a) p beim Körner? b) p bei der Zirkelspitze? c) p beim Maschinenfuss? d) Warum macht der Körner eine Vertiefung in Stahl, der Maschinenfuss aber nicht?`,
  asks: (p) => [
    { k: 'a) p Körner', unit: 'N/mm²', v: p.FK / 0.1 },
    { k: 'b) p Zirkel', unit: 'N/mm²', v: p.FZ / 0.01 },
    { k: 'c) p Fuss', unit: 'N/mm²', v: (p.FM * 1000) / (p.AM * 100) },
    W('d) Grund', p.o[0], 'Beim Körner ist die Kraft pro Fläche viel grösser', [
      ['Beim Körner ist die Kraft in Newton viel grösser', 'Nein, der Maschinenfuss drückt mit mehr Kraft. Entscheidend ist die winzige Fläche.'],
      ['Beim Körner ist die Auflagefläche viel grösser', 'Umgekehrt: Die Spitze hat fast keine Fläche. Darum wird p riesig.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: p.FK * 0.1, msg: 'p = F : A. Durch 0,1 teilen heisst mal 10.' },
    { ask: 0, v: p.FK / 0.01, msg: 'Eine Stelle zu viel: Durch 0,1 teilen heisst mal 10.' },
    { ask: 1, v: p.FZ * 0.01, msg: 'p = F : A. Durch 0,01 teilen heisst mal 100.' },
    { ask: 1, v: p.FZ / 0.1, msg: 'Durch 0,01 teilen heisst mal 100, nicht mal 10.' },
    { ask: 2, v: (p.FM * 1000) / p.AM, msg: 'Das sind N/cm². 1 cm² = 100 mm², also noch durch 100.' },
    { ask: 2, v: p.FM / (p.AM * 100), msg: 'F in N einsetzen: 1 kN = 1000 N.' },
  ],
  tipps: () => ['p = F : A. Kleine Fläche gibt grossen Druck.', 'Durch 0,1 teilen = mal 10. Durch 0,01 teilen = mal 100.', '1 kN = 1000 N und 1 cm² = 100 mm².'],
  loesung: (p) => [
    `${FOZ}${eq('p = ' + f('F') + ' : A')}`,
    `a) ${eq(`p = ${p.FK} N : 0,1 mm² = ${p.FK} · 10 = <b>${fmt(p.FK * 10)} N/mm²</b>`)}`,
    `b) ${eq(`p = ${fmt(p.FZ)} N : 0,01 mm² = ${fmt(p.FZ)} · 100 = <b>${fmt(p.FZ * 100)} N/mm²</b>`)}`,
    `c) ${eq(`p = ${fmt(p.FM * 1000)} N : ${fmt(p.AM * 100)} mm² = <b>${fmt((p.FM * 10) / p.AM)} N/mm²</b>`)}`,
    'd) Der Körner drückt auf eine winzige Fläche. Der Druck liegt weit über der Streckgrenze von Baustahl (z. B. S235JR: 235 N/mm²). Der Stahl gibt nach.',
  ],
});

// ---------- f47: Rohr gegen Rundstahl mit gleicher Fläche (81/p1) ----------
const F47: Task = task({
  id: 'f47', karte: 'biegung', stufe: 2, familie: 'waswaere', title: 'Rohr oder Rundstahl bei gleicher Fläche?', src: `${AP}81/p1`,
  gen: erst({ D: 40, s: 2, o: ord(5) }, () => ({ D: pick([30, 40, 50, 60]), s: pick([2, 3, 4]), o: ord(5) })),
  draw: (p) => { const di = p.D - 2 * p.s; return B.rohrUndStab({ D: p.D, di, d: dAus(kreis(p.D) - kreis(di)), dText: 'd = ?' }); },
  text: (p) => `Ein Rohr (${l(`D = ${p.D} mm`)}, Wanddicke ${l(`s = ${p.s} mm`)}) und ein Rundstahl haben die gleiche Querschnittsfläche. Beide sind also gleich schwer pro Meter. a) Entscheide zuerst ohne Rechnen: Was gilt für das axiale Widerstandsmoment W? Dann rechne nach: b) Fläche S? c) Durchmesser d des Rundstahls? d) W des Rohrs (Formel im Tabellenbuch S. 46)? e) W des Rundstahls?`,
  asks: (p) => {
    const di = p.D - 2 * p.s, S = kreis(p.D) - kreis(di), d = dAus(S);
    return [
      W('a) Vergleich', p.o[0], 'Das Rohr hat das grössere W', [
        ['Der Rundstahl hat das grössere W', 'Umgekehrt. Beim Rundstahl liegt viel Werkstoff in der Mitte. Dort hilft er gegen Biegung fast nicht.'],
        ['Beide haben das gleiche W', 'Gleiche Fläche heisst nur gleiche Masse und gleiche Zugkraft. Bei Biegung zählt, wie weit aussen der Werkstoff liegt.'],
        ['Es kommt auf den Werkstoff an', 'W hängt nur von Form und Grösse des Querschnitts ab. Der Werkstoff steckt in σ_b zul.'],
        ['Es kommt auf die Länge an', 'Die Länge steckt im Biegemoment M_b, nicht im Widerstandsmoment W.'],
      ]),
      { k: 'b) S', unit: 'mm²', v: S, d: 1 },
      { k: 'c) d', unit: 'mm', v: d, d: 1 },
      { k: 'd) W Rohr', unit: 'mm³', v: wRohr(p.D, di), d: 0 },
      { k: 'e) W Rundstahl', unit: 'mm³', v: wKreis(d), tol: 0.03, d: 0 },
    ];
  },
  fehler: (p) => {
    const di = p.D - 2 * p.s, d = dAus(kreis(p.D) - kreis(di));
    return [
      { ask: 1, v: kreis(p.D) - kreis(p.D - p.s), msg: 'Die Wand gibt es links und rechts: Innendurchmesser = D − 2 · s.' },
      { ask: 1, v: kreis(p.D), msg: 'Das ist der volle Kreis. Zieh das Loch ab.' },
      { ask: 3, v: wKreis(p.D) - wKreis(di), msg: 'Man darf die zwei W nicht abziehen. Beim Rohr gilt W = π · (D⁴ − d⁴) : (32 · D).' },
      { ask: 3, v: 2 * wRohr(p.D, di), msg: 'Das ist W_p für Torsion (16 · D). Für Biegung steht 32 · D unten.' },
      { ask: 4, v: 2 * wKreis(d), msg: 'Das ist W_p für Torsion (: 16). Für Biegung gilt W = π · d³ : 32.' },
    ];
  },
  tipps: () => ['Bei Biegung ist die Spannung aussen am grössten und in der Mitte null.', 'S = π : 4 · (D² − d²) mit d = D − 2 · s. Rundstahl: d = √(4 · S : π).', 'Rohr: W = π · (D⁴ − d⁴) : (32 · D). Rundstahl: W = π · d³ : 32.'],
  loesung: (p) => {
    const di = p.D - 2 * p.s, S = kreis(p.D) - kreis(di), d = dAus(S), WR = wRohr(p.D, di), WV = wKreis(d);
    return [
      `${FOZ}${eq('W = π · (' + l('D') + '⁴ − ' + l('d') + '⁴) : (32 · ' + l('D') + ')')} (Rohr), ${eq('W = π · ' + l('d') + '³ : 32')} (Rundstahl)`,
      'a) <b>Das Rohr</b> hat das grössere W. Sein Werkstoff liegt weit aussen, wo die Biegespannung gross ist.',
      `b) Innendurchmesser ${p.D} − 2 · ${p.s} = ${di} mm. ${eq(`S = π : 4 · (${p.D}² − ${di}²) mm² = <b>${fmt(S, 1)} mm²</b>`)}`,
      `c) ${eq(`d = √(4 · ${fmt(S, 1)} mm² : π) = <b>${fmt(d, 1)} mm</b>`)}`,
      `d) ${eq(`W = π · (${p.D}⁴ − ${di}⁴) mm⁴ : (32 · ${p.D} mm) = <b>${fmt(WR, 0)} mm³</b>`)}`,
      `e) ${eq(`W = π · (${fmt(d, 1)} mm)³ : 32 = <b>${fmt(WV, 0)} mm³</b>`)}`,
      `Bei gleichem Gewicht erträgt das Rohr rund ${fmt(WR / WV, 1)}-mal so viel Biegemoment.`,
    ];
  },
});

// ---------- f48: Rohrmast (81/8), nur Text, W aus dem Tabellenbuch ----------
const F48: Task = task({
  id: 'f48', karte: 'biegung', stufe: 2, familie: 'umgekehrt', title: 'Rohrmast: Wie stark darf man oben ziehen?', src: `${AP}81/8`,
  gen: erst({ D: 292, di: 278, L: 6, sz: 100 }, () => {
    const D = pick([114, 140, 168, 219]);
    return { D, di: D - 2 * pick([4, 5, 6]), L: pick([3, 4, 5, 6]), sz: pick([80, 100, 120, 140]) };
  }),
  text: (p) => `Ein Rohrmast steht senkrecht und ist unten fest eingespannt. Aussendurchmesser ${l(`D = ${p.D} mm`)}, Innendurchmesser ${l(`d = ${p.di} mm`)}, freie Höhe ${l(`l = ${p.L} m`)}. Am oberen Ende zieht eine Kraft waagrecht. Zulässig ist σ_b zul = ${p.sz} N/mm². Such die Formel für W im Tabellenbuch (S. 46). Mach eine Skizze. a) Axiales Widerstandsmoment W? b) Zulässiges Biegemoment ${m('M_b')}? c) Zulässige Kraft ${f('F')}?`,
  asks: (p) => {
    const Wx = wRohr(p.D, p.di), M = (Wx * p.sz) / 1e6;
    return [{ k: 'a) W', unit: 'mm³', v: Wx, d: 0 }, { k: 'b) M_b', unit: 'kN·m', v: M, d: 2 }, { k: 'c) F', unit: 'N', v: (M * 1000) / p.L, d: 0 }];
  },
  fehler: (p) => {
    const Wx = wRohr(p.D, p.di), M = (Wx * p.sz) / 1e6;
    return [
      { ask: 0, v: wKreis(p.D) - wKreis(p.di), msg: 'D³ − d³ ist beim Rohr falsch. Es gilt W = π · (D⁴ − d⁴) : (32 · D).' },
      { ask: 0, v: 2 * Wx, msg: 'Das ist W_p (Torsion) mit 16 · D. Für Biegung steht 32 · D unten.' },
      { ask: 0, v: wKreis(p.D), msg: 'Das ist ein voller Stab. Beim Rohr das Loch berücksichtigen: D⁴ − d⁴.' },
      { ask: 2, v: (4 * M * 1000) / p.L, msg: 'F · l : 4 gilt für zwei Stützen. Der Mast ist einseitig eingespannt: M_b = F · l.' },
      { ask: 2, v: M / p.L, msg: 'Das sind kN. Gefragt sind N: mal 1000.' },
    ];
  },
  tipps: () => ['Der Mast ist ein Kragträger, der senkrecht steht. Wo ist M_b am grössten?', 'Rohr: W = π · (D⁴ − d⁴) : (32 · D). M_b zul = W · σ_b zul.', 'Eingespannt: M_b = F · l, also F = M_b : l. 1 kN·m = 1 000 000 N·mm.'],
  loesung: (p) => {
    const Wx = wRohr(p.D, p.di), M = (Wx * p.sz) / 1e6;
    return [
      `${FOZ}${eq('W = π · (' + l('D') + '⁴ − ' + l('d') + '⁴) : (32 · ' + l('D') + ')')}, ${eq(m('M_b') + ' = W · σ_b zul')}, ${eq(f('F') + ' = ' + m('M_b') + ' : ' + l('l'))}`,
      `a) ${eq(`W = π · (${p.D}⁴ − ${p.di}⁴) mm⁴ : (32 · ${p.D} mm) = <b>${fmt(Wx, 0)} mm³</b>`)}`,
      `b) ${eq(`${m('M_b')} = ${fmt(Wx, 0)} mm³ · ${p.sz} N/mm² = ${fmt(Wx * p.sz, 0)} N·mm = <b>${fmt(M, 2)} kN·m</b>`)}`,
      `c) ${eq(`${f('F')} = ${fmt(M * 1000, 0)} N·m : ${p.L} m = <b>${fmt((M * 1000) / p.L, 0)} N</b>`)}`,
      'Ältere Formel: W ≈ (D⁴ − d⁴) : (10 · D). Sie gibt rund 2 % mehr, weil 32 : π = 10,19 auf 10 gerundet ist.',
    ];
  },
  loesungsbild: (p) => B.mast({ F: 'F', l: `l = ${p.L} m`, D: `⌀${p.D}`, d: `⌀${p.di}` }),
});

// ---------- f49: Balkenquerschnitt mit h : b = 2 : 1 und quadratisch (81/3, 81/4), nur Text ----------
const F49: Task = task({
  id: 'f49', karte: 'biegung', stufe: 3, familie: 'umgekehrt', title: 'Holzbalken: hochkant 2 : 1 oder quadratisch?', src: `${AP}81/3, 81/4`,
  gen: erst({ M: 1800, sz: 6 }, () => ({ M: pick([900, 1200, 1500, 2400, 3000]), sz: pick([6, 8, 10]) })),
  text: (p) => `Ein Holzbalken muss das Biegemoment ${m(`M_b = ${fmt(p.M)} N·m`)} aufnehmen. Zulässig ist σ_b zul = ${p.sz} N/mm² (Wert der Aufgabe). a) Welches Widerstandsmoment W_erf braucht es? b) Variante 1 steht hochkant mit ${l('h : b = 2 : 1')}. Wie gross muss die Höhe h sein? c) Variante 2 ist quadratisch. Wie gross muss die Kante a sein? d) Welche Querschnittsfläche spart Variante 1 gegenüber Variante 2, in Prozent?`,
  asks: (p) => {
    const Wn = (p.M * 1000) / p.sz, h = Math.cbrt(12 * Wn), a = Math.cbrt(6 * Wn);
    return [
      { k: 'a) W_erf', unit: 'cm³', v: Wn / 1000 },
      { k: 'b) h', unit: 'mm', v: h, d: 1 },
      { k: 'c) a', unit: 'mm', v: a, d: 1 },
      { k: 'd) Ersparnis', unit: '%', v: 100 * (1 - (h * h) / 2 / (a * a)), tol: 0.05, d: 1 },
    ];
  },
  fehler: (p) => {
    const Wn = (p.M * 1000) / p.sz, h = Math.cbrt(12 * Wn), a = Math.cbrt(6 * Wn);
    return [
      { ask: 0, v: Wn, msg: 'Das sind mm³. 1 cm³ = 1000 mm³.' },
      { ask: 0, v: p.M / p.sz / 1000, msg: 'M_b zuerst in N·mm umrechnen: mal 1000.' },
      { ask: 1, v: a, msg: 'Das gilt für b = h. Hier ist b = h : 2, also W = h³ : 12.' },
      { ask: 1, v: h / 2, msg: 'Das ist die Breite b. Gefragt ist die Höhe h.' },
      { ask: 1, v: Math.cbrt(3 * Wn), msg: 'b ist die Hälfte von h, nicht das Doppelte: b = h : 2.' },
      { ask: 2, v: h, msg: 'Das ist die Höhe von Variante 1. Beim Quadrat gilt W = a³ : 6.' },
      { ask: 3, v: (100 * (h * h)) / 2 / (a * a), msg: 'So viel Fläche braucht Variante 1. Gefragt ist, was man spart: 100 % minus diesen Wert.' },
    ];
  },
  tipps: () => ['W = b · h² : 6 hat zwei Unbekannte. Das Verhältnis gibt dir die zweite Gleichung.', 'b = h : 2 einsetzen: W = h³ : 12. Quadrat: W = a³ : 6.', 'Umstellen mit der dritten Wurzel: h = ∛(12 · W), a = ∛(6 · W).'],
  loesung: (p) => {
    const Wn = (p.M * 1000) / p.sz, h = Math.cbrt(12 * Wn), a = Math.cbrt(6 * Wn);
    return [
      `${FOZ}${eq('W_erf = ' + m('M_b') + ' : σ_b zul')}, ${eq('W = b · h² : 6')}`,
      `a) ${eq(`W_erf = ${fmt(p.M * 1000)} N·mm : ${p.sz} N/mm² = ${fmt(Wn, 0)} mm³ = <b>${fmt(Wn / 1000, 1)} cm³</b>`)}`,
      `b) b = h : 2 einsetzen: ${eq('W = (h : 2) · h² : 6 = h³ : 12')}, ${eq(`h = ∛(12 · ${fmt(Wn, 0)} mm³) = <b>${fmt(h, 1)} mm</b>`)} (b = ${fmt(h / 2, 1)} mm)`,
      `c) ${eq('W = a · a² : 6 = a³ : 6')}, ${eq(`a = ∛(6 · ${fmt(Wn, 0)} mm³) = <b>${fmt(a, 1)} mm</b>`)}`,
      `d) ${fmt((h * h) / 2, 0)} mm² gegen ${fmt(a * a, 0)} mm²: Ersparnis <b>${fmt(100 * (1 - (h * h) / 2 / (a * a)), 1)} %</b>`,
      'Hochkant braucht weniger Holz, weil h im Quadrat zählt.',
    ];
  },
  loesungsbild: (p) => { const Wn = (p.M * 1000) / p.sz, h = Math.cbrt(12 * Wn); return B.balkenVergleich({ b: h / 2, h, a: Math.cbrt(6 * Wn) }); },
});

// ---------- f50: M_b-Verlauf lesen und Kräfte bestimmen (79/2, 80/2 c, 80/7 umgekehrt) ----------
const VERLAUF = [
  { l: 1, x1: 0.2, x2: 0.7, M1: 300, M2: 450 }, { l: 1, x1: 0.4, x2: 0.8, M1: 400, M2: 300 }, { l: 1.2, x1: 0.3, x2: 0.8, M1: 450, M2: 500 },
  { l: 1.2, x1: 0.4, x2: 1, M1: 600, M2: 450 }, { l: 1, x1: 0.2, x2: 0.5, M1: 200, M2: 350 }, { l: 0.8, x1: 0.2, x2: 0.6, M1: 250, M2: 150 },
];
const F50: Task = task({
  id: 'f50', karte: 'biegung', stufe: 3, familie: 'bild', title: 'Aus dem M_b-Verlauf zu den Kräften', src: `${AP}79/2, 80/7 (umgekehrt gefragt)`,
  gen: () => pick(VERLAUF),
  draw: (p) => B.mbVerlauf(p),
  text: () => 'Eine Welle liegt auf den Lagern A und B und trägt zwei Zahnräder. Bekannt ist nur der Verlauf des Biegemoments (Bild). a) Lies das grösste Biegemoment ab. b) Wie gross ist die Lagerkraft F_A? c) Wie gross ist die Lagerkraft F_B? d) Wie gross ist die Kraft F_1?',
  asks: (p) => {
    const r = ausVerlauf(p);
    return [
      { k: 'a) M_b max', unit: 'N·m', v: Math.max(p.M1, p.M2), tol: 0.03 },
      { k: 'b) F_A', unit: 'N', v: r.FA, tol: 0.03, d: 0 }, { k: 'c) F_B', unit: 'N', v: r.FB, tol: 0.03, d: 0 }, { k: 'd) F_1', unit: 'N', v: r.F1, tol: 0.03, d: 0 },
    ];
  },
  fehler: (p) => {
    const r = ausVerlauf(p);
    return [
      { ask: 0, v: Math.min(p.M1, p.M2), msg: 'Das ist der Wert unter der anderen Kraft. Such die höchste Stelle.' },
      { ask: 1, v: p.M1 * p.x1, msg: 'Umstellen: M_b1 = F_A · x_1, also F_A = M_b1 : x_1.' },
      { ask: 1, v: p.M2 / p.x2, msg: 'Links von x_2 wirkt auch F_1. Nimm den Wert unter F_1: Dort wirkt links nur F_A.' },
      { ask: 2, v: p.M2 / p.x2, msg: 'Der Hebel von F_B ist der Abstand von B bis F_2, nicht der Abstand von A.' },
      { ask: 3, v: r.FA, msg: 'Das ist F_A. F_1 bekommst du aus M_b2 = F_A · x_2 − F_1 · (x_2 − x_1).' },
      { ask: 3, v: r.F2, msg: 'Das ist F_2. Gefragt ist F_1.' },
    ];
  },
  tipps: () => ['Vom Lager A bis zu F_1 wirkt links nur F_A. Dort gilt M_b = F_A · x.', 'F_A = M_b1 : x_1. Von rechts gleich: F_B = M_b2 : (l − x_2).', 'Unter F_2 von links: M_b2 = F_A · x_2 − F_1 · (x_2 − x_1). Nach F_1 umstellen.'],
  loesung: (p) => {
    const r = ausVerlauf(p), d = p.x2 - p.x1;
    return [
      `${FOZ}${eq(f('F_A') + ' = ' + m('M_b1') + ' : x_1')}, ${eq(f('F_B') + ' = ' + m('M_b2') + ' : (l − x_2)')}, ${eq(f('F_1') + ' = (' + f('F_A') + ' · x_2 − ' + m('M_b2') + ') : (x_2 − x_1)')}`,
      `a) Abgelesen: M_b1 = ${p.M1} N·m bei x = ${fmt(p.x1, 1)} m, M_b2 = ${p.M2} N·m bei x = ${fmt(p.x2, 1)} m. Grösster Wert: <b>${Math.max(p.M1, p.M2)} N·m</b>`,
      `b) ${eq(`${f('F_A')} = ${p.M1} N·m : ${fmt(p.x1, 1)} m = <b>${fmt(r.FA, 0)} N</b>`)}`,
      `c) ${eq(`${f('F_B')} = ${p.M2} N·m : (${fmt(p.l, 1)} − ${fmt(p.x2, 1)}) m = <b>${fmt(r.FB, 0)} N</b>`)}`,
      `d) ${eq(`${f('F_1')} = (${fmt(r.FA, 0)} N · ${fmt(p.x2, 1)} m − ${p.M2} N·m) : ${fmt(d, 1)} m = <b>${fmt(r.F1, 0)} N</b>`)}`,
      `Kontrolle: F_2 = F_A + F_B − F_1 = ${fmt(r.F2, 0)} N. An jeder Kraft hat der Verlauf einen Knick.`,
    ];
  },
  loesungsbild: (p) => { const r = ausVerlauf(p); return B.mbVerlauf({ ...p, werte: { F1: `${fmt(r.F1, 0)} N`, F2: `${fmt(r.F2, 0)} N` } }); },
});

export const AUFGABEN_AP: Task[] = sauber([F41, F42, F45, F46, F43, F44, F47, F48, F49, F50]);
