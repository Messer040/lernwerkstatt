// Aufgaben zum Kapitel Flächen und Verschnitt (Paket P7, 10.12.2026).
// Quellen: Rechenbuch Metall S. 48–53 und S. 241 (Ausnutzungsgrad), Tabellenbuch Metall S. 22–24, Prüfung QN Flächen (BBZ BL).
// Eigene Texte und Zahlen, Prüfungsstil geg / ges / lös. Formeln ohne Zahlen stehen in extra.ts.
import { task, type Task } from '../../../core/types';
import { erst } from '../../../core/erst';
import { fmt, pick, rng } from '../../../core/zahl';
import { eq } from '../../../core/text';
import { ord, RF, W } from '../../maschinen/hilfe';
import { alsHtml, bruch, rechenweg, wurzel, type Zeile } from '../formelsatz';
import { E, exakt, gg, nurKlar, zahl } from '../qn';
import * as B from './bilder';

const PI = Math.PI;
const S3 = Math.sqrt(3);
const RB = (s: string) => `nach Rechenbuch Metall, S. ${s}`;
const TB = (s: string) => `nach Tabellenbuch Metall, S. ${s}`;
const QN = 'nach Prüfung QN Flächen (BBZ BL)';
const K = (s: string) => `Kreativ · ${s}`;
const rad = (g: number) => (g * PI) / 180;
const rd = (v: number, d: number) => Math.round(v * 10 ** d) / 10 ** d;
/** Zahl mit Einheit und geschütztem Leerzeichen. */
const u = (v: number, e: string, d?: number) => [zahl(v, d), e].join(String.fromCharCode(160));
const mm = (v: number, d?: number) => u(v, 'mm', d);
const mm2 = (v: number, d?: number) => u(v, 'mm²', d);
const cm2 = (v: number, d?: number) => u(v, 'cm²', d);
const fo = (s: string) => eq(alsHtml(s));
const b = (t: string) => `<b>${t}</b>`;

// ==================== Einheiten ====================
const STUFE: Record<string, number> = { 'mm²': 0, 'cm²': 1, 'dm²': 2, 'm²': 3 };
const FAKTOR = (von: string, nach: string) => 100 ** (STUFE[von] - STUFE[nach]);
type Um = { v: number; von: string; nach: string };
const umW = (q: Um) => +(q.v * FAKTOR(q.von, q.nach)).toPrecision(10);

const fl1 = task<{ q: Um[] }>({
  id: 'fl1', karte: 'einheiten', stufe: 1, familie: 'rechnen', title: 'Flächeneinheiten umrechnen', src: RB('49'),
  gen: erst({ q: [{ v: 4350, von: 'mm²', nach: 'cm²' }, { v: 0.27, von: 'm²', nach: 'dm²' }, { v: 3.825, von: 'dm²', nach: 'mm²' }] }, () => ({
    q: [
      { v: rng(120, 9800, 10), von: 'mm²', nach: 'cm²' },
      pick<Um>([{ v: rng(0.05, 2.4, 0.01), von: 'm²', nach: 'dm²' }, { v: rng(0.02, 0.9, 0.01), von: 'm²', nach: 'cm²' }, { v: rng(12, 480, 1), von: 'dm²', nach: 'm²' }]),
      pick<Um>([{ v: rng(0.4, 9.8, 0.025), von: 'dm²', nach: 'mm²' }, { v: rng(0.6, 60, 0.2), von: 'cm²', nach: 'mm²' }, { v: rng(15, 900, 5), von: 'cm²', nach: 'dm²' }]),
    ],
  })),
  draw: () => B.treppe(),
  text: (p) => `Rechne um.<br>${gg(p.q.map((q, i) => `${'abc'[i]}) ${u(q.v, q.von, 3)}`).join(', '), p.q.map((q, i) => `${'abc'[i]}) in ${q.nach}`).join(', '))}`,
  asks: (p) => p.q.map((q, i) => ({ k: `${'abc'[i]}) A`, unit: q.nach, v: umW(q), d: exakt(umW(q)) })),
  fehler: (p) => nurKlar(p.q.flatMap((q, i) => {
    const n = Math.abs(STUFE[q.von] - STUFE[q.nach]), k = Math.sqrt(FAKTOR(q.von, q.nach));
    return [
      { ask: i, v: q.v * k, msg: `Das ist die Umrechnungszahl für Längen. Bei Flächen gilt 100 pro Stufe, hier ${n === 1 ? '1 Stufe' : `${n} Stufen`}.` },
      { ask: i, v: q.v / FAKTOR(q.von, q.nach), msg: `Falsche Richtung. ${FAKTOR(q.von, q.nach) > 1 ? 'Die neue Einheit ist kleiner, also wird die Zahl grösser: mal rechnen.' : 'Die neue Einheit ist grösser, also wird die Zahl kleiner: teilen.'}` },
    ];
  }), p.q.map(umW)),
  tipps: () => ['Reihenfolge: mm², cm², dm², m². Zähle die Stufen.', 'Pro Stufe ist es bei Flächen der Faktor 100 (2 Stellen), weil Länge und Breite je den Faktor 10 haben.', 'Zu einer grösseren Einheit: teilen. Zu einer kleineren Einheit: mal rechnen.'],
  loesung: (p) => p.q.map((q, i) => {
    const k = FAKTOR(q.von, q.nach), n = Math.abs(STUFE[q.von] - STUFE[q.nach]);
    return `${'abc'[i]}) ${n === 1 ? '1 Stufe' : `${n} Stufen`}: A = ${zahl(q.v, 3)} ${k > 1 ? '·' : ':'} ${zahl(k > 1 ? k : Math.round(1 / k))} = ${b(u(umW(q), q.nach, exakt(umW(q))))}`;
  }),
  loesungsbild: () => B.treppe(true),
});

interface P2 { l: number; b: number; o: number[] }
const fl2 = task<P2>({
  id: 'fl2', karte: 'einheiten', stufe: 2, familie: 'fehler', title: 'Umrechnung auf dem Rüstblatt', src: K('Fehler finden'),
  gen: erst({ l: 250, b: 120, o: [1, 0, 2] }, () => ({ l: rng(120, 480, 10), b: rng(60, 220, 10), o: ord(3)[0] })),
  draw: (p) => B.platte(p.l, p.b),
  text: (p) => `Auf einem Rüstblatt steht für diese Platte: «A = ${fmt(p.l)} mm · ${fmt(p.b)} mm = ${fmt(p.l * p.b)} mm² = ${fmt(p.l * p.b / 10)} cm²». Die Zahl in mm² stimmt.<br>${gg(`l = ${mm(p.l)}, b = ${mm(p.b)}`, 'a) der Fehler, b) A in cm²')}`,
  asks: (p) => [
    W('a) Was ist falsch?', p.o, 'Es wurde durch 10 statt durch 100 geteilt.', [
      ['Es wurde durch 10 statt durch 1000 geteilt.', '1000 gilt für Volumen: 1 cm³ = 1000 mm³. Bei Flächen sind es 100.'],
      ['Es wurde geteilt statt mit 10 mal gerechnet.', 'Teilen ist richtig: cm² ist die grössere Einheit, die Zahl wird kleiner.'],
    ]),
    { k: 'b) A', unit: 'cm²', v: p.l * p.b / 100 },
  ],
  fehler: (p) => nurKlar([{ ask: 1, v: p.l * p.b / 10, msg: 'Das steht auf dem Rüstblatt und ist falsch. Auf 1 cm² passen 10 · 10 = 100 Quadrate von 1 mm².' }, { ask: 1, v: p.l * p.b / 1000, msg: '1000 ist die Umrechnungszahl für Volumen.' }], [0, p.l * p.b / 100]),
  tipps: (p) => ['Wie viele Quadrate von 1 mm² liegen auf 1 cm²?', `Kontrolle: Rechne die Längen zuerst in cm um: ${u(p.l / 10, 'cm')} und ${u(p.b / 10, 'cm')}.`],
  loesung: (p) => [
    '1 cm² = 10 mm · 10 mm = 100 mm². Man teilt also durch 100.',
    `b) A = ${fmt(p.l * p.b)} mm² : 100 = ${b(cm2(p.l * p.b / 100))}`,
    `Kontrolle: ${u(p.l / 10, 'cm')} · ${u(p.b / 10, 'cm')} = ${cm2(p.l * p.b / 100)}`,
  ],
  loesungsbild: () => B.raster(),
});

// ==================== Geradlinig begrenzte Flächen ====================
const fl3 = task<{ l: number }>({
  id: 'fl3', karte: 'eckig', stufe: 1, familie: 'rechnen', title: 'Quadratstahl: Fläche und Eckenmass', src: TB('22'),
  // Kontrolle TB S. 22: l = 14 mm → 196 mm², 19,8 mm
  gen: erst({ l: 18 }, () => ({ l: pick([8, 10, 12, 15, 16, 20, 22, 25, 28, 30, 35, 40, 50]) })),
  draw: (p) => B.quadrat(p.l),
  text: (p) => `Ein Quadratstahl hat die Seitenlänge l = ${mm(p.l)}. Wie gross sind die Querschnittsfläche A und das Eckenmass e (von Ecke zu Ecke)?<br>${gg(`l = ${mm(p.l)}`, 'a) A in mm², b) e in mm')}`,
  asks: (p) => [{ k: 'a) A', unit: 'mm²', v: p.l ** 2 }, { k: 'b) e', unit: 'mm', v: Math.SQRT2 * p.l, d: 1 }],
  fehler: (p) => nurKlar([
    { ask: 0, v: 4 * p.l, msg: '4 · l ist der Umfang. Für die Fläche rechnest du l · l.' },
    { ask: 1, v: 2 * p.l, msg: 'l + l ist der Weg aussen herum. Die Diagonale ist kürzer: √2 · l.' },
    { ask: 1, v: p.l * S3, msg: '√3 gehört zum gleichseitigen Dreieck. Beim Quadrat ist es √2.' },
  ], [p.l ** 2, Math.SQRT2 * p.l]),
  tipps: () => ['Quadrat: Länge und Breite sind gleich.', 'Das Eckenmass ist die Diagonale. Pythagoras: e² = l² + l².', 'Daraus wird e = √2 · l, also etwa 1,414 · l.'],
  loesung: (p) => [
    `a) A = (${mm(p.l)})² = ${b(mm2(p.l ** 2))}`,
    `b) e = ${wurzel('2')} · ${mm(p.l)} = ${b(mm(Math.SQRT2 * p.l, 1))}`,
  ],
});

const DREI: [number, number, number][] = [[12, 16, 20], [18, 24, 30], [15, 8, 17], [24, 10, 26], [30, 16, 34], [24, 18, 30], [40, 9, 41], [36, 15, 39]];
interface P4 { art: 'r' | 'p'; l: number; i: number }
const fl4 = task<P4>({
  id: 'fl4', karte: 'eckig', stufe: 1, familie: 'rechnen', title: 'Schräges Viereck', src: TB('22'),
  // Kontrolle TB S. 22: Parallelogramm 36 · 15 = 540 mm², Raute 9 · 8,5 = 76,5 mm²
  gen: erst({ art: 'p', l: 62, i: 1 }, () => { const i = rng(0, 7, 1), art = pick(['r', 'p'] as const); return { art, i, l: art === 'r' ? DREI[i][2] : rng(44, 90, 2) }; }),
  draw: (p) => { const [bb, v, c] = DREI[p.i]; return B.schief(p.l, bb, v, c); },
  text: (p) => { const [bb, , c] = DREI[p.i]; return p.art === 'r'
    ? `Eine Druckleiste hat als Querschnitt eine Raute (Rhombus): Alle vier Seiten sind ${mm(p.l)} lang. Der Abstand zweier paralleler Seiten ist b = ${mm(bb)}. Wie gross ist die Fläche?<br>${gg(`l = ${mm(p.l)}, b = ${mm(bb)}`, 'A in mm²')}`
    : `Ein Blech hat die Form eines Parallelogramms. Die langen Seiten messen ${mm(p.l)}, die schrägen ${mm(c)}. Der Abstand der langen Seiten ist b = ${mm(bb)}. Wie gross ist die Fläche?<br>${gg(`l = ${mm(p.l)}, schräge Seite ${mm(c)}, b = ${mm(bb)}`, 'A in mm²')}`; },
  asks: (p) => [{ k: 'A', unit: 'mm²', v: p.l * DREI[p.i][0] }],
  fehler: (p) => { const [bb, , c] = DREI[p.i]; return nurKlar([
    { ask: 0, v: p.l * c, msg: 'Nicht die schräge Seite nehmen. b steht rechtwinklig auf l.' },
    { ask: 0, v: p.l * bb / 2, msg: 'Durch 2 teilt man beim Dreieck. Hier gilt A = l · b.' },
    { ask: 0, v: 2 * (p.l + c), msg: 'Das ist der Umfang, nicht die Fläche.' },
  ], [p.l * bb]); },
  tipps: () => ['Schneide in Gedanken links das schräge Dreieck ab und setze es rechts an.', 'Es entsteht ein Rechteck mit der Länge l und der Breite b.', 'b misst man rechtwinklig zu l, nicht entlang der schrägen Seite.'],
  loesung: (p) => [`A = ${mm(p.l)} · ${mm(DREI[p.i][0])} = ${b(mm2(p.l * DREI[p.i][0]))}`, 'Die schräge Seite braucht es für die Fläche nicht.'],
});

