// Abwechslung Runde 2 (22.12.2026): Koordinatentabelle, Stapel und Kiste aus dem Text, Passfedernut mit Tabellenbuch.
// Basis: Rechenbuch Metall S. 35–37, Tabellenbuch Metall S. 18 und S. 253 (Passfedern, Seitenbild geprüft).
import { task, type Task } from '../../../core/types';
import { l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { OHNE, SKIZZE, Z, bis, mm, tab } from '../laengen/abw-hilfe';
import * as A from './bilder-abwechslung';

// ---------- py29: Koordinatentabelle ----------
type P29 = { x1: number; y1: number; u: number; v: number; p: number; q: number; s: number; o: number[] };
/** P2 = P1 + (u | v), P3 = P2 + (−p + s | q). Ohne s steht P2P3 rechtwinklig auf P1P2. */
export const r29 = (p: P29) => {
  const P1: A2 = [p.x1, p.y1], P2: A2 = [p.x1 + p.u, p.y1 + p.v], P3: A2 = [P2[0] - p.p + p.s, P2[1] + p.q], P4: A2 = [P2[0] + 18, P3[1] - 6];
  const ab = (a: A2, b: A2) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  return { pt: [P1, P2, P3, P4], a: ab(P1, P2), b: ab(P2, P3), c: ab(P1, P3) };
};
type A2 = [number, number];
const PY29: Task = task<P29>({
  id: 'py29', karte: 'technik', stufe: 3, familie: 'kette', title: 'Koordinatentabelle: Stehen die Löcher im Winkel?', src: 'Kreativ · Tabelle auswerten',
  gen: erst<P29>({ x1: 20, y1: 20, u: 80, v: 30, p: 24, q: 64, s: 0, o: ord(3)[0] }, () => {
    const [a, b] = pick([[8, 3], [7, 2], [9, 4], [10, 3], [6, 2]]), m = pick([10, 12, 15]), n = pick([8, 9, 10]);
    return { x1: pick([20, 25, 30]), y1: pick([20, 25, 30]), u: a * m, v: b * m, p: b * n, q: a * n, s: pick([0, 0, 14, -14]), o: ord(3)[0] };
  }),
  text: (p) => { const { pt } = r29(p); return `Eine Platte hat vier Bohrungen. Der Nullpunkt ist die Ecke unten links. In der Zeichnung steht nur diese Tabelle:${tab(['Bohrung', 'P1', 'P2', 'P3', 'P4'], [['x in mm', ...pt.map((q) => String(q[0]))], ['y in mm', ...pt.map((q) => String(q[1]))]])}Zur Kontrolle willst du mit dem Messschieber schräg messen. ${SKIZZE} a) Abstand der Mitten P1 bis P2? b) Abstand P2 bis P3? c) Abstand P1 bis P3? d) Wie gross ist der Winkel bei P2, zwischen den Strecken nach P1 und nach P3? Entscheide nur mit den drei Abständen.`; },
  asks: (p) => { const r = r29(p), t = p.s === 0 ? 0 : p.s > 0 ? 1 : 2; const N = ['genau 90°', 'grösser als 90°', 'kleiner als 90°'], Q = r.a ** 2 + r.b ** 2, why = [`Dann müsste P1P3² = P1P2² + P2P3² sein. Vergleiche ${fmt(r.c ** 2, 0)} mit ${fmt(Q, 0)}.`, 'Dann müsste P1P3² grösser sein als P1P2² + P2P3².', 'Dann müsste P1P3² kleiner sein als P1P2² + P2P3².']; const f = [0, 1, 2].filter((i) => i !== t); return [
    { k: 'a) P1–P2', unit: 'mm', v: r.a, d: 2, tol: 0.002 },
    { k: 'b) P2–P3', unit: 'mm', v: r.b, d: 2, tol: 0.002 },
    { k: 'c) P1–P3', unit: 'mm', v: r.c, d: 2, tol: 0.002 },
    W('d) Der Winkel bei P2 ist …', p.o, N[t], f.map((i): [string, string] => [N[i], why[i]])),
  ]; },
  fehler: (p) => { const r = r29(p), [P1, P2, P3] = r.pt; return [
    { ask: 0, v: p.u + p.v, msg: 'Das ist der Weg um die Ecke. Schräg gilt Pythagoras.' },
    { ask: 0, v: Math.hypot(...P2), msg: 'Das ist der Abstand vom Nullpunkt. Zuerst die Differenzen Δx und Δy bilden.' },
    { ask: 1, v: Math.hypot(...P3), msg: 'Das ist der Abstand vom Nullpunkt. Zuerst die Differenzen Δx und Δy bilden.' },
    { ask: 2, v: r.a + r.b, msg: 'Das ist der Weg über P2. Gefragt ist die direkte Strecke.' },
    { ask: 2, v: Math.hypot(P3[0] + P1[0], P3[1] + P1[1]), msg: 'Koordinaten abziehen, nicht zusammenzählen.' },
  ]; },
  tipps: () => [
    'Zeichne die Punkte in ein Koordinatensystem. Zwischen zwei Punkten gibt es ein rechtwinkliges Dreieck mit Δx und Δy.',
    'Abstand = √(Δx² + Δy²). Das Vorzeichen von Δx ist egal, denn du quadrierst.',
    'Pythagoras umgekehrt: Ist die Summe der zwei kleinen Quadrate gleich dem grossen Quadrat, ist der Winkel 90°. Ist das grosse Quadrat grösser, ist der Winkel stumpf.',
  ],
  loesung: (p) => { const r = r29(p), [P1, P2, P3] = r.pt, D = (a: A2, b: A2) => [Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])]; const [a, b, c] = [D(P1, P2), D(P2, P3), D(P1, P3)], z = (t: string, q: number[], v: number) => Z(t, `√[(${q[0]} mm)² + (${q[1]} mm)²]`, mm(v)); return [
    OHNE('l = √[Δx² + Δy²]'),
    z('a) P1–P2:', a, r.a), z('b) P2–P3:', b, r.b), z('c) P1–P3:', c, r.c),
    `d) Quadrate vergleichen: P1P2² + P2P3² = ${a[0] ** 2 + a[1] ** 2} + ${b[0] ** 2 + b[1] ** 2} = ${a[0] ** 2 + a[1] ** 2 + b[0] ** 2 + b[1] ** 2} mm². P1P3² = ${c[0] ** 2 + c[1] ** 2} mm².`,
    p.s === 0 ? 'Beide sind gleich. Der Winkel ist <b>genau 90°</b>.' : p.s > 0 ? 'P1P3² ist grösser. Der Winkel ist <b>grösser als 90°</b>.' : 'P1P3² ist kleiner. Der Winkel ist <b>kleiner als 90°</b>.',
    'Die Bohrung P4 brauchst du nicht.',
  ]; },
  loesungsbild: (p) => { const { pt } = r29(p); return A.lochplatte(pt, Math.max(...pt.map((q) => q[0])) + 22, Math.max(...pt.map((q) => q[1])) + 22); },
});

