// Kleine Helfer für Aufgaben der Maschinentechnik (Kupplungen, Federn, Getriebe ab g48).
import type { Task } from '../../core/types';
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
/** Fehlwerte, die zufällig sehr nahe am richtigen Wert liegen, fallen weg. */
export const sauber = (ts: Task[]): Task[] => ts.map((t) => (t.fehler ? {
  ...t,
  fehler: (p) => t.fehler!(p).filter((e) => {
    const a = t.asks(p)[e.ask];
    return 'v' in a ? Math.abs(e.v - a.v) > 2 * (a.tol ?? 0.015) * Math.abs(a.v) : true; // doppelte Toleranz
  }),
} : t));
