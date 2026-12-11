// Aufgaben zum Kapitel «Diagramme und Funktionen» (Paket P25, 11.12.2026).
// Quellen: Rechenbuch Metall S. 61–64, Tabellenbuch Metall S. 58–59. Eigene Werte, eigene Diagramme.
// Prüfungsstil: geg / ges, Formel ohne Zahlen, Werte mit Einheit, Resultat doppelt unterstrichen.
import { task, type NumAsk, type Task } from '../../../core/types';
import { C } from '../../../core/draw/svg';
import { erst } from '../../../core/erst';
import { fmt, pick, rng } from '../../../core/zahl';
import { eq } from '../../../core/text';
import { ord, W } from '../../maschinen/hilfe';
import { alsHtml } from '../formelsatz';
import { gg, zahl } from '../qn';
import { zeileHtml } from '../weg';
import * as B from './bilder';
import { anteil, drehzahl, durchmesser, kennlinie, kreisflaeche, mittelpunktswinkel, STUFEN, stufeUnter, TELLER, teilung } from './rechnen';

const RB = (s: string) => `nach Rechenbuch Metall, S. ${s}`;
const TB = (s: string) => `nach Tabellenbuch Metall, S. ${s}`;
const NB = ' ';
type X = [string, string];

/** Formeln ohne Zahlen, erste Zeile im Lösungsweg. */
const FO = (...f: string[]) => `Formel ohne Zahlen: ${f.map((x) => eq(alsHtml(x))).join(' und ')}`;
/** Rechenzeile. */
const Z = (t: string, vor = '') => `${vor ? `${vor} ` : ''}${eq(alsHtml(t))}`;
/** Resultat, doppelt unterstrichen. */
const E = (l: string, r: string, vor = '') => `${vor ? `${vor} ` : ''}${zeileHtml({ l, r, ergebnis: true })}`;
/** Wert mit Einheit (geschütztes Leerzeichen), Minus als echtes Minuszeichen. */
const w = (v: number, e: string, d = 3) => `${zahl(v, d)}${e ? `${NB}${e}` : ''}`;
const num = (k: string, unit: string, v: number, d: number, o: Partial<NumAsk> = {}): NumAsk => ({ k, unit, v, d, ...o });
const ganz = (k: string, unit: string, v: number, o: Partial<NumAsk> = {}): NumAsk => ({ k, unit, v, d: 0, tol: 1e-4, ...o });
/** Abgelesener Wert: 3 % Toleranz, aber mindestens ± min (etwa ein Fünftel des feinsten Netzabstands). */
const ab = (k: string, unit: string, v: number, d: number, min = 0): NumAsk => ({ k, unit, v, d, tol: Math.max(0.03, min / Math.abs(v)) });
const gz = (a: number, b: number) => rng(a, b, 1);
/** Koordinaten mit «｜», damit der Formelsatz keinen Bruch daraus macht. */
const pk = (x: number, y: number) => `(${zahl(x)}｜${zahl(y)})`;

/** Fehlwerte, die zu nahe an der Lösung liegen, doppelt oder (ohne neg) nicht positiv sind, fallen weg. */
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
      if (Math.abs(-e.v - x.v) <= 2 * tol * Math.abs(x.v)) continue; // nur Vorzeichen falsch: meldet die Prüfung selbst
      if (out.some((q) => q.ask === e.ask && Math.abs(q.v - e.v) <= 2 * tol * Math.abs(q.v))) continue;
      out.push(e);
    }
    return out;
  },
} : t));

// =====================================================================
// Karte «lesen»: Koordinatensystem, Werte ablesen, Achsen und Massstab
// =====================================================================
interface P1 { pts: B.P[]; i: number; j: number; k: number }
const ag1 = task<P1>({
  id: 'dg1', karte: 'lesen', stufe: 1, familie: 'bild', title: 'Punkte im Koordinatensystem', src: RB('62, 1. Beispiel'),
  gen: erst({ pts: [[4, 3], [1, 5], [6, 2]], i: 0, j: 1, k: 2 }, () => {
    for (;;) {
      const pts: B.P[] = [0, 1, 2].map(() => [gz(1, 7), gz(1, 6)]);
      const xs = new Set(pts.map((q) => q[0])), ys = new Set(pts.map((q) => q[1]));
      const swap = pts.some((a) => pts.some((b) => a !== b && a[0] === b[1] && a[1] === b[0]));
      if (xs.size === 3 && ys.size === 3 && !swap && pts.every((q) => q[0] !== q[1])) {
        const o = ord(3)[0];
        return { pts, i: o[0], j: o[1], k: o[2] };
      }
    }
  }),
  draw: (p) => B.linien({ x: { max: 8, schritt: 1, zeichen: 'x', einheit: 'cm' }, y: { max: 7, schritt: 1, zeichen: 'y', einheit: 'cm' }, punkte: p.pts.map((q, n) => ({ x: q[0], y: q[1], t: `P${n + 1}`, lage: 'or' as const, farbe: C.INK })), titel: 'Koordinatensystem' }),
  text: (p) => `Lies die Koordinaten im Bild ab. Der x-Wert kommt zuerst, dann der y-Wert.<br>${gg('Punkte P1, P2, P3 im Bild', `a) P${p.i + 1}, b) P${p.j + 1} je x und y in cm, c) welcher Punkt liegt bei ${pk(p.pts[p.k][0], p.pts[p.k][1])}?`)}`,
  asks: (p) => [ganz(`a) P${p.i + 1}: x`, 'cm', p.pts[p.i][0]), ganz(`a) P${p.i + 1}: y`, 'cm', p.pts[p.i][1]), ganz(`b) P${p.j + 1}: x`, 'cm', p.pts[p.j][0]), ganz(`b) P${p.j + 1}: y`, 'cm', p.pts[p.j][1]),
    { kind: 'choice', k: `c) Bei ${pk(p.pts[p.k][0], p.pts[p.k][1])} liegt`, opts: ['P1', 'P2', 'P3'], a: p.k, why: [0, 1, 2].map((n) => (n === p.k ? undefined : `P${n + 1} liegt bei ${pk(p.pts[n][0], p.pts[n][1])}. Zuerst nach rechts (x), dann nach oben (y).`)) }],
  fehler: (p) => [
    { ask: 0, v: p.pts[p.i][1], msg: 'Vertauscht. Der x-Wert ist der Abstand nach rechts und kommt zuerst.' },
    { ask: 1, v: p.pts[p.i][0], msg: 'Vertauscht. Der y-Wert ist der Abstand nach oben.' },
    { ask: 2, v: p.pts[p.j][1], msg: 'Vertauscht. Der x-Wert ist der Abstand nach rechts und kommt zuerst.' },
    { ask: 3, v: p.pts[p.j][0], msg: 'Vertauscht. Der y-Wert ist der Abstand nach oben.' },
  ],
  tipps: () => ['Vom Punkt senkrecht nach unten zur x-Achse, waagrecht nach links zur y-Achse.', 'Schreibweise P(x｜y): zuerst x, dann y.', 'x = Abstand von der y-Achse, y = Abstand von der x-Achse.'],
  loesung: (p) => [FO('P(x｜y)'),
    `x = Abstand von der y-Achse (nach rechts), y = Abstand von der x-Achse (nach oben).`,
    E(`a) P${p.i + 1}`, pk(p.pts[p.i][0], p.pts[p.i][1])), E(`b) P${p.j + 1}`, pk(p.pts[p.j][0], p.pts[p.j][1])),
    `c) Bei ${pk(p.pts[p.k][0], p.pts[p.k][1])} liegt <b>P${p.k + 1}</b>.`],
  loesungsbild: (p) => B.linien({ x: { max: 8, schritt: 1, zeichen: 'x', einheit: 'cm' }, y: { max: 7, schritt: 1, zeichen: 'y', einheit: 'cm' }, punkte: p.pts.map((q, n) => ({ x: q[0], y: q[1], t: `P${n + 1} ${pk(q[0], q[1])}`, lage: 'or' as const, ablesen: n !== p.k ? true : undefined })), titel: 'Koordinatensystem' }),
});

interface P2 { c: number; F1: number; F2: number; o?: number[] }
const ymaxFeder = (c: number) => Math.ceil((4 * c) / 20) * 20;
const federBild = (p: P2, loes: boolean) => B.linien({
  x: { max: 4, schritt: 0.5, zeichen: 'F', einheit: 'N', d: 1 }, y: { max: ymaxFeder(p.c), schritt: 20, zeichen: 's', einheit: 'mm' },
  kurven: [{ f: (F) => p.c * F, bis: 4, pts: [[1, p.c], [2, 2 * p.c], [3, 3 * p.c]], name: 'Feder' }],
  punkte: [{ x: 1, y: p.c, t: 'P1', lage: 'ul', farbe: C.L }, { x: 2, y: 2 * p.c, t: 'P2', lage: 'ul', farbe: C.L }, { x: 3, y: 3 * p.c, t: 'P3', lage: 'ul', farbe: C.L },
    { x: p.F1, y: p.c * p.F1, ablesen: true, tx: fmt(p.F1, 1), ty: loes ? `*${fmt(p.c * p.F1)}` : '?' }, { x: p.F2, y: p.c * p.F2, ablesen: true, tx: loes ? `*${fmt(p.F2, 1)}` : '?', ty: fmt(p.c * p.F2) }],
  titel: 'Federkennlinie',
});
const ag2 = task<P2>({
  id: 'dg2', karte: 'lesen', stufe: 1, familie: 'bild', title: 'Federkennlinie ablesen', src: RB('62, 2. Beispiel'),
  gen: erst({ c: 33, F1: 2.5, F2: 3.5, o: [1, 0, 2] }, () => {
    const c = pick([20, 24, 25, 30, 33, 35, 40]);
    let F1 = 0, F2 = 0;
    while (F1 === F2 || [1, 2, 3].includes(F1) || [1, 2, 3].includes(F2)) { F1 = rng(0.5, 3.5, 0.5); F2 = rng(0.5, 3.5, 0.5); }
    return { c, F1, F2, o: ord(3)[0] };
  }),
  draw: (p) => federBild(p, false),
  text: (p) => `Eine Schraubenfeder wurde geprüft: P1 ${pk(1, p.c)}, P2 ${pk(2, 2 * p.c)}, P3 ${pk(3, 3 * p.c)} (F in N, s in mm). Die Verbindungslinie ist die Federkennlinie.<br>${gg(`Kennlinie im Bild, F_1 = ${w(p.F1, 'N', 1)}, s_2 = ${w(p.c * p.F2, 'mm')}`, 'a) Federweg s_1 bei F_1, b) Federkraft F_2 bei s_2, c) Art des Zusammenhangs')}`,
  asks: (p) => [ab('a) s_1', 'mm', p.c * p.F1, 1, 4), ab('b) F_2', 'N', p.F2, 1),
    W('c) Federweg und Federkraft sind', p.o ?? [0, 1, 2], 'direkt proportional', [['indirekt proportional', 'Mehr Kraft gibt mehr Weg, nicht weniger. Die Kennlinie ist keine Hyperbel.'], ['nicht proportional', 'Die Kennlinie ist eine Gerade durch den Nullpunkt. Das heisst direkt proportional.']])],
  fehler: (p) => [{ ask: 0, v: p.F1 * 10, msg: 'Lies an der s-Achse ab (senkrecht), nicht an der F-Achse.' }, { ask: 1, v: p.c * p.F2, msg: 'Das ist der Federweg. Gesucht ist die Kraft auf der waagrechten Achse.' }],
  tipps: () => ['F ist die Abszisse (waagrecht), s die Ordinate (senkrecht).', 'a) Bei F_1 senkrecht hoch bis zur Kennlinie, dann waagrecht nach links zur s-Achse.', 'b) Bei s_2 waagrecht bis zur Kennlinie, dann senkrecht nach unten zur F-Achse. Kontrolle mit dem Dreisatz: s = s_1 : F_1 · F.'],
  loesung: (p) => [FO('s = [s_P1|F_P1] · F'),
    `a) Senkrechte bei F_1 = ${w(p.F1, 'N', 1)} bis zur Kennlinie, dann waagrecht zur s-Achse.`, Z(`s_1 = [${p.c} mm|1 N] · ${w(p.F1, 'N', 1)}`), E('s_1', w(p.c * p.F1, 'mm', 1)),
    `b) Waagrechte bei s_2 = ${w(p.c * p.F2, 'mm')} bis zur Kennlinie, dann senkrecht zur F-Achse.`, Z(`F_2 = [1 N|${p.c} mm] · ${w(p.c * p.F2, 'mm')}`), E('F_2', w(p.F2, 'N', 1)),
    'c) Gerade durch den Nullpunkt: <b>direkt proportional</b>. Doppelte Kraft, doppelter Weg.'],
  loesungsbild: (p) => federBild(p, true),
});

