// Baut aus einem Zeichenblatt eine ganze Aufgabe. Lösungsweg = Gruppen der Lösung. Anleitung: docs/ZEICHNEN.md.
import type { Ask, Familie, Stufe, Task } from '../../../core/types';
import type { ZeichnenDaten } from '../../../core/zeichnen';
import { zeichnen } from '../../../core/draw/zeichenblatt';
import { pick } from '../../../core/zahl';

export interface ZeichenAufgabe<P> {
  id: string;
  karte: string;
  stufe: Stufe;
  familie: Familie;
  title: string;
  /** Alle Varianten. «Neue Zahlen» wählt eine davon. Der Test prüft jede. */
  varianten: P[];
  text(p: P): string;
  blatt(p: P): ZeichnenDaten;
  /** Beschriftung über dem Blatt */
  k?: string;
  /** weitere Fragen nach dem Zeichnen (Auswahl, Zahl) */
  fragen?(p: P): Ask[];
  tipps(p: P): string[];
  /** zusätzliche Lösungszeilen, z. B. zu den Fragen */
  mehr?(p: P): string[];
}

/** Alle Aufgaben mit ihren Varianten, für den Test */
export const ALLE: ZeichenAufgabe<any>[] = [];

export function zeichenAufgabe<P>(z: ZeichenAufgabe<P>): Task<P> {
  ALLE.push(z);
  let letzte = -1;
  return {
    id: z.id, karte: z.karte, stufe: z.stufe, familie: z.familie, title: z.title,
    // nie zweimal hintereinander dieselbe Variante
    gen() {
      const frei = z.varianten.map((_, i) => i).filter((i) => i !== letzte || z.varianten.length === 1);
      letzte = pick(frei);
      return z.varianten[letzte];
    },
    text: z.text,
    asks: (p) => [zeichnen(z.k ?? 'Deine Zeichnung', z.blatt(p)), ...(z.fragen?.(p) ?? [])],
    tipps: z.tipps,
    loesung: (p) => [...z.blatt(p).sol.map((g) => `<b>${g.n}:</b> ${g.w}`), ...(z.mehr?.(p) ?? [])],
  };
}
export const mm = (v: number) => String(Math.round(v * 100) / 100).replace('.', ',').replace('-', '−');
