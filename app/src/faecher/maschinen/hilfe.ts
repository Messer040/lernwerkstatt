// Kleine Helfer für Aufgaben der Maschinentechnik (Kupplungen, Federn, Getriebe ab g48).
import type { Task } from '../../core/types';
import { tolVon } from '../../core/pruefen';
import { fmt, mischen } from '../../core/zahl';
import { mische, wahl } from './getriebearten/aufgaben';

/** Erster Aufruf mit Buchwerten, danach Zufallswerte. */
export function buch<P>(b: P, zufall: () => P): () => P {
  let erst = true;
  return () => {
    if (erst) { erst = false; return b; }
    return zufall();
  };
}
/** Mehrere gemischte Reihenfolgen zu je n Optionen. */
export const ord = (...n: number[]) => n.map(mische);
/** Auswahl. Die richtige Antwort hat Index 0 und braucht keine Erklärung, die falschen sind [Text, Erklärung]. */
export const W = (k: string, o: number[], richtig: string, falsch: [string, string][]) =>
  wahl(k, o, [richtig, ...falsch.map((x) => x[0])], [undefined, ...falsch.map((x) => x[1])]);
/** Richtig/Falsch-Frage mit Begründung. */
export const RF = (k: string, wahr: boolean, grund: string) => ({
  kind: 'choice' as const, k, opts: ['richtig', 'falsch'], a: wahr ? 0 : 1, why: wahr ? [undefined, grund] : [grund, undefined],
});
/**
 * Fehlwerte, die zufällig sehr nahe am richtigen Wert liegen, fallen weg: innerhalb der doppelten wirklich geltenden
 * Toleranz. Bei exakten Teilfragen ist sie fast null: Dort fallen Werte weg, die gerundet gleich angezeigt werden wie die richtige Antwort.
 * `this.asks`: faecher/index.ts setzt «exakt» erst nachträglich (exakt.ts, exaktBei). Darum zählen die Teilfragen der fertigen Aufgabe.
 */
export const sauber = (ts: Task[]): Task[] => ts.map((t) => (t.fehler ? {
  ...t,
  fehler(this: Task | undefined, p) {
    const asks = (this?.asks ?? t.asks)(p);
    return t.fehler!(p).filter((e) => {
      const a = asks[e.ask];
      if (!('v' in a)) return true;
      if (a.exakt && fmt(e.v, a.d) === fmt(a.v, a.d)) return false;
      return Math.abs(e.v - a.v) > 2 * tolVon(a) * Math.abs(a.v);
    });
  },
} : t));

// ---------- Probeklausuren ----------
/** Aussage, richtig?, Begründung. */
export type Aussage = [string, boolean, string];
/** n zufällige Aussagen, mindestens eine richtige und eine falsche. */
export const ausw = (a: Aussage[], n: number): number[] => {
  for (;;) {
    const idx = mischen([...a.keys()]).slice(0, n), w = idx.filter((i) => a[i][1]).length;
    if (w > 0 && w < n) return idx;
  }
};
/** Vier zufällige Aussagen, mindestens eine richtige und eine falsche. */
export const vierAus = (a: Aussage[]): number[] => ausw(a, 4);
/** Richtig/Falsch-Fragen a), b) … ; start verschiebt den ersten Buchstaben. */
export const rfListe = (a: Aussage[], idx: number[], start = 0) =>
  idx.map((i, n) => RF(`${'abcdef'[start + n]}) ${a[i][0]}`, a[i][1], a[i][2]));
export const rfLoesung = (a: Aussage[], idx: number[], start = 0) =>
  idx.map((i, n) => `${'abcdef'[start + n]}) ${a[i][1] ? 'Richtig' : 'Falsch'}: ${a[i][0]} ${a[i][2]}`);