/** Fragen zu Achsen und Darstellung nach Tabellenbuch S. 58–59. */
const REGELN: [string, string, X, X][] = [
  ['Die waagrechte Achse heisst', 'Abszisse', ['Ordinate', 'Die Ordinate ist die senkrechte Achse (y-Achse).'], ['Koordinate', 'Koordinaten sind die Werte eines Punkts, keine Achse.']],
  ['Die senkrechte Achse heisst', 'Ordinate', ['Abszisse', 'Die Abszisse ist die waagrechte Achse (x-Achse).'], ['Koordinate', 'Koordinaten sind die Werte eines Punkts, keine Achse.']],
  ['Beim Punkt P(4｜3) ist die 4 der Abstand', 'von der y-Achse', ['von der x-Achse', 'Die 4 ist der x-Wert. Er zählt nach rechts, also von der y-Achse aus.'], ['vom Nullpunkt', 'Der Abstand vom Nullpunkt ist schräg. Die 4 zählt nur nach rechts.']],
  ['Die Einheit an der Teilung steht', 'zwischen den zwei letzten Zahlen', ['zwischen den zwei ersten Zahlen', 'Tabellenbuch: zwischen den beiden letzten positiven Zahlen oder hinter dem Formelzeichen.'], ['direkt unter dem Nullpunkt', 'Tabellenbuch: zwischen den beiden letzten positiven Zahlen oder hinter dem Formelzeichen.']],
  ['Netzlinien : Achsen : Kennlinien zeichnet man im Verhältnis', '1 : 2 : 4', ['1 : 1 : 2', 'Tabellenbuch: 1 : 2 : 4. Die Kennlinie ist am breitesten.'], ['4 : 2 : 1', 'Umgekehrt. Die Netzlinien sind am dünnsten, die Kennlinie am breitesten.']],
  ['Negative x-Werte trägt man vom Nullpunkt aus', 'nach links ab', ['nach rechts ab', 'Nach rechts gehen die positiven x-Werte.'], ['nach unten ab', 'Nach unten gehen die negativen y-Werte.']],
  ['Im Polarkoordinatensystem liegt der Winkel 0°', 'auf der Achse rechts', ['auf der Achse oben', 'Tabellenbuch: Die waagrechte Achse rechts vom Pol ist 0°. Positive Winkel zählen gegen den Uhrzeiger.'], ['auf der Achse links', 'Links liegt 180°. 0° ist rechts vom Pol.']],
];
interface P3 { q: number[]; o: number[][] }
const ag3 = task<P3>({
  id: 'dg3', karte: 'lesen', stufe: 1, familie: 'begruenden', title: 'Achsen, Punkte, Linien: die Regeln', src: TB('58–59'),
  gen: erst({ q: [0, 2, 4], o: ord(3, 3, 3) }, () => { const q = ord(7)[0].slice(0, 3); return { q, o: ord(3, 3, 3) }; }),
  draw: () => B.linien({ x: { max: 6, schritt: 1, zeichen: 'x', einheit: '' }, y: { max: 5, schritt: 1, zeichen: 'y', einheit: '' }, punkte: [{ x: 4, y: 3, t: 'P(4｜3)', ablesen: true, lage: 'or', farbe: C.L }], titel: 'Koordinatensystem', h: 360 }),
  text: () => `Beantworte die Fragen zum Zeichnen von Diagrammen.<br>${gg('Regeln aus dem Tabellenbuch', 'a) bis c)')}`,
  asks: (p) => p.q.map((i, n) => W(`${'abc'[n]}) ${REGELN[i][0]}`, p.o[n], REGELN[i][1], [REGELN[i][2], REGELN[i][3]])),
  tipps: () => ['Abszisse = waagrecht (x), Ordinate = senkrecht (y).', 'Ein Punkt: zuerst x (nach rechts), dann y (nach oben).', 'Linien: Netz dünn, Achsen mittel, Kennlinie breit (1 : 2 : 4).'],
  loesung: (p) => p.q.map((i, n) => `${'abc'[n]}) ${REGELN[i][0]} <b>${REGELN[i][1]}</b>.`),
});

interface P4 { v: number[]; L: number; i: number; o?: number[] }
const JAHRE = ['2021', '2022', '2023', '2024', '2025'];
const t4 = (p: P4) => teilung(Math.max(...p.v), p.L);
const ag4 = task<P4>({
  id: 'dg4', karte: 'lesen', stufe: 2, familie: 'rechnen', title: 'Massstab für ein Säulendiagramm', src: RB('63, Aufgabe 1'),
  gen: erst({ v: [89.6, 102.4, 114.1, 130.9, 148.2], L: 80, i: 2, o: [1, 0, 2] }, () => {
    for (;;) {
      const v = JAHRE.map(() => rng(20, 190, 0.1)), L = pick([60, 80, 100, 120]), k = Math.max(...v) / (L / 10), t = teilung(Math.max(...v), L);
      if (t / k > 1.08) return { v, L, i: gz(0, 4), o: ord(3)[0] };
    }
  }),
  draw: (p) => B.tabelle({ zeilen: [['Jahr', JAHRE], ['Teile in 1000', p.v.map((x) => fmt(x, 1))]], titel: 'Produzierte Teile' }),
  text: (p) => `Ein Betrieb will die Produktion als Säulendiagramm zeichnen (Werte in Tausend Stück). Für die Ordinate hat er ${w(p.L, 'mm', 0)} Platz. Die Teilung soll rund sein (1, 2 oder 5 mal eine Zehnerpotenz pro 10 mm).<br>${gg(`Werte in der Tabelle, Länge der Ordinate L = ${w(p.L, 'mm', 0)}`, `a) nötige Tausend pro 10 mm, b) runde Teilung, c) Höhe der Säule ${JAHRE[p.i]} in mm`)}`,
  asks: (p) => {
    const t = t4(p), alle = [1, 2, 5, 10, 20, 25, 50, 100], kl = alle.filter((x) => x < t).pop() ?? t / 2, gr = alle.find((x) => x > t * 1.5) ?? t * 5;
    return [num('a) nötig', 'Tausend/10 mm', Math.max(...p.v) / (p.L / 10), 2),
      W('b) Teilung pro 10 mm', p.o ?? [0, 1, 2], `${fmt(t)} Tausend`, [[`${fmt(kl)} Tausend`, `Zu klein: Die höchste Säule wäre ${fmt((Math.max(...p.v) / kl) * 10, 0)} mm hoch, es hat nur ${p.L} mm Platz.`], [`${fmt(gr)} Tausend`, 'Das passt auch, aber die Säulen werden unnötig klein. Nimm die kleinste runde Teilung, die reicht.']]),
      num('c) Höhe', 'mm', (p.v[p.i] / t) * 10, 1)];
  },
  fehler: (p) => [
    { ask: 0, v: Math.max(...p.v) / p.L, msg: 'Das ist pro 1 mm. Gefragt ist pro 10 mm: mal 10.' },
    { ask: 0, v: p.L / Math.max(...p.v), msg: 'Umgekehrt geteilt. Wert durch Länge.' },
    { ask: 2, v: (p.v[p.i] / (Math.max(...p.v) / (p.L / 10))) * 10, msg: 'Du hast mit der nötigen Teilung gerechnet. Rechne mit der runden Teilung aus b).' },
    { ask: 2, v: p.v[p.i] / t4(p), msg: 'Das sind Einheiten von 10 mm. Noch mal 10 mm rechnen.' },
  ],
  tipps: () => ['Die höchste Säule muss Platz haben: grösster Wert durch Länge.', 'Nötig = grösster Wert : (L : 10 mm). Dann die nächste runde Zahl (1, 2, 5, 10, 20, 50 …) darüber wählen.', 'Höhe einer Säule = Wert : Teilung · 10 mm.'],
  loesung: (p) => {
    const mx = Math.max(...p.v), t = t4(p);
    return [FO('M_nötig = [y_max|L] · 10 mm', 'h = [y|M] · 10 mm'),
      Z(`M_nötig = [${fmt(mx, 1)} Tausend|${p.L} mm] · 10 mm`, 'a)'), E('M_nötig', w(mx / (p.L / 10), 'Tausend/10 mm', 2)),
      `b) Die nächste runde Zahl darüber: <b>${fmt(t)} Tausend pro 10 mm</b>. Die höchste Säule wird ${fmt((mx / t) * 10, 1)} mm hoch und hat Platz.`,
      Z(`h = [${fmt(p.v[p.i], 1)} Tausend|${fmt(t)} Tausend] · 10 mm`, 'c)'), E('h', w((p.v[p.i] / t) * 10, 'mm', 1))];
  },
  loesungsbild: (p) => { const t = t4(p), ymax = Math.ceil((Math.max(...p.v) * 1.05) / t) * t; return B.saeulen({ s: p.v.map((v, i) => ({ t: JAHRE[i], v, w: i === p.i ? `*${fmt(v, 1)}` : fmt(v, 1) })), y: { max: ymax, schritt: t * (ymax / t > 10 ? 2 : 1), zeichen: 'Teile', einheit: '1000' }, titel: 'Produzierte Teile' }); },
});

interface P5 { d1: number; A2: number }
const parabel = (p: P5, loes: boolean) => B.linien({
  x: { max: 6, schritt: 1, zeichen: 'd', einheit: 'mm', teil: 2 }, y: { max: 30, schritt: 5, zeichen: 'A', einheit: 'mm²' },
  kurven: [{ f: kreisflaeche, bis: 6, pts: [0, 1, 2, 3, 4, 5, 6].map((d): B.P => [d, kreisflaeche(d)]), marken: true }],
  punkte: [{ x: p.d1, y: kreisflaeche(p.d1), ablesen: true, tx: fmt(p.d1, 1), ty: loes ? `*${fmt(kreisflaeche(p.d1), 1)}` : '?' }, { x: durchmesser(p.A2), y: p.A2, ablesen: true, tx: loes ? `*${fmt(durchmesser(p.A2), 1)}` : '?', ty: fmt(p.A2, 1) }],
  titel: 'Parabel: Kreisfläche',
});
const ag5 = task<P5>({
  id: 'dg5', karte: 'lesen', stufe: 2, familie: 'bild', title: 'Parabel: Kreisfläche ablesen', src: RB('62–63, Beispiele 3 bis 5'),
  gen: erst({ d1: 2.6, A2: 27.5 }, () => {
    for (;;) { const d1 = rng(1.2, 4.8, 0.1), A2 = rng(6, 27.5, 0.5); if (Math.abs(durchmesser(A2) - d1) > 0.6 && Math.abs(kreisflaeche(d1) - A2) > 3) return { d1, A2 }; }
  }),
  draw: (p) => parabel(p, false),
  text: (p) => `Das Bild zeigt die Kreisfläche A in Abhängigkeit vom Durchmesser d. Die Kurve ist eine Parabel.<br>${gg(`Parabel im Bild, d_1 = ${w(p.d1, 'mm', 1)}, A_2 = ${w(p.A2, 'mm²', 1)}`, 'a) A_1 zu d_1, b) d_2 zu A_2 (ablesen, dann mit der Formel kontrollieren)')}`,
  asks: (p) => [ab('a) A_1', 'mm²', kreisflaeche(p.d1), 1, 0.5), ab('b) d_2', 'mm', durchmesser(p.A2), 1, 0.1)],
  fehler: (p) => [{ ask: 0, v: Math.PI * p.d1, msg: 'Das ist der Umfang. Die Fläche wächst mit d², darum ist die Kurve gebogen.' }, { ask: 1, v: (p.A2 * 4) / Math.PI, msg: 'Am Schluss fehlt die Wurzel: d = √(4 · A : π).' }, { ask: 0, v: (Math.PI / 4) * p.d1, msg: 'Der Durchmesser gehört ins Quadrat: d².' }],
  tipps: () => ['a) Bei d_1 senkrecht hoch zur Kurve, dann waagrecht zur A-Achse.', 'b) Bei A_2 waagrecht zur Kurve, dann senkrecht zur d-Achse.', 'Kontrolle: A = π : 4 · d², umgekehrt d = √(4 · A : π).'],
  loesung: (p) => [FO('A = [π|4] · d²', 'd = √[4 · A : π]'),
    `a) Senkrechte bei d_1 bis zur Parabel, waagrecht zur A-Achse. Kontrolle:`, Z(`A_1 = [π|4] · (${w(p.d1, 'mm', 1)})²`), E('A_1', w(kreisflaeche(p.d1), 'mm²', 1)),
    `b) Waagrechte bei A_2 bis zur Parabel, senkrecht zur d-Achse. Kontrolle:`, Z(`d_2 = √[4 · ${w(p.A2, 'mm²', 1)} : π]`), E('d_2', w(durchmesser(p.A2), 'mm', 1)),
    'Doppelter Durchmesser gibt vierfache Fläche. Darum steigt die Parabel immer steiler.'],
  loesungsbild: (p) => parabel(p, true),
});