interface P5 { l1: number; l2: number; b: number }
const lm = (p: { l1: number; l2: number }) => (p.l1 + p.l2) / 2;
const fl5 = task<P5>({
  id: 'fl5', karte: 'eckig', stufe: 2, familie: 'rechnen', title: 'Trapez mit mittlerer Länge', src: TB('22'),
  // Kontrolle TB S. 22: 23, 20, 17 mm → 365,5 mm²
  gen: erst({ l1: 64, l2: 40, b: 35 }, () => { const l1 = rng(40, 120, 2); return { l1, l2: Math.round(l1 * rng(0.4, 0.8, 0.05)), b: rng(20, 70, 1) }; }),
  draw: (p) => B.trapez(p.l1, p.l2, p.b),
  text: (p) => `Ein Blech ist ein Trapez. Wie lang ist die mittlere Länge l_m? Wie gross ist die Fläche A?<br>${gg(`l_1 = ${mm(p.l1)}, l_2 = ${mm(p.l2)}, b = ${mm(p.b)}`, 'a) l_m in mm, b) A in mm²')}`,
  asks: (p) => [{ k: 'a) l_m', unit: 'mm', v: lm(p), d: 1 }, { k: 'b) A', unit: 'mm²', v: lm(p) * p.b }],
  fehler: (p) => nurKlar([
    { ask: 0, v: p.l1 + p.l2, msg: 'Mittelwert: Die Summe noch durch 2 teilen.' },
    { ask: 0, v: (p.l1 - p.l2) / 2, msg: 'Beim Mittelwert zählt man zusammen, nicht ab.' },
    { ask: 1, v: (p.l1 + p.l2) * p.b, msg: 'Die Teilung durch 2 fehlt.' },
    { ask: 1, v: p.l1 * p.b, msg: 'Das ist das Rechteck mit der grossen Länge l_1. Das Trapez ist kleiner.' },
  ], [lm(p), lm(p) * p.b]),
  tipps: () => ['l_1 und l_2 sind die beiden parallelen Seiten.', 'Die mittlere Länge ist der Mittelwert: zusammenzählen, durch 2 teilen.', 'Danach wie beim Rechteck: l_m · b.'],
  loesung: (p) => [
    `a) l_m = ${bruch(`${mm(p.l1)} + ${mm(p.l2)}`, '2')} = ${b(mm(lm(p), 1))}`,
    `b) A = ${mm(lm(p), 1)} · ${mm(p.b)} = ${b(mm2(lm(p) * p.b, 1))}`,
  ],
  loesungsbild: (p) => B.trapez(p.l1, p.l2, p.b, { lm: true }),
});

const A6 = (p: P5) => lm(p) * p.b / 100;
const fl6 = task<P5>({
  id: 'fl6', karte: 'eckig', stufe: 2, familie: 'umgekehrt', title: 'Trapez: Welche Länge fehlt?', src: RB('49'),
  // Kontrolle RB S. 49 Nr. 7: 200 mm, 120 mm, 210 cm² → 150 mm
  gen: erst({ l1: 180, l2: 110, b: 90 }, () => { const l1 = rng(120, 260, 10); return { l1, l2: Math.round(l1 * rng(0.4, 0.8, 0.1) / 5) * 5, b: rng(40, 140, 10) }; }),
  draw: (p) => B.trapez(p.l1, p.l2, p.b, { l2: 'l_2 = ?' }),
  text: (p) => `Ein trapezförmiges Blech hat die Fläche A = ${cm2(A6(p), 2)}. Wie lang ist die kurze Seite l_2?<br>${gg(`A = ${cm2(A6(p), 2)}, l_1 = ${mm(p.l1)}, b = ${mm(p.b)}`, 'l_2 in mm')}`,
  asks: (p) => [{ k: 'l_2', unit: 'mm', v: p.l2 }],
  fehler: (p) => nurKlar([
    { ask: 0, v: lm(p), msg: 'Das ist erst die mittlere Länge l_m. Daraus noch l_2 = 2 · l_m − l_1 rechnen.' },
    { ask: 0, v: (2 * lm(p) * p.b / 10) / p.b - p.l1, msg: 'Umrechnungszahl prüfen: 1 cm² = 100 mm².' },
    { ask: 0, v: 2 * lm(p), msg: 'Davon noch l_1 abziehen.' },
  ].filter((e) => e.v > 0), [p.l2]),
  tipps: (p) => [`Zuerst gleiche Einheiten: ${cm2(A6(p), 2)} = ${mm2(A6(p) * 100)}.`, 'Formel A = (l_1 + l_2) : 2 · b nach l_2 umstellen: zuerst | · 2, dann | : b, zuletzt | − l_1.', 'Kontrolle: l_2 muss kleiner sein als l_1.'],
  loesung: (p) => [
    gg(`A = ${cm2(A6(p), 2)} = ${mm2(A6(p) * 100)}, l_1 = ${mm(p.l1)}, b = ${mm(p.b)}`, 'l_2'),
    `l_2 = ${bruch(`2 · ${mm2(A6(p) * 100)}`, mm(p.b))} − ${mm(p.l1)} = ${mm(2 * lm(p))} − ${mm(p.l1)} = ${b(mm(p.l2))}`,
  ],
  erklaerung: (p) => E(
    ['Das Trapez hat zwei parallele Seiten. Die Fläche und die lange Seite sind bekannt, die kurze fehlt.', () => B.trapez(p.l1, p.l2, p.b, { l2: 'l_2 = ?' })],
    ['So stellst du die Formel um. Rechts steht der Schritt für beide Seiten.', () => rechenweg([{ l: 'A', r: '[l_1 + l_2|2] · b', op: '| · 2' }, { l: '2 · A', r: '(l_1 + l_2) · b', op: '| : b' }, { l: '[2 · A|b]', r: 'l_1 + l_2', op: '| − l_1' }, { l: 'l_2', r: '[2 · A|b] − l_1', ergebnis: true }])],
    [`Einsetzen mit A = ${mm2(A6(p) * 100)}: l_2 = ${mm(2 * lm(p))} − ${mm(p.l1)} = <b>${mm(p.l2)}</b>.`, () => B.trapez(p.l1, p.l2, p.b)],
  ),
});

interface P7 { a: number; b: number }
const fl7 = task<P7>({
  id: 'fl7', karte: 'eckig', stufe: 2, familie: 'umgekehrt', title: 'Anderer Stab, gleicher Querschnitt', src: RB('49'),
  // Kontrolle RB S. 49 Nr. 4: 48 · 48, 32 dick → 72 mm. Nr. 2: zwei Stäbe mit 7 mm → 9,9 mm
  gen: erst({ a: 36, b: 24 }, () => pick([{ a: 30, b: 20 }, { a: 40, b: 25 }, { a: 42, b: 28 }, { a: 24, b: 16 }, { a: 50, b: 20 }, { a: 45, b: 25 }, { a: 60, b: 40 }, { a: 20, b: 8 }, { a: 48, b: 36 }])),
  draw: (p) => B.tausch(p.a, p.b),
  text: (p) => `Eine Stütze aus Quadratstahl ${fmt(p.a)} × ${fmt(p.a)} wird durch einen Flachstahl mit gleich grosser Querschnittsfläche ersetzt. Er ist ${mm(p.b)} dick. a) Wie breit (l) muss er sein? b) Zwei solche Quadratstähle sollen durch einen einzigen quadratischen Stab ersetzt werden. Wie gross ist seine Seite x?<br>${gg(`a = ${mm(p.a)}, b = ${mm(p.b)}`, 'a) l in mm, b) x in mm')}`,
  asks: (p) => [{ k: 'a) l', unit: 'mm', v: p.a ** 2 / p.b, d: 1 }, { k: 'b) x', unit: 'mm', v: Math.SQRT2 * p.a, d: 1 }],
  fehler: (p) => nurKlar([
    { ask: 0, v: 2 * p.a - p.b, msg: 'So wäre der Umfang gleich gross, nicht die Fläche.' },
    { ask: 0, v: p.a, msg: 'Der Flachstahl ist dünner. Darum muss er breiter sein.' },
    { ask: 1, v: 2 * p.a, msg: 'Doppelte Seite gibt die vierfache Fläche. Hier ist nur die doppelte Fläche gefragt.' },
    { ask: 1, v: 2 * p.a ** 2, msg: 'Das ist die Fläche x². Jetzt noch die Wurzel ziehen.' },
  ], [p.a ** 2 / p.b, Math.SQRT2 * p.a]),
  tipps: () => ['Gleich grosse Fläche: a² = l · b.', 'b) Die neue Fläche ist zweimal so gross: x² = 2 · a².', 'Vom Quadrat zurück zur Seite führt die Wurzel.'],
  loesung: (p) => [
    `a) l = ${bruch(`(${mm(p.a)})²`, mm(p.b))} = ${bruch(mm2(p.a ** 2), mm(p.b))} = ${b(mm(p.a ** 2 / p.b, 1))}`,
    `b) x = ${wurzel(`2 · ${mm2(p.a ** 2)}`)} = ${b(mm(Math.SQRT2 * p.a, 1))}`,
  ],
});

const fl8 = task<{ l: number }>({
  id: 'fl8', karte: 'eckig', stufe: 2, familie: 'rechnen', title: 'Dreikant: gleichseitiges Dreieck', src: TB('23'),
  // TB S. 23: l = 42 mm → h = 36,4 mm, A = 763,8 mm²
  gen: erst({ l: 36 }, () => ({ l: pick([12, 16, 20, 24, 25, 28, 30, 32, 40, 45, 50, 60]) })),
  draw: (p) => B.dreieck(p.l),
  text: (p) => `Der Querschnitt eines Stabs ist ein gleichseitiges Dreieck. Wie gross sind die Höhe h und die Fläche A?<br>${gg(`l = ${mm(p.l)}`, 'a) h in mm, b) A in mm²')}`,
  asks: (p) => [{ k: 'a) h', unit: 'mm', v: (S3 / 2) * p.l, d: 1 }, { k: 'b) A', unit: 'mm²', v: (S3 / 4) * p.l ** 2, d: 1 }],
  fehler: (p) => nurKlar([
    { ask: 0, v: p.l, msg: 'l ist die schräge Seite. Die Höhe ist kürzer.' },
    { ask: 0, v: S3 * p.l, msg: 'Der Faktor 1/2 fehlt: h = 1/2 · √3 · l.' },
    { ask: 1, v: (S3 / 2) * p.l ** 2, msg: 'Das ist l · h, also ein Rechteck. Das Dreieck ist halb so gross.' },
    { ask: 1, v: p.l ** 2 / 2, msg: 'Du hast die Seite l als Höhe genommen. Nimm h aus a).' },
  ], [(S3 / 2) * p.l, (S3 / 4) * p.l ** 2]),
  tipps: () => ['Die Höhe teilt die Grundseite in zwei gleiche Hälften. Pythagoras: h² = l² − (l : 2)².', 'Daraus wird h = 1/2 · √3 · l.', 'Für jedes Dreieck gilt: A = Grundseite mal Höhe durch 2.'],
  loesung: (p) => [
    `a) h = ${bruch('1', '2')} · ${wurzel('3')} · ${mm(p.l)} = ${b(mm((S3 / 2) * p.l, 1))}`,
    `b) A = ${bruch(`${mm(p.l)} · ${mm((S3 / 2) * p.l, 2)}`, '2')} = ${b(mm2((S3 / 4) * p.l ** 2, 1))}`,
    'Gleiches Resultat in einem Schritt: ' + fo('A = [1|4] · √[3] · l²'),
  ],
});

