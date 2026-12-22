// Messreihen als Tabelle (Abgleich mit dem Arbeitsbuch Physik 2018, 12.4, 22.12.2026). Eigene Texte, Buchwerte beim ersten Aufruf.
// Standardabweichung mit n − 1 wie Tabellenbuch Metall S. 290. Vertrauensbereich mit t-Tabelle: nur Vertiefung, nicht übernommen.
import { task, type Task } from '../../../core/types';
import { erst } from '../../../core/erst';
import { fmt, mischen, pick, rng } from '../../../core/zahl';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as R from './rechnen';

const AP = 'nach Arbeitsbuch Physik ';
/** Messreihe in Blöcken zu 7 Spalten, damit sie auf das Handy passt. */
const reihe = (kopf: string, xs: number[], d: number) => {
  const n = 7, bl = Array.from({ length: Math.ceil(xs.length / n) }, (_, i) => i * n);
  return `<table class="tabelle">${bl.map((a) => {
    const t = xs.slice(a, a + n);
    return `<tr><th>Nr.</th>${t.map((_, i) => `<th>${a + i + 1}</th>`).join('')}</tr><tr><td>${kopf}</td>${t.map((x) => `<td>${x.toFixed(d).replace('.', ',')}</td>`).join('')}</tr>`;
  }).join('')}</table>`;
};
const abs = (a: number, v: number) => a / Math.abs(v);
const quad = (xs: number[]) => { const x = R.mittel(xs); return xs.reduce((a, v) => a + (v - x) ** 2, 0); };

// ---------- qm29: nur die ersten 6 Werte ----------
interface P29 { xs: number[]; o: number[][] }
const QM29 = task<P29>({
  id: 'qm29', karte: 'statistik', stufe: 2, familie: 'waswaere', title: 'Messreihe: Reichen die ersten 6 Werte?', src: `${AP}209/2–6 (Buchwerte beim ersten Mal)`,
  gen: erst<P29>({ xs: [685, 700, 690, 695, 705, 692, 698, 687, 703, 695, 698, 703, 697], o: ord(4, 4) }, () => {
    for (;;) {
      const b = rng(300, 900, 10), xs = Array.from({ length: pick([10, 12, 13]) }, () => b + Math.round((rng(-12, 12, 1) + rng(-12, 12, 1)) / 2));
      const s = R.stdAbw(xs), s6 = R.stdAbw(xs.slice(0, 6));
      if (s > 4 && Math.abs(s6 / s - 1) < 0.25 && Math.abs(R.mittel(xs) - R.mittel(xs.slice(0, 6))) > 0.8) return { xs, o: ord(4, 4) };
    }
  }),
  text: (p) => `Ein Transportwagen bremst immer gleich. Du misst den Bremsweg ${p.xs.length}-mal:${reihe('mm', p.xs, 0)}Rechne mit dem Statistik-Modus des Taschenrechners. a) Mittelwert x̄ aller Werte? b) Standardabweichung s aller Werte? c) und d) Du hättest nach 6 Messungen aufgehört: Wie gross wären x̄ und s dann? e) Was bringen die weiteren Messungen?`,
  asks: (p) => {
    const a = p.xs, k = a.slice(0, 6);
    return [
      { k: `a) x̄, alle ${a.length}`, unit: 'mm', v: R.mittel(a), d: 1, tol: abs(0.11, R.mittel(a)) },
      { k: `b) s, alle ${a.length}`, unit: 'mm', v: R.stdAbw(a), d: 2, tol: 0.015 },
      { k: 'c) x̄, erste 6', unit: 'mm', v: R.mittel(k), d: 1, tol: abs(0.11, R.mittel(k)) },
      { k: 'd) s, erste 6', unit: 'mm', v: R.stdAbw(k), d: 2, tol: 0.015 },
      W('e) Mehr Messungen:', p.o[0], 'x̄ wird sicherer, s bleibt etwa gleich gross', [
        ['x̄ wird sicherer, s geht immer mehr gegen null', 's beschreibt, wie stark der Wagen und die Messung streuen. Das ändert sich nicht, wenn man öfter misst.'],
        ['x̄ bleibt gleich sicher, s wird immer grösser', 'Zufällige Abweichungen gleichen sich im Mittelwert besser aus, je mehr Werte man hat.'],
        ['x̄ und s werden frei von jeder Abweichung', 'Systematische Abweichungen (z. B. falscher Nullpunkt) bleiben auch bei 100 Messungen.'],
      ]),
    ];
  },
  fehler: (p) => {
    const a = p.xs, k = a.slice(0, 6), n = a.length;
    return [
      { ask: 0, v: R.median(a), msg: 'Das ist der Medianwert x̃. x̄ = Summe : n.' },
      { ask: 0, v: R.mittel(a) * n / (n - 1), msg: 'Beim Mittelwert durch n teilen, nicht durch n − 1.' },
      { ask: 1, v: R.stdAbw(a) * Math.sqrt((n - 1) / n), msg: 'Das ist σ_n. Für eine Stichprobe die Taste mit n − 1 nehmen (s_x oder σ_n−1).' },
      { ask: 1, v: R.stdAbw(a) ** 2, msg: 'Am Schluss fehlt die Wurzel.' },
      { ask: 3, v: R.stdAbw(k) * Math.sqrt(5 / 6), msg: 'Das ist σ_n. Für eine Stichprobe die Taste mit n − 1 nehmen (s_x oder σ_n−1).' },
    ];
  },
  tipps: () => ['x̄ = Summe : n. s zeigt die Streuung um x̄.', 'Taschenrechner: Statistik-Modus, alle Werte eingeben, x̄ und s_x (n − 1) abrufen.', 'Vergleiche bei e) die beiden s. Sind sie sehr verschieden?'],
  loesung: (p) => {
    const a = p.xs, k = a.slice(0, 6), n = a.length;
    return [
      `a) x̄ = ${fmt(a.reduce((q, v) => q + v, 0), 0)} mm : ${n} = <b>${fmt(R.mittel(a), 1)} mm</b>`,
      `b) s = √(${fmt(quad(a), 1)} mm² : ${n - 1}) = <b>${fmt(R.stdAbw(a), 2)} mm</b>`,
      `c) x̄ = ${fmt(k.reduce((q, v) => q + v, 0), 0)} mm : 6 = <b>${fmt(R.mittel(k), 1)} mm</b>`,
      `d) s = √(${fmt(quad(k), 1)} mm² : 5) = <b>${fmt(R.stdAbw(k), 2)} mm</b>`,
      `e) <b>x̄ wird sicherer, s bleibt etwa gleich gross.</b> Der Mittelwert hat sich noch um ${fmt(Math.abs(R.mittel(a) - R.mittel(k)), 1)} mm verschoben. s sagt, wie stark ein einzelner Wert streut.`,
    ];
  },
});