// =====================================================================
// Karte «linear»: Gerade, Steigung, y = m · x + b, Schnittpunkt
// =====================================================================
interface P6 { a: B.P; b: B.P }
const m6 = (p: P6) => (p.b[1] - p.a[1]) / (p.b[0] - p.a[0]);
const bild6 = (p: P6, loes: boolean) => {
  const m = m6(p), c = p.a[1] - m * p.a[0];
  return B.linien({ x: { max: 8, schritt: 1, zeichen: 'x', einheit: '' }, y: { max: 8, schritt: 1, zeichen: 'y', einheit: '' },
    kurven: [{ f: (x) => m * x + c, von: 0, bis: 8 }], dreieck: { a: p.a, b: p.b, tx: loes ? `*Δx = ${p.b[0] - p.a[0]}` : 'Δx', ty: loes ? `*Δy = ${zahl(p.b[1] - p.a[1])}` : 'Δy' },
    punkte: [{ x: p.a[0], y: p.a[1], t: `P1 ${pk(p.a[0], p.a[1])}`, lage: m > 0 ? 'ol' : 'ul' }, { x: p.b[0], y: p.b[1], t: `P2 ${pk(p.b[0], p.b[1])}`, lage: m > 0 ? 'ol' : 'ul' }], titel: 'Steigungsdreieck' });
};
const ag6 = task<P6>({
  id: 'dg6', karte: 'linear', stufe: 1, familie: 'rechnen', title: 'Steigung aus zwei Punkten', src: 'Lernwerkstatt · lineare Funktion',
  gen: erst({ a: [2, 2], b: [6, 7] }, () => {
    for (;;) {
      // x_1 ab 2: Der Name «P1 (x｜y)» links vom Punkt hat so Platz neben der Teilung der y-Achse.
      const a: B.P = [gz(2, 4), gz(1, 7)], b: B.P = [a[0] + gz(2, 4), gz(1, 7)];
      if (b[1] !== a[1] && b[0] <= 8 && Math.abs(b[1] - a[1]) >= 2 && Math.abs(b[1] - a[1]) !== b[0] - a[0]) return { a, b };
    }
  }),
  draw: (p) => bild6(p, false),
  text: (p) => `Eine Gerade geht durch P1 ${pk(p.a[0], p.a[1])} und P2 ${pk(p.b[0], p.b[1])}.<br>${gg(`P1 ${pk(p.a[0], p.a[1])}, P2 ${pk(p.b[0], p.b[1])}`, 'a) Δx, b) Δy, c) Steigung m')}`,
  asks: (p) => [ganz('a) Δx', '', p.b[0] - p.a[0]), ganz('b) Δy', '', p.b[1] - p.a[1], { neg: true }), num('c) m', '', m6(p), 2, { neg: true })],
  fehler: (p) => [{ ask: 2, v: (p.b[0] - p.a[0]) / (p.b[1] - p.a[1]), msg: 'Umgekehrt geteilt. Steigung = Δy : Δx (hoch durch weit).' }, { ask: 2, v: p.b[1] / p.b[0], msg: 'Du hast nur P2 genommen. Die Steigung braucht die Unterschiede zwischen zwei Punkten.' }],
  tipps: () => ['Steigung = wie viel es hochgeht pro 1 nach rechts.', 'Δx = x_2 − x_1, Δy = y_2 − y_1. Geht die Gerade nach unten, ist Δy negativ.', 'm = Δy : Δx.'],
  loesung: (p) => [FO('m = [Δy|Δx] = [y_2 − y_1|x_2 − x_1]'),
    E('Δx', `${p.b[0]} − ${p.a[0]} = ${p.b[0] - p.a[0]}`, 'a)'), E('Δy', `${p.b[1]} − ${p.a[1]} = ${zahl(p.b[1] - p.a[1])}`, 'b)'),
    Z(`m = [${zahl(p.b[1] - p.a[1])}|${p.b[0] - p.a[0]}]`, 'c)'), E('m', zahl(m6(p), 2)),
    m6(p) > 0 ? 'Positive Steigung: Die Gerade steigt nach rechts.' : 'Negative Steigung: Die Gerade fällt nach rechts.'],
  loesungsbild: (p) => bild6(p, true),
});

interface P7 { m: number; b: number; x3: number }
const bild7 = (p: P7, loes: boolean) => B.linien({ x: { max: 8, schritt: 1, zeichen: 'x', einheit: '' }, y: { max: 10, schritt: 1, zeichen: 'y', einheit: '' },
  kurven: [{ f: (x) => p.m * x + p.b, von: 0, bis: 8 }],
  dreieck: { a: [2, p.m * 2 + p.b], b: [4, p.m * 4 + p.b], tx: loes ? '*Δx = 2' : 'Δx', ty: loes ? `*Δy = ${zahl(2 * p.m)}` : 'Δy' },
  punkte: [{ x: 0, y: p.b, t: loes ? `*b = ${p.b}` : 'b = ?', lage: p.m > 0 ? 'ur' : 'or' }, ...(loes ? [{ x: p.x3, y: p.m * p.x3 + p.b, ablesen: true as const, tx: `${p.x3}`, ty: `*${fmt(p.m * p.x3 + p.b, 1)}` }] : [])], titel: 'Gerade' });
const ag7 = task<P7>({
  id: 'dg7', karte: 'linear', stufe: 1, familie: 'bild', title: 'Gleichung einer Geraden ablesen', src: 'Lernwerkstatt · lineare Funktion',
  gen: erst({ m: 0.5, b: 2, x3: 7 }, () => {
    for (;;) {
      const m = pick([0.5, 1, 1.5, -0.5, -1]), b = gz(1, 8), x3 = gz(5, 8), y8 = m * 8 + b;
      if (y8 >= 0.5 && y8 <= 10 && m * x3 + b > 0 && m * 4 + b >= 0) return { m, b, x3 };
    }
  }),
  draw: (p) => bild7(p, false),
  text: (p) => `Lies die Gerade im Bild ab und stelle ihre Gleichung auf: y = m · x + b.<br>${gg('Gerade im Bild', `a) y-Achsenabschnitt b, b) Steigung m, c) y für x = ${p.x3}`)}`,
  asks: (p) => [ganz('a) b', '', p.b), num('b) m', '', p.m, 1, { neg: true }), num('c) y', '', p.m * p.x3 + p.b, 1)],
  fehler: (p) => [{ ask: 2, v: p.m * p.x3, msg: 'Der y-Achsenabschnitt b fehlt: y = m · x + b.' }, { ask: 2, v: p.b * p.x3 + p.m, msg: 'm und b vertauscht. m steht beim x.' }, { ask: 1, v: 1 / p.m, msg: 'Umgekehrt. Steigung = Δy : Δx.' }],
  tipps: () => ['b ist der Wert, wo die Gerade die y-Achse schneidet (bei x = 0).', 'm: Gehe 2 nach rechts und schau, wie viel es hoch- oder runtergeht. Dann durch 2 teilen.', 'Einsetzen: y = m · x + b.'],
  loesung: (p) => [FO('y = m · x + b', 'm = [Δy|Δx]'),
    E('b', `${p.b}`, 'a)'), `Die Gerade schneidet die y-Achse bei y = ${p.b}.`,
    Z(`m = [${zahl(2 * p.m)}|2]`, 'b)'), E('m', zahl(p.m, 1)),
    `Gleichung: y = ${zahl(p.m, 1)} · x + ${p.b}`,
    Z(`y = ${zahl(p.m, 1)} · ${p.x3} + ${p.b}`, 'c)'), E('y', fmt(p.m * p.x3 + p.b, 1))],
  loesungsbild: (p) => bild7(p, true),
});

interface P8 { m: number; b: number; xs: number[]; y2: number }
const ag8 = task<P8>({
  id: 'dg8', karte: 'linear', stufe: 2, familie: 'umgekehrt', title: 'Wertetabelle zur Geraden', src: 'Lernwerkstatt · Wertetabelle',
  gen: erst({ m: 3, b: 5, xs: [0, 2, 4, 6], y2: 41 }, () => {
    const m = pick([1.5, 2, 2.5, 3, 4, 5]), b = gz(2, 12), xs = [0, 2, 4, 6];
    let y2 = 0;
    while (xs.some((x) => m * x + b === y2) || y2 <= b) y2 = m * gz(7, 15) + b;
    return { m, b, xs, y2 };
  }),
  draw: (p) => B.tabelle({ zeilen: [['x', [...p.xs.map(String), '?']], ['y', [...p.xs.map((x, i) => (i === 2 ? '?' : fmt(p.m * x + p.b, 1))), fmt(p.y2, 1)]]], titel: 'Wertetabelle' }),
  text: (p) => `Zur Geraden y = ${fmt(p.m, 1)} · x + ${p.b} gehört die Wertetabelle im Bild. Fülle die Lücken.<br>${gg(`y = ${fmt(p.m, 1)} · x + ${p.b}`, `a) y für x = ${p.xs[2]}, b) x für y = ${fmt(p.y2, 1)}`)}`,
  asks: (p) => [num('a) y', '', p.m * p.xs[2] + p.b, 1), num('b) x', '', (p.y2 - p.b) / p.m, 2)],
  fehler: (p) => [
    { ask: 0, v: p.m * p.xs[2], msg: 'b fehlt. Zuerst mal m, dann plus b.' },
    { ask: 1, v: p.y2 / p.m - p.b, msg: 'Falsche Reihenfolge beim Umstellen: zuerst − b, dann : m.' },
    { ask: 1, v: (p.y2 + p.b) / p.m, msg: 'Beim Umstellen wird + b zu − b.' },
    { ask: 1, v: p.y2 / p.m, msg: 'b fehlt. Zuerst b abziehen, dann durch m teilen.' },
  ],
  tipps: () => ['a) x einsetzen: y = m · x + b.', 'b) Umgekehrt: Gleichung nach x umstellen.', 'x = (y − b) : m. Probe: x wieder einsetzen.'],
  loesung: (p) => {
    const x = (p.y2 - p.b) / p.m;
    return [FO('y = m · x + b', 'x = [y − b|m]'),
      Z(`y = ${fmt(p.m, 1)} · ${p.xs[2]} + ${p.b}`, 'a)'), E('y', fmt(p.m * p.xs[2] + p.b, 1)),
      Z(`x = [${fmt(p.y2, 1)} − ${p.b}|${fmt(p.m, 1)}]`, 'b)'), E('x', fmt(x, 2)),
      `Probe: ${fmt(p.m, 1)} · ${fmt(x, 2)} + ${p.b} = ${fmt(p.y2, 1)}.`];
  },
  loesungsbild: (p) => B.tabelle({ zeilen: [['x', [...p.xs.map(String), `*${fmt((p.y2 - p.b) / p.m, 2)}`]], ['y', [...p.xs.map((x, i) => (i === 2 ? `*${fmt(p.m * x + p.b, 1)}` : fmt(p.m * x + p.b, 1))), fmt(p.y2, 1)]]], titel: 'Wertetabelle' }),
});

interface P9 { vA: number; vB: number; t: number }
const bild9 = (p: P9, loes: boolean) => {
  const ymax = Math.ceil((10 * Math.max(p.vA, p.vB)) / 50) * 50;
  return B.linien({ x: { max: 10, schritt: 1, zeichen: 't', einheit: 'min' }, y: { max: ymax, schritt: ymax / 5, zeichen: 's', einheit: 'm' },
    kurven: [{ f: (t) => p.vA * t, name: 'A', farbe: B.FARBEN[0] }, { f: (t) => p.vB * t, name: 'B', farbe: B.FARBEN[1] }],
    punkte: [{ x: 5, y: 5 * p.vA, ablesen: true, tx: '5', ty: fmt(5 * p.vA), farbe: B.FARBEN[0] }, ...(loes ? [] : [{ x: 6, y: 6 * p.vB, t: `6 min → ${fmt(6 * p.vB)} m`, lage: p.vB > p.vA ? 'ol' as const : 'ur' as const, farbe: B.FARBEN[1] }]), ...(loes ? [{ x: p.t, y: p.vB * p.t, ablesen: 'x' as const, tx: fmt(p.t), t: `*s_B = ${fmt(p.vB * p.t)} m`, lage: p.vB > p.vA ? 'ol' as const : 'ur' as const }] : [])], titel: 'Weg-Zeit-Diagramm' });
};
const ag9 = task<P9>({
  id: 'dg9', karte: 'linear', stufe: 2, familie: 'bild', title: 'Weg-Zeit-Diagramm von zwei Staplern', src: 'Lernwerkstatt · gleichförmige Bewegung',
  gen: erst({ vA: 30, vB: 20, t: 7 }, () => { let vA = 0, vB = 0; while (vA === vB) { vA = pick([10, 15, 20, 25, 30, 40]); vB = pick([10, 15, 20, 25, 30, 40]); } return { vA, vB, t: pick([3, 4, 6, 7, 8, 9]) }; }),
  draw: (p) => bild9(p, false),
  text: (p) => `Zwei Gabelstapler A und B fahren gleichförmig durch die Halle. Das Bild zeigt den Weg s über der Zeit t.<br>${gg('Weg-Zeit-Diagramm', `a) Geschwindigkeit v_A in m/min, b) Weg von B nach t = ${p.t} min, c) welcher ist schneller?`)}`,
  asks: (p) => [num('a) v_A', 'm/min', p.vA, 0), num('b) s_B', 'm', p.vB * p.t, 0),
    { kind: 'choice', k: 'c) Schneller ist', opts: ['Stapler A', 'Stapler B'], a: p.vA > p.vB ? 0 : 1, why: p.vA > p.vB ? [undefined, 'Die Gerade von A ist steiler. Steiler heisst mehr Weg in der gleichen Zeit.'] : ['Die Gerade von B ist steiler. Steiler heisst mehr Weg in der gleichen Zeit.', undefined] }],
  fehler: (p) => [{ ask: 0, v: 5 * p.vA, msg: 'Das ist der Weg nach 5 min. Geschwindigkeit = Weg : Zeit.' }, { ask: 0, v: 5 / (5 * p.vA), msg: 'Umgekehrt geteilt. v = s : t.' }, { ask: 1, v: p.vA * p.t, msg: 'Das ist Stapler A. Gefragt ist B.' }],
  tipps: () => ['Die Steigung im Weg-Zeit-Diagramm ist die Geschwindigkeit.', 'v = Δs : Δt. Nimm einen gut ablesbaren Punkt, z. B. bei 5 min.', 'Weg = v · t. Steiler = schneller.'],
  loesung: (p) => [FO('v = [Δs|Δt]', 's = v · t'),
    Z(`v_A = [${fmt(5 * p.vA)} m|5 min]`, 'a)'), E('v_A', w(p.vA, 'm/min', 0)),
    `b) Von B: ${fmt(6 * p.vB)} m nach 6 min, also ${fmt(p.vB)} m pro min.`, Z(`s_B = ${p.vB} m/min · ${p.t} min`), E('s_B', w(p.vB * p.t, 'm', 0)),
    `c) <b>Stapler ${p.vA > p.vB ? 'A' : 'B'}</b>: Seine Gerade ist steiler.`],
  loesungsbild: (p) => bild9(p, true),
});