// ---------- py30: Drei Rundstäbe gestapelt, nur Text ----------
type P30 = { d: number; s: number };
const r30 = (p: P30) => { const c = p.d + p.s, h = Math.sqrt(p.d ** 2 - (c / 2) ** 2); return { c, h, H: h + p.d }; };
const PY30: Task = task<P30>({
  id: 'py30', karte: 'kreis', stufe: 3, familie: 'kette', title: 'Drei Rundstäbe: Wie hoch ist der Stapel?', src: 'Kreativ · Skizze aus dem Text',
  gen: erst<P30>({ d: 50, s: 20 }, () => { const d = pick([40, 60, 70, 80, 100]); return { d, s: Math.round((d * pick([0.2, 0.3, 0.4, 0.5])) / 2) * 2 }; }),
  text: (p) => `Auf einer ebenen Platte liegen zwei Rundstäbe ${l(`d = ${p.d} mm`)} nebeneinander. Zwischen ihnen ist ein Spalt von ${l(`${p.s} mm`)} (Kante zu Kante). Keile halten sie fest. Ein dritter, gleicher Stab liegt oben in der Lücke auf beiden. ${SKIZZE} Schau auf die Stirnseiten und verbinde die Mitten. a) Wie gross ist der Abstand der Mitten der zwei unteren Stäbe? b) Wie hoch liegt die Mitte des oberen Stabs über den Mitten der unteren (h)? c) Wie hoch ist der ganze Stapel über der Platte (H)?`,
  asks: (p) => { const r = r30(p); return [{ k: 'a) Abstand unten', unit: 'mm', v: r.c, exakt: true, d: 0 }, { k: 'b) h', unit: 'mm', v: r.h, d: 2, tol: 0.005 }, { k: 'c) H', unit: 'mm', v: r.H, d: 2, tol: 0.004 }]; },
  fehler: (p) => { const r = r30(p); return [
    { ask: 0, v: p.d, msg: 'Der Spalt fehlt. Von Mitte zu Mitte: Radius + Spalt + Radius.' },
    { ask: 0, v: 2 * p.d + p.s, msg: 'Das ist die ganze Breite aussen. Gefragt ist Mitte zu Mitte.' },
    { ask: 1, v: Math.sqrt(p.d ** 2 + (r.c / 2) ** 2), msg: 'h ist eine Kathete. Also abziehen, nicht zusammenzählen.' },
    { ask: 1, v: Math.sqrt(3) / 2 * p.d, msg: 'Das gilt nur ohne Spalt (gleichseitiges Dreieck). Hier ist die Grundseite länger.' },
    { ask: 2, v: r.h + p.d / 2, msg: 'Unten und oben kommt je ein Radius dazu, zusammen ein ganzer Durchmesser.' },
    { ask: 2, v: r.h + 2 * p.d, msg: 'Zu h kommt nur unten ein Radius und oben ein Radius dazu.' },
  ]; },
  tipps: () => [
    'Die drei Mitten bilden ein gleichschenkliges Dreieck. Wo sich zwei Stäbe berühren, ist der Abstand der Mitten genau d.',
    'Zeichne die Höhe h ein. Sie halbiert die Grundseite: Hypotenuse d, eine Kathete = halber Abstand unten.',
    'h = √(d² − (Abstand : 2)²). Der Stapel ist h + Radius unten + Radius oben.',
  ],
  loesung: (p) => { const r = r30(p); return [
    OHNE('c = d + s', 'h = √[d² − (c : 2)²]', 'H = h + d'),
    Z('a)', `c = ${p.d / 2} mm + ${p.s} mm + ${p.d / 2} mm`, `${r.c} mm`),
    Z('b)', `h = √[(${p.d} mm)² − (${fmt(r.c / 2)} mm)²]`, mm(r.h)),
    Z('c)', `H = ${mm(r.h)} + ${p.d} mm`, mm(r.H)),
    `Kontrolle: Ohne Spalt wäre H = ${mm((Math.sqrt(3) / 2 + 1) * p.d, 1)}. Mit Spalt sinkt der obere Stab tiefer ein.`,
  ]; },
  loesungsbild: (p) => A.stapel(p.d, p.s),
});

