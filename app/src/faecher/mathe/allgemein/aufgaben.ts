// Aufgaben zum Kapitel «Allgemeine Berechnungen» (Paket P9, 11.12.2026).
// Quellen: Rechenbuch Metall S. 19–23, QN Koordinaten, Zeit- und Winkelberechnungen (BBZ BL). Eigene Werte und Texte.
// Prüfungsstil: geg / ges, Formel ohne Zahlen, Werte mit Einheit, Resultat doppelt unterstrichen.
import { task, type NumAsk, type Task } from '../../../core/types';
import { erst } from '../../../core/erst';
import { fmt, pick, rng } from '../../../core/zahl';
import { eq } from '../../../core/text';
import { ord, RF, W } from '../../maschinen/hilfe';
import { alsHtml, rechenweg, type Zeile } from '../formelsatz';
import { gg } from '../qn';
import { zeileHtml } from '../weg';
import * as B from './bilder';
import { dauerText, gms, hms, minuten, sek, stunden, uhrKurz, uhrText, zeiger } from './rechnen';

const RB = (s: string) => `nach Rechenbuch Metall, S. ${s}`;
const QN = (n: string) => `nach QN Koordinaten, Zeit- und Winkelberechnungen (BBZ BL), Aufgabe ${n}`;
const NB = ' ';
type X = [string, string];

/** Formeln ohne Zahlen, erste Zeile im Lösungsweg. */
const FO = (...f: string[]) => `Formel ohne Zahlen: ${f.map((x) => eq(alsHtml(x))).join(' und ')}`;
/** Rechenzeile. */
const Z = (t: string, vor = '') => `${vor ? `${vor} ` : ''}${eq(alsHtml(t))}`;
/** Resultat, doppelt unterstrichen. */
const E = (l: string, r: string, vor = '') => `${vor ? `${vor} ` : ''}${zeileHtml({ l, r, ergebnis: true })}`;
/** Wert mit Einheit (geschütztes Leerzeichen). */
const w = (v: number, e: string, d = 3) => `${fmt(v, d)}${NB}${e}`;
const num = (k: string, unit: string, v: number, d: number, o: Partial<NumAsk> = {}): NumAsk => ({ k, unit, v, d, ...o });
/** Ganze Zahl, genau. */
const ganz = (k: string, unit: string, v: number, o: Partial<NumAsk> = {}): NumAsk => ({ k, unit, v, d: 0, exakt: true, ...o });
/** Dezimalzahl mit absoluter Toleranz. */
const genau = (k: string, unit: string, v: number, d: number, abs: number): NumAsk => ({ k, unit, v, d, tol: abs / Math.abs(v) });
/** Zweistellig: 7 → «07». */
const z2 = (n: number) => String(n).padStart(2, '0');
const ganzZahl = (a: number, b: number) => rng(a, b, 1);
/** Franken mit Rappen: «413.10» wird «413,10». */
const chf = (v: number) => `CHF ${v.toFixed(2).replace('.', ',')}`;

/** Fehlwerte, die zu nahe an der Lösung liegen, doppelt oder nicht positiv sind, fallen weg. */
const klar = (ts: Task[]): Task[] => ts.map((t) => (t.fehler ? {
  ...t,
  fehler: (p) => {
    const a = t.asks(p), out: { ask: number; v: number; msg: string }[] = [];
    for (const e of t.fehler!(p)) {
      const x = a[e.ask];
      if (!x || !('v' in x)) continue;
      const tol = Math.max(x.tol ?? 0.015, 1e-4);
      if (!Number.isFinite(e.v) || (e.v <= 0 && !x.neg) || e.v === 0) continue;
      if (Math.abs(e.v - x.v) <= 2 * tol * Math.abs(x.v)) continue;
      if (out.some((q) => q.ask === e.ask && Math.abs(q.v - e.v) <= 2 * tol * Math.abs(q.v))) continue;
      out.push(e);
    }
    return out;
  },
} : t));

// ================= Schlussrechnung =================
interface P1 { Am: number; m1: number; Em: number }
const ag1 = task<P1>({
  id: 'ag1', karte: 'schluss', stufe: 1, familie: 'rechnen', title: 'Distanzplatten wägen', src: RB('19'),
  gen: erst({ Am: 25, m1: 112, Em: 6 }, () => {
    const Am = pick([20, 25, 40, 50]);
    let Em = Am;
    while (Math.abs(Em / Am - 1) < 0.4) Em = ganzZahl(5, 90);
    return { Am, m1: rng(40, 160, 2), Em };
  }),
  draw: (p) => B.diagramm({ art: 'direkt', x1: p.Am, y1: p.Am * p.m1, x2: p.Em, y2: p.Em * p.m1, tx1: `${p.Am}`, ty1: fmt(p.Am * p.m1), tx2: `${p.Em}`, ty2: '?', ax: 'Anzahl Platten', ay: 'Masse in g' }),
  text: (p) => `${p.Am} gleiche Distanzplatten aus Stahl wiegen zusammen ${w(p.Am * p.m1, 'g')}. Wie schwer sind ${p.Em} Platten?<br>${gg(`A_m = ${p.Am} Stück, A_w = ${w(p.Am * p.m1, 'g')}, E_m = ${p.Em} Stück`, 'a) Masse von 1 Platte in g, b) E_w in g')}`,
  asks: (p) => [num('a) 1 Platte', 'g', p.m1, 1), num('b) E_w', 'g', p.m1 * p.Em, 0)],
  fehler: (p) => [
    { ask: 0, v: p.Am / (p.Am * p.m1), msg: 'Umgekehrt geteilt. Gramm pro Stück heisst: Masse durch Stückzahl.' },
    { ask: 1, v: (p.Am * p.Am * p.m1) / p.Em, msg: 'Das ist indirekt gerechnet. Mehr Platten sind schwerer: direkt proportional, also mal E_m.' },
    { ask: 1, v: p.Am * p.m1 * p.Em, msg: 'Zuerst auf 1 Stück schliessen: Die ganze Masse durch A_m teilen. Erst dann mal E_m.' },
  ],
  tipps: () => ['Mehr Platten sind schwerer. Doppelt so viele → doppelt so schwer: direkt proportional.', '1. Schritt: Masse von 1 Platte = A_w : A_m.', '2. Schritt: Masse von 1 Platte mal die Endmenge E_m.'],
  loesung: (p) => [FO('E_w = [A_w|A_m] · E_m'),
    gg(`A_m = ${p.Am} Stück, A_w = ${w(p.Am * p.m1, 'g')}, E_m = ${p.Em} Stück`, 'E_w'),
    E('1 Platte', `[${w(p.Am * p.m1, 'g')}|${p.Am} Stück] = ${w(p.m1, 'g/Stück')}`, 'a)'),
    Z(`E_w = ${w(p.m1, 'g/Stück')} · ${p.Em} Stück`, 'b)'), E('E_w', w(p.m1 * p.Em, 'g')),
    'Im Diagramm liegen alle Werte auf einer Geraden durch den Nullpunkt.'],
  loesungsbild: (p) => B.diagramm({ art: 'direkt', x1: p.Am, y1: p.Am * p.m1, x2: p.Em, y2: p.Em * p.m1, tx1: `${p.Am}`, ty1: fmt(p.Am * p.m1), tx2: `${p.Em}`, ty2: `*${fmt(p.Em * p.m1)}`, ax: 'Anzahl Platten', ay: 'Masse in g' }),
});

interface P2 { Am: number; Aw: number; Em: number }
const ag2 = task<P2>({
  id: 'ag2', karte: 'schluss', stufe: 1, familie: 'rechnen', title: 'Mehr Leute, weniger Zeit', src: RB('19'),
  gen: erst({ Am: 4, Aw: 3, Em: 6 }, () => {
    const Am = pick([2, 3, 4, 5, 6]);
    let Em = Am;
    while (Math.abs(Em / Am - 1) < 0.4) Em = pick([2, 3, 4, 5, 6, 8, 10]);
    return { Am, Aw: pick([2, 3, 4, 5, 6, 8, 9, 10, 12]), Em };
  }),
  draw: (p) => B.diagramm({ art: 'indirekt', x1: p.Am, y1: p.Aw, x2: p.Em, y2: (p.Am * p.Aw) / p.Em, tx1: `${p.Am}`, ty1: `${p.Aw}`, tx2: `${p.Em}`, ty2: '?', ax: 'Anzahl Mitarbeitende', ay: 'Zeit in h' }),
  text: (p) => `${p.Am} Mitarbeitende montieren eine Serie Ständerbohrmaschinen in ${w(p.Aw, 'h')}. Wie lange brauchen ${p.Em} Mitarbeitende für die gleiche Serie? Alle arbeiten gleich schnell.<br>${gg(`A_m = ${p.Am} Personen, A_w = ${w(p.Aw, 'h')}, E_m = ${p.Em} Personen`, 'a) Zeit für 1 Person in h, b) E_w in h')}`,
  asks: (p) => [num('a) 1 Person', 'h', p.Am * p.Aw, 0), num('b) E_w', 'h', (p.Am * p.Aw) / p.Em, 2)],
  fehler: (p) => [
    { ask: 0, v: p.Aw / p.Am, msg: 'Eine Person allein braucht länger, nicht weniger lang. Darum mal A_m rechnen.' },
    { ask: 1, v: (p.Aw / p.Am) * p.Em, msg: 'Das ist direkt gerechnet. Mehr Leute brauchen weniger Zeit: indirekt proportional.' },
  ],
  tipps: () => ['Mehr Leute → weniger Zeit. Doppelt so viele Leute → halb so lange: indirekt proportional.', '1. Schritt: Eine Person allein braucht A_m · A_w.', '2. Schritt: Diese Zeit durch die neue Anzahl E_m teilen.'],
  loesung: (p) => [FO('E_w = [A_m · A_w|E_m]'),
    gg(`A_m = ${p.Am} Personen, A_w = ${w(p.Aw, 'h')}, E_m = ${p.Em} Personen`, 'E_w'),
    E('1 Person', `${p.Am} · ${w(p.Aw, 'h')} = ${w(p.Am * p.Aw, 'h')}`, 'a)'),
    Z(`E_w = [${p.Am} · ${w(p.Aw, 'h')}|${p.Em}]`, 'b)'), E('E_w', w((p.Am * p.Aw) / p.Em, 'h', 2)),
    `Probe: Das Produkt bleibt gleich. ${p.Am} · ${fmt(p.Aw)} = ${p.Em} · ${fmt((p.Am * p.Aw) / p.Em, 3)} = ${fmt(p.Am * p.Aw)}. Im Diagramm entsteht eine Hyperbel.`],
  loesungsbild: (p) => B.diagramm({ art: 'indirekt', x1: p.Am, y1: p.Aw, x2: p.Em, y2: (p.Am * p.Aw) / p.Em, tx1: `${p.Am}`, ty1: `${p.Aw}`, tx2: `${p.Em}`, ty2: `*${fmt((p.Am * p.Aw) / p.Em, 2)}`, ax: 'Anzahl Mitarbeitende', ay: 'Zeit in h' }),
});

const ART = ['direkt proportional', 'indirekt proportional', 'nicht proportional'];
const SIT: [string, 0 | 1 | 2, string][] = [
  ['Gleiche Schrauben: Anzahl und Preis', 0, 'Doppelt so viele Schrauben kosten doppelt so viel.'],
  ['Gleicher Auftrag: Anzahl Arbeiter und Arbeitszeit', 1, 'Doppelt so viele Leute brauchen halb so lange.'],
  ['Gleicher Flachstahl: Länge und Masse', 0, 'Ein doppelt so langes Stück ist doppelt so schwer.'],
  ['Gleiche Strecke: Geschwindigkeit und Fahrzeit', 1, 'Doppelt so schnell heisst halb so lange unterwegs.'],
  ['Gleiche Masse Draht: Querschnitt und Länge', 1, 'Doppelter Querschnitt gibt bei gleicher Masse nur die halbe Länge.'],
  ['Gleiche Drehzahl: Laufzeit und Anzahl Umdrehungen', 0, 'In der doppelten Zeit dreht die Welle doppelt so oft.'],
  ['Lernende: Alter und Körpergrösse', 2, 'Mit 20 Jahren ist man nicht doppelt so gross wie mit 10. Es gibt keine feste Regel.'],
  ['Gleicher Tank: Anzahl Pumpen und Zeit zum Leeren', 1, 'Doppelt so viele Pumpen leeren den Tank in der halben Zeit.'],
  ['Taxi mit Grundtaxe: Strecke und Fahrpreis', 2, 'Wegen der Grundtaxe kostet die doppelte Strecke nicht genau das Doppelte.'],
  ['Velotour: Länge der Strecke und Höhe des Passes', 2, 'Die Höhe hängt von der Landschaft ab, nicht von der Länge.'],
];
interface P3 { i: number[]; o: number[][]; c?: number }
/** Aussagen zu c): [Text, wahr, Begründung]. */
const AUS3: [string, boolean, string][] = [
  ['Bei direkter Proportionalität ist der Quotient aus Wert und Menge immer gleich.', true, 'Stimmt: 2800 g : 25 Stück = 112 g/Stück, 672 g : 6 Stück = 112 g/Stück. Indirekt bleibt dagegen das Produkt gleich.'],
  ['Bei indirekter Proportionalität ist der Quotient aus Wert und Menge immer gleich.', false, 'Indirekt bleibt das Produkt gleich: 4 · 3 h = 6 · 2 h = 12 h. Der Quotient bleibt bei direkter Proportionalität gleich.'],
  ['Bei indirekter Proportionalität ist das Produkt aus Menge und Wert immer gleich.', true, 'Stimmt: 4 Mitarbeiter · 3 h = 6 Mitarbeiter · 2 h = 12 h. Direkt bleibt dagegen der Quotient gleich.'],
  ['Bei direkter Proportionalität ist das Produkt aus Menge und Wert immer gleich.', false, 'Direkt bleibt der Quotient gleich: 2800 g : 25 = 672 g : 6 = 112 g. Das Produkt bleibt bei indirekter Proportionalität gleich.'],
];
const sitFrage = (k: string, i: number, o: number[]) => {
  const [, a, warum] = SIT[i];
  return W(k, o, ART[a], [0, 1, 2].filter((j) => j !== a).map((j): X => [ART[j], `Nein. ${warum}`]));
};
const ag3 = task<P3>({
  id: 'ag3', karte: 'schluss', stufe: 1, familie: 'begruenden', title: 'Direkt, indirekt oder gar nicht?', src: 'Kreativ · Test mit «doppelt so viel»',
  gen: erst({ i: [1, 8], o: ord(3, 3), c: 0 }, () => {
    const a = ganzZahl(0, SIT.length - 1);
    let b = a;
    while (b === a) b = ganzZahl(0, SIT.length - 1);
    return { i: [a, b], o: ord(3, 3), c: ganzZahl(0, AUS3.length - 1) };
  }),
  draw: () => B.zweiKurven(),
  text: (p) => `Wie hängen die beiden Grössen zusammen?<br>a) ${SIT[p.i[0]][0]}<br>b) ${SIT[p.i[1]][0]}`,
  asks: (p) => [sitFrage('a)', p.i[0], p.o[0]), sitFrage('b)', p.i[1], p.o[1]),
    RF(`c) «${AUS3[p.c ?? 0][0]}»`, AUS3[p.c ?? 0][1], AUS3[p.c ?? 0][2])],
  tipps: () => ['Mach den Test: Verdopple die erste Grösse. Was passiert mit der zweiten?', 'Doppelt → doppelt: direkt. Doppelt → halb: indirekt.', 'Passt weder das eine noch das andere genau, ist es nicht proportional. Dann geht kein Dreisatz.'],
  loesung: (p) => [
    `a) ${SIT[p.i[0]][0]}: <b>${ART[SIT[p.i[0]][1]]}</b>. ${SIT[p.i[0]][2]}`,
    `b) ${SIT[p.i[1]][0]}: <b>${ART[SIT[p.i[1]][1]]}</b>. ${SIT[p.i[1]][2]}`,
    `c) <b>${AUS3[p.c ?? 0][1] ? 'Richtig' : 'Falsch'}</b>. Direkt: der Quotient bleibt gleich (Gerade durch null). Indirekt: das Produkt bleibt gleich (Hyperbel).`,
  ],
});