// ==================== Vieleck ====================
const C30 = Math.cos(rad(30));
const fl9 = task<{ sw: number }>({
  id: 'fl9', karte: 'vieleck', stufe: 2, familie: 'rechnen', title: 'Sechskant fräsen', src: TB('23'),
  // Kontrolle TB S. 23: SW = 24 mm → D = 27,71 mm, t = 1,855 mm
  gen: erst({ sw: 30 }, () => ({ sw: pick([10, 13, 16, 18, 24, 27, 36, 41, 46, 50, 55]) })),
  draw: (p) => B.sechskant(p.sw, { SW: `SW = ${p.sw}`, D: 'D = ?', t: 't = ?' }),
  text: (p) => `Auf einen Rundstahl wird ein Sechskant ohne Fase gefräst. Die Schlüsselweite ist SW = ${mm(p.sw)}. Welcher Wellendurchmesser D ist nötig? Wie gross sind die Frästiefe t und die Fläche A des Sechskants?<br>${gg(`SW = ${mm(p.sw)}`, 'a) D in mm, b) t in mm, c) A in mm²')}`,
  asks: (p) => [{ k: 'a) D', unit: 'mm', v: p.sw / C30, d: 2 }, { k: 'b) t', unit: 'mm', v: (p.sw / C30 - p.sw) / 2, d: 2 }, { k: 'c) A', unit: 'mm²', v: (S3 / 2) * p.sw ** 2, d: 1 }],
  fehler: (p) => nurKlar([
    { ask: 0, v: p.sw * C30, msg: 'D muss grösser sein als SW. Teile durch cos 30°.' },
    { ask: 0, v: p.sw / 0.5, msg: 'sin 30° = 0,5 ist falsch. Es braucht cos 30° = 0,866.' },
    { ask: 1, v: p.sw / C30 - p.sw, msg: 'Das ist die Tiefe für beide Seiten zusammen. Pro Seite durch 2 teilen.' },
    { ask: 2, v: (S3 / 2) * (p.sw / C30) ** 2, msg: 'Der Faktor 0,866 gehört zu SW², nicht zu D².' },
    { ask: 2, v: (PI / 4) * p.sw ** 2, msg: 'Das ist der Kreis mit dem Durchmesser SW. Der Sechskant hat noch Ecken.' },
  ], [p.sw / C30, (p.sw / C30 - p.sw) / 2, (S3 / 2) * p.sw ** 2]),
  tipps: () => ['D geht über die Ecken, SW über die Flächen. D ist grösser.', 'cos 30° = 0,866. D = SW : 0,866. Taschenrechner auf Grad (DEG) stellen.', 'Auf jeder Seite wird gleich viel abgefräst: t = (D − SW) : 2.'],
  loesung: (p) => [
    `a) D = ${bruch(mm(p.sw), '0,866')} = ${b(mm(p.sw / C30, 2))}`,
    `b) t = ${bruch(`${mm(p.sw / C30, 2)} − ${mm(p.sw)}`, '2')} = ${b(mm((p.sw / C30 - p.sw) / 2, 2))}`,
    `c) A = 0,866 · (${mm(p.sw)})² = ${b(mm2((S3 / 2) * p.sw ** 2, 1))}`,
  ],
});

const fl10 = task<{ D: number }>({
  id: 'fl10', karte: 'vieleck', stufe: 3, familie: 'umgekehrt', title: 'Grösster Sechskant aus dem Rundstahl', src: RB('49'),
  // Kontrolle RB S. 49 Nr. 11: D = 64 mm → SW = 55,4 mm, t = 4,3 mm, A = 2660 mm²
  gen: erst({ D: 50 }, () => ({ D: pick([16, 20, 25, 28, 30, 35, 40, 45, 56, 60, 70, 80]) })),
  draw: (p) => B.sechskant(p.D * C30, { SW: 'SW = ?', D: `⌀${p.D}`, t: 't = ?' }),
  text: (p) => `Aus einem Rundstahl mit ${mm(p.D)} Durchmesser wird der grösstmögliche Sechskant ohne Fase gefräst. Wie gross sind die Schlüsselweite SW, die Frästiefe t und die Fläche A?<br>${gg(`D = ${mm(p.D)}`, 'a) SW in mm, b) t in mm, c) A in mm²')}`,
  asks: (p) => [{ k: 'a) SW', unit: 'mm', v: p.D * C30, d: 1 }, { k: 'b) t', unit: 'mm', v: p.D * (1 - C30) / 2, d: 2 }, { k: 'c) A', unit: 'mm²', v: (S3 / 2) * (p.D * C30) ** 2, d: 1 }],
  fehler: (p) => nurKlar([
    { ask: 0, v: p.D / C30, msg: 'Die Schlüsselweite ist kleiner als der Rundstahl. Mal cos 30°, nicht geteilt.' },
    { ask: 0, v: p.D / 2, msg: 'D : 2 ist die Seitenlänge l des Sechskants, nicht die Schlüsselweite.' },
    { ask: 1, v: p.D * (1 - C30), msg: 'Auf zwei Seiten wird gefräst. Pro Seite durch 2 teilen.' },
    { ask: 2, v: (S3 / 2) * p.D ** 2, msg: '0,866 gehört zu SW². Mit D rechnest du A = 0,649 · D².' },
    { ask: 2, v: (PI / 4) * p.D ** 2, msg: 'Das ist die Fläche des Rundstahls vor dem Fräsen.' },
  ], [p.D * C30, p.D * (1 - C30) / 2, (S3 / 2) * (p.D * C30) ** 2]),
  tipps: () => ['Die Ecken des Sechskants liegen genau auf dem Rundstahl.', 'D = SW : cos 30° umstellen: SW = D · cos 30°.', 'A = 0,866 · SW². Kontrolle: A = 0,649 · D².'],
  loesung: (p) => [
    `a) SW = ${mm(p.D)} · 0,866 = ${b(mm(p.D * C30, 1))}`,
    `b) t = ${bruch(`${mm(p.D)} − ${mm(p.D * C30, 2)}`, '2')} = ${b(mm(p.D * (1 - C30) / 2, 2))}`,
    `c) A = 0,866 · (${mm(p.D * C30, 2)})² = ${b(mm2((S3 / 2) * (p.D * C30) ** 2, 1))}`,
  ],
});

interface P11 { n: number; D: number }
const vL = (p: P11) => p.D * Math.sin(PI / p.n), vd = (p: P11) => Math.sqrt(p.D ** 2 - vL(p) ** 2), vA = (p: P11) => (p.n * vL(p) * vd(p)) / 4;
const ECK: Record<number, string> = { 5: 'fünfeckiges', 6: 'sechseckiges', 8: 'achteckiges', 10: 'zehneckiges', 12: 'zwölfeckiges' };
const fl11 = task<P11>({
  id: 'fl11', karte: 'vieleck', stufe: 2, familie: 'kette', title: 'Regelmässiges Vieleck als Blech', src: RB('48'),
  // Kontrolle TB S. 23: Sechseck D = 80 mm → l = 40 mm, d = 69,3 mm, A = 4157 mm²
  gen: erst({ n: 8, D: 300 }, () => ({ n: pick([5, 6, 8, 10, 12]), D: rng(100, 600, 20) })),
  draw: (p) => B.vieleck(p.n, p.D),
  text: (p) => `Für eine Wandverkleidung braucht es ein regelmässiges, ${ECK[p.n]} Blech. Der Umkreis geht durch alle Ecken, der Inkreis berührt alle Seiten. Wie gross sind die Seitenlänge l, der Inkreisdurchmesser d und die Fläche A?<br>${gg(`n = ${p.n}, Umkreisdurchmesser D = ${mm(p.D)}`, 'a) l in mm, b) d in mm, c) A in cm²')}`,
  asks: (p) => [{ k: 'a) l', unit: 'mm', v: vL(p), d: 1 }, { k: 'b) d', unit: 'mm', v: vd(p), d: 1 }, { k: 'c) A', unit: 'cm²', v: vA(p) / 100, d: 1 }],
  fehler: (p) => nurKlar([
    { ask: 0, v: p.D * Math.sin((2 * PI) / p.n), msg: 'Im Sinus steht der halbe Mittelpunktswinkel: 180° : n, nicht 360° : n.' },
    { ask: 0, v: (PI * p.D) / p.n, msg: 'Das ist ein Stück vom Kreisumfang. Die Seite ist gerade, also kürzer.' },
    { ask: 1, v: p.D - vL(p), msg: 'Hier gilt Pythagoras: erst quadrieren, dann abziehen, dann die Wurzel.' },
    { ask: 2, v: (p.n * vL(p) * vd(p)) / 200, msg: 'In der Formel steht der Durchmesser d. Darum durch 4 teilen, nicht durch 2.' },
    { ask: 2, v: vA(p) / 10, msg: '1 cm² = 100 mm². Teile durch 100.' },
  ], [vL(p), vd(p), vA(p) / 100]),
  tipps: (p) => [`Halber Mittelpunktswinkel: 180° : ${p.n} = ${zahl(180 / p.n, 1)}°.`, 'l, d und D bilden ein rechtwinkliges Dreieck. D ist die längste Seite.', 'A = n · l · d : 4 gibt mm². Dann durch 100.'],
  loesung: (p) => [
    `a) l = ${mm(p.D)} · sin ${zahl(180 / p.n, 1)}° = ${b(mm(vL(p), 1))}`,
    `b) d = ${wurzel(`(${mm(p.D)})² − (${mm(vL(p), 2)})²`)} = ${b(mm(vd(p), 1))}`,
    `c) A = ${bruch(`${p.n} · ${mm(vL(p), 2)} · ${mm(vd(p), 2)}`, '4')} = ${mm2(vA(p))} = ${b(cm2(vA(p) / 100, 1))}`,
  ],
});

// ==================== Kreis, Kreisring, Ellipse ====================
const kr = (d: number) => (PI * d * d) / 4;
const fl12 = task<{ d: number }>({
  id: 'fl12', karte: 'kreis', stufe: 1, familie: 'rechnen', title: 'Querschnitt eines Rundstahls', src: RB('51'),
  // Kontrolle TB S. 23: d = 60 mm → 2827 mm²
  gen: erst({ d: 48 }, () => ({ d: pick([13, 16, 24, 25, 30, 32, 36, 40, 56, 63, 64, 70, 75, 85, 90, 105, 110]) })),
  draw: (p) => B.kreis(p.d, `⌀${p.d}`),
  text: (p) => `Wie gross ist die Querschnittsfläche eines Rundstahls mit ${mm(p.d)} Durchmesser?<br>${gg(`d = ${mm(p.d)}`, 'a) A in mm², b) A in cm²')}`,
  asks: (p) => [{ k: 'a) A', unit: 'mm²', v: kr(p.d), d: kr(p.d) < 1000 ? 1 : 0 }, { k: 'b) A', unit: 'cm²', v: kr(p.d) / 100, d: 2 }],
  fehler: (p) => nurKlar([
    { ask: 0, v: PI * p.d ** 2, msg: 'Du hast d statt r eingesetzt. Mit dem Durchmesser gilt A = π · d² : 4.' },
    { ask: 0, v: PI * p.d, msg: 'π · d ist der Umfang. Für die Fläche brauchst du d².' },
    { ask: 0, v: (PI * p.d) / 4, msg: 'Das Quadrat fehlt: zuerst d · d rechnen.' },
    { ask: 1, v: kr(p.d) / 10, msg: 'Bei Flächen ist die Umrechnungszahl 100: 1 cm² = 100 mm².' },
  ], [kr(p.d), kr(p.d) / 100]),
  tipps: () => ['Auf der Zeichnung steht immer der Durchmesser (⌀).', 'A = π · d² : 4. Mit dem Radius: A = π · r².', 'Kontrolle im Kopf: Der Kreis füllt knapp 4/5 (78,5 %) vom Quadrat d · d.'],
  loesung: (p) => [
    `a) A = ${bruch(`π · (${mm(p.d)})²`, '4')} = ${b(mm2(kr(p.d), kr(p.d) < 1000 ? 1 : 0))}`,
    `b) A = ${mm2(kr(p.d), 1)} : 100 = ${b(cm2(kr(p.d) / 100, 2))}`,
  ],
});

interface P13 { A: number; x: number }
const d13 = (p: P13) => Math.sqrt((4 * p.A * 100) / PI);
const fl13 = task<P13>({
  id: 'fl13', karte: 'kreis', stufe: 2, familie: 'umgekehrt', title: 'Durchmesser aus der Fläche', src: RB('51'),
  // Kontrolle RB S. 51 Nr. 2: 56,75 cm² → 85 mm
  gen: erst({ A: 12.57, x: 40 }, () => { const x = rng(12, 120, 1); return { x, A: rd(kr(x) / 100, 2) }; }),
  draw: (p) => B.kreis(p.x, 'd = ?', 'blech'),
  text: (p) => `Eine kreisrunde Auflage braucht die Fläche A = ${cm2(p.A, 2)}. Welchen Durchmesser d muss sie haben?<br>${gg(`A = ${cm2(p.A, 2)}`, 'd in mm')}`,
  asks: (p) => [{ k: 'd', unit: 'mm', v: d13(p), d: 1 }],
  fehler: (p) => nurKlar([
    { ask: 0, v: d13(p) / 2, msg: 'Das ist der Radius r. Gefragt ist der Durchmesser.' },
    { ask: 0, v: d13(p) ** 2, msg: 'Das ist erst d². Jetzt noch die Wurzel ziehen.' },
    { ask: 0, v: d13(p) / 10, msg: 'Das ist der Durchmesser in cm. Gefragt sind mm.' },
    { ask: 0, v: d13(p) / Math.sqrt(10), msg: 'Umrechnungszahl prüfen: 1 cm² = 100 mm², nicht 10 mm².' },
  ], [d13(p)]),
  tipps: (p) => [`Zuerst in mm² umrechnen: ${cm2(p.A, 2)} = ${mm2(p.A * 100)}.`, 'A = π · d² : 4 nach d umstellen: | · 4, dann | : π, dann die Wurzel.', 'Die Wurzel geht über den ganzen Bruch.'],
  loesung: (p) => [
    gg(`A = ${cm2(p.A, 2)} = ${mm2(p.A * 100)}`, 'd'),
    `d = ${wurzel(bruch(`4 · ${mm2(p.A * 100)}`, 'π'))} = ${b(mm(d13(p), 1))}`,
  ],
  erklaerung: (p) => E(
    ['Die Fläche ist bekannt, der Durchmesser fehlt.', () => B.kreis(p.x, 'd = ?', 'blech')],
    ['Formel umstellen: Was du links rechnest, rechnest du auch rechts. Das Quadrat hebst du am Schluss mit der Wurzel auf.', () => rechenweg([{ l: 'A', r: '[π · d²|4]', op: '| · 4' }, { l: '4 · A', r: 'π · d²', op: '| : π' }, { l: '[4 · A|π]', r: 'd²', op: '| √' }, { l: 'd', r: '√[[4 · A|π]]', ergebnis: true }])],
    [`Einsetzen mit A = ${mm2(p.A * 100)}: d = <b>${mm(d13(p), 1)}</b>.`, () => B.kreis(p.x, `⌀${zahl(d13(p), 1)}`, 'blech')],
  ),
});