// ---------- py31: Passfedernut, b und t1 aus dem Tabellenbuch, nur Text ----------
/** [d_1, b, t_1] Tabellenbuch Metall S. 253 (Passfedern, hohe Form). d_1 liegt immer mitten im Bereich. */
export const PF253: [number, number, number][] = [[40, 12, 5], [20, 6, 3.5], [25, 8, 4], [35, 10, 5], [48, 14, 5.5], [55, 16, 6], [60, 18, 7], [70, 20, 7.5], [80, 22, 9]];
const r31 = (i: number) => { const [d, b, t] = PF253[i], x = Math.sqrt((d / 2) ** 2 - (b / 2) ** 2), k = d / 2 - x; return { d, b, t, x, k, hs: t - k }; };
const PY31: Task = task<{ i: number }>({
  id: 'py31', karte: 'kreis', stufe: 3, familie: 'kette', knobel: true, title: 'Passfedernut: Wie hoch ist die Seitenwand?', src: 'nach Tabellenbuch Metall, S. 253',
  gen: erst({ i: 0 }, () => ({ i: pick([...PF253.keys()]) })),
  text: (p) => { const { d } = r31(p.i); return `Eine Welle mit ${l(`d = ${d} mm`)} bekommt eine Nut für eine Passfeder (hohe Form). Die Nuttiefe t_1 misst man am höchsten Punkt der Welle, in der Mitte der Nut. Die Welle ist aber rund. Darum ist die Seitenwand der Nut weniger hoch als t_1. ${SKIZZE} Zeichne den Querschnitt der Welle mit der Nut oben. a) Hol die Nutbreite b aus dem Tabellenbuch (Stichwort: Passfedern). b) Hol die Wellennuttiefe t_1. c) Wie viel tiefer als der höchste Punkt liegt die Wellenoberfläche am Nutrand? d) Wie hoch ist die Seitenwand h_s?`; },
  asks: (p) => { const r = r31(p.i); return [
    { k: 'a) b', unit: 'mm', v: r.b, exakt: true, d: 0 },
    { k: 'b) t_1', unit: 'mm', v: r.t, exakt: true, d: Number.isInteger(r.t) ? 0 : 1 },
    { k: 'c) Unterschied', unit: 'mm', v: r.k, d: 2, tol: 0.02 },
    { k: 'd) h_s', unit: 'mm', v: r.hs, d: 2, tol: 0.008 },
  ]; },
  fehler: (p) => { const r = r31(p.i), voll = r.d ** 2 / 4 - r.b ** 2; return [
    ...(voll > 0 ? [{ ask: 2, v: r.d / 2 - Math.sqrt(voll), msg: 'Von der Mitte bis zum Nutrand ist es nur die halbe Breite b : 2.' }] : []),
    { ask: 2, v: r.d - Math.sqrt(r.d ** 2 - r.b ** 2), msg: 'Rechne mit dem Radius und der halben Nutbreite.' },
    { ask: 2, v: r.x, msg: 'Das ist die Höhe von der Wellenmitte bis zum Nutrand. Zieh sie vom Radius ab.' },
    { ask: 3, v: r.t + r.k, msg: 'Am Rand liegt die Oberfläche tiefer. Die Wand wird kürzer, also abziehen.' },
    { ask: 3, v: r.t, msg: 'Das ist die Tiefe in der Mitte. Am Rand fehlt das Stück aus c).' },
  ]; },
  tipps: () => [
    'Der Wellendurchmesser entscheidet über die Spalte: «über … bis …». t_1 gilt für die Welle, t_2 für die Nabe.',
    'Hilfsdreieck: Hypotenuse = Radius bis zum Nutrand, Kathete = halbe Nutbreite. Gesucht ist die senkrechte Kathete.',
    'Unterschied = d : 2 − √((d : 2)² − (b : 2)²). Dann h_s = t_1 − Unterschied.',
  ],
  loesung: (p) => { const r = r31(p.i); return [
    OHNE('x = √[(d : 2)² − (b : 2)²]', 'k = [d|2] − x', 'h_s = t_1 − k'),
    `a) und b) Tabellenbuch, Passfedern, d = ${r.d} mm: <b>b = ${r.b} mm</b>, <b>t_1 = ${fmt(r.t)} mm</b>`,
    Z('Mitte bis Nutrand:', `x = √[(${fmt(r.d / 2)} mm)² − (${fmt(r.b / 2)} mm)²]`, mm(r.x, 3)),
    Z('c)', `k = ${fmt(r.d / 2)} mm − ${mm(r.x, 3)}`, mm(r.k)),
    Z('d)', `h_s = ${fmt(r.t)} mm − ${mm(r.k)}`, mm(r.hs)),
    'Darum gibt man die Nuttiefe immer ab dem höchsten Punkt an, nicht ab dem Nutrand.',
  ]; },
  loesungsbild: (p) => { const r = r31(p.i); return A.passfedernut(r.d, r.b, r.t); },
});