interface P4 { n1: number; t1: number; q: number; n2: number; t2: number }
const v1 = (p: P4) => p.n1 * p.t1 * p.q, v2 = (p: P4) => p.n2 * p.t2 * p.q;
const ag4 = task<P4>({
  id: 'ag4', karte: 'schluss', stufe: 3, familie: 'kette', title: 'Notstrom: zwei Grössen ändern sich', src: RB('19, Aufgabe 3'),
  gen: erst({ n1: 2, t1: 3, q: 20, n2: 3, t2: 4 }, () => {
    const n1 = ganzZahl(2, 4);
    let n2 = n1;
    while (n2 === n1) n2 = ganzZahl(2, 6);
    const p = { n1, t1: pick([2, 3, 4, 5, 6]), q: pick([8, 10, 12, 15, 20, 25]), n2, t2: rng(2, 10, 0.5) };
    return v1(p) === v2(p) ? { ...p, t2: p.t2 + 0.5 } : p;
  }),
  draw: (p) => B.dreisatz({ kopf: ['Aggregate', 'Kraftstoff', 'Zeit'], zeilen: [[`${p.n1}`, w(v1(p), 'l'), w(p.t1, 'h')], [`${p.n2}`, w(v2(p), 'l'), '?']] }),
  text: (p) => `${p.n1} gleiche Notstromaggregate verbrauchen in ${w(p.t1, 'h')} zusammen ${w(v1(p), 'l')} Diesel. Wie lange laufen ${p.n2} Aggregate mit einem Vorrat von ${w(v2(p), 'l')}?<br>${gg(`n_1 = ${p.n1}, t_1 = ${w(p.t1, 'h')}, V_1 = ${w(v1(p), 'l')}, n_2 = ${p.n2}, V_2 = ${w(v2(p), 'l')}`, 'a) Verbrauch q von 1 Aggregat in 1 h, b) t_2 in h')}`,
  asks: (p) => [num('a) q', 'l/h', p.q, 1), num('b) t_2', 'h', p.t2, 2)],
  fehler: (p) => [
    { ask: 0, v: v1(p) / p.n1, msg: 'Das braucht 1 Aggregat in der ganzen Zeit t_1. Noch durch die Stunden teilen.' },
    { ask: 0, v: v1(p) / p.t1, msg: 'Das brauchen alle Aggregate zusammen in 1 h. Noch durch die Anzahl teilen.' },
    { ask: 1, v: p.t1 * (v2(p) / v1(p)) * (p.n2 / p.n1), msg: 'Mehr Aggregate verbrauchen mehr pro Stunde. Der Vorrat reicht weniger lang: Die Anzahl ist indirekt proportional zur Zeit.' },
    { ask: 1, v: p.t1 * (v2(p) / v1(p)), msg: 'Du hast nur den Vorrat berücksichtigt. Auch die Anzahl Aggregate hat sich geändert.' },
  ],
  tipps: () => ['Zwei Grössen ändern sich. Schliesse zuerst auf 1 Aggregat und 1 Stunde.', 'q = V_1 : (n_1 · t_1).', 'Dann: t_2 = V_2 : (n_2 · q). Mehr Vorrat → länger (direkt), mehr Aggregate → kürzer (indirekt).'],
  loesung: (p) => [FO('q = [V_1|n_1 · t_1]', 't_2 = [V_2|n_2 · q]'),
    gg(`n_1 = ${p.n1}, t_1 = ${w(p.t1, 'h')}, V_1 = ${w(v1(p), 'l')}, n_2 = ${p.n2}, V_2 = ${w(v2(p), 'l')}`, 'q, t_2'),
    Z(`q = [${w(v1(p), 'l')}|${p.n1} · ${w(p.t1, 'h')}]`, 'a)'), E('q', w(p.q, 'l/h')),
    Z(`t_2 = [${w(v2(p), 'l')}|${p.n2} · ${w(p.q, 'l/h')}]`, 'b)'), E('t_2', w(p.t2, 'h', 2)),
    `In einem Schritt: ${eq(alsHtml('t_2 = t_1 · [V_2|V_1] · [n_1|n_2]'))}. Der Vorrat steht oben (direkt), die Anzahl unten (indirekt).`],
  loesungsbild: (p) => B.dreisatz({ kopf: ['Aggregate', 'Kraftstoff', 'Zeit'], zeilen: [[`${p.n1}`, w(v1(p), 'l'), w(p.t1, 'h')], [`${p.n2}`, w(v2(p), 'l'), `*${w(p.t2, 'h', 2)}`]], bezug: ['indirekt', 'direkt'] }),
});

interface P5 { n1: number; t1: number; t2: number }
const x5 = (p: P5) => (p.n1 * p.t1) / p.t2;
const ag5 = task<P5>({
  id: 'ag5', karte: 'schluss', stufe: 2, familie: 'umgekehrt', title: 'Wie viele Prüfer braucht es?', src: RB('19, Aufgabe 5'),
  gen: erst({ n1: 3, t1: 14, t2: 8 }, () => {
    for (;;) {
      const p = { n1: ganzZahl(2, 5), t1: ganzZahl(8, 24), t2: ganzZahl(3, 12) };
      const x = x5(p);
      if (x > p.n1 + 0.3 && Math.abs(x - Math.round(x)) > 0.05) return p;
    }
  }),
  draw: (p) => B.diagramm({ art: 'indirekt', x1: p.n1, y1: p.t1, x2: x5(p), y2: p.t2, tx1: `${p.n1}`, ty1: `${p.t1}`, tx2: '?', ty2: `${p.t2}`, ax: 'Anzahl Prüfer', ay: 'Zeit in h' }),
  text: (p) => `In der Qualitätskontrolle brauchen ${p.n1} Prüfer ${w(p.t1, 'h')} für eine Prüfung. Der Kunde will das Resultat in höchstens ${w(p.t2, 'h')}. Wie viele Prüfer musst du einsetzen?<br>${gg(`A_m = ${p.n1} Prüfer, A_w = ${w(p.t1, 'h')}, E_w = ${w(p.t2, 'h')}`, 'a) E_m gerechnet, b) Prüfer, die du einsetzt')}`,
  asks: (p) => [num('a) E_m gerechnet', 'Prüfer', x5(p), 2), ganz('b) einsetzen', 'Prüfer', Math.ceil(x5(p)))],
  fehler: (p) => [
    { ask: 0, v: (p.n1 * p.t2) / p.t1, msg: 'Das ist direkt gerechnet. Weniger Zeit braucht mehr Leute: indirekt proportional.' },
    { ask: 1, v: Math.floor(x5(p)), msg: `Mit ${Math.floor(x5(p))} Prüfern dauert es ${w((p.n1 * p.t1) / Math.floor(x5(p)), 'h', 2)}. Das ist zu lang. Bei Personen rundet man auf.` },
  ],
  tipps: () => ['Weniger Zeit → mehr Leute. Das ist indirekt proportional.', 'Eine Person allein bräuchte A_m · A_w Stunden.', 'E_m = A_m · A_w : E_w. Eine halbe Person gibt es nicht: aufrunden.'],
  loesung: (p) => [FO('E_m = [A_m · A_w|E_w]'),
    gg(`A_m = ${p.n1} Prüfer, A_w = ${w(p.t1, 'h')}, E_w = ${w(p.t2, 'h')}`, 'E_m'),
    Z(`E_m = [${p.n1} Prüfer · ${w(p.t1, 'h')}|${w(p.t2, 'h')}]`, 'a)'), E('E_m', `${fmt(x5(p), 2)} Prüfer`),
    `b) ${fmt(x5(p), 2)} Prüfer gibt es nicht. Mit ${Math.floor(x5(p))} Prüfern reicht die Zeit nicht. Darum aufrunden: <b>${Math.ceil(x5(p))} Prüfer</b>. Sie brauchen ${w((p.n1 * p.t1) / Math.ceil(x5(p)), 'h', 2)}.`],
  loesungsbild: (p) => B.diagramm({ art: 'indirekt', x1: p.n1, y1: p.t1, x2: x5(p), y2: p.t2, tx1: `${p.n1}`, ty1: `${p.t1}`, tx2: `*${fmt(x5(p), 2)}`, ty2: `${p.t2}`, ax: 'Anzahl Prüfer', ay: 'Zeit in h' }),
});

// ================= Prozentrechnung =================
interface P6 { G: number; Ps: number; G2: number; Pw2: number }
const ag6 = task<P6>({
  id: 'ag6', karte: 'prozent', stufe: 1, familie: 'rechnen', title: 'Ausschuss: Prozentwert und Prozentsatz', src: RB('20'),
  gen: erst({ G: 1200, Ps: 2.5, G2: 600, Pw2: 17 }, () => ({ G: rng(400, 3000, 200), Ps: pick([1.5, 2, 2.5, 3, 3.5, 4, 5]), G2: rng(300, 1000, 50), Pw2: ganzZahl(5, 40) })),
  draw: (p) => B.prozentBalken({ oben: `G_w = ${p.G} Stück = 100 %`, teile: [{ v: p.Ps, t: 'Ausschuss P_w = ?', p: `${fmt(p.Ps)} %` }, { v: 100 - p.Ps, t: 'Gutteile', p: `${fmt(100 - p.Ps)} %` }] }),
  text: (p) => `a) In einer Serie von ${p.G} Zahnriemen rechnet man mit ${w(p.Ps, '%')} Ausschuss. Wie viele Stück sind das?<br>b) Von ${p.G2} anderen Riemen sind ${p.Pw2} Stück Ausschuss. Wie viel Prozent sind das?<br>${gg(`a) G_w = ${p.G} Stück, P_s = ${w(p.Ps, '%')} · b) G_w = ${p.G2} Stück, P_w = ${p.Pw2} Stück`, 'a) P_w, b) P_s')}`,
  asks: (p) => [num('a) P_w', 'Stück', (p.G * p.Ps) / 100, 0), num('b) P_s', '%', (100 / p.G2) * p.Pw2, 2)],
  fehler: (p) => [
    { ask: 0, v: p.G * p.Ps, msg: 'Du hast nicht durch 100 % geteilt.' },
    { ask: 0, v: p.G / p.Ps, msg: 'Grundwert durch 100 %, dann mal den Prozentsatz. Nicht durch den Prozentsatz teilen.' },
    { ask: 0, v: p.G - (p.G * p.Ps) / 100, msg: 'Das sind die Gutteile. Gefragt ist der Ausschuss.' },
    { ask: 1, v: p.Pw2 / p.G2, msg: 'Das ist der Anteil als Dezimalzahl. Mal 100 % rechnen.' },
    { ask: 1, v: p.G2 / p.Pw2, msg: 'Umgekehrt geteilt. Teil durch Ganzes, dann mal 100 %.' },
  ],
  tipps: () => ['Der Grundwert G_w ist das Ganze = 100 %.', 'Prozentwert: zuerst 1 % ausrechnen (G_w : 100 %), dann mal P_s.', 'Prozentsatz: Teil durch Ganzes, mal 100 %.'],
  loesung: (p) => [FO('P_w = [G_w|100 %] · P_s', 'P_s = [100 %|G_w] · P_w'),
    Z(`P_w = [${p.G} Stück|100 %] · ${w(p.Ps, '%')}`, 'a)'), E('P_w', `${fmt((p.G * p.Ps) / 100)} Stück`),
    Z(`P_s = [100 %|${p.G2} Stück] · ${p.Pw2} Stück`, 'b)'), E('P_s', w((100 / p.G2) * p.Pw2, '%', 2))],
  loesungsbild: (p) => B.prozentBalken({ oben: `G_w = ${p.G} Stück = 100 %`, teile: [{ v: p.Ps, t: `*Ausschuss ${fmt((p.G * p.Ps) / 100)} Stück`, p: `${fmt(p.Ps)} %` }, { v: 100 - p.Ps, t: `Gutteile ${fmt(p.G - (p.G * p.Ps) / 100)} Stück`, p: `${fmt(100 - p.Ps)} %` }] }),
});

interface P7 { Pw: number; Ps: number }
const g7 = (p: P7) => (100 / p.Ps) * p.Pw;
const ag7 = task<P7>({
  id: 'ag7', karte: 'prozent', stufe: 2, familie: 'umgekehrt', title: 'Leck: Wie viel war im Behälter?', src: RB('20, Beispiel 3'),
  gen: erst({ Pw: 38.84, Ps: 16 }, () => { const Ps = pick([5, 8, 12, 15, 16, 20, 24, 25, 30]); return { Ps, Pw: Math.round(rng(120, 480, 0.25) * Ps) / 100 }; }),
  draw: (p) => B.prozentBalken({ oben: 'G_w = ? = 100 %', teile: [{ v: p.Ps, t: `ausgelaufen ${w(p.Pw, 'l', 2)}`, p: `${p.Ps} %` }, { v: 100 - p.Ps, t: 'Rest ?', p: `${100 - p.Ps} %` }] }),
  text: (p) => `Ein beschädigter Ölbehälter hat ${w(p.Pw, 'l', 2)} verloren. Das sind ${p.Ps} % des Inhalts. Wie viel Öl war im Behälter, und wie viel ist noch drin?<br>${gg(`P_w = ${w(p.Pw, 'l', 2)}, P_s = ${p.Ps} %`, 'a) G_w in l, b) Rest in l')}`,
  asks: (p) => [num('a) G_w', 'l', g7(p), 2), num('b) Rest', 'l', g7(p) - p.Pw, 2)],
  fehler: (p) => [
    { ask: 0, v: (p.Pw * p.Ps) / 100, msg: `Das wären ${p.Ps} % von ${w(p.Pw, 'l', 2)}. Die ${w(p.Pw, 'l', 2)} sind aber schon die ${p.Ps} %. Gesucht ist das Ganze.` },
    { ask: 0, v: p.Pw * 100, msg: 'Nach dem Mal 100 % fehlt noch das Teilen durch P_s.' },
    { ask: 0, v: p.Pw + (p.Pw * p.Ps) / 100, msg: 'Der Verlust ist nicht 100 %. Rechne zuerst 1 % aus: P_w : P_s.' },
    { ask: 1, v: g7(p), msg: 'Das ist der volle Behälter. Davon geht der Verlust noch weg.' },
    { ask: 1, v: p.Pw, msg: 'Das ist der Verlust. Gefragt ist, was noch im Behälter ist.' },
  ],
  tipps: () => ['Die ausgelaufene Menge ist der Prozentwert P_w. Gesucht ist das Ganze (100 %).', '1 % sind P_w : P_s. Das Ganze ist 100-mal so viel.', 'G_w = 100 % : P_s · P_w. Rest = G_w − P_w.'],
  loesung: (p) => [FO('G_w = [100 %|P_s] · P_w'),
    gg(`P_w = ${w(p.Pw, 'l', 2)}, P_s = ${p.Ps} %`, 'G_w, Rest'),
    Z(`G_w = [100 %|${p.Ps} %] · ${w(p.Pw, 'l', 2)}`, 'a)'), E('G_w', w(g7(p), 'l', 2)),
    E('Rest', `${w(g7(p), 'l', 2)} − ${w(p.Pw, 'l', 2)} = ${w(g7(p) - p.Pw, 'l', 2)}`, 'b)'),
    `Kontrolle: Der Rest sind ${100 - p.Ps} % von ${w(g7(p), 'l', 2)}.`],
  loesungsbild: (p) => B.prozentBalken({ oben: `*G_w = ${w(g7(p), 'l', 2)} = 100 %`, teile: [{ v: p.Ps, t: `ausgelaufen ${w(p.Pw, 'l', 2)}`, p: `${p.Ps} %` }, { v: 100 - p.Ps, t: `*Rest ${w(g7(p) - p.Pw, 'l', 2)}`, p: `${100 - p.Ps} %` }] }),
});