interface P14 { D: number; d: number }
const rA = (p: P14) => kr(p.D) - kr(p.d);
const fl14 = task<P14>({
  id: 'fl14', karte: 'kreis', stufe: 2, familie: 'rechnen', title: 'Kreisring: Querschnitt eines Rohrs', src: TB('24'),
  // Kontrolle TB S. 24: 160 und 125 mm → 7834 mm²
  gen: erst({ D: 90, d: 60 }, () => { const D = rng(40, 180, 5); return { D, d: Math.round(D * rng(0.5, 0.8, 0.05)) }; }),
  draw: (p) => B.ring(p.D, p.d),
  text: (p) => `Ein Stahlrohr hat den Aussendurchmesser D = ${mm(p.D)} und den Innendurchmesser d = ${mm(p.d)}. Wie gross sind die Wanddicke b, der mittlere Durchmesser d_m und die Ringfläche A?<br>${gg(`D = ${mm(p.D)}, d = ${mm(p.d)}`, 'a) b in mm, b) d_m in mm, c) A in mm²')}`,
  asks: (p) => [{ k: 'a) b', unit: 'mm', v: (p.D - p.d) / 2, d: 1 }, { k: 'b) d_m', unit: 'mm', v: (p.D + p.d) / 2, d: 1 }, { k: 'c) A', unit: 'mm²', v: rA(p) }],
  fehler: (p) => nurKlar([
    { ask: 0, v: p.D - p.d, msg: 'Das sind zwei Wände. Eine Wand: durch 2 teilen.' },
    { ask: 2, v: kr(p.D - p.d), msg: 'Zuerst jeden Durchmesser quadrieren, dann abziehen: D² − d² ist nicht (D − d)².' },
    { ask: 2, v: 4 * rA(p), msg: 'Du hast den Durchmesser als Radius eingesetzt. Es fehlt «: 4».' },
    { ask: 2, v: kr(p.D), msg: 'Das ist der volle Kreis. Die Bohrung noch abziehen.' },
  ], [(p.D - p.d) / 2, (p.D + p.d) / 2, rA(p)]),
  tipps: () => ['Grosser Kreis minus kleiner Kreis.', 'Kürzer: A = π : 4 · (D² − d²). Die Quadrate zuerst ausrechnen.', 'Kontrolle mit A = π · d_m · b: Der Ring wird in Gedanken zu einem geraden Streifen aufgebogen.'],
  loesung: (p) => [
    `a) b = ${bruch(`${mm(p.D)} − ${mm(p.d)}`, '2')} = ${b(mm((p.D - p.d) / 2, 1))}`,
    `b) d_m = ${bruch(`${mm(p.D)} + ${mm(p.d)}`, '2')} = ${b(mm((p.D + p.d) / 2, 1))}`,
    `c) A = ${bruch('π', '4')} · (${mm2(p.D ** 2)} − ${mm2(p.d ** 2)}) = ${b(mm2(rA(p)))}`,
    `Kontrolle: A = π · ${mm((p.D + p.d) / 2, 1)} · ${mm((p.D - p.d) / 2, 1)} = ${mm2(rA(p))}`,
  ],
});

const fl15 = task<P14>({
  id: 'fl15', karte: 'kreis', stufe: 1, familie: 'rechnen', title: 'Ellipse: Mannloch im Kessel', src: RB('52'),
  // Kontrolle RB S. 52 Nr. 3: 380 · 280 mm → 835,7 cm²
  gen: erst({ D: 420, d: 320 }, () => { const D = rng(300, 600, 20); return { D, d: Math.round(D * rng(0.6, 0.85, 0.05) / 10) * 10 }; }),
  draw: (p) => B.ellipse(p.D, p.d),
  text: (p) => `Das Mannloch eines Kessels ist eine Ellipse. Welche Fläche hat die Öffnung?<br>${gg(`Länge D = ${mm(p.D)}, Breite d = ${mm(p.d)}`, 'A in dm²')}`,
  asks: (p) => [{ k: 'A', unit: 'dm²', v: (PI * p.D * p.d) / 40000, d: 2 }],
  fehler: (p) => nurKlar([
    { ask: 0, v: (PI * p.D * p.d) / 10000, msg: 'D und d sind ganze Achsen, keine Radien. Es fehlt «: 4».' },
    { ask: 0, v: (p.D * p.d) / 10000, msg: 'Das ist das Rechteck um die Ellipse. Noch mal π : 4 rechnen.' },
    { ask: 0, v: (PI * p.D * p.d) / 400, msg: 'Das sind cm². 1 dm² = 100 cm² = 10 000 mm².' },
    { ask: 0, v: (PI * p.D * p.d) / 4000, msg: 'Von mm² zu dm² sind es 2 Stufen: 100 · 100 = 10 000.' },
  ], [(PI * p.D * p.d) / 40000]),
  tipps: () => ['Wie beim Kreis, aber statt d · d steht D · d.', 'A = π · D · d : 4 gibt mm².', '1 dm² = 10 000 mm².'],
  loesung: (p) => [`A = ${bruch(`π · ${mm(p.D)} · ${mm(p.d)}`, '4')} = ${mm2((PI * p.D * p.d) / 4)} = ${b(u((PI * p.D * p.d) / 40000, 'dm²', 2))}`],
});

interface P16 { d: number; f: 0 | 1 | 2; o: number[] }
const weg16 = (p: P16): Zeile[] => {
  const ok = kr(p.d), A2 = p.f === 0 ? 4 * ok : p.f === 1 ? ok / 4 : ok;
  return [
    { nr: '1', l: 'd', r: `${p.d} mm, also r = ${zahl(p.d / 2)} mm` },
    { nr: '2', l: 'A', r: p.f === 0 ? `π · (${p.d} mm)²` : p.f === 1 ? `[π · (${zahl(p.d / 2)} mm)²|4]` : `[π · (${p.d} mm)²|4]` },
    { nr: '3', l: 'A', r: `${zahl(A2, 0)} mm²` },
    { nr: '4', l: 'A', r: p.f === 2 ? `${zahl(A2 / 10, 1)} cm²` : `${zahl(A2 / 100, 2)} cm²` },
  ];
};
const F16 = [
  ['Zeile 2: d steht an der Stelle von r.', 'Er rechnet π · r², setzt aber den Durchmesser ein. Das Resultat wird 4-mal zu gross.'],
  ['Zeile 2: r steht an der Stelle von d.', 'In der Formel mit «: 4» gehört der Durchmesser. Mit r wird das Resultat 4-mal zu klein.'],
  ['Zeile 4: Die Umrechnung stimmt nicht.', '1 cm² = 100 mm². Hier wurde nur durch 10 geteilt.'],
] as const;
const fl16 = task<P16>({
  id: 'fl16', karte: 'kreis', stufe: 2, familie: 'fehler', title: 'Kreisfläche: Wo steckt der Fehler?', src: K('Fehler finden'),
  gen: erst({ d: 40, f: 0, o: [2, 0, 1] }, () => ({ d: rng(20, 90, 2), f: pick([0, 1, 2] as const), o: ord(3)[0] })),
  draw: (p) => rechenweg(weg16(p), { titel: 'Rechenweg mit einem Fehler' }),
  text: (p) => `Ein Kollege berechnet die Querschnittsfläche einer Welle mit ${mm(p.d)} Durchmesser. Im Rechenweg steckt genau ein Fehler.<br>${gg(`d = ${mm(p.d)}`, 'a) der Fehler, b) A richtig in cm²')}`,
  asks: (p) => [
    W('a) Was ist falsch?', p.o, F16[p.f][0], [0, 1, 2].filter((i) => i !== p.f).map((i): [string, string] => [F16[i][0], i === 2 ? 'Schau genau: Von Zeile 3 zu Zeile 4 wird durch 100 geteilt. Das stimmt.' : p.f === 2 ? 'Zeile 2 stimmt: Formel mit «: 4» und Durchmesser.' : i === 0 ? 'Schau genau: In Zeile 2 steht der Radius und trotzdem «: 4».' : 'Schau genau: In Zeile 2 fehlt «: 4», und es steht der Durchmesser.'])),
    { k: 'b) A', unit: 'cm²', v: kr(p.d) / 100, d: 2 },
  ],
  fehler: (p) => nurKlar([
    { ask: 1, v: (4 * kr(p.d)) / 100, msg: 'Das ist mit d statt r gerechnet, 4-mal zu gross.' },
    { ask: 1, v: kr(p.d) / 400, msg: 'Das ist mit r statt d gerechnet, 4-mal zu klein.' },
    { ask: 1, v: kr(p.d) / 10, msg: '1 cm² = 100 mm². Teile durch 100.' },
  ], [0, kr(p.d) / 100]),
  tipps: () => ['Zwei Formeln, beide richtig: A = π · r² oder A = π · d² : 4. Mischen darf man sie nicht.', 'Vergleiche in Zeile 2: Welche Formel ist es, und welcher Wert steht drin?', 'Kontrolliere auch die Umrechnung von mm² in cm².'],
  loesung: (p) => [
    `a) ${F16[p.f][0]} ${F16[p.f][1]}`,
    `b) A = ${bruch(`π · (${mm(p.d)})²`, '4')} = ${mm2(kr(p.d), 1)} = ${b(cm2(kr(p.d) / 100, 2))}`,
  ],
});

interface P17 { D: number; n: number; wahr: boolean }
const fl17 = task<P17>({
  id: 'fl17', karte: 'kreis', stufe: 3, familie: 'waswaere', title: 'Ein Rohr wird zu mehreren', src: K('Rohrverzweigung, Idee RB S. 51'),
  // Kontrolle RB S. 51 Nr. 6: 38,1 mm auf 3 Rohre → 22,0 mm
  gen: erst({ D: 60, n: 3, wahr: false }, () => ({ D: rng(30, 100, 5), n: pick([2, 3, 4]), wahr: pick([true, false]) })),
  draw: (p) => B.verzweigung(p.D, p.n),
  text: (p) => `Ein Rohr mit ${mm(p.D)} Innendurchmesser verzweigt sich auf ${p.n} gleiche Rohre. Zusammen sollen sie gleich viel freien Querschnitt haben wie das grosse Rohr.<br>${gg(`D = ${mm(p.D)}, n = ${p.n}`, 'a) A des grossen Rohrs in cm², b) d eines kleinen Rohrs in mm')}`,
  asks: (p) => [
    { k: 'a) A', unit: 'cm²', v: kr(p.D) / 100, d: 2 },
    { k: 'b) d', unit: 'mm', v: p.D / Math.sqrt(p.n), d: 1 },
    p.wahr
      ? RF(`c) «Ist D doppelt so gross, brauchen auch die ${p.n} kleinen Rohre den doppelten Durchmesser.»`, true, `Doch: d = D : √${p.n}. Der Faktor 2 geht direkt auf d über.`)
      : RF(`c) «${p.n} Rohre mit D : ${p.n} Innendurchmesser wären auch genug.»`, false, `Falsch: Ein Rohr mit D : ${p.n} hat nur 1/${p.n ** 2} der Fläche. ${p.n} Stück geben zusammen nur 1/${p.n} des grossen Rohrs.`),
  ],
  fehler: (p) => nurKlar([
    { ask: 0, v: (4 * kr(p.D)) / 100, msg: 'd statt r eingesetzt: Es fehlt «: 4».' },
    { ask: 0, v: kr(p.D) / 10, msg: 'Umrechnungszahl 100: 1 cm² = 100 mm².' },
    { ask: 1, v: p.D / p.n, msg: `Nicht der Durchmesser wird durch ${p.n} geteilt, sondern die Fläche.` },
    { ask: 1, v: p.D / Math.sqrt(p.n) / 2, msg: 'Das ist der Radius. Gefragt ist der Durchmesser.' },
  ], [kr(p.D) / 100, p.D / Math.sqrt(p.n)]),
  tipps: (p) => [`Teile zuerst die Fläche durch ${p.n}.`, 'Aus der Teilfläche den Durchmesser rechnen: d = √(4 · A : π).', `Kürzer: d² = D² : ${p.n}, also d = D : √${p.n}.`],
  loesung: (p) => [
    `a) A = ${bruch(`π · (${mm(p.D)})²`, '4')} = ${mm2(kr(p.D), 1)} = ${b(cm2(kr(p.D) / 100, 2))}`,
    `b) Ein kleines Rohr: ${mm2(kr(p.D), 1)} : ${p.n} = ${mm2(kr(p.D) / p.n, 1)}`,
    `d = ${wurzel(bruch(`4 · ${mm2(kr(p.D) / p.n, 1)}`, 'π'))} = ${b(mm(p.D / Math.sqrt(p.n), 1))}`,
    p.wahr
      ? `c) Richtig. d = D : √${p.n}. Wird D doppelt so gross, wird auch d doppelt so gross. Die Flächen werden beide 4-mal so gross.`
      : `c) Falsch. Ein Rohr mit D : ${p.n} hat nur 1/${p.n ** 2} der Fläche, denn die Fläche hängt von d² ab. ${p.n} Stück geben zusammen nur 1/${p.n} des grossen Rohrs.`,
  ],
});

