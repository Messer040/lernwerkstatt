// Helfer für das Kapitel «Störungssuche in Schaltungen».
import { mischen, fmt } from '../../../core/zahl';
import type { ChoiceAsk, NumAsk } from '../../../core/types';

export const AL = (s: string) => `nach Automatiker-Lehrgang S. ${s}`;
/** Auswahl: o = gemischte Reihenfolge (0 = richtig). */
export function W(k: string, o: number[], richtig: string, falsch: [string, string][]): ChoiceAsk {
  const r = o.filter((i) => i <= falsch.length), alle: [string, string | undefined][] = [[richtig, undefined], ...falsch];
  return { kind: 'choice', k, opts: r.map((i) => alle[i][0]), a: r.indexOf(0), why: r.map((i) => alle[i][1]) };
}
/** Reihenfolgen für n Auswahlfragen. */
export const folgen = (n: number) => Array.from({ length: n }, () => mischen([0, 1, 2, 3, 4]));
export const N = (k: string, unit: string, v: number, o: Partial<NumAsk> = {}): NumAsk => ({ k, unit, v, ...o });
export { fmt };
/** Drei bis vier gültige Ziffern. */
export const z3 = (x: number) => fmt(x, x >= 100 ? 0 : x >= 10 ? 1 : x >= 1 ? 2 : 3);
