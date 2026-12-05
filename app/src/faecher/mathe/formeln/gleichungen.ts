// Lernkarte «Gleichungen lösen» im Stil des QN «Gleichungen» (BBZ BL, 1. Semester).
// Jeder Schritt steht rechts mit «| …», wie an der Prüfung. Beim ersten Aufruf kommen die Werte der Prüfung,
// danach Zufallswerte mit derselben Form. Schwäche aus der Prüfung (Nr. 8): x im Nenner mit Minus → fu5.
import { task, type Task } from '../../../core/types';
import { eq } from '../../../core/text';
import { erst } from '../../../core/erst';
import { pick } from '../../../core/zahl';
import { alsHtml, rechenweg, waage, type Zeile } from '../formelsatz';
import { erklWaage, wegHtml } from '../weg';
import { ganz, ggt, kgv, mische, wahl, zahl } from '../qn';

const QN = 'nach QN Gleichungen';
const KREATIV = 'Kreativ';

// ---------- Terme als Text ----------
/** a · x als Text: 1 → x, −1 → −x, 3 → 3x */
const ax = (a: number, v = 'x') => (a === 1 ? v : a === -1 ? `−${v}` : `${zahl(a)}${v}`);
/** Summe von Gliedern [Faktor, Variable], z. B. [[3,'x'],[6,'']] → «3x + 6» */
export function summe(glieder: [number, string][]): string {
  let out = '';
  for (const [a, v] of glieder) {
    if (a === 0) continue;
    const t = v ? ax(Math.abs(a), v) : zahl(Math.abs(a));
    out = out === '' ? (a < 0 ? `−${t}` : t) : `${out} ${a < 0 ? '−' : '+'} ${t}`;
  }
  return out || '0';
}
/** Resultat als Bruch in Bild-Schreibweise: [6|11] oder −[1|9] oder ganze Zahl. */
function xBild(z: number, n: number): string {
  const g = ggt(z, n) || 1;
  let a = z / g, b = n / g;
  if (b < 0) { a = -a; b = -b; }
  if (b === 1) return zahl(a);
  return `${a < 0 ? '−' : ''}[${Math.abs(a)}|${b}]`;
}
const ungefaehr = (v: number) => (Number.isInteger(v) ? '' : ` ≈ ${zahl(v, 3)}`);

/** Probe-Satz: beide Seiten mit dem Resultat ausrechnen. */
const probe = (links: number, rechts: number, wl: string, wr: string) =>
  `Probe: links ${wl} = ${zahl(links, 3)}, rechts ${wr} = ${zahl(rechts, 3)}. Beide Seiten gleich.`;

/** fu5 b): Paare (c, b) mit c = b : x, x eine «schöne» Dezimalzahl, b ganz und |b| ≠ |c|. */
const FU5_PAARE: [number, number][] = [2, 3, 4, 5, 6, 8, 10, 12].flatMap((c) =>
  [0.25, 0.4, 0.5, 0.75, 1.5, 2.5, 4, 6].map((x) => [c, c * x] as [number, number]).filter(([cc, b]) => Number.isInteger(b) && b !== cc && b >= 1),
);