// ---------- py32: Passt die Gewindestange in die Kiste? Nur Text ----------
type P32 = { l: number; b: number; h: number; L: number; o: number[] };
const r32 = (p: P32) => { const e = Math.hypot(p.l, p.b); return { e, R: Math.hypot(e, p.h), hn: Math.sqrt(p.L ** 2 - e ** 2) }; };
const PY32: Task = task<P32>({
  id: 'py32', karte: 'koerper', stufe: 2, familie: 'umgekehrt', title: 'Passt die Messlatte in die Kiste?', src: 'Kreativ · Umgekehrt gefragt',
  gen: erst<P32>({ l: 800, b: 600, h: 400, L: 1050, o: ord(3)[0] }, () => bis(() => ({ l: pick([800, 900, 1000, 1200]), b: pick([400, 500, 600, 700]), h: pick([300, 350, 400, 500]), L: pick([1050, 1100, 1150, 1200, 1250, 1300, 1350, 1400, 1450, 1500]), o: ord(3)[0] }), (p) => { const r = r32(p); return p.L > r.e * 1.03 && p.L < r.R * 1.12 && Math.abs(p.L / r.R - 1) > 0.02; })),
  text: (p) => `Eine Transportkiste ist innen ${l(`${p.l} mm`)} lang, ${l(`${p.b} mm`)} breit und ${l(`${p.h} mm`)} hoch. Eine dünne Messlatte mit ${l(`L = ${fmt(p.L / 1000, 2)} m`)} soll hinein. Der Deckel muss zugehen. Die Dicke der Latte zählt nicht. ${SKIZZE} a) Wie lang ist die Diagonale e am Boden? b) Wie lang ist die Diagonale durch den ganzen Raum? c) Passt die Latte hinein? d) Wie hoch muss eine Kiste mit gleichem Boden mindestens sein, damit die Latte gerade noch hineinpasst?`,
  asks: (p) => { const r = r32(p), ja = p.L <= r.R; return [
    { k: 'a) e', unit: 'mm', v: r.e, d: 1, tol: 0.004 },
    { k: 'b) Raumdiagonale', unit: 'mm', v: r.R, d: 1, tol: 0.004 },
    W('c) Die Latte …', p.o, ja ? 'passt nur schräg im Raum' : 'passt gar nicht hinein', [
      [ja ? 'passt gar nicht hinein' : 'passt nur schräg im Raum', ja ? 'Vergleiche L mit der Raumdiagonale: Die Latte ist kürzer.' : 'Vergleiche L mit der Raumdiagonale: Die Latte ist länger.'],
      ['passt flach auf den Boden', 'Vergleiche L mit e: Die Latte ist länger als die Diagonale am Boden.'],
    ]),
    { k: 'd) h nötig', unit: 'mm', v: r.hn, d: 0, tol: 0.012 },
  ]; },
  fehler: (p) => { const r = r32(p); return [
    { ask: 0, v: p.l + p.b, msg: 'Das ist der Weg um die Ecke. Die Diagonale ist die Hypotenuse.' },
    { ask: 1, v: r.e + p.h, msg: 'Nicht zusammenzählen. e und h sind Katheten, die Raumdiagonale ist die Hypotenuse.' },
    { ask: 1, v: Math.hypot(p.l, p.h), msg: 'Das ist die Diagonale einer Seitenwand. Nimm e statt l.' },
    { ask: 3, v: Math.hypot(p.L, r.e), msg: 'L ist jetzt die Hypotenuse. h ist eine Kathete, also abziehen.' },
    { ask: 3, v: p.L - r.e, msg: 'Zuerst quadrieren, dann abziehen, dann die Wurzel ziehen.' },
  ]; },
  tipps: () => [
    'Zeichne die Kiste schräg von oben. Zeichne zuerst die Diagonale am Boden, dann die Linie von dieser Ecke unten zur Ecke oben gegenüber.',
    'Zwei rechtwinklige Dreiecke: am Boden (l, b, e) und senkrecht (e, h, Raumdiagonale).',
    'Für d) ist die Latte L die Hypotenuse: h = √(L² − e²).',
  ],
  loesung: (p) => { const r = r32(p); return [
    OHNE('e = √[l² + b²]', 'R = √[e² + h²]', 'h_min = √[L² − e²]'),
    Z('a)', `e = √[(${p.l} mm)² + (${p.b} mm)²]`, mm(r.e, 1)),
    Z('b)', `R = √[(${mm(r.e, 1)})² + (${p.h} mm)²]`, mm(r.R, 1)),
    p.L <= r.R ? `c) e = ${mm(r.e, 0)} ist zu kurz, R = ${mm(r.R, 0)} reicht für ${p.L} mm. Die Latte <b>passt nur schräg im Raum</b>.` : `c) Auch R = ${mm(r.R, 0)} ist kürzer als ${p.L} mm. Die Latte <b>passt gar nicht</b>.`,
    Z('d)', `h_min = √[(${p.L} mm)² − (${mm(r.e, 1)})²]`, mm(r.hn, 0)),
  ]; },
  loesungsbild: (p) => A.kiste(p.l, p.b, p.h),
});

export const ABWECHSLUNG: Task[] = sauber([PY29, PY30, PY31, PY32]);
