// Aufgaben zum Kapitel Längen und Teilung (Paket P17, 10.12.2026).
// Quellen: Rechenbuch Metall S. 44–47 (dazu S. 243 und 275), Tabellenbuch Metall S. 20–21. Eigene Worte, eigene Werte.
import { task, type Fehler, type NumAsk, type Task } from '../../../core/types';
import { eq, l } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, W } from '../../maschinen/hilfe';
import { alsHtml } from '../formelsatz';
import { gg } from '../qn';
import * as B from './bilder';

const RB = (s: string) => `nach Rechenbuch Metall, S. ${s}`;
const TB = (s: string) => `nach Tabellenbuch Metall, S. ${s}`;
const K = (s: string) => `Kreativ · ${s}`;
const PI = Math.PI, RAD = PI / 180;
/** Wert mit Einheit mm, geschütztes Leerzeichen. */
const mm = (v: number, d = 2) => `${fmt(v, d)} mm`;
/** Rechenzeile: Bruch-Schreibweise links, Resultat fett. */
const Z = (gl: string, erg: string, vor = '') => `${vor ? vor + ' ' : ''}${eq(alsHtml(gl))} = <b>${erg}</b>`;
const num = (k: string, v: number, o: Partial<NumAsk> = {}): NumAsk => ({ k, unit: 'mm', v, tol: 0.004, ...o });
const stk = (k: string, v: number, unit = 'Stück'): NumAsk => ({ k, unit, v, tol: 0.001, d: 0 });
/** Zufall so lange, bis die Bedingung stimmt. */
function bis<P>(g: () => P, ok: (p: P) => boolean): P {
  for (let i = 0; i < 2000; i++) { const p = g(); if (ok(p)) return p; }
  throw new Error('keine passenden Werte');
}
/** Nur Fehlwerte, die klar neben der Lösung und klar neben anderen Fehlwerten liegen. */
const rein = (ts: Task[]): Task[] => ts.map((t) => (t.fehler ? {
  ...t,
  fehler: (p) => {
    const asks = t.asks(p), out: Fehler[] = [];
    for (const e of t.fehler!(p)) {
      const a = asks[e.ask];
      if (!a || !('v' in a) || !(e.v > 0)) continue;
      const tol = 2.2 * (a.tol ?? 0.015);
      if (Math.abs(e.v - a.v) <= tol * Math.abs(a.v) || out.some((o) => o.ask === e.ask && Math.abs(o.v - e.v) <= tol * e.v)) continue;
      out.push(e);
    }
    return out;
  },
} : t));

// ---------- Werte aus Rechenbuch Metall S. 243, Tabelle 1: Ausgleichswert v in mm für 90° ----------
const V90: [number, number, number][] = [[2.5, 1, 2.4], [2.5, 1.5, 3.2], [2.5, 2, 4], [2.5, 2.5, 4.8], [4, 1, 3], [4, 1.5, 3.7], [4, 2, 4.5], [4, 2.5, 5.2], [4, 3, 6], [6, 1.5, 4.5], [6, 2, 5.2], [6, 2.5, 5.9], [6, 3, 6.7], [6, 4, 8.3]];
const ZOLL: [string, number, number][] = [['5/16', 5 / 16, 8], ['1/2', 1 / 2, 13], ['9/16', 9 / 16, 15], ['5/8', 5 / 8, 16], ['13/16', 13 / 16, 21], ['7/8', 7 / 8, 23], ['15/16', 15 / 16, 24]];