// ---------- Aufgaben ----------
export const GLEICHUNGEN: Task[] = [
  task({
    id: 'fu1', karte: 'gleichung', stufe: 1, familie: 'rechnen', src: QN,
    title: 'Gleichung mit Plus und Minus',
    gen: erst({ a: 34, b: 69, c: 45, d: 12 }, () => {
      const a = ganz(12, 60), c = ganz(30, 95);
      return { a, b: a + ganz(5, 60), c, d: c - ganz(4, c - 6) };
    }),
    draw: (p) => waage(`${p.a} + x`, `${p.b}`),
    text: (p) => `Löse mit vollständigem Lösungsweg: a) ${eq(`${p.a} + x = ${p.b}`)} &nbsp; b) ${eq(`${p.c} − x = ${p.d}`)}`,
    asks: (p) => [{ k: 'a) x', unit: '', v: p.b - p.a }, { k: 'b) x', unit: '', v: p.c - p.d }],
    fehler: (p) => [
      { ask: 0, v: p.b + p.a, msg: `${p.a} steht mit Plus da. Du musst es abziehen: | − ${p.a}.` },
      { ask: 1, v: p.c + p.d, msg: `Vor dem x steht ein Minus. Bring es mit | + x auf die andere Seite: ${p.c} = ${p.d} + x.` },
    ],
    tipps: (p) => ['Was mit Plus dasteht, ziehst du auf beiden Seiten ab. Was mit Minus dasteht, addierst du.', `a) | − ${p.a}. b) zuerst | + x, dann | − ${p.d}.`, `a) x = ${p.b} − ${p.a}. b) x = ${p.c} − ${p.d}.`],
    loesung: (p) => [...wegHtml(wegFu1a(p), 'a)'), ...wegHtml(wegFu1b(p), 'b)')],
    erklaerung: (p) => erklWaage([
      { vor: 'a)', weg: wegFu1a(p), probe: probe(p.a + (p.b - p.a), p.b, `${p.a} + ${p.b - p.a}`, `${p.b}`) },
      { vor: 'b)', weg: wegFu1b(p), probe: probe(p.c - (p.c - p.d), p.d, `${p.c} − ${p.c - p.d}`, `${p.d}`) },
    ]),
  }),

  task({
    id: 'fu2', karte: 'gleichung', stufe: 2, familie: 'rechnen', src: QN,
    title: 'Klammern auflösen',
    gen: erst({ a: 4, b: 6, c: 21, e: 5, f: 49, g: 6, h: 16 }, () => {
      const a = ganz(3, 7), b = ganz(2, 15), x = ganz(2, 9);
      const e = ganz(2, 7), g = ganz(2, 7), x2 = ganz(1, 6), h = ganz(3, 20);
      return { a, b, c: (a - 1) * x + b, e, f: (e + g) * x2 + h, g, h };
    }),
    draw: (p) => waage(`${ax(p.e)}`, `${p.f} − (${ax(p.g)} + ${p.h})`),
    text: (p) => `Löse mit vollständigem Lösungsweg: a) ${eq(`${ax(p.a)} + (${p.b} − x) = ${p.c}`)} &nbsp; b) ${eq(`${ax(p.e)} = ${p.f} − (${ax(p.g)} + ${p.h})`)}`,
    asks: (p) => [{ k: 'a) x', unit: '', v: (p.c - p.b) / (p.a - 1) }, { k: 'b) x', unit: '', v: (p.f - p.h) / (p.e + p.g) }],
    fehler: (p) => [
      { ask: 0, v: (p.c - p.b) / p.a, msg: `In der Klammer steht noch −x. Zusammenfassen: ${ax(p.a)} − x = ${ax(p.a - 1)}.` },
      { ask: 1, v: (p.f + p.h) / (p.e + p.g), msg: `Minus vor der Klammer dreht beide Vorzeichen: −(${ax(p.g)} + ${p.h}) = −${ax(p.g)} − ${p.h}.` },
    ],
    tipps: () => ['Zuerst die Klammer auflösen (| T), dann wie gewohnt.', 'Plus vor der Klammer: Klammer einfach weglassen. Minus vor der Klammer: jedes Vorzeichen in der Klammer umdrehen.', 'Alle x auf eine Seite, alle Zahlen auf die andere, dann durch die Zahl vor x teilen.'],
    loesung: (p) => [...wegHtml(wegFu2a(p), 'a)'), ...wegHtml(wegFu2b(p), 'b)')],
    erklaerung: (p) => {
      const xa = (p.c - p.b) / (p.a - 1), xb = (p.f - p.h) / (p.e + p.g);
      return erklWaage([
        { vor: 'a)', weg: wegFu2a(p), probe: probe(p.a * xa + (p.b - xa), p.c, `${p.a} · ${zahl(xa)} + (${p.b} − ${zahl(xa)})`, `${p.c}`) },
        { vor: 'b)', weg: wegFu2b(p), probe: probe(p.e * xb, p.f - (p.g * xb + p.h), `${p.e} · ${zahl(xb)}`, `${p.f} − (${p.g} · ${zahl(xb)} + ${p.h})`) },
      ]);
    },
  }),

  task({
    id: 'fu3', karte: 'gleichung', stufe: 2, familie: 'rechnen', src: QN,
    title: 'x auf beiden Seiten',
    gen: erst({ a: 26, b: 1, c: 36, d: 3, e: 85, f: 5, g: 6, h: 79 }, () => {
      const b = pick([1, 2]), d = b + ganz(1, 4), x = ganz(2, 9), a = ganz(10, 40);
      const f = ganz(2, 6), g = ganz(2, 7), h = ganz(40, 90);
      let k = ganz(1, 15);
      while (k % (f + g) === 0) k = ganz(1, 15);
      return { a, b, c: a + (d - b) * x, d, e: h + k, f, g, h };
    }),
    draw: (p) => waage(`${p.e} − ${ax(p.f)}`, `${ax(p.g)} + ${p.h}`),
    text: (p) => `Löse mit vollständigem Lösungsweg: a) ${eq(`${p.a} − ${ax(p.b)} = ${p.c} − ${ax(p.d)}`)} &nbsp; b) ${eq(`${p.e} − ${ax(p.f)} = ${ax(p.g)} + ${p.h}`)} (b: auf 3 Stellen runden)`,
    asks: (p) => [{ k: 'a) x', unit: '', v: (p.c - p.a) / (p.d - p.b) }, { k: 'b) x', unit: '', v: (p.e - p.h) / (p.f + p.g), d: 3 }],
    fehler: (p) => [{ ask: 1, v: (p.f + p.g) / (p.e - p.h), msg: `Kehrwert erwischt. Aus ${p.e - p.h} = ${ax(p.f + p.g)} folgt x = ${p.e - p.h} : ${p.f + p.g}.` }],
    tipps: () => ['Bring alle x auf die Seite, wo danach mehr x stehen. So bleibt die Zahl vor x positiv.', 'Zuerst | + (x-Glied), dann | − (Zahl), dann | : (Zahl vor x).', 'Geht die Division nicht auf, schreibst du im Lösungsweg den Bruch. In das Feld gehört die Zahl auf 3 Stellen.'],
    loesung: (p) => [...wegHtml(wegFu3a(p), 'a)'), ...wegHtml(wegFu3b(p), 'b)')],
    erklaerung: (p) => {
      const xa = (p.c - p.a) / (p.d - p.b), xb = (p.e - p.h) / (p.f + p.g);
      return erklWaage([
        { vor: 'a)', weg: wegFu3a(p), probe: probe(p.a - p.b * xa, p.c - p.d * xa, `${p.a} − ${p.b} · ${zahl(xa)}`, `${p.c} − ${p.d} · ${zahl(xa)}`) },
        { vor: 'b)', weg: wegFu3b(p), probe: probe(p.e - p.f * xb, p.g * xb + p.h, `${p.e} − ${p.f} · ${zahl(xb, 3)}`, `${p.g} · ${zahl(xb, 3)} + ${p.h}`) },
      ]);
    },
  }),

  task({
    id: 'fu4', karte: 'gleichung', stufe: 2, familie: 'rechnen', src: QN,
    title: 'Brüche wegschaffen',
    gen: erst({ a: 3, n: 4, c: 9, e: 12, f: 16, m: 5, d: 4 }, () => {
      const a = pick([2, 3, 5, 7]), n = pick([3, 4, 5, 6].filter((x) => x !== a)), k = ganz(1, 6);
      const m = pick([3, 4, 5]), d = ganz(2, 9), x = ganz(2, 6), e = Math.ceil((m * d + 1) / x) + ganz(0, 5);
      return { a, n, c: a * k, e, f: e * x - m * d, m, d };
    }),
    draw: (p) => waage(`[${ax(p.e)} − ${p.f}|${p.m}]`, `${p.d}`),
    text: (p) => `Löse mit vollständigem Lösungsweg: a) ${eq(alsHtml(`[${ax(p.a)}|${p.n}]`) + ` = ${p.c}`)} &nbsp; b) ${eq(alsHtml(`[${ax(p.e)} − ${p.f}|${p.m}]`) + ` = ${p.d}`)}`,
    asks: (p) => [{ k: 'a) x', unit: '', v: (p.c * p.n) / p.a }, { k: 'b) x', unit: '', v: (p.m * p.d + p.f) / p.e }],
    fehler: (p) => [
      { ask: 0, v: p.c * p.n, msg: `Nach | · ${p.n} steht ${ax(p.a)} = ${p.c * p.n}. Jetzt noch | : ${p.a}.` },
      { ask: 1, v: (p.d + p.f / p.m) / p.e, msg: `Mit | · ${p.m} fällt der ganze Nenner weg: ${ax(p.e)} − ${p.f} = ${p.m * p.d}. Nicht nur einen Teil teilen.` },
    ],
    tipps: (p) => ['Einen Nenner bringst du weg, indem du beide Seiten mit ihm multiplizierst.', `a) | · ${p.n}, dann | : ${p.a}. b) | · ${p.m}, dann | + ${p.f}, dann | : ${p.e}.`, 'Der Bruchstrich wirkt wie eine Klammer um den ganzen Zähler.'],
    loesung: (p) => [...wegHtml(wegFu4a(p), 'a)'), ...wegHtml(wegFu4b(p), 'b)')],
    erklaerung: (p) => {
      const xa = (p.c * p.n) / p.a, xb = (p.m * p.d + p.f) / p.e;
      return erklWaage([
        { vor: 'a)', weg: wegFu4a(p), probe: probe((p.a * xa) / p.n, p.c, `${p.a} · ${zahl(xa)} : ${p.n}`, `${p.c}`) },
        { vor: 'b)', weg: wegFu4b(p), probe: probe((p.e * xb - p.f) / p.m, p.d, `(${p.e} · ${zahl(xb, 3)} − ${p.f}) : ${p.m}`, `${p.d}`) },
      ]);
    },
  }),

  task({
    id: 'fu5', karte: 'gleichung', stufe: 3, familie: 'rechnen', src: QN,
    title: 'x im Nenner (mit Minus)',
    gen: erst({ a: 9, c: -4, b: 10 }, () => {
      const [c, b] = pick(FU5_PAARE);
      return { a: ganz(2, 12), c: pick([1, -1]) * c, b };
    }),
    draw: (p) => waage(`−${p.a}`, '[1|x]'),
    text: (p) => `Löse mit vollständigem Lösungsweg. Achte auf das Vorzeichen. a) ${eq(`−${p.a} = ` + alsHtml('[1|x]'))} &nbsp; b) ${eq(`${zahl(p.c)} = ` + alsHtml(`[${p.b}|x]`))} (auf 3 Stellen)`,
    asks: (p) => [{ k: 'a) x', unit: '', v: -1 / p.a, d: 3, neg: true }, { k: 'b) x', unit: '', v: p.b / p.c, d: 3, neg: true }],
    fehler: (p) => [
      { ask: 0, v: 1 / p.a, msg: `Vorzeichen! −${ax(p.a)} = 1, dann | : (−${p.a}). Teilen durch eine negative Zahl gibt ein negatives Resultat: x = −1/${p.a}.` },
      { ask: 0, v: -p.a, msg: `x steht im Nenner. Zuerst | · x: −${ax(p.a)} = 1. Dann | : (−${p.a}). Das gibt den Kehrwert −1/${p.a}, nicht −${p.a}.` },
      { ask: 1, v: p.c / p.b, msg: `Kehrwert erwischt. Aus ${ax(p.c)} = ${p.b} folgt x = ${p.b} : ${zahl(p.c)}.` },
    ],
    tipps: () => ['Steht x im Nenner, multiplizierst du zuerst beide Seiten mit x.', 'Dann teilst du durch die Zahl vor x, mit ihrem Vorzeichen.', 'Minus geteilt durch Plus gibt Minus. Plus geteilt durch Minus gibt Minus.'],
    loesung: (p) => [...wegHtml(wegFu5a(p), 'a)'), ...wegHtml(wegFu5b(p), 'b)'), 'An der Prüfung (QN Nr. 8) fehlte genau hier das Minus. Zum Schluss immer das Vorzeichen prüfen.'],
    erklaerung: (p) => erklWaage([
      { vor: 'a)', weg: wegFu5a(p), probe: probe(-p.a, 1 / (-1 / p.a), `−${p.a}`, `1 : (−1/${p.a})`) },
      { vor: 'b)', weg: wegFu5b(p), probe: probe(p.c, p.b / (p.b / p.c), zahl(p.c), `${p.b} : ${zahl(p.b / p.c, 3)}`) },
    ]),
  }),

  task({
    id: 'fu6', karte: 'gleichung', stufe: 3, familie: 'rechnen', src: QN,
    title: 'Brüche auf beiden Seiten',
    gen: erst({ a: 3, b: 1, n: 4, c: 3, p: 2, q: 3, k: 2 }, () => {
      let a = 1, b = 1, n = 2, x = 1;
      do { a = ganz(1, 5); b = ganz(1, 4); n = pick([2, 3, 4, 5, 6]); x = ganz(1, 9); } while (((a + b) * x) % n !== 0 || (a + b) * x / n > 20);
      const p = pick([2, 3, 4, 5, 6]), q = pick([2, 3, 4, 5, 6].filter((v) => v !== p && kgv(p, v) <= 20));
      return { a, b, n, c: ((a + b) * x) / n, p, q, k: ganz(1, 4) };
    }),
    draw: (p) => waage(`[${ax(p.a)}|${p.n}]`, `−[${ax(p.b)}|${p.n}] + ${p.c}`),
    text: (p) => `Löse mit vollständigem Lösungsweg: a) ${eq(alsHtml(`[${ax(p.a)}|${p.n}] = −[${ax(p.b)}|${p.n}] + ${p.c}`))} &nbsp; b) ${eq(alsHtml(`[x|${p.p}] + [x|${p.q}] = ${fu6c(p)}`))}`,
    asks: (p) => [{ k: 'a) x', unit: '', v: (p.c * p.n) / (p.a + p.b) }, { k: 'b) x', unit: '', v: kgv(p.p, p.q) * p.k }],
    fehler: (p) => {
      const L = kgv(p.p, p.q);
      return [
        { ask: 0, v: p.c / (p.a + p.b), msg: `Mit | · ${p.n} multiplizierst du jedes Glied, auch die ${p.c}: ${p.c} · ${p.n} = ${p.c * p.n}.` },
        { ask: 1, v: fu6c(p) / (L / p.p + L / p.q), msg: `Mit | · ${L} musst du jedes Glied multiplizieren, auch die ${fu6c(p)} rechts.` },
      ];
    },
    tipps: (p) => ['Alle Brüche auf einmal wegschaffen: beide Seiten mit dem gemeinsamen Nenner multiplizieren.', `a) | · ${p.n}. b) Gemeinsamer Nenner von ${p.p} und ${p.q} ist ${kgv(p.p, p.q)}: | · ${kgv(p.p, p.q)}.`, 'Danach wie gewohnt: x auf eine Seite, Zahlen auf die andere.'],
    loesung: (p) => [...wegHtml(wegFu6a(p), 'a)'), ...wegHtml(wegFu6b(p), 'b)')],
    erklaerung: (p) => {
      const xa = (p.c * p.n) / (p.a + p.b), xb = kgv(p.p, p.q) * p.k;
      return erklWaage([
        { vor: 'a)', weg: wegFu6a(p), probe: probe((p.a * xa) / p.n, (-p.b * xa) / p.n + p.c, `${p.a} · ${zahl(xa)} : ${p.n}`, `−${p.b} · ${zahl(xa)} : ${p.n} + ${p.c}`) },
        { vor: 'b)', weg: wegFu6b(p), probe: probe(xb / p.p + xb / p.q, fu6c(p), `${xb} : ${p.p} + ${xb} : ${p.q}`, `${fu6c(p)}`) },
      ]);
    },
  }),

  task({
    id: 'fu7', karte: 'gleichung', stufe: 2, familie: 'fehler', src: KREATIV,
    title: 'Fehler finden im Lösungsweg',
    gen: () => {
      const art = pick(['klammer', 'kehrwert', 'eineSeite'] as const);
      const e = ganz(2, 7), g = ganz(2, 7), h = ganz(3, 20), x2 = ganz(1, 6);
      const f = ganz(2, 6), gg2 = ganz(2, 7), hh = ganz(40, 90);
      let k = ganz(1, 15);
      while (k % (f + gg2) === 0) k = ganz(1, 15);
      const m = pick([3, 4, 5]), d = ganz(2, 9), x4 = ganz(2, 6), e4 = Math.ceil((m * d + 1) / x4) + ganz(0, 5);
      return { art, e, g, h, F: (e + g) * x2 + h, f, gg2, hh, ee: hh + k, e4, f4: e4 * x4 - m * d, m, d, o: mische(4) };
    },
    draw: (p) => rechenweg(fu7Lea(p), { titel: 'Lösungsweg von Lea', kopf: 'Lea:' }),
    text: (p) => `Lea löst ${eq(alsHtml(fu7Lea(p)[0].l) + ' = ' + alsHtml(fu7Lea(p)[0].r))}. Ihr Lösungsweg steht im Bild. a) In welcher Zeile steckt der Fehler? b) Wie gross ist x richtig? (auf 3 Stellen)`,
    asks: (p) => {
      const fz = fu7FehlerZeile(p);
      const why = fu7Warum(p);
      const falsch: [string, string][] = [1, 2, 3, 4].filter((z) => z !== fz).map((z) => [`Zeile ${z}`, why[z - 1]]);
      return [wahl('a) Fehler in', p.o, `Zeile ${fz}`, falsch), { k: 'b) x', unit: '', v: fu7Richtig(p), d: 3 }];
    },
    fehler: (p) => [{ ask: 1, v: fu7LeaX(p), msg: 'Das ist Leas Resultat. Finde zuerst den Fehler und rechne dann neu.' }],
    tipps: () => ['Prüfe jede Zeile: Hat Lea auf beiden Seiten dasselbe gemacht?', 'Typische Fehler: Minus vor der Klammer, Kehrwert, nur eine Seite multipliziert.', 'Rechne die Aufgabe selbst und vergleiche Zeile für Zeile.'],
    loesung: (p) => [fu7Grund(p), 'Richtig:', ...wegHtml(fu7Weg(p))],
    loesungsbild: (p) => rechenweg(fu7Weg(p), { titel: 'Richtiger Lösungsweg', kopf: 'Richtig:' }),
  }),

  task({
    id: 'fu8', karte: 'gleichung', stufe: 1, familie: 'schaetzen', src: KREATIV,
    title: 'Probe im Kopf',
    gen: () => {
      const a = ganz(3, 9), c = ganz(1, a - 1), x = ganz(2, 9), b = ganz(1, (a - c) * x - 1);
      return { a, b, c, d: (a - c) * x - b, x, o: mische(4) };
    },
    draw: (p) => waage(`${ax(p.a)} − ${p.b}`, `${ax(p.c)} + ${p.d}`),
    text: (p) => `Ohne Taschenrechner: Welche Zahl löst die Gleichung ${eq(`${ax(p.a)} − ${p.b} = ${ax(p.c)} + ${p.d}`)}? Setze ein und vergleiche beide Seiten.`,
    asks: (p) => {
      const seite = (x: number) => `links ${p.a} · ${x} − ${p.b} = ${p.a * x - p.b}, rechts ${p.c} · ${x} + ${p.d} = ${p.c * x + p.d}. Nicht gleich.`;
      const falsch: [string, string][] = [p.x + 1, p.x - 1, p.x + 2].map((v) => [`x = ${v}`, seite(v)]);
      return [wahl('Lösung', p.o, `x = ${p.x}`, falsch)];
    },
    tipps: (p) => ['Probe: Setze jede Zahl für x ein und rechne beide Seiten aus.', 'Stimmen links und rechts überein, ist die Zahl die Lösung.', `Oder lösen: ${ax(p.a - p.c)} = ${p.b + p.d}.`],
    loesung: (p) => [`Probe mit x = ${p.x}: links ${p.a} · ${p.x} − ${p.b} = ${p.a * p.x - p.b}, rechts ${p.c} · ${p.x} + ${p.d} = ${p.c * p.x + p.d}. Gleich, also stimmt x = ${p.x}.`, ...wegHtml(wegFu8(p))],
  }),
];