// ==================== Kreisausschnitt und Kreisabschnitt ====================
interface P18 { d: number; a: number }
const lB = (r: number, a: number) => (PI * r * a) / 180;
const fl18 = task<P18>({
  id: 'fl18', karte: 'bogen', stufe: 2, familie: 'rechnen', title: 'Kreisausschnitt: Formblech', src: TB('24'),
  // Kontrolle TB S. 24: d = 48 mm, 110° → l_B = 46,1 mm, A = 552,9 mm²
  gen: erst({ d: 80, a: 110 }, () => ({ d: rng(40, 160, 4), a: pick([60, 72, 80, 100, 110, 120, 135, 140]) })),
  draw: (p) => B.bogen('ausschnitt', p.d / 2, p.a, { lB: true }),
  text: (p) => `Ein Formblech ist ein Kreisausschnitt, wie ein Stück Torte. Wie lang ist der Bogen l_B? Wie gross ist die Fläche A?<br>${gg(`d = ${mm(p.d)} (r = ${mm(p.d / 2)}), α = ${p.a}°`, 'a) l_B in mm, b) A in mm²')}`,
  asks: (p) => [{ k: 'a) l_B', unit: 'mm', v: lB(p.d / 2, p.a), d: 1 }, { k: 'b) A', unit: 'mm²', v: (kr(p.d) * p.a) / 360, d: 1 }],
  fehler: (p) => nurKlar([
    { ask: 0, v: lB(p.d, p.a), msg: 'Du hast d statt r eingesetzt. Mit r gilt l_B = π · r · α : 180°.' },
    { ask: 0, v: PI * p.d, msg: `Das ist der ganze Umfang. Der Bogen ist nur ${p.a}° von 360°.` },
    { ask: 1, v: (4 * kr(p.d) * p.a) / 360, msg: 'd statt r: Im Kreis fehlt «: 4».' },
    { ask: 1, v: (lB(p.d / 2, p.a) * p.d) / 2, msg: 'Es fehlt ein Faktor 1/2: A = l_B · r : 2, mit dem Radius r.' },
    { ask: 1, v: kr(p.d), msg: `Das ist der volle Kreis. Noch mal ${p.a}° : 360°.` },
  ], [lB(p.d / 2, p.a), (kr(p.d) * p.a) / 360]),
  tipps: (p) => [`Der Ausschnitt ist ${p.a}° von 360° des ganzen Kreises.`, 'Das gilt für den Bogen und für die Fläche.', 'Kontrolle: A = l_B · r : 2.'],
  loesung: (p) => [
    `a) l_B = ${bruch(`π · ${mm(p.d / 2)} · ${p.a}°`, '180°')} = ${b(mm(lB(p.d / 2, p.a), 1))}`,
    `b) A = ${bruch(`π · (${mm(p.d)})²`, '4')} · ${bruch(`${p.a}°`, '360°')} = ${b(mm2((kr(p.d) * p.a) / 360, 1))}`,
    `Kontrolle: A = ${bruch(`${mm(lB(p.d / 2, p.a), 2)} · ${mm(p.d / 2)}`, '2')} = ${mm2((kr(p.d) * p.a) / 360, 1)}`,
  ],
});

interface P19 { R: number; r: number; a: number }
const A19 = (p: P19) => (PI * (p.R ** 2 - p.r ** 2) * p.a) / 360;
const fl19 = task<P19>({
  id: 'fl19', karte: 'bogen', stufe: 2, familie: 'rechnen', title: 'Abdeckblech: Kreisringausschnitt', src: RB('51'),
  // Kontrolle RB S. 51 Nr. 8: R620, R64, 72° → 23,90 dm²
  gen: erst({ R: 500, r: 120, a: 80 }, () => ({ R: rng(300, 700, 20), r: rng(90, 160, 10), a: pick([60, 72, 75, 90, 100, 110]) })),
  draw: (p) => B.ringstueck(p.R, p.r, p.a),
  text: (p) => `Ein Abdeckblech ist ein Stück aus einem Kreisring. Wie viel Blech braucht es ohne Verschnitt?<br>${gg(`R = ${mm(p.R)}, r = ${mm(p.r)}, α = ${p.a}°`, 'A in dm²')}`,
  asks: (p) => [{ k: 'A', unit: 'dm²', v: A19(p) / 10000, d: 2 }],
  fehler: (p) => nurKlar([
    { ask: 0, v: A19(p) / 40000, msg: 'Im Bild stehen Radien, keine Durchmesser. Mit Radien fällt «: 4» weg.' },
    { ask: 0, v: (PI * (p.R - p.r) ** 2 * p.a) / 3600000, msg: 'Zuerst quadrieren, dann abziehen: R² − r² ist nicht (R − r)².' },
    { ask: 0, v: (PI * p.R ** 2 * p.a) / 3600000, msg: 'Der kleine Ausschnitt mit dem Radius r fehlt im Blech. Abziehen.' },
    { ask: 0, v: (PI * (p.R ** 2 - p.r ** 2)) / 10000, msg: `Das ist der ganze Kreisring. Noch mal ${p.a}° : 360°.` },
    { ask: 0, v: A19(p) / 100, msg: 'Das sind cm². 1 dm² = 10 000 mm².' },
  ], [A19(p) / 10000]),
  tipps: () => ['Grosser Ausschnitt minus kleiner Ausschnitt, beide mit dem gleichen Winkel.', 'Zusammengefasst: A = π · (R² − r²) · α : 360°.', '1 dm² = 10 000 mm².'],
  loesung: (p) => [
    `A = π · (${mm2(p.R ** 2)} − ${mm2(p.r ** 2)}) · ${bruch(`${p.a}°`, '360°')} = ${mm2(A19(p))}`,
    `A = ${mm2(A19(p))} : 10'000 = ${b(u(A19(p) / 10000, 'dm²', 2))}`,
  ],
});

interface P20 { r: number; a: number }
const seg = (p: P20) => { const l = 2 * p.r * Math.sin(rad(p.a / 2)), h = p.r * (1 - Math.cos(rad(p.a / 2))), B0 = lB(p.r, p.a); return { l, h, B0, A: (B0 * p.r - l * (p.r - h)) / 2 }; };
const fl20 = task<P20>({
  id: 'fl20', karte: 'bogen', stufe: 3, familie: 'kette', knobel: true, title: 'Kreisabschnitt: Scheibenfeder', src: TB('24'),
  // Kontrolle TB S. 24: r = 30 mm, 120° → l = 51,96 mm, b = 15 mm, A = 552,8 mm²
  gen: erst({ r: 16, a: 140 }, () => ({ r: rng(10, 60, 1), a: pick([90, 100, 110, 120, 130, 140, 150]) })),
  draw: (p) => B.bogen('abschnitt', p.r, p.a, { l: 'l = ?', b: 'b = ?' }),
  text: (p) => `Die Seitenfläche einer Scheibenfeder ist ein Kreisabschnitt: Die gerade Sehne schneidet ein Stück vom Kreis ab. Wie gross sind die Sehnenlänge l, die Breite b und die Fläche A?<br>${gg(`r = ${mm(p.r)}, α = ${p.a}°`, 'a) l in mm, b) b in mm, c) A in mm²')}`,
  asks: (p) => { const q = seg(p); return [{ k: 'a) l', unit: 'mm', v: q.l, d: 2 }, { k: 'b) b', unit: 'mm', v: q.h, d: 2 }, { k: 'c) A', unit: 'mm²', v: q.A, d: 1 }]; },
  fehler: (p) => { const q = seg(p); return nurKlar([
    { ask: 0, v: q.l / 2, msg: 'Das ist die halbe Sehne. Mal 2 rechnen.' },
    { ask: 0, v: 2 * p.r * Math.sin(rad(p.a)), msg: 'Im Sinus steht der halbe Winkel α : 2.' },
    { ask: 1, v: p.r - q.h, msg: 'Das ist der Abstand von der Mitte bis zur Sehne. b = r minus diesen Abstand.' },
    { ask: 2, v: (q.B0 * p.r) / 2, msg: 'Das ist der ganze Kreisausschnitt. Das Dreieck bis zur Mitte noch abziehen.' },
    { ask: 2, v: (q.B0 * p.r + q.l * (p.r - q.h)) / 2, msg: 'Das Dreieck gehört nicht dazu: abziehen statt addieren.' },
    { ask: 2, v: (q.l * q.h) / 2, msg: 'Oben ist ein Bogen, kein Dreieck. Rechne Ausschnitt minus Dreieck.' },
  ], [q.l, q.h, q.A]); },
  tipps: (p) => [`Halber Winkel: ${p.a}° : 2 = ${zahl(p.a / 2)}°. Taschenrechner auf Grad (DEG).`, 'Fläche = Kreisausschnitt minus Dreieck zwischen Mitte und Sehne.', 'Das Dreieck hat die Grundseite l und die Höhe r − b.'],
  loesung: (p) => { const q = seg(p); return [
    `a) l = 2 · ${mm(p.r)} · sin ${zahl(p.a / 2)}° = ${b(mm(q.l, 2))}`,
    `b) b = ${mm(p.r)} · (1 − cos ${zahl(p.a / 2)}°) = ${b(mm(q.h, 2))}`,
    `c) Bogen: l_B = ${bruch(`π · ${mm(p.r)} · ${p.a}°`, '180°')} = ${mm(q.B0, 2)}`,
    `A = ${bruch(`${mm(q.B0, 2)} · ${mm(p.r)} − ${mm(q.l, 2)} · (${mm(p.r)} − ${mm(q.h, 2)})`, '2')} = ${b(mm2(q.A, 1))}`,
  ]; },
});

// ==================== Zusammengesetzte Flächen ====================
const t21 = (p: B.Trichter) => { const h2 = p.H - p.h1 - p.h3, A1 = p.B * p.h1, A2 = ((p.B + p.b) / 2) * h2, A3 = p.b * p.h3; return { h2, A1, A2, A3, A: A1 + A2 + A3 }; };
const fl21 = task<B.Trichter>({
  id: 'fl21', karte: 'zusammen', stufe: 2, familie: 'rechnen', title: 'Blechzuschnitt aus drei Teilen', src: QN,
  gen: erst({ B: 260, b: 80, H: 420, h1: 90, h3: 170 }, () => { const b0 = rng(60, 120, 10), h1 = rng(70, 120, 10), h3 = rng(120, 200, 10); return { b: b0, B: b0 + rng(100, 200, 20), h1, h3, H: h1 + h3 + rng(100, 180, 10) }; }),
  draw: (p) => B.trichter(p),
  text: () => `Wie gross ist die Fläche des gezeichneten Blechs? Alle Masse in mm.<br>${gg('Zeichnung', 'a) Höhe h_2 des schrägen Teils in mm, b) A in cm²')}`,
  asks: (p) => [{ k: 'a) h_2', unit: 'mm', v: t21(p).h2 }, { k: 'b) A', unit: 'cm²', v: t21(p).A / 100, d: 1 }],
  fehler: (p) => { const q = t21(p); return nurKlar([
    { ask: 0, v: p.H - p.h1, msg: `Auch die ${fmt(p.h3)} mm unten noch abziehen.` },
    { ask: 0, v: p.H - p.h3, msg: `Auch die ${fmt(p.h1)} mm oben noch abziehen.` },
    { ask: 1, v: q.A / 1000, msg: '1 cm² = 100 mm², nicht 1000.' },
    { ask: 1, v: q.A / 10, msg: '1 cm² = 100 mm². Teile durch 100, nicht durch 10.' },
    { ask: 1, v: (q.A + q.A2) / 100, msg: 'Beim Trapez fehlt die Teilung durch 2.' },
    { ask: 1, v: (q.A1 + p.B * q.h2 + q.A3) / 100, msg: 'Der mittlere Teil ist ein Trapez, kein Rechteck.' },
    { ask: 1, v: (q.A1 + q.A3) / 100, msg: 'Der mittlere Teil fehlt noch.' },
  ], [q.h2, q.A / 100]); },
  tipps: (p) => ['Teile das Blech in drei bekannte Flächen: Rechteck, Trapez, Rechteck.', `Die Höhe in der Mitte steht nicht auf der Zeichnung: ${fmt(p.H)} − ${fmt(p.h1)} − ${fmt(p.h3)}.`, 'Trapez: (grosse Länge + kleine Länge) : 2 mal Höhe.'],
  loesung: (p) => { const q = t21(p); return [
    `a) h_2 = ${mm(p.H)} − ${mm(p.h1)} − ${mm(p.h3)} = ${b(mm(q.h2))}`,
    `b) Rechteck oben: A_1 = ${mm(p.B)} · ${mm(p.h1)} = ${mm2(q.A1)}`,
    `Trapez: A_2 = ${bruch(`${mm(p.B)} + ${mm(p.b)}`, '2')} · ${mm(q.h2)} = ${mm2(q.A2)}`,
    `Rechteck unten: A_3 = ${mm(p.b)} · ${mm(p.h3)} = ${mm2(q.A3)}`,
    `A = ${mm2(q.A1)} + ${mm2(q.A2)} + ${mm2(q.A3)} = ${mm2(q.A)} = ${b(cm2(q.A / 100, 1))}`,
  ]; },
  loesungsbild: (p) => B.trichter(p, true),
  erklaerung: (p) => { const q = t21(p); return E(
    ['Das Blech hat keine einzelne bekannte Form. Suche waagrechte Trennlinien.', () => B.trichter(p)],
    [`Drei Teile: Rechteck A_1, Trapez A_2, Rechteck A_3. Höhe des Trapezes: ${mm(q.h2)}.`, () => B.trichter(p, true)],
    [`A_1 = ${mm2(q.A1)}, A_2 = ${mm2(q.A2)}, A_3 = ${mm2(q.A3)}. Zusammen <b>${mm2(q.A)} = ${cm2(q.A / 100, 1)}</b>.`, () => B.trichter(p, true)],
  ); },
});