interface P10 { R: number; k: number; n2: number; n3: number; o?: number[] }
const ymax10 = (p: P10) => Math.ceil((p.R + p.k * 100) / 500) * 500;
const bild10 = (p: P10, loes: boolean) => {
  const ymax = ymax10(p);
  return B.linien({ x: { max: 100, schritt: 10, zeichen: 'n', einheit: 'Stück' }, y: { max: ymax, schritt: ymax / 5, zeichen: 'K', einheit: 'CHF', teil: 2 },
    kurven: [{ f: (n) => p.R + p.k * n, bis: 100 }],
    punkte: [{ x: 0, y: p.R, t: loes ? `*K_R = ${p.R}` : 'K_R = ?', lage: 'ur' }, { x: p.n2, y: p.R + p.k * p.n2, ablesen: true, tx: `${p.n2}`, ty: fmt(p.R + p.k * p.n2) }], titel: 'Kosten einer Serie' });
};
const ag10 = task<P10>({
  id: 'dg10', karte: 'linear', stufe: 2, familie: 'rechnen', title: 'Kosten mit Rüstkosten', src: 'Lernwerkstatt · Kostendiagramm',
  gen: erst({ R: 400, k: 12, n2: 50, n3: 85, o: [2, 0, 1] }, () => {
    // K_R liegt auf einer Netzlinie (halber Teilstrich), damit man es genau ablesen kann.
    for (;;) { const p = { R: rng(200, 800, 100), k: pick([4, 5, 6, 8, 12, 15, 20, 24]), n2: pick([40, 50, 60]), n3: rng(65, 95, 5), o: ord(3)[0] }; if (p.R % (ymax10(p) / 10) === 0) return p; }
  }),
  draw: (p) => bild10(p, false),
  text: (p) => `Für eine Serie Drehteile rechnet ein Betrieb mit festen Rüstkosten K_R und gleichen Kosten pro Stück. Das Bild zeigt die Kosten K über der Stückzahl n.<br>${gg(`Diagramm, Punkt bei n = ${p.n2} Stück`, `a) Rüstkosten K_R, b) Kosten pro Stück k, c) K für ${p.n3} Stück, d) Art des Zusammenhangs`)}`,
  asks: (p) => [num('a) K_R', 'CHF', p.R, 0), num('b) k', 'CHF/Stück', p.k, 2), num('c) K', 'CHF', p.R + p.k * p.n3, 0),
    W('d) Kosten und Stückzahl sind', p.o ?? [0, 1, 2], 'nicht proportional', [['direkt proportional', 'Eine Gerade allein reicht nicht. Direkt proportional heisst: Gerade durch den Nullpunkt. Hier beginnt sie bei K_R.'], ['indirekt proportional', 'Mehr Stück kosten mehr, nicht weniger. Indirekt wäre eine Hyperbel.']])],
  fehler: (p) => [
    { ask: 1, v: (p.R + p.k * p.n2) / p.n2, msg: 'Die Rüstkosten gehören nicht zu den Stückkosten. Zuerst K_R abziehen, dann durch n teilen.' },
    { ask: 2, v: p.k * p.n3, msg: 'Die Rüstkosten fehlen: K = K_R + k · n.' },
    { ask: 2, v: ((p.R + p.k * p.n2) / p.n2) * p.n3, msg: 'Mit dem Dreisatz geht es hier nicht: Die Gerade geht nicht durch den Nullpunkt.' },
  ],
  tipps: () => ['Bei n = 0 Stück zahlst du schon die Rüstkosten: Dort schneidet die Gerade die K-Achse.', 'k ist die Steigung: k = (K − K_R) : n.', 'K = K_R + k · n. Das ist y = m · x + b mit m = k und b = K_R.'],
  loesung: (p) => {
    const K2 = p.R + p.k * p.n2;
    return [FO('K = K_R + k · n', 'k = [K − K_R|n]'),
      E('K_R', w(p.R, 'CHF', 0), 'a)'), 'Die Gerade schneidet die K-Achse bei n = 0.',
      Z(`k = [${fmt(K2)} CHF − ${fmt(p.R)} CHF|${p.n2} Stück]`, 'b)'), E('k', w(p.k, 'CHF/Stück', 2)),
      Z(`K = ${fmt(p.R)} CHF + ${p.k} CHF/Stück · ${p.n3} Stück`, 'c)'), E('K', w(p.R + p.k * p.n3, 'CHF', 0)),
      'd) <b>nicht proportional</b>: Die Gerade beginnt bei K_R, nicht im Nullpunkt. Doppelt so viele Stück kosten nicht doppelt so viel.'];
  },
  loesungsbild: (p) => bild10(p, true),
});

interface P11 { RA: number; kA: number; RB: number; kB: number; nx: number }
const nS = (p: P11) => (p.RB - p.RA) / (p.kA - p.kB);
const bild11 = (p: P11, loes: boolean) => {
  const xmax = Math.ceil((nS(p) * 2) / 20) * 20, ymax = Math.ceil(Math.max(p.RA + p.kA * xmax, p.RB + p.kB * xmax) / 500) * 500, n = nS(p);
  return B.linien({ x: { max: xmax, schritt: xmax / 10, zeichen: 'n', einheit: 'Stück' }, y: { max: ymax, schritt: ymax / 5, zeichen: 'K', einheit: 'CHF' },
    kurven: [{ f: (x) => p.RA + p.kA * x, bis: xmax, name: 'A', farbe: B.FARBEN[0] }, { f: (x) => p.RB + p.kB * x, bis: xmax, name: 'B', farbe: B.FARBEN[1] }],
    punkte: [{ x: n, y: p.RA + p.kA * n, t: 'S', lage: 'ul', ablesen: loes, tx: loes ? `*${fmt(n)}` : undefined, ty: loes ? `*${fmt(p.RA + p.kA * n)}` : undefined }], titel: 'Zwei Angebote' });
};
const ag11 = task<P11>({
  id: 'dg11', karte: 'linear', stufe: 3, familie: 'kette', knobel: true, title: 'Schnittpunkt: Welche Maschine lohnt sich?', src: 'Lernwerkstatt · Schnittpunkt zweier Geraden',
  gen: erst({ RA: 200, kA: 9, RB: 800, kB: 5, nx: 220 }, () => {
    for (;;) {
      const RA = rng(100, 500, 50), RB = RA + rng(300, 1200, 100), kB = pick([2, 3, 4, 5, 6]), kA = kB + pick([2, 3, 4, 5, 8, 10]), p = { RA, kA, RB, kB, nx: 0 };
      const n = nS(p);
      if (Number.isInteger(n) && n >= 30 && n <= 250) return { ...p, nx: Math.random() < 0.5 ? Math.round(n * 0.5 / 10) * 10 || 10 : Math.round(n * 1.6 / 10) * 10 };
    }
  }),
  draw: (p) => bild11(p, false),
  text: (p) => `Ein Teil kann auf zwei Maschinen gefertigt werden. Maschine A: Rüstkosten ${p.RA} CHF, ${p.kA} CHF pro Stück. Maschine B: Rüstkosten ${p.RB} CHF, ${p.kB} CHF pro Stück. Im Schnittpunkt S kosten beide gleich viel.<br>${gg(`K_A = ${p.RA} CHF + ${p.kA} CHF/Stück · n, K_B = ${p.RB} CHF + ${p.kB} CHF/Stück · n`, `a) Stückzahl n_S im Schnittpunkt, b) Kosten K_S, c) günstigere Maschine für ${p.nx} Stück`)}`,
  asks: (p) => [ganz('a) n_S', 'Stück', nS(p)), num('b) K_S', 'CHF', p.RA + p.kA * nS(p), 0),
    { kind: 'choice', k: `c) Für ${p.nx} Stück ist günstiger`, opts: ['Maschine A', 'Maschine B'], a: p.nx < nS(p) ? 0 : 1, why: p.nx < nS(p) ? [undefined, `Links vom Schnittpunkt liegt die Gerade von A tiefer. Bei wenig Stück zählen die tiefen Rüstkosten.`] : [`Rechts vom Schnittpunkt liegt die Gerade von B tiefer. Bei vielen Stück zählen die tiefen Stückkosten.`, undefined] }],
  fehler: (p) => [{ ask: 0, v: (p.RB + p.RA) / (p.kA + p.kB), msg: 'Gleichsetzen: K_A = K_B. Dann die Rüstkosten auf eine Seite, die n auf die andere: Unterschiede, nicht Summen.' }, { ask: 0, v: (p.RB - p.RA) / p.kA, msg: 'Durch den Unterschied der Stückkosten teilen: k_A − k_B.' }, { ask: 1, v: p.RB + p.kA * nS(p), msg: 'Rüstkosten und Stückkosten müssen von der gleichen Maschine sein.' }],
  tipps: () => ['Im Schnittpunkt sind beide Kosten gleich: K_A = K_B.', 'R_A + k_A · n = R_B + k_B · n. Umstellen: n · (k_A − k_B) = R_B − R_A.', 'n_S = (R_B − R_A) : (k_A − k_B). Dann n_S in eine der beiden Gleichungen einsetzen.'],
  loesung: (p) => {
    const n = nS(p);
    return [FO('n_S = [R_B − R_A|k_A − k_B]', 'K_S = R_A + k_A · n_S'),
      `Gleichsetzen: ${p.RA} + ${p.kA} · n = ${p.RB} + ${p.kB} · n`,
      Z(`n_S = [${p.RB} CHF − ${p.RA} CHF|${p.kA} CHF/Stück − ${p.kB} CHF/Stück]`, 'a)'), E('n_S', w(n, 'Stück', 0)),
      Z(`K_S = ${p.RA} CHF + ${p.kA} CHF/Stück · ${fmt(n)} Stück`, 'b)'), E('K_S', w(p.RA + p.kA * n, 'CHF', 0)),
      `Probe mit B: ${p.RB} + ${p.kB} · ${fmt(n)} = ${fmt(p.RB + p.kB * n)} CHF.`,
      `c) Für ${p.nx} Stück: A kostet ${fmt(p.RA + p.kA * p.nx)} CHF, B kostet ${fmt(p.RB + p.kB * p.nx)} CHF. Günstiger ist <b>Maschine ${p.nx < n ? 'A' : 'B'}</b>.`];
  },
  loesungsbild: (p) => bild11(p, true),
});

interface P12 { h: number; l: number; l2: number }
const bild12 = (p: P12, loes: boolean) => B.linien({ x: { max: 12, schritt: 2, zeichen: 'l', einheit: 'm' }, y: { max: 1.2, schritt: 0.2, zeichen: 'h', einheit: 'm', d: 1 },
  kurven: [{ pts: [[0, 0], [p.l, p.h]], farbe: C.INK }],
  dreieck: { a: [0, 0], b: [p.l, p.h], tx: `Δl = ${fmt(p.l, 1)} m`, ty: `Δh = ${fmt(p.h, 2)} m` },
  punkte: loes ? [{ x: p.l2, y: (p.h / p.l) * p.l2, ablesen: true, tx: fmt(p.l2, 1), ty: `*${fmt((p.h / p.l) * p.l2, 2)}` }] : [], titel: 'Rampe' });
const ag12 = task<P12>({
  id: 'dg12', karte: 'linear', stufe: 1, familie: 'rechnen', title: 'Steigung einer Rampe in Prozent', src: 'Lernwerkstatt · Steigung in %',
  gen: erst({ h: 0.6, l: 10, l2: 4 }, () => { for (;;) { const l = rng(6, 12, 1), h = rng(0.3, 1.1, 0.05), l2 = rng(2, l - 1, 1); if ((h / l) * 100 >= 3 && (h / l) * 100 <= 12) return { h, l, l2 }; } }),
  draw: (p) => bild12(p, false),
  text: (p) => `Eine Rampe zur Werkhalle steigt auf ${w(p.l, 'm', 1)} waagrechter Länge um ${w(p.h, 'm', 2)}.<br>${gg(`Δh = ${w(p.h, 'm', 2)}, Δl = ${w(p.l, 'm', 1)}`, `a) Steigung m, b) Steigung in %, c) Höhe nach ${w(p.l2, 'm', 1)}`)}`,
  asks: (p) => [num('a) m', '', p.h / p.l, 3), num('b) Steigung', '%', (p.h / p.l) * 100, 1), num('c) h', 'm', (p.h / p.l) * p.l2, 3)],
  fehler: (p) => [{ ask: 0, v: p.l / p.h, msg: 'Umgekehrt. Steigung = Höhe : Länge.' }, { ask: 1, v: p.h / p.l, msg: 'Noch mal 100 % rechnen.' }, { ask: 2, v: p.h * p.l2, msg: 'Zuerst die Höhe pro 1 m Länge (die Steigung), dann mal die Länge.' }],
  tipps: () => ['Steigung = Höhenunterschied : waagrechte Länge.', 'In Prozent: mal 100 %. 6 % heisst 6 cm Höhe pro 1 m Länge.', 'Höhe = Steigung · Länge.'],
  loesung: (p) => [FO('m = [Δh|Δl]', 'p = m · 100 %', 'h = m · l'),
    Z(`m = [${w(p.h, 'm', 2)}|${w(p.l, 'm', 1)}]`, 'a)'), E('m', fmt(p.h / p.l, 3)),
    Z(`p = ${fmt(p.h / p.l, 3)} · 100 %`, 'b)'), E('p', w((p.h / p.l) * 100, '%', 1)),
    Z(`h = ${fmt(p.h / p.l, 3)} · ${w(p.l2, 'm', 1)}`, 'c)'), E('h', w((p.h / p.l) * p.l2, 'm', 3))],
  loesungsbild: (p) => bild12(p, true),
});