interface P8 { R2: number; p: number }
const r8 = (p: P8) => p.R2 / (1 + p.p / 100);
const ag8 = task<P8>({
  id: 'ag8', karte: 'prozent', stufe: 2, familie: 'umgekehrt', title: 'Vergütet: Wie fest war der Stahl vorher?', src: RB('20, Aufgabe 5'),
  gen: erst({ R2: 1250, p: 42 }, () => { const p = ganzZahl(20, 60); return { p, R2: Math.round((rng(500, 1000, 10) * (1 + p / 100)) / 10) * 10 }; }),
  draw: (p) => B.kette({ stufen: [{ v: 100, t: 'vorher: R_m1 = ? (100 %)' }, { v: 100 + p.p, t: `nachher: R_m2 = ${p.R2} N/mm² (${100 + p.p} %)` }], schritte: [`+ ${p.p} %`] }),
  text: (p) => `Durch Vergüten steigt die Zugfestigkeit eines Stahls um ${p.p} % auf ${p.R2} N/mm². Wie gross war sie vorher?<br>${gg(`R_m2 = ${p.R2} N/mm², Zunahme ${p.p} %`, 'R_m1 in N/mm²')}`,
  asks: (p) => [num('R_m1', 'N/mm²', r8(p), 1)],
  fehler: (p) => [
    { ask: 0, v: p.R2 * (1 - p.p / 100), msg: `Die ${p.p} % beziehen sich auf den alten Wert. Der neue Wert ist 100 % + ${p.p} % = ${100 + p.p} %, nicht 100 %.` },
    { ask: 0, v: p.R2 - p.p, msg: 'Prozent sind keine N/mm². Der neue Wert entspricht 100 % + Zunahme.' },
    { ask: 0, v: (p.R2 * 100) / p.p, msg: `${p.R2} N/mm² sind nicht ${p.p} %, sondern ${100 + p.p} %.` },
  ],
  tipps: () => ['Der alte Wert ist der Grundwert = 100 %.', `Der neue Wert ist der vermehrte Grundwert: 100 % + Zunahme.`, 'R_m1 = R_m2 · 100 % : (100 % + P_s)'],
  loesung: (p) => [FO('R_m1 = [100 %|100 % + P_s] · R_m2'),
    gg(`R_m2 = ${p.R2} N/mm², P_s = ${p.p} %`, 'R_m1'),
    `Der neue Wert entspricht 100 % + ${p.p} % = ${100 + p.p} %.`,
    Z(`R_m1 = [100 %|${100 + p.p} %] · ${p.R2} N/mm²`), E('R_m1', w(r8(p), 'N/mm²', 1)),
    `Probe: ${fmt(r8(p), 1)} · ${fmt(1 + p.p / 100, 2)} = ${p.R2}. Falle: ${p.R2} − ${p.p} % gibt ${fmt(p.R2 * (1 - p.p / 100), 1)}. Das ist falsch, weil die ${p.p} % vom kleineren alten Wert gerechnet sind.`],
  loesungsbild: (p) => B.kette({ stufen: [{ v: 100, t: `*vorher: R_m1 = ${fmt(r8(p), 1)} N/mm² (100 %)` }, { v: 100 + p.p, t: `nachher: R_m2 = ${p.R2} N/mm² (${100 + p.p} %)` }], schritte: [`+ ${p.p} %`] }),
});

interface P9 { L: number; r: number }
const n9 = (p: P9) => p.L * (1 - p.r / 100), e9 = (p: P9) => n9(p) * 1.081;
const ag9 = task<P9>({
  id: 'ag9', karte: 'prozent', stufe: 2, familie: 'kette', title: 'Rabatt und Mehrwertsteuer', src: 'Kreativ · Einkauf in der Schweiz',
  gen: erst({ L: 486, r: 15 }, () => ({ L: rng(120, 960, 5), r: pick([5, 10, 12, 15, 20, 25]) })),
  draw: (p) => B.kette({ stufen: [{ v: p.L, t: `Listenpreis ${chf(p.L)}` }, { v: n9(p), t: 'nach Rabatt: CHF ?' }, { v: e9(p), t: 'mit MWST: CHF ?' }], schritte: [`− ${p.r} % Rabatt`, '+ 8,1 % MWST'] }),
  text: (p) => `Ein Messmittel-Set kostet laut Liste ${chf(p.L)} ohne MWST. Der Lehrbetrieb erhält ${p.r} % Rabatt. Auf den Preis nach Rabatt kommen 8,1 % Mehrwertsteuer.<br>${gg(`Listenpreis ${chf(p.L)}, Rabatt ${p.r} %, MWST 8,1 %`, 'a) Preis nach Rabatt, b) Endpreis mit MWST, je in CHF')}`,
  asks: (p) => [num('a) nach Rabatt', 'CHF', n9(p), 2, { tol: 0.0005 }), num('b) Endpreis', 'CHF', e9(p), 2, { tol: 0.0005 })],
  fehler: (p) => [
    { ask: 0, v: (p.L * p.r) / 100, msg: 'Das ist nur der Rabatt in CHF. Er wird vom Listenpreis abgezogen.' },
    { ask: 1, v: p.L * (1 - p.r / 100 + 0.081), msg: 'Prozente darf man hier nicht zusammenzählen: Die 8,1 % gelten auf den Preis nach Rabatt, nicht auf den Listenpreis.' },
    { ask: 1, v: n9(p) * 0.081, msg: 'Das ist nur die Mehrwertsteuer. Sie kommt zum Preis nach Rabatt dazu.' },
    { ask: 1, v: p.L * 1.081, msg: 'Der Rabatt fehlt. Zuerst den Rabatt abziehen, dann die MWST dazu.' },
  ],
  tipps: () => ['Zwei Schritte nacheinander. Jeder Schritt hat seinen eigenen Grundwert.', `Rabatt: Es bleiben 100 % − Rabatt vom Listenpreis.`, 'MWST: Der Preis nach Rabatt ist jetzt 100 %. Dazu kommen 8,1 %, also mal 1,081.'],
  loesung: (p) => [FO('P_N = P_L · [100 % − R|100 %]', 'P_E = P_N · [100 % + 8,1 %|100 %]'),
    gg(`P_L = ${chf(p.L)}, R = ${p.r} %`, 'P_N, P_E'),
    Z(`P_N = ${chf(p.L)} · [${100 - p.r} %|100 %]`, 'a)'), E('P_N', `${chf(n9(p))}`),
    Z(`P_E = ${chf(n9(p))} · [108,1 %|100 %]`, 'b)'), E('P_E', `${chf(e9(p))}`),
    'An der Kasse wird auf 5 Rappen gerundet. Für die Rechnung zählt der genaue Wert.'],
  loesungsbild: (p) => B.kette({ stufen: [{ v: p.L, t: `Listenpreis ${chf(p.L)}` }, { v: n9(p), t: `*nach Rabatt: ${chf(n9(p))}` }, { v: e9(p), t: `*mit MWST: ${chf(e9(p))}` }], schritte: [`− ${p.r} % Rabatt`, '+ 8,1 % MWST'] }),
});

const LEG = [
  { n: 'L-Sn63Pb37', a: 'Zinn', b: 'Blei', p: 63, wie: 'Sn63 heisst 63 % Zinn, Pb37 heisst 37 % Blei.' },
  { n: 'L-Sn60Pb40', a: 'Zinn', b: 'Blei', p: 60, wie: 'Sn60 heisst 60 % Zinn, Pb40 heisst 40 % Blei.' },
  { n: 'CuZn37', a: 'Kupfer', b: 'Zink', p: 63, wie: 'Zn37 heisst 37 % Zink. Kupfer ist der Rest: 100 % − 37 % = 63 %.' },
  { n: 'CuSn8', a: 'Kupfer', b: 'Zinn', p: 92, wie: 'Sn8 heisst 8 % Zinn. Kupfer ist der Rest: 100 % − 8 % = 92 %.' },
];
interface P10 { i: number; m: number }
const ag10 = task<P10>({
  id: 'ag10', karte: 'prozent', stufe: 1, familie: 'rechnen', title: 'Legierung mischen', src: RB('20, Aufgabe 6'),
  gen: erst({ i: 0, m: 150 }, () => ({ i: ganzZahl(0, LEG.length - 1), m: rng(20, 250, 5) })),
  draw: (p) => { const L = LEG[p.i]; return B.prozentBalken({ oben: `${L.n}: ${p.m} kg = 100 %`, teile: [{ v: L.p, t: `${L.a} ?`, p: `${L.p} %` }, { v: 100 - L.p, t: `${L.b} ?`, p: `${100 - L.p} %` }] }); },
  text: (p) => `In einer Schmelze sollen ${w(p.m, 'kg')} ${LEG[p.i].n} entstehen. Wie viel ${LEG[p.i].a} und wie viel ${LEG[p.i].b} braucht es?<br>${gg(`G_w = ${w(p.m, 'kg')}, Kurzname ${LEG[p.i].n}`, `a) m ${LEG[p.i].a}, b) m ${LEG[p.i].b}, je in kg`)}`,
  asks: (p) => [num(`a) ${LEG[p.i].a}`, 'kg', (p.m * LEG[p.i].p) / 100, 2), num(`b) ${LEG[p.i].b}`, 'kg', (p.m * (100 - LEG[p.i].p)) / 100, 2)],
  fehler: (p) => {
    const L = LEG[p.i];
    return [
      { ask: 0, v: (p.m * (100 - L.p)) / 100, msg: `Vertauscht. ${L.wie}` },
      { ask: 0, v: p.m * L.p, msg: 'Du hast nicht durch 100 % geteilt.' },
      { ask: 1, v: (p.m * L.p) / 100, msg: `Vertauscht. ${L.wie}` },
    ];
  },
  tipps: (p) => ['Die Zahl im Kurznamen steht hinter dem Element, zu dem sie gehört.', LEG[p.i].wie, 'P_w = G_w : 100 % · P_s. Probe: Beide Massen zusammen geben die ganze Schmelze.'],
  loesung: (p) => {
    const L = LEG[p.i], a = (p.m * L.p) / 100;
    return [FO('P_w = [G_w|100 %] · P_s'), L.wie,
      Z(`m_1 = [${w(p.m, 'kg')}|100 %] · ${L.p} %`, 'a)'), E('m_1', w(a, 'kg', 2)),
      Z(`m_2 = [${w(p.m, 'kg')}|100 %] · ${100 - L.p} %`, 'b)'), E('m_2', w(p.m - a, 'kg', 2)),
      `Probe: ${fmt(a, 2)} kg + ${fmt(p.m - a, 2)} kg = ${fmt(p.m)} kg.`];
  },
  loesungsbild: (p) => { const L = LEG[p.i], a = (p.m * L.p) / 100; return B.prozentBalken({ oben: `${L.n}: ${p.m} kg = 100 %`, teile: [{ v: L.p, t: `*${L.a} ${fmt(a, 2)} kg`, p: `${L.p} %` }, { v: 100 - L.p, t: `*${L.b} ${fmt(p.m - a, 2)} kg`, p: `${100 - L.p} %` }] }); },
});

interface P11 { s1: number; s2: number }
const m11 = (p: P11) => [p.s1 * 7.85, p.s2 * 2.7];
const ag11 = task<P11>({
  id: 'ag11', karte: 'prozent', stufe: 3, familie: 'kette', knobel: true, title: 'Gehäuse aus Aluminium statt Stahl', src: RB('20, Aufgabe 4'),
  gen: erst({ s1: 1, s2: 2 }, () => { const s1 = pick([0.8, 1, 1.25, 1.5, 2]); return { s1, s2: s1 * pick([1.5, 2, 2.5]) }; }),
  draw: (p) => B.kette({ stufen: [{ v: m11(p)[0], t: `Stahl ${fmt(p.s1, 2)} mm: m_1 = ? (100 %)` }, { v: m11(p)[1], t: `Aluminium ${fmt(p.s2, 2)} mm: m_2 = ?` }], schritte: ['− ? %'] }),
  text: (p) => `Ein Gehäuse aus ${w(p.s1, 'mm', 2)} Stahlblech (ρ = 7,85 kg/dm³) soll neu aus ${w(p.s2, 'mm', 2)} Aluminiumblech (ρ = 2,7 kg/dm³) entstehen. Die Blechfläche bleibt gleich. Rechne mit 1 m² Blech. Um wie viel Prozent wird das Gehäuse leichter?<br>${gg(`s_1 = ${w(p.s1, 'mm', 2)}, ρ_1 = 7,85 kg/dm³, s_2 = ${w(p.s2, 'mm', 2)}, ρ_2 = 2,7 kg/dm³, A = 1 m²`, 'a) m_1, b) m_2 in kg, c) Abnahme in %')}`,
  asks: (p) => [num('a) m_1', 'kg', m11(p)[0], 3), num('b) m_2', 'kg', m11(p)[1], 3), num('c) Abnahme', '%', (1 - m11(p)[1] / m11(p)[0]) * 100, 1)],
  fehler: (p) => [
    { ask: 0, v: p.s1 * 7.85 * 100, msg: '1 m² · 1 mm = 100 dm² · 0,01 dm = 1 dm³. Rechne die Einheiten nochmals nach.' },
    { ask: 1, v: p.s1 * 2.7, msg: 'Das Aluminiumblech ist dicker. Rechne mit seiner Dicke.' },
    { ask: 2, v: (m11(p)[1] / m11(p)[0]) * 100, msg: 'Das ist das neue Gewicht in Prozent. Die Abnahme ist 100 % minus diesen Wert.' },
    { ask: 2, v: (m11(p)[0] / m11(p)[1] - 1) * 100, msg: 'Der Grundwert (100 %) ist das alte Gewicht aus Stahl, nicht das neue.' },
    { ask: 2, v: (1 - 2.7 / 7.85) * 100, msg: 'Du hast nur die Dichten verglichen. Das Aluminiumblech ist aber dicker.' },
  ],
  tipps: () => ['Gleiche Fläche: Die Masse hängt nur von Dicke und Dichte ab.', '1 m² · 1 mm = 1 dm³. Also m = s (in mm) · ρ (in kg/dm³) für 1 m².', 'Abnahme in % = (m_1 − m_2) : m_1 · 100 %. Das alte Gewicht ist 100 %.'],
  loesung: (p) => {
    const [a, b] = m11(p);
    return [FO('m = A · s · ρ', 'P_s = [100 %|G_w] · P_w'),
      `1 m² mit ${fmt(p.s1, 2)} mm Dicke: V = 100 dm² · ${fmt(p.s1 / 100, 4)} dm = ${fmt(p.s1, 2)} dm³.`,
      E('m_1', `${fmt(p.s1, 2)} dm³ · 7,85 kg/dm³ = ${w(a, 'kg')}`, 'a)'),
      E('m_2', `${fmt(p.s2, 3)} dm³ · 2,7 kg/dm³ = ${w(b, 'kg')}`, 'b)'),
      Z(`P_s = [100 %|${w(a, 'kg')}] · (${w(a, 'kg')} − ${w(b, 'kg')})`, 'c)'), E('P_s', w((1 - b / a) * 100, '%', 1)),
      `Das Gehäuse wiegt noch ${fmt((b / a) * 100, 1)} % vom alten Gewicht.`];
  },
  loesungsbild: (p) => B.kette({ stufen: [{ v: m11(p)[0], t: `Stahl: m_1 = ${fmt(m11(p)[0], 3)} kg (100 %)` }, { v: m11(p)[1], t: `Aluminium: m_2 = ${fmt(m11(p)[1], 3)} kg` }], schritte: [`*− ${fmt((1 - m11(p)[1] / m11(p)[0]) * 100, 1)} %`] }),
});