const t22 = (p: B.Lasche) => { const A1 = p.D * p.l, A2 = kr(p.D) / 2, A3 = kr(p.d), A4 = (p.n * p.t) / 2; return { A1, A2, A3, A4, A: A1 + A2 - A3 - A4 }; };
const fl22 = task<B.Lasche>({
  id: 'fl22', karte: 'zusammen', stufe: 3, familie: 'rechnen', title: 'Lasche mit Bohrung und Kerbe', src: QN,
  gen: erst({ D: 60, l: 46, d: 34, n: 36, t: 10 }, () => { const D = rng(50, 110, 2), d = Math.round(D * rng(0.45, 0.62, 0.01)), t = Math.round(D * rng(0.16, 0.2, 0.01)); return { D, d, t, n: Math.round(D * rng(0.5, 0.65, 0.05)), l: Math.round(d / 2 + t + D * rng(0.12, 0.3, 0.02)) }; }),
  draw: (p) => B.lasche(p),
  text: () => `Die Lasche ist links halbrund. Sie hat eine Bohrung, und rechts ist eine dreieckige Kerbe ausgeschnitten. Wie gross ist die Fläche? Alle Masse in mm.<br>${gg('Zeichnung', 'a) Fläche der Bohrung A_3 in mm², b) A in mm²')}`,
  asks: (p) => [{ k: 'a) A_3', unit: 'mm²', v: t22(p).A3, d: 1 }, { k: 'b) A', unit: 'mm²', v: t22(p).A, d: 0 }],
  fehler: (p) => { const q = t22(p); return nurKlar([
    { ask: 0, v: 4 * q.A3, msg: 'd statt r eingesetzt: Es fehlt «: 4».' },
    { ask: 1, v: q.A + q.A2, msg: 'Links ist nur ein halber Kreis. Seine Fläche durch 2 teilen.' },
    { ask: 1, v: q.A + 2 * q.A3, msg: 'Die Bohrung ist Luft. Abziehen, nicht addieren.' },
    { ask: 1, v: q.A - q.A4, msg: 'Die Kerbe ist ein Dreieck: Grundseite mal Höhe durch 2.' },
    { ask: 1, v: q.A + q.A4, msg: 'Die Kerbe rechts fehlt noch. Abziehen.' },
    { ask: 1, v: p.D * (p.l + p.D / 2) - q.A3 - q.A4, msg: 'Links ist die Lasche rund, nicht eckig.' },
  ], [q.A3, q.A]); },
  tipps: (p) => ['Rechteck plus Halbkreis minus Bohrung minus Kerbe.', `Das Rechteck reicht von der Mitte der Bohrung bis zum rechten Rand: ${fmt(p.l)} mm lang und ${fmt(p.D)} mm breit.`, 'Die Kerbe ist ein Dreieck: Grundseite rechts, Höhe = Tiefe der Kerbe.'],
  loesung: (p) => { const q = t22(p); return [
    `Rechteck: A_1 = ${mm(p.D)} · ${mm(p.l)} = ${mm2(q.A1)}`,
    `Halbkreis: A_2 = ${bruch(`π · (${mm(p.D)})²`, '2 · 4')} = ${mm2(q.A2, 1)}`,
    `a) Bohrung: A_3 = ${bruch(`π · (${mm(p.d)})²`, '4')} = ${b(mm2(q.A3, 1))}`,
    `Kerbe: A_4 = ${bruch(`${mm(p.n)} · ${mm(p.t)}`, '2')} = ${mm2(q.A4, 1)}`,
    `b) A = ${mm2(q.A1)} + ${mm2(q.A2, 1)} − ${mm2(q.A3, 1)} − ${mm2(q.A4, 1)} = ${b(mm2(q.A, 1))}`,
  ]; },
  loesungsbild: (p) => B.lasche(p, true),
  erklaerung: (p) => { const q = t22(p); return E(
    ['Suche bekannte Formen. Was ist Material? Was ist Luft?', () => B.lasche(p)],
    ['Material: Rechteck A_1 und Halbkreis A_2. Luft: Bohrung A_3 und Kerbe A_4.', () => B.lasche(p, true)],
    [`Addieren: ${mm2(q.A1)} + ${mm2(q.A2, 1)}. Abziehen: ${mm2(q.A3, 1)} und ${mm2(q.A4, 1)}. Es bleiben <b>${mm2(q.A, 1)}</b>.`, () => B.lasche(p, true)],
  ); },
});

const A23 = (p: B.Doppel) => (p.B * p.H - (p.B - p.x) * p.h) / 100;
const fl23 = task<B.Doppel>({
  id: 'fl23', karte: 'zusammen', stufe: 3, familie: 'umgekehrt', title: 'Pleuelstange: Wie dick ist der Steg?', src: RB('49'),
  // Kontrolle RB S. 49 Nr. 6: B = 60, H = 100, h = 45, A = 42,9 cm² → x = 22 mm
  gen: erst({ B: 70, H: 100, h: 50, x: 24 }, () => { const H = rng(80, 130, 10), B0 = rng(60, 90, 2); return { H, B: B0, h: H / 2 + pick([0, 10]), x: rng(14, Math.round(B0 * 0.4 / 2) * 2, 2) }; }),
  draw: (p) => B.doppelT(p),
  text: (p) => `Der Querschnitt einer Pleuelstange soll genau ${cm2(A23(p), 2)} gross sein. Wie dick muss der Steg x sein? Rundungen nicht beachten.<br>${gg(`A = ${cm2(A23(p), 2)}, übrige Masse in der Zeichnung (mm)`, 'x in mm')}`,
  asks: (p) => [{ k: 'x', unit: 'mm', v: p.x }],
  fehler: (p) => nurKlar([
    { ask: 0, v: p.B - p.x, msg: 'Das ist die Breite beider Aussparungen zusammen. x = B minus diesen Wert.' },
    { ask: 0, v: (p.B - p.x) / 2, msg: 'Das ist die Breite einer Aussparung. Gefragt ist der Steg dazwischen.' },
    { ask: 0, v: (A23(p) * 100) / p.H, msg: 'So wäre der Querschnitt ein Rechteck. Oben und unten ist er aber breiter.' },
  ], [p.x]),
  tipps: (p) => [`Denke dir das volle Rechteck ${fmt(p.B)} × ${fmt(p.H)} und ziehe die zwei Aussparungen ab.`, `Die Aussparungen zusammen: volles Rechteck minus ${mm2(A23(p) * 100)}.`, `Beide sind ${fmt(p.h)} mm hoch. Fläche durch Höhe gibt ihre Breite zusammen.`],
  loesung: (p) => { const voll = p.B * p.H, weg = voll - A23(p) * 100; return [
    `Volles Rechteck: ${mm(p.B)} · ${mm(p.H)} = ${mm2(voll)}`,
    `Beide Aussparungen: 2 · A_2 = ${mm2(voll)} − ${mm2(A23(p) * 100)} = ${mm2(weg)}`,
    `Breite beider Aussparungen: ${bruch(mm2(weg), mm(p.h))} = ${mm(weg / p.h)}`,
    `x = ${mm(p.B)} − ${mm(weg / p.h)} = ${b(mm(p.x))}`,
  ]; },
  loesungsbild: (p) => B.doppelT(p, true),
});

interface P24 { l: number; b: number; s: number; o: number[] }
const fl24 = task<P24>({
  id: 'fl24', karte: 'zusammen', stufe: 1, familie: 'fehler', title: 'Winkel: Die Ecke zählt nur einmal', src: K('Fehler finden'),
  gen: erst({ l: 80, b: 60, s: 12, o: [1, 2, 0] }, () => ({ l: rng(60, 100, 5), b: rng(45, 80, 5), s: rng(8, 15, 1), o: ord(3)[0] })),
  draw: (p) => B.winkel(p.l, p.b, p.s),
  text: (p) => `Drei Lernende berechnen den Querschnitt dieses Winkels. Rundungen werden nicht beachtet.<br>${gg(`l = ${mm(p.l)}, b = ${mm(p.b)}, s = ${mm(p.s)}`, 'a) die richtige Rechnung, b) A in mm²')}`,
  asks: (p) => [
    W('a) Welche Rechnung stimmt?', p.o, `${p.l} · ${p.s} + ${p.b - p.s} · ${p.s}`, [
      [`${p.l} · ${p.s} + ${p.b} · ${p.s}`, `Die Ecke ${p.s} · ${p.s} steckt in beiden Rechtecken. Sie wird doppelt gezählt.`],
      [`${p.l - p.s} · ${p.s} + ${p.b - p.s} · ${p.s}`, `Hier fehlt die Ecke ${p.s} · ${p.s} ganz. Sie darf nur bei einem Rechteck weg.`],
    ]),
    { k: 'b) A', unit: 'mm²', v: p.s * (p.l + p.b - p.s) },
  ],
  fehler: (p) => nurKlar([
    { ask: 1, v: p.s * (p.l + p.b), msg: `Um ${p.s} · ${p.s} = ${mm2(p.s ** 2)} zu gross: Die Ecke ist doppelt gezählt.` },
    { ask: 1, v: p.s * (p.l + p.b - 2 * p.s), msg: 'Die Ecke fehlt ganz.' },
    { ask: 1, v: p.l * p.b, msg: 'Das ist das volle Rechteck. Innen ist der Winkel leer.' },
  ], [0, p.s * (p.l + p.b - p.s)]),
  tipps: () => ['Zeichne die Trennlinie ein. Jedes Stück darf genau einmal vorkommen.', 'Geht das liegende Rechteck über die ganze Länge, beginnt das stehende erst darüber.', 'Kontrolle: volles Rechteck minus leeres Rechteck, l · b − (l − s) · (b − s).'],
  loesung: (p) => [
    `A = ${mm(p.l)} · ${mm(p.s)} + (${mm(p.b)} − ${mm(p.s)}) · ${mm(p.s)} = ${mm2(p.l * p.s)} + ${mm2((p.b - p.s) * p.s)} = ${b(mm2(p.s * (p.l + p.b - p.s)))}`,
    `Kontrolle: ${mm2(p.l * p.b)} − ${mm(p.l - p.s)} · ${mm(p.b - p.s)} = ${mm2(p.l * p.b)} − ${mm2((p.l - p.s) * (p.b - p.s))} = ${mm2(p.s * (p.l + p.b - p.s))}`,
  ],
  loesungsbild: (p) => B.winkel(p.l, p.b, p.s, true),
});