// =====================================================================
// Karte «kurven»: Hyperbel, Kennlinien aus der Technik
// =====================================================================
interface P13 { n1: number; t1: number; n2: number; n3: number }
const bild13 = (p: P13, loes: boolean) => {
  const k = p.n1 * p.t1, ymax = Math.ceil(k / 300) * 300, t3 = k / p.n3;
  return B.linien({ x: { max: 10, schritt: 1, zeichen: 'n', einheit: '' }, y: { max: ymax, schritt: ymax / 4, zeichen: 't', einheit: 'h' },
    kurven: [{ f: (n) => k / n, von: k / ymax, bis: 10, pts: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n): B.P => [n, k / n]), marken: true }],
    punkte: [{ x: p.n1, y: p.t1, ablesen: true, tx: `${p.n1}`, ty: fmt(p.t1) }, { x: p.n2, y: k / p.n2, ablesen: true, tx: `${p.n2}`, ty: loes ? `*${fmt(k / p.n2, 1)}` : '?' }, ...(loes ? [{ x: p.n3, y: t3, ablesen: true as const, tx: `*${p.n3}` }] : [])], titel: 'Hyperbel' });
};
const ag13 = task<P13>({
  id: 'dg13', karte: 'kurven', stufe: 2, familie: 'rechnen', title: 'Hyperbel: Facharbeiter und Auftragszeit', src: RB('63, 6. Beispiel'),
  gen: erst({ n1: 4, t1: 300, n2: 6, n3: 8 }, () => {
    for (;;) { const n1 = gz(2, 5), t1 = rng(60, 400, 20), n2 = gz(2, 10), n3 = gz(6, 10); const k = n1 * t1, ymax = Math.ceil(k / 300) * 300; if (n2 !== n1 && n3 !== n1 && n3 !== n2 && (k / n3) % 1 === 0 && Math.abs(t1 - k / n2) > ymax * 0.1) return { n1, t1, n2, n3 }; }
  }),
  draw: (p) => bild13(p, false),
  text: (p) => `${p.n1} Facharbeiter erledigen einen Auftrag in ${w(p.t1, 'h', 0)}. Mit mehr Facharbeitern geht es schneller. Alle arbeiten gleich schnell.<br>${gg(`n_1 = ${p.n1}, t_1 = ${w(p.t1, 'h', 0)}`, `a) t für 1 Facharbeiter, b) t_2 für ${p.n2} Facharbeiter, c) Anzahl für t_3 = ${w((p.n1 * p.t1) / p.n3, 'h', 1)}`)}`,
  asks: (p) => { const k = p.n1 * p.t1; return [num('a) t', 'h', k, 0), num('b) t_2', 'h', k / p.n2, 1), ganz('c) n_3', 'Facharbeiter', p.n3)]; },
  fehler: (p) => { const k = p.n1 * p.t1; return [{ ask: 0, v: p.t1 / p.n1, msg: 'Eine Person allein braucht länger. Mal n_1 rechnen.' }, { ask: 1, v: (p.t1 / p.n1) * p.n2, msg: 'Das ist direkt gerechnet. Mehr Leute, weniger Zeit: indirekt proportional.' }, { ask: 2, v: (p.n1 * (k / p.n3)) / p.t1, msg: 'Weniger Zeit braucht mehr Leute: indirekt. n_3 = n_1 · t_1 : t_3.' }]; },
  tipps: () => ['Mehr Leute, weniger Zeit: indirekt proportional. Das Produkt n · t bleibt gleich.', 'k = n_1 · t_1 (Zeit für 1 Person).', 't = k : n, umgekehrt n = k : t. Im Diagramm entsteht eine Hyperbel.'],
  loesung: (p) => {
    const k = p.n1 * p.t1;
    return [FO('n · t = n_1 · t_1', 't = [n_1 · t_1|n]', 'n = [n_1 · t_1|t]'),
      E('t', `${p.n1} · ${w(p.t1, 'h', 0)} = ${w(k, 'h', 0)}`, 'a)'),
      Z(`t_2 = [${w(k, 'h', 0)}|${p.n2}]`, 'b)'), E('t_2', w(k / p.n2, 'h', 1)),
      Z(`n_3 = [${w(k, 'h', 0)}|${w(k / p.n3, 'h', 1)}]`, 'c)'), E('n_3', `${p.n3} Facharbeiter`),
      'Die Punkte liegen auf einer Hyperbel. Sie berührt die Achsen nie.'];
  },
  loesungsbild: (p) => bild13(p, true),
});

interface P14 { k: number; s: number; o: number[][] }
const bild14 = (p: P14, loes: boolean) => {
  const f = kennlinie(TELLER), pts = TELLER.map(([s, F]): B.P => [s, F * p.k]), Fs = f(p.s) * p.k, ymax = 1600 * p.k;
  return B.linien({ x: { max: 1.4, schritt: 0.2, zeichen: 's', einheit: 'mm', d: 1, teil: 2 }, y: { max: ymax, schritt: 200 * p.k, zeichen: 'F', einheit: 'N', teil: 2 },
    kurven: [{ f: (s) => f(s) * p.k, bis: 1.3, pts, marken: true }],
    punkte: [{ x: p.s, y: Fs, t: 'A', lage: 'ul', ablesen: true, tx: fmt(p.s, 2), ty: loes ? `*${fmt(Fs, 0)}` : '?' }], titel: 'Kennlinie einer Tellerfeder' });
};
const ag14 = task<P14>({
  id: 'dg14', karte: 'kurven', stufe: 2, familie: 'bild', title: 'Kennlinie einer Tellerfeder', src: TB('58, Beispiel Federkennlinie'),
  gen: erst({ k: 1, s: 0.9, o: ord(3) }, () => ({ k: pick([0.5, 1, 1.5, 2]), s: pick([0.15, 0.45, 0.5, 0.75, 0.8, 0.9, 1.15, 1.2]), o: ord(3) })),
  draw: (p) => bild14(p, false),
  text: (p) => `Von einer Tellerfeder sind Messwerte bekannt (Kreise im Bild): ${TELLER.map(([s, F]) => `s = ${fmt(s, 1)} mm → F = ${fmt(F * p.k)} N`).join(', ')}. Die Punkte sind mit einer Kennlinie verbunden.<br>${gg(`Kennlinie im Bild, s = ${w(p.s, 'mm', 2)}`, 'a) Federkraft F bei s (ablesen), b) Form der Kennlinie')}`,
  asks: (p) => [ab('a) F', 'N', kennlinie(TELLER)(p.s) * p.k, 0, 25 * p.k),
    W('b) Die Kennlinie', p.o[0], 'wird flacher (degressiv)', [['ist eine Gerade (linear)', 'Die Punkte liegen nicht auf einer Geraden: Von 0 bis 0,3 mm kommen 600 N dazu, von 1,0 bis 1,3 mm nur 100 N.'], ['wird steiler (progressiv)', 'Pro 0,3 mm kommt immer weniger Kraft dazu. Die Kurve wird flacher, nicht steiler.']])],
  fehler: (p) => { const i = TELLER.findIndex(([s]) => s > p.s), a = TELLER[i - 1], b = TELLER[i]; return [{ ask: 0, v: a[1] * p.k, msg: 'Das ist der Messpunkt links davon. Lies genau bei s auf der Kennlinie ab.' }, { ask: 0, v: b[1] * p.k, msg: 'Das ist der Messpunkt rechts davon. Lies genau bei s auf der Kennlinie ab.' }]; },
  tipps: () => ['Senkrechte Linie bei s bis zur Kennlinie: Punkt A.', 'Durch A eine waagrechte Linie bis zur F-Achse.', 'Der Wert liegt zwischen den Messpunkten links und rechts. Die Kennlinie ist gebogen, nicht gerade.'],
  loesung: (p) => [FO('F = f(s) (ablesen)'),
    `a) Senkrechte bei s = ${w(p.s, 'mm', 2)} schneidet die Kennlinie im Punkt A. Waagrechte durch A bis zur F-Achse.`, E('F', `≈ ${w(kennlinie(TELLER)(p.s) * p.k, 'N', 0)}`),
    `Das Tabellenbuch liest bei s = 0,9 mm etwa 1250 N ab. Eine Ablesung auf ±3 % (mindestens ±${fmt(25 * p.k)} N) genau ist gut.`,
    'b) <b>degressiv</b>: Pro 0,3 mm Federweg kommt immer weniger Kraft dazu. Die Kennlinie wird flacher.'],
  loesungsbild: (p) => bild14(p, true),
});

interface P15 { R1: number; R2: number }
const bild15 = (p: P15, loes: boolean) => {
  const ymax = Math.ceil((Math.max(p.R1, p.R2) * 20) / 100) * 100;
  return B.linien({ x: { max: 20, schritt: 2, zeichen: 's', einheit: 'mm' }, y: { max: ymax, schritt: ymax / 5, zeichen: 'F', einheit: 'N' },
    kurven: [{ f: (s) => p.R1 * s, name: 'Feder 1', farbe: B.FARBEN[0] }, { f: (s) => p.R2 * s, name: 'Feder 2', farbe: B.FARBEN[1] }],
    punkte: [{ x: 10, y: 10 * p.R1, ablesen: true, tx: '10', ty: loes ? `*${fmt(10 * p.R1)}` : fmt(10 * p.R1), farbe: B.FARBEN[0] }, { x: 10, y: 10 * p.R2, ablesen: 'y', ty: loes ? `*${fmt(10 * p.R2)}` : fmt(10 * p.R2), farbe: B.FARBEN[1] }], titel: 'Zwei Federkennlinien' });
};
const ag15 = task<P15>({
  id: 'dg15', karte: 'kurven', stufe: 2, familie: 'bild', title: 'Federrate aus der Kennlinie', src: 'Lernwerkstatt · Federkennlinie',
  gen: erst({ R1: 12, R2: 5 }, () => { let R1 = 0, R2 = 0; while (Math.abs(R1 - R2) < 2) { R1 = pick([2, 3, 4, 5, 6, 8, 10, 12, 15]); R2 = pick([2, 3, 4, 5, 6, 8, 10, 12, 15]); } return { R1, R2 }; }),
  draw: (p) => bild15(p, false),
  text: () => `Das Bild zeigt die Kennlinien von zwei Druckfedern. Die Federrate R sagt, wie viel Kraft es pro 1 mm Federweg braucht.<br>${gg('Kennlinien im Bild', 'a) R_1, b) R_2 in N/mm, c) härtere Feder')}`,
  asks: (p) => [num('a) R_1', 'N/mm', p.R1, 1), num('b) R_2', 'N/mm', p.R2, 1),
    { kind: 'choice', k: 'c) Härter ist', opts: ['Feder 1', 'Feder 2'], a: p.R1 > p.R2 ? 0 : 1, why: p.R1 > p.R2 ? [undefined, 'Feder 1 hat die steilere Kennlinie. Sie braucht mehr Kraft für den gleichen Weg.'] : ['Feder 2 hat die steilere Kennlinie. Sie braucht mehr Kraft für den gleichen Weg.', undefined] }],
  fehler: (p) => [{ ask: 0, v: 10 / (10 * p.R1), msg: 'Umgekehrt geteilt. R = F : s.' }, { ask: 0, v: 10 * p.R1, msg: 'Das ist die Kraft bei 10 mm. Noch durch 10 mm teilen.' }, { ask: 1, v: 10 * p.R2, msg: 'Das ist die Kraft bei 10 mm. Noch durch 10 mm teilen.' }],
  tipps: () => ['Die Federrate ist die Steigung der Kennlinie.', 'Lies bei s = 10 mm die Kraft ab.', 'R = ΔF : Δs. Steiler = härter.'],
  loesung: (p) => [FO('R = [ΔF|Δs]'),
    Z(`R_1 = [${fmt(10 * p.R1)} N|10 mm]`, 'a)'), E('R_1', w(p.R1, 'N/mm', 1)),
    Z(`R_2 = [${fmt(10 * p.R2)} N|10 mm]`, 'b)'), E('R_2', w(p.R2, 'N/mm', 1)),
    `c) <b>Feder ${p.R1 > p.R2 ? 1 : 2}</b>: Ihre Kennlinie ist steiler, die Federrate grösser.`],
  loesungsbild: (p) => bild15(p, true),
});

interface P16 { v: number; t1: number; t2: number }
const bild16 = (p: P16, loes: boolean) => {
  const ymax = Math.ceil(p.v + 0.5);
  return B.linien({ x: { max: 12, schritt: 2, zeichen: 't', einheit: 's' }, y: { max: ymax, schritt: 1, zeichen: 'v', einheit: 'm/s' },
    kurven: [{ pts: [[0, 0], [p.t1, p.v], [p.t2, p.v]], farbe: C.V }],
    flaeche: { pts: [[0, 0], [p.t1, 0], [p.t1, p.v]], t: loes ? `*s_1 = ${fmt((p.v * p.t1) / 2, 1)} m` : 's_1 = ?' },
    punkte: [{ x: p.t1, y: p.v, ablesen: true, tx: fmt(p.t1), ty: fmt(p.v, 1) }, { x: p.t2, y: p.v, ablesen: 'x', tx: fmt(p.t2) }], titel: 'Geschwindigkeit-Zeit-Diagramm' });
};
const ag16 = task<P16>({
  id: 'dg16', karte: 'kurven', stufe: 2, familie: 'rechnen', title: 'v-t-Diagramm: Beschleunigung und Weg', src: 'Lernwerkstatt · wie QN Bewegungen',
  gen: erst({ v: 3, t1: 4, t2: 10 }, () => ({ v: rng(1.5, 5, 0.5), t1: pick([2, 3, 4, 5, 6]), t2: pick([8, 9, 10, 11, 12]) })),
  draw: (p) => bild16(p, false),
  text: (p) => `Ein Hubwagen beschleunigt gleichmässig aus dem Stand und fährt dann gleichförmig weiter. Das Bild zeigt seine Geschwindigkeit v über der Zeit t.<br>${gg('v-t-Diagramm im Bild', `a) Beschleunigung a, b) Weg s_1 beim Beschleunigen, c) ganzer Weg bis t = ${p.t2} s`)}`,
  asks: (p) => [num('a) a', 'm/s²', p.v / p.t1, 2), num('b) s_1', 'm', (p.v * p.t1) / 2, 2), num('c) s', 'm', (p.v * p.t1) / 2 + p.v * (p.t2 - p.t1), 2)],
  fehler: (p) => [{ ask: 0, v: p.t1 / p.v, msg: 'Umgekehrt. a = Δv : Δt (Steigung).' }, { ask: 1, v: p.v * p.t1, msg: 'Beim Beschleunigen ist die Fläche ein Dreieck: halbes Rechteck.' }, { ask: 2, v: p.v * p.t2, msg: 'Am Anfang war der Wagen langsamer. Die ersten Sekunden sind ein Dreieck, kein Rechteck.' }],
  tipps: () => ['Die Steigung im v-t-Diagramm ist die Beschleunigung: a = Δv : Δt.', 'Die Fläche unter der Linie ist der Weg.', 'Dreieck: s_1 = v · t_1 : 2. Rechteck: s_2 = v · (t_2 − t_1).'],
  loesung: (p) => {
    const s1 = (p.v * p.t1) / 2, s2 = p.v * (p.t2 - p.t1);
    return [FO('a = [Δv|Δt]', 's_1 = [v · t_1|2]', 's_2 = v · (t_2 − t_1)'),
      Z(`a = [${w(p.v, 'm/s', 1)}|${p.t1} s]`, 'a)'), E('a', w(p.v / p.t1, 'm/s²', 2)),
      Z(`s_1 = [${w(p.v, 'm/s', 1)} · ${p.t1} s|2]`, 'b)'), E('s_1', w(s1, 'm', 2)),
      Z(`s_2 = ${w(p.v, 'm/s', 1)} · (${p.t2} s − ${p.t1} s) = ${w(s2, 'm', 1)}`, 'c)'), E('s', `${w(s1, 'm', 2)} + ${w(s2, 'm', 1)} = ${w(s1 + s2, 'm', 2)}`)];
  },
  loesungsbild: (p) => bild16(p, true),
});