const PAARE: [number, number][] = [[25, 20], [100, 50], [10, 10], [30, 30], [20, 15], [50, 50]];
interface P12 { G: number; p: number; c: number; o: number[][] }
const ag12 = task<P12>({
  id: 'ag12', karte: 'prozent', stufe: 2, familie: 'waswaere', title: 'Zuerst plus, dann minus gleich viel', src: 'Kreativ · Was wäre wenn',
  gen: erst({ G: 250, p: 20, c: 0, o: ord(3) }, () => ({ G: rng(80, 400, 10), p: pick([10, 20, 25, 30, 40, 50]), c: ganzZahl(0, PAARE.length - 1), o: ord(3) })),
  draw: (p) => B.kette({ stufen: [{ v: 100, t: `Anfang: ${chf(p.G)}` }, { v: 100 + p.p, t: `nach + ${p.p} %: CHF ?` }, { v: (100 + p.p) * (1 - p.p / 100), t: `nach − ${p.p} %: CHF ?` }], schritte: [`+ ${p.p} %`, `− ${p.p} %`] }),
  text: (p) => `Ein Messschieber kostet ${chf(p.G)}. Der Händler erhöht den Preis um ${p.p} %. Im Ausverkauf senkt er den neuen Preis wieder um ${p.p} %.<br>${gg(`G_1 = ${chf(p.G)}, zuerst + ${p.p} %, dann − ${p.p} %`, 'a) Endpreis G_3 in CHF')}`,
  asks: (p) => {
    const x = fmt((p.p * p.p) / 100, 2), [a, b] = PAARE[p.c], f = (1 + a / 100) * (1 - b / 100);
    return [num('a) G_3', 'CHF', p.G * (1 + p.p / 100) * (1 - p.p / 100), 2, { tol: 0.002 }),
      W('b) Der Endpreis ist', p.o[0], `${x} % tiefer als am Anfang`, [[`genau gleich wie am Anfang`, 'Die Senkung rechnet mit dem höheren Preis. Darum wird mehr abgezogen, als vorher dazukam.'], [`${x} % höher als am Anfang`, 'Die Senkung rechnet mit dem höheren Preis. Es wird also mehr abgezogen als dazugezählt.']]),
      RF(`c) «Zuerst + ${a} %, dann − ${b} %: Der Preis ist wieder gleich.»`, Math.abs(f - 1) < 1e-9, `${fmt(1 + a / 100, 2)} · ${fmt(1 - b / 100, 2)} = ${fmt(f, 4)}.`)];
  },
  fehler: (p) => [{ ask: 0, v: p.G, msg: 'Die Senkung rechnet mit dem neuen, höheren Preis. Darum kommt nicht der alte Preis heraus.' }],
  tipps: () => ['Jeder Schritt hat seinen eigenen Grundwert.', 'Plus p %: mal (1 + p/100). Minus p %: mal (1 − p/100).', 'Beides hintereinander: mal (1 + p/100) · (1 − p/100) = 1 − (p/100)².'],
  loesung: (p) => {
    const g2 = p.G * (1 + p.p / 100), g3 = g2 * (1 - p.p / 100), [a, b] = PAARE[p.c], f = (1 + a / 100) * (1 - b / 100);
    return [FO('G_2 = G_1 · [100 % + P_s|100 %]', 'G_3 = G_2 · [100 % − P_s|100 %]'),
      Z(`G_2 = ${chf(p.G)} · [${100 + p.p} %|100 %] = ${chf(g2)}`, 'a)'), E('G_3', `${chf(g2)} · [${100 - p.p} %|100 %] = ${chf(g3)}`),
      `b) Faktor ${fmt(1 + p.p / 100, 2)} · ${fmt(1 - p.p / 100, 2)} = ${fmt(1 - (p.p / 100) ** 2, 4)}. Der Preis ist <b>${fmt((p.p * p.p) / 100, 2)} % tiefer</b>.`,
      `c) ${fmt(1 + a / 100, 2)} · ${fmt(1 - b / 100, 2)} = ${fmt(f, 4)}: ${Math.abs(f - 1) < 1e-9 ? '<b>richtig</b>, der Preis ist wieder gleich.' : '<b>falsch</b>, der Preis ist nicht mehr gleich.'}`];
  },
  loesungsbild: (p) => B.kette({ stufen: [{ v: 100, t: `Anfang: ${chf(p.G)}` }, { v: 100 + p.p, t: `*nach + ${p.p} %: ${chf(p.G * (1 + p.p / 100))}` }, { v: (100 + p.p) * (1 - p.p / 100), t: `*nach − ${p.p} %: ${chf(p.G * (1 + p.p / 100) * (1 - p.p / 100))}` }], schritte: [`+ ${p.p} %`, `− ${p.p} %`] }),
});

// ================= Zeit =================
interface P13 { h: number; m: number; s: number }
const ag13 = task<P13>({
  id: 'ag13', karte: 'zeit', stufe: 1, familie: 'rechnen', title: 'Laufzeit in Minuten und Stunden', src: RB('21'),
  gen: erst({ h: 2, m: 9, s: 14 }, () => ({ h: ganzZahl(1, 5), m: ganzZahl(1, 59), s: ganzZahl(1, 59) })),
  draw: (p) => B.lupe({ art: 'zeit', f1: p.m + p.s / 60, l0: `t = ${p.h} h ${p.m} min ${p.s} s`, l1: `${p.m} min ${p.s} s = ? h`, l2: `${p.s} s = ? min` }),
  text: (p) => `Ein CNC-Programm läuft ${p.h} h ${p.m} min ${p.s} s. Für die Kalkulation brauchst du die Zeit dezimal.<br>${gg(`t = ${p.h} h ${p.m} min ${p.s} s`, 'a) t in min, b) t in h')}`,
  asks: (p) => { const t = sek(p.h, p.m, p.s); return [genau('a) t', 'min', minuten(t), 2, 0.006), genau('b) t', 'h', stunden(t), 4, 0.0002)]; },
  fehler: (p) => [
    { ask: 0, v: p.h * 60 + p.m + p.s / 100, msg: `Sekunden sind keine Hundertstel. ${p.s} s = ${p.s} : 60 min.` },
    { ask: 0, v: p.h * 100 + p.m + p.s / 60, msg: 'Eine Stunde hat 60 min, nicht 100.' },
    { ask: 1, v: p.h + p.m / 100 + p.s / 10000, msg: 'Zeit ist nicht dezimal. Minuten durch 60, Sekunden durch 3600 teilen.' },
    { ask: 1, v: minuten(sek(p.h, p.m, p.s)) / 100, msg: 'Von Minuten zu Stunden teilt man durch 60, nicht durch 100.' },
  ],
  tipps: () => ['1 h = 60 min, 1 min = 60 s. Zeit hat kein Zehnersystem.', 'In Minuten: h · 60 + min + s : 60.', 'In Stunden: h + min : 60 + s : 3600.'],
  loesung: (p) => {
    const t = sek(p.h, p.m, p.s);
    return [FO('t = h · 60 + min + [s|60]', 't = h + [min|60] + [s|3600]'),
      `a) ${p.h} h = ${p.h} · 60 min = ${p.h * 60} min. ${p.s} s = ${p.s} : 60 min = ${w(p.s / 60, 'min', 3)}.`,
      Z(`t = ${p.h * 60} min + ${p.m} min + ${w(p.s / 60, 'min', 3)}`), E('t', w(minuten(t), 'min', 2)),
      Z(`t = ${p.h} h + [${p.m}|60] h + [${p.s}|3600] h`, 'b)'), E('t', w(stunden(t), 'h', 4)),
      `Kontrolle: ${fmt(minuten(t), 2)} min : 60 = ${fmt(stunden(t), 4)} h.`];
  },
  loesungsbild: (p) => B.lupe({ art: 'zeit', f1: p.m + p.s / 60, l0: `t = ${p.h} h ${p.m} min ${p.s} s`, l1: `*${p.m} min ${p.s} s = ${fmt((p.m + p.s / 60) / 60, 4)} h`, l2: `*${p.s} s = ${fmt(p.s / 60, 3)} min` }),
});

interface P14 { H: number; k: number }
const ag14 = task<P14>({
  id: 'ag14', karte: 'zeit', stufe: 1, familie: 'rechnen', title: 'Dezimale Stunden in h, min, s', src: `${QN('2a')} · Rechenbuch Metall, S. 21`,
  gen: erst({ H: 25, k: 44 }, () => { let k = 5; while (k % 5 === 0) k = ganzZahl(2, 98); return { H: ganzZahl(1, 40), k }; }),
  draw: (p) => B.lupe({ art: 'zeit', f1: p.k * 0.6, l0: `${p.H},${z2(p.k)} h = ${p.H} h + 0,${z2(p.k)} h`, l1: `0,${z2(p.k)} h = ? min`, l2: '? s' }),
  text: (p) => `Wandle die Zeit ${p.H},${z2(p.k)} h in die Darstellung ? h ? min ? s um.<br>${gg(`t = ${p.H},${z2(p.k)} h`, 't in h, min, s')}`,
  asks: (p) => { const t = hms((p.H + p.k / 100) * 3600); return [ganz('h', 'h', t.h), ganz('min', 'min', t.m), ganz('s', 's', t.s)]; },
  fehler: (p) => {
    const mi = p.k * 0.6, r = Math.round((mi - Math.floor(mi)) * 10);
    return [
      { ask: 1, v: p.k, msg: `0,${z2(p.k)} h sind nicht ${p.k} min. Mal 60: 0,${z2(p.k)} · 60 = ${fmt(mi, 1)} min.` },
      { ask: 2, v: r * 10, msg: `0,${r} min sind nicht ${r * 10} s. Mal 60: 0,${r} · 60 = ${r * 6} s.` },
    ];
  },
  tipps: () => ['Die ganzen Stunden bleiben stehen.', 'Den Rest (nach dem Komma) mal 60: das gibt Minuten.', 'Den Rest der Minuten nochmals mal 60: das gibt Sekunden.'],
  loesung: (p) => {
    const mi = p.k * 0.6, r = Math.round((mi - Math.floor(mi)) * 10) / 10, t = hms((p.H + p.k / 100) * 3600);
    return [FO('min = (Dezimalteil h) · 60', 's = (Dezimalteil min) · 60'),
      `Ganze Stunden: <b>${p.H} h</b>`,
      `0,${z2(p.k)} h · 60 = ${fmt(mi, 1)} min → <b>${t.m} min</b>`,
      `${fmt(r, 1)} min · 60 = <b>${t.s} s</b>`,
      E('t', `${t.h} h ${t.m} min ${t.s} s`)];
  },
  loesungsbild: (p) => { const mi = p.k * 0.6, r = Math.round((mi - Math.floor(mi)) * 10) / 10; return B.lupe({ art: 'zeit', f1: mi, l0: `${p.H},${z2(p.k)} h = ${p.H} h + 0,${z2(p.k)} h`, l1: `*0,${z2(p.k)} h = ${fmt(mi, 1)} min`, l2: `*${fmt(r, 1)} min = ${Math.round(r * 60)} s` }); },
});

const ag15 = task<P13>({
  id: 'ag15', karte: 'zeit', stufe: 1, familie: 'rechnen', title: 'h, min, s in dezimale Stunden', src: QN('3a'),
  gen: erst({ h: 32, m: 17, s: 52 }, () => ({ h: ganzZahl(2, 40), m: ganzZahl(1, 59), s: ganzZahl(1, 59) })),
  draw: (p) => B.lupe({ art: 'zeit', f1: p.m + p.s / 60, l0: `t = ${p.h} h ${p.m} min ${p.s} s`, l1: `${p.m} min ${p.s} s = ? h`, l2: `${p.s} s = ? min` }),
  text: (p) => `Wandle die Zeit ${p.h} h ${p.m} min ${p.s} s in die Darstellung ?,? h um. Gib 4 Stellen nach dem Komma an.<br>${gg(`t = ${p.h} h ${p.m} min ${p.s} s`, 't in h')}`,
  asks: (p) => [genau('t', 'h', stunden(sek(p.h, p.m, p.s)), 4, 0.0002)],
  fehler: (p) => [
    { ask: 0, v: p.h + p.m / 100 + p.s / 10000, msg: 'Zeit ist nicht dezimal. Die Minuten durch 60 teilen, nicht durch 100.' },
    { ask: 0, v: p.h + p.m / 60 + p.s / 60, msg: 'Sekunden gehören durch 3600 (60 · 60), nicht durch 60.' },
    { ask: 0, v: p.h + (p.m + p.s / 100) / 60, msg: `${p.s} s sind nicht 0,${z2(p.s)} min, sondern ${p.s} : 60 = ${fmt(p.s / 60, 3)} min.` },
  ],
  tipps: () => ['Von unten nach oben: Zuerst die Sekunden in Minuten, dann die Minuten in Stunden.', `s : 60 gibt Minuten. Diese zu den Minuten zählen.`, 'Alle Minuten : 60 gibt den Dezimalteil der Stunden.'],
  loesung: (p) => {
    const mi = p.m + p.s / 60;
    return [FO('t = h + [min|60] + [s|3600]'),
      `Weg wie an der QN: ${p.s} s : 60 = ${fmt(p.s / 60, 4)} min. Also ${fmt(mi, 4)} min.`,
      `${fmt(mi, 4)} min : 60 = ${fmt(mi / 60, 4)} h.`,
      E('t', w(stunden(sek(p.h, p.m, p.s)), 'h', 4)),
      `Oder in einem Schritt: ${eq(alsHtml(`t = ${p.h} + [${p.m}|60] + [${p.s}|3600] = ${fmt(stunden(sek(p.h, p.m, p.s)), 4)} h`))}`];
  },
  loesungsbild: (p) => B.lupe({ art: 'zeit', f1: p.m + p.s / 60, l0: `t = ${p.h} h ${p.m} min ${p.s} s`, l1: `*${p.m} min ${p.s} s = ${fmt((p.m + p.s / 60) / 60, 4)} h`, l2: `*${p.s} s = ${fmt(p.s / 60, 4)} min` }),
});