const t31 = (p: B.Fuehrung) => { const A1 = p.B * p.h1, A2 = p.n * p.t, h3 = p.H - p.h1, A3 = ((p.o + p.u) / 2) * h3; return { A1, A2, A3, h3, A: A1 - A2 + A3 }; };
const fl31 = task<B.Fuehrung>({
  id: 'fl31', karte: 'zusammen', stufe: 2, familie: 'rechnen', title: 'Querschnitt einer Führung', src: `${QN} und RB S. 49`,
  gen: erst({ B: 160, h1: 70, n: 90, t: 26, H: 94, o: 100, u: 70 }, () => { const B0 = rng(150, 220, 10), h1 = rng(64, 84, 2), un = Math.round(B0 * 0.42 / 5) * 5; return { B: B0, h1, n: Math.round(B0 * 0.55 / 5) * 5, t: rng(22, 30, 2), H: h1 + rng(20, 30, 2), u: un, o: un + rng(20, 40, 10) }; }),
  draw: (p) => B.fuehrung(p),
  text: () => `Die Führung hat unten eine Nut und oben ein Trapez, das nach oben breiter wird. Wie gross ist die Querschnittsfläche? Alle Masse in mm.<br>${gg('Zeichnung', 'a) Fläche A_3 des Trapezes in mm², b) A in cm²')}`,
  asks: (p) => [{ k: 'a) A_3', unit: 'mm²', v: t31(p).A3 }, { k: 'b) A', unit: 'cm²', v: t31(p).A / 100, d: 2 }],
  fehler: (p) => { const q = t31(p); return nurKlar([
    { ask: 0, v: ((p.o + p.u) / 2) * p.H, msg: `${fmt(p.H)} mm ist die ganze Höhe. Das Trapez ist nur ${fmt(p.H)} − ${fmt(p.h1)} = ${fmt(q.h3)} mm hoch.` },
    { ask: 0, v: (p.o + p.u) * q.h3, msg: 'Mittlere Länge: Die Summe noch durch 2 teilen.' },
    { ask: 1, v: (q.A1 + q.A3) / 100, msg: 'Die Nut unten ist leer. Noch abziehen.' },
    { ask: 1, v: (q.A1 + q.A2 + q.A3) / 100, msg: 'Die Nut abziehen, nicht addieren.' },
    { ask: 1, v: q.A / 10, msg: '1 cm² = 100 mm².' },
  ], [q.A3, q.A / 100]); },
  tipps: () => ['Rechteck minus Nut plus Trapez.', 'Die Höhe des Trapezes ist die ganze Höhe minus die Höhe des Rechtecks.', 'Am Schluss mm² durch 100 teilen.'],
  loesung: (p) => { const q = t31(p); return [
    `Rechteck: A_1 = ${mm(p.B)} · ${mm(p.h1)} = ${mm2(q.A1)}`,
    `Nut: A_2 = ${mm(p.n)} · ${mm(p.t)} = ${mm2(q.A2)}`,
    `a) Trapez: A_3 = ${bruch(`${mm(p.o)} + ${mm(p.u)}`, '2')} · (${mm(p.H)} − ${mm(p.h1)}) = ${b(mm2(q.A3))}`,
    `b) A = ${mm2(q.A1)} − ${mm2(q.A2)} + ${mm2(q.A3)} = ${mm2(q.A)} = ${b(cm2(q.A / 100, 2))}`,
  ]; },
  loesungsbild: (p) => B.fuehrung(p, true),
});

// ==================== Verschnitt ====================
const t25 = (p: B.Knoten) => { const G = p.L * p.B, A1 = (p.l1 * p.B) / 2, A2 = ((p.B + p.b2) / 2) * p.l2, Aw = A1 + A2, V = G - Aw; return { G, A1, A2, Aw, V, pz: (V / G) * 100 }; };
const fl25 = task<B.Knoten>({
  id: 'fl25', karte: 'verschnitt', stufe: 2, familie: 'rechnen', title: 'Knotenblech aus der Blechtafel', src: RB('53'),
  // Kontrolle RB S. 53: 2000 × 1000, 1100, 800, 700 → 770 000 mm², 38,5 %
  gen: erst({ L: 1500, B: 800, l1: 700, l2: 600, b2: 500 }, () => { const L = pick([1200, 1500, 2000]), B0 = pick([600, 800, 1000]), l1 = Math.round(L * rng(0.35, 0.55, 0.05) / 50) * 50, l2 = Math.round(L * rng(0.3, 0.4, 0.05) / 50) * 50; return { L, B: B0, l1, l2, b2: Math.round(B0 * rng(0.5, 0.8, 0.1) / 10) * 10 }; }),
  draw: (p) => B.knotenblech(p),
  text: (p) => `Aus einer Blechtafel ${fmt(p.L)} × ${fmt(p.B)} wird ein Knotenblech geschnitten (blau). Wie gross ist der Verschnitt? Alle Masse in mm.<br>${gg('Zeichnung', 'a) A_W in dm², b) A_V in dm², c) A_V% in %')}`,
  asks: (p) => { const q = t25(p); return [{ k: 'a) A_W', unit: 'dm²', v: q.Aw / 1e4, d: 2 }, { k: 'b) A_V', unit: 'dm²', v: q.V / 1e4, d: 2 }, { k: 'c) A_V%', unit: '%', v: q.pz, d: 1 }]; },
  fehler: (p) => { const q = t25(p); return nurKlar([
    { ask: 0, v: (q.Aw + q.A1) / 1e4, msg: 'Links ist ein Dreieck: durch 2 teilen.' },
    { ask: 0, v: q.Aw / 100, msg: 'Das sind cm². 1 dm² = 10 000 mm².' },
    { ask: 1, v: q.Aw / 1e4, msg: 'Das ist das Werkstück. Der Verschnitt ist der Rest der Tafel.' },
    { ask: 2, v: (q.V / q.Aw) * 100, msg: 'Falsche Grundmenge: 100 % ist die Ausgangsfläche A_Ges, nicht das Werkstück.' },
    { ask: 2, v: (q.Aw / q.G) * 100, msg: 'Das ist der genutzte Teil. Der Verschnitt ist der Rest auf 100 %.' },
  ], [q.Aw / 1e4, q.V / 1e4, q.pz]); },
  tipps: () => ['Teile das Knotenblech bei der höchsten Stelle: links ein Dreieck, rechts ein Trapez.', 'Verschnitt = ganze Tafel minus Werkstück.', 'Die ganze Tafel (Ausgangsfläche) ist 100 %.'],
  loesung: (p) => { const q = t25(p); return [
    `Tafel: A_Ges = ${mm(p.L)} · ${mm(p.B)} = ${mm2(q.G)} = ${u(q.G / 1e4, 'dm²')}`,
    `a) A_1 = ${bruch(`${mm(p.l1)} · ${mm(p.B)}`, '2')} = ${mm2(q.A1)}, A_2 = ${bruch(`${mm(p.B)} + ${mm(p.b2)}`, '2')} · ${mm(p.l2)} = ${mm2(q.A2)}`,
    `A_W = ${mm2(q.Aw)} = ${b(u(q.Aw / 1e4, 'dm²', 2))}`,
    `b) A_V = ${u(q.G / 1e4, 'dm²')} − ${u(q.Aw / 1e4, 'dm²', 2)} = ${b(u(q.V / 1e4, 'dm²', 2))}`,
    `c) A_V% = ${bruch(u(q.V / 1e4, 'dm²', 2), u(q.G / 1e4, 'dm²'))} · 100 % = ${b(u(q.pz, '%', 1))}`,
  ]; },
  loesungsbild: (p) => B.knotenblech(p, true),
  erklaerung: (p) => { const q = t25(p); return E(
    ['Grau und blau zusammen ist die Tafel: 100 %. Blau ist das Werkstück, grau der Verschnitt.', () => B.knotenblech(p)],
    [`Werkstück teilen: Dreieck A_1 plus Trapez A_2 gibt A_W = ${u(q.Aw / 1e4, 'dm²', 2)}.`, () => B.knotenblech(p, true)],
    [`A_V = ${u(q.V / 1e4, 'dm²', 2)}. Geteilt durch die ganze Tafel: <b>${u(q.pz, '%', 1)}</b> Verschnitt.`, () => B.knotenblech(p, true)],
  ); },
});

const t26 = (p: B.Streifen) => { const Br = p.d + 2 * p.a, V = p.d + p.e, A = kr(p.d); return { Br, V, A, eta: (A / (V * Br)) * 100 }; };
const fl26 = task<B.Streifen>({
  id: 'fl26', karte: 'verschnitt', stufe: 2, familie: 'kette', title: 'Scheiben aus dem Blechstreifen', src: RB('241'),
  gen: erst({ d: 40, e: 3, a: 3 }, () => ({ d: rng(24, 60, 2), e: rng(2.5, 4, 0.5), a: rng(2.5, 4, 0.5) })),
  draw: (p) => B.streifen(p),
  text: (p) => `Runde Scheiben werden einreihig aus einem Blechstreifen geschnitten. Zwischen den Scheiben bleibt ein Steg e, am Rand die Randbreite a. Wie gut wird der Streifen genutzt?<br>${gg(`d = ${mm(p.d)}, e = ${mm(p.e)}, a = ${mm(p.a)}`, 'a) Streifenbreite B in mm, b) Vorschub V in mm, c) Ausnutzungsgrad η in %')}`,
  asks: (p) => { const q = t26(p); return [{ k: 'a) B', unit: 'mm', v: q.Br, d: 1 }, { k: 'b) V', unit: 'mm', v: q.V, d: 1 }, { k: 'c) η', unit: '%', v: q.eta, d: 1 }]; },
  fehler: (p) => { const q = t26(p); return nurKlar([
    { ask: 0, v: p.d + p.a, msg: 'Randbreite a gibt es oben und unten: zweimal addieren.' },
    { ask: 1, v: p.d + 2 * p.e, msg: 'Pro Scheibe zählt nur ein Steg.' },
    { ask: 2, v: 100 - q.eta, msg: 'Das ist der Verschnitt in %. Gefragt ist der genutzte Teil.' },
    { ask: 2, v: (PI / 4) * 100, msg: 'Steg und Rand gehören auch zum Streifen. Teile durch V · B.' },
    { ask: 2, v: 4 * q.eta, msg: 'd statt r eingesetzt. Mehr als 100 % kann nicht sein.' },
  ], [q.Br, q.V, q.eta]); },
  tipps: () => ['V ist der Weg von einer Scheibe zur nächsten.', 'Rechne mit einem einzigen Feld: Auf V · B liegt genau eine Scheibe.', 'η = Scheibenfläche durch Streifenfläche, mal 100 %.'],
  loesung: (p) => { const q = t26(p); return [
    `a) B = ${mm(p.d)} + 2 · ${mm(p.a)} = ${b(mm(q.Br, 1))}`,
    `b) V = ${mm(p.d)} + ${mm(p.e)} = ${b(mm(q.V, 1))}`,
    `Scheibe: A = ${bruch(`π · (${mm(p.d)})²`, '4')} = ${mm2(q.A, 1)}`,
    `c) η = ${bruch(`1 · ${mm2(q.A, 1)}`, `${mm(q.V, 1)} · ${mm(q.Br, 1)}`)} = ${zahl(q.eta / 100, 3)} = ${b(u(q.eta, '%', 1))}`,
    `Der Rest auf 100 % ist Verschnitt: ${u(100 - q.eta, '%', 1)}.`,
  ]; },
  loesungsbild: (p) => B.streifen(p, true),
});

interface P27 { d: number; h: number; p: number }
const t27 = (p: P27) => { const M = PI * p.d * p.h, Bo = kr(p.d), A = (M + Bo) / 1e6; return { M, Bo, A, Z: A * (1 + p.p / 100) }; };
const fl27 = task<P27>({
  id: 'fl27', karte: 'verschnitt', stufe: 3, familie: 'kette', title: 'Blechbedarf für einen Behälter', src: RB('51'),
  // Kontrolle RB S. 51 Nr. 11: ⌀0,4 m, 0,6 m hoch, 18 % → 1,04 m²
  gen: erst({ d: 500, h: 650, p: 15 }, () => ({ d: rng(300, 700, 50), h: rng(400, 900, 50), p: pick([10, 12, 15, 18, 20, 25]) })),
  draw: (p) => B.behaelter(p.d, p.h),
  text: (p) => `Ein zylindrischer Behälter ist oben offen. Er wird aus Stahlblech gebaut. Für Falze und Verschnitt kommt ein Zuschlag von ${p.p} % auf die Werkstückfläche dazu.<br>${gg(`d = ${mm(p.d)}, h = ${mm(p.h)}, Zuschlag ${p.p} %`, 'a) Werkstückfläche A_W in m², b) Blechbedarf A in m²')}`,
  asks: (p) => [{ k: 'a) A_W', unit: 'm²', v: t27(p).A, d: 3 }, { k: 'b) A', unit: 'm²', v: t27(p).Z, d: 3 }],
  fehler: (p) => { const q = t27(p); return nurKlar([
    { ask: 0, v: (q.M + 2 * q.Bo) / 1e6, msg: 'Oben ist der Behälter offen: nur ein Boden, kein Deckel.' },
    { ask: 0, v: q.M / 1e6, msg: 'Der Boden fehlt noch.' },
    { ask: 0, v: (q.M + 4 * q.Bo) / 1e6, msg: 'Beim Boden d statt r eingesetzt: Es fehlt «: 4».' },
    { ask: 1, v: q.A * (p.p / 100), msg: 'Das ist nur der Zuschlag. Die Werkstückfläche gehört dazu.' },
    { ask: 1, v: q.A / (1 - p.p / 100), msg: 'Der Zuschlag bezieht sich auf die Werkstückfläche: mal (1 + Zuschlag), nicht geteilt.' },
  ], [q.A, q.Z]); },
  tipps: () => ['Abwickeln: Der Mantel wird ein Rechteck mit der Länge π · d und der Höhe h.', 'Dazu kommt der Boden als Kreis. Oben ist offen.', 'Zuschlag: A_W ist 100 %. Dazu kommen die Prozent Zuschlag. 1 m² = 1 000 000 mm².'],
  loesung: (p) => { const q = t27(p); return [
    `Mantel: A_M = π · ${mm(p.d)} · ${mm(p.h)} = ${mm2(q.M)}`,
    `Boden: A_B = ${bruch(`π · (${mm(p.d)})²`, '4')} = ${mm2(q.Bo)}`,
    `a) A_W = ${mm2(q.M + q.Bo)} = ${b(u(q.A, 'm²', 3))}`,
    `b) A = ${u(q.A, 'm²', 3)} · ${zahl(1 + p.p / 100, 2)} = ${b(u(q.Z, 'm²', 3))}`,
  ]; },
  loesungsbild: (p) => B.abwicklung(p.d, p.h),
});