interface P17 { vc: number; d: number; o: number[][] }
const bild17 = (p: P17, loes: boolean) => B.linien({ x: { max: 50, schritt: 10, zeichen: 'd', einheit: 'mm' }, y: { max: 1500, schritt: 250, zeichen: 'n', einheit: '1/min' },
  kurven: [{ f: (d) => drehzahl(p.vc, d), von: drehzahl(p.vc, 1) > 1500 ? (p.vc * 1000) / (Math.PI * 1500) : 1, bis: 50 }],
  punkte: [{ x: p.d, y: drehzahl(p.vc, p.d), ablesen: true, tx: `${p.d}`, ty: loes ? `*${fmt(drehzahl(p.vc, p.d), 0)}` : '?' }], titel: `Drehzahl für v_c = ${p.vc} m/min` });
const ag17 = task<P17>({
  id: 'dg17', karte: 'kurven', stufe: 3, familie: 'kette', title: 'Drehzahl wählen', src: RB('64, Aufgabe 5'),
  gen: erst({ vc: 35, d: 15, o: ord(3) }, () => { for (;;) { const vc = pick([20, 25, 30, 35, 40, 60]), d = rng(8, 40, 1), n = drehzahl(vc, d); if (n > 50 && n < 1400 && n / stufeUnter(n) > 1.05) return { vc, d, o: ord(3) }; } }),
  draw: (p) => bild17(p, false),
  text: (p) => `Ein Loch mit d = ${w(p.d, 'mm', 0)} soll mit v_c = ${p.vc} m/min gebohrt werden. Die Bohrmaschine hat die Drehzahlen ${STUFEN.map((s) => fmt(s, 1)).join(', ')} 1/min. Die Schnittgeschwindigkeit soll nicht überschritten werden.<br>${gg(`d = ${w(p.d, 'mm', 0)}, v_c = ${p.vc} m/min`, 'a) Drehzahl n, b) Stufe an der Maschine')}`,
  asks: (p) => {
    const n = drehzahl(p.vc, p.d), u = stufeUnter(n), i = STUFEN.indexOf(u), o = STUFEN[i + 1], u2 = STUFEN[Math.max(0, i - 1)] === u ? STUFEN[i + 2] : STUFEN[i - 1];
    return [num('a) n', '1/min', n, 0),
      W('b) Stufe', p.o[0], `${fmt(u, 1)} 1/min`, [[`${fmt(o, 1)} 1/min`, 'Diese Stufe liegt über der gerechneten Drehzahl. Dann wird v_c überschritten.'], [`${fmt(u2, 1)} 1/min`, u2 > n ? 'Diese Stufe ist zu schnell: v_c wird überschritten.' : 'Das geht, ist aber unnötig langsam. Nimm die nächste Stufe unter der gerechneten Drehzahl.']])];
  },
  fehler: (p) => [{ ask: 0, v: (p.vc * 1000) / p.d, msg: 'π fehlt: Der Umfang ist π · d.' }, { ask: 0, v: p.vc / (Math.PI * p.d), msg: 'Meter in Millimeter umrechnen: mal 1000.' }, { ask: 0, v: (p.vc * 1000) / (Math.PI * p.d / 2), msg: 'Mit dem Durchmesser rechnen, nicht mit dem Radius.' }],
  tipps: () => ['Kleiner Durchmesser, hohe Drehzahl: n und d sind indirekt proportional (Hyperbel).', 'n = v_c · 1000 : (π · d). Die 1000 macht aus m mm.', 'An der Maschine: die nächst kleinere Stufe, damit v_c nicht überschritten wird.'],
  loesung: (p) => {
    const n = drehzahl(p.vc, p.d), u = stufeUnter(n);
    return [FO('n = [v_c · 1000|π · d]'),
      Z(`n = [${p.vc} m/min · 1000 mm/m|π · ${p.d} mm]`, 'a)'), E('n', w(n, '1/min', 0)),
      `b) Nächst kleinere Stufe: <b>${fmt(u, 1)} 1/min</b>. Damit ist v_c = π · ${p.d} mm · ${fmt(u, 1)} 1/min : 1000 = ${fmt((Math.PI * p.d * u) / 1000, 1)} m/min.`];
  },
  loesungsbild: (p) => bild17(p, true),
});

// =====================================================================
// Karte «arten»: Kreis-, Säulen-, Pareto-Diagramm, Histogramm
// =====================================================================
const LEG = [
  { n: 'CuZn36Pb3', t: [['Kupfer', 61], ['Zink', 36], ['Blei', 3]] },
  { n: 'CuZn39Pb3', t: [['Kupfer', 58], ['Zink', 39], ['Blei', 3]] },
  { n: 'CuAl10Ni5Fe4', t: [['Kupfer', 81], ['Aluminium', 10], ['Nickel', 5], ['Eisen', 4]] },
  { n: 'CuZn37', t: [['Kupfer', 63], ['Zink', 37]] },
  { n: 'CuSn8', t: [['Kupfer', 92], ['Zinn', 8]] },
] as { n: string; t: [string, number][] }[];
interface P18 { i: number; a: number; b: number }
const ag18 = task<P18>({
  id: 'dg18', karte: 'arten', stufe: 1, familie: 'rechnen', title: 'Kreisdiagramm einer Legierung', src: TB('59, Kreisflächendiagramm'),
  gen: erst({ i: 0, a: 2, b: 1 }, () => { const i = gz(0, LEG.length - 1), n = LEG[i].t.length, a = gz(1, n - 1); let b = a; while (b === a) b = gz(0, n - 1); return { i, a, b }; }),
  draw: (p) => B.kreis({ st: LEG[p.i].t.map(([t, x], j) => ({ t, p: x, w: j === p.a ? 'α_1 = ?' : j === p.b ? 'α_2 = ?' : `${x} %` })), hervor: p.a, titel: LEG[p.i].n }),
  text: (p) => { const L = LEG[p.i]; return `Die Zusammensetzung von ${L.n} soll als Kreisdiagramm gezeichnet werden. Die Zahl hinter dem Element ist sein Anteil in %, Kupfer ist der Rest.<br>${gg(`${L.n}: ${L.t.map(([t, x]) => `${t} ${x} %`).join(', ')}`, `a) Mittelpunktswinkel α_1 für ${L.t[p.a][0]}, b) α_2 für ${L.t[p.b][0]}`)}`; },
  asks: (p) => [num('a) α_1', '°', mittelpunktswinkel(LEG[p.i].t[p.a][1]), 1), num('b) α_2', '°', mittelpunktswinkel(LEG[p.i].t[p.b][1]), 1)],
  fehler: (p) => [{ ask: 0, v: LEG[p.i].t[p.a][1], msg: 'Das sind Prozent, keine Grad. 100 % entsprechen 360°.' }, { ask: 0, v: 3.6 / LEG[p.i].t[p.a][1], msg: 'Mal 3,6° rechnen, nicht durch.' }, { ask: 1, v: LEG[p.i].t[p.b][1], msg: 'Das sind Prozent, keine Grad. 100 % entsprechen 360°.' }],
  tipps: () => ['Der ganze Kreis ist 100 % = 360°.', '1 % entspricht 3,6°.', 'α = 360° · x : 100 %.'],
  loesung: (p) => { const L = LEG[p.i], [na, xa] = L.t[p.a], [nb, xb] = L.t[p.b]; return [FO('α = [360° · x|100 %]'),
    Z(`α_1 = [360° · ${xa} %|100 %]`, `a) ${na}:`), E('α_1', `${fmt(mittelpunktswinkel(xa), 1)}°`),
    Z(`α_2 = [360° · ${xb} %|100 %]`, `b) ${nb}:`), E('α_2', `${fmt(mittelpunktswinkel(xb), 1)}°`),
    `Probe: Alle Winkel zusammen ${L.t.map(([, x]) => fmt(mittelpunktswinkel(x), 1)).join(' + ')} = 360°.`]; },
  loesungsbild: (p) => B.kreis({ st: LEG[p.i].t.map(([t, x], j) => ({ t, p: x, w: j === p.a ? `*${fmt(mittelpunktswinkel(x), 1)}°` : j === p.b ? `*${fmt(mittelpunktswinkel(x), 1)}°` : `${x} %` })), hervor: p.a, titel: LEG[p.i].n }),
});

const KOST = ['Material', 'Lohn', 'Maschinen', 'Energie', 'Übriges'];
interface P19 { al: number[]; G: number; i: number }
const ag19 = task<P19>({
  id: 'dg19', karte: 'arten', stufe: 2, familie: 'umgekehrt', title: 'Kreisdiagramm rückwärts lesen', src: 'Lernwerkstatt · Kreisdiagramm mit Prozent',
  gen: erst({ al: [126, 144, 54, 18, 18], G: 48000, i: 2 }, () => {
    for (;;) {
      const al = [rng(72, 162, 9), rng(72, 162, 9), rng(36, 72, 9), rng(9, 36, 9)];
      const r = 360 - al.reduce((a, b) => a + b, 0);
      if (r >= 18) return { al: [...al, r], G: rng(20000, 90000, 1000), i: gz(0, 3) };
    }
  }),
  draw: (p) => B.kreis({ st: KOST.map((t, j) => ({ t, p: anteil(p.al[j]), w: `${p.al[j]}°` })), hervor: p.i, titel: 'Kosten eines Auftrags' }),
  text: (p) => `Die Kosten eines Auftrags von total ${w(p.G, 'CHF', 0)} sind als Kreisdiagramm dargestellt. Im Bild stehen die Mittelpunktswinkel.<br>${gg(`G_w = ${w(p.G, 'CHF', 0)}, α (${KOST[p.i]}) = ${p.al[p.i]}°`, `a) Anteil ${KOST[p.i]} in %, b) Kosten ${KOST[p.i]} in CHF`)}`,
  asks: (p) => [num('a) x', '%', anteil(p.al[p.i]), 1), num('b) P_w', 'CHF', (p.G * anteil(p.al[p.i])) / 100, 0)],
  fehler: (p) => [{ ask: 0, v: p.al[p.i], msg: 'Das sind Grad. 360° entsprechen 100 %: durch 3,6 teilen.' }, { ask: 0, v: p.al[p.i] * 3.6, msg: 'Durch 3,6 teilen, nicht mal.' }, { ask: 1, v: (p.G * p.al[p.i]) / 100, msg: 'Du hast mit dem Winkel statt mit dem Prozentsatz gerechnet.' }],
  tipps: () => ['360° sind 100 %. Also sind 3,6° gleich 1 %.', 'x = α : 360° · 100 %.', 'Kosten = G_w : 100 % · x (Prozentwert).'],
  loesung: (p) => { const x = anteil(p.al[p.i]); return [FO('x = [α|360°] · 100 %', 'P_w = [G_w|100 %] · x'),
    Z(`x = [${p.al[p.i]}°|360°] · 100 %`, 'a)'), E('x', w(x, '%', 1)),
    Z(`P_w = [${fmt(p.G)} CHF|100 %] · ${fmt(x, 1)} %`, 'b)'), E('P_w', w((p.G * x) / 100, 'CHF', 0))]; },
  loesungsbild: (p) => B.kreis({ st: KOST.map((t, j) => ({ t, p: anteil(p.al[j]), w: j === p.i ? `*${fmt(anteil(p.al[j]), 1)} %` : `${p.al[j]}°` })), hervor: p.i, titel: 'Kosten eines Auftrags' }),
});