interface P16 { b: number; d: number }
const ag16 = task<P16>({
  id: 'ag16', karte: 'zeit', stufe: 1, familie: 'rechnen', title: 'Wie lange dauert der Auftrag?', src: RB('21, Aufgabe 1'),
  gen: erst({ b: sek(7, 15), d: sek(4, 20) }, () => {
    // Jede vierte Aufgabe: Nachtschicht über Mitternacht
    if (Math.random() < 0.25) {
      for (;;) { const p = { b: sek(ganzZahl(19, 23), rng(0, 55, 5)), d: sek(ganzZahl(2, 8), rng(5, 55, 5)) }; if (p.b + p.d > sek(24, 5)) return p; }
    }
    return { b: sek(ganzZahl(6, 9), rng(0, 55, 5)), d: sek(ganzZahl(1, 8), rng(5, 55, 5)) };
  }),
  draw: (p) => B.zeitstrahl({ teile: [{ d: p.d, art: 'arbeit', t: 'Dauer t = ?' }], links: `Beginn ${uhrKurz(p.b, false)}`, rechts: `Ende ${uhrKurz(p.b + p.d, false)}` }),
  text: (p) => `${p.b + p.d >= 86400 ? 'Ein Auftrag in der Nachtschicht' : 'Ein Arbeitsauftrag'} beginnt um ${uhrText(p.b, false)} und endet um ${uhrText(p.b + p.d, false)}${p.b + p.d >= 86400 ? ' am nächsten Morgen' : ''}. Wie lange dauert er?<br>${gg(`Beginn ${uhrText(p.b, false)}, Ende ${uhrText(p.b + p.d, false)}`, 'a) t in h und min, b) t in h (dezimal)')}`,
  asks: (p) => { const t = hms(p.d); return [ganz('a) Stunden', 'h', t.h), ganz('a) Minuten', 'min', t.m), genau('b) t', 'h', stunden(p.d), 3, 0.001)]; },
  fehler: (p) => {
    const b = hms(p.b), e = hms(p.b + p.d), t = hms(p.d);
    return [
      { ask: 0, v: e.h - b.h, msg: 'Beim Borgen wird aus einer Stunde 60 min. Darum bleibt eine Stunde weniger.' },
      { ask: 1, v: Math.abs(e.m - b.m), msg: 'Reichen die Minuten nicht, borgst du eine Stunde: Ende-Minuten + 60.' },
      { ask: 2, v: t.h + t.m / 100, msg: `Zeit ist nicht dezimal. ${t.m} min = ${t.m} : 60 h.` },
    ];
  },
  tipps: (p) => [p.b + p.d >= 86400 ? 'Dauer = Ende − Beginn. Über Mitternacht zählst du zur Endzeit 24 h dazu.' : 'Dauer = Ende − Beginn.', 'Zuerst die Minuten abziehen. Reichen sie nicht, borgst du 1 h = 60 min.', 'Dezimal: h + min : 60.'],
  loesung: (p) => {
    const b = hms(p.b), e = hms(p.b + p.d), t = hms(p.d), borg = e.m < b.m, nacht = p.b + p.d >= 86400;
    return [FO('t = Ende − Beginn', 't_h = h + [min|60]'),
      ...(nacht ? [`Über Mitternacht: Zur Endzeit 24 h dazuzählen. ${uhrText(p.b + p.d, false)} → ${e.h} h ${e.m} min.`] : []),
      borg ? `Die Minuten reichen nicht (${e.m} < ${b.m}). Borgen: ${e.h} h ${e.m} min = ${e.h - 1} h ${e.m + 60} min.` : 'Die Minuten reichen, kein Borgen nötig.',
      `a) ${borg ? e.h - 1 : e.h} h ${borg ? e.m + 60 : e.m} min − ${b.h} h ${b.m} min`, E('t', `${t.h} h ${t.m} min`),
      Z(`t = ${t.h} h + [${t.m}|60] h`, 'b)'), E('t', w(stunden(p.d), 'h', 3))];
  },
  loesungsbild: (p) => B.zeitstrahl({ teile: [{ d: p.d, art: 'arbeit', t: `*t = ${dauerText(p.d)}` }], links: `Beginn ${uhrKurz(p.b, false)}`, rechts: `Ende ${uhrKurz(p.b + p.d, false)}` }),
});

interface P17 { an: number; f: number }
const ag17 = task<P17>({
  id: 'ag17', karte: 'zeit', stufe: 2, familie: 'umgekehrt', title: 'Wann ist der Lastwagen abgefahren?', src: QN('1'),
  gen: erst({ an: sek(12, 8, 5), f: sek(3, 12, 45) }, () => {
    for (;;) {
      const an = sek(ganzZahl(10, 20), ganzZahl(0, 59), ganzZahl(0, 59)), f = sek(ganzZahl(1, 8), ganzZahl(1, 59), ganzZahl(1, 59)), a = hms(an), ff = hms(f), ab = hms(an - f);
      if (ab.h > 0 && ab.m > 0 && ab.s > 0 && (a.s < ff.s || a.m < ff.m)) return { an, f };
    }
  }),
  draw: (p) => B.zeitstrahl({ teile: [{ d: p.f, art: 'fahrt', t: `Fahrzeit ${dauerText(p.f)}` }], links: 'Abfahrt ?', rechts: `Ankunft ${uhrKurz(p.an)}` }),
  text: (p) => `Ein Lastwagen kommt nach einer Fahrzeit von ${dauerText(p.f)} um ${uhrText(p.an)} in Chiasso an. Wann ist er in Basel abgefahren?<br>${gg(`Ankunft ${uhrText(p.an)}, Fahrzeit ${dauerText(p.f)}`, 'Abfahrt in ? Uhr ? min ? s')}`,
  asks: (p) => { const t = hms(p.an - p.f); return [ganz('Uhr', 'h', t.h), ganz('min', 'min', t.m), ganz('s', 's', t.s)]; },
  fehler: (p) => {
    const a = hms(p.an), f = hms(p.f);
    return [
      { ask: 2, v: Math.abs(a.s - f.s), msg: 'Reichen die Sekunden nicht, borgst du 1 min = 60 s. Dann sind es die Ankunfts-Sekunden + 60 − Fahrzeit-Sekunden.' },
      { ask: 1, v: Math.abs(a.m - f.m), msg: 'Beim Borgen fehlt eine Minute (oder eine Stunde). Prüfe, ob du geborgt hast.' },
      { ask: 0, v: a.h - f.h, msg: 'Du hast vergessen, dass du bei den Minuten eine Stunde geborgt hast.' },
      { ask: 0, v: a.h + f.h, msg: 'Die Abfahrt ist früher als die Ankunft: Fahrzeit abziehen.' },
    ];
  },
  tipps: () => ['Abfahrt = Ankunft − Fahrzeit.', 'Von hinten rechnen: zuerst die Sekunden, dann die Minuten, dann die Stunden.', 'Reicht eine Stelle nicht, borgst du bei der nächsten: 1 min = 60 s, 1 h = 60 min.'],
  loesung: (p) => {
    const a = hms(p.an), f = hms(p.f), bs = a.s < f.s, m1 = a.m - (bs ? 1 : 0), bm = m1 < f.m, t = hms(p.an - p.f);
    return [FO('Abfahrt = Ankunft − Fahrzeit'),
      `s: ${bs ? `${a.s} s reichen nicht. Borgen: ${a.s} + 60 = ${a.s + 60} s. ` : ''}${bs ? a.s + 60 : a.s} s − ${f.s} s = ${t.s} s`,
      `min: ${bs ? `${a.m} − 1 = ${m1} min. ` : ''}${bm ? `Reicht nicht. Borgen: ${m1} + 60 = ${m1 + 60} min. ` : ''}${bm ? m1 + 60 : m1} min − ${f.m} min = ${t.m} min`,
      `h: ${bm ? `${a.h} − 1 = ${a.h - 1} h. ` : ''}${bm ? a.h - 1 : a.h} h − ${f.h} h = ${t.h} h`,
      E('Abfahrt', uhrText(p.an - p.f)),
      `Probe: ${uhrText(p.an - p.f)} + ${dauerText(p.f)} = ${uhrText(p.an)}.`];
  },
  loesungsbild: (p) => B.zeitstrahl({ teile: [{ d: p.f, art: 'fahrt', t: `Fahrzeit ${dauerText(p.f)}` }], links: `*Abfahrt ${uhrKurz(p.an - p.f)}`, rechts: `Ankunft ${uhrKurz(p.an)}` }),
});

interface P18 { ab: number; f: number; p1: number; p2: number }
const tot18 = (p: P18) => p.f + p.p1 + p.p2;
const teile18 = (p: P18): B.Abschnitt[] => [
  { d: p.f * 0.35, art: 'fahrt', t: 'Fahrt' }, { d: p.p1, art: 'pause', t: dauerText(p.p1) },
  { d: p.f * 0.4, art: 'fahrt', t: 'Fahrt' }, { d: p.p2, art: 'pause', t: dauerText(p.p2) }, { d: p.f * 0.25, art: 'fahrt', t: 'Fahrt' },
];
const ag18 = task<P18>({
  id: 'ag18', karte: 'zeit', stufe: 2, familie: 'kette', title: 'Fahrt mit zwei Pausen', src: RB('21, Aufgabe 5'),
  gen: erst({ ab: sek(8, 35), f: sek(4, 38), p1: sek(0, 5, 20), p2: sek(0, 36) }, () => {
    for (;;) {
      const p = { ab: sek(ganzZahl(6, 9), rng(0, 55, 5)), f: sek(ganzZahl(2, 5), ganzZahl(1, 59)), p1: sek(0, ganzZahl(3, 15), rng(5, 55, 5)), p2: sek(0, rng(20, 60, 5)) };
      const a = hms(p.ab + tot18(p)), t = hms(tot18(p));
      if (a.m > 0 && t.m > 0) return p;
    }
  }),
  draw: (p) => B.zeitstrahl({ teile: teile18(p), links: `Abfahrt ${uhrKurz(p.ab, false)}`, rechts: 'Ankunft ?', mitte: 'unterwegs ?' }),
  text: (p) => `Du fährst um ${uhrText(p.ab, false)} zu einem Kunden. Die reine Fahrzeit beträgt ${dauerText(p.f)}. Am Vormittag machst du ${dauerText(p.p1)} Pause, am Mittag ${dauerText(p.p2)}.<br>${gg(`Abfahrt ${uhrText(p.ab, false)}, t_F = ${dauerText(p.f)}, t_P1 = ${dauerText(p.p1)}, t_P2 = ${dauerText(p.p2)}`, 'a) Ankunft, b) Zeit unterwegs')}`,
  asks: (p) => { const a = hms(p.ab + tot18(p)), t = hms(tot18(p)); return [ganz('a) Ankunft: Uhr', 'h', a.h), ganz('a) min', 'min', a.m), ganz('a) s', 's', a.s), ganz('b) unterwegs: h', 'h', t.h), ganz('b) min', 'min', t.m), ganz('b) s', 's', t.s)]; },
  fehler: (p) => {
    const a0 = hms(p.ab + p.f), t = hms(tot18(p));
    return [
      { ask: 0, v: a0.h, msg: 'Die Pausen fehlen. Sie gehören zur Zeit unterwegs.' },
      { ask: 1, v: a0.m, msg: 'Die Pausen fehlen. Sie gehören zur Zeit unterwegs.' },
      { ask: 4, v: hms(p.f).m, msg: 'Das ist nur die reine Fahrzeit. Die Pausen kommen dazu.' },
      ...(hms(p.f).m + hms(p.p1).m + hms(p.p2).m >= 60 ? [{ ask: 4, v: t.m + 60, msg: 'Ab 60 min gibt es eine Stunde mehr. Übertrag nicht vergessen.' }] : []),
    ];
  },
  tipps: () => ['Zuerst alle Zeiten zusammenzählen: Fahrt + Pausen.', 'Getrennt nach h, min und s addieren. Ab 60 s gibt es 1 min mehr, ab 60 min 1 h mehr.', 'Ankunft = Abfahrt + Zeit unterwegs.'],
  loesung: (p) => {
    const f = hms(p.f), q1 = hms(p.p1), q2 = hms(p.p2), t = hms(tot18(p)), sm = f.m + q1.m + q2.m, sh = f.h + q1.h + q2.h;
    return [FO('t_ges = t_F + t_P1 + t_P2', 'Ankunft = Abfahrt + t_ges'),
      `b) Zuerst die Zeit unterwegs: ${sh} h ${sm} min ${q1.s + f.s} s${sm >= 60 ? ` = ${sh + Math.floor(sm / 60)} h ${sm % 60} min ${q1.s + f.s} s` : ''}`,
      E('t_ges', dauerText(tot18(p))),
      `a) ${uhrText(p.ab, false)} + ${dauerText(tot18(p))}`, E('Ankunft', uhrText(p.ab + tot18(p))),
      `Kontrolle: ${t.h} h ${t.m} min ${t.s} s nach ${uhrKurz(p.ab, false)} ist ${uhrKurz(p.ab + tot18(p))}.`];
  },
  loesungsbild: (p) => B.zeitstrahl({ teile: teile18(p), links: `Abfahrt ${uhrKurz(p.ab, false)}`, rechts: `*Ankunft ${uhrKurz(p.ab + tot18(p))}`, mitte: `*unterwegs ${dauerText(tot18(p))}` }),
});

interface P19 { m: number; s: number; n: number }
const t19 = (p: P19) => p.n * sek(0, p.m, p.s);
const ag19 = task<P19>({
  id: 'ag19', karte: 'zeit', stufe: 2, familie: 'rechnen', title: 'Montagezeit für eine Kleinserie', src: RB('21, Aufgabe 6'),
  gen: erst({ m: 5, s: 25, n: 25 }, () => {
    for (;;) {
      const p = { m: ganzZahl(2, 9), s: rng(5, 55, 5), n: ganzZahl(12, 60) }, t = hms(t19(p));
      if (t.h > 0 && t.m > 0 && t.s > 0) return p;
    }
  }),
  draw: (p) => B.zeitstrahl({ teile: Array.from({ length: p.n }, (_, i) => ({ d: 1, art: 'arbeit' as const, t: i === 0 ? `1 Gerät: ${p.m} min ${p.s} s` : undefined })), links: 'Start', rechts: 'fertig', mitte: `${p.n} Geräte: t_ges = ?` }),
  text: (p) => `Die Montage eines Geräts dauert ${p.m} min ${p.s} s. Wie lange dauert eine Kleinserie von ${p.n} Geräten?<br>${gg(`t_1 = ${p.m} min ${p.s} s, n = ${p.n}`, 'a) t_ges in h, min, s, b) t_ges in h (dezimal)')}`,
  asks: (p) => { const t = hms(t19(p)); return [ganz('a) h', 'h', t.h), ganz('a) min', 'min', t.m), ganz('a) s', 's', t.s), genau('b) t_ges', 'h', stunden(t19(p)), 3, 0.001)]; },
  fehler: (p) => [
    { ask: 3, v: (p.n * (p.m + p.s / 100)) / 60, msg: `Sekunden sind keine Hundertstel: ${p.s} s = ${p.s} : 60 min.` },
    { ask: 3, v: (p.n * (p.m + p.s / 60)) / 100, msg: 'Von Minuten zu Stunden teilt man durch 60.' },
    { ask: 1, v: hms(p.n * p.m * 60).m, msg: 'Die Sekunden geben zusammen auch noch Minuten. Rechne alles zuerst in Sekunden.' },
  ],
  tipps: () => ['Rechne die Zeit für 1 Gerät zuerst ganz in Sekunden.', 'Mal die Anzahl. Dann zurück: durch 3600 gibt ganze Stunden, der Rest durch 60 gibt Minuten.', 'Dezimal: Sekunden durch 3600.'],
  loesung: (p) => {
    const t1 = sek(0, p.m, p.s), tt = t19(p), t = hms(tt), r = tt - t.h * 3600;
    return [FO('t_ges = n · t_1'),
      `t_1 = ${p.m} · 60 s + ${p.s} s = ${t1} s`,
      Z(`t_ges = ${p.n} · ${t1} s = ${fmt(tt)} s`, 'a)'),
      `${fmt(tt)} s : 3600 = ${t.h} h, Rest ${r} s. ${r} s : 60 = ${t.m} min, Rest ${t.s} s.`,
      E('t_ges', `${t.h} h ${t.m} min ${t.s} s`),
      Z(`t_ges = [${fmt(tt)} s|3600 s/h]`, 'b)'), E('t_ges', w(stunden(tt), 'h', 3))];
  },
  loesungsbild: (p) => B.zeitstrahl({ teile: Array.from({ length: p.n }, (_, i) => ({ d: 1, art: 'arbeit' as const, t: i === 0 ? `1 Gerät: ${p.m} min ${p.s} s` : undefined })), links: 'Start', rechts: 'fertig', mitte: `*${p.n} Geräte: ${dauerText(t19(p))}` }),
});

