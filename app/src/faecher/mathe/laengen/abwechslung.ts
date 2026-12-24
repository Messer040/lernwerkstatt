// Abwechslung Runde 2 (22.12.2026): Text mit eigener Skizze, Koordinatentabelle, Zuschnittliste, Ausgleichswert aus dem Tabellenbuch.
// Basis: Rechenbuch Metall S. 44–47, Tabellenbuch Metall S. 20–21 und S. 387 (Ausgleichswerte v für 90°, Seitenbild geprüft).
import { task, type Task } from '../../../core/types';
import { l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { sauber } from '../../maschinen/hilfe';
import * as B from './bilder';
import * as A from './bilder-abwechslung';
import { OHNE, PI, SKIZZE, Z, bis, mm, tab, u } from './abw-hilfe';

// ---------- lg30: Stahlband um drei Rohre, nur Text ----------
type P30 = { D: number; ue: number };
const LG30: Task = task<P30>({
  id: 'lg30', karte: 'kreis', stufe: 3, familie: 'kette', knobel: true, title: 'Stahlband um drei Rohre', src: 'Kreativ · Skizze aus dem Text',
  gen: erst<P30>({ D: 60, ue: 50 }, () => ({ D: pick([40, 50, 70, 80, 90, 100, 120]), ue: pick([30, 40, 60, 70, 80]) })),
  text: (p) => `Drei gleiche Rohre mit dem Aussendurchmesser ${l(`D = ${p.D} mm`)} werden für den Transport gebündelt. Sie liegen dicht aneinander: zwei unten, eines oben in der Mitte. Ein dünnes Stahlband liegt straff aussen herum. Am Verschluss überlappen sich die Bandenden um ${l(`${p.ue} mm`)}. Die Banddicke zählt nicht. ${SKIZZE} Schau von vorne auf die Rohrenden. a) Wie lang ist ein gerades Stück des Bandes zwischen zwei Rohren? b) Wie lang sind alle Bögen zusammen, an denen das Band am Rohr anliegt? c) Auf welche Länge L schneidest du das Band ab?`,
  asks: (p) => [
    { k: 'a) gerades Stück', unit: 'mm', v: p.D, exakt: true, d: 0 },
    { k: 'b) alle Bögen', unit: 'mm', v: PI * p.D, d: 1, tol: 0.005 },
    { k: 'c) L', unit: 'mm', v: 3 * p.D + PI * p.D + p.ue, d: 1, tol: 0.005 },
  ],
  fehler: (p) => [
    { ask: 0, v: p.D / 2, msg: 'Das ist nur ein Radius. Von Mitte zu Mitte sind es zwei Radien.' },
    { ask: 0, v: 2 * p.D, msg: 'Das gerade Stück geht nur von Berührpunkt zu Berührpunkt. Es ist so lang wie der Abstand der Mitten.' },
    { ask: 1, v: 3 * PI * p.D, msg: 'Das Band geht nicht um jedes Rohr ganz herum. An jedem Rohr liegt es nur auf 120° an.' },
    { ask: 1, v: (PI * p.D) / 3, msg: 'Das ist der Bogen an einem Rohr. Es sind drei Rohre.' },
    { ask: 2, v: 3 * p.D + PI * p.D, msg: 'Die Überlappung am Verschluss fehlt.' },
    { ask: 2, v: PI * p.D + p.ue, msg: 'Die drei geraden Stücke fehlen.' },
  ],
  tipps: () => [
    'Zeichne drei Kreise, die sich berühren. Verbinde die Mitten: Es gibt ein gleichseitiges Dreieck. Zeichne dann das Band aussen herum.',
    'Das gerade Stück ist parallel zur Verbindung der Mitten und gleich lang. Das Band dreht sich einmal ganz herum, also um 360°. Diese 360° teilen sich die drei Rohre.',
    'L = 3 gerade Stücke + drei Bögen zu 120° (zusammen ein ganzer Umfang) + Überlappung.',
  ],
  loesung: (p) => [
    OHNE('L = 3 · D + π · D + l_ü'),
    `a) Das gerade Stück ist so lang wie der Abstand der Mitten: ${l('D : 2 + D : 2 = D')} = <b>${p.D} mm</b>`,
    `b) An jedem Rohr liegt das Band auf 360° : 3 = 120° an. Drei Bögen zu 120° sind ein ganzer Kreis.`,
    Z('', `l_B = 3 · [π · D · 120°|360°] = π · D = π · ${p.D} mm`, mm(PI * p.D, 1)),
    Z('c)', `L = 3 · ${p.D} mm + ${mm(PI * p.D, 1)} + ${p.ue} mm`, mm(3 * p.D + PI * p.D + p.ue, 1)),
    'Merke: Bei vier Rohren im Quadrat sind es 4 gerade Stücke, die Bögen bleiben zusammen ein ganzer Umfang.',
  ],
  loesungsbild: () => A.rohrbund('D'),
});

// ---------- lg31: Positionsliste prüfen, Tabelle ----------
type P31 = { a: number; b: number; p: number; n: number; k: number; f: number };
const x31 = (p: P31, i: number) => p.a + (i - 1) * p.p;
const LG31: Task = task<P31>({
  id: 'lg31', karte: 'teilung', stufe: 2, familie: 'fehler', title: 'Bohrliste: Ein Loch sitzt falsch', src: 'Kreativ · Fehler finden in der Tabelle',
  gen: erst<P31>({ a: 30, b: 25, p: 45, n: 7, k: 5, f: 10 }, () => {
    const n = pick([6, 7, 8]), a = pick([20, 25, 30, 35, 40]);
    return { a, b: pick([15, 25, 30, 45].filter((x) => x !== a)), p: pick([35, 45, 55, 65, 70, 85]), n, k: pick(Array.from({ length: n - 2 }, (_, i) => i + 2)), f: pick([-10, 10, 5, -5]) };
  }),
  text: (p) => `Ein Flachstahl ist ${l(`l = ${p.a + p.b + (p.n - 1) * p.p} mm`)} lang. Er bekommt <b>${p.n} Löcher</b> mit gleicher Teilung. Der Randabstand links ist ${l(`a = ${p.a} mm`)}, rechts ${l(`b = ${p.b} mm`)}. Alle Masse x gelten von der linken Kante bis zur Lochmitte. In der Bohrliste ist genau <b>ein</b> Wert falsch. Das erste und das letzte Loch stimmen.${tab(['Loch', 'x in mm'], Array.from({ length: p.n }, (_, i) => [String(i + 1), String(x31(p, i + 1) + (i + 1 === p.k ? p.f : 0))]))}a) Wie gross ist die Teilung p? b) Bei welchem Loch steht der falsche Wert? c) Welcher Wert x gehört dorthin?`,
  asks: (p) => [
    { k: 'a) p', unit: 'mm', v: p.p, exakt: true, d: 0 },
    { k: 'b) Loch Nummer', unit: '', v: p.k, exakt: true, d: 0 },
    { k: 'c) x richtig', unit: 'mm', v: x31(p, p.k), exakt: true, d: 0 },
  ],
  fehler: (p) => {
    const L = p.a + p.b + (p.n - 1) * p.p;
    return [
      { ask: 0, v: (L - p.a - p.b) / p.n, msg: `${p.n} Löcher haben nur ${p.n - 1} Abstände. Teile durch n − 1.` },
      { ask: 0, v: L / (p.n - 1), msg: 'Zuerst beide Randabstände abziehen.' },
      { ask: 2, v: p.a + p.k * p.p, msg: `Bis zum Loch ${p.k} sind es nur ${p.k - 1} Teilungen.` },
      { ask: 2, v: (p.k - 1) * p.p, msg: 'Der Randabstand a fehlt. Gemessen wird von der Kante aus.' },
    ];
  },
  tipps: (p) => [
    'Rechne zuerst die Teilung aus l, a, b und n. Dann prüfst du die Liste.',
    'p = (l − (a + b)) : (n − 1). Vergleiche danach die Schritte von Loch zu Loch.',
    `Ein falscher Wert stört zwei Schritte: einmal zu gross, einmal zu klein. x = a + (Nummer − 1) · p, zum Beispiel für Loch ${p.k}: ${p.k - 1} Teilungen.`,
  ],
  loesung: (p) => {
    const L = p.a + p.b + (p.n - 1) * p.p, w = x31(p, p.k) + p.f;
    return [
      OHNE('p = [l − (a + b)|n − 1]', 'x = a + (k − 1) · p'),
      Z('a)', `p = [${L} mm − (${p.a} + ${p.b}) mm|${p.n} − 1]`, mm(p.p)),
      `b) Schritte in der Liste: Vor Loch ${p.k} sind es ${p.p + p.f} mm, danach ${p.p - p.f} mm. Sonst sind es immer ${p.p} mm. Falsch ist <b>Loch ${p.k}</b> (${w} mm).`,
      Z('c)', `x = ${p.a} mm + (${p.k} − 1) · ${p.p} mm`, mm(x31(p, p.k))),
      'Masse von einer gemeinsamen Kante aus sind praktisch: Ein Fehler betrifft nur ein Loch. Reisst man von Loch zu Loch an, verschiebt sich auch der Rest.',
    ];
  },
  loesungsbild: (p) => B.leiste({ l: p.a + p.b + (p.n - 1) * p.p, a: p.a, p: p.p, n: p.n, ta: `${p.a}`, tb: `${p.b}`, bis: { k: p.k, t: `x = ${x31(p, p.k)}` }, tl: `l = ${p.a + p.b + (p.n - 1) * p.p}` }),
});

// ---------- lg32: U-Halter, Ausgleichswert aus dem Tabellenbuch, nur Text ----------
/** [Biegeradius r, Blechdicke s, Ausgleichswert v], Tabellenbuch Metall S. 387, Biegewinkel 90°. */
export const V387: [number, number, number][] = [[6, 2, 5.2], [2.5, 1.5, 3.2], [4, 1.5, 3.7], [4, 2, 4.5], [4, 3, 6.0], [6, 1.5, 4.5], [6, 3, 6.7], [6, 4, 8.3], [10, 3, 8.1], [10, 4, 9.6]];
type P32 = { i: number; l1: number; l2: number; l3: number; T: number };
/** Gerechnet, noch nicht gerundet (auf 0,1 mm glatt, gegen Rechenrauschen). */
const roh32 = (p: P32) => Math.round((p.l1 + p.l2 + p.l3 - 2 * V387[p.i][2]) * 10) / 10;
/** Gestreckte Länge auf volle mm aufgerundet, wie im Tabellenbuch S. 386, Fussnote 2. */
const L32 = (p: P32) => Math.ceil(roh32(p));
const LG32: Task = task<P32>({
  id: 'lg32', karte: 'gestreckt', stufe: 3, familie: 'kette', title: 'U-Halter: Ausgleichswert selber holen', src: 'nach Tabellenbuch Metall, S. 387',
  gen: erst<P32>({ i: 0, l1: 40, l2: 70, l3: 55, T: 1000 }, () => bis(() => ({ i: pick([...V387.keys()]), l1: pick([35, 40, 45, 50, 60]), l2: pick([60, 70, 80, 90, 120]), l3: pick([40, 50, 55, 65, 75]), T: pick([1000, 1250, 1500, 2000]) }), (p) => { const z = p.T / L32(p); return p.l1 !== p.l3 && z % 1 > 0.05 && z % 1 < 0.95; })),
  text: (p) => { const [r, s] = V387[p.i]; return `Ein Kabelhalter wird aus einem Blechstreifen gebogen. Die Form ist ein U mit zwei Biegungen von je 90°. Das Blech ist ${l(`s = ${fmt(s)} mm`)} dick, der innere Biegeradius ist ${l(`r = ${fmt(r)} mm`)}. Aussen gemessen ist der linke Schenkel ${l(`l_1 = ${p.l1} mm`)} hoch, der Boden ${l(`l_2 = ${p.l2} mm`)} breit und der rechte Schenkel ${l(`l_3 = ${p.l3} mm`)} hoch. ${SKIZZE} Schreib die Aussenmasse hinein. a) Hol den Ausgleichswert v pro Biegestelle aus dem Tabellenbuch (Stichwort: Ausgleichswerte für Biegewinkel 90°). b) Wie lang ist der Zuschnitt L? Runde wie im Tabellenbuch auf volle mm auf. c) Wie viele Halter gibt ein ${p.T} mm langer Blechstreifen? Er wird mit der Tafelschere geschnitten, also ohne Schnittverlust.`; },
  asks: (p) => [
    { k: 'a) v', unit: 'mm', v: V387[p.i][2], exakt: true, d: 1 },
    { k: 'b) L', unit: 'mm', v: L32(p), exakt: true, d: 0, tol: 0.0003 },
    { k: 'c) Anzahl', unit: 'Stück', v: Math.floor(p.T / L32(p)), exakt: true, d: 0 },
  ],
  fehler: (p) => {
    const [r, s, v] = V387[p.i], S = p.l1 + p.l2 + p.l3, z = p.T / L32(p);
    const um = V387.find(([a, b]) => a === s && b === r)?.[2];
    return [
      ...(um ? [{ ask: 0, v: um, msg: 'Radius und Blechdicke vertauscht. Der Radius steht links, die Dicke oben.' }] : []),
      { ask: 0, v: 2 * v, msg: 'Das gilt für beide Biegungen zusammen. Gefragt ist v pro Biegestelle.' },
      { ask: 1, v: roh32(p), msg: 'Richtig gerechnet. Jetzt noch auf volle mm aufrunden.' },
      { ask: 1, v: Math.floor(roh32(p)), msg: 'Aufrunden, nicht abrunden. Sonst wird ein Schenkel zu kurz.' },
      { ask: 1, v: S - v, msg: 'Das Teil hat zwei Biegestellen. v zweimal abziehen.' },
      { ask: 1, v: S, msg: 'Die Aussenmasse allein sind zu lang. Pro Biegung kommt v weg.' },
      { ask: 1, v: S + 2 * v, msg: 'v wird abgezogen. Aussen gemessen ist die Ecke doppelt drin.' },
      { ask: 2, v: Math.ceil(z), msg: 'Abrunden. Das letzte Stück wäre zu kurz.' },
    ];
  },
  tipps: () => [
    'Zeichne das U im Schnitt mit Radius innen. Die Aussenmasse gehen bis zur äussersten Kante.',
    'In der Tabelle: links den Biegeradius r suchen, oben die Blechdicke s. Der Wert im Kreuzungspunkt ist v.',
    'L = l_1 + l_2 + l_3 − n · v mit n = 2 Biegestellen, auf volle mm aufrunden. Dann Streifenlänge durch L teilen und abrunden.',
  ],
  loesung: (p) => {
    const [r, s, v] = V387[p.i], L = L32(p);
    return [
      OHNE('L = l_1 + l_2 + l_3 − n · v'),
      `a) Zeile r = ${fmt(r)} mm, Spalte s = ${fmt(s)} mm: ${l(`v = ${fmt(v, 1)} mm`)}`,
      Z('b)', `L = ${p.l1} mm + ${p.l2} mm + ${p.l3} mm − 2 · ${mm(v, 1)}${roh32(p) === L ? '' : ` = ${mm(roh32(p), 1)}, aufgerundet`}`, `${L} mm`),
      Z('c)', `[${p.T} mm|${L} mm] = ${fmt(p.T / L, 2)}, abgerundet`, `${Math.floor(p.T / L)} Stück`),
      `Hier ist r : s = ${fmt(r / s, 1)}, also kleiner als 5. Bei so engen Biegungen nimmt man v aus der Tabelle statt der Mittellinie.`,
    ];
  },
  loesungsbild: (p) => { const [r, s] = V387[p.i]; return A.uHalter({ l1: p.l1, l2: p.l2, l3: p.l3, r, s }); },
});

// ---------- lg33: Zuschnittliste, Tabelle ----------
/** Jede Stange bekommt dieselben Stücke: [Name, Länge, Anzahl pro Stange]. n = Anzahl Stangen. */
export const PLAN33: { wo: string; n: number; t: [string, number, number][] }[] = [
  { wo: 'Maschinentisch', n: 2, t: [['Längsträger', 1450, 2], ['Fuss', 820, 2], ['Querträger', 600, 2]] },
  { wo: 'Lagerregal', n: 2, t: [['Pfosten', 1200, 2], ['Träger', 950, 2], ['Strebe', 700, 2]] },
  { wo: 'Treppengeländer', n: 3, t: [['Handlaufstück', 1400, 2], ['Pfosten', 900, 2], ['Strebe', 750, 1]] },
  { wo: 'Schutzgitter', n: 2, t: [['Holm', 2200, 1], ['Rahmenstück', 1600, 1], ['Querstab', 980, 2]] },
  { wo: 'Rollenbahn', n: 3, t: [['Längsträger', 2400, 1], ['Fuss', 1050, 2], ['Querträger', 640, 2]] },
];
type P33 = { i: number; s: number };
export const r33 = (p: P33) => {
  const q = PLAN33[p.i], teile = q.t.reduce((a, t) => a + t[2] * q.n, 0), netto = q.t.reduce((a, t) => a + t[1] * t[2] * q.n, 0), brutto = netto + teile * p.s;
  return { q, teile, netto, brutto, st: Math.ceil(brutto / 6000), rest: q.n * 6000 - netto };
};
const LG33: Task = task<P33>({
  id: 'lg33', karte: 'trennen', stufe: 3, familie: 'kette', title: 'Zuschnittliste: Wie viele Stangen bestellen?', src: 'Kreativ · Zuschnittliste',
  gen: erst<P33>({ i: 0, s: 3 }, () => ({ i: pick([...PLAN33.keys()]), s: pick([2, 2.5, 3]) })),
  text: (p) => { const { q } = r33(p); return `Für das Projekt «${q.wo}» wird alles aus dem gleichen Vierkantrohr gesägt. Das Rohr kommt in Stangen zu 6 m. Die Säge schneidet ${l(`s = ${fmt(p.s)} mm`)} breit. Rechne für jedes Teil einen Schnitt.${tab(['Teil', 'Anzahl', 'Länge in mm'], q.t.map(([n, L, z]) => [n, String(z * q.n), String(L)]))}a) Wie viele Schnitte sind es? b) Wie viel Rohr brauchst du, mit allen Schnitten zusammen (in m)? c) Wie viele Stangen bestellst du? <b>Zeichne den Schnittplan einer Stange.</b> d) Wie viel Prozent der bestellten Rohrlänge sind Verlust (Späne und Reststücke)?`; },
  asks: (p) => { const r = r33(p); return [
    { k: 'a) Schnitte', unit: '', v: r.teile, exakt: true, d: 0 },
    { k: 'b) Rohrlänge', unit: 'm', v: r.brutto / 1000, d: 3, tol: 0.002 },
    { k: 'c) Stangen', unit: 'Stück', v: r.q.n, exakt: true, d: 0 },
    { k: 'd) Verlust', unit: '%', v: (r.rest / (r.q.n * 6000)) * 100, d: 1, tol: 0.02 },
  ]; },
  fehler: (p) => { const r = r33(p); return [
    { ask: 0, v: r.q.t.length, msg: 'Das sind nur die Zeilen der Liste. Zähle alle Stücke: Spalte «Anzahl».' },
    { ask: 1, v: r.q.t.reduce((a, t) => a + t[1], 0) / 1000, msg: 'Jede Länge zuerst mit der Anzahl multiplizieren.' },
    { ask: 1, v: r.netto / 1000, msg: 'Die Sägeschnitte fehlen noch.' },
    { ask: 1, v: (r.netto + r.q.t.length * p.s) / 1000, msg: 'Pro Stück ein Schnitt, nicht pro Zeile.' },
    { ask: 2, v: r.q.n - 1, msg: 'Aufrunden. Sonst fehlen am Schluss Teile.' },
    { ask: 3, v: (r.rest / r.netto) * 100, msg: 'Grundwert sind die bestellten Stangen (100 %), nicht die Teile.' },
  ]; },
  tipps: () => [
    'Rechne Zeile für Zeile: Anzahl · Länge. Zähle dann alles zusammen.',
    'Dazu kommt die Anzahl Schnitte mal Schnittbreite. Die Stangenzahl immer aufrunden und mit dem Schnittplan prüfen, ob die Stücke wirklich passen.',
    'Verlust = bestellte Länge − Länge aller Teile. In Prozent: durch die bestellte Länge teilen, mal 100.',
  ],
  loesung: (p) => { const r = r33(p), best = r.q.n * 6000, einz = r.q.t.reduce((a, t) => a + t[2], 0), je = r.netto / r.q.n + einz * p.s; return [
    OHNE('L = Σ(z · l) + n · s', 'V = [L_best − Σ(z · l)|L_best] · 100 %'),
    `a) ${r.q.t.map((t) => t[2] * r.q.n).join(' + ')} = <b>${r.teile} Schnitte</b>`,
    `b) Teile: ${r.q.t.map((t) => `${t[2] * r.q.n} · ${t[1]}`).join(' + ')} = ${fmt(r.netto, 0)} mm. ${Z('Mit Schnitten:', `L = ${fmt(r.netto, 0)} mm + ${r.teile} · ${mm(p.s)} = ${fmt(r.brutto, 1)} mm`, u(r.brutto / 1000, 'm', 3))}`,
    Z('c)', `[${u(r.brutto / 1000, 'm', 3)}|6 m] = ${fmt(r.brutto / 6000, 2)}, aufgerundet`, `${r.q.n} Stangen`),
    `Schnittplan: Jede Stange bekommt ${r.q.t.map((t) => `${t[2]} × ${t[1]}`).join(', ')}. Mit ${einz} Schnitten sind das ${fmt(je, 1)} mm. Das passt in 6000 mm.`,
    Z('d)', `V = [${best} mm − ${fmt(r.netto, 0)} mm|${best} mm] · 100 %`, u((r.rest / best) * 100, '%', 1)),
  ]; },
  loesungsbild: (p) => { const { q } = r33(p); return A.schnittplan({ stange: 6000, n: q.n, teile: q.t.flatMap((t) => Array(t[2]).fill(t[1]) as number[]) }); },
});

// ---------- lg34: Kabeltrommel, nur Text ----------
type P34 = { d: number; b: number; k: number };
const r34 = (p: P34) => { const w = Math.floor(p.b / p.k), m1 = p.d + p.k, m2 = p.d + 3 * p.k; return { w, m1, m2, l1: (PI * m1 * w) / 1000, l2: (PI * m2 * w) / 1000 }; };
const LG34: Task = task<P34>({
  id: 'lg34', karte: 'gestreckt', stufe: 3, familie: 'umgekehrt', title: 'Wie viel Kabel fasst die Trommel?', src: 'Kreativ · Skizze aus dem Text',
  gen: erst<P34>({ d: 300, b: 400, k: 16 }, () => ({ d: pick([200, 250, 320, 400, 500]), b: pick([240, 300, 360, 480]), k: pick([10, 12, 15, 20]) })),
  text: (p) => `Ein Kabel ist ${l(`${p.k} mm`)} dick. Es wird sauber auf eine Trommel gewickelt, Windung an Windung. Der Kern der Trommel hat aussen ${l(`⌀ ${p.d} mm`)} und ist zwischen den Seitenscheiben ${l(`b = ${p.b} mm`)} breit. Die zweite Lage liegt genau über der ersten. Jede Windung zählt als ganzer Kreis in der Kabelmitte. ${SKIZZE} Zeichne den Kern und zwei Lagen Kabel im Schnitt. a) Wie viele Windungen haben in einer Lage Platz? b) Welchen mittleren Durchmesser d_m1 hat die erste Lage? c) Wie viel Kabel liegt in der ersten Lage (in m)? d) Wie viel Kabel ist es mit beiden Lagen zusammen (in m)?`,
  asks: (p) => { const r = r34(p); return [
    { k: 'a) Windungen', unit: '', v: r.w, exakt: true, d: 0 },
    { k: 'b) d_m1', unit: 'mm', v: r.m1, exakt: true, d: 0 },
    { k: 'c) erste Lage', unit: 'm', v: r.l1, d: 2, tol: 0.006 },
    { k: 'd) beide Lagen', unit: 'm', v: r.l1 + r.l2, d: 2, tol: 0.006 },
  ]; },
  fehler: (p) => { const r = r34(p); return [
    { ask: 1, v: p.d, msg: 'Das ist der Kern. Die Kabelmitte liegt auf beiden Seiten eine halbe Kabeldicke weiter aussen.' },
    { ask: 1, v: p.d + p.k / 2, msg: 'Eine halbe Kabeldicke kommt auf beiden Seiten dazu, zusammen eine ganze.' },
    { ask: 1, v: p.d + 2 * p.k, msg: 'Das ist der Durchmesser ganz aussen. Gefragt ist die Kabelmitte.' },
    { ask: 2, v: (PI * p.d * r.w) / 1000, msg: 'Mit d_m1 rechnen, nicht mit dem Kern.' },
    { ask: 2, v: (PI * r.m1) / 1000, msg: 'Das ist nur eine Windung.' },
    { ask: 3, v: 2 * r.l1, msg: 'Die zweite Lage liegt weiter aussen. Ihre Windungen sind länger: d_m2 = d_m1 + 2 · Kabeldicke.' },
    { ask: 3, v: r.l2, msg: 'Das ist nur die zweite Lage. Die erste dazuzählen.' },
  ]; },
  tipps: () => [
    'Zeichne den Kern als Rechteck. Setze oben und unten kleine Kreise für das Kabel darauf, zwei Reihen übereinander.',
    'Windungen pro Lage = Breite : Kabeldicke, abgerundet. d_m misst man von Kabelmitte oben bis Kabelmitte unten.',
    'd_m1 = d + k und d_m2 = d + 3 · k (k = Kabeldicke). Länge einer Lage = π · d_m · Windungen.',
  ],
  loesung: (p) => { const r = r34(p); return [
    OHNE('w = [b|k]', 'd_m1 = d + k', 'l_1 = π · d_m1 · w'),
    Z('a)', `w = [${p.b} mm|${p.k} mm]${p.b % p.k ? ` = ${fmt(p.b / p.k, 2)}, abgerundet` : ''}`, `${r.w} Windungen`),
    Z('b)', `d_m1 = ${p.d} mm + 2 · ${fmt(p.k / 2, 1)} mm`, `${r.m1} mm`),
    Z('c)', `l_1 = π · ${fmt(r.m1 / 1000, 3)} m · ${r.w}`, u(r.l1, 'm')),
    Z('d) Zweite Lage:', `d_m2 = ${r.m1} mm + 2 · ${p.k} mm`, `${r.m2} mm`),
    Z('', `l_2 = π · ${fmt(r.m2 / 1000, 3)} m · ${r.w}`, u(r.l2, 'm')),
    Z('Zusammen:', `L = ${u(r.l1, 'm')} + ${u(r.l2, 'm')}`, u(r.l1 + r.l2, 'm')),
  ]; },
  loesungsbild: (p) => A.trommel(p),
});

export const ABWECHSLUNG: Task[] = sauber([LG30, LG31, LG32, LG33, LG34]);