const LISTE: Task[] = [
  // ---------- Längen und Einheiten ----------
  task({
    id: 'lg1', karte: 'einheiten', stufe: 1, familie: 'rechnen', title: 'Vier Stücke, vier Einheiten', src: RB('47 (zusammengesetzte Länge)'),
    gen: () => ({ m: rng(0.35, 1.2, 0.05), cm: rng(18, 64, 0.5), mm: rng(125, 480, 1), z: pick([6, 8, 10, 12]) }),
    draw: (p) => B.stuecke([p.m * 1000, p.cm * 10, p.mm, p.z * 25.4], { l: 'L = ?' }),
    text: (p) => `Vier Profilstücke werden stumpf aneinandergeschweisst. Auf den Zetteln steht: ${l(`l_1 = ${fmt(p.m, 2)} m`)}, ${l(`l_2 = ${fmt(p.cm, 1)} cm`)}, ${l(`l_3 = ${p.mm} mm`)} und ${l(`l_4 = ${p.z} inch`)} (Zoll). Wie lang ist das Ganze? Der Schweissspalt zählt hier nicht.`,
    asks: (p) => { const L = p.m * 1000 + p.cm * 10 + p.mm + p.z * 25.4; return [num('a) l_4', p.z * 25.4, { d: 1 }), num('b) L', L, { d: 1, tol: 0.002 }), num('c) L in m', L / 1000, { unit: 'm', d: 3, tol: 0.002 })]; },
    fehler: (p) => [
      { ask: 0, v: p.z * 10, msg: 'Ein inch ist 25,4 mm und nicht 10 mm.' },
      { ask: 0, v: p.z / 25.4, msg: 'Von inch zu mm wird die Zahl grösser: mal 25,4.' },
      { ask: 1, v: p.m * 1000 + p.cm + p.mm + p.z * 25.4, msg: 'l_2 steht in cm. 1 cm = 10 mm.' },
      { ask: 1, v: p.m * 1000 + p.cm * 10 + p.mm + p.z, msg: 'l_4 steht in inch. Zuerst mal 25,4 rechnen.' },
      { ask: 1, v: p.m * 100 + p.cm * 10 + p.mm + p.z * 25.4, msg: '1 m = 1000 mm, nicht 100 mm.' },
    ],
    tipps: () => ['Addieren darf man nur gleiche Einheiten. Rechne zuerst alles in mm um.', '1 m = 1000 mm, 1 cm = 10 mm, 1 inch = 25,4 mm.', 'Dann alle vier Teillängen zusammenzählen. Für c) durch 1000 teilen.'],
    loesung: (p) => {
      const L = p.m * 1000 + p.cm * 10 + p.mm + p.z * 25.4;
      return [
        `${l('l_1')} = ${fmt(p.m, 2)} m = ${mm(p.m * 1000)} · ${l('l_2')} = ${fmt(p.cm, 1)} cm = ${mm(p.cm * 10)} · ${l('l_3')} = ${mm(p.mm)}`,
        Z(`l_4 = ${p.z} inch · 25,4 mm/inch`, mm(p.z * 25.4), 'a)'),
        Z(`L = l_1 + l_2 + l_3 + l_4 = ${mm(p.m * 1000)} + ${mm(p.cm * 10)} + ${mm(p.mm)} + ${mm(p.z * 25.4)}`, mm(L, 1), 'b)'),
        Z(`L = ${mm(L, 1)} : 1000 mm/m`, `${fmt(L / 1000, 3)} m`, 'c)'),
      ];
    },
  }),
  task({
    id: 'lg2', karte: 'einheiten', stufe: 2, familie: 'waswaere', title: 'Passt der metrische Schlüssel?', src: K('Was wäre wenn'),
    gen: () => ({ z: pick(ZOLL) }),
    draw: (p) => B.schluessel(p.z[1] * 25.4, p.z[2], `${p.z[0]} inch`),
    text: (p) => `An einer amerikanischen Maschine sitzt eine Schraube mit der Schlüsselweite ${l(`${p.z[0]} inch`)}. Im Werkzeugwagen liegen nur metrische Gabelschlüssel. Du nimmst den mit ${l(`${p.z[2]} mm`)}. a) Wie breit ist der Sechskant in mm? b) Wie viel Spiel bleibt im Maul?`,
    asks: (p) => [num('a) Schlüsselweite', p.z[1] * 25.4, { d: 3, tol: 0.002 }), num('b) Spiel', p.z[2] - p.z[1] * 25.4, { d: 3, tol: 0.04 })],
    fehler: (p) => { const [a, b] = p.z[0].split('/').map(Number); return [
      { ask: 0, v: (b / a) * 25.4, msg: 'Der Bruch steht auf dem Kopf. Oben durch unten teilen.' },
      { ask: 0, v: p.z[1] * 10, msg: '1 inch = 25,4 mm. Mit 10 rechnest du von cm zu mm.' },
      { ask: 0, v: p.z[1], msg: 'Das ist die Schlüsselweite in inch als Dezimalzahl. Noch mal 25,4 rechnen.' },
      { ask: 1, v: (p.z[2] - p.z[1] * 25.4) / 2, msg: 'Das ist das Spiel auf einer Seite. Gefragt ist das ganze Spiel.' },
    ]; },
    tipps: (p) => [`Zuerst den Bruch ausrechnen: ${p.z[0].replace('/', ' : ')}.`, '1 inch = 25,4 mm.', 'Spiel = Maulweite − Sechskantbreite.'],
    loesung: (p) => [
      Z(`SW = ${p.z[0]} inch · 25,4 mm/inch = ${fmt(p.z[1], 4)} inch · 25,4 mm/inch`, mm(p.z[1] * 25.4, 3), 'a)'),
      Z(`x = ${p.z[2]} mm − ${mm(p.z[1] * 25.4, 3)}`, mm(p.z[2] - p.z[1] * 25.4, 3), 'b)'),
      'Der Schlüssel passt über den Sechskant. Bei viel Spiel rutscht er aber ab und rundet die Ecken. Bei fest angezogenen Schrauben nimmst du darum den Zollschlüssel.',
    ],
  }),

  // ---------- Teilung gerader Längen ----------
  task({
    id: 'lg3', karte: 'teilung', stufe: 1, familie: 'bild', title: 'Löcher und Zwischenräume zählen', src: RB('44'),
    gen: () => ({ n: pick([5, 6, 7, 8]) }),
    draw: (p) => B.zweiLeisten(p.n),
    text: () => 'Beide Flachstähle haben gleich viele Löcher. Bei ① sind die Randabstände a und b anders als p. Bei ② ist der Randabstand gleich der Teilung p. Wie oft passt p in die Länge?',
    asks: (p) => [stk('a) ① Anzahl Teilungen p', p.n - 1, ''), stk('b) ② Anzahl Teilungen p', p.n + 1, '')],
    fehler: (p) => [
      { ask: 0, v: p.n, msg: 'Das ist die Anzahl Löcher. Zwischen zwei Löchern liegt ein Zwischenraum, also einer weniger.' },
      { ask: 0, v: p.n + 1, msg: 'Bei ① zählen die Ränder a und b nicht mit. Sie sind keine Teilung.' },
      { ask: 1, v: p.n, msg: 'Das ist die Anzahl Löcher. Links und rechts kommt je ein Feld dazu.' },
      { ask: 1, v: p.n - 1, msg: 'Bei ② zählen die beiden Randfelder auch: Sie sind gleich gross wie p.' },
    ],
    tipps: () => ['Zähle nicht die Löcher, sondern die Abstände dazwischen.', 'Denk an deine Hand: 5 Finger, 4 Lücken.', 'Bei ② kommen die beiden Ränder dazu: zwei Felder mehr als bei ①.'],
    loesung: (p) => [
      `Es sind n = ${p.n} Löcher.`,
      Z(`n − 1 = ${p.n} − 1`, `${p.n - 1}`, 'a) Randabstand ungleich p:'),
      Z(`n + 1 = ${p.n} + 1`, `${p.n + 1}`, 'b) Randabstand gleich p:'),
    ],
  }),
  task({
    id: 'lg4', karte: 'teilung', stufe: 1, familie: 'rechnen', title: 'Fenstergitter: Randabstand gleich Teilung', src: RB('44 und 45, Aufgabe 5'),
    gen: erst({ n: 11, p: 150 }, () => ({ n: rng(8, 17, 1), p: rng(90, 140, 5) })),
    draw: (p) => B.leiste({ l: p.p * (p.n + 1), a: p.p, p: p.p, n: p.n, art: 'stab', d: 14, ta: 'p', tb: 'p', tp: 'p = ?', tl: `l = ${p.p * (p.n + 1)}` }, 'Gitter zwischen zwei Wänden'),
    text: (p) => `In eine ${l(`l = ${p.p * (p.n + 1)} mm`)} breite Fensteröffnung kommt ein Gitter mit <b>n = ${p.n}</b> senkrechten Stäben. Der Abstand von der Wand zur Mitte des ersten Stabs ist gleich gross wie der Abstand von Stab zu Stab. a) Wie gross ist die Teilung p? b) Wie weit ist die Mitte des letzten Stabs von der linken Wand entfernt?`,
    asks: (p) => [num('a) p', p.p), num('b) Mitte letzter Stab', p.n * p.p)],
    fehler: (p) => { const L = p.p * (p.n + 1); return [
      { ask: 0, v: L / p.n, msg: 'Durch n geteilt. Bei gleichem Randabstand gibt es ein Feld mehr als Stäbe: n + 1.' },
      { ask: 0, v: L / (p.n - 1), msg: 'n − 1 gilt nur, wenn die Randabstände nicht gleich der Teilung sind. Hier zählen beide Randfelder mit: n + 1.' },
      { ask: 1, v: (p.n - 1) * p.p, msg: 'Das ist der Abstand vom ersten zum letzten Stab. Der linke Randabstand p kommt noch dazu.' },
    ]; },
    tipps: () => ['Zähle die Felder: zwischen den Stäben und links und rechts am Rand.', 'Zu n Stäben gehören hier n + 1 Felder.', 'b) Bis zum letzten Stab sind es n Teilungen. Rechts bleibt noch eine.'],
    loesung: (p) => { const L = p.p * (p.n + 1); return [
      gg(`l = ${mm(L)}, n = ${p.n}, Randabstand = p`, 'p'),
      Z(`p = [l|n + 1] = [${mm(L)}|${p.n} + 1]`, mm(p.p), 'a)'),
      Z(`x = n · p = ${p.n} · ${mm(p.p)}`, mm(p.n * p.p), 'b)'),
      `Probe: ${mm(p.n * p.p)} + ${mm(p.p)} = ${mm(L)}. Das ist die ganze Breite.`,
    ]; },
  }),
  task({
    id: 'lg5', karte: 'teilung', stufe: 2, familie: 'rechnen', title: 'Flachstahl: zwei verschiedene Ränder', src: RB('44') + ', Tabellenbuch Metall, S. 20',
    gen: erst({ n: 12, p: 135, a: 40, b: 25 }, () => bis(() => ({ n: rng(7, 15, 1), p: rng(45, 160, 5), a: rng(20, 90, 5), b: rng(20, 90, 5) }), (p) => p.a !== p.b && p.a !== p.p && p.b !== p.p)),
    draw: (p) => B.leiste({ l: p.a + p.b + (p.n - 1) * p.p, a: p.a, p: p.p, n: p.n, ta: `a = ${p.a}`, tb: `b = ${p.b}`, tp: 'p = ?', tl: `l = ${p.a + p.b + (p.n - 1) * p.p}` }),
    text: (p) => `Ein Flachstahl ist ${l(`l = ${p.a + p.b + (p.n - 1) * p.p} mm`)} lang. Er bekommt <b>n = ${p.n}</b> Löcher in gleichen Abständen. Die Randabstände sind ${l(`a = ${p.a} mm`)} und ${l(`b = ${p.b} mm`)}. a) Wie lang ist die Strecke vom ersten bis zum letzten Loch? b) Wie gross ist die Teilung p?`,
    asks: (p) => [num('a) erstes bis letztes Loch', (p.n - 1) * p.p), num('b) p', p.p)],
    fehler: (p) => { const L = p.a + p.b + (p.n - 1) * p.p, r = L - p.a - p.b; return [
      { ask: 0, v: L - p.a, msg: 'Es gibt zwei Randabstände. Auch b muss weg.' },
      { ask: 0, v: L - 2 * p.a, msg: 'Die Ränder sind verschieden: a und b abziehen, nicht zweimal a.' },
      { ask: 1, v: r / p.n, msg: 'Durch n geteilt. Zwischen n Löchern gibt es nur n − 1 Abstände.' },
      { ask: 1, v: r / (p.n + 1), msg: 'n + 1 gilt nur, wenn der Randabstand gleich der Teilung ist.' },
      { ask: 1, v: L / (p.n - 1), msg: 'Zuerst die beiden Randabstände von der Länge abziehen.' },
      { ask: 1, v: L / (p.n + 1), msg: 'So rechnest du nur, wenn der Randabstand gleich der Teilung ist.' },
    ]; },
    tipps: () => ['Zuerst die Ränder wegnehmen: l − (a + b).', 'Was bleibt, wird in gleiche Abstände geteilt.', 'n Löcher haben n − 1 Abstände.'],
    loesung: (p) => { const L = p.a + p.b + (p.n - 1) * p.p, r = L - p.a - p.b; return [
      gg(`l = ${mm(L)}, a = ${mm(p.a)}, b = ${mm(p.b)}, n = ${p.n}`, 'p'),
      Z(`l − (a + b) = ${mm(L)} − (${mm(p.a)} + ${mm(p.b)})`, mm(r), 'a)'),
      Z(`p = [l − (a + b)|n − 1] = [${mm(r)}|${p.n} − 1]`, mm(p.p), 'b)'),
    ]; },
  }),
  task({
    id: 'lg6', karte: 'teilung', stufe: 2, familie: 'umgekehrt', title: 'Schutzgitter: Wie viele Stäbe?', src: RB('45, Aufgabe 6'),
    gen: () => bis(() => ({ n: rng(12, 22, 1), p: pick([60, 70, 80, 90, 100]), a: rng(90, 150, 5) }), (p) => p.a !== p.p),
    draw: (p) => B.leiste({ l: 2 * p.a + (p.n - 1) * p.p, a: p.a, p: p.p, n: p.n, art: 'stab', d: 16, frei: true, ta: `${p.a}`, tb: `${p.a}`, tp: `p = ${p.p}`, tl: `l = ${2 * p.a + (p.n - 1) * p.p}` }, 'Schutzgitter'),
    text: (p) => `Ein Schutzgitter ist ${l(`l = ${2 * p.a + (p.n - 1) * p.p} mm`)} lang. Der erste und der letzte Stab sitzen je ${l(`${p.a} mm`)} vom Ende entfernt. Die Teilung ist ${l(`p = ${p.p} mm`)}. Wie viele senkrechte Stäbe brauchst du? Rechne, statt im Bild zu zählen.`,
    asks: (p) => [stk('Anzahl Stäbe n', p.n)],
    fehler: (p) => { const L = 2 * p.a + (p.n - 1) * p.p; return [
      { ask: 0, v: p.n - 1, msg: 'Das sind die Zwischenräume. Es braucht einen Stab mehr.' },
      { ask: 0, v: p.n - 2, msg: 'Die Formel verlangt n − 1 unter dem Bruchstrich. Beim Umstellen kommt darum + 1 dazu, nicht − 1.' },
      { ask: 0, v: Math.floor(L / p.p) + 1, msg: 'Zuerst die beiden Randabstände abziehen.' },
      { ask: 0, v: Math.floor(L / p.p), msg: 'Zuerst die beiden Randabstände abziehen. Dann + 1.' },
    ]; },
    tipps: () => ['Zieh zuerst beide Randabstände von der Länge ab.', 'Teile durch p. Das gibt die Anzahl Zwischenräume.', 'Stäbe = Zwischenräume + 1.'],
    loesung: (p) => { const r = (p.n - 1) * p.p; return [
      gg(`l = ${mm(2 * p.a + r)}, a = b = ${mm(p.a)}, p = ${mm(p.p)}`, 'n'),
      `${eq(alsHtml('p = [l − (a + b)|n − 1]'))} umstellen: ${eq(alsHtml('n = [l − (a + b)|p] + 1'))}`,
      Z(`n = [${mm(2 * p.a + r)} − 2 · ${mm(p.a)}|${mm(p.p)}] + 1 = ${p.n - 1} + 1`, `${p.n} Stäbe`),
    ]; },
  }),
  task({
    id: 'lg7', karte: 'teilung', stufe: 2, familie: 'umgekehrt', title: 'Obergurt: Zuschnittlänge gesucht', src: RB('45, Aufgabe 7'),
    gen: () => bis(() => ({ n: rng(6, 13, 1), p: rng(55, 120, 5), a: rng(20, 60, 5), b: rng(20, 60, 5) }), (p) => p.a !== p.b),
    draw: (p) => B.leiste({ l: p.a + p.b + (p.n - 1) * p.p, a: p.a, p: p.p, n: p.n, ta: `a = ${p.a}`, tb: `b = ${p.b}`, tp: `p = ${p.p}`, tl: 'l = ?' }),
    text: (p) => `Der Obergurt eines Geländers bekommt <b>n = ${p.n}</b> Bohrungen für die Füllstäbe. Teilung ${l(`p = ${p.p} mm`)}, Randabstände ${l(`a = ${p.a} mm`)} und ${l(`b = ${p.b} mm`)}. Auf welche Länge l sägst du den Flachstahl ab?`,
    asks: (p) => [num('l', p.a + p.b + (p.n - 1) * p.p)],
    fehler: (p) => [
      { ask: 0, v: p.a + p.b + p.n * p.p, msg: 'Eine Teilung zu viel. Zwischen n Löchern liegen n − 1 Teilungen.' },
      { ask: 0, v: (p.n - 1) * p.p, msg: 'Das ist die Strecke vom ersten bis zum letzten Loch. Die Ränder fehlen.' },
      { ask: 0, v: p.a + p.b + (p.n + 1) * p.p, msg: 'n + 1 gilt nur, wenn der Randabstand gleich der Teilung ist. Dann gibt es aber kein a und b.' },
    ],
    tipps: () => ['Geh von links nach rechts: Rand, Teilungen, Rand.', 'Wie viele Teilungen liegen zwischen dem ersten und dem letzten Loch?', 'l = a + (n − 1) · p + b'],
    loesung: (p) => [
      gg(`n = ${p.n}, p = ${mm(p.p)}, a = ${mm(p.a)}, b = ${mm(p.b)}`, 'l'),
      Z(`l = a + (n − 1) · p + b = ${mm(p.a)} + (${p.n} − 1) · ${mm(p.p)} + ${mm(p.b)}`, mm(p.a + p.b + (p.n - 1) * p.p)),
    ],
  }),
  task({
    id: 'lg8', karte: 'teilung', stufe: 2, familie: 'waswaere', title: 'Gerundet und weitergemessen', src: K('Was wäre wenn'),
    gen: () => ({ ...bis(() => ({ n: pick([7, 8, 10, 12, 13, 14]), r: rng(600, 1300, 50), a: rng(25, 60, 5) }), (p) => { const t = p.r / (p.n - 1); return Math.abs(t - Math.round(t)) > 0.12; }), o: ord(3) }),
    draw: (p) => B.leiste({ l: 2 * p.a + p.r, a: p.a, p: p.r / (p.n - 1), n: p.n, ta: `${p.a}`, tb: `${p.a}`, tp: 'p', tl: `l = ${2 * p.a + p.r}` }),
    text: (p) => `In einen Flachstahl, ${l(`l = ${2 * p.a + p.r} mm`)}, kommen <b>${p.n} Löcher</b>. Beide Randabstände sind ${l(`${p.a} mm`)}. Eine Lernende rundet p auf ganze Millimeter. Dann reisst sie von Loch zu Loch an. a) Wie gross ist p genau? b) Um wie viel sitzt das letzte Loch daneben?`,
    asks: (p) => { const t = p.r / (p.n - 1); return [num('a) p genau', t, { d: 2, tol: 0.0004 }), num('b) Abweichung am letzten Loch', Math.abs(Math.round(t) * (p.n - 1) - p.r), { d: 2, tol: 0.07 }),
      W('c) Wie reisst man besser an?', p.o[0], 'alle Masse von derselben Kante aus', [
        ['jedes Mass vom vorherigen Loch aus', 'Genau so summiert sich der Rundungsfehler bei jedem Schritt.'],
        ['abwechselnd vom linken und rechten Loch', 'Auch so hängt jedes Mass am vorherigen Loch. Der Fehler summiert sich.'],
      ])]; },
    fehler: (p) => { const t = p.r / (p.n - 1); return [
      { ask: 0, v: p.r / p.n, msg: 'Durch n geteilt. Zwischen n Löchern gibt es n − 1 Abstände.' },
      { ask: 0, v: Math.round(t), msg: 'Das ist der gerundete Wert. Gefragt ist p mit zwei Stellen nach dem Komma.' },
      { ask: 1, v: Math.abs(Math.round(t) - t), msg: 'Das ist der Fehler bei einem einzigen Schritt. Er summiert sich über alle n − 1 Schritte.' },
      { ask: 1, v: Math.abs(Math.round(t) - t) * p.n, msg: 'Nur n − 1 Schritte, nicht n.' },
    ]; },
    tipps: () => ['p = (l − beide Ränder) : (n − 1), auf zwei Stellen genau.', 'Wie gross ist der Fehler bei einem Schritt? Wie viele Schritte sind es?', 'Einfacher: gerundetes p mal (n − 1) rechnen und mit der echten Strecke vergleichen.'],
    loesung: (p) => { const t = p.r / (p.n - 1), g = Math.round(t); return [
      Z(`p = [l − (a + b)|n − 1] = [${mm(2 * p.a + p.r)} − 2 · ${mm(p.a)}|${p.n} − 1] = [${mm(p.r)}|${p.n - 1}]`, mm(t), 'a)'),
      Z(`Δl = ${p.n - 1} · ${mm(g)} − ${mm(p.r)}`, `${fmt(g * (p.n - 1) - p.r).replace('-', '−')} mm`, 'b)'),
      `Das letzte Loch sitzt ${mm(Math.abs(g * (p.n - 1) - p.r))} ${g > t ? 'zu weit rechts' : 'zu weit links'}.`,
      'c) Von einer festen Kante aus messen: Jedes Mass ist dann nur einmal gerundet. Darum hat eine gute Zeichnung eine Bezugskante.',
    ]; },
  }),
  task({
    id: 'lg9', karte: 'teilung', stufe: 3, familie: 'kette', knobel: true, title: 'Geländer: Lücke nicht zu gross', src: RB('45, Aufgabe 8'),
    gen: () => bis(() => ({ l: rng(1400, 2600, 50), d: pick([12, 14, 16, 20]), x: pick([100, 110, 120]) }), (p) => { const q = p.l / (p.x + p.d) - 1, f = q - Math.floor(q); return f > 0.15 && f < 0.85; }),
    draw: (p) => { const n = Math.ceil(p.l / (p.x + p.d) - 1), t = p.l / (n + 1); return B.leiste({ l: p.l, a: t, p: t, n, art: 'stab', d: p.d, ta: 'p', tb: 'p', tp: 'p', tx: 'x', tl: `l = ${p.l}` }, 'Geländer zwischen zwei Wänden'); },
    text: (p) => `Ein Geländer steht zwischen zwei Wänden, ${l(`l = ${p.l} mm`)}. Die Stäbe sind aus Rundstahl ${l(`∅${p.d} mm`)}. Alle Felder sind von Mitte zu Mitte gleich gross, auch die beiden an der Wand. Die lichte Weite x zwischen zwei Stäben darf höchstens ${l(`${p.x} mm`)} sein. a) Wie viele Stäbe braucht es mindestens? b) Wie gross ist dann die Teilung p? c) Wie gross ist x?`,
    asks: (p) => { const n = Math.ceil(p.l / (p.x + p.d) - 1), t = p.l / (n + 1); return [stk('a) Anzahl Stäbe n', n), num('b) p', t, { d: 2 }), num('c) x', t - p.d, { d: 2 })]; },
    fehler: (p) => { const q = p.l / (p.x + p.d), n = Math.ceil(q - 1), t = p.l / (n + 1); return [
      { ask: 0, v: n - 1, msg: 'Abgerundet. Dann werden die Lücken grösser als erlaubt. Hier muss man aufrunden.' },
      { ask: 0, v: n + 1, msg: 'Das sind die Felder. Bei gleichem Randabstand gibt es einen Stab weniger als Felder.' },
      { ask: 0, v: Math.ceil(p.l / p.x - 1), msg: 'Die Teilung geht von Mitte zu Mitte: lichte Weite plus Stabdurchmesser.' },
      { ask: 1, v: p.l / n, msg: 'Bei gleichem Randabstand teilst du durch n + 1.' },
      { ask: 1, v: p.x + p.d, msg: 'Das ist die grösste erlaubte Teilung. Mit der ganzen Anzahl Stäbe wird p etwas kleiner.' },
      { ask: 2, v: t - p.d / 2, msg: 'Links und rechts geht je ein halber Durchmesser weg, zusammen ein ganzer.' },
      { ask: 2, v: t, msg: 'Das ist p von Mitte zu Mitte. Für die Lücke den Stabdurchmesser abziehen.' },
    ]; },
    tipps: () => ['Grösste erlaubte Teilung: p = x + d, von Mitte zu Mitte.', 'n + 1 = l : p. Dann 1 abziehen und auf die nächste ganze Zahl aufrunden.', 'Mit dem ganzen n rechnest du p neu aus. Am Schluss x = p − d.'],
    loesung: (p) => { const q = p.l / (p.x + p.d), n = Math.ceil(q - 1), t = p.l / (n + 1); return [
      gg(`l = ${mm(p.l)}, d = ${mm(p.d)}, x ≤ ${mm(p.x)}`, 'n, p, x'),
      `Grösste Teilung: ${eq(`p = x + d = ${mm(p.x)} + ${mm(p.d)} = ${mm(p.x + p.d)}`)}`,
      Z(`n = [l|p] − 1 = [${mm(p.l)}|${mm(p.x + p.d)}] − 1 = ${fmt(q - 1, 2)} → aufrunden`, `${n} Stäbe`, 'a)'),
      Z(`p = [l|n + 1] = [${mm(p.l)}|${n} + 1]`, mm(t), 'b)'),
      Z(`x = p − d = ${mm(t)} − ${mm(p.d)}`, mm(t - p.d), 'c)'),
      `${mm(t - p.d)} ist kleiner als ${mm(p.x)}. Mit ${n - 1} Stäben wäre die Lücke ${mm(p.l / n - p.d)}: zu gross.`,
    ]; },
  }),
  task({
    id: 'lg10', karte: 'teilung', stufe: 3, familie: 'kette', knobel: true, title: 'Blechtafel: Löcher ringsum', src: RB('45, Aufgabe 9'),
    gen: () => ({ nx: rng(8, 13, 1), ny: rng(4, 7, 1), p: pick([50, 60, 80]), a: pick([40, 70, 90]) }),
    draw: (p) => B.tafel(p),
    text: (p) => `In eine Blechtafel ${l(`${2 * p.a + p.nx * p.p} × ${2 * p.a + p.ny * p.p} mm`)} werden ringsum Löcher gebohrt. Teilung ${l(`p = ${p.p} mm`)}, Randabstand überall ${l(`${p.a} mm`)}. a) Wie viele Löcher hat die obere Reihe? b) Wie viele Löcher sind es im Ganzen?`,
    asks: (p) => [stk('a) obere Reihe', p.nx + 1, 'Löcher'), stk('b) alle Löcher', 2 * (p.nx + p.ny), 'Löcher')],
    fehler: (p) => [
      { ask: 0, v: p.nx, msg: 'Das sind die Zwischenräume. Es gibt ein Loch mehr.' },
      { ask: 0, v: p.nx + 2, msg: 'Nur ein Loch mehr als Zwischenräume, nicht zwei.' },
      { ask: 1, v: 2 * (p.nx + 1 + p.ny + 1), msg: 'Die vier Ecklöcher sind so doppelt gezählt. Vier abziehen.' },
      { ask: 1, v: (p.nx + 1) * (p.ny + 1), msg: 'So wäre die ganze Tafel gelocht. Gebohrt wird nur am Rand.' },
      { ask: 1, v: 2 * (p.nx + p.ny) - 4, msg: 'Die Ecken einmal zu viel abgezogen. Jede Ecke zählt genau einmal.' },
    ],
    tipps: () => ['Rechne zuerst die Felder: (Länge − 2 · Rand) : p, für beide Seiten.', 'In einer Reihe gibt es ein Loch mehr als Felder.', 'Ringsum ist die Reihe geschlossen: Da gibt es gleich viele Löcher wie Felder. Die Ecken zählen nur einmal.'],
    loesung: (p) => { const L = 2 * p.a + p.nx * p.p, H = 2 * p.a + p.ny * p.p; return [
      `Felder lang: ${eq(alsHtml(`[${mm(L)} − 2 · ${mm(p.a)}|${mm(p.p)}] = ${p.nx}`))} · Felder kurz: ${eq(alsHtml(`[${mm(H)} − 2 · ${mm(p.a)}|${mm(p.p)}] = ${p.ny}`))}`,
      Z(`n = ${p.nx} + 1`, `${p.nx + 1} Löcher`, 'a)'),
      Z(`n = 2 · (${p.nx} + ${p.ny})`, `${2 * (p.nx + p.ny)} Löcher`, 'b)'),
      `Kontrolle: 2 · ${p.nx + 1} + 2 · ${p.ny + 1} − 4 Ecken = ${2 * (p.nx + p.ny)}.`,
    ]; },
  }),
  task({
    id: 'lg11', karte: 'teilung', stufe: 2, familie: 'fehler', title: 'Das letzte Loch passt nicht', src: K('Fehler finden'),
    gen: () => ({ ...bis(() => ({ n: rng(8, 13, 1), p: rng(60, 120, 5), a: rng(25, 70, 5), b: rng(25, 70, 5) }), (p) => p.a !== p.b), f: pick([0, 1, 2]), o: ord(3) }),
    draw: (p) => B.leiste({ l: p.a + p.b + (p.n - 1) * p.p, a: p.a, p: p.p, n: p.n, ta: `a = ${p.a}`, tb: `b = ${p.b}`, tp: 'p', tl: `l = ${p.a + p.b + (p.n - 1) * p.p}` }),
    text: (p) => {
      const L = p.a + p.b + (p.n - 1) * p.p, r = L - p.a - p.b;
      const zeile = [`p = (${L} mm − ${p.a + p.b} mm) : ${p.n} = ${mm(r / p.n)}`, `p = (${L} mm − ${p.a} mm) : ${p.n - 1} = ${mm((L - p.a) / (p.n - 1))}`, `p = (${L} mm − ${p.a + p.b} mm) : ${p.n + 1} = ${mm(r / (p.n + 1))}`][p.f];
      return `Auf dem Rüstblatt steht für <b>${p.n} Löcher</b>: ${eq(zeile)}. Beim Anreissen stimmt der rechte Rand nicht. Was ist falsch, und wie gross ist p richtig?`;
    },
    asks: (p) => {
      const x: [string, string][] = [
        [`durch ${p.n} Löcher statt ${p.n - 1} Abstände geteilt`, 'Schau den Nenner an: Dort steht eine andere Zahl als die Anzahl Löcher.'],
        ['nur einen von zwei Randabständen abgezogen', `Schau die Klammer an: Dort sind beide Ränder abgezogen (${p.a + p.b} mm).`],
        [`mit ${p.n + 1} Feldern gerechnet, als wäre der Rand gleich p`, `Dann stünde im Nenner n + 1 = ${p.n + 1}.`],
      ];
      return [W('a) Fehler', p.o[0], x[p.f][0], x.filter((_, i) => i !== p.f)), num('b) p richtig', p.p)];
    },
    fehler: (p) => { const L = p.a + p.b + (p.n - 1) * p.p, r = L - p.a - p.b; return [
      { ask: 1, v: r / p.n, msg: 'Durch n geteilt. Richtig ist n − 1.' },
      { ask: 1, v: (L - p.a) / (p.n - 1), msg: 'Auch der rechte Rand b muss weg.' },
      { ask: 1, v: r / (p.n + 1), msg: 'n + 1 gilt nur bei Randabstand gleich Teilung.' },
      { ask: 1, v: L / (p.n - 1), msg: 'Die Randabstände fehlen in der Rechnung.' },
    ]; },
    tipps: () => ['Zähle im Bild die Abstände zwischen den Löchern.', 'Prüfe zuerst die Klammer: Sind beide Ränder weg? Dann den Nenner.', 'Richtig ist p = (l − (a + b)) : (n − 1).'],
    loesung: (p) => { const r = (p.n - 1) * p.p, L = r + p.a + p.b; return [
      `a) ${['Im Nenner steht die Anzahl Löcher. Zwischen ihnen liegt aber ein Abstand weniger.', 'Vom Ganzen fehlt der rechte Rand b. Beide Ränder müssen weg.', 'Im Nenner steht n + 1. Das gilt nur, wenn der Randabstand gleich p ist.'][p.f]}`,
      Z(`p = [l − (a + b)|n − 1] = [${mm(L)} − ${mm(p.a + p.b)}|${p.n} − 1]`, mm(p.p), 'b)'),
      `Probe: ${p.a} + ${p.n - 1} · ${p.p} + ${p.b} = ${L}. Stimmt.`,
    ]; },
  }),

  // ---------- Trennen ----------
  task({
    id: 'lg12', karte: 'trennen', stufe: 1, familie: 'rechnen', title: 'Rohr absägen: Anzahl Teile und Rest', src: RB('44') + ', Tabellenbuch Metall, S. 20',
    gen: erst({ l: 6000, ls: 285, s: 1.5 }, () => bis(() => ({ l: pick([3000, 4000, 5000, 6000]), ls: rng(150, 420, 5), s: pick([1.2, 1.5, 2, 2.5]) }), (p) => { const z = Math.floor(p.l / (p.ls + p.s)), r = p.l - z * (p.ls + p.s); return r > 15 && r < p.ls - 5; })),
    draw: (p) => B.saegen({ ...p, z: Math.floor(p.l / (p.ls + p.s)), tl: `l = ${p.l}`, tls: `l_s = ${p.ls}`, tr: 'l_R = ?', ts: `s = ${fmt(p.s)}` }),
    text: (p) => `Von einem ${l(`l = ${p.l / 1000} m`)} langen Messingrohr werden Stücke mit ${l(`l_s = ${p.ls} mm`)} abgesägt. Die Schnittbreite ist ${l(`s = ${fmt(p.s)} mm`)}. a) Wie viele Stücke z gibt es? b) Wie lang ist das Reststück l_R?`,
    asks: (p) => { const z = Math.floor(p.l / (p.ls + p.s)); return [stk('a) Anzahl Teile z', z), num('b) l_R', p.l - z * (p.ls + p.s), { d: 1, tol: 0.0015 })]; },
    fehler: (p) => { const q = p.l / (p.ls + p.s), z = Math.floor(q); return [
      { ask: 0, v: z + 1, msg: 'Ein Stück zu viel. Hast du aufgerundet oder die Schnittbreite s vergessen? z = l : (l_s + s), dann abrunden.' },
      { ask: 0, v: Math.floor(p.l / p.ls), msg: 'Die Schnittbreite fehlt. Jeder Schnitt frisst auch Material.' },
      { ask: 1, v: p.l - z * p.ls, msg: 'Die Schnittbreite fehlt. Jedes Stück braucht l_s + s.' },
      { ask: 1, v: p.l - z * p.ls - p.s, msg: 'Nur ein Schnitt abgezogen. Es sind so viele Schnitte wie Teile.' },
      { ask: 1, v: (q - z) * p.ls, msg: 'Die Stellen nach dem Komma gehören zu l_s + s, nicht nur zu l_s. Rechne l − z · (l_s + s).' },
    ]; },
    tipps: () => ['Alles in mm. Ein Stück braucht l_s plus eine Schnittbreite s.', 'z = l : (l_s + s), dann abrunden.', 'Rest: l_R = l − z · (l_s + s)'],
    loesung: (p) => { const q = p.l / (p.ls + p.s), z = Math.floor(q); return [
      gg(`l = ${mm(p.l)}, l_s = ${mm(p.ls)}, s = ${mm(p.s)}`, 'z, l_R'),
      Z(`z = [l|l_s + s] = [${mm(p.l)}|${mm(p.ls)} + ${mm(p.s)}] = ${fmt(q, 2)} → abrunden`, `${z} Teile`, 'a)'),
      Z(`l_R = l − z · (l_s + s) = ${mm(p.l)} − ${z} · (${mm(p.ls)} + ${mm(p.s)})`, mm(p.l - z * (p.ls + p.s), 1), 'b)'),
      'Im Rechenbuch heisst die Anzahl Teile n, im Tabellenbuch z.',
    ]; },
  }),
  task({
    id: 'lg13', karte: 'trennen', stufe: 2, familie: 'rechnen', title: 'Fünf verschiedene Stücke', src: RB('45, Aufgabe 1 und S. 275, Aufgabe 1'),
    gen: () => bis(() => ({ l: pick([5000, 6000]), q: [rng(450, 900, 50), rng(420, 560, 1), rng(1100, 1500, 50), rng(425, 780, 5), rng(430, 700, 1)], s: pick([1.5, 2, 2.5, 3]) }), (p) => { const r = p.l - p.q.reduce((a, b) => a + b, 0) - 5 * p.s; return r > 480 && r < 1500; }),
    draw: (p) => B.stuecke(p.q, { l: `l = ${p.l}`, rest: p.l - p.q.reduce((a, b) => a + b, 0), ts: `s = ${fmt(p.s)}` }),
    text: (p) => `Von einem ${l(`${p.l / 1000} m`)} langen Flachstahl sägst du nacheinander ab: ${l(`l_1 = ${fmt(p.q[0] / 1000, 2)} m`)}; ${l(`l_2 = ${p.q[1]} mm`)}; ${l(`l_3 = ${fmt(p.q[2] / 1000, 2)} m`)}; ${l(`l_4 = ${p.q[3]} mm`)}; ${l(`l_5 = ${p.q[4]} mm`)}. Das Sägeblatt schneidet ${l(`s = ${fmt(p.s)} mm`)} breit. Wie lang ist das Reststück?`,
    asks: (p) => [num('l_R', p.l - p.q.reduce((a, b) => a + b, 0) - 5 * p.s, { d: 1, tol: 0.0003 })],
    fehler: (p) => { const r = p.l - p.q.reduce((a, b) => a + b, 0); return [
      { ask: 0, v: r, msg: 'Die Schnittbreiten fehlen: 5 Schnitte, jeder frisst Material.' },
      { ask: 0, v: r - p.s, msg: 'Nur ein Schnitt abgezogen. Für 5 Stücke sägst du 5-mal.' },
      { ask: 0, v: r - 4 * p.s, msg: 'Auch zwischen dem fünften Stück und dem Rest liegt ein Schnitt: 5 Schnitte.' },
      { ask: 0, v: r - 6 * p.s, msg: 'Ein Schnitt zu viel. Am Ende des Reststücks sägst du nicht.' },
    ]; },
    tipps: () => ['Zuerst alle Längen in mm umrechnen.', 'Wie oft wird gesägt, wenn ein Rest übrig bleibt?', 'l_R = l − (Summe aller Stücke) − 5 · s'],
    loesung: (p) => { const S = p.q.reduce((a, b) => a + b, 0); return [
      gg(`l = ${mm(p.l)}, 5 Stücke, s = ${mm(p.s)}`, 'l_R'),
      `Summe der Stücke: ${eq(`${p.q.join(' + ')} = ${S} mm`)}`,
      `Schnitte: ${eq(`5 · ${mm(p.s)} = ${mm(5 * p.s)}`)}`,
      Z(`l_R = ${mm(p.l)} − ${mm(S)} − ${mm(5 * p.s)}`, mm(p.l - S - 5 * p.s, 1)),
    ]; },
  }),
  task({
    id: 'lg14', karte: 'trennen', stufe: 2, familie: 'kette', title: 'Stab genau in gleiche Teile sägen', src: RB('45, Aufgabe 2'),
    gen: () => ({ z: rng(4, 7, 1), l: rng(1200, 3600, 100), s: pick([1.5, 2, 2.5, 3]) }),
    draw: (p) => B.saegen({ ...p, ls: (p.l - (p.z - 1) * p.s) / p.z, gleich: true, tl: `l = ${p.l}`, tls: 'l_s = ?', ts: `s = ${fmt(p.s)}` }),
    text: (p) => `Ein Sechskantstahl, ${l(`l = ${fmt(p.l / 1000, 2)} m`)}, wird ohne Rest in <b>${p.z} gleich lange Teile</b> gesägt. Die Schnittbreite ist ${l(`s = ${fmt(p.s)} mm`)}. a) Wie oft wird gesägt? b) Wie lang ist ein Teil?`,
    asks: (p) => [stk('a) Anzahl Schnitte', p.z - 1, 'Schnitte'), num('b) l_s', (p.l - (p.z - 1) * p.s) / p.z, { d: 2, tol: 0.0003 })],
    fehler: (p) => [
      { ask: 0, v: p.z, msg: 'Mit dem letzten Schnitt entstehen gleich zwei Teile. Also ein Schnitt weniger als Teile.' },
      { ask: 0, v: p.z + 1, msg: 'An den Stabenden wird nicht gesägt. Nur zwischen den Teilen.' },
      { ask: 1, v: p.l / p.z, msg: 'Die Schnittbreiten fehlen. Zieh sie zuerst von l ab.' },
      { ask: 1, v: (p.l - p.z * p.s) / p.z, msg: 'Ein Schnitt zu viel. Es sind z − 1 Schnitte.' },
      { ask: 1, v: (p.l - p.s) / p.z, msg: 'Nur ein Schnitt abgezogen. Es sind z − 1 Schnitte.' },
    ],
    tipps: () => ['Brich in Gedanken eine Tafel Schokolade: Für 2 Teile brauchst du 1 Schnitt.', 'Schnitte = Teile − 1. Es bleibt kein Rest.', 'Zuerst alle Schnittbreiten von l abziehen, dann durch die Anzahl Teile teilen.'],
    loesung: (p) => [
      gg(`l = ${mm(p.l)}, z = ${p.z}, s = ${mm(p.s)}`, 'Schnitte, l_s'),
      Z(`z − 1 = ${p.z} − 1`, `${p.z - 1} Schnitte`, 'a)'),
      Z(`l_s = [l − (z − 1) · s|z] = [${mm(p.l)} − ${p.z - 1} · ${mm(p.s)}|${p.z}]`, mm((p.l - (p.z - 1) * p.s) / p.z), 'b)'),
    ],
  }),
  task({
    id: 'lg15', karte: 'trennen', stufe: 3, familie: 'waswaere', title: 'Reicht es doch für eines mehr?', src: K('Was wäre wenn'),
    gen: () => ({ ls: rng(70, 190, 5), z: rng(6, 14, 1), s: pick([2, 2.5, 3]), o: ord(3) }),
    draw: (p) => B.saegen({ l: p.z * p.ls + (p.z - 1) * p.s, ls: p.ls, s: p.s, z: p.z, gleich: true, tl: `l = ${fmt(p.z * p.ls + (p.z - 1) * p.s, 1)}`, tls: `l_s = ${p.ls}`, ts: `s = ${fmt(p.s)}` }),
    text: (p) => `Im Lager liegt ein Reststab, ${l(`l = ${fmt(p.z * p.ls + (p.z - 1) * p.s, 1)} mm`)}. Beide Enden sind schon sauber und rechtwinklig. Du brauchst Stücke mit ${l(`l_s = ${p.ls} mm`)}, Schnittbreite ${l(`s = ${fmt(p.s)} mm`)}. a) Wie viele Teile gibt die Formel z = l : (l_s + s), abgerundet? b) Wie viele Teile bekommst du wirklich?`,
    asks: (p) => [stk('a) z nach Formel', p.z - 1), stk('b) wirkliche Teile', p.z), W('c) Warum ist das so?', p.o[0], 'Nach dem letzten Teil braucht es keinen Schnitt', [
      ['Vor dem ersten Teil braucht es einen Schnitt mehr', 'Der Anfang ist schon sauber. Dort wird nicht gesägt. Ein Schnitt mehr gäbe auch nicht mehr Teile.'],
      ['Die Schnittbreite zählt nur bei jedem zweiten Teil', 'Jeder Schnitt frisst gleich viel Material.'],
    ])],
    fehler: (p) => [
      { ask: 0, v: p.z, msg: 'Rechne genau: Das Resultat liegt knapp unter dieser ganzen Zahl. Abrunden heisst dann eins weniger.' },
      { ask: 1, v: p.z - 1, msg: 'So viele gibt die Formel. Rechne nach, wie lang das übrige Stück nach diesen Schnitten ist.' },
      { ask: 1, v: p.z + 1, msg: 'So viel Material ist nicht da. Rechne: Teile mal l_s plus Schnitte mal s.' },
    ],
    tipps: () => ['Die Formel rechnet für jedes Teil einen Schnitt.', 'Wie lang ist das Reststück nach der Formel? Vergleiche es mit l_s.', 'Für z Teile ohne Rest genügen z − 1 Schnitte.'],
    loesung: (p) => { const L = p.z * p.ls + (p.z - 1) * p.s; return [
      Z(`z = [l|l_s + s] = [${mm(L, 1)}|${mm(p.ls)} + ${mm(p.s)}] = ${fmt(L / (p.ls + p.s), 2)} → abrunden`, `${p.z - 1} Teile`, 'a)'),
      Z(`l_R = ${mm(L, 1)} − ${p.z - 1} · ${mm(p.ls + p.s, 1)}`, mm(L - (p.z - 1) * (p.ls + p.s)), 'Reststück:'),
      `b) Das Reststück ist genau so lang wie ein Teil. Also bekommst du <b>${p.z} Teile</b>.`,
      `c) Nach dem letzten Teil sägst du nicht mehr. Kontrolle: ${p.z} · ${p.ls} mm + ${p.z - 1} · ${fmt(p.s)} mm = ${mm(L, 1)}.`,
    ]; },
  }),

  // ---------- Kreisumfang, Bogen, Sehne ----------
  task({
    id: 'lg16', karte: 'kreis', stufe: 1, familie: 'umgekehrt', title: 'Durchmesser mit dem Messband', src: RB('46, Aufgaben 1 und 2'),
    gen: () => ({ d: rng(48, 320, 1), d2: rng(12, 95, 0.5) }),
    draw: (p) => B.umfang('d = ?', `U = ${fmt(PI * p.d, 0)}`),
    text: (p) => `Ein eingebautes Rohr kannst du nicht mit dem Messschieber messen. Du legst ein dünnes Messband herum und liest ${l(`U = ${fmt(PI * p.d, 0)} mm`)} ab. a) Welchen Aussendurchmesser d hat das Rohr? b) Welchen Umfang hat eine Welle mit ${l(`d = ${fmt(p.d2, 1)} mm`)}?`,
    asks: (p) => [num('a) d', Math.round(PI * p.d) / PI, { d: 1 }), num('b) U', PI * p.d2, { d: 1 })],
    fehler: (p) => { const U = Math.round(PI * p.d); return [
      { ask: 0, v: U / (2 * PI), msg: 'Das ist der Radius. Gefragt ist der Durchmesser.' },
      { ask: 0, v: U * PI, msg: 'Multipliziert statt geteilt. U = π · d, also d = U : π.' },
      { ask: 0, v: Math.sqrt((4 * U) / PI), msg: 'Das ist die Formel für die Kreisfläche. Hier geht es um den Umfang.' },
      { ask: 1, v: 2 * PI * p.d2, msg: '2 · π gilt mit dem Radius. Mit dem Durchmesser: U = π · d.' },
      { ask: 1, v: (PI * p.d2 ** 2) / 4, msg: 'Das ist die Kreisfläche. Der Umfang ist π · d.' },
      { ask: 1, v: p.d2 / PI, msg: 'Geteilt statt multipliziert. Der Umfang ist gut 3-mal so gross wie d.' },
    ]; },
    tipps: () => ['Der Umfang ist gut dreimal so lang wie der Durchmesser.', 'U = π · d', 'Umstellen: d = U : π'],
    loesung: (p) => { const U = Math.round(PI * p.d); return [
      Z(`d = [U|π] = [${mm(U)}|π]`, mm(U / PI, 1), 'a)'),
      Z(`U = π · d = π · ${mm(p.d2, 1)}`, mm(PI * p.d2, 1), 'b)'),
    ]; },
  }),
  task({
    id: 'lg17', karte: 'kreis', stufe: 1, familie: 'rechnen', title: 'Umfang und Bogenlänge', src: RB('46') + ', Tabellenbuch Metall, S. 20',
    gen: erst({ d: 90, w: 100 }, () => ({ d: rng(40, 240, 5), w: pick([40, 50, 70, 80, 100, 110, 130, 140, 150]) })),
    draw: (p) => B.kreis({ w: p.w, tw: `${p.w}°`, tb: 'l_B = ?', td: `d = ${p.d}` }),
    text: (p) => `Eine Scheibe hat ${l(`d = ${p.d} mm`)}. Auf dem Umfang wird ein Streifen mit dem Mittelpunktswinkel ${l(`α = ${p.w}°`)} gehärtet. a) Wie gross ist der Kreisumfang U? b) Wie lang ist der gehärtete Bogen l_B?`,
    asks: (p) => [num('a) U', PI * p.d, { d: 1 }), num('b) l_B', (PI * p.d * p.w) / 360, { d: 1 })],
    fehler: (p) => [
      { ask: 0, v: 2 * PI * p.d, msg: '2 · π gilt mit dem Radius. Mit dem Durchmesser: U = π · d.' },
      { ask: 1, v: (PI * p.d * p.w) / 180, msg: 'Mit 180° rechnest du nur beim Radius r. Mit dem Durchmesser d teilst du durch 360°.' },
      { ask: 1, v: PI * p.d, msg: 'Das ist der ganze Umfang. Der Winkelanteil α : 360° fehlt.' },
      { ask: 1, v: p.d * Math.sin((p.w / 2) * RAD), msg: 'Das ist die Sehne, also die gerade Verbindung. Der Bogen ist länger.' },
      { ask: 1, v: (PI * p.d * (360 - p.w)) / 360, msg: 'Das ist der grosse Bogen auf der anderen Seite.' },
    ],
    tipps: () => ['U = π · d', 'Welcher Teil vom ganzen Kreis ist gehärtet? α : 360°', 'l_B = π · d · α : 360°'],
    loesung: (p) => [
      gg(`d = ${mm(p.d)}, α = ${p.w}°`, 'U, l_B'),
      Z(`U = π · d = π · ${mm(p.d)}`, mm(PI * p.d, 1), 'a)'),
      Z(`l_B = [π · d · α|360°] = [π · ${mm(p.d)} · ${p.w}°|360°]`, mm((PI * p.d * p.w) / 360, 1), 'b)'),
      `Mit dem Radius geht es auch: ${eq(alsHtml('l_B = [π · r · α|180°]'))}. Das Resultat ist gleich.`,
    ],
  }),
  task({
    id: 'lg18', karte: 'kreis', stufe: 2, familie: 'rechnen', title: 'Bandsäge: Länge des Sägeblatts', src: RB('46, Aufgabe 3'),
    gen: () => ({ d: pick([300, 320, 350, 400, 450, 500]), a: rng(700, 1150, 25) }),
    draw: (p) => B.bandsaege(p.d, p.a),
    text: (p) => `Ein Bandsägeblatt läuft um zwei gleich grosse Rollen mit ${l(`d = ${p.d} mm`)}. Der Achsabstand ist ${l(`a = ${p.a} mm`)}. Das Blatt ist sehr dünn. Die Enden werden stumpf verlötet. Wie lang ist das Sägeblatt?`,
    asks: (p) => [num('L', PI * p.d + 2 * p.a, { d: 0 })],
    fehler: (p) => [
      { ask: 0, v: PI * p.d + p.a, msg: 'Es gibt zwei gerade Stücke, links und rechts.' },
      { ask: 0, v: 2 * PI * p.d + 2 * p.a, msg: 'Das Blatt liegt an jeder Rolle nur auf der halben Seite an. Zwei halbe Umfänge sind ein ganzer.' },
      { ask: 0, v: 2 * p.a + p.d, msg: 'Um die Rolle läuft das Blatt im Bogen, nicht gerade.' },
      { ask: 0, v: (PI * p.d) / 2 + 2 * p.a, msg: 'Das ist nur eine Rolle. Das Blatt läuft um zwei halbe Rollen.' },
      { ask: 0, v: 2 * PI * p.d + p.a, msg: 'Zwei halbe Umfänge geben einen ganzen. Und es gibt zwei gerade Stücke.' },
    ],
    tipps: () => ['Teil das Blatt in gerade Stücke und Bögen auf.', 'Zwei gerade Stücke sind je so lang wie der Achsabstand a.', 'Zwei Halbkreise geben zusammen einen ganzen Umfang.'],
    loesung: (p) => [
      gg(`d = ${mm(p.d)}, a = ${mm(p.a)}`, 'L'),
      'Zwei gerade Stücke (2 · a) und zwei halbe Umfänge (π · d):',
      Z(`L = π · d + 2 · a = π · ${mm(p.d)} + 2 · ${mm(p.a)}`, mm(PI * p.d + 2 * p.a, 0)),
    ],
  }),
  task({
    id: 'lg19', karte: 'kreis', stufe: 2, familie: 'kette', title: 'Lochkreis: Bogen oder Sehne?', src: RB('46 (Teilung, Sehnenlänge)'),
    gen: () => ({ d: rng(80, 320, 10), n: pick([5, 8, 9, 10, 12]), o: ord(3) }),
    draw: (p) => B.lochkreis(p.n, { tb: 'p = ?', ts: 'l = ?', tw: 'α', td: `d = ${p.d}` }),
    text: (p) => `Ein Flansch hat <b>n = ${p.n} Löcher</b> auf dem Lochkreis ${l(`d = ${p.d} mm`)}. a) Wie gross ist die Teilung p auf dem Lochkreis (violetter Bogen)? b) Wie gross ist der Mittelpunktswinkel α von Loch zu Loch? c) Wie lang ist die Sehne l (blaue Gerade)? Zwei Stellen nach dem Komma.`,
    asks: (p) => { const w = 360 / p.n; return [num('a) p', (PI * p.d) / p.n, { d: 2, tol: 0.001 }), num('b) α', w, { unit: '°' }), num('c) l', p.d * Math.sin((w / 2) * RAD), { d: 2, tol: 0.001 }),
      W('d) Was misst du mit dem Messschieber von Lochmitte zu Lochmitte?', p.o[0], 'die Sehne l', [
        ['den Bogen p', 'Der Messschieber misst gerade. Der Bogen geht dem Lochkreis nach.'],
        ['den Radius r', 'Der Radius geht von der Flanschmitte zur Lochmitte. Nur bei 6 Löchern ist er gleich lang wie die Sehne.'],
      ])]; },
    fehler: (p) => { const w = 360 / p.n; return [
      { ask: 0, v: (PI * p.d) / (p.n - 1), msg: 'Auf dem Kreis gibt es gleich viele Abstände wie Löcher. Durch n teilen.' },
      { ask: 0, v: (PI * p.d) / (p.n + 1), msg: 'Auf dem Kreis gibt es gleich viele Abstände wie Löcher. Durch n teilen.' },
      { ask: 0, v: p.d * Math.sin((w / 2) * RAD), msg: 'Das ist die Sehne. Die Teilung p auf dem Lochkreis ist der Bogen: π · d : n.' },
      { ask: 0, v: (2 * PI * p.d) / p.n, msg: '2 · π gilt mit dem Radius. Hier ist der Durchmesser gegeben.' },
      { ask: 1, v: 360 / (p.n - 1), msg: 'Der Kreis ist geschlossen: 360° durch n.' },
      { ask: 2, v: (PI * p.d) / p.n, msg: 'Das ist der Bogen. Die Sehne ist die gerade Verbindung und etwas kürzer.' },
      { ask: 2, v: p.d * Math.sin(w * RAD), msg: 'In der Formel steht der halbe Winkel: sin(α : 2).' },
      { ask: 2, v: 2 * p.d * Math.sin((w / 2) * RAD), msg: '2 · r ist schon der Durchmesser. Du hast 2 · d gerechnet.' },
      { ask: 2, v: (p.d / 2) * Math.sin((w / 2) * RAD), msg: 'Das ist nur die halbe Sehne. Der Faktor 2 fehlt.' },
    ]; },
    tipps: () => ['Der Lochkreis ist geschlossen. Darum gibt es genau n Abstände.', 'Bogen: p = π · d : n. Winkel: α = 360° : n.', 'Sehne: l = 2 · r · sin(α : 2)'],
    loesung: (p) => { const w = 360 / p.n; return [
      gg(`d = ${mm(p.d)}, n = ${p.n}`, 'p, α, l'),
      Z(`p = [π · d|n] = [π · ${mm(p.d)}|${p.n}]`, mm((PI * p.d) / p.n), 'a)'),
      Z(`α = [360°|n] = [360°|${p.n}]`, `${fmt(w)}°`, 'b)'),
      Z(`l = 2 · r · sin [α|2] = 2 · ${mm(p.d / 2)} · sin [${fmt(w)}°|2]`, mm(p.d * Math.sin((w / 2) * RAD)), 'c)'),
      `d) Der Messschieber misst die Sehne. Sie ist ${mm((PI * p.d) / p.n - p.d * Math.sin((w / 2) * RAD))} kürzer als der Bogen.`,
    ]; },
  }),
  task({
    id: 'lg20', karte: 'kreis', stufe: 3, familie: 'waswaere', title: 'Wenige Löcher, viele Löcher', src: K('Was wäre wenn'),
    gen: () => ({ d: rng(120, 360, 20), n: pick([4, 5]), m: pick([18, 20, 24]), o: ord(3) }),
    draw: (p) => B.zweiLochkreise(p.n, p.m),
    text: (p) => `Zwei Flansche haben den gleichen Lochkreis ${l(`d = ${p.d} mm`)}, aber ${p.n} und ${p.m} Löcher. Ein Lernender nimmt für den Zirkel den Bogen p statt der Sehne l. Um wie viel ist die Zirkelweite zu gross: a) bei ${p.n} Löchern, b) bei ${p.m} Löchern?`,
    asks: (p) => { const D = (n: number) => (PI * p.d) / n - p.d * Math.sin(PI / n); return [num(`a) p − l bei ${p.n} Löchern`, D(p.n), { d: 2, tol: 0.02 }), num(`b) p − l bei ${p.m} Löchern`, D(p.m), { d: 3, tol: 0.12 }),
      W('c) Was gilt allgemein?', p.o[0], 'Mehr Löcher: Bogen und Sehne werden fast gleich', [
        ['Weniger Löcher: Bogen und Sehne werden fast gleich', 'Umgekehrt. Bei wenigen Löchern wölbt sich der Bogen weit über die Sehne hinaus.'],
        ['Gleicher Lochkreis: Der Unterschied bleibt gleich', 'Die beiden Resultate sind verschieden. Der Unterschied hängt stark vom Winkel ab.'],
      ])]; },
    fehler: (p) => [
      { ask: 0, v: (PI * p.d) / p.n, msg: 'Das ist der Bogen selbst. Gefragt ist der Unterschied zur Sehne.' },
      { ask: 0, v: p.d * Math.sin(PI / p.n), msg: 'Das ist die Sehne selbst. Gefragt ist der Unterschied zum Bogen.' },
      { ask: 1, v: (PI * p.d) / p.m, msg: 'Das ist der Bogen selbst. Gefragt ist der Unterschied zur Sehne.' },
      { ask: 1, v: p.d * Math.sin(PI / p.m), msg: 'Das ist die Sehne selbst. Gefragt ist der Unterschied zum Bogen.' },
    ],
    tipps: () => ['Rechne für jeden Flansch zuerst p und l.', 'p = π · d : n und l = 2 · r · sin(α : 2) mit α = 360° : n.', 'Für b) drei Stellen nach dem Komma mitnehmen. Der Unterschied ist sehr klein.'],
    loesung: (p) => [...[p.n, p.m].map((n, i) => {
      const b = (PI * p.d) / n, s = p.d * Math.sin(PI / n);
      return `${i ? 'b)' : 'a)'} ${eq(alsHtml(`p = [π · ${mm(p.d)}|${n}] = ${mm(b, 3)}`))} · ${eq(alsHtml(`l = 2 · ${mm(p.d / 2)} · sin [${fmt(360 / n)}°|2] = ${mm(s, 3)}`))} · Unterschied <b>${mm(b - s, i ? 3 : 2)}</b>`;
    }), 'c) Je kleiner α, desto flacher ist der Bogen. Dann sind Bogen und Sehne fast gleich lang. Bei wenigen Löchern ist der Fehler gross.'],
  }),
  task({
    id: 'lg21', karte: 'kreis', stufe: 3, familie: 'kette', title: 'Segment: Länge der Umrisslinie', src: RB('46, Aufgabe 4'),
    gen: () => ({ R: rng(120, 200, 10), b: rng(40, 70, 5), w: pick([50, 60, 70, 80, 90]) }),
    draw: (p) => B.segment(p.R, p.R - p.b, p.w),
    text: (p) => `Ein Segment wird mit dem Laser aus Blech geschnitten: ${l(`R = ${p.R} mm`)}, ${l(`r = ${p.R - p.b} mm`)}, ${l(`α = ${p.w}°`)}. Wie lang ist der Schnitt rundherum (violett)?`,
    asks: (p) => { const r = p.R - p.b, a = (PI * p.R * p.w) / 180, b = (PI * r * p.w) / 180; return [num('a) äusserer Bogen', a, { d: 1 }), num('b) innerer Bogen', b, { d: 1 }), num('c) ganze Umrisslinie', a + b + 2 * p.b, { d: 1 })]; },
    fehler: (p) => { const r = p.R - p.b, a = (PI * p.R * p.w) / 180, b = (PI * r * p.w) / 180; return [
      { ask: 0, v: a / 2, msg: 'Mit dem Radius teilst du durch 180°, nicht durch 360°.' },
      { ask: 0, v: 2 * PI * p.R, msg: 'Das ist der ganze Kreis. Der Winkelanteil fehlt.' },
      { ask: 1, v: b / 2, msg: 'Mit dem Radius teilst du durch 180°, nicht durch 360°.' },
      { ask: 1, v: 2 * PI * r, msg: 'Das ist der ganze Kreis. Der Winkelanteil fehlt.' },
      { ask: 2, v: a + b, msg: 'Die beiden geraden Seiten fehlen: je R − r.' },
      { ask: 2, v: a + b + p.b, msg: 'Es gibt zwei gerade Seiten, links und rechts.' },
    ]; },
    tipps: () => ['Fahr mit dem Finger rundherum: zwei Bögen und zwei gerade Stücke.', 'Bogen mit dem Radius: l_B = π · r · α : 180°', 'Jede gerade Seite ist R − r lang.'],
    loesung: (p) => { const r = p.R - p.b, a = (PI * p.R * p.w) / 180, b = (PI * r * p.w) / 180; return [
      gg(`R = ${mm(p.R)}, r = ${mm(r)}, α = ${p.w}°`, 'L'),
      Z(`l_B1 = [π · R · α|180°] = [π · ${mm(p.R)} · ${p.w}°|180°]`, mm(a, 1), 'a)'),
      Z(`l_B2 = [π · r · α|180°] = [π · ${mm(r)} · ${p.w}°|180°]`, mm(b, 1), 'b)'),
      Z(`L = l_B1 + l_B2 + 2 · (R − r) = ${mm(a, 1)} + ${mm(b, 1)} + 2 · ${mm(p.b)}`, mm(a + b + 2 * p.b, 1), 'c)'),
    ]; },
  }),

  // ---------- Gestreckte Länge ----------
  task({
    id: 'lg22', karte: 'gestreckt', stufe: 1, familie: 'rechnen', title: 'Offener Ring: Zuschnitt', src: TB('21') + ', Rechenbuch Metall, S. 47',
    gen: erst({ d: 120, s: 10, w: 270, a: true }, () => ({ d: rng(80, 220, 5), s: pick([8, 10, 12, 14, 16]), w: pick([225, 240, 270, 300, 315, 330]), a: pick([true, false]) })),
    draw: (p) => B.ring({ dm: p.a ? p.d - p.s : p.d + p.s, s: p.s, w: p.w, aussen: p.a, td: `${p.a ? 'D' : 'd'} = ${p.d}`, ts: `s = ${p.s}`, tw: `${p.w}°` }),
    text: (p) => `Ein offener Ring wird aus Rundstahl gebogen: ${p.a ? 'Aussendurchmesser' : 'Innendurchmesser'} ${l(`${p.a ? 'D' : 'd'} = ${p.d} mm`)}, Dicke ${l(`s = ${p.s} mm`)}, Biegewinkel ${l(`α = ${p.w}°`)}. a) Wie gross ist der mittlere Durchmesser d_m? b) Wie lang ist der Stab vor dem Biegen?`,
    asks: (p) => { const m = p.a ? p.d - p.s : p.d + p.s; return [num('a) d_m', m), num('b) l', (PI * m * p.w) / 360, { d: 1 })]; },
    fehler: (p) => { const m = p.a ? p.d - p.s : p.d + p.s, L = (x: number) => (PI * x * p.w) / 360; return [
      { ask: 0, v: p.a ? p.d - 2 * p.s : p.d + 2 * p.s, msg: 'Das ist der Durchmesser auf der anderen Seite. Bis zur Mitte geht links und rechts je s : 2 weg oder dazu, zusammen 1 · s.' },
      { ask: 0, v: p.a ? p.d - p.s / 2 : p.d + p.s / 2, msg: 's : 2 gilt beim Radius. Beim Durchmesser zählt es auf beiden Seiten: 1 · s.' },
      { ask: 0, v: p.a ? p.d + p.s : p.d - p.s, msg: p.a ? 'Von aussen zur Mitte wird es kleiner: d_m = D − s.' : 'Von innen zur Mitte wird es grösser: d_m = d + s.' },
      { ask: 1, v: L(p.d), msg: `Das ist mit dem ${p.a ? 'Aussen' : 'Innen'}durchmesser gerechnet. Die Länge bleibt nur in der neutralen Faser gleich: d_m nehmen.` },
      { ask: 1, v: PI * m, msg: 'Das wäre der geschlossene Ring. Der Winkelanteil α : 360° fehlt.' },
      { ask: 1, v: 2 * L(m), msg: 'Mit dem Durchmesser teilst du durch 360°. 180° gehört zum Radius.' },
      { ask: 1, v: (PI * m * (360 - p.w)) / 360, msg: 'Das ist die Länge der Lücke. Der Ring geht über den grossen Winkel.' },
    ]; },
    tipps: (p) => ['Beim Biegen wird der Stab aussen gestreckt und innen gestaucht. In der Mitte bleibt die Länge gleich.', p.a ? 'd_m = D − s' : 'd_m = d + s', 'l = π · d_m · α : 360°'],
    loesung: (p) => { const m = p.a ? p.d - p.s : p.d + p.s; return [
      gg(`${p.a ? 'D' : 'd'} = ${mm(p.d)}, s = ${mm(p.s)}, α = ${p.w}°`, 'd_m, l'),
      Z(p.a ? `d_m = D − s = ${mm(p.d)} − ${mm(p.s)}` : `d_m = d + s = ${mm(p.d)} + ${mm(p.s)}`, mm(m), 'a)'),
      Z(`l = [π · d_m · α|360°] = [π · ${mm(m)} · ${p.w}°|360°]`, mm((PI * m * p.w) / 360, 1), 'b)'),
    ]; },
  }),
  task({
    id: 'lg23', karte: 'gestreckt', stufe: 2, familie: 'waswaere', title: 'Verstärkungsring: aussen oder innen?', src: RB('47, Aufgabe 3'),
    gen: () => ({ D: rng(260, 400, 10), t: pick([8, 10, 12]), s: pick([20, 25, 30]) }),
    draw: (p) => B.behaelter(p.D, p.t, p.s),
    text: (p) => `Ein runder Behälter hat den Aussendurchmesser ${l(`D = ${p.D} mm`)} und ${l(`t = ${p.t} mm`)} Wanddicke. Er bekommt einen geschlossenen Ring aus ${l(`s = ${p.s} mm`)} dickem Flachstahl. Wie lang ist der Zuschnitt, wenn der Ring a) aussen (①), b) innen (②) an der Wand anliegt?`,
    asks: (p) => [num('a) l aussen', PI * (p.D + p.s), { d: 0, tol: 0.003 }), num('b) l innen', PI * (p.D - 2 * p.t - p.s), { d: 0, tol: 0.003 })],
    fehler: (p) => [
      { ask: 0, v: PI * p.D, msg: 'Das ist der Umfang des Behälters. Die Mitte des Rings liegt um s : 2 weiter aussen, im Durchmesser 1 · s.' },
      { ask: 0, v: PI * (p.D + 2 * p.s), msg: 'Das ist der Aussenumfang des Rings. Rechne bis zur Mitte des Rings: D + s.' },
      { ask: 0, v: PI * (p.D - p.s), msg: 'Aussen am Behälter wird der Ring grösser, nicht kleiner.' },
      { ask: 1, v: PI * (p.D - 2 * p.t), msg: 'Das ist der Innenumfang des Behälters. Die Mitte des Rings liegt noch weiter innen.' },
      { ask: 1, v: PI * (p.D - p.t - p.s), msg: 'Die Wand ist links und rechts da: 2 · t abziehen.' },
      { ask: 1, v: PI * (p.D - p.s), msg: 'Die Wanddicke fehlt. Zuerst D − 2 · t rechnen.' },
      { ask: 1, v: PI * (p.D - 2 * p.t - 2 * p.s), msg: 'Das ist der Innenumfang des Rings. Nur bis zur Mitte rechnen: 1 · s.' },
    ],
    tipps: () => ['Such im Bild die neutrale Faser des Rings. Welchen Durchmesser hat sie?', 'Aussen ist der Innendurchmesser des Rings gleich D. Also d_m = D + s.', 'Innen ist der Aussendurchmesser des Rings gleich D − 2 · t. Davon noch s abziehen.'],
    loesung: (p) => [
      `a) ${eq(`d_m = D + s = ${mm(p.D)} + ${mm(p.s)} = ${mm(p.D + p.s)}`)}`,
      Z(`l = π · d_m = π · ${mm(p.D + p.s)}`, mm(PI * (p.D + p.s), 0)),
      `b) ${eq(`d_m = D − 2 · t − s = ${mm(p.D)} − 2 · ${mm(p.t)} − ${mm(p.s)} = ${mm(p.D - 2 * p.t - p.s)}`)}`,
      Z(`l = π · d_m = π · ${mm(p.D - 2 * p.t - p.s)}`, mm(PI * (p.D - 2 * p.t - p.s), 0)),
      `Der innere Ring braucht ${mm(PI * (2 * p.s + 2 * p.t), 0)} weniger Material.`,
    ],
  }),
  task({
    id: 'lg24', karte: 'gestreckt', stufe: 2, familie: 'umgekehrt', title: 'Wie gross wird der Ring?', src: RB('47, Aufgabe 2'),
    gen: () => ({ l: rng(400, 1200, 10), s: pick([8, 10, 12, 14, 16, 20]) }),
    draw: (p) => B.ring({ dm: p.l / PI, s: p.s, w: 356, aussen: false, td: 'd = ?', ts: `s = ${p.s}`, tw: '' }),
    text: (p) => `Ein Rundstahl ${l(`s = ${p.s} mm`)} ist auf ${l(`l = ${p.l} mm`)} abgelängt. Er wird zu einem ganzen Kreisring gebogen, bis sich die Enden berühren. Im Bild ist die Fuge noch offen. a) Wie gross ist d_m? b) Wie gross ist der Innendurchmesser d?`,
    asks: (p) => [num('a) d_m', p.l / PI, { d: 1 }), num('b) d', p.l / PI - p.s, { d: 1 })],
    fehler: (p) => [
      { ask: 0, v: p.l / (2 * PI), msg: 'Das ist der mittlere Radius.' },
      { ask: 0, v: p.l / PI - p.s, msg: 'Das ist schon der Innendurchmesser. Er gehört zu b).' },
      { ask: 1, v: p.l / PI, msg: 'Das ist der mittlere Durchmesser. Nach innen fehlt noch eine Dicke s.' },
      { ask: 1, v: p.l / PI - 2 * p.s, msg: 'Nur einmal s: Von der Mitte nach innen geht auf jeder Seite s : 2 weg.' },
      { ask: 1, v: p.l / PI + p.s, msg: 'Das ist der Aussendurchmesser. Innen wird es kleiner.' },
      { ask: 1, v: p.l / PI - p.s / 2, msg: 's : 2 geht auf beiden Seiten weg, zusammen 1 · s.' },
    ],
    tipps: () => ['Die Stablänge ist der Umfang der neutralen Faser.', 'd_m = l : π', 'Von der Mitte nach innen: d = d_m − s'],
    loesung: (p) => [
      gg(`l = ${mm(p.l)}, s = ${mm(p.s)}`, 'd'),
      `${eq('l = π · d_m')} umstellen:`,
      Z(`d_m = [l|π] = [${mm(p.l)}|π]`, mm(p.l / PI, 1), 'a)'),
      Z(`d = d_m − s = ${mm(p.l / PI, 1)} − ${mm(p.s)}`, mm(p.l / PI - p.s, 1), 'b)'),
    ],
  }),
  task({
    id: 'lg25', karte: 'gestreckt', stufe: 2, familie: 'kette', title: 'Rohrbügel: Länge aus der Gesamthöhe', src: RB('47 (zusammengesetzte Länge)'),
    gen: () => ({ r: rng(32, 48, 1), s: pick([6, 8, 10, 12]), g: rng(45, 80, 1) }),
    draw: (p) => B.buegel({ ...p, tr: `R${p.r}`, ts: `∅${p.s}`, th: `h = ${p.g + p.r + p.s}` }),
    text: (p) => `Ein Bügel für ein Rohr wird aus Rundstahl ${l(`∅${p.s} mm`)} gebogen. Innenradius ${l(`R = ${p.r} mm`)}, Gesamthöhe ${l(`h = ${p.g + p.r + p.s} mm`)}. Beide Schenkel sind gleich lang. a) Wie lang ist ein gerader Schenkel l_1? b) Wie lang ist der Bogen l_2 in der neutralen Faser? c) Wie lang ist der Zuschnitt L?`,
    asks: (p) => { const b = PI * (p.r + p.s / 2); return [num('a) l_1', p.g), num('b) l_2', b, { d: 1 }), num('c) L', 2 * p.g + b, { d: 1 })]; },
    fehler: (p) => { const b = PI * (p.r + p.s / 2); return [
      { ask: 0, v: p.g + p.s, msg: 'Oben liegt auch noch die Dicke des Stabs: h − R − s.' },
      { ask: 0, v: p.g + p.s / 2, msg: 'Die Höhe geht bis ganz aussen. Es fehlt die ganze Dicke s, nicht die halbe.' },
      { ask: 0, v: p.g + p.r + p.s, msg: 'Das ist die ganze Höhe. Der Bogen gehört nicht zum geraden Schenkel.' },
      { ask: 1, v: PI * p.r, msg: 'Das ist der Bogen ganz innen. Die neutrale Faser liegt um s : 2 weiter aussen.' },
      { ask: 1, v: PI * (p.r + p.s), msg: 'Das ist der Bogen ganz aussen. Die neutrale Faser liegt bei R + s : 2.' },
      { ask: 1, v: 2 * b, msg: 'Das ist ein ganzer Kreis. Der Bügel hat nur einen Halbkreis.' },
      { ask: 2, v: p.g + b, msg: 'Der Bügel hat zwei Schenkel.' },
      { ask: 2, v: 2 * p.g + 2 * b, msg: 'Nur ein Halbkreis, nicht ein ganzer Kreis.' },
      { ask: 2, v: 2 * (p.g + p.r + p.s) + b, msg: 'Die geraden Schenkel gehen nur bis zur Mitte des Bogens, nicht bis ganz oben.' },
    ]; },
    tipps: () => ['Zerleg den Bügel: Schenkel, Halbkreis, Schenkel.', 'Schenkel: von der Gesamthöhe den Radius R und die Dicke s abziehen.', 'Halbkreis in der neutralen Faser: l_2 = π · r_m mit r_m = R + s : 2'],
    loesung: (p) => { const b = PI * (p.r + p.s / 2); return [
      gg(`R = ${mm(p.r)}, s = ${mm(p.s)}, h = ${mm(p.g + p.r + p.s)}`, 'l_1, l_2, L'),
      Z(`l_1 = h − R − s = ${mm(p.g + p.r + p.s)} − ${mm(p.r)} − ${mm(p.s)}`, mm(p.g), 'a)'),
      Z(`r_m = R + [s|2] = ${mm(p.r)} + [${mm(p.s)}|2]`, mm(p.r + p.s / 2), 'b)'),
      Z(`l_2 = [π · r_m · 180°|180°] = π · ${mm(p.r + p.s / 2)}`, mm(b, 1)),
      Z(`L = 2 · l_1 + l_2 = 2 · ${mm(p.g)} + ${mm(b, 1)}`, mm(2 * p.g + b, 1), 'c)'),
    ]; },
  }),
  task({
    id: 'lg26', karte: 'gestreckt', stufe: 3, familie: 'kette', title: 'Haken mit geradem Ende', src: RB('47, Aufgaben 1 und 4'),
    gen: () => ({ r: rng(36, 50, 1), s: pick([8, 10, 12]), w: pick([130, 135, 140, 150, 160]), g1: rng(70, 100, 5), g2: rng(30, 60, 5) }),
    draw: (p) => B.haken({ ...p, t1: `l_1 = ${p.g1}`, t2: `l_3 = ${p.g2}`, tr: `R${p.r}`, ts: `∅${p.s}`, tw: `${p.w}°` }),
    text: (p) => `Ein Haken wird aus Rundstahl ${l(`∅${p.s} mm`)} gebogen: Schaft ${l(`l_1 = ${p.g1} mm`)}, Bogen mit Innenradius ${l(`R = ${p.r} mm`)} und Biegewinkel ${l(`α = ${p.w}°`)}, gerades Ende ${l(`l_3 = ${p.g2} mm`)}. a) Wie lang ist der Bogen l_2? b) Wie lang ist der Zuschnitt L? c) Wie viele Haken gibt ein 3 m langer Stab, wenn jeder Schnitt 2 mm breit ist?`,
    asks: (p) => { const b = (PI * (p.r + p.s / 2) * p.w) / 180, L = p.g1 + b + p.g2; return [num('a) l_2', b, { d: 1 }), num('b) L', L, { d: 1 }), stk('c) Anzahl Haken', Math.floor(3000 / (L + 2)))]; },
    fehler: (p) => { const B2 = (x: number) => (PI * x * p.w) / 180, b = B2(p.r + p.s / 2), L = p.g1 + b + p.g2, z = Math.floor(3000 / (L + 2)); return [
      { ask: 0, v: B2(p.r), msg: 'Mit dem Innenradius gerechnet. Die neutrale Faser liegt bei R + s : 2.' },
      { ask: 0, v: B2(p.r + p.s), msg: 'Mit dem Aussenradius gerechnet. Die neutrale Faser liegt bei R + s : 2.' },
      { ask: 0, v: b / 2, msg: 'Mit dem Radius teilst du durch 180°, nicht durch 360°.' },
      { ask: 0, v: PI * (p.r + p.s / 2), msg: 'Das wäre ein Halbkreis mit 180°. Der Winkelanteil stimmt nicht.' },
      { ask: 1, v: p.g1 + p.g2 + B2(p.r), msg: 'Der Bogen ist mit dem Innenradius gerechnet. Nimm r_m = R + s : 2.' },
      { ask: 1, v: p.g1 + b, msg: 'Das gerade Ende l_3 fehlt.' },
      { ask: 2, v: z + 1, msg: 'Aufgerundet. Der letzte Haken wäre zu kurz.' },
      { ask: 2, v: Math.floor(3000 / L), msg: 'Die Schnittbreite fehlt. Jeder Haken braucht L + 2 mm.' },
    ]; },
    tipps: () => ['Teil den Haken in drei Stücke: gerade, Bogen, gerade.', 'Bogen in der neutralen Faser: r_m = R + s : 2, dann l_2 = π · r_m · α : 180°', 'c) z = 3000 mm : (L + 2 mm), abrunden.'],
    loesung: (p) => { const r = p.r + p.s / 2, b = (PI * r * p.w) / 180, L = p.g1 + b + p.g2; return [
      `${eq(alsHtml(`r_m = R + [s|2] = ${mm(p.r)} + [${mm(p.s)}|2] = ${mm(r)}`))}`,
      Z(`l_2 = [π · r_m · α|180°] = [π · ${mm(r)} · ${p.w}°|180°]`, mm(b, 1), 'a)'),
      Z(`L = l_1 + l_2 + l_3 = ${mm(p.g1)} + ${mm(b, 1)} + ${mm(p.g2)}`, mm(L, 1), 'b)'),
      Z(`z = [3000 mm|${mm(L, 1)} + 2 mm] = ${fmt(3000 / (L + 2), 2)} → abrunden`, `${Math.floor(3000 / (L + 2))} Haken`, 'c)'),
    ]; },
  }),
  task({
    id: 'lg27', karte: 'gestreckt', stufe: 2, familie: 'fehler', title: 'Ring falsch abgelängt', src: K('Fehler finden'),
    gen: () => ({ d: rng(90, 200, 5), s: pick([12, 14, 16, 18, 20]), f: pick([0, 1, 2]), o: ord(3) }),
    draw: (p) => B.ring({ dm: p.d + p.s, s: p.s, w: p.f === 1 ? 359.6 : 352, aussen: false, td: `d = ${p.d}`, ts: `s = ${p.s}`, tw: '' }),
    text: (p) => {
      const z = [`l = π · ${p.d} mm = ${mm(PI * p.d, 1)}`, `l = π · ${p.d + 2 * p.s} mm = ${mm(PI * (p.d + 2 * p.s), 1)}`, `l = π · ${fmt(p.d + p.s / 2)} mm = ${mm(PI * (p.d + p.s / 2), 1)}`][p.f];
      return `Ein geschlossener Ring soll innen genau ${l(`d = ${p.d} mm`)} haben. Das Vierkantmaterial ist ${l(`s = ${p.s} mm`)} dick. Auf dem Arbeitsblatt steht: ${eq(z)}. Nach dem Biegen auf d ${p.f === 1 ? 'stossen die Enden aneinander, bevor der Ring rund ist. Der Stab ist zu lang' : 'berühren sich die Enden nicht. Der Stab ist zu kurz'}. Was ist falsch?`;
    },
    asks: (p) => {
      const x: [string, string][] = [
        ['mit dem Innendurchmesser gerechnet', `Dann stünde nach π die Zahl ${p.d}.`],
        ['mit dem Aussendurchmesser gerechnet', `Dann stünde nach π die Zahl ${p.d + 2 * p.s}.`],
        ['nur die halbe Dicke zum Durchmesser gezählt', `Dann stünde nach π die Zahl ${fmt(p.d + p.s / 2)}.`],
      ];
      const falsch = PI * [p.d, p.d + 2 * p.s, p.d + p.s / 2][p.f], r = PI * (p.d + p.s);
      return [W('a) Fehler', p.o[0], x[p.f][0], x.filter((_, i) => i !== p.f)), num('b) l richtig', r, { d: 1 }), num(`c) So viel ist der Stab zu ${p.f === 1 ? 'lang' : 'kurz'}`, Math.abs(falsch - r), { d: 1, tol: 0.02 })];
    },
    fehler: (p) => [
      { ask: 1, v: PI * p.d, msg: 'Das ist der Innenumfang. Nimm d_m = d + s.' },
      { ask: 1, v: PI * (p.d + 2 * p.s), msg: 'Das ist der Aussenumfang. Nimm d_m = d + s.' },
      { ask: 1, v: PI * (p.d + p.s / 2), msg: 'Beim Durchmesser kommt s : 2 auf beiden Seiten dazu, zusammen 1 · s.' },
      { ask: 2, v: p.f === 2 ? p.s / 2 : p.s, msg: 'So viel ist der Durchmesser falsch. Beim Umfang wirkt das π-mal.' },
    ],
    tipps: () => ['Welche Schicht im Stab behält beim Biegen ihre Länge?', 'd_m = d + s. Vergleiche mit der Zahl auf dem Arbeitsblatt.', 'c) Ein Fehler im Durchmesser wird im Umfang π-mal so gross.'],
    loesung: (p) => { const m = p.d + p.s, x = [p.d, p.d + 2 * p.s, p.d + p.s / 2][p.f]; return [
      `a) ${['Gerechnet ist der Umfang ganz innen. Dort wird das Material gestaucht.', 'Gerechnet ist der Umfang ganz aussen. Dort wird das Material gestreckt.', 'Die halbe Dicke gehört zum Radius. Beim Durchmesser kommt sie links und rechts dazu.'][p.f]} Massgebend ist die neutrale Faser.`,
      Z(`d_m = d + s = ${mm(p.d)} + ${mm(p.s)}`, mm(m), 'b)'),
      Z(`l = π · d_m = π · ${mm(m)}`, mm(PI * m, 1)),
      Z(`Δl = π · ${mm(Math.abs(m - x))}`, mm(PI * Math.abs(m - x), 1), 'c)'),
    ]; },
  }),
  task({
    id: 'lg28', karte: 'gestreckt', stufe: 3, familie: 'begruenden', title: 'Enge Biegung: Gilt die Mitte noch?', src: RB('47 und 243'),
    gen: () => ({ v: pick<[number, number, number]>([...V90, [6, 1, 3.8], [6, 1, 3.8], [6, 1, 3.8], [6, 1, 3.8], [6, 1, 3.8]]), l1: rng(18, 30, 1), l2: rng(24, 42, 1), o: ord(2) }),
    draw: (p) => B.blechwinkel({ l1: p.l1, l2: p.l2, r: p.v[0], s: p.v[1] }),
    text: (p) => `Ein Blechwinkel (90°) hat die Aussenmasse ${l(`l_1 = ${p.l1} mm`)} und ${l(`l_2 = ${p.l2} mm`)}, Biegeradius ${l(`r = ${fmt(p.v[0])} mm`)}, Dicke ${l(`s = ${fmt(p.v[1])} mm`)}. In der Tabelle steht dazu der Ausgleichswert ${l(`v = ${fmt(p.v[2])} mm`)}. a) Wie gross ist r : s? b) Was folgt daraus? c) Wie lang ist der Zuschnitt L?`,
    asks: (p) => { const q = p.v[0] / p.v[1]; const x: [string, string] = [q < 5 ? 'Faser verschoben: mit v rechnen' : 'Faser in der Mitte: mit Bogen rechnen', q < 5 ? 'Faser in der Mitte: mit Bogen rechnen' : 'Faser verschoben: mit v rechnen']; return [
      num('a) r : s', q, { unit: '', d: 2, tol: 0.01 }),
      W('b) Neutrale Faser', p.o[0], x[0], [[x[1], q < 5 ? 'Das gilt erst ab r : s = 5. Bei engen Radien rückt die neutrale Faser nach innen.' : 'Die Verschiebung zählt bei kleinen Radien, also bei r : s unter 5.']]),
      num('c) L', p.l1 + p.l2 - p.v[2], { d: 1, tol: 0.003 }),
    ]; },
    fehler: (p) => { const [r, s, v] = p.v, n = p.l1 + p.l2 - 2 * (r + s) + (PI / 2) * (r + s / 2); return [
      { ask: 0, v: s / r, msg: 'Umgekehrt: Radius durch Dicke.' },
      { ask: 2, v: p.l1 + p.l2, msg: 'Die Ecke ist so zu lang gerechnet. Aussenmasse minus Ausgleichswert v.' },
      { ask: 2, v: p.l1 + p.l2 + v, msg: 'v wird abgezogen, nicht dazugezählt.' },
      { ask: 2, v: n, msg: 'So rechnest du mit der Faser genau in der Mitte. Bei kleinem r : s stimmt das nicht. Nimm v.' },
      { ask: 2, v: p.l1 + p.l2 - 2 * v, msg: 'Es gibt nur eine Biegestelle. Also nur einmal v.' },
      { ask: 2, v: p.l1 + p.l2 - 2 * (r + s), msg: 'Das sind nur die geraden Schenkel. Der Bogen fehlt.' },
    ]; },
    tipps: () => ['Die Grenze ist r : s = 5.', 'Unter 5: L = l_1 + l_2 − n · v, mit n = Anzahl Biegestellen.', 'Ab 5: gerade Schenkel plus Viertelkreis mit r_m = r + s : 2.'],
    loesung: (p) => { const [r, s, v] = p.v, q = r / s, g = r + s; return q < 5 ? [
      Z(`[r|s] = [${mm(r)}|${mm(s)}]`, fmt(q, 2), 'a)'),
      'b) Das ist kleiner als 5. Die neutrale Faser liegt nicht mehr in der Mitte. Darum nimmst du den Ausgleichswert v.',
      Z(`L = l_1 + l_2 − n · v = ${mm(p.l1)} + ${mm(p.l2)} − 1 · ${mm(v)}`, mm(p.l1 + p.l2 - v, 1), 'c)'),
      'Mehr dazu steht im Kapitel «Biegen: Zuschnitt» in der Physik.',
    ] : [
      Z(`[r|s] = [${mm(r)}|${mm(s)}]`, fmt(q, 2), 'a)'),
      'b) Das ist nicht kleiner als 5. Die neutrale Faser liegt praktisch in der Mitte.',
      `c) Gerade Schenkel: ${eq(`${p.l1} mm − ${fmt(g)} mm = ${fmt(p.l1 - g)} mm`)} und ${eq(`${p.l2} mm − ${fmt(g)} mm = ${fmt(p.l2 - g)} mm`)}`,
      Z(`l_B = [π · r_m · 90°|180°] = [π · ${mm(r + s / 2)} · 90°|180°]`, mm((PI / 2) * (r + s / 2))),
      Z(`L = ${mm(p.l1 - g)} + ${mm((PI / 2) * (r + s / 2))} + ${mm(p.l2 - g)}`, mm(p.l1 + p.l2 - 2 * g + (PI / 2) * (r + s / 2), 1)),
      `Kontrolle mit der Tabelle: ${p.l1} + ${p.l2} − ${fmt(v)} = ${mm(p.l1 + p.l2 - v, 1)}. Beide Wege geben hier dasselbe.`,
    ]; },
  }),
  task({
    id: 'lg29', karte: 'gestreckt', stufe: 2, familie: 'kette', title: 'Draht für eine Druckfeder', src: TB('21 (Federdrahtlänge)'),
    gen: erst({ D: 24, d: 3, i: 6.5 }, () => ({ D: rng(16, 48, 1), d: pick([1.5, 2, 2.5, 3, 4]), i: pick([4.5, 5.5, 6.5, 7.5, 8.5]) })),
    draw: (p) => B.feder({ ...p, tD: `D = ${p.D}`, td: `∅${fmt(p.d)}` }),
    text: (p) => `Eine Druckfeder hat aussen ${l(`D = ${p.D} mm`)}. Der Draht ist ${l(`d = ${fmt(p.d)} mm`)} dick. Sie hat <b>i = ${fmt(p.i)}</b> federnde Windungen und an jedem Ende eine anliegende Windung. a) Wie gross ist der mittlere Windungsdurchmesser D_m? b) Wie lang ist der Draht? Die Steigung wird wie im Tabellenbuch nicht eingerechnet.`,
    asks: (p) => [num('a) D_m', p.D - p.d, { d: 1 }), num('b) l', PI * (p.D - p.d) * (p.i + 2), { d: 0 })],
    fehler: (p) => { const m = p.D - p.d; return [
      { ask: 0, v: p.D - 2 * p.d, msg: 'Das ist der Innendurchmesser. Bis zur Drahtmitte geht nur einmal d weg.' },
      { ask: 0, v: p.D - p.d / 2, msg: 'Links und rechts geht je d : 2 weg, zusammen 1 · d.' },
      { ask: 0, v: p.D + p.d, msg: 'D ist aussen gemessen. Zur Mitte wird es kleiner.' },
      { ask: 1, v: PI * m * p.i, msg: 'Die zwei Endwindungen fehlen: i + 2.' },
      { ask: 1, v: PI * m * (p.i + 1), msg: 'An jedem Ende liegt eine Windung an. Also + 2.' },
      { ask: 1, v: PI * p.D * (p.i + 2), msg: 'Mit dem Aussendurchmesser gerechnet. Nimm D_m, die Drahtmitte.' },
      { ask: 1, v: PI * p.D * p.i, msg: 'Nimm D_m statt D, und zähl die zwei Endwindungen dazu.' },
    ]; },
    tipps: () => ['Jede Windung ist ein Kreis mit dem mittleren Durchmesser.', 'D_m = D − d', 'l = π · D_m · (i + 2). Die 2 steht für die beiden Endwindungen.'],
    loesung: (p) => { const m = p.D - p.d; return [
      gg(`D = ${mm(p.D)}, d = ${mm(p.d)}, i = ${fmt(p.i)}`, 'D_m, l'),
      Z(`D_m = D − d = ${mm(p.D)} − ${mm(p.d)}`, mm(m), 'a)'),
      Z(`l = π · D_m · (i + 2) = π · ${mm(m)} · (${fmt(p.i)} + 2)`, mm(PI * m * (p.i + 2), 0), 'b)'),
      `Das sind rund ${fmt((PI * m * (p.i + 2)) / 1000, 2)} m Draht für eine einzige Feder.`,
    ]; },
  }),
];

export const AUFGABEN: Task[] = rein(LISTE);