type Art20 = 'dezimal' | 'sekunden' | 'borgen';
interface P20 { art: Art20; a: number; b: number; c: number; e: number }
const F20: Record<Art20, { zeile: number; warum: string; nicht: string[] }> = {
  dezimal: { zeile: 2, warum: 'Der Teil nach dem Komma ist ein Teil einer Stunde, nicht eine Anzahl Minuten. Man muss ihn mal 60 rechnen.', nicht: ['Zeile 1 ist nur die Angabe.', '', 'Zeile 3 ist nur eine Folge. Der erste Fehler steht weiter oben.'] },
  sekunden: { zeile: 2, warum: 'Sekunden sind keine Hundertstel einer Minute. Man muss sie durch 60 teilen.', nicht: ['Zeile 1 ist nur die Angabe.', '', 'Zeile 3 ist nur eine Folge. Der erste Fehler steht weiter oben.'] },
  borgen: { zeile: 3, warum: 'Für die zusätzlichen 60 min wurde eine Stunde geborgt. Diese fehlt dann bei den Stunden.', nicht: ['Der Ansatz stimmt: Ende minus Beginn.', 'Die Uhrzeiten sind richtig eingesetzt.', ''] },
};
const wert20 = (p: P20) => (p.art === 'dezimal' ? (p.a + p.b / 100) * 60 : p.art === 'sekunden' ? p.a * 60 + p.b : (p.c - p.a) * 60 + p.e - p.b);
function weg20(p: P20): Zeile[] {
  if (p.art === 'dezimal') return [{ nr: '1)', l: 't', r: `${fmt(p.a + p.b / 100)} h` }, { nr: '2)', l: 't', r: `${p.a} h ${p.b} min` }, { nr: '3)', l: 't', r: `${p.a * 60 + p.b} min` }];
  if (p.art === 'sekunden') return [{ nr: '1)', l: 't_1', r: `${p.a} min ${p.b} s` }, { nr: '2)', l: 't_1', r: `${p.a},${p.b} min` }, { nr: '3)', l: 't_1', r: `${p.a},${p.b} · 60 s = ${fmt((p.a + p.b / 100) * 60)} s` }];
  // borgen: Beginn a h b min, Ende c h e min mit e < b
  return [{ nr: '1)', l: 't', r: 'Ende − Beginn' }, { nr: '2)', l: 't', r: `${p.c} h ${p.e} min − ${p.a} h ${p.b} min` }, { nr: '3)', l: 't', r: `${p.c - p.a} h ${p.e + 60 - p.b} min` }];
}
const ag20 = task<P20>({
  id: 'ag20', karte: 'zeit', stufe: 2, familie: 'fehler', title: '1,5 h sind nicht 1 h 50 min', src: 'Kreativ · Fehler finden',
  gen: erst({ art: 'dezimal', a: 1, b: 50, c: 0, e: 0 } as P20, () => {
    const art = pick(['dezimal', 'sekunden', 'borgen'] as const);
    if (art === 'dezimal') return { art, a: ganzZahl(1, 6), b: pick([10, 20, 25, 40, 45, 50]), c: 0, e: 0 };
    if (art === 'sekunden') return { art, a: ganzZahl(2, 9), b: pick([15, 20, 25, 30, 40, 45, 50]), c: 0, e: 0 };
    const b = rng(30, 55, 5);
    return { art, a: ganzZahl(6, 9), b, c: ganzZahl(11, 15), e: rng(5, b - 10, 5) };
  }),
  draw: (p) => rechenweg(weg20(p), { titel: 'Rechnung mit einem Fehler' }),
  text: (p) => `${{ dezimal: 'Ein Kollege rechnet eine Zeit aus dem Arbeitsrapport in Minuten um.', sekunden: 'Ein Kollege rechnet eine Taktzeit in Sekunden um.', borgen: 'Ein Kollege rechnet die Dauer eines Auftrags aus.' }[p.art]} Wo steckt der erste Fehler?<br>${gg('Rechnung im Bild', `a) Zeile mit dem ersten Fehler, b) richtiges Resultat in ${p.art === 'sekunden' ? 's' : 'min'}`)}`,
  asks: (p) => { const f = F20[p.art]; return [{ kind: 'choice', k: 'a) Erster Fehler in', opts: ['Zeile 1', 'Zeile 2', 'Zeile 3'], a: f.zeile - 1, why: f.nicht.map((x) => x || undefined) }, ganz('b) t', p.art === 'sekunden' ? 's' : 'min', wert20(p))]; },
  fehler: (p) => [{ ask: 1, v: p.art === 'dezimal' ? p.a * 60 + p.b : p.art === 'sekunden' ? (p.a + p.b / 100) * 60 : (p.c - p.a) * 60 + p.e + 60 - p.b, msg: `Das ist das Resultat des Kollegen. ${F20[p.art].warum}` }],
  tipps: () => ['Prüfe jede Zeile: Ist die Umrechnung mit 60 gemacht?', 'Zeit ist nicht dezimal: 0,5 h = 30 min, 30 s = 0,5 min.', 'Beim Borgen: 1 h wird zu 60 min. Die Stunde fehlt danach.'],
  loesung: (p) => {
    const f = F20[p.art], v = wert20(p);
    if (p.art === 'dezimal') return [FO('t_min = t_h · 60'), `a) Der Fehler steckt in <b>Zeile ${f.zeile}</b>. ${f.warum}`, Z(`t = ${fmt(p.a + p.b / 100)} · 60 min`, 'b)'), E('t', w(v, 'min')), `Also ${p.a} h ${fmt((p.b / 100) * 60)} min, nicht ${p.a} h ${p.b} min.`];
    if (p.art === 'sekunden') return [FO('t = min · 60 + s'), `a) Der Fehler steckt in <b>Zeile ${f.zeile}</b>. ${f.warum} Richtig: ${p.a} min ${p.b} s = ${fmt(p.a + p.b / 60, 3)} min.`, Z(`t_1 = ${p.a} · 60 s + ${p.b} s`, 'b)'), E('t_1', w(v, 's'))];
    return [FO('t = Ende − Beginn'), `a) Der Fehler steckt in <b>Zeile ${f.zeile}</b>. ${f.warum}`, `b) Borgen: ${p.c} h ${p.e} min = ${p.c - 1} h ${p.e + 60} min. Dann ${p.c - 1 - p.a} h ${p.e + 60 - p.b} min.`, E('t', `${p.c - 1 - p.a} h ${p.e + 60 - p.b} min = ${w(v, 'min')}`)];
  },
});

// ================= Winkel =================
interface P21 { G: number; k: number; G2: number; m2: number; s2: number }
const ag21 = task<P21>({
  id: 'ag21', karte: 'winkel', stufe: 1, familie: 'rechnen', title: 'Grad, Minuten, Sekunden umrechnen', src: `${QN('2b und 3b')} · Rechenbuch Metall, S. 22`,
  gen: erst({ G: 6, k: 76, G2: 24, m2: 34, s2: 43 }, () => { let k = 5; while (k % 5 === 0) k = ganzZahl(2, 98); return { G: ganzZahl(1, 89), k, G2: ganzZahl(1, 89), m2: ganzZahl(1, 59), s2: ganzZahl(1, 59) }; }),
  draw: (p) => B.lupe({ art: 'winkel', f1: p.k * 0.6, l0: `a) ${p.G},${z2(p.k)}° = ${p.G}° + 0,${z2(p.k)}°`, l1: `0,${z2(p.k)}° = ?′`, l2: '?″' }),
  text: (p) => `a) Wandle den Winkel ${p.G},${z2(p.k)}° in die Darstellung ?° ?′ ?″ um.<br>b) Wandle den Winkel ${p.G2}° ${p.m2}′ ${p.s2}″ in die Darstellung ?,?° um (4 Stellen nach dem Komma).<br>${gg(`a) α = ${p.G},${z2(p.k)}° · b) β = ${p.G2}° ${p.m2}′ ${p.s2}″`, `a) Minuten und Sekunden von α, b) β dezimal`)}`,
  asks: (p) => { const g = gms(p.G + p.k / 100); return [ganz('a) Minuten', '′', g.m), ganz('a) Sekunden', '″', g.s), genau('b) β', '°', p.G2 + p.m2 / 60 + p.s2 / 3600, 4, 0.0002)]; },
  fehler: (p) => {
    const mi = p.k * 0.6, r = Math.round((mi - Math.floor(mi)) * 10);
    return [
      { ask: 0, v: p.k, msg: `0,${z2(p.k)}° sind nicht ${p.k}′. Mal 60 rechnen: 1° = 60′.` },
      { ask: 1, v: r * 10, msg: `0,${r}′ sind nicht ${r * 10}″. Mal 60 rechnen: 1′ = 60″.` },
      { ask: 2, v: p.G2 + p.m2 / 100 + p.s2 / 10000, msg: 'Winkel sind wie die Zeit nicht dezimal. Minuten durch 60, Sekunden durch 3600.' },
      { ask: 2, v: p.G2 + p.m2 / 60 + p.s2 / 60, msg: 'Sekunden gehören durch 3600, nicht durch 60.' },
    ];
  },
  tipps: () => ['1° = 60′ (Minuten), 1′ = 60″ (Sekunden). Wie bei der Uhr.', 'Dezimal → ° ′ ″: Den Rest nach dem Komma mal 60, zweimal.', '° ′ ″ → dezimal: ° + ′ : 60 + ″ : 3600.'],
  loesung: (p) => {
    const mi = p.k * 0.6, r = Math.round((mi - Math.floor(mi)) * 10) / 10, g = gms(p.G + p.k / 100), v = p.G2 + p.m2 / 60 + p.s2 / 3600;
    return [FO('α = ° + [′|60] + [″|3600]'),
      `a) Ganze Grad: ${p.G}°. 0,${z2(p.k)} · 60 = ${fmt(mi, 1)}′ → ${g.m}′. ${fmt(r, 1)} · 60 = ${g.s}″.`, E('α', `${p.G}° ${g.m}′ ${g.s}″`),
      Z(`β = ${p.G2}° + [${p.m2}|60]° + [${p.s2}|3600]°`, 'b)'), E('β', w(v, '°', 4).replace(`${NB}°`, '°')),
      'Taschenrechner: Taste ° ′ ″ für die Eingabe, SHIFT ° ′ ″ für die Umwandlung.'];
  },
  loesungsbild: (p) => { const mi = p.k * 0.6, r = Math.round((mi - Math.floor(mi)) * 10) / 10; return B.lupe({ art: 'winkel', f1: mi, l0: `a) ${p.G},${z2(p.k)}° = ${p.G}° + 0,${z2(p.k)}°`, l1: `*0,${z2(p.k)}° = ${fmt(mi, 1)}′`, l2: `*${fmt(r, 1)}′ = ${Math.round(r * 60)}″` }); },
});

interface P22 { A: number; a: number; B: number; b: number }
const g22 = (p: P22) => 180 * 60 - (p.A * 60 + p.a) - (p.B * 60 + p.b);
const wt = (g: number, m: number) => (m ? `${g}° ${z2(m)}′` : `${g}°`);
const ag22 = task<P22>({
  id: 'ag22', karte: 'winkel', stufe: 1, familie: 'rechnen', title: 'Dritter Winkel im Dreieck', src: RB('23, Aufgabe 4'),
  gen: erst({ A: 47, a: 25, B: 68, b: 50 }, () => {
    for (;;) {
      const p = { A: ganzZahl(30, 80), a: ganzZahl(1, 59), B: ganzZahl(30, 80), b: pick([0, ganzZahl(1, 59)]) }, g = g22(p);
      if (g >= 25 * 60 && g % 60 !== 0) return p;
    }
  }),
  draw: (p) => B.dreieck({ a: p.A + p.a / 60, b: p.B + p.b / 60, la: `α = ${wt(p.A, p.a)}`, lb: `β = ${wt(p.B, p.b)}`, lg: 'γ = ?' }),
  text: (p) => `Im Dreieck sind zwei Winkel bekannt. Wie gross ist der dritte Winkel γ?<br>${gg(`α = ${wt(p.A, p.a)}, β = ${wt(p.B, p.b)}`, 'γ in ° und ′')}`,
  asks: (p) => [ganz('γ: Grad', '°', Math.floor(g22(p) / 60)), ganz('γ: Minuten', '′', g22(p) % 60)],
  fehler: (p) => [
    { ask: 0, v: 180 - p.A - p.B, msg: 'Die Minuten von α und β ergeben zusammen mehr als 60′ oder du musst borgen. Das ändert die Grade.' },
    { ask: 1, v: (18000 - p.A * 100 - p.a - p.B * 100 - p.b) % 100, msg: 'Winkel sind nicht dezimal: 1° = 60′, nicht 100′.' },
    { ask: 0, v: 360 - p.A - p.B - 1, msg: 'Die Winkelsumme im Dreieck ist 180°, nicht 360°.' },
  ],
  tipps: () => ['Die drei Winkel im Dreieck geben zusammen 180°.', 'Zuerst α + β addieren. 60′ geben 1° mehr.', 'Für die Subtraktion schreibst du 180° als 179° 60′.'],
  loesung: (p) => {
    const s = p.A * 60 + p.a + p.B * 60 + p.b, g = g22(p);
    return [FO('γ = 180° − α − β'),
      `α + β = ${p.A + p.B}° ${p.a + p.b}′${p.a + p.b >= 60 ? ` = ${Math.floor(s / 60)}° ${s % 60}′` : ''}`,
      `180° = 179° 60′. Also 179° 60′ − ${Math.floor(s / 60)}° ${s % 60}′`,
      E('γ', `${Math.floor(g / 60)}° ${z2(g % 60)}′`),
      `Probe: ${wt(p.A, p.a)} + ${wt(p.B, p.b)} + ${wt(Math.floor(g / 60), g % 60)} = 180°.`];
  },
  loesungsbild: (p) => B.dreieck({ a: p.A + p.a / 60, b: p.B + p.b / 60, la: `α = ${wt(p.A, p.a)}`, lb: `β = ${wt(p.B, p.b)}`, lg: `*γ = ${wt(Math.floor(g22(p) / 60), g22(p) % 60)}` }),
});

