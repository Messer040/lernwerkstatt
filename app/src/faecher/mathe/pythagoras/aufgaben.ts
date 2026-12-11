// Aufgaben zum Kapitel Pythagoras, nach Rechenbuch Metall S. 35–37 und QN Pythagoras (BBZ BL). Eigene Zahlen, Worte und Bilder.
// Prüfungsstil: geg / ges, Formel, Werte mit Einheit einsetzen, Resultat doppelt unterstrichen.
import { task, type Task } from '../../../core/types';
import { erst } from '../../../core/erst';
import { eq } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { ord, RF, W } from '../../maschinen/hilfe';
import { alsHtml, rechenweg, type Zeile } from '../formelsatz';
import { exakt, gg } from '../qn';
import { einsetzen, type Werte } from '../term';
import { zeileHtml } from '../weg';
import * as B from './bilder';

const RB = (s: string) => `nach Rechenbuch Metall, S. ${s}`;
const QN = (n: number, s: string) => `nach QN Pythagoras (BBZ BL), Aufgabe ${n} · Rechenbuch Metall, S. ${s}`;
type X = [string, string];
const NB = ' ';

/** Zahl mit höchstens d Stellen und Einheit, mit geschütztem Leerzeichen. */
const gr = (v: number, e = 'mm', d = 2) => `${fmt(v, exakt(v, d))}${NB}${e}`;
const mm = (v: number, d = 2) => gr(v, 'mm', d);
/** Masszahl im Bild: in mm, darum ohne Einheit. */
const nr = (v: number, d = 2) => fmt(v, exakt(v, d));
const m = (v: number, d = 3) => gr(v, 'm', d);
const hyp = Math.hypot;
const kat = (c: number, a: number) => Math.sqrt(c * c - a * a);

/** Brüche unter der Wurzel als «d : 2» schreiben. Im HTML-Text liefe der Wurzelstrich sonst durch den Bruch. */
export function flach(t: string): string {
  const i = t.indexOf('√[');
  return i < 0 ? t : t.slice(0, i + 2) + t.slice(i + 2).replace(/\[([^|[\]]+)\|([^|[\]]+)\]/g, '$1 : $2');
}
/** Formelzeile mit Formelzeichen. */
const Z = (l: string, r: string, vor = '') => vor + eq(alsHtml(`${l} = ${flach(r)}`));
/** Resultat, doppelt unterstrichen. */
const RES = (l: string, r: string) => zeileHtml({ l, r, ergebnis: true });
/** Formel → Werte einsetzen → Resultat. */
function weg(l: string, r: string, w: Werte, v: number, o: { e?: string; d?: number; vor?: string; ende?: boolean } = {}): string[] {
  const e = o.e ?? 'mm', E = Object.fromEntries(Object.keys(w).map((k) => [k, e])), S = Object.fromEntries(Object.entries(w).map(([k, x]) => [k, exakt(x, 3)]));
  const ein = einsetzen(flach(r), w, E, S).replaceAll(` ${e}`, `${NB}${e}`), res = gr(v, e, o.d ?? 2);
  return [Z(l, r, o.vor), Z(l, ein), o.ende === false ? Z(l, res) : RES(l, res)];
}
const C2 = '√[a² + b²]';

/** Fehlwerte, die zu nahe am richtigen Wert liegen oder doppelt sind, fallen weg. */
const klar = (ts: Task[]): Task[] => ts.map((t) => (t.fehler ? {
  ...t,
  fehler: (p) => {
    const a = t.asks(p);
    return t.fehler!(p).filter((e, i, l) => {
      const x = a[e.ask];
      return Number.isFinite(e.v) && e.v > 0 && 'v' in x && Math.abs(e.v - x.v) > 0.02 * x.v + (x.tol ?? 0) * x.v && l.findIndex((q) => q.ask === e.ask && Math.abs(q.v - e.v) < 0.02 * e.v) === i;
    });
  },
} : t));

const WURZEL = 'Das ist noch das Quadrat in mm². Es fehlt die Wurzel.';
const NAMEN: [string, string, string][] = [['p', 'q', 'r'], ['u', 'v', 'w'], ['a', 'b', 'c'], ['x', 'y', 'z'], ['r', 's', 't']];
const ROT = [0, 35, 90, 140, 180, 215, 250, 305];

// ---------- Fehler finden ----------
type Art = 'wurzel' | 'plus' | 'radius';
const FALL: Record<Art, { zeile: number; warum: string; nicht: [string, string, string] }> = {
  wurzel: { zeile: 3, warum: 'Die Wurzel fehlt. Links wird aus c² ein c, rechts muss darum auch die Wurzel stehen.', nicht: ['Der Ansatz stimmt: Gesucht ist die Hypotenuse, darum plus.', 'Die Quadrate sind richtig addiert. Die Einheit mm² passt auch.', ''] },
  plus: { zeile: 2, warum: 'Beim Umstellen wird aus + ein −. Richtig ist b² = c² − a².', nicht: ['Der Ansatz stimmt: c ist die Hypotenuse und steht allein.', '', 'Diese Zeile ist nur eine Folge. Der erste Fehler steht weiter oben.'] },
  radius: { zeile: 1, warum: 'Die Katheten gehen von der Mitte zur Bohrung. Das ist der Radius, also d : 2.', nicht: ['', 'Die Formel stimmt. Falsch sind die Werte für a und b.', 'Diese Zeile ist nur eine Folge. Der erste Fehler steht weiter oben.'] },
};
interface P6 { art: Art; a: number; b: number }
/** wurzel: a, b gegeben. plus: a gegeben, c aus a und b. radius: a = Lochkreis. */
const c6 = (p: P6) => Math.round(hyp(p.a, p.b));
const v6 = (p: P6) => (p.art === 'wurzel' ? hyp(p.a, p.b) : p.art === 'plus' ? kat(c6(p), p.a) : p.a / Math.SQRT2);
function weg6(p: P6): Zeile[] {
  const c = c6(p);
  if (p.art === 'wurzel') return [{ nr: '1)', l: 'c²', r: 'a² + b²' }, { nr: '2)', l: 'c²', r: `${fmt(p.a ** 2 + p.b ** 2, 0)} mm²` }, { nr: '3)', l: 'c', r: `${fmt(p.a ** 2 + p.b ** 2, 0)} mm` }];
  if (p.art === 'plus') return [{ nr: '1)', l: 'c²', r: 'a² + b²' }, { nr: '2)', l: 'b²', r: 'c² + a²' }, { nr: '3)', l: 'b', r: `${fmt(hyp(c, p.a), 2)} mm` }];
  return [{ nr: '1)', l: 'a = b', r: `${p.a} mm` }, { nr: '2)', l: 'x', r: C2 }, { nr: '3)', l: 'x', r: `${fmt(p.a * Math.SQRT2, 2)} mm` }];
}
function gut6(p: P6): Zeile[] {
  const c = c6(p), v = `${fmt(v6(p), 2)} mm`;
  if (p.art === 'wurzel') return [{ l: 'c²', r: 'a² + b²', op: '| √' }, { l: 'c', r: C2 }, { l: 'c', r: `√[(${p.a} mm)² + (${p.b} mm)²]` }, { l: 'c', r: v, ergebnis: true }];
  if (p.art === 'plus') return [{ l: 'c²', r: 'a² + b²', op: '| − a²' }, { l: 'b²', r: 'c² − a²', op: '| √' }, { l: 'b', r: `√[(${c} mm)² − (${p.a} mm)²]` }, { l: 'b', r: v, ergebnis: true }];
  return [{ l: 'a = b', r: '[d|2]' }, { l: 'a = b', r: `${fmt(p.a / 2)} mm` }, { l: 'x', r: C2 }, { l: 'x', r: v, ergebnis: true }];
}

const PROFIL = [12, 16, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 90, 100];
const rund17 = (sw: number) => PROFIL.findIndex((d) => d >= sw * Math.SQRT2);
const SW = [13, 17, 19, 22, 24, 27, 30, 32, 36, 41, 46, 50, 55];