// ---------- Lösungswege (Zeilen in Bild-Schreibweise) ----------
type P1 = { a: number; b: number; c: number; d: number };
function wegFu1a(p: P1): Zeile[] {
  return [{ l: `${p.a} + x`, r: `${p.b}`, op: `| − ${p.a}` }, { l: 'x', r: zahl(p.b - p.a), ergebnis: true }];
}
function wegFu1b(p: P1): Zeile[] {
  return [{ l: `${p.c} − x`, r: `${p.d}`, op: '| + x' }, { l: `${p.c}`, r: `x + ${p.d}`, op: `| − ${p.d}` }, { l: 'x', r: zahl(p.c - p.d), ergebnis: true }];
}
type P2 = { a: number; b: number; c: number; e: number; f: number; g: number; h: number };
function wegFu2a(p: P2): Zeile[] {
  const x = (p.c - p.b) / (p.a - 1);
  return [
    { l: `${ax(p.a)} + (${p.b} − x)`, r: `${p.c}`, op: '| T' },
    { l: `${ax(p.a - 1)} + ${p.b}`, r: `${p.c}`, op: `| − ${p.b}` },
    { l: ax(p.a - 1), r: `${p.c - p.b}`, op: `| : ${p.a - 1}` },
    { l: 'x', r: zahl(x), ergebnis: true },
  ];
}
function wegFu2b(p: P2): Zeile[] {
  const x = (p.f - p.h) / (p.e + p.g);
  return [
    { l: ax(p.e), r: `${p.f} − (${ax(p.g)} + ${p.h})`, op: '| T' },
    { l: ax(p.e), r: `${p.f} − ${ax(p.g)} − ${p.h}`, op: '| T' },
    { l: ax(p.e), r: `${p.f - p.h} − ${ax(p.g)}`, op: `| + ${ax(p.g)}` },
    { l: ax(p.e + p.g), r: `${p.f - p.h}`, op: `| : ${p.e + p.g}` },
    { l: 'x', r: zahl(x), ergebnis: true },
  ];
}
type P3 = { a: number; b: number; c: number; d: number; e: number; f: number; g: number; h: number };
function wegFu3a(p: P3): Zeile[] {
  const k = p.d - p.b;
  return [
    { l: `${p.a} − ${ax(p.b)}`, r: `${p.c} − ${ax(p.d)}`, op: `| + ${ax(p.d)}` },
    { l: `${p.a} + ${ax(k)}`, r: `${p.c}`, op: `| − ${p.a}` },
    { l: ax(k), r: `${p.c - p.a}`, op: k === 1 ? undefined : `| : ${k}` },
    ...(k === 1 ? [] : [{ l: 'x', r: zahl((p.c - p.a) / k), ergebnis: true }]),
  ].map((z, i, arr) => (i === arr.length - 1 && k === 1 ? { ...z, ergebnis: true } : z));
}
function wegFu3b(p: P3): Zeile[] {
  const n = p.f + p.g, z = p.e - p.h;
  return [
    { l: `${p.e} − ${ax(p.f)}`, r: `${ax(p.g)} + ${p.h}`, op: `| + ${ax(p.f)}` },
    { l: `${p.e}`, r: `${ax(n)} + ${p.h}`, op: `| − ${p.h}` },
    { l: `${z}`, r: ax(n), op: `| : ${n}` },
    { l: 'x', r: xBild(z, n) + ungefaehr(z / n), ergebnis: true },
  ];
}
type P4 = { a: number; n: number; c: number; e: number; f: number; m: number; d: number };
function wegFu4a(p: P4): Zeile[] {
  return [
    { l: `[${ax(p.a)}|${p.n}]`, r: `${p.c}`, op: `| · ${p.n}` },
    { l: ax(p.a), r: `${p.c * p.n}`, op: `| : ${p.a}` },
    { l: 'x', r: xBild(p.c * p.n, p.a) + ungefaehr((p.c * p.n) / p.a), ergebnis: true },
  ];
}
function wegFu4b(p: P4): Zeile[] {
  const r = p.m * p.d + p.f;
  return [
    { l: `[${ax(p.e)} − ${p.f}|${p.m}]`, r: `${p.d}`, op: `| · ${p.m}` },
    { l: `${ax(p.e)} − ${p.f}`, r: `${p.m * p.d}`, op: `| + ${p.f}` },
    { l: ax(p.e), r: `${r}`, op: `| : ${p.e}` },
    { l: 'x', r: xBild(r, p.e) + ungefaehr(r / p.e), ergebnis: true },
  ];
}
type P5 = { a: number; b: number; c: number };
function wegFu5a(p: P5): Zeile[] {
  return [
    { l: `−${p.a}`, r: '[1|x]', op: '| · x' },
    { l: `−${p.a}x`, r: '1', op: `| : (−${p.a})` },
    { l: 'x', r: `−[1|${p.a}]${ungefaehr(-1 / p.a)}`, ergebnis: true },
  ];
}
function wegFu5b(p: P5): Zeile[] {
  const c = zahl(p.c);
  return [
    { l: c, r: `[${p.b}|x]`, op: '| · x' },
    { l: `${c}x`, r: `${p.b}`, op: `| : ${p.c < 0 ? `(${c})` : c}` },
    { l: 'x', r: zahl(p.b / p.c, 3), ergebnis: true },
  ];
}
type P6 = { a: number; b: number; n: number; c: number; p: number; q: number; k: number };
const fu6c = (p: P6) => (kgv(p.p, p.q) * p.k) / p.p + (kgv(p.p, p.q) * p.k) / p.q;
function wegFu6a(p: P6): Zeile[] {
  const s = p.a + p.b;
  return [
    { l: `[${ax(p.a)}|${p.n}]`, r: `−[${ax(p.b)}|${p.n}] + ${p.c}`, op: `| · ${p.n}` },
    { l: ax(p.a), r: `−${ax(p.b)} + ${p.c * p.n}`, op: `| + ${ax(p.b)}` },
    { l: ax(s), r: `${p.c * p.n}`, op: `| : ${s}` },
    { l: 'x', r: xBild(p.c * p.n, s) + ungefaehr((p.c * p.n) / s), ergebnis: true },
  ];
}
function wegFu6b(p: P6): Zeile[] {
  const L = kgv(p.p, p.q), u = L / p.p, v = L / p.q, c = fu6c(p);
  return [
    { l: `[x|${p.p}] + [x|${p.q}]`, r: `${c}`, op: `| · ${L}` },
    { l: `${ax(u)} + ${ax(v)}`, r: `${c * L}`, op: '| T' },
    { l: ax(u + v), r: `${c * L}`, op: `| : ${u + v}` },
    { l: 'x', r: xBild(c * L, u + v), ergebnis: true },
  ];
}
type P7 = { art: 'klammer' | 'kehrwert' | 'eineSeite'; e: number; g: number; h: number; F: number; f: number; gg2: number; hh: number; ee: number; e4: number; f4: number; m: number; d: number; o: number[] };
/** Leas Weg mit genau einem Fehler. */
function fu7Lea(p: P7): Zeile[] {
  if (p.art === 'klammer') {
    const r = p.F + p.h;
    return [
      { nr: '1', l: ax(p.e), r: `${p.F} − (${ax(p.g)} + ${p.h})`, op: '| T' },
      { nr: '2', l: ax(p.e), r: `${r} − ${ax(p.g)}`, op: `| + ${ax(p.g)}` },
      { nr: '3', l: ax(p.e + p.g), r: `${r}`, op: `| : ${p.e + p.g}` },
      { nr: '4', l: 'x', r: xBild(r, p.e + p.g) + ungefaehr(r / (p.e + p.g)) },
    ];
  }
  if (p.art === 'kehrwert') {
    const n = p.f + p.gg2, z = p.ee - p.hh;
    return [
      { nr: '1', l: `${p.ee} − ${ax(p.f)}`, r: `${ax(p.gg2)} + ${p.hh}`, op: `| + ${ax(p.f)}` },
      { nr: '2', l: `${p.ee}`, r: `${ax(n)} + ${p.hh}`, op: `| − ${p.hh}` },
      { nr: '3', l: `${z}`, r: ax(n), op: `| : ${n}` },
      { nr: '4', l: 'x', r: xBild(n, z) + ungefaehr(n / z) },
    ];
  }
  const r = p.d + p.f4;
  return [
    { nr: '1', l: `[${ax(p.e4)} − ${p.f4}|${p.m}]`, r: `${p.d}`, op: `| · ${p.m}` },
    { nr: '2', l: `${ax(p.e4)} − ${p.f4}`, r: `${p.d}`, op: `| + ${p.f4}` },
    { nr: '3', l: ax(p.e4), r: `${r}`, op: `| : ${p.e4}` },
    { nr: '4', l: 'x', r: xBild(r, p.e4) + ungefaehr(r / p.e4) },
  ];
}
const fu7FehlerZeile = (p: P7) => (p.art === 'kehrwert' ? 4 : 2);
/** Begründung für jede Zeile, die stimmt (Index = Zeile − 1). */
function fu7Warum(p: P7): string[] {
  const z1 = 'Zeile 1 ist die Aufgabe. Sie ist richtig abgeschrieben.';
  if (p.art === 'klammer')
    return [z1, '', `Zeile 3 stimmt: ${ax(p.e)} + ${ax(p.g)} = ${ax(p.e + p.g)}. Die Zahl rechts kommt aber schon falsch aus Zeile 2.`, `Zeile 4 stimmt: | : ${p.e + p.g} ist richtig. Der Fehler kommt aus einer früheren Zeile.`];
  if (p.art === 'kehrwert')
    return [z1, `Zeile 2 stimmt: | + ${ax(p.f)} gibt rechts ${ax(p.gg2)} + ${ax(p.f)} = ${ax(p.f + p.gg2)}.`, `Zeile 3 stimmt: | − ${p.hh} gibt links ${p.ee} − ${p.hh} = ${p.ee - p.hh}.`, ''];
  return [z1, '', `Zeile 3 stimmt: | + ${p.f4} ist richtig gerechnet. Die Zahl rechts kommt aber schon falsch aus Zeile 2.`, `Zeile 4 stimmt: | : ${p.e4} ist richtig. Der Fehler kommt aus einer früheren Zeile.`];
}
function fu7LeaX(p: P7): number {
  if (p.art === 'klammer') return (p.F + p.h) / (p.e + p.g);
  if (p.art === 'kehrwert') return (p.f + p.gg2) / (p.ee - p.hh);
  return (p.d + p.f4) / p.e4;
}
function fu7Richtig(p: P7): number {
  if (p.art === 'klammer') return (p.F - p.h) / (p.e + p.g);
  if (p.art === 'kehrwert') return (p.ee - p.hh) / (p.f + p.gg2);
  return (p.m * p.d + p.f4) / p.e4;
}
function fu7Grund(p: P7): string {
  if (p.art === 'klammer') return `Fehler in Zeile 2: Minus vor der Klammer dreht beide Vorzeichen. −(${ax(p.g)} + ${p.h}) = −${ax(p.g)} − ${p.h}. Lea hat + ${p.h} gerechnet.`;
  if (p.art === 'kehrwert') return `Fehler in Zeile 4: Aus ${p.ee - p.hh} = ${ax(p.f + p.gg2)} folgt x = ${p.ee - p.hh} : ${p.f + p.gg2}. Lea hat den Kehrwert genommen.`;
  return `Fehler in Zeile 2: Mit | · ${p.m} muss Lea beide Seiten multiplizieren. Rechts steht dann ${p.d} · ${p.m} = ${p.d * p.m}, nicht ${p.d}.`;
}
function fu7Weg(p: P7): Zeile[] {
  if (p.art === 'klammer') return wegFu2b({ a: 2, b: 1, c: 2, e: p.e, f: p.F, g: p.g, h: p.h });
  if (p.art === 'kehrwert') return wegFu3b({ a: 0, b: 1, c: 0, d: 2, e: p.ee, f: p.f, g: p.gg2, h: p.hh });
  return wegFu4b({ a: 2, n: 3, c: 1, e: p.e4, f: p.f4, m: p.m, d: p.d });
}
type P8 = { a: number; b: number; c: number; d: number; x: number };
function wegFu8(p: P8): Zeile[] {
  const k = p.a - p.c;
  return [
    { l: `${ax(p.a)} − ${p.b}`, r: `${ax(p.c)} + ${p.d}`, op: `| − ${ax(p.c)}` },
    { l: `${ax(k)} − ${p.b}`, r: `${p.d}`, op: `| + ${p.b}` },
    { l: ax(k), r: `${p.d + p.b}`, op: k === 1 ? undefined : `| : ${k}` },
    ...(k === 1 ? [] : [{ l: 'x', r: zahl(p.x) }]),
  ].map((z, i, arr) => (i === arr.length - 1 ? { ...z, ergebnis: true } : z));
}

/** Für den Test: Lösungswege und Leas Weg (jede Zeile muss mit dem Resultat stimmen). */
export const _test = { wegFu1a, wegFu1b, wegFu2a, wegFu2b, wegFu3a, wegFu3b, wegFu4a, wegFu4b, wegFu5a, wegFu5b, wegFu6a, wegFu6b, wegFu8, fu7Lea, fu7FehlerZeile, fu7Richtig, fu7Weg };