interface P23 { w: number; o: number[][] }
const ag23 = task<P23>({
  id: 'ag23', karte: 'winkel', stufe: 1, familie: 'bild', title: 'Winkel an Parallelen', src: RB('22'),
  gen: erst({ w: 48, o: ord(3, 3) }, () => ({ w: ganzZahl(30, 72), o: ord(3, 3) })),
  draw: (p) => B.parallelen({ w: p.w, t: { α: `α = ${p.w}°`, β: 'β = ?', γ: 'γ', ε: 'ε', η: 'η = ?' } }),
  text: (p) => `Die Geraden g_1 und g_2 sind parallel. Eine schräge Gerade schneidet beide. Der Winkel α ist ${p.w}°.<br>${gg(`α = ${p.w}°, g_1 ∥ g_2`, 'a) β, b) Art von α und γ, c) η, d) Art von α und ε')}`,
  asks: (p) => [
    ganz('a) β', '°', 180 - p.w),
    W('b) α und γ sind', p.o[0], 'Scheitelwinkel', [['Nebenwinkel', 'Nebenwinkel liegen nebeneinander an derselben Geraden. α und γ liegen sich gegenüber.'], ['Stufenwinkel', 'Stufenwinkel liegen an zwei verschiedenen Parallelen. α und γ liegen am selben Schnittpunkt.']]),
    ganz('c) η', '°', p.w),
    W('d) α und ε sind', p.o[1], 'Stufenwinkel', [['Scheitelwinkel', 'Scheitelwinkel liegen am selben Schnittpunkt. α und ε liegen an verschiedenen Parallelen.'], ['Nebenwinkel', 'Nebenwinkel ergeben zusammen 180°. α und ε sind gleich gross.']]),
  ],
  fehler: (p) => [{ ask: 0, v: p.w, msg: 'β liegt neben α an derselben Geraden. Zusammen geben sie 180°.' }, { ask: 0, v: 90 - p.w, msg: 'Nebenwinkel ergeben 180°, nicht 90°.' }, { ask: 2, v: 180 - p.w, msg: 'η ist der Scheitelwinkel von ε, und ε ist der Stufenwinkel von α. Also gleich gross wie α.' }],
  tipps: () => ['Nebenwinkel geben zusammen 180°.', 'Scheitelwinkel liegen sich am selben Schnittpunkt gegenüber und sind gleich gross.', 'Stufenwinkel liegen an den Parallelen an der gleichen Stelle (z. B. beide oben rechts) und sind gleich gross.'],
  loesung: (p) => [FO('β = 180° − α', 'γ = α', 'ε = α'),
    E('β', `180° − ${p.w}° = ${180 - p.w}°`, 'a)'),
    'b) α und γ liegen sich am selben Schnittpunkt gegenüber: <b>Scheitelwinkel</b>, also γ = α.',
    `c) ε ist der Stufenwinkel von α (beide oben rechts), η ist der Scheitelwinkel von ε. Also η = α = <b>${p.w}°</b>.`,
    'd) α und ε liegen an den beiden Parallelen an der gleichen Stelle: <b>Stufenwinkel</b>.'],
  loesungsbild: (p) => B.parallelen({ w: p.w, t: { α: `α = ${p.w}°`, β: `*β = ${180 - p.w}°`, γ: `γ = ${p.w}°`, ε: `ε = ${p.w}°`, η: `*η = ${p.w}°` } }),
});

interface P24 { art: 'vieleck' | 'flansch'; n: number; k: number }
const ag24 = task<P24>({
  id: 'ag24', karte: 'winkel', stufe: 1, familie: 'rechnen', title: 'Vieleck und Lochkreis', src: RB('23, Aufgaben 5 und 6'),
  gen: erst({ art: 'vieleck', n: 6, k: 3 } as P24, () => { const n = pick([5, 6, 8, 9, 10, 12]); return { art: pick(['vieleck', 'flansch'] as const), n, k: ganzZahl(3, Math.floor(n / 2) + 1) }; }),
  draw: (p) => B.vieleck({ n: p.n, art: p.art, la: p.art === 'vieleck' ? 'α = ?' : 'φ = ?', lb: 'β = ?', k: p.k }),
  text: (p) => (p.art === 'vieleck' ? `Eine Mutter hat die Form eines regelmässigen ${p.n}-Ecks. Berechne den Mittelpunktswinkel α und den Eckenwinkel β.<br>${gg(`n = ${p.n}`, 'a) α, b) β')}`
    : `Auf dem Lochkreis eines Flansches sind ${p.n} Bohrungen gleichmässig verteilt. Berechne a) den Winkel α zwischen zwei Nachbarbohrungen und b) den Winkel φ von Bohrung 1 bis Bohrung ${p.k}.<br>${gg(`n = ${p.n}`, `a) α, b) φ bis Bohrung ${p.k}`)}`),
  asks: (p) => (p.art === 'vieleck' ? [num('a) α', '°', 360 / p.n, 1), num('b) β', '°', 180 - 360 / p.n, 1)] : [num('a) α', '°', 360 / p.n, 1), num('b) φ', '°', ((p.k - 1) * 360) / p.n, 1)]),
  fehler: (p) => [
    { ask: 0, v: 180 / p.n, msg: 'Ein ganzer Umgang hat 360°, nicht 180°.' },
    ...(p.art === 'vieleck' ? [{ ask: 1, v: (180 * (p.n - 2)) / 1, msg: 'Das ist die Winkelsumme aller Ecken. Eine Ecke: durch n teilen.' }, { ask: 1, v: 360 / p.n, msg: 'Das ist der Mittelpunktswinkel. Der Eckenwinkel ist 180° − α.' }]
      : [{ ask: 1, v: (p.k * 360) / p.n, msg: `Von Bohrung 1 bis ${p.k} sind es nur ${p.k - 1} Teilungen.` }]),
  ],
  tipps: (p) => ['Der Mittelpunkt sieht alle Ecken (oder Bohrungen) rundherum: 360°.', 'Mittelpunktswinkel α = 360° : n.', p.art === 'vieleck' ? 'Eckenwinkel β = 180° − α.' : 'Von Bohrung 1 bis k: (k − 1) · α.'],
  loesung: (p) => (p.art === 'vieleck'
    ? [FO('α = [360°|n]', 'β = 180° − α'), E('α', `[360°|${p.n}] = ${fmt(360 / p.n, 1)}°`, 'a)'), E('β', `180° − ${fmt(360 / p.n, 1)}° = ${fmt(180 - 360 / p.n, 1)}°`, 'b)'), `Probe: Winkelsumme ${p.n} · ${fmt(180 - 360 / p.n, 1)}° = ${fmt(180 * (p.n - 2))}° = (n − 2) · 180°.`]
    : [FO('α = [360°|n]', 'φ = (k − 1) · α'), E('α', `[360°|${p.n}] = ${fmt(360 / p.n, 1)}°`, 'a)'), E('φ', `(${p.k} − 1) · ${fmt(360 / p.n, 1)}° = ${fmt(((p.k - 1) * 360) / p.n, 1)}°`, 'b)')]),
  loesungsbild: (p) => B.vieleck({ n: p.n, art: p.art, la: p.art === 'vieleck' ? `*α = ${fmt(360 / p.n, 1)}°` : `*φ = ${fmt(((p.k - 1) * 360) / p.n, 1)}°`, lb: `*β = ${fmt(180 - 360 / p.n, 1)}°`, k: p.k }),
});

interface P25 { a: number; g: number; ges: 'b' | 'g'; o: number[][] }
const ag25 = task<P25>({
  id: 'ag25', karte: 'winkel', stufe: 1, familie: 'rechnen', title: 'Winkel am Drehmeissel', src: RB('23, Aufgabe 7'),
  gen: erst({ a: 17, g: 15, ges: 'b', o: ord(3) } as P25, () => ({ a: ganzZahl(5, 12), g: ganzZahl(5, 25), ges: pick(['b', 'g'] as const), o: ord(3) })),
  draw: (p) => B.meissel({ a: p.a, b: 90 - p.a - p.g, g: p.g, la: `α = ${p.a}°`, lb: p.ges === 'b' ? 'β = ?' : `β = ${90 - p.a - p.g}°`, lg: p.ges === 'g' ? 'γ = ?' : `γ = ${p.g}°` }),
  text: (p) => `Am Schneidkeil eines Drehmeissels sind ${p.ges === 'b' ? `der Freiwinkel α = ${p.a}° und der Spanwinkel γ = ${p.g}°` : `der Freiwinkel α = ${p.a}° und der Keilwinkel β = ${90 - p.a - p.g}°`} bekannt.<br>${gg(p.ges === 'b' ? `α = ${p.a}°, γ = ${p.g}°` : `α = ${p.a}°, β = ${90 - p.a - p.g}°`, p.ges === 'b' ? 'a) Keilwinkel β' : 'a) Spanwinkel γ')}`,
  asks: (p) => [ganz(p.ges === 'b' ? 'a) β' : 'a) γ', '°', p.ges === 'b' ? 90 - p.a - p.g : p.g),
    W('b) Für weiches Aluminium wählt man den Spanwinkel γ', p.o[0], 'grösser als für Stahl', [['kleiner als für Stahl', 'Weiche Werkstoffe schneidet man mit einem spitzen Keil. Dafür braucht es einen grossen Spanwinkel.'], ['gleich wie für Stahl', 'Der Spanwinkel hängt vom Werkstoff ab. Weiche Werkstoffe brauchen einen grossen Spanwinkel.']])],
  fehler: (p) => [
    { ask: 0, v: 180 - p.a - (p.ges === 'b' ? p.g : 90 - p.a - p.g), msg: 'Die drei Winkel am Schneidkeil geben 90°, nicht 180° wie im Dreieck.' },
    { ask: 0, v: 90 - p.a, msg: `Auch ${p.ges === 'b' ? 'γ' : 'β'} muss noch abgezogen werden.` },
  ],
  tipps: () => ['Freiwinkel α, Keilwinkel β und Spanwinkel γ liegen nebeneinander.', 'Zusammen füllen sie einen rechten Winkel: α + β + γ = 90°.', 'Den gesuchten Winkel bekommst du mit 90° minus die beiden anderen.'],
  loesung: (p) => [FO('α + β + γ = 90°'),
    p.ges === 'b' ? E('β', `90° − ${p.a}° − ${p.g}° = ${90 - p.a - p.g}°`, 'a)') : E('γ', `90° − ${p.a}° − ${90 - p.a - p.g}° = ${p.g}°`, 'a)'),
    'b) <b>grösser</b>. Ein grosser Spanwinkel macht den Keil spitz. Er schneidet weiche Werkstoffe leicht. Für harte Werkstoffe braucht es einen grossen Keilwinkel β, damit die Schneide nicht ausbricht.'],
  loesungsbild: (p) => B.meissel({ a: p.a, b: 90 - p.a - p.g, g: p.g, la: `α = ${p.a}°`, lb: p.ges === 'b' ? `*β = ${90 - p.a - p.g}°` : `β = ${90 - p.a - p.g}°`, lg: p.ges === 'g' ? `*γ = ${p.g}°` : `γ = ${p.g}°` }),
});

interface P26 { h: number; m: number }
const ag26 = task<P26>({
  id: 'ag26', karte: 'winkel', stufe: 2, familie: 'schaetzen', title: 'Kopfrechnen: Winkel zwischen den Zeigern', src: 'Kreativ · Kopfrechnen',
  gen: erst({ h: 3, m: 30 }, () => {
    for (;;) { const p = { h: ganzZahl(1, 11), m: pick([5, 10, 15, 20, 25, 35, 40, 45, 50, 55]) }; if (zeiger(p.h, p.m) >= 40) return p; }
  }),
  draw: (p) => B.uhr({ h: p.h, m: p.m, t: '?' }),
  text: (p) => `Die Uhr zeigt ${p.h}.${z2(p.m)} Uhr. Wie gross ist der kleinere Winkel zwischen Stunden- und Minutenzeiger? Rechne im Kopf.<br>${gg(`${p.h}.${z2(p.m)} Uhr`, 'α in °')}`,
  asks: (p) => [num('α', '°', zeiger(p.h, p.m), 1, { tol: 0.004 })],
  fehler: (p) => { const d = Math.abs(30 * p.h - 6 * p.m) % 360; return [{ ask: 0, v: d > 180 ? 360 - d : d, msg: `Der Stundenzeiger steht nicht genau auf der ${p.h}. Er wandert in 60 min um 30°, also 0,5° pro Minute.` }]; },
  tipps: () => ['Der Minutenzeiger macht 360° in 60 min: 6° pro Minute.', 'Der Stundenzeiger macht 30° pro Stunde und wandert dabei 0,5° pro Minute weiter.', 'Beide Winkel von der 12 aus rechnen und subtrahieren. Ist es mehr als 180°, nimm 360° minus das Resultat.'],
  loesung: (p) => {
    const ws = 30 * (p.h % 12) + 0.5 * p.m, wm = 6 * p.m;
    return [FO('α_S = 30° · h + 0,5° · min', 'α_M = 6° · min', 'α = α_S − α_M'),
      `Stundenzeiger: ${p.h} · 30° + ${p.m} · 0,5° = ${fmt(ws, 1)}° (von der 12 aus)`,
      `Minutenzeiger: ${p.m} · 6° = ${wm}°`,
      E('α', `${fmt(Math.abs(ws - wm), 1)}°${Math.abs(ws - wm) > 180 ? ` → 360° − ${fmt(Math.abs(ws - wm), 1)}° = ${fmt(zeiger(p.h, p.m), 1)}°` : ''}`)];
  },
  loesungsbild: (p) => B.uhr({ h: p.h, m: p.m, t: `*${fmt(zeiger(p.h, p.m), 1)}°` }),
});

// ================= Koordinaten =================
const W27: B.Werk = { a: 45, R: 16, c: 12, dx: 12, dy: 18, l: 33 };
const werk = (): B.Werk => {
  for (;;) {
    const a = ganzZahl(30, 60), R = ganzZahl(10, 20), c = ganzZahl(10, 20), dx = ganzZahl(8, 20), dy = ganzZahl(12, 24);
    const w = { a, R, c, dx, dy, l: ganzZahl(15, a + R - dx - 8) }, k = Math.min(370 / (a + R), 240 / (R + c + dy));
    // Platz für die Beschriftung von P4 und P5 (je etwa 110 Bildpunkte)
    if (w.l * k >= 125) return w;
  }
};
const koordText = (q: B.P) => `(${q[0]}|${q[1]})`;
const ag27 = task<B.Werk>({
  id: 'ag27', karte: 'koord', stufe: 2, familie: 'rechnen', title: 'Eckpunkte aus der Bemassung', src: QN('6'),
  gen: erst(W27, werk),
  draw: (w) => B.werkstueck(w, { masse: { a: `${w.a}`, R: `R${w.R}`, c: `${w.c}`, dy: `${w.dy}`, dx: `${w.dx}`, l: `${w.l}` } }),
  text: () => `Lege das Werkstück so in ein x-y-Koordinatensystem, dass der Nullpunkt in der linken unteren Ecke liegt. Gib die Koordinaten aller Eckpunkte an (Masse in mm). P0 ist der Nullpunkt (0|0), P1 liegt auf der x-Achse (y = 0).<br>${gg('Masse im Bild', 'x und y von P1 bis P5 in mm')}`,
  asks: (w) => { const E = B.ecken(w); return [ganz('P1: x', 'mm', E[1][0]), ganz('P2: x', 'mm', E[2][0]), ganz('P2: y', 'mm', E[2][1]), ganz('P3: x', 'mm', E[3][0]), ganz('P3: y', 'mm', E[3][1]), ganz('P4: x', 'mm', E[4][0]), ganz('P4: y', 'mm', E[4][1]), ganz('P5: x', 'mm', E[5][0]), ganz('P5: y', 'mm', E[5][1])]; },
  fehler: (w) => [
    { ask: 1, v: w.a, msg: 'P2 liegt am Ende des Viertelkreises. Zu a kommt noch der Radius R dazu.' },
    { ask: 4, v: w.c, msg: `Die ${w.c} mm beginnen erst bei P2, also bei y = ${w.R}. Masse aneinanderreihen.` },
    { ask: 5, v: w.a + w.R + w.dx, msg: 'Die Schräge geht nach links. Das Mass wird abgezogen.' },
    { ask: 6, v: w.c + w.dy, msg: 'Unten fehlt noch der Radius R. Die y-Werte zählen vom Nullpunkt aus.' },
    { ask: 7, v: w.l, msg: 'x zählt vom Nullpunkt aus, nicht von P4. Die obere Länge wird von x_4 abgezogen.' },
  ],
  tipps: () => ['x = Abstand nach rechts vom Nullpunkt, y = Abstand nach oben. Schreibweise P(x|y).', 'Die Masse sind Kettenmasse: Für jeden Punkt die Masse vom Nullpunkt aus zusammenzählen.', 'Geht ein Mass nach links (oder unten), wird es abgezogen.'],
  loesung: (w) => {
    const E = B.ecken(w);
    return [FO('x = Summe der Masse nach rechts', 'y = Summe der Masse nach oben'),
      `P1: x = ${w.a} mm, y = 0`,
      `P2: x = ${w.a} + ${w.R} = ${E[2][0]} mm, y = ${w.R} mm (Ende des Viertelkreises)`,
      `P3: x = ${E[3][0]} mm, y = ${w.R} + ${w.c} = ${E[3][1]} mm`,
      `P4: x = ${E[3][0]} − ${w.dx} = ${E[4][0]} mm, y = ${E[3][1]} + ${w.dy} = ${E[4][1]} mm`,
      `P5: x = ${E[4][0]} − ${w.l} = ${E[5][0]} mm, y = ${E[5][1]} mm`,
      E2('Tabelle', E.map((q, i) => `P${i} ${koordText(q)}`).join(' · '))];
  },
  loesungsbild: (w) => B.werkstueck(w, { koord: B.ecken(w).map((q) => `*${koordText(q)}`) }),
});
/** Resultat ohne Formelsatz (Koordinaten enthalten «|»). */
function E2(l: string, r: string) {
  return zeileHtml({ l: l, r: r.replace(/\|/g, '｜'), ergebnis: true });
}