const LISTE: Task[] = [
  // ---------- Satz des Pythagoras ----------
  task({
    id: 'py1', karte: 'satz', stufe: 1, familie: 'bild', title: 'Hypotenuse finden, auch gedreht', src: RB('35'),
    gen: erst({ n: ['r', 'p', 'q'], rot: 215, a: 90, b: 60, o: ord(3, 3) }, () => {
      const n = pick(NAMEN), q = ord(3)[0];
      return { n: q.map((i) => n[i]), rot: pick(ROT), a: rng(70, 100, 5), b: rng(45, 75, 5), o: ord(3, 3) };
    }),
    draw: (p) => B.dreieck({ a: p.a, b: p.b, rot: p.rot, la: p.n[0], lb: p.n[1], lc: p.n[2] }),
    text: () => 'Das Dreieck ist rechtwinklig. Der Viertelkreis mit Punkt zeigt den rechten Winkel.',
    asks: (p) => [
      W('a) Die Hypotenuse ist die Seite', p.o[0], p.n[2], [[p.n[0], `${p.n[0]} liegt am rechten Winkel an. Das ist eine Kathete.`], [p.n[1], `${p.n[1]} liegt am rechten Winkel an. Das ist eine Kathete.`]]),
      W('b) Welche Gleichung stimmt?', p.o[1], `${p.n[2]}² = ${p.n[0]}² + ${p.n[1]}²`, [
        [`${p.n[0]}² = ${p.n[1]}² + ${p.n[2]}²`, `Allein steht immer die Hypotenuse, hier ${p.n[2]}.`],
        [`${p.n[1]}² = ${p.n[0]}² + ${p.n[2]}²`, `Allein steht immer die Hypotenuse, hier ${p.n[2]}.`],
      ]),
    ],
    tipps: () => ['Suche zuerst den rechten Winkel.', 'Die Hypotenuse liegt ihm gegenüber. Sie berührt ihn nicht und ist die längste Seite.', 'Der Satz des Pythagoras: Hypotenuse im Quadrat = Summe der beiden Kathetenquadrate.'],
    loesung: (p) => [
      `a) Dem rechten Winkel gegenüber liegt <b>${p.n[2]}</b>. Das ist die Hypotenuse. ${p.n[0]} und ${p.n[1]} sind die Katheten.`,
      `b) ${eq(`${p.n[2]}² = ${p.n[0]}² + ${p.n[1]}²`)}`,
      'Die Buchstaben und die Lage sagen nichts aus. Nur der rechte Winkel zählt.',
    ],
  }),
  task({
    id: 'py2', karte: 'satz', stufe: 1, familie: 'schaetzen', title: 'Plus oder minus? Zuerst schätzen', src: RB('35'),
    gen: erst({ ges: 'kat' as 'kat' | 'hyp', a: 70, g: 120, rot: 35, o: ord(2, 3, 3) }, () => ({ ges: pick(['kat', 'hyp'] as const), a: rng(50, 80, 10), g: rng(100, 130, 10), rot: pick(ROT), o: ord(2, 3, 3) })),
    draw: (p) => (p.ges === 'kat' ? B.dreieck({ a: p.a, b: kat(p.g, p.a), rot: p.rot, la: mm(p.a), lb: 'x', lc: mm(p.g) }) : B.dreieck({ a: p.g, b: p.a, rot: p.rot, la: mm(p.g), lb: mm(p.a), lc: 'x' })),
    text: () => 'Du rechnest noch nichts aus. Schau das Dreieck an und entscheide, wie du die Seite x findest.',
    asks: (p) => {
      const k = p.ges === 'kat', { a, g } = p;
      return [
        W('a) Gesucht ist', p.o[0], k ? 'eine Kathete' : 'die Hypotenuse', [[k ? 'die Hypotenuse' : 'eine Kathete', k ? 'x liegt am rechten Winkel an. Das ist eine Kathete.' : 'x liegt dem rechten Winkel gegenüber. Das ist die Hypotenuse.']]),
        W('b) Rechnung (Werte in mm)', p.o[1], k ? `x = √(${g}² − ${a}²)` : `x = √(${g}² + ${a}²)`, [
          [k ? `x = √(${g}² + ${a}²)` : `x = √(${g}² − ${a}²)`, k ? 'Plus gilt nur für die Hypotenuse. Für eine Kathete rechnest du minus.' : 'Minus gilt nur für eine Kathete. Für die Hypotenuse rechnest du plus.'],
          [k ? `x = ${g}² − ${a}²` : `x = ${g}² + ${a}²`, 'Das ist x². Es fehlt die Wurzel.'],
        ]),
        W('c) Ohne Rechner: x liegt', p.o[2], k ? `zwischen ${mm(g - a)} und ${mm(g)}` : `zwischen ${mm(g)} und ${mm(g + a)}`, [
          [k ? `zwischen ${mm(g)} und ${mm(g + a)}` : `zwischen ${mm(g - a)} und ${mm(g)}`, k ? 'Dann wäre die Kathete länger als die Hypotenuse. Das geht nicht.' : 'Dann wäre die Hypotenuse kürzer als eine Kathete. Das geht nicht.'],
          [k ? `genau bei ${mm(g - a)}` : `genau bei ${mm(g + a)}`, 'Seiten darf man nicht direkt addieren oder subtrahieren, nur ihre Quadrate.'],
        ]),
      ];
    },
    tipps: () => ['Liegt x am rechten Winkel oder gegenüber?', 'Hypotenuse gesucht: plus. Kathete gesucht: minus.', 'Die Hypotenuse ist die längste Seite, aber kürzer als beide Katheten zusammen.'],
    loesung: (p) => p.ges === 'kat'
      ? ['a) x liegt am rechten Winkel an: eine <b>Kathete</b>.', `b) Grosses Quadrat minus kleines Quadrat, dann Wurzel: ${eq(alsHtml(`x = √[(${p.g} mm)² − (${p.a} mm)²]`))} = ${mm(kat(p.g, p.a))}.`, `c) Eine Kathete ist kürzer als die Hypotenuse (${mm(p.g)}), aber länger als der Unterschied ${mm(p.g - p.a)}.`]
      : ['a) x liegt dem rechten Winkel gegenüber: die <b>Hypotenuse</b>.', `b) Beide Quadrate addieren, dann Wurzel: ${eq(alsHtml(`x = √[(${p.g} mm)² + (${p.a} mm)²]`))} = ${mm(hyp(p.g, p.a))}.`, `c) Die Hypotenuse ist länger als jede Kathete, aber kürzer als der Umweg über beide (${mm(p.g + p.a)}).`],
  }),
  task({
    id: 'py3', karte: 'satz', stufe: 1, familie: 'rechnen', title: 'Hypotenuse berechnen', src: RB('35, Aufgabe 1'),
    gen: erst({ a: 75, b: 130, rot: 0 }, () => ({ a: rng(40, 120, 5), b: rng(50, 180, 5), rot: pick(ROT) })),
    draw: (p) => B.dreieck({ a: p.b, b: p.a, rot: p.rot, la: `b = ${mm(p.b)}`, lb: `a = ${mm(p.a)}`, lc: 'c = ?' }),
    text: (p) => `Wie lang ist die Hypotenuse c?<br>${gg(`a = ${mm(p.a)}, b = ${mm(p.b)}`, 'c in mm')}`,
    asks: (p) => [{ k: 'c', unit: 'mm', v: hyp(p.a, p.b), d: 2 }],
    fehler: (p) => [
      { ask: 0, v: p.a ** 2 + p.b ** 2, msg: WURZEL },
      { ask: 0, v: p.a + p.b, msg: 'Du hast die Seiten addiert. Addieren darf man nur die Quadrate.' },
      { ask: 0, v: Math.sqrt(Math.abs(p.b ** 2 - p.a ** 2)), msg: 'Du hast subtrahiert. Gesucht ist die Hypotenuse, darum plus.' },
    ],
    tipps: () => ['c liegt dem rechten Winkel gegenüber. Also plus.', 'c² = a² + b². Dann die Wurzel ziehen.', 'Taschenrechner: √( a² + b² ) mit Klammer.'],
    loesung: (p) => [gg(`a = ${mm(p.a)}, b = ${mm(p.b)}`, 'c'), ...weg('c', C2, { a: p.a, b: p.b }, hyp(p.a, p.b)), `Kontrolle: c ist länger als ${mm(Math.max(p.a, p.b))} und kürzer als ${mm(p.a + p.b)}. Passt.`],
    loesungsbild: (p) => B.dreieck({ a: p.b, b: p.a, rot: p.rot, la: `b = ${mm(p.b)}`, lb: `a = ${mm(p.a)}`, lc: `*c = ${mm(hyp(p.a, p.b))}` }),
  }),
  task({
    id: 'py4', karte: 'satz', stufe: 2, familie: 'rechnen', title: 'Kathete berechnen: Formel umstellen', src: RB('35, Beispiel und Aufgabe 1'),
    gen: erst({ a: 95, c: 21, rot: 140 }, () => { const c = rng(12, 24, 0.5); return { c, a: Math.round((c * 10 * rng(0.4, 0.8, 0.05)) / 5) * 5, rot: pick(ROT) }; }),
    draw: (p) => B.dreieck({ a: kat(p.c * 10, p.a), b: p.a, rot: p.rot, la: 'b = ?', lb: `a = ${mm(p.a)}`, lc: `c = ${gr(p.c, 'cm')}` }),
    text: (p) => `Wie lang ist die Kathete b? Achte auf die Einheiten.<br>${gg(`a = ${mm(p.a)}, c = ${gr(p.c, 'cm')}`, 'b in mm')}`,
    asks: (p) => [{ k: 'b', unit: 'mm', v: kat(p.c * 10, p.a), d: 2 }],
    fehler: (p) => [
      { ask: 0, v: hyp(p.c * 10, p.a), msg: 'Du hast addiert. c ist die Hypotenuse, gesucht ist eine Kathete. Darum c² − a².' },
      { ask: 0, v: (p.c * 10) ** 2 - p.a ** 2, msg: WURZEL },
      { ask: 0, v: p.c * 10 - p.a, msg: 'Nicht die Seiten subtrahieren, sondern ihre Quadrate.' },
      { ask: 0, v: hyp(p.c, p.a), msg: 'c steht in cm, a in mm. Rechne zuerst beide in mm um. Dann c² − a².' },
      { ask: 0, v: Math.sqrt(Math.abs(p.a ** 2 - p.c ** 2)), msg: 'c steht in cm, a in mm. Rechne zuerst beide in mm um.' },
    ],
    tipps: () => ['Zuerst die gleiche Einheit: 1 cm = 10 mm.', 'c² = a² + b². Auf beiden Seiten a² abziehen.', 'b = √(c² − a²). Die Hypotenuse steht immer vorne.'],
    loesung: (p) => [gg(`a = ${mm(p.a)}, c = ${gr(p.c, 'cm')} = ${mm(p.c * 10)}`, 'b'), zeileHtml({ l: 'c²', r: 'a² + b²', op: '| − a²' }), zeileHtml({ l: 'b²', r: 'c² − a²', op: '| √' }), ...weg('b', '√[c² − a²]', { c: p.c * 10, a: p.a }, kat(p.c * 10, p.a))],
    loesungsbild: (p) => B.dreieck({ a: kat(p.c * 10, p.a), b: p.a, rot: p.rot, la: `*b = ${mm(kat(p.c * 10, p.a))}`, lb: `a = ${mm(p.a)}`, lc: `c = ${mm(p.c * 10)}` }),
  }),
  task({
    id: 'py5', karte: 'satz', stufe: 2, familie: 'begruenden', title: 'Ist der Rahmen im Winkel?', src: 'Kreativ · Probe mit dem Messband',
    gen: erst({ a: 1200, b: 900, ab: 14, o: ord(3) }, () => { const t = pick([[4, 3, 5], [12, 5, 13], [15, 8, 17], [8, 6, 10]]), k = Math.round(1200 / t[0]), ab = pick([0, 1, -1]); return { a: t[0] * k, b: t[1] * k, ab: ab * rng(8, 18, 2), o: ord(3) }; }),
    draw: (p) => B.rahmen({ a: p.a, b: p.b, e: hyp(p.a, p.b) + p.ab, la: nr(p.a), lb: nr(p.b), le: `e = ${nr(hyp(p.a, p.b) + p.ab)}` }),
    text: (p) => `Ein Rahmen ist geheftet. Vor dem Schweissen prüfst du ihn mit dem Messband. Alle Masse gehen von Achse zu Achse. Gemessen: Diagonale e = ${mm(hyp(p.a, p.b) + p.ab)}. Gegenüberliegende Seiten sind gleich lang.`,
    asks: (p) => {
      const t = ['genau 90°', 'grösser als 90°', 'kleiner als 90°'], i = p.ab === 0 ? 0 : p.ab > 0 ? 1 : 2;
      const warum = ['Dann müsste die gemessene Diagonale genau gleich lang sein wie die berechnete.', 'Dann wäre die gemessene Diagonale länger als die berechnete.', 'Dann wäre die gemessene Diagonale kürzer als die berechnete.'];
      return [{ k: 'a) Diagonale bei genau 90°', unit: 'mm', v: hyp(p.a, p.b), tol: 0.002, d: 0 }, W('b) Der Winkel unten rechts ist', p.o[0], t[i], [0, 1, 2].filter((j) => j !== i).map((j): X => [t[j], warum[j]]))];
    },
    fehler: (p) => [
      { ask: 0, v: p.a + p.b, msg: 'Die Seiten darf man nicht addieren. Addiere ihre Quadrate und ziehe die Wurzel.' },
      { ask: 0, v: p.a ** 2 + p.b ** 2, msg: WURZEL },
      { ask: 0, v: hyp(p.a, p.b) + p.ab, msg: 'Das ist der gemessene Wert. Gefragt ist der Wert, der bei genau 90° herauskommt.' },
    ],
    tipps: () => ['Der Satz gilt nur im rechtwinkligen Dreieck. Darum kann man damit den rechten Winkel prüfen.', 'Rechne e = √(a² + b²) und vergleiche mit dem Messwert.', 'Stell dir vor, du ziehst die Diagonale länger: Der Winkel gegenüber geht auf.'],
    loesung: (p) => {
      const e = hyp(p.a, p.b);
      return [...weg('e', C2, { a: p.a, b: p.b }, e, { vor: 'a) ', d: 0 }),
        `b) Gemessen: ${mm(e + p.ab)}. ${p.ab === 0 ? 'Gleich wie gerechnet: Der Winkel ist <b>genau 90°</b>.' : p.ab > 0 ? `Das ist ${mm(p.ab)} zu lang: Der Winkel gegenüber ist <b>grösser als 90°</b>.` : `Das ist ${mm(-p.ab)} zu kurz: Der Winkel gegenüber ist <b>kleiner als 90°</b>.`}`,
        'Praktisch: 3, 4 und 5 (z. B. 300, 400 und 500 mm) geben immer einen rechten Winkel. Einfacher Test am Rechteck: Beide Diagonalen müssen gleich lang sein.'];
    },
    loesungsbild: (p) => B.rahmen({ a: p.a, b: p.b, la: nr(p.a), lb: nr(p.b), le: `*e = ${nr(hyp(p.a, p.b))}`, loes: true }),
  }),
  task({
    id: 'py6', karte: 'satz', stufe: 2, familie: 'fehler', title: 'Drei Zeilen, ein Fehler', src: 'Kreativ · Fehler finden',
    gen: erst({ art: 'plus', a: 45, b: 78 } as P6, () => ({ art: pick(['wurzel', 'plus', 'radius'] as const), a: rng(36, 72, 2), b: rng(60, 110, 2) })),
    draw: (p) => rechenweg(weg6(p), { titel: 'Rechenweg mit einem Fehler' }),
    text: (p) => {
      const f = { wurzel: `Gesucht ist die Hypotenuse c. ${gg(`a = ${mm(p.a)}, b = ${mm(p.b)}`, 'c')}`, plus: `Gesucht ist die Kathete b. ${gg(`a = ${mm(p.a)}, c = ${mm(c6(p))} (Hypotenuse)`, 'b')}`, radius: `Vier Bohrungen liegen gleichmässig auf einem Lochkreis. Gesucht ist der Abstand x zweier Nachbarn. ${gg(`Lochkreis d = ⌀${mm(p.a)}`, 'x')}` }[p.art];
      return `${f}<br>Ein Kollege rechnet so wie im Bild. Wo steckt der erste Fehler?`;
    },
    asks: (p) => {
      const f = FALL[p.art];
      return [{ kind: 'choice', k: 'a) Erster Fehler in', opts: ['Zeile 1', 'Zeile 2', 'Zeile 3'], a: f.zeile - 1, why: f.nicht.map((x) => x || undefined) }, { k: `b) Richtig ist ${p.art === 'wurzel' ? 'c' : p.art === 'plus' ? 'b' : 'x'}`, unit: 'mm', v: v6(p), d: 2 }];
    },
    fehler: (p) => [
      { ask: 1, v: p.art === 'wurzel' ? p.a ** 2 + p.b ** 2 : p.art === 'plus' ? hyp(c6(p), p.a) : p.a * Math.SQRT2, msg: `Das ist das falsche Resultat des Kollegen. ${FALL[p.art].warum}` },
      { ask: 1, v: p.art === 'radius' ? p.a / 2 : p.art === 'plus' ? c6(p) - p.a : p.a + p.b, msg: p.art === 'radius' ? 'Das ist nur der Radius. x ist die Hypotenuse über zwei Radien.' : 'Rechne mit den Quadraten, nicht direkt mit den Seiten.' },
    ],
    tipps: () => ['Schätze zuerst: Wie gross kann das Resultat sein?', 'Prüfe Zeile für Zeile: Ansatz, Werte, Vorzeichen, Wurzel.', 'Häufige Fehler: Wurzel vergessen, plus statt minus, Durchmesser statt Radius.'],
    loesung: (p) => [
      `a) Der Fehler steckt in <b>Zeile ${FALL[p.art].zeile}</b>. ${FALL[p.art].warum}`,
      ...(p.art === 'wurzel' ? weg('c', C2, { a: p.a, b: p.b }, v6(p), { vor: 'b) ' }) : p.art === 'plus' ? weg('b', '√[c² − a²]', { c: c6(p), a: p.a }, v6(p), { vor: 'b) ' }) : weg('x', '√[([d|2])² + ([d|2])²]', { d: p.a }, v6(p), { vor: 'b) ' })),
    ],
    loesungsbild: (p) => rechenweg(gut6(p)),
  }),
  task({
    id: 'py7', karte: 'satz', stufe: 2, familie: 'waswaere', title: 'Alles doppelt so lang?', src: 'Kreativ · Was wäre wenn',
    gen: erst({ k: 2, o: ord(3, 3), wahr: false }, () => ({ k: pick([2, 3]), o: ord(3, 3), wahr: pick([true, false]) })),
    draw: () => B.dreieck({ a: 4, b: 3, rot: 180, quadrate: ['a²', 'b²', 'c²'] }),
    text: (p) => `Das Bild zeigt die Quadrate über den drei Seiten. Jetzt werden beide Katheten ${p.k}-mal so lang gemacht.`,
    asks: (p) => [
      W('a) Die Hypotenuse c wird', p.o[0], `${p.k}-mal so lang`, [[`${p.k * p.k}-mal so lang`, 'So viel wächst das Quadrat c², nicht die Seite c.'], [`${fmt(Math.sqrt(p.k), 2)}-mal so lang`, 'Die Wurzel gilt für die ganze Summe der Quadrate. Der Faktor kommt ganz heraus.']]),
      W('b) Die Fläche c² wird', p.o[1], `${p.k * p.k}-mal so gross`, [[`${p.k}-mal so gross`, 'So viel wächst die Seite. Die Fläche wächst mit dem Quadrat.'], [`${2 * p.k * p.k}-mal so gross`, 'a² und b² wachsen beide gleich. Darum wächst auch ihre Summe nur mit diesem Faktor.']]),
      p.wahr
        ? RF(`c) «Wird nur eine Kathete ${p.k}-mal so lang, wird c weniger als ${p.k}-mal so lang.»`, true, 'Doch: Es wächst nur eines der beiden Quadrate. Darum wächst c weniger stark.')
        : RF(`c) «Wird nur eine Kathete ${p.k}-mal so lang, wird auch c ${p.k}-mal so lang.»`, false, 'Dann wächst nur eines der beiden Quadrate. c wächst weniger stark.'),
    ],
    tipps: () => ['Rechne mit 3, 4 und 5 ein Beispiel.', 'Das ist wie ein anderer Massstab: Alle Seiten wachsen gleich.', 'Flächen wachsen mit dem Quadrat des Faktors.'],
    loesung: (p) => [
      `a) Beispiel: aus 3 und 4 werden ${3 * p.k} und ${4 * p.k}. Dann ist c = √(${9 * p.k * p.k} + ${16 * p.k * p.k}) = ${5 * p.k} statt 5. Also <b>${p.k}-mal</b> so lang.`,
      `b) c² wird ${25 * p.k * p.k} statt 25. Das ist <b>${p.k * p.k}-mal</b> so gross.`,
      `c) ${p.wahr ? 'Richtig' : 'Falsch'}. Beispiel: ${3 * p.k} und 4 geben c = √(${9 * p.k * p.k} + 16) = ${fmt(hyp(3 * p.k, 4), 2)} und nicht ${5 * p.k}.`,
    ],
  }),

  // ---------- Diagonalen, Höhen, Körper ----------
  task({
    id: 'py8', karte: 'koerper', stufe: 1, familie: 'rechnen', title: 'Strebe im Rahmen', src: RB('35, Aufgabe 2'),
    gen: erst({ a: 1600, b: 900 }, () => ({ a: rng(1100, 2000, 50), b: rng(600, 1000, 50) })),
    draw: (p) => B.rahmen({ a: p.a, b: p.b, la: nr(p.a), lb: nr(p.b), le: 'l = ?', strebe: true }),
    text: (p) => `Ein rechteckiger Rahmen aus Vierkantrohr wird mit einer Strebe versteift. Die Masse gehen von Achse zu Achse. Wie lang ist die Strebe von Ecke zu Ecke?<br>${gg(`a = ${mm(p.a)}, b = ${mm(p.b)}`, 'l in mm')}`,
    asks: (p) => [{ k: 'l', unit: 'mm', v: hyp(p.a, p.b), d: 1 }],
    fehler: (p) => [
      { ask: 0, v: p.a + p.b, msg: 'Das ist der Weg aussen herum. Die Strebe geht schräg: Quadrate addieren, dann Wurzel.' },
      { ask: 0, v: p.a ** 2 + p.b ** 2, msg: WURZEL },
      { ask: 0, v: kat(p.a, p.b), msg: 'Du hast subtrahiert. Die Strebe ist die Hypotenuse, darum plus.' },
    ],
    tipps: () => ['Die Strebe teilt das Rechteck in zwei rechtwinklige Dreiecke.', 'Breite und Höhe sind die Katheten, die Strebe ist die Hypotenuse.', 'l = √(a² + b²)'],
    loesung: (p) => [gg(`a = ${mm(p.a)}, b = ${mm(p.b)}`, 'l'), ...weg('l', C2, { a: p.a, b: p.b }, hyp(p.a, p.b), { d: 1 })],
    loesungsbild: (p) => B.rahmen({ a: p.a, b: p.b, la: nr(p.a), lb: nr(p.b), le: `*l = ${nr(hyp(p.a, p.b), 1)}`, strebe: true, loes: true }),
  }),
  task({
    id: 'py9', karte: 'koerper', stufe: 2, familie: 'kette', title: 'Quader: Diagonale im Raum', src: RB('36, Aufgabe 8'),
    gen: erst({ a: 240, b: 150, c: 110 }, () => ({ a: rng(180, 320, 10), b: rng(120, 220, 10), c: rng(90, 180, 10) })),
    draw: (p) => B.quader({ ...p, la: `a = ${p.a}`, lb: `b = ${p.b}`, lc: `c = ${p.c}`, l1: 'l_1', l2: 'l_2' }),
    text: (p) => `Berechne a) die Diagonale l_1 der Grundfläche und b) die Raumdiagonale l_2 von Ecke zu Ecke durch den Quader.<br>${gg(`a = ${mm(p.a)}, b = ${mm(p.b)}, c = ${mm(p.c)}`, 'l_1 und l_2 in mm')}`,
    asks: (p) => [{ k: 'a) l_1', unit: 'mm', v: hyp(p.a, p.b), d: 2 }, { k: 'b) l_2', unit: 'mm', v: hyp(p.a, p.b, p.c), d: 2 }],
    fehler: (p) => [
      { ask: 0, v: p.a + p.b, msg: 'Seiten darf man nicht addieren, nur ihre Quadrate.' },
      { ask: 0, v: hyp(p.a, p.c), msg: 'Das ist die Diagonale der vorderen Fläche. Gefragt ist die Grundfläche mit a und b.' },
      { ask: 1, v: hyp(p.a, p.b) + p.c, msg: 'l_1 und c stehen senkrecht aufeinander. Nimm nochmals Pythagoras.' },
      { ask: 1, v: kat(hyp(p.a, p.b), p.c), msg: 'Du hast subtrahiert. l_2 ist die Hypotenuse im zweiten Dreieck, darum plus.' },
      { ask: 1, v: hyp(p.a, p.b), msg: 'Das ist erst l_1. Jetzt kommt das zweite Dreieck mit c dazu.' },
    ],
    tipps: () => ['Es braucht zwei Dreiecke. Das erste liegt flach in der Grundfläche.', 'Das zweite Dreieck steht: Katheten l_1 und c, Hypotenuse l_2.', 'Direkt geht auch: l_2 = √(a² + b² + c²).'],
    loesung: (p) => [gg(`a = ${mm(p.a)}, b = ${mm(p.b)}, c = ${mm(p.c)}`, 'l_1, l_2'), ...weg('l_1', C2, { a: p.a, b: p.b }, hyp(p.a, p.b), { vor: 'a) ' }), ...weg('l_2', '√[l_1² + c²]', { l_1: Math.round(hyp(p.a, p.b) * 100) / 100, c: p.c }, hyp(p.a, p.b, p.c), { vor: 'b) ' }), `In einem Schritt: ${eq(alsHtml('l_2 = √[a² + b² + c²]'))}. Das ist genauer, weil nichts gerundet wird.`],
    loesungsbild: (p) => B.quader({ ...p, la: `a = ${p.a}`, lb: `b = ${p.b}`, lc: `c = ${p.c}`, l1: 'l_1', l2: '*l_2', loes: true }),
  }),
  task({
    id: 'py10', karte: 'koerper', stufe: 2, familie: 'rechnen', title: 'Dachbinder: Höhe in der Mitte', src: 'nach Rechenbuch Metall, S. 35 (gleichschenkliges Dreieck)',
    gen: erst({ l: 6.4, s: 4.1 }, () => { const l = rng(5, 9, 0.2); return { l, s: Math.round((l / 2) * rng(1.15, 1.45, 0.05) * 10) / 10 }; }),
    draw: (p) => B.gleich({ art: 'binder', b: p.l, h: kat(p.s, p.l / 2), lb: `l = ${m(p.l)}`, ls: `s = ${m(p.s)}`, lh: 'h = ?' }),
    text: (p) => `Ein Dachbinder hat zwei gleich lange Schrägen. Wie lang ist der senkrechte Stab in der Mitte?<br>${gg(`l = ${m(p.l)}, s = ${m(p.s)}`, 'h in m')}`,
    asks: (p) => [{ k: 'h', unit: 'm', v: kat(p.s, p.l / 2), d: 3 }],
    fehler: (p) => [
      { ask: 0, v: Math.sqrt(Math.abs(p.l ** 2 - p.s ** 2)), msg: 'Du hast mit der ganzen Länge l gerechnet. Die Höhe halbiert die Grundseite: Kathete = l : 2.' },
      { ask: 0, v: hyp(p.s, p.l / 2), msg: 'Du hast addiert. Die Schräge s ist die Hypotenuse. Gesucht ist eine Kathete, darum minus.' },
      { ask: 0, v: p.s ** 2 - (p.l / 2) ** 2, msg: 'Das ist h² in m². Es fehlt die Wurzel.' },
    ],
    tipps: () => ['Der Mittelstab teilt den Binder in zwei gleiche rechtwinklige Dreiecke.', 'Die Katheten sind h und l : 2. Die Schräge s ist die Hypotenuse.', 'h = √(s² − (l : 2)²)'],
    loesung: (p) => [gg(`l = ${m(p.l)}, s = ${m(p.s)}`, 'h'), ...weg('h', '√[s² − ([l|2])²]', { s: p.s, l: p.l }, kat(p.s, p.l / 2), { e: 'm', d: 3 })],
    loesungsbild: (p) => B.gleich({ art: 'binder', b: p.l, h: kat(p.s, p.l / 2), lb: `l = ${m(p.l)}`, ls: `s = ${m(p.s)}`, lh: `*h = ${m(kat(p.s, p.l / 2))}`, loes: 'l : 2' }),
  }),
  task({
    id: 'py11', karte: 'koerper', stufe: 2, familie: 'kette', title: 'Dreieckplatte: Höhe und Fläche', src: 'nach Rechenbuch Metall, S. 35 (gleichseitiges Dreieck)',
    gen: erst({ a: 90 }, () => ({ a: rng(40, 180, 5) })),
    draw: (p) => B.gleich({ art: 'platte', b: 1, h: Math.sqrt(3) / 2, lb: nr(p.a), ls: nr(p.a), lh: 'h = ?' }),
    text: (p) => `Eine Platte hat die Form eines gleichseitigen Dreiecks. Berechne a) die Höhe h und b) die Fläche A.<br>${gg(`a = ${mm(p.a)} (alle drei Seiten)`, 'h in mm, A in cm²')}`,
    asks: (p) => [{ k: 'a) h', unit: 'mm', v: (p.a * Math.sqrt(3)) / 2, d: 2 }, { k: 'b) A', unit: 'cm²', v: (p.a ** 2 * Math.sqrt(3)) / 400, d: 2 }],
    fehler: (p) => [
      { ask: 0, v: p.a / 2, msg: 'Das ist die halbe Grundseite. Sie ist eine Kathete im Hilfsdreieck.' },
      { ask: 0, v: hyp(p.a, p.a / 2), msg: 'Du hast addiert. Die Seite a ist die Hypotenuse, h eine Kathete. Darum minus.' },
      { ask: 1, v: (p.a ** 2 * Math.sqrt(3)) / 200, msg: 'Das ist ein Rechteck aus a und h. Das Dreieck ist nur die Hälfte davon.' },
      { ask: 1, v: (p.a ** 2 * Math.sqrt(3)) / 4, msg: 'Das sind mm². Für cm² durch 100 teilen.' },
    ],
    tipps: () => ['Die Höhe halbiert die Grundseite.', 'h = √(a² − (a : 2)²). Die Hypotenuse ist die Seite a.', 'A = a · h : 2. Und 1 cm² = 100 mm².'],
    loesung: (p) => {
      const h = (p.a * Math.sqrt(3)) / 2;
      return [gg(`a = ${mm(p.a)}`, 'h, A'), ...weg('h', '√[a² − ([a|2])²]', { a: p.a }, h, { vor: 'a) ' }), Z('A', '[a · h|2]', 'b) '), Z('A', `[${mm(p.a)} · ${mm(h)}|2]`), RES('A', `${fmt((p.a * h) / 2, 0)}${NB}mm² = ${fmt((p.a * h) / 200, 2)}${NB}cm²`), `Merksatz für das gleichseitige Dreieck: ${eq(alsHtml('h = [a|2] · √[3]'))}, also etwa 0,866 · a.`];
    },
    loesungsbild: (p) => B.gleich({ art: 'platte', b: 1, h: Math.sqrt(3) / 2, lb: nr(p.a), ls: nr(p.a), lh: `*h = ${nr((p.a * Math.sqrt(3)) / 2)}`, loes: 'a : 2' }),
  }),
  task({
    id: 'py12', karte: 'koerper', stufe: 2, familie: 'rechnen', title: 'Wie hoch ist der Kegel?', src: RB('35, Aufgabe 3'),
    gen: erst({ d: 90, hs: 135 }, () => { const d = rng(60, 160, 5); return { d, hs: Math.round((d * rng(0.8, 1.6, 0.05)) / 5) * 5 }; }),
    draw: (p) => B.gleich({ art: 'kegel', b: p.d, h: kat(p.hs, p.d / 2), lb: `⌀${p.d}`, ls: `h_s = ${p.hs}`, lh: 'h = ?' }),
    text: (p) => `Du kennst vom Kegel den Durchmesser und die Mantelhöhe h_s. Wie gross ist die Höhe h?<br>${gg(`d = ${mm(p.d)}, h_s = ${mm(p.hs)}`, 'h in mm')}`,
    asks: (p) => [{ k: 'h', unit: 'mm', v: kat(p.hs, p.d / 2), d: 2 }],
    fehler: (p) => [
      { ask: 0, v: Math.sqrt(Math.abs(p.hs ** 2 - p.d ** 2)), msg: 'Du hast den Durchmesser genommen. Das Dreieck geht nur bis zur Achse: Kathete = d : 2.' },
      { ask: 0, v: hyp(p.hs, p.d / 2), msg: 'Du hast addiert. Die Mantelhöhe h_s ist die Hypotenuse. Für h rechnest du minus.' },
      { ask: 0, v: p.hs ** 2 - (p.d / 2) ** 2, msg: WURZEL },
      { ask: 0, v: p.hs, msg: 'Das ist die schräge Mantelhöhe h_s. Die Höhe steht senkrecht und ist kürzer.' },
    ],
    tipps: () => ['Die Achse teilt die Ansicht in zwei rechtwinklige Dreiecke.', 'Katheten: h und der Radius d : 2. Hypotenuse: h_s.', 'h = √(h_s² − (d : 2)²)'],
    loesung: (p) => [gg(`d = ${mm(p.d)}, h_s = ${mm(p.hs)}`, 'h'), ...weg('h', '√[h_s² − ([d|2])²]', { h_s: p.hs, d: p.d }, kat(p.hs, p.d / 2))],
    loesungsbild: (p) => B.gleich({ art: 'kegel', b: p.d, h: kat(p.hs, p.d / 2), lb: `⌀${p.d}`, ls: `h_s = ${p.hs}`, lh: `*h = ${nr(kat(p.hs, p.d / 2))}`, loes: 'd : 2' }),
  }),
  task({
    id: 'py13', karte: 'koerper', stufe: 2, familie: 'rechnen', title: 'Trichter aus Blech: Mantelhöhe', src: 'Kreativ · Abwicklung vorbereiten',
    gen: erst({ D: 300, d: 120, h: 160 }, () => { const D = rng(220, 400, 20); return { D, d: Math.round((D * rng(0.3, 0.5, 0.05)) / 10) * 10, h: rng(100, 220, 10) }; }),
    draw: (p) => B.stumpf({ ...p, lD: `⌀${p.D}`, ld: `⌀${p.d}`, lh: `h = ${p.h}`, ls: 'h_s = ?' }),
    text: (p) => `Für den Zuschnitt eines Trichters brauchst du die Mantelhöhe h_s. Die Blechdicke lässt du weg.<br>${gg(`D = ${mm(p.D)}, d = ${mm(p.d)}, h = ${mm(p.h)}`, 'h_s in mm')}`,
    asks: (p) => [{ k: 'h_s', unit: 'mm', v: hyp(p.h, (p.D - p.d) / 2), d: 2 }],
    fehler: (p) => [
      { ask: 0, v: hyp(p.h, p.D - p.d), msg: 'Du hast den ganzen Unterschied D − d genommen. Auf jeder Seite ist es nur die Hälfte.' },
      { ask: 0, v: hyp(p.h, p.D / 2), msg: 'Das wäre ein Kegel mit Spitze. Hier ist die waagrechte Kathete (D − d) : 2.' },
      { ask: 0, v: kat(p.h, (p.D - p.d) / 2), msg: 'Du hast subtrahiert. h_s ist die Hypotenuse, darum plus.' },
      { ask: 0, v: p.h ** 2 + ((p.D - p.d) / 2) ** 2, msg: WURZEL },
    ],
    tipps: () => ['Lege vom oberen Rand eine Senkrechte nach unten. So entsteht ein rechtwinkliges Dreieck.', 'Die waagrechte Kathete ist D : 2 − d : 2, also (D − d) : 2.', 'h_s = √(h² + ((D − d) : 2)²)'],
    loesung: (p) => [gg(`D = ${mm(p.D)}, d = ${mm(p.d)}, h = ${mm(p.h)}`, 'h_s'), ...weg('u', '[D − d|2]', { D: p.D, d: p.d }, (p.D - p.d) / 2, { ende: false }), ...weg('h_s', '√[h² + u²]', { h: p.h, u: (p.D - p.d) / 2 }, hyp(p.h, (p.D - p.d) / 2)), 'u ist der Unterschied der beiden Radien. Er ist die kurze Kathete unten im gelben Dreieck.'],
    loesungsbild: (p) => B.stumpf({ ...p, lD: `⌀${p.D}`, ld: `⌀${p.d}`, lh: `h = ${p.h}`, ls: `*h_s = ${nr(hyp(p.h, (p.D - p.d) / 2))}`, loes: `u = ${fmt((p.D - p.d) / 2, 0)}` }),
  }),
  task({
    id: 'py14', karte: 'koerper', stufe: 3, familie: 'kette', title: 'Pyramidenstumpf: Länge der Kante', src: 'nach QN Pythagoras (BBZ BL), Aufgabe 5',
    gen: erst({ a1: 80, a2: 44, h: 60 }, () => { const a1 = rng(60, 120, 4); return { a1, a2: Math.round((a1 * rng(0.4, 0.6, 0.05)) / 2) * 2, h: Math.round((a1 * rng(0.6, 0.9, 0.1)) / 2) * 2 }; }),
    draw: (p) => B.pyramide({ ...p, l1: `□${p.a1}`, l2: `□${p.a2}`, lh: `h = ${p.h}`, ll: 'l = ?' }),
    text: (p) => `Ein Sockel ist ein Pyramidenstumpf mit quadratischer Grund- und Deckfläche. Wie lang ist die schräge Kante l von Ecke zu Ecke? Rechne über die Diagonalen der Quadrate.<br>${gg(`a_1 = ${mm(p.a1)}, a_2 = ${mm(p.a2)}, h = ${mm(p.h)}`, 'a) waagrechte Kathete u, b) Kante l')}`,
    asks: (p) => { const u = (p.a1 - p.a2) / Math.SQRT2; return [{ k: 'a) u', unit: 'mm', v: u, d: 2 }, { k: 'b) l', unit: 'mm', v: hyp(u, p.h), d: 2 }]; },
    fehler: (p) => {
      const u = (p.a1 - p.a2) / Math.SQRT2, f = (p.a1 - p.a2) / 2;
      return [
        { ask: 0, v: f, msg: 'Das ist der Abstand der Seiten. Die Kante geht aber über Eck. Nimm die Diagonalen.' },
        { ask: 0, v: 2 * u, msg: 'Das ist der ganze Unterschied der Diagonalen. Auf jeder Seite ist es nur die Hälfte.' },
        { ask: 1, v: hyp(f, p.h), msg: 'Das ist die Höhe der schrägen Seitenfläche. Die Kante geht über Eck und ist länger.' },
        { ask: 1, v: hyp(2 * u, p.h), msg: 'Die waagrechte Kathete ist nur der halbe Unterschied der Diagonalen.' },
        { ask: 1, v: kat(p.h, u), msg: 'Du hast subtrahiert. Die Kante l ist die Hypotenuse, darum plus.' },
      ];
    },
    tipps: () => ['Schneide den Körper in Gedanken über Eck durch. Dort liegt das rechtwinklige Dreieck mit l.', 'Diagonale unten: c_1 = √(a_1² + a_1²). Oben gleich mit a_2.', 'u = (c_1 − c_2) : 2 und l = √(u² + h²)'],
    loesung: (p) => {
      const c1 = p.a1 * Math.SQRT2, c2 = p.a2 * Math.SQRT2, u = (c1 - c2) / 2, r = (x: number) => Math.round(x * 100) / 100;
      return [gg(`a_1 = ${mm(p.a1)}, a_2 = ${mm(p.a2)}, h = ${mm(p.h)}`, 'u, l'), ...weg('c_1', '√[a_1² + a_1²]', { a_1: p.a1 }, c1, { vor: 'Diagonale unten: ', ende: false }), ...weg('c_2', '√[a_2² + a_2²]', { a_2: p.a2 }, c2, { vor: 'Diagonale oben: ', ende: false }), ...weg('u', '[c_1 − c_2|2]', { c_1: r(c1), c_2: r(c2) }, u, { vor: 'a) ' }), ...weg('l', '√[u² + h²]', { u: r(u), h: p.h }, hyp(u, p.h), { vor: 'b) ' })];
    },
    loesungsbild: (p) => B.pyramide({ ...p, l1: `□${p.a1}`, l2: `□${p.a2}`, lh: `h = ${p.h}`, ll: `*l = ${nr(hyp((p.a1 - p.a2) / Math.SQRT2, p.h))}`, loes: 'u' }),
  }),

  // ---------- Kreis und Rundstahl ----------
  task({
    id: 'py15', karte: 'kreis', stufe: 1, familie: 'rechnen', title: 'Vier Bohrungen auf dem Lochkreis', src: QN(1, '35, Aufgabe 5'),
    gen: erst({ d: 80, loch: 12, aussen: 112 }, () => { const d = rng(60, 140, 2); return { d, loch: pick([9, 11, 13]), aussen: Math.round((d * 1.4) / 5) * 5 }; }),
    draw: (p) => B.lochkreis({ ...p, ld: `⌀${p.d}`, lx: 'x' }),
    text: (p) => `In einen Flansch kommen vier Bohrungen, gleichmässig auf dem Lochkreis verteilt. Zum Anreissen brauchst du den Abstand x von Mitte zu Mitte.<br>${gg(`Lochkreis d = ⌀${mm(p.d)}`, 'x in mm')}`,
    asks: (p) => [{ k: 'x', unit: 'mm', v: p.d / Math.SQRT2, d: 2 }],
    fehler: (p) => [
      { ask: 0, v: p.d * Math.SQRT2, msg: 'Du hast den Durchmesser genommen. Die Katheten sind Radien: d : 2.' },
      { ask: 0, v: p.d / 2, msg: 'Das ist nur der Radius. x ist die Hypotenuse über zwei Radien.' },
      { ask: 0, v: p.d, msg: 'Das ist der Abstand gegenüberliegender Bohrungen. Gefragt sind zwei Nachbarn.' },
      { ask: 0, v: p.d ** 2 / 2, msg: WURZEL },
    ],
    tipps: () => ['Verbinde die Mitte des Flansches mit zwei benachbarten Bohrungen. Welcher Winkel entsteht?', 'Vier Bohrungen: 360° : 4 = 90°. Beide Katheten sind der Radius d : 2.', 'x = √((d : 2)² + (d : 2)²)'],
    loesung: (p) => [gg(`d = ${mm(p.d)}`, 'x'), ...weg('x', '√[([d|2])² + ([d|2])²]', { d: p.d }, p.d / Math.SQRT2), `Kontrolle: x ist grösser als der Radius ${mm(p.d / 2)} und kleiner als der Durchmesser.`],
    loesungsbild: (p) => B.lochkreis({ ...p, ld: `⌀${p.d}`, lx: `*x = ${nr(p.d / Math.SQRT2)}`, loes: 'd : 2' }),
  }),
  task({
    id: 'py16', karte: 'kreis', stufe: 2, familie: 'rechnen', title: 'Grösster Vierkant am Bolzen', src: RB('36, Aufgabe 6'),
    gen: erst({ d: 50 }, () => ({ d: rng(20, 90, 2) })),
    draw: (p) => B.vierkant({ ld: `⌀${p.d}`, lsw: 'SW = ?' }),
    text: (p) => `An einen Bolzen wird ein Vierkant gefräst. Die vier Ecken liegen genau auf dem Umfang. Wie gross ist die Schlüsselweite SW?<br>${gg(`d = ${mm(p.d)}`, 'SW in mm')}`,
    asks: (p) => [{ k: 'SW', unit: 'mm', v: p.d / Math.SQRT2, d: 2 }],
    fehler: (p) => [
      { ask: 0, v: p.d * Math.SQRT2, msg: 'SW kann nicht grösser sein als der Bolzen. d ist die Hypotenuse, also die Diagonale des Vierkants.' },
      { ask: 0, v: p.d / 2, msg: 'Nicht halbieren. d² = SW² + SW² = 2 · SW². Zuerst d² halbieren, dann die Wurzel ziehen.' },
      { ask: 0, v: p.d ** 2 / 2, msg: WURZEL },
      { ask: 0, v: p.d / Math.SQRT2 / 2, msg: 'Das ist nur die halbe Schlüsselweite. Du hast mit dem Radius gerechnet.' },
    ],
    tipps: () => ['Zeichne die Diagonale von Ecke zu Ecke. Wie lang ist sie?', 'Die Diagonale ist der Durchmesser d. Beide Katheten sind SW.', 'd² = 2 · SW², also SW = √(d² : 2)'],
    loesung: (p) => [gg(`d = ${mm(p.d)}`, 'SW'), zeileHtml({ l: 'd²', r: 'SW² + SW²', op: '| T' }), zeileHtml({ l: 'd²', r: '2 · SW²', op: '| : 2 | √' }), ...weg('SW', '√[[d²|2]]', { d: p.d }, p.d / Math.SQRT2), `Kurz: ${eq(alsHtml('SW = [d|√[2]]'))}, also etwa 0,707 · d.`],
    loesungsbild: (p) => B.vierkant({ ld: `⌀${p.d}`, lsw: `*SW = ${nr(p.d / Math.SQRT2)}`, loes: true }),
  }),
  task({
    id: 'py17', karte: 'kreis', stufe: 2, familie: 'umgekehrt', title: 'Welcher Rundstahl reicht?', src: 'Kreativ · Umgekehrt gefragt',
    gen: erst({ sw: 32, o: ord(3) }, () => ({ sw: pick([15, 18, 22, 24, 27, 30, 32, 34, 38, 41, 45, 48, 50, 55, 60]), o: ord(3) })),
    draw: (p) => B.vierkant({ ld: 'e = ?', lsw: `SW = ${p.sw}` }),
    text: (p) => `Ein Vierkant mit scharfen Ecken soll aus Rundstahl gefräst werden.<br>${gg(`SW = ${mm(p.sw)}`, 'a) Eckmass e in mm, b) passender Rundstahl')}`,
    asks: (p) => {
      const i = rund17(p.sw);
      return [{ k: 'a) e', unit: 'mm', v: p.sw * Math.SQRT2, d: 2 }, W('b) Der kleinste Rundstahl, der reicht', p.o[0], `⌀${mm(PROFIL[i])}`, [[`⌀${mm(PROFIL[i - 1])}`, 'Er ist dünner als das Eckmass. Die Ecken wären nicht scharf.'], [`⌀${mm(PROFIL[i + 1])}`, 'Er reicht, aber es gibt einen dünneren, der auch reicht. Du müsstest mehr zerspanen.']])];
    },
    fehler: (p) => [
      { ask: 0, v: p.sw * 2, msg: 'Nicht verdoppeln. Pythagoras: e² = SW² + SW².' },
      { ask: 0, v: 2 * p.sw ** 2, msg: WURZEL },
      { ask: 0, v: p.sw / Math.SQRT2, msg: 'Das Eckmass ist grösser als die Schlüsselweite. Du hast geteilt statt multipliziert.' },
    ],
    tipps: () => ['Das Eckmass e ist die Diagonale des Vierkants.', 'e = √(SW² + SW²)', 'Der Rundstahl muss mindestens so dick sein wie e.'],
    loesung: (p) => [...weg('e', '√[SW² + SW²]', { SW: p.sw }, p.sw * Math.SQRT2, { vor: 'a) ' }), `b) Der Rundstahl muss mindestens ${mm(p.sw * Math.SQRT2)} dick sein. Der nächste in der Auswahl ist <b>⌀${mm(PROFIL[rund17(p.sw)])}</b>.`, `Kurz: ${eq(alsHtml('e = SW · √[2]'))}, also etwa 1,414 · SW.`],
    loesungsbild: (p) => B.vierkant({ ld: `*e = ${nr(p.sw * Math.SQRT2)}`, lsw: `SW = ${p.sw}`, loes: true }),
  }),
  task({
    id: 'py18', karte: 'kreis', stufe: 3, familie: 'rechnen', title: 'Sechskant: Rohdurchmesser', src: RB('36, Aufgabe 7'),
    gen: erst({ sw: 27 }, () => ({ sw: pick(SW) })),
    draw: (p) => B.sechskant({ ld: '⌀D = ?', lsw: `SW = ${p.sw}` }),
    text: (p) => `An einen Bolzen wird ein Sechskant mit scharfen Ecken gefräst. Auf welchen Durchmesser D wird der Bolzen vorher gedreht? Hilfe: Die Seite des Sechskants ist so lang wie der Radius D : 2.<br>${gg(`SW = ${mm(p.sw)}`, 'D in mm')}`,
    asks: (p) => [{ k: 'D', unit: 'mm', v: (2 * p.sw) / Math.sqrt(3), d: 2 }],
    fehler: (p) => [
      { ask: 0, v: p.sw * Math.SQRT2, msg: 'Das gilt für den Vierkant. Beim Sechskant ist die Seite D : 2 und wird von der Mittellinie halbiert.' },
      { ask: 0, v: p.sw / Math.sqrt(3), msg: 'Das ist erst der Radius D : 2. Noch mal 2 rechnen.' },
      { ask: 0, v: (p.sw * Math.sqrt(3)) / 2, msg: 'D muss grösser sein als SW. Die Hypotenuse ist D : 2, nicht SW : 2.' },
      { ask: 0, v: 2 * p.sw, msg: 'Zu gross. Stelle (D : 2)² = (D : 4)² + (SW : 2)² nach D um.' },
    ],
    tipps: () => ['Nimm das Dreieck: Mitte, Mitte einer Fläche, Ecke.', 'Katheten: SW : 2 und D : 4 (halbe Seite). Hypotenuse: D : 2.', '(D : 2)² − (D : 4)² = (SW : 2)². Mal 16: 3 · D² = 4 · SW².'],
    loesung: (p) => [
      gg(`SW = ${mm(p.sw)}`, 'D'),
      zeileHtml({ l: '([D|2])²', r: '([D|4])² + ([SW|2])²', op: '| · 16' }),
      zeileHtml({ l: '4 · D²', r: 'D² + 4 · SW²', op: '| − D²' }),
      zeileHtml({ l: '3 · D²', r: '4 · SW²', op: '| : 3 | √' }),
      ...weg('D', '√[[4 · SW²|3]]', { SW: p.sw }, (2 * p.sw) / Math.sqrt(3)),
      `Kurz: ${eq(alsHtml('D = [2 · SW|√[3]]'))}, also etwa 1,155 · SW.`,
    ],
    loesungsbild: (p) => B.sechskant({ ld: `*⌀D = ${nr((2 * p.sw) / Math.sqrt(3))}`, lsw: `SW = ${p.sw}`, loes: ['D : 4', 'SW : 2', 'D : 2'] }),
  }),
  task({
    id: 'py19', karte: 'kreis', stufe: 2, familie: 'rechnen', title: 'Welle angefräst: Breite der Fläche', src: RB('35, Aufgabe 4'),
    gen: erst({ d: 100, t: 18 }, () => { const d = rng(40, 120, 5); return { d, t: Math.round(d * rng(0.1, 0.3, 0.05)) }; }),
    draw: (p) => B.abflachung({ ...p, ld: `⌀${p.d}`, lt: `t = ${p.t}`, lx: 'x = ?' }),
    text: (p) => `An eine Welle wird eine ebene Fläche gefräst. Wie breit wird die Fläche?<br>${gg(`d = ${mm(p.d)}, Frästiefe t = ${mm(p.t)}`, 'x in mm')}`,
    asks: (p) => [{ k: 'x', unit: 'mm', v: 2 * kat(p.d / 2, p.d / 2 - p.t), d: 2 }],
    fehler: (p) => [
      { ask: 0, v: kat(p.d / 2, p.d / 2 - p.t), msg: 'Das ist nur die halbe Breite. Noch mal 2 rechnen.' },
      { ask: 0, v: 2 * kat(p.d / 2, p.t), msg: 'Die Kathete ist nicht t, sondern der Abstand von der Mitte zur Fläche: d : 2 − t.' },
      { ask: 0, v: 2 * kat(p.d, p.d - p.t), msg: 'Du hast den Durchmesser genommen. Die Hypotenuse ist der Radius d : 2.' },
      { ask: 0, v: 2 * hyp(p.d / 2, p.d / 2 - p.t), msg: 'Du hast addiert. Der Radius ist die Hypotenuse. Darum minus.' },
    ],
    tipps: () => ['Verbinde die Mitte mit einem Ende der Fläche. Das ist der Radius.', 'Abstand von der Mitte zur Fläche: d : 2 − t. Das ist eine Kathete.', 'Die andere Kathete ist x : 2. Am Schluss mal 2.'],
    loesung: (p) => {
      const k = p.d / 2 - p.t, u = kat(p.d / 2, k);
      return [gg(`d = ${mm(p.d)}, t = ${mm(p.t)}`, 'x'), ...weg('k', '[d|2] − t', { d: p.d, t: p.t }, k, { vor: 'Abstand Mitte bis Fläche: ', ende: false }), ...weg('x', '2 · √[([d|2])² − k²]', { d: p.d, k }, 2 * u)];
    },
    loesungsbild: (p) => B.abflachung({ ...p, ld: `⌀${p.d}`, lt: `t = ${p.t}`, lx: `*x = ${nr(2 * kat(p.d / 2, p.d / 2 - p.t))}`, loes: ['d : 2', 'k', ''] }),
  }),
  task({
    id: 'py20', karte: 'kreis', stufe: 3, familie: 'kette', title: 'Kugelzapfen: Länge des Schafts', src: QN(4, '36, Aufgabe 10'),
    gen: erst({ D: 40, d: 22, L: 84 }, () => { const D = rng(30, 60, 2); return { D, d: Math.round((D * rng(0.45, 0.7, 0.05)) / 2) * 2, L: Math.round(D * rng(1.6, 2.3, 0.1)) }; }),
    draw: (p) => B.kugelzapfen({ ...p, lD: `S⌀${p.D}`, ld: `⌀${p.d}`, lL: `L = ${p.L}`, la: 'a = ?' }),
    text: (p) => `Ein Kugelzapfen hat einen zylindrischen Schaft. Das Mass L geht von der Kugelmitte aus. S⌀ heisst Kugeldurchmesser. Berechne a) den Abstand a_1 von der Kugelmitte bis zum Schaftanfang und b) die Länge a.<br>${gg(`D = ${mm(p.D)}, d = ${mm(p.d)}, L = ${mm(p.L)}`, 'a_1 und a in mm')}`,
    asks: (p) => { const a1 = kat(p.D / 2, p.d / 2); return [{ k: 'a) a_1', unit: 'mm', v: a1, d: 2 }, { k: 'b) a', unit: 'mm', v: p.L - a1, d: 2 }]; },
    fehler: (p) => {
      const a1 = kat(p.D / 2, p.d / 2);
      return [
        { ask: 0, v: 2 * a1, msg: 'Du hast mit den Durchmessern gerechnet. Nimm die Radien D : 2 und d : 2.' },
        { ask: 0, v: hyp(p.D / 2, p.d / 2), msg: 'Du hast addiert. Der Kugelradius ist die Hypotenuse, darum minus.' },
        { ask: 0, v: p.D / 2, msg: 'Das ist der Kugelradius. Der Schaft beginnt schon innerhalb der Kugel.' },
        { ask: 1, v: p.L - p.D / 2, msg: 'Du hast den ganzen Kugelradius abgezogen. Der Schaft beginnt schon vorher, bei a_1.' },
        { ask: 1, v: p.L - 2 * a1, msg: 'a_1 ist zu gross. Rechne mit den Radien statt mit den Durchmessern.' },
        { ask: 1, v: p.L + a1, msg: 'a_1 wird abgezogen: Der Schaft ist kürzer als L.' },
      ];
    },
    tipps: () => ['Zeichne den Kugelradius zu der Stelle, wo Kugel und Schaft zusammenstossen.', 'Hypotenuse: D : 2. Kathete: d : 2. Gesucht ist die Kathete auf der Achse.', 'a_1 = √((D : 2)² − (d : 2)²), dann a = L − a_1'],
    loesung: (p) => { const a1 = kat(p.D / 2, p.d / 2); return [gg(`D = ${mm(p.D)}, d = ${mm(p.d)}, L = ${mm(p.L)}`, 'a_1, a'), ...weg('a_1', '√[([D|2])² − ([d|2])²]', { D: p.D, d: p.d }, a1, { vor: 'a) ' }), ...weg('a', 'L − a_1', { L: p.L, a_1: Math.round(a1 * 100) / 100 }, p.L - a1, { vor: 'b) ' })]; },
    loesungsbild: (p) => B.kugelzapfen({ ...p, lD: `S⌀${p.D}`, ld: `⌀${p.d}`, lL: `L = ${p.L}`, la: `*a = ${nr(p.L - kat(p.D / 2, p.d / 2))}`, loes: ['a_1', 'd : 2', 'D : 2'] }),
  }),
  task({
    id: 'py21', karte: 'kreis', stufe: 3, familie: 'rechnen', title: 'Härteprüfung: Tiefe des Eindrucks', src: RB('37, Aufgabe 17'),
    gen: erst({ D: 10, d: 4.6 }, () => { const D = pick([5, 10]); return { D, d: Math.round(D * rng(0.36, 0.58, 0.01) * 100) / 100 }; }),
    draw: (p) => B.brinell({ ...p, lD: `⌀D = ${fmt(p.D)}`, ld: `d = ${fmt(p.d, 2)}`, lh: 'h = ?' }),
    text: (p) => `Bei der Härteprüfung nach Brinell drückt eine Kugel in das Werkstück. Gemessen wird der Durchmesser d des Eindrucks. Wie tief ist der Eindruck? Rechne auf 3 Stellen.<br>${gg(`D = ${mm(p.D)}, d = ${mm(p.d)}`, 'h in mm')}`,
    asks: (p) => [{ k: 'h', unit: 'mm', v: p.D / 2 - kat(p.D / 2, p.d / 2), d: 3 }],
    fehler: (p) => [
      { ask: 0, v: kat(p.D / 2, p.d / 2), msg: 'Das ist der Abstand k von der Kugelmitte bis zur Oberfläche. Die Tiefe ist D : 2 minus k.' },
      { ask: 0, v: p.D - kat(p.D, p.d), msg: 'Du hast mit den Durchmessern gerechnet. Nimm die Radien D : 2 und d : 2.' },
      { ask: 0, v: hyp(p.D / 2, p.d / 2) - p.D / 2, msg: 'Du hast addiert. Der Kugelradius ist die Hypotenuse, darum minus.' },
    ],
    tipps: () => ['Das Dreieck: Kugelmitte, Mitte des Eindrucks auf der Oberfläche, Rand des Eindrucks.', 'Hypotenuse ist der Kugelradius D : 2, eine Kathete ist d : 2.', 'k = √((D : 2)² − (d : 2)²), dann h = D : 2 − k'],
    loesung: (p) => { const k = kat(p.D / 2, p.d / 2); return [gg(`D = ${mm(p.D)}, d = ${mm(p.d)}`, 'h'), ...weg('k', '√[([D|2])² − ([d|2])²]', { D: p.D, d: p.d }, k, { d: 4, ende: false }), Z('h', '[D|2] − k'), Z('h', `[${mm(p.D)}|2] − ${gr(k, 'mm', 4)}`), RES('h', gr(p.D / 2 - k, 'mm', 3)), 'Runde k nicht zu früh: h ist klein, ein Rundungsfehler wirkt darum stark.']; },
    loesungsbild: (p) => B.brinell({ ...p, lD: `⌀D = ${fmt(p.D)}`, ld: `d = ${fmt(p.d, 2)}`, lh: `*h = ${nr(p.D / 2 - kat(p.D / 2, p.d / 2), 3)}`, loes: ['D : 2', 'd : 2', 'k'] }),
  }),
  task({
    id: 'py22', karte: 'kreis', stufe: 3, familie: 'kette', title: 'Scheibenfräser: Weg bis zur vollen Tiefe', src: RB('37, Aufgabe 20'),
    gen: erst({ d: 100, a: 9, o: ord(3) }, () => ({ d: pick([63, 80, 100, 125, 160]), a: rng(5, 14, 1), o: ord(3) })),
    draw: (p) => B.fraeser({ ...p, ld: `⌀${p.d}`, la: `a = ${p.a}`, ls: 'l_s = ?' }),
    text: (p) => `Der Scheibenfräser berührt das Werkstück zuerst an der oberen Kante. Bis seine Mitte über dieser Kante steht, legt er den Anschnitt l_s zurück. Erst dann fräst er die volle Tiefe.<br>${gg(`d = ${mm(p.d)}, Frästiefe a = ${mm(p.a)}`, 'a) l_s in mm, b) Formel')}`,
    asks: (p) => [
      { k: 'a) l_s', unit: 'mm', v: Math.sqrt(p.a * (p.d - p.a)), d: 2 },
      W('b) Vereinfacht lautet die Formel', p.o[0], 'l_s = √(d · a − a²)', [['l_s = √(d · a + a²)', 'Beim Ausrechnen von (d : 2 − a)² entsteht + a². Davor steht ein Minus, also − a².'], ['l_s = √(d² − a²)', 'Die Hypotenuse ist d : 2, nicht d. Und die Kathete ist d : 2 − a, nicht a.']]),
    ],
    fehler: (p) => [
      { ask: 0, v: kat(p.d / 2, p.a), msg: 'Die senkrechte Kathete ist nicht a, sondern d : 2 − a.' },
      { ask: 0, v: 2 * Math.sqrt(p.a * (p.d - p.a)), msg: 'Das ist die ganze Sehne. Der Anschnitt geht nur bis zur Fräsermitte.' },
      { ask: 0, v: kat(p.d, p.d - p.a), msg: 'Du hast den Durchmesser genommen. Die Hypotenuse ist der Radius d : 2.' },
      { ask: 0, v: hyp(p.d / 2, p.d / 2 - p.a), msg: 'Du hast addiert. Der Radius ist die Hypotenuse. Darum minus.' },
    ],
    tipps: () => ['Verbinde die Fräsermitte mit dem Punkt, wo der Fräser die obere Kante berührt. Das ist der Radius.', 'Senkrechte Kathete: d : 2 − a.', 'Für b): (d : 2 − a)² = d² : 4 − d · a + a²'],
    loesung: (p) => { const k = p.d / 2 - p.a; return [gg(`d = ${mm(p.d)}, a = ${mm(p.a)}`, 'l_s'), ...weg('k', '[d|2] − a', { d: p.d, a: p.a }, k, { vor: 'Senkrechte Kathete: ', ende: false }), ...weg('l_s', '√[([d|2])² − k²]', { d: p.d, k }, Math.sqrt(p.a * (p.d - p.a)), { vor: 'a) ' }), `b) ${eq(alsHtml('l_s² = [d²|4] − ([d²|4] − d · a + a²) = d · a − a²'))}. d² : 4 fällt weg.`, Z('l_s', '√[d · a − a²]')]; },
    loesungsbild: (p) => B.fraeser({ ...p, ld: `⌀${p.d}`, la: `a = ${p.a}`, ls: `*l_s = ${nr(Math.sqrt(p.a * (p.d - p.a)))}`, loes: ['d : 2', 'k', ''] }),
  }),

  // ---------- Werkstatt und Technik ----------
  task({
    id: 'py23', karte: 'technik', stufe: 2, familie: 'kette', title: 'Schräger Lochabstand', src: RB('37, Aufgabe 15'),
    gen: erst({ u: 48, v: 30, d: 9 }, () => ({ u: rng(40, 80, 2), v: rng(20, 44, 2), d: pick([6, 8, 9, 10, 12]) })),
    draw: (p) => B.lochung({ ...p, lu: String(p.u), lv: String(p.v), ld: `2 × ⌀${p.d}`, lx: 'x' }),
    text: (p) => `Zwei Bohrungen sind waagrecht und senkrecht bemasst. Zur Kontrolle misst du schräg. Berechne a) den Abstand x der Mitten und b) den Steg zwischen den Lochrändern.<br>${gg(`waagrecht u = ${mm(p.u)}, senkrecht v = ${mm(p.v)}, d = ${mm(p.d)}`, 'x und Steg b in mm')}`,
    asks: (p) => [{ k: 'a) x', unit: 'mm', v: hyp(p.u, p.v), d: 2 }, { k: 'b) Steg b', unit: 'mm', v: hyp(p.u, p.v) - p.d, d: 2 }],
    fehler: (p) => [
      { ask: 0, v: p.u + p.v, msg: 'Das ist der Weg um die Ecke. Schräg gilt: Quadrate addieren, dann Wurzel.' },
      { ask: 0, v: kat(Math.max(p.u, p.v), Math.min(p.u, p.v)), msg: 'Du hast subtrahiert. x ist die Hypotenuse, darum plus.' },
      { ask: 0, v: p.u ** 2 + p.v ** 2, msg: WURZEL },
      { ask: 1, v: hyp(p.u, p.v) - 2 * p.d, msg: 'Auf jeder Seite liegt nur ein Radius im Steg. Zwei Radien sind ein Durchmesser.' },
      { ask: 1, v: hyp(p.u, p.v) - p.d / 2, msg: 'Auf beiden Seiten fällt ein Radius weg. Zusammen ist das ein ganzer Durchmesser.' },
    ],
    tipps: () => ['Die beiden Masse stehen senkrecht aufeinander. Sie sind die Katheten.', 'x = √(u² + v²)', 'Vom Mittenabstand fällt links und rechts je ein Radius weg.'],
    loesung: (p) => { const x = hyp(p.u, p.v); return [gg(`u = ${mm(p.u)}, v = ${mm(p.v)}, d = ${mm(p.d)}`, 'x, b'), ...weg('x', '√[u² + v²]', { u: p.u, v: p.v }, x, { vor: 'a) ' }), Z('b', 'x − d', 'b) '), Z('b', `${mm(x)} − ${mm(p.d)}`), RES('b', mm(x - p.d))]; },
    loesungsbild: (p) => B.lochung({ ...p, lu: String(p.u), lv: String(p.v), ld: `2 × ⌀${p.d}`, lx: `*x = ${nr(hyp(p.u, p.v))}`, loes: 'x' }),
  }),
  task({
    id: 'py24', karte: 'technik', stufe: 2, familie: 'kette', title: 'Zahntrieb: Lagerbohrungen', src: QN(2, '36, Aufgabe 13'),
    gen: erst({ D: 160, d: 100, h: 42 }, () => ({ D: rng(130, 200, 4), d: rng(70, 120, 4), h: rng(28, 60, 2) })),
    draw: (p) => B.zahntrieb({ ...p, lD: `⌀${p.D}`, ld: `⌀${p.d}`, lh: String(p.h), lx: 'x = ?' }),
    text: (p) => `Für zwei Zahnräder werden die Lagerbohrungen auf dem Bohrwerk gebohrt. Im Bild siehst du die Teilkreise. Sie berühren sich. Berechne a) den Achsabstand und b) um welches Mass x der Tisch waagrecht verstellt wird.<br>${gg(`d_1 = ${mm(p.d)}, d_2 = ${mm(p.D)}, Höhenunterschied h = ${mm(p.h)}`, 'a und x in mm')}`,
    asks: (p) => { const c = (p.D + p.d) / 2; return [{ k: 'a) Achsabstand a', unit: 'mm', v: c, d: 1 }, { k: 'b) x', unit: 'mm', v: kat(c, p.h), d: 2 }]; },
    fehler: (p) => {
      const c = (p.D + p.d) / 2;
      return [
        { ask: 0, v: 2 * c, msg: 'Das ist die Summe der Durchmesser. Von Mitte zu Mitte zählen nur die Radien.' },
        { ask: 1, v: hyp(c, p.h), msg: 'Du hast addiert. Der Achsabstand ist die Hypotenuse. x ist eine Kathete, darum minus.' },
        { ask: 1, v: kat(2 * c, p.h), msg: 'Du hast die Durchmesser addiert. Der Achsabstand ist (d_1 + d_2) : 2.' },
        { ask: 1, v: c, msg: 'Das ist der schräge Achsabstand. x ist waagrecht und etwas kürzer.' },
      ];
    },
    tipps: () => ['Die Teilkreise berühren sich. Wie weit sind die Mitten auseinander?', 'Achsabstand = d_1 : 2 + d_2 : 2. Er ist die Hypotenuse.', 'x = √(a² − h²)'],
    loesung: (p) => { const c = (p.D + p.d) / 2; return [gg(`d_1 = ${mm(p.d)}, d_2 = ${mm(p.D)}, h = ${mm(p.h)}`, 'a, x'), ...weg('a', '[d_1 + d_2|2]', { d_1: p.d, d_2: p.D }, c, { vor: 'a) ' }), ...weg('x', '√[a² − h²]', { a: c, h: p.h }, kat(c, p.h), { vor: 'b) ' })]; },
    loesungsbild: (p) => B.zahntrieb({ ...p, lD: `⌀${p.D}`, ld: `⌀${p.d}`, lh: String(p.h), lx: `*x = ${nr(kat((p.D + p.d) / 2, p.h))}`, loes: `a = ${fmt((p.D + p.d) / 2, 1)}` }),
  }),
  task({
    id: 'py25', karte: 'technik', stufe: 2, familie: 'rechnen', title: 'Ausleger mit Druckstrebe', src: QN(3, '37, Aufgabe 16'),
    gen: erst({ l: 3000, v: 350, s: 3.2 }, () => { const l = rng(2200, 3600, 100), v = rng(200, 400, 50); return { l, v, s: Math.round(((l - v) * rng(1.12, 1.4, 0.04)) / 50) / 20 }; }),
    draw: (p) => B.ausleger({ l: p.l, v: p.v, s: p.s * 1000, ll: String(p.l), lv: String(p.v), ls: 'l_3', lh: 'l_2 = ?' }),
    text: (p) => `Eine Druckstrebe mit l_3 = ${gr(p.s, 'm', 2)} stützt den waagrechten Ausleger. Wie gross ist der Abstand l_2 der beiden Lager an der Wand?<br>${gg(`Ausleger l = ${mm(p.l)}, Überstand ${mm(p.v)}, l_3 = ${gr(p.s, 'm', 2)}`, 'l_2 in mm')}`,
    asks: (p) => [{ k: 'l_2', unit: 'mm', v: kat(p.s * 1000, p.l - p.v), d: 1 }],
    fehler: (p) => [
      { ask: 0, v: p.l < p.s * 1000 ? kat(p.s * 1000, p.l) : NaN, msg: 'Du hast den ganzen Ausleger genommen. Die Strebe greift weiter innen an. Zieh den Überstand ab.' },
      { ask: 0, v: hyp(p.s * 1000, p.l - p.v), msg: 'Du hast addiert. Die Strebe l_3 ist die Hypotenuse. l_2 ist eine Kathete, darum minus.' },
      { ask: 0, v: p.s * 1000 - (p.l - p.v), msg: 'Nicht die Längen subtrahieren, sondern ihre Quadrate. Danach die Wurzel ziehen.' },
    ],
    tipps: () => ['Suche das rechtwinklige Dreieck: Wand, Ausleger bis zur Strebe, Strebe.', 'Waagrechte Kathete: l minus Überstand. l_3 zuerst in mm umrechnen.', 'l_2 = √(l_3² − l_1²)'],
    loesung: (p) => { const a = p.l - p.v; return [gg(`l = ${mm(p.l)}, Überstand l_v = ${mm(p.v)}, l_3 = ${mm(p.s * 1000)}`, 'l_2'), ...weg('l_1', 'l − l_v', { l: p.l, l_v: p.v }, a, { vor: 'Lager bis Strebe: ', ende: false }), ...weg('l_2', '√[l_3² − l_1²]', { l_3: p.s * 1000, l_1: a }, kat(p.s * 1000, a), { d: 1 })]; },
    loesungsbild: (p) => B.ausleger({ l: p.l, v: p.v, s: p.s * 1000, ll: String(p.l), lv: String(p.v), ls: 'l_3', lh: `*l_2 = ${fmt(kat(p.s * 1000, p.l - p.v), 1)}`, loes: 'l_1' }),
  }),
  task({
    id: 'py26', karte: 'technik', stufe: 3, familie: 'waswaere', title: 'Die Leiter rutscht weg', src: 'Kreativ · Was wäre wenn',
    gen: erst({ l: 4.5, a: 1.1, z: 0.8, o: ord(3) }, () => { const l = rng(3.5, 6, 0.5); return { l, a: Math.round(l * 2.5) / 10, z: rng(0.6, 1, 0.1), o: ord(3) }; }),
    draw: (p) => B.leiter({ l: p.l, a: p.a, a2: p.a + p.z, ll: `l = ${m(p.l)}`, la: m(p.a), l2: m(p.a + p.z), lh: 'h_1 = ?' }),
    text: (p) => `Eine Leiter lehnt an der Wand. Dann rutscht ihr Fuss um ${m(p.z)} weg (gestrichelt). Rechne mit 3 Stellen nach dem Komma.<br>${gg(`l = ${m(p.l)}, Fussabstand zuerst ${m(p.a)}, danach ${m(p.a + p.z)}`, 'a) Höhe h_1 am Anfang, b) um wie viel die Spitze sinkt')}`,
    asks: (p) => { const h1 = kat(p.l, p.a), h2 = kat(p.l, p.a + p.z); return [
      { k: 'a) h_1', unit: 'm', v: h1, d: 3 }, { k: 'b) Die Spitze sinkt um', unit: 'm', v: h1 - h2, d: 3, tol: 0.03 },
      W(`c) Rutscht der Fuss nochmals ${m(p.z)} weiter, sinkt die Spitze`, p.o[0], 'mehr als beim ersten Mal', [['gleich viel wie beim ersten Mal', 'Die Höhe hängt über Quadrate und Wurzel vom Abstand ab. Das ist nicht gleichmässig.'], ['weniger als beim ersten Mal', 'Umgekehrt: Je flacher die Leiter steht, desto schneller sinkt die Spitze.']]),
    ]; },
    fehler: (p) => [
      { ask: 0, v: hyp(p.l, p.a), msg: 'Du hast addiert. Die Leiter ist die Hypotenuse. Die Höhe ist eine Kathete, darum minus.' },
      { ask: 0, v: p.l - p.a, msg: 'Nicht die Längen subtrahieren, sondern ihre Quadrate.' },
      { ask: 1, v: p.z, msg: 'So weit rutscht der Fuss. Die Spitze sinkt am Anfang viel weniger. Rechne die zweite Höhe aus.' },
      { ask: 1, v: kat(p.l, p.a + p.z), msg: 'Das ist die neue Höhe h_2. Gefragt ist der Unterschied h_1 − h_2.' },
    ],
    tipps: () => ['Die Leiter bleibt gleich lang. Sie ist beide Male die Hypotenuse.', 'h = √(l² − a²), einmal mit dem alten und einmal mit dem neuen Abstand.', 'Für c): Rechne noch eine dritte Höhe aus und vergleiche.'],
    loesung: (p) => {
      const h1 = kat(p.l, p.a), a2 = Math.round((p.a + p.z) * 100) / 100, h2 = kat(p.l, a2), h3 = kat(p.l, a2 + p.z), r = (x: number) => Math.round(x * 1000) / 1000;
      return [...weg('h_1', '√[l² − a_1²]', { l: p.l, a_1: p.a }, h1, { e: 'm', d: 3, vor: 'a) ' }), ...weg('h_2', '√[l² − a_2²]', { l: p.l, a_2: a2 }, h2, { e: 'm', d: 3, vor: 'b) ', ende: false }), Z('Δh', 'h_1 − h_2'), RES('Δh', `${m(r(h1))} − ${m(r(h2))} = ${m(h1 - h2)}`), `c) Nochmals ${m(p.z)} weiter wäre die Höhe ${m(h3)}. Die Spitze sinkt dann um ${m(h2 - h3)}, also <b>mehr</b> als vorher.`];
    },
    loesungsbild: (p) => B.leiter({ l: p.l, a: p.a, ll: `l = ${m(p.l)}`, la: m(p.a), lh: `*h_1 = ${m(kat(p.l, p.a))}`, loes: true }),
  }),
  task({
    id: 'py27', karte: 'technik', stufe: 1, familie: 'rechnen', title: 'Zwei Pfeile im rechten Winkel', src: RB('36–37, Aufgaben 14 und 19'),
    gen: erst({ art: 'kraft' as 'kraft' | 'v', x: 1900, y: 7600 }, () => (pick([true, false]) ? { art: 'kraft' as const, x: rng(1200, 2600, 100), y: rng(5000, 9000, 100) } : { art: 'v' as const, x: rng(1, 2.2, 0.1), y: rng(0.8, 1.6, 0.1) })),
    draw: (p) => (p.art === 'kraft' ? B.zeiger({ ...p, lx: 'F_f', ly: 'F_c', lr: 'F_a' }) : B.zeiger({ ...p, lx: 'v_W', ly: 'v_H', lr: 'v' })),
    text: (p) => (p.art === 'kraft' ? `Beim Drehen wirken auf den Meissel die Schnittkraft F_c und die Vorschubkraft F_f. Sie stehen senkrecht aufeinander. Wie gross ist die resultierende Aktivkraft F_a?<br>${gg(`F_c = ${gr(p.y, 'N', 0)}, F_f = ${gr(p.x, 'N', 0)}`, 'F_a in N')}`
      : `Ein Portalkran hebt eine Last und fährt gleichzeitig waagrecht. Wie schnell bewegt sich die Last schräg nach oben?<br>${gg(`v_H = ${gr(p.y, 'm/s')} (heben), v_W = ${gr(p.x, 'm/s')} (fahren)`, 'v in m/s')}`),
    asks: (p) => [p.art === 'kraft' ? { k: 'F_a', unit: 'N', v: hyp(p.x, p.y), d: 0, tol: 0.006 } : { k: 'v', unit: 'm/s', v: hyp(p.x, p.y), d: 2 }],
    fehler: (p) => [
      { ask: 0, v: p.x + p.y, msg: 'Addieren gilt nur, wenn beide in die gleiche Richtung zeigen. Hier stehen sie senkrecht.' },
      { ask: 0, v: p.x ** 2 + p.y ** 2, msg: 'Das ist noch das Quadrat. Es fehlt die Wurzel.' },
      { ask: 0, v: Math.sqrt(Math.abs(p.y ** 2 - p.x ** 2)), msg: 'Du hast subtrahiert. Der schräge Pfeil ist die Hypotenuse, darum plus.' },
    ],
    tipps: () => ['Die beiden Pfeile bilden ein Rechteck. Der gesuchte Pfeil ist die Diagonale.', 'Die Pfeile sind die Katheten. Die Einheit bleibt gleich.', 'Quadrate addieren, dann die Wurzel ziehen.'],
    loesung: (p) => (p.art === 'kraft' ? [gg(`F_c = ${gr(p.y, 'N', 0)}, F_f = ${gr(p.x, 'N', 0)}`, 'F_a'), ...weg('F_a', '√[F_c² + F_f²]', { F_c: p.y, F_f: p.x }, hyp(p.x, p.y), { e: 'N', d: 0 }), 'Der Satz gilt für alle Grössen, die senkrecht zueinander stehen, nicht nur für Längen.']
      : [gg(`v_H = ${gr(p.y, 'm/s')}, v_W = ${gr(p.x, 'm/s')}`, 'v'), ...weg('v', '√[v_H² + v_W²]', { v_H: p.y, v_W: p.x }, hyp(p.x, p.y), { e: 'm/s' }), 'Der Satz gilt für alle Grössen, die senkrecht zueinander stehen, nicht nur für Längen.']),
  }),
  task({
    id: 'py28', karte: 'technik', stufe: 3, familie: 'kette', title: 'Zwei Dreiecke, eine Höhe', src: 'Kreativ · Sheddach einer Werkhalle',
    gen: erst({ s1: 6.5, s2: 4.2, h: 3.4 }, () => { const h = rng(2.4, 3.6, 0.2); return { h, s1: Math.round(h * rng(1.7, 2.1, 0.05) * 10) / 10, s2: Math.round(h * rng(1.2, 1.4, 0.05) * 10) / 10 }; }),
    draw: (p) => B.shed({ ...p, l1: `s_1 = ${m(p.s1)}`, l2: `s_2 = ${m(p.s2)}`, lh: `h = ${m(p.h)}`, ll: 'l = ?' }),
    text: (p) => `Ein Dachbinder hat zwei verschieden lange Schrägen. Der senkrechte Stab h gehört zu beiden Dreiecken. Berechne a) das linke Stück l_1 und b) die ganze Länge l des unteren Stabs.<br>${gg(`s_1 = ${m(p.s1)}, s_2 = ${m(p.s2)}, h = ${m(p.h)}`, 'l_1 und l in m')}`,
    asks: (p) => { const a = kat(p.s1, p.h), b = kat(p.s2, p.h); return [{ k: 'a) l_1', unit: 'm', v: a, d: 3 }, { k: 'b) l', unit: 'm', v: a + b, d: 3 }]; },
    fehler: (p) => {
      const a = kat(p.s1, p.h), b = kat(p.s2, p.h);
      return [
        { ask: 0, v: hyp(p.s1, p.h), msg: 'Du hast addiert. Die Schräge s_1 ist die Hypotenuse. l_1 ist eine Kathete, darum minus.' },
        { ask: 0, v: b, msg: 'Das ist das rechte Stück mit s_2. Gefragt ist das linke mit s_1.' },
        { ask: 1, v: hyp(p.s1, p.s2), msg: 'Oben ist kein rechter Winkel. Rechne die beiden Dreiecke links und rechts von h einzeln.' },
        { ask: 1, v: 2 * a, msg: 'Die beiden Dreiecke sind verschieden. Rechne das rechte Stück mit s_2 aus.' },
        { ask: 1, v: hyp(p.s1, p.h) + hyp(p.s2, p.h), msg: 'In beiden Dreiecken ist die Schräge die Hypotenuse. Darum zweimal minus.' },
      ];
    },
    tipps: () => ['Der senkrechte Stab teilt den Binder in zwei rechtwinklige Dreiecke.', 'In jedem Dreieck ist die Schräge die Hypotenuse und h eine Kathete.', 'l = l_1 + l_2 mit l_1 = √(s_1² − h²) und l_2 = √(s_2² − h²)'],
    loesung: (p) => { const a = kat(p.s1, p.h), b = kat(p.s2, p.h), r = (x: number) => Math.round(x * 1000) / 1000; return [gg(`s_1 = ${m(p.s1)}, s_2 = ${m(p.s2)}, h = ${m(p.h)}`, 'l_1, l'), ...weg('l_1', '√[s_1² − h²]', { s_1: p.s1, h: p.h }, a, { e: 'm', d: 3, vor: 'a) ' }), ...weg('l_2', '√[s_2² − h²]', { s_2: p.s2, h: p.h }, b, { e: 'm', d: 3, vor: 'b) ', ende: false }), ...weg('l', 'l_1 + l_2', { l_1: r(a), l_2: r(b) }, a + b, { e: 'm', d: 3 })]; },
    loesungsbild: (p) => B.shed({ ...p, l1: `s_1 = ${m(p.s1)}`, l2: `s_2 = ${m(p.s2)}`, lh: `h = ${m(p.h)}`, ll: `*l = ${m(kat(p.s1, p.h) + kat(p.s2, p.h))}`, loes: ['l_1', 'l_2'] }),
  }),
];

export const AUFGABEN: Task[] = klar(LISTE);