interface P28 { Aw: number; p: number; o: number[] }
const fl28 = task<P28>({
  id: 'fl28', karte: 'verschnitt', stufe: 3, familie: 'waswaere', title: 'Zuschlag oder Verschnitt?', src: K('Was wäre wenn'),
  gen: erst({ Aw: 60, p: 25, o: [1, 0, 2] }, () => ({ Aw: rng(20, 160, 4), p: pick([10, 15, 20, 25, 30, 40]), o: ord(3)[0] })),
  draw: (p) => B.balken(p.p),
  text: (p) => `Zwei Aufträge brauchen gleich viel Werkstückfläche. Auftrag A: ${p.p} % Zuschlag auf die Werkstückfläche. Auftrag B: Der Verschnitt ist ${p.p} % der Ausgangsfläche. Das Bild ist nur ein Schema, nicht massstäblich.<br>${gg(`A_W = ${u(p.Aw, 'dm²')}, p = ${p.p} %`, 'a) Blechbedarf A in dm², b) Blechbedarf B in dm²')}`,
  asks: (p) => [
    { k: 'a) Auftrag A', unit: 'dm²', v: p.Aw * (1 + p.p / 100), d: 2, tol: 0.004 },
    { k: 'b) Auftrag B', unit: 'dm²', v: p.Aw / (1 - p.p / 100), d: 2, tol: 0.004 },
    W('c) Warum braucht B mehr Blech?', p.o, 'Bei B ist die grössere Fläche 100 %.', [['Bei B ist die kleinere Fläche 100 %.', 'Das ist bei A so: Dort ist die Werkstückfläche 100 %.'], ['Bei B ist das Werkstück grösser.', 'Beide Werkstücke sind gleich gross.']]),
  ],
  fehler: (p) => nurKlar([
    { ask: 0, v: p.Aw / (1 - p.p / 100), msg: 'Das gehört zu B. Beim Zuschlag ist die Werkstückfläche 100 %: mal rechnen.' },
    { ask: 0, v: p.Aw * p.p / 100, msg: 'Das ist nur der Zuschlag. Die Werkstückfläche dazuzählen.' },
    { ask: 1, v: p.Aw * (1 + p.p / 100), msg: `Falsche Grundmenge. Bei B ist die Ausgangsfläche 100 %. Das Werkstück ist ${100 - p.p} % davon.` },
    { ask: 1, v: p.Aw * (1 - p.p / 100), msg: 'Die Tafel muss grösser sein als das Werkstück. Teilen, nicht mal rechnen.' },
  ], [p.Aw * (1 + p.p / 100), p.Aw / (1 - p.p / 100)], 0.005),
  tipps: (p) => ['Frage immer zuerst: Was ist 100 %?', `A: Die Werkstückfläche ist 100 %. Gesucht sind ${100 + p.p} %.`, `B: Die Ausgangsfläche ist 100 %. Das Werkstück ist ${100 - p.p} %.`],
  loesung: (p) => [
    `a) A = ${u(p.Aw, 'dm²')} · ${zahl(1 + p.p / 100, 2)} = ${b(u(p.Aw * (1 + p.p / 100), 'dm²', 2))}`,
    `b) A_Ges = ${bruch(`${u(p.Aw, 'dm²')} · 100 %`, `100 % − ${p.p} %`)} = ${bruch(u(p.Aw, 'dm²'), zahl(1 - p.p / 100, 2))} = ${b(u(p.Aw / (1 - p.p / 100), 'dm²', 2))}`,
    `Probe B: ${p.p} % von ${u(p.Aw / (1 - p.p / 100), 'dm²', 2)} sind ${u((p.Aw / (1 - p.p / 100)) * p.p / 100, 'dm²', 2)}. Es bleiben ${u(p.Aw, 'dm²')}.`,
    'c) Prozent von einer grösseren Fläche sind mehr dm².',
  ],
  loesungsbild: (p) => B.balken(p.p, true),
});

interface P29 { G: number; V: number; f: 0 | 1; o: number[] }
const fl29 = task<P29>({
  id: 'fl29', karte: 'verschnitt', stufe: 2, familie: 'fehler', title: 'Verschnitt: falsche Grundmenge', src: K('Fehler finden'),
  gen: erst({ G: 200, V: 40, f: 0, o: [2, 1, 0] }, () => { const G = pick([50, 80, 100, 120, 150, 200, 300]); return { G, V: Math.round(G * rng(0.15, 0.4, 0.05)), f: pick([0, 1] as const), o: ord(3)[0] }; }),
  draw: (p) => B.tafel(p.G, p.G - p.V),
  text: (p) => { const w = p.G - p.V, x = p.f === 0 ? p.V / w : w / p.G; return `Aus einer Tafel mit ${u(p.G, 'dm²')} entstehen Werkstücke mit zusammen ${u(w, 'dm²')}. Auf dem Blatt steht: «Verschnitt = ${p.f === 0 ? `${p.V} : ${w}` : `${w} : ${p.G}`} · 100 % = ${zahl(x * 100, 1)} %».<br>${gg(`A_Ges = ${u(p.G, 'dm²')}, A_W = ${u(w, 'dm²')}`, 'a) der Fehler, b) A_V% richtig')}`; },
  asks: (p) => [
    W('a) Was ist falsch?', p.o, p.f === 0 ? 'Geteilt wurde durch die Werkstückfläche.' : 'Gerechnet wurde der genutzte Teil.', [
      p.f === 0 ? ['Gerechnet wurde der genutzte Teil.', 'Nein, oben im Bruch steht der Verschnitt. Schau auf die Zahl unten.'] : ['Geteilt wurde durch die Werkstückfläche.', 'Nein, unten steht die ganze Tafel. Schau auf die Zahl oben.'],
      ['Geteilt wurde durch die ganze Tafel.', p.f === 0 ? 'Das wäre richtig. Hier steht unten aber das Werkstück.' : 'Das stimmt zwar, ist aber richtig so. Der Fehler steckt oben im Bruch.'],
    ]),
    { k: 'b) A_V%', unit: '%', v: (p.V / p.G) * 100, d: 1 },
  ],
  fehler: (p) => nurKlar([
    { ask: 1, v: (p.V / (p.G - p.V)) * 100, msg: '100 % ist die Ausgangsfläche, also die ganze Tafel.' },
    { ask: 1, v: ((p.G - p.V) / p.G) * 100, msg: 'Das ist der genutzte Teil. Gefragt ist der Verschnitt.' },
  ], [0, (p.V / p.G) * 100]),
  tipps: () => ['Grundmenge ist die Ausgangsfläche: Die ganze Tafel ist 100 %.', 'Oben im Bruch steht das, wonach gefragt ist: der Verschnitt.', 'Kontrolle: Verschnitt und genutzter Teil geben zusammen 100 %.'],
  loesung: (p) => [
    p.f === 0 ? 'a) Unten im Bruch steht die Werkstückfläche. Dort gehört die Ausgangsfläche hin.' : 'a) Oben im Bruch steht die Werkstückfläche. Dort gehört der Verschnitt hin.',
    `b) A_V = ${u(p.G, 'dm²')} − ${u(p.G - p.V, 'dm²')} = ${u(p.V, 'dm²')}`,
    `A_V% = ${bruch(u(p.V, 'dm²'), u(p.G, 'dm²'))} · 100 % = ${b(u((p.V / p.G) * 100, '%', 1))}`,
  ],
  loesungsbild: (p) => B.tafel(p.G, p.G - p.V, { p: `${zahl((p.V / p.G) * 100, 1)} %` }),
});

const t30 = (p: B.Schachtel) => { const La = p.n * p.l1, Lb = (p.n - 1) * lm(p) + p.l1, Aw = p.n * lm(p) * p.b; return { La, Lb, Aw, va: (1 - Aw / (La * p.b)) * 100, vb: (1 - Aw / (Lb * p.b)) * 100 }; };
const fl30 = task<B.Schachtel>({
  id: 'fl30', karte: 'verschnitt', stufe: 3, familie: 'waswaere', knobel: true, title: 'Trapeze geschickt verschachteln', src: K('Was wäre wenn'),
  gen: erst({ l1: 120, l2: 60, b: 80, n: 4 }, () => { const l1 = rng(90, 160, 10); return { l1, l2: Math.round(l1 * rng(0.4, 0.6, 0.1) / 10) * 10, b: rng(60, 100, 10), n: pick([4, 5, 6]) }; }),
  draw: (p) => B.schachteln(p),
  text: (p) => `${p.n} gleiche Trapeze werden aus einem Streifen geschnitten. A: alle gleich gelegt. B: jedes zweite gewendet. Die Schnittbreite wird nicht beachtet.<br>${gg(`l_1 = ${mm(p.l1)}, l_2 = ${mm(p.l2)}, b = ${mm(p.b)}, n = ${p.n}`, 'a) Länge L_A, b) Länge L_B in mm, c) Verschnitt in % bei A, d) bei B')}`,
  asks: (p) => { const q = t30(p); return [{ k: 'a) L_A', unit: 'mm', v: q.La }, { k: 'b) L_B', unit: 'mm', v: q.Lb }, { k: 'c) A_V% bei A', unit: '%', v: q.va, d: 1 }, { k: 'd) A_V% bei B', unit: '%', v: q.vb, d: 1 }]; },
  fehler: (p) => { const q = t30(p); return nurKlar([
    { ask: 1, v: p.n * lm(p), msg: 'Fast: Am Anfang und am Ende bleibt je eine schräge Ecke. Letztes Trapez mit der ganzen Länge l_1 rechnen.' },
    { ask: 2, v: (q.La * p.b / q.Aw - 1) * 100, msg: 'Falsche Grundmenge: Der ganze Streifen ist 100 %.' },
    { ask: 2, v: 100 - q.va, msg: 'Das ist der genutzte Teil.' },
    { ask: 3, v: (q.Lb * p.b / q.Aw - 1) * 100, msg: 'Falsche Grundmenge: Der ganze Streifen ist 100 %.' },
    { ask: 3, v: 100 - q.vb, msg: 'Das ist der genutzte Teil.' },
  ], [q.La, q.Lb, q.va, q.vb]); },
  tipps: (p) => ['Bei A braucht jedes Trapez die volle Länge l_1.', `Bei B rückt jedes nächste Trapez nur um die mittlere Länge l_m = ${mm(lm(p))} weiter. Das letzte braucht noch die ganze Länge l_1.`, 'Verschnitt in %: (Streifen − Werkstücke) : Streifen. Die Breite b kürzt sich weg.'],
  loesung: (p) => { const q = t30(p); return [
    `Werkstücke: A_W = ${p.n} · ${bruch(`${mm(p.l1)} + ${mm(p.l2)}`, '2')} · ${mm(p.b)} = ${mm2(q.Aw)}`,
    `a) L_A = ${p.n} · ${mm(p.l1)} = ${b(mm(q.La))}`,
    `b) L_B = ${p.n - 1} · ${mm(lm(p))} + ${mm(p.l1)} = ${b(mm(q.Lb))}`,
    `c) A_V% = ${bruch(`${mm2(q.La * p.b)} − ${mm2(q.Aw)}`, mm2(q.La * p.b))} · 100 % = ${b(u(q.va, '%', 1))}`,
    `d) A_V% = ${bruch(`${mm2(q.Lb * p.b)} − ${mm2(q.Aw)}`, mm2(q.Lb * p.b))} · 100 % = ${b(u(q.vb, '%', 1))}`,
    'Wenden spart Blech, ohne dass sich das Werkstück ändert.',
  ]; },
  loesungsbild: (p) => B.schachteln(p, [`A: ${zahl(t30(p).va, 1)} % Verschnitt`, `B: ${zahl(t30(p).vb, 1)} % Verschnitt`]),
});

export const AUFGABEN: Task[] = [
  fl1, fl2, fl3, fl4, fl5, fl6, fl7, fl8, fl9, fl10, fl11, fl12, fl13, fl14, fl15, fl16,
  fl17, fl18, fl19, fl20, fl21, fl22, fl31, fl23, fl24, fl25, fl26, fl27, fl28, fl29, fl30,
];