interface P28 { pts: B.P[]; d4: B.P }
const p4 = (p: P28): B.P => [p.pts[2][0] + p.d4[0], p.pts[2][1] + p.d4[1]];
const frei = (ps: B.P[]) => ps.every((a, i) => ps.every((b, j) => j <= i || Math.abs(a[1] - b[1]) >= 12 || Math.abs(a[0] - b[0]) >= 40) && a.every((x) => x > 0)
  && ps.every((b, j) => j <= i || (a[0] !== b[0] && a[1] !== b[1]))) && ps.every(([x, y]) => x >= 10 && x <= 110 && y >= 10 && y <= 70);
const vz = (v: number) => (v > 0 ? `+${v}` : `−${-v}`);
const ag28 = task<P28>({
  id: 'ag28', karte: 'koord', stufe: 2, familie: 'rechnen', title: 'Absolut und inkremental', src: 'Kreativ · Bohrplan für die CNC',
  gen: erst({ pts: [[15, 20], [50, 60], [95, 35]], d4: [-25, -20] } as P28, () => {
    for (;;) {
      const pts: B.P[] = [0, 1, 2].map(() => [rng(10, 110, 5), rng(10, 70, 5)]);
      const p = { pts, d4: [rng(-40, 40, 5), rng(-40, 40, 5)] as B.P };
      if (p.d4[0] !== 0 && p.d4[1] !== 0 && frei([...pts, p4(p)])) return p;
    }
  }),
  draw: (p) => B.bohrplan({ W: 120, H: 80, pts: [...p.pts, p4(p)], namen: [...p.pts.map((q, i) => `B${i + 1} ${koordText(q)}`), 'B4 ?'] }),
  text: (p) => `Eine Platte 120 × 80 mm bekommt 4 Bohrungen. B1 bis B3 sind absolut bemasst (vom Nullpunkt aus). Die CNC-Maschine fährt aber inkremental: von Bohrung zu Bohrung. B4 liegt von B3 aus um Δx = ${vz(p.d4[0])} mm und Δy = ${vz(p.d4[1])} mm.<br>${gg(`B1 ${koordText(p.pts[0])}, B2 ${koordText(p.pts[1])}, B3 ${koordText(p.pts[2])}`, 'a) Δx, Δy von B1 nach B2 und von B2 nach B3, b) B4 absolut')}`,
  asks: (p) => {
    const [a, b, c] = p.pts, d = p4(p), n = { neg: true };
    return [ganz('a) B1→B2: Δx', 'mm', b[0] - a[0], n), ganz('a) B1→B2: Δy', 'mm', b[1] - a[1], n), ganz('a) B2→B3: Δx', 'mm', c[0] - b[0], n), ganz('a) B2→B3: Δy', 'mm', c[1] - b[1], n), ganz('b) B4: x', 'mm', d[0]), ganz('b) B4: y', 'mm', d[1])];
  },
  fehler: (p) => {
    const [a, b, c] = p.pts, d = p4(p);
    return [
      { ask: 0, v: a[0] - b[0], msg: 'Ziel minus Start: x_2 − x_1. Das Vorzeichen sagt die Richtung.' },
      { ask: 0, v: b[0], msg: 'Das ist die absolute Koordinate von B2. Gefragt ist der Schritt von B1 aus.' },
      { ask: 1, v: b[1], msg: 'Das ist die absolute Koordinate von B2. Gefragt ist der Schritt von B1 aus.' },
      { ask: 2, v: c[0] - a[0], msg: 'Inkremental zählt von der letzten Bohrung (B2), nicht vom Anfang.' },
      { ask: 4, v: p.d4[0], msg: 'Das ist nur der Schritt. Die absolute Koordinate ist x_3 + Δx.' },
      { ask: 4, v: c[0] - p.d4[0], msg: 'Auf das Vorzeichen achten: x_4 = x_3 + Δx.' },
      { ask: 5, v: c[1] - p.d4[1], msg: 'Auf das Vorzeichen achten: y_4 = y_3 + Δy.' },
      { ask: 5, v: d[1] === p.d4[1] ? -1 : p.d4[1], msg: 'Das ist nur der Schritt. Die absolute Koordinate ist y_3 + Δy.' },
    ];
  },
  tipps: () => ['Absolut: jede Koordinate vom Nullpunkt aus. Inkremental: jeder Schritt von der letzten Position aus.', 'Schritt = Ziel − Start. Nach links oder unten wird er negativ.', 'Zurück: Ziel = Start + Schritt.'],
  loesung: (p) => {
    const [a, b, c] = p.pts, d = p4(p);
    return [FO('Δx = x_2 − x_1', 'Δy = y_2 − y_1', 'x_4 = x_3 + Δx'),
      E('B1→B2', `Δx = ${b[0]} − ${a[0]} = ${vz(b[0] - a[0])} mm, Δy = ${b[1]} − ${a[1]} = ${vz(b[1] - a[1])} mm`, 'a)'),
      E('B2→B3', `Δx = ${c[0]} − ${b[0]} = ${vz(c[0] - b[0])} mm, Δy = ${c[1]} − ${b[1]} = ${vz(c[1] - b[1])} mm`),
      E('B4', `x = ${c[0]} ${vz(p.d4[0])} = ${d[0]} mm, y = ${c[1]} ${vz(p.d4[1])} = ${d[1]} mm`, 'b)'),
      'Vorteil absolut: Ein Fehler in einem Mass wirkt nur auf einen Punkt. Inkremental summieren sich Fehler von Schritt zu Schritt.'];
  },
  loesungsbild: (p) => B.bohrplan({ W: 120, H: 80, pts: [...p.pts, p4(p)], namen: [...p.pts.map((q, i) => `B${i + 1} ${koordText(q)}`), `*B4 ${koordText(p4(p))}`], weg: true }),
});

interface P29 { xm: number; ym: number; d: number; n: number; phi0: number; k: number }
const phi29 = (p: P29) => p.phi0 + ((p.k - 1) * 360) / p.n;
const xy29 = (p: P29): B.P => [p.xm + (p.d / 2) * Math.cos((phi29(p) * Math.PI) / 180), p.ym + (p.d / 2) * Math.sin((phi29(p) * Math.PI) / 180)];
const ag29 = task<P29>({
  id: 'ag29', karte: 'koord', stufe: 3, familie: 'kette', knobel: true, title: 'Bohrung auf dem Lochkreis', src: 'Kreativ · Koordinaten mit cos und sin',
  gen: erst({ xm: 60, ym: 45, d: 60, n: 6, phi0: 0, k: 2 }, () => {
    const xm = rng(40, 70, 5), ym = rng(35, 50, 5), n = pick([4, 5, 6, 8]);
    return { xm, ym, d: rng(40, 2 * Math.min(xm, ym) - 20, 10), n, phi0: pick([0, 15, 30, 45]), k: ganzZahl(2, n) };
  }),
  draw: (p) => B.lochkreisKoord(p),
  text: (p) => `Auf einer Platte liegen ${p.n} Bohrungen gleichmässig auf dem Lochkreis ⌀${p.d} mm um M (${p.xm}|${p.ym}). Bohrung 1 liegt ${p.phi0 ? `unter φ_1 = ${p.phi0}° zur x-Richtung` : 'genau rechts von M (φ_1 = 0°)'}. Die Winkel zählen gegen den Uhrzeiger. Berechne die Koordinaten von Bohrung ${p.k}.<br>${gg(`x_M = ${p.xm} mm, y_M = ${p.ym} mm, d = ${p.d} mm, n = ${p.n}, φ_1 = ${p.phi0}°`, `a) Winkel φ von Bohrung ${p.k}, b) x, c) y in mm`)}`,
  asks: (p) => { const [x, y] = xy29(p); return [num('a) φ', '°', phi29(p), 1), num('b) x', 'mm', x, 2, { tol: 0.001 }), num('c) y', 'mm', y, 2, { tol: 0.001 })]; },
  fehler: (p) => {
    const r = p.d / 2, f = (phi29(p) * Math.PI) / 180;
    return [
      { ask: 0, v: p.phi0 + (p.k * 360) / p.n, msg: `Von Bohrung 1 bis ${p.k} sind es ${p.k - 1} Teilungen.` },
      { ask: 1, v: r * Math.cos(f), msg: 'Das ist nur der Abstand von M aus. Dazu kommt x_M.' },
      { ask: 1, v: p.xm + p.d * Math.cos(f), msg: 'Mit dem Radius rechnen, nicht mit dem Durchmesser.' },
      { ask: 1, v: p.xm + r * Math.sin(f), msg: 'Für x gehört der Kosinus (Ankathete), für y der Sinus.' },
      { ask: 2, v: r * Math.sin(f), msg: 'Das ist nur der Abstand von M aus. Dazu kommt y_M.' },
      { ask: 2, v: p.ym + r * Math.cos(f), msg: 'Für y gehört der Sinus (Gegenkathete), für x der Kosinus.' },
    ];
  },
  tipps: () => ['Teilungswinkel α = 360° : n. Bohrung k liegt bei φ = φ_1 + (k − 1) · α.', 'Im gelben Dreieck ist der Radius die Hypotenuse: Δx = r · cos φ, Δy = r · sin φ.', 'Absolut: x = x_M + Δx, y = y_M + Δy. Der Rechner liefert die Vorzeichen selbst.'],
  loesung: (p) => {
    const r = p.d / 2, f = phi29(p), c = Math.cos((f * Math.PI) / 180), s = Math.sin((f * Math.PI) / 180), [x, y] = xy29(p);
    return [FO('φ = φ_1 + (k − 1) · [360°|n]', 'x = x_M + r · cos φ', 'y = y_M + r · sin φ'),
      E('φ', `${p.phi0}° + (${p.k} − 1) · [360°|${p.n}] = ${fmt(f, 1)}°`, 'a)'),
      Z(`x = ${p.xm} mm + ${fmt(r)} mm · cos ${fmt(f, 1)}° = ${p.xm} mm + ${fmt(r)} mm · ${fmt(c, 4)}`, 'b)'), E('x', w(x, 'mm', 2)),
      Z(`y = ${p.ym} mm + ${fmt(r)} mm · sin ${fmt(f, 1)}° = ${p.ym} mm + ${fmt(r)} mm · ${fmt(s, 4)}`, 'c)'), E('y', w(y, 'mm', 2))];
  },
  loesungsbild: (p) => { const [x, y] = xy29(p); return B.lochkreisKoord({ ...p, loes: `*(${fmt(x, 2)}|${fmt(y, 2)})` }); },
});

const ag30 = task<B.Werk>({
  id: 'ag30', karte: 'koord', stufe: 2, familie: 'umgekehrt', title: 'Masse aus den Koordinaten', src: 'Kreativ · umgekehrt gefragt',
  gen: erst({ a: 40, R: 15, c: 14, dx: 15, dy: 20, l: 30 }, werk),
  draw: (w) => B.werkstueck(w, { koord: B.ecken(w).map(koordText), masse: { a: 'a = ?', R: 'R = ?', l: 'l = ?', s: 's = ?' } }),
  text: (w) => `Von einem Werkstück kennst du nur die Koordinaten der Eckpunkte (in mm). Berechne die Masse für die Zeichnung.<br>${gg(B.ecken(w).map((q, i) => `P${i} ${koordText(q)}`).join(', '), 'a) a, b) R, c) l, d) Länge s der Schräge, je in mm')}`,
  asks: (w) => [ganz('a) a', 'mm', w.a), ganz('b) R', 'mm', w.R), ganz('c) l', 'mm', w.l), num('d) s', 'mm', Math.hypot(w.dx, w.dy), 2, { tol: 0.002 })],
  fehler: (w) => {
    const E = B.ecken(w);
    return [
      { ask: 1, v: E[2][0], msg: 'Das ist die Koordinate x_2. Der Radius ist der Unterschied x_2 − x_1.' },
      { ask: 2, v: E[4][0], msg: 'Das ist die Koordinate x_4. Die Länge ist x_4 − x_5.' },
      { ask: 3, v: w.dx + w.dy, msg: 'Die Schräge ist die Hypotenuse. Quadrate addieren, dann die Wurzel.' },
      { ask: 3, v: E[4][1] - E[3][1], msg: 'Das ist nur der Höhenunterschied Δy. Die Schräge ist länger.' },
    ];
  },
  tipps: () => ['Eine Länge ist der Unterschied zweier Koordinaten: Ende minus Anfang.', 'Der Radius: Der Viertelkreis geht von P1 bis P2. R = x_2 − x_1 (oder y_2 − y_1).', 'Für die Schräge: Δx und Δy sind die Katheten. s = √(Δx² + Δy²).'],
  loesung: (w) => {
    const K = B.ecken(w);
    return [FO('l = x_4 − x_5', 's = √[Δx² + Δy²]'),
      E2('a) a', `x_1 = ${w.a} mm`),
      `b) R = x_2 − x_1 = ${K[2][0]} − ${K[1][0]} = <b>${w.R} mm</b> (auch y_2 − y_1 = ${w.R} mm)`,
      `c) l = x_4 − x_5 = ${K[4][0]} − ${K[5][0]} = <b>${w.l} mm</b>`,
      `d) Δx = ${K[3][0]} − ${K[4][0]} = ${w.dx} mm, Δy = ${K[4][1]} − ${K[3][1]} = ${w.dy} mm`,
      Z(`s = √[(${w.dx} mm)² + (${w.dy} mm)²]`), E('s', w2(Math.hypot(w.dx, w.dy)))];
  },
  loesungsbild: (w) => B.werkstueck(w, { koord: B.ecken(w).map(koordText), masse: { a: `*a = ${w.a}`, R: `*R${w.R}`, l: `*l = ${w.l}`, s: `*s = ${fmt(Math.hypot(w.dx, w.dy), 2)}` } }),
});
const w2 = (v: number) => w(v, 'mm', 2);

export const AUFGABEN: Task[] = klar([ag1, ag2, ag3, ag4, ag5, ag6, ag7, ag8, ag9, ag10, ag11, ag12, ag13, ag14, ag15, ag16, ag17, ag18, ag19, ag20, ag21, ag22, ag23, ag24, ag25, ag26, ag27, ag28, ag29, ag30] as Task[]);