const TAGE = ['Mo', 'Di', 'Mi', 'Do', 'Fr'];
interface P20 { v: number[]; i: number; a: number; b: number }
const ag20 = task<P20>({
  id: 'dg20', karte: 'arten', stufe: 1, familie: 'bild', title: 'Säulendiagramm ablesen', src: RB('61, Balkendiagramm'),
  gen: erst({ v: [240, 310, 280, 350, 200], i: 2, a: 0, b: 3 }, () => {
    for (;;) { const v = TAGE.map(() => rng(150, 400, 10)), a = gz(0, 3), b = gz(a + 1, 4); if (new Set(v).size === 5 && v[b] > v[a]) return { v, i: gz(0, 4), a, b }; }
  }),
  draw: (p) => B.saeulen({ s: p.v.map((v, j) => ({ t: TAGE[j], v })), y: { max: 450, schritt: 50, zeichen: 'Teile', einheit: 'Stück', teil: 5 }, titel: 'Gefertigte Teile pro Tag' }),
  text: (p) => `Das Säulendiagramm zeigt, wie viele Teile an jedem Tag gefertigt wurden.<br>${gg('Säulendiagramm', `a) Teile am ${TAGE[p.i]}, b) Unterschied höchster − tiefster Tag, c) Zunahme von ${TAGE[p.a]} bis ${TAGE[p.b]} in %`)}`,
  asks: (p) => [ab('a) Teile', 'Stück', p.v[p.i], 0), ab('b) Unterschied', 'Stück', Math.max(...p.v) - Math.min(...p.v), 0), num('c) Zunahme', '%', ((p.v[p.b] - p.v[p.a]) / p.v[p.a]) * 100, 1, { tol: 0.04 })],
  fehler: (p) => [{ ask: 2, v: ((p.v[p.b] - p.v[p.a]) / p.v[p.b]) * 100, msg: `Der Grundwert (100 %) ist der Anfangswert am ${TAGE[p.a]}.` }, { ask: 2, v: (p.v[p.b] / p.v[p.a]) * 100, msg: 'Das ist der neue Wert in %. Die Zunahme ist das minus 100 %.' }],
  tipps: () => ['Oben an der Säule waagrecht zur Achse schauen. Die Netzlinien helfen.', 'Unterschied = höchste Säule − tiefste Säule.', 'Zunahme in % = (neu − alt) : alt · 100 %.'],
  loesung: (p) => { const mx = Math.max(...p.v), mn = Math.min(...p.v); return [FO('Δ = Wert_max − Wert_min', 'P_s = [neu − alt|alt] · 100 %'),
    E(`a) ${TAGE[p.i]}`, w(p.v[p.i], 'Stück', 0)),
    E('b) Δ', `${mx} Stück − ${mn} Stück = ${w(mx - mn, 'Stück', 0)}`),
    Z(`P_s = [${p.v[p.b]} − ${p.v[p.a]}|${p.v[p.a]}] · 100 %`, 'c)'), E('P_s', w(((p.v[p.b] - p.v[p.a]) / p.v[p.a]) * 100, '%', 1))]; },
  loesungsbild: (p) => B.saeulen({ s: p.v.map((v, j) => ({ t: TAGE[j], v, w: j === p.i ? `*${v}` : `${v}` })), y: { max: 450, schritt: 50, zeichen: 'Teile', einheit: 'Stück', teil: 5 }, titel: 'Gefertigte Teile pro Tag' }),
});

const FEHLER = ['Lose Schraube', 'Gehäuse zerkratzt', 'Falsche Anleitung', 'Kabel fehlt', 'Anzeige defekt', 'Netzteil defekt'];
const KURZ = ['Schraube', 'Kratzer', 'Anleitung', 'Kabel', 'Anzeige', 'Netzteil'];
interface P21 { h: number[]; o: number[][] }
const sortiert = (p: P21) => p.h.map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v);
const ag21 = task<P21>({
  id: 'dg21', karte: 'arten', stufe: 2, familie: 'rechnen', title: 'Paretodiagramm: die wichtigsten Fehler', src: RB('61, Paretodiagramm'),
  gen: erst({ h: [25, 15, 19, 8, 6, 7], o: ord(3) }, () => { for (;;) { const h = FEHLER.map(() => gz(2, 30)); if (new Set(h).size === 6 && h.indexOf(Math.max(...h)) !== 0) return { h, o: ord(3) }; } }),
  draw: (p) => B.liste({ kopf: ['Fehlerart', 'Anzahl'], zeilen: FEHLER.map((f, i) => [f, `${p.h[i]}`]), titel: 'Fehlersammelliste' }),
  text: (p) => `Bei der Endkontrolle von Elektrogeräten wurden die Fehler gezählt (Tabelle). Sie sollen in einem Paretodiagramm dargestellt werden: Säulen nach Grösse sortiert, die grösste links, dazu die Summenlinie in %.<br>${gg(`Fehlerzahlen: ${FEHLER.map((f, i) => `${f} ${p.h[i]}`).join(', ')}`, 'a) Summe aller Fehler, b) relative Häufigkeit des häufigsten Fehlers, c) Summe der zwei häufigsten in %, d) Säule ganz links')}`,
  asks: (p) => {
    const tot = p.h.reduce((a, b) => a + b, 0), s = sortiert(p);
    return [ganz('a) Summe', 'Fehler', tot), num('b) h_1', '%', (s[0].v / tot) * 100, 2), num('c) h_1 + h_2', '%', ((s[0].v + s[1].v) / tot) * 100, 2),
      W('d) Ganz links steht', p.o[0], FEHLER[s[0].i], [[FEHLER[s[1].i], 'Das ist der zweithäufigste Fehler. Ganz links steht der häufigste.'], [FEHLER[s[2].i], 'Dieser Fehler ist erst der dritthäufigste. Im Paretodiagramm zählt nur die Grösse.']])];
  },
  fehler: (p) => { const tot = p.h.reduce((a, b) => a + b, 0), s = sortiert(p); return [{ ask: 1, v: s[0].v, msg: 'Das ist die absolute Häufigkeit. Relativ: durch die Summe, mal 100 %.' }, { ask: 1, v: (p.h[0] / tot) * 100, msg: 'Das ist der erste Fehler der Liste, nicht der häufigste.' }, { ask: 2, v: ((s[0].v + s[1].v) / 2 / tot) * 100, msg: 'Die Anteile zusammenzählen, nicht den Mittelwert nehmen.' }]; },
  tipps: () => ['Zuerst alle Fehler zusammenzählen: Das ist 100 %.', 'Relative Häufigkeit = Anzahl : Summe · 100 %.', 'Sortieren: grösster Wert links. Die Summenlinie zählt die Prozente von links nach rechts zusammen.'],
  loesung: (p) => {
    const tot = p.h.reduce((a, b) => a + b, 0), s = sortiert(p);
    return [FO('h_rel = [h_abs|Σ h] · 100 %'),
      E('a) Σ h', `${p.h.join(' + ')} = ${tot} Fehler`),
      Z(`h_1 = [${s[0].v}|${tot}] · 100 %`, `b) ${FEHLER[s[0].i]}:`), E('h_1', w((s[0].v / tot) * 100, '%', 2)),
      Z(`h_1 + h_2 = [${s[0].v} + ${s[1].v}|${tot}] · 100 %`, 'c)'), E('h_1 + h_2', w(((s[0].v + s[1].v) / tot) * 100, '%', 2)),
      `d) Ganz links steht <b>${FEHLER[s[0].i]}</b>. Wer diesen Fehler zuerst bekämpft, erreicht am meisten.`];
  },
  loesungsbild: (p) => { const s = sortiert(p); return B.saeulen({ s: s.map((q, j) => ({ t: KURZ[q.i], v: q.v, w: j < 2 ? `*${q.v}` : `${q.v}` })), y: { max: Math.ceil(s[0].v / 5) * 5 + 5, schritt: 5, zeichen: 'Anzahl', einheit: '' }, summe: true, titel: 'Paretodiagramm' }); },
});

const GRENZEN = ['39,75', '39,80', '39,85', '39,90', '39,95', '40,00', '40,05', '40,10', '40,15', '40,20', '40,25'];
interface P22 { h: number[]; k: number }
const histo = (p: P22, loes: boolean) => B.saeulen({ s: p.h.map((v, j) => ({ t: '', v, w: loes || j !== p.k ? `${v}` : '?' })), y: { max: Math.ceil(Math.max(...p.h) / 5) * 5 + 5, schritt: 5, zeichen: 'Anzahl', einheit: '' }, luecke: false, grenzen: GRENZEN.slice(0, p.h.length + 1), xName: 'Länge in mm', titel: 'Histogramm', h: 440 });
const ag22 = task<P22>({
  id: 'dg22', karte: 'arten', stufe: 2, familie: 'bild', title: 'Histogramm einer Messreihe', src: RB('61, Histogramm'),
  gen: erst({ h: [1, 3, 7, 12, 15, 11, 6, 3, 2], k: 4 }, () => {
    const mitte = pick([3, 4, 5]), h = Array.from({ length: 9 }, (_, i) => Math.max(1, Math.round(16 * Math.exp(-((i - mitte) ** 2) / 4.5) + gz(-1, 2))));
    return { h, k: gz(2, 6) };
  }),
  draw: (p) => histo(p, false),
  text: (p) => `Die Länge 40 ± 0,2 mm eines Bolzens wurde an einer Stichprobe gemessen. Das Histogramm zeigt, wie viele Teile in jede Klasse fallen (z. B. 39,75 bis 39,80 mm). Die Säule mit «?» hat ${p.h[p.k]} Teile.<br>${gg(`Histogramm, Toleranz 39,80 mm bis 40,20 mm`, 'a) Anzahl gemessene Teile, b) Teile unter 39,80 mm, c) Anteil ausserhalb der Toleranz in %')}`,
  asks: (p) => { const tot = p.h.reduce((a, b) => a + b, 0); return [ganz('a) n', 'Teile', tot), ganz('b) zu kurz', 'Teile', p.h[0]), num('c) Ausschuss', '%', (p.h[0] / tot) * 100, 2)]; },
  fehler: (p) => { const tot = p.h.reduce((a, b) => a + b, 0); return [{ ask: 0, v: tot - p.h[p.k], msg: 'Die Säule mit «?» zählt auch: Ihr Wert steht im Text.' }, { ask: 2, v: p.h[0], msg: 'Das ist die Anzahl. Anteil = Anzahl : Summe · 100 %.' }, { ask: 2, v: ((p.h[0] + p.h[1]) / tot) * 100, msg: 'Die Klasse 39,80 bis 39,85 mm liegt noch in der Toleranz.' }]; },
  tipps: () => ['Jede Säule ist eine Klasse. Ihre Höhe ist die Anzahl Teile.', 'Zu kurz ist nur die Klasse links von 39,80 mm. Alle Klassen bis 40,20 mm sind in der Toleranz.', 'Anteil = Anzahl ausserhalb : Anzahl total · 100 %.'],
  loesung: (p) => { const tot = p.h.reduce((a, b) => a + b, 0); return [FO('n = Σ h', 'Anteil = [h_aus|n] · 100 %'),
    E('a) n', `${p.h.join(' + ')} = ${tot} Teile`),
    E('b) zu kurz', `${p.h[0]} Teile (Klasse 39,75 bis 39,80 mm)`),
    `Die letzte Klasse endet bei ${GRENZEN[p.h.length]} mm und liegt noch in der Toleranz.`,
    Z(`Anteil = [${p.h[0]}|${tot}] · 100 %`, 'c)'), E('Anteil', w((p.h[0] / tot) * 100, '%', 2)),
    'Die meisten Werte liegen in der Mitte, links und rechts werden es weniger: Normalverteilung.']; },
  loesungsbild: (p) => histo(p, true),
});

// =====================================================================
// Kreative Aufgaben
// =====================================================================
const FA: B.FehlerArt[] = ['teilung', 'einheit', 'vertauscht', 'saeulen'];
const FTXT = ['Die Teilung der Achse ist ungleichmässig', 'An den Achsen fehlen die Einheiten', 'x- und y-Wert sind vertauscht eingetragen', 'Die Säulen sind nicht gleich breit'];
const FWARUM = (p: { a: number }) => [
  `Die Zahlen an der s-Achse springen: ${p.a}, ${2 * p.a}, ${4 * p.a}, ${6 * p.a} … Gleiche Abstände müssen gleiche Schritte haben.`,
  'Ohne Einheit weiss niemand, ob s in m oder km und t in s oder h gemeint ist.',
  'Der Punkt ist bei x = b und y = a eingetragen. Zuerst kommt der x-Wert (nach rechts).',
  'Breitere Säulen wirken grösser. Alle Säulen müssen gleich breit sein.',
];
interface P23 { f: number; a: number; b: number }
const ag23 = task<P23>({
  id: 'dg23', karte: 'lesen', stufe: 2, familie: 'fehler', title: 'Fehler im Diagramm finden', src: 'Kreativ · Fehler finden (Regeln TB S. 58–59)',
  gen: erst({ f: 0, a: 10, b: 0 }, () => { const f = gz(0, 3); if (f === 2) { let a = 0, b = 0; while (a === b) { a = gz(1, 5); b = gz(1, 5); } return { f, a, b }; } return { f, a: pick([10, 20, 25, 50]), b: 0 }; }),
  draw: (p) => B.fehlerBild(FA[p.f], { a: p.a, b: p.b }),
  text: (p) => `${p.f === 2 ? `Ein Kollege soll den Punkt P (${p.a}｜${p.b}) eintragen.` : 'Ein Kollege hat dieses Diagramm gezeichnet.'} Es hat einen Fehler. Welchen?<br>${gg('Diagramm im Bild', 'Fehler')}`,
  asks: (p) => [{ kind: 'choice', k: 'Der Fehler:', opts: FTXT, a: p.f, why: FTXT.map((_, i) => (i === p.f ? undefined : `Das stimmt hier. ${FWARUM(p)[p.f]}`)) }],
  tipps: () => ['Prüfe die Achsen: Pfeil, Formelzeichen, Einheit, gleichmässige Teilung.', 'Prüfe die Punkte: zuerst x nach rechts, dann y nach oben.', 'Bei Säulen: alle gleich breit, nur die Höhe zählt.'],
  loesung: (p) => [`Fehler: <b>${FTXT[p.f]}</b>.`, FWARUM(p)[p.f], 'Regeln (Tabellenbuch S. 58–59): Pfeilspitzen an den Achsen, Formelzeichen mit Einheit, lineare Teilung mit gleichen Schritten, Säulen gleich dick.'],
});