// ---------- qm30: Zahlendreher in der Messreihe ----------
interface P30 { xs: number[]; i: number; ord: number[]; o: number[][] }
/** Vertauscht Einer und Zehntel: 82,5 → 85,2. */
const dreh = (x: number) => { const z = Math.round(x * 10), a = z % 10, b = Math.floor(z / 10) % 10; return (Math.floor(z / 100) * 100 + a * 10 + b) / 10; };
const falsch = (p: P30) => p.xs.map((x, j) => (j === p.i ? dreh(x) : x));
const QM30 = task<P30>({
  id: 'qm30', karte: 'statistik', stufe: 3, familie: 'fehler', title: 'Messprotokoll: Eine Zahl kann nicht stimmen', src: `${AP}209/7–8 (Werte), Schreibfehler eigen`,
  gen: erst<P30>({ xs: [81.5, 83, 81, 82, 82.5, 80.5, 83.5, 81.5, 82, 82.5], i: 4, ord: [6, 1, 4, 5, 9], o: ord(4) }, () => {
    for (;;) {
      const b = pick([42, 52, 61, 73, 82, 91]), xs = Array.from({ length: 10 }, () => b + rng(-1.5, 1.5, 0.5)), i = rng(0, 9, 1);
      const w = dreh(xs[i]), rest = xs.filter((_, j) => j !== i);
      if (w > Math.max(...xs) + 1.5 || w < Math.min(...xs) - 1.5) {
        if (Math.max(...rest) - Math.min(...rest) < 1.5) continue;
        return { xs, i, ord: mischen([i, ...mischen([...Array(10).keys()].filter((j) => j !== i)).slice(0, 4)]), o: ord(4) };
      }
    }
  }),
  text: (p) => `Eine Schraubenfeder wird zehnmal mit der gleichen Kraft gezogen. Die Verlängerung in mm steht im Protokoll:${reihe('mm', falsch(p), 1)}Bei einem Wert hat Mia beim Aufschreiben die letzten zwei Ziffern vertauscht. a) Welche Messung ist es? b) Standardabweichung s mit dem falschen Wert? c) Mittelwert x̄ mit dem berichtigten Wert? d) Standardabweichung s mit dem berichtigten Wert? e) Was lernst du daraus?`,
  asks: (p) => {
    const f = falsch(p);
    return [
      { kind: 'choice', k: 'a) Falsch ist', opts: p.ord.map((j) => `Messung Nr. ${j + 1}`), a: p.ord.indexOf(p.i), why: p.ord.map((j) => (j === p.i ? undefined : `Nr. ${j + 1} liegt nahe bei den anderen. Suche den Wert, der weit weg liegt.`)) },
      { k: 'b) s falsch', unit: 'mm', v: R.stdAbw(f), d: 2, tol: 0.015 },
      { k: 'c) x̄ richtig', unit: 'mm', v: R.mittel(p.xs), d: 2, tol: abs(0.051, R.mittel(p.xs)) },
      { k: 'd) s richtig', unit: 'mm', v: R.stdAbw(p.xs), d: 2, tol: 0.015 },
      W('e) Merke', p.o[0], 'Ein einziger Ausreisser ändert s viel stärker als x̄', [
        ['Ein einziger Ausreisser ändert x̄ viel stärker als s', 'Vergleiche in Prozent: x̄ ändert sich kaum, s sehr stark.'],
        ['Ein einziger Ausreisser ändert weder x̄ noch s spürbar', 'Vergleiche b) und d): s ändert sich deutlich.'],
        ['Ein Ausreisser darf ohne Grund gelöscht werden', 'Zuerst die Ursache suchen. Hier ist es ein Schreibfehler, den man berichtigen kann.'],
      ]),
    ];
  },
  fehler: (p) => {
    const f = falsch(p);
    return [
      { ask: 1, v: R.stdAbw(p.xs), msg: 'Das ist schon s mit dem berichtigten Wert. b) fragt nach dem Protokoll, wie es dasteht.' },
      { ask: 1, v: R.stdAbw(f) * Math.sqrt(0.9), msg: 'Das ist σ_n. Für eine Stichprobe die Taste mit n − 1 nehmen.' },
      { ask: 2, v: R.mittel(f), msg: 'Das ist x̄ mit dem falschen Wert. Zuerst die zwei Ziffern zurücktauschen.' },
      { ask: 3, v: R.stdAbw(p.xs) * Math.sqrt(0.9), msg: 'Das ist σ_n. Für eine Stichprobe die Taste mit n − 1 nehmen.' },
      { ask: 3, v: R.stdAbw(p.xs.filter((_, j) => j !== p.i)), msg: 'Du hast den Wert gelöscht. Man kann ihn berichtigen: Ziffern zurücktauschen.' },
    ];
  },
  tipps: () => ['Schau die Reihe an, bevor du rechnest. Welcher Wert liegt weit weg?', 'Tausche die Ziffer vor und nach dem Komma zurück. Passt der Wert jetzt zu den anderen?', 'Beide Male mit dem Statistik-Modus rechnen, s mit n − 1.'],
  loesung: (p) => {
    const f = falsch(p), z = (x: number) => x.toFixed(1).replace('.', ',');
    return [
      `a) <b>Messung Nr. ${p.i + 1}</b>: ${z(f[p.i])} mm passt nicht. Richtig ist ${z(p.xs[p.i])} mm.`,
      `b) mit ${z(f[p.i])} mm: x̄ = ${fmt(R.mittel(f), 2)} mm, s = √(${fmt(quad(f), 2)} mm² : 9) = <b>${fmt(R.stdAbw(f), 2)} mm</b>`,
      `c) x̄ = ${fmt(p.xs.reduce((a, b) => a + b, 0), 1)} mm : 10 = <b>${fmt(R.mittel(p.xs), 2)} mm</b>`,
      `d) s = √(${fmt(quad(p.xs), 2)} mm² : 9) = <b>${fmt(R.stdAbw(p.xs), 2)} mm</b>`,
      `e) <b>Ein Ausreisser ändert s viel stärker als x̄.</b> x̄ ändert sich um ${fmt(Math.abs(R.mittel(f) / R.mittel(p.xs) - 1) * 100, 1)} %, s um ${fmt(Math.abs(R.stdAbw(f) / R.stdAbw(p.xs) - 1) * 100, 0)} %. Darum die Reihe zuerst anschauen, dann rechnen.`,
    ];
  },
});

export const AUFGABEN_MESSREIHE: Task[] = sauber([QM29, QM30]);
