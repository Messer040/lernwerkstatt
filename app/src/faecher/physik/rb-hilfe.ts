// Kleine Helfer für die Aufgaben nach Rechenbuch Metall (Abgleich P27, 11.12.2026).
import type { ChoiceAsk } from '../../core/types';

/** Zufälliger Drehwert für die Reihenfolge der Antworten. Im gen() ziehen und in p speichern. */
export const dreh = () => Math.floor(Math.random() * 12);

/**
 * Auswahlfrage. Die Reihenfolge hängt nur von `rot` ab (in gen() gezogen),
 * damit asks(p) bei jedem Aufruf gleich aussieht. Die richtige Antwort steht an wechselnden Stellen.
 */
export function W(k: string, rot: number, richtig: string, falsch: [string, string][]): ChoiceAsk {
  const alle: [string, string | undefined][] = [[richtig, undefined], ...falsch];
  const n = alle.length, r = ((rot % n) + n) % n;
  const ord = alle.map((_, i) => alle[(i + r) % n]);
  return { kind: 'choice', k, opts: ord.map((x) => x[0]), a: ord.findIndex((x) => x[1] === undefined), why: ord.map((x) => x[1]) };
}

/** Anzahl Nachkommastellen für kleine Resultate (sonst zeigt fmt() zu wenig Stellen). */
export const st = (x: number) => (Math.abs(x) < 0.1 ? 4 : Math.abs(x) < 1 ? 3 : Math.abs(x) < 10 ? 2 : Math.abs(x) < 100 ? 1 : 0);