interface P24 { t1: number; v: number; t2: number; s3: number }
const ag24 = task<P24>({
  id: 'dg24', karte: 'linear', stufe: 1, familie: 'schaetzen', title: 'Kopfrechnen am Weg-Zeit-Diagramm', src: 'Kreativ · Kopfrechnen',
  gen: erst({ t1: 2, v: 60, t2: 3.5, s3: 150 }, () => { const v = pick([40, 50, 60, 80, 90, 100]), t1 = pick([2, 3, 4]); let t2 = t1; while (t2 === t1) t2 = pick([1.5, 2.5, 3.5, 4.5, 5]); return { t1, v, t2, s3: v * pick([1.5, 2.5, 3, 4.5]) }; }),
  draw: (p) => B.linien({ x: { max: 6, schritt: 1, zeichen: 't', einheit: 'h' }, y: { max: 6 * p.v, schritt: p.v, zeichen: 's', einheit: 'km' }, kurven: [{ f: (t) => p.v * t, bis: 6 }], punkte: [{ x: p.t1, y: p.v * p.t1, ablesen: true, t: `${p.t1} h → ${p.v * p.t1} km`, lage: 'ur' }], titel: 'Lieferwagen' }),
  text: (p) => `Ein Lieferwagen fährt gleichförmig. Nach ${p.t1} h hat er ${p.v * p.t1} km zurückgelegt. Rechne im Kopf.<br>${gg(`${p.t1} h → ${p.v * p.t1} km`, `a) Weg nach ${fmt(p.t2, 1)} h, b) Zeit für ${fmt(p.s3)} km`)}`,
  asks: (p) => [num('a) s', 'km', p.v * p.t2, 0), num('b) t', 'h', p.s3 / p.v, 1)],
  fehler: (p) => [{ ask: 0, v: p.v * p.t1 + p.t2, msg: 'Zeit und Weg nicht addieren. Zuerst den Weg pro Stunde, dann mal die Zeit.' }, { ask: 1, v: p.v / p.s3, msg: 'Umgekehrt geteilt. t = s : v.' }],
  tipps: () => ['Gerade durch null: direkt proportional. Dreisatz geht.', 'Zuerst den Weg pro 1 h: s : t.', 's = v · t, t = s : v.'],
  loesung: (p) => [FO('v = [s_1|t_1]', 's = v · t', 't = [s|v]'),
    Z(`v = [${p.v * p.t1} km|${p.t1} h] = ${p.v} km/h`),
    Z(`s = ${p.v} km/h · ${fmt(p.t2, 1)} h`, 'a)'), E('s', w(p.v * p.t2, 'km', 0)),
    Z(`t = [${fmt(p.s3)} km|${p.v} km/h]`, 'b)'), E('t', w(p.s3 / p.v, 'h', 1))],
});

interface P25 { m1: number; K1: number; m2: number; pz: number }
const ag25 = task<P25>({
  id: 'dg25', karte: 'kurven', stufe: 3, familie: 'kette', title: 'Diagramm, Dreisatz und Preiserhöhung', src: 'Kreativ · kombiniert mit Schluss- und Prozentrechnung',
  gen: erst({ m1: 40, K1: 100, m2: 65, pz: 8 }, () => { const preis = pick([1.5, 2, 2.5, 3, 4]), m1 = pick([20, 40, 50]); return { m1, K1: preis * m1, m2: rng(55, 95, 5), pz: pick([5, 6, 8, 10, 12, 15]) }; }),
  draw: (p) => { const k = p.K1 / p.m1, ymax = Math.ceil((k * 100) / 50) * 50; return B.linien({ x: { max: 100, schritt: 10, zeichen: 'm', einheit: 'kg' }, y: { max: ymax, schritt: ymax / 5, zeichen: 'K', einheit: 'CHF' }, kurven: [{ f: (m) => k * m, bis: 100 }], punkte: [{ x: p.m1, y: p.K1, ablesen: true, tx: `${p.m1}`, ty: fmt(p.K1) }], titel: 'Kosten Flachstahl' }); },
  text: (p) => `Das Diagramm zeigt die Kosten K für Flachstahl in Abhängigkeit von der Masse m. Später steigt der Preis um ${p.pz} %.<br>${gg(`Punkt (${p.m1} kg｜${fmt(p.K1)} CHF), Zunahme ${p.pz} %`, `a) Preis pro kg, b) K für ${p.m2} kg, c) K für ${p.m2} kg nach der Erhöhung`)}`,
  asks: (p) => { const k = p.K1 / p.m1; return [num('a) k', 'CHF/kg', k, 2), num('b) K', 'CHF', k * p.m2, 2), num('c) K_neu', 'CHF', k * p.m2 * (1 + p.pz / 100), 2)]; },
  fehler: (p) => { const k = p.K1 / p.m1; return [{ ask: 0, v: p.m1 / p.K1, msg: 'Umgekehrt. Preis pro kg = CHF : kg.' }, { ask: 2, v: k * p.m2 + p.pz, msg: 'Prozent sind keine Franken. Mal (100 % + Zunahme) : 100 %.' }, { ask: 2, v: k * p.m2 * (p.pz / 100), msg: 'Das ist nur die Zunahme. Sie kommt zum alten Preis dazu.' }]; },
  tipps: () => ['Gerade durch null: direkt proportional. Die Steigung ist der Preis pro kg.', 'Dreisatz: K = K_1 : m_1 · m.', 'Nach + p %: mal (100 % + p) : 100 %.'],
  loesung: (p) => { const k = p.K1 / p.m1, K = k * p.m2; return [FO('k = [K_1|m_1]', 'K = k · m', 'K_neu = K · [100 % + p|100 %]'),
    Z(`k = [${fmt(p.K1)} CHF|${p.m1} kg]`, 'a)'), E('k', w(k, 'CHF/kg', 2)),
    Z(`K = ${fmt(k, 2)} CHF/kg · ${p.m2} kg`, 'b)'), E('K', w(K, 'CHF', 2)),
    Z(`K_neu = ${fmt(K, 2)} CHF · [${100 + p.pz} %|100 %]`, 'c)'), E('K_neu', w(K * (1 + p.pz / 100), 'CHF', 2)),
    'Nach der Preiserhöhung wird die Gerade steiler. Sie geht weiter durch den Nullpunkt.']; },
});

interface P26 { g: { m: number; b: number }[]; i: number; j: number }
const NAMEN = ['a', 'b', 'c'];
const ag26 = task<P26>({
  id: 'dg26', karte: 'linear', stufe: 2, familie: 'bild', title: 'Welche Gerade gehört zur Gleichung?', src: 'Kreativ · umgekehrt gefragt',
  gen: erst({ g: [{ m: 2, b: 1 }, { m: 0.5, b: 3 }, { m: -1, b: 7 }], i: 0, j: 1 }, () => {
    for (;;) {
      const g = [0, 1, 2].map(() => ({ m: pick([0.5, 1, 1.5, 2, -0.5, -1]), b: gz(0, 7) }));
      // jede Gerade auf mindestens 3 Einheiten in x sichtbar (0 ≤ y ≤ 10)
      const sicht = (q: { m: number; b: number }) => { const x0 = Math.max(0, q.m > 0 ? (0 - q.b) / q.m : (10 - q.b) / q.m), x1 = Math.min(8, q.m > 0 ? (10 - q.b) / q.m : (0 - q.b) / q.m); return x1 - Math.max(0, x0); };
      const ok = new Set(g.map((q) => q.m)).size === 3 && new Set(g.map((q) => q.b)).size === 3 && g.every((q) => sicht(q) >= 3);
      if (ok) { const i = gz(0, 2); let j = i; while (j === i) j = gz(0, 2); return { g, i, j }; }
    }
  }),
  draw: (p) => B.geraden({ g: p.g.map((q, n) => ({ ...q, name: NAMEN[n] })), xmax: 8, ymax: 10 }),
  text: (p) => `Im Bild siehst du drei Geraden a, b und c.<br>${gg(`y = ${zahl(p.g[p.i].m, 1)} · x + ${p.g[p.i].b}`, `a) passende Gerade, b) y-Achsenabschnitt von Gerade ${NAMEN[p.j]}, c) Steigung von Gerade ${NAMEN[p.j]}`)}`,
  asks: (p) => [{ kind: 'choice', k: `a) y = ${zahl(p.g[p.i].m, 1)} · x + ${p.g[p.i].b} ist`, opts: ['Gerade a', 'Gerade b', 'Gerade c'], a: p.i, why: [0, 1, 2].map((n) => (n === p.i ? undefined : `Gerade ${NAMEN[n]} schneidet die y-Achse bei ${p.g[n].b} und hat die Steigung ${zahl(p.g[n].m, 1)}.`)) },
    ...(p.g[p.j].b > 0 ? [ganz(`b) b von ${NAMEN[p.j]}`, '', p.g[p.j].b)] : []), num(`c) m von ${NAMEN[p.j]}`, '', p.g[p.j].m, 1, { neg: true })],
  tipps: () => ['b: Wo schneidet die Gerade die y-Achse (bei x = 0)?', 'm: Wie viel geht es hoch (oder runter) pro 1 nach rechts? Fällt die Gerade, ist m negativ.', 'Zuerst b vergleichen, dann mit m kontrollieren.'],
  loesung: (p) => [FO('y = m · x + b'),
    `a) b = ${p.g[p.i].b}: Die Gerade schneidet die y-Achse bei ${p.g[p.i].b}. m = ${zahl(p.g[p.i].m, 1)}: ${p.g[p.i].m > 0 ? 'sie steigt' : 'sie fällt'}. Das ist <b>Gerade ${NAMEN[p.i]}</b>.`,
    E(`b) b_${NAMEN[p.j]}`, `${p.g[p.j].b}`), E(`c) m_${NAMEN[p.j]}`, zahl(p.g[p.j].m, 1)),
    'Alle drei Gleichungen: ' + p.g.map((q, n) => `${NAMEN[n]}: y = ${zahl(q.m, 1)} · x + ${q.b}`).join(', ') + '.'],
});

const WAS: [string, string, X, X][] = [
  ['b wird grösser, m bleibt gleich. Die Gerade', 'wird nach oben verschoben', ['dreht sich und wird steiler', 'Die Steigung hängt nur von m ab. b verschiebt die Gerade parallel.'], ['wird nach unten verschoben', 'Grösseres b heisst höherer Schnittpunkt mit der y-Achse.']],
  ['m wird doppelt so gross, b bleibt gleich. Die Gerade', 'wird doppelt so steil', ['wird parallel verschoben', 'Parallel verschiebt nur b. m ändert die Steigung.'], ['wird halb so steil', 'Doppeltes m heisst doppelt so viel Δy pro Δx.']],
  ['m wird negativ. Die Gerade', 'fällt nach rechts', ['steigt nach rechts', 'Steigen heisst positive Steigung. Negativ heisst fallen.'], ['bleibt waagrecht', 'Waagrecht ist sie nur bei m = 0.']],
  ['b wird 0. Die Gerade', 'geht durch den Nullpunkt', ['geht durch den Punkt (0｜1)', 'Bei x = 0 ist y = b = 0.'], ['verläuft dann waagrecht', 'Waagrecht ist sie bei m = 0, nicht bei b = 0.']],
  ['m wird 0. Die Gerade', 'wird waagrecht', ['wird senkrecht', 'Senkrechte Geraden lassen sich nicht als y = m · x + b schreiben.'], ['geht durch null', 'Durch den Nullpunkt geht sie bei b = 0.']],
];
interface P27 { q: number[]; o: number[][]; m: number; b: number }
const ag27 = task<P27>({
  id: 'dg27', karte: 'linear', stufe: 2, familie: 'waswaere', title: 'Was passiert mit der Geraden?', src: 'Kreativ · Was wäre wenn',
  gen: erst({ q: [0, 1], o: ord(3, 3), m: 1, b: 2 }, () => { const q = ord(5)[0].slice(0, 2); return { q, o: ord(3, 3), m: pick([0.5, 1, 1.5]), b: gz(1, 4) }; }),
  draw: (p) => B.geraden({ g: [{ m: p.m, b: p.b, name: `y = ${p.m === 1 ? '' : `${fmt(p.m, 1)} · `}x + ${p.b}` }], xmax: 8, ymax: 10 }),
  text: (p) => `Die Gerade im Bild hat die Gleichung y = ${fmt(p.m, 1)} · x + ${p.b}. Was passiert, wenn du m oder b änderst?<br>${gg(`y = m · x + b mit m = ${fmt(p.m, 1)}, b = ${p.b}`, 'a), b)')}`,
  asks: (p) => p.q.map((i, n) => W(`${'ab'[n]}) ${WAS[i][0]}`, p.o[n], WAS[i][1], [WAS[i][2], WAS[i][3]])),
  tipps: () => ['b ist der Schnittpunkt mit der y-Achse. Er verschiebt die Gerade nach oben oder unten.', 'm ist die Steigung. Grösseres m = steiler.', 'Negatives m = fallend, m = 0 = waagrecht.'],
  loesung: (p) => p.q.map((i, n) => `${'ab'[n]}) ${WAS[i][0]} <b>${WAS[i][1]}</b>.`),
});

export const AUFGABEN: Task[] = klar([ag1, ag2, ag3, ag4, ag5, ag23, ag6, ag7, ag12, ag8, ag24, ag9, ag10, ag26, ag27, ag11, ag13, ag14, ag15, ag16, ag17, ag25, ag18, ag19, ag20, ag21, ag22] as Task[]);
